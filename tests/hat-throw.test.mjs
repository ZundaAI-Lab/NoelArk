import test from 'node:test';
import assert from 'node:assert/strict';
import {featherHat} from '../dist/hat-throw-game.js';
import {HAT_LEVELS,HAT_DRAG_RADIANS,hatDuration,hatRailPosition,hatBeamContact,hatCanLand,createHatFlight,advanceHatFlight} from '../dist/hat-throw-models.js';

const plans=[[[0,Math.PI/2],[2.4,0]],[[0,Math.PI/2],[2.7,0]],[[0,0],[2.1,Math.PI/2],[4.3,0]]];
function fly(index,plan=plans[index],dt=1/60,offset=0){
 const level=HAT_LEVELS[index],state=createHatFlight(level);state.phase='flying';let action=0;
 while(state.phase==='flying'){
  if(action<plan.length&&state.time>=plan[action][0]-1e-9)state.targetAngle=plan[action++][1]+offset;
  const next=plan[action]?.[0]??Infinity;advanceHatFlight(state,level,Math.min(dt,Math.max(1e-8,next-state.time)));
 }
 return state;
}
function harness(){
 const events=new Map(),translations=[],rotations=[],results=[];let loop,cleanup;const q=new Proxy({translate:(x,y)=>translations.push({x,y}),rotate:a=>rotations.push(a)},{get:(o,k)=>k in o?o[k]:()=>{}});
 featherHat({canvas:()=>({canvas:{setPointerCapture(){}},ctx:q,point:e=>e}),listen:(_,name,fn)=>events.set(name,fn),loop:fn=>loop=fn,onCleanup:fn=>cleanup=fn,tone(){},finish:score=>results.push(score),button(){assert.fail('No new button')},iconButton(){assert.fail('No new button')}});
 const h={translations,rotations,results,send(name,x=330,y=320,id=7){events.get(name)?.({x,y,pointerId:id,preventDefault(){}});},frame(dt){translations.length=0;rotations.length=0;loop(dt);},tick(seconds,dt=1/60){let remaining=seconds;while(remaining>1e-9){const step=Math.min(dt,remaining);h.frame(step);remaining-=step;}},drag(dx,id=7){h.send('pointerdown',230,320,id);h.send('pointermove',230+dx,320,id);h.send('pointerup',230+dx,320,id);},cleanup:()=>cleanup()};return h;
}

test('routes remain visible and continuous; pressing starts travel instead of choosing a projectile velocity',()=>{
 for(const level of HAT_LEVELS){
  assert.ok(hatDuration(level)>=5&&hatDuration(level)<=7);
  let elapsed=0;for(const segment of level.segments){const p=hatRailPosition(level,elapsed);assert.ok(Math.hypot(p.x-segment.points[0][0],p.y-segment.points[0][1])<1e-8);elapsed+=segment.duration;}
  const duration=hatDuration(level),p=hatRailPosition(level,duration);assert.ok(Math.hypot(p.x-level.head.x,p.y-(level.head.y-16))<1e-8);
 }
 const h=harness();h.tick(20);assert.deepEqual(h.translations[0],{x:150,y:310});assert.deepEqual(h.results,[]);
 h.send('pointerdown',600,330);h.frame(.3);assert.ok(h.translations[0].y<310);assert.equal(h.translations[0].x,150);
});

test('the rigid brim and crown fit different physical apertures, not a prescribed gate angle',()=>{
 // A vertical brim passes a 78px-wide horizontal beam; flat brim overlaps it.
 const a=HAT_LEVELS[0].beams;assert.equal(hatBeamContact({x:150,y:185},0,a)>=0,true);assert.equal(hatBeamContact({x:150,y:185},Math.PI/2,a),-1);
 // Sideways travel has the opposite requirement: vertical brim is too tall.
 const b=HAT_LEVELS[1].beams.slice(2);assert.equal(hatBeamContact({x:360,y:130},0,b),-1);assert.ok(hatBeamContact({x:360,y:130},Math.PI/2,b)>=0);
 // Being at the right angle does not excuse physically overlapping a frame.
 assert.ok(hatBeamContact({x:115,y:201},Math.PI/2,a)>=0);
 assert.equal(hatCanLand(0),true);assert.equal(hatCanLand(Math.PI),false);assert.equal(hatCanLand(Math.PI/2),false);
});

