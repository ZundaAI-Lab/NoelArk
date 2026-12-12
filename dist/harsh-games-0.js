// Ten separately authored workshop games. Drawing helpers contain no game rules.
const W=660,H=400,TAU=Math.PI*2;
const C={bg:'#102d3a',panel:'#1b4050',gold:'#edc777',paper:'#f4e4bd',green:'#93ddb5',red:'#e18c93',ink:'#162e39',blue:'#8bcbd8'};
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
function circle(q,x,y,r,c){q.fillStyle=c;q.beginPath();q.arc(x,y,r,0,TAU);q.fill();}
function line(q,points,c=C.gold,width=3){q.strokeStyle=c;q.lineWidth=width;q.lineCap='round';q.lineJoin='round';q.beginPath();points.forEach((p,i)=>i?q.lineTo(...p):q.moveTo(...p));q.stroke();}
function text(q,s,x,y,size=18,c=C.paper){q.fillStyle=c;q.font=`600 ${size}px system-ui`;q.textAlign='center';q.fillText(s,x,y);}
function base(q){q.fillStyle=C.bg;q.fillRect(0,0,W,H);q.strokeStyle='#315463';q.lineWidth=1;q.strokeRect(12,12,W-24,H-24);}
function arc(q,x,y,r,f,c=C.green){q.strokeStyle=c;q.lineWidth=5;q.beginPath();q.arc(x,y,r,-Math.PI/2,-Math.PI/2+TAU*clamp(f,0,1));q.stroke();}
function star(q,x,y,r,c=C.gold){q.fillStyle=c;q.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,rr=i%2?r*.44:r;i?q.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr):q.moveTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}q.closePath();q.fill();}
function board(api){const b=api.canvas(W,H);b.canvas.style.cursor='grab';return b;}
function capture(canvas,e){e.preventDefault?.();canvas.setPointerCapture?.(e.pointerId);}
function release(api,canvas,fn){for(const e of ['pointerup','pointercancel','lostpointercapture'])api.listen(canvas,e,fn);}
function bell(q,x,y,r,c){q.fillStyle=c;q.beginPath();q.moveTo(x-r,y+r*.55);q.quadraticCurveTo(x-r*.65,y,x-r*.65,y-r*.2);q.arc(x,y-r*.2,r*.65,Math.PI,0);q.quadraticCurveTo(x+r*.65,y,x+r,y+r*.55);q.closePath();q.fill();circle(q,x,y+r*.68,r*.18,c);}

export function bells(api){
 const {canvas,ctx:q,point}=board(api),phase=[0,1.7,4.2],held=[false,false,false];let lock=0,time=0;
 const toggle=i=>{if(i>0){held[i]=!held[i];api.cue?.('wood',held[i]?195:390,.13,.06);}};
 api.listen(canvas,'pointerdown',e=>{const p=point(e),i=Math.round((p.x-120)/210);if(p.y>300&&p.y<382&&Math.abs(p.x-(120+i*210))<44)toggle(i);});
 api.loop(dt=>{time+=dt;base(q);const aligned=Math.max(Math.abs(angle(phase[0]-phase[1])),Math.abs(angle(phase[0]-phase[2])))<.2&&held.every(v=>!v);lock=aligned?lock+dt:0;
  for(let i=0;i<3;i++){const before=Math.floor(phase[i]/Math.PI);
   phase[i]+=held[i]?0:dt*1.65;
   // The clapper crosses the centre twice per swing. Accent the downbeat.
   const crossing=Math.floor(phase[i]/Math.PI);
   if(crossing>before)api.cue?.('bell',[261.63,329.63,392][i],1.65,crossing%2?.057:.105);
   const x=120+i*210,a=Math.sin(phase[i])*.58;line(q,[[x,100],[x+Math.sin(a)*133,100+Math.cos(a)*133]],C.gold,4);bell(q,x+Math.sin(a)*133,100+Math.cos(a)*133,24,held[i]?C.red:C.gold);circle(q,x,65,30,C.panel);arc(q,x,65,30,1,'#4e6c76');circle(q,x+Math.cos(phase[i])*25,65+Math.sin(phase[i])*25,6,aligned?C.green:C.paper);if(i){circle(q,x,342,32,held[i]?'#764c5a':C.panel);text(q,held[i]?'▶':'Ⅱ',x,352,26);}else{text(q,'♪',x,352,32,C.gold);arc(q,x,342,36,lock/3);}}
  if(lock>=3)api.finish(Math.max(60,100-Math.floor(time/6)),'三つの鐘が同じ拍を刻みました。');
 });
}

