import test from 'node:test';
import assert from 'node:assert/strict';
import {bellMelody,canalPlan,ringLanding,SWEET_WAIT} from '../dist/review-game-rules.js';
import {createMailPlan,mailOrderMatches,postalPuzzle} from '../dist/review-postal.js';
import {MAIL_CONFIGURATIONS,MAIL_COLUMNS,MAIL_WIDTH,mailMoveDistance} from '../dist/postal-timing.js';
import {createRibbonState,moveRibbon} from '../dist/r4-ribbon.js';
import {sweetConveyor} from '../dist/harsh-outdoor.js';
const randomFor=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};

test('bell rounds start a new melody even if the random source repeats',()=>{
 for(const random of [()=>0,()=>.999,randomFor(128)]){
  let last=[];
  for(const n of [3,4,5]){const next=bellMelody(n,last,random);assert.equal(next.length,n);assert.ok(next.every(v=>v>=0&&v<4));if(last.length)assert.notEqual(next[0],last[0]);last=next;}
 }
});
test('canal games vary cargo and port order while retaining four boats of each kind',()=>{
 const sequences=new Set(),ports=new Set();
 for(let seed=0;seed<50;seed++){const p=canalPlan(randomFor(seed));sequences.add(p.cargo.join());ports.add(p.ports.join());assert.deepEqual([...p.ports].sort(),[0,1,2]);for(let k=0;k<3;k++)assert.equal(p.cargo.filter(v=>v===k).length,4);}
 assert.ok(sequences.size>40);assert.ok(ports.size>=5);
});
test('ring scores require the peg to be inside the ring opening',()=>{
 assert.equal(ringLanding(.5,.5).score,100);assert.equal(ringLanding(.535,.5).score,60);
 for(const aim of [0,.4,.56,.8,1])assert.equal(ringLanding(aim,.5).score,0);
 for(let aim=0;aim<=1;aim+=.001){const r=ringLanding(aim,.5);if(r.hit)assert.ok(Math.abs(r.offset)+5<=32-3);}
});
test('postal cassette puzzles have a few solutions among all swaps and vertical flips',()=>{
 const starts=new Set();for(let seed=0;seed<100;seed++){
  const plan=createMailPlan(randomFor(Math.imul(seed,2654435761))),solutions=MAIL_CONFIGURATIONS.filter(config=>mailOrderMatches(plan,config));
  assert.ok(solutions.length>=1&&solutions.length<=3);assert.ok(solutions.every(solution=>mailMoveDistance(plan.initial,solution)>=3));starts.add(JSON.stringify(plan.initial));
 }
 assert.ok(starts.size>10);assert.equal(MAIL_CONFIGURATIONS.length,48);
});
test('ribbon stage two requires boundary turns and an interior return without crossings',()=>{
 const state=createRibbonState(1);
 for(const p of [[80,320],[580,320],[625,300],[600,140],[380,140],[380,270],[280,270],[280,140],[100,140],[35,85],[70,70],[330,85],[300,110],[300,215],[330,215],[350,215],[350,110],[560,85]]){moveRibbon(state,p);assert.equal(state.rejected,null,JSON.stringify(state.rejected));}
 assert.equal(state.visited,4);assert.equal(state.arrived,true);
 const shortcut=createRibbonState(1);for(const p of [[625,300],[35,85],[330,85],[330,215],[560,85]])moveRibbon(shortcut,p);assert.equal(shortcut.arrived,false);
});
test('postal cassettes remain editable after failure and reach full score by actual drag and flip input',()=>{
 const events={},q=new Proxy({}, {get:()=>()=>{}});let frame,result;
 const api={canvas:()=>({canvas:{setPointerCapture(){}},ctx:q,point:e=>e}),listen:(_,event,fn)=>events[event]=fn,onCleanup(){},loop:fn=>frame=fn,status(){},finish:score=>result=score},plan=createMailPlan(()=>0),tiles=plan.initial.map(t=>({...t}));postalPuzzle(api,plan);
 const send=(event,x,y)=>events[event]({x,y,pointerId:1}),centers=MAIL_COLUMNS.map(x=>x+MAIL_WIDTH/2);
 send('pointerdown',615,66);for(let i=0;i<15;i++)frame(1);assert.equal(result,undefined);
 const solution=MAIL_CONFIGURATIONS.find(c=>mailOrderMatches(plan,c));
 for(let i=0;i<3;i++){
  const j=tiles.findIndex(t=>t.id===solution[i].id);if(j!==i){send('pointerdown',centers[j],106);assert.doesNotThrow(()=>frame(.05));send('pointermove',centers[i],106);send('pointerup',centers[i],106);[tiles[i],tiles[j]]=[tiles[j],tiles[i]];}
  if(tiles[i].flip!==solution[i].flip){send('pointerdown',centers[i],365);tiles[i].flip=!tiles[i].flip;}frame(.05);
 }
 send('pointerdown',615,66);for(let i=0;i<15;i++)frame(1);assert.equal(result,100);
});
function sweetHarness(){
 let frame,result=null,clock=0,draws=[],all=[];const handlers=new Map();
 const q=new Proxy({fillText:(s,x,y)=>{draws.push({s,x,y});all.push(String(s));}}, {get:(o,k)=>k in o?o[k]:()=>{}});
 const canvas={setPointerCapture(){}};
 sweetConveyor({canvas:()=>[canvas,q],point:(_,e)=>e,listen:(_,event,fn)=>handlers.set(event,fn),loop:fn=>frame=fn,backdrop(){},progress(){},points(){},result:(score,detail)=>result={score,detail},sound(){}});
 return {step(dt){draws=[];clock+=dt;frame(dt);return draws;},send(type,p){handlers.get(type)?.({...p,pointerId:1,preventDefault(){}});},get result(){return result;},get all(){return all;}};
}
test('sweet customers show timeout before replacement and unattended service ends without points',()=>{
 assert.ok(SWEET_WAIT<20);const h=sweetHarness();
 for(let t=0;t<90&&!h.result;t+=.05)h.step(.05);
 assert.deepEqual(h.result,{score:0,detail:'0 / 9'});assert.ok(h.all.includes('時間切れ'));assert.ok(h.all.includes('×'));
});
test('all sweet orders remain achievable at the shorter deadline',t=>{
 // Include belt sequences where always serving the leftmost match misses a deadline.
 const random=t.mock.method(Math,'random');
 for(let seed=0;seed<300;seed++){
  random.mock.mockImplementation(randomFor(seed));
  const h=sweetHarness();let cooldown=0;
  for(let elapsed=0;elapsed<90&&!h.result;elapsed+=.05){
   const visible=h.step(.05);cooldown-=.05;if(cooldown>0)continue;
   const requests=visible.filter(v=>v.y===139);
   const food=visible.find(v=>v.y===278&&v.x>30&&v.x<630&&requests.some(r=>r.s===v.s));
   if(!food)continue;
   const remaining=r=>Number(visible.find(v=>v.y===190&&Math.abs(v.x-r.x)<50).s.split(' ')[1]);
   const target=requests.filter(r=>r.s===food.s).sort((a,b)=>remaining(a)-remaining(b))[0];
   h.send('pointerdown',{x:food.x,y:270});h.send('pointerup',{x:target.x,y:120});cooldown=.35;
  }
  assert.deepEqual(h.result,{score:900,detail:'9 / 9'},'belt seed '+seed);
  assert.ok(h.all.includes('お届け完了'));
 }
});
