import test from 'node:test';
import assert from 'node:assert/strict';
import {cocoa,cocoaState,mixCocoa,cocoaReady,cutTemplate,cutQuality,snowCrystalPath,noteJudgment,PAPER_FOLD_END,createMaze,advanceMaze,violin,paper} from '../dist/harsh-games-0.js';
import {SHADOW_SHAPES,SHADOW_TARGET,createShadowStart,projectComposite,shadowMatch,shadowContributions,shadow} from '../dist/r4-shadow.js';
import {createDropBalance,carrierX,beginGiftDrop,stepGiftDrop,dropTorque,dropBalance,createPinballState,launchPinball,pinballContact,stepPinball,pinballScore,festivalPinball} from '../dist/r5-arcade-workshops.js';
function rng(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function harness(start){
 const calls=[],events=[],buttons=[],loops=[],statuses=[];const canvas={style:{},setPointerCapture(){}};
 const ctx=new Proxy({}, {get:(_,name)=>name==='createLinearGradient'?()=>({addColorStop(){}}):(...args)=>calls.push([name,...args]),set:()=>true});
 const api={canvas:()=>({canvas,ctx,point:e=>({x:e.x,y:e.y})}),listen:(target,name,fn)=>events.push({target,name,fn}),loop:fn=>loops.push(fn),status:s=>statuses.push(s),tone(){},finish:(...v)=>calls.push(['finish',...v]),button:(label,fn)=>{const b={label,fn};buttons.push(b);return b;},iconButton:(label,glyph,fn)=>api.button(label,fn),delay:fn=>fn()};
 const saved=globalThis.window;globalThis.window={};try{start(api);}finally{globalThis.window=saved;}
 return {calls,canvas,buttons,statuses,step:dt=>loops.forEach(fn=>fn(dt,dt)),emit:(name,e)=>events.filter(v=>v.target===canvas&&v.name===name).forEach(v=>v.fn({pointerId:1,preventDefault(){},...e}))};
}
test('cocoa can reach the target without a cooling control and that position is inert',()=>{
 const s=cocoaState();mixCocoa(s,0,350/3/60);mixCocoa(s,1,700/3/60);mixCocoa(s,2,(60-s.heat)/18);assert.ok(cocoaReady(s));
 const h=harness(cocoa);h.emit('pointerdown',{x:330,y:345});h.step(.1);assert.ok(h.calls.some(c=>c[0]==='fillText'&&c[1]==='温める'));assert.ok(!h.calls.some(c=>c[0]==='translate'&&c[1]===330&&c[2]===345));
});
test('the unchanged one-stroke cutting mechanic evaluates a six-arm snow crystal',()=>{
 assert.equal(cutQuality(cutTemplate),100);assert.ok(cutQuality([[0,115],[100,80],[8,0]])<65);
 const wedge=snowCrystalPath(cutTemplate);assert.ok(wedge.every(p=>p[1]<=27));assert.deepEqual(wedge.at(-1),[PAPER_FOLD_END[1],PAPER_FOLD_END[0]]);assert.ok(wedge.some(p=>Math.hypot(...p)>110));
 const h=harness(paper);h.step(.1);const labels=h.calls.filter(c=>c[0]==='fillText').map(c=>c[1]);
 assert.ok(labels.includes('見本')&&labels.includes('折りたたんだ紙'));
 assert.ok(!labels.includes('六つの枝に開く'));
});
test('three shadow pieces each contribute uniquely and new starts vary without changing the solvable target',()=>{
 assert.equal(SHADOW_SHAPES.length,3);const c=shadowContributions();assert.ok(c.uniqueA>100&&c.uniqueB>100&&c.uniqueC>100);
 assert.equal(shadowMatch(projectComposite(SHADOW_TARGET)).score,100);const random=rng(7),first=createShadowStart(random),second=createShadowStart(random);assert.notDeepEqual(first,second);
 for(const actors of [first,second]){assert.equal(actors.length,3);assert.ok(actors.every(a=>Math.abs(a.a)>.4));assert.ok(shadowMatch(projectComposite(actors,.1)).score<70);}
 harness(shadow).step(.016);
});
test('rhythm judgments distinguish timing, wrong direction and missed notes visibly',()=>{
 assert.equal(noteJudgment(.02),'PERFECT');assert.equal(noteJudgment(.12),'GOOD');assert.equal(noteJudgment(.23),'BAD');assert.equal(noteJudgment(0,false),'BAD');
 const h=harness(violin);h.step(2.4);assert.ok(!h.statuses.includes('MISS'));assert.ok(h.calls.some(c=>c[0]==='fillText'&&c[1]==='MISS'&&c[3]===40));
});
test('gift drops have no repositioning and four timed non-overlapping placements can balance',()=>{
 const s=createDropBalance();for(const x of [170,430,350,510]){s.time=(Math.asin((x-330)/215)+Math.PI/2)/(1.08+s.index*.12);assert.ok(Math.abs(carrierX(s)-x)<1e-7);assert.equal(beginGiftDrop(s),true);assert.equal(beginGiftDrop(s),false);for(let i=0;i<100&&s.fall;i++)stepGiftDrop(s,.016);}
 assert.equal(s.done,true);assert.equal(s.items.length,4);assert.ok(Math.abs(dropTorque(s))<1e-7);assert.equal(s.misses,0);
 const h=harness(dropBalance);assert.equal(h.buttons.length,0);h.emit('pointerdown',{x:595,y:348});h.step(.016);
});
test('pinball offers score-bearing lanes and targets, finite lives and achievable reward',()=>{
 const s=createPinballState();for(const kind of ['lane','target'])for(let id=0;id<(kind==='lane'?3:4);id++){s.time+=.3;assert.equal(pinballContact(s,kind,id),true);}
 assert.equal(s.lanes.size,0);assert.equal(s.targets.size,0);assert.ok(s.points>=1700);
 for(let i=0;i<4;i++){s.time+=.3;pinballContact(s,'bumper',i%3);}assert.ok(pinballScore(s)>0);s.points=18000;assert.equal(pinballScore(s),60);
 const idle=createPinballState();for(let i=0;i<3;i++){assert.equal(launchPinball(idle),true);idle.saveUntil=-1;idle.ball.y=430;stepPinball(idle,.01);}assert.equal(idle.reserve,0);assert.equal(idle.done,true);assert.equal(launchPinball(idle),false);
 const h=harness(festivalPinball);assert.equal(h.buttons.length,0);h.emit('pointerdown',{x:610,y:315});h.emit('pointerup',{x:610,y:315});for(let i=0;i<30;i++)h.step(.016);
});
test('every maze requires a final turn: going straight falls, the intended turn reaches the star',()=>{
 const signatures=new Set();for(let seed=1;seed<=80;seed++){
  const map=createMaze(rng(seed)),key=p=>p.join(','),adj=new Map();signatures.add(map.signature);assert.ok(map.holes.length<=3);for(const[a,b]of map.edges){if(!adj.has(key(a)))adj.set(key(a),[]);if(!adj.has(key(b)))adj.set(key(b),[]);adj.get(key(a)).push(b);adj.get(key(b)).push(a);}
  const {approach,junction,hole}=map.trap;assert.deepEqual(hole,[junction[0]*2-approach[0],junction[1]*2-approach[1]]);assert.ok(map.holes.some(p=>key(p)===key(hole)));
  const dirs=[[1,0],[0,-1],[-1,0],[0,1]],rotation=(a,b)=>dirs.findIndex(d=>d[0]===b[0]-a[0]&&d[1]===b[1]-a[1]);
  const state=()=>({current:junction,next:null,part:0,furthest:map.route.length-2,fallen:false,arrived:false});
  const wrong=state();advanceMaze(wrong,map,adj,rotation(approach,junction),1.3);assert.equal(wrong.fallen,true);
  const right=state();advanceMaze(right,map,adj,rotation(junction,map.goal),1.3);assert.equal(right.arrived,true);assert.equal(right.fallen,false);
  const walk={...state(),current:map.start,furthest:0};for(let i=1;i<map.route.length;i++)advanceMaze(walk,map,adj,rotation(map.route[i-1],map.route[i]),1.25);assert.equal(walk.arrived,true);
 }
 assert.ok(signatures.size>50);assert.ok(createMaze(()=>0).trap);
});

test('pinball physical play rewards timed flipper returns rather than unattended launches',()=>{
 // Press as the descending ball reaches the flippers, so the moving face supplies the impulse.
 const play=threshold=>{const s=createPinballState();while(!s.done&&s.time<91){if(!s.ball)launchPinball(s,.7);const active=!!(threshold&&s.ball&&s.ball.y>threshold&&s.ball.vy>0);stepPinball(s,1/120,[active?1:0,active?1:0]);}return s;};
 // Exercise a range of timings rather than depending on one chaotic ball trajectory.
 const idle=play(0),played=Array.from({length:8},(_,i)=>play(280+i*5));assert.ok(pinballScore(idle)<60);assert.ok(played.filter(s=>pinballScore(s)>=60).length>=3);assert.ok(played.reduce((sum,s)=>sum+s.points,0)/played.length>idle.points*2);assert.ok(played.every(s=>s.time<=90.01));
});

test('the drawn folded paper accepts an exact one-stroke cut and unfolds to full score',()=>{
 const h=harness(paper);h.emit('pointerdown',{x:380,y:299});for(const [x,y]of cutTemplate.slice(1))h.emit('pointermove',{x:380+x*1.6,y:115+y*1.6});h.emit('pointerup',{});h.step(2.3);assert.ok(h.calls.some(c=>c[0]==='finish'&&c[1]===100));
});
