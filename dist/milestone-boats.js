import {THREE} from './kit.js';

// Four independent reaches: the existing bridges are deliberately never crossed.
// The eastern grove reaches over the water around x=181..214. Its boats
// turn in the clear garden reach instead of sailing through those branches.
const REACHES = [[-218,-97],[-67,-12],[12,108],[151,173]];
const TAU=Math.PI*2, WATER_Y=.12, TURN_RADIUS=2.2;

function makeRoute(bounds,canalZ){
  const [a,b]=bounds, straight=b-a-TURN_RADIUS*2, perimeter=straight*2+TAU*TURN_RADIUS;
  function point(u,out){
    let s=((u%1)+1)%1*perimeter,x,offset;
    if(s<straight){x=a+TURN_RADIUS+s;offset=TURN_RADIUS;}
    else if((s-=straight)<Math.PI*TURN_RADIUS){const angle=s/TURN_RADIUS;x=b-TURN_RADIUS+TURN_RADIUS*Math.sin(angle);offset=TURN_RADIUS*Math.cos(angle);}
    else if((s-=Math.PI*TURN_RADIUS)<straight){x=b-TURN_RADIUS-s;offset=-TURN_RADIUS;}
    else{const angle=(s-straight)/TURN_RADIUS;x=a+TURN_RADIUS-TURN_RADIUS*Math.sin(angle);offset=-TURN_RADIUS*Math.cos(angle);}
    // A mature pine overhangs the north bank of the western reach. Both
    // lanes bend into its clear south channel, returning smoothly afterward.
    const bend=a===-218?Math.exp(-Math.pow((x+154.1)/12,4)):0;
    out.set(x,WATER_Y,canalZ(x)-5.3*bend+offset*(1-.68*bend));return out;
  }
  const samples=2048,lengths=new Float64Array(samples+1),previous=new THREE.Vector3(),current=new THREE.Vector3();
  point(0,previous);
  for(let i=1;i<=samples;i++){point(i/samples,current);lengths[i]=lengths[i-1]+current.distanceTo(previous);previous.copy(current);}
  const length=lengths[samples];
  function at(distance,out){
    const d=((distance%length)+length)%length;let lo=0,hi=samples;
    while(lo+1<hi){const mid=(lo+hi)>>1;if(lengths[mid]<=d)lo=mid;else hi=mid;}
    return point((lo+(d-lengths[lo])/(lengths[hi]-lengths[lo]))/samples,out);
  }
  return {bounds:bounds.slice(),length,at};
}

function combine(parts){
  const arrays={position:[],normal:[],uv:[]};
  for(const part of parts){part.updateMatrix();const g=part.geometry.index?part.geometry.toNonIndexed():part.geometry.clone();g.applyMatrix4(part.matrix);for(const key of Object.keys(arrays))arrays[key].push(g.getAttribute(key).array);g.dispose();}
  const result=new THREE.BufferGeometry();
  for(const [key,sets] of Object.entries(arrays)){const all=new Float32Array(sets.reduce((n,a)=>n+a.length,0));let offset=0;for(const a of sets){all.set(a,offset);offset+=a.length;}result.setAttribute(key,new THREE.BufferAttribute(all,key==='uv'?2:3));}
  result.computeBoundingBox();result.computeBoundingSphere();return result;
}

