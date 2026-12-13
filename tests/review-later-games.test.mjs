import test from 'node:test';
import assert from 'node:assert/strict';
import {createDispatchPuzzle,validDispatchOrders,dispatchPlan,createRootPuzzle,rootWater,nectarRoute,nectarSegmentClear,nectarDistanceRange,NECTAR_DISTANCE_BUDGET,NECTAR_FLOWERS,NECTAR_HIVE,clamPosition,jellyPosition,DIVE_AIR_RATE,DIVE_LIMIT,sliceMatch} from '../dist/review-later-models.js';
import {bee,roots,trainDispatch} from '../dist/review-later-games.js';
import {pearlDive,harpTuning,mirrorMaze,mirrorCenters,mirrorSolution,traceMirrors} from '../dist/harsh-games-2.js';
import {cake,FRUIT_ROUNDS,sliceProfile} from '../dist/harsh-games-3.js';
import {ROOM_BY_ID} from '../dist/room-registry.js';
import {createGifts,createGiftRules,gameResultText} from '../dist/gifts.js';
function random(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};}
function harness(start){
 const events=new Map(),buttons=[],texts=[];let frame,time=0,result=null,status='';
 const q=new Proxy({fillText:(s)=>texts.push(String(s)),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}}),canvas={style:{},setPointerCapture(){}};
 const api={canvas:()=>({canvas,ctx:q,point:e=>({x:e.x,y:e.y})}),listen:(el,name,fn)=>{const a=events.get(name)||[];a.push(fn);events.set(name,a);},button:(label,fn)=>{const b={label,fn,disabled:false};buttons.push(b);return b;},iconButton:(label,glyph,fn)=>api.button(label,fn),onCleanup(){},tone(){},status:s=>status=s,loop:fn=>frame=fn,finish:(score,detail)=>result={score,detail},delay:fn=>fn()};
 start(api);return{buttons,texts,get result(){return result;},get status(){return status;},tick(seconds=.05){for(let t=0;t<seconds-1e-8;t+=.05){time+=.05;texts.length=0;frame(.05,time);}},event:(name,x,y)=>{for(const fn of events.get(name)||[])fn({x,y,pointerId:1,preventDefault(){}});},click(label){const b=buttons.find(b=>b.label===label);assert.ok(b,label);assert.equal(b.disabled,false,label+' enabled');b.fn();}};
}

test('greenhouse keeps the pipe instructions in the objective, including after a turn',()=>{
 const game=ROOM_BY_ID.get('outer-2-0').experience;
 assert.match(game.goal,/タップ.*回し.*ヒーター.*温室/);
 const h=harness(game.start);
 for(let turn=0;turn<4;turn++){
  h.tick();
  assert.deepEqual(h.texts,['水','♨','温室']);
  assert.equal(h.status,'');
  h.event('pointerdown',140,170);
 }
});

