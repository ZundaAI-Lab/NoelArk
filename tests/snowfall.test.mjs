import test from 'node:test';
import assert from 'node:assert/strict';
import {THREE,seeded} from '../dist/kit.js';
import {createSnowfall} from '../dist/snowfall.js';

test('falling snow uses one visible batch and keeps its buffers when switching quality',()=>{
 const scene=new THREE.Scene(),snow=createSnowfall(scene,seeded(1217));
 const visible=()=>scene.children.filter(o=>o.visible);
 const [flakes]=visible();
 assert.equal(visible().length,1);
 assert.ok(flakes.isPoints&&flakes.material.isShaderMaterial);
 assert.ok(flakes.material.transparent&&flakes.material.depthTest&&!flakes.material.depthWrite);
 assert.equal(flakes.frustumCulled,false);
 const positions=flakes.geometry.attributes.position,params=flakes.geometry.attributes.flake;
 assert.equal(params.count,positions.count);
 const layers=new Set(),speeds=new Set(),sizes=new Set();
 for(let i=0;i<params.count;i++){
  const span=params.getX(i);
  layers.add(span);sizes.add(params.getY(i));speeds.add(params.getZ(i));
  for(const x of [positions.getX(i),positions.getY(i),positions.getZ(i)])assert.ok(x>=0&&x<span);
  assert.ok(params.getZ(i)>0);
 }
 assert.equal(layers.size,3);
 assert.ok(speeds.size>100&&sizes.size>100);
 for(let i=0;i<5;i++){
  snow.setQuality(false);
  assert.equal(visible().length,1);
  const [simple]=visible();
  assert.ok(simple.material.isPointsMaterial);
  const low=simple.geometry.attributes.position;
  assert.equal(low.count,2800);
  const version=low.version;
  snow.update(i,.02);
  assert.equal(low.version,version+1);
  snow.setQuality(true);
  snow.update(i+.5,.02);
  assert.equal(visible().length,1);
  assert.equal(visible()[0],flakes);
  assert.equal(flakes.material.uniforms.time.value,i+.5);
  assert.equal(flakes.geometry.attributes.position,positions);
  assert.equal(positions.version,0);
  assert.equal(low.version,version+1);
 }
});

test('switching graphics quality while snow is off keeps both batches hidden and idle',()=>{
 const scene=new THREE.Scene(),snow=createSnowfall(scene,seeded(1217));
 const [flakes,simple]=scene.children;
 snow.update(4,.02);
 snow.setEnabled(false);
 for(const high of [false,true,false]){
  snow.setQuality(high);
  snow.update(5,.02);
  assert.equal(flakes.visible,false);
  assert.equal(simple.visible,false);
 }
 assert.equal(flakes.material.uniforms.time.value,4);
 assert.equal(simple.geometry.attributes.position.version,0);
 snow.setEnabled(true);
 assert.equal(simple.visible,true);
 assert.equal(flakes.visible,false);
 snow.setQuality(true);
 assert.equal(simple.visible,false);
 assert.equal(flakes.visible,true);
 snow.update(6,.02);
 assert.equal(flakes.material.uniforms.time.value,6);
});

test('flakes scale with the active viewport, including water reflection targets',()=>{
 const scene=new THREE.Scene();
 createSnowfall(scene,seeded(1217));
 const flakes=scene.children.find(o=>o.visible),camera=new THREE.PerspectiveCamera(57,16/9,.12,1800);
 const scale=height=>{
  flakes.onBeforeRender({getCurrentViewport:v=>v.set(0,0,960,height)},scene,camera);
  return flakes.material.uniforms.pixelScale.value;
 };
 assert.ok(scale(540)>0);
 assert.equal(scale(1080),2*scale(540));
 assert.equal(scale(384),2*scale(192));
});