export function cocoaState(){return{volume:0,solid:0,heat:22};}
export function mixCocoa(s,kind,dt){
 if(kind===0||kind===1){const amount=Math.min(400-s.volume,60*dt);s.heat=(s.heat*s.volume+(kind===0?75:15)*amount)/(s.volume+amount||1);s.volume+=amount;s.solid+=kind===0?amount*.6:0;}
 if(kind===2&&s.volume>0)s.heat=Math.min(90,s.heat+18*dt);if(kind===3&&s.volume>0)s.heat=Math.max(10,s.heat-18*dt);
 if(kind===4&&s.volume>0){const v=Math.max(0,s.volume-100*dt);s.solid*=v/s.volume;s.volume=v;}
}
export const cocoaReady=s=>Math.abs(s.volume-350)<=18&&Math.abs(s.heat-60)<=4&&Math.abs(s.solid/(s.volume||1)-.2)<=.03;
export function cocoa(api){
 const {canvas,ctx:q,point}=board(api),s=cocoaState(),controls=[{x:190,y:74},{x:410,y:74},{x:245,y:350},null,{x:375,y:350}];let active=-1,ops=0,steady=0;
 const enabled=i=>i<2?s.volume<400:s.volume>1;
 api.listen(canvas,'pointerdown',e=>{const p=point(e),i=controls.findIndex(c=>c&&Math.hypot(p.x-c.x,p.y-c.y)<38);if(i<0||!enabled(i))return;active=i;ops++;capture(canvas,e);});release(api,canvas,()=>active=-1);
 api.loop(dt=>{if(active>=0&&enabled(active))mixCocoa(s,active,dt);steady=cocoaReady(s)&&active<0?steady+dt:0;base(q);
  const ratio=s.solid/(s.volume||1);q.fillStyle='#d9e8df';q.fillRect(235,130,160,170);q.fillStyle=`rgb(${Math.round(218-ratio*270)},${Math.round(184-ratio*300)},${Math.round(135-ratio*200)})`;q.fillRect(243,292-s.volume*.38,144,s.volume*.38);q.strokeStyle=C.paper;q.lineWidth=7;q.beginPath();q.arc(405,215,32,-Math.PI/2,Math.PI/2);q.stroke();line(q,[[225,159],[405,159]],C.green,2);
  if(active<2&&active>=0)line(q,[[controls[active].x,100],[300,130],[300,292-s.volume*.38]],active?C.paper:'#9b6545',8);
  for(let i=0;i<5;i++){const p=controls[i];if(!p)continue;circle(q,p.x,p.y,35,enabled(i)?active===i?'#547b79':C.panel:'#223b46');q.globalAlpha=enabled(i)?1:.3;q.save();q.translate(p.x,p.y);if(i===0){q.fillStyle='#b58455';q.fillRect(-18,-17,32,31);q.beginPath();q.moveTo(14,-14);q.lineTo(30,-7);q.lineTo(14,5);q.fill();line(q,[[-19,-12],[-28,-12],[-28,8],[-19,8]],C.gold,4);line(q,[[-16,-21],[12,-21]],C.gold,4);}else if(i===1){q.fillStyle=C.paper;q.fillRect(-13,-10,26,31);q.fillRect(-8,-25,16,17);q.fillStyle=C.blue;q.fillRect(-13,4,26,11);}else if(i===2){q.fillStyle='#f2a66b';q.beginPath();q.moveTo(0,-23);q.bezierCurveTo(22,0,21,18,0,23);q.bezierCurveTo(-23,17,-16,-5,0,-23);q.fill();}else if(i===3){for(let a=0;a<3;a++){q.save();q.rotate(a*Math.PI/3);line(q,[[0,-22],[0,22]],C.blue,3);q.restore();}}else{q.save();q.translate(-12,-12);q.rotate(.7);line(q,[[-11,-13],[-11,8],[9,8],[9,-13]],C.paper,3);q.restore();line(q,[[6,-10],[13,-3],[13,8]],C.blue,3);line(q,[[8,4],[13,9],[18,4]],C.blue,3);line(q,[[4,13],[7,29],[25,29],[28,13]],C.paper,3);line(q,[[2,11],[30,11]],C.paper,3);line(q,[[12,17],[12,25]],C.paper,2);line(q,[[20,17],[20,25]],C.paper,2);}q.restore();q.globalAlpha=1;}
  text(q,'温める',245,392,14,C.paper);text(q,'捨てる',375,392,14,C.paper);const vals=[s.volume/400,s.heat/100,ratio/.4],targets=[.875,.6,.5],tol=[.045,.04,.075];for(let i=0;i<3;i++){const y=147+i*59;q.fillStyle='#31525e';q.fillRect(472,y,144,10);q.fillStyle=C.green;q.fillRect(472+(targets[i]-tol[i])*144,y===147?147:y,tol[i]*288,10);circle(q,472+clamp(vals[i],0,1)*144,y+5,6,C.gold);text(q,['量','温度','濃さ'][i],496,y-10,17);text(q,[Math.round(s.volume)+' ml',Math.round(s.heat)+' °C',Math.round(ratio*100)+' %'][i],583,y-10,16,C.gold);}arc(q,330,217,92,steady/.8);text(q,String(ops),610,366,18,C.gold);
  if(steady>=.8)api.finish(Math.max(55,100-Math.max(0,ops-4)*3),'量・温度・濃さのそろった一杯ができました。');
 });
}

