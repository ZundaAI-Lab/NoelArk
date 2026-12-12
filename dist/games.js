import {bellMelody,ringLanding} from './review-game-rules.js';
import {GAME_TITLES} from './game-titles.js';
import {snowVolley,sweetConveyor,drawPointBursts} from './harsh-outdoor.js';
import {giftResultText,createGiftRules,gameResultText} from './gifts.js';
import {localizeCanvas} from './i18n.js';
import {decorateAction,gameSoundButton} from './game-icons.js';
import {installGameFit} from './game-fit.js';
// Six small, complete fairground games. All session resources belong to one cleanup scope.
export const GAMES = {
  catch: {category:'action', goal:'かごを動かし、15秒間でたくさんの贈り物を受け止めよう。', title:'プレゼント・パレード', icon:'🎁', rules:'かごを指でなぞる・マウスを動かす・左右キーまたはA/Dキーで動かします。15秒間、落ちてくる贈り物を受け止めます。贈り物は10点、金色の星は30点です。'},
  memory: {category:'puzzle', goal:'カードをめくり、同じおもちゃを四組そろえよう。', title:'星くずの記憶', icon:'🧸', rules:'8枚のカードから2枚ずつめくり、同じ絵柄なら組になります。違う絵柄なら再び裏返ります。四組すべてをそろえ、少ない手数で高得点を目指します。'},
  bells: {category:'timing', goal:'光るベルの順番を覚え、三つの旋律を再現しよう。', title:'冬のベル工房', icon:'🔔', rules:'光るベルの順番を覚え、同じ順番でタップします。ラウンドごとに新しい旋律になり、3音・4音・5音と長くなります。間違えると同じ旋律が再生され、3回間違えると終了します。音なしでも遊べます。'},
  rings: {category:'timing', goal:'針が的の中央に来たら輪を投げ、5投で高得点を目指そう。', title:'スター・リング', icon:'◎', rules:'動く金の針が的の中央に近づいたときに、投げるボタンまたはスペースキーを押します。輪が棒に通ると60点、中央で通ると100点です。棒から外れると0点です。5投で終了します。'},
  snow: {category:'action', goal:'動く的を狙い、30秒以内に雪玉を当てよう。', title:'スノーボール・クラブ', icon:'❄', rules:'雪玉から的へドラッグして狙い、離して投げます。雪玉が飛んでいる間も的は動きます。当たると20点、中心付近なら30点です。30秒または8投で終了します。'},
  sweets: {category:'craft', goal:'流れるお菓子を注文に合わせ、九人のお客さんへ届けよう。', title:'お菓子のコンシェルジュ', icon:'🍰', rules:'ベルトのお菓子を、同じ絵柄を注文したお客さんへドラッグします。各注文は2品で、待ち時間がなくなると次のお客さんに交代します。1品40点、注文完成でさらに20点を獲得し、3件完成するごとにベルトが速くなります。'}
};
for(const [id,game] of Object.entries(GAMES))game.title=GAME_TITLES[id].ja;

