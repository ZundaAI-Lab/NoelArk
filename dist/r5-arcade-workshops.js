const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2;
const C={bg:'#102d3a',panel:'#1b4050',gold:'#edc777',paper:'#f4e4bd',green:'#93ddb5',red:'#e18c93',blue:'#8bcbd8',ink:'#162e39'};
function line(q,p,c=C.gold,w=3){q.beginPath();p.forEach((v,i)=>i?q.lineTo(...v):q.moveTo(...v));q.strokeStyle=c;q.lineWidth=w;q.lineCap='round';q.stroke();}
function dot(q,x,y,r,c){q.fillStyle=c;q.beginPath();q.arc(x,y,r,0,TAU);q.fill();}
function text(q,s,x,y,size=17,c=C.paper){q.fillStyle=c;q.textAlign='center';q.font=`600 ${size}px system-ui`;q.fillText(s,x,y);}
function base(q){q.fillStyle=C.bg;q.fillRect(0,0,660,400);}
function bell(q,x,y,r,c){q.fillStyle=c;q.beginPath();q.moveTo(x-r,y+r*.55);q.quadraticCurveTo(x-r*.65,y,x-r*.65,y-r*.2);q.arc(x,y-r*.2,r*.65,Math.PI,0);q.quadraticCurveTo(x+r*.65,y,x+r,y+r*.55);q.closePath();q.fill();dot(q,x,y+r*.68,r*.18,c);}

export function bells(api){
 const {canvas,ctx:q,point}=board(api),phase=[0,1.7,4.2],held=[false,false,false];let lock=0,time=0;
 const toggle=i=>{if(i>0){held[i]=!held[i];api.tone(held[i]?180:400,.08,'sine',.035);}};
 api.listen(canvas,'pointerdown',e=>{const p=point(e),i=Math.round((p.x-120)/210);if(p.y>300&&p.y<382&&Math.abs(p.x-(120+i*210))<44)toggle(i);});
 api.loop(dt=>{time+=dt;base(q);const aligned=Math.max(Math.abs(angle(phase[0]-phase[1])),Math.abs(angle(phase[0]-phase[2])))<.2&&held.every(v=>!v);lock=aligned?lock+dt:0;
  for(let i=0;i<3;i++){const before=Math.floor(phase[i]/TAU);phase[i]+=held[i]?0:dt*1.65;if(Math.floor(phase[i]/TAU)>before)api.tone([262,330,392][i],.2,'sine',.04);const x=120+i*210,a=Math.sin(phase[i])*.58;line(q,[[x,100],[x+Math.sin(a)*133,100+Math.cos(a)*133]],C.gold,4);bell(q,x+Math.sin(a)*133,100+Math.cos(a)*133,24,held[i]?C.red:C.gold);dot(q,x,65,30,C.panel);arc(q,x,65,30,1,'#4e6c76');dot(q,x+Math.cos(phase[i])*25,65+Math.sin(phase[i])*25,6,aligned?C.green:C.paper);if(i){dot(q,x,342,32,held[i]?'#764c5a':C.panel);text(q,held[i]?'▶':'Ⅱ',x,352,26);}else{text(q,'♪',x,352,32,C.gold);arc(q,x,342,36,lock/3);}}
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
 const {canvas,ctx:q,point}=board(api),s=cocoaState(),controls=[{x:190,y:74},{x:410,y:74},{x:200,y:345},{x:330,y:345},{x:460,y:345}];let active=-1,ops=0,steady=0;
 const enabled=i=>i<2?s.volume<400:s.volume>1;
 api.listen(canvas,'pointerdown',e=>{const p=point(e),i=controls.findIndex(c=>Math.hypot(p.x-c.x,p.y-c.y)<38);if(i<0||!enabled(i))return;active=i;ops++;capture(canvas,e);});release(api,canvas,()=>active=-1);
 api.loop(dt=>{if(active>=0&&enabled(active))mixCocoa(s,active,dt);steady=cocoaReady(s)&&active<0?steady+dt:0;base(q);
  const ratio=s.solid/(s.volume||1);q.fillStyle='#d9e8df';q.fillRect(235,130,160,170);q.fillStyle=`rgb(${Math.round(218-ratio*270)},${Math.round(184-ratio*300)},${Math.round(135-ratio*200)})`;q.fillRect(243,292-s.volume*.38,144,s.volume*.38);q.strokeStyle=C.paper;q.lineWidth=7;q.beginPath();q.arc(405,215,32,-Math.PI/2,Math.PI/2);q.stroke();line(q,[[225,159],[405,159]],C.green,2);
  if(active<2&&active>=0)line(q,[[controls[active].x,100],[300,130],[300,292-s.volume*.38]],active?C.paper:'#9b6545',8);
  for(let i=0;i<5;i++){const p=controls[i];dot(q,p.x,p.y,35,enabled(i)?active===i?'#547b79':C.panel:'#223b46');q.globalAlpha=enabled(i)?1:.3;q.save();q.translate(p.x,p.y);if(i===0){q.fillStyle='#b58455';q.fillRect(-18,-17,32,31);q.beginPath();q.moveTo(14,-14);q.lineTo(30,-7);q.lineTo(14,5);q.fill();line(q,[[-19,-12],[-28,-12],[-28,8],[-19,8]],C.gold,4);line(q,[[-16,-21],[12,-21]],C.gold,4);}else if(i===1){q.fillStyle=C.paper;q.fillRect(-13,-10,26,31);q.fillRect(-8,-25,16,17);q.fillStyle=C.blue;q.fillRect(-13,4,26,11);}else if(i===2){q.fillStyle='#f2a66b';q.beginPath();q.moveTo(0,-23);q.bezierCurveTo(22,0,21,18,0,23);q.bezierCurveTo(-23,17,-16,-5,0,-23);q.fill();}else if(i===3){for(let a=0;a<3;a++){q.save();q.rotate(a*Math.PI/3);line(q,[[0,-22],[0,22]],C.blue,3);q.restore();}}else{q.save();q.translate(-12,-12);q.rotate(-.7);line(q,[[-11,-13],[-11,8],[9,8],[9,-13]],C.paper,3);q.restore();line(q,[[6,-10],[13,-3],[13,8]],C.blue,3);line(q,[[8,4],[13,9],[18,4]],C.blue,3);line(q,[[4,13],[7,29],[25,29],[28,13]],C.paper,3);line(q,[[2,11],[30,11]],C.paper,3);line(q,[[12,17],[12,25]],C.paper,2);line(q,[[20,17],[20,25]],C.paper,2);}q.restore();q.globalAlpha=1;}
  text(q,'捨てる',460,304,14,C.paper);const vals=[s.volume/400,s.heat/100,ratio/.4],targets=[.875,.6,.5],tol=[.045,.04,.075];for(let i=0;i<3;i++){const y=147+i*59;q.fillStyle='#31525e';q.fillRect(472,y,144,10);q.fillStyle=C.green;q.fillRect(472+(targets[i]-tol[i])*144,y===147?147:y,tol[i]*288,10);dot(q,472+clamp(vals[i],0,1)*144,y+5,6,C.gold);text(q,['量','温度','濃さ'][i],496,y-10,17);text(q,[Math.round(s.volume)+' ml',Math.round(s.heat)+' °C',Math.round(ratio*100)+' %'][i],583,y-10,16,C.gold);}arc(q,330,217,92,steady/.8);text(q,String(ops),610,366,18,C.gold);
  if(steady>=.8)api.finish(Math.max(55,100-Math.max(0,ops-4)*3),'量・温度・濃さのそろった一杯ができました。');
 });
}

export const cutTemplate=[[0,78],[24,73],[35,48],[55,63],[73,23],[92,52],[115,0]];
function segmentDistance(p,a,b){const vx=b[0]-a[0],vy=b[1]-a[1],t=clamp(((p[0]-a[0])*vx+(p[1]-a[1])*vy)/(vx*vx+vy*vy||1),0,1);return Math.hypot(p[0]-a[0]-t*vx,p[1]-a[1]-t*vy);}
export function cutQuality(path){if(path.length<2)return 0;const sampled=[];for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3));for(let j=0;j<n;j++)sampled.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n]);}const template=[];for(let i=1;i<cutTemplate.length;i++){const a=cutTemplate[i-1],b=cutTemplate[i];for(let j=0;j<12;j++)template.push([a[0]+(b[0]-a[0])*j/12,a[1]+(b[1]-a[1])*j/12]);}const avg=(pts,lines)=>pts.reduce((s,p)=>s+Math.min(...lines.slice(1).map((b,i)=>segmentDistance(p,lines[i],b))),0)/pts.length;return clamp(Math.round(100-(avg(sampled,cutTemplate)+avg(template,path))*2.65),0,100);}
export function paper(api){
 const {canvas,ctx:q,point}=board(api);let path=[],drag=false,opened=false,time=0,score=0;
 function snow(x,y,p,color){q.save();q.translate(x,y);q.fillStyle=color;for(const sx of [-1,1])for(const sy of [-1,1]){q.save();q.scale(sx,sy);q.beginPath();q.moveTo(0,0);for(const a of p)q.lineTo(...a);q.lineTo(0,0);q.fill();q.restore();}q.restore();}
 function draw(){base(q);text(q,'上下・左右に開く',166,45,18,C.gold);text(q,opened?'切り上がり':'四つ折りの紙',482,45,18,C.gold);snow(166,210,cutTemplate,C.paper);q.setLineDash([4,5]);line(q,[[45,210],[287,210]],'#708e91',1);line(q,[[166,120],[166,300]],'#708e91',1);q.setLineDash([]);text(q,'見本',166,345,17);if(opened){snow(482,210,path,C.paper);text(q,score+' / 100',482,365,22,score>=65?C.green:C.gold);}else{q.fillStyle=C.paper;q.fillRect(380,115,210,210);q.strokeStyle='#b39d75';q.setLineDash([5,5]);q.strokeRect(380,115,210,210);q.setLineDash([]);line(q,[[380,115],[380,325]],C.blue,4);line(q,[[380,115],[590,115]],C.blue,4);dot(q,380,239.8,11,C.green);dot(q,564,115,11,C.gold);text(q,'ここから',380,275,17,C.green);text(q,'ここまで',556,89,17,C.gold);text(q,'✂',380,243,17,C.ink);text(q,'✓',564,121,17,C.ink);if(path.length)line(q,path.map(p=>[380+p[0]*1.6,115+p[1]*1.6]),C.ink,3);q.setLineDash([3,4]);line(q,[[383,239],[402,232]],'#8c9e8a',2);q.setLineDash([]);}}
 api.listen(canvas,'pointerdown',e=>{if(opened)return;const p=point(e);if(Math.hypot(p.x-380,p.y-239.8)>27)return;drag=true;path=[[0,78]];capture(canvas,e);});
 api.listen(canvas,'pointermove',e=>{if(!drag)return;const p=point(e),v=[clamp((p.x-380)/1.6,0,131),clamp((p.y-115)/1.6,0,131)];if(Math.hypot(v[0]-path.at(-1)[0],v[1]-path.at(-1)[1])>1)path.push(v);draw();});
 api.listen(canvas,'pointerup',()=>{if(!drag)return;drag=false;if(path.length<4||Math.hypot(path.at(-1)[0]-115,path.at(-1)[1])>24){path=[];draw();return;}path.push([115,0]);opened=true;score=cutQuality(path);draw();});for(const e of ['pointercancel','lostpointercapture'])api.listen(canvas,e,()=>{if(opened)return;drag=false;path=[];draw();});
 api.loop(dt=>{if(opened){time+=dt;if(time>2.2)api.finish(score,'一筆の切り口が雪の模様になりました。');}});draw();
}