// One cut is reflected across twelve 30-degree sectors to form six dendritic arms.
export const PAPER_FOLD_ANGLE=Math.PI/6;
export const PAPER_FOLD_RADIUS=131;
export const PAPER_FOLD_END=[7,7/Math.tan(PAPER_FOLD_ANGLE)];
export const cutTemplate=[[0,115],[5,103],[5,81],[22,94],[25,90],[6,68],[6,53],[23,67],[27,63],[7,42],[7,27],[17,36],[18,33],[7,17],PAPER_FOLD_END];
export const paperFoldLines=()=>Array.from({length:6},(_,i)=>{const a=i*PAPER_FOLD_ANGLE;return [[-123*Math.cos(a),-123*Math.sin(a)],[123*Math.cos(a),123*Math.sin(a)]];});
export function clampPaperCut(x,y){y=clamp(y,0,PAPER_FOLD_RADIUS);return [clamp(x,0,y*Math.tan(PAPER_FOLD_ANGLE)),y];}
export function snowCrystalPath(path){return path.map(([x,y])=>[y,x]);}
function segmentDistance(p,a,b){const vx=b[0]-a[0],vy=b[1]-a[1],t=clamp(((p[0]-a[0])*vx+(p[1]-a[1])*vy)/(vx*vx+vy*vy||1),0,1);return Math.hypot(p[0]-a[0]-t*vx,p[1]-a[1]-t*vy);}
export function cutQuality(path){if(path.length<2)return 0;const sampled=[];for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3));for(let j=0;j<n;j++)sampled.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n]);}const template=[];for(let i=1;i<cutTemplate.length;i++){const a=cutTemplate[i-1],b=cutTemplate[i];for(let j=0;j<12;j++)template.push([a[0]+(b[0]-a[0])*j/12,a[1]+(b[1]-a[1])*j/12]);}const avg=(pts,lines)=>pts.reduce((s,p)=>s+Math.min(...lines.slice(1).map((b,i)=>segmentDistance(p,lines[i],b))),0)/pts.length;return clamp(Math.round(100-(avg(sampled,cutTemplate)+avg(template,path))*2.65),0,100);}
export function paper(api){
 const {canvas,ctx:q,point}=board(api);let path=[],drag=false,opened=false,time=0,score=0;
 function snow(x,y,p,color){q.save();q.translate(x,y);q.fillStyle=color;const wedge=snowCrystalPath(p);for(let i=0;i<6;i++)for(const mirror of [-1,1]){q.save();q.rotate(i*Math.PI/3);q.scale(1,mirror);q.beginPath();q.moveTo(0,0);for(const a of wedge)q.lineTo(...a);q.closePath();q.fill();q.restore();}q.restore();}
 function draw(){
  base(q);text(q,'六つの枝に開く',166,45,18,C.gold);text(q,opened?'切り上がり':'折りたたんだ紙',482,45,18,C.gold);snow(166,210,cutTemplate,C.paper);
  q.setLineDash([3,5]);for(const fold of paperFoldLines())line(q,fold.map(([x,y])=>[166+x,210+y]),'#496b73',1);q.setLineDash([]);text(q,'見本',166,355,17);
  if(opened){snow(482,210,path,C.paper);text(q,score+' / 100',482,365,22,score>=65?C.green:C.gold);return;}
  const origin=[380,115],left=[380,115+PAPER_FOLD_RADIUS*1.6],right=[380+PAPER_FOLD_RADIUS*Math.tan(PAPER_FOLD_ANGLE)*1.6,left[1]];
  q.fillStyle=C.paper;q.beginPath();q.moveTo(...origin);q.lineTo(...left);q.lineTo(...right);q.closePath();q.fill();
  line(q,[left,origin,right],C.blue,3);line(q,[left,right],'#b39d75',2);
  const end=[380+PAPER_FOLD_END[0]*1.6,115+PAPER_FOLD_END[1]*1.6];
  circle(q,380,299,10,C.green);circle(q,...end,9,C.gold);text(q,'ここから',351,350,16,C.green);text(q,'ここまで',454,104,16,C.gold);line(q,[[430,110],[end[0]+10,end[1]-2]],'#a4b8ac',1);
  text(q,'✂',380,304,16,C.ink);text(q,'✓',end[0],end[1]+5,15,C.ink);
  if(path.length)line(q,path.map(p=>[380+p[0]*1.6,115+p[1]*1.6]),C.ink,3);
 }

 api.listen(canvas,'pointerdown',e=>{if(opened)return;const p=point(e);if(Math.hypot(p.x-380,p.y-299)>27)return;drag=true;path=[[0,115]];capture(canvas,e);});
 api.listen(canvas,'pointermove',e=>{if(!drag)return;const p=point(e),v=clampPaperCut((p.x-380)/1.6,(p.y-115)/1.6);if(Math.hypot(v[0]-path.at(-1)[0],v[1]-path.at(-1)[1])>1)path.push(v);draw();});
 api.listen(canvas,'pointerup',()=>{if(!drag)return;drag=false;if(path.length<4||Math.hypot(path.at(-1)[0]-PAPER_FOLD_END[0],path.at(-1)[1]-PAPER_FOLD_END[1])>18){path=[];draw();return;}path.push([...PAPER_FOLD_END]);opened=true;score=cutQuality(path);draw();});for(const e of ['pointercancel','lostpointercapture'])api.listen(canvas,e,()=>{if(opened)return;drag=false;path=[];draw();});
 api.loop(dt=>{if(opened){time+=dt;if(time>2.2)api.finish(score,'一筆の切り口が雪の模様になりました。');}});draw();
}

