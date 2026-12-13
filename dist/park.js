import {THREE,combineGeometry,mat,mesh,box,sphere,cylinder,cone,torus,line,group,seeded,label,star,garland} from './kit.js';

// Radians per second for the two rotating rides, laps per second for the train.
const wheelRate=.095,carouselRate=.17,coasterRate=.035;
const trainPhase=t=>(t*coasterRate)%1;

// Batch rigid pieces in local coordinates while preserving each moving joint.
function batchRigid(root,skip=[]){
  root.updateWorldMatrix(true,true);
  const inverse=root.matrixWorld.clone().invert(),buckets=new Map(),removed=[];
  function visit(o){
    if(skip.includes(o))return;
    if(o.isMesh&&!o.material.map){
      if(!buckets.has(o.material))buckets.set(o.material,[]);
      buckets.get(o.material).push({geometry:o.geometry,matrix:new THREE.Matrix4().multiplyMatrices(inverse,o.matrixWorld)});
      removed.push(o);
    }
    for(const child of o.children)visit(child);
  }
  visit(root);
  removed.forEach(o=>o.removeFromParent());
  for(const [material,parts] of buckets)root.add(new THREE.Mesh(combineGeometry(parts),material));
}

// A hollow living canopy: the great boughs shelter the park, rather than a solid cone.
export function buildPark(scene){
  const root=group(scene), random=seeded(90121), gold='#edc576', evergreen=['#123e37','#175548','#246959','#1d4e42'], snow='#c7e0e0';
  const colliders=[{x:0,z:0,r:3.3}], animated=[], gondolas=[];
  cylinder(root,45,46,.35,'#2b5260',0,.12,0,72);
  const rim=torus(root,44.8,.18,gold,0,.38,0,1);rim.rotation.x=-Math.PI/2;
  const innerRing=torus(root,38,.11,'#91e2de',0,.4,0,.7);innerRing.rotation.x=-Math.PI/2;
  // Inlaid rays subtly orient visitors toward all four entrances.
  for(let i=0;i<16;i++){let a=i*Math.PI/8;line(root,[[Math.sin(a)*6,.39,Math.cos(a)*6],[Math.sin(a+.025)*24,.39,Math.cos(a+.025)*24],[Math.sin(a)*44,.39,Math.cos(a)*44]],'#75968c',.07)}
  cylinder(root,1.15,3.2,87,'#4e493c',0,43.5,0,11);
  for(let i=0;i<7;i++){let a=i*.9;line(root,[[Math.sin(a)*2,0,Math.cos(a)*2],[Math.sin(a+.35)*2.7,24,Math.cos(a+.35)*2.7],[Math.sin(a)*1.3,62,Math.cos(a)*1.3],[0,111,0]],i%2?'#6d6551':'#ab935c',.22)}
  // Four broad buttresses leave north / south / east / west naturally open.
  for(let i=0;i<4;i++){
    let a=Math.PI/4+i*Math.PI/2, sx=Math.sin(a),sz=Math.cos(a);
    line(root,[[sx*35,0,sz*35],[sx*32,13,sz*32],[sx*22,27,sz*22],[sx*8,38,sz*8],[0,48,0]],'#355543',1.15);
    line(root,[[sx*35,1,sz*35],[sx*31.5,13,sz*31.5],[sx*21.5,27,sz*21.5],[sx*8,38,sz*8]],gold,.16,.7);
    colliders.push({x:sx*35,z:sz*35,r:2});
    for(let j=0;j<8;j++){let y=8+j*3.4,r=34-j*2.8;sphere(root,.38,'#ffe0a0',sx*r,y,sz*r,1.8)}
  }
  const foliageGeo=new THREE.IcosahedronGeometry(1,1);
  // Seven irregular tiers, all assembled from curving branches and small foliage pillows.
  for(let layer=0;layer<7;layer++){
    let baseY=35+layer*11.3, maxR=45-layer*5.7, count=layer<4?16:12;
    for(let j=0;j<count;j++){
      let a=j/count*Math.PI*2+layer*.57+(random()-.5)*.14;
      let reach=maxR*(.9+random()*.14), lift=random()*3;
      let vec=(r,y,offset=0)=>[Math.sin(a+offset)*r,y,Math.cos(a+offset)*r];
      let pts=[vec(1.2,baseY+8),vec(reach*.38,baseY+5.5),vec(reach*.72,baseY+1.8+lift,.05),vec(reach,baseY-3+lift,.11)];
      line(root,pts,'#355643',Math.max(.23,.75-layer*.07));
      for(let k=0;k<6;k++){
        let t=.38+k*.12,r=reach*t, y=baseY+5-8*t+lift+(random()-.5)*2;
        let pos=vec(r,y,.07*t), length=(6.6-layer*.53)*(1-.19*t);
        let f=mesh(root,foliageGeo,evergreen[(layer+j+k)%4],...pos);f.scale.set(length*(.8+random()*.35),2.2-layer*.12,length*.65);f.rotation.set(.1,a+.35,.1);
        // Side twigs break the outline instead of repeating a circular skirt.
        for(let side of [-1,1]){
          let rr=r+(random()-.2)*3,aa=a+side*(.055+.04*k);
          let f2=mesh(root,foliageGeo,evergreen[(j+k+1)%4],Math.sin(aa)*rr,y-.6,Math.cos(aa)*rr);f2.scale.set(length*.63,1.6,length*.46);f2.rotation.y=aa;
        }
        if((j+k)%3!==0){let cap=mesh(root,foliageGeo,snow,pos[0]+.25,y+1.55,pos[2]);cap.scale.set(length*.76,.42,length*.46);cap.rotation.y=a+.35;}
      }
      let end=vec(reach*.94,baseY-3.5+lift,.11);
      if((j+layer)%2===0){line(root,[end,[end[0],end[1]-2.1,end[2]]],gold,.045);sphere(root,.65+random()*.65,['#c95158','#e6b763','#84c7c7'][j%3],end[0],end[1]-2.8,end[2],.25);cylinder(root,.23,.23,.3,gold,end[0],end[1]-1.95,end[2],6)}
      // A chain of bulbs follows each lower bow, visible through the canopy from below.
      if(layer<4&&j%2===0){for(let k=0;k<7;k++){let t=.30+k*.1;let p=vec(reach*t,baseY+4-8*t+lift,.07*t);sphere(root,.17,'#ffdb8b',p[0],p[1]-1,p[2],2.1)}}
    }
  }
  // Continuous spirals of lamps read clearly from distant streets.
  for(let strand=0;strand<2;strand++){
    let pts=[];
    for(let i=0;i<=180;i++){let t=i/180,y=29+t*82, r=48*(1-t)+3,a=t*Math.PI*11+strand*Math.PI;
      let p=[Math.sin(a)*r,y,Math.cos(a)*r];pts.push(p);
      if(i%2===0)sphere(root,.23,strand?'#ffd68e':'#b5f1e5',...p,2.1);
    }line(root,pts,'#c0a86d',.065,.45);
  }
  for(let j=0;j<8;j++){let a=j*Math.PI/4;let f=mesh(root,foliageGeo,evergreen[j%4],Math.sin(a)*2,111,Math.cos(a)*2);f.scale.set(3,6,3);f.rotation.z=Math.sin(a)*.25}
  cylinder(root,.22,.4,9,gold,0,115,0,8,.5);
  let top=group(root,0,121,0);top.userData.dynamic=true;const crownStar=star(top,5.3,'#ffe6a8',0,0,0,.16);let other=star(top,5.3,'#ffe6a8',0,0,0,.16);other.rotation.y=Math.PI/2;
  // Isolate the crown from cached city materials before festival animation.
  crownStar.material=crownStar.material.clone();other.material=crownStar.material;
  let halo=torus(root,7,.075,'#efd58d',0,121,0,.12);halo.rotation.y=.25;halo.userData.dynamic=true;halo.material=halo.material.clone();
  // Catenary chandeliers within the hollow lower canopy.
  for(let q=0;q<4;q++){let a=q*Math.PI/2;let pts=[];for(let j=0;j<=12;j++){let t=j/12,xx=-35+t*70,yy=25-Math.sin(t*Math.PI)*7;pts.push([Math.cos(a)*xx,yy,Math.sin(a)*xx]);if(j%2===0){sphere(root,.31,'#ffd69b',Math.cos(a)*xx,yy,Math.sin(a)*xx,2)}}line(root,pts,gold,.065)}
  // A welcoming gilded south gate, open at ground level.
  for(let x of [-12,12]){cylinder(root,.52,.78,12,'#537c65',x,6,39,10);sphere(root,1.05,gold,x,12.5,39,.6);box(root,2,1,2,'#e6d7ad',x,.5,39);colliders.push({x,z:39,r:1})}
  line(root,[[-12,11.8,39],[-8,15,39],[0,17,39],[8,15,39],[12,11.8,39]],gold,.24,.4);
  label(root,'THE STARLIGHT GARDEN',0,13.6,39.1,{size:2.8,bg:'#1c3937'});
  for(let x of [-8,-4,0,4,8])star(root,.55,'#ffe0a0',x,15.4-Math.abs(x)*.14,39.4,1.1);

  // Ferris wheel with upright enclosed gondolas.
  const wx=-21,wz=-9,wy=18,wr=13.5;
  cylinder(root,9,9,.55,'#25444e',wx,.55,wz,40);
  for(let z of [wz-3.8,wz+3.8])for(let s of [-1,1])line(root,[[wx+s*7,.8,z],[wx+s*2,14,z],[wx,wy,z]],'#ccb67a',.45);
  let axle=cylinder(root,.7,.7,9,'#d7b96f',wx,wy,wz,10);axle.rotation.x=Math.PI/2;
  const wheel=group(root,wx,wy,wz);wheel.userData.dynamic=true;
  torus(wheel,wr,.3,'#e4c277',0,0,0,.45);torus(wheel,wr-1,.12,'#9ee5e5',0,0,.1,.9);torus(wheel,2,.3,'#d7b96f',0,0,0,.5);
  for(let i=0;i<12;i++){
    let a=i*Math.PI/6,x=Math.sin(a)*wr,y=Math.cos(a)*wr;
    line(wheel,[[0,0,0],[x,y,0]],'#bd9b5f',.11);
    let gondola=group(wheel,x,y,0);gondolas.push(gondola);
    line(gondola,[[0,0,0],[0,-2,0]],'#dbc791',.12);
    cylinder(gondola,1.3,1.1,2.0,['#984854','#467e88','#568f76'][i%3],0,-2.4,0,8);
    cylinder(gondola,1.04,1.04,.9,'#a9eceb',0,-2.15,0,8,.35);
    cone(gondola,1.6,1.1,'#e9c877',0,-.85,0,8);sphere(wheel,.26,'#ffe0a2',x,y,.5,1.8);
  }
  label(root,'AURORA WHEEL',wx,3.2,wz+9,{size:1.6});
  colliders.push({x:wx,z:wz,r:6});

  // A hand-crafted music-box carousel with eight rocking reindeer.
  const cx=21,cz=4,deerRadius=5.7;
  cylinder(root,8.6,9.2,.7,'#6b3d51',cx,.7,cz,48);
  cylinder(root,8.6,8.6,.3,gold,cx,1.2,cz,48,.2);
  cylinder(root,1,1.4,9,'#b49a69',cx,5,cz,12);
  for(let i=0;i<12;i++){let a=i*Math.PI/6;let x=cx+Math.sin(a)*7.8,z=cz+Math.cos(a)*7.8;line(root,[[cx,11,cz],[x,8.1,z]],i%2?'#a14b5f':'#3d827a',.65);sphere(root,.2,'#ffe2a2',x,8.1,z,1.8);garland(root,[x,7.6,z],[cx+Math.sin(a+Math.PI/6)*7.8,7.6,cz+Math.cos(a+Math.PI/6)*7.8],gold,.6)}
  cone(root,8.8,3.2,'#3a7b70',cx,9.3,cz,24);cone(root,8.2,2.8,'#c0d4ca',cx,9.7,cz,24);
  sphere(root,.9,'#eac580',cx,11.5,cz,.6);star(root,1.5,'#ffdfa0',cx,13.1,cz,1);
  const carousel=group(root,cx,1.3,cz);carousel.userData.dynamic=true;const animals=[];
  for(let i=0;i<8;i++){
    let a=i*Math.PI/4,x=Math.sin(a)*deerRadius,z=Math.cos(a)*deerRadius;
    cylinder(carousel,.10,.10,6.4,'#e1c78a',x,3.3,z,6,.15);
    // The deer's nose points along local +X, tangent to the rotating platform.
    let deer=group(carousel,x,2.2,z,a);animals.push(deer);
    let body=sphere(deer,.7,['#d8b78a','#c69c74','#e3cda5'][i%3],0,0,0);body.scale.set(1.55,.8,.65);
    let neck=box(deer,.45,1.2,.45,'#d8b78a',.8,.6,0);neck.rotation.z=-.3;
    let head=sphere(deer,.39,'#e2c49b',1.05,1.1,0);head.scale.x=1.3;
    sphere(deer,.13,'#e57977',1.5,1.1,0,.5);
    for(let s of [-1,1]){line(deer,[[.9,1.4,s*.2],[.7,2,s*.4],[1,2.2,s*.45]],gold,.075);line(deer,[[.7,2,s*.4],[.4,2.2,s*.5]],gold,.065)}
    for(let x2 of [-.7,.6])for(let z2 of [-.3,.3]){let leg=box(deer,.13,.9,.13,'#b99065',x2,-.6,z2);leg.rotation.z=x2*.32}
    box(deer,.7,.25,.85,i%2?'#8a3e52':'#3b756c',0,.5,0);
  }
  label(root,'MOONDEER CAROUSEL',cx,2.8,cz+10,{size:1.65});colliders.push({x:cx,z:cz,r:9});

  // Raised rollercoaster: the curve threads around the northern gardens.
  const control=[[-29,4,-24],[-21,9,-34],[-4,15,-36],[16,10,-32],[29,5,-22],[19,4,-14],[2,8,-21],[-16,6,-18]];
  const track=new THREE.CatmullRomCurve3(control.map(p=>new THREE.Vector3(...p)),true,'catmullrom',.4);
  const tubular=new THREE.TubeGeometry(track,200,.20,5,true);mesh(root,tubular,'#83b8b0');
  for(let i=0;i<80;i++){let t=i/80,p=track.getPointAt(t),tan=track.getTangentAt(t),side=new THREE.Vector3(-tan.z,0,tan.x).normalize();
    let a=p.clone().addScaledVector(side,.65),b=p.clone().addScaledVector(side,-.65);line(root,[a.toArray(),b.toArray()],'#bd9b6c',.11);
    if(i%5===0){line(root,[[p.x,.6,p.z],[p.x,p.y,p.z]],'#516e67',.25);colliders.push({x:p.x,z:p.z,r:.55});sphere(root,.25,'#ffd595',p.x,p.y+.55,p.z,1.2)}
  }
  for(let s of [-1,1]){let pts=[];for(let i=0;i<=150;i++){let t=i/150,p=track.getPointAt(t),tan=track.getTangentAt(t),side=new THREE.Vector3(-tan.z,0,tan.x).normalize();p.addScaledVector(side,s*.65);pts.push(p.toArray())}line(root,pts,'#ecc172',.12,.25)}
  const cars=[];for(let i=0;i<3;i++){let car=group(root);car.userData.dynamic=true;box(car,1.45,.8,2.3,i%2?'#568f91':'#b45860',0,.45,0);box(car,1.35,.35,1.6,'#e8ce96',0,1,0);for(let x of [-.7,.7])for(let z of [-.7,.7])sphere(car,.22,'#344653',x,0,z);sphere(car,.22,'#ffe4ae',0,.7,1.25,1.8);cars.push(car)}
  label(root,'COMET EXPRESS',0,3,-29,{size:1.6});

  // Richly detailed game stalls along the interior's south flank, leaving an open axis.
  const stalls=[[-28,23,'STAR TOSS','#3e7c79'],[28,23,'SNOWBALL CLUB','#915265'],[-15,31,'BELL ATELIER','#775078'],[15,31,'GIFT PARADE','#3e778a']];
  stalls.forEach(([x,z,name,color],i)=>{
    let g=group(root,x,0,z,i<2?(x<0?.3:-.3):0);box(g,6,1.8,3,color,0,1,0);box(g,6.5,.2,3.6,gold,0,2,0);
    for(let xx of [-2.7,2.7])cylinder(g,.13,.13,5,gold,xx,3.1,-1.2,6);
    let roof=cone(g,4.5,1.8,color,0,5.8,0,4);roof.rotation.y=Math.PI/4;let roofSnow=cone(g,4.25,1.6,snow,0,6.05,0,4);roofSnow.rotation.y=Math.PI/4;
    label(g,name,0,4.3,1.5,{size:.85,bg:color});garland(g,[-3,4,1.6],[3,4,1.6],gold,.4);
    for(let j=0;j<4;j++){let px=-2+j*1.3;if(i%2){box(g,.7,.7,.7,['#ae5564','#dfa965','#6aa997'][j%3],px,2.5,0);box(g,.12,.75,.75,gold,px,2.5,0)}else{torus(g,.36,.09,['#e3be78','#8fd6c5','#e6a5b1'][j%3],px,2.9,-.4);sphere(g,.2,'#f2e0ba',px,2.4,.4)}}
    colliders.push({x,z,r:3.3});
  });
  // Low ice garden, accessible around the edge and visibly distinct from the rides.
  cylinder(root,7.4,7.4,.12,'#8bbac6',-8,.43,17,48);
  const ice=torus(root,7.5,.15,'#e1dfc4',-8,.55,17,.45);ice.rotation.x=Math.PI/2;
  for(let i=0;i<8;i++){let a=i*Math.PI/4;sphere(root,.32,'#bbf0ef',-8+Math.sin(a)*7.7,.9,17+Math.cos(a)*7.7,1.5)}
  label(root,'WINTER WISHES',-8,1.4,25.4,{size:1.1});
  gondolas.forEach(g=>batchRigid(g));batchRigid(wheel,gondolas);
  animals.forEach(g=>batchRigid(g));batchRigid(carousel,animals);cars.forEach(g=>batchRigid(g));
  const carUp=new THREE.Vector3();
  return {
    root,
    crown:{root:top,star:crownStar,halo},
    rides:[
      {id:'wheel',name:'オーロラ観覧車',x:-21,z:2,lapSeconds:2*Math.PI/wheelRate},
      {id:'carousel',name:'月鹿の回転木馬',x:21,z:16,lapSeconds:2*Math.PI/carouselRate},
      {id:'coaster',name:'コメット・エクスプレス',x:0,z:-29,lapSeconds:1/coasterRate}
    ],
    rideCamera(ride,t,eye,look,yaw,pitch){
      if(ride.id==='wheel'){
        const a=wheel.rotation.z;
        eye.set(wx-Math.sin(a)*wr,wy+Math.cos(a)*wr-1.8,wz+1.5);
        look.set(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(25).add(eye);
        return;
      }
      if(ride.id==='carousel'){
        const a=carousel.rotation.y;
        eye.set(cx+Math.sin(a)*deerRadius,carousel.position.y+animals[0].position.y+1.4,cz+Math.cos(a)*deerRadius);
        look.set(cx+Math.sin(a+.4)*18,6,cz+Math.cos(a+.4)*18);
      }else{
        const phase=trainPhase(t);
        track.getPointAt(phase,eye);
        track.getPointAt((phase+.022)%1,look);
        eye.y+=2;look.y+=2;
      }
      // Turn relative to the moving seat. Retain the track's slope and the
      // carousel's rocking motion even while the passenger looks sideways.
      look.sub(eye);
      const azimuth=Math.atan2(look.x,-look.z)+ride.view.yaw;
      const incline=Math.atan2(look.y,Math.hypot(look.x,look.z));
      const elevation=THREE.MathUtils.clamp(incline+ride.view.pitch,-1.45,1.45);
      const horizontal=Math.cos(elevation);
      look.set(Math.sin(azimuth)*horizontal,Math.sin(elevation),-Math.cos(azimuth)*horizontal).multiplyScalar(25).add(eye);
    },
    colliders,
    update(t,dt){wheel.rotation.z=t*wheelRate;for(let g of gondolas)g.rotation.z=-wheel.rotation.z;carousel.rotation.y=t*carouselRate;animals.forEach((a,i)=>a.position.y=2.2+Math.sin(t*1.7+i*.9)*.42);cars.forEach((car,i)=>{let tt=(trainPhase(t)-i*.021+1)%1,p=track.getPointAt(tt),tan=track.getTangentAt(tt);
      // Local +Z follows the rail; yaw before pitch keeps slopes correct in curves.
      car.rotation.set(-Math.atan2(tan.y,Math.hypot(tan.x,tan.z)),Math.atan2(tan.x,tan.z),0,'YXZ');
      carUp.set(0,1,0).applyQuaternion(car.quaternion);
      car.position.copy(p).addScaledVector(carUp,.35);
    });top.rotation.y=t*.13;}
  };
}