export {shadow} from './r4-shadow.js';
import {shadow} from './r4-shadow.js';

export const melody=[{at:2,dir:1,pitch:262},{at:2.75,dir:-1,pitch:330},{at:3.25,dir:1,pitch:392},{at:4.25,dir:-1,pitch:330},{at:4.75,dir:1,pitch:294},{at:5.25,dir:-1,pitch:349},{at:6.5,dir:1,pitch:440},{at:7,dir:1,pitch:392},{at:7.5,dir:-1,pitch:330},{at:8.5,dir:1,pitch:294},{at:9.25,dir:-1,pitch:262},{at:9.75,dir:1,pitch:330},{at:10.25,dir:-1,pitch:392},{at:11.5,dir:1,pitch:523}];
export function violin(api){
 const {canvas,ctx:q,point}=board(api),notes=melody.map(n=>({...n,state:0}));let time=0,score=0,last=null,bow=330,flash=0,penalty=0,cooldown=0;
 function stroke(dir){if(time<cooldown)return;cooldown=time+.12;const n=notes.find(n=>!n.state&&Math.abs(n.at-time)<.26);if(n&&n.dir===dir){n.state=1;score+=1-Math.abs(n.at-time)*.6;flash=.22;api.tone(n.pitch,.3,'triangle',.07);}else{penalty++;flash=-.18;}}
 api.listen(canvas,'pointerdown',e=>{last=point(e).x;capture(canvas,e);});api.listen(canvas,'pointermove',e=>{if(last===null)return;const p=point(e);bow=clamp(p.x,210,450);if(Math.abs(p.x-last)>22){stroke(Math.sign(p.x-last));last=p.x;}});release(api,canvas,()=>last=null);
 api.loop(dt=>{time+=dt;flash*=Math.exp(-dt*10);for(const n of notes)if(!n.state&&time>n.at+.26)n.state=-1;base(q);q.fillStyle='#263f4b';q.fillRect(35,50,590,110);q.fillStyle=flash>0?C.green:flash<0?C.red:C.gold;q.fillRect(163,55,4,100);for(const n of notes){const x=165+(n.at-time)*135;if(x<45||x>610)continue;dot(q,x,105,19,n.state===1?C.green:n.state===-1?'#6b4655':C.gold);text(q,n.dir<0?'‹':'›',x,114,31,C.ink);}q.fillStyle='#a86c45';q.beginPath();q.ellipse(330,282,50,75,0,0,TAU);q.fill();q.fillStyle=C.bg;q.beginPath();q.ellipse(280,277,18,21,0,0,TAU);q.ellipse(380,277,18,21,0,0,TAU);q.fill();q.fillStyle='#583d31';q.fillRect(316,185,28,105);for(let i=0;i<4;i++)line(q,[[319+i*7,185],[319+i*7,345]],'#ead29c',1);line(q,[[bow-95,302],[bow+95,302]],C.paper,3);line(q,[[bow-95,292],[bow+95,292]],'#cfa26a',5);line(q,[[bow-95,292],[bow-95,302],[bow+95,302],[bow+95,292]],'#b58a57',2);for(let i=0;i<notes.length;i++)dot(q,109+i*34,373,6,notes[i].state===1?C.green:notes[i].state===-1?C.red:C.panel);text(q,notes.filter(n=>n.state===1).length+' / '+notes.length,570,340,18);if(time>12.2){const s=clamp(Math.round((score-penalty*.4)/notes.length*100),0,100);api.finish(s,s>=75?'変化する旋律を弓で奏でました。':'短い拍と長い間を聴いて、弓を返そう。');}});
}