export {shadow} from './r4-shadow.js';
import {shadow} from './r4-shadow.js';

export const melody=[{at:2,dir:1,pitch:262},{at:2.75,dir:-1,pitch:330},{at:3.25,dir:1,pitch:392},{at:4.25,dir:-1,pitch:330},{at:4.75,dir:1,pitch:294},{at:5.25,dir:-1,pitch:349},{at:6.5,dir:1,pitch:440},{at:7,dir:1,pitch:392},{at:7.5,dir:-1,pitch:330},{at:8.5,dir:1,pitch:294},{at:9.25,dir:-1,pitch:262},{at:9.75,dir:1,pitch:330},{at:10.25,dir:-1,pitch:392},{at:11.5,dir:1,pitch:523}];
export const noteJudgment=(error,correct=true)=>!correct?'BAD':Math.abs(error)<=.075?'PERFECT':Math.abs(error)<=.16?'GOOD':'BAD';
export function violin(api){
 // A two-second count-in, then a quiet pizzicato accompaniment under the bow.
 const backing=[];
 const chords=[[130.81,196],[146.83,174.61],[110,164.81],[146.83,196],[130.81,196]];
 for(let i=0;i<24;i++){
  const at=i*.5;
  if(i<4){backing.push([at,'wood',i===0?880:660,.14,.067]);continue;}
  const chord=chords[Math.floor((i-4)/4)];
  backing.push([at,i%2?'pluck':'bass',i%2?chord[1]:chord[0],i%2?.47:.81,i%2?.044:.068]);
 }
 for(const n of melody)backing.push([n.at,'wood',n.pitch*2,.1,.042]);
 const accompany=api.score?.(backing.sort((a,b)=>a[0]-b[0]));
 const {canvas,ctx:q,point}=board(api),notes=melody.map(n=>({...n,state:0}));let time=0,score=0,last=null,bow=330,flash=0,penalty=0,cooldown=0,judgment='',judgedAt=-10,judgedNoteAt=0;
 function judge(label,noteAt=time){if(label==='BAD'||label==='MISS')api.cue?.('wood',145,.11,.049);judgment=label;judgedAt=time;judgedNoteAt=noteAt;}
 function stroke(dir){if(time<cooldown)return;cooldown=time+.12;const n=notes.find(n=>!n.state&&Math.abs(n.at-time)<.26);if(n){const correct=n.dir===dir,label=noteJudgment(n.at-time,correct);n.state=correct?1:-1;if(correct){score+=label==='PERFECT'?1:label==='GOOD'?.85:.45;flash=.22;api.cue?.('bow',n.pitch,n.at===11.5?.62:.41,label==='PERFECT'?.14:.11);}else{penalty++;flash=-.18;}judge(label,n.at);}else{penalty++;flash=-.18;judge('BAD');}}
 api.listen(canvas,'pointerdown',e=>{last=point(e).x;capture(canvas,e);});api.listen(canvas,'pointermove',e=>{if(last===null)return;const p=point(e);bow=clamp(p.x,210,450);if(Math.abs(p.x-last)>22){stroke(Math.sign(p.x-last));last=p.x;}});release(api,canvas,()=>last=null);
 api.loop(dt=>{time+=dt;accompany?.(time);flash*=Math.exp(-dt*10);for(const n of notes)if(!n.state&&time>n.at+.26){n.state=-1;judge('MISS',n.at);}base(q);q.fillStyle='#263f4b';q.fillRect(35,50,590,110);q.fillStyle=flash>0?C.green:flash<0?C.red:C.gold;q.fillRect(163,55,4,100);for(const n of notes){const x=165+(n.at-time)*135;if(x<45||x>610)continue;circle(q,x,105,19,n.state===1?C.green:n.state===-1?'#6b4655':C.gold);text(q,n.dir<0?'‹':'›',x,114,31,C.ink);}q.fillStyle='#a86c45';q.beginPath();q.ellipse(330,282,50,75,0,0,TAU);q.fill();q.fillStyle=C.bg;q.beginPath();q.ellipse(280,277,18,21,0,0,TAU);q.ellipse(380,277,18,21,0,0,TAU);q.fill();q.fillStyle='#583d31';q.fillRect(316,185,28,105);for(let i=0;i<4;i++)line(q,[[319+i*7,185],[319+i*7,345]],'#ead29c',1);line(q,[[bow-95,302],[bow+95,302]],C.paper,3);line(q,[[bow-95,292],[bow+95,292]],'#cfa26a',5);line(q,[[bow-95,292],[bow-95,302],[bow+95,302],[bow+95,292]],'#b58a57',2);for(let i=0;i<notes.length;i++)circle(q,109+i*34,373,6,notes[i].state===1?C.green:notes[i].state===-1?C.red:C.panel);if(time-judgedAt<.65)text(q,judgment,clamp(165+(judgedNoteAt-time)*135,80,580),40,22,judgment==='PERFECT'?C.gold:judgment==='GOOD'?C.green:C.red);text(q,notes.filter(n=>n.state===1).length+' / '+notes.length,570,340,18);if(time>12.2){const s=clamp(Math.round((score-penalty*.4)/notes.length*100),0,100);api.finish(s,s>=75?'変化する旋律を弓で奏でました。':'短い拍と長い間を聴いて、弓を返そう。');}});
}

