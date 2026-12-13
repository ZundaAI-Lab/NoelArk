import test from 'node:test';
import assert from 'node:assert/strict';
import {THREE} from '../dist/kit.js';
import {createVehicleCamera} from '../dist/vehicle-camera.js';
import {createVehicleState,stepVehicle} from '../dist/vehicle-motion.js';
import {VEHICLE_TYPES} from '../dist/vehicle-models.js';

function follow(camera,origin,angle=0,distance=13,height=11){
 const position=new THREE.Vector3(),look=new THREE.Vector3();
 const behind=new THREE.Vector3(-Math.sin(angle),0,Math.cos(angle));
 const target=origin.clone().addScaledVector(behind,distance);
 target.y+=height;
 const aim=origin.clone().addScaledVector(behind,-5);
 aim.y+=2;
 camera.update(origin,target,aim,position,look,1/60);
 return {radius:position.distanceTo(origin),direction:look.sub(position).normalize()};
}

test('impact and departure never alter the chase orbit in any vehicle mode',()=>{
 for(const type of VEHICLE_TYPES){
  const camera=createVehicleCamera(),state=createVehicleState(type);
  const distance=type.mode==='fly'?20:13;
  const wall={x:0,z:17,r:4,height:100};
  let hit=false;
  const initial=follow(camera,new THREE.Vector3(),0,distance);
  for(let frame=0;frame<220;frame++){
   stepVehicle(state,type,{throttle:frame<150?-1:1},1/60,{colliders:[wall]});
   hit||=state.collided;
   const origin=new THREE.Vector3(state.x,state.y+type.eyeHeight*.6,state.z);
   const pose=follow(camera,origin,state.yaw,distance);
   assert.ok(Math.abs(pose.radius-initial.radius)<1e-9,type.id);
   assert.ok(pose.direction.distanceTo(initial.direction)<1e-9,type.id);
  }
  assert.ok(hit,type.id+' must actually contact the wall');
 }
});

test('rapid steering stays on the orbit and manual elevation and remount still work',()=>{
 const camera=createVehicleCamera(),origin=new THREE.Vector3(6,3,12);
 const start=follow(camera,origin);
 let pose;
 for(let i=0;i<90;i++){
  pose=follow(camera,origin,Math.PI);
  assert.ok(Math.abs(pose.radius-start.radius)<1e-9);
 }
 assert.ok(pose.direction.angleTo(start.direction)>1.5);
 assert.ok(follow(camera,origin,Math.PI,13,16).radius>start.radius);
 camera.reset();
 assert.ok(follow(camera,origin).direction.distanceTo(start.direction)<1e-9);
});
