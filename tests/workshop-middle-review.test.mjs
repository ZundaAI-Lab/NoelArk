import test from 'node:test';
import assert from 'node:assert/strict';
import {TIDE_VARIANT_COUNT,createTideGarden,solveTideGarden,tideGardenPath,rotateTidePiece,GEAR_AXLES,GEAR_RADII,gearNetwork} from '../dist/workshop-mid-models.js';
import {SEWING_LEVELS,wax} from '../dist/harsh-games-1.js';
import {gears,tideBridge} from '../dist/workshop-mid-games.js';

test('every randomized tide garden has exactly one arrangement and a route through both flowers',()=>{
 const variants=new Set();
 for(let variant=0;variant<TIDE_VARIANT_COUNT;variant++){
  const garden=createTideGarden(Math.random,variant),answer=solveTideGarden(garden);
  assert.equal(answer.count,1,`variant ${variant}`);variants.add(JSON.stringify(garden.rocks));
  assert.ok(garden.cells.length-garden.pieces.reduce((n,p)=>n+p.length,0)>=5,'unused water remains');
  assert.equal(solveTideGarden({...garden,flowers:[]}).count,2,'flower visits constrain the route independently');
  const path=tideGardenPath(answer.solution,garden);assert.ok(path);assert.deepEqual(path[0],garden.start);assert.deepEqual(path.at(-1),garden.end);
  for(const flower of garden.flowers)assert.ok(path.some(p=>p[0]===flower[0]&&p[1]===flower[1]));
  assert.equal(tideGardenPath(answer.solution.slice(0,3),garden),null);
 }
 assert.equal(variants.size,8);
 assert.notEqual(createTideGarden(()=>.1).variant,createTideGarden(()=>.1).variant);
});

test('two-dimensional gear puzzle has one complete arrangement, wrong sizes jam and spare axes do not bypass it',()=>{
 const intended=GEAR_RADII.map((r,slot)=>({r,slot}));assert.equal(gearNetwork(intended).complete,true);
 assert.ok(new Set(GEAR_AXLES.slice(0,5).map(p=>p.y)).size>3);
 let solutions=0;function search(pieces,used){if(pieces.length===5){if(gearNetwork(pieces).complete)solutions++;return;}for(let slot=0;slot<GEAR_AXLES.length;slot++)if(!(used>>slot&1))search([...pieces,{r:GEAR_RADII[pieces.length],slot}],used|1<<slot);}
 search([],0);assert.equal(solutions,1);
 const wrong=intended.map(p=>({...p}));[wrong[0].r,wrong[1].r]=[wrong[1].r,wrong[0].r];assert.equal(gearNetwork(wrong).jammed,true);
 assert.equal(gearNetwork(intended.slice(0,4)).complete,false);
});

test('second sewing stage changes topology and both stages have playable Hamiltonian routes',()=>{
 const solutions=SEWING_LEVELS.map(level=>{function visit(path){const end=path.at(-1);if(end===level.end)return path.length===level.points.length?path:null;for(const n of level.edges.flatMap(([u,v])=>u===end?[v]:v===end?[u]:[])){if(path.includes(n))continue;const result=visit([...path,n]);if(result)return result;}return null;}return visit([level.start]);});
 assert.ok(solutions.every(Boolean));assert.notDeepEqual(SEWING_LEVELS[0].edges,SEWING_LEVELS[1].edges);
 assert.notEqual(SEWING_LEVELS[0].start,SEWING_LEVELS[1].start);assert.notEqual(SEWING_LEVELS[0].end,SEWING_LEVELS[1].end);
 assert.ok(SEWING_LEVELS[1].points.some(([x,y])=>!Number.isInteger(x)||!Number.isInteger(y)));
});


test('wax waits at the next layer until the handle is moved again',()=>{
 const listeners=new Map(),arcs=[],texts=[];let loop;
 const q=new Proxy({arc:(...p)=>arcs.push(p),fillText:t=>texts.push(t)}, {get:(o,k)=>o[k]??(()=>{})});
 const canvas={setPointerCapture(){}};
 wax({canvas:()=>({canvas,ctx:q,point:e=>e}),listen:(_,name,fn)=>listeners.set(name,fn),loop:fn=>loop=fn,tone(){},finish(){}});
 const step=n=>{for(let i=0;i<n;i++){arcs.length=0;texts.length=0;loop(1/60);}};
 step(120);assert.equal(arcs.find(p=>p[2]===9)[1],-132);
 listeners.get('pointerdown')({x:550,y:185,pointerId:1});step(60);assert.equal(arcs.find(p=>p[2]===9)[1],-132);
 listeners.get('pointermove')({x:550,y:187});listeners.get('pointerup')({});
 step(660);assert.ok(texts.includes('2 / 3'));assert.equal(arcs.find(p=>p[2]===9)[1],-132);
 step(300);assert.equal(arcs.find(p=>p[2]===9)[1],-132);
 listeners.get('pointerdown')({x:550,y:185,pointerId:2});listeners.get('pointermove')({x:550,y:187});listeners.get('pointerup')({});step(60);assert.ok(arcs.find(p=>p[2]===9)[1]>-132);
 listeners.get('pointerdown')({x:550,y:187,pointerId:3});
 for(let i=0;i<900&&!texts.includes('3 / 3');i++){
  const [x,y]=arcs.find(p=>p[2]===9),target=Math.sin((y+132)/264*Math.PI*2)*30,velocity=Math.cos((y+132)/264*Math.PI*2)*30*Math.PI*2/264*37+(target-x)*3;
  const angle=Math.asin(Math.max(-.4,Math.min(.4,velocity*2.2/310)));
  listeners.get('pointermove')({x:330+Math.cos(angle)*220,y:185+Math.sin(angle)*220});step(1);
 }
 assert.ok(texts.includes('3 / 3'));step(180);assert.equal(arcs.find(p=>p[2]===9)[1],-132);
});

