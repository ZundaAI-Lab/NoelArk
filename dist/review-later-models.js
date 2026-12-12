// Rules used by the revised workshops; randomness is injectable for validation.
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function shuffled(values,random=Math.random){const a=[...values];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}

export const DIVE_LIMIT=60,DIVE_AIR_RATE=.055;
export function clamPosition(index,time){const homes=[[155,300],[335,335],[535,285]];return{x:homes[index][0]+Math.sin(time*.36+index*2.1)*26,y:homes[index][1]+Math.sin(time*.27+index*1.8)*10};}
export function jellyPosition(index,time){return{x:330+Math.sin(time*(.58+index*.13)+index*2.7)*(index?215:180),y:158+index*78+Math.sin(time*.85+index)*24,r:19};}

export function createMirrorPuzzle(random=Math.random){
 const upper=Math.floor(random()*2),lower=3+Math.floor(random()*2),left=1+Math.floor(random()*2),right=4+Math.floor(random()*2),flipped=random()<.5;
 const row=y=>flipped?4-y:y;
 const solution=[{x:left,y:row(lower),slash:!flipped},{x:left,y:row(upper),slash:!flipped},{x:right,y:row(upper),slash:flipped},{x:right,y:row(2),slash:flipped}];
 const puzzle={width:7,height:5,start:[-1,row(lower)],exit:[7,row(2)],walls:[],solution};
 const occupied=new Set();let [x,y]=puzzle.start,dx=1,dy=0;
 for(let n=0;n<40;n++){x+=dx;y+=dy;if(x<0||x>=7||y<0||y>=5)break;occupied.add(x+','+y);const m=solution.find(m=>m.x===x&&m.y===y);if(m)[dx,dy]=m.slash?[-dy,-dx]:[dy,dx];}
 const candidates=[];for(let y=0;y<5;y++)for(let x=0;x<7;x++)if(!occupied.has(x+','+y))candidates.push([x,y]);
 puzzle.walls=shuffled(candidates,random).slice(0,6);
 const slots=[];for(let y=0;y<5;y++)for(let x=0;x<7;x++)if(!puzzle.walls.some(p=>p[0]===x&&p[1]===y))slots.push([x,y]);
 puzzle.initial=shuffled(slots,random).slice(0,4).map(([x,y])=>({x,y,slash:random()<.5}));
 if(traceMirrorGrid(puzzle,puzzle.initial).success)puzzle.initial[0].slash=!puzzle.initial[0].slash;
 return puzzle;
}
export function traceMirrorGrid(puzzle,mirrors){
 let [x,y]=puzzle.start,dx=1,dy=0;const path=[[x,y]],hits=new Set(),seen=new Set();
 for(let n=0;n<150;n++){
  x+=dx;y+=dy;path.push([x,y]);
  if(x<0||x>=puzzle.width||y<0||y>=puzzle.height)return{path,hits:[...hits],success:x===puzzle.exit[0]&&y===puzzle.exit[1]&&dx===1&&hits.size===4};
  if(puzzle.walls.some(p=>p[0]===x&&p[1]===y))break;
  const state=[x,y,dx,dy].join(',');if(seen.has(state))break;seen.add(state);
  const i=mirrors.findIndex(m=>m.x===x&&m.y===y);if(i>=0){hits.add(i);[dx,dy]=mirrors[i].slash?[-dy,-dx]:[dy,dx];}
 }
 return{path,hits:[...hits],success:false};
}

