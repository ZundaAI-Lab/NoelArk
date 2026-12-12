// Every letter moves at the same speed along the pipe that is actually drawn.
export const MAIL_SPEED=64,MAIL_COLUMNS=[87,262,437],MAIL_ROWS=[151,221,291],MAIL_WIDTH=136;
export const MAIL_ORDERS=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
const detour=(y,n)=>[[0,y],...Array.from({length:n*2},(_,i)=>[20+96/(n*2-1)*i,y+(i%2?-22:22)]),[136,y]];
export const MAIL_PIPES=[
 [
  [[0,0],[12,-20],[24,20],[36,0],[112,70],[136,70]],
  [[0,70],[24,70],[112,0],[136,0]],
  [[0,140],[136,140]]
 ],
 [
  [[0,0],[136,0]],
  [[0,70],[28,70],[100,140],[112,119],[124,140],[136,140]],
  [[0,140],[28,140],[108,70],[136,70]]
 ],
 [
  [[0,0],[15,0],[30,-20],[45,20],[60,-20],[75,20],[90,-20],[105,20],[120,0],[136,0]],
  [[0,70],[136,70]],
  detour(140,2)
 ]
];
export const MAIL_CONFIGURATIONS=MAIL_ORDERS.flatMap(order=>Array.from({length:8},(_,mask)=>order.map((id,i)=>({id,flip:!!(mask&(1<<i))}))));
export const mailLength=points=>points.slice(1).reduce((n,p,i)=>n+Math.hypot(p[0]-points[i][0],p[1]-points[i][1]),0);
export function mailTilePaths(tile){return MAIL_PIPES[tile.id].map(path=>path.map(([x,y])=>[x,tile.flip?140-y:y])).sort((a,b)=>a[0][1]-b[0][1]);}
export function mailJourneys(config){
 const journeys=[0,1,2].map(mail=>{
  let lane=mail;const points=[[40,MAIL_ROWS[lane]]],checkpoints=[];
  config.forEach((tile,column)=>{const path=mailTilePaths(tile)[lane];points.push(...path.map(([x,y])=>[MAIL_COLUMNS[column]+x,MAIL_ROWS[0]+y]));lane=Math.round(path.at(-1)[1]/70);checkpoints.push(mailLength(points));});
  points.push([615,MAIL_ROWS[lane]]);return{mail,destination:lane,points,checkpoints,distance:mailLength(points)};
 });
 for(const journey of journeys)journey.rank=1+journeys.filter(other=>other.distance<journey.distance-1e-7).length;
 return journeys;
}
export function mailPointAt(points,distance){
 let rest=Math.max(0,distance);
 for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],length=Math.hypot(b[0]-a[0],b[1]-a[1]);if(rest<=length){const f=length?rest/length:0;return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];}rest-=length;}
 return [...points.at(-1)];
}
export function mailOrderMatches(plan,config){return mailJourneys(config).every(j=>plan.goals[j.destination].mail===j.mail&&plan.goals[j.destination].rank===j.rank);}
const outputKey=journeys=>journeys.map(j=>j.destination+':'+j.rank).join('|');
function makeTargets(){
 const groups=new Map();for(const config of MAIL_CONFIGURATIONS){const journeys=mailJourneys(config),key=outputKey(journeys);groups.set(key,[...(groups.get(key)||[]),{config,journeys}]);}
 return [...groups.values()].filter(group=>group.length<=3&&group.every(({journeys})=>{
  const distances=journeys.map(j=>j.distance).sort((a,b)=>a-b);return distances[1]-distances[0]>=32&&distances[2]-distances[1]>=32;
 })&&group.some(({journeys})=>journeys.some(a=>journeys.some(b=>a.checkpoints.some((d,k)=>k<2&&d<b.checkpoints[k]&&a.distance>b.distance))))).map(group=>({...group[0],solutions:group.map(v=>v.config)}));
}
export const MAIL_TARGETS=makeTargets();
// State distance counts a cassette swap or a flip as one intuitive action.
export function mailMoveDistance(from,to){
 const target=to.map(t=>t.id),order=from.map(t=>t.id);let swaps=0;
 for(let i=0;i<3;i++)if(order[i]!==target[i]){const j=order.indexOf(target[i]);[order[i],order[j]]=[order[j],order[i]];swaps++;}
 return swaps+from.filter(tile=>tile.flip!==to.find(t=>t.id===tile.id).flip).length;
}
export function createMailPlan(random=Math.random){
 const pick=items=>items[Math.min(items.length-1,Math.floor(random()*items.length))],chosen=pick(MAIL_TARGETS),goals=[];
 for(const j of chosen.journeys)goals[j.destination]={mail:j.mail,rank:j.rank};
 const starts=MAIL_CONFIGURATIONS.filter(c=>chosen.solutions.every(solution=>mailMoveDistance(c,solution)>=3));
 const initial=pick(starts).map(t=>({...t})),stamps=[...pick(MAIL_ORDERS)];return {goals,initial,stamps};
}
