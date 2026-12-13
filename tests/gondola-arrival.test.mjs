import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as THREE from '../dist/vendor/three.module.js';

const read=name=>fs.readFileSync(new URL('../dist/'+name+'.js',import.meta.url),'utf8');
const local=code=>code.replace(/^import .*;\r?\n/gm,'').replace(/export /g,'');
const collisions=vm.runInNewContext(local(read('vehicle-world-collision'))+';({createVehicleWorldCollision,combineVehicleWorldCollisions})',{THREE});
const createGondola=vm.runInNewContext(local(read('milestone-gondola'))+';createMilestoneGondola',{THREE,...collisions});
const main=read('main');
const realFunction=name=>{const line=main.split(/\r?\n/).find(line=>line.startsWith('function '+name+'('));assert.ok(line,name);return line;};

function harness(){
 const scene=new THREE.Scene(),part=createGondola(scene),calls={exits:0,removed:0,hud:0,rewards:0};
 part.setEnabled(true);let token=part.board(),time=0;
 const context=vm.createContext({THREE,ride:{id:'gondola',token},keys:new Set(['KeyW']),nearest:{id:'old'},player:{x:10,z:10},
  milestones:{ridePose:t=>part.ridePose(t),disembark(t){calls.exits++;return part.disembark(t);}},
  $:()=>({remove:()=>calls.removed++}),updateHud:()=>calls.hud++,award:()=>calls.rewards++,
  camera:new THREE.PerspectiveCamera(),targetPos:new THREE.Vector3(),targetLook:new THREE.Vector3(),currentLook:new THREE.Vector3(),
  terrain:{elevation:()=>-.2},interior:null,mobility:{active:null},started:true,aerial:false,yaw:.3,pitch:.1,elapsed:0
 });
 vm.runInContext(['snapCamera','endRide','updateCamera'].map(realFunction).join('\n'),context);
 return {part,context,calls,get token(){return token;},get time(){return time;},
  stepTo(target,withCamera=false){while(time<target-1e-9){const dt=Math.min(.1,target-time);time+=dt;part.update(time,dt);if(withCamera)context.updateCamera(dt);}},
  reboard(){token=part.board();time=0;context.ride={id:'gondola',token};return token;}
 };
}

test('boarding and arriving with partially open doors retain the passenger; fully open doors release them',()=>{
 const h=harness();try{
  assert.equal(h.part.ridePose(h.token).disembarkReady,false,'initially open boarding doors');
  h.context.updateCamera(.01);assert.equal(h.calls.exits,0);
  h.stepTo(1);assert.ok(h.part.inspect().gangway.open<1e-9);
  const duration=h.part.inspect().tripDuration;
  h.stepTo(duration-.4);const partial=h.part.inspect();
  assert.equal(partial.docked,true);assert.ok(partial.gangway.open>0&&partial.gangway.open<1);
  h.context.updateCamera(.01);assert.equal(h.calls.exits,0,'do not exit while the doors are sliding');
  h.stepTo(duration+.05);
  assert.equal(h.part.ridePose(h.token).disembarkReady,true);
  assert.ok(h.part.inspect().gangway.open>1-1e-9);
  const cabin=h.part.root.getObjectByName('Jade observation cabin');
  const doors=cabin.children.filter(child=>child.isGroup);
  assert.equal(doors.length,2);for(const door of doors)assert.ok(Math.abs(Math.abs(door.position.z)-1.15)<1e-9);
  h.context.updateCamera(.01);
  assert.equal(h.context.ride,null);assert.equal(h.part.inspect().riding,false);
  assert.equal(h.context.player.x,-8.6);assert.equal(h.context.player.z,196);
  assert.equal(h.context.keys.size,0);assert.equal(h.context.nearest,null);
  assert.equal(h.calls.exits,1);assert.equal(h.calls.removed,1);assert.equal(h.calls.hud,1);assert.equal(h.calls.rewards,0);
  h.context.updateCamera(.1);assert.equal(h.calls.exits,1,'arrival is consumed once');
 }finally{h.part.dispose();}
});

