import test from 'node:test';
import assert from 'node:assert/strict';
import {MAIL_TARGETS,MAIL_CONFIGURATIONS,MAIL_SPEED,MAIL_COLUMNS,MAIL_ROWS,MAIL_WIDTH,mailTilePaths,mailJourneys,mailLength,mailPointAt,mailMoveDistance,createMailPlan,mailOrderMatches} from '../dist/postal-timing.js';
import {postalPuzzle,postalRevision} from '../dist/review-postal.js';
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
function targetPlan(target){const goals=[];for(const j of target.journeys)goals[j.destination]={mail:j.mail,rank:j.rank};return{goals};}
test('ten readable postal targets allow a few of 48 solutions, cover every cassette order and reward overtaking',()=>{
 assert.equal(MAIL_CONFIGURATIONS.length,48);assert.equal(MAIL_TARGETS.length,10);const orders=new Set();
 for(const target of MAIL_TARGETS){
  const plan=targetPlan(target),solutions=MAIL_CONFIGURATIONS.filter(c=>mailOrderMatches(plan,c));assert.deepEqual(solutions,target.solutions);assert.ok(solutions.length>=1&&solutions.length<=3);
  for(const solution of solutions){orders.add(solution.map(t=>t.id).join(','));const arrivals=mailJourneys(solution).map(v=>v.distance).sort((a,b)=>a-b);assert.ok((arrivals[1]-arrivals[0])/MAIL_SPEED>.5);assert.ok((arrivals[2]-arrivals[1])/MAIL_SPEED>.5);}
  assert.ok(solutions.some(config=>{const j=mailJourneys(config);return j.some(a=>j.some(b=>a.checkpoints.some((d,k)=>k<2&&d<b.checkpoints[k]&&a.distance>b.distance)));}),'each target admits a real overtake');
  const j=target.journeys;
  const correctDestinations=MAIL_CONFIGURATIONS.filter(c=>mailJourneys(c).every((v,i)=>v.destination===j[i].destination));assert.ok(correctDestinations.length>1,'routing alone cannot bypass arrival order');
  assert.ok(correctDestinations.some(c=>!mailOrderMatches(plan,c)));
 }assert.equal(orders.size,6);
});
test('postal generation starts at least three actions from the nearest answer without changing the legible pipe shapes',()=>{
 for(const random of [()=>0,()=>.999,...Array.from({length:100},(_,i)=>rng(i))]){const plan=createMailPlan(random),solutions=MAIL_CONFIGURATIONS.filter(c=>mailOrderMatches(plan,c));assert.ok(solutions.length>=1&&solutions.length<=3);assert.ok(solutions.every(solution=>mailMoveDistance(plan.initial,solution)>=3));assert.deepEqual([...plan.stamps].sort(),[0,1,2]);}
});
test('pipe geometry, endpoints, constant-speed animation and route length are the same data',()=>{
 for(const config of MAIL_CONFIGURATIONS){
  for(const tile of config){const paths=mailTilePaths(tile);assert.deepEqual(paths.map(p=>p[0]),[[0,0],[0,70],[0,140]]);assert.deepEqual(paths.map(p=>p.at(-1)[1]).sort((a,b)=>a-b),[0,70,140]);assert.ok(paths.flat().every(([x,y])=>x>=0&&x<=MAIL_WIDTH&&y>=-22&&y<=162));}
  const journeys=mailJourneys(config);assert.equal(new Set(journeys.map(j=>j.destination)).size,3);
  for(const j of journeys){assert.equal(j.distance,mailLength(j.points));assert.deepEqual(mailPointAt(j.points,0),[40,MAIL_ROWS[j.mail]]);assert.deepEqual(mailPointAt(j.points,j.distance+1),[615,MAIL_ROWS[j.destination]]);for(const [i,x]of MAIL_COLUMNS.entries())assert.ok(j.points.some(p=>p[0]===x));}
 }
 assert.ok(!/時計|秒|ゲート/.test(postalRevision.rules));
});
function harness(plan){
 const events=new Map(),texts=[],status=[],results=[],canvas={setPointerCapture(){}};let loop;
 const q=new Proxy({fillText:s=>texts.push(String(s))},{get:(o,k)=>k in o?o[k]:()=>{}});
 postalPuzzle({canvas:()=>({canvas,ctx:q,point:e=>e}),listen:(_,name,fn)=>events.set(name,fn),onCleanup(){},loop:fn=>loop=fn,status:s=>status.push(s),finish:score=>results.push(score)},plan);
 return{texts,status,results,frame:dt=>loop(dt),send:(name,x,y,id=1)=>events.get(name)?.({x,y,pointerId:id,preventDefault(){}}),click(x,y){this.send('pointerdown',x,y);this.send('pointerup',x,y);}};
}
test('all ten targets clear through tap swapping and flip icons after an observed failed delivery',()=>{
 const centers=MAIL_COLUMNS.map(x=>x+MAIL_WIDTH/2);
 for(let n=0;n<MAIL_TARGETS.length;n++){
  const plan=createMailPlan(()=>n/MAIL_TARGETS.length+.001),tiles=plan.initial.map(t=>({...t})),h=harness(plan),solution=MAIL_CONFIGURATIONS.find(c=>mailOrderMatches(plan,c));
  h.click(615,66);h.frame(15);assert.equal(h.results.length,0);assert.ok(h.texts.some(s=>s.includes('×')));assert.ok(h.status.some(s=>s.includes('追い越した')));
  for(let i=0;i<3;i++){const j=tiles.findIndex(t=>t.id===solution[i].id);if(j!==i){h.click(centers[j],106);h.click(centers[i],106);[tiles[i],tiles[j]]=[tiles[j],tiles[i]];}if(tiles[i].flip!==solution[i].flip){h.click(centers[i],365);tiles[i].flip=!tiles[i].flip;}}
  h.click(615,66);h.frame(15);assert.deepEqual(h.results,[100]);assert.ok(!h.texts.some(s=>/秒|時計/.test(s)));
 }
});
test('cancelled drags and editing during delivery preserve the solution and its visible arrival feedback',()=>{
 const target=MAIL_TARGETS[0],plan={...targetPlan(target),initial:target.config,stamps:[0,1,2]},h=harness(plan),centers=MAIL_COLUMNS.map(x=>x+MAIL_WIDTH/2);
 h.send('pointerdown',centers[0],106);h.send('pointermove',centers[2],106);h.send('pointercancel',centers[2],106);h.click(615,66);h.click(centers[0],365);h.click(centers[0],106);h.click(centers[1],106);
 h.frame(15);assert.deepEqual(h.results,[100]);assert.ok(h.texts.filter(s=>s.includes('✓')).length>=3);
});
