import test from 'node:test';
import assert from 'node:assert/strict';
import {THREE} from '../dist/kit.js';
import {buildTerrain} from '../dist/terrain.js';
import {buildArchitecture} from '../dist/architecture.js';
import {buildExpansion} from '../dist/expansion.js';
import {buildStreetLife} from '../dist/streetlife.js';
import {clearWaterPlacements} from '../dist/water-placement.js';
import {BRIDGES} from '../dist/bridge-surface.js';

// Sample the actual ribbon cross sections, including bends and rounded ends.
function* roadSamples(terrain){
 for(const mesh of terrain.root.children){
  if(mesh.userData.surface!=='road')continue;
  const pos=mesh.geometry.attributes.position;
  let previous;
  for(let i=0;i<=mesh.userData.steps;i++){
   const left=new THREE.Vector3().fromBufferAttribute(pos,2*i);
   const right=new THREE.Vector3().fromBufferAttribute(pos,2*i+1);
   const center=left.lerp(right,.5);
   if(previous){
    const steps=Math.ceil(previous.distanceTo(center)/.2);
    for(let j=0;j<=steps;j++)yield {point:previous.clone().lerp(center,j/steps),radius:mesh.userData.width/2,route:mesh.name};
   }
   previous=center;
  }
 }
 for(const b of BRIDGES)for(let dz=-b.halfLength;dz<=b.halfLength;dz+=.2)
  yield {point:{x:b.x,z:b.z+dz},radius:b.halfWidth,route:'bridge'};
}

test('shop foundations, market stalls and walking colliders leave through roads clear',t=>{
 const previous=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>new Proxy({measureText:()=>({width:100})},{get:(o,k)=>o[k]??(()=>{})})})};
 t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document;});
 const scene=new THREE.Scene(),terrain=buildTerrain(scene),town=buildArchitecture(scene),outer=buildExpansion(scene),market=buildStreetLife(scene);
 clearWaterPlacements(scene,terrain,market);
 const routes=[...roadSamples(terrain)];
 assert.equal(new Set(routes.map(r=>r.route)).size,terrain.roads.length+1);
 const lamps=terrain.sceneryRoots.filter(o=>o.userData.sceneryObstacle==='lamp'&&Math.hypot(o.position.x,o.position.z)<100);
 for(const {position:{x,z}} of lamps)for(const {point,radius,route} of routes){
  if(Math.abs(point.x-x)>radius+2)continue;
  assert.ok(Math.hypot(point.x-x,point.z-z)>=radius+1.32,'street lamp blocks '+route);
 }
 for(const area of [town,outer,market])for(const b of area.buildings){
  const group=area.root.children.find(o=>o.userData.marketId===b.id||o.name===b.name);
  const collider=area.colliders.find(c=>c.buildingId===b.id)??group.userData.marketCollider;
  const {width,depth}=group.children[0].geometry.parameters;
  const c=Math.cos(group.rotation.y),s=Math.sin(group.rotation.y);
  for(const {point,radius,route} of routes){
   // The bistro is the destination at the end of the northwest lane.
   if(b.id==='parcel-23'&&route==='road-surface-4'&&Math.hypot(point.x+117,point.z+145)<20)continue;
   const dx=point.x-group.position.x,dz=point.z-group.position.z;
   if(Math.abs(dx)>radius+width+depth||Math.abs(dz)>radius+width+depth)continue;
   const u=Math.max(0,Math.abs(dx*c-dz*s)-width/2),v=Math.max(0,Math.abs(dx*s+dz*c)-depth/2);
   assert.ok(Math.hypot(u,v)>=radius+.1,b.name+' foundation on '+route);
   assert.ok(Math.hypot(point.x-collider.x,point.z-collider.z)>=radius+collider.r+.72,b.name+' blocks '+route);
  }
 }
});
