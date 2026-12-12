import {THREE,box,torus,group} from './kit.js';

const WIDTH=5,DEPTH=1.8,FRONT_CLEARANCE=2.4,SIDE_CLEARANCE=1.4;
const REST_WIDTH=8.4,REST_BACK=1.5,REST_FRONT=4.3;
const local=(b,x,z)=>({x:b.x+Math.cos(b.rotation)*x+Math.sin(b.rotation)*z,z:b.z-Math.sin(b.rotation)*x+Math.cos(b.rotation)*z});
function curveFor(points,closed=false){const p=closed?points.slice(0,-1):points;return new THREE.CatmullRomCurve3(p.map(([x,z])=>new THREE.Vector3(x,0,z)),closed);}
function distanceToSegment(p,a,b){const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p.x-a.x-t*dx,p.z-a.z-t*dz);}
function offsets(step,count){const list=[0];for(let i=1;i<=count;i++)list.push(i*step,-i*step);return list;}

/** Place resting bays only after the visible buildings and street furniture exist.
 * Bench local +Z is its back. Every orientation comes from a plaza target or a
 * road normal, while the clear seating area remains outside the through route.
 */
export function buildBenches(scene,{terrain,buildings=[],collision}){
 const root=group(scene);root.name='Winter benches';const benches=[],roots=[];
 const roadData=terrain.roads.map(r=>({...r,curve:curveFor(r.points,r.closed)}));
 for(const road of roadData)road.samples=Array.from({length:241},(_,i)=>road.curve.getPoint(i/240));
 const lamps=terrain.sceneryRoots.filter(r=>r.userData.sceneryObstacle==='lamp').map(r=>{const p=new THREE.Vector3();r.getWorldPosition(p);return p;});
 function nearestRoad(p){let best=Infinity;for(const r of roadData)for(let i=1;i<r.samples.length;i++)best=Math.min(best,distanceToSegment(p,r.samples[i-1],r.samples[i])-r.width/2);return best;}
 function waterFree(p){
  for(const end of [-236,236])if(Math.hypot(p.x-end,p.z-terrain.canalZ(end))<14.5)return false;
  return Math.abs(p.x)>237||Math.abs(p.z-terrain.canalZ(p.x))>=10.2;
 }
 function pointFree(p,r=.72){return waterFree(p)&&!collision.overlaps(p.x,0,p.z,r,3.35);}
 function doorFree(p){return buildings.every(b=>{const e=b.entrance;if(!e)return true;const end={x:e.approach.x+e.normalX*6,z:e.approach.z+e.normalZ*6};return distanceToSegment(p,e,end)>2.2;});}
 function good(b){
  if(benches.some(a=>Math.hypot(a.x-b.x,a.z-b.z)<9.4))return false;
  const light=lamps.reduce((d,p)=>Math.min(d,Math.hypot(b.x-p.x,b.z-p.z)),Infinity);if(light>18)return false;
  // The bench body and both side spaces are outside every through path.
  for(const x of [-2.5,0,2.5])for(const z of [-.8,.8]){const p=local(b,x,z);if(nearestRoad(p)<.7||!doorFree(p))return false;}
  // Seat, standing area and a companion/wheelchair space on both sides.
  for(let x=-3.7;x<=3.71;x+=.74)for(let z=-3.5;z<=1.01;z+=.75){if(!pointFree(local(b,x,z)))return false;}
  const approach=local(b,0,-3.2),distance=Math.hypot(b.accessPoint.x-approach.x,b.accessPoint.z-approach.z);
  for(let i=0;i<=Math.max(1,Math.ceil(distance/.5));i++){
   const t=i/Math.max(1,Math.ceil(distance/.5)),p={x:approach.x+(b.accessPoint.x-approach.x)*t,z:approach.z+(b.accessPoint.z-approach.z)*t};
   for(const side of [-1,0,1])if(!pointFree({x:p.x+Math.cos(b.rotation)*side,z:p.z-Math.sin(b.rotation)*side}))return false;
  }
  if(b.plaza){for(const x of [-REST_WIDTH/2,REST_WIDTH/2])for(const z of [-REST_FRONT,REST_BACK]){const p=local(b,x,z);if(Math.hypot(p.x-b.plaza.center.x,p.z-b.plaza.center.z)>b.plaza.radius-.2)return false;}}
  return true;
 }
 function add(plan){
  const index=benches.length,id=`bench-${plan.area}-${index+1}`,g=group(root,plan.x,0,plan.z,plan.rotation);g.name=id;g.userData.sceneryObstacle='bench';g.userData.collisionStepHeight=0;
  const timber=plan.area==='plaza'?'#78665c':'#725e50',metal='#254a4e';
  // Separate timber slats and cast supports retain the town's handmade detail.
  for(let z=-.55;z<=.56;z+=.275)box(g,4.8,.23,.23,timber,0,1,z);
  for(let y=1.35;y<=2.16;y+=.27)box(g,4.8,.22,.20,timber,0,y,.7);
  box(g,4.9,.1,.35,'#c6d9df',0,2.35,.7);
  for(const s of [-1,1]){box(g,.25,1,1.1,metal,s*1.8,.5,0);box(g,.18,1.8,.18,metal,s*1.8,1.35,.7);torus(g,.55,.09,'#c2a575',s*2.3,1.1,0).rotation.y=Math.PI/2;}
  const front={x:-Math.sin(plan.rotation),z:-Math.cos(plan.rotation)},metadata={...plan,id,root:g,front,width:WIDTH,depth:DEPTH,seatFrontClearance:FRONT_CLEARANCE,sideClearance:SIDE_CLEARANCE,lightingDistance:lamps.reduce((d,p)=>Math.min(d,Math.hypot(plan.x-p.x,plan.z-p.z)),Infinity)};
  g.userData.bench={id,area:plan.area,front,seatFrontClearance:FRONT_CLEARANCE};benches.push(metadata);roots.push(g);
 }
 function choose(candidates,label){for(const b of candidates)if(good(b)){add(b);return;}throw new Error(`No safe resting bay: ${label}`);}
 terrain.benchLayout.plazas.forEach((p,pi)=>{
  const plaza={center:{x:p.x,z:p.z},radius:p.radius,color:p.color,entrances:[]};
  for(const road of roadData)for(const s of road.samples)if(Math.abs(Math.hypot(s.x-p.x,s.z-p.z)-p.radius)<1)plaza.entrances.push({x:s.x,z:s.z,width:road.width});
  for(let j=0;j<4;j++){
   const candidates=[];for(const radius of [16.2,15.2,17.2,14.2,13.2])for(const offset of offsets(.075,24)){
    const a=j*Math.PI/2+pi*.13+.35+offset,b={kind:'plaza',area:'plaza',x:p.x+Math.sin(a)*radius,z:p.z+Math.cos(a)*radius,rotation:a,plaza};b.accessPoint=local(b,0,-4.6);candidates.push(b);
   }choose(candidates,`${p.name} ${j+1}`);
  }
 });
 function roadCandidate(points,width,t,side,area){
  const curve=curveFor(points),p=curve.getPoint(t),tangent=curve.getTangent(t).normalize(),normal={x:-tangent.z*side,z:tangent.x*side},offset=width/2+3.8;
  return {kind:'road',area,x:p.x+normal.x*offset,z:p.z+normal.z*offset,rotation:Math.atan2(normal.x,normal.z),accessPoint:{x:p.x+normal.x*(width/2-.6),z:p.z+normal.z*(width/2-.6)},road:{points,width,t},roadOffset:offset};
 }
 terrain.benchLayout.outerWalks.forEach((points,ri)=>{for(const anchor of [1/3,2/3]){
  const candidates=[];for(const dt of offsets(.0075,14))for(const side of [-1,1]){const t=Math.max(.08,Math.min(.92,anchor+dt));candidates.push(roadCandidate(points,9,t,side,'outer'));}
  choose(candidates,`outer promenade ${ri+1} ${anchor}`);
 }});
 const promenade=terrain.benchLayout.promenade,curve=curveFor(promenade.points);
 for(let row=0;row<5;row++)for(const side of [-1,1]){
  const targetZ=87+row*23;let anchor=0,distance=Infinity;for(let i=0;i<=600;i++){const t=i/600,d=Math.abs(curve.getPoint(t).z-targetZ);if(d<distance){distance=d;anchor=t;}}
  const candidates=[];for(const dt of offsets(.0025,220)){const t=Math.max(.015,Math.min(.68,anchor+dt));candidates.push(roadCandidate(promenade.points,promenade.width,t,side,'promenade'));}
  choose(candidates,`arrival promenade ${side} ${row+1}`);
 }
 return {root,benches,roots,sceneryRoots:roots};
}
