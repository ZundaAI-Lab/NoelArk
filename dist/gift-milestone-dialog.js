import {GIFT_MILESTONES} from './gift-milestones.js';
import {getLanguage,onLanguageChange} from './i18n.js';

// Presentation only: thresholds are owned by gift-milestones.js and unlock
// status is read from its enabled set. Refresh after the world sync, on open,
// or on language change; never poll the scene or mutate gifts/world state.
const LABELS=Object.freeze({
  bands:'ロボット楽団',boats:'ランタン船',gondola:'空中ゴンドラ',
  treeLights:'樹木イルミネーション',aurora:'オーロラ',
  neonArt:'ネオンアート',festival:'聖夜の光の祭典',fireworks:'星空の花火大会'
});

export function installGiftMilestoneDialog({gifts,milestones}){
  const byId=id=>document.getElementById(id);
  const trigger=byId('gift-milestones-btn'),dialog=byId('gift-milestones-dialog');
  const mapCount=byId('gift-count'),list=byId('gift-milestones-list');
  const rows=GIFT_MILESTONES.map(step=>{
    const row=document.createElement('li');row.className='gift-milestone-row';
    const threshold=document.createElement('span');threshold.className='gift-milestone-threshold';
    // The counter suffix is language-dependent, not a global translation of 個.
    threshold.dataset.noI18n='true';
    const label=document.createElement('span');label.className='gift-milestone-name';label.textContent=LABELS[step.id];
    const state=document.createElement('span');state.className='gift-milestone-state';
    const icon=document.createElement('span');icon.className='gift-milestone-icon';icon.setAttribute('aria-hidden','true');
    const status=document.createElement('span');state.append(icon,status);
    row.append(threshold,label,state);list.append(row);
    return {step,row,threshold,icon,status};
  });
  function refresh(){
    mapCount.textContent=String(gifts.count);
    if(!dialog.open)return;
    for(const {step,row,threshold,icon,status} of rows){
      const enabled=milestones.isEnabled(step.id);
      row.classList.toggle('is-unlocked',enabled);
      threshold.textContent=getLanguage()==='ja'?`${step.count}個`:`${step.count} gifts`;
      icon.textContent=enabled?'✓':'🔒';
      status.textContent=enabled?'解放済み':'未解放';
    }
  }
  trigger.addEventListener('click',()=>{
    if(dialog.open)return;
    // Keep the parent map open and inert underneath; native modal stacking
    // restores its focus and scroll position when this child closes.
    dialog.showModal();refresh();
  });
  dialog.querySelector('.close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog)return;
    const rect=dialog.getBoundingClientRect();
    if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();
  });
  onLanguageChange(refresh);
  return {refresh};
}
