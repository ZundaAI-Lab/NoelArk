// Independent workshop interactions, updated from the player review.
import {gears,featherHat,tideBridge} from './workshop-mid-games.js';
export {gears,featherHat,tideBridge} from './workshop-mid-games.js';
export {GEAR_AXLES,createTideGarden,solveTideGarden} from './workshop-mid-models.js';
const C={ink:'#102c39',paper:'#f4e5c9',gold:'#e6b76c',mint:'#81d5bd',red:'#ef9393',blue:'#7fbed5'};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const circle=(q,x,y,r,c)=>{q.fillStyle=c;q.beginPath();q.arc(x,y,r,0,Math.PI*2);q.fill();};
const line=(q,x,y,X,Y,c=C.gold,w=3)=>{q.strokeStyle=c;q.lineWidth=w;q.beginPath();q.moveTo(x,y);q.lineTo(X,Y);q.stroke();};
const text=(q,s,x,y,size=20,c=C.paper)=>{q.font=`${size}px sans-serif`;q.textAlign='center';q.textBaseline='middle';q.fillStyle=c;q.fillText(s,x,y);};
const base=q=>{q.fillStyle=C.ink;q.fillRect(0,0,660,400);};
const bar=(q,x,y,w,v,c=C.mint)=>{q.fillStyle='#284c59';q.fillRect(x,y,w,7);q.fillStyle=c;q.fillRect(x,y,w*clamp(v,0,1),7);};
const icon=(a,label,glyph,fn)=>a.iconButton?a.iconButton(label,glyph,fn):a.button(glyph,fn);
const pointer=(a,canvas,fn)=>{a.listen(canvas,'pointerdown',e=>{canvas.setPointerCapture?.(e.pointerId);fn(e);});};
function robot(q,x,y,s=1,color=C.mint){q.save();q.translate(x,y);q.scale(s,s);q.fillStyle=color;q.fillRect(-10,-22,20,17);q.fillRect(-8,-3,16,15);q.fillRect(-10,14,7,9);q.fillRect(3,14,7,9);circle(q,-4,-14,2,C.ink);circle(q,4,-14,2,C.ink);q.restore();}
function gear(q,x,y,r,angle,color){q.save();q.translate(x,y);q.rotate(angle);q.fillStyle=color;const n=Math.round(r/3);q.beginPath();for(let i=0;i<n*4;i++){const rr=i%4<2?r:r-5,t=i/(n*4)*Math.PI*2;i?q.lineTo(Math.cos(t)*rr,Math.sin(t)*rr):q.moveTo(Math.cos(t)*rr,Math.sin(t)*rr);}q.closePath();q.fill();circle(q,0,0,r*.55,C.ink);circle(q,0,0,6,color);for(let i=0;i<4;i++){const t=i*Math.PI/2;line(q,0,0,Math.cos(t)*r*.7,Math.sin(t)*r*.7,color,6);}q.restore();}

