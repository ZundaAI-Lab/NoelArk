import test from 'node:test';
import assert from 'node:assert/strict';
import {THREE} from '../dist/kit.js';
import {createStarSky,STAR_COUNTS} from '../dist/star-sky.js';

test('high quality adds a dense galactic sky and low quality releases its drawing cost',()=>{
 const scene=new THREE.Scene(),sky=createStarSky(scene),[background,stars]=sky.root.children;
 assert.equal(sky.inspect().stars,22000);assert.equal(sky.inspect().drawCalls,2);
 assert.equal(background.visible,true);assert.equal(sky.inspect().lights,0);
 const geometry=stars.geometry,material=stars.material,positions=geometry.attributes.position.array;
 sky.update(12.5);assert.equal(material.uniforms.time.value,12.5);
 for(let i=0;i<20;i++){
  sky.setQuality(false);assert.equal(background.visible,false);assert.equal(geometry.drawRange.count,1800);assert.equal(sky.inspect().drawCalls,1);
  sky.setQuality(true);assert.equal(background.visible,true);assert.equal(geometry.drawRange.count,22000);
 }
 assert.equal(stars.geometry,geometry);assert.equal(stars.material,material);assert.equal(stars.geometry.attributes.position.array,positions);
 assert.equal(sky.root.children.length,2);sky.dispose();
});

test('stars have deterministic celestial directions, varied brightness and no camera-position parallax',()=>{
 const sky=createStarSky(new THREE.Scene()),copy=createStarSky(new THREE.Scene()),stars=sky.root.children[1];
 const p=stars.geometry.attributes.position,a=stars.geometry.attributes.appearance;
 assert.deepEqual(p.array,copy.root.children[1].geometry.attributes.position.array);
 let bright=0,minSize=Infinity,maxSize=0;
 for(let i=0;i<STAR_COUNTS.high;i++){
  assert.ok(Math.abs(Math.hypot(p.getX(i),p.getY(i),p.getZ(i))-1)<1e-6);
  assert.ok(p.getY(i)>=0);assert.ok(Number.isFinite(a.getX(i)+a.getY(i)+a.getZ(i)));
  bright+=a.getW(i);minSize=Math.min(minSize,a.getX(i));maxSize=Math.max(maxSize,a.getX(i));
 }
 assert.ok(bright>60&&bright<200);assert.ok(maxSize/minSize>10);
 for(const object of sky.root.children){assert.equal(object.material.depthWrite,false);assert.equal(object.material.depthTest,true);assert.equal(object.frustumCulled,false);assert.match(object.material.vertexShader,/mat3\(viewMatrix\)/);}
 assert.ok(sky.root.children[0].renderOrder<stars.renderOrder);
 sky.dispose();copy.dispose();
});

test('disposing the sky releases both geometries, both materials and the noise texture once',()=>{
 const scene=new THREE.Scene(),sky=createStarSky(scene);let released=0;
 for(const o of sky.root.children){o.geometry.addEventListener('dispose',()=>released++);o.material.addEventListener('dispose',()=>released++);}
 sky.root.children[0].material.uniforms.grain.value.addEventListener('dispose',()=>released++);
 sky.dispose();sky.dispose();sky.update(99);sky.setQuality(true);
 assert.equal(released,5);assert.equal(scene.children.length,0);assert.equal(sky.inspect().stars,0);
});
