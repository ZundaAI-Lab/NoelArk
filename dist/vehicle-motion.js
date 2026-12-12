// Deterministic vehicle motion; world units are metres and time is seconds.
import {prepareHopperWater,finishHopperWater} from './hopper-water.js';
// Collider height is its absolute upper altitude, minY its absolute lower altitude.
// Each vehicle is a horizontal circle with a vertical interval [y, y + eyeHeight].
const EPS=.001,SKIN=.012,MAX_ALTITUDE=210;
const finite=(n,fallback=0)=>Number.isFinite(n)?n:fallback;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const toward=(value,target,amount)=>value<target?Math.min(target,value+amount):Math.max(target,value-amount);
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const MODES=new Set(['ground','hover','hop','fly']);
function settings(type={}){
 type=type||{};
 const mode=MODES.has(type.mode)?type.mode:'ground';
 return {mode,maxSpeed:clamp(finite(type.maxSpeed,30),1,250),acceleration:clamp(finite(type.acceleration,12),.1,150),drag:clamp(finite(type.drag,.75),.01,20),turnRate:clamp(finite(type.turnRate,1.65),.05,8),hoverHeight:clamp(finite(type.hoverHeight,mode==='hover'?3:2),.3,80),hopHeight:clamp(finite(type.hopHeight,3.5),.2,40),hopPeriod:clamp(finite(type.hopPeriod,.85),.25,4),climbSpeed:clamp(finite(type.climbSpeed,18),1,80),radius:clamp(finite(type.radius,1.1),.2,12),bodyHeight:clamp(finite(type.eyeHeight,2.2),.5,15)};
}

export function createVehicleState(type={},position={}){
 type=type||{};position=position||{};
 const c=settings(type),y=c.mode==='hover'?c.hoverHeight:c.mode==='fly'?Math.max(2,c.hoverHeight):0;
 return {typeId:type.id||'',mode:c.mode,x:finite(position.x),y,z:finite(position.z),yaw:angle(finite(position.yaw)),speed:0,verticalSpeed:0,vx:0,vz:0,phase:0,bank:0,pitch:0,grounded:c.mode==='ground'||c.mode==='hop',collided:false,collisionCount:0,_sliding:false};
}

function obstacleSpan(o){return {bottom:Math.max(0,finite(o.minY)),top:Math.max(Math.max(0,finite(o.minY)),finite(o.height,MAX_ALTITUDE))};}
function verticalOverlap(y,c,span){return y<span.top-EPS&&y+c.bodyHeight>span.bottom+EPS;}
function horizontalOverlap(x,z,c,o){return Math.hypot(x-finite(o.x),z-finite(o.z))<Math.max(0,finite(o.r))+c.radius-EPS;}

// Return a reliable outward normal even at the exact centre of an obstacle.
function normal(x,z,o,oldX,oldZ,dx,dz){let nx=x-finite(o.x),nz=z-finite(o.z),len=Math.hypot(nx,nz);if(len<EPS){nx=oldX-finite(o.x);nz=oldZ-finite(o.z);len=Math.hypot(nx,nz)}if(len<EPS){nx=-dx;nz=-dz;len=Math.hypot(nx,nz)}if(len<EPS){nx=1;nz=0;len=1}return {x:nx/len,z:nz/len};}

// Closest vector in the intersection of all contact half-planes. Sequential
// projections alone can reintroduce motion into an earlier face at a corner.
function slideVector(x,z,planes){
 const allowed=(a,b)=>planes.every(n=>a*n.x+b*n.z>=-1e-9);
 if(allowed(x,z))return {x,z};
 let best={x:0,z:0},distance=x*x+z*z;
 for(const n of planes){const dot=x*n.x+z*n.z,px=x-dot*n.x,pz=z-dot*n.z;
  if(!allowed(px,pz))continue;const d=(px-x)**2+(pz-z)**2;
  if(d<distance){best={x:px,z:pz};distance=d;}
 }return best;
}

function waterInfo(x,z,c,env){
 if(typeof env.canalZ!=='function'||Math.abs(x)>237+c.radius)return null;
 let center;try{center=env.canalZ(x)}catch{return null}if(!Number.isFinite(center))return null;
 // Bridge width is measured from its centre; keep the whole vehicle on the deck.
 const bridgeHalf=Math.max(.35,5.6-c.radius*.7);
 if([0,-85,120].some(b=>Math.abs(x-b)<=bridgeHalf))return null;
 const band=8.1+c.radius;
 return Math.abs(z-center)<band?{center,band}:null;
}