function harness(){const events=new Map(),labels=[];let loop,result,time=0;const canvas={setPointerCapture(){}};
 const ctx=new Proxy({fillText:(...v)=>labels.push(v)}, {get:(o,k)=>o[k]??(()=>{})});
 const api={canvas:()=>({canvas,ctx,point:e=>e}),listen:(_,ev,fn)=>events.set(ev,fn),loop:fn=>loop=fn,iconButton:()=>({disabled:false}),finish:score=>result=score};
 return{api,labels,drag(from,to){events.get('pointerdown')({x:from[0],y:from[1],pointerId:1});events.get('pointermove')({x:to[0],y:to[1]});events.get('pointerup')({});},step(n=1){for(let i=0;i<n;i++){labels.length=0;time+=1/60;loop(1/60,time);}},get result(){return result;}};
}

test('gear controls allow all five pieces to be placed and finish through the actual game loop',()=>{
 const h=harness();gears(h.api);h.step();
 const tray=h.labels.filter(([s,x,y])=>GEAR_RADII.includes(Number(s))&&y===328).map(([s,x])=>({r:Number(s),x}));assert.equal(tray.length,5);
 for(const p of tray){const slot=GEAR_RADII.indexOf(p.r);h.drag([p.x,327],[GEAR_AXLES[slot].x,GEAR_AXLES[slot].y]);h.step();}
 h.step(80);assert.equal(h.result,100);
});

test('tide garden tray scaling and pointer placement reach the solved board and finish',()=>{
 const garden=createTideGarden(Math.random,0),solution=solveTideGarden(garden).solution,h=harness(),random=Math.random;
 Math.random=()=>0;try{tideBridge(h.api,garden);}finally{Math.random=random;}
 for(const p of solution){const [x,y]=garden.pieces[p.index][0];h.drag([35+(x+.5)*21,32+p.index*91+(y+.5)*21],[garden.ox+(p.gx+x+.5)*garden.size,garden.oy+(p.gy+y+.5)*garden.size]);h.step();}
 h.step(1800);assert.equal(h.result,100);
});



test('second sewing stage has one solution that repeatedly enters and leaves the inner holes',()=>{
 const level=SEWING_LEVELS[1],solutions=[];function walk(path){const current=path.at(-1);if(current===level.end){if(path.length===level.points.length)solutions.push(path);return;}for(const next of level.edges.flatMap(([a,b])=>a===current?[b]:b===current?[a]:[]))if(!path.includes(next))walk([...path,next]);}walk([level.start]);
 assert.equal(solutions.length,1);const route=solutions[0];assert.ok(route.slice(0,5).some(i=>i>=8));assert.ok(route.reduce((n,v,i)=>n+(i>0&&(route[i-1]<8)!==(v<8)?1:0),0)>=6);
 assert.deepEqual(route,[0,1,9,2,3,4,10,5,6,11,7,8,12]);
 for(const [a,b]of level.edges){const [x,y]=level.points[a],[X,Y]=level.points[b],length=(X-x)**2+(Y-y)**2;for(let i=0;i<level.points.length;i++){if(i===a||i===b)continue;const [px,py]=level.points[i],t=((px-x)*(X-x)+(py-y)*(Y-y))/length;if(t>0&&t<1)assert.ok(Math.hypot(px-x-(X-x)*t,py-y-(Y-y)*t)>1,'an edge must not pass through another sewing hole');}}
});

test('rotating placed stones preserves their anchor and rejected turns preserve the complete previous placement',()=>{
 const garden={width:4,height:4,cells:Array.from({length:16},(_,i)=>[i%4,Math.floor(i/4)])},piece={cells:[[0,0],[1,0],[2,0]],gx:1,gy:1,x:334,y:118,placed:true};
 assert.equal(rotateTidePiece(piece,garden),true);assert.deepEqual(piece.cells,[[0,0],[0,1],[0,2]]);assert.equal(piece.gx,1);assert.equal(piece.gy,1);assert.equal(piece.x,334);assert.equal(piece.y,118);assert.equal(piece.placed,true);
 const blocker={cells:[[0,0]],gx:2,gy:1,placed:true},before=structuredClone(piece);assert.equal(rotateTidePiece(piece,garden,[piece,blocker]),false);assert.deepEqual(piece,before);
 const edge={cells:[[0,0],[1,0],[2,0]],gx:1,gy:3,x:334,y:216,placed:true},saved=structuredClone(edge);assert.equal(rotateTidePiece(edge,garden),false);assert.deepEqual(edge,saved);
});