// The three silhouettes share only hardware, never a complete repeated hull design.
function makeModel(type,materials){
  const parts=new Map();
  function add(geo,material,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){const m=new THREE.Mesh(geo,materials[material]);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.scale.set(sx,sy,sz);if(!parts.has(material))parts.set(material,[]);parts.get(material).push(m);return m;}
  const box=(w,h,d,m,x,y,z,ry=0)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z,0,ry);
  const ring=(r,t,m,x,y,z,rx=0)=>add(new THREE.TorusGeometry(r,t,4,24),m,x,y,z,rx);
  function tube(points,r,m){const c=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));add(new THREE.TubeGeometry(c,points.length*2,r,4,false),m);}
  function hull(length,width){
    const rings=[[-length/2,.04,.28],[-length*.36,width*.4,.13],[0,width/2,.09],[length*.36,width*.4,.13],[length/2,.04,.28]],pos=[],indices=[],uv=[];
    for(let j=0;j<rings.length;j++){const [z,r,y]=rings[j];for(const [f,h] of [[-1,y],[-.7,-.1],[0,-.2],[.7,-.1],[1,y]]){pos.push(r*f,h,z);uv.push((f+1)/2,j/(rings.length-1));}}
    for(let j=0;j<rings.length-1;j++)for(let i=0;i<4;i++){const k=j*5+i;indices.push(k,k+5,k+1,k+1,k+5,k+6);}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();add(geo,'hull');
    for(const side of [-1,1])tube(rings.map(([z,r,y])=>[r*side,y+.025,z]),.035,'brass');
    box(width*.73,.055,length*.55,'deck',0,-.015,0);
  }
  function orb(y,r){
    add(new THREE.SphereGeometry(r,16,10),'paper',0,y,0,0,0,0,.9,1.12,.9);
    for(let k=0;k<8;k++){const angle=k*Math.PI/4,points=[];for(let j=0;j<=8;j++){const a=.14+(Math.PI-.28)*j/8;points.push([Math.sin(a)*r*.91*Math.cos(angle),y+Math.cos(a)*r*1.13,Math.sin(a)*r*.91*Math.sin(angle)]);}tube(points,.011,'brass');}
    add(new THREE.CylinderGeometry(r*.22,r*.22,.07,12),'brass',0,y+r*1.08,0);
    add(new THREE.CylinderGeometry(r*.25,r*.25,.07,12),'brass',0,y-r*1.08,0);
  }
  if(type===0){
    hull(2.7,1.12);
    for(const z of [-.76,.73])box(.83,.065,.19,'deck',0,.07,z);
    box(.72,.08,.72,'brass',0,.25,0);
    box(.6,.84,.6,'paper',0,.7,0);
    for(const x of [-.32,.32])for(const z of [-.32,.32])box(.035,.91,.035,'brass',x,.7,z);
    for(const y of [.28,.48,.91,1.12]){box(.7,.028,.035,'brass',0,y,.32);box(.7,.028,.035,'brass',0,y,-.32);box(.035,.028,.7,'brass',.32,y,0);box(.035,.028,.7,'brass',-.32,y,0);}
    add(new THREE.ConeGeometry(.54,.2,4),'hull',0,1.24,0,0,Math.PI/4);
    add(new THREE.SphereGeometry(.065,8,5),'brass',0,1.4,0);
    // A small diamond lattice sits on each illuminated paper face.
    for(const side of [-1,1]){box(.23,.018,.018,'brass',0,.73,.307*side);box(.018,.23,.018,'brass',0,.73,.307*side);ring(.16,.012,'brass',0,.73,.308*side);}
    tube([[0,.28,1.31],[0,.43,1.39],[0,.51,1.27]],.03,'brass');
    tube([[0,.28,-1.31],[0,.43,-1.39],[0,.51,-1.27]],.03,'brass');
  }else if(type===1){
    add(new THREE.SphereGeometry(.84,16,8,0,TAU,Math.PI/2,Math.PI/2),'hull',0,.15,0,0,0,0,1,.38,1);
    ring(.79,.032,'brass',0,.15,0,Math.PI/2);
    // Folded petals are shaped surfaces, with a gold midrib and upturned tip.
    for(let k=0;k<8;k++){
      const angle=k*Math.PI/4,pos=[0,.18,.24,-.26,.28,.61,0,.64,1.01,.26,.28,.61,0,.22,.69],uv=[.5,0,0,.5,.5,1,1,.5,.5,.5];
      const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex([0,1,4,1,2,4,2,3,4,3,0,4]);geo.computeVertexNormals();add(geo,'hull',0,0,0,0,angle);
      tube([[Math.sin(angle)*.24,.19,Math.cos(angle)*.24],[Math.sin(angle)*.69,.24,Math.cos(angle)*.69],[Math.sin(angle)*1.01,.64,Math.cos(angle)*1.01]],.016,'brass');
    }
    orb(.83,.43);
    ring(.17,.022,'brass',0,1.44,0);
  }else{
    hull(2.85,1.23);
    for(const z of [-.74,.74])box(.9,.06,.17,'deck',0,.07,z);
    // Twin willow arches support a hanging globe; the ridge is open to the sky.
    for(const z of [-.49,.49])tube([[-.54,.15,z],[-.53,.7,z],[-.32,1.29,z],[0,1.49,z],[.32,1.29,z],[.53,.7,z],[.54,.15,z]],.04,'brass');
    for(const x of [-.34,0,.34])tube([[x,1.33-Math.abs(x)*.55,-.55],[x,1.51-Math.abs(x)*.55,0],[x,1.33-Math.abs(x)*.55,.55]],.025,'hull');
    box(.025,.23,.025,'brass',0,1.3,0);orb(.79,.36);
    for(const z of [-1.39,1.39]){add(new THREE.SphereGeometry(.1,8,6),'brass',0,.33,z);ring(.12,.025,'brass',0,.49,z);}
  }
  const result=[];
  for(const [material,items] of parts){result.push({material,geometry:combine(items)});for(const m of items)m.geometry.dispose();}
  return result;
}

