import {BRIDGES,bridgeSections,bridgeHeight,bridgeElevation} from './bridge-surface.js';
import {THREE,mat,mesh,box,sphere,cylinder,torus,line,group,seeded,pine,garland,star} from './kit.js';
import {createStarSky} from './star-sky.js';
import {createSnowfall} from './snowfall.js';
import {createMountainRange} from './mountain-range.js';
import {createOuterHills,HILL_START,HILL_SNOW} from './outer-hills.js';
import {createWaterSurface} from './water.js';
import {createWayfindingSign} from './wayfinding-signs.js';

// The inner snowfield has zero walking elevation except at bridge decks and ramps.
export function isFlatGround(x,z,margin=0){
 if(x*x+z*z>=(HILL_START-margin)**2)return false;
 for(const b of BRIDGES){
  if(Math.abs(x-b.x)<=b.halfWidth+margin&&Math.abs(z-b.z)<=b.halfLength+margin)return false;
 }
 return true;
}

export function buildTerrain(scene){
 const rand=seeded(1217), root=group(scene);root.name='Snow, winding streets and the lantern canal';
 const waterSurfaces=[];let hills=null;
 const elevation=(x,z)=>Math.max(bridgeElevation(x,z),hills?.elevation(x,z)||0);
 function addOuterHills(buildings){
  hills=createOuterHills(buildings);
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.BufferAttribute(hills.positions,3));
  geometry.setIndex(hills.indices);geometry.computeVertexNormals();
  mountains.joinHills(geometry,elevation);
  const colors=new Float32Array(hills.positions.length),low=new THREE.Color(HILL_SNOW.base),high=new THREE.Color(HILL_SNOW.top),color=new THREE.Color();
  for(let i=0;i<colors.length;i+=3){const height=hills.positions[i+1]+.18; color.copy(low).lerp(high,Math.min(1,height/HILL_SNOW.height));color.toArray(colors,i);}
  geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
  const snow=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95}));
  snow.name='outer-snow-hills';snow.userData.dynamic=true;root.add(snow);
  // Keep the indexed mesh and its vertex colours out of the static merger.
  for(const tree of root.children)if(tree.userData.sceneryObstacle==='tree')tree.position.y=elevation(tree.position.x,tree.position.z);
 }
 const island=cylinder(root,465,471,7,'#254754',0,-4.7,0,160),ground=cylinder(root,465,465,1,'#a5c5cf',0,-.7,0,160);
 island.renderOrder=ground.renderOrder=-1000;
 // Roads have welded round ends; the canal retains its original open strip.
 let roadSerial=0;
 function surfaceRibbon(points,width,color,y,isRoad){
  const repeatedEnd=points.length>2&&points[0][0]===points.at(-1)[0]&&points[0][1]===points.at(-1)[1];
  const closed=isRoad&&repeatedEnd,control=closed?points.slice(0,-1):points;
  const curve=new THREE.CatmullRomCurve3(control.map(p=>new THREE.Vector3(p[0],y,p[1])),closed);
  const steps=160,capSteps=24,vs=[],uv=[],idx=[];
  for(let i=0;i<=steps;i++){
   const t=i/steps,p=curve.getPoint(t),d=curve.getTangent(t);
   if(!isRoad&&(i===0||i===steps)){const a=i===0?control[0]:control.at(-2),b=i===0?control[1]:control.at(-1);d.set(b[0]-a[0],0,b[1]-a[1]).normalize();}
   const s=new THREE.Vector3(-d.z,0,d.x).multiplyScalar(width/2);
   // Reuse the exact first cross-section for the closed seam, including Float32 rounding.
   if(closed&&i===steps)vs.push(...vs.slice(0,6));
   else vs.push(p.x+s.x,y,p.z+s.z,p.x-s.x,y,p.z-s.z);
   uv.push(t,0,t,1);
   if(i<steps){const n=i*2;idx.push(n,n+2,n+1,n+1,n+2,n+3);}
  }
  if(isRoad&&!closed){
   for(const end of [0,1]){
    const p=curve.getPoint(end),d=curve.getTangent(end),s=new THREE.Vector3(-d.z,0,d.x);
    const left=end?steps*2:0,right=left+1,arc=[left];
    // The first and last arc indices are the strip's actual edge vertices, not duplicates.
    for(let j=1;j<capSteps;j++){
     const a=j/capSteps*Math.PI,c=Math.cos(a),k=Math.sin(a)*(end?1:-1);
     arc.push(vs.length/3);vs.push(p.x+(s.x*c+d.x*k)*width/2,y,p.z+(s.z*c+d.z*k)*width/2);uv.push(.5+.5*c,.5+.5*k);
    }
    arc.push(right);
    // Fan from the existing left edge. Its diameter is the strip's complete left-right
    // edge, so the cap joins topologically as well as visually, without a T-junction.
    for(let j=1;j<capSteps;j++)if(end)idx.push(left,arc[j],arc[j+1]);else idx.push(left,arc[j+1],arc[j]);
   }
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vs,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
  // Draw paving after the ground without writing depth. The explicit order resolves
  // road intersections while subsequent buildings, water and plazas keep real depth.
  let material=color;
  if(isRoad){material=(typeof color==='object'?color:mat(color)).clone();roadSerial++;material.depthWrite=false;material.depthTest=true;material.polygonOffset=false;material.polygonOffsetFactor=0;material.polygonOffsetUnits=0;}
  const road=isRoad?mesh(root,geo,material):createWaterSurface(geo,{height:y,kind:'canal'});
  if(!isRoad){root.add(road);waterSurfaces.push(road);}
  if(isRoad)road.renderOrder=-100+roadSerial;
  road.name=isRoad?`road-surface-${roadSerial}`:'canal-surface';
  Object.assign(road.userData,{surface:isRoad?'road':'water',points:points.map(p=>p.slice()),width,closed,steps,capSteps:isRoad&&!closed?capSteps:0});
  if(isRoad)road.userData.road={points:points.map(p=>p.slice()),width,closed};
  return road;
 }
 const roadColor='#547580';
 function ribbon(points,width){return surfaceRibbon(points,width,roadColor,.03,true);}
 function waterRibbon(points,width,color,y){return surfaceRibbon(points,width,color,y,false);}
 ribbon([[0,195],[2,153],[-1,107],[0,70],[0,36]],16);
 ribbon([[-4,73],[-52,65],[-77,22],[-70,-45],[-28,-78],[40,-76],[78,-35],[80,31],[45,70],[-4,73]],13);
 ribbon([[-187,50],[-128,47],[-82,32],[-42,17],[0,5],[50,12],[90,31],[154,42],[198,27]],10);
 ribbon([[-117,-145],[-88,-108],[-46,-96],[8,-83],[38,-103],[72,-137],[122,-151]],11);
 ribbon([[0,-40],[2,-85],[-7,-124],[-2,-185]],13);
 // District colours belong to the signs. Roads and plaza paving stay continuous.
 const newRoutes=[
  {id:'west',name:'STEAM HARBOUR',points:[[-187,50],[-220,35],[-253,5],[-292,0]],signColor:'#546975',x:-292,z:0},
  {id:'east',name:'CRYSTAL PROMENADE',points:[[198,27],[226,16],[254,-22],[285,-40]],signColor:'#5a8792',x:285,z:-40},
  {id:'north',name:'AURORA ACADEMY',points:[[-2,-185],[-12,-225],[-38,-262],[-25,-300]],signColor:'#626f85',x:-25,z:-300},
  {id:'south',name:'FESTIVAL THEATRES',points:[[0,195],[8,235],[36,263],[40,300]],signColor:'#80737c',x:40,z:300}
 ];
 for(const route of newRoutes)ribbon(route.points,13);
 const outerWalks=[
  [[-292,0],[-319,-53],[-291,-130],[-224,-210],[-143,-254],[-70,-276],[-25,-300]],
  [[-25,-300],[45,-312],[117,-271],[196,-211],[245,-138],[264,-78],[285,-40]],
  [[285,-40],[322,22],[305,105],[249,183],[182,248],[105,280],[40,300]],
  [[40,300],[-37,319],[-126,280],[-207,220],[-264,156],[-301,75],[-292,0]]
 ];
 outerWalks.forEach(p=>ribbon(p,9));
 let canal=[];for(let i=0;i<=20;i++){let x=-236+i*23.6;canal.push([x,111+Math.sin(x*.025)*13])}
 const lagoonEnds=[0,20].map(i=>{const center=canal[i],next=canal[i===0?1:19],length=Math.hypot(next[0]-center[0],next[1]-center[1]);return {x:center[0],z:center[1],tx:(next[0]-center[0])/length,tz:(next[1]-center[1])/length};});
 // Shared 15 m chords join the strip and lagoon segments without coplanar
 // overlapping water or a snowy ring cutting across the flowing canal mouth.
 canal=canal.map(p=>p.slice());for(let j=0;j<2;j++){const end=lagoonEnds[j];canal[j===0?0:20]=[end.x+end.tx*10,end.z+end.tz*10];}
 waterRibbon(canal,15,null,.12);
 function poolSurface(geometry,height,name,options={}){const water=createWaterSurface(geometry,{height,kind:'pool',...options});water.name=name;Object.assign(water.userData,{surface:'water',kind:'pool'});root.add(water);waterSurfaces.push(water);return water;}
 for(const end of lagoonEnds){
  const {x,z,tx,tz}=end,nx=-tz,nz=tx,r=12.5,opening=Math.asin(7.5/r),shoreOpening=Math.asin(8.2/12.8),positions=[x,.12,z],uvs=[.5,.5],indices=[],shore=[];
  const segments=72;
  for(let i=0;i<=segments;i++){const a=opening+(Math.PI*2-opening*2)*i/segments,u=Math.cos(a)*r,v=Math.sin(a)*r;positions.push(x+tx*u+nx*v,.12,z+tz*u+nz*v);uvs.push(.5+u/(r*2),.5+v/(r*2));if(i>0)indices.push(0,i+1,i);const shoreAngle=shoreOpening+(Math.PI*2-shoreOpening*2)*i/segments;shore.push([x+(tx*Math.cos(shoreAngle)+nx*Math.sin(shoreAngle))*12.8,.4,z+(tz*Math.cos(shoreAngle)+nz*Math.sin(shoreAngle))*12.8]);}
  indices.push(0,1,segments+1);
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geometry.setIndex(indices);geometry.computeVertexNormals();
  poolSurface(geometry,.12,x<0?'western-lagoon-water':'eastern-lagoon-water',{center:[x,z],opening:[tx,tz]});line(root,shore,'#c2d6dc',.7);line(root,shore.map(p=>[p[0],.9,p[2]]),'#e8c78a',.09,.7);
  pine(root,x+(x<0?-15:15),z+10,11);pine(root,x+(x<0?-20:20),z-3,8);
 }
 function bankEdge(points,color,radius,glow=0){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));let run=[];const flush=()=>{if(run.length>1)line(root,run,color,radius,glow);run=[];};for(let i=0;i<=800;i++){const p=curve.getPoint(i/800);if(BRIDGES.some(b=>Math.abs(p.x-b.x)<b.halfWidth+.2))flush();else run.push(p.toArray());}flush();}
 for(const side of [-1,1]){const pts=canal.map((p,i)=>{const a=canal[Math.max(0,i-1)],b=canal[Math.min(canal.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);return [p[0]-dz/length*side*8.2,.4,p[1]+dx/length*side*8.2];});for(let j=0;j<2;j++){const e=lagoonEnds[j],along=Math.sqrt(12.8**2-8.2**2),sign=side*(j===0?1:-1);pts[j===0?0:pts.length-1]=[e.x+e.tx*along-e.tz*sign*8.2,.4,e.z+e.tz*along+e.tx*sign*8.2];}bankEdge(pts,'#d0d9d3',.7);bankEdge(pts.map(p=>[p[0],.9,p[2]]),'#e8c78a',.09,.7)}
 for(const bridge of BRIDGES){const {x,z}=bridge;
  const positions=[],indices=[],sections=bridgeSections(bridge);
  for(const row of sections)positions.push(x-bridge.halfWidth,row.top,z+row.z,x+bridge.halfWidth,row.top,z+row.z,x-bridge.halfWidth,row.bottom,z+row.z,x+bridge.halfWidth,row.bottom,z+row.z);
  for(let i=0;i<sections.length-1;i++){const a=i*4,c=a+4;indices.push(a,c,a+1,a+1,c,c+1,a+2,a+3,c+2,a+3,c+3,c+2,a,a+2,c,a+2,c+2,c,a+1,c+1,a+3,a+3,c+1,c+3);}
  indices.push(0,1,2,1,3,2,12,14,13,13,14,15);
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setIndex(indices);geometry.computeVertexNormals();
  const deck=mesh(root,geometry,'#c3c5b8');deck.name='bridge-deck-'+x;deck.userData.bridge={...bridge};
  for(const side of[-1,1])for(const end of[-1,1]){const edge=x+side*6;for(const d of[14,17,20])cylinder(root,.13,.13,1.75,'#a79164',edge,bridgeHeight(bridge,z+end*d)+.875,z+end*d,6);line(root,[[edge,bridge.height+1.75,z+end*12],[edge,bridge.ground+1.75,z+end*20]],'#e9cd91',.14);}
  for(let side of [-1,1]){for(let k=-11;k<=11;k+=2.2)cylinder(root,.13,.13,2,'#a79164',x+side*6,1.9,z+k,6);line(root,[[x+side*6,2.8,z-12],[x+side*6,3.7,z],[x+side*6,2.8,z+12]],'#e9cd91',.14);garland(root,[x+side*6,2.7,z-11],[x+side*6,2.7,z+11],'#ffd6a3',.8)}}
 // Retain the old random-stream position so removing painted highlights does
 // not move later trees, snow, or the carefully cleared bench approaches.
 for(let i=0;i<200;i++)rand();
 const lamps={routes:{},ring:[],promenade:{left:[],right:[]}};
 function lamp(x,z,h=7){let g=group(root,x,0,z);g.userData.lampHeight=h;g.userData.sceneryObstacle='lamp';g.userData.collisionStepHeight=0;cylinder(g,.45,.6,.6,'#263b45',0,.3,0);cylinder(g,.12,.22,h,'#506c6d',0,h/2,0,8);torus(g,.55,.08,'#d4ba7d',0,h-.6,0).rotation.x=Math.PI/2;box(g,.8,1.25,.8,'#ffd69d',0,h,0,1.5);cylinder(g,0,.8,.65,'#274c50',0,h+.95,0,6);sphere(g,.12,'#efd4a0',0,h+1.4,0,1);box(g,.9,.07,.9,'#608185',0,h-.65,0);let wreath=torus(g,.5,.14,'#27795b',0,h-2,.3);sphere(g,.15,'#e16d67',0,h-2.45,.35);return g;}
 // Keep the plaza lights between the incoming roads and clear of the signposts.
 const plazaLampAngles=[
  [14,36,58,135,180,235,270,315],
  [7,56,97,142,187,232,270,327],
  [30,55,80,150,195,233,275,6],
  [22,67,130,153,211,247,310,337]
 ];
 newRoutes.forEach((route,ri)=>{
  const fixtures=lamps.routes[route.id]={plaza:[],road:[]};
  const{x,z}=route;cylinder(root,22,22,.12,roadColor,x,.03,z,64);
  let ring=torus(root,20,.1,'#c7b58d',x,.13,z);ring.rotation.x=Math.PI/2;
  plazaLampAngles[ri].forEach((degrees,j)=>{
   const a=degrees*Math.PI/180,r=j%2?18:20;
   fixtures.plaza.push(lamp(x+Math.sin(a)*r,z+Math.cos(a)*r,6.7));
  });
  // Small paving inlays and a compass mark leave the warp centre entirely open.
  for(let j=0;j<12;j++){let a=j*Math.PI/6;let m=box(root,.18,.025,3.8,ri===1?'#a2d8d9':'#bbaa87',x+Math.sin(a)*12,.13,z+Math.cos(a)*12);m.rotation.y=a;}
  createWayfindingSign(root,route.name,x+16,z-8,{size:1,bg:route.signColor,poleColor:'#4b6669',poleTop:.18,poleBottom:.28,starRadius:.55,starColor:'#ebc68b',starGlow:.6});
  const curve=new THREE.CatmullRomCurve3(route.points.map(p=>new THREE.Vector3(p[0],0,p[1])));
  // End the approach lights before the ring around the plaza.
  for(let j=0;j<7;j++){
   const u=j/8,p=curve.getPoint(u),t=curve.getTangent(u),s=j%2?1:-1;
   fixtures.road.push(lamp(p.x-t.z*8.5*s,p.z+t.x*8.5*s,6.5));
   if(j===2||j===5)pine(root,p.x-t.z*15*s,p.z+t.x*15*s,8+ri);
  }
 });
 // Outer-road lamps are permanent scenery; no unlock-specific attachment data is generated.
 outerWalks.forEach((points,ri)=>{
  const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(p[0],0,p[1])));
  for(let j=1;j<12;j++){
   const u=j/12,p=curve.getPoint(u),t=curve.getTangent(u),side=j%2?1:-1,x=p.x-t.z*7*side,z=p.z+t.x*7*side;
   lamp(x,z,6);
   if(j===4||j===8)pine(root,p.x-t.z*16*side,p.z+t.x*16*side,10+ri);
  }
 });
 // Follow the verges of the inner loop, leaving gaps at crossings and shop doors.
 const ringLamps=[
  [11,64],[18,83],[36,82],[46,79],[48,58],[60,47],[67.3,36.2],[67,28],
  [70.8,9.6],[71,-3.2],[70.5,-16.1],[68.9,-29.4],[64,-43],[56,-53],[45,-63],
  [34,-69],[20,-73],[11,-73],[-7,-73],[-19.3,-70],[-30.9,-64.1],[-41.9,-57.7],
  [-52.8,-50.5],[-62,-41],[-67,-29],[-86,-20],[-88,-4],[-87,12],[-85,25],
  [-64,35],[-58.2,46.4],[-47.4,54.2],[-36.4,61],[-25,64],[-11,64]
 ];
 lamps.ring=ringLamps.map(([x,z],i)=>lamp(x,z,6.5+(i%3)*.5));
 for(let i=0;i<9;i++){
  const x=10+Math.sin(i)*.8,z=82+i*11;
  lamps.promenade.left.push(lamp(-x,z,6.3));
  lamps.promenade.right.push(lamp(x,z,6.3));
 }
 for(let j=0;j<4;j++){let z=76+j*23;garland(root,[-11,9,z],[11,9,z],'#ffd9a1',2.4);star(root,.65,'#f6d38c',0,6.4,z,1.5)}
 // Crescent pool and winter garden in the eastern district.
 const fountainPosition={x:87,z:67};let fountain=group(root,fountainPosition.x,.1,fountainPosition.z);fountain.name='stone-fountain-basin';cylinder(fountain,13.5,14,.3,'#658d96',0,.15,0,64);
 const fountainRim=torus(fountain,12.8,.65,'#789ba2',0,.65,0);fountainRim.rotation.x=Math.PI/2;
 const fountainSnow=torus(fountain,12.85,.15,'#bfd4d8',0,1.23,0);fountainSnow.rotation.x=Math.PI/2;
 const fountainWater=new THREE.CircleGeometry(12.2,96);fountainWater.rotateX(-Math.PI/2);fountainWater.translate(fountainPosition.x,.86,fountainPosition.z);poolSurface(fountainWater,.86,'fountain-water');
 cylinder(fountain,2,3,3,'#a8d7d4',0,2,0,16);sphere(fountain,2.2,'#c1efea',0,4,0,.5);
 const jets=[],jetMaterial=new THREE.MeshPhysicalMaterial({color:'#a6cbd3',roughness:.14,metalness:0,transparent:true,opacity:.38,depthWrite:false});
 for(let i=0;i<12;i++){const a=i*Math.PI/6,points=[[0,5,0],[Math.sin(a)*4,7,Math.cos(a)*4],[Math.sin(a)*8,.76,Math.cos(a)*8]];line(fountain,points,jetMaterial,.055);jets.push(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))));}
 const droplets=new THREE.InstancedMesh(new THREE.SphereGeometry(.055,6,4),jetMaterial,72);droplets.name='moving-fountain-droplets';droplets.userData.dynamic=true;droplets.instanceMatrix.setUsage(THREE.DynamicDrawUsage);droplets.frustumCulled=false;fountain.add(droplets);const dropMatrix=new THREE.Matrix4(),dropPoint=new THREE.Vector3();
 // Hand-placed accents break up the wide spaces between buildings.
 for(let [x,z,h] of [[-25,142,15],[29,149,13],[-41,131,9],[41,134,10],[-145,15,18],[143,78,16],[155,-40,20],[-51,-146,15],[34,-163,22],[-157,-91,17],[149,-115,19],[-150,80,12],[52,-57,8],[-46,52,9]])pine(root,x,z,h);
 for(let i=0;i<65;i++){let a=rand()*Math.PI*2,r=195+rand()*46,x=Math.sin(a)*r,z=Math.cos(a)*r;let atExit=(Math.abs(x)<48&&Math.abs(z)>180)||(Math.abs(z)<60&&Math.abs(x)>175);if(!atExit)pine(root,x,z,7+rand()*16)}
 // The outer woodland grows in loose groves, with open views between them.
 for(let i=0;i<100;i++){let a=rand()*Math.PI*2,r=400+rand()*40;pine(root,Math.sin(a)*r,Math.cos(a)*r,9+rand()*20)}
 for(let [x,z,rx,rz]of [[-175,-306,33,19],[153,-365,24,16],[343,167,30,17],[-218,326,32,14],[-372,85,20,27],[167,355,22,17]]){for(let j=0;j<4;j++)pine(root,x+(j-1.5)*7,z+Math.sin(j)*7,8+j*2);}
 for(let [x,z]of [[-27,72],[29,79],[-63,-56],[56,-65],[95,53],[-88,83]]){sphere(root,1.4,'#e0e5db',x,1.1,z);sphere(root,.95,'#e9eadf',x,2.9,z);cylinder(root,.8,.8,.2,'#224c4b',x,3.75,z,12);cylinder(root,.5,.5,.8,'#224c4b',x,4.1,z,12);sphere(root,.1,'#152e37',x-.3,3.1,z+.86);sphere(root,.1,'#152e37',x+.3,3.1,z+.86);box(root,.9,.23,1.65,'#ba5c67',x,2.5,z)}
 const mountains=createMountainRange(root);
 // Preserve the snowfall sequence after replacing the old peaks and stars.
 for(let i=0;i<32*4+3600;i++)rand();
 const sky=createStarSky(scene);
 // The aurora appears through the gift milestone system at 50 gifts.
 const snowfall=createSnowfall(scene,rand);
 const sceneryRoots=[];root.traverse(o=>{if(o.userData.sceneryObstacle)sceneryRoots.push(o);});
 const roads=[];root.traverse(o=>{if(o.userData.road)roads.push({...o.userData.road,closed:o.userData.closed});});
 const benchLayout={plazas:newRoutes.map(r=>({x:r.x,z:r.z,radius:22,name:r.name,color:roadColor})),outerWalks:outerWalks.map(points=>points.map(p=>p.slice())),promenade:{points:[[0,195],[2,153],[-1,107],[0,70],[0,36]],width:16}};
 return {
  root,sceneryRoots,roads,lamps,benchLayout,waterSurfaces,fountainPosition,elevation,isFlatGround,addOuterHills,sky,
  setSnowfall:snowfall.setEnabled,
  setQuality(high){mountains.setQuality(high);sky.setQuality(high);snowfall.setQuality(high);},
  update(t,dt){
   sky.update(t);snowfall.update(t,dt);
   let maxDropSq=0;
   for(let j=0;j<6;j++){
    const phase=((t*.45+j/6)%1+1)%1;
    for(let i=0;i<jets.length;i++){
     const p=jets[i].getPoint(phase,dropPoint);
     maxDropSq=Math.max(maxDropSq,p.lengthSq());
     dropMatrix.makeTranslation(p.x,p.y,p.z);droplets.setMatrixAt(i*6+j,dropMatrix);
    }
   }
   // Preserve the original sort centre of this transparent water batch.
   const bounds=droplets.boundingSphere;
   if(bounds){
    bounds.radius=bounds.center.length()+Math.sqrt(maxDropSq)+.06;
    droplets.frustumCulled=true;
   }
   droplets.instanceMatrix.needsUpdate=true;
  },
  canalZ:x=>111+Math.sin(x*.025)*13
 };
}
