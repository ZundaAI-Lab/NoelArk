import {t} from './i18n.js';
import {REVIEW_DRAFT_STORAGE_KEY} from './review-drafts.js';

export function deleteGameData(storage=globalThis.localStorage,draftStorage){
 if(!storage)throw Error('Storage unavailable');
 if(draftStorage===undefined){try{draftStorage=globalThis.sessionStorage;}catch{}}
 const saved=[];
 for(let i=0;i<storage.length;i++){const key=storage.key(i);if(key?.startsWith('noel-'))saved.push([storage,key,storage.getItem(key)]);}
 const draft=draftStorage?.getItem(REVIEW_DRAFT_STORAGE_KEY);
 if(draft!=null)saved.push([draftStorage,REVIEW_DRAFT_STORAGE_KEY,draft]);
 try{for(const [target,key] of saved)target.removeItem(key);}
 catch(error){for(const [target,key,value] of saved){try{if(value!==null)target.setItem(key,value);}catch{}}throw error;}
 return saved.length;
}

export function installDataReset({document=globalThis.document,storage,reload=()=>globalThis.location.reload(),onOpen=()=>{}}={}){
 const settings=document.getElementById('settings-dialog');
 const section=document.createElement('div');section.className='settings-data';
 const open=document.createElement('button');open.id='data-reset-open';open.type='button';open.className='data-danger';open.textContent=t('データを削除');section.append(open);settings.append(section);
 const dialog=document.createElement('dialog');dialog.id='data-reset-dialog';dialog.setAttribute('aria-labelledby','data-reset-title');dialog.setAttribute('aria-describedby','data-reset-description data-reset-warning');
 dialog.innerHTML='<h2 id="data-reset-title">保存データを削除しますか？</h2><p id="data-reset-description">このブラウザのプレゼント、ハイスコア、評価・コメント、言語設定をすべて削除します。</p><p id="data-reset-warning">削除すると元に戻せません。</p><p id="data-reset-error" role="alert"></p><div class="data-reset-actions"><button id="data-reset-cancel" type="button" autofocus>キャンセル</button><button id="data-reset-confirm" type="button" class="data-danger">削除して初期化</button></div>';
 document.body.append(dialog);
 const cancel=document.getElementById('data-reset-cancel'),confirm=document.getElementById('data-reset-confirm'),error=document.getElementById('data-reset-error');let busy=false;
 open.addEventListener('click',()=>{onOpen();error.textContent='';dialog.showModal();cancel.focus();});
 cancel.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('keydown',e=>e.stopPropagation());
 dialog.addEventListener('close',()=>{if(!busy)open.focus();});
 dialog.addEventListener('click',e=>{if(e.target!==dialog||busy)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();});
 confirm.addEventListener('click',()=>{
  if(busy||!dialog.open)return;busy=true;confirm.disabled=true;
  try{deleteGameData(storage);reload();}
  catch{busy=false;confirm.disabled=false;error.textContent=t('削除できませんでした。もう一度お試しください。');}
 });
 return{dialog,open};
}
