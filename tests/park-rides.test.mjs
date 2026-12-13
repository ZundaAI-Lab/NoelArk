import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {THREE} from '../dist/kit.js';
import {buildPark} from '../dist/park.js';

const main=fs.readFileSync(new URL('../dist/main.js',import.meta.url),'utf8');
function harness(t){
 const previous=globalThis.document;
 const element=()=>({getContext:()=>({fillRect(){},strokeRect(){},fillText(){}}),classList:{add(){}},append(){},setAttribute(){},remove(){}});
 globalThis.document={createElement:element,body:{appendChild(){}}};
 t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document;});
 const park=buildPark(new THREE.Scene());
 const ctx=vm.createContext({
  THREE,park,document,ride:null,keys:new Set(),$:element,award(){},mobility:{active:null},
  camera:new THREE.PerspectiveCamera(),targetPos:new THREE.Vector3(),targetLook:new THREE.Vector3(),
  currentLook:new THREE.Vector3(),elapsed:0,yaw:.7,pitch:.12
 });
 const lines=main.split(/\r?\n/);
 const functions=['beginRide','endRide','updateCamera'].map(name=>lines.find(line=>line.startsWith('function '+name+'(')));
 const drag=main.slice(main.indexOf('function dragView('),main.indexOf('let dragging='));
 vm.runInContext([...functions,drag].join('\n'),ctx);
 return ctx;
}

test('each park ride ends after one full lap measured from arbitrary boarding times',t=>{
 const ctx=harness(t);
 for(const f of ctx.park.rides){
  for(const start of [13.27,137.91]){
   ctx.elapsed=start;ctx.beginRide(f);
   const sample=fraction=>{
    const time=start+fraction*f.lapSeconds;
    ctx.park.update(time,0);
    const eye=new THREE.Vector3();
    ctx.park.rideCamera(ctx.ride,time,eye,new THREE.Vector3(),ctx.yaw,ctx.pitch);
    return eye;
   };
   const first=sample(0);
   for(const fraction of [.25,.5,.75])assert.ok(first.distanceTo(sample(fraction))>4,f.id);
   assert.ok(first.distanceTo(sample(1))<1e-7,f.id);
   ctx.elapsed=start+f.lapSeconds-.001;
   ctx.updateCamera(1/60);
   assert.equal(ctx.ride.id,f.id);
   ctx.elapsed=start+f.lapSeconds;
   ctx.updateCamera(1/60);
   assert.equal(ctx.ride,null);
  }
 }
});

test('looking around changes only the view, follows bends, and resets on remount',t=>{
 const ctx=harness(t);
 for(const f of ctx.park.rides.filter(f=>f.id!=='wheel')){
  ctx.beginRide(f);
  const pose=()=>{
   const eye=new THREE.Vector3(),look=new THREE.Vector3();
   ctx.park.rideCamera(ctx.ride,ctx.elapsed,eye,look,ctx.yaw,ctx.pitch);
   const dir=look.sub(eye).normalize();
   return {eye,yaw:Math.atan2(dir.x,-dir.z),pitch:Math.asin(dir.y)};
  };
  for(const time of [3,17,29]){
   ctx.elapsed=time;ctx.park.update(time,0);
   const before=pose();
   ctx.dragView(180,-80);
   const after=pose(),delta=after.yaw-before.yaw;
   assert.ok(Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta))-.72)<1e-7);
   assert.ok(Math.abs(after.pitch-before.pitch-.24)<1e-7);
   assert.deepEqual(after.eye,before.eye);
   ctx.dragView(-180,80);
  }
  ctx.dragView(50,-50);
  ctx.endRide();ctx.beginRide(f);
  assert.equal(ctx.ride.view.yaw,0);
  assert.equal(ctx.ride.view.pitch,0);
  assert.equal(ctx.yaw,.7);
  ctx.endRide();
 }
});
