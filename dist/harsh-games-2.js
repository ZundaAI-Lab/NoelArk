import {mirrorCenters,mirrorSolution,mirrorSource,mirrorReceiver,traceMirrors,harpWaveforms} from './review-mirror-harp-models.js';
export {mirrorCenters,mirrorSolution,traceMirrors} from './review-mirror-harp-models.js';
import {trainDispatch} from './review-later-games.js';
export {trainDispatch} from './review-later-games.js';
import {DIVE_LIMIT,DIVE_AIR_RATE,clamPosition,jellyPosition} from './review-later-models.js';
import {bridgeBuilder} from './r4-bridge.js';
export {bridgeBuilder,bridgeNodes,bridgeCandidates} from './r4-bridge.js';
// Eight separately authored games. Shared code below draws objects and owns pointer capture only.
const C={bg:'#102d3b',line:'#527982',gold:'#efd18d',mint:'#9ce5c3',red:'#f39495',blue:'#8bc9e9',paper:'#e9eadc'};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function surface(api){const b=api.canvas(660,400),q=b.ctx;return{...b,q,clear(){q.fillStyle=C.bg;q.fillRect(0,0,660,400)},line(points,color=C.gold,w=3){q.beginPath();points.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.strokeStyle=color;q.lineWidth=w;q.lineCap='round';q.stroke()},circle(x,y,r,color=C.gold){q.beginPath();q.arc(x,y,r,0,Math.PI*2);q.fillStyle=color;q.fill()},ring(x,y,r,color=C.gold,w=3){q.beginPath();q.arc(x,y,r,0,Math.PI*2);q.strokeStyle=color;q.lineWidth=w;q.stroke()},rect(x,y,w,h,color){q.fillStyle=color;q.fillRect(x,y,w,h)},text(s,x,y,color=C.paper,size=20){q.fillStyle=color;q.font=size+'px sans-serif';q.textAlign='center';q.fillText(s,x,y)}}}
function drag(api,b,hit,move,up=()=>{}){let held=null,id;api.listen(b.canvas,'pointerdown',e=>{if(held!==null)return;const p=b.point(e),v=hit(p);if(v===null||v===undefined||v===false)return;held=v;id=e.pointerId;b.canvas.setPointerCapture?.(id);e.preventDefault?.();move(held,p,true)});api.listen(b.canvas,'pointermove',e=>{if(held!==null&&e.pointerId===id)move(held,b.point(e),false)});const release=(e,cancel=false)=>{if(held===null||e.pointerId!==id)return;const h=held;held=null;up(h,b.point(e),cancel)};api.listen(b.canvas,'pointerup',e=>release(e));api.listen(b.canvas,'pointercancel',e=>release(e,true));api.listen(b.canvas,'lostpointercapture',e=>release(e,true));api.onCleanup(()=>{held=null});return()=>held}
function icon(api,label,glyph,fn){return api.iconButton?api.iconButton(label,glyph,fn):api.button(glyph,fn)}
function progress(b,n,total){for(let i=0;i<total;i++)b.circle(330+(i-(total-1)/2)*23,22,6,i<n?C.mint:'#42616a')}
function pearl(b,x,y,r=12){b.circle(x,y,r,'#c7d5de');b.circle(x-2,y-3,r*.77,'#eef7ed');b.circle(x-r*.35,y-r*.4,r*.22,'#fff')}
function shell(b,x,y,open=1){const q=b.q;q.save();q.translate(x,y);q.scale(1,Math.max(.15,open));q.beginPath();q.moveTo(0,17);for(let i=0;i<=16;i++){const a=Math.PI+i*Math.PI/16;q.lineTo(Math.cos(a)*39,Math.sin(a)*35)}q.closePath();q.fillStyle='#c891ad';q.fill();for(let i=0;i<9;i++){const a=Math.PI+i*Math.PI/8;b.line([[0,17],[Math.cos(a)*35,Math.sin(a)*32]],'#efc6d1',2)}q.restore();b.line([[x-39,y+17],[x+39,y+17]],'#ecd6d5',4)}