export function dispatchPlan(order,jobs){let time=0,previous=null;const arrivals=new Map();return order.map(id=>{const j=jobs[id],connection=j.after===null?0:arrivals.get(j.after),ready=connection===undefined?Infinity:connection+(j.after===null?0:2),change=previous!==null&&jobs[previous].direction!==j.direction?2:0,start=Math.max(time+change,j.at,ready),end=start+j.duration;time=end;previous=id;arrivals.set(id,end);return{id,start,end,onTime:Number.isFinite(end)&&end<=j.deadline,connection:ready,change};});}
function permutations(a){if(!a.length)return[[]];return a.flatMap((x,i)=>permutations(a.filter((_,j)=>i!==j)).map(p=>[x,...p]));}
const ORDERS=permutations([0,1,2,3,4,5]);
export function validDispatchOrders(jobs){return ORDERS.filter(order=>dispatchPlan(order,jobs).every(p=>p.onTime));}
export function createDispatchPuzzle(random=Math.random){
 for(let attempt=0;attempt<300;attempt++){
  const solution=shuffled([0,1,2,3,4,5],random),jobs=Array.from({length:6},()=>({at:Math.floor(random()*19),duration:2+Math.floor(random()*5),direction:1,after:null,deadline:99}));
  const plan=dispatchPlan(solution,jobs);plan.forEach(p=>jobs[p.id].deadline=p.end+Math.floor(random()*9));
  const earliestDeadline=[0,1,2,3,4,5].sort((a,b)=>jobs[a].deadline-jobs[b].deadline);
  if(dispatchPlan(earliestDeadline,jobs).every(p=>p.onTime))continue;
  const solutions=validDispatchOrders(jobs);if(solutions.length===1){let initial=shuffled(solution,random);if(initial.every((v,i)=>v===solution[i]))initial=initial.slice(1).concat(initial[0]);return{jobs,solution,initial};}
 }
 // Always-solvable fallback also has a unique sequence (validated in tests).
 const base=[{at:0,duration:4,deadline:12},{at:4,duration:3,deadline:8},{at:7,duration:2,deadline:10},{at:9,duration:5,deadline:14},{at:14,duration:2,deadline:16},{at:16,duration:3,deadline:19}];
 const solution=shuffled([0,1,2,3,4,5],random),jobs=[],scale=1+Math.floor(random()*2),offset=Math.floor(random()*4);
 base.forEach((j,i)=>jobs[solution[i]]={at:j.at*scale+offset,duration:j.duration*scale,deadline:j.deadline*scale+offset,direction:1,after:null});
 return{jobs,solution,initial:[...solution.slice(1),solution[0]]};
}

