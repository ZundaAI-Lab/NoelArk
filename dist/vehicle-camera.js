// Vehicle camera owns the follow offsets, obstruction distance and recovery timer.
// Never feed the collision-corrected render position back into the follow state.
// Vehicle motion and the shared world collision index remain read-only here.
const RADIUS=.35, SAMPLE_STEP=.35, MAX_DISTANCE=32;
const FOLLOW_RATE=7, RETRACT_RATE=14, RETURN_RATE=3, RETURN_SPEED=8, RELEASE_DELAY=.25;

// Sample overlapping volumes at fixed distances along the boom, then refine the
// first hit. A wider, gradually expanding probe anticipates nearby geometry;
// the hard probe always retains the original camera collision radius.
function clearDistance(origin,dx,dy,dz,distance,worldCollision,obstacles,padding=0){
 const blocked=d=>{
  const radius=RADIUS+padding*Math.min(1,d/5);
  const x=origin.x+dx*d,y=origin.y+dy*d,z=origin.z+dz*d;
  return worldCollision?.contact(x,y-radius,z,radius,radius*2,true)||obstacles.some(c=>y+radius>(c.minY||0)&&y-radius<(c.height??Infinity)&&Math.hypot(x-c.x,z-c.z)<c.r+radius);
 };
 let safe=0;
 const steps=Math.ceil(distance/SAMPLE_STEP);
 for(let i=1;i<=steps;i++){
  const d=Math.min(i*SAMPLE_STEP,distance);
  if(blocked(d)){
   let low=safe,high=d;
   for(let j=0;j<6;j++){
    const mid=(low+high)*.5;
    if(blocked(mid))high=mid;else low=mid;
   }
   return low;
  }
  safe=d;
 }
 return distance;
}

export function createVehicleCamera(){
 let boom=null,look=null,visibleDistance=0,release=0;
 return {
  reset(){boom=null;look=null;visibleDistance=0;release=0;},
  update(origin,desiredPosition,desiredLook,position,currentLook,dt,worldCollision,obstacles=[],speed=0){
   // Smooth vehicle-relative offsets, not world coordinates: fast translation
   // must not pull the camera or look point through a nearby wall.
   const smooth=1-Math.exp(-Math.max(0,dt)*FOLLOW_RATE);
   const bx=desiredPosition.x-origin.x,by=desiredPosition.y-origin.y,bz=desiredPosition.z-origin.z;
   const lx=desiredLook.x-origin.x,ly=desiredLook.y-origin.y,lz=desiredLook.z-origin.z;
   const first=boom===null;
   if(first){boom={x:bx,y:by,z:bz};look={x:lx,y:ly,z:lz};}
   else{
    boom.x+=(bx-boom.x)*smooth;boom.y+=(by-boom.y)*smooth;boom.z+=(bz-boom.z)*smooth;
    look.x+=(lx-look.x)*smooth;look.y+=(ly-look.y)*smooth;look.z+=(lz-look.z)*smooth;
   }
   currentLook.set(origin.x+look.x,origin.y+look.y,origin.z+look.z);
   const length=Math.hypot(boom.x,boom.y,boom.z);
   if(length<1e-6){position.copy(origin);visibleDistance=0;return;}
   const dx=boom.x/length,dy=boom.y/length,dz=boom.z/length;
   const distance=Math.min(length,MAX_DISTANCE);
   // Extra clearance increases with travel speed, bounded to avoid excessive
   // contraction in narrow streets. Do not enlarge the vehicle collider itself.
   const padding=.85+Math.min(1.5,Math.abs(speed)*.025);
   const soft=clearDistance(origin,dx,dy,dz,distance,worldCollision,obstacles,padding);
   if(first){visibleDistance=soft;release=soft<distance?RELEASE_DELAY:0;}
   else if(soft<visibleDistance){
    visibleDistance+=(soft-visibleDistance)*(1-Math.exp(-dt*RETRACT_RATE));
    release=RELEASE_DELAY;
   }else{
    release=Math.max(0,release-dt);
    if(release===0)visibleDistance+=Math.min((soft-visibleDistance)*(1-Math.exp(-dt*RETURN_RATE)),RETURN_SPEED*dt);
   }
   visibleDistance=Math.min(visibleDistance,distance);
   // A sudden obstacle can still require immediate retraction to prevent wall
   // penetration. Only that hard safety limit may override temporal smoothing.
   if(visibleDistance>soft){
    const hard=clearDistance(origin,dx,dy,dz,visibleDistance,worldCollision,obstacles);
    if(hard<visibleDistance){visibleDistance=hard;release=RELEASE_DELAY;}
   }
   position.set(origin.x+dx*visibleDistance,origin.y+dy*visibleDistance,origin.z+dz*visibleDistance);
  }
 };
}