export function beaconMemory(api){
 const b=surface(api),patterns=[[1,3,1],[3,1,1,3],[1,3,3,1,3]],lengths=[3,4,5];let round=0,sequence=[],phase='demo',clock=0,index=0,lit=false,held=false,hold=0,input=[],sailing=0,done=false,correct=0,total=0;
 function begin(){sequence=patterns[round].slice();if(Math.random()<.5)sequence.reverse();phase='demo';clock=-.8;index=0;input=[];lit=false;held=false;hold=0}begin();
 function release(cancel=false){if(!held)return;held=false;lit=false;api.sustain?.('beacon',0);if(cancel)return;const value=hold>=.48?3:1;input.push(value);if(input.length===sequence.length){correct+=input.filter((v,i)=>v===sequence[i]).length;total+=sequence.length;phase='sail';sailing=0;}}
 drag(api,b,p=>!done&&phase==='input'&&Math.hypot(p.x-330,p.y-190)<66?true:null,()=>{if(!held){held=true;hold=0;lit=true;api.sustain?.('beacon',523.25,.085)}},(_,p,cancel)=>release(cancel));
 api.loop((dt,t)=>{if(done)return;if(phase==='demo'){clock+=dt;const duration=sequence[index]===3?.78:.24;if(clock>=0&&clock<duration){lit=true}else lit=false;if(clock>duration+.37){clock=0;index++;if(index>=sequence.length){phase='input';lit=false}}}else if(phase==='input'&&held){hold+=dt;lit=true}else if(phase==='sail'){sailing+=dt;if(sailing>1.25){round++;if(round===3){done=true}else begin()}}
 // The lamp and key share a single gated oscillator. Long flashes stay audible.
 api.sustain?.('beacon',lit?523.25:0,.085);
 b.clear();progress(b,round,3);b.text(correct+' / 12',570,35,C.mint,18);b.rect(0,300,660,100,'#17495a');for(let x=0;x<660;x+=35)b.line([[x,327+Math.sin(t*2+x)*3],[x+23,327+Math.sin(t*2+x+.8)*3]],'#426f7b',2);b.rect(285,205,90,95,'#afbab0');b.rect(272,154,116,50,'#466773');b.circle(330,180,24,lit?C.gold:'#314d5d');if(lit){b.q.globalAlpha=.22;b.line([[330,180],[30,70]],C.gold,60);b.line([[330,180],[630,70]],C.gold,60);b.q.globalAlpha=1}b.ring(330,190,66,phase==='input'?C.gold:C.line,phase==='input'?4:2);b.text(phase==='demo'?'👁':phase==='input'?'☝':'✓',330,91,phase==='input'?C.gold:C.mint,30);if(held){b.q.beginPath();b.q.arc(330,190,72,-Math.PI/2,-Math.PI/2+Math.min(1,hold/.8)*Math.PI*2);b.q.strokeStyle=C.gold;b.q.lineWidth=6;b.q.stroke()}for(let i=0;i<sequence.length;i++){const x=330+(i-(sequence.length-1)/2)*35;b.circle(x,365,5,i<input.length?(phase==='sail'&&input[i]!==sequence[i]?C.red:C.mint):C.line);if(input[i]===3)b.line([[x-7,365],[x+7,365]],phase==='sail'&&input[i]!==sequence[i]?C.red:C.mint,7)}const sx=phase==='sail'?535-sailing*115:535;b.line([[sx-36,275],[sx-24,294],[sx+28,294],[sx+40,275]],'#d5b27a',8);b.line([[sx,271],[sx,230],[sx+28,260],[sx,260]],C.paper,3);if(done)api.finish(Math.round(correct/12*100),'')
 });
}

