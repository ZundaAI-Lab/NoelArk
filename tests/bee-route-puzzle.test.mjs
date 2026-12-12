import test from 'node:test';
import assert from 'node:assert/strict';
import {bee} from '../dist/review-later-games.js';
import {NECTAR_FLOWERS as flowers,NECTAR_HIVE as hive,NECTAR_DISTANCE_BUDGET as budget,nectarPoint,nectarRoute,nectarSegmentClear,nectarFlightCost,nectarDistanceRange} from '../dist/review-later-models.js';
import {ROOM_BY_ID} from '../dist/room-registry.js';
import {createGifts,createGiftRules,gameResultText} from '../dist/gifts.js';

const solution=[1,6,2,3,6,0,5,6,4,6];
function harness(){
 const events=new Map(),texts=[],rects=[],fills=[],buttons=[];let frame,result=null,path=[];
 const q=new Proxy({fillText:(s,x,y)=>texts.push({s:String(s),x,y}),fillRect:(x,y,w,h)=>rects.push({x,y,w,h,color:q.fillStyle}),beginPath:()=>path=[],moveTo:(x,y)=>path.push([x,y]),fill:()=>fills.push({at:path[0],color:q.fillStyle})},{get:(o,k)=>k in o?o[k]:()=>{}});
 const canvas={style:{},setPointerCapture(){}};
 bee({canvas:()=>({canvas,ctx:q,point:e=>e}),listen:(el,event,fn)=>events.set(event,fn),loop:fn=>frame=fn,status(){},tone(){},onCleanup(){},button:s=>buttons.push(s),finish:(score,detail)=>result={score,detail}});
 const h={texts,rects,buttons,get result(){return result;},draw(){texts.length=0;rects.length=0;fills.length=0;frame(0);},tick(seconds){for(let t=0;t<seconds&&!result;t+=.025){texts.length=0;rects.length=0;fills.length=0;frame(.025);}},press(x,y){events.get('pointerdown')({x,y,pointerId:1});},plan(route){for(const i of route){const p=nectarPoint(i);h.press(p.x,p.y);}},depart(){h.press(605,350);},undo(){h.press(55,350);},state(){h.draw();return{delivered:fills.filter(f=>f.color==='#efd18c'&&f.at?.[1]===19&&f.at[0]>=77&&f.at[0]<=237).length,visited:texts.filter(t=>t.s==='✓').length,bee:texts.find(t=>t.s==='🐝'&&t.x<590),remaining:rects.find(r=>r.y===368&&r.color==='#98d9bb')?.w,planned:rects.find(r=>r.y===378&&r.color==='#efd18c')?.w??0};}};
 return h;
}
function permutations(a){return a.length?a.flatMap((v,i)=>permutations(a.filter((_,j)=>j!==i)).map(rest=>[v,...rest])):[[]];}
function enumerate(){
 const all=[];
 for(const order of permutations([0,1,2,3,4,5]))for(let split=0;split<32;split++){
  const route=[],groups=[];let load=0,group=[],valid=true;
  for(let i=0;i<6;i++){load+=flowers[order[i]].nectar;group.push(order[i]);route.push(order[i]);if(load>3){valid=false;break;}if(i===5||split&(1<<i)){route.push(6);groups.push(group.slice().sort().join(','));group=[];load=0;}}
  if(!valid)continue;let last=hive,distance=0;
  for(const i of route){const p=nectarPoint(i);if(!nectarSegmentClear(last,p)){valid=false;break;}const d=Math.hypot(p.x-last.x,p.y-last.y);distance+=d/(1+.3*(p.x-last.x)/d);last=p;}
  if(valid)all.push({route,distance,group:groups.sort().join('|')});
 }
 return all;
}

test('bee routing admits three meaningful trip combinations, with an eight-percent planning margin',()=>{
 const all=enumerate(),winning=all.filter(r=>r.distance<=budget),min=Math.min(...all.map(r=>r.distance));
 assert.equal(all.length,4464);assert.equal(winning.length,240);assert.equal(new Set(winning.map(r=>r.group)).size,3);
 assert.ok(budget/min>1.07&&budget/min<1.09);assert.ok(Math.abs(nectarDistanceRange().min-min)<1e-8);
 let greedyWins=0;
 for(let first=0;first<6;first++){
  const route=[first];while(!nectarRoute(route).complete){const p=nectarRoute(route),last=nectarPoint(route.at(-1)),next=flowers.map((_,i)=>i).filter(i=>!p.visited.has(i)&&nectarRoute([...route,i]).valid).sort((a,b)=>Math.hypot(flowers[a].x-last.x,flowers[a].y-last.y)-Math.hypot(flowers[b].x-last.x,flowers[b].y-last.y))[0];route.push(next??6);}
  if(nectarRoute(route).distance<=budget)greedyWins++;
 }
 assert.equal(greedyWins,2);
 for(const order of permutations([0,1,2,3,4,5]))assert.ok(nectarRoute(order.flatMap(i=>[i,6])).distance>budget);
});

