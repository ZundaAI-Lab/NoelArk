import {THREE} from './kit.js';

const distanceToSegment=(p,a,b)=>{
  const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));
  return Math.hypot(p.x-a.x-t*dx,p.z-a.z-t*dz);
};
const boxDistance=(p,b)=>Math.hypot(Math.max(b.min.x-p.x,0,p.x-b.max.x),Math.max(b.min.z-p.z,0,p.z-b.max.z));
const cross=(a,b,p)=>(b.x-a.x)*(p.z-a.z)-(b.z-a.z)*(p.x-a.x);

// Addresses are chosen as individual compositions in empty neighbourhoods,
// not a row of repeated billboards. Nearby alternatives preserve each address.
const ADDRESSES=[
  ['tree',-180,-80,1.5],['snowman',-175,-175,1.25],['star',-70,-210,1.35],
  ['santa',70,-210,1.4],['reindeer',170,-175,1.45],['gift',210,-70,1.3],
  ['snowflake',200,40,1.4],['sleigh',195,185,1.5],['bells',90,215,1.3],
  ['candle',-90,210,1.4],['angel',-210,175,1.35],['stocking',-225,35,1.3]
];

export function prepareNeonArtLayout(scene,{terrain,buildings=[],collision}){
  scene.updateMatrixWorld(true);
  const obstacles=[],roads=[],water=[];
  scene.traverse(o=>{
    if(o.userData.sceneryObstacle){const box=new THREE.Box3().setFromObject(o);if(!box.isEmpty())obstacles.push(box);}
  });
  for(const b of buildings){const root=scene.getObjectByName(b.name);if(root)obstacles.push(new THREE.Box3().setFromObject(root));}
  for(const road of terrain.roads||[]){
    const points=road.closed?road.points.slice(0,-1):road.points;
    const curve=new THREE.CatmullRomCurve3(points.map(([x,z])=>new THREE.Vector3(x,0,z)),!!road.closed);
    const samples=curve.getPoints(400);for(let i=1;i<samples.length;i++)roads.push({a:samples[i-1],b:samples[i],width:road.width});
  }
  for(const mesh of terrain.waterSurfaces||[]){
    const pos=mesh.geometry.attributes.position,idx=mesh.geometry.index,triangles=[];
    for(let i=0;i<(idx?idx.count:pos.count);i+=3){const tri=[];for(let j=0;j<3;j++)tri.push(new THREE.Vector3().fromBufferAttribute(pos,idx?idx.getX(i+j):i+j).applyMatrix4(mesh.matrixWorld));triangles.push(tri);}
    water.push({bounds:new THREE.Box3().setFromObject(mesh),triangles});
  }
  const waterDistance=p=>{
    let d=Infinity;
    for(const s of water){if(boxDistance(p,s.bounds)>d)continue;for(const[a,b,c]of s.triangles){
      const signs=[cross(a,b,p),cross(b,c,p),cross(c,a,p)];
      if(signs.every(v=>v>=0)||signs.every(v=>v<=0))return 0;
      d=Math.min(d,distanceToSegment(p,a,b),distanceToSegment(p,b,c),distanceToSegment(p,c,a));
    }}return d;
  };
  const artworks=[],audit={missing:[],minRoadGap:Infinity,minWaterGap:Infinity,minSceneryGap:Infinity};
  for(const[id,x,z,scale]of ADDRESSES){
    const radius=7*scale+1.3,candidates=[];
    for(let ring=0;ring<=6;ring++){const n=ring?ring*10:1;for(let j=0;j<n;j++){const a=j/n*Math.PI*2+ring*.37;candidates.push({x:x+Math.cos(a)*ring*9,z:z+Math.sin(a)*ring*9,offset:ring*9});}}
    let best=null;
    for(const p of candidates){
      if(Math.hypot(p.x,p.z)<125||Math.hypot(p.x,p.z)+radius>375)continue;
      if((terrain.benchLayout?.plazas||[]).some(q=>Math.hypot(p.x-q.x,p.z-q.z)<55+radius))continue;
      if(artworks.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<radius+q.radius+24))continue;
      const sceneryGap=Math.min(...obstacles.map(b=>boxDistance(p,b)))-radius;if(sceneryGap<3)continue;
      let roadGap=Infinity,nearest=null;
      for(const r of roads){const d=distanceToSegment(p,r.a,r.b)-r.width*.5-radius;if(d<roadGap){roadGap=d;nearest=r;}}
      if(roadGap<6||roadGap>85)continue;
      const waterGap=waterDistance(p)-radius;if(waterGap<5)continue;
      if(collision?.overlaps(p.x,0,p.z,radius,1+14*scale))continue;
      // Face the nearest walking route, while remaining visible from both sides.
      const dx=nearest.b.x-nearest.a.x,dz=nearest.b.z-nearest.a.z,u=Math.max(0,Math.min(1,((p.x-nearest.a.x)*dx+(p.z-nearest.a.z)*dz)/(dx*dx+dz*dz||1)));
      const facing={x:nearest.a.x+u*dx,z:nearest.a.z+u*dz};
      const score=p.offset+Math.abs(roadGap-20)*.35;
      if(!best||score<best.score)best={id,x:p.x,z:p.z,scale,radius,yaw:Math.atan2(facing.x-p.x,facing.z-p.z),score,roadGap,waterGap,sceneryGap};
    }
    if(best){artworks.push(best);audit.minRoadGap=Math.min(audit.minRoadGap,best.roadGap);audit.minWaterGap=Math.min(audit.minWaterGap,best.waterGap);audit.minSceneryGap=Math.min(audit.minSceneryGap,best.sceneryGap);}
    else audit.missing.push(id);
  }
  terrain.neonArtLayout={artworks,audit};return terrain.neonArtLayout;
}