export function wax(a){
 const {canvas,ctx:q,point}=a.canvas(660,400);let layer=0,lost=0,angle=0,aim=0,drag=false,drop={x:0,y:-132,v:0},wait=.5,time=0,started=false;
 const path=y=>Math.sin((clamp(y,-132,132)+132)/264*Math.PI*(layer+1))*[15,30,42][layer];
 const width=()=>[43,36,31][layer];
 function control(e){const p=point(e),next=clamp(Math.atan2(p.y-185,p.x-330),-.42,.42);if(Math.abs(next-aim)>.004)started=true;aim=next;}
 a.listen(canvas,'pointerdown',e=>{const p=point(e),hx=330+Math.cos(angle)*220,hy=185+Math.sin(angle)*220;if(Math.hypot(p.x-hx,p.y-hy)>44)return;canvas.setPointerCapture?.(e.pointerId);drag=true;control(e);});a.listen(canvas,'pointermove',e=>{if(drag)control(e);});for(const event of ['pointerup','pointercancel','lostpointercapture'])a.listen(canvas,event,()=>drag=false);
 a.loop(dt=>{time+=dt;angle+=(aim-angle)*Math.min(1,dt*9);if(!started){}else if(wait>0)wait-=dt;else{drop.v+=(Math.sin(angle)*310-drop.v*2.2)*dt;drop.x+=drop.v*dt;drop.y+=[32,37,42][layer]*dt;if(drop.y<132&&Math.abs(drop.x-path(drop.y))>width()-8){lost++;if(lost<6){drop={x:0,y:-132,v:0};wait=.7;started=false;drag=false;angle=aim=0;}}else if(drop.y>=132){layer++;a.tone(420+layer*90,.15);if(layer===3){base(q);for(let j=0;j<3;j++){q.fillStyle=['#dca58f','#c6d6b5','#e7c487'][j];q.fillRect(275,285-j*62,110,58);}line(q,330,156,330,126,C.paper,4);q.fillStyle=C.gold;q.beginPath();q.ellipse(330,110,12,25,0,0,Math.PI*2);q.fill();text(q,'3 / 3',550,36);a.finish(Math.max(80,100-lost*4),'三層の灯りが完成しました。');return;}drop={x:0,y:-132,v:0};wait=.7;started=false;drag=false;angle=aim=0;}}
 base(q);q.save();q.translate(330,185);q.rotate(angle);q.fillStyle='#395969';q.fillRect(-96,-155,192,310);q.lineCap='butt';q.strokeStyle='#ddc6a1';q.lineWidth=width()*2;q.beginPath();for(let y=-132;y<=156;y+=3)y===-132?q.moveTo(path(y),y):q.lineTo(path(y),y);q.stroke();q.strokeStyle='#74634f';q.lineWidth=width()*2-8;q.stroke();circle(q,drop.x,drop.y,9,lost===6?C.red:C.gold);circle(q,0,0,5,C.paper);line(q,96,0,220,0,C.gold,6);circle(q,220,0,24,C.gold);text(q,'⟳',220,0,30,C.ink);q.restore();if(!started)text(q,'☝',590,185,30,C.gold);for(let i=0;i<3;i++){q.fillStyle=i<layer?['#dca58f','#c6d6b5','#e7c487'][i]:'#284854';q.fillRect(57,277-i*38,50,34);}line(q,82,190,82,165,C.paper,3);for(let i=0;i<6;i++)circle(q,140+i*22,367,5,i<6-lost?C.gold:'#3f4c54');text(q,`${lost===6?layer:layer+1} / 3`,550,36);bar(q,260,372,290,(drop.y+132)/264);if(lost===6)a.finish(Math.round(layer/3*100),'');
 });
}

