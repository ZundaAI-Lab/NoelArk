import {THREE} from './kit.js';

// Vehicles collide with the rendered building surfaces, not the parcel radius.
// Keep each triangle separate: combining a facade, arch or ring into a convex
// hull would close the very openings that visitors can see through.
const CELL=8, EPS=1e-5, STEP_HEIGHT=.65, STRIDE=15;
const key=(x,z)=>`${x},${z}`;
const cross=(a,b,c)=>(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x);
function clipY(poly,y,above){
 const out=[];for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],da=(a.y-y)*(above?1:-1),db=(b.y-y)*(above?1:-1);
  if(da>=0)out.push(a);
  if((da>=0)!==(db>=0)){const t=da/(da-db);out.push({x:a.x+(b.x-a.x)*t,y,z:a.z+(b.z-a.z)*t});}
 }return out;
}
function triangle(data,id){const i=id*STRIDE;return [{x:data[i],y:data[i+1],z:data[i+2]},{x:data[i+3],y:data[i+4],z:data[i+5]},{x:data[i+6],y:data[i+7],z:data[i+8]}];}
function insidePolygon(poly,x,z){
 let pos=false,neg=false;for(let i=0;i<poly.length;i++){const c=cross(poly[i],poly[(i+1)%poly.length],{x,z});if(c>EPS)pos=true;if(c< -EPS)neg=true;}
 return !(pos&&neg)&&(pos||neg);
}
function circleContact(poly,x,z,radius,original){
 if(!poly.length)return null;
 let best=Infinity,qx=0,qz=0,edgeX=0,edgeZ=0,area=0;
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],dx=b.x-a.x,dz=b.z-a.z,len=dx*dx+dz*dz;
  area+=a.x*b.z-b.x*a.z;
  const t=len>EPS*EPS?Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/len)):0;
  const px=a.x+t*dx,pz=a.z+t*dz,d=(x-px)**2+(z-pz)**2;
  if(d<best){best=d;qx=px;qz=pz;edgeX=dx;edgeZ=dz;}
 }
 const inside=Math.abs(area)>EPS&&insidePolygon(poly,x,z),distance=Math.sqrt(best);
 if(!inside&&distance>=radius-EPS)return null;
 let nx=inside?qx-x:x-qx,nz=inside?qz-z:z-qz;
 if(distance<=EPS){
  if(Math.abs(area)>EPS){nx=area>0?edgeZ:-edgeZ;nz=area>0?-edgeX:edgeX;}
  else{const [a,b,c]=original;nx=(b.y-a.y)*(c.z-a.z)-(b.z-a.z)*(c.y-a.y);nz=(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);}
 }
 const length=Math.hypot(nx,nz);if(length<=EPS)return null;
 return {x:nx/length,z:nz/length,depth:inside?radius+distance:radius-distance};
}

// Exact height extrema of a triangle over the intersection of its projection
// with a horizontal disc. This includes extrema on the circle, not only vertices.
function heightsOverDisc(t,x,z,r){
 const [a,b,c]=t,den=cross(a,b,c);if(Math.abs(den)<EPS)return null;
 const gx=((b.y-a.y)*(c.z-a.z)-(c.y-a.y)*(b.z-a.z))/den;
 const gz=((b.x-a.x)*(c.y-a.y)-(c.x-a.x)*(b.y-a.y))/den;
 const values=[],add=(px,pz)=>values.push(a.y+gx*(px-a.x)+gz*(pz-a.z));
 for(let i=0;i<3;i++){
  const p=t[i],q=t[(i+1)%3],dx=q.x-p.x,dz=q.z-p.z,ox=p.x-x,oz=p.z-z;
  if(ox*ox+oz*oz<=r*r+EPS)add(p.x,p.z);
  const A=dx*dx+dz*dz,B=2*(ox*dx+oz*dz),C=ox*ox+oz*oz-r*r,D=B*B-4*A*C;
  if(A>EPS&&D>=-EPS){const root=Math.sqrt(Math.max(0,D));for(const u of [(-B-root)/(2*A),(-B+root)/(2*A)])if(u>=0&&u<=1)add(p.x+dx*u,p.z+dz*u);}
 }
 const magnitude=Math.hypot(gx,gz);
 if(magnitude>EPS){for(const sign of [-1,1]){const px=x+sign*r*gx/magnitude,pz=z+sign*r*gz/magnitude;if(insidePolygon(t,px,pz))add(px,pz);}}
 else if(insidePolygon(t,x,z))add(x,z);
 return values.length?{min:Math.min(...values),max:Math.max(...values)}:null;
}

