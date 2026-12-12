import {THREE} from './kit.js';

const pointSegmentDistance=(p,a,b)=>{
  const dx=b.x-a.x,dz=b.z-a.z;
  const u=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));
  return Math.hypot(p.x-a.x-u*dx,p.z-a.z-u*dz);
};
const cross=(a,b,p)=>(b.x-a.x)*(p.z-a.z)-(b.z-a.z)*(p.x-a.x);
const boxDistance=(p,b)=>Math.hypot(Math.max(b.min.x-p.x,0,p.x-b.max.x),Math.max(b.min.z-p.z,0,p.z-b.max.z));
const fraction=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};

function horizontalSurfaces(meshes){
  return meshes.map(mesh=>{
    const positions=mesh.geometry.attributes.position,index=mesh.geometry.index,triangles=[];
    for(let i=0;i<(index?index.count:positions.count);i+=3){
      const triangle=[];
      for(let j=0;j<3;j++)triangle.push(new THREE.Vector3().fromBufferAttribute(positions,index?index.getX(i+j):i+j).applyMatrix4(mesh.matrixWorld));
      if(Math.abs(cross(...triangle))>1e-8)triangles.push(triangle);
    }
    return {triangles,bounds:new THREE.Box3().setFromObject(mesh)};
  });
}

function surfaceDistance(p,surfaces){
  let nearest=Infinity;
  for(const surface of surfaces){
    if(boxDistance(p,surface.bounds)>=nearest)continue;
    for(const[a,b,c]of surface.triangles){
      const signs=[cross(a,b,p),cross(b,c,p),cross(c,a,p)];
      if(signs.every(v=>v>=0)||signs.every(v=>v<=0))return 0;
      nearest=Math.min(nearest,pointSegmentDistance(p,a,b),pointSegmentDistance(p,b,c),pointSegmentDistance(p,c,a));
    }
  }
  return nearest;
}

/** Authored road curves determine the rows; actual world geometry determines
 * whether each tree fits. No trees, lamps, or roads are moved by this planner. */