test('bee wind is continuous, speeds rightward flights and matches partitioned travel cost',()=>{
 assert.ok(nectarFlightCost({x:0,y:0},{x:100,y:0})<100);
 assert.ok(nectarFlightCost({x:100,y:0},{x:0,y:0})>100);
 assert.ok(Math.abs(nectarFlightCost({x:0,y:0},{x:.001,y:100})-nectarFlightCost({x:0,y:0},{x:-.001,y:100}))<.001);
 assert.equal(nectarFlightCost(hive,hive),0);
 for(const f of flowers){const middle={x:(hive.x+f.x)/2,y:(hive.y+f.y)/2};assert.ok(Math.abs(nectarFlightCost(hive,f)-nectarFlightCost(hive,middle)-nectarFlightCost(middle,f))<1e-8);assert.equal(nectarSegmentClear(hive,f),true);}
 assert.equal(nectarRoute([0,1,6]).valid,false);assert.equal(nectarRoute([1,4,6]).valid,false);
});

test('three one-drop flowers and a two-drop return remain playable, and undo restores all flight state',()=>{
 for(const trip of [[0,2,3,6],[1,6]]){
  assert.equal(nectarRoute(trip).valid,true);const h=harness(),initial=h.state();h.plan(trip);h.depart();h.tick(10);assert.equal(h.result,null);
  const delivered=h.state();assert.equal(delivered.delivered,trip.length===4?3:2);assert.equal(delivered.visited,trip.length-1);assert.ok(delivered.remaining<initial.remaining);
  h.undo();const restored=h.state();assert.equal(restored.delivered,0);assert.equal(restored.visited,0);assert.equal(restored.remaining,initial.remaining);assert.deepEqual(restored.bee,initial.bee);assert.ok(restored.planned>0);
  for(const i of trip)h.undo();assert.equal(h.state().planned,0);h.plan(solution);h.depart();h.tick(20);assert.equal(h.result?.score,100);
 }
});

test('over-budget routes are visibly red, end without reward, and improve by changing flower groups',()=>{
 // Filling all three slots with widely separated one-drop flowers wastes distance.
 const greedy=[2,3,0,6,4,6,1,6,5,6],bad=nectarRoute(greedy),good=nectarRoute(solution);
 assert.equal(bad.complete,true);assert.ok(bad.distance>2240);assert.ok(good.distance<1920);assert.ok(bad.distance-good.distance>300);
 const h=harness();h.plan(greedy);h.draw();assert.ok(h.texts.some(t=>t.s==='×'&&t.x===535));assert.ok(h.rects.some(r=>r.color==='#dc8b88'&&r.y===378));h.depart();h.tick(20);assert.equal(h.result?.score,0);assert.match(h.result.detail,/使い切りました/);
 const improved=harness();improved.plan(solution);improved.draw();assert.ok(!improved.texts.some(t=>t.s==='×'));improved.depart();improved.tick(20);assert.equal(improved.result?.score,100);
 const room=ROOM_BY_ID.get('parcel-38'),id=room.experience.id,rules=createGiftRules([room]),saved=new Map(),gifts=createGifts([room],{getItem:k=>saved.get(k)||'[]',setItem:(k,v)=>saved.set(k,v)});
 assert.equal(gifts.claim(id,h.result.score).awarded,false);assert.equal(gameResultText(improved.result.score,rules.get(id)),'ゲームクリア');assert.equal(gifts.claim(id,improved.result.score).awarded,true);
});

test('bee partial flights can be combined to clear, with icon-only quantities and no added text buttons',()=>{
 const h=harness();h.draw();assert.equal(h.buttons.length,0);assert.ok(!h.texts.some(t=>/\d|合計|持てる|蜜/.test(t.s)));
 for(const trip of [[1,6],[2,3,6],[0,5,6],[4,6]]){h.plan(trip);h.depart();h.tick(5);}assert.equal(h.result?.score,100);
});
