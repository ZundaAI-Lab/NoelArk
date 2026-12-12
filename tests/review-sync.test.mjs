import test from 'node:test';
import assert from 'node:assert/strict';
import {createReviewStore,REVIEW_STORAGE_KEY} from '../dist/review-store.js';
import {mountReviewUI} from '../dist/review-ui.js';

const catalog=[{id:'catch',title:'Catch'},{id:'snow',title:'Snow'}];
function memoryStorage(){
 const data=new Map();
 return {getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value),removeItem:key=>data.delete(key)};
}

for(const raw of ['{broken','',JSON.stringify({version:2,records:{snow:{comment:'older version'}}})]){
 test(`unreadable reviews remain byte-for-byte intact (${raw.slice(0,20)})`,()=>{
  const storage=memoryStorage();storage.setItem(REVIEW_STORAGE_KEY,raw);
  const store=createReviewStore(catalog,storage);
  assert.equal(store.error,'load');
  assert.equal(store.save('catch','pass','new draft'),false);
  assert.equal(storage.getItem(REVIEW_STORAGE_KEY),raw);
  assert.equal(store.get('catch').comment,'new draft');
  assert.equal(store.export().games[0].evaluation.comment,'new draft');
 });
}
test('two stale tabs preserve reviews of different games when saving sequentially',()=>{
 const storage=memoryStorage(),a=createReviewStore(catalog,storage),b=createReviewStore(catalog,storage);
 a.save('catch','pass','A');b.save('snow','fail','B');
 assert.deepEqual(Object.keys(JSON.parse(storage.getItem(REVIEW_STORAGE_KEY)).records).sort(),['catch','snow']);
 a.reload();assert.equal(a.get('snow').comment,'B');
 b.save('snow','pass','B updated');a.save('catch','fail','A updated');
 const restored=createReviewStore(catalog,storage);
 assert.equal(restored.get('snow').comment,'B updated');assert.equal(restored.get('catch').comment,'A updated');
});
test('another tab resetting reviews does not resurrect untouched old records',()=>{
 const storage=memoryStorage(),a=createReviewStore(catalog,storage);
 a.save('catch','pass','old');
 const b=createReviewStore(catalog,storage);b.reset();
 a.save('snow','pass','new');
 const restored=createReviewStore(catalog,storage);
 assert.equal(restored.get('catch').verdict,null);assert.equal(restored.get('snow').comment,'new');
});
test('unsaved reviews survive reload and merge with remote edits after storage recovers',()=>{
 const storage=memoryStorage(),a=createReviewStore(catalog,storage),write=storage.setItem;
 storage.setItem=()=>{throw Error('quota');};a.save('catch','pass','local draft');
 storage.setItem=write;
 const b=createReviewStore(catalog,storage);b.save('snow','pass','remote');
 assert.equal(a.reload(),true);assert.equal(a.error,'save');
 assert.equal(a.get('catch').comment,'local draft');assert.equal(a.get('snow').comment,'remote');
 assert.equal(a.save('catch','pass','local final'),true);
 assert.equal(createReviewStore(catalog,storage).get('snow').comment,'remote');
});
test('read failures never overwrite storage and saving can resume after recovery',()=>{
 const storage=memoryStorage(),store=createReviewStore(catalog,storage),read=storage.getItem;
 store.save('snow','pass','remote');
 storage.getItem=()=>{throw Error('denied');};
 assert.equal(store.save('catch','pass','local'),false);
 storage.getItem=read;
 assert.equal(JSON.parse(storage.getItem(REVIEW_STORAGE_KEY)).records.catch,undefined);
 assert.equal(store.save('catch','pass','local'),true);
 assert.equal(store.get('snow').comment,'remote');
});
test('an explicit successful reset permits recovery from unsupported data',()=>{
 const storage=memoryStorage();storage.setItem(REVIEW_STORAGE_KEY,'{"version":2}');
 const store=createReviewStore(catalog,storage);
 store.save('catch','pass','pending');assert.equal(store.reset(),true);
 assert.equal(store.get('catch').comment,'');
 assert.equal(store.save('snow','pass','after reset'),true);
 assert.equal(store.get('catch').comment,'');
});
test('export works as a detached function',()=>{
 const store=createReviewStore(catalog,memoryStorage());store.save('catch','pass','ok');
 const {export:exportReviews}=store;
 assert.deepEqual(exportReviews().summary,{total:2,pass:1,fail:0,unrated:1});
});

class Element extends EventTarget {
 children=[];value='';textContent='';checked=false;hidden=false;attributes={};
 append(element){this.children.push(element);}
 setAttribute(key,value){this.attributes[key]=value;}
 querySelector(){return this;}
 insertBefore(element){this.children.push(element);}
 showModal(){this.open=true;}
 close(){this.open=false;this.dispatchEvent(new Event('close'));}
}
function uiFixture(storage,draftStorage=memoryStorage()){
 const elements=new Map(),window=new EventTarget();
 const document={defaultView:window,activeElement:null,createElement:()=>new Element(),getElementById(id){if(!elements.has(id))elements.set(id,new Element());return elements.get(id);}};
 const ui=mountReviewUI({catalog,document,storage,draftStorage,openGame(){}});
 const get=id=>document.getElementById(id),fire=(id,event)=>get(id).dispatchEvent(new Event(event));
 const open=id=>{get('review-game').value=id;fire('review-open','click');};
 const sync=key=>{const event=new Event('storage');event.key=key;window.dispatchEvent(event);};
 return {ui,get,fire,open,sync,document};
}