function clipBounds(s,c,env){
 const limit=Math.max(c.radius+1,finite(env.radius,440)-c.radius),d=Math.hypot(s.x,s.z);
 if(d>limit){const n={x:s.x/d,z:s.z/d};s.x=n.x*limit;s.z=n.z*limit;const outward=s.vx*n.x+s.vz*n.z;if(outward>0){s.vx-=n.x*outward;s.vz-=n.z*outward}s.collided=true;}
}

const groundAt=(env,x,z)=>Math.max(0,finite(env.elevation?.(x,z)));
function integrateControls(s,c,input,h,env){
 const throttle=clamp(finite(input.throttle),-1,1),steer=clamp(finite(input.steer),-1,1),lift=clamp(finite(input.lift),-1,1),brake=!!input.brake;
 if(c.mode==='ground'||c.mode==='hop'){
  let drive=finite(s.speed),accel=c.acceleration;
  if(brake)drive=toward(drive,0,accel*3.7*h);
  else if(Math.abs(throttle)>.01){if(drive*throttle<0)accel*=2.1;drive+=throttle*accel*h;}
  else{drive*=Math.exp(-c.drag*h);if(Math.abs(drive)<.055)drive=0;}
  drive=clamp(drive,-c.maxSpeed*.42,c.maxSpeed);
  const traction=Math.max(clamp(Math.abs(drive)/7,0,1),s._sliding&&!brake?Math.abs(throttle)*.45:0)/(1+Math.abs(drive)/c.maxSpeed*.3);
  s.yaw=angle(s.yaw+steer*c.turnRate*traction*(drive<0?-1:1)*h);
  if(s._sliding){
   // Retain world-space tangent momentum while touching a surface. Rebuilding
   // it from the heading here would lose it again on every collision substep.
   const magnitude=Math.hypot(s.vx,s.vz);
   if(brake){const scale=magnitude?Math.max(0,magnitude-c.acceleration*3.7*h)/magnitude:0;s.vx*=scale;s.vz*=scale;}
   else if(s.speed*throttle<0){
    // Reversing brakes the existing tangent momentum before engaging the
    // opposite direction; the gear must not depend on the wall/heading angle.
    const remaining=magnitude-accel*h;
    if(remaining>0){s.vx*=remaining/magnitude;s.vz*=remaining/magnitude;}
    else{s.vx=Math.sin(s.yaw)*throttle*(-remaining);s.vz=-Math.cos(s.yaw)*throttle*(-remaining);}
   }
   else if(Math.abs(throttle)>.01){s.vx+=Math.sin(s.yaw)*throttle*accel*h;s.vz-=Math.cos(s.yaw)*throttle*accel*h;}
   else{const decay=Math.exp(-c.drag*h);s.vx*=decay;s.vz*=decay;}
   const speed=Math.hypot(s.vx,s.vz),limit=c.maxSpeed*(drive<0?.42:1);
   if(speed>limit){s.vx*=limit/speed;s.vz*=limit/speed;}
   s.speed=Math.sign(drive||throttle||1)*Math.hypot(s.vx,s.vz);
  }else{s.speed=drive;s.vx=Math.sin(s.yaw)*drive;s.vz=-Math.cos(s.yaw)*drive;}
  if(c.mode==='ground'){s.y=groundAt(env,s.x,s.z);s.verticalSpeed=0;s.grounded=true;}
  else{
   const moving=Math.abs(drive)>.7,old=s.y-groundAt(env,s.x,s.z);
   if(moving||s.phase>0){const phaseRate=(.7+.3*clamp(Math.abs(drive)/c.maxSpeed,0,1))/c.hopPeriod;let phase=s.phase+h*phaseRate;if(phase>=1)phase=moving?phase%1:0;s.phase=phase;}
   const y=c.hopHeight*Math.sin(s.phase*Math.PI);s.verticalSpeed=(y-old)/h;s._targetY=y;s.grounded=y<.03;
  }
 }else{
  // Hovercraft and flyers keep world-space momentum when their heading turns.
  const velocity=Math.hypot(s.vx,s.vz),steering=c.mode==='hover'?.55+.45*clamp(velocity/8,0,1):.85;
  s.yaw=angle(s.yaw+steer*c.turnRate*steering*h);
  let drag=c.drag*(c.mode==='hover'?.58:.42)+(brake?7:0);
  s.vx*=Math.exp(-drag*h);s.vz*=Math.exp(-drag*h);
  if(!brake){s.vx+=Math.sin(s.yaw)*throttle*c.acceleration*h;s.vz-=Math.cos(s.yaw)*throttle*c.acceleration*h;}
  // Gentle side-slip damping gives steering a response without erasing inertia.
  const rightX=Math.cos(s.yaw),rightZ=Math.sin(s.yaw),lateral=s.vx*rightX+s.vz*rightZ;
  const correction=lateral*(1-Math.exp(-(c.mode==='hover'?.65:.38)*h));s.vx-=rightX*correction;s.vz-=rightZ*correction;
  const mag=Math.hypot(s.vx,s.vz);if(mag>c.maxSpeed){s.vx*=c.maxSpeed/mag;s.vz*=c.maxSpeed/mag;}
  s.speed=s.vx*Math.sin(s.yaw)-s.vz*Math.cos(s.yaw);
  if(c.mode==='hover'){s._targetY=groundAt(env,s.x,s.z)+c.hoverHeight;s.verticalSpeed=0;s.grounded=false;}
  else{
   if(Math.abs(lift)>.01)s.verticalSpeed+=lift*c.climbSpeed*2.6*h;
   else s.verticalSpeed*=Math.exp(-1.7*h);
   if(brake)s.verticalSpeed*=Math.exp(-4.5*h);
   s.verticalSpeed=clamp(s.verticalSpeed,-c.climbSpeed,c.climbSpeed);if(Math.abs(s.verticalSpeed)<.025&&Math.abs(lift)<.01)s.verticalSpeed=0;
   s._targetY=clamp(s.y+s.verticalSpeed*h,2,MAX_ALTITUDE);if(s._targetY===2&&s.verticalSpeed<0||s._targetY===MAX_ALTITUDE&&s.verticalSpeed>0)s.verticalSpeed=0;s.grounded=false;
  }
 }
 const bankTarget=(c.mode==='fly'?-steer*.26:c.mode==='hover'?-steer*.11:0)*clamp(Math.hypot(s.vx,s.vz)/c.maxSpeed,0,1);
 s.bank=toward(s.bank,bankTarget,h*1.2);s.pitch=toward(s.pitch,c.mode==='fly'?-Math.atan2(s.verticalSpeed,Math.max(8,Math.hypot(s.vx,s.vz)))*.35:0,h*.8);
}