export function pearlDive(api){
 const b=surface(api),clams=[0,1,2].map(i=>({...clamPosition(i,0),phase:i*1.8,banked:false})),rocks=[{x:245,y:200,r:31},{x:430,y:210,r:37}],p={x:330,y:75,vx:0,vy:0},target={x:330,y:75};
 let carrying=-1,banked=0,air=1,started=false,done=false,held=false,clock=0,hurt=0;
 const isOpen=c=>Math.sin(clock*1.05+c.phase)>.1;
 drag(api,b,()=>!done?true:null,(_,pt)=>{started=true;held=true;target.x=clamp(pt.x,28,632);target.y=clamp(pt.y,55,370)},()=>held=false);
 api.loop((dt,t)=>{
  if(done)return;const hazards=[0,1].map(i=>jellyPosition(i,clock));
  if(started){clock+=dt;hurt=Math.max(0,hurt-dt);clams.forEach((c,i)=>Object.assign(c,clamPosition(i,clock)));const current=Math.sin(clock*.8)*13;
   if(held){p.vx+=(target.x-p.x)*dt*3;p.vy+=(target.y-p.y)*dt*3;}p.vx=(p.vx+current*dt)*Math.exp(-3*dt);p.vy*=Math.exp(-3*dt);
   const speed=Math.hypot(p.vx,p.vy),cap=carrying<0?145:115;if(speed>cap){p.vx*=cap/speed;p.vy*=cap/speed;}p.x=clamp(p.x+p.vx*dt,20,640);p.y=clamp(p.y+p.vy*dt,52,376);
   for(const r of rocks){const d=Math.hypot(p.x-r.x,p.y-r.y),min=r.r+17;if(d<min){const a=Math.atan2(p.y-r.y,p.x-r.x);p.x=r.x+Math.cos(a)*min;p.y=r.y+Math.sin(a)*min;p.vx*=.3;p.vy*=.3;}}
   air-=dt*DIVE_AIR_RATE;for(const h of hazards)if(hurt===0&&Math.hypot(p.x-h.x,p.y-h.y)<h.r+14){air-=.18;hurt=1.5;const a=Math.atan2(p.y-h.y,p.x-h.x);p.vx=Math.cos(a)*180;p.vy=Math.sin(a)*180;api.status('クラゲに接触！ 酸素が減りました。');}
   if(hurt===0)api.status('');if(p.y<110&&Math.abs(p.x-330)<85){air=Math.min(1,air+dt*.6);if(carrying>=0){clams[carrying].banked=true;carrying=-1;banked++;api.tone(660,.15,'sine',.04);if(banked===3)done=true;}}
   if(carrying<0)for(let i=0;i<clams.length;i++){const c=clams[i];if(!c.banked&&isOpen(c)&&Math.hypot(p.x-c.x,p.y-c.y)<26){carrying=i;break;}}
   if(air<=0||clock>=DIVE_LIMIT)done=true;
  }
  b.clear();b.rect(0,42,660,358,'#164658');progress(b,banked,3);b.text(Math.max(0,Math.ceil(DIVE_LIMIT-clock))+' s',570,28,C.gold,20);
  for(let i=0;i<28;i++)b.circle((i*83+t*6)%660,60+(i*43)%320,1,'#4d7886');b.line([[245,57],[265,82],[395,82],[415,57]],'#b48d66',9);b.rect(302,34,58,24,'#ddcfa6');for(let i=0;i<banked;i++)pearl(b,315+i*15,48,6);
  b.q.globalAlpha=.25;b.rect(245,84,170,28,C.blue);b.q.globalAlpha=1;
  for(const r of rocks){b.circle(r.x,r.y,r.r,'#395d66');b.circle(r.x-8,r.y-8,r.r*.65,'#54727a');}
  clams.forEach((c,i)=>{const open=isOpen(c);shell(b,c.x,c.y,open?1:.2);if(!c.banked&&carrying!==i&&open)pearl(b,c.x,c.y,10);});
  for(const h of hazards){b.q.fillStyle='#ce83b8';b.q.beginPath();b.q.arc(h.x,h.y,h.r,Math.PI,0);b.q.quadraticCurveTo(h.x,h.y+12,h.x-h.r,h.y);b.q.fill();for(let k=0;k<4;k++){const x=h.x-12+k*8;b.line([[x,h.y+4],[x+Math.sin(clock*3+k)*6,h.y+16],[x-3,h.y+25]],'#e7a9d1',2);}b.circle(h.x-6,h.y-5,2,C.cream);b.circle(h.x+6,h.y-5,2,C.cream);}
  b.q.globalAlpha=hurt>0?.5+.5*Math.abs(Math.sin(clock*15)):1;b.circle(p.x,p.y,17,'#e6be68');b.circle(p.x+3,p.y-2,11,'#69a5bc');b.line([[p.x-14,p.y+7],[p.x-24,p.y+17]],'#d6e4d9',7);b.line([[p.x-8,p.y+14],[p.x-9,p.y+25]],'#d6e4d9',7);b.q.globalAlpha=1;if(carrying>=0)pearl(b,p.x+19,p.y+13,8);
  b.rect(15,15,100,8,'#36545e');b.rect(15,15,100*clamp(air,0,1),8,air>.25?C.blue:C.red);b.text('酸素',145,27,C.blue,15);
  if(!started){b.ring(330,75,26,C.gold);b.text('長押しで泳ぐ',330,143,C.gold,18);}
  if(done)api.finish(banked===3?Math.round(75+25*clamp((DIVE_LIMIT-clock)/35,0,1)):banked*25,banked===3?'三つの真珠を船へ届けました。':air<=0?'酸素がなくなりました。':'制限時間です。');
 });
}

