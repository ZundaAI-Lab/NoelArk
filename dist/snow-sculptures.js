import {THREE,group,box,cylinder,torus,line,star} from './kit.js';

const DESIGNS=[
 {kind:'snowman',name:'星帽子の巨大雪だるま',x:145,z:215,radius:14,height:33},
 {kind:'bears',name:'寄り添う雪のシロクマ親子',x:-150,z:205,radius:15,height:20},
 {kind:'rabbit',name:'月待ちの雪ウサギ',x:-225,z:-110,radius:10,height:26},
 {kind:'penguins',name:'雪のペンギン三兄弟',x:145,z:-220,radius:13,height:18},
 {kind:'owl',name:'雪の森のフクロウ',x:-145,z:-240,radius:11,height:21},
 {kind:'swan',name:'翼をひらく雪の白鳥',x:245,z:145,radius:13,height:19},
 {kind:'castle',name:'小さな雪の王国',x:-245,z:160,radius:14,height:22}
];
const segmentDistance=(p,a,b)=>{const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p.x-a.x-t*dx,p.z-a.z-t*dz);};
const boxDistance=(p,b)=>Math.hypot(Math.max(b.min.x-p.x,0,p.x-b.max.x),Math.max(b.min.z-p.z,0,p.z-b.max.z));

// Survey the complete footprint and viewing space before adding any geometry.
export function planSnowSculptures({roads,obstacles,buildings,reserved,elevation,canalZ,collision}){
 const placements=[],missing=[];
 for(const design of DESIGNS){
  const candidates=[];
  for(let ring=0;ring<=7;ring++){const n=ring?ring*10:1;for(let i=0;i<n;i++){const a=i/n*Math.PI*2+ring*.29;candidates.push({x:design.x+Math.cos(a)*ring*11,z:design.z+Math.sin(a)*ring*11,offset:ring*11});}}
  let best=null;
  for(const p of candidates){
   const r=design.radius,radial=Math.hypot(p.x,p.z);
   if(radial-r<180||radial+r>337)continue;
   if(reserved.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<r+q.radius+7))continue;
   if(placements.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<r+q.radius+28))continue;
   if(buildings.some(b=>Math.hypot(p.x-b.x,p.z-b.z)<r+Math.hypot(b.width,b.depth)/2+9))continue;
   if(buildings.some(b=>b.entrance&&segmentDistance(p,b.entrance,{x:b.entrance.approach.x+b.entrance.normalX*10,z:b.entrance.approach.z+b.entrance.normalZ*10})<r+7))continue;
   const sceneryGap=obstacles.reduce((d,b)=>Math.min(d,boxDistance(p,b)-r),Infinity);
   if(sceneryGap<5)continue;
   if(Math.abs(p.x)<250+r&&Math.abs(p.z-canalZ(Math.max(-236,Math.min(236,p.x))))<r+22)continue;
   let roadGap=Infinity,nearest=null;
   for(const road of roads){const d=segmentDistance(p,road.a,road.b)-road.width/2-r;if(d<roadGap){roadGap=d;nearest=road;}}
   if(roadGap<7||roadGap>75)continue;
   const ground=elevation(p.x,p.z);
   let low=ground,high=ground;
   for(let a=0;a<Math.PI*2;a+=Math.PI/8){const y=elevation(p.x+Math.cos(a)*r,p.z+Math.sin(a)*r);low=Math.min(low,y);high=Math.max(high,y);}
   if(high-low>.6||collision.overlaps(p.x,low,p.z,r+4,design.height+1))continue;
   const score=p.offset+Math.abs(roadGap-20)*.45-Math.min(sceneryGap,30)*.2;
   if(!best||score<best.score){
    const dx=nearest.b.x-nearest.a.x,dz=nearest.b.z-nearest.a.z,t=Math.max(0,Math.min(1,((p.x-nearest.a.x)*dx+(p.z-nearest.a.z)*dz)/(dx*dx+dz*dz||1)));
    best={...design,x:p.x,z:p.z,y:low,rotation:Math.atan2(nearest.a.x+t*dx-p.x,nearest.a.z+t*dz-p.z),score,roadGap,sceneryGap};
   }
  }
  if(best)placements.push(best);else missing.push(design.kind);
 }
 return {placements,missing};
}

