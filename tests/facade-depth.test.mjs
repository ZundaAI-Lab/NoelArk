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

test('alpine snow and rock share a closed, single surface at both detail levels',t=>{
 const terrain=buildTerrain(sceneForTest(t));
 terrain.addOuterHills([]);
 const mesh=terrain.root.getObjectByName('alpine-valley');
 const forest=terrain.root.getObjectByName('alpine-spruces');
 assert.ok(mesh.material.map&&forest.isInstancedMesh&&forest.count>0);
 assert.equal(mesh.material.map.wrapS,THREE.RepeatWrapping);
 const {position:p,uv}=mesh.geometry.attributes;
 const full=mesh.geometry.index;
 const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
 let stride=1;
 while(stride<p.count&&uv.getY(stride)===uv.getY(0))stride++;
 assert.ok(stride>1&&stride<p.count);
 for(let row=0;row<p.count;row+=stride){
  const end=row+stride-1;
  assert.deepEqual(a.fromBufferAttribute(p,row),b.fromBufferAttribute(p,end));
  assert.ok(Math.abs(uv.getX(end)-uv.getX(row)-1)<1e-6);
 }
 const hills=terrain.root.getObjectByName('outer-snow-hills').geometry;
 const sectors=stride-1,edge=hills.attributes.position.count-sectors;
 for(const attr of ['position','normal']){
  const inner=hills.attributes[attr],outer=mesh.geometry.attributes[attr];
  for(let i=0;i<sectors;i++){
   assert.deepEqual(a.fromBufferAttribute(inner,edge+i),b.fromBufferAttribute(outer,i));
  }
 }
 // The near material must continue the same snow brightness as the hills.
 const albedo=mesh.material.map.image;
 for(let i=0;i<sectors;i++){
  const k=4*Math.round(i*albedo.width/sectors);
  for(let c=0;c<3;c++){
   const color=hills.attributes.color.array[3*(edge+i)+c];
   assert.ok(Math.abs(albedo.data[k+c]/255-color)<.003);
  }
 }
 for(const high of [false,true]){
  terrain.setQuality(high);
  const indices=mesh.geometry.index.array;
  // In both modes the first ring must retain every edge of the hills.
  const shared=new Set();
  for(let k=0;k<indices.length;k+=3)for(let j=0;j<3;j++){
   const u=indices[k+j],v=indices[k+(j+1)%3];
   if(u<=sectors&&v<=sectors&&u===v+1)shared.add(v);
  }
  assert.equal(shared.size,sectors);
  if(high)assert.equal(mesh.geometry.index,full);
  else assert.ok(indices.length<full.count);
  // Each projected triangle must face up. Total projected area must
  // cover the annulus once, with no second cap behind the snow.
  let area=0;
  const skyline=new Map();
  for(let k=0;k<indices.length;k+=3){
   const i=indices[k];
   a.fromBufferAttribute(p,i);
   b.fromBufferAttribute(p,indices[k+1]).sub(a);
   c.fromBufferAttribute(p,indices[k+2]).sub(a);
   const twice=b.cross(c).y;
   assert.ok(twice>0&&Number.isFinite(a.y));
   area+=twice/2;
   skyline.set(i%stride,Math.max(skyline.get(i%stride)??0,a.y));
  }
  const radius=i=>Math.hypot(p.getX(i),p.getZ(i));
  const target=Math.PI*(radius(p.count-1)**2-radius(0)**2);
  assert.ok(Math.abs(area/target-1)<.001);
  assert.ok(Math.max(...skyline.values())-Math.min(...skyline.values())>100);
 }
});