export function shutters(api){
 const {canvas,ctx:q,point}=board(api),rot=[1.45,-1.8,2.25],xs=[180,330,480];let drag=null,stable=0,moves=0;
 api.listen(canvas,'pointerdown',e=>{const p=point(e),i=xs.findIndex(x=>Math.hypot(p.x-x,p.y-200)<64);if(i<0)return;drag={i,a:Math.atan2(p.y-200,p.x-xs[i])};moves++;capture(canvas,e);});api.listen(canvas,'pointermove',e=>{if(!drag)return;const p=point(e),a=Math.atan2(p.y-200,p.x-xs[drag.i]),d=angle(a-drag.a);rot[drag.i]+=d;rot[(drag.i+1)%3]-=d*.5;drag.a=a;});release(api,canvas,()=>drag=null);
 api.loop(dt=>{base(q);line(q,[[480,133],[480,69],[180,69],[180,133]],'#6b8790',4);text(q,'½',330,61,18,C.blue);for(let i=0;i<2;i++){line(q,[[xs[i]+55,200],[xs[i+1]-55,200]],'#a9b8af',5);text(q,'½',xs[i]+75,160,18,C.blue);}let end=610,ok=true;for(let i=0;i<3;i++){const aligned=Math.abs(angle(rot[i]))<.13;if(!aligned&&ok){end=xs[i]-58;ok=false;}circle(q,xs[i],200,62,'#778c8b');for(let j=0;j<12;j++){const a=rot[i]+j*TAU/12;line(q,[[xs[i]+Math.cos(a)*57,200+Math.sin(a)*57],[xs[i]+Math.cos(a)*67,200+Math.sin(a)*67]],'#afbeac',8);}q.save();q.translate(xs[i],200);q.rotate(rot[i]);q.fillStyle=C.bg;q.fillRect(-64,-9,128,18);circle(q,45,0,10,C.gold);q.restore();text(q,'↻',xs[i],315,27,C.gold);}line(q,[[38,200],[end,200]],C.gold,6);circle(q,38,200,15,C.paper);bell(q,610,200,23,ok?C.green:'#586b72');stable=ok&&!drag?stable+dt:0;arc(q,610,200,33,stable);if(stable>1)api.finish(Math.max(60,100-Math.max(0,moves-4)*3),'連動する三枚の窓を、一本の光が貫きました。');});
}

export const pinballWalls=[[[76,32],[76,280]],[[584,32],[584,280]],[[76,32],[584,32]],[[76,280],[228,332]],[[584,280],[432,332]]];
export function collideSegment(ball,a,b,r=9,restitution=.9){const dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((ball.x-a[0])*dx+(ball.y-a[1])*dy)/(dx*dx+dy*dy),0,1),px=a[0]+dx*t,py=a[1]+dy*t,d=Math.hypot(ball.x-px,ball.y-py);if(d>=r+3||!d)return false;const nx=(ball.x-px)/d,ny=(ball.y-py)/d,v=ball.vx*nx+ball.vy*ny;ball.x=px+nx*(r+3);ball.y=py+ny*(r+3);if(v<0){ball.vx-=(1+restitution)*v*nx;ball.vy-=(1+restitution)*v*ny;}return true;}
export {festivalPinball as pinball} from './r5-arcade-workshops.js';
import {festivalPinball as pinball,dropBalance as balance} from './r5-arcade-workshops.js';