function solveStep(s,c,h,env,obstacles){
 const oldX=s.x,oldZ=s.z,oldY=s.y,dx=s.vx*h,dz=s.vz*h;
 let x=oldX+dx,z=oldZ+dz,y=c.mode==='ground'?groundAt(env,x,z):c.mode==='hop'?finite(s._targetY,oldY-groundAt(env,oldX,oldZ))+groundAt(env,x,z):c.mode==='hover'?groundAt(env,x,z)+c.hoverHeight:Math.max(finite(s._targetY,oldY),groundAt(env,x,z)+2);
 const world=env.worldCollision;
 if(world&&y!==oldY){
  const landing=world.sweepVertical(x,z,c.radius,c.bodyHeight,oldY,y);
  if(landing!==null){y=landing;s.verticalSpeed=0;s.collided=true;}
 }
 // Resolve roof landings and underside impacts before horizontal sliding.
 for(const o of obstacles){if(!horizontalOverlap(x,z,c,o))continue;const span=obstacleSpan(o);if(!verticalOverlap(y,c,span))continue;
  if(oldY>=span.top-EPS&&y<oldY){y=span.top+.015;s.verticalSpeed=0;s.collided=true;}
  else if(oldY+c.bodyHeight<=span.bottom+EPS&&y>oldY){y=span.bottom-c.bodyHeight-.015;s.verticalSpeed=0;s.collided=true;}
 }
 s.y=clamp(y,c.mode==='fly'?2:0,MAX_ALTITUDE);
 const groundMode=c.mode==='ground'||c.mode==='hop';
 const bridgeHalf=Math.max(.35,5.6-c.radius*.7);
 const bridge=groundMode&&typeof env.canalZ==='function'?[0,-85,120].find(b=>Math.abs(oldX-b)<=bridgeHalf&&Math.abs(oldZ-env.canalZ(oldX))<8.1+c.radius):undefined;
 // The skin is a resting clearance, never a per-frame outward shove.
 function hitAt(px,pz,padding=SKIN){
  let hit=world?.contact(px,s.y,pz,c.radius+padding,c.bodyHeight)||null;
  const take=n=>{if(n&&n.depth>0&&(!hit||n.depth>hit.depth))hit=n;};
  for(const o of obstacles){if(!verticalOverlap(s.y,c,obstacleSpan(o)))continue;
   const depth=Math.max(0,finite(o.r))+c.radius+padding-Math.hypot(px-o.x,pz-o.z);
   if(depth>0)take({...normal(px,pz,o,oldX,oldZ,dx,dz),depth});
  }
  const limit=Math.max(c.radius+1,finite(env.radius,440)-c.radius-padding),distance=Math.hypot(px,pz);
  if(distance>limit)take({x:-px/distance,z:-pz/distance,depth:distance-limit});
  if(c.mode==='ground'){
   const water=waterInfo(px,pz,padding?{...c,radius:c.radius+padding}:c,env);
   if(water){
    if(bridge!==undefined){const side=Math.sign(px-bridge)||1;take({x:-side,z:0,depth:Math.max(EPS,Math.abs(px-bridge)-bridgeHalf+padding)});}
    else{
     let center=water.center;try{const v=env.canalZ(oldX);if(Number.isFinite(v))center=v;}catch{}
     const side=Math.sign(oldZ-center)||Math.sign(-dz)||1;
     let slope=0;try{slope=(env.canalZ(px+.1)-env.canalZ(px-.1))/.2;}catch{}
     if(!Number.isFinite(slope))slope=0;const length=Math.hypot(slope,1);
     take({x:-side*slope/length,z:side/length,depth:(8.1+c.radius+padding-side*(pz-water.center))/length});
    }
   }
  }
  return hit&&hit.depth>1e-7?hit:null;
 }
 let px=oldX,pz=oldZ;
 const planes=[];
 const addPlane=n=>{if(!planes.some(p=>p.x*n.x+p.z*n.z>.9999))planes.push({x:n.x,z:n.z});};
 // Recover pre-existing overlap without committing oscillating intermediate
 // positions when a pocket is impossible to resolve.
 const initial=hitAt(px,pz,0);
 if(initial){
  let rx=px,rz=pz;
  for(let i=0;i<16;i++){const hit=hitAt(rx,rz,0);if(!hit)break;rx+=hit.x*(hit.depth+SKIN);rz+=hit.z*(hit.depth+SKIN);addPlane(hit);}
  if(!hitAt(rx,rz,0)){px=rx;pz=rz;}else addPlane(initial);
  s.collided=true;
 }
 let remaining={x:dx,z:dz};
 // Sweep from the last safe point, then spend the remaining travel along all
 // contact faces. A corner is the intersection of constraints, not two shoves.
 for(let iteration=0;iteration<6&&Math.hypot(remaining.x,remaining.z)>1e-8;iteration++){
  remaining=slideVector(remaining.x,remaining.z,planes);
  if(Math.hypot(remaining.x,remaining.z)<1e-8)break;
  const hit=hitAt(px+remaining.x,pz+remaining.z);
  if(!hit){px+=remaining.x;pz+=remaining.z;remaining={x:0,z:0};break;}
  let lo=0,hi=1,normalHit=hit;
  for(let i=0;i<14;i++){const mid=(lo+hi)*.5,h=hitAt(px+remaining.x*mid,pz+remaining.z*mid);if(h){hi=mid;normalHit=h;}else lo=mid;}
  // Stay a tenth of a millimetre short of the numerical boundary. Landing
  // exactly on a triangle's tolerance can otherwise consume a tangent sweep.
  const advance=Math.max(0,lo-.0001/Math.hypot(remaining.x,remaining.z));
  px+=remaining.x*advance;pz+=remaining.z*advance;
  addPlane(normalHit);remaining.x*=1-advance;remaining.z*=1-advance;
  s.collided=true;s.collisionCount++;
 }
 s.x=px;s.z=pz;
 const resting=hitAt(px,pz,SKIN*1.5);
 if(resting)addPlane(resting);
 const velocity=slideVector(s.vx,s.vz,planes);s.vx=velocity.x;s.vz=velocity.z;
 s._sliding=!!resting;
 const headingSpeed=s.vx*Math.sin(s.yaw)-s.vz*Math.cos(s.yaw);
 // Keep the drivetrain direction when a wall redirects the velocity sideways.
 // Using headingSpeed here flips the gear (and steering) at a 90-degree angle.
 s.speed=groundMode?Math.sign(s.speed||1)*Math.hypot(s.vx,s.vz):headingSpeed;
 if(groundMode&&Math.abs(s.speed)<.055)s.speed=0;
 if(planes.length&&Math.hypot(s.vx,s.vz)<.025){s.vx=0;s.vz=0;s.speed=0;}

 const floor=groundAt(env,s.x,s.z);
 if(c.mode==='ground')s.y=floor;
 else if(c.mode==='hover')s.y=floor+c.hoverHeight;
 else if(c.mode==='fly'&&s.y<floor+2){s.y=floor+2;s.verticalSpeed=Math.max(0,s.verticalSpeed);}
 else if(c.mode==='hop')s.y=Math.max(s.y,floor);
}

