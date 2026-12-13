import test from 'node:test';
import assert from 'node:assert/strict';
import {THREE} from '../dist/kit.js';
import {createBoundaryVeil} from '../dist/boundary-veil.js';
import {createOuterHills} from '../dist/outer-hills.js';

test('the veil fades in on approach and keeps the surrounding arc visible at contact on foot and in vehicles',()=>{
 const scene=new THREE.Scene(),veil=createBoundaryVeil(scene,440,()=>0);
 const {mesh}=veil,{uniforms}=mesh.material;
 assert.equal(mesh.visible,false);
 assert.equal(mesh.material.depthWrite,false);
 assert.equal(mesh.material.depthTest,true);
 for(const vehicle of [null,{type:{radius:2.8,eyeHeight:3.5},state:{y:210}}]){
  const at=gap=>{
   const x=440-gap-(vehicle?.type.radius??0);
   veil.update(12,{x,z:0},vehicle);
   return mesh.visible?uniforms.strength.value:0;
  };
  assert.equal(at(63),0);
  assert.ok(at(48)>0&&at(48)<at(36));
  assert.equal(at(20),1);
  assert.equal(uniforms.focus.value.y,vehicle?213.5:3.35);
  assert.equal(uniforms.opening.value,0);
  assert.equal(at(4),1);
  assert.ok(uniforms.opening.value>0&&uniforms.opening.value<1);
  assert.equal(at(1),1);
  assert.equal(at(0),1);
  assert.equal(uniforms.opening.value,1);
  assert.equal(uniforms.width.value,vehicle?.type.radius??1);
  assert.equal(uniforms.contact.value.y,vehicle?211.75:3.35);
  assert.equal(uniforms.contact.value.x,440+uniforms.clearance.value);
  assert.equal(uniforms.contact.value.z,0);
  const r=440-(vehicle?.type.radius??0);
  veil.update(12,{x:0,z:-r},vehicle);
  assert.equal(uniforms.contact.value.x,0);
  assert.equal(uniforms.contact.value.z,-440-uniforms.clearance.value);
  assert.equal(at(20),1);
  assert.equal(uniforms.opening.value,0);
  assert.equal(uniforms.clearance.value,0);
  veil.update(13,null,vehicle);
  assert.equal(mesh.visible,false);
 }
});

test('the visible arc tracks the terrain, faces inward and crosses the angular seam without a gap',()=>{
 const {elevation}=createOuterHills();
 const {mesh,update}=createBoundaryVeil(new THREE.Scene(),440,elevation);
 const {geometry}=mesh,position=geometry.attributes.position;
 for(let i=0;i<position.count;i+=2){
  const x=position.getX(i),z=position.getZ(i);
  assert.ok(Math.abs(Math.hypot(x,z)-440)<.0001);
  assert.ok(Math.abs(position.getY(i)-elevation(x,z))<.001);
 }
 for(let i=-180;i<=180;i++){
  const a=i*Math.PI/180,x=Math.sin(a),z=Math.cos(a);
  update(1,{x:418*x,z:418*z},null);
  const {start,count}=geometry.drawRange;
  assert.ok(start>=0&&start+count<=geometry.index.count);
  assert.ok(count<geometry.index.count/10);
  const along=j=>position.getX(j)*z-position.getZ(j)*x;
  assert.ok(along(geometry.index.getX(start))<-60);
  assert.ok(along(geometry.index.getX(start+count-1))>60);
 }
});