// These are visible hole graphs, not encoded answer routes. Every unvisited
// neighbour is legal; reaching the flag early ends the strand until undo.
export const SEWING_LEVELS=[
 {points:[[1,0],[2,0],[3,0],[0,1],[1,1],[2,1],[3,1],[0,2],[3,2],[0,3],[1,3],[2,3],[3,3]],edges:[[0,1],[0,4],[1,2],[1,5],[2,6],[3,4],[3,7],[4,5],[5,6],[6,8],[7,9],[8,12],[9,10],[10,11],[11,12]],start:3,end:0},
 {points:[...Array.from({length:8},(_,i)=>[1.5+1.48*Math.cos(-Math.PI/2+i*Math.PI/4),1.5+1.48*Math.sin(-Math.PI/2+i*Math.PI/4)]),...Array.from({length:4},(_,i)=>[1.5+.66*Math.cos(-Math.PI/2+i*Math.PI/2),1.5+.66*Math.sin(-Math.PI/2+i*Math.PI/2)]),[1.5,1.5]],edges:[[0,1],[1,9],[9,2],[2,3],[3,4],[4,10],[10,5],[5,6],[6,11],[11,7],[7,8],[8,12],[0,7],[3,9],[5,11],[8,9],[9,12],[10,11],[11,12]],start:0,end:12}
].map(level=>({...level,points:level.points.map(([x,y])=>[207+x*82,72+y*82])}));
export const SEAMS=SEWING_LEVELS[0];
export function sewing(a){
 const {canvas,ctx:q,point}=a.canvas(660,400);let stage=0,level=SEWING_LEVELS[0],route=[level.start],holding=false,tip=null,phase='playing';
 const undo=icon(a,'一針戻す','↶',()=>{if(phase!=='playing'||route.length===1)return;route.pop();holding=false;tip=null;draw();});
 const neighbours=()=>route.at(-1)===level.end?[]:level.edges.flatMap(([u,v])=>u===route.at(-1)?[v]:v===route.at(-1)?[u]:[]).filter(n=>!route.includes(n));
 const distance=(p,u,v)=>{const dx=v[0]-u[0],dy=v[1]-u[1],t=clamp(((p.x-u[0])*dx+(p.y-u[1])*dy)/(dx*dx+dy*dy),0,1);return Math.hypot(p.x-u[0]-dx*t,p.y-u[1]-dy*t);};
 function move(e){
  if(!holding||phase!=='playing')return;
  const p=point(e),pts=level.points,current=pts[route.at(-1)],choices=neighbours(),next=choices.find(n=>Math.hypot(pts[n][0]-p.x,pts[n][1]-p.y)<19);
  if(!choices.some(n=>distance(p,current,pts[n])<20)){holding=false;tip=null;draw();return;}
  tip=p;if(next===undefined){draw();return;}
  route.push(next);tip=null;a.tone(300+route.length*22,.07);
  if(next===level.end&&route.length===pts.length){
   phase='complete';holding=false;draw();
   a.delay(()=>{if(stage===SEWING_LEVELS.length-1){phase='finished';a.finish(100,'');return;}stage++;level=SEWING_LEVELS[stage];route=[level.start];phase='playing';draw();},900);return;
  }
  draw();
 }
 pointer(a,canvas,e=>{if(phase!=='playing')return;const p=point(e),[x,y]=level.points[route.at(-1)];if(Math.hypot(p.x-x,p.y-y)>24)return;holding=true;tip=p;draw();});
 a.listen(canvas,'pointermove',move);
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])a.listen(canvas,ev,()=>{if(phase!=='playing')return;holding=false;tip=null;draw();});
 function draw(){
  base(q);const pts=level.points,trapped=phase==='playing'&&neighbours().length===0;
  q.fillStyle='#294b59';q.beginPath();q.roundRect(164,35,334,324,34);q.fill();q.setLineDash([3,7]);q.strokeStyle='#547783';q.lineWidth=1;q.stroke();q.setLineDash([]);
  level.edges.forEach(([u,v])=>{const sewn=route.some((n,i)=>i>0&&((route[i-1]===u&&n===v)||(route[i-1]===v&&n===u)));q.setLineDash(sewn?[]:[3,8]);line(q,...pts[u],...pts[v],sewn?'#efb8cf':'#829ca5',sewn?6:2);});q.setLineDash([]);
  pts.forEach(([x,y],i)=>{const visited=route.includes(i),current=i===route.at(-1);circle(q,x,y,15,current?(trapped?C.red:C.gold):visited?'#efb8cf':C.paper);circle(q,x,y,visited?4:7,C.ink);});
  const [fx,fy]=pts[level.end];line(q,fx+18,fy-5,fx+18,fy-28,C.mint,2);q.fillStyle=C.mint;q.beginPath();q.moveTo(fx+18,fy-28);q.lineTo(fx+35,fy-22);q.lineTo(fx+18,fy-16);q.fill();
  const [x,y]=pts[route.at(-1)];if(tip)line(q,x,y,tip.x,tip.y,'#efb8cf',4);line(q,x-10,y-14,x+11,y+14,C.paper,3);
  if(route.length===1)text(q,'☝',x-36,y,26,C.gold);
  if(trapped)text(q,'↶',x+28,y+25,25,C.red);
  text(q,route.length+' / '+pts.length,571,36,20,trapped?C.red:C.paper);
  for(let i=0;i<SEWING_LEVELS.length;i++){const complete=i<stage||(i===stage&&phase==='complete');circle(q,314+i*32,379,10,complete?C.mint:i===stage?C.gold:'#395965');if(complete)text(q,'✓',314+i*32,379,14,C.ink);}
  if(trapped)text(q,'未訪問の穴が残っています',330,19,14,C.red);
  undo.disabled=phase!=='playing'||route.length===1;
 }
 draw();
}


