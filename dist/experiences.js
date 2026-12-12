import {giftResultText,createGiftRules,gameResultText} from './gifts.js';
import {localizeCanvas} from './i18n.js';
import {decorateAction,gameSoundButton} from './game-icons.js';
import {installGameFit} from './game-fit.js';
// This module shares lifecycle and accessible controls, never game rules.
export function createExperiences({rooms=[],audio=null,onComplete=()=>{},rewardHint=()=>''}={}){
 const dialog=document.getElementById('game-dialog'),body=document.getElementById('game-body'),title=document.getElementById('game-title'),kicker=document.getElementById('game-kicker');
 const catalog=new Map(rooms.map(room=>[room.experience.id,{room,...room.experience}]));
 const resultRules=createGiftRules(rooms);
 let disposers=[],visualDisposers=[],active=false,current=null,epoch=0;
 const clean=(clearVisual=true)=>{if(current?.audio)audio?.endGame?.(!clearVisual);active=false;epoch++;for(const f of disposers.splice(0))f();if(clearVisual)for(const f of visualDisposers.splice(0))f();};
 const close=()=>{clean();current=null;if(dialog.open)dialog.close();};
 const best=id=>{try{return Number(localStorage.getItem('noel-bespoke-'+id))||0;}catch{return 0;}};
 const element=(tag,text,parent=body)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;parent.append(el);return el;};
 const button=(text,fn,parent=body)=>{const b=element('button',text,parent);b.type='button';b.onclick=e=>{if(!b.disabled)fn(e);};return decorateAction(b,text);};
 function soundButton(parent){parent.append(gameSoundButton(audio));}
 function open(id){const game=catalog.get(id);if(!game)return;clean();current=game;audio?.focusExperience?.(!!game.audio);title.textContent=game.title;kicker.textContent=game.room.title;body.replaceChildren();const intro=element('section',undefined);intro.className='bespoke-intro';element('p',game.goal||game.rules,intro);if(game.goal&&game.rules!==game.goal){const help=element('details',undefined,intro);help.className='play-help';element('summary','遊び方',help);element('p',game.rules,help);}const hint=rewardHint(id);if(hint)element('p',hint,intro).className='gift-condition';const b=button('はじめる',start,intro);b.className+=' primary';if(game.audio&&audio)soundButton(intro);if(!dialog.open)dialog.showModal();}
 function start(){if(!current)return;clean();active=true;const token=epoch,g=current;if(g.audio)audio?.beginGame?.();body.replaceChildren();
  const playContent=element('div');playContent.className='game-play-content';
  const objective=element('p',g.goal||g.rules,playContent);objective.className='play-objective';
  const root=element('div',undefined,playContent);root.className='bespoke-play';const stage=element('div',undefined,root);stage.className='bespoke-stage';const controls=element('div',undefined,root);controls.className='bespoke-controls';const status=element('p',undefined,playContent);status.className='bespoke-status';status.setAttribute('aria-live','polite');
  const bottom=element('div');bottom.className='game-finish-dock';const outcome=element('div',undefined,bottom);outcome.className='game-finish-outcome';outcome.setAttribute('aria-live','polite');const resultLabel=element('span','',outcome),scoreLabel=element('span','',outcome),giftLabel=element('span','',outcome);resultLabel.className='game-finish-status';scoreLabel.className='game-finish-score';giftLabel.className='game-finish-gift';outcome.setAttribute('aria-atomic','true');const actions=element('div',undefined,bottom);actions.className='game-actions';const replay=button('やり直す',start,actions),leave=button('部屋へ戻る',close,actions);if(g.audio&&audio)soundButton(actions);
  const alive=()=>active&&token===epoch;
  const listen=(el,event,fn)=>{const release=['pointerup','pointercancel','lostpointercapture','keyup','blur'].includes(event);const safe=(...args)=>{if(alive()&&(!el.disabled||release))fn(...args)};el.addEventListener(event,safe);disposers.push(()=>el.removeEventListener(event,safe));};
  const ranges=new Map();
  const api={root:controls,
   panel(className='',parent=controls){const p=element('div',undefined,parent);p.className='bespoke-panel '+className;return p;},
   text(text,parent=controls){return element('p',text,parent);},
   button(text,fn,parent=controls){const b=element('button',text,parent);b.type='button';listen(b,'click',fn);return decorateAction(b,text);},
   iconButton(label,glyph,fn,parent=controls){return decorateAction(this.button(label,fn,parent),label,glyph);},
   cue(...args){if(alive())audio?.cue?.(...args);},
   sustain(...args){if(alive())audio?.sustain?.(...args);},
   // Look ahead a few frames on the same clock that drives hit detection.
   score(events){
    let next=0;
    return time=>{
     while(next<events.length&&events[next][0]<=time+.07){
      const [at,kind,hz,len,volume]=events[next++];
      if(at>=time-.05)api.cue(kind,hz,len,volume,at-time);
     }
    };
   },
   range(label,min,max,value,onInput,parent=controls,step=1){const wrap=element('label',undefined,parent);wrap.className='bespoke-range';const caption=element('span',label,wrap),out=element('output',String(value),wrap),input=element('input',undefined,wrap);input.type='range';input.min=min;input.max=max;input.step=step;input.value=value;input.setAttribute('aria-label',label);ranges.set(label,{input,out});listen(input,'input',()=>{out.value=input.value;out.textContent=input.value;onInput(Number(input.value));});return input;},
   syncRange(target,value){if(!alive())return;const entry=typeof target==='string'?ranges.get(target):[...ranges.values()].find(r=>r.input===target);if(!entry)return;entry.input.value=String(value);entry.out.value=String(value);entry.out.textContent=String(value);},
   canvas(width=660,height=360){const canvas=element('canvas',undefined,stage);canvas.width=width;canvas.height=height;canvas.setAttribute('aria-label',g.title+'の盤面');canvas.style.touchAction='none';const ctx=localizeCanvas(canvas.getContext('2d'),fn=>visualDisposers.push(fn));return{canvas,ctx,point(e){const rect=canvas.getBoundingClientRect();return{x:(e.clientX-rect.left)*width/rect.width,y:(e.clientY-rect.top)*height/rect.height};}};},
   tone(frequency,duration,type,volume){if(!alive())return;if(g.audio)return api.cue("pluck",frequency,duration,volume);const cancel=audio?.tone?.(frequency,duration,type,volume);if(cancel)disposers.push(cancel);},
   listen,onCleanup(fn){disposers.push(fn);},
   delay(fn,ms){const id=setTimeout(()=>{if(alive())fn();},ms);disposers.push(()=>clearTimeout(id));return id;},
   loop(fn){let frame=0,last=performance.now(),time=0;const tick=now=>{if(!alive())return;const dt=Math.min((now-last)/1000,.05);last=now;time+=dt;fn(dt,time);if(alive())frame=requestAnimationFrame(tick);};frame=requestAnimationFrame(tick);disposers.push(()=>cancelAnimationFrame(frame));},
   status(text){if(alive()&&status.textContent!==text)status.textContent=text;},
   finish(score,detail){if(!alive())return;clean(false);const maximum=Number.isFinite(g.reward?.maxScore)?g.reward.maxScore:100;score=Math.max(0,Math.min(maximum,Math.round(Number(score)||0)));try{localStorage.setItem('noel-bespoke-'+g.id,String(Math.max(score,best(g.id))));}catch{}const reward=onComplete(g.id,score);const freeze=el=>{for(const child of el.children){if(['BUTTON','INPUT','SELECT','TEXTAREA'].includes(child.tagName.toUpperCase()))child.disabled=true;freeze(child);}};freeze(controls);controls.inert=true;stage.inert=true;status.textContent='';scoreLabel.textContent=maximum===100?score+' / 100':score+' pt';resultLabel.textContent=gameResultText(score,resultRules.get(g.id));giftLabel.textContent=giftResultText(reward);decorateAction(replay,'もう一度');bottom.setAttribute('data-complete','true');replay.disabled=leave.disabled=true;const unlock=setTimeout(()=>{replay.disabled=leave.disabled=false;},450);disposers.push(()=>clearTimeout(unlock));}
  };
  try{g.start(api);if(!controls.querySelector('.bespoke-range')&&controls.children.length<=3)root.className+=' direct-play';const fit=installGameFit(playContent);visualDisposers.push(fit.dispose);}catch(error){clean();console.error('Experience failed',g.id,error);root.replaceChildren();element('p','体験を開始できませんでした。',root);}
 }
 dialog.querySelector('.close').addEventListener('click',close);
 dialog.addEventListener('cancel',()=>{clean();current=null;});dialog.addEventListener('close',()=>{clean();current=null;});
 return{open,close,catalog};
}