export function shutters(api){
 const {canvas,ctx:q,point}=board(api),rot=[1.45,-1.8,2.25],xs=[180,330,480];let drag=null,stable=0,moves=0;
 api.listen(canvas,'pointerdown',e=>{const p=point(e),i=xs.findIndex(x=>Math.hypot(p.x-x,p.y-200)<64);if(i<0)return;drag={i,a:Math.atan2(p.y-200,p.x-xs[i])};moves++;capture(canvas,e);});api.listen(canvas,'pointermove',e=>{if(!drag)return;const p=point(e),a=Math.atan2(p.y-200,p.x-xs[drag.i]),d=angle(a-drag.a);rot[drag.i]+=d;rot[(drag.i+1)%3]-=d*.5;drag.a=a;});release(api,canvas,()=>drag=null);
 api.loop(dt=>{base(q);line(q,[[480,133],[480,69],[180,69],[180,133]],'#6b8790',4);text(q,'½',330,61,18,C.blue);for(let i=0;i<2;i++){line(q,[[xs[i]+55,200],[xs[i+1]-55,200]],'#a9b8af',5);text(q,'½',xs[i]+75,160,18,C.blue);}let end=610,ok=true;for(let i=0;i<3;i++){const aligned=Math.abs(angle(rot[i]))<.13;if(!aligned&&ok){end=xs[i]-58;ok=false;}dot(q,xs[i],200,62,'#778c8b');for(let j=0;j<12;j++){const a=rot[i]+j*TAU/12;line(q,[[xs[i]+Math.cos(a)*57,200+Math.sin(a)*57],[xs[i]+Math.cos(a)*67,200+Math.sin(a)*67]],'#afbeac',8);}q.save();q.translate(xs[i],200);q.rotate(rot[i]);q.fillStyle=C.bg;q.fillRect(-64,-9,128,18);dot(q,45,0,10,C.gold);q.restore();text(q,'↻',xs[i],315,27,C.gold);}line(q,[[38,200],[end,200]],C.gold,6);dot(q,38,200,15,C.paper);bell(q,610,200,23,ok?C.green:'#586b72');stable=ok&&!drag?stable+dt:0;arc(q,610,200,33,stable);if(stable>1)api.finish(Math.max(60,100-Math.max(0,moves-4)*3),'連動する三枚の窓を、一本の光が貫きました。');});
}

export const pinballWalls=[[[76,32],[76,280]],[[584,32],[584,280]],[[76,32],[584,32]],[[76,280],[228,332]],[[584,280],[432,332]]];
export function collideSegment(ball,a,b,r=9,restitution=.9){const dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((ball.x-a[0])*dx+(ball.y-a[1])*dy)/(dx*dx+dy*dy),0,1),px=a[0]+dx*t,py=a[1]+dy*t,d=Math.hypot(ball.x-px,ball.y-py);if(d>=r+3||!d)return false;const nx=(ball.x-px)/d,ny=(ball.y-py)/d,v=ball.vx*nx+ball.vy*ny;ball.x=px+nx*(r+3);ball.y=py+ny*(r+3);if(v<0){ball.vx-=(1+restitution)*v*nx;ball.vy-=(1+restitution)*v*ny;}return true;}
export function pinball(api){
 const {canvas,ctx:q,point}=board(api),bumpers=[{x:240,y:115},{x:420,y:115},{x:330,y:190}],hits=new Set(),hands=new Map();let ball={x:535,y:70,vx:-35,vy:0},balls=3,time=0,misses=0,strikes=0;const rise={left:-10,right:-10},struck={left:false,right:false},lift={left:0,right:0};
 api.listen(canvas,'pointerdown',e=>{const p=point(e),side=p.x<330?'left':'right';if(![...hands.values()].includes(side)){rise[side]=time;struck[side]=false;misses++;}hands.set(e.pointerId,side);capture(canvas,e);});for(const ev of ['pointerup','pointercancel','lostpointercapture'])api.listen(canvas,ev,e=>hands.delete(e.pointerId));
 api.loop(dt=>{time+=dt;const left=[...hands.values()].includes('left'),right=[...hands.values()].includes('right');for(const side of ['left','right'])lift[side]+=clamp((hands.size&&[...hands.values()].includes(side)?1:0)-lift[side],-dt*18,dt*18);const flippers=[[[228,332],[302,345-lift.left*51],left,'left'],[[432,332],[358,345-lift.right*51],right,'right']];
  for(let k=0;k<6;k++){const d=dt/6;ball.vy+=255*d;ball.x+=ball.vx*d;ball.y+=ball.vy*d;for(const [a,b] of pinballWalls)collideSegment(ball,a,b);for(const [a,b,active,side] of flippers){const falling=ball.vy>0,power=active&&!struck[side]&&time-rise[side]<.28;if(collideSegment(ball,a,b,power?19:9,power?.5:.18)&&power&&falling){struck[side]=true;misses--;strikes++;ball.vy=-430;ball.vx=(side==='left'?1:-1)*clamp(Math.abs(ball.x-a[0])*2.3,85,205);}}for(let i=0;i<3;i++){const b=bumpers[i],dx=ball.x-b.x,dy=ball.y-b.y,n=Math.hypot(dx,dy);if(n<34&&n>.01){ball.x=b.x+dx/n*34;ball.y=b.y+dy/n*34;ball.vx=dx/n*290;ball.vy=dy/n*290;hits.add(i);api.tone([262,330,392][i],.1,'sine',.04);}}if(ball.y>415){balls--;if(balls>0)ball={x:535,y:70,vx:-35,vy:0};break;}}
  base(q);for(const [a,b] of pinballWalls)line(q,[a,b],'#b6cabe',6);for(let i=0;i<3;i++){dot(q,bumpers[i].x,bumpers[i].y,25,hits.has(i)?C.green:'#997b9e');bell(q,bumpers[i].x,bumpers[i].y,13,C.gold);}for(const [a,b,active] of flippers)line(q,[a,b],active?C.gold:'#948271',12);dot(q,ball.x,ball.y,9,C.paper);text(q,'◀',235,380,24,left?C.gold:C.blue);text(q,'▶',425,380,24,right?C.gold:C.blue);for(let i=0;i<balls;i++)dot(q,38,60+i*25,7,C.paper);const pending=['left','right'].filter(side=>!struck[side]&&time-rise[side]<.28).length,confirmed=Math.max(0,misses-pending),score=strikes?Math.max(0,Math.round(hits.size/3*100)-confirmed*7):0;text(q,score+' / 100',330,55,19,score>=60?C.green:C.gold);text(q,'−7 × '+confirmed,330,78,15,C.paper);if(confirmed>=7||balls<=0||time>90||hits.size===3&&pending===0)api.finish(score,'鳴らした鐘と空振りの少なさが得点になります。');
 });
}