test('all stages require in-flight changes and accept a broad neighborhood of orientations',()=>{
 for(let i=0;i<3;i++){
  assert.equal(fly(i,[[0,HAT_LEVELS[i].initialAngle]]).phase,'miss');
  for(const degrees of[-25,-20,-10,0,10,20,25])assert.equal(fly(i,plans[i],1/60,degrees*Math.PI/180).phase,'landed',`stage ${i}, offset ${degrees}`);
 }
 // A sideways brim can clear the first frame, but cannot be worn sideways.
 assert.equal(fly(0,[[0,Math.PI/2]]).impact.reason,'head');assert.equal(fly(0,[[0,Math.PI/2]]).phase,'miss');
});

test('broad timing windows allow players to change orientation after each frame',()=>{
 for(const time of[2.1,2.3,2.5,2.7,2.9])assert.equal(fly(0,[[0,Math.PI/2],[time,0]]).phase,'landed');
 for(const time of[2.3,2.5,2.7,2.9,3.1])assert.equal(fly(1,[[0,Math.PI/2],[time,0]]).phase,'landed');
});

test('slow frames preserve outcomes and sweeping a turn cannot teleport through a beam',()=>{
 for(let i=0;i<3;i++)for(const dt of[1/120,1/30,.2,.5])assert.equal(fly(i,plans[i],dt).phase,'landed');
 const level={initialAngle:0,head:{x:600,y:300},beams:[{x:332,y:224,w:4,h:4}],segments:[{duration:1,points:[[300,200],[300,200],[300,200],[300,200]]}]};
 assert.equal(hatBeamContact({x:300,y:200},0,level.beams),-1);assert.equal(hatBeamContact({x:300,y:200},Math.PI/2,level.beams),-1);
 for(const dt of[1/60,.5]){const s=createHatFlight(level);s.phase='flying';s.targetAngle=Math.PI/2;while(s.phase==='flying')advanceHatFlight(s,level,dt);assert.equal(s.phase,'miss');assert.equal(s.impact.reason,'beam');assert.ok(s.time<.2);}
});

test('release retains orientation, regrabbing works anywhere, and all stages finish via actual events',()=>{
 for(const dt of[1/60,.2]){
  const h=harness();
  for(let i=0;i<3;i++){
   let previous=0,angle=HAT_LEVELS[i].initialAngle;
   for(const [time,next]of plans[i]){h.tick(time-previous,dt);h.drag((next-angle)/HAT_DRAG_RADIANS);previous=time;angle=next;}
   h.tick(hatDuration(HAT_LEVELS[i])-previous+1,dt);
  }
  assert.deepEqual(h.results,[100]);h.tick(10,dt);assert.deepEqual(h.results,[100]);
 }
});

test('pointer cancellation freezes orientation and stale pointers cannot keep steering',()=>{
 const h=harness();h.send('pointerdown',200,320);h.send('pointermove',380,320);h.frame(.1);const angle=h.rotations[0];
 h.send('pointercancel',380,320);h.send('pointermove',600,320);h.send('pointerup',600,320);h.frame(.1);assert.equal(h.rotations[0],angle);
 h.send('pointerdown',200,320,8);h.send('pointermove',380,320,9);h.frame(.1);assert.equal(h.rotations[0],angle);h.send('lostpointercapture',200,320,8);
 h.tick(3);assert.deepEqual(h.results,[]);h.cleanup();h.tick(10);assert.deepEqual(h.results,[]);
});

test('misses return to a waiting state and do not erase completed stages',()=>{
 const h=harness();h.drag(180);h.tick(2.4);h.drag(-180);h.tick(5);
 assert.deepEqual(h.translations[0],{x:145,y:315});h.send('pointerdown',400,320);h.send('pointerup',400,320);h.tick(4);
 // The second stage retries itself, rather than losing the first hat.
 assert.deepEqual(h.translations.at(-2),{x:145,y:315});assert.deepEqual(h.results,[]);h.tick(20);assert.deepEqual(h.translations.at(-2),{x:145,y:315});
});