export function waveformValue(x,frequency,phase=0){return Math.sin(x*frequency*Math.PI*2+phase);}
export function waveformMatch(actual,target){return clamp(1-Math.abs(actual-target)/.3,0,1);}
export function sliceMatch(actual,target){
 const ids=new Set([...actual,...target].map(f=>f.i));if(!ids.size)return 100;
 let loss=0;for(const id of ids){const a=actual.find(f=>f.i===id),b=target.find(f=>f.i===id);loss+=!a||!b?1:clamp((Math.abs(a.x-b.x)*.7+Math.abs(a.r-b.r)*1.4)/55,0,1);}
 return Math.round(100*(1-loss/ids.size));
}
export const NECTAR_FLOWERS=[{x:170,y:95,nectar:1},{x:465,y:85,nectar:2},{x:560,y:210,nectar:1},{x:455,y:310,nectar:1},{x:195,y:310,nectar:2},{x:95,y:205,nectar:2}];
export const NECTAR_HIVE={x:330,y:200},NECTAR_CAPACITY=3,NECTAR_GOAL=9;
export const NECTAR_OBSTACLES=[{x:315,y:70,r:27,kind:'pond'},{x:515,y:133,r:25,kind:'pond'},{x:330,y:327,r:23,kind:'bed'}];
export const NECTAR_DISTANCE_BUDGET=2070,NECTAR_WIND=.3;
export const nectarPoint=i=>i===6?NECTAR_HIVE:NECTAR_FLOWERS[i];
export function nectarFlightCost(a,b){const d=Math.hypot(b.x-a.x,b.y-a.y);return d?d/(1+NECTAR_WIND*(b.x-a.x)/d):0;}
export function nectarSegmentClear(a,b){return !NECTAR_OBSTACLES.some(o=>{const dx=b.x-a.x,dy=b.y-a.y,t=clamp(((o.x-a.x)*dx+(o.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(o.x-a.x-t*dx,o.y-a.y-t*dy)<o.r+9;});}
export function nectarRoute(route,previous={}){let carried=0,banked=previous.banked??0,valid=true,distance=0,last=NECTAR_HIVE;const visited=new Set(previous.visited??[]);for(const i of route){const p=nectarPoint(i);if(!p){valid=false;continue;}if(!nectarSegmentClear(last,p))valid=false;distance+=nectarFlightCost(last,p);last=p;if(i===6){if(!carried)valid=false;banked+=carried;carried=0;}else{if(visited.has(i)){valid=false;continue;}visited.add(i);carried+=p.nectar;if(carried>NECTAR_CAPACITY)valid=false;}}return{valid,carried,banked,visited,distance,complete:valid&&banked===NECTAR_GOAL&&carried===0};}
// The physical routes retain partial loads. Only completing all deliveries within
// the visible flight budget clears the puzzle; colours never constrain the route.
export function nectarDistanceRange(){
 const memo=new Map();
 function visit(mask,last,load){const key=[mask,last,load].join(',');if(memo.has(key))return memo.get(key);if(mask===63&&last===6)return{min:0,max:0};let min=Infinity,max=-Infinity;
  const next=[];if(last!==6&&load>0)next.push(6);for(let i=0;i<6;i++)if(!(mask&(1<<i))&&load+NECTAR_FLOWERS[i].nectar<=3)next.push(i);
  for(const i of next){const a=nectarPoint(last),b=nectarPoint(i);if(!nectarSegmentClear(a,b))continue;const tail=visit(i===6?mask:mask|(1<<i),i,i===6?0:load+NECTAR_FLOWERS[i].nectar),cost=nectarFlightCost(a,b);min=Math.min(min,cost+tail.min);max=Math.max(max,cost+tail.max);}
  const result={min,max};memo.set(key,result);return result;
 }
 return visit(0,6,0);
}

const cellKey=p=>p.join(',');
export function minimumRootNetwork(puzzle){
 const cells=[];for(let y=0;y<5;y++)for(let x=0;x<7;x++)if(!puzzle.walls.some(p=>p[0]===x&&p[1]===y))cells.push([x,y]);
 const ids=new Map(cells.map((p,i)=>[cellKey(p),i])),n=cells.length,costs=cells.map(p=>cellKey(p)===cellKey(puzzle.start)?0:puzzle.stones.some(t=>cellKey(t)===cellKey(p))?2:1),adj=cells.map(([x,y])=>[[x+1,y],[x-1,y],[x,y+1],[x,y-1]].map(p=>ids.get(cellKey(p))).filter(i=>i!==undefined));
 const terminals=[puzzle.start,...puzzle.targets],size=1<<terminals.length,dp=Array.from({length:size},()=>Array(n).fill(Infinity)),parents=Array.from({length:size},()=>Array(n).fill(null));
 terminals.forEach((p,i)=>{const v=ids.get(cellKey(p));dp[1<<i][v]=costs[v];parents[1<<i][v]={terminal:true};});
 for(let mask=1;mask<size;mask++){
  for(let part=(mask-1)&mask;part;part=(part-1)&mask){const other=mask^part;if(!other||part>other)continue;for(let v=0;v<n;v++){const score=dp[part][v]+dp[other][v]-costs[v];if(score<dp[mask][v]){dp[mask][v]=score;parents[mask][v]={part,other};}}}
  const closed=new Set();for(let step=0;step<n;step++){let u=-1;for(let v=0;v<n;v++)if(!closed.has(v)&&(u<0||dp[mask][v]<dp[mask][u]))u=v;if(u<0||!Number.isFinite(dp[mask][u]))break;closed.add(u);for(const v of adj[u])if(dp[mask][u]+costs[v]<dp[mask][v]){dp[mask][v]=dp[mask][u]+costs[v];parents[mask][v]={from:u};}}
 }
 const mask=size-1,best=Math.min(...dp[mask]);if(!Number.isFinite(best))return null;const found=new Set();function visit(m,v){found.add(v);const p=parents[m][v];if(p?.from!==undefined)visit(m,p.from);else if(p?.part){visit(p.part,v);visit(p.other,v);}}visit(mask,dp[mask].indexOf(best));return{cost:best,nodes:[...found].map(i=>cells[i])};
}
export function createRootPuzzle(random=Math.random){
 for(let attempt=0;attempt<40;attempt++){
  const start=[3,2],targets=[[Math.floor(random()*2),0],[5+Math.floor(random()*2),0],[Math.floor(random()*2),4],[5+Math.floor(random()*2),4]],protectedCells=[start,...targets].map(cellKey),others=[];
  for(let y=0;y<5;y++)for(let x=0;x<7;x++)if(!protectedCells.includes(cellKey([x,y])))others.push([x,y]);
  const pool=shuffled(others,random),puzzle={start,targets,walls:pool.slice(0,5),stones:pool.slice(5,11)},solution=minimumRootNetwork(puzzle);
  if(solution&&solution.cost>=13&&solution.cost<=24)return{...puzzle,budget:solution.cost+1,solution};
 }
 const puzzle={start:[3,2],targets:[[0,0],[6,0],[0,4],[6,4]],walls:[],stones:[[2,2],[4,2],[3,1],[3,3]]},solution=minimumRootNetwork(puzzle);return{...puzzle,budget:solution.cost+1,solution};
}
export function rootWater(puzzle,nodes){return puzzle.budget-nodes.reduce((sum,p)=>sum+(cellKey(p)===cellKey(puzzle.start)?0:puzzle.stones.some(t=>cellKey(t)===cellKey(p))?2:1),0);}
