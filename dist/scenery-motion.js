const RADIUS=.7,HEIGHT=3.35,EPS=.00001;
const copy=p=>({x:p.x,z:p.z});
function clear(p,env){
 return Number.isFinite(p.x+p.z)&&env.isLegacyFree(p)&&!env.collision.overlaps(p.x,env.elevation?.(p.x,p.z)||0,p.z,RADIUS,HEIGHT);
}

// Teleports may begin inside a solid trunk, where a surface normal alone cannot
// escape it. Search only when neither normal projection nor the old point works.
export function findFreeSceneryPosition(origin,env,maxDistance=24){
 if(clear(origin,env))return copy(origin);
 for(let radius=.5;radius<=maxDistance;radius+=.5){
  const samples=Math.ceil(Math.PI*2*radius/.5);
  for(let i=0;i<samples;i++){
   const a=i*Math.PI*2/samples,p={x:origin.x+Math.sin(a)*radius,z:origin.z+Math.cos(a)*radius};
   if(clear(p,env))return p;
  }
 }
 return null;
}

export function resolveSceneryPosition(position,env,previous=null){
 const origin=copy(position);
 for(let iteration=0;iteration<8;iteration++){
  env.resolveLegacy(position);
  const hit=env.collision.contact(position.x,env.elevation?.(position.x,position.z)||0,position.z,RADIUS,HEIGHT);
  if(hit&&hit.depth>EPS){position.x+=hit.x*(hit.depth+.005);position.z+=hit.z*(hit.depth+.005);}
  if(clear(position,env))return true;
 }
 if(previous&&clear(previous,env)){Object.assign(position,previous);return true;}
 const nearby=findFreeSceneryPosition(origin,env);
 if(nearby){Object.assign(position,nearby);return true;}
 // No valid destination exists: callers can cancel a teleport, while a regular
 // move always has its last safe substep available above.
 Object.assign(position,previous||origin);
 return false;
}

export function moveThroughScenery(position,dx,dz,env){
 if(!Number.isFinite(dx+dz))return false;
 const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.25));
 for(let i=0;i<steps;i++){
  const previous=copy(position);position.x+=dx/steps;position.z+=dz/steps;
  if(!resolveSceneryPosition(position,env,previous))return false;
 }
 return true;
}
