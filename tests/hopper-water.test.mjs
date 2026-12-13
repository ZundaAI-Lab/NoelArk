import test from 'node:test';
import assert from 'node:assert/strict';
import {THREE} from '../dist/kit.js';
import {buildVehicles} from '../dist/vehicles.js';
import {createVehicleState,stepVehicle} from '../dist/vehicle-motion.js';
import {VEHICLE_TYPES} from '../dist/vehicle-models.js';

const canalZ=x=>111+Math.sin(x*.025)*13;
const hoppers=VEHICLE_TYPES.filter(type=>type.mode==='hop');
const dt=1/60;

test('landing in water preserves normal hopping, steering and braking',()=>{
 for(const type of hoppers){
  const wet=createVehicleState(type,{x:55,z:canalZ(55),yaw:Math.PI/2});
  Object.assign(wet,{speed:6,phase:.98,y:type.hopHeight*Math.sin(.98*Math.PI)});
  const dry={...wet};
  for(let i=0;i<150;i++){
   const input=i<45?{throttle:1,steer:.25}:{brake:true};
   stepVehicle(wet,type,input,dt,{canalZ});
   stepVehicle(dry,type,input,dt);
   assert.deepEqual(wet,dry,type.id+' changed motion over water');
  }
  assert.equal(wet.speed,0);
 }
});

test('a stopped hopper stays in the canal or lagoon until the rider dismounts',()=>{
 const fleet=buildVehicles(new THREE.Scene(),{colliders:[],canalZ});
 function checkShore(p,r){
  assert.ok(Math.abs(p.x)>=237+r||Math.abs(p.z-canalZ(p.x))>=9.2+r);
  for(const end of [-236,236])assert.ok(Math.hypot(p.x-end,p.z-canalZ(end))>=13+r);
 }
 for(const type of hoppers)for(const x of [55,-236,236]){
  const v=fleet.vehicles.find(vehicle=>vehicle.type.id===type.id),z=canalZ(x);
  Object.assign(v.state,createVehicleState(type,{x,z}),{phase:.98,y:type.hopHeight*Math.sin(.98*Math.PI)});
  fleet.mount(v);
  for(let i=0;i<180;i++)fleet.update(dt,i*dt,{brake:i<60},false);
  assert.equal(fleet.active,v);
  assert.deepEqual([v.state.x,v.state.z,v.state.speed,v.state.phase],[x,z,0,0]);
  const exit=fleet.dismount();
  assert.ok(exit);
  assert.equal(fleet.active,null);
  checkShore(exit.position,.8);
  checkShore(v.state,type.radius);
  assert.ok(Math.hypot(exit.position.x-v.state.x,exit.position.z-v.state.z)>type.radius+.8);
  assert.ok(Math.hypot(exit.position.x-x,exit.position.z-z)<30);
 }
});