export const flightObstacles=[{x:450,gap:120},{x:710,gap:245},{x:970,gap:145},{x:1230,gap:265},{x:1490,gap:180},{x:1750,gap:115},{x:2010,gap:240}];
export function bird(api){
 const {canvas,ctx:q,point}=board(api);let y=200,target=200,progress=0,time=0,vy=0,hits=0,invincible=0,engaged=false,landed=0;const feathers=[],passed=new Set(),struckTrees=new Set();
 api.listen(canvas,'pointerdown',e=>{engaged=true;target=clamp(point(e).y,45,355);capture(canvas,e);});api.listen(canvas,'pointermove',e=>{if(e.buttons)target=clamp(point(e).y,45,355);});
 api.loop(dt=>{time+=dt;const wind=progress<800?20:progress<1500?-25:35;progress=Math.min(2432,progress+(132+wind)*dt);const flightTarget=progress>2200?200:target;vy+=(flightTarget-y)*12*dt;vy*=Math.exp(-dt*7);y=clamp(y+vy*dt,35,365);invincible=Math.max(0,invincible-dt);for(const o of flightObstacles){const x=o.x-progress+130;if(Math.abs(x-130)<28&&(y<o.gap-62||y>o.gap+62)&&!invincible){hits++;struckTrees.add(o.x);invincible=1.2;feathers.push({x:130,y});api.tone(120,.12,'triangle',.04);}}
  for(const o of flightObstacles)if(engaged&&progress>o.x+30&&!struckTrees.has(o.x))passed.add(o.x);landed=progress===2432&&Math.abs(y-200)<2?landed+dt:0;base(q);const homeX=2530-progress;if(homeX<700){q.fillStyle='#b69464';q.fillRect(homeX,128,64,142);q.fillStyle='#715540';q.beginPath();q.moveTo(homeX-12,128);q.lineTo(homeX+32,92);q.lineTo(homeX+76,128);q.fill();q.fillStyle=C.ink;q.fillRect(homeX+9,165,46,70);text(q,'✉',homeX+32,210,28,C.paper);}for(let i=0;i<12;i++){const x=((i*80-progress*.35)%740+740)%740-40;line(q,[[x,45+i%3*135],[x+(wind>0?28:-28),45+i%3*135]],'#557c85',2);}for(const o of flightObstacles){const x=o.x-progress+130;if(x<-50||x>700)continue;q.fillStyle='#355d50';q.fillRect(x-14,0,28,o.gap-72);q.fillRect(x-14,o.gap+72,28,H);for(const yy of [o.gap-72,o.gap+72]){q.fillStyle='#527f65';q.beginPath();q.moveTo(x-35,yy);q.lineTo(x,yy+(yy<o.gap?-60:60));q.lineTo(x+35,yy);q.fill();}line(q,[[x-32,o.gap-62],[x+32,o.gap-62]],'#8fc3b1',2);line(q,[[x-32,o.gap+62],[x+32,o.gap+62]],'#8fc3b1',2);}q.save();q.translate(130,y);q.rotate(clamp(vy/300,-.25,.25));q.globalAlpha=invincible?(.45+.4*Math.sin(time*22)):1;q.fillStyle='#e7c597';q.beginPath();q.ellipse(0,0,23,14,0,0,TAU);q.fill();dot(q,20,-5,12,C.paper);dot(q,24,-8,2,C.ink);q.fillStyle=C.gold;q.beginPath();q.moveTo(30,-8);q.lineTo(41,-2);q.lineTo(30,2);q.fill();line(q,[[-13,0],[-30,-15-Math.sin(time*14)*12],[-5,-6]],C.blue,9);q.fillStyle='#bb7780';q.fillRect(-8,13,21,13);line(q,[[-8,13],[3,21],[13,13]],C.paper,1);q.restore();q.globalAlpha=1;for(const f of feathers){f.x-=90*dt;f.y+=25*dt;line(q,[[f.x,f.y],[f.x+8,f.y+5]],C.paper,2);}line(q,[[40,380],[620,380]],'#3e6570',5);line(q,[[40,380],[40+580*clamp(progress/2432,0,1),380]],C.gold,5);for(let i=0;i<3-hits;i++)text(q,'♥',570+i*25,35,19,C.red);text(q,landed>=.45?'✓':'✉',620,362,23,landed>=.45?C.green:C.gold);text(q,passed.size+' / 7',80,35,18,C.gold);if(hits>=3)api.finish(passed.size*10,'くぐった木のすき間が得点になりました。');else if(landed>=.45)api.finish(engaged?passed.size*10+30:0,'小鳥が冬の郵便を届けました。');
 });
}

export const giftWeights=[3,2,5,1];
export const giftSize=mass=>.6+mass*.12;
export function giftBalance(items){const total=items.filter(p=>p.placed).reduce((s,p)=>s+p.mass,0);return total?items.filter(p=>p.placed).reduce((s,p)=>s+(p.x-330)*p.mass,0)/total:0;}
function giftShape(q,i,x,y,s=1){q.save();q.translate(x,y);q.scale(s,s);if(i===0){q.fillStyle='#b28165';q.fillRect(-24,-17,43,22);q.fillRect(11,-35,14,29);line(q,[[-22,8],[-27,24],[22,24],[17,8]],C.gold,4);line(q,[[-32,24],[32,24]],C.gold,3);}else if(i===1){line(q,[[-20,20],[7,-16]],C.blue,15);dot(q,10,-20,12,C.gold);line(q,[[0,0],[-10,26],[0,14],[16,26]],C.gold,3);}else if(i===2){q.fillStyle='#a88c58';q.fillRect(-28,-25,56,48);q.strokeStyle=C.gold;q.lineWidth=3;q.strokeRect(-28,-25,56,48);text(q,'♪',0,10,29,C.ink);}else bell(q,0,0,19,C.gold);q.restore();}
export function balance(api){
 const {canvas,ctx:q,point}=board(api),items=giftWeights.map((mass,i)=>({mass,x:110+i*145,y:80,placed:false}));let drag=-1,moves=0,stable=0,tilt=0;
 api.listen(canvas,'pointerdown',e=>{const p=point(e);drag=items.findIndex(a=>{const h=29*giftSize(a.mass),x=a.placed?330+(a.x-330)*Math.cos(tilt)+h*Math.sin(tilt):a.x,y=a.placed?255+(a.x-330)*Math.sin(tilt)-h*Math.cos(tilt):a.y;return Math.hypot(p.x-x,p.y-y)<Math.max(30,36*giftSize(a.mass));});if(drag>=0){moves++;capture(canvas,e);}});api.listen(canvas,'pointermove',e=>{if(drag<0)return;const p=point(e),a=items[drag];a.x=clamp(p.x,90,570);a.y=clamp(p.y,60,280);a.placed=false;});api.listen(canvas,'pointerup',()=>{if(drag<0)return;const a=items[drag],u=(a.x-330)*Math.cos(tilt)+(a.y-255)*Math.sin(tilt),v=-(a.x-330)*Math.sin(tilt)+(a.y-255)*Math.cos(tilt);if(v>-75&&v<25&&Math.abs(u)<240){a.x=330+u;const overlapping=items.some((b,i)=>i!==drag&&b.placed&&Math.abs(b.x-a.x)<28*(giftSize(a.mass)+giftSize(b.mass)));if(!overlapping){a.placed=true;a.y=226;}else{a.x=110+drag*145;a.y=80;}}else{a.x=110+drag*145;a.y=80;}drag=-1;});api.listen(canvas,'pointercancel',()=>{if(drag>=0){items[drag].x=110+drag*145;items[drag].y=80;items[drag].placed=false;}drag=-1;});
 api.loop(dt=>{const offset=giftBalance(items);tilt+=(clamp(offset/350,-.38,.38)-tilt)*Math.min(1,dt*8);const all=items.every(p=>p.placed),good=all&&Math.abs(offset)<9;stable=good&&drag<0?stable+dt:0;base(q);q.fillStyle='#9f8052';q.beginPath();q.moveTo(330,257);q.lineTo(302,330);q.lineTo(358,330);q.closePath();q.fill();q.save();q.translate(330,255);q.rotate(tilt);q.fillStyle=drag>=0?'#3c6f68':'#284b50';q.fillRect(-240,-64,480,64);q.setLineDash([5,5]);q.strokeStyle=drag>=0?C.green:'#709b8e';q.lineWidth=2;q.strokeRect(-240,-64,480,64);q.setLineDash([]);line(q,[[-250,0],[250,0]],C.gold,10);for(let i=0;i<4;i++){const a=items[i];if(a.placed)giftShape(q,i,a.x-330,-29*giftSize(a.mass),giftSize(a.mass));}q.restore();for(let i=0;i<4;i++){const a=items[i];if(!a.placed){dot(q,a.x,a.y,Math.max(30,37*giftSize(a.mass)),'#224654');giftShape(q,i,a.x,a.y,giftSize(a.mass));for(let k=0;k<a.mass;k++)dot(q,a.x+(k-(a.mass-1)/2)*9,a.y+49,3,C.gold);}}text(q,'置ける範囲',330,167,17,C.green);q.fillStyle='#315765';q.fillRect(230,354,200,12);q.fillStyle=C.green;q.fillRect(317,350,26,20);dot(q,330+clamp(offset,-100,100),360,7,C.gold);arc(q,330,302,19,stable/1.8);text(q,String(moves),615,35,18,C.gold);if(stable>1.8)api.finish(Math.max(55,100-Math.max(0,moves-4)*3),'四つの贈り物の重みが釣り合いました。');});
}