test('manual exit and boarding again cannot inherit a completed trip or old ride token',()=>{
 const h=harness();try{
  const first=h.token;h.stepTo(15);h.context.endRide();assert.equal(h.calls.exits,1);assert.equal(h.part.ridePose(first),null);
  const second=h.reboard();assert.ok(second);assert.notEqual(second,first);
  assert.equal(h.part.ridePose(second).disembarkReady,false);h.context.updateCamera(.01);assert.equal(h.calls.exits,1);
  h.stepTo(h.part.inspect().tripDuration+.1,true);assert.equal(h.calls.exits,2);assert.equal(h.context.ride,null);
  const third=h.reboard();assert.ok(third);assert.equal(h.part.ridePose(third).disembarkReady,false);
  h.stepTo(1,true);assert.equal(h.calls.exits,2);assert.equal(h.context.ride.token,third);
 }finally{h.part.dispose();}
});

function cabinOffset(h){
 const cabin=h.part.root.getObjectByName('Jade observation cabin');
 const offset=h.part.ridePose(h.token).eye.clone().sub(cabin.position);
 offset.y-=2.12;
 return offset.applyQuaternion(cabin.quaternion.clone().invert());
}

test('passenger steps stay inside the curved cabin and clear of the bench, including during boarding',()=>{
 const h=harness();try{
  const cabin=h.part.root.getObjectByName('Jade observation cabin');
  const move=(x,z)=>{
   const delta=new THREE.Vector3(x,0,z).applyAxisAngle(new THREE.Vector3(0,1,0),cabin.rotation.y);
   h.part.movePassenger(h.token,delta.x,delta.z);
   return cabinOffset(h);
  };
  assert.ok(Math.abs(move(-2,0).x+.39)<1e-8);
  assert.ok(Math.abs(move(2,0).x-.86)<1e-8);
  for(const sign of [1,-1]){
   const corner=move(0,sign*4);
   assert.ok(corner.x>0&&corner.x<.86);
   assert.ok(Math.hypot(corner.x,Math.abs(corner.z)-.875)<=.86+1e-8);
   move(-corner.x,0);
   assert.ok(Math.abs(move(0,sign*4).z-sign*1.55)<1e-8);
  }
  assert.equal(h.part.inspect().riding,true);
 }finally{h.part.dispose();}
});

test('movement follows the view, stays fixed relative to the turning cabin, and resets on exit',()=>{
 const h=harness();try{
  const c=h.context,first=h.token;
  c.milestones.gondola=h.part;c.anyDialog=()=>false;c.doorTransition=null;
  vm.runInContext(main.slice(main.indexOf('function updateMovement('),main.indexOf('function updateCamera(')),c);
  h.stepTo(10,true);
  const start=c.camera.position.clone();
  c.keys.add('ArrowRight');
  c.updateMovement(.1);c.updateCamera(.1);
  const delta=c.camera.position.clone().sub(start);
  assert.ok(Math.abs(delta.length()-.125)<1e-5,'diagonal speed is normalized');
  assert.ok(Math.abs(Math.atan2(delta.x,-delta.z)-c.yaw-Math.PI/4)<.0001);
  const offset=cabinOffset(h);
  c.keys.clear();h.stepTo(55,true);
  assert.ok(cabinOffset(h).distanceTo(offset)<1e-8);
  assert.deepEqual(c.player,{x:10,z:10});
  c.endRide();h.reboard();
  h.part.movePassenger(first,1,1);
  assert.ok(cabinOffset(h).length()<1e-8);
  h.part.movePassenger(h.token,.25,.1);
  h.stepTo(h.part.inspect().tripDuration+.1,true);
  assert.equal(h.calls.exits,2);assert.equal(c.ride,null);
  assert.equal(c.player.x,-8.6);assert.equal(c.player.z,196);
  h.reboard();assert.ok(cabinOffset(h).length()<1e-8);
 }finally{h.part.dispose();}
});
