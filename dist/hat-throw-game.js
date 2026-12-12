import {HAT_BODY,HAT_LEVELS,HAT_DRAG_RADIANS,HAT_RETRY_PAUSE,hatDuration,hatRailPosition,createHatFlight,advanceHatFlight} from './hat-throw-models.js';
const TAU=Math.PI*2,C={bg:'#132f3d',gold:'#efd08b',mint:'#9ad7bc',line:'#52727d',paper:'#f1e3c8'};
export function featherHat(api){
 const {canvas,ctx:q,point}=api.canvas(660,400);let round=0,state=createHatFlight(HAT_LEVELS[0]),held=null,clock=0,pause=0,done=false,lastMiss=null;
 const level=()=>HAT_LEVELS[round];
 const dot=(x,y,r,color)=>{q.fillStyle=color;q.beginPath();q.arc(x,y,r,0,TAU);q.fill();};
 const line=(points,color,width=2)=>{q.beginPath();points.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.strokeStyle=color;q.lineWidth=width;q.lineCap='round';q.lineJoin='round';q.stroke();};
 function polygon(points,color){q.fillStyle=color;q.beginPath();points.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.closePath();q.fill();}
 api.listen(canvas,'pointerdown',e=>{
  if(done||held||!['ready','flying'].includes(state.phase))return;const p=point(e);
  held={id:e.pointerId,x:p.x,angle:state.targetAngle};canvas.setPointerCapture?.(e.pointerId);e.preventDefault?.();
  if(state.phase==='ready'){state.phase='flying';lastMiss=null;}
 });
 const move=e=>{if(held&&e.pointerId===held.id)state.targetAngle=held.angle+(point(e).x-held.x)*HAT_DRAG_RADIANS;};
 api.listen(canvas,'pointermove',move);
 api.listen(canvas,'pointerup',e=>{if(held&&e.pointerId===held.id){move(e);held=null;}});
 for(const name of ['pointercancel','lostpointercapture'])api.listen(canvas,name,e=>{if(held&&e.pointerId===held.id){held=null;state.targetAngle=state.angle;}});
 api.onCleanup?.(()=>{done=true;held=null;});
 function hat(x,y,angle,alpha=1){
  q.save();q.globalAlpha=alpha;q.translate(x,y);q.rotate(angle);
  const color=['#a582ad','#689fa5','#ad778c'][round];
  HAT_BODY.forEach(poly=>polygon(poly,color));q.fillStyle=C.gold;q.fillRect(-24,3,48,7);line([[-37,16],[37,16]],'#efddbb88',1);
  // The feather bends independently; it is soft, unlike the rigid brim.
  q.strokeStyle='#f0cbd2';q.lineWidth=6;q.beginPath();q.moveTo(16,3);q.bezierCurveTo(20,-12,9+Math.sin(clock*5)*4,-32,20+Math.sin(clock*4)*5,-43);q.stroke();
  line([[16,4],[17,-16],[20+Math.sin(clock*4)*5,-43]],'#b57d92',1);q.restore();
 }
 function mannequin(t){
  q.fillStyle='#786a59';q.fillRect(t.x-4,t.y+85,8,350-t.y-85);q.beginPath();q.ellipse(t.x,350,34,6,0,0,TAU);q.fill();
  q.fillStyle=t.color;q.beginPath();q.moveTo(t.x-38,t.y+94);q.quadraticCurveTo(t.x-32,t.y+61,t.x-13,t.y+59);q.lineTo(t.x+13,t.y+59);q.quadraticCurveTo(t.x+32,t.y+61,t.x+38,t.y+94);q.closePath();q.fill();
  q.fillStyle='#dcb792';q.fillRect(t.x-8,t.y+43,16,22);q.fillStyle='#e8c7a6';q.beginPath();q.ellipse(t.x,t.y+24,24,24,0,0,TAU);q.fill();
  q.fillStyle='#806b64';q.beginPath();q.ellipse(t.x,t.y+4,24,7,0,Math.PI,TAU);q.fill();dot(t.x-8,t.y+24,2,'#65535a');dot(t.x+8,t.y+24,2,'#65535a');line([[t.x-5,t.y+37],[t.x,t.y+40],[t.x+5,t.y+37]],'#ac7d7a',1.5);
 }
 function draw(){
  const spec=level(),duration=hatDuration(spec);q.fillStyle=C.bg;q.fillRect(0,0,660,400);
  for(let i=0;i<5;i++){q.fillStyle=i%2?'#1b3744':'#193541';q.fillRect(35+i*125,25,104,320);line([[39+i*125,29],[39+i*125,344]],'#2b4853',1);}
  q.fillStyle='#203d48';q.fillRect(0,351,660,49);line([[22,351],[638,351]],'#6b6b5c',2);
  // A curved air ribbon explains the fixed route before starting.
  const path=[];for(let t=0;t<=duration;t+=.035){const p=hatRailPosition(spec,t);path.push([p.x,p.y]);}const end=hatRailPosition(spec,duration);path.push([end.x,end.y]);
  line(path,'#729ba52e',9);line(path,'#a3c3c64a',1);
  for(let t=(clock*.3)%1;t<duration;t+=1){const p=hatRailPosition(spec,t),n=hatRailPosition(spec,Math.min(duration,t+.05)),a=Math.atan2(n.y-p.y,n.x-p.x);line([[p.x-Math.cos(a-.5)*7,p.y-Math.sin(a-.5)*7],[p.x,p.y],[p.x-Math.cos(a+.5)*7,p.y-Math.sin(a+.5)*7]],'#a3c3c685',1.5);}
  for(const [i,b] of spec.beams.entries()){
   q.fillStyle=state.phase==='miss'&&state.impact?.beam===i?'#b78386':'#879ea0';q.fillRect(b.x,b.y,b.w,b.h);q.fillStyle='#d7e4dc';q.fillRect(b.x,b.y,b.w,2);
   q.strokeStyle='#5e777d';q.lineWidth=1;q.strokeRect(b.x,b.y,b.w,b.h);
  }
  mannequin({...spec.head,color:spec.color});
  if(lastMiss){hat(lastMiss.x,lastMiss.y,lastMiss.angle,.16);line([[lastMiss.x-8,lastMiss.y-8],[lastMiss.x+8,lastMiss.y+8]],'#cc929388',2);line([[lastMiss.x+8,lastMiss.y-8],[lastMiss.x-8,lastMiss.y+8]],'#cc929388',2);}
  let p=hatRailPosition(spec,state.time),a=state.angle;
  if(state.phase==='miss'){p={x:p.x,y:p.y+Math.min(20,pause*pause*65)};a+=Math.sin(pause*12)*.07;}
  if(state.phase==='landed'){const f=1-Math.exp(-pause*12);p={x:p.x+(spec.head.x-p.x)*f,y:p.y+(spec.head.y-16-p.y)*f};a=Math.atan2(Math.sin(a),Math.cos(a))*(1-f);}
  hat(p.x,p.y,a);
  if(state.phase==='landed')for(let i=0;i<8;i++){const a=i*TAU/8,r=39+pause*35;dot(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r,Math.max(0,2*(1-pause)),C.gold);}
  for(let i=0;i<3;i++)dot(305+i*25,379,6,i<round||i===round&&state.phase==='landed'?C.mint:i===round?C.gold:C.line);
  // A hand and directions show that dragging anywhere controls rotation.
  if(state.phase==='ready'){
   const x=330+Math.sin(clock*2)*22,y=307;line([[288,319],[272,319],[280,312]],C.gold,2);line([[272,319],[280,326]],C.gold,2);line([[372,319],[388,319],[380,312]],C.gold,2);line([[388,319],[380,326]],C.gold,2);
   q.save();q.translate(x,y);q.strokeStyle=C.paper;q.lineWidth=3;q.beginPath();q.moveTo(-8,23);q.lineTo(-16,8);q.quadraticCurveTo(-17,2,-12,5);q.lineTo(-5,12);q.lineTo(-5,-11);q.quadraticCurveTo(-5,-18,1,-14);q.lineTo(2,3);q.quadraticCurveTo(18,0,18,11);q.lineTo(13,25);q.stroke();q.restore();
  }
 }
 api.loop(dt=>{
  if(done)return;clock+=dt;
  if(state.phase==='flying'){
   advanceHatFlight(state,level(),dt);
   if(state.phase!=='flying'){pause=0;held=null;if(state.phase==='landed')api.tone?.(580+round*110,.18,'sine',.05);else lastMiss={...state.impact};}
  }else if(state.phase==='miss'||state.phase==='landed'){
   pause+=dt;if(state.phase==='miss'&&pause>=HAT_RETRY_PAUSE){state=createHatFlight(level());pause=0;}
   else if(state.phase==='landed'&&pause>=.8){round++;if(round===HAT_LEVELS.length){done=true;api.finish(100,'つばをくるりと返し、三つの舞台に帽子を届けました。');return;}state=createHatFlight(level());pause=0;lastMiss=null;}
  }
  draw();
 });draw();
}
