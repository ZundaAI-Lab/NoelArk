import test from 'node:test';
import assert from 'node:assert/strict';
import {createGifts,GIFT_STORAGE_KEY,giftResultText} from '../dist/gifts.js';
import {createReviewStore,REVIEW_STORAGE_KEY} from '../dist/review-store.js';
import {t} from '../dist/i18n.js';

function memoryStorage(){
 const data=new Map();
 return {getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value),removeItem:key=>data.delete(key)};
}

test('another tab can reset gifts without the old tab restoring them',()=>{
 const storage=memoryStorage(),first=createGifts([],storage),second=createGifts([],storage);
 assert.equal(first.claim('catch',150).awarded,true);
 second.reload();assert.equal(second.count,1);
 storage.removeItem(GIFT_STORAGE_KEY);
 first.reload();assert.equal(first.count,0);
 assert.equal(first.has('catch'),false);
 assert.equal(first.claim('snow',150).awarded,true);
 second.reload();assert.equal(second.count,1);
 assert.equal(second.has('catch'),false);
 assert.deepEqual(JSON.parse(storage.getItem(GIFT_STORAGE_KEY)),['snow']);
});

test('gifts synchronize additions and reject duplicates and invalid scores',()=>{
 const storage=memoryStorage(),first=createGifts([],storage),second=createGifts([],storage);
 first.claim('catch',150);second.claim('snow',150);first.reload();
 assert.equal(first.count,2);
 assert.deepEqual(first.claim('catch',150),{awarded:false,collected:true});
 for(const score of [149,NaN,Infinity,'150'])assert.equal(first.claim('rings',score).awarded,false);
 assert.equal(first.claim('unknown',100).awarded,false);
 assert.equal(first.count,2);
});

test('failed gift writes leave both saved and in-memory progress unchanged and can be retried',()=>{
 const storage=memoryStorage(),gifts=createGifts([],storage),write=storage.setItem;
 gifts.claim('catch',150);
 storage.setItem=()=>{throw new Error('quota exceeded');};
 const reward=gifts.claim('snow',150);
 assert.deepEqual(reward,{awarded:false,collected:false,saveError:true});
 assert.equal(gifts.count,1);assert.equal(gifts.has('snow'),false);
 assert.deepEqual(JSON.parse(storage.getItem(GIFT_STORAGE_KEY)),['catch']);
 assert.match(giftResultText(reward),/保存できません/);
 storage.setItem=write;
 assert.equal(gifts.claim('snow',150).awarded,true);
 assert.equal(createGifts([],storage).count,2);
});

test('missing storage reports failure instead of awarding an unsaved gift',()=>{
 const gifts=createGifts([],null);
 assert.equal(gifts.claim('catch',150).saveError,true);
 assert.equal(gifts.count,0);
});

test('corrupt or unreadable gift data preserves the last snapshot and is not overwritten',()=>{
 const storage=memoryStorage(),gifts=createGifts([],storage);
 gifts.claim('catch',150);
 for(const raw of ['{bad json','{}','null']){
  storage.setItem(GIFT_STORAGE_KEY,raw);
  assert.equal(gifts.reload(),false);assert.equal(gifts.count,1);
  assert.equal(gifts.claim('snow',150).saveError,true);
  assert.equal(storage.getItem(GIFT_STORAGE_KEY),raw);
 }
 storage.getItem=()=>{throw new Error('storage denied');};
 assert.equal(gifts.claim('snow',150).saveError,true);
 assert.equal(gifts.count,1);
});

test('loading gifts filters unrecognized values and updates building status',()=>{
 const storage=memoryStorage(),rooms=[{id:'room',experience:{id:'room-game'}}];
 storage.setItem(GIFT_STORAGE_KEY,JSON.stringify(['unknown',12,null,'room-game','room-game']));
 const gifts=createGifts(rooms,storage);
 assert.equal(gifts.count,1);assert.equal(gifts.hasBuilding('room'),true);
 storage.setItem(GIFT_STORAGE_KEY,'[]');gifts.reload();
 assert.equal(gifts.hasBuilding('room'),false);
});

test('failed review reset preserves comments, including edits that failed to save',()=>{
 const storage=memoryStorage(),reviews=createReviewStore([{id:'catch'}],storage);
 reviews.save('catch','pass','saved comment');
 storage.setItem=()=>{throw new Error('write denied');};
 assert.equal(reviews.save('catch','fail','unsaved edit'),false);
 storage.removeItem=()=>{throw new Error('delete denied');};
 assert.equal(reviews.reset(),false);
 assert.equal(reviews.error,'save');
 assert.equal(reviews.get('catch').comment,'unsaved edit');
 assert.equal(reviews.export().games[0].evaluation.comment,'unsaved edit');
 assert.match(storage.getItem(REVIEW_STORAGE_KEY),/saved comment/);
});

test('successful review reset removes only reviews',()=>{
 const storage=memoryStorage(),reviews=createReviewStore([{id:'catch'}],storage);
 storage.setItem(GIFT_STORAGE_KEY,'["catch"]');
 reviews.save('catch','pass','comment');
 assert.equal(reviews.reset(),true);
 assert.equal(reviews.error,'');assert.equal(reviews.get('catch').comment,'');
 assert.equal(storage.getItem(REVIEW_STORAGE_KEY),null);
 assert.equal(storage.getItem(GIFT_STORAGE_KEY),'["catch"]');
});

test('review reset with unavailable storage retains the exportable evaluation',()=>{
 const reviews=createReviewStore([{id:'catch'}],null);
 reviews.save('catch','pass','keep');
 assert.equal(reviews.reset(),false);
 assert.equal(reviews.export().games[0].evaluation.comment,'keep');
});

test('gift save errors have an English result message',()=>{
 assert.equal(t(giftResultText({saveError:true}),'en'),'Could not save your gift. Check your storage settings and available space.');
});
