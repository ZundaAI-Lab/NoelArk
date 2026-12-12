import test from 'node:test';
import assert from 'node:assert/strict';
import {THREE,mergeStatic} from '../dist/kit.js';
import {buildTerrain} from '../dist/terrain.js';
import {buildArchitecture} from '../dist/architecture.js';
import {createMilestoneFestival} from '../dist/milestone-festival.js';

test('festival wiring follows real lamp posts and roof centres after static batching',t=>{
 const previous=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>new Proxy({measureText:()=>({width:100})},{get:(o,k)=>o[k]??(()=>{})})})};
 t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document;});
 const scene=new THREE.Scene(),terrain=buildTerrain(scene),town=buildArchitecture(scene);
 // Simulate a further layout change before baking the street geometry.
 const moved=terrain.lamps.ring[0];
 moved.position.x+=.75;
 const lamps=terrain.sceneryRoots.filter(g=>g.userData.sceneryObstacle==='lamp');
 const roofs=new Map();
 scene.updateMatrixWorld(true);
 for(const b of town.buildings){
  const ray=new THREE.Raycaster(new THREE.Vector3(b.x,100,b.z),new THREE.Vector3(0,-1,0));
  const hits=ray.intersectObject(town.root.getObjectByName(b.name),true);
  roofs.set(b,hits.filter(h=>h.object.isMesh).map(h=>h.point.y));
 }
 mergeStatic(scene);
 const festival=createMilestoneFestival(scene,{terrain,buildings:town.buildings});
 t.after(()=>festival.dispose());
 festival.setEnabled(true,{immediate:true});
 const {anchors,connected,districts}=festival.inspect();
 assert.equal(connected,true);
 assert.deepEqual(districts.sort(),['east','north','south','west']);
 const posts=anchors.filter(a=>a.type==='lamp'),tops=anchors.filter(a=>a.type==='roof');
 assert.equal(posts.length,61);
 assert.equal(tops.length,6);
 const hasPosition=(o,[x,,z])=>o.x===x&&o.z===z;
 assert.ok(posts.some(a=>hasPosition(moved.position,a.position)));
 for(const {position,base} of posts){
  const lamp=lamps.find(g=>hasPosition(g.position,position));
  assert.ok(lamp,'missing lamp at '+position);
  assert.ok(Math.abs(lamp.userData.lampHeight+.12-base)<1e-5);
 }
 for(const {position,base} of tops){
  const b=town.buildings.find(b=>hasPosition(b,position));
  assert.ok(b,'missing building at '+position);
  assert.ok(roofs.get(b).some(y=>Math.abs(y-base)<.01),b.name+' has no roof at the attachment height');
 }
 // Check the rendered mast geometry as well as the route metadata.
 const poles=festival.root.getObjectByName('festival-existing-pole-and-roof-attachments');
 const matrix=new THREE.Matrix4();
 assert.equal(poles.count,4*anchors.length);
 anchors.forEach(({position,base},i)=>{
  poles.getMatrixAt(i*4,matrix);
  const bottom=new THREE.Vector3(0,-.5,0).applyMatrix4(matrix);
  const top=new THREE.Vector3(0,.5,0).applyMatrix4(matrix);
  assert.ok(top.distanceTo(new THREE.Vector3(...position))<.0001);
  assert.ok(Math.abs(bottom.y-(base-.15))<.0001);
 });
});
