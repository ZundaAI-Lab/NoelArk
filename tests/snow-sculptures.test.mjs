import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.js';
import {buildTerrain} from '../dist/terrain.js';
import {buildArchitecture} from '../dist/architecture.js';
import {buildExpansion} from '../dist/expansion.js';
import {buildPark} from '../dist/park.js';
import {buildStreetLife} from '../dist/streetlife.js';
import {clearWaterPlacements} from '../dist/water-placement.js';
import {buildBenches} from '../dist/benches.js';
import {prepareNeonArtLayout} from '../dist/neon-art-layout.js';
import {buildSnowSculptures,planSnowSculptures} from '../dist/snow-sculptures.js';
import {createVehicleWorldCollision,combineVehicleWorldCollisions} from '../dist/vehicle-world-collision.js';

test('seven different snow sculptures fit real vacant lots without blocking existing scenery',()=>{
 // Labels need canvas drawing, but their pixels do not affect world geometry.
 const oldDocument=globalThis.document;
 globalThis.document={createElement:()=>({width:512,height:128,getContext:()=>new Proxy({measureText:()=>({width:100})},{get:(o,k)=>o[k]??(()=>{})})})};
 try{
  const scene=new THREE.Scene(),terrain=buildTerrain(scene),architecture=buildArchitecture(scene),park=buildPark(scene),streetlife=buildStreetLife(scene),expansion=buildExpansion(scene),buildings=[...architecture.buildings,...expansion.buildings];
  terrain.addOuterHills(buildings);clearWaterPlacements(scene,terrain,streetlife);
  const city=createVehicleWorldCollision([architecture.root,park.root,streetlife.root,expansion.root,...terrain.sceneryRoots]);
  const seating=buildBenches(scene,{terrain,buildings,collision:city});
  const collision=combineVehicleWorldCollisions([city,createVehicleWorldCollision(seating.roots)]);
  prepareNeonArtLayout(scene,{terrain,buildings,collision});
  const sculptures=buildSnowSculptures(scene,{terrain,buildings,collision});
  assert.deepEqual(sculptures.missing,[]);assert.equal(sculptures.placements.length,7);
  assert.equal(new Set(sculptures.placements.map(p=>p.kind)).size,7);
  const solids=createVehicleWorldCollision(sculptures.roots);
  for(let i=0;i<sculptures.placements.length;i++){
   const p=sculptures.placements[i],root=sculptures.roots[i];
   assert.ok(p.roadGap>=7&&p.sceneryGap>=5,p.kind+' clearance');
   assert.equal(collision.overlaps(p.x,p.y,p.z,p.radius+4,p.height+1),false,p.kind+' overlaps city');
   assert.ok(solids.overlaps(p.x,p.y+1,p.z,.7,3.35),p.kind+' has pedestrian collision');
   for(const art of terrain.neonArtLayout.artworks)assert.ok(Math.hypot(p.x-art.x,p.z-art.z)>=p.radius+art.radius+7);
   root.updateWorldMatrix(true,true);
   const art=root.children.find(o=>o.isGroup);
   assert.equal(root.children.length,1,p.kind+' has no display platform');
   const snowHeight=terrain.elevation(p.x,p.z)-.2;
   const bottom=new THREE.Box3().setFromObject(art).min.y;
   assert.ok(Math.abs(bottom-(snowHeight-.12))<.00001,p.kind+' sits directly in the visible snow');
   // Every member of a family/group must touch the ground, not just the tallest.
   for(const animal of art.children.filter(o=>o.isGroup))assert.ok(new THREE.Box3().setFromObject(animal).min.y<=snowHeight+.001,p.kind+' group member floats');
   root.traverse(o=>{if(!o.isMesh)return;const a=o.geometry.attributes.position,v=new THREE.Vector3();for(let j=0;j<a.count;j++){v.fromBufferAttribute(a,j).applyMatrix4(o.matrixWorld);assert.ok(Math.hypot(v.x-p.x,v.z-p.z)<=p.radius+.01,p.kind+' exceeds reserved footprint');assert.ok(v.y<=p.y+p.height+.01,p.kind+' exceeds reserved height');}});
  }
  console.log('Snow sculpture sites:',JSON.stringify(sculptures.placements.map(({kind,x,z,roadGap,sceneryGap})=>({kind,x:Math.round(x),z:Math.round(z),roadGap:Math.round(roadGap),sceneryGap:Math.round(sceneryGap)}))));
 }finally{if(oldDocument===undefined)delete globalThis.document;else globalThis.document=oldDocument;}
});

test('a full or obstructed landscape never forces a sculpture into an occupied place',()=>{
 const result=planSnowSculptures({roads:[{a:{x:0,z:-400},b:{x:0,z:400},width:10}],obstacles:[],buildings:[],reserved:[{x:0,z:0,radius:1000}],elevation:()=>0,canalZ:()=>111,collision:{overlaps:()=>false}});
 assert.equal(result.placements.length,0);assert.equal(result.missing.length,7);
});