export const flightObstacles=[{x:450,gap:120},{x:710,gap:245},{x:970,gap:145},{x:1230,gap:265},{x:1490,gap:180},{x:1750,gap:115},{x:2010,gap:240}];
export function bird(api){
 const {canvas,ctx:q,point}=board(api);let y=200,target=200,progress=0,time=0,vy=0,hits=0,invincible=0,engaged=false,landed=0;const feathers=[],passed=new Set(),struckTrees=new Set();
 api.listen(canvas,'pointerdown',e=>{engaged=true;target=clamp(point(e).y,45,355);capture(canvas,e);});api.listen(canvas,'pointermove',e=>{if(e.buttons)target=clamp(point(e).y,45,355);});
 api.loop(dt=>{time+=dt;const wind=progress<800?20:progress<1500?-25:35;progress=Math.min(2432,progress+(132+wind)*dt);const flightTarget=progress>2200?200:target;vy+=(flightTarget-y)*12*dt;vy*=Math.exp(-dt*7);y=clamp(y+vy*dt,35,365);invincible=Math.max(0,invincible-dt);for(const o of flightObstacles){const x=o.x-progress+130;if(Math.abs(x-130)<28&&(y<o.gap-62||y>o.gap+62)&&!invincible){hits++;struckTrees.add(o.x);invincible=1.2;feathers.push({x:130,y});api.tone(120,.12,'triangle',.04);}}
  for(const o of flightObstacles)if(engaged&&progress>o.x+30&&!struckTrees.has(o.x))passed.add(o.x);landed=progress===2432&&Math.abs(y-200)<2?landed+dt:0;base(q);const homeX=2530-progress;if(homeX<700){q.fillStyle='#b69464';q.fillRect(homeX,128,64,142);q.fillStyle='#715540';q.beginPath();q.moveTo(homeX-12,128);q.lineTo(homeX+32,92);q.lineTo(homeX+76,128);q.fill();q.fillStyle=C.ink;q.fillRect(homeX+9,165,46,70);text(q,'✉',homeX+32,210,28,C.paper);}for(let i=0;i<12;i++){const x=((i*80-progress*.35)%740+740)%740-40;line(q,[[x,45+i%3*135],[x+(wind>0?28:-28),45+i%3*135]],'#557c85',2);}for(const o of flightObstacles){const x=o.x-progress+130;if(x<-50||x>700)continue;q.fillStyle='#355d50';q.fillRect(x-14,0,28,o.gap-72);q.fillRect(x-14,o.gap+72,28,H);for(const yy of [o.gap-72,o.gap+72]){q.fillStyle='#527f65';q.beginPath();q.moveTo(x-35,yy);q.lineTo(x,yy+(yy<o.gap?-60:60));q.lineTo(x+35,yy);q.fill();}line(q,[[x-32,o.gap-62],[x+32,o.gap-62]],'#8fc3b1',2);line(q,[[x-32,o.gap+62],[x+32,o.gap+62]],'#8fc3b1',2);}q.save();q.translate(130,y);q.rotate(clamp(vy/300,-.25,.25));q.globalAlpha=invincible?(.45+.4*Math.sin(time*22)):1;q.fillStyle='#e7c597';q.beginPath();q.ellipse(0,0,23,14,0,0,TAU);q.fill();circle(q,20,-5,12,C.paper);circle(q,24,-8,2,C.ink);q.fillStyle=C.gold;q.beginPath();q.moveTo(30,-8);q.lineTo(41,-2);q.lineTo(30,2);q.fill();line(q,[[-13,0],[-30,-15-Math.sin(time*14)*12],[-5,-6]],C.blue,9);q.fillStyle='#bb7780';q.fillRect(-8,13,21,13);line(q,[[-8,13],[3,21],[13,13]],C.paper,1);q.restore();q.globalAlpha=1;for(const f of feathers){f.x-=90*dt;f.y+=25*dt;line(q,[[f.x,f.y],[f.x+8,f.y+5]],C.paper,2);}line(q,[[40,380],[620,380]],'#3e6570',5);line(q,[[40,380],[40+580*clamp(progress/2432,0,1),380]],C.gold,5);for(let i=0;i<3-hits;i++)text(q,'♥',570+i*25,35,19,C.red);text(q,landed>=.45?'✓':'✉',620,362,23,landed>=.45?C.green:C.gold);text(q,passed.size+' / 7',80,35,18,C.gold);if(hits>=3)api.finish(passed.size*10,'くぐった木のすき間が得点になりました。');else if(landed>=.45)api.finish(engaged?passed.size*10+30:0,'小鳥が冬の郵便を届けました。');
 });
}

export const giftWeights=[3,2,5,1];
export const giftSize=mass=>.6+mass*.12;
export function giftBalance(items){const total=items.filter(p=>p.placed).reduce((s,p)=>s+p.mass,0);return total?items.filter(p=>p.placed).reduce((s,p)=>s+(p.x-330)*p.mass,0)/total:0;}
function giftShape(q,i,x,y,s=1){q.save();q.translate(x,y);q.scale(s,s);if(i===0){q.fillStyle='#b28165';q.fillRect(-24,-17,43,22);q.fillRect(11,-35,14,29);line(q,[[-22,8],[-27,24],[22,24],[17,8]],C.gold,4);line(q,[[-32,24],[32,24]],C.gold,3);}else if(i===1){line(q,[[-20,20],[7,-16]],C.blue,15);circle(q,10,-20,12,C.gold);line(q,[[0,0],[-10,26],[0,14],[16,26]],C.gold,3);}else if(i===2){q.fillStyle='#a88c58';q.fillRect(-28,-25,56,48);q.strokeStyle=C.gold;q.lineWidth=3;q.strokeRect(-28,-25,56,48);text(q,'♪',0,10,29,C.ink);}else bell(q,0,0,19,C.gold);q.restore();}
export {dropBalance as balance} from './r5-arcade-workshops.js';

