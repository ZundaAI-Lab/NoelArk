import test from 'node:test';
import assert from 'node:assert/strict';
import {THREE} from '../dist/kit.js';
import {buildTerrain} from '../dist/terrain.js';
import {buildArchitecture} from '../dist/architecture.js';
import {buildExpansion} from '../dist/expansion.js';
import {buildStreetLife} from '../dist/streetlife.js';

function sceneForTest(t){
 const previous=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>new Proxy({measureText:()=>({width:100})},{get:(o,k)=>o[k]??(()=>{})})})};
 t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document;});
 return new THREE.Scene();
}

test('facade panels with different finishes do not share an exposed face',t=>{
 const scene=sceneForTest(t);
 const districts=[buildArchitecture(scene),buildExpansion(scene),buildStreetLife(scene)];
 const epsilon=1e-5;
 for(const {root} of districts)for(const building of root.children){
  // Work in each building's local axes so street orientation cannot affect the test.
  const panels=[];
  for(const part of building.children){
   if(part.geometry?.type!=='BoxGeometry'||part.rotation.x||part.rotation.y||part.rotation.z)continue;
   part.updateMatrix();
   part.geometry.computeBoundingBox();
   const box=part.geometry.boundingBox.clone().applyMatrix4(part.matrix);
   for(const other of panels){
    if(other.material===part.material)continue;
    for(const [axis,u,v] of [['x','y','z'],['y','z','x'],['z','x','y']]){
     const overlap=k=>Math.min(box.max[k],other.box.max[k])-Math.max(box.min[k],other.box.min[k]);
     if(overlap(u)<=epsilon||overlap(v)<=epsilon)continue;
     for(const side of ['min','max']){
      if(axis==='y'&&side==='min'&&box.min.y<.15)continue; // Hidden under the foundation.
      const gap=Math.abs(box[side][axis]-other.box[side][axis]);
      assert.ok(gap>epsilon,(building.name||building.userData.marketId)+' overlapping '+side+' '+axis+' at '+box[side][axis]);
     }
    }
   }
   panels.push({box,material:part.material});
  }
 }
});

test('mountain slopes and snow meet along one identical ring without an underlying cone',t=>{
 const {root}=buildTerrain(sceneForTest(t));
 root.updateMatrixWorld(true);
 const peaks=root.children.filter(m=>m.geometry?.type==='CylinderGeometry'&&Math.hypot(m.position.x,m.position.z)>500);
 assert.equal(peaks.length,64);
 function edge(mesh,top){
  const p=mesh.geometry.attributes.position;
  const points=Array.from({length:p.count},(_,i)=>new THREE.Vector3().fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld));
  const y=(top?Math.max:Math.min)(...points.map(v=>v.y));
  return points.filter(v=>v.y===y).map(v=>v.toArray());
 }
 const caps=peaks.filter(m=>m.geometry.parameters.radiusTop===0);
 assert.equal(caps.length,32);
 for(const cap of caps){
  const slope=peaks.find(m=>m!==cap&&m.position.x===cap.position.x&&m.position.z===cap.position.z);
  assert.ok(slope?.geometry.parameters.radiusTop>0);
  assert.ok(slope.geometry.parameters.openEnded&&cap.geometry.parameters.openEnded);
  assert.deepEqual(edge(slope,true),edge(cap,false));
 }
});