export function createMilestoneBoats(scene,{terrain}={}){
  const root=new THREE.Group();root.name='Lantern flotilla — four quiet canal reaches';root.userData.dynamic=true;root.visible=false;scene.add(root);
  const materials={
    hull:new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.4,metalness:.24,side:THREE.DoubleSide}),
    brass:new THREE.MeshStandardMaterial({color:'#d3ad65',roughness:.31,metalness:.65,emissive:'#d3ad65',emissiveIntensity:.12}),
    paper:new THREE.MeshStandardMaterial({color:'#fff2cf',roughness:.83,emissive:'#ffd28b',emissiveIntensity:1.1}),
    deck:new THREE.MeshStandardMaterial({color:'#714c38',roughness:.72})
  };
  const canalZ=terrain?.canalZ??(x=>111+Math.sin(x*.025)*13),routes=REACHES.map(b=>makeRoute(b,canalZ));
  const boats=[],batches=[],models=[],dummy=new THREE.Object3D(),position=new THREE.Vector3(),ahead=new THREE.Vector3(),color=new THREE.Color();
  const colors=['#275f62','#a55061','#4d7b6e','#77515e'];
  let enabled=false,high=true,lastTime=0,disposed=false;
  for(let type=0;type<3;type++){
    const parts=makeModel(type,materials);models.push(parts);
    const typeBoats=[];
    for(let reach=0;reach<4;reach++){
      const boat={type,reach,index:reach,matrix:new THREE.Matrix4(),phase:([.07,.37,.74][type]+reach*.113)%1,speed:.86+reach*.065,position:new THREE.Vector3(),heading:0,bob:0,roll:0};
      boats.push(boat);typeBoats.push(boat);
    }
    for(const part of parts){
      const m=new THREE.InstancedMesh(part.geometry,materials[part.material],4);m.name=`lantern-${['pagoda','lotus','willow'][type]}-${part.material}`;
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;m.castShadow=false;m.receiveShadow=part.material!=='paper';
      if(part.material==='hull')for(let j=0;j<4;j++)m.setColorAt(j,color.set(colors[(j+type)%colors.length]));
      root.add(m);batches.push({mesh:m,boats:typeBoats});
    }
  }
  function positionBoats(t){
    lastTime=t;
    for(const boat of boats){
      const route=routes[boat.reach],distance=t*boat.speed+boat.phase*route.length;
      route.at(distance,position);route.at(distance+.04,ahead);
      boat.heading=Math.atan2(ahead.x-position.x,ahead.z-position.z);boat.bob=Math.sin(t*.67+boat.phase*TAU)*.034;boat.roll=Math.sin(t*.51+boat.reach+boat.type)*.017;
      boat.position.copy(position);boat.position.y+=boat.bob;
      // Every material batch uses the same boat transform.
      dummy.position.copy(boat.position);
      dummy.rotation.set(0,boat.heading,boat.roll);
      dummy.updateMatrix();
      boat.matrix.copy(dummy.matrix);
    }
    for(const batch of batches){
      for(const boat of batch.boats)batch.mesh.setMatrixAt(boat.index,boat.matrix);
      batch.mesh.instanceMatrix.needsUpdate=true;
    }
  }
  positionBoats(0);
  function setEnabled(value){if(disposed)return;enabled=!!value;root.visible=enabled;}
  function setQuality(value){high=!!value;}
  function update(t,dt,context={}){if(!enabled||disposed||context.outdoors===false)return;if(!Number.isFinite(t))return;if(!high&&t-lastTime<1/30&&t>=lastTime)return;positionBoats(t);}
  function inspect(){return {enabled,high,boatCount:boats.length,drawCalls:batches.length,lights:0,waterY:WATER_Y,turnRadius:TURN_RADIUS,routes:routes.map(r=>({bounds:r.bounds.slice(),length:r.length})),boats:boats.map(b=>({type:['pagoda','lotus','willow'][b.type],reach:b.reach,position:b.position.toArray(),heading:b.heading,bob:b.bob,roll:b.roll,speed:b.speed})),triangles:batches.reduce((n,b)=>n+b.mesh.geometry.attributes.position.count/3*b.mesh.count,0)};}
  function dispose(){if(disposed)return;disposed=true;enabled=false;root.removeFromParent();for(const parts of models)for(const p of parts)p.geometry.dispose();for(const m of Object.values(materials))m.dispose();}
  return {root,setEnabled,setQuality,update,inspect,dispose};
}
