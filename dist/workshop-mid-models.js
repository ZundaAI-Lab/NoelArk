const key=p=>p.join(',');
export function normalizeCells(cells){const x=Math.min(...cells.map(p=>p[0])),y=Math.min(...cells.map(p=>p[1]));return cells.map(p=>[p[0]-x,p[1]-y]).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);}
export function cellOrientations(cells){const result=[];for(let i=0;i<4;i++){cells=normalizeCells(cells);if(!result.some(p=>JSON.stringify(p)===JSON.stringify(cells)))result.push(cells);cells=cells.map(([x,y])=>[-y,x]);}return result;}
const GARDENS=[
 [[0,1],[0,2],[0,3],[1,3],[1,4],[2,4],[2,3],[3,3],[4,3],[4,2],[4,1],[5,1],[5,0],[4,0],[3,0],[3,1],[2,1],[2,0]],
 [[0,2],[0,1],[0,0],[1,0],[2,0],[3,0],[3,1],[3,2],[4,2],[4,1],[4,0],[5,0],[5,1],[5,2],[5,3],[5,4],[4,4],[3,4]]
];
// Open water remains unused in the solution. These spaces offer alternative
// routes, so visiting both flowers matters independently of reaching the flag.
const OPEN_WATER=[[[1,0],[3,4],[2,2],[0,0],[5,2],[0,4],[5,4],[5,3]],[[2,4],[2,1],[1,4],[2,3],[0,4],[4,3],[1,2]]];
const GARDEN_FLOWERS=[[[2,3],[5,0]],[[3,2],[5,3]]];
export const TIDE_VARIANT_COUNT=GARDENS.length*4;
let previousGarden=-1;
export function createTideGarden(random=Math.random,variant){
 let selected=variant??Math.min(TIDE_VARIANT_COUNT-1,Math.floor(random()*TIDE_VARIANT_COUNT));if(variant===undefined&&selected===previousGarden)selected=(selected+1)%TIDE_VARIANT_COUNT;previousGarden=selected;
 const reflect=p=>[selected%4&1?5-p[0]:p[0],selected%4&2?4-p[1]:p[1]];
 const template=Math.floor(selected/4),route=GARDENS[template].map(reflect),cells=[...route,...OPEN_WATER[template].map(reflect)],set=new Set(cells.map(key));
 const pieces=[route.slice(0,3),route.slice(3,7),route.slice(7,12),route.slice(12)].map(normalizeCells);
 return {width:6,height:5,size:49,ox:285,oy:69,variant:selected,cells,start:route[0],end:route.at(-1),flowers:GARDEN_FLOWERS[template].map(reflect),pieces,
  rocks:Array.from({length:30},(_,i)=>[i%6,Math.floor(i/6)]).filter(p=>!set.has(key(p)))};
}
// Count legal stone arrangements that connect the start, flowers and flag.
// Unoccupied water is allowed; this is deliberately not an exact-cover puzzle.
export function solveTideGarden(garden,limit=2,maxPieces=garden.pieces.length){
 const cells=new Set(garden.cells.map(key)),bit=(x,y)=>1<<(y*garden.width+x),terminals=[garden.start,garden.end,...garden.flowers].reduce((mask,[x,y])=>mask|bit(x,y),0);
 const placements=garden.pieces.map((piece,index)=>({index,options:cellOrientations(piece).flatMap(shape=>Array.from({length:garden.width*garden.height},(_,i)=>{
  const gx=i%garden.width,gy=Math.floor(i/garden.width),keys=shape.map(([x,y])=>key([gx+x,gy+y]));
  return keys.every(k=>cells.has(k))?{index,cells:shape,gx,gy,mask:shape.reduce((mask,[x,y])=>mask|bit(gx+x,gy+y),0)}:null;
 }).filter(Boolean))})).sort((a,b)=>a.options.length-b.options.length);
 const remaining=Array(placements.length+1).fill(0);for(let i=placements.length-1;i>=0;i--)remaining[i]=remaining[i+1]|placements[i].options.reduce((mask,p)=>mask|p.mask,0);
 let count=0,solution=null;
 function search(index,covered,placed){
  if(count>=limit||((covered|remaining[index])&terminals)!==terminals)return;
  if(index===placements.length){if(tideGardenPath(placed,garden)){count++;solution=placed;}return;}
  search(index+1,covered,placed);
  if(placed.length<maxPieces)for(const p of placements[index].options)if(!(p.mask&covered))search(index+1,covered|p.mask,[...placed,p]);
 }
 search(0,0,[]);return {count,solution};
}
export function tideGardenPath(placed,garden){
 const keys=placed.flatMap(p=>p.cells.map(([x,y])=>key([p.gx+x,p.gy+y]))),occupied=new Set(keys),water=new Set(garden.cells.map(key));
 if(keys.length!==occupied.size||keys.some(k=>!water.has(k))||!occupied.has(key(garden.start)))return null;
 const expectedMask=(1<<garden.flowers.length)-1;
 const start=key(garden.start),initialMask=garden.flowers.reduce((mask,p,i)=>mask|(key(p)===start?1<<i:0),0),queue=[{path:[garden.start],mask:initialMask}],seen=new Set([start+','+initialMask]);
 for(let i=0;i<queue.length;i++){
  const {path,mask}=queue[i],[x,y]=path.at(-1);if(x===garden.end[0]&&y===garden.end[1]&&mask===expectedMask)return path;
  for(const [dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const p=[x+dx,y+dy],k=key(p),flower=garden.flowers.findIndex(f=>key(f)===k),m=mask|(flower<0?0:1<<flower),state=k+','+m;if(occupied.has(k)&&!seen.has(state)){seen.add(state);queue.push({path:[...path,p],mask:m});}}
 }
 return null;
}
export function rotateTidePiece(piece,garden,others=[]){
 const rotated=normalizeCells(piece.cells.map(([x,y])=>[-y,x]));
 if(piece.placed){const water=new Set(garden.cells.map(key)),occupied=new Set(others.filter(p=>p!==piece&&p.placed).flatMap(p=>p.cells.map(([x,y])=>key([p.gx+x,p.gy+y]))));
  if(rotated.some(([x,y])=>!water.has(key([piece.gx+x,piece.gy+y]))||occupied.has(key([piece.gx+x,piece.gy+y]))))return false;
 }
 piece.cells=rotated;return true;
}
export const GEAR_RADII=[32,48,24,56,40];
export const GEAR_AXLES=[{x:120,y:140},{x:184,y:92},{x:227.2,y:149.6},{x:291.2,y:101.6},{x:368,y:159.2},{x:171,y:233},{x:450,y:75}];
export const GEAR_SOURCE={x:68,y:140,r:20},GEAR_OUTPUT={x:428,y:159.2,r:20};
export function gearNetwork(pieces){
 const placed=pieces.filter(p=>p.slot>=0),nodes=[GEAR_SOURCE,...placed.map(p=>({...GEAR_AXLES[p.slot],r:p.r,piece:p})),GEAR_OUTPUT];
 const jammed=nodes.some((a,i)=>nodes.slice(i+1).some(b=>Math.hypot(a.x-b.x,a.y-b.y)<a.r+b.r-3));
 if(jammed)return{live:[],complete:false,jammed:true};
 const seen=new Set([0]),queue=[0];for(let i=0;i<queue.length;i++){const a=nodes[queue[i]];nodes.forEach((b,j)=>{if(!seen.has(j)&&Math.abs(Math.hypot(a.x-b.x,a.y-b.y)-a.r-b.r)<2){seen.add(j);queue.push(j);}});}
 const live=[...seen].map(i=>nodes[i].piece).filter(Boolean);return{live,complete:placed.length===5&&live.length===5&&seen.has(nodes.length-1),jammed:false};
}
export const HAT_FITTINGS=[{x:456,y:207,width:30,angle:-.12},{x:440,y:224,width:39,angle:.18},{x:470,y:200,width:25,angle:-.24}];
export function createHatFitting(round=0){return{x:144,y:131,width:[44,24,40][round],angle:[.35,-.36,.3][round]};}
export function hatFits(hat,target){const angle=Math.atan2(Math.sin(hat.angle-target.angle),Math.cos(hat.angle-target.angle));return Math.hypot(hat.x-target.x,hat.y-target.y)<9&&Math.abs(hat.width-target.width)<4&&Math.abs(angle)<.11;}
