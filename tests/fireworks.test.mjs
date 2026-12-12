import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as THREE from '../dist/vendor/three.module.js';
import * as score from '../dist/firework-score.js';

const source=name=>fs.readFileSync(new URL(`../dist/${name}.js`,import.meta.url),'utf8');
const withoutImports=text=>text.replace(/^import .*;\r?\n/gm,'').replace(/export /g,'');
function harness(){
  const document={hidden:false};
  const factory=vm.runInNewContext(withoutImports(source('milestone-fireworks'))+';createMilestoneFireworks',{THREE,...score,document});
  const scene=new THREE.Scene(),sounds=[],part=factory(scene,{audio:{firework:(...args)=>sounds.push(args)}});
  const camera=new THREE.PerspectiveCamera();camera.position.set(0,30,160);
  const step=(seconds,context={})=>{for(let n=0;n<Math.ceil(seconds/.05);n++)part.update(n*.05,.05,{camera,outdoors:true,audible:true,...context});};
  return {scene,part,sounds,document,step,camera};
}

test('80 gifts lazily unlock fireworks; reset relocks and 82 keeps them enabled',()=>{
  const created=[],parts=[];
  const names=['Bands','Boats','Gondola','Aurora','Festival','TreeLights','NeonArt','Fireworks'];
  const factories=Object.fromEntries(names.map(name=>['createMilestone'+name,()=>{
    const part={enabled:false,setQuality(){},setEnabled(v){this.enabled=v;},dispose(){},inspect(){return {};}};
    created.push(name);parts.push(part);return part;
  }]));
  const factory=vm.runInNewContext(withoutImports(source('gift-milestones'))+';createGiftMilestones',{...factories});
  const milestones=factory({scene:{}});
  milestones.setCount(79);assert.equal(created.includes('Fireworks'),false);
  milestones.setCount(80);assert.equal(milestones.isEnabled('fireworks'),true);
  milestones.setCount(82);assert.equal(created.filter(n=>n==='Fireworks').length,1);
  milestones.setCount(0);assert.equal(parts.at(-1).enabled,false);
  milestones.setCount(80);assert.equal(parts.at(-1).enabled,true);
});

test('six timed acts cover every shape, repeat, and never replay a suspended-tab backlog',()=>{
  const show=score.createFireworkScore(()=>.5),shots=[],times=[];
  for(let i=0;i<6000;i++){const next=show.advance(.05);if(next.length){times.push(i*.05);shots.push(...next);}}
  assert.deepEqual([...new Set(shots.map(s=>s.pattern))].sort(),[...score.FIREWORK_PATTERNS].sort());
  assert.ok(shots.length>=75&&shots.length<=120);
  assert.ok(times.some((t,i)=>i&&t-times[i-1]>10));
  show.reset();assert.equal(show.advance(3600).length,0);assert.equal(show.inspect().time,.1);
  assert.equal(show.advance(NaN).length,0);assert.equal(show.advance(-1).length,0);
});

test('all seven shapes have finite, deterministic trajectories and lower-density equivalents',()=>{
  for(const shape of score.FIREWORK_PATTERNS){
    const stars=score.createBurstStars(shape,42),low=score.createBurstStars(shape,42,false);
    assert.equal(stars.length,240);assert.equal(low.length,112);
    assert.deepEqual(stars,score.createBurstStars(shape,42));
    for(const s of [...stars,...low]){
      assert.ok([...s.velocity,...s.origin,s.life,s.delay,s.drag,s.gravity,s.size].every(Number.isFinite));
      assert.ok(s.life>0&&s.life<7&&s.drag>0);
    }
  }
  const split=score.createBurstStars('crossette',1);
  assert.ok(split.some(s=>s.delay>1&&Math.hypot(...s.origin)>20));
  assert.throws(()=>score.createBurstStars('unknown',1),RangeError);
});