// Every run receives a different tree of corridors. Holes are visible dead ends;
// the guaranteed star route never contains a hole and cannot exceed 16 edges.
let previousMaze='';
export function createMaze(random=Math.random){
 const key=p=>p.join(','),start=[0,4],goal=[4,0];let result;
 for(let attempt=0;attempt<200;attempt++){
  const edges=[],seen=new Set([key(start)]),stack=[start],parent=new Map();
  while(stack.length){const a=stack.at(-1),choices=[[1,0],[0,-1],[-1,0],[0,1]].map(d=>[a[0]+d[0],a[1]+d[1]]).filter(p=>p.every(v=>v>=0&&v<5)&&!seen.has(key(p)));if(!choices.length){stack.pop();continue;}const b=choices[Math.floor(random()*choices.length)];edges.push([a,b]);parent.set(key(b),a);seen.add(key(b));stack.push(b);}
  const route=[goal];while(key(route[0])!==key(start))route.unshift(parent.get(key(route[0])));if(route.length>17)continue;
  const main=new Set(route.map(key)),distance=new Map(route.map(p=>[key(p),0]));for(let round=0;round<2;round++)for(const[a,b]of edges){const ka=key(a),kb=key(b);if(distance.has(ka)&&!distance.has(kb))distance.set(kb,distance.get(ka)+1);if(distance.has(kb)&&!distance.has(ka))distance.set(ka,distance.get(kb)+1);}
  const kept=edges.filter(([a,b])=>distance.get(key(a))<=2&&distance.get(key(b))<=2),adj=new Map();for(const[a,b]of kept){if(!adj.has(key(a)))adj.set(key(a),[]);if(!adj.has(key(b)))adj.set(key(b),[]);adj.get(key(a)).push(b);adj.get(key(b)).push(a);}
  const holes=[...adj].filter(([k,v])=>!main.has(k)&&v.length===1).map(([k])=>k.split(',').map(Number)).filter(p=>{let a=p;while(a&&key(a)!==key(start)){if(key(a)===key(goal))return false;a=parent.get(key(a));}return true;});if(!holes.length)continue;const signature=JSON.stringify(kept);result={start,goal,route,edges:kept,holes:holes.slice(0,3),signature};if(signature!==previousMaze){previousMaze=signature;return result;}
 }
 // The bounded fallback preserves the previous valid graph if a supplied RNG is degenerate.
 if(result){previousMaze=result.signature;return result;}return createMaze(Math.random);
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
  base(q);q.save();q.translate(330,172);q.rotate(shown);q.fillStyle='#a58e67';q.fillRect(-137,-137,274,274);q.fillStyle='#4e625f';q.fillRect(-127,-127,254,254);for(const[a,b]of map.edges)line(q,[a,b].map(p=>[(p[0]-2)*cell,(p[1]-2)*cell]),'#e9dab5',30);for(const p of map.holes){const x=(p[0]-2)*cell,y=(p[1]-2)*cell;dot(q,x,y,16,'#142d32');q.strokeStyle='#a66a60';q.lineWidth=3;q.beginPath();q.arc(x,y,16,0,TAU);q.stroke();}const gx=(map.goal[0]-2)*cell,gy=(map.goal[1]-2)*cell;star(q,gx,gy,18,arrived?C.green:C.gold);if(arrived){q.save();q.translate(gx,gy-27);q.rotate(-shown);text(q,'✓',0,0,23,C.green);q.restore();}const b=next||current,x=(current[0]+(b[0]-current[0])*part-2)*cell,y=(current[1]+(b[1]-current[1])*part-2)*cell;q.translate(x,y);q.rotate(-shown);if(fallen){text(q,'×',0,8,27,C.red);}else{const stride=next?Math.sin(time*13)*5:0;line(q,[[-5,5],[-6+stride,16]],C.ink,5);line(q,[[4,5],[6-stride,16]],C.ink,5);q.fillStyle='#327a89';q.fillRect(-9,-10,18,18);q.fillStyle='#d0a36c';q.fillRect(-15,-8,7,15);line(q,[[7,-5],[10-stride,4]],C.gold,4);dot(q,0,-19,10,C.paper);q.fillStyle='#b45e65';q.fillRect(-10,-25,21,6);dot(q,5,-20,2,C.ink);line(q,[[-8,-10],[8,-10],[11,-5]],'#d9787c',3);if(!arrived){line(q,[[19,0],[36,0],[30,-5]],next?C.green:C.gold,3);line(q,[[36,0],[30,5]],next?C.green:C.gold,3);}}q.restore();dot(q,190,355,31,C.panel);dot(q,470,355,31,C.panel);text(q,'↶',190,366,32,C.gold);text(q,'↷',470,366,32,C.gold);text(q,Math.floor(time)+' s',330,365,19,C.paper);
  if(arrived)api.finish(Math.max(50,100-Math.floor(Math.max(0,time-27)*1.5)),'');else if(fallen)api.finish(Math.round(furthest/(map.route.length-1)*40),'');
 });
}

export const revisions=[
 {title:'三つ鐘のハーモニー',goal:'右の二つの鐘を止めたり動かしたりして、三つの拍をそろえよう。',rules:'右の二つの鐘の下にある停止・再生ボタンを押して拍を調整します。左の鐘は止められません。三つとも動いた状態で拍を3秒間そろえると完成です。',start:bells,category:'timing',audio:true},
 {title:'月のココアをつくろう',goal:'ココアの量・温度・濃さをそろえよう。',rules:'ポット・ミルク・火・氷・捨てるの印を長押しして調整します。量・温度・濃さの目盛りをすべて緑の範囲に合わせ、手を離すと自動で完成します。',start:cocoa,category:'craft'},
 {title:'一筆の雪切り絵',goal:'紙を一筆で切り、見本の雪の形を作ろう。',rules:'右の紙を緑の印から金の印までドラッグして切ります。手を離すと紙が開き、左の見本との形の近さが得点になります。',start:paper,category:'craft'},
 {title:'白鳥の合成影',goal:'二つのかけらと光を調整し、見本の白鳥の影を作ろう。',rules:'かけらをドラッグして移動し、丸い取っ手で回転、ランプの取っ手で光を傾けます。金色は影が足りない部分、赤ははみ出した部分です。十分に一致すれば自動で完成し、写真ボタンでも採点できます。',start:shadow,category:'puzzle'},
 {title:'冬の弓リズム',goal:'音符が金の線に来たら、矢印の向きに弓を引こう。',rules:'金の線に音符が重なるタイミングで、盤面を矢印と同じ向きにスワイプします。全14音で、正しいタイミングと向きほど高得点になります。空振りは減点されます。',start:violin,category:'timing',audio:true},
 {title:'連動歯車の光路',goal:'連動する歯車を回し、三つの窓に光を通そう。',rules:'歯車の取っ手をドラッグして回転させます。右隣の歯車も逆向きに半分回り、右端と左端も連動します。三つの窓が水平になったら手を離して維持します。',start:shutters,category:'puzzle'},
 {title:'銀球と三つの鐘',goal:'球を打ち返して三つの鐘を鳴らそう。',rules:'球が落ちてくる側をタイミングよく押して打ち返します。空振りは1回につき7点減点されます。三つの鐘を鳴らすか、3球を使い切る・7回空振りする・90秒経過のいずれかで終了します。',start:pinball,category:'action'},
 {title:'小鳥の冬便り',goal:'小鳥の高さを調整し、木のすき間を抜けて郵便小屋へ導こう。',rules:'盤面を上下にドラッグして小鳥の高さを変えます。七つの木のすき間を通り、最後に郵便小屋へ着地します。3回ぶつかると終了します。',start:bird,category:'action'},
 {title:'贈り物の天秤',goal:'四つの贈り物を天秤に載せ、水平にしよう。',rules:'棚の贈り物を天秤へドラッグします。重い物ほど支点に近づけ、軽い物は遠ざけると釣り合いやすくなります。四つすべてを載せて水平に保ちます。',start:balance,category:'puzzle'},
 {title:'回る地図の小さな旅人',goal:'地図を回して、旅人を星まで導こう。',rules:'下の回転ボタンで地図を90度ずつ回します。旅人は画面の右へ向かって自動で歩きます。分かれ道で進む方向を調整し、黒い穴を避けて星へ導きます。地図は毎回変わります。',start:maze,category:'puzzle'}
];