export function planOuterIlluminationTrees(scene,{terrain,buildings=[],collision,existingTrees=[],vehicles=[]}){
  scene.updateMatrixWorld(true);
  const lamps=[],benches=[],roadMeshes=[],treeRoots=[];
  scene.traverse(o=>{
    if(o.userData.sceneryObstacle==='lamp')lamps.push(new THREE.Box3().setFromObject(o));
    if(o.userData.sceneryObstacle==='tree')treeRoots.push(o);
    if(o.userData.sceneryObstacle==='bench'){
      // Reserve the seat, companion space, and the standing/approach area.
      const b=new THREE.Box3().setFromObject(o).expandByScalar(1.5),front=o.userData.bench?.front;
      if(front){const shifted=b.clone().translate(new THREE.Vector3(front.x*3.4,0,front.z*3.4));b.union(shifted);}
      benches.push(b);
    }
    if(o.isMesh&&o.userData.road)roadMeshes.push(o);
  });
  const roads=horizontalSurfaces(roadMeshes),water=horizontalSurfaces(terrain.waterSurfaces||[]);
  const existing=existingTrees.length?existingTrees.map(t=>({x:t.position.x,z:t.position.z,radius:t.radius})):treeRoots.map(o=>{
    const p=o.getWorldPosition(new THREE.Vector3()),b=new THREE.Box3().setFromObject(o);
    return {x:p.x,z:p.z,radius:Math.max(p.x-b.min.x,b.max.x-p.x,p.z-b.min.z,b.max.z-p.z)};
  });
  const buildingBounds=buildings.map(b=>{
    const root=scene.getObjectByName(b.name);
    if(root)return new THREE.Box3().setFromObject(root);
    const half=Math.hypot(b.width||0,b.depth||0)*.5+2;
    return new THREE.Box3(new THREE.Vector3(b.x-half,0,b.z-half),new THREE.Vector3(b.x+half,b.height||30,b.z+half));
  });
  const doorLanes=buildings.filter(b=>b.entrance?.approach).map(b=>{
    const e=b.entrance;
    return {a:e,b:{x:e.approach.x+(e.normalX||0)*6,z:e.approach.z+(e.normalZ||0)*6}};
  });
  const vehicleLanes=vehicles.map(v=>{
    const dx=Math.sin(v.yaw||0),dz=-Math.cos(v.yaw||0);
    return {a:{x:v.x-dx*6,z:v.z-dz*6},b:{x:v.x+dx*14,z:v.z+dz*14},radius:v.radius??v.type?.radius??3.5};
  });
  // District arrival squares also contain parked vehicles and their exits.
  // Reserving the full 70 m neighbourhood keeps those existing addresses open.
  const plazas=terrain.benchLayout?.plazas||[];
  const trees=[],skips={},countsByRoad=[],metrics=[];
  function reject(reason){skips[reason]=(skips[reason]||0)+1;return false;}
  function safe(tree){
    const r=tree.height*.32+.35;
    if(Math.hypot(tree.x,tree.z)+r>432)return reject('boundary');
    if(plazas.some(p=>Math.hypot(tree.x-p.x,tree.z-p.z)<70+r))return reject('arrival');
    const lampGap=lamps.reduce((d,b)=>Math.min(d,boxDistance(tree,b)-r),Infinity);
    if(lampGap<1.25)return reject('lamp');
    const roadGap=surfaceDistance(tree,roads)-r;
    if(roadGap<1.25)return reject('road');
    const waterGap=surfaceDistance(tree,water)-r;
    if(waterGap<2)return reject('water');
    if(existing.some(p=>Math.hypot(tree.x-p.x,tree.z-p.z)<r+p.radius+1.2))return reject('existing-tree');
    if(trees.some(p=>Math.hypot(tree.x-p.x,tree.z-p.z)<r+p.height*.32+.35+2.4))return reject('new-tree');
    if(benches.some(b=>boxDistance(tree,b)<r+1))return reject('bench');
    if(buildingBounds.some(b=>boxDistance(tree,b)<r+2))return reject('building');
    if(doorLanes.some(l=>pointSegmentDistance(tree,l.a,l.b)<r+3))return reject('door');
    if(vehicleLanes.some(l=>pointSegmentDistance(tree,l.a,l.b)<r+l.radius+2.5))return reject('vehicle');
    if(collision?.overlaps(tree.x,0,tree.z,r+1,tree.height*1.13))return reject('geometry');
    metrics.push({lampGap,roadGap,waterGap});return true;
  }
  (terrain.benchLayout?.outerWalks||[]).forEach((points,road)=>{
    const curve=new THREE.CatmullRomCurve3(points.map(([x,z])=>new THREE.Vector3(x,0,z)));
    curve.arcLengthDivisions=600;curve.updateArcLengths();
    const length=curve.getLength(),before=trees.length;
    for(let station=0,distance=73;distance<length-73;station++,distance+=21.4){
      for(const side of [-1,1]){
        const seed=road*1000+station*11+(side+1)*2,height=7.6+fraction(seed+1)*3.2;
        const along=distance+(side===1?6.2:0)+(fraction(seed+2)-.5)*3.6;
        const u=Math.min(.98,along/length),p=curve.getPointAt(u),t=curve.getTangentAt(u);
        for(const offset of [11.6,14.5,17.4]){
          const tree={x:p.x-t.z*offset*side,z:p.z+t.x*offset*side,height,rotation:Math.atan2(t.x,t.z)+(fraction(seed+3)-.5)*.5};
          if(safe(tree)){trees.push(tree);break;}
        }
      }
    }
    countsByRoad.push(trees.length-before);
  });
  const minimum=key=>metrics.length?Math.min(...metrics.map(m=>m[key])):null;
  return {trees,audit:{count:trees.length,countsByRoad,lamps:lamps.length,existingTrees:existing.length,benches:benches.length,
    minLampGap:minimum('lampGap'),minRoadGap:minimum('roadGap'),minWaterGap:minimum('waterGap'),arrivalReservation:70,
    vehicleLanes:vehicleLanes.length,skips,method:'Full tree canopy plus 0.35 m ornaments against transformed lamp bounds and actual road/water triangles'}};
}