export function photography(a){
 const {canvas,ctx:q,point}=a.canvas(660,400);let time=0,aim={x:330,y:170},shots=[],cool=0,done=false,dragging=false;
 const subject=t=>({x:330+Math.sin(t*(.72+shots.length*.14))*215,y:157+Math.sin(t*1.31)*74,wing:Math.sin(t*12),facing:Math.cos(t*(.72+shots.length*.14))>=0?1:-1});
 const move=e=>{const p=point(e);aim={x:clamp(p.x,70,590),y:clamp(p.y,60,285)};};pointer(a,canvas,e=>{dragging=true;move(e);});a.listen(canvas,'pointermove',e=>{if(dragging)move(e);});for(const ev of ['pointerup','pointercancel','lostpointercapture'])a.listen(canvas,ev,()=>dragging=false);
 const shoot=icon(a,'撮影','📷',()=>{if(cool>0||done)return;const s=subject(time),quality=Math.max(0,100-Math.hypot(s.x-aim.x,s.y-aim.y)*1.45);shots.push({time,aim:{...aim},s,quality});cool=.7;shoot.disabled=true;if(shots.length===3){done=true;const score=Math.round(shots.reduce((s,p)=>s+p.quality,0)/3);draw();a.delay(()=>a.finish(score,score>=55?'冬の三枚が撮れました。':'被写体をフレームの中心へ。'),900);}});
 function scene(t,s){q.fillStyle='#183b52';q.fillRect(0,0,660,330);for(let i=0;i<12;i++){const x=i*65-30;q.fillStyle=i%2?'#426269':'#31545a';q.beginPath();q.moveTo(x,280);q.lineTo(x+35,120+i%3*35);q.lineTo(x+70,280);q.fill();}q.fillStyle='#d3e4df';q.fillRect(0,280,660,50);for(let i=0;i<26;i++)circle(q,(i*77+t*7)%660,(i*37+t*14)%280,2,'#d6e9eb');q.save();q.translate(s.x,s.y);q.scale(s.facing,1);q.rotate(Math.cos(t*1.31)*.12);
 function wing(flap,far){q.fillStyle=far?'#6495a8':'#91c5d1';const elbow={x:-20,y:-8-flap*14},tip={x:-43,y:-7-flap*35};q.beginPath();q.moveTo(-4,-5);q.quadraticCurveTo(-12,-10,elbow.x,elbow.y);q.lineTo(tip.x,tip.y);q.lineTo(tip.x+8,tip.y+7);q.quadraticCurveTo(-22,9,-3,4);q.closePath();q.fill();if(!far)for(let f=0;f<3;f++)line(q,-19-f*6,2-flap*(10+f*6),tip.x+5+f*4,tip.y+4+f*2,'#5d94a7',1.2);}
 wing(Math.sin(t*12+.45),true);q.fillStyle='#b6d0d0';q.beginPath();q.moveTo(-12,-3);q.lineTo(-34,8);q.lineTo(-25,13);q.lineTo(-8,7);q.fill();q.fillStyle='#f4ead4';q.beginPath();q.ellipse(0,0,18,12,0,0,Math.PI*2);q.fill();wing(s.wing,false);circle(q,14,-9,9,C.gold);circle(q,17,-11,2,C.ink);q.fillStyle='#e29d7e';q.beginPath();q.moveTo(22,-10);q.lineTo(32,-6);q.lineTo(22,-3);q.fill();q.restore();}
 function photo(p,x,y,w,h){q.save();q.beginPath();q.rect(x,y,w,h);q.clip();q.translate(x+w/2,y+h/2);q.scale(w/120,h/90);q.translate(-p.aim.x,-p.aim.y);scene(p.time,p.s);q.restore();q.strokeStyle=C.paper;q.lineWidth=5;q.strokeRect(x,y,w,h);}
 function draw(){base(q);if(done){shots.forEach((p,i)=>{photo(p,25+i*215,100,180,135);bar(q,25+i*215,260,180,p.quality/100,p.quality>=55?C.mint:C.red);});text(q,'📷',330,45,30);return;}scene(time,subject(time));q.strokeStyle=C.paper;q.lineWidth=3;q.strokeRect(aim.x-60,aim.y-45,120,90);line(q,aim.x-7,aim.y,aim.x+7,aim.y,C.paper,1);line(q,aim.x,aim.y-7,aim.x,aim.y+7,C.paper,1);shots.forEach((p,i)=>photo(p,25+i*115,337,95,52));shoot.disabled=cool>0;}
 a.loop(dt=>{if(done)return;time+=dt;cool=Math.max(0,cool-dt);draw();});draw();
}

