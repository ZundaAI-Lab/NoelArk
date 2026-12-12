import test from 'node:test';
import assert from 'node:assert/strict';
import {shadow,createShadowStart,SHADOW_TARGET,shadowSource} from '../dist/r4-shadow.js';
import {createPinballState,stepPinball,pinballFlipper,sweepPinballCapsule,reflectPinballContact,PINBALL_BALL_RADIUS,PINBALL_FLIPPER_RADIUS} from '../dist/r5-arcade-workshops.js';

function harness(start){
 const texts=[],results=[],events=new Map(),canvas={style:{},setPointerCapture(){}};let frame;
 const q=new Proxy({fillText:s=>texts.push(String(s))},{get:(o,k)=>k in o?o[k]:()=>{}});
 start({canvas:()=>({canvas,ctx:q,point:e=>e}),listen:(el,event,fn)=>{events.set(event,[...(events.get(event)||[]),fn]);},loop:fn=>frame=fn,finish:(...v)=>results.push(v)});
 return {texts,results,tick:dt=>frame(dt),event:(name,x,y)=>{for(const fn of events.get(name)||[])fn({x,y,pointerId:1,preventDefault(){}});},drag(a,b){this.event('pointerdown',...a);this.event('pointermove',...b);this.event('pointerup',...b);}};
}
function rng(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
test('shadow hides percentages even at a perfect match until camera input, and a retry resets that reveal',()=>{
 const random=rng(97),actors=createShadowStart(random),light=(random()-.5)*.5;createShadowStart(rng(98));
 const saved=Math.random;let h;try{Math.random=rng(97);h=harness(shadow);}finally{Math.random=saved;}
 const source=shadowSource(light);h.drag([source.x,source.y],[330,source.y]);
 for(const a of actors)h.drag([a.x+Math.cos(a.a)*35,a.y+Math.sin(a.a)*35],[a.x+35,a.y]);
 for(const i of [0,1,2].sort((i,j)=>Math.abs(actors[i].x-330)-Math.abs(actors[j].x-330)))h.drag([actors[i].x,actors[i].y],[SHADOW_TARGET[i].x,SHADOW_TARGET[i].y]);
 h.tick(3);assert.equal(h.results.length,0);assert.ok(!h.texts.some(s=>s.includes('%')));
 h.event('pointerdown',601,354);assert.deepEqual(h.results,[[100,'']]);assert.ok(h.texts.includes('100%'));
 h.event('pointerdown',601,354);h.tick(5);assert.equal(h.results.length,1);
 const retry=harness(shadow);retry.tick(3);assert.equal(retry.results.length,0);assert.ok(!retry.texts.some(s=>s.includes('%')));
 retry.event('pointerdown',601,354);assert.equal(retry.results.length,1);assert.ok(retry.texts.includes(retry.results[0][0]+'%'));
});

const state=ball=>{const s=createPinballState();s.ball={...ball};s.saveUntil=-1;return s;};
test('pinball contact matches the visible bar width instead of a thin or temporarily enlarged hit box',()=>{
 assert.equal(PINBALL_BALL_RADIUS,9);assert.equal(PINBALL_FLIPPER_RADIUS,6.5);
 const touch=state({x:280,y:329,vx:0,vy:100});stepPinball(touch,.0001,[0,0]);assert.ok(touch.ball.vy<0);
 const clear=state({x:280,y:324,vx:0,vy:100});stepPinball(clear,.0001,[0,0],[true,false]);assert.ok(clear.ball.vy>0);assert.equal(clear.ball.x,280);
});
test('raising flippers sweep through a stationary ball and transfer only the moving surface velocity',()=>{
 for(const i of [0,1]){const s=state({x:i?380:280,y:330,vx:0,vy:0});stepPinball(s,1/30,i?[0,1]:[1,0]);assert.ok(s.ball.vy<-250);assert.ok(s.ball.y<315);assert.ok(Math.hypot(s.ball.vx,s.ball.vy)<=720.001);}
 const a=pinballFlipper(0,0),b=pinballFlipper(0,1),ball={x:280,y:324,vx:0,vy:0},hit=sweepPinballCapsule(ball,a,b,1/18);assert.ok(hit&&hit.time>0&&hit.time<1/18);assert.ok(hit.vy<0);
 const fromBelow={x:280,y:360,vx:0,vy:-400},under=sweepPinballCapsule(fromBelow,a,a,.05);assert.ok(under&&under.ny>0);reflectPinballContact(fromBelow,under,.35);assert.ok(fromBelow.vy>0,'underside reflects downward rather than magically launching upward');
});
test('swept capsules catch high-speed balls, round endpoints and centerline overlaps without non-finite reflection',()=>{
 const f=pinballFlipper(0,0);
 for(const ball of [{x:280,y:280,vx:0,vy:4000},{x:335,y:348,vx:-4000,vy:0},{x:302,y:390,vx:0,vy:-4000}]){
  const hit=sweepPinballCapsule(ball,f,f,.04);assert.ok(hit&&hit.time>=0&&hit.time<.04);ball.x+=ball.vx*hit.time;ball.y+=ball.vy*hit.time;const before=ball.vx*hit.nx+ball.vy*hit.ny;assert.ok(before<0);reflectPinballContact(ball,hit,.35);assert.ok(ball.vx*hit.nx+ball.vy*hit.ny>0);assert.ok(Object.values(ball).every(Number.isFinite));
 }
 const centered={x:f.a[0],y:f.a[1],vx:0,vy:100},hit=sweepPinballCapsule(centered,f,f,.01);assert.ok(hit);reflectPinballContact(centered,hit);assert.ok(centered.vy<0);assert.ok(Object.values(centered).every(Number.isFinite));
});
test('low frame rates and a two-second frame preserve collision results instead of crossing the flippers',()=>{
 const initial={x:280,y:260,vx:0,vy:600};
 const fine=state(initial);for(let i=0;i<480;i++)stepPinball(fine,1/240,[0,0]);
 for(const dt of [1/60,1/15,2]){const s=state(initial);for(let t=0;t<2-1e-8;t+=dt)stepPinball(s,dt,[0,0]);assert.ok(s.ball);for(const key of ['x','y','vx','vy'])assert.ok(Math.abs(s.ball[key]-fine.ball[key])<1e-5,key+' at dt='+dt);assert.equal(s.points,fine.points);}
 const suspended=state(initial);stepPinball(suspended,100000,[0,0]);assert.equal(suspended.time,90);assert.equal(suspended.done,true);if(suspended.ball)assert.ok(Object.values(suspended.ball).every(Number.isFinite));
});
test('moving-flipper collisions remain identical at low frame rates and slings eject underside contacts outward',()=>{
 const initial={x:280,y:324,vx:0,vy:50},fine=state(initial);for(let i=0;i<48;i++)stepPinball(fine,1/240,[1,0]);
 for(const dt of [1/60,1/15,.2]){const s=state(initial);for(let t=0;t<.2-1e-8;t+=dt)stepPinball(s,dt,[1,0]);assert.ok(s.ball);for(const key of ['x','y','vx','vy'])assert.ok(Math.abs(s.ball[key]-fine.ball[key])<1e-5,key+' at dt='+dt);}
 const underside=state({x:170,y:280,vx:0,vy:-200});stepPinball(underside,1/240);assert.ok(underside.ball.vy>0);assert.ok(underside.ball.vx<0);
});
test('grazing the moving bar or pivot cannot escape the swept solver iteration limit',()=>{
 const cases=[
  {ball:{x:211.716542057693,y:342.0185228844639,vx:497.5630297511816,vy:522.0344664528966},lift:.5925751407630742,end:.5175751407630742},
  {ball:{x:238.51422052830458,y:317.7625649829861,vx:695.3350462764502,vy:27.841189093887806},lift:.2820303519256413,end:.3570303519256413},
  {ball:{x:212.9689914546907,y:323.1290703371633,vx:-197.04715356230736,vy:666.6545812413096},lift:.0877608098089695,end:.0127608098089695}
 ];
 for(const {ball,lift,end}of cases){const hit=sweepPinballCapsule(ball,pinballFlipper(0,lift),pinballFlipper(0,end),1/240);assert.ok(hit&&hit.time>=0&&hit.time<=1/240);const incoming=(ball.vx-hit.vx)*hit.nx+(ball.vy-hit.vy)*hit.ny;assert.ok(incoming<0);}
});