export function stepVehicle(state,type={},input={},dt=0,environment={}){
 const s=state&&typeof state==='object'?state:createVehicleState(type),c=settings(type),env=environment||{};
 const initialY=c.mode==='hover'?c.hoverHeight:c.mode==='fly'?2:0;
 s.x=finite(s.x);s.z=finite(s.z);s.y=clamp(finite(s.y,initialY),c.mode==='fly'?2:0,MAX_ALTITUDE);s.yaw=angle(finite(s.yaw));s.speed=clamp(finite(s.speed),-c.maxSpeed,c.maxSpeed);s.verticalSpeed=clamp(finite(s.verticalSpeed),-c.climbSpeed,c.climbSpeed);s.vx=clamp(finite(s.vx),-c.maxSpeed,c.maxSpeed);s.vz=clamp(finite(s.vz),-c.maxSpeed,c.maxSpeed);s.phase=clamp(finite(s.phase),0,.999999);s.bank=finite(s.bank);s.pitch=finite(s.pitch);s.mode=c.mode;s.collided=false;s.collisionCount=0;
 input=input||{};const obstacles=Array.isArray(env.colliders)?env.colliders.filter(o=>o&&Number.isFinite(o.x)&&Number.isFinite(o.z)&&finite(o.r)>=0):[];
 // Long suspended frames never teleport the player across the city.
 let remaining=clamp(finite(dt),0,.25),iterations=0;
 if(remaining===0){clipBounds(s,c,env);return s;}
 while(remaining>1e-7&&iterations++<512){
  const horizontal=Math.max(Math.hypot(s.vx,s.vz),Math.abs(s.speed)),vertical=c.mode==='hop'?c.hopHeight*Math.PI/c.hopPeriod:Math.abs(s.verticalSpeed);
  // Bounds on both current speed and the largest acceleration in this substep.
  const speedBound=Math.hypot(horizontal+c.acceleration/30,vertical+c.climbSpeed/20)+1;
  const h=Math.min(remaining,1/60,Math.min(.65,c.radius*.9)/speedBound);
  const oldPhase=s.phase;
  integrateControls(s,c,input,h,env);
  if(c.mode==='hop')prepareHopperWater(s,c,h,env,obstacles,oldPhase>s.phase);
  solveStep(s,c,h,env,obstacles);
  if(c.mode==='hop')finishHopperWater(s,c,env);
  remaining-=h;
 }
 delete s._targetY;
 if(!Number.isFinite(s.x+s.y+s.z+s.yaw+s.speed+s.verticalSpeed)){s.x=finite(s.x);s.y=finite(s.y,initialY);s.z=finite(s.z);s.yaw=finite(s.yaw);s.speed=finite(s.speed);s.verticalSpeed=finite(s.verticalSpeed);s.vx=finite(s.vx);s.vz=finite(s.vz);}
 return s;
}
