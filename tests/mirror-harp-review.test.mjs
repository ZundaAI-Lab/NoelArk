import test from 'node:test';
import assert from 'node:assert/strict';
import {mirrorMaze,harpTuning} from '../dist/harsh-games-2.js';
import {mirrorCenters,mirrorSource,mirrorReceiver,mirrorObstacles,mirrorSolution,traceMirrors,harpWaveforms} from '../dist/review-mirror-harp-models.js';

function harness(start){
 const events=new Map(),texts=[],buttons=[],strokes=[],rectangles=[];let frame,time=0,result=null,path=[];
 const q=new Proxy({beginPath:()=>path=[],moveTo:(x,y)=>path.push([x,y]),lineTo:(x,y)=>path.push([x,y]),stroke:()=>strokes.push([...path]),fillRect:(...args)=>rectangles.push(args),fillText:s=>texts.push(String(s))},{get:(o,k)=>k in o?o[k]:()=>{}});
 const canvas={style:{},setPointerCapture(){}};
 const api={canvas:()=>({canvas,ctx:q,point:e=>({x:e.x,y:e.y})}),listen:(el,name,fn)=>{const handlers=events.get(name)||[];handlers.push(fn);events.set(name,handlers);},onCleanup(){},tone(){},status(){},loop:fn=>frame=fn,finish:(score,detail)=>result={score,detail},iconButton:(label,glyph,fn)=>{const button={label,fn,disabled:false};buttons.push(button);return button;}};
 start(api);
 return{buttons,texts,strokes,rectangles,get result(){return result;},event(name,x,y){for(const fn of events.get(name)||[])fn({x,y,pointerId:1,preventDefault(){}});},tick(seconds=.05){for(let elapsed=0;elapsed<seconds-1e-8;elapsed+=.05){time+=.05;texts.length=0;strokes.length=0;rectangles.length=0;frame(.05,time);}}};
}

test('mirror chamber folds left around the baffles before reaching the receiver',()=>{
 const ray=traceMirrors(mirrorSolution);
 assert.equal(ray.success,true);assert.deepEqual(ray.hits,[0,1,2]);
 assert.ok(ray.path[2][0]<ray.path[1][0]);assert.ok(ray.path[3][0]>ray.path[2][0]);
 assert.ok(Math.abs(ray.path.at(-1)[1]-mirrorReceiver.y)<1e-8);
 assert.equal(traceMirrors([.2,-.48,.9]).success,false);
});

test('aiming the first mirror directly at the receiver is visibly stopped by stone',()=>{
 const a=[...mirrorSolution],first=mirrorCenters[0];
 a[0]=Math.atan2(mirrorReceiver.y-first[1],mirrorReceiver.x-first[0])/2;
 const ray=traceMirrors(a);
 assert.deepEqual(ray.hits,[0]);assert.equal(ray.success,false);
 assert.equal(ray.path.at(-1)[0],mirrorObstacles[1][0]);
 // The exact angle that exposed the previous visible-arrival / hidden-failure bug is also blocked.
 a[0]=.26557114270477533;assert.ok(traceMirrors(a).path.at(-1)[0]<640);
});

test('baffles cover the entire angular cones, including all mirror tips and the full receiver',()=>{
 const [a,b,c]=mirrorCenters,[near,far]=mirrorObstacles,radius=46;
 const diskShadow=(observer,center,x)=>{
  const dx=center[0]-observer[0],dy=center[1]-observer[1],angle=Math.atan2(dy,dx),spread=Math.asin(radius/Math.hypot(dx,dy));
  return[angle-spread,angle+spread].map(t=>observer[1]+(x-observer[0])*Math.tan(t));
 };
 const covered=(ys,wall)=>ys.every(y=>y>wall[1]&&y<wall[1]+wall[3]);
 // The horizontal source can only hit A, always at its centre. Missing it hits the far baffle.
 assert.equal(a[1],mirrorSource[1]);assert.ok([b,c].every(p=>Math.abs(p[1]-mirrorSource[1])>radius));
 assert.ok(covered([mirrorSource[1]],far));
 // Every segment A→C intersects the near baffle, regardless of C's rotation or hit position.
 assert.ok(covered(diskShadow(a,c,near[0]),near));
 // Every A→receiver and B→receiver segment hits the far baffle. For a fixed B point,
 // intersection height is affine in receiver height, so its two ends bound the whole aperture.
 for(const y of [mirrorReceiver.y-mirrorReceiver.halfHeight,mirrorReceiver.y+mirrorReceiver.halfHeight]){
  assert.ok(covered(diskShadow([mirrorReceiver.x,y],b,far[0]),far));
  assert.ok(covered([a[1]+(y-a[1])*(far[0]-a[0])/(mirrorReceiver.x-a[0])],far));
 }
});