test('restored mirror game has three continuously rotated mirrors and a working original solution',()=>{
 assert.equal(mirrorCenters.length,3);assert.equal(traceMirrors(mirrorSolution).success,true);assert.equal(traceMirrors([.2,-.48,.9]).success,false);
});
test('dispatch schedules have one feasible order using departure time, travel time and deadline',()=>{
 const cases=new Set();for(let i=1;i<=40;i++){const p=createDispatchPuzzle(random(i));cases.add(JSON.stringify(p.jobs));assert.equal(validDispatchOrders(p.jobs).length,1);assert.ok(dispatchPlan([0,1,2,3,4,5].sort((a,b)=>p.jobs[a].deadline-p.jobs[b].deadline),p.jobs).some(row=>!row.onTime));assert.ok(dispatchPlan(p.solution,p.jobs).every(j=>j.onTime));assert.ok(dispatchPlan(p.initial,p.jobs).some(j=>!j.onTime));const plan=dispatchPlan(p.solution,p.jobs);for(let j=1;j<plan.length;j++){const now=plan[j],prev=plan[j-1];assert.ok(now.start>=prev.end+(p.jobs[now.id].direction!==p.jobs[prev.id].direction?2:0));}for(const j of plan)if(p.jobs[j.id].after!==null){const source=plan.find(entry=>entry.id===puzzleAfter(p,j.id));assert.ok(j.start>=source.end+2);}}assert.ok(cases.size>30);
 function puzzleAfter(p,id){return p.jobs[id].after;}
});
test('random mushroom networks can all be connected within their computed water budget',()=>{
 const layouts=new Set();for(let i=1;i<=35;i++){const p=createRootPuzzle(random(i));layouts.add(JSON.stringify(p.walls));assert.equal(p.targets.length,4);assert.equal(rootWater(p,p.solution.nodes),1);assert.ok(p.budget>=14);const reached=new Set([p.start.join(',')]);let changed=true;while(changed){changed=false;for(const cell of p.solution.nodes)if(!reached.has(cell.join(','))&&p.solution.nodes.some(n=>reached.has(n.join(','))&&Math.abs(n[0]-cell[0])+Math.abs(n[1]-cell[1])===1)){reached.add(cell.join(','));changed=true;}}for(const t of p.targets)assert.ok(reached.has(t.join(',')));for(const cell of p.solution.nodes)assert.ok(!p.walls.some(w=>w.join(',')===cell.join(',')));}assert.ok(layouts.size>25);
});
test('cake uses an on-canvas knife, hides its cut until pressed and advances automatically',()=>{
 for(const r of FRUIT_ROUNDS){const p=sliceProfile(r,r.angle,r.offset);assert.equal(sliceMatch(p,p),100);}
 const h=harness(cake);h.tick();assert.equal(h.buttons.length,0);assert.ok(h.texts.includes('?'));h.tick(5);assert.equal(h.result,null);
 h.event('pointerdown',350,342);h.tick(.1);assert.ok(!h.texts.includes('?'));const score=h.texts.find(s=>/^\d+ \/ 100$/.test(s));assert.ok(score);
 h.event('pointerdown',250,200);h.event('pointermove',200,170);h.event('pointerup',200,170);h.tick(.1);assert.ok(h.texts.includes(score));h.tick(2.2);assert.ok(h.texts.includes('?'));
 h.event('pointerdown',350,342);h.tick(2.3);h.event('pointerdown',350,342);h.tick(2.3);assert.ok(h.result.score>=0&&h.result.score<=100);
});
test('restored harp keeps its three vertical pegs and tuning, without the lower slider',()=>{
 const h=harness(harpTuning);h.tick();assert.ok(!h.texts.includes('金のペグを上下に動かす'));assert.ok(h.texts.includes('見本'));assert.ok(!h.texts.includes('金の針を緑の帯へ'));
 h.event('pointerdown',330,330);h.event('pointermove',90,330);h.event('pointerup',90,330);h.tick(2);assert.equal(h.result,null);
 for(const [i,cents] of [-78,62,-53].entries()){const x=180+i*150,y=110+cents/1.5;h.event('pointerdown',x,110);h.event('pointermove',x,y);h.event('pointerup',x,y);h.tick(1.3);}assert.equal(h.result?.score,100);
});
test('pearl dive starts on interaction, lasts 60 seconds and has faster oxygen use with moving clams and hazards',()=>{
 assert.equal(DIVE_LIMIT,60);assert.ok(1/DIVE_AIR_RATE<20);assert.notDeepEqual(clamPosition(0,0),clamPosition(0,5));assert.notDeepEqual(jellyPosition(0,0),jellyPosition(0,5));const h=harness(pearlDive);h.tick(8);assert.ok(h.texts.includes('60 s'));assert.equal(h.result,null);h.event('pointerdown',330,75);h.tick(2);assert.ok(h.texts.includes('58 s'));h.tick(59);assert.equal(h.result?.score,0);
});
test('revised puzzle canvases render and controls are available',()=>{
 for(const start of [trainDispatch,roots]){const h=harness(start);h.tick(.1);assert.ok(h.texts.length>0);assert.equal(h.result,null);}
});