export const cometCases=[{a:112,v:38,c:0},{a:286,v:-12,c:-5},{a:205,v:-38,c:7}];
export function cometY(c,t){return c.a+c.v*t+c.c*t*t}
export function cometForecast(api){const b=surface(api);let round=0,aim=200,adjusted=false,locked=false,travel=0,total=0,done=false;const shoot=icon(api,'次の観測位置を決める','🔭',()=>{if(locked||done||!adjusted)return;locked=true;travel=0;shoot.disabled=true});shoot.disabled=true;drag(api,b,p=>!locked&&!done&&Math.abs(p.x-550)<70?true:null,(_,p)=>{aim=clamp(p.y,65,350);adjusted=true;shoot.disabled=false});api.loop((dt,t)=>{if(done)return;const c=cometCases[round],actual=cometY(c,4),shown=round===2?3:4;if(locked){travel+=dt;if(travel>2){total+=Math.max(0,100-Math.round(Math.abs(aim-actual)*1.5));round++;if(round===3){done=true}else{aim=200;adjusted=false;locked=false;shoot.disabled=true;return}}}b.clear();progress(b,round,3);for(let i=0;i<5;i++){const xx=90+i*115;b.line([[xx,55],[xx,355]],i===4?'#7d906e':'#2d515e',1);b.text(i>=shown?'?':String(i+1),xx,380,i===4?C.gold:C.blue,22)}for(let i=0;i<shown;i++){const xx=90+i*115,yy=cometY(c,i);b.circle(xx,yy,8,C.blue);if(i)b.line([[xx-115,cometY(c,i-1)],[xx,yy]],'#508396',2);b.text('✦',xx,yy+7,C.paper,23)}b.ring(550,aim,23,C.gold,3);b.line([[520,aim],[535,aim]],C.gold,2);b.line([[565,aim],[580,aim]],C.gold,2);b.line([[550,aim-30],[550,aim-15]],C.gold,2);b.line([[550,aim+15],[550,aim+30]],C.gold,2);if(locked){const s=Math.min(4,shown-1+travel*(5-shown)/1.1);b.circle(90+s*115,cometY(c,s),10,C.paper);if(travel>1.1){b.line([[550,aim],[550,actual]],Math.abs(aim-actual)<=23?C.mint:C.red,4);b.ring(550,actual,13,Math.abs(aim-actual)<=23?C.mint:C.red,4)}}else b.text('↕',606,aim+7,C.gold,26);if(done)api.finish(Math.round(total/3),'')});}

