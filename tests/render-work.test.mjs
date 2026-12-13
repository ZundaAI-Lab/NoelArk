import test from 'node:test';
import assert from 'node:assert/strict';
import {THREE,mergeStatic} from '../dist/kit.js';
import {buildCrowd} from '../dist/crowd.js';
import {isFlatGround} from '../dist/terrain.js';
import {BRIDGES,bridgeElevation} from '../dist/bridge-surface.js';
import {createOuterHills,HILL_START} from '../dist/outer-hills.js';
import {createWaterSystem,createWaterSurface} from '../dist/water.js';

test('static batching preserves transformed triangles across indexed and ordinary meshes',()=>{
 const scene=new THREE.Scene(),material=new THREE.MeshStandardMaterial();
 const geometry=new THREE.BoxGeometry(2,3,4);
 const parts=[geometry,geometry.toNonIndexed(),geometry];
 const expected={position:[],normal:[],uv:[]};
 for(const [i,g] of parts.entries()){
  const mesh=new THREE.Mesh(g,material);
  mesh.position.set(1,i,-i);
  mesh.rotation.set(.2*i,.4,.3);
  mesh.scale.set(2,1,3);
  scene.add(mesh);
  mesh.updateMatrixWorld();
  const reference=(g.index?g.toNonIndexed():g.clone()).applyMatrix4(mesh.matrixWorld);
  for(const key in expected)expected[key].push(...reference.attributes[key].array);
 }
 mergeStatic(scene);
 assert.equal(scene.children.length,1);
 const combined=scene.children[0].geometry;
 assert.ok(combined.attributes.position.count<combined.index.count);
 const expanded=combined.toNonIndexed();
 for(const key in expected)assert.deepEqual(expanded.attributes[key].array,new Float32Array(expected[key]));
});

test('large batches retain indices beyond the 16-bit range',()=>{
 const scene=new THREE.Scene(),material=new THREE.MeshStandardMaterial();
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(65535*3),3));
 g.setIndex([0,1,2]);
 scene.add(new THREE.Mesh(g,material),new THREE.Mesh(new THREE.PlaneGeometry(),material));
 mergeStatic(scene);
 const indices=scene.children[0].geometry.index.array;
 assert.ok(indices instanceof Uint32Array);
 assert.deepEqual([...indices],[0,1,2,65535,65537,65536,65537,65538,65536]);
});

test('reflections skip empty areas of a canal bounding box and resume at a visible section',()=>{
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(55,1,.1,500);
 const geometry=new THREE.BufferGeometry(),vertices=[];
 // Four patches beside and behind the camera, with a gap in front of it.
 for(const [x,z] of [[-30,-5],[-30,5],[30,5],[30,-5]]){
  for(let i=0;i<8;i++)vertices.push(x,0,z,x+1,0,z,x,0,z+1);
 }
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
 geometry.setIndex(Array.from({length:vertices.length/3},(_,i)=>i));
 const canal=createWaterSurface(geometry,{height:0});
 scene.add(canal);scene.updateMatrixWorld();
 const water=createWaterSystem([canal]);
 let renders=0;
 const renderer={
  xr:{enabled:false},shadowMap:{autoUpdate:true},autoClear:false,
  getRenderTarget(){return null},getViewport:v=>v,getScissor:v=>v,getScissorTest:()=>false,
  setRenderTarget(){},setViewport(){},setScissor(){},setScissorTest(){},
  render(){assert.equal(canal.visible,false);assert.equal(this.autoClear,true);renders++}
 };
 camera.position.set(0,2,0);camera.lookAt(0,0,-4);
 camera.updateMatrixWorld();
 const frustum=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 assert.equal(frustum.intersectsBox(new THREE.Box3().setFromObject(canal)),true);
 water.render(renderer,scene,camera);
 assert.equal(renders,0);
 camera.lookAt(30,0,-5);
 water.render(renderer,scene,camera);
 assert.equal(renders,1);
 assert.equal(canal.visible,true);
 assert.equal(renderer.autoClear,false);
 assert.equal(renderer.shadowMap.autoUpdate,true);
 water.dispose();
});

test('flat-ground shortcut retains full boot sampling on slopes and bridge approaches',()=>{
 for(const b of BRIDGES){
  assert.equal(isFlatGround(b.x+b.halfWidth+.3,b.z,.6),false);
  assert.equal(isFlatGround(b.x,b.z-b.halfLength-.3,.6),false);
 }
 assert.equal(isFlatGround(HILL_START-.2,0,.5),false);
 assert.equal(isFlatGround(0,0,.5),true);
 const hills=createOuterHills();
 const elevation=(x,z)=>Math.max(bridgeElevation(x,z),hills.elevation(x,z));
 const reference=buildCrowd(new THREE.Scene(),{elevation});
 let probes=0;
 const crowd=buildCrowd(new THREE.Scene(),{isFlatGround,elevation(x,z){probes++;return elevation(x,z);}});
 for(const t of [0,3.45,17,73,221,991]){
  probes=0;
  const player={x:0,z:115};
  reference.update(t,1/60,player);
  crowd.update(t,1/60,player);
  assert.ok(probes>0&&probes<crowd.count*9);
  for(const [i,mesh] of crowd.group.children.entries()){
   assert.deepEqual(mesh.instanceMatrix.array,reference.group.children[i].instanceMatrix.array,mesh.name);
  }
 }
});

test('all moving crowd parts stay inside the culling bounds without changing depth sort centres',()=>{
 const crowd=buildCrowd(new THREE.Scene());
 const meshes=crowd.group.children;
 const centers=meshes.map(m=>{m.computeBoundingSphere();return m.boundingSphere.center.clone();});
 const matrix=new THREE.Matrix4(),part=new THREE.Sphere();
 for(const t of [1,30,78,320]){
  crowd.update(t);
  for(const [i,m] of meshes.entries()){
   assert.ok(m.frustumCulled);
   assert.deepEqual(m.boundingSphere.center,centers[i]);
   for(let j=0;j<m.count;j++){
    m.getMatrixAt(j,matrix);
    part.copy(m.geometry.boundingSphere).applyMatrix4(matrix);
    assert.ok(part.center.distanceTo(centers[i])+part.radius<=m.boundingSphere.radius,m.name);
   }
  }
 }
});
