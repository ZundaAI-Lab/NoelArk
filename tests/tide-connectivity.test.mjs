import test from 'node:test';
import assert from 'node:assert/strict';
import {TIDE_VARIANT_COUNT,createTideGarden,solveTideGarden,tideGardenPath,cellOrientations} from '../dist/workshop-mid-models.js';
import {tideBridge} from '../dist/workshop-mid-games.js';
const key=p=>p.join(',');

function componentConnects(placed,garden){
 const cells=new Set(placed.flatMap(p=>p.cells.map(([x,y])=>key([p.gx+x,p.gy+y]))));
 if(!cells.has(key(garden.start)))return false;
 const seen=new Set([key(garden.start)]),queue=[garden.start];
 for(const [x,y]of queue)for(const next of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]])if(cells.has(key(next))&&!seen.has(key(next))){seen.add(key(next));queue.push(next);}
 return [garden.end,...garden.flowers].every(p=>seen.has(key(p)));
}

test('every legal subset of the eight generated gardens needs all four groups physically',()=>{
 assert.equal(TIDE_VARIANT_COUNT,8);
 for(let variant=0;variant<TIDE_VARIANT_COUNT;variant++){
  const garden=createTideGarden(()=>0,variant),water=new Set(garden.cells.map(key));
  const options=garden.pieces.map((piece,index)=>cellOrientations(piece).flatMap(cells=>Array.from({length:30},(_,i)=>({index,cells,gx:i%6,gy:Math.floor(i/6)})).filter(p=>p.cells.every(([x,y])=>water.has(key([x+p.gx,y+p.gy]))))));
  let tested=0;
  function visit(index,placed,occupied){
   if(index===4){tested++;assert.equal(componentConnects(placed,garden),false,`variant ${variant}, ${placed.length} groups`);return;}
   visit(index+1,placed,occupied);
   if(placed.length===3)return;
   for(const piece of options[index]){const cells=piece.cells.map(([x,y])=>key([piece.gx+x,piece.gy+y]));if(cells.every(c=>!occupied.has(c)))visit(index+1,[...placed,piece],new Set([...occupied,...cells]));}
  }
  visit(0,[],new Set());assert.ok(tested>50);
  assert.equal(solveTideGarden(garden,1,3).count,0);
  const answer=solveTideGarden(garden);assert.equal(answer.count,1);assert.equal(componentConnects(answer.solution,garden),true);
  assert.ok(garden.cells.length-18>=7,'open water and unused placement choices remain');
 }
});

test('a visibly connected three-group route is accepted without a hidden piece-count condition',()=>{
 // Actual reproduction from the removed old variant: all four landmarks are
 // joined by three pieces, but the old length===4 gate rejected this route.
 const placed=[
  {cells:[[0,0],[0,1],[0,2],[0,3]],gx:1,gy:0},
  {cells:[[1,0],[2,0],[0,1],[1,1],[2,1]],gx:1,gy:3},
  {cells:[[0,0],[1,0],[2,0],[1,1],[2,1],[1,2]],gx:3,gy:2}
 ];
 const garden={width:6,height:5,cells:placed.flatMap(p=>p.cells.map(([x,y])=>[p.gx+x,p.gy+y])),start:[2,4],end:[1,0],flowers:[[1,3],[5,3]]};
 assert.equal(componentConnects(placed,garden),true);assert.ok(tideGardenPath(placed,garden));
});

const branchGarden=()=>({width:5,height:3,size:49,ox:285,oy:69,rocks:[],cells:Array.from({length:15},(_,i)=>[i%5,Math.floor(i/5)]),start:[0,1],end:[4,2],flowers:[[1,0],[3,2]],pieces:[[[1,0],[0,1],[1,1]],[[0,0],[1,0]],[[0,0],[1,0]],[[0,0]]]});
const branchPlacement=[{index:0,cells:[[1,0],[0,1],[1,1]],gx:0,gy:0},{index:1,cells:[[0,0],[1,0]],gx:2,gy:1},{index:2,cells:[[0,0],[1,0]],gx:3,gy:2}];
test('the traveler can return from a flower on a branch before continuing to the flag',()=>{
 const garden=branchGarden(),path=tideGardenPath(branchPlacement,garden);
 assert.ok(path);assert.deepEqual(path[0],garden.start);assert.deepEqual(path.at(-1),garden.end);
 assert.equal(path.filter(p=>key(p)==='1,1').length,2);
 for(const flower of garden.flowers)assert.ok(path.some(p=>key(p)===key(flower)));
 const gap=branchPlacement.map(p=>({...p}));gap[1]={...gap[1],cells:[[1,0]]};assert.equal(tideGardenPath(gap,garden),null,'a one-cell gap is not traversable');
 const diagonal={...garden,start:[0,0],end:[1,1],flowers:[]};assert.equal(tideGardenPath([{cells:[[0,0],[1,1]],gx:0,gy:0}],diagonal),null,'touching only at corners is not an edge');
 assert.ok(tideGardenPath([{cells:[[0,0]],gx:0,gy:0}],{cells:[[0,0]],start:[0,0],end:[0,0],flowers:[[0,0]]}));
});

test('actual drop events start the walk immediately when three groups join the landmarks',()=>{
 const garden=branchGarden(),events=new Map(),canvas={setPointerCapture(){}};let loop,result;
 const q=new Proxy({},{get:()=>()=>{}}),saved=Math.random;
 try{Math.random=()=>0;tideBridge({canvas:()=>({canvas,ctx:q,point:e=>e}),listen:(_,event,fn)=>events.set(event,fn),loop:fn=>loop=fn,finish:score=>result=score},garden);}finally{Math.random=saved;}
 for(const p of branchPlacement){const [x,y]=p.cells[0],from={x:35+(x+.5)*21,y:32+p.index*91+(y+.5)*21,pointerId:1};events.get('pointerdown')(from);events.get('pointermove')({x:garden.ox+(p.gx+x+.5)*49,y:garden.oy+(p.gy+y+.5)*49,pointerId:1});events.get('pointerup')({pointerId:1});}
 for(let n=0;n<400&&result===undefined;n++)loop(1/60);
 assert.equal(result,100,'the unused fourth group cannot suppress an already walkable route');
});