const causeLabels=['雪が積もる','雪が溶ける','水が流れる','水車が回る','発電する','電灯が点く'];
export function causalChain(api){const b=surface(api);let order=[3,0,5,2,4,1],selected=-1,held=-1,pointer={x:0,y:0},moves=0,done=false;const pos=i=>({x:30+i*104,y:127});function choose(i){if(selected<0)selected=i;else{[order[selected],order[i]]=[order[i],order[selected]];selected=-1;moves++;check()}}function check(){if(order.every((v,i)=>v===5-i)){done=true;api.delay(()=>api.finish(Math.max(65,100-Math.max(0,moves-4)*3),'水と電気のつながりを、灯りから雪まで遡りました。'),.6*1000)}}drag(api,b,p=>{if(done||p.y<127||p.y>290)return null;const i=Math.floor((p.x-30)/104);if(i<0||i>5)return null;held=i;pointer=p;return i},(_,p)=>{pointer=p},(i,p,cancel)=>{held=-1;if(cancel)return;const j=clamp(Math.floor((p.x-30)/104),0,5);if(j===i)choose(i);else{[order[i],order[j]]=[order[j],order[i]];moves++;selected=-1;check()}});function card(id,x,y,active){b.rect(x,y,92,164,active?'#456b70':'#254a58');b.q.strokeStyle=active?C.gold:'#63838b';b.q.lineWidth=2;b.q.strokeRect(x,y,92,164);const cx=x+46,cy=y+65;if(id===0){for(let j=0;j<5;j++)b.text('❄',cx-29+j*14,cy-35+(j%2)*20,C.paper,18);b.line([[x+10,cy+24],[cx,cy+10],[x+82,cy+24]],C.paper,13)}if(id===1){b.circle(cx+22,cy-30,14,C.gold);b.line([[x+10,cy+24],[cx,cy+10],[x+62,cy+24]],C.paper,9);b.text('💧',cx+19,cy+40,C.blue,24)}if(id===2){for(let k=0;k<3;k++)b.line([[x+8,cy-15+k*18],[cx-9,cy-20+k*18],[cx+7,cy-12+k*18],[x+84,cy-17+k*18]],C.blue,5);b.text('➜',cx,cy+42,C.blue,24)}if(id===3){b.ring(cx,cy,29,'#c9a36e',6);for(let k=0;k<8;k++){const a=k*Math.PI/4;b.line([[cx,cy],[cx+Math.cos(a)*31,cy+Math.sin(a)*31]],'#c9a36e',4)}b.line([[x+7,cy+32],[x+85,cy+32]],C.blue,5)}if(id===4){b.rect(cx-24,cy-24,48,48,'#6c8b8e');b.text('ϟ',cx,cy+17,C.gold,46);b.line([[x+8,cy],[cx-25,cy]],'#c9a36e',6);b.line([[cx+25,cy],[x+84,cy]],C.gold,3)}if(id===5){b.circle(cx,cy,22,C.gold);b.rect(cx-10,cy+20,20,15,'#c3c7b6');for(let k=0;k<8;k++){const a=k*Math.PI/4;b.line([[cx+Math.cos(a)*28,cy+Math.sin(a)*28],[cx+Math.cos(a)*36,cy+Math.sin(a)*36]],C.gold,2)}}b.text(causeLabels[id],cx,y+141,C.paper,14)}api.loop(()=>{b.clear();b.text('結果から、原因へ',330,60,C.paper,21);order.forEach((id,i)=>{const p=pos(i);card(id,p.x,p.y,selected===i);if(i<5)b.text('←',p.x+99,320,C.blue,23)});if(held>=0){b.q.globalAlpha=.85;card(order[held],pointer.x-46,pointer.y-65,true);b.q.globalAlpha=1}if(done)b.text('✓',330,365,C.mint,30)});}

export function mirrorMaze(api){const b=surface(api),angles=[.2,-.48,.9];let steady=0,done=false,steps=0;drag(api,b,p=>{if(done)return null;let i=mirrorCenters.findIndex(([x,y])=>Math.hypot(p.x-x,p.y-y)<64);return i<0?null:i},(i,p,first)=>{const [x,y]=mirrorCenters[i];if(Math.hypot(p.x-x,p.y-y)<15)return;let a=Math.atan2(p.y-y,p.x-x);if(a>Math.PI/2)a-=Math.PI;if(a<-Math.PI/2)a+=Math.PI;angles[i]=a;if(first)steps++});api.loop(dt=>{if(done)return;const ray=traceMirrors(angles);steady=ray.success?steady+dt:0;b.clear();for(const [x,y,w,h]of ray.obstacles){b.rect(x,y,w,h,'#42525a');b.q.strokeStyle='#6d7c7a';b.q.strokeRect(x,y,w,h)}b.line(ray.path,ray.success?C.mint:C.gold,3);mirrorCenters.forEach(([x,y],i)=>{const a=angles[i];b.ring(x,y,57,'#365863',1);b.line([[x-Math.cos(a)*46,y-Math.sin(a)*46],[x+Math.cos(a)*46,y+Math.sin(a)*46]],C.blue,9);b.circle(x+Math.cos(a)*46,y+Math.sin(a)*46,8,C.gold);b.circle(x,y,5,C.paper)});b.rect(14,mirrorSource[1]-13,20,26,'#d5bc7a');b.rect(mirrorReceiver.x,mirrorReceiver.y-mirrorReceiver.halfHeight,15,mirrorReceiver.halfHeight*2,ray.success?C.mint:'#7e8b83');progress(b,Math.min(3,Math.floor(steady*3)),3);if(steady>1){done=true;api.finish(Math.max(70,100-Math.max(0,steps-5)), '三枚の結晶面で光を折り返し、障害物の向こうへ届けました。')}});}