export const BALANCE_ROUNDS=[[1,2,3,4,5,7],[1,2,3,4,6,8]];
export function balance(a){
 const {canvas,ctx:q,point}=a.canvas(660,400);let round=0,items=[],held=-1,angle=0,settled=0;
 const reset=()=>items=BALANCE_ROUNDS[round].map((mass,i)=>({mass,x:80+i*100,y:330,home:80+i*100,side:0}));reset();
 const sum=s=>items.filter(p=>p.side===s).reduce((n,p)=>n+p.mass,0);
 pointer(a,canvas,e=>{const p=point(e);held=items.findLastIndex(g=>Math.abs(g.x-p.x)<35&&Math.abs(g.y-p.y)<40);if(held>=0)items[held].side=0;});a.listen(canvas,'pointermove',e=>{if(held>=0){const p=point(e);items[held].x=clamp(p.x,30,630);items[held].y=clamp(p.y,50,360);}});
 function release(){if(held<0)return;const p=items[held],side=p.x<330?-1:1,target=side<0?170:490;if(Math.abs(p.x-target)<95&&p.y<260&&items.filter(v=>v.side===side).length<3)p.side=side;else{p.x=p.home;p.y=330;}held=-1;}
 a.listen(canvas,'pointerup',release);a.listen(canvas,'pointercancel',release);
 a.loop(dt=>{const diff=sum(1)-sum(-1);angle+=(clamp(diff*.018,-.22,.22)-angle)*dt*5;settled=held<0&&items.every(p=>p.side)&&diff===0?settled+dt:0;base(q);q.fillStyle='#34555d';q.beginPath();q.moveTo(285,276);q.lineTo(330,139);q.lineTo(375,276);q.fill();line(q,130,140-angle*160,530,140+angle*160,C.gold,8);circle(q,330,140,10,C.paper);for(const side of [-1,1]){const x=side<0?170:490,y=218+angle*160*side;line(q,x-85,140+angle*160*side,x-85,y,C.paper,2);line(q,x+85,140+angle*160*side,x+85,y,C.paper,2);line(q,x-90,y,x+90,y,C.gold,7);items.filter(p=>p.side===side).forEach((p,i)=>{p.x=x-60+i*60;p.y=y-34;});}items.forEach((p,i)=>{if(i===held)q.globalAlpha=.85;const unit=18,cols=3,rows=Math.ceil(p.mass/cols);for(let n=0;n<p.mass;n++){q.fillStyle=['#d5af79','#c3a7cf','#7fc3ba'][i%3];q.fillRect(p.x-cols*unit/2+(n%cols)*unit,p.y-rows*unit/2+Math.floor(n/cols)*unit,unit-1,unit-1);q.fillStyle='#ffffff33';q.fillRect(p.x-cols*unit/2+(n%cols)*unit,p.y-rows*unit/2+Math.floor(n/cols)*unit,unit-1,3);}q.globalAlpha=1;});text(q,`${round+1} / 2`,330,38);line(q,295,78,365,78,Math.abs(diff)<.1?C.mint:'#4b6772',3);bar(q,245,380,170,settled/1.1);if(settled>1.1){round++;if(round===2){a.finish(100,'二つの配送籠が釣り合いました。');return;}settled=0;reset();}});
}

