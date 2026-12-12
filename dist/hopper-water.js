// A river landing extends a hop into a low glide. All travel still passes
// through the ordinary vehicle collision solver; this never teleports a rider.
const GLIDE_HEIGHT=1.25;
export function hopperWaterAt(x,z,radius,env){
 if(typeof env.canalZ!=='function')return null;
 const cx=Math.max(-236,Math.min(236,x));let center;
 try{center=env.canalZ(cx);}catch{return null;}
 if(!Number.isFinite(center))return null;
 const bridgeHalf=Math.max(.35,5.6-radius*.7);
 if([0,-85,120].some(b=>Math.abs(x-b)<=bridgeHalf))return null;
 const band=8.1+radius;
 let wet=Math.abs(x)<=236&&Math.abs(z-center)<band;
 for(const end of [-236,236]){
  const ez=env.canalZ(end);
  if(Number.isFinite(ez)&&Math.hypot(x-end,z-ez)<13+radius)wet=true;
 }
 return wet?{center}:null;
}
function bankSide(x,z,env){const center=env.canalZ(Math.max(-236,Math.min(236,x)));return Math.sign(z-center);}
function ground(env,x,z){const y=env.elevation?.(x,z);return Number.isFinite(y)?Math.max(0,y):0;}
function free(x,z,c,env,obstacles){
 if(Math.hypot(x,z)>Math.max(c.radius+1,(env.radius||440)-c.radius))return false;
 const y=ground(env,x,z);
 if(env.worldCollision?.overlaps(x,y,z,c.radius+.15,c.bodyHeight+GLIDE_HEIGHT))return false;
 return !obstacles.some(o=>(o.minY||0)<y+c.bodyHeight+GLIDE_HEIGHT&&(o.height??210)>y&&Math.hypot(x-o.x,z-o.z)<o.r+c.radius+.15);
}
function destination(s,c,env,obstacles,crossing){
 const side=crossing.side;let slope=(env.canalZ(s.x+.1)-env.canalZ(s.x-.1))/.2;
 if(!Number.isFinite(slope))slope=0;
 const n=Math.hypot(slope,1),nx=side*slope/n,nz=-side/n;
 let dx=s.vx,dz=s.vz,len=Math.hypot(dx,dz);
 if(len<.1){dx=crossing.dx;dz=crossing.dz;len=Math.hypot(dx,dz);}
 dx/=len||1;dz/=len||1;
 // A nearly parallel approach must not send a stalled hopper down the canal.
 if(dx*nx+dz*nz<.35){dx=nx;dz=nz;}
 const preferred=Math.atan2(dx,dz),normal=Math.atan2(nx,nz);
 for(const a of [preferred,normal,normal+.25,normal-.25,normal+.5,normal-.5,normal+.8,normal-.8,normal+1.1,normal-1.1,normal+1.3,normal-1.3]){
  const ux=Math.sin(a),uz=Math.cos(a);let blocked=false;
  for(let d=.5;d<=120;d+=.5){
   const x=s.x+ux*d,z=s.z+uz*d;
   if(!free(x,z,c,env,obstacles))blocked=true;
   if(bankSide(x,z,env)!==-side||hopperWaterAt(x,z,c.radius+.45,env))continue;
   if(!blocked)return {x,z};
   break;
  }
 }
 return null;
}
export function prepareHopperWater(s,c,h,env,obstacles,wrapped){
 const wet=hopperWaterAt(s.x,s.z,c.radius,env),next=hopperWaterAt(s.x+s.vx*h,s.z+s.vz*h,c.radius,env);
 let crossing=s._riverCrossing;
 if(!crossing&&(wet||next)){
  const center=(wet||next).center;
  const side=Math.sign(s.z-center)||Math.sign(-s.vz)||1;
  crossing=s._riverCrossing={side,dx:s.vx,dz:s.vz,sliding:false};
 }
 if(!crossing)return;
 if(!crossing.sliding&&(wet||next)&&(wrapped||(s._targetY<=GLIDE_HEIGHT&&(s.phase>.5||s.phase===0)))){
  crossing.sliding=true;crossing.target=destination(s,c,env,obstacles,crossing);
  crossing.speed=Math.max(8,Math.min(c.maxSpeed,Math.hypot(s.vx,s.vz)));
  crossing.gear=Math.sign(s.speed)||1;crossing.retry=0;crossing.stalled=0;
 }
 if(!crossing.sliding)return;
 if(crossing.last){
  const moved=Math.hypot(s.x-crossing.last.x,s.z-crossing.last.z);
  crossing.stalled=crossing.target&&moved<h*.1?crossing.stalled+h:0;
 }
 crossing.last={x:s.x,z:s.z};crossing.retry-=h;
 if(crossing.stalled>.35){crossing.target=null;crossing.retry=0;crossing.stalled=0;}
 if(!crossing.target&&crossing.retry<=0){crossing.target=destination(s,c,env,obstacles,crossing);crossing.retry=.4;}
 // A blocked river is not an uninterruptible autopilot: keep ordinary steering
 // and reverse available until a clear route is found. Never aim into a wall.
 if(crossing.target){
  const dx=crossing.target.x-s.x,dz=crossing.target.z-s.z,d=Math.hypot(dx,dz);
  const speed=Math.min(crossing.speed,d/h);
  s.vx=d?dx/d*speed:0;s.vz=d?dz/d*speed:0;s.speed=crossing.gear*speed;
 }
 const height=Math.max(0,s.y-ground(env,s.x,s.z));
 const delta=Math.max(-6*h,Math.min(3*h,GLIDE_HEIGHT-height));
 s.phase=0;s._targetY=height+delta;s.verticalSpeed=delta/h;s.grounded=false;
}
export function finishHopperWater(s,c,env){
 const crossing=s._riverCrossing;if(!crossing)return;
 if(hopperWaterAt(s.x,s.z,c.radius+.1,env))return;
 if(crossing.sliding){
  // Keep the final descending arc, rather than snapping down at the shore.
  s.phase=1-Math.asin(Math.min(1,Math.max(0,s.y-ground(env,s.x,s.z))/c.hopHeight))/Math.PI;
  s.phase=Math.min(.999999,s.phase);
 }
 delete s._riverCrossing;
}