// Explicit reward thresholds keep partial achievements separate from gift awards.
for(const [i,minScore]of [[2,65],[3,70],[4,75],[6,60],[7,60]])revisions[i].reward={minScore,maxScore:100,clear:false};

revisions[9].reward={minScore:50,maxScore:100,clear:false};
export function drawGift(q,i,x,y,s=1){q.save();q.translate(x,y);q.scale(s,s);if(i===0){q.fillStyle='#b28165';q.fillRect(-24,-17,43,22);q.fillRect(11,-35,14,29);line(q,[[-22,8],[-27,24],[22,24],[17,8]],C.gold,4);line(q,[[-32,24],[32,24]],C.gold,3);}else if(i===1){line(q,[[-20,20],[7,-16]],C.blue,15);dot(q,10,-20,12,C.gold);line(q,[[0,0],[-10,26],[0,14],[16,26]],C.gold,3);}else if(i===2){q.fillStyle='#a88c58';q.fillRect(-28,-25,56,48);q.strokeStyle=C.gold;q.lineWidth=3;q.strokeRect(-28,-25,56,48);text(q,'♪',0,10,29,C.ink);}else bell(q,0,0,19,C.gold);q.restore();}
export const DROP_WEIGHTS=[3,2,5,1];
export function createDropBalance(){return {items:[],index:0,time:0,fall:null,settle:0,misses:0,done:false};}
export const carrierX=s=>330+215*Math.sin(s.time*(1.08+s.index*.12)-Math.PI/2);
export const dropTorque=s=>s.items.reduce((n,p)=>n+(p.x-330)*p.mass,0)/11;
export function beginGiftDrop(s){if(s.done||s.fall||s.index>=4)return false;s.fall={x:carrierX(s),y:140,vy:0,mass:DROP_WEIGHTS[s.index]};return true;}
export function stepGiftDrop(s,dt){
 s.time+=dt;if(!s.fall)return;
 const p=s.fall;p.vy+=600*dt;p.y+=p.vy*dt;
 if(p.y<223)return;
 if(s.items.some(a=>Math.abs(a.x-p.x)<31+3*(a.mass+p.mass))){s.misses++;s.fall=null;return;}
 s.items.push({x:p.x,mass:p.mass});s.index++;s.fall=null;if(s.index===4)s.done=true;
}
export function dropBalance(api){
 const {canvas,ctx:q,point}=api.canvas(660,400),s=createDropBalance();let tilt=0,end=0,previousMisses=0;
 const drop=()=>{if(beginGiftDrop(s)){api.status('');api.tone(420,.08,'sine',.03);}};
 api.listen(canvas,'pointerdown',e=>{e.preventDefault?.();drop();});
 api.listen(window,'keydown',e=>{if(e.target?.closest?.('input,textarea,select,[contenteditable="true"]'))return;if(e.code==='Space'&&!e.repeat){e.preventDefault();drop();}});
 const size=mass=>.6+mass*.12;
 api.loop(dt=>{
  stepGiftDrop(s,dt);if(s.misses!==previousMisses){api.status('重なってしまいました。同じ贈り物をもう一度落とせます。');previousMisses=s.misses;}
  const torque=dropTorque(s);tilt+=(clamp(torque/200,-.28,.28)-tilt)*Math.min(1,dt*7);base(q);
  // Keep the four original objects visible; dim only gifts already on the beam.
  for(let i=0;i<4;i++){
   const x=110+i*145,placed=i<s.index,current=i===s.index;
   dot(q,x,47,31,current?'#365d61':C.panel);q.globalAlpha=placed?.28:1;drawGift(q,i,x,47,size(DROP_WEIGHTS[i])*.63);
   for(let k=0;k<DROP_WEIGHTS[i];k++)dot(q,x+(k-(DROP_WEIGHTS[i]-1)/2)*9,86,3,C.gold);q.globalAlpha=1;
   if(placed)text(q,'✓',x+34,53,18,C.green);
   else if(current){q.strokeStyle=C.gold;q.lineWidth=2;q.beginPath();q.arc(x,47,33,0,TAU);q.stroke();}
  }
  line(q,[[100,105],[560,105]],'#507280',4);
  if(!s.done){const current=s.fall||{x:carrierX(s),y:140,mass:DROP_WEIGHTS[s.index]};line(q,[[current.x,106],[current.x,current.y-31]],C.gold,2);drawGift(q,s.index,current.x,current.y,size(current.mass));}
  q.fillStyle='#9f8052';q.beginPath();q.moveTo(330,260);q.lineTo(302,326);q.lineTo(358,326);q.fill();
  q.save();q.translate(330,265);q.rotate(tilt);line(q,[[-245,0],[245,0]],C.gold,10);for(const p of s.items){const z=size(p.mass);drawGift(q,DROP_WEIGHTS.indexOf(p.mass),p.x-330,-29*z,z);}q.restore();
  line(q,[[215,358],[445,358]],'#315765',12);line(q,[[315,358],[345,358]],C.green,17);dot(q,330+clamp(torque,-115,115),358,7,C.gold);
  const ready=!s.fall&&!s.done;dot(q,595,348,30,ready?C.panel:'#19333d');line(q,[[595,328],[595,357]],ready?C.gold:'#526570',5);line(q,[[585,347],[595,358],[605,347]],ready?C.gold:'#526570',5);line(q,[[579,365],[611,365]],ready?C.paper:'#526570',3);
  for(let i=0;i<4;i++)dot(q,293+i*25,387,4,i<s.index?C.green:C.panel);
  if(s.done){end+=dt;if(end>1.6)api.finish(clamp(Math.round(100-Math.abs(torque)*1.1-s.misses*4),0,100),'四つの贈り物の重みを採点しました。');}
 });
}