function seededHarness(start,seed){const saved=Math.random;try{Math.random=random(seed);return harness(start);}finally{Math.random=saved;}}
test('restored mirrors solve through direct rotation without placing tiles or pressing buttons',()=>{
 const h=harness(mirrorMaze),initial=[.2,-.48,.9];assert.equal(h.buttons.length,0);for(let i=0;i<3;i++){const [x,y]=mirrorCenters[i],a=initial[i],z=mirrorSolution[i];h.event('pointerdown',x+Math.cos(a)*46,y+Math.sin(a)*46);h.event('pointermove',x+Math.cos(z)*46,y+Math.sin(z)*46);h.event('pointerup',x+Math.cos(z)*46,y+Math.sin(z)*46);}h.tick(1.2);assert.equal(h.result?.score,100);
});
test('unique train order can be entered through swapping controls and completes at full score',()=>{
 const p=createDispatchPuzzle(random(29)),h=seededHarness(trainDispatch,29),order=[...p.initial];for(let i=0;i<6;i++){const j=order.indexOf(p.solution[i]);if(i!==j){h.event('pointerdown',70+i*104,80);h.event('pointermove',70+j*104,80);h.event('pointerup',70+j*104,80);[order[i],order[j]]=[order[j],order[i]];}}h.event('pointerdown',604,340);h.tick(30);assert.equal(h.result?.score,100);
});
test('computed mushroom solution can be entered through adjacency clicks and completes',()=>{
 const p=createRootPuzzle(random(40)),h=seededHarness(roots,40),placed=[p.start],pending=p.solution.nodes.filter(n=>n.join(',')!==p.start.join(','));while(pending.length){const i=pending.findIndex(n=>placed.some(z=>Math.abs(z[0]-n[0])+Math.abs(z[1]-n[1])===1));assert.ok(i>=0);const [n]=pending.splice(i,1);h.event('pointerdown',132+n[0]*66,78+n[1]*62);placed.push(n);h.tick();}assert.equal(h.result?.score,100);
});



test('train results appear one by one only after each train has crossed the track',()=>{
 const puzzle=createDispatchPuzzle(random(29)),h=seededHarness(trainDispatch,29),order=[...puzzle.initial];
 const revealed=()=>h.texts.filter(s=>/^到着\d/.test(s));
 h.tick();assert.equal(revealed().length,0);assert.equal(h.texts.filter(s=>s==='?').length,6);
 h.event('pointerdown',70,80);h.event('pointermove',174,80);h.event('pointerup',174,80);[order[0],order[1]]=[order[1],order[0]];h.tick();assert.equal(revealed().length,0);
 const plan=dispatchPlan(order,puzzle.jobs);h.event('pointerdown',604,340);
 let elapsed=0;
 for(let i=0;i<plan.length;i++){
  const before=(plan[i].end-.2)/2;h.tick(before-elapsed);elapsed=before;
  assert.equal(revealed().length,i,`train ${i+1} is still in transit`);
  assert.equal(h.texts.filter(s=>['✓','×'].includes(s)).length,i);
  assert.equal(h.texts.filter(s=>s==='?').length,6-i);
  if(i===plan.length-1){for(let step=0;step<4&&!h.result;step++)h.tick(.05);}else h.tick(.2);elapsed+=.2;
  assert.deepEqual(revealed(),plan.slice(0,i+1).map(p=>`到着${p.end}分`));
  assert.equal(h.texts.filter(s=>['✓','×'].includes(s)).length,i+1);
 }
 assert.equal(h.result.score,Math.round(plan.filter(p=>p.onTime).length/6*100));
 const replay=seededHarness(trainDispatch,29);replay.tick();assert.equal(replay.texts.filter(s=>s==='?').length,6);
});