// Every run receives a different tree of corridors. Holes are visible dead ends;
// the guaranteed star route never contains a hole and cannot exceed 16 edges.
let previousMaze='';
export function createMaze(random=Math.random){
 const key=p=>p.join(','),start=[0,4],directions=[[1,0],[0,-1],[-1,0],[0,1]],inside=p=>p.every(v=>v>=0&&v<5);
 for(let attempt=0;attempt<180;attempt++){
  const route=[start],used=new Set([key(start)]),length=7+Math.floor(random()*7);
  while(route.length<length){const last=route.at(-1),choices=directions.map(d=>[last[0]+d[0],last[1]+d[1]]).filter(p=>inside(p)&&!used.has(key(p)));if(!choices.length)break;const next=choices[Math.floor(random()*choices.length)];route.push(next);used.add(key(next));}
  if(route.length<6)continue;
  const approach=route.at(-3),junction=route.at(-2),goal=route.at(-1),dx=junction[0]-approach[0],dy=junction[1]-approach[1],hole=[junction[0]+dx,junction[1]+dy];
  if((goal[0]-junction[0])*dx+(goal[1]-junction[1])*dy!==0||!inside(hole)||used.has(key(hole)))continue;
  const edges=route.slice(1).map((p,i)=>[route[i],p]),holes=[hole];edges.push([junction,hole]);used.add(key(hole));
  // Short decoys obscure the route while preserving a visible last-second turn.
  for(let i=1;i<route.length-2;i++)if(holes.length<3&&random()<.42){const p=route[i],choices=directions.map(d=>[p[0]+d[0],p[1]+d[1]]).filter(v=>inside(v)&&!used.has(key(v)));if(choices.length){const tip=choices[Math.floor(random()*choices.length)];edges.push([p,tip]);used.add(key(tip));holes.push(tip);}}
  const signature=JSON.stringify(edges);if(signature===previousMaze&&attempt<179)continue;previousMaze=signature;
  return {start,goal,route,edges,holes,signature,trap:{approach,junction,hole}};
 }
 // A bounded deterministic fallback is also safe for a degenerate supplied RNG.
 const route=[[0,4],[1,4],[1,3],[2,3],[2,2],[3,2],[3,1]],hole=[4,2],edges=route.slice(1).map((p,i)=>[route[i],p]);edges.push([route.at(-2),hole]);return {start,goal:route.at(-1),route,edges,holes:[hole],signature:JSON.stringify(edges),trap:{approach:route.at(-3),junction:route.at(-2),hole}};
}
export function advanceMaze(state,map,adj,rotation,dt){
 const key=p=>p.join(','),quarter=((rotation%4)+4)%4,dirs=[[1,0],[0,-1],[-1,0],[0,1]],dir=dirs[quarter];let distance=dt*.8;
 while(distance>1e-10&&!state.fallen&&!state.arrived){
  if(!state.next)state.next=(adj.get(key(state.current))||[]).find(b=>b[0]-state.current[0]===dir[0]&&b[1]-state.current[1]===dir[1])||null;
  if(!state.next)break;
  const used=Math.min(distance,1-state.part);state.part+=used;distance-=used;
  if(state.part>=1-1e-10){state.current=state.next;state.next=null;state.part=0;state.furthest=Math.max(state.furthest,map.route.findIndex(p=>key(p)===key(state.current)));state.fallen=map.holes.some(p=>key(p)===key(state.current));state.arrived=key(state.current)===key(map.goal);}
 }
 return state;
}
export function maze(api,map=createMaze()){
 const {canvas,ctx:q,point}=board(api),key=p=>p.join(','),adj=new Map();for(const[a,b]of map.edges){if(!adj.has(key(a)))adj.set(key(a),[]);if(!adj.has(key(b)))adj.set(key(b),[]);adj.get(key(a)).push(b);adj.get(key(b)).push(a);}let rotation=0,shown=0,time=0;const motion={current:map.start,next:null,part:0,furthest:0,fallen:false,arrived:false};const cell=49;
 function turn(dir){if(motion.fallen||motion.arrived)return;rotation+=dir;}
 api.listen(canvas,'pointerdown',e=>{const p=point(e);if(p.y>325&&p.y<385){if(Math.hypot(p.x-190,p.y-355)<38)turn(-1);else if(Math.hypot(p.x-470,p.y-355)<38)turn(1);}});
 api.loop(dt=>{time+=dt;shown+=(rotation*Math.PI/2-shown)*(1-Math.exp(-dt*12));advanceMaze(motion,map,adj,rotation,dt);const {current,next,part,furthest,fallen,arrived}=motion;
  base(q);q.save();q.translate(330,172);q.rotate(shown);q.fillStyle='#a58e67';q.fillRect(-137,-137,274,274);q.fillStyle='#4e625f';q.fillRect(-127,-127,254,254);for(const[a,b]of map.edges)line(q,[a,b].map(p=>[(p[0]-2)*cell,(p[1]-2)*cell]),'#e9dab5',30);for(const p of map.holes){const x=(p[0]-2)*cell,y=(p[1]-2)*cell;circle(q,x,y,16,'#142d32');q.strokeStyle='#a66a60';q.lineWidth=3;q.beginPath();q.arc(x,y,16,0,TAU);q.stroke();}const gx=(map.goal[0]-2)*cell,gy=(map.goal[1]-2)*cell;star(q,gx,gy,18,arrived?C.green:C.gold);if(arrived){q.save();q.translate(gx,gy-27);q.rotate(-shown);text(q,'✓',0,0,23,C.green);q.restore();}const b=next||current,x=(current[0]+(b[0]-current[0])*part-2)*cell,y=(current[1]+(b[1]-current[1])*part-2)*cell;q.translate(x,y);q.rotate(-shown);if(fallen){text(q,'×',0,8,27,C.red);}else{const stride=next?Math.sin(time*13)*5:0;line(q,[[-5,5],[-6+stride,16]],C.ink,5);line(q,[[4,5],[6-stride,16]],C.ink,5);q.fillStyle='#327a89';q.fillRect(-9,-10,18,18);q.fillStyle='#d0a36c';q.fillRect(-15,-8,7,15);line(q,[[7,-5],[10-stride,4]],C.gold,4);circle(q,0,-19,10,C.paper);q.fillStyle='#b45e65';q.fillRect(-10,-25,21,6);circle(q,5,-20,2,C.ink);line(q,[[-8,-10],[8,-10],[11,-5]],'#d9787c',3);if(!arrived){line(q,[[19,0],[36,0],[30,-5]],next?C.green:C.gold,3);line(q,[[36,0],[30,5]],next?C.green:C.gold,3);}}q.restore();circle(q,190,355,31,C.panel);circle(q,470,355,31,C.panel);text(q,'↶',190,366,32,C.gold);text(q,'↷',470,366,32,C.gold);text(q,Math.floor(time)+' s',330,365,19,C.paper);
  if(arrived)api.finish(Math.max(50,100-Math.floor(Math.max(0,time-27)*1.5)),'');else if(fallen)api.finish(Math.round(furthest/(map.route.length-1)*40),'');
 });
}