test('full-angle sweeps find no one/two-reflection arrival and visible receiver arrival always succeeds',()=>{
 const reaches=ray=>Math.abs(ray.path.at(-1)[0]-mirrorReceiver.x)<1e-7&&Math.abs(ray.path.at(-1)[1]-mirrorReceiver.y)<=mirrorReceiver.halfHeight;
 for(const second of [1,2])for(let i=0;i<360;i++)for(let j=0;j<360;j++){
  // Removing the unused mirror also prevents it from masking a potential shortcut.
  const angles=[];angles[0]=i*Math.PI/360;angles[second]=j*Math.PI/360;
  const ray=traceMirrors(angles);
  if(ray.hits.length<=2)assert.equal(reaches(ray),false);
  assert.equal(ray.success,reaches(ray));
 }
 for(let i=-12;i<=12;i++){
  const ray=traceMirrors(mirrorSolution.map((a,j)=>a+(j===0?i*.001:0)));
  assert.equal(ray.success,reaches(ray));
 }
});

test('the longer mirror route remains usable without exact mathematical angles',()=>{
 // Preserve at least the previous chamber's useful tolerance at each control.
 for(const [i,offsets]of [[0,[-.012,.015]],[1,[-.019,.017]],[2,[-.039,.045]]])for(const offset of offsets){
  const angles=[...mirrorSolution];angles[i]+=offset;
  assert.equal(traceMirrors(angles).success,true,`mirror ${i}, offset ${offset}`);
 }
 // Input is still a continuous rotation, not a discrete orientation or a hidden solution snap.
 const a=traceMirrors(mirrorSolution).path,b=traceMirrors(mirrorSolution.map((v,i)=>v+(i===1?.004:0))).path;
 assert.notDeepEqual(a,b);
});

test('mirror puzzle completes with the existing gold-handle drag and no new buttons',()=>{
 const h=harness(mirrorMaze),initial=[.2,-.48,.9];assert.equal(h.buttons.length,0);
 h.tick();assert.ok(h.rectangles.some(([x,y,w,height])=>x===mirrorReceiver.x&&y===mirrorReceiver.y-mirrorReceiver.halfHeight&&w===15&&height===mirrorReceiver.halfHeight*2),'visible receiver starts at its actual collision plane');
 for(let i=0;i<3;i++){
  const [x,y]=mirrorCenters[i],a=initial[i],z=mirrorSolution[i];
  h.event('pointerdown',x+Math.cos(a)*46,y+Math.sin(a)*46);
  h.event('pointermove',x+Math.cos(z)*46,y+Math.sin(z)*46);
  h.event('pointerup',x+Math.cos(z)*46,y+Math.sin(z)*46);
 }
 h.tick(1.2);assert.equal(h.result?.score,100);
});

test('harp reference and current trace share scale and phase, matching at zero beat',()=>{
 for(const time of [0,.3,8]){
  const tuned=harpWaveforms(0,time),detuned=harpWaveforms(9,time);
  assert.deepEqual(tuned.reference,detuned.reference);
  assert.ok(tuned.current.every(([x,y],i)=>x===tuned.reference[i][0]&&Math.abs(y-tuned.reference[i][1]-44)<1e-10));
  assert.ok(detuned.current.some(([,y],i)=>Math.abs(y-detuned.reference[i][1]-44)>10));
 }
});

test('harp shows both traces immediately, preserves idle timing and original peg tuning',()=>{
 const h=harness(harpTuning);h.tick(3);
 assert.ok(h.texts.includes('見本'));assert.ok(h.texts.includes('弦'));assert.ok(h.texts.includes('45 s'));
 const traces=h.strokes.filter(path=>path.length===121);assert.equal(traces.length,2);
 // Comparison lives below the instrument, leaving its strings and completion ticks visible.
 assert.ok(traces.every(path=>path.every(([,y])=>y>280&&y<372)));
 assert.equal(h.buttons.length,1);assert.equal(h.result,null);
 // Pressing where the removed lower scale used to be cannot change a peg or start the clock.
 h.event('pointerdown',330,330);h.event('pointermove',90,330);h.event('pointerup',90,330);h.tick(2);
 assert.ok(h.texts.includes('45 s'));
 for(const [i,cents]of [-78,62,-53].entries()){
  const x=180+i*150,y=110+cents/1.5;
  h.event('pointerdown',x,110);h.event('pointermove',x,y);h.event('pointerup',x,y);h.tick(1.3);
 }
 assert.equal(h.result?.score,100);
});
