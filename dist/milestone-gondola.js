import {THREE} from './kit.js';
import {createVehicleWorldCollision,combineVehicleWorldCollisions} from './vehicle-world-collision.js';

// The southern boarding bay and the entire roof-level loop were surveyed against
// the authored city. The two parallel ropes keep the public cabin and the
// observation cabin apart, including while the observation cabin is docked.
const ROUTE = [
  [-16,2,196],[-24,16,207],[-55,46,209],[-150,52,155],
  [-173,54,20],[-130,54,-50],[-55,56,-147],[40,56,-166],
  [126,53,-93],[175,51,20],[140,50,136],[52,48,199],[10,20,210]
];
const STATION_ID='south-terminal', SPEED=8, RAMP=6, HANGER=6.1;
const SUPPORTS=[.055,.13,.25,.36,.47,.58,.69,.91,.97];
const LANE_GAP=5.6;
// Start with a visibly tinted canopy; keep these independent of window quality.
const ROOF_OPACITY=.38,ROOF_SNOW_OPACITY=.10;

export function createMilestoneGondola(scene,{terrain}={}) {
  const root=new THREE.Group();root.name='Roofline gondola';root.userData.dynamic=true;root.visible=false;scene.add(root);
  const structure=new THREE.Group();structure.name='Gondola station and cable pylons';root.add(structure);
  const cables=new THREE.Group();cables.name='Twin continuous gondola ropes';root.add(cables);
  const ownMaterials=new Set(),ownGeometry=new Set(),detail=[];
  function material(color,metalness=0,emissive=0) {
    const m=new THREE.MeshStandardMaterial({color,roughness:metalness?.38:.74,metalness,emissive:color,emissiveIntensity:emissive});
    ownMaterials.add(m);return m;
  }
  const steel=material('#244b50',.65),brass=material('#c7a367',.72),dark=material('#142c34',.3),snow=material('#dde6dd'),wood=material('#805c47'),light=material('#ffe3b5',.12,.9);
  const jade=material('#246c65',.45),berry=material('#94495a',.42);
  const glass=new THREE.MeshPhysicalMaterial({color:'#c1e5e4',metalness:.1,roughness:.12,transparent:true,opacity:.15,depthWrite:false,side:THREE.DoubleSide});ownMaterials.add(glass);
  function canopyMaterial(source,opacity) {
    const m=source.clone();m.transparent=true;m.opacity=opacity;m.depthWrite=false;
    m.metalness=.1;m.roughness=.45;ownMaterials.add(m);return m;
  }
  const canopySnow=canopyMaterial(snow,ROOF_SNOW_OPACITY);
  function mesh(parent,geometry,mat,x=0,y=0,z=0) {ownGeometry.add(geometry);const m=new THREE.Mesh(geometry,mat);m.position.set(x,y,z);m.castShadow=!mat.transparent;m.receiveShadow=true;parent.add(m);return m;}
  function box(p,w,h,d,m,x=0,y=0,z=0) {return mesh(p,new THREE.BoxGeometry(w,h,d),m,x,y,z);}
  function rod(p,a,b,r,m) {const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b),delta=vb.clone().sub(va);const o=mesh(p,new THREE.CylinderGeometry(r,r,delta.length(),7),m);o.position.copy(va.add(vb).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return o;}
  function ring(p,r,t,m,x,y,z,axis='z') {const o=mesh(p,new THREE.TorusGeometry(r,t,5,16),m,x,y,z);if(axis==='x')o.rotation.y=Math.PI/2;if(axis==='y')o.rotation.x=Math.PI/2;return o;}
  function capsule(w,l,h,shell=false) {function outline(width,length){const r=width/2,k=length/2-r,s=new THREE.Shape();s.moveTo(-r,-k);s.absarc(0,-k,r,Math.PI,Math.PI*2,false);s.lineTo(r,k);s.absarc(0,k,r,0,Math.PI,false);s.closePath();return s;}const s=outline(w,l);if(shell)s.holes.push(outline(w-.24,l-.24));const g=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:8});g.rotateX(-Math.PI/2);return g;}
  function doorway(g) {const src=g.index?g.toNonIndexed():g,p=src.attributes.position,kept=[];for(let i=0;i<p.count;i+=3){let x=0,z=0;for(let j=0;j<3;j++){x+=p.getX(i+j)/3;z+=p.getZ(i+j)/3;}if(x>1.1&&Math.abs(z)<.9)continue;kept.push(i,i+1,i+2);}const out=new THREE.BufferGeometry();for(const [key,a] of Object.entries(src.attributes)){const data=new Float32Array(kept.length*a.itemSize);kept.forEach((n,i)=>{for(let j=0;j<a.itemSize;j++)data[i*a.itemSize+j]=a.array[n*a.itemSize+j];});out.setAttribute(key,new THREE.BufferAttribute(data,a.itemSize));}src.dispose();if(src!==g)g.dispose();return out;}
  function arch(width,base,rise,length,thickness=.12) {const s=new THREE.Shape();for(let i=0;i<=16;i++){const u=i/16,x=(u-.5)*width,y=base+Math.sin(u*Math.PI)*rise;i?s.lineTo(x,y):s.moveTo(x,y);}for(let i=16;i>=0;i--){const u=i/16;s.lineTo((u-.5)*width,base+Math.sin(u*Math.PI)*rise-thickness);}s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:length,bevelEnabled:false,curveSegments:8});g.translate(0,0,-length/2);return g;}
  // Batch in local coordinates, retaining each cabin as one rigid assembly.
  function batch(target) {
    target.updateWorldMatrix(true,true);const inverse=target.matrixWorld.clone().invert(),groups=new Map(),removed=[];
    target.traverse(o=>{if(!o.isMesh)return;const key=o.material.uuid;if(!groups.has(key))groups.set(key,{material:o.material,parts:[]});const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse,o.matrixWorld));groups.get(key).parts.push(g);removed.push(o);});
    for(const o of removed)o.removeFromParent();
    for(const {material:mat,parts} of groups.values()) {const g=new THREE.BufferGeometry();for(const key of ['position','normal','uv']){if(!parts.every(p=>p.attributes[key]))continue;let total=parts.reduce((n,p)=>n+p.attributes[key].array.length,0),a=new Float32Array(total),offset=0;for(const p of parts){a.set(p.attributes[key].array,offset);offset+=p.attributes[key].array.length;}g.setAttribute(key,new THREE.BufferAttribute(a,parts[0].attributes[key].itemSize));}g.computeBoundingSphere();mesh(target,g,mat);for(const p of parts)p.dispose();}
  }

  const curve=new THREE.CatmullRomCurve3(ROUTE.map(p=>new THREE.Vector3(...p)),true,'centripetal');curve.arcLengthDivisions=2400;curve.updateArcLengths();
  const length=curve.getLength(),duration=length/SPEED+RAMP;
  const point=new THREE.Vector3(),tangent=new THREE.Vector3(),normal=new THREE.Vector3();
  function sample(u,lane,out=point) {const q=Math.max(0,Math.min(1,u));curve.getPointAt(q,out);curve.getTangentAt(q,tangent);normal.set(tangent.z,0,-tangent.x).normalize();out.addScaledVector(normal,lane);return out;}
  function distanceAt(seconds) {if(seconds<=0)return 0;if(seconds>=duration)return length;const ramp=s=>SPEED*(s/2-RAMP/(2*Math.PI)*Math.sin(Math.PI*s/RAMP));if(seconds<RAMP)return ramp(seconds);if(seconds>duration-RAMP)return length-ramp(duration-seconds);return SPEED*(seconds-RAMP/2);}
  function ground(x,z){return typeof terrain?.elevation==='function'?terrain.elevation(x,z):-.2;}

  const cabinDoors=new Map();
  function cabin(color,name) {
    const container=new THREE.Group();container.name=name;root.add(container);
    const canopy=canopyMaterial(color,ROOF_OPACITY);
    mesh(container,capsule(2.64,4.4,.18),dark,0,.12);
    mesh(container,doorway(capsule(2.55,4.3,.72,true)),color,0,.3);
    mesh(container,doorway(capsule(2.68,4.43,.09,true)),brass,0,1.02);
    // Tall clear windows leave the passenger's view open in every direction.
    for(const x of [-1.28,1.28]) {
      if(x<0)box(container,.06,1.72,3.05,glass,x,1.91);else for(const z of [-1.17,1.17])box(container,.06,1.72,.71,glass,x,1.91,z);
      for(const z of (x<0?[-1.5,0,1.5]:[-1.5,-.84,.84,1.5]))box(container,.085,1.85,.08,brass,x,1.94,z);
      box(container,.1,.07,3.05,brass,x,2.82);
      if(x<0){box(container,.43,.16,2.6,wood,x*.7,.94);box(container,.08,.56,2.6,wood,x*.83,1.18);}
    }
    for(const z of [-2.01,2.01]) {
      box(container,1.6,1.7,.06,glass,0,1.92,z);
      for(const x of [-.8,.8])rod(container,[x,1,z],[x,2.85,z],.045,brass);
    }
    for(const sx of [-1,1])for(const sz of [-1,1]) {
      const pane=box(container,.7,1.72,.045,glass,sx*1.07,1.91,sz*1.77);pane.rotation.y=sx*sz*Math.PI/4;
      rod(container,[sx*1.25,1.01,sz*1.5],[sx*.8,1.01,sz*2.01],.045,brass);
    }
    mesh(container,arch(2.96,2.86,.53,4.6),canopy);
    mesh(container,arch(2.8,3.01,.48,4.42,.07),canopySnow);
    for(const z of [-1.95,1.95]) {const pts=[];for(let i=0;i<=12;i++){let u=i/12;pts.push(new THREE.Vector3((u-.5)*2.96,2.88+Math.sin(u*Math.PI)*.53,z));}mesh(container,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),16,.037,5,false),brass);}
    for(const x of [-.85,.85])rod(container,[x,3.29,0],[0,4.28,0],.085,steel);
    rod(container,[0,4.16,0],[0,HANGER,0],.105,steel);
    box(container,.36,.23,.88,dark,0,HANGER,0);
    for(const z of [-.28,.28])ring(container,.19,.055,brass,0,HANGER+.02,z,'x');
    for(const z of [-1.4,1.4])box(container,.54,.07,.3,light,0,2.86,z);
    // An enamel snowflower on each nose distinguishes the cabins from the wheel.
    for(const z of [-2.18,2.18])for(let i=0;i<6;i++){let a=i*Math.PI/3;rod(container,[0,.68,z],[Math.sin(a)*.23,.68+Math.cos(a)*.23,z],.023,light);}
    batch(container);
    // Composite the tint over the fireworks (order 6), without writing depth
    // that would hide the sky. The solid frame and hangers stay opaque.
    container.traverse(o=>{if(o.isMesh&&(o.material===canopy||o.material===canopySnow))o.renderOrder=7;});
    const leaves=[];for(const s of [-1,1]){const leaf=new THREE.Group();container.add(leaf);leaf.position.set(1.36,0,s*.4);box(leaf,.045,1.72,.76,glass,0,1.91);box(leaf,.07,.72,.76,color,0,.66);for(const z of [-.39,.39])box(leaf,.09,2.51,.045,brass,0,1.55,z);for(const y of [.31,1.05,2.8])box(leaf,.09,.045,.81,brass,0,y);batch(leaf);leaves.push({leaf,sign:s});}cabinDoors.set(container,leaves);return container;
  }
  const passenger=cabin(jade,'Jade observation cabin'),ambient=cabin(berry,'Mulberry city gondola');
  const cabinBottom=new THREE.Vector3(),ambientBottom=new THREE.Vector3(),eye=new THREE.Vector3(),pose={eye,position:cabinBottom,docked:true,disembarkReady:false};
  // Keep the standing point on the cabin floor as the route turns and sways.
  const passengerOffset=new THREE.Vector3();
  function updateEye() {
    eye.copy(passengerOffset).applyQuaternion(passenger.quaternion).add(cabinBottom);
    eye.y+=2.12;
  }
  function movePassenger(token,dx,dz) {
    if(!token||token!==activeToken||pose.disembarkReady||!Number.isFinite(dx+dz))return;
    const cos=Math.cos(passenger.rotation.y),sin=Math.sin(passenger.rotation.y);
    // Leave room for the bench on the left, the sliding doors and the end windows.
    let x=Math.max(-.39,passengerOffset.x+cos*dx-sin*dz);
    let z=Math.max(-1.55,Math.min(1.55,passengerOffset.z+sin*dx+cos*dz));
    // The 2.55 x 4.30 shell has semicircular ends beyond the straight aisle.
    const end=Math.max(-.875,Math.min(.875,z)),radius=Math.hypot(x,z-end);
    if(radius>.86){
      x*=.86/radius;
      z=end+(z-end)*.86/radius;
    }
    passengerOffset.set(x,0,z);
    updateEye();
  }
  function placeCabin(c,u,lane,out,t,sway=true) {sample(u,lane,out);c.position.copy(out);c.rotation.set(0,Math.atan2(-tangent.x,-tangent.z),sway?Math.sin(t*.65+lane)*.009:0);}

  // Draw the actual sampled ropes above each hanger, never a straight chord
  // through roofs. Tubes are static; moving cabins use exactly the same curve.
  for(const lane of [0,LANE_GAP]) {
    const pts=[];for(let i=0;i<=720;i++)pts.push(sample(i/720,lane,new THREE.Vector3()).add(new THREE.Vector3(0,HANGER,0)));
    const rope=new THREE.CatmullRomCurve3(pts,false,'centripetal');mesh(cables,new THREE.TubeGeometry(rope,720,.055,5,false),dark);
  }
  // Central pylons stand in the open gap between the ropes. Their narrow bases
  // occupy only the visible metal, and the overhead yokes clear both cabins.
  const supportPositions=[];
  function pylon(u,index) {
    const center=sample(u,LANE_GAP/2,new THREE.Vector3()),side=normal.clone(),along=new THREE.Vector3(-side.z,0,side.x),baseY=ground(center.x,center.z),height=center.y+HANGER;
    const p=new THREE.Group();p.position.set(center.x,baseY,center.z);structure.add(p);
    const h=height-baseY;
    // A tapered mast with a narrow, planted octagonal foot.
    mesh(p,new THREE.CylinderGeometry(.28,.52,h,8),steel,0,h/2);
    mesh(p,new THREE.CylinderGeometry(.65,.76,.92,8),dark,0,.24);
    ring(p,.48,.07,brass,0,1.03,0,'y');
    const y=h+.43;
    rod(p,[-side.x*3.15,y,-side.z*3.15],[side.x*3.15,y,side.z*3.15],.13,steel);
    for(const s of [-1,1]) {
      const x=side.x*s*LANE_GAP/2,z=side.z*s*LANE_GAP/2;
      rod(p,[0,h-1.6,0],[x,y,z],.075,brass);
      for(const d of [-.43,.43]) {const wheel=ring(p,.24,.055,brass,x+along.x*d,h+.05,z+along.z*d,'x');wheel.rotation.y=Math.atan2(side.z,side.x);}
    }
    // Small steady warm lenses remain legible with bloom disabled.
    mesh(p,new THREE.SphereGeometry(.13,8,5),light,0,h+1);
    supportPositions.push({u,x:center.x,z:center.z,baseY,topY:height+.65});
  }
  SUPPORTS.forEach(pylon);
  // The low terminal is a side canopy, not a floor-sized pad beneath a vehicle.
  const station=new THREE.Group();station.name='Southern boarding canopy';structure.add(station);
  const stationGround=ground(-11,196);
  for(const z of [190.5,193.5]) {
    rod(station,[-10.8,stationGround,z],[-10.8,5.2,z],.16,steel);
    mesh(station,new THREE.CylinderGeometry(.3,.4,.62,8),dark,-10.8,stationGround+.09,z);
    ring(station,.24,.035,brass,-10.8,3.9,z,'y');
  }
  mesh(station,arch(2.65,4.9,.65,3.4),steel,-10.8,0,192);
  mesh(station,arch(2.5,5.05,.62,3.25,.08),snow,-10.8,0,192);
  for(const z of [190.3,193.7]) {
    const r=ring(station,.4,.06,brass,-10.8,4.5,z);detail.push(r);
    rod(station,[-10.8,4.9,z],[-10.8,4.5,z],.045,brass);
  }
  // A small actual staircase meets the cabin's side sill, with open access
  // from the promenade. Interaction happens from its foot, before any obstacle.
  for(let i=0;i<8;i++){const h=(i+1)*.28375;box(station,1.55,h,.29,steel,-16,stationGround-.2+h/2,192.025+i*.29);}
  for(const x of [-16.87,-15.13]) {
    rod(station,[x,stationGround+.8,191.9],[x,2.45,193.35],.045,brass);
    // The handrail is carried by planted uprights, including both ends;
    // there is no floating diagonal or broad paving slab under the stairs.
    for(const u of [0,.5,1]) {
      const z=191.9+1.45*u,top=stationGround+.8+(2.45-stationGround-.8)*u;
      rod(station,[x,stationGround-.22,z],[x,top,z],.045,brass);
      mesh(station,new THREE.CylinderGeometry(.085,.1,.12,8),steel,x,stationGround-.16,z);
    }
  }
  // A cable-wheel pictogram, deliberately without an explanatory sign paragraph.
  const emblem=new THREE.Group();emblem.position.set(-9.43,4.05,192);emblem.rotation.y=Math.PI/2;station.add(emblem);
  ring(emblem,.5,.055,brass,0,0,0);box(emblem,.46,.48,.05,jade,0,-.1);box(emblem,.34,.18,.065,light,0,-.02);rod(emblem,[0,.14,0],[0,.42,0],.035,brass);
  // A short boarding bridge closes the measured gap to the angled cabin sill.
  // Its top is y=2.30, exactly the cabin floor. Stair risers stay below .284 m
  // and the final rise onto the bridge is .23 m.
  // It folds down before departure so arriving cabins never sweep through it.
  const gangway=new THREE.Group();gangway.name='Retracting boarding bridge';gangway.position.set(-16.12,2.23,194.02);root.add(gangway);
  box(gangway,1.34,.14,.78,wood,0,0,.39);
  for(const x of [-.655,.655])box(gangway,.03,.018,.78,brass,x,.079,.39);
  rod(station,[-16.83,2.23,194.02],[-15.41,2.23,194.02],.055,brass);
  for(const x of [-16.67,-15.57])rod(station,[x,2.03,193.98],[x,2.23,193.98],.045,steel);
  structure.updateWorldMatrix(true,true);
  // Capture physical triangles before local batching. No bounding parcel walls.
  const staticCollision=createVehicleWorldCollision([structure]);
  let gangwayOpen=1,gangwayCollision=createVehicleWorldCollision([gangway]);
  const movingCollision={contact:(...a)=>gangwayCollision.contact(...a),overlaps:(...a)=>gangwayCollision.overlaps(...a),contains:(...a)=>gangwayCollision.contains(...a),sweepVertical:(...a)=>gangwayCollision.sweepVertical(...a),get stats(){return gangwayCollision.stats;}};
  const collision=combineVehicleWorldCollisions([staticCollision,movingCollision]);
  function positionGangway(open) {const value=Math.max(0,Math.min(1,open));if(Math.abs(value-gangwayOpen)<1e-6)return;gangwayOpen=value;gangway.rotation.x=(1-value)*Math.PI/2;gangwayCollision=createVehicleWorldCollision([gangway]);}
  batch(structure);batch(cables);

  let enabled=false,high=true,activeToken=null,tripTime=0,serial=0,clock=0,disposed=false;
  const boarding={kind:'gondola',id:'gondola',stationId:STATION_ID,name:'空中ゴンドラ',x:-13,z:192,distance:0};
  function update(t,dt) {
    if(disposed||(!enabled&&!activeToken))return;
    clock=Number.isFinite(t)?t:clock+Math.max(0,dt||0);
    if(activeToken)tripTime=Math.min(duration+1.6,tripTime+Math.max(0,Math.min(.1,dt||0)));
    const travel=Math.max(0,tripTime-.8),u=activeToken?distanceAt(travel)/length:0;
    pose.docked=!activeToken||tripTime>=duration+.8;
    placeCabin(passenger,u,0,cabinBottom,clock,!pose.docked);
    updateEye();
    const cycle=duration+5,ambientTime=((clock+cycle*.51)%cycle+cycle)%cycle;
    placeCabin(ambient,distanceAt(ambientTime)/length,LANE_GAP,ambientBottom,clock,true);
    const open=activeToken?Math.max(Math.max(0,1-tripTime/.8),Math.min(1,Math.max(0,(tripTime-duration-.8)/.8))):1;
    // The initially open boarding doors must not end a newly started ride.
    // Arrival includes the final .8 seconds that open the doors and gangway.
    pose.disembarkReady=!!activeToken&&tripTime>=duration+1.6;
    const ambientOpen=ambientTime<duration?0:Math.max(0,Math.min(1,(ambientTime-duration)/.8,(cycle-ambientTime)/.8));
    positionGangway(open);
    for(const {leaf,sign} of cabinDoors.get(passenger))leaf.position.z=sign*(.4+open*.75);
    for(const {leaf,sign} of cabinDoors.get(ambient))leaf.position.z=sign*(.4+ambientOpen*.75);
    // An unobtrusive station light, not pulsing UI; no per-frame geometry work.
    detail.forEach((o,i)=>{o.rotation.z=Math.sin(clock*.22+i)*.04;});
  }
  function setEnabled(value) {enabled=!!value;root.visible=enabled||!!activeToken;if(enabled)update(clock,0);}
  function setQuality(value) {high=!!value;glass.opacity=high?.15:.1;}
  function nearest(player) {if(!enabled||activeToken||disposed||!player)return null;const d=Math.hypot(player.x-boarding.x,player.z-boarding.z);if(d>6)return null;boarding.distance=d;return boarding;}
  function board(stationId) {if(!enabled||activeToken||disposed||(stationId&&stationId!==STATION_ID))return null;activeToken={id:++serial,stationId:STATION_ID};tripTime=0;root.visible=true;update(clock,0);return activeToken;}
  function ridePose(token) {return token&&token===activeToken?pose:null;}
  function disembark(token) {if(!token||token!==activeToken)return null;activeToken=null;tripTime=0;passengerOffset.set(0,0,0);placeCabin(passenger,0,0,cabinBottom,clock,false);updateEye();pose.docked=true;positionGangway(1);root.visible=enabled;update(clock,0);return {x:-8.6,y:ground(-8.6,196),z:196};}
  function inspect() {let meshes=0,triangles=0;root.traverse(o=>{if(o.isMesh){meshes++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});return {enabled,high,visible:root.visible,stationId:STATION_ID,station:[-16,2,196],boardingPoint:[boarding.x,ground(boarding.x,boarding.z),boarding.z],exitPoint:[-8.6,ground(-8.6,196),196],cabins:2,routeLength:length,tripDuration:duration+1.6,arrivalTime:duration+.8,riding:!!activeToken,docked:pose.docked,tripTime,gangway:{open:gangwayOpen,topY:2.3,startZ:194.02,endZ:194.8,rises:[.28375,.23]},passenger:cabinBottom.toArray(),ambient:ambientBottom.toArray(),supports:supportPositions,meshes,triangles,lights:0,collision:collision.stats};}
  function dispose() {if(disposed)return;disposed=true;activeToken=null;root.removeFromParent();for(const g of ownGeometry)g.dispose();for(const m of ownMaterials)m.dispose();ownGeometry.clear();ownMaterials.clear();}
  // read-only route samplers support offline geometry regression without changing
  // gifts, saved state, user camera, or the live scene's boarding state.
  const route={getPointAt(u,lane=0,target=new THREE.Vector3()){return sample(u,lane,target);},length,laneGap:LANE_GAP,points:ROUTE.map(p=>p.slice())};
  update(0,0);placeCabin(passenger,0,0,cabinBottom,0,false);updateEye();placeCabin(ambient,.5,LANE_GAP,ambientBottom,0);
  return {root,setEnabled,setQuality,update,nearest,board,ridePose,movePassenger,disembark,inspect,dispose,collision,collisionRoots:[structure],route};
}
