import { THREE, seeded } from './kit.js';

// One crowd, twenty draw calls. Each visitor keeps its own proportions,
// clothing, travel pace, and little pauses to admire the Christmas lights.
export function buildCrowd(scene,{elevation=()=>0,isFlatGround}={}) {
  const count = 228, random = seeded(241224);
  const districtCenters = [[-292,0],[285,-40],[-25,-300],[40,300]];
  const root = new THREE.Group();
  root.name = 'The visitors of Noel Ark';
  root.userData.dynamic = true;
  scene.add(root);
  const paint = ['#e45665','#46bbb6','#d3ac5d','#93a7da','#d6dce6','#cd7aab','#5dafa0','#ed974e'];
  const wool = ['#e44f60','#2c9386','#efce78','#8373bc'];
  const material = (color, metalness=.35, glow=0) => new THREE.MeshStandardMaterial({color,metalness,roughness:.45,emissive:color,emissiveIntensity:glow});
  const metal=material('#b3bdc8',.65), dark=material('#192d39',.5), white=material('#eef3ed',.05);
  const emissive=material('#95ffe9',.05,1.9);
  const unitBox=new THREE.BoxGeometry(1,1,1);
  const unitBall=new THREE.SphereGeometry(1,10,7);
  const parts={};
  function instances(name,geo,mat,n=count){
    const m=new THREE.InstancedMesh(geo,mat,n);
    m.name=name; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    // Wait for the first render to establish the original depth-sort centre.
    m.frustumCulled=false; root.add(m); parts[name]=m; return m;
  }
  instances('body',unitBox,material('#ffffff',.45));
  instances('roundHead',unitBall,material('#ffffff',.6));
  instances('boxHead',unitBox,material('#ffffff',.6));
  instances('face',unitBox,dark);
  instances('eyes',unitBall,emissive,count*2);
  instances('chest',unitBox,material('#efcc7a',.5,.35));
  instances('neck',unitBox,metal);
  instances('arms',unitBox,metal,count*2);
  instances('hands',unitBall,metal,count*2);
  instances('legs',unitBox,dark,count*2);
  instances('boots',unitBox,material('#d6dce4',.5),count*2);
  instances('scarf',unitBox,material('#ffffff',.05));
  instances('scarfTail',unitBox,material('#ffffff',.05));
  instances('antenna',new THREE.CylinderGeometry(.045,.045,1,5),metal);
  instances('antennaTip',unitBall,emissive);
  instances('hat',new THREE.ConeGeometry(1,1,9),material('#c93e51',.05));
  instances('hatBrim',new THREE.CylinderGeometry(1,1,1,10),white);
  instances('pom',unitBall,white);
  instances('gift',unitBox,material('#ffffff',.2));
  instances('ribbon',unitBox,material('#ffe9ac',.35,.15));
  const visitors=[];
  for(let i=0;i<count;i++){
    const type=i<62?'ring':i<98?'avenue':i<124?'park':i<132?'east':'district';
    const v={type,phase:random()*Math.PI*2,offset:random(),speed:.24+random()*.43,
      scale:.82+random()*.42,width:.86+random()*.27,head:random()>.5,hat:random()>.45,
      gift:random()>.71,scarf:random()>.15,pause:random()*24,turn:random()>.5?1:-1,
      tone:paint[Math.floor(random()*paint.length)],trim:wool[Math.floor(random()*wool.length)],
      district:i>=132?Math.floor((i-132)/24):-1};
    if(i===0||i===74)v.scale=1.48;
    // Include every corner of both boots over the full stride.
    v.footRadius=Math.hypot(.375*v.width,.5)*v.scale+.001;
    visitors.push(v);
    for(const p of ['body','roundHead','boxHead'])parts[p].setColorAt(i,new THREE.Color(v.tone));
    for(const p of ['scarf','scarfTail'])parts[p].setColorAt(i,new THREE.Color(v.trim));
    parts.gift.setColorAt(i,new THREE.Color(paint[(i+3)%paint.length]));
  }
  const meshes=Object.values(parts);
  meshes.forEach(p=>{if(p.instanceColor)p.instanceColor.needsUpdate=true});
  const tmp=new THREE.Object3D(), base=new THREE.Matrix4(), local=new THREE.Matrix4(), final=new THREE.Matrix4();
  const ry=new THREE.Quaternion(), axis=new THREE.Vector3(0,1,0), pos=new THREE.Vector3(), scale=new THREE.Vector3();
  // The scarf tail, hat and present tilt with the body but never change
  // their local pose. Keep both variants so instance order stays unchanged.
  const hidden=.00001;
  function tilted(x,y,z,angle,sx,sy,sz,hiddenDepth=hidden){
    tmp.position.set(x,y,z);
    tmp.rotation.set(0,0,angle);
    tmp.scale.set(sx,sy,sz);tmp.updateMatrix();
    const shown=tmp.matrix.clone();
    tmp.scale.set(hidden,hidden,hiddenDepth);tmp.updateMatrix();
    return {shown,hidden:tmp.matrix.clone()};
  }
  const scarfTail=tilted(.22,1.47,.315,.15,.17,.43,.07,.07);
  const hat=tilted(.07,2.65,0,-.16,.43,.65,.4);
  const gift=tilted(.56,.99,.39,.04,.44,.41,.4);
  function accessory(mesh,index,pose,shown){
    final.multiplyMatrices(base,shown?pose.shown:pose.hidden);
    mesh.setMatrixAt(index,final);
  }
  function part(name,index,x,y,z,sx,sy,sz,rx=0,rz=0){
    // Most clothing and body parts only need a translation and scale.
    if(rx===0&&rz===0)local.makeScale(sx,sy,sz).setPosition(x,y,z);
    else{
      tmp.position.set(x,y,z);tmp.rotation.set(rx,0,rz);tmp.scale.set(sx,sy,sz);tmp.updateMatrix();
      local.copy(tmp.matrix);
    }
    final.multiplyMatrices(base,local);
    parts[name].setMatrixAt(index,final);
  }
  function route(v,time){
    const a=v.phase+time*v.speed*.024*v.turn;
    if(v.type==='district'){
      // Keep every visitor inside the open plaza, clear of the shops at r>=25.
      // Elliptical wandering and small secondary turns avoid synchronized rings.
      const [cx,cz]=districtCenters[v.district],r=6+v.offset*10;
      const x=Math.sin(a)*r+Math.sin(a*2+v.phase);
      const z=Math.cos(a)*r*.84+Math.sin(a*3+v.phase)*.8;
      const dx=(Math.cos(a)*r+Math.cos(a*2+v.phase)*2)*v.turn;
      const dz=(-Math.sin(a)*r*.84+Math.cos(a*3+v.phase)*2.4)*v.turn;
      return {x:cx+x,z:cz+z,yaw:Math.atan2(dx,dz)};
    }
    if(v.type==='ring'){
      const r=58+v.offset*8;
      return {x:Math.sin(a)*r,z:Math.cos(a)*r,yaw:a+(v.turn>0?Math.PI/2:-Math.PI/2)};
    }
    if(v.type==='park'){
      const r=33+v.offset*5;
      return {x:Math.sin(a)*r,z:Math.cos(a)*r,yaw:a+(v.turn>0?Math.PI/2:-Math.PI/2)};
    }
    if(v.type==='avenue'){
      const q=(v.offset*220+time*v.speed*1.9)%220;
      const forward=q<110;
      return {x:(v.turn*3.4)+Math.sin(v.phase+time*.08)*1.2,z:55+(forward?q:220-q),yaw:forward?0:Math.PI};
    }
    // The east promenade follows the curve of the tree instead of a grid.
    const swing=Math.sin(a);
    return {x:73+Math.cos(a)*3,z:swing*39,yaw:Math.cos(a)*v.turn>0?0:Math.PI};
  }
  function update(t,dt=1/60,player){
    let farthestSq=0;
    for(let i=0;i<count;i++){
      const v=visitors[i];
      const cycle=(t+v.pause)%31;
      const stopping=cycle<3.4;
      // Subtract completed and current pauses for motion without teleporting.
      const movingTime=t-Math.floor((t+v.pause)/31)*3.4-Math.min(cycle,3.4);
      const p=route(v,movingTime);
      let yaw=p.yaw;
      const distance=stopping&&player?Math.hypot(p.x-player.x,p.z-player.z):100;
      if(stopping&&distance<9)yaw=Math.atan2(player.x-p.x,player.z-p.z);
      else if(stopping)yaw+=Math.sin(t*.45+v.phase)*.4;
      const stride=stopping?0:Math.sin(t*v.speed*8+v.phase);
      const bob=stopping?0:Math.abs(stride)*.035;
      let floor=0;
      if(!isFlatGround?.(p.x,p.z,v.footRadius)){
        floor=elevation(p.x,p.z);
        const cos=Math.cos(yaw),sin=Math.sin(yaw);
        for(const side of [-1,1])for(const dx of [-.145,.145])for(const dz of [-.2,.2]){
          const fx=(side*.23+dx)*v.scale*v.width,fz=(-stride*.22*side+.08+dz)*v.scale;
          floor=Math.max(floor,elevation(p.x+fx*cos+fz*sin,p.z-fx*sin+fz*cos));
        }
      }
      ry.setFromAxisAngle(axis,yaw);pos.set(p.x,floor+.05+bob,p.z);scale.set(v.scale*v.width,v.scale,v.scale);
      farthestSq=Math.max(farthestSq,pos.lengthSq());
      base.compose(pos,ry,scale);
      part('body',i,0,1.23,0,.81,.84,.53);
      part('neck',i,0,1.75,0,.22,.22,.23);
      part('boxHead',i,0,2.08,0,v.head?hidden:.8,v.head?hidden:.63,v.head?hidden:.65);
      part('roundHead',i,0,2.08,0,v.head?.44:hidden,v.head?.4:hidden,v.head?.39:hidden);
      part('face',i,0,2.1,.34,.65,.3,.075);
      part('eyes',i*2,-.18,2.12,.392,.065,.075,.03);
      part('eyes',i*2+1,.18,2.12,.392,.065,.075,.03);
      part('chest',i,0,1.3,.275,.32,.2,.04);
      part('scarf',i,0,1.72,.02,v.scarf?.87:hidden,v.scarf?.17:hidden,.62);
      accessory(parts.scarfTail,i,scarfTail,v.scarf);
      for(let side=0;side<2;side++){
        const s=side?1:-1;
        const armAngle=v.gift&&side===1?-.85:stride*.32*s;
        const wave=stopping&&side===0&&distance<9;
        const swing=wave?0:Math.sin(armAngle);
        part('arms',i*2+side,s*.51,wave?1.62:1.17,wave?.04:-swing*.2,.16,.62,.17,armAngle,wave?-.8:0);
        part('hands',i*2+side,wave?s*.72:s*.51,wave?1.83:.83,wave?.05:-swing*.38,.13,.13,.13);
        part('legs',i*2+side,s*.23,.48,-stride*.13*s,.18,.56,.2,stride*.27*s);
        part('boots',i*2+side,s*.23,.145,-stride*.22*s+.08,.29,.22,.4);
      }
      part('antenna',i,v.hat?-.32:0,v.hat?2.56:2.66,0,1,.4,1);
      part('antennaTip',i,v.hat?-.32:0,v.hat?2.78:2.89,0,.095,.095,.095);
      accessory(parts.hat,i,hat,v.hat);
      part('hatBrim',i,0,2.38,0,v.hat?.44:hidden,v.hat?.12:hidden,v.hat?.4:hidden);
      part('pom',i,.13,2.98,0,v.hat?.105:hidden,v.hat?.105:hidden,v.hat?.105:hidden);
      accessory(parts.gift,i,gift,v.gift);
      part('ribbon',i,.56,.99,.6,v.gift?.075:hidden,v.gift?.43:hidden,.025);
    }
    // A 6 m margin covers the tallest visitor, hat and outstretched hands.
    // Keep the renderer's sort centre, expanding only the radius as visitors move.
    const radius=Math.sqrt(farthestSq)+6;
    for(const m of meshes){
      if(m.boundingSphere){
        m.boundingSphere.radius=radius+m.boundingSphere.center.length();
        m.frustumCulled=true;
      }
      m.instanceMatrix.needsUpdate=true;
    }
  }
  update(0,0);
  return {update,count,group:root};
}
