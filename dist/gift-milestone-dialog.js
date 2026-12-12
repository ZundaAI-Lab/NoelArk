import {GIFT_MILESTONES} from './gift-milestones.js';
import {getLanguage,onLanguageChange} from './i18n.js';

const LABELS=Object.freeze({
  bands:'ロボット楽団',boats:'ランタン船',gondola:'空中ゴンドラ',
  treeLights:'樹木イルミネーション',aurora:'オーロラ',
  neonArt:'ネオンアート',festival:'聖夜の光の祭典',fireworks:'星空の花火大会'
});

export function installGiftMilestoneDialog({gifts,milestones,onChange}){
  const byId=id=>document.getElementById(id);
  const trigger=byId('gift-milestones-btn'),dialog=byId('gift-milestones-dialog');
  const mapCount=byId('gift-count'),list=byId('gift-milestones-list');
  const notice=document.createElement('p');
  notice.setAttribute('role','status');notice.hidden=true;notice.dataset.noI18n='true';
  dialog.append(notice);
  const unsaved=new Set();
  const rows=GIFT_MILESTONES.map(step=>{
    const item=document.createElement('li');
    const row=document.createElement('label');row.className='gift-milestone-row';
    const threshold=document.createElement('span');threshold.className='gift-milestone-threshold';
    // The counter suffix is language-dependent, not a global translation of 個.
    threshold.dataset.noI18n='true';
    const label=document.createElement('span');label.className='gift-milestone-name';label.textContent=LABELS[step.id];
    const state=document.createElement('span');state.className='gift-milestone-state';
    const status=document.createElement('span');status.dataset.noI18n='true';
    const toggle=document.createElement('input');
    toggle.type='checkbox';toggle.id='reward-'+step.id;
    label.id=toggle.id+'-name';threshold.id=toggle.id+'-count';
    toggle.setAttribute('aria-labelledby',label.id);
    toggle.setAttribute('aria-describedby',threshold.id);
    toggle.addEventListener('change',()=>{
      if(milestones.setEnabled(step.id,toggle.checked))unsaved.delete(step.id);
      else unsaved.add(step.id);
      onChange();
      refresh();
    });
    state.append(status,toggle);
    row.append(threshold,label,state);item.append(row);list.append(item);
    return {step,row,threshold,toggle,status};
  });
  function refresh(){
    mapCount.textContent=String(gifts.count);
    if(!dialog.open)return;
    const ja=getLanguage()==='ja';
    for(const {step,row,threshold,toggle,status} of rows){
      const unlocked=milestones.isUnlocked(step.id),enabled=milestones.isEnabled(step.id);
      if(!unlocked)unsaved.delete(step.id);
      row.classList.toggle('is-unlocked',unlocked);
      row.classList.toggle('is-enabled',enabled);
      toggle.disabled=!unlocked;
      toggle.checked=enabled;
      threshold.textContent=ja?`${step.count}個`:`${step.count} gifts`;
      status.textContent=ja?(unlocked?(enabled?'有効':'無効'):'未解放'):(unlocked?(enabled?'On':'Off'):'Locked');
    }
    notice.hidden=unsaved.size===0;
    notice.textContent=notice.hidden?'':ja?'設定を保存できませんでした。このタブでのみ反映されます。':'Could not save changes. They apply only in this tab.';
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