export function ballast(a){
 const {canvas,ctx:q,point}=a.canvas(660,400);let water=0,pump=0,time=0,angle=0,stable=0,challenge=0;
 const control=e=>{const p=point(e);pump=p.y>285?(p.x<280?-1:p.x>380?1:0):0;};pointer(a,canvas,control);a.listen(canvas,'pointermove',e=>{if(e.buttons)control(e);});for(const ev of ['pointerup','pointercancel','lostpointercapture'])a.listen(canvas,ev,()=>pump=0);
 a.loop(dt=>{time+=dt;const cargo=.66*Math.sin(time*.42)*Math.min(1,time/3);water=clamp(water+pump*dt*.7,-1,1);angle+=(cargo+water*.9-angle)*Math.min(1,dt*2.5);if(time>2&&Math.abs(cargo)>.25){challenge+=dt;if(Math.abs(angle)<.22&&Math.abs(water)>.04&&cargo*water<0)stable+=dt;}base(q);q.fillStyle='#246582';q.fillRect(0,245,660,155);for(let i=0;i<12;i++)line(q,i*70-25+Math.sin(time)*10,265+(i%3)*8,i*70+15,265+(i%3)*8,'#74b0c2',2);q.save();q.translate(330,205);q.rotate(angle*.4);q.fillStyle='#a46c4f';q.beginPath();q.moveTo(-195,0);q.lineTo(195,0);q.lineTo(145,65);q.lineTo(-145,65);q.closePath();q.fill();for(const side of [-1,1]){q.strokeStyle=C.paper;q.lineWidth=3;q.strokeRect(side*100-43,-95,86,90);q.fillStyle='#82c6cc';const h=45+side*water*38;q.fillRect(side*100-40,-h-7,80,h);}q.fillStyle=C.gold;q.fillRect(cargo*135-20,-42,40,38);line(q,cargo*135,-42,cargo*135,-4,C.paper,4);q.restore();line(q,180,191,480,191,Math.abs(angle)<.22?C.mint:'#7996a1',2);for(const side of [-1,1]){circle(q,330+side*140,335,34,pump===side?C.mint:'#d5bc8d');text(q,side<0?'⇦':'⇨',330+side*140,335,35,C.ink);}text(q,'💧',330,335,24);bar(q,90,35,480,time/22);bar(q,90,56,480,stable/Math.max(.1,challenge));if(time>=22){const score=Math.min(100,Math.round(stable/Math.max(.1,challenge)*100));a.finish(score,score>=75?'客室を水平に保ちました。':'傾いた側と逆へ、水を送ろう。');}});
}

export function elevator(a){
 const {canvas,ctx:q,point}=a.canvas(660,400);let queue=[],plan=[],floor=1,running=false,people=[{from:1,to:4,state:0},{from:2,to:5,state:0},{from:4,to:1,state:0}],riding=[],index=0,pause=0,locked=false;
 const run=icon(a,'運行する','▶',()=>{if(run.disabled)return;plan=[...queue];queue=[];running=true;locked=true;stop();draw();});
 const undo=icon(a,'一つ戻す','↶',()=>{if(undo.disabled)return;queue.pop();draw();});
 function stop(){riding=riding.filter(i=>{if(people[i].to===floor){people[i].state=2;return false;}return true;});people.forEach((p,i)=>{if(p.from===floor&&p.state===0&&riding.length<2){p.state=1;riding.push(i);}});pause=.4;}
 pointer(a,canvas,e=>{if(locked||queue.length>=6)return;const p=point(e),n=Math.round((335-p.y)/53);if(p.x>=490&&p.x<=585&&n>=1&&n<=5&&Math.abs(335-n*53-p.y)<22&&queue.at(-1)!==n){queue.push(n);draw();}});
 function draw(){base(q);for(let n=1;n<=5;n++){const y=335-n*53;line(q,130,y+20,590,y+20,'#5c7b83',2);q.fillStyle=locked?'#34525d':'#527978';q.fillRect(495,y-21,85,40);text(q,String(n),536,y,25,locked?'#91a6aa':C.paper);people.forEach((p,i)=>{if(p.from===n&&p.state===0){robot(q,165+i*70,y-3,.7,['#e5bd78','#c5a5ce','#8ac7bc'][i]);text(q,String(p.to),165+i*70,y-34,16);}});people.forEach((p,i)=>{if(p.state===2&&p.to===n)text(q,'✓',600-i*17,y,20,C.mint);});}q.fillStyle=C.blue;q.fillRect(385,335-floor*53-24,92,42);riding.forEach((id,j)=>{robot(q,409+j*41,335-floor*53-6,.6,['#e5bd78','#c5a5ce','#8ac7bc'][id]);text(q,String(people[id].to),409+j*41,335-floor*53-36,15);});const shown=locked?plan:queue;for(let i=0;i<6;i++){q.fillStyle=locked&&i<index?C.mint:'#365560';q.fillRect(105+i*75,355,58,32);text(q,shown[i]??'·',134+i*75,371,22);}run.disabled=locked||queue.length<3;undo.disabled=locked||!queue.length;}
 a.loop(dt=>{if(running){if(pause>0)pause-=dt;else if(index<plan.length){const to=plan[index],d=to-floor;floor+=Math.sign(d)*Math.min(Math.abs(d),dt*1.9);if(Math.abs(floor-to)<.001){floor=to;index++;stop();}}else{running=false;draw();const delivered=people.filter(p=>p.state===2).length,ok=delivered===3,score=ok?Math.max(80,100-(plan.length-4)*10):Math.round(delivered/3*100);a.delay(()=>a.finish(score,ok?'全員が部屋に到着しました。':'届けた人数を記録しました。'),600);}}draw();});draw();
}