export function createArcade({audio=null,onComplete=()=>{},rewardHint=()=>'',toast=()=>{},sound=()=>{}}={}) {
  const dialog=document.getElementById('game-dialog'), body=document.getElementById('game-body'), title=document.getElementById('game-title');
  const resultRules=createGiftRules();
  let dispose=[], current=null, active=false, frame=0, finishDock=null, resultLabel=null, giftLabel=null, replay=null, leave=null,gameFit=null;
  function cleanup(){if(current==='bells')audio?.endGame();active=false;cancelAnimationFrame(frame);frame=0;for(const fn of dispose.splice(0))fn();}
  function listen(el,type,fn,opts){el.addEventListener(type,fn,opts);dispose.push(()=>el.removeEventListener(type,fn,opts));}
  function later(fn,ms){const id=setTimeout(()=>{if(active)fn();},ms);dispose.push(()=>clearTimeout(id));return id;}
  function safeSound(note='bell'){try{sound(note);}catch{}}
  function best(id){try{return Number(localStorage.getItem('noel-best-'+id))||0;}catch{return 0;}}
  function save(id,n){try{localStorage.setItem('noel-best-'+id,String(Math.max(best(id),n)));}catch{}}
  function clearFit(){gameFit?.dispose();gameFit=null;}
  function close(){cleanup();clearFit();if(dialog.open)dialog.close();current=null;}
  dialog.querySelector('.close').addEventListener('click',close);
  dialog.addEventListener('cancel',()=>{cleanup();clearFit();current=null;});
  dialog.addEventListener('close',()=>{cleanup();clearFit();current=null;});
  function button(label,fn,primary=false){const b=document.createElement('button');b.textContent=label;if(primary)b.className='primary';b.type='button';b.addEventListener('click',e=>{if(!b.disabled)fn(e);});return decorateAction(b,label);}
  function open(id){if(!GAMES[id])return;cleanup();current=id;active=true;const g=GAMES[id];title.textContent=g.title;document.getElementById('game-kicker').textContent='NOËL ARCADE';body.replaceChildren();
    clearFit();const intro=document.createElement('div');intro.className='game-result';intro.innerHTML=`<div style="font-size:62px;line-height:1.5">${g.icon}</div><p class="game-rules">${g.goal}</p><details class="game-rules"><summary>遊び方</summary><p>${g.rules}</p></details><p style="color:#d7bd86;font-size:14px">最高記録 ${best(id)} pt</p>`;
    const hint=rewardHint(id);if(hint){const gift=document.createElement('p');gift.className='gift-condition';gift.textContent=hint;intro.append(gift);}const actions=document.createElement('div');actions.className='game-actions';actions.append(button('はじめる',()=>start(id),true));if(id==='bells'&&audio)actions.append(gameSoundButton(audio));intro.append(actions);body.append(intro);if(!dialog.open)dialog.showModal();}
  function result(score,detail){if(!active)return;const id=current;cleanup();score=Math.max(0,Math.round(score));save(id,score);const reward=onComplete(id,score);
    points(score);message('');const freeze=el=>{for(const child of el.children){if(['BUTTON','INPUT','SELECT','TEXTAREA'].includes(child.tagName.toUpperCase()))child.disabled=true;freeze(child);}};freeze(area());area().inert=true;resultLabel.textContent=gameResultText(score,resultRules.get(id));giftLabel.textContent=giftResultText(reward);decorateAction(replay,'もう一度');finishDock.setAttribute('data-complete','true');replay.disabled=leave.disabled=true;const unlock=setTimeout(()=>{replay.disabled=leave.disabled=false;},450);dispose.push(()=>clearTimeout(unlock));}
  function start(id){cleanup();current=id;active=true;body.innerHTML='<div class="game-score"><span id="arcade-progress"></span><span id="arcade-points">0 pt</span></div><div class="game-area" id="arcade-area"></div><div id="arcade-message" aria-live="polite" style="min-height:38px;text-align:center;padding-top:13px;color:#c2d7c9;font-size:15px"></div>';
    const objective=document.createElement('p');objective.className='game-rules';objective.style.cssText='text-align:center;font-size:16px;margin:0';objective.textContent=GAMES[id].goal;body.prepend(objective);
    const playContent=document.createElement('div');playContent.className='game-play-content';playContent.append(...body.childNodes);body.append(playContent);
    finishDock=document.createElement('div');finishDock.className='game-finish-dock';const outcome=document.createElement('div');outcome.className='game-finish-outcome';outcome.setAttribute('aria-live','polite');outcome.setAttribute('aria-atomic','true');resultLabel=document.createElement('span');resultLabel.className='game-finish-status';giftLabel=document.createElement('span');giftLabel.className='game-finish-gift';outcome.append(resultLabel,giftLabel);const actions=document.createElement('div');actions.className='game-actions';replay=button('やり直す',()=>start(id));leave=button('街へ戻る',close);actions.append(replay,leave);
    if(id==='bells'&&audio){audio.beginGame();actions.append(gameSoundButton(audio));}
    finishDock.append(outcome,actions);body.append(finishDock);
    clearFit();({catch:catchGame,memory:memoryGame,bells:bellsGame,rings:ringsGame,snow:snowGame,sweets:sweetsGame})[id]();gameFit=installGameFit(playContent);}
  const area=()=>document.getElementById('arcade-area');
  const progress=t=>document.getElementById('arcade-progress').textContent=t;
  const points=n=>document.getElementById('arcade-points').textContent=Math.round(n)+' pt';
  const message=t=>document.getElementById('arcade-message').textContent=t;
  function canvas(){const c=document.createElement('canvas');c.width=660;c.height=330;c.style.width='100%';c.setAttribute('aria-label',GAMES[current].title+'のプレイ画面');area().append(c);return [c,localizeCanvas(c.getContext('2d'),fn=>dispose.push(fn))];}
  function canvasPoint(c,e){const b=c.getBoundingClientRect();return {x:(e.clientX-b.left)*c.width/b.width,y:(e.clientY-b.top)*c.height/b.height};}
  function backdrop(ctx,t=0){const gr=ctx.createLinearGradient(0,0,0,330);gr.addColorStop(0,'#0c2a3b');gr.addColorStop(1,'#17473e');ctx.fillStyle=gr;ctx.fillRect(0,0,660,330);ctx.fillStyle='#c3e4e155';for(let i=0;i<45;i++){const x=(i*137.5)%660,y=((i*83.1+t*13)%340);ctx.beginPath();ctx.arc(x,y,1+(i%3)*.5,0,Math.PI*2);ctx.fill();}ctx.fillStyle='#b5d7d6';ctx.beginPath();ctx.moveTo(0,305);ctx.quadraticCurveTo(180,278,330,310);ctx.quadraticCurveTo(510,285,660,303);ctx.lineTo(660,330);ctx.lineTo(0,330);ctx.fill();}
  function rafLoop(fn){let last=performance.now();const step=now=>{if(!active)return;const dt=Math.min((now-last)/1000,.05);last=now;fn(dt,now/1000);if(active)frame=requestAnimationFrame(step);};frame=requestAnimationFrame(step);}

  function catchGame(){const [c,ctx]=canvas();let x=330,score=0,time=15,spawn=0,objects=[],caught=0,bursts=[];const keys={};
    listen(c,'pointermove',e=>{x=Math.max(34,Math.min(626,canvasPoint(c,e).x));});listen(c,'pointerdown',e=>{e.preventDefault();x=Math.max(34,Math.min(626,canvasPoint(c,e).x));c.setPointerCapture(e.pointerId);});
    listen(window,'keydown',e=>{if(['ArrowLeft','ArrowRight','a','d','A','D'].includes(e.key)){e.preventDefault();keys[e.key.toLowerCase()]=true;}});listen(window,'keyup',e=>{keys[e.key.toLowerCase()]=false;});listen(window,'blur',()=>{for(const k in keys)delete keys[k];});
    message('');
    rafLoop((dt,t)=>{time=Math.max(0,time-dt);if(keys.arrowleft||keys.a)x-=dt*420;if(keys.arrowright||keys.d)x+=dt*420;x=Math.max(34,Math.min(626,x));spawn-=dt;
      if(spawn<=0){spawn=.42;objects.push({x:30+Math.random()*600,y:-20,v:95+Math.random()*50,star:Math.random()<.2,angle:Math.random()*6});}
      backdrop(ctx,t);for(let i=objects.length-1;i>=0;i--){const o=objects[i];o.y+=o.v*dt;ctx.save();ctx.translate(o.x,o.y);ctx.rotate(Math.sin(t*2+o.angle)*.15);ctx.font='28px serif';ctx.textAlign='center';ctx.fillText(o.star?'⭐':'🎁',0,9);ctx.restore();if(o.y>270&&o.y<298&&Math.abs(o.x-x)<43){score+=o.star?30:10;caught++;bursts.push({x:o.x,y:o.y,age:0,points:o.star?30:10});objects.splice(i,1);safeSound('bell');}else if(o.y>340)objects.splice(i,1);}
      bursts=drawPointBursts(ctx,bursts,dt);ctx.globalAlpha=1;ctx.fillStyle='#bd6c4b';ctx.beginPath();ctx.roundRect(x-38,277,76,28,8);ctx.fill();ctx.strokeStyle='#f4d08d';ctx.lineWidth=4;ctx.beginPath();ctx.arc(x,280,28,Math.PI,0);ctx.stroke();ctx.fillStyle='#ffdfa0';ctx.fillRect(x-38,279,76,4);ctx.font='15px sans-serif';ctx.fillStyle='#ffe8b9';ctx.textAlign='center';ctx.fillText('NOËL',x,299);progress('残り '+Math.ceil(time)+' 秒');points(score);if(time===0)result(score,String(caught));});}

  function memoryGame(){const icons=['🎁','🧸','🔔','⭐'],cards=[...icons,...icons].sort(()=>Math.random()-.5);let picks=[],matched=new Set(),turns=0,locked=false;area().style.minHeight='260px';const grid=document.createElement('div');grid.className='game-grid';grid.style.gridTemplateColumns='repeat(4,1fr)';area().append(grid);const btns=cards.map((icon,i)=>{const b=button('✧',()=>flip(i));b.style.height='92px';b.style.background='linear-gradient(145deg,#26493d,#102e37)';b.setAttribute('aria-label','カード '+(i+1)+' をめくる');grid.append(b);return b;});progress('見つけた組 0 / 4');message('');
    function flip(i){if(locked||matched.has(i)||picks.includes(i))return;btns[i].textContent=cards[i];btns[i].setAttribute('aria-label','カード '+(i+1)+' '+cards[i]);picks.push(i);btns[i].disabled=true;safeSound('bell');if(picks.length<2)return;turns++;progress(`見つけた組 ${matched.size/2} / 4 · ${turns}手`);const [a,b]=picks;if(cards[a]===cards[b]){matched.add(a);matched.add(b);btns[a].style.borderColor=btns[b].style.borderColor='#e7c78b';btns[a].style.background=btns[b].style.background='#425646';btns[a].disabled=btns[b].disabled=true;picks=[];points(Math.max(matched.size===8?100:0,matched.size/2*100-(turns-matched.size/2)*20));progress(`見つけた組 ${matched.size/2} / 4 · ${turns}手`);message('');if(matched.size===8){locked=true;later(()=>result(Math.max(100,400-(turns-4)*20),`${turns}手で、すべてのおもちゃをそろえました。`),650);}}else{locked=true;btns.forEach(b=>b.disabled=true);message('');later(()=>{btns[a].textContent=btns[b].textContent='✧';btns[a].setAttribute('aria-label','カード '+(a+1)+' をめくる');btns[b].setAttribute('aria-label','カード '+(b+1)+' をめくる');picks=[];locked=false;btns.forEach((b,i)=>b.disabled=matched.has(i));},850);}}
  }

  function bellsGame(){const labels=['ド','ミ','ソ','シ'],colors=['#cf776a','#d9bb6d','#72b6aa','#8d91ca'];let round=0,sequence=[],entered=0,mistakes=0,score=0,locked=true;const grid=document.createElement('div');grid.className='game-grid';grid.style.gridTemplateColumns='repeat(4,1fr)';grid.style.paddingTop='50px';area().append(grid);const btns=labels.map((s,i)=>{const b=button('🔔',()=>hit(i));b.innerHTML=`<span style="font-size:42px">🔔</span><br><span style="font-size:17px">${s}</span>`;b.style.height='130px';b.style.borderColor=colors[i];b.setAttribute('aria-label',s+'のベル');grid.append(b);return b;});
    function flash(i){const b=btns[i];b.style.opacity='1';b.style.background=colors[i];b.style.transform='translateY(-4px)';if(audio)audio.cue('bell',[523.25,659.25,783.99,987.77][i],.99,.13);else safeSound('bell'+i);later(()=>{b.style.opacity='';b.style.background='';b.style.transform='';},340);}
    function replay(){locked=true;entered=0;btns.forEach(b=>b.disabled=true);message('よく見て、順番を覚えよう');progress(`演奏 ${round+1} / 3 · ミス ${mistakes} / 3`);sequence.forEach((n,i)=>later(()=>flash(n),650+i*600));later(()=>{locked=false;btns.forEach(b=>b.disabled=false);message('あなたの番！ 同じ順番でタップ');},700+sequence.length*600);}
    function next(){sequence=bellMelody(round+3,sequence);replay();}
    function hit(i){if(locked)return;flash(i);if(sequence[entered]!==i){audio?.cue('wood',142,.16,.07,.12);mistakes++;locked=true;btns.forEach(b=>b.disabled=true);message('もう一度、旋律を聴いてみよう');if(mistakes>=3)later(()=>result(score,'小さなベルの旋律が、街に響きました。'),650);else later(replay,850);return;}entered++;message('✓ '+entered+' / '+sequence.length);if(entered===sequence.length){locked=true;btns.forEach(b=>b.disabled=true);score+=sequence.length*15+50;audio?.cue('pluck',1046.5,.48,.06,.16);points(score);round++;progress(`✓ ${round} / 3 · ${mistakes} / 3`);message('');if(round===3)later(()=>result(score,'3つの旋律を演奏しました。メリークリスマス！'),800);else later(next,1000);}}
    next();}

  function ringsGame(){
    const [c,ctx]=canvas();let phase=0,shots=0,score=0,waiting=false,target=.55,flight=0,landing=null;
    const controls=document.createElement('div');controls.className='game-actions';
    const fire=button('輪を投げる',throwRing,true);controls.append(fire);area().append(controls);
    progress('投げた輪 0 / 5');message('');
    function throwRing(){
      if(waiting||!active)return;waiting=true;fire.disabled=true;
      landing=ringLanding((Math.sin(phase)+1)/2,target);shots++;flight=0;
      progress('投げた輪 '+shots+' / 5');
    }
    listen(window,'keydown',e=>{if(e.code==='Space'&&!e.repeat){e.preventDefault();throwRing();}});
    rafLoop((dt,t)=>{
      if(!waiting)phase+=dt*(2.4+shots*.23);
      else if(flight<1){flight=Math.min(1,flight+dt/.85);if(flight===1){
        score+=landing.score;points(score);message(landing.hit?(landing.score===100?'PERFECT! 棒に通った +100':'入った！ +60'):'外れた');
        if(landing.hit)safeSound('bell');
        later(()=>{if(shots===5){result(score,'5つの輪を投げました。');return;}target=.25+Math.random()*.5;landing=null;waiting=false;fire.disabled=false;message('');},750);
      }}
      backdrop(ctx,t);const pegX=75+target*510,p=(Math.sin(phase)+1)/2;
      ctx.fillStyle='#35525b';ctx.beginPath();ctx.ellipse(pegX,180,58,18,0,0,Math.PI*2);ctx.fill();

      const f=landing?flight:0,fx=landing?330+(pegX+landing.offset-330)*f:330;
      const fy=landing?270+(landing.hit?165-270:185-270)*f-Math.sin(f*Math.PI)*145:270;
      const rx=42-10*f,ry=18-6*f;
      const ring=(a,b)=>{ctx.strokeStyle=landing&&f===1&&!landing.hit?'#bc9181':'#f8d580';ctx.lineWidth=6;ctx.beginPath();ctx.ellipse(fx,fy,rx,ry,0,a,b);ctx.stroke();};
      ring(Math.PI,Math.PI*2);
      ctx.fillStyle='#b47d55';ctx.fillRect(pegX-5,80,10,98);ctx.fillStyle='#ffe4a1';ctx.beginPath();ctx.ellipse(pegX,80,6,4,0,0,Math.PI*2);ctx.fill();
      ring(0,Math.PI);
      ctx.fillStyle='#061a24';ctx.fillRect(75,211,510,20);
      ctx.fillStyle='#497d74';ctx.fillRect(pegX-22,211,44,20);ctx.fillStyle='#d4bd7c';ctx.fillRect(pegX-8,211,16,20);
      ctx.fillStyle='#fff0ba';ctx.fillRect(75+p*510-3,205,6,32);
      ctx.textAlign='center';ctx.font='16px sans-serif';ctx.fillText('棒の真下で投げよう',330,318);
    });
  }

  function outdoorHost(){return {canvas,point:canvasPoint,listen,loop:rafLoop,backdrop,progress,points,result,sound:()=>safeSound('bell')};}
  function snowGame(){snowVolley(outdoorHost());}
  function sweetsGame(){sweetConveyor(outdoorHost());}

  return {open,close};
}