export function buildSnowSculptures(scene,{terrain,buildings,collision}){
 scene.updateMatrixWorld(true);
 const obstacles=[],roads=[];
 scene.traverse(o=>{if(o.userData.sceneryObstacle)obstacles.push(new THREE.Box3().setFromObject(o));});
 for(const road of terrain.roads){
  const curve=new THREE.CatmullRomCurve3((road.closed?road.points.slice(0,-1):road.points).map(([x,z])=>new THREE.Vector3(x,0,z)),!!road.closed),samples=curve.getPoints(240);
  for(let i=1;i<samples.length;i++)roads.push({a:samples[i-1],b:samples[i],width:road.width});
 }
 const reserved=[...terrain.neonArtLayout.artworks,...terrain.benchLayout.plazas.map(p=>({...p,radius:55})),{x:-16,z:196,radius:25}];
 const layout=planSnowSculptures({roads,obstacles,buildings,reserved,elevation:terrain.elevation,canalZ:terrain.canalZ,collision});
 const root=group(scene);root.name='Winter snow sculpture gardens';
 const material=(color,roughness=.9)=>new THREE.MeshStandardMaterial({color,roughness});
 const snow=material('#e2edf0'),shade=material('#adcdd8'),ice=material('#85b5c8',.55),dark=material('#294958'),rose=material('#b95970'),teal=material('#438d98'),gold=material('#d8b77e');
 const ball=new THREE.SphereGeometry(1,24,16);
 function oval(p,x,y,z,sx,sy,sz,m=snow,tilt=0){const o=new THREE.Mesh(ball,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.z=tilt;p.add(o);return o;}
 function eyes(p,y,z,spread,size=.25){for(const s of [-1,1]){oval(p,s*spread,y,z,size,size,size*.6,dark);oval(p,s*spread-.06,y+.07,z+size*.52,size*.22,size*.22,size*.13,snow);}}
 function scarf(p,y,r,color){const ring=torus(p,r,.38,color,0,y,0);ring.rotation.x=Math.PI/2;const tail=box(p,.95,3.7,.32,color,r*.55,y-1.5,r*.78);tail.rotation.z=-.14;for(let i=0;i<4;i++)box(p,.11,.5,.33,color,r*.55-.36+i*.24,y-3.55,r*.78);}
 function bear(p,scale=1,x=0,z=0){const b=group(p,x,0,z);b.scale.setScalar(scale);
  oval(b,0,6.6,0,5.2,6.7,4.2);oval(b,0,13.8,1,3.8,3.5,3.2);
  for(const s of [-1,1]){oval(b,s*2.8,16.4,1,1.2,1.35,1);oval(b,s*2.8,16.5,1.8,.6,.7,.25,shade);oval(b,s*4.3,5.6,1.6,1.65,4.2,1.9,snow,s*.27);oval(b,s*3.2,1.45,3.3,2.1,1.4,2.5);}
  oval(b,0,13.1,3.8,2.1,1.6,1.35);oval(b,0,13.6,4.95,.8,.55,.4,dark);eyes(b,14.6,3.65,1.4,.3);scarf(b,10.8,3.5,teal);
 }
 function penguin(p,x,z,scale){const b=group(p,x,0,z);b.scale.setScalar(scale);
  oval(b,0,6,0,3.6,5.8,3,shade);oval(b,0,5.9,2.1,2.7,4.5,1.2);oval(b,0,11.5,.1,3,2.9,2.6,shade);
  for(const s of [-1,1]){oval(b,s*1.15,11.2,2.05,1.35,1.6,.65);oval(b,s*3.4,6.7,0,.85,4,1.25,ice,s*.28);oval(b,s*1.65,.6,1.4,1.5,.6,2,ice);}
  eyes(b,12,2.64,1.05,.24);const beak=cylinder(b,0,.7,1.5,ice,0,11,3,16);beak.rotation.x=Math.PI/2;scarf(b,9.1,2.6,rose);
 }
 const roots=[];
 for(const site of layout.placements){
  const p=group(root,site.x,site.y,site.z,site.rotation);p.name=site.name;p.userData.sceneryObstacle='snow-sculpture';p.userData.collisionStepHeight=0;p.userData.snowSculpture={kind:site.kind,radius:site.radius};roots.push(p);
  const art=group(p);
  if(site.kind==='snowman'){
   oval(art,0,6.3,0,6.8,6.6,6.4);oval(art,0,15,0,5.15,5.3,4.8);oval(art,0,22.2,0,3.7,3.8,3.5);
   eyes(art,23,3.13,1.25,.35);const nose=cylinder(art,0,.55,2.5,gold,0,22.1,4,16);nose.rotation.x=Math.PI/2;
   for(let i=0;i<7;i++){const a=.25+i*Math.PI*.12;oval(art,Math.cos(a)*1.5,21.6-Math.sin(a)*.65,3.23,.16,.16,.16,dark);}
   for(const y of [10,13,16])oval(art,0,y,y===10?5.1:4.85,.4,.4,.25,ice);
   scarf(art,19.1,3.35,rose);cylinder(art,4.2,4.3,.45,teal,0,25.5,0,32);cylinder(art,2.65,2.85,3.7,teal,0,27.5,0,32);cylinder(art,2.86,2.9,.55,rose,0,26.2,0,32);star(art,.8,gold,0,28.2,2.7,0);
   for(const s of [-1,1]){line(art,[[s*4,15,0],[s*7,17,.2],[s*10,19,.8]],shade,.55);line(art,[[s*8.4,18,.5],[s*8.9,20.2,.6]],shade,.35);oval(art,s*10,19,.8,.7,.7,.7);}
  }else if(site.kind==='bears'){
   bear(art,1,-2,0);bear(art,.43,7,3);oval(art,4,.6,-4,3,.7,2);
  }else if(site.kind==='rabbit'){
   oval(art,0,5.9,0,4.3,5.7,3.7);oval(art,0,12.8,1,3.4,3.4,3);
   for(const s of [-1,1]){oval(art,s*1.65,18.5,.8,1.25,5.1,1,snow,-s*.12);oval(art,s*1.65,18.7,1.6,.6,3.8,.27,shade,-s*.12);oval(art,s*2.8,1.1,2.8,1.6,1.1,2.5);oval(art,s*3.3,6,2,1,2.8,1,snow,s*.2);oval(art,s*.8,11.7,3.6,.85,.7,.65);}
   oval(art,0,3.6,-3.5,1.8,1.8,1.8);eyes(art,13.6,3.55,1.4,.27);oval(art,0,12.1,4.15,.4,.3,.25,rose);scarf(art,10,2.8,teal);
  }else if(site.kind==='penguins'){
   penguin(art,0,-1,1.05);penguin(art,-6,3,.58);penguin(art,6,3.4,.46);
  }else if(site.kind==='owl'){
   oval(art,0,9.2,0,4.6,6.5,3.6);oval(art,0,15,0,4.4,3.6,3.2);
   for(const s of [-1,1]){oval(art,s*4,9.4,-.1,1.5,4.9,2,shade,s*.12);oval(art,s*1.85,15,2.7,1.9,2,.7);torus(art,1.13,.17,ice,s*1.85,15,3.37);oval(art,s*2.8,17.5,0,1,2.1,1.1,snow,-s*.25);}
   eyes(art,15,3.45,1.85,.58);const beak=cylinder(art,0,.65,1.8,ice,0,13.5,3.7,12);beak.rotation.x=-.45;
   for(let row=0;row<3;row++)for(let s=-1;s<=1;s++)line(art,[[s*1.7-.5,9.8-row*1.6,3.25],[s*1.7,9.3-row*1.6,3.55],[s*1.7+.5,9.8-row*1.6,3.25]],shade,.11);
  }else if(site.kind==='swan'){
   oval(art,0,3.5,0,5.5,3.5,4.1);line(art,[[0,5,2],[0,9,2.7],[0,13,2],[0,15,3.4],[0,14.3,5]],snow,1.15);oval(art,0,14.6,4.9,1.6,1.5,1.8);
   for(const s of [-1,1])for(let i=0;i<6;i++)oval(art,s*(3.2+i*.8),6.2+i*.75,-1+i*.2,.8,4.1-i*.28,1.6,i%2?snow:shade,-s*(.3+i*.1));
   eyes(art,15,6.25,.8,.19);const beak=cylinder(art,0,.6,2,gold,0,14.3,6.6,12);beak.rotation.x=Math.PI/2;
   for(let i=0;i<3;i++)oval(art,(i-1)*1.5,4.7,-4.1,.85,2.5,1.2,snow,(i-1)*.22);
  }else if(site.kind==='castle'){
   box(art,10,8,8,snow,0,4,0);box(art,5,5,5,snow,0,10.5,0);
   for(const x of [-5,5])for(const z of [-4,4]){cylinder(art,2.25,2.8,11,shade,x,5.5,z,24);cylinder(art,0,3,5,snow,x,13.5,z,24);oval(art,x,9,z+2.1,.55,1,.15,ice);}
   cylinder(art,0,4.1,6,snow,0,16,0,32);star(art,.75,gold,0,19.5,0,0);
   oval(art,0,3,4.04,1.8,2.8,.15,ice);box(art,3.6,2.7,.2,ice,0,1.35,4.05);
   for(let x=-4;x<=4;x+=2)box(art,1.1,1.3,1.2,snow,x,8.5,4);
   for(const x of [-3.6,3.6])oval(art,x,5.5,4.1,.6,1,.16,ice);
  }
  // The visible snow is 0.2 m below the walking datum. Seat the actual model
  // slightly into it, so curved undersides have a contact patch, not an air gap.
  // Measure after construction: the owl and the animal groups have different
  // lowest points, and no display platform is part of their geometry.
  art.updateWorldMatrix(true,true);
  const bottom=new THREE.Box3().setFromObject(art).min.y;
  art.position.y+=terrain.elevation(site.x,site.z)-.2-.12-bottom;
 }
 return {root,roots,...layout};
}
