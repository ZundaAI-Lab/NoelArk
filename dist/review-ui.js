import {createReviewStore,REVIEW_STORAGE_KEY} from './review-store.js';
import {createReviewDrafts} from './review-drafts.js';
export function mountReviewUI({catalog,openGame,document=globalThis.document,storage,draftStorage,translate=s=>s,clipboard=globalThis.navigator?.clipboard,download}={}){
 const $=id=>document.getElementById(id),store=createReviewStore(catalog,storage),select=$('review-game');let currentId=null,exported='';
 const byId=new Map(catalog.map(game=>[game.id,game]));
 if(draftStorage===undefined){try{draftStorage=document.defaultView?.sessionStorage;}catch{}}
 const drafts=createReviewDrafts(catalog,draftStorage);let commentEdited=false;
 const labels={pass:'合格',fail:'不合格',unrated:'未評価'};
 // On a narrow screen the editor is an explicitly opened overlay, never an
 // extra page below the game. Opening it does not pause, restart or focus a game.
 const gameDialog=$('game-dialog'),panel=$('review-panel'),head=gameDialog.querySelector('.dialog-head');
 const saveDraft=document.createElement('button');saveDraft.id='review-save-draft';saveDraft.type='button';saveDraft.hidden=true;
 panel.insertBefore(saveDraft,$('review-save-status'));
 const panelToggle=document.createElement('button');panelToggle.id='review-panel-toggle';panelToggle.type='button';panelToggle.className='icon-button';
 panelToggle.setAttribute('aria-controls','review-panel');panelToggle.setAttribute('aria-expanded','false');
 panelToggle.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5H5v16h14V5h-4M9 3h6v4H9zM8 12l2 2 5-5M8 18h8"/></svg>';
 head.insertBefore(panelToggle,head.querySelector('.close'));
 const compact= document.defaultView?.matchMedia?.('(max-width:1100px)') || {matches:false};let panelOpen=false;
 function syncPanel(){const visible=!compact.matches||panelOpen;panel.hidden=!visible;panelToggle.hidden=!compact.matches;panelToggle.setAttribute('aria-expanded',String(visible));}
 panelToggle.addEventListener('click',()=>{panelOpen=!panelOpen;syncPanel();});
 panelToggle.addEventListener('keydown',e=>e.stopPropagation());
 compact.addEventListener?.('change',()=>{panelOpen=false;syncPanel();});
 gameDialog.addEventListener('close',()=>{panelOpen=false;syncPanel();});syncPanel();
 for(const game of catalog){const option=document.createElement('option');option.value=game.id;select.append(option);}select.value=catalog[0]?.id||'';
 function refresh(){const summary=store.export().summary;for(const option of select.children){const game=byId.get(option.value),record=store.get(game.id);option.textContent=translate(labels[record.verdict||'unrated'])+' · '+translate(game.title);}
  panelToggle.setAttribute('aria-label',translate('評価'));panelToggle.title=translate('評価');
  $('review-summary').textContent=translate('合格')+' '+summary.pass+' · '+translate('不合格')+' '+summary.fail+' · '+translate('未評価')+' '+summary.unrated+' / '+summary.total;
  if(currentId)$('review-current-game').textContent=translate(byId.get(currentId).title);
 }
 function feedback(saved){const text=translate(saved?'保存しました':'保存できません。評価出力でデータを保存してください。');$('review-save-status').textContent=text;$('review-storage-status').textContent=saved?'':text;}
 function formRecord(){return {verdict:$('review-pass').checked?'pass':$('review-fail').checked?'fail':null,comment:$('review-comment').value,updatedAt:new Date().toISOString()};}
 function draftNotice(){
  saveDraft.hidden=!drafts.has(currentId);saveDraft.textContent=translate('この下書きを保存');
  if(drafts.has(currentId))$('review-save-status').textContent=translate(drafts.persisted?'別タブで同じ評価が更新されました。入力中の内容を下書きとして保持しています。':'下書きを保存できません。再読み込みする前に評価出力でデータを保存してください。');
 }
 function fill({preserveComment=false}={}){const record=drafts.get(currentId)||store.get(currentId);$('review-pass').checked=record.verdict==='pass';$('review-fail').checked=record.verdict==='fail';if(!preserveComment)$('review-comment').value=record.comment;$('review-save-status').textContent=store.error?translate('保存できません。評価出力でデータを保存してください。'):'';draftNotice();refresh();}
 function save(){
  if(!currentId)return;
  const record=formRecord();
  if(drafts.has(currentId)){drafts.set(currentId,record);draftNotice();return;}
  feedback(store.save(currentId,record.verdict,record.comment));refresh();
 }
 saveDraft.addEventListener('click',()=>{
  if(!currentId||!drafts.has(currentId))return;
  const record=formRecord(),saved=store.save(currentId,record.verdict,record.comment);
  if(saved){drafts.delete(currentId);commentEdited=false;fill();}
  feedback(saved);
 });
 function open(){if(!catalog.some(g=>g.id===select.value))return;currentId=select.value;commentEdited=false;fill();openGame(currentId);}
 $('review-open').addEventListener('click',open);
 $('review-pass').addEventListener('change',save);$('review-fail').addEventListener('change',save);
 $('review-comment').addEventListener('focus',()=>{commentEdited=false;});
 $('review-comment').addEventListener('compositionstart',()=>{commentEdited=true;});
 $('review-comment').addEventListener('input',()=>{commentEdited=true;save();});
 document.defaultView?.addEventListener?.('storage',event=>{
  if(event.key!==REVIEW_STORAGE_KEY&&event.key!==null)return;
  // removeItem (review reset, data deletion) sends newValue null; clear() sends key null.
  const removed=event.key===REVIEW_STORAGE_KEY?event.newValue===null:event.storageArea?.getItem?.(REVIEW_STORAGE_KEY)===null;
  if(removed){
   // Never keep this tab's drafts or unsaved edits once another tab has reset the reviews.
   const loaded=store.discardPending();drafts.clear();commentEdited=false;
   if(currentId)fill();else refresh();
   $('review-storage-status').textContent=loaded&&!store.error?'':translate('保存できません。評価出力でデータを保存してください。');
   return;
  }
  const focused=document.activeElement===$('review-comment'),local=currentId?formRecord():null;
  const loaded=store.reload();
  if(loaded&&currentId&&focused&&commentEdited){
   const remote=store.get(currentId);
   if(remote.comment!==local.comment||remote.verdict!==local.verdict)drafts.set(currentId,local);
  }
  if(currentId)fill({preserveComment:focused});else refresh();
  $('review-storage-status').textContent=loaded&&!store.error?'':translate('保存できません。評価出力でデータを保存してください。');
 });
 // A conflicting edit remains a tab-local draft even after blur or navigation.
 $('review-comment').addEventListener('blur',()=>{if(currentId)fill();commentEdited=false;});
 // Typing a comment must not throw a ring or consume WASD/space in a game.
 // Keyup still reaches the game so keys held before focusing the panel release.
 for(const id of['review-panel','review-export-dialog','review-reset-dialog','settings-dialog'])$(id).addEventListener('keydown',e=>e.stopPropagation());
 function showExport(){
  const data=store.export();data.summary={total:data.games.length,pass:0,fail:0,unrated:0};
  for(const game of data.games){const draft=drafts.get(game.id);if(draft)game.evaluation={...draft,verdict:draft.verdict||'unrated'};data.summary[game.evaluation.verdict]++;}
  exported=JSON.stringify(data,null,2);$('review-output').value=exported;$('review-export-status').textContent='';$('review-export-dialog').showModal();
 }
 for(const id of['review-export','review-panel-export'])$(id).addEventListener('click',showExport);
 $('review-export-close').addEventListener('click',()=>$('review-export-dialog').close());
 $('review-copy').addEventListener('click',async()=>{try{if(!clipboard?.writeText)throw Error('Clipboard unavailable');await clipboard.writeText(exported);$('review-export-status').textContent=translate('コピーしました');}catch{$('review-output').focus();$('review-output').select();$('review-export-status').textContent=translate('コピーできませんでした。選択中のJSONをコピーするか、JSON保存を使ってください。');}});
 $('review-download').addEventListener('click',()=>{try{download(exported,'noel-ark-reviews-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json');$('review-export-status').textContent=translate('JSONファイルを出力しました');}catch{$('review-export-status').textContent=translate('ファイルを保存できませんでした。コピーを使ってください。');}});
 for(const id of['review-reset','review-panel-reset'])$(id).addEventListener('click',()=>$('review-reset-dialog').showModal());
 $('review-reset-cancel').addEventListener('click',()=>$('review-reset-dialog').close());
 $('review-reset-confirm').addEventListener('click',()=>{const saved=store.reset();if(saved){drafts.clear();commentEdited=false;}$('review-reset-dialog').close();if(currentId)fill();else refresh();feedback(saved);if(saved)$('review-save-status').textContent=translate('評価をリセットしました');exported='';$('review-output').value='';});
 $('review-settings').addEventListener('click',()=>$('settings-dialog').showModal());$('review-settings-close').addEventListener('click',()=>$('settings-dialog').close());
 if(store.error)$('review-storage-status').textContent=translate('保存済みの評価を読み込めませんでした。');refresh();
 return{store,refresh,get currentId(){return currentId;}};
}