export const PINBALL_BUMPERS=[{x:255,y:116,r:23},{x:405,y:116,r:23},{x:330,y:192,r:25}];
export const PINBALL_LANES=[175,330,485];
export const PINBALL_AWARDS=Object.freeze({bumper:50,lane:300,target:300,lanes:3000,targets:3000});
export function createPinballState(){return {ball:null,reserve:3,time:0,points:0,bumperHits:0,lanes:new Set(),targets:new Set(),bells:new Set(),combo:0,lastHit:-10,launches:0,saveUntil:0,flashes:[],flippers:[0,0],done:false};}
export function launchPinball(s,charge=.75){if(s.ball||s.done||s.reserve<=0)return false;s.reserve--;s.launches++;s.ball={x:554,y:292,vx:-135-110*clamp(charge,0,1),vy:-570-90*clamp(charge,0,1)};s.saveUntil=s.time+4;return true;}
export function pinballContact(s,kind,id){
 if((kind==='lane'&&s.lanes.has(id))||(kind==='target'&&s.targets.has(id))||s.time-s.lastHit<.055)return false;
 s.combo=s.time-s.lastHit<2.2?Math.min(5,s.combo+1):1;s.lastHit=s.time;
 if(kind==='bumper'){s.bumperHits++;s.bells.add(id);s.points+=PINBALL_AWARDS.bumper*s.combo;}
 if(kind==='lane'){if(s.lanes.has(id))return false;s.lanes.add(id);s.points+=PINBALL_AWARDS.lane;}
 if(kind==='target'){if(s.targets.has(id))return false;s.targets.add(id);s.points+=PINBALL_AWARDS.target;}
 if(s.lanes.size===3){s.points+=PINBALL_AWARDS.lanes;s.lanes.clear();}
 if(s.targets.size===4){s.points+=PINBALL_AWARDS.targets;s.targets.clear();}
 s.flashes.push({kind,id,age:0});return true;
}
// Drawing and collision share the same capsule, including its round ends.
export const PINBALL_BALL_RADIUS=9,PINBALL_FLIPPER_RADIUS=6.5;
export function pinballFlipper(i,lift){return {a:[i?435:225,334],b:[i?358:302,348-clamp(lift,0,1)*54],radius:PINBALL_FLIPPER_RADIUS};}
function capsulePoint(x,y,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],u=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1),0,1);return {x:a[0]+u*dx,y:a[1]+u*dy,u};}
function intervalRoots(coeff,lo=0,hi=1){
 const scale=Math.max(1,...coeff.map(Math.abs)),epsilon=scale*1e-12,c=coeff.slice();while(c.length>1&&Math.abs(c.at(-1))<epsilon)c.pop();
 if(c.length<2)return[];if(c.length===2){const t=-c[0]/c[1];return t>=lo&&t<=hi?[t]:[];}
 const value=t=>c.reduceRight((v,n)=>v*t+n,0),critical=intervalRoots(c.slice(1).map((n,i)=>n*(i+1)),lo,hi),cuts=[lo,...critical,hi],roots=[];
 for(const t of cuts)if(Math.abs(value(t))<=epsilon)roots.push(t);
 for(let i=1;i<cuts.length;i++){let a=cuts[i-1],b=cuts[i],fa=value(a),fb=value(b);if(fa*fb>=0)continue;for(let j=0;j<48;j++){const m=(a+b)/2,fm=value(m);if(fa*fm<=0){b=m;fb=fm;}else{a=m;fa=fm;}}roots.push((a+b)/2);}
 return roots.sort((a,b)=>a-b);
}
// Grazing contact converges slowly under a conservative speed bound. Solve the
// endpoint quadratics and swept-line quartic on that rare path instead of dropping the hit.
function grazingCapsuleTime(ball,start,end,dt){
 const radius=PINBALL_BALL_RADIUS+start.radius,travel=[ball.vx*dt,ball.vy*dt],motion=start.a.map((v,i)=>end.a[i]-v),tipMotion=start.b.map((v,i)=>end.b[i]-v),u=[ball.x-start.a[0],ball.y-start.a[1]],v=travel.map((n,i)=>n-motion[i]),d=start.b.map((n,i)=>n-start.a[i]),w=tipMotion.map((n,i)=>n-motion[i]);
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1],cross=(a,b)=>a[0]*b[1]-a[1]*b[0],c=[cross(u,d),cross(v,d)+cross(u,w),cross(v,w)],poly=[c[0]*c[0]-radius*radius*dot(d,d),2*c[0]*c[1]-2*radius*radius*dot(d,w),c[1]*c[1]+2*c[0]*c[2]-radius*radius*dot(w,w),2*c[1]*c[2],c[2]*c[2]];
 const candidates=intervalRoots(poly).filter(t=>{const axis=d.map((n,i)=>n+w[i]*t),offset=u.map((n,i)=>n+v[i]*t),projection=dot(offset,axis)/(dot(axis,axis)||1);return projection>=0&&projection<=1;});
 for(const [p,m]of [[start.a,motion],[start.b,tipMotion]]){const offset=[ball.x-p[0],ball.y-p[1]],velocity=travel.map((n,i)=>n-m[i]);candidates.push(...intervalRoots([dot(offset,offset)-radius*radius,2*dot(offset,velocity),dot(velocity,velocity)]));}
 return candidates.length?Math.min(...candidates)*dt:null;
}
// Conservative advancement finds first contact with a linearly moving capsule.
// The speed bound includes the moving endpoint, so a raised flipper cannot jump through a ball.
export function sweepPinballCapsule(ball,start,end,dt){
 if(!(dt>0))return null;
 const av=[(end.a[0]-start.a[0])/dt,(end.a[1]-start.a[1])/dt],bv=[(end.b[0]-start.b[0])/dt,(end.b[1]-start.b[1])/dt],radius=PINBALL_BALL_RADIUS+start.radius;
 const speed=Math.hypot(ball.vx,ball.vy)+Math.max(Math.hypot(...av),Math.hypot(...bv));let t=0,exact=false;
 for(let iter=0;iter<=64;iter++){
  if(iter===64){const contact=grazingCapsuleTime(ball,start,end,dt);if(contact===null)return null;t=contact;exact=true;}
  const a=[start.a[0]+av[0]*t,start.a[1]+av[1]*t],b=[start.b[0]+bv[0]*t,start.b[1]+bv[1]*t],x=ball.x+ball.vx*t,y=ball.y+ball.vy*t,p=capsulePoint(x,y,a,b),dx=x-p.x,dy=y-p.y,n=Math.hypot(dx,dy),gap=n-radius;
  if(gap<=1e-6||exact){const vx=av[0]+(bv[0]-av[0])*p.u,vy=av[1]+(bv[1]-av[1])*p.u,relative=Math.hypot(ball.vx-vx,ball.vy-vy);return {time:t,nx:n>1e-8?dx/n:relative>1e-8?-(ball.vx-vx)/relative:0,ny:n>1e-8?dy/n:relative>1e-8?-(ball.vy-vy)/relative:-1,vx,vy,penetration:Math.max(0,-gap)};}
  if(speed<1e-8||gap>speed*(dt-t))return null;
  t+=gap/speed;if(t>dt)return null;
 }
 return null;
}
export function reflectPinballContact(ball,hit,bounce=.8){
 ball.x+=hit.nx*(hit.penetration+.001);ball.y+=hit.ny*(hit.penetration+.001);
 const relative=(ball.vx-hit.vx)*hit.nx+(ball.vy-hit.vy)*hit.ny;
 if(relative>=0)return false;
 ball.vx-=(1+bounce)*relative*hit.nx;ball.vy-=(1+bounce)*relative*hit.ny;return true;
}
const WALLS=[[[90,35],[570,35]],[[90,35],[90,292]],[[570,35],[570,292]],[[90,292],[225,334]],[[570,292],[435,334]]];
const SLINGS=[[[140,244],[218,302]],[[520,244],[442,302]]];
export function stepPinball(s,dt,flippers=[0,0]){
 if(s.done||!Number.isFinite(dt)||dt<=0)return;
 // A suspended tab cannot create a giant physics step or an unbounded catch-up loop.
 const elapsed=Math.min(dt,Math.max(0,90-s.time)),steps=Math.max(1,Math.ceil(elapsed*240)),d=elapsed/steps;
 for(let k=0;k<steps&&!s.done;k++){
  s.time+=d;s.flashes=s.flashes.filter(f=>(f.age+=d)<.35);
  const from=s.flippers.map((lift,i)=>pinballFlipper(i,lift));
  for(let i=0;i<2;i++)s.flippers[i]+=clamp(clamp(flippers[i],0,1)-s.flippers[i],-18*d,18*d);
  const to=s.flippers.map((lift,i)=>pinballFlipper(i,lift));
  if(!s.ball){if(s.reserve<=0)s.done=true;continue;}
  const b=s.ball;b.vy+=320*d;
  const surfaces=[...WALLS.map(([a,b])=>({start:{a,b,radius:3},bounce:.8})),...SLINGS.map(([a,b],i)=>({start:{a,b,radius:4},bounce:1.1,sling:i})),...from.map((start,i)=>({start,end:to[i],bounce:.35})),...PINBALL_BUMPERS.map((p,i)=>({start:{a:[p.x,p.y],b:[p.x,p.y],radius:p.r},bumper:i}))];
  let remaining=d,passed=0;
  for(let contact=0;contact<8&&remaining>1e-9;contact++){
   let earliest=null;
   for(const surface of surfaces){
    const end=surface.end||surface.start,start=surface.end?{...surface.start,a:surface.start.a.map((v,i)=>v+(end.a[i]-v)*passed/d),b:surface.start.b.map((v,i)=>v+(end.b[i]-v)*passed/d)}:surface.start;
    const hit=sweepPinballCapsule(b,start,end,remaining);
    if(hit&&(!earliest||hit.time<earliest.hit.time))earliest={surface,hit};
   }
   if(!earliest){b.x+=b.vx*remaining;b.y+=b.vy*remaining;remaining=0;break;}
   const {surface,hit}=earliest;b.x+=b.vx*hit.time;b.y+=b.vy*hit.time;remaining-=hit.time;passed+=hit.time;
   if(reflectPinballContact(b,hit,surface.bounce??.8)){
    if(surface.sling!==undefined){const outward=b.vx*hit.nx+b.vy*hit.ny,boost=Math.max(0,310-outward);b.vx+=hit.nx*boost;b.vy+=hit.ny*boost;}
    if(surface.bumper!==undefined){b.vx=hit.nx*350;b.vy=hit.ny*350;pinballContact(s,'bumper',surface.bumper);}
   }
   const speed=Math.hypot(b.vx,b.vy);if(speed>720){b.vx*=720/speed;b.vy*=720/speed;}
  }
  // If tightly wedged between surfaces, retain the last safe position for the next step.
  PINBALL_LANES.forEach((x,i)=>{if(Math.abs(b.x-x)<19&&b.y<73)pinballContact(s,'lane',i);});
  for(let i=0;i<4;i++){const x=i<2?108:552,y=151+(i%2)*39;if(Math.abs(b.x-x)<20&&Math.abs(b.y-y)<16){pinballContact(s,'target',i);b.vx=(i<2?1:-1)*Math.max(170,Math.abs(b.vx));}}
  const speed=Math.hypot(b.vx,b.vy);if(speed>720){b.vx*=720/speed;b.vy*=720/speed;}
  if(b.y>418){s.ball=null;if(s.time<s.saveUntil){s.reserve++;launchPinball(s);s.saveUntil=-1;}else if(!s.reserve)s.done=true;}
 }
 if(s.time>=90-1e-8){s.time=90;s.done=true;}
}
export const pinballScore=s=>Math.min(100,Math.round(s.points/300));
export function festivalPinball(api){
 const {canvas,ctx:q,point}=api.canvas(660,400),s=createPinballState(),held=new Set(),touch=new Map(),lift=s.flippers;let charging=false,charge=0,reported=false;
 const press=i=>held.add(i),unpress=i=>held.delete(i);
 const launch=()=>{if(launchPinball(s,.5+charge*.5)){charging=false;charge=0;api.cue?.('wood',310,.13,.088);}};
 api.listen(canvas,'pointerdown',e=>{
  const p=point(e);e.preventDefault?.();canvas.setPointerCapture?.(e.pointerId);
  if(Math.hypot(p.x-610,p.y-315)<32&&!s.ball&&!s.done){charging=true;charge=0;touch.set(e.pointerId,'launch');}
  else{const i=p.x<330?0:1;touch.set(e.pointerId,i);press(i);}
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture'])api.listen(canvas,event,e=>{
  const i=touch.get(e.pointerId);touch.delete(e.pointerId);
  if(i==='launch'){if(event==='pointerup'&&charging)launch();else charging=false;}
  else if(![...touch.values()].includes(i))unpress(i);
 });
 api.listen(window,'keydown',e=>{if(e.target?.closest?.('input,textarea,select,[contenteditable="true"]'))return;if(['ArrowLeft','ArrowRight','Space'].includes(e.code)){e.preventDefault();if(e.code==='Space'){if(!e.repeat&&!s.ball){charging=true;charge=0;}}else press(e.code==='ArrowLeft'?0:1);}});
 api.listen(window,'keyup',e=>{if(e.code==='Space'&&charging){if(launchPinball(s,charge))api.cue?.('wood',310,.13,.088);charging=false;}else if(e.code==='ArrowLeft')unpress(0);else if(e.code==='ArrowRight')unpress(1);});api.listen(window,'blur',()=>{held.clear();touch.clear();charging=false;});
 api.status('左右のフリッパーで打ち返し、上のレーンと側面の的をそろえよう。');
 api.loop(dt=>{
  if(charging)charge=clamp(charge+dt*.8,0,1);
  const before=s.points;stepPinball(s,dt,[held.has(0)?1:0,held.has(1)?1:0]);if(s.points>before){
   const {kind,id}=s.flashes.at(-1);
   if(kind==='bumper')api.cue?.('bell',[523.25,659.25,783.99][id],.71,.089);
   else api.cue?.('pluck',[392,494,587,784][id],.4,.084);
   if(s.points-before>=3000)api.cue?.('bell',1046.5,.87,.085,.12);
  }
  base(q);q.fillStyle='#173b45';q.fillRect(90,35,480,309);for(const [a,b]of WALLS)line(q,[a,b],'#a6c8bf',6);
  for(let i=0;i<3;i++){const x=PINBALL_LANES[i];line(q,[[x-26,39],[x-26,75]],'#647f80',3);line(q,[[x+26,39],[x+26,75]],'#647f80',3);text(q,['N','O','Ë'][i],x,63,20,s.lanes.has(i)?C.green:C.gold);}
  PINBALL_BUMPERS.forEach((p,i)=>{const flash=s.flashes.some(f=>f.kind==='bumper'&&f.id===i);dot(q,p.x,p.y,p.r+5,flash?C.paper:'#567a81');dot(q,p.x,p.y,p.r,s.bells.has(i)?'#478d7b':'#826e9a');text(q,'♪',p.x,p.y+9,26,C.gold);});
  for(let i=0;i<4;i++){const x=i<2?101:549,y=139+(i%2)*39;q.fillStyle=s.targets.has(i)?C.green:C.gold;q.fillRect(x,y,10,24);}
  for(const[a,b]of SLINGS)line(q,[a,b],'#db9c9b',8);for(let i=0;i<2;i++){const f=pinballFlipper(i,lift[i]);line(q,[f.a,f.b],held.has(i)?C.gold:'#9e8a70',f.radius*2);}
  if(s.ball){dot(q,s.ball.x+2,s.ball.y+3,10,'#081e2a');dot(q,s.ball.x,s.ball.y,9,C.paper);dot(q,s.ball.x-3,s.ball.y-3,3,'#ffffff');}else{dot(q,554,292,9,C.paper);}
  text(q,String(s.points).padStart(5,'0'),330,269,25,C.gold);text(q,s.combo>1?`COMBO ×${s.combo}`:'SILVER FESTIVAL',330,291,14,C.blue);
  for(const [i,x]of [[0,235],[1,425]]){dot(q,x,377,19,held.has(i)?'#466c65':C.panel);text(q,i?'▶':'◀',x,385,23,held.has(i)?C.gold:C.blue);}
  const ready=!s.ball&&!s.done;dot(q,610,315,27,ready?'#345862':C.panel);line(q,[[610,329],[610,302]],ready?C.gold:'#53717a',4);line(q,[[600,311],[610,300],[620,311]],ready?C.gold:'#53717a',4);line(q,[[597,333],[623,333]],ready?C.paper:'#53717a',3);
  text(q,`${pinballScore(s)} / 100`,330,383,20,C.green);text(q,`${Math.ceil(Math.max(0,90-s.time))} 秒`,610,35,15);text(q,'残り',45,42,14);for(let i=0;i<s.reserve;i++)dot(q,45,65+i*22,7,C.paper);
  if(s.ball&&s.time<s.saveUntil)text(q,'BALL SAVE',330,318,13,C.green);if(charging)line(q,[[590,320],[590,320-charge*100]],C.gold,8);
  if(s.done&&!reported){reported=true;api.finish(pinballScore(s),`${s.points} 点。レーン・的・連続ヒットの合計です。`);}
 });
}