test('every act changes direction on schedule without changing direction during a volley',()=>{
  const show=score.createFireworkScore(()=>.5),acts=[];
  for(let i=0;i<24000;i++)for(const shot of show.advance(.05)){
    const time=show.inspect().time;
    if(shot.direction!==acts.at(-1)?.direction)acts.push({time,direction:shot.direction,bearing:shot.bearing});
    assert.equal(shot.direction,acts.at(-1).direction);
  }
  assert.ok(acts.length>30);
  for(let i=0;i<acts.length;i++){
    assert.equal(acts[i].direction,score.FIREWORK_SECTORS[i%5].id);
    if(i){assert.notEqual(acts[i].direction,acts[i-1].direction);assert.ok(Math.abs(acts[i].time-acts[i-1].time-20)<.1);}
  }
  show.reset();assert.equal(show.inspect().direction,null);
});

test('every complete act launches 5–8 shots and starts recur within 16–24 seconds',()=>{
  for(const randomValue of [0,.5,.999999]){
    const show=score.createFireworkScore(()=>randomValue),acts=[];
    for(let i=0;i<12000;i++)for(const shot of show.advance(.05)){
      const time=show.inspect().time;
      if(shot.direction!==acts.at(-1)?.direction)acts.push({time,direction:shot.direction,count:0});
      acts.at(-1).count++;
    }
    assert.ok(acts.length>24);
    const complete=acts.slice(0,-1);
    assert.deepEqual([...new Set(complete.map(a=>a.count))].sort(),[5,6,7,8]);
    for(const act of complete)assert.ok(act.count>=5&&act.count<=8);
    for(let i=1;i<acts.length;i++){
      const interval=acts[i].time-acts[i-1].time;
      assert.ok(interval>=15.95&&interval<=24.05);
      assert.ok(Math.abs(interval-(16+randomValue*8))<.051);
    }
  }
});

test('all acts spread outside the crown at the existing altitude and avoid the northern aurora',()=>{
  // Cover all 30 combinations of score and arrangement, placement extremes,
  // and the actual drag/gravity trajectories used by the vertex shader.
  for(const random of [()=>0,()=>.999999]){
    const show=score.createFireworkScore(random);
    for(let i=0;i<25000;i++)for(const shot of show.advance(.05)){
      assert.ok(Math.hypot(shot.x,shot.z)>=58&&Math.hypot(shot.x,shot.z)<84);
      assert.ok(shot.z>0,'burst stays away from the northern aurora');
      assert.ok(shot.y>=160&&shot.y<=190);
      for(const star of score.createBurstStars(shot.pattern,shot.seed))for(let n=0;n<=20;n++){
          const t=star.life*n/20,travel=(1-Math.exp(-star.drag*t))/star.drag;
          const y=shot.y+star.origin[1]+star.velocity[1]*travel-.5*star.gravity*t*t;
          assert.ok(Number.isFinite(y));
        }
    }
  }
  const h=harness();h.part.setEnabled(true);h.step(6);
  for(const object of h.part.root.children){
    const fade=object.material.uniforms.crownFade.value;
    assert.ok(fade.x>126.3&&fade.y>fade.x&&fade.y<160);
    assert.match(object.material.vertexShader,/if\(rocket<\.5\)vAlpha\*=smoothstep\(crownFade\.x,crownFade\.y,\(modelMatrix\*vec4\(p,1\.0\)\)\.y\)/);
  }
  h.part.dispose();
});

