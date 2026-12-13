// Follow the rider's orbit, independent of speed and collisions. Smoothing
// Cartesian positions cuts across the orbit on fast turns, causing a zoom.
const FOLLOW_RATE=7;
export function createVehicleCamera(){
 let heading=null,eye=0,aim=0;
 return {
  reset(){heading=null;},
  update(origin,desiredPosition,desiredLook,position,currentLook,dt){
   const x=desiredPosition.x-origin.x,z=desiredPosition.z-origin.z;
   const yaw=Math.atan2(-x,z),distance=Math.hypot(x,z);
   const lookAhead=Math.hypot(desiredLook.x-origin.x,desiredLook.z-origin.z);
   const height=desiredPosition.y-origin.y,target=desiredLook.y-origin.y;
   if(heading===null){
    heading=yaw;eye=height;aim=target;
   }else{
    const smooth=1-Math.exp(-Math.max(0,dt)*FOLLOW_RATE);
    const delta=yaw-heading;
    heading+=Math.atan2(Math.sin(delta),Math.cos(delta))*smooth;
    eye+=(height-eye)*smooth;
    aim+=(target-aim)*smooth;
   }
   const sin=Math.sin(heading),cos=Math.cos(heading);
   position.set(origin.x-sin*distance,origin.y+eye,origin.z+cos*distance);
   currentLook.set(origin.x+sin*lookAhead,origin.y+aim,origin.z-cos*lookAhead);
  }
 };
}