export function createVehicleWorldCollision(roots){
 const cells=new Map(),meshCells=new Map(),parts=[],meshes=[];let triangleCount=0;
 const addCell=(map,x,z,id)=>{const k=key(x,z);let list=map.get(k);if(!list)map.set(k,list=[]);list.push(id);};
 for(const root of (Array.isArray(roots)?roots:[roots])){
  if(!root)continue;root.updateWorldMatrix(true,true);
  const visit=(o,inheritedStepHeight=STEP_HEIGHT)=>{
   if(!o.visible||o.userData.dynamic)return;
   // Trees and lamps include their low trunks and plinths. Ordinary building
   // paving still permits the existing low-step allowance.
   const ownStepHeight=o.userData.collisionStepHeight;
   const stepHeight=Number.isFinite(ownStepHeight)?Math.max(0,ownStepHeight):inheritedStepHeight;
   if(o.isMesh&&o.geometry?.attributes.position&&!o.material?.map){
    const p=o.geometry.attributes.position,index=o.geometry.index,m=o.matrixWorld,box=new THREE.Box3(),local=[];
    const requestedScale=o.userData.collisionScaleXZ;
    const horizontalScale=Number.isFinite(requestedScale)&&requestedScale>0?requestedScale:1;
    const count=index?index.count:p.count,v=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()];
    const start=triangleCount;
    for(let i=0;i+2<count;i+=3){
     for(let j=0;j<3;j++){
      v[j].fromBufferAttribute(p,index?index.getX(i+j):i+j);
      // Change only the captured collider, in mesh-local coordinates. The
      // rendered tree, its snow and illumination keep their authored shape.
      v[j].x*=horizontalScale;v[j].z*=horizontalScale;v[j].applyMatrix4(m);
     }
     const minY=Math.min(...v.map(a=>a.y)),maxY=Math.max(...v.map(a=>a.y));
     if(maxY<=stepHeight||!v.every(a=>Number.isFinite(a.x+a.y+a.z)))continue;
     const minX=Math.min(...v.map(a=>a.x)),maxX=Math.max(...v.map(a=>a.x)),minZ=Math.min(...v.map(a=>a.z)),maxZ=Math.max(...v.map(a=>a.z));
     for(const a of v){local.push(a.x,a.y,a.z);box.expandByPoint(a);}local.push(minY,maxY,minX,maxX,minZ,maxZ);
     for(let cx=Math.floor(minX/CELL);cx<=Math.floor(maxX/CELL);cx++)for(let cz=Math.floor(minZ/CELL);cz<=Math.floor(maxZ/CELL);cz++)addCell(cells,cx,cz,triangleCount);
     triangleCount++;
    }
    if(triangleCount>start){
     const id=meshes.length;meshes.push({start,end:triangleCount,box});parts.push(new Float32Array(local));
     for(let cx=Math.floor(box.min.x/CELL);cx<=Math.floor(box.max.x/CELL);cx++)for(let cz=Math.floor(box.min.z/CELL);cz<=Math.floor(box.max.z/CELL);cz++)addCell(meshCells,cx,cz,id);
    }
   }
   for(const child of o.children)visit(child,stepHeight);
  };visit(root);
 }
 const data=new Float32Array(triangleCount*STRIDE);let offset=0;for(const part of parts){data.set(part,offset);offset+=part.length;}parts.length=0;
 const stamps=new Uint32Array(triangleCount);let stamp=0,lastKey='',lastCandidates=[];
 function candidates(x,z,r){
  const x0=Math.floor((x-r)/CELL),x1=Math.floor((x+r)/CELL),z0=Math.floor((z-r)/CELL),z1=Math.floor((z+r)/CELL),cacheKey=`${x0},${x1},${z0},${z1}`;
  if(cacheKey===lastKey)return lastCandidates;
  if(++stamp===4294967295){stamps.fill(0);stamp=1;}const found=[];
  for(let cx=x0;cx<=x1;cx++)for(let cz=z0;cz<=z1;cz++)for(const id of cells.get(key(cx,cz))||[])if(stamps[id]!==stamp){stamps[id]=stamp;found.push(id);}
  lastKey=cacheKey;lastCandidates=found;return found;
 }
 function contact(x,y,z,radius,bodyHeight,any=false){
  let result=null;for(const id of candidates(x,z,radius)){
   const i=id*STRIDE;if(data[i+10]<=y+EPS||data[i+9]>=y+bodyHeight-EPS||data[i+11]>x+radius||data[i+12]<x-radius||data[i+13]>z+radius||data[i+14]<z-radius)continue;
   const t=triangle(data,id),poly=clipY(clipY(t,y+EPS,true),y+bodyHeight-EPS,false),hit=circleContact(poly,x,z,radius,t);
   if(hit&&any)return hit;
   if(hit&&(!result||hit.depth>result.depth))result=hit;
  }return result;
 }
 function contains(x,y,z){
  for(const id of meshCells.get(key(Math.floor(x/CELL),Math.floor(z/CELL)))||[]){
   const mesh=meshes[id],b=mesh.box;if(x<=b.min.x+EPS||x>=b.max.x-EPS||y<=b.min.y+EPS||y>=b.max.y-EPS||z<=b.min.z+EPS||z>=b.max.z-EPS)continue;
   const hits=[];
   for(let k=mesh.start;k<mesh.end;k++){
    const i=k*STRIDE;if(data[i+9]>y||data[i+10]<y||data[i+12]<x||data[i+13]>z||data[i+14]<z)continue;
    const ax=data[i],ay=data[i+1],az=data[i+2],bx=data[i+3],by=data[i+4],bz=data[i+5],cx=data[i+6],cy=data[i+7],cz=data[i+8];
    const d1y=by-ay,d1z=bz-az,d2y=cy-ay,d2z=cz-az,den=d1y*d2z-d1z*d2y;
    if(Math.abs(den)<EPS)continue;
    const py=y-ay,pz=z-az,u=(py*d2z-pz*d2y)/den,v=(d1y*pz-d1z*py)/den;
    if(u< -EPS||v< -EPS||u+v>1+EPS)continue;
    const ix=ax+u*(bx-ax)+v*(cx-ax);if(ix>x+EPS)hits.push(ix);
   }
   hits.sort((a,b)=>a-b);let count=0,last=-Infinity;for(const h of hits)if(h-last>EPS){count++;last=h;}if(count%2)return true;
  }return false;
 }
 function overlaps(x,y,z,radius,bodyHeight){return !!contact(x,y,z,radius,bodyHeight,true)||contains(x,y+bodyHeight*.5,z);}
 function sweepVertical(x,z,radius,bodyHeight,oldY,targetY){
  if(Math.abs(oldY-targetY)<EPS)return null;
  const down=targetY<oldY;let result=null;
  for(const id of candidates(x,z,radius)){
   const i=id*STRIDE;if(data[i+11]>x+radius||data[i+12]<x-radius||data[i+13]>z+radius||data[i+14]<z-radius)continue;
   if(down?(data[i+10]<targetY-EPS||data[i+9]>oldY+EPS):(data[i+9]>targetY+bodyHeight+EPS||data[i+10]<oldY+bodyHeight-EPS))continue;
   const span=heightsOverDisc(triangle(data,id),x,z,radius);if(!span)continue;
   if(down&&oldY>=span.max-EPS&&targetY<span.max){const h=span.max+.003;if(result===null||h>result)result=h;}
   if(!down&&oldY+bodyHeight<=span.min+EPS&&targetY+bodyHeight>span.min){const h=span.min-bodyHeight-.003;if(result===null||h<result)result=h;}
  }return result;
 }
 return {contact,overlaps,contains,sweepVertical,stats:{triangles:triangleCount,meshes:meshes.length,cells:cells.size}};
}

// Share the existing city index when adding furniture after its placement has
// been checked against the city. This avoids retaining a second city-sized copy.
export function combineVehicleWorldCollisions(worlds){
 return {
  contact(x,y,z,radius,height,any=false){let best=null;for(const world of worlds){const hit=world.contact(x,y,z,radius,height,any);if(hit&&any)return hit;if(hit&&(!best||hit.depth>best.depth))best=hit;}return best;},
  overlaps(...args){return worlds.some(world=>world.overlaps(...args));},
  contains(...args){return worlds.some(world=>world.contains(...args));},
  sweepVertical(x,z,radius,height,oldY,targetY){let result=null;for(const world of worlds){const hit=world.sweepVertical(x,z,radius,height,oldY,targetY);if(hit!==null&&(result===null||(targetY<oldY?hit>result:hit<result)))result=hit;}return result;},
  stats:Object.fromEntries(['triangles','meshes','cells'].map(key=>[key,worlds.reduce((sum,world)=>sum+(world.stats[key]||0),0)]))
 };
}