test('same-game conflicts survive blur, export, switching games and a tab reload',()=>{
 const storage=memoryStorage(),session=memoryStorage(),view=uiFixture(storage,session),other=createReviewStore(catalog,storage);
 view.open('catch');view.document.activeElement=view.get('review-comment');view.fire('review-comment','focus');
 view.get('review-pass').checked=true;view.get('review-comment').value='local draft';view.fire('review-comment','input');
 other.save('catch','fail','remote');view.sync(REVIEW_STORAGE_KEY);
 view.document.activeElement=null;view.fire('review-comment','blur');
 assert.equal(view.get('review-comment').value,'local draft');assert.equal(view.get('review-pass').checked,true);
 assert.match(view.get('review-save-status').textContent,/下書き/);
 view.fire('review-panel-export','click');
 assert.equal(JSON.parse(view.get('review-output').value).games[0].evaluation.comment,'local draft');
 view.open('snow');view.open('catch');assert.equal(view.get('review-comment').value,'local draft');
 const restored=uiFixture(storage,session);restored.open('catch');
 assert.equal(restored.get('review-comment').value,'local draft');
 assert.equal(createReviewStore(catalog,storage).get('catch').comment,'remote');
});

test('a conflicting draft is saved only when its explicit save button is clicked',()=>{
 const storage=memoryStorage(),session=memoryStorage(),view=uiFixture(storage,session),other=createReviewStore(catalog,storage);
 view.open('catch');view.document.activeElement=view.get('review-comment');view.fire('review-comment','focus');
 view.get('review-comment').value='local';view.fire('review-comment','input');
 other.save('catch','fail','remote');view.sync(REVIEW_STORAGE_KEY);
 view.get('review-comment').value='local revised';view.fire('review-comment','input');
 assert.equal(createReviewStore(catalog,storage).get('catch').comment,'remote');
 const button=view.get('review-panel').children.find(el=>el.id==='review-save-draft');
 assert.ok(button);button.dispatchEvent(new Event('click'));
 assert.equal(createReviewStore(catalog,storage).get('catch').comment,'local revised');
 const restored=uiFixture(storage,session);restored.open('catch');assert.equal(restored.get('review-comment').value,'local revised');
 assert.doesNotMatch(restored.get('review-save-status').textContent,/下書き/);
});
test('storage events refresh review controls and summaries, including deletions',()=>{
 const storage=memoryStorage(),view=uiFixture(storage),other=createReviewStore(catalog,storage);
 view.open('catch');other.save('catch','pass','remote');view.sync(REVIEW_STORAGE_KEY);
 assert.equal(view.get('review-comment').value,'remote');assert.equal(view.get('review-pass').checked,true);
 assert.match(view.get('review-summary').textContent,/合格 1/);
 other.reset();view.sync(null);
 assert.equal(view.get('review-comment').value,'');assert.equal(view.get('review-pass').checked,false);
});
test('remote updates cannot replace the comment while its editor has focus',()=>{
 const storage=memoryStorage(),view=uiFixture(storage),other=createReviewStore(catalog,storage);
 view.open('catch');view.document.activeElement=view.get('review-comment');
 view.get('review-comment').value='being composed';
 other.save('catch','pass','remote');view.sync(REVIEW_STORAGE_KEY);
 assert.equal(view.get('review-comment').value,'being composed');
 view.get('review-comment').value='local completed';view.fire('review-comment','input');
 view.document.activeElement=null;view.fire('review-comment','blur');
 assert.equal(view.get('review-comment').value,'local completed');
 assert.equal(createReviewStore(catalog,storage).get('catch').comment,'local completed');
});
test('remote comments appear on blur when the focused editor was not modified',()=>{
 const storage=memoryStorage(),view=uiFixture(storage),other=createReviewStore(catalog,storage);
 view.open('catch');view.document.activeElement=view.get('review-comment');
 other.save('catch','pass','remote');view.sync(REVIEW_STORAGE_KEY);
 view.document.activeElement=null;view.fire('review-comment','blur');
 assert.equal(view.get('review-comment').value,'remote');
});
test('a reset in another tab discards this tab\'s conflicting drafts instead of writing them back',()=>{
 const storage=memoryStorage(),session=memoryStorage(),view=uiFixture(storage,session),other=createReviewStore(catalog,storage);
 view.open('catch');view.document.activeElement=view.get('review-comment');view.fire('review-comment','focus');
 view.get('review-comment').value='local';view.fire('review-comment','input');
 other.save('catch','fail','remote');view.sync(REVIEW_STORAGE_KEY);
 const button=view.get('review-panel').children.find(el=>el.id==='review-save-draft');
 assert.equal(button.hidden,false);
 other.reset();
 const event=new Event('storage');event.key=REVIEW_STORAGE_KEY;event.newValue=null;view.document.defaultView.dispatchEvent(event);
 assert.equal(button.hidden,true);assert.equal(view.get('review-comment').value,'');
 button.dispatchEvent(new Event('click'));
 assert.equal(storage.getItem(REVIEW_STORAGE_KEY),null);
 const restored=uiFixture(storage,session);restored.open('catch');
 assert.equal(restored.get('review-comment').value,'');
});
test('discardPending drops unsaved edits so a remote reset is not undone',()=>{
 const storage=memoryStorage(),a=createReviewStore(catalog,storage),write=storage.setItem;
 storage.setItem=()=>{throw Error('quota');};a.save('catch','pass','unsaved');storage.setItem=write;
 createReviewStore(catalog,storage).reset();
 assert.equal(a.discardPending(),true);assert.equal(a.get('catch').comment,'');
 a.save('snow','pass','new');
 assert.equal(JSON.parse(storage.getItem(REVIEW_STORAGE_KEY)).records.catch,undefined);
});