export function harpTuning(api){const b=surface(api),frequencies=[261.63,329.63,392],cents=[-78,62,-53];let string=0,steady=0,clock=0,listenUntil=1.45,done=false,started=false,lastY=0;const frequency=()=>frequencies[Math.min(string,2)]*Math.pow(2,cents[Math.min(string,2)]/1200);let elapsed=0;
 function sound(){
  if(done)return;
  listenUntil=elapsed+1.45;
  api.cue?.('pluck',frequencies[string],.32,.045);
 }
 const listen=icon(api,'基準弦と調整中の弦を聴く','♫',sound);
function adjust(value){if(done)return;started=true;cents[string]=clamp(value,-120,120);steady=0;listenUntil=elapsed+1.45;}
drag(api,b,p=>{if(done)return null;if(Math.hypot(p.x-(180+string*150),p.y-110)<44)return 'peg';return null;},(kind,p,first)=>{if(first){lastY=p.y;started=true;}else{adjust(cents[string]+(lastY-p.y)*1.5);lastY=p.y;}});
api.loop((dt,t)=>{if(done)return;if(started)clock+=dt;elapsed+=dt;
 // Keep the reference and the live string at equal levels for audible beating.
 const ringing=elapsed<listenUntil;
 api.sustain?.('reference',ringing?frequencies[string]:0,.056);
 api.sustain?.('string',ringing?frequency():0,.056);
 if(started&&Math.abs(cents[string])<=8)steady+=dt;else steady=0;if(steady>=1.25){cents[string]=0;string++;steady=0;listenUntil=elapsed+1.45;
 api.sustain?.('reference',0);api.sustain?.('string',0);
 api.cue?.('pluck',frequencies[string-1]*2,.45,.07);
 if(string===3){done=true;listen.disabled=true}}if(clock>=45){done=true;listen.disabled=true}
b.clear();progress(b,string,3);b.text(Math.max(0,Math.ceil(45-clock))+' s',590,30,C.gold,16);b.line([[110,280],[125,110],[520,85],[550,280],[110,280]],'#be975d',12);for(let i=0;i<3;i++){const x=180+i*150,active=i===string;b.line([[x,110],[x,270]],active?C.gold:i<string?C.mint:'#526e77',active?4:2);b.circle(x,110,24,active?'#b89a64':'#45616b');const a=cents[i]*.025;b.line([[x-Math.cos(a)*19,110-Math.sin(a)*19],[x+Math.cos(a)*19,110+Math.sin(a)*19]],C.paper,5);if(i<string)b.text('✓',x,245,C.mint,28);if(active){b.ring(x,110,37,C.gold,2);b.text('↕',x+46,118,C.gold,25)}}
b.text(string===3?'✓':'金のペグを上下に動かす',330,388,string===3?C.mint:C.paper,18);if(string<3&&Math.abs(cents[string])<=8){b.q.beginPath();b.q.arc(180+string*150,110,42,-Math.PI/2,-Math.PI/2+steady/1.25*Math.PI*2);b.q.strokeStyle=C.mint;b.q.lineWidth=4;b.q.stroke()}
const beat=string===3?0:Math.abs(frequency()-frequencies[string]),waves=harpWaveforms(beat,t);b.rect(142,290,376,80,'#173a47');b.line([[150,309],[510,309]],'#365966',1);b.line([[150,353],[510,353]],'#365966',1);b.text('見本',105,315,C.mint,15);b.text('弦',105,359,C.blue,15);b.line(waves.reference,C.mint,1.5);b.line(waves.current,C.blue,1.5);if(done)api.finish(Math.round(string/3*100),'');
});}


