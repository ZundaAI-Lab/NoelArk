import {THREE} from './kit.js';

const AREA_EPSILON=1e-7;
const cross=(a,b,c)=>(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x);

function convexHull(points){
 points.sort((a,b)=>a.x-b.x||a.z-b.z);
 points=points.filter((p,i)=>!i||p.x!==points[i-1].x||p.z!==points[i-1].z);
 const lower=[],upper=[];
 for(const p of points){
  while(lower.length>1&&cross(lower.at(-2),lower.at(-1),p)<=0)lower.pop();
  lower.push(p);
 }
 for(let i=points.length-1;i>=0;i--){
  const p=points[i];
  while(upper.length>1&&cross(upper.at(-2),upper.at(-1),p)<=0)upper.pop();
  upper.push(p);
 }
 return lower.slice(0,-1).concat(upper.slice(0,-1));
}

function footprint(mesh){
 const positions=mesh?.geometry?.attributes.position;
 if(!positions)return [];
 const points=[],v=new THREE.Vector3();
 for(let i=0;i<positions.count;i++){
  v.fromBufferAttribute(positions,i).applyMatrix4(mesh.matrixWorld);
  points.push({x:v.x,z:v.z});
 }
 return convexHull(points);
}

function bounds(points){
 let minX=Infinity,minZ=Infinity,maxX=-Infinity,maxZ=-Infinity;
 for(const p of points){minX=Math.min(minX,p.x);minZ=Math.min(minZ,p.z);maxX=Math.max(maxX,p.x);maxZ=Math.max(maxZ,p.z);}
 return {minX,minZ,maxX,maxZ};
}
const boundsOverlap=(a,b)=>a.minX<=b.maxX&&a.maxX>=b.minX&&a.minZ<=b.maxZ&&a.maxZ>=b.minZ;

function area(points){
 if(points.length<3)return 0;
 // Subtract a nearby origin to avoid cancellation at distant world coordinates.
 const origin=points[0];let sum=0;
 for(let i=1;i<points.length-1;i++)sum+=cross(origin,points[i],points[i+1]);
 return Math.abs(sum)/2;
}

function intersectionArea(polygon,triangle){
 let clipped=polygon;
 for(let i=0;i<3&&clipped.length;i++){
  const a=triangle[i],b=triangle[(i+1)%3],next=[];
  for(let j=0;j<clipped.length;j++){
   const p=clipped[j],q=clipped[(j+1)%clipped.length],dp=cross(a,b,p),dq=cross(a,b,q);
   if(dp>=0)next.push(p);
   if((dp>=0)!==(dq>=0)){
    const t=dp/(dp-dq);
    next.push({x:p.x+(q.x-p.x)*t,z:p.z+(q.z-p.z)*t});
   }
  }
  clipped=next;
 }
 return area(clipped);
}

function waterTriangles(surfaces){
 const triangles=[],v=new THREE.Vector3();
 for(const mesh of surfaces){
  const geometry=mesh.geometry,positions=geometry.attributes.position,index=geometry.index;
  for(let i=0;i<(index?index.count:positions.count);i+=3){
   const points=[];
   for(let j=0;j<3;j++){
    v.fromBufferAttribute(positions,index?index.getX(i+j):i+j).applyMatrix4(mesh.matrixWorld);
    points.push({x:v.x,z:v.z});
   }
   if(area(points)<=AREA_EPSILON)continue;
   if(cross(...points)<0)points.reverse();
   triangles.push({points,bounds:bounds(points)});
  }
 }
 return triangles;
}

function disposeRemoved(roots,scene){
 const geometries=new Set(),labelMaps=new Set();
 for(const root of roots)root.traverse(o=>{
  if(o.geometry)geometries.add(o.geometry);
  if(o.userData.labelSource!==undefined){
   for(const material of [].concat(o.material||[]))if(material.map)labelMaps.add(material.map);
  }
 });
 // Geometry may be shared by another retained object. Materials from kit.mat
 // are cached across the whole city and must never be disposed here.
 scene.traverse(o=>{
  geometries.delete(o.geometry);
  for(const material of [].concat(o.material||[]))labelMaps.delete(material.map);
 });
 for(const geometry of geometries)geometry.dispose();
 // Label textures own the language-change unsubscribe listener.
 for(const texture of labelMaps)texture.dispose();
}

/** Remove ground-supported trees/stalls from actual water, before collision
 * snapshots and static batching. A canopy hanging over the bank is retained. */
export function clearWaterPlacements(scene,terrain,streetlife){
 scene.updateMatrixWorld(true);
 const water=waterTriangles(terrain.waterSurfaces),trees=[],stalls=[];
 function touchesWater(mesh){
  const polygon=footprint(mesh);
  if(polygon.length<3)return false;
  const box=bounds(polygon);let overlap=0;
  for(const triangle of water){
   if(!boundsOverlap(box,triangle.bounds))continue;
   overlap+=intersectionArea(polygon,triangle.points);
   if(overlap>AREA_EPSILON)return true;
  }
  return false;
 }
 scene.traverse(o=>{
  // pine() constructs its trunk first; canopy bounds do not describe its feet.
  if(o.userData.sceneryObstacle==='tree'&&touchesWater(o.children[0]))trees.push(o);
  // Market roots explicitly identify their metadata and matching collider.
  if(o.userData.marketId!==undefined&&touchesWater(o.children[0]))stalls.push(o);
 });
 const removed=new Set([...trees,...stalls]);
 const ids=new Set(stalls.map(o=>o.userData.marketId));
 const colliders=new Set(stalls.map(o=>o.userData.marketCollider));
 for(const root of removed)root.removeFromParent();
 terrain.sceneryRoots=terrain.sceneryRoots.filter(o=>!removed.has(o));
 streetlife.buildings=streetlife.buildings.filter(b=>!ids.has(b.id));
 streetlife.colliders=streetlife.colliders.filter(c=>!colliders.has(c));
 streetlife.count=streetlife.buildings.length;
 disposeRemoved(removed,scene);
 return {trees:trees.length,stalls:stalls.length};
}