export const TEA_FLAVOURS=[[2,0,0],[0,2,0],[0,0,2],[1,1,0],[1,1,0],[1,0,1],[1,0,1],[0,1,1],[0,1,1]],TEA_ORDERS=[[3,2,1],[1,3,2],[2,1,3]];
export function teaBlend(a){
 const {canvas,ctx:q,point}=a.canvas(660,400),items=TEA_FLAVOURS.map((flavour,i)=>({flavour,home:{x:50+i*70,y:327},x:50+i*70,y:327,cup:-1}));let held=-1,settled=0,time=0;
 const colours=['#e3a2c2','#8fc7a0','#d9ae6b'];
 const totals=c=>items.filter(p=>p.cup===c).reduce((s,p)=>s.map((n,k)=>n+p.flavour[k]),[0,0,0]);
 pointer(a,canvas,e=>{const p=point(e);held=items.findLastIndex(g=>Math.hypot(g.x-p.x,g.y-p.y)<25);if(held>=0)items[held].cup=-1;});a.listen(canvas,'pointermove',e=>{if(held>=0){const p=point(e);items[held].x=clamp(p.x,25,635);items[held].y=clamp(p.y,60,370);}});
 function release(){if(held<0)return;const p=items[held],cup=[140,330,520].findIndex(x=>Math.abs(p.x-x)<72&&p.y>130&&p.y<252);if(cup>=0&&items.filter(v=>v.cup===cup).length<3)p.cup=cup;else{p.x=p.home.x;p.y=p.home.y;}held=-1;}
 a.listen(canvas,'pointerup',release);a.listen(canvas,'pointercancel',release);
 function flavour(q,f,x,y,small=false){let n=0;f.forEach((v,k)=>{for(let i=0;i<v;i++){const xx=x+(n-(f.reduce((a,b)=>a+b,0)-1)/2)*(small?9:13);if(k===0){for(let j=0;j<5;j++)circle(q,xx+Math.cos(j*1.26)*3,y+Math.sin(j*1.26)*3,2.4,colours[k]);circle(q,xx,y,2,C.gold);}else if(k===1){q.fillStyle=colours[k];q.beginPath();q.ellipse(xx,y,3,6,.6,0,Math.PI*2);q.fill();}else circle(q,xx,y,4,colours[k]);n++;}});}
 a.loop(dt=>{time+=dt;const matches=TEA_ORDERS.map((goal,c)=>goal.every((n,k)=>n===totals(c)[k])&&items.filter(p=>p.cup===c).length===3);settled=matches.every(Boolean)&&held<0?settled+dt:0;base(q);for(let c=0;c<3;c++){const x=140+c*190;q.fillStyle='#2f4e5b';q.fillRect(x-73,25,146,55);flavour(q,TEA_ORDERS[c],x,53);q.strokeStyle=matches[c]?C.mint:C.paper;q.lineWidth=5;q.beginPath();q.moveTo(x-65,132);q.lineTo(x-52,242);q.quadraticCurveTo(x,266,x+52,242);q.lineTo(x+65,132);q.stroke();q.beginPath();q.arc(x+68,184,25,-Math.PI/2,Math.PI/2);q.stroke();q.fillStyle='#9c7856';q.globalAlpha=.4;q.fillRect(x-47,206,94,34);q.globalAlpha=1;flavour(q,totals(c),x,282);items.filter(p=>p.cup===c).forEach((p,i)=>{p.x=x+(i-1)*40;p.y=190;});if(matches[c]){text(q,'✓',x,110,24,C.mint);for(let j=0;j<3;j++)line(q,x-25+j*25,125-Math.sin(time+j)*5,x-22+j*25,94-Math.sin(time+j)*5,'#82a89d',2);}}items.forEach((p,i)=>{circle(q,p.x,p.y,24,i===held?C.paper:'#47717a');flavour(q,p.flavour,p.x,p.y);});bar(q,200,383,260,settled/.9);if(settled>.9)a.finish(100,'三杯の香りがそろいました。');});
}

