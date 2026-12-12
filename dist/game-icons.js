// Reuse the same mute switch in the indoor and outdoor game controls.
export function gameSoundButton(audio){
 const button=document.createElement('button');
 button.type='button';
 function refresh(){
  const enabled=audio.gameSoundEnabled();
  decorateAction(button,enabled?'音 ON':'音 OFF');
  button.setAttribute('aria-pressed',String(enabled));
 }
 button.onclick=()=>{audio.setGameSound(!audio.gameSoundEnabled());refresh();};
 refresh();
 return button;
}

// Action pictograms retain translated names for keyboard and screen-reader users.
const actions=new Map([['はじめる','▶'],['もう一度','↻'],['やり直す','↻'],['部屋へ戻る','🚪'],['街へ戻る','🚪'],['輪を投げる','◎'],['音 ON','🔊'],['音 OFF','🔇']]);
export function decorateAction(button,label,glyph=actions.get(label)){
 if(!glyph)return button;
 button.textContent=glyph;button.setAttribute('aria-label',label);button.setAttribute('title',label);
 const classes=button.className||'';if(!classes.includes('game-icon-button'))button.className=(classes+' game-icon-button').trim();return button;
}