export const harshRevisions2={
 'parcel-21':{title:'一度きりの灯台通信',goal:"三隻の灯りの合図を覚え、短押し・長押しで再現しよう。",rules:"目の印が出ている間に灯りの短い点滅・長い点滅の順番を覚えます。手の印が出たら灯りを短押し・長押しして再現します。三回の合図、全12個の点滅の正解数が得点になります。",reward:{"minScore":75,"maxScore":100,"clear":false},category:'puzzle',audio:true,start:beaconMemory},
 'parcel-22':{title:'潮待ちの真珠採り',goal:"海に潜り、60秒以内に三つの真珠を船へ運ぼう。",rules:"盤面を押すと、その場所へ向かって泳ぎます。開いた貝から真珠を一つずつ取り、船の下まで運びます。船の下で酸素を補給できます。移動するクラゲへの接触は酸素を減らします。ゆっくり移動する貝を追い、最初の操作から60秒以内に三つ届けます。",reward:{"minScore":75,"maxScore":100,"clear":false},category:'action',audio:false,start:pearlDive},
 'parcel-23':{title:'川を渡す三角の橋',goal:"限られた木材で橋を作り、荷車を向こう岸へ渡そう。",rules:"点から点へドラッグして梁を張り、梁をタップして外します。木材は23までで、長い梁ほど多く消費し、圧縮で曲がりやすくなります。緑の固定支点を活用して橋を試走し、失敗したら工具で修正します。",reward:{"minScore":100,"maxScore":100,"clear":true},category:'puzzle',audio:false,start:bridgeBuilder},
 'parcel-24':{title:'彗星の次の夜',goal:"観測記録から彗星の五夜目の位置を三回予測しよう。",rules:"右の金の照準を上下にドラッグし、五夜目の位置を予測して望遠鏡ボタンを押します。最初は直線、次は曲線、最後は三夜分だけの記録から予測します。三回の予測精度が得点になります。",reward:{"minScore":65,"maxScore":100,"clear":false},category:'puzzle',audio:false,start:cometForecast},
 'parcel-25':{title:'灯りを生む水の物語',goal:'六枚の絵を並べ、灯りが点いた原因を順にたどろう。',rules:'絵をドラッグするか二枚を順にタップして入れ替えます。左から右へ、電灯が点いた結果から雪が積もった原因までさかのぼるように並べます。六枚が正しい順番になると完成です。',category:'puzzle',audio:false,start:causalChain},
 'parcel-27':{title:'障害物を越える結晶光路',goal:'三枚の結晶面で光を反射させ、受光口へ届けよう。',rules:'三枚の結晶面の金の取っ手をドラッグして回転させます。石の陰やすき間を見て反射する方向を考え、右端の受光口へ光を届けます。受光口が緑に光る状態を保つと完成です。',category:'puzzle',audio:false,start:mirrorMaze},
 'parcel-29':{title:'雪夜の単線発車係',goal:"六本の列車の出発順を決め、すべて締切までに到着させよう。",rules:"列車を二つ選ぶかドラッグして順番を交換します。左から一台ずつ出発し、カードの出発時刻より早くは出られません。各列車の到着時刻が締切以内になるよう並べ、盤面右下の信号を押して運行します。到着時刻と結果は、それぞれの列車が線路を通過した後に一台ずつ表示されます。",reward:{"minScore":80,"maxScore":100,"clear":false},category:'puzzle',audio:false,start:trainDispatch},
 'parcel-30':{title:'耳でほどく弦のうなり',goal:"金のペグを調整し、45秒以内に三本の弦を調律しよう。",rules:"ハープ上部の金のペグを上下にドラッグして弦の高さを調整します。上段の見本と下段の弦の波形を見比べます。うなりが収まり、緑の輪が一周すると次の弦へ進みます。最初の操作から45秒以内に三本を調律します。音でも確認できます。",reward:{"minScore":65,"maxScore":100,"clear":false},category:'timing',audio:true,start:harpTuning}
};