export const revisions={
 'parcel-11':{start:wax,title:'傾けてつくる三層キャンドル',goal:'水路を傾けて蝋を三滴届け、三層のろうそくを作ろう。',rules:'各層で右の取っ手を上下に動かすと蝋が流れ始めます。取っ手を上下に動かして水路を傾け、蝋を下の出口へ導きます。三滴届ければ完成し、六滴こぼすと終了します。',reward:{minScore:60,maxScore:100,clear:false},category:'action'},
 'parcel-12':{start:sewing,goal:'すべての針穴を一度ずつ通り、二枚の襟を縫おう。',rules:'針の位置から点線に沿ってドラッグし、各穴を一度ずつ通ります。すべての穴を通って旗の穴に着くと次の襟へ進みます。途中で手を離して再開したり、一針ずつ戻したりできます。',reward:{minScore:100,maxScore:100,clear:true},category:'puzzle'},
 'parcel-13':{start:gears,goal:'七つの軸から五つを選んで歯車を置き、配送機へ動力をつなごう。',rules:'大きさの違う五つの歯車を軸へドラッグします。歯の端が接する組み合わせで動力が伝わり、重なると止まります。二つの不要な軸を見極め、五つすべてと右の配送機を回しましょう。',category:'puzzle'},
 'parcel-14':{start:featherHat,goal:'飛ぶ帽子を左右ドラッグで回し、すき間を抜けて人形にかぶせよう。',rules:'盤面を押すと帽子が飛び始めます。左右へドラッグすると帽子だけが回り、手を離すとその向きを保ちます。飛んでいる途中も何度でも回せます。細いすき間ではつばを立て、低いすき間では水平に。最後は羽根が上になる向きに戻し、人形へかぶせましょう。ぶつかっても同じ場面からすぐにやり直せます。三つの舞台で完成です。',category:'action',reward:{minScore:100,maxScore:100,clear:true}},
 'parcel-15':{start:photography,title:'雪鳥の三枚写真',goal:'動く雪鳥をフレームの中心に捉え、三枚撮影しよう。',rules:'盤面をドラッグして撮影フレームを動かし、カメラボタンで撮影します。三枚撮ると終了し、雪鳥がフレームの中心に近いほど高得点になります。',reward:{minScore:55,maxScore:100,clear:false},category:'action'},
 'parcel-16':{start:balance,goal:'六つの荷物を左右の籠に分け、二回の課題で釣り合わせよう。',rules:'六つの荷物を左右の籠へドラッグし、各籠に三つずつ入れます。荷物の立方体の数が重さを表します。両方の籠の重さをそろえる課題が二回あります。',category:'puzzle'},
 'parcel-17':{start:ballast,goal:'ポンプで水を移し、22秒の航海で船の傾きを抑えよう。',rules:'左右のポンプを長押しして水を移し、手を離すと送水を止めます。積荷の移動で船が傾くため、水を反対側に移して釣り合わせます。22秒間の安定度が得点になります。',reward:{minScore:75,maxScore:100,clear:false},category:'action'},
 'parcel-18':{start:elevator,goal:'昇降機の停止順を決め、三人を目的の階へ運ぼう。',rules:'右の階ボタンを押して、3〜6回の停止を予約し、再生ボタンで運行します。昇降機の定員は二人で、運行中は予約を変更できません。客の頭上に表示された階へ運びます。',reward:{minScore:60,maxScore:100,clear:false},category:'puzzle'},
 'parcel-19':{start:tideBridge,title:'潮の飛び石庭園',goal:'四組の石を並べ、二つの花を通る道を旗までつなごう。',rules:'石組みをドラッグしてマスに配置し、左下の回転の印で向きを変えます。岩や他の石と重ならないように四組を置き、縦横につながる道を作ります。水面が残っていても構いません。二つの花を巡って旗まで歩ける道ができると、自動で渡り始めます。',category:'puzzle'},
 'parcel-20':{start:teaBlend,title:'三杯の香りの調合',goal:'材料を組み合わせ、三杯を注文どおりの配合にしよう。',rules:'材料をカップへドラッグします。一杯につき三つの材料を入れ、上の注文とカップの下に表示される花・葉・実の配合を一致させます。入れた材料も別のカップへ移せます。',category:'puzzle'}
};







for(const revision of Object.values(revisions))revision.reward??={minScore:100,maxScore:100,clear:true};