export const revisions=[
 {title:'三つ鐘のハーモニー',goal:'右の二つの鐘を止めたり動かしたりして、三つの拍をそろえよう。',rules:'右の二つの鐘の下にある停止・再生ボタンを押して拍を調整します。左の鐘は止められません。三つとも動いた状態で拍を3秒間そろえると完成です。',start:bells,category:'timing',audio:true},
 {title:'月のココアをつくろう',goal:'ココアの量・温度・濃さをそろえよう。',rules:'ポット・ミルク・温める・捨てるの印を長押しして調整します。量・温度・濃さの目盛りをすべて緑の範囲に合わせ、手を離すと自動で完成します。',start:cocoa,category:'craft'},
 {title:'一筆の雪切り絵',goal:'紙を一筆で切り、見本の雪の形を作ろう。',rules:'右の紙を緑の印から金の印までドラッグして切ります。手を離すと紙が開き、左の見本との形の近さが得点になります。',start:paper,category:'craft'},
 {title:'白鳥の合成影',goal:'三つのかけらと光を調整し、見本の白鳥の影を作ろう。',rules:'三つのかけらは同じ範囲で移動でき、丸い取っ手で回転します。下のランプを左右へ動かすと影は逆へ動き、かけらがランプに近いほど影は大きくなります。金色は足りない影、赤ははみ出しです。形を合わせたら右下のカメラで撮影し、一致度を確認します。',start:shadow,category:'puzzle'},
 {title:'冬の弓リズム',goal:'音符が金の線に来たら、矢印の向きに弓を引こう。',rules:'金の線に音符が重なるタイミングで、盤面を矢印と同じ向きにスワイプします。全14音で、正しいタイミングと向きほど高得点になります。空振りは減点されます。',start:violin,category:'timing',audio:true},
 {title:'連動歯車の光路',goal:'連動する歯車を回し、三つの窓に光を通そう。',rules:'歯車の取っ手をドラッグして回転させます。右隣の歯車も逆向きに半分回り、右端と左端も連動します。三つの窓が水平になったら手を離して維持します。',start:shutters,category:'puzzle'},
 {title:'銀球と三つの鐘',goal:'球を打ち返して鐘・レーン・的で得点を重ねよう。',rules:'右下の発射印を押して離すか、スペース長押しで球を発射。盤面の左右か矢印キーでフリッパーを動かします。レーン・側面の的は1個300点、各組をそろえると3000点。鐘の連続ヒットは最大5倍。3球・90秒、18000点でプレゼントです。',start:pinball,audio:true,category:'action'},
 {title:'小鳥の冬便り',goal:'小鳥の高さを調整し、木のすき間を抜けて郵便小屋へ導こう。',rules:'盤面を上下にドラッグして小鳥の高さを変えます。七つの木のすき間を通り、最後に郵便小屋へ着地します。3回ぶつかると終了します。',start:bird,category:'action'},
 {title:'贈り物の天秤',goal:'四つの贈り物を天秤に載せ、水平にしよう。',rules:'贈り物は一つずつ左右に動きます。右下の下向き矢印か盤面タップ・スペースで落下位置を決めます。上の棚で残っている品を確認できます。点の数は重さです。四つの重みが釣り合う位置を考えましょう。重なったときは同じ贈り物を再挑戦できます。',start:balance,category:'puzzle'},
 {title:'回る地図の小さな旅人',goal:'地図を回して、旅人を星まで導こう。',rules:'下の回転ボタンで地図を90度ずつ回します。旅人は画面の右へ向かって自動で歩きます。分かれ道で進む方向を調整し、黒い穴を避けて星へ導きます。地図は毎回変わります。',start:maze,category:'puzzle'}
];





// Explicit reward thresholds keep partial achievements separate from gift awards.
for(const [i,minScore]of [[2,65],[3,70],[4,75],[6,60],[7,60]])revisions[i].reward={minScore,maxScore:100,clear:false};

revisions[9].reward={minScore:50,maxScore:100,clear:false};

revisions[8].reward={minScore:75,maxScore:100,clear:false};
