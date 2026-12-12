import test from 'node:test';
import assert from 'node:assert/strict';
import {THREE,pine,box} from '../dist/kit.js';
import {createVehicleWorldCollision} from '../dist/vehicle-world-collision.js';
import {moveThroughScenery} from '../dist/scenery-motion.js';
import {createVehicleState,stepVehicle} from '../dist/vehicle-motion.js';

function fixture(){
 const scene=new THREE.Scene(),tree=pine(scene,0,0,18),oldTree=tree.clone(true);
 oldTree.traverse(o=>delete o.userData.collisionScaleXZ);
 return {tree,old:createVehicleWorldCollision(oldTree),current:createVehicleWorldCollision(tree)};
}
test('soft tree branches permit a closer walking route while the trunk stays solid',()=>{
 const {old,current}=fixture();
 assert.equal(old.overlaps(0,0,2.5,.7,3.35),true);
 assert.equal(current.overlaps(0,0,2.5,.7,3.35),false);
 assert.equal(current.overlaps(0,0,0,.7,3.35),true);
 const env={collision:current,resolveLegacy:()=>{},isLegacyFree:()=>true};
 const beside={x:-6,z:2.5};moveThroughScenery(beside,12,0,env);
 assert.ok(Math.abs(beside.x-6)<1e-5&&Math.abs(beside.z-2.5)<1e-5);
 const through={x:-6,z:0};moveThroughScenery(through,12,0,env);
 assert.ok(through.x<0,'cannot walk through the trunk');
});
test('vehicles use the smaller tree collider and still avoid its trunk',()=>{
 const {current}=fixture(),type={mode:'ground',maxSpeed:10,acceleration:20,radius:.7,eyeHeight:2.2};
 const env={worldCollision:current,elevation:()=>0,radius:440};
 const beside=createVehicleState(type,{x:-8,z:2.5,yaw:Math.PI/2}),through=createVehicleState(type,{x:-8,z:0,yaw:Math.PI/2});
 let closest=Infinity,hit=false;
 for(let i=0;i<120;i++){stepVehicle(beside,type,{throttle:1},1/60,env);stepVehicle(through,type,{throttle:1},1/60,env);closest=Math.min(closest,Math.hypot(through.x,through.z));hit||=through.collided;}
 assert.ok(beside.x>5,'vehicle passes under the outer branches');
 assert.ok(hit&&closest>=1,'vehicle must stop or slide around the trunk');
});
test('elevated and transformed trees retain the same rendering and smaller collisions',()=>{
 const parent=new THREE.Group();parent.position.set(20,24,-30);parent.rotation.y=.8;parent.scale.set(1.4,1,1.4);
 const tree=pine(parent,0,0,18);parent.updateMatrixWorld(true);
 const before=new THREE.Box3().setFromObject(tree),arrays=tree.children.map(o=>Array.from(o.geometry.attributes.position.array));
 const collision=createVehicleWorldCollision(parent);
 const beside=new THREE.Vector3(0,0,2.5).applyMatrix4(tree.matrixWorld),center=new THREE.Vector3().applyMatrix4(tree.matrixWorld);
 assert.equal(collision.overlaps(beside.x,beside.y,beside.z,.7,3.35),false);
 assert.equal(collision.overlaps(center.x,center.y,center.z,.7,3.35),true);
 assert.deepEqual(new THREE.Box3().setFromObject(tree),before);
 tree.children.forEach((o,i)=>assert.deepEqual(Array.from(o.geometry.attributes.position.array),arrays[i]));
});
test('ordinary scenery retains its full collision width',()=>{
 const root=new THREE.Group();box(root,10,8,10,'#ffffff',0,4,0);
 const collision=createVehicleWorldCollision(root);
 assert.equal(collision.overlaps(5.3,0,0,.7,3.35),true);
 assert.equal(collision.overlaps(6,0,0,.7,3.35),false);
});
