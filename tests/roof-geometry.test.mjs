import test from 'node:test';
import assert from 'node:assert/strict';
import {THREE,mergeStatic} from '../dist/kit.js';
import {buildArchitecture} from '../dist/architecture.js';
import {buildStreetLife} from '../dist/streetlife.js';
import {buildExpansion} from '../dist/expansion.js';

test('curved roofs are opaque from below, including scaled petals and the backs of shell panels',t=>{
 const previous=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>new Proxy({measureText:()=>({width:100})},{get:(o,k)=>o[k]??(()=>{})})})};
 t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document;});
 const scene=new THREE.Scene();
 buildArchitecture(scene);
 buildExpansion(scene);
 buildStreetLife(scene);
 scene.updateMatrixWorld(true);
 const roofs=[];
 scene.traverse(o=>{
  const g=o.geometry;
  if(g?.type==='SphereGeometry'&&g.parameters.thetaLength===Math.PI/2)roofs.push(o);
 });
 const names=new Set(roofs.map(o=>o.parent.name||o.parent.userData.marketId));
 assert.ok(names.has('MOSS MUSHROOM CAFE'));
 assert.ok(names.has('market-5'));
 assert.ok(names.has('THE GLASS GARDEN'));
 assert.ok(names.has('THE PEARL PARLOUR'));
 const ray=new THREE.Raycaster(),origin=new THREE.Vector3(),direction=new THREE.Vector3();
 const probes=[];
 for(const roof of roofs){
  const {radius,phiLength}=roof.geometry.parameters;
  const name=roof.parent.name||roof.parent.userData.marketId;
  const probe=(x,y,z,dx,dy,dz)=>{
   origin.set(x,y,z).multiplyScalar(radius).applyMatrix4(roof.matrixWorld);
   direction.set(dx,dy,dz).transformDirection(roof.matrixWorld);
   ray.set(origin,direction);
   // The structural cap must exist behind any projecting gills or gold ribs.
   const hit=ray.intersectObject(roof,true).find(h=>{
    const local=roof.worldToLocal(h.point.clone());
    if(dz)return Math.abs(local.z)<1e-5;
    return dy>0?Math.abs(local.y)<1e-5:local.y>0;
   });
   assert.ok(hit, name+' has an open '+(dz?'back':dy>0?'underside':'top'));
   probes.push([hit.point,direction.clone(),name]);
  };
  for(let i=0;i<16;i++){
   const angle=(i+.5)*phiLength/16,x=.93*Math.cos(angle),z=.93*Math.sin(angle);
   probe(x,-.2,z,0,1,0);
   probe(x,1.1,z,0,-1,0);
  }
  if(phiLength===Math.PI)probe(.4,.6,-.2,0,0,1);
 }
 // Production batches the static meshes. Check the same roof edges after baking transforms.
 const batch=new THREE.Scene();
 for(const roof of roofs)batch.attach(roof);
 mergeStatic(batch);
 batch.updateMatrixWorld(true);
 ray.far=.04;
 for(const [point,dir,name] of probes){
  ray.set(origin.copy(point).addScaledVector(dir,-.02),dir);
  assert.ok(ray.intersectObject(batch,true).some(h=>h.point.distanceTo(point)<1e-4),name+' missing face after static merge');
 }
});
