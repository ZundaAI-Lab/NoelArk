import {HAT_FITTINGS,createHatFitting,hatFits} from './workshop-mid-models.js';
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function featherHat(api){
 const {canvas,ctx:q,point}=api.canvas(660,400);let round=0,hat=createHatFitting(),held=null,phase='fitting',timer=0,miss=0;
 const dot=(x,y,r,c)=>{q.fillStyle=c;q.beginPath();q.arc(x,y,r,0,TAU);q.fill();};
 const stroke=(points,c,w=2)=>{q.beginPath();points.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.strokeStyle=c;q.lineWidth=w;q.stroke();};
 const handle=side=>({x:hat.x+Math.cos(hat.angle)*hat.width*side,y:hat.y+Math.sin(hat.angle)*hat.width*side});
 api.listen(canvas,'pointerdown',e=>{
  if(phase!=='fitting')return;const p=point(e),side=[-1,1].find(side=>{const h=handle(side);return Math.hypot(p.x-h.x,p.y-h.y)<22;});
  const dx=p.x-hat.x,dy=p.y-hat.y,c=Math.cos(hat.angle),s=Math.sin(hat.angle),x=dx*c+dy*s,y=-dx*s+dy*c;
  if(side!==undefined)held={kind:'shape',side};else if(Math.abs(x)<hat.width+13&&y>-61&&y<18)held={kind:'place',dx,dy};else return;
  canvas.setPointerCapture?.(e.pointerId);e.preventDefault?.();miss=0;
 });
 api.listen(canvas,'pointermove',e=>{
  if(!held)return;const p=point(e);
  if(held.kind==='place'){hat.x=clamp(p.x-held.dx,65,595);hat.y=clamp(p.y-held.dy,75,315);}
  else{const dx=(p.x-hat.x)*held.side,dy=(p.y-hat.y)*held.side;hat.angle=clamp(Math.atan2(dy,dx),-.65,.65);hat.width=clamp(Math.hypot(dx,dy),21,50);}
 });
 function release(cancel){if(!held)return;held=null;if(cancel)return;
  if(hatFits(hat,HAT_FITTINGS[round])){phase='settling';timer=0;api.tone?.(520+round*90,.15,'sine',.04);}
  else if(Math.hypot(hat.x-HAT_FITTINGS[round].x,hat.y-HAT_FITTINGS[round].y)<85)miss=.8;
 }
 api.listen(canvas,'pointerup',()=>release(false));for(const ev of ['pointercancel','lostpointercapture'])api.listen(canvas,ev,()=>release(true));
 function mannequin(target){
  q.save();q.translate(target.x,target.y);q.rotate(target.angle);
  q.fillStyle=['#bb91a6','#89b5b2','#b6aacd'][round];q.beginPath();q.moveTo(-49,139);q.lineTo(-36,87);q.quadraticCurveTo(0,67,36,87);q.lineTo(49,139);q.fill();
  q.fillStyle='#d9b38f';q.fillRect(-10,52,20,35);q.fillStyle='#e8c8a8';q.beginPath();q.ellipse(0,30,target.width,34,0,0,TAU);q.fill();
  q.fillStyle='#816b66';q.beginPath();q.ellipse(0,1,target.width,7,0,Math.PI,TAU);q.fill();
  dot(-target.width*.33,28,2,'#5f5152');dot(target.width*.33,28,2,'#5f5152');stroke([[-5,43],[0,46],[5,43]],'#b58079',1.5);
  if(miss>0){q.strokeStyle='#e8999b';q.lineWidth=2;q.beginPath();q.ellipse(0,0,target.width+3,10,0,0,TAU);q.stroke();}
  q.restore();
 }
 function drawHat(t){
  q.save();q.translate(hat.x,hat.y);q.rotate(hat.angle);
  const color=['#967baf','#558f97','#aa768b'][round];q.fillStyle=color;q.beginPath();q.ellipse(0,0,hat.width+13,10,0,0,TAU);q.fill();q.fillRect(-hat.width*.67,-42,hat.width*1.34,39);
  q.beginPath();q.ellipse(0,-42,hat.width*.67,7,0,0,TAU);q.fill();q.fillStyle='#e7c67d';q.fillRect(-hat.width*.67,-15,hat.width*1.34,8);
  q.save();q.translate(hat.width*.5,-20);q.rotate(-.25+Math.sin(t*2)*.025);q.fillStyle='#edd1d7';q.beginPath();q.ellipse(0,-31,8,35,.15,0,TAU);q.fill();stroke([[0,3],[0,-61]],'#be8b9e',1);for(let i=0;i<5;i++)stroke([[0,-10-i*9],[6,-16-i*9]],'#be8b9e',1);q.restore();
  if(phase==='fitting'){dot(-hat.width,0,9,'#f2d18e');dot(hat.width,0,9,'#f2d18e');q.strokeStyle='#eedcba88';q.lineWidth=1;q.beginPath();q.ellipse(0,0,hat.width,6,0,0,TAU);q.stroke();}
  q.restore();
 }
 api.loop((dt,t)=>{
  if(phase==='done')return;miss=Math.max(0,miss-dt);const target=HAT_FITTINGS[round];
  if(phase==='settling'){timer+=dt;for(const k of ['x','y','angle','width'])hat[k]+=(target[k]-hat[k])*Math.min(1,dt*10);if(timer>1.1){round++;if(round===3){phase='done';api.finish(100,'三つの羽根帽子を、人形にぴったり仕立てました。');return;}hat=createHatFitting(round);phase='fitting';}}
  q.fillStyle='#132f3d';q.fillRect(0,0,660,400);q.fillStyle='#294650';q.beginPath();q.roundRect(353,57,234,305,100);q.fill();
  q.strokeStyle='#e6c78d66';q.lineWidth=3;q.stroke();q.fillStyle='#876f58';q.fillRect(45,270,219,13);q.fillRect(67,283,12,74);q.fillRect(233,283,12,74);
  mannequin(HAT_FITTINGS[round]);drawHat(t);
  if(phase==='settling')for(let i=0;i<7;i++){const a=i*TAU/7,x=hat.x+Math.cos(a)*(53+timer*16),y=hat.y-25+Math.sin(a)*(45+timer*16);dot(x,y,2,'#f2d48c');}
  for(let i=0;i<3;i++){dot(303+i*27,377,7,i<round||i===round&&phase==='settling'?'#a6dcc1':i===round?'#e8c786':'#496370');}
 });
}