test('rockets fan outward from the tree center and flat shapes face their viewing position',()=>{
  const h=harness();h.part.setEnabled(true);const directions=new Set();
  const checkedShapes=new Set();
  for(let i=0;i<4000;i++){
    h.step(.05);
    for(const object of h.part.root.children){
      const {target,launchPoint,rocket}=object.material.uniforms;
      const radius=Math.hypot(target.value.x,target.value.z);
      assert.ok(radius>=58&&radius<84);
      assert.deepEqual(launchPoint.value.toArray(),[0,1.5,0]);
      assert.match(object.material.vertexShader,/float outward=smoothstep\(0\.0,1\.0,f\)/);
      assert.match(object.material.vertexShader,/p=mix\(launchPoint,target,vec3\(outward,1\.0-pow\(1\.0-f,1\.55\),outward\)\)/);
      let previousRadius=0,previousHeight=1.5;
      for(let n=0;n<=40;n++){
        const f=n/40,outward=f*f*(3-2*f),height=1.5+(target.value.y-1.5)*(1-Math.pow(1-f,1.55));
        const distance=radius*outward;
        assert.ok(distance>=previousRadius&&distance<=radius,'rocket must only travel outward');
        assert.ok(height>=previousHeight&&height<=target.value.y,'rocket must rise to its burst');
        previousRadius=distance;previousHeight=height;
      }
      assert.equal(previousRadius,radius);assert.equal(previousHeight,target.value.y);
      if(rocket.value===0){
        directions.add(h.part.inspect().direction);
        assert.deepEqual(object.position.toArray(),target.value.toArray());
        if(['heart','rings','crossette'].includes(h.part.inspect().lastPattern)){
          // Check the most recently opened object; older shells can have a
          // different motif and intentionally retain their original heading.
          if(object===h.part.root.children.at(-1)){
            checkedShapes.add(h.part.inspect().lastPattern);
            const towardViewer=h.camera.position.clone().sub(object.position).setY(0).normalize();
            const normal=new THREE.Vector3(0,0,1).applyEuler(object.rotation);
            assert.ok(towardViewer.dot(normal)>.999);
          }
        }
      }else assert.equal(object.rotation.y,0);
    }
  }
  assert.equal(directions.size,5);assert.equal(checkedShapes.size,3);h.part.dispose();
});

test('indoor and hidden views pause the show, muted contexts never request audio',()=>{
  const h=harness();h.part.setEnabled(true);
  h.step(20,{outdoors:false});assert.equal(h.part.inspect().launches,0);assert.equal(h.part.root.visible,false);
  h.document.hidden=true;h.step(20);assert.equal(h.part.inspect().launches,0);
  h.document.hidden=false;h.step(7,{audible:false});assert.ok(h.part.inspect().bursts>0);assert.equal(h.sounds.length,0);
  h.step(5);assert.ok(h.sounds.length>0);
});

test('long-running display stays bounded; relock and dispose release every GPU resource',()=>{
  const h=harness();h.part.setEnabled(true);
  let maximum=0,disposedGeometry=0,disposedMaterial=0;
  const seen=new Set();
  for(let i=0;i<12000;i++){
    h.step(.05);
    const state=h.part.inspect();maximum=Math.max(maximum,state.activeShells);
    assert.ok(state.activeShells<=score.FIREWORK_LIMITS.shells);
    assert.ok(state.vertices<=score.FIREWORK_LIMITS.shells*241*score.FIREWORK_LIMITS.highTrail);
    const rockets=h.part.root.children.filter(o=>o.material.uniforms.rocket.value===1).length;
    assert.equal(state.launches,state.bursts+rockets,'A scheduled shot was dropped');
    for(const object of h.part.root.children)if(!seen.has(object)){
      seen.add(object);object.geometry.addEventListener('dispose',()=>disposedGeometry++);
      object.material.addEventListener('dispose',()=>disposedMaterial++);
    }
  }
  assert.ok(maximum>=3);assert.ok(h.part.inspect().bursts>60);
  h.part.setEnabled(false);assert.equal(h.part.root.children.length,0);
  assert.equal(disposedGeometry,seen.size);assert.equal(disposedMaterial,seen.size);
  h.part.setEnabled(true);h.part.setQuality(false);h.step(6);
  assert.ok(h.part.inspect().vertices>0);assert.ok(h.part.inspect().vertices<=113*score.FIREWORK_LIMITS.lowTrail*2);
  h.part.dispose();h.part.dispose();h.step(10);assert.equal(h.scene.children.length,0);
});
