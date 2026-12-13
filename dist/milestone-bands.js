import * as THREE from './vendor/three.module.js';

// The instruments are modelled around their playing poses. Only primitive
// instances render; the articulated Object3D hierarchy is a lightweight rig.
const GOLD='#d6b16b', DARK='#19383e', SILVER='#bacbd0', IVORY='#f1dfb5';
const ENSEMBLES=[
  {id:'steam-brass',x:-302,z:0,face:Math.PI/2,color:'#426b65',accent:'#b86552',parts:['tuba','trumpet','drum'],layout:[[-1.2,0,.12],[.15,-.4,0],[1.35,.25,-.15]],melody:[62,66,69,null,74,69,66,null]},
  {id:'crystal-chimes',x:291,z:-48,face:-.644,color:'#8ca9b4',accent:'#7d8bb8',parts:['bells','vibes','chimes'],layout:[[-1.35,.1,.15],[0,-.45,0],[1.3,.25,-.18]],melody:[86,null,81,78,null,83,81,null]},
  {id:'academy-strings',x:-25,z:-310,face:0,color:'#354c63',accent:'#be7282',parts:['violin','cello','harp'],layout:[[-1.25,.25,.15],[0,-.4,-.08],[1.25,.25,-.2]],melody:[74,76,78,81,78,76,74,null]},
  {id:'theatre-swing',x:40,z:310,face:Math.PI,color:'#643e53',accent:'#d6aa70',parts:['bass','sax','drum','trumpet'],layout:[[-1.55,-.1,.16],[-.5,-.65,.05],[.7,-.65,-.04],[1.55,.25,-.22]],melody:[69,null,74,78,null,76,74,66]},
  {id:'gift-corner',x:-51,z:77,face:2.498,color:'#467475',accent:'#c46f69',parts:['organ','accordion','tambourine'],layout:[[-1.3,.1,.15],[.05,-.4,0],[1.4,.2,-.2]],melody:[74,78,81,78,76,74,69,null]},
  {id:'tree-lullaby',x:42,z:59,face:.464,color:'#52736c',accent:'#b9866c',parts:['celesta','flute','bell'],layout:[[-1.25,.15,.13],[.05,-.45,0],[1.3,.25,-.18]],melody:[81,null,78,null,74,76,78,null]}
];

export function createMilestoneBands(scene,{terrain,audio}={}){
  const root=new THREE.Group();root.name='gift-milestone-robot-bands';root.userData.dynamic=true;root.visible=false;scene.add(root);
  // Only the instanced meshes render. Solve the rig in root-local space on visual ticks.
  const rigs=new THREE.Group();
  const shapes={box:new THREE.BoxGeometry(1,1,1),cylinder:new THREE.CylinderGeometry(1,1,1,10),sphere:new THREE.SphereGeometry(1,10,7),ring:new THREE.TorusGeometry(1,.12,5,20),cone:new THREE.CylinderGeometry(.38,1,1,10)};
  const material=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.44,metalness:.42});
  const lightMaterial=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.35,metalness:.16,emissive:0xffffff,emissiveIntensity:.48});
  const buckets=new Map(),joints=[],hands=[],bots=[],ensembles=[],obstacles=[];
  const v1=new THREE.Vector3(),v2=new THREE.Vector3(),up=new THREE.Vector3(0,1,0),empty=new THREE.Matrix4().makeScale(0,0,0);
  function group(parent,x=0,y=0,z=0){const o=new THREE.Object3D();o.position.set(x,y,z);parent.add(o);return o;}
  function part(parent,shape,color,x,y,z,sx,sy,sz,rotation=null,detail=false,glow=false){
    const o=group(parent,x,y,z);o.scale.set(sx,sy,sz);if(rotation)o.rotation.set(...rotation);
    const key=shape+(glow?':lit':'');if(!buckets.has(key))buckets.set(key,{shape,glow,items:[]});
    buckets.get(key).items.push({node:o,color:new THREE.Color(color),detail});return o;
  }
  const box=(p,c,x,y,z,w,h,d,rot=null,detail=false)=>part(p,'box',c,x,y,z,w,h,d,rot,detail);
  const ball=(p,c,x,y,z,r,detail=false,glow=false)=>part(p,'sphere',c,x,y,z,r,r,r,null,detail,glow);
  const cyl=(p,c,x,y,z,r,h,rot=null,detail=false)=>part(p,'cylinder',c,x,y,z,r,h,r,rot,detail);
  const ring=(p,c,x,y,z,r,rot=null,detail=false)=>part(p,'ring',c,x,y,z,r,r,r,rot,detail);
  function rod(p,c,a,b,r=.035,detail=false){
    v1.set(...a);v2.set(...b);const length=v2.distanceTo(v1),o=cyl(p,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,length,null,detail);v2.sub(v1).normalize();o.quaternion.setFromUnitVectors(up,v2);return o;
  }
  function hand(upper,side,target,elbowHeight){
    let point=target;
    if(target.isObject3D){upper.updateWorldMatrix(true,true);target.getWorldPosition(v1);upper.worldToLocal(v1);point=v1.toArray();}
    const elbow=[side*.39,elbowHeight,point[2]*.52];rod(upper,SILVER,[side*.27,.61,0],elbow,.065);ball(upper,GOLD,...elbow,.09);
    const forearm=rod(upper,SILVER,elbow,point,.055),palm=ball(upper,SILVER,...point,.085);
    if(target.isObject3D)hands.push({upper,target,elbow:new THREE.Vector3(...elbow),forearm,palm});
  }
  function keys(p,x,y,z,n,width,blackOffset=-.045){
    for(let k=0;k<n;k++){
      box(p,IVORY,x-width/2+(k+.5)*width/n,y,z,width/n*.84,.055,.2);
      if(k%7!==2&&k%7!==6)box(p,DARK,x-width/2+(k+.83)*width/n,y+.035,z+blackOffset,width/n*.35,.04,.11,null,true);
    }
  }
  function trumpet(p,sax=false){
    // A bent leadpipe meets the robot's mouth, then loops into its bell.
    const metal=sax?GOLD:'#e4c17e';rod(p,metal,[0,.92,.22],[.13,.83,.35],.035);
    if(sax){rod(p,metal,[.13,.83,.35],[.13,.2,.51],.055);const u=ring(p,metal,.13,.2,.52,.19);u.scale.x*=.6;rod(p,metal,[.25,.2,.52],[.33,.49,.58],.06);part(p,'cone',metal,.34,.52,.59,.16,.28,.16,[0,0,-.24]);for(let i=0;i<5;i++)ball(p,SILVER,.15,.3+i*.09,.58,.028,true);return [[-.06,.58,.46],[.21,.33,.56]];}
    rod(p,metal,[-.14,.73,.42],[.21,.73,.42],.038);rod(p,metal,[-.14,.73,.42],[-.14,.8,.61],.038);rod(p,metal,[-.14,.8,.61],[.14,.8,.66],.04);
    cyl(p,metal,.14,.8,.73,.075,.28,[Math.PI/2,0,0]);part(p,'cone',metal,.14,.8,.95,.2,.28,.2,[-Math.PI/2,0,0]);cyl(p,DARK,.14,.8,1.098,.17,.014,[Math.PI/2,0,0]);
    for(let k=0;k<3;k++){cyl(p,SILVER,-.08+k*.09,.8,.57,.028,.12);ball(p,IVORY,-.08+k*.09,.87,.57,.042,true);}return [[-.12,.76,.52],[.13,.81,.57]];
  }
  function strings(p,type){
    const large=type==='cello'||type==='bass',h=type==='bass'?1.12:type==='cello'?.9:.45,base=large?-.3:.58;
    const body=group(p,large?.13:.02,base,.5);if(!large)body.rotation.z=-.7;
    part(body,'sphere','#a45d3f',0,h*.25,0,h*.29,h*.35,h*.13);part(body,'sphere','#b66e45',0,h*.56,0,h*.21,h*.24,h*.11);
    box(body,DARK,0,h*.85,.015,.065,h*.62,.055);ring(body,GOLD,0,h*1.17,0,.055,null,true);box(body,IVORY,0,h*.46,.14,.18,.035,.03);
    for(let i=0;i<4;i++)rod(body,SILVER,[-.026+i*.017,h*.12,.15],[-.026+i*.017,h*1.15,.05],.006,true);
    for(let s of [-1,1]){rod(body,DARK,[s*h*.12,h*.22,.12],[s*h*.09,h*.5,.13],.018,true);}
    if(large)rod(p,GOLD,[.13,base,.5],[.13,-.55,.5],.025);
    const bow=group(p,large?.15:-.03,large?.25:.7,.69);rod(bow,'#593e39',[-.42,0,0],[.42,0,0],.018);rod(bow,IVORY,[-.4,-.035,0],[.4,-.035,0],.008,true);
    joints.push({kind:'bow',node:bow,base:bow.position.x,phase:bots.length*.9,amount:large?.13:.19});return [[-.13,large?.5:.76,.5],group(bow,.36,0,0)];
  }
  function percussion(p,type){
    if(type==='drum'){
      cyl(p,'#8b4b4b',0,.18,.55,.33,.3);cyl(p,IVORY,0,.34,.55,.34,.025);ring(p,SILVER,0,.36,.55,.32,[Math.PI/2,0,0]);ring(p,SILVER,0,.025,.55,.32,[Math.PI/2,0,0]);
      const grips=[];for(let s of [-1,1]){rod(p,DARK,[s*.23,.15,.55],[s*.27,-.58,.55],.027);rod(p,IVORY,[s*.22,.6,0],[s*.27,.18,.4],.025);const strike=group(p,s*.3,.56,.2);rod(strike,GOLD,[0,0,0],[-s*.16,-.18,.33],.021);grips.push(strike);joints.push({kind:'strike',node:strike,phase:s===1?Math.PI:0,amount:.25});}return grips;
    }
    const bellGroup=group(p,.31,.52,.48);joints.push({kind:'bell',node:bellGroup,phase:bots.length,amount:.15});
    if(type==='tambourine'){ring(bellGroup,'#9d6148',0,0,0,.23,[.2,0,0]);for(let i=0;i<8;i++){const a=i*Math.PI/4;cyl(bellGroup,GOLD,Math.sin(a)*.22,Math.cos(a)*.22,0,.052,.025,[Math.PI/2,0,0],true);}}
    else {cyl(bellGroup,'#845944',0,.06,0,.026,.25);part(bellGroup,'cone',GOLD,0,-.12,0,.14,.22,.14);ball(bellGroup,SILVER,0,-.25,0,.035,true);}
    return [[-.19,.45,.18],group(bellGroup,0,.06,0)];
  }
  function keyboard(p,type){
    const organ=type==='organ',wide=organ?1:.8;
    box(p,organ?'#764e48':'#4d6975',0,.12,.55,wide,.5,.4);
    box(p,GOLD,0,.41,.55,wide+.06,.04,.45);
    for(let s of [-1,1])rod(p,DARK,[s*wide*.38,0,.55],[s*wide*.38,-.6,.55],.055);
    if(organ){
      // The player faces +Z. Put the keys within reach and the pipes behind them.
      keys(p,0,.4575,.435,11,wide,.045);
      const pipeZ=.67;
      for(let i=0;i<7;i++){
        const h=.2+Math.sin(i*Math.PI/6)*.38,x=-.36+i*.12;
        cyl(p,GOLD,x,.43+h/2,pipeZ,.035,h);
        cyl(p,DARK,x,.435+h,pipeZ,.026,.015,null,true);
      }
    }else{
      keys(p,0,.4,.77,11,wide);
      for(let i=0;i<9;i++)box(p,SILVER,-.34+i*.085,.45,.52,.055,.025,.25-(i%3)*.02,null,true);
    }
    const reach=organ?.39:.74,height=organ?.58:.48;
    const wrist=group(p,-.2,height,reach);
    joints.push({kind:'keys',node:wrist,base:height,phase:bots.length,amount:.027});
    return [wrist,group(wrist,.4,0,0)];
  }
  function instrument(p,type){
    if(type==='trumpet'||type==='sax')return trumpet(p,type==='sax');
    if(['violin','cello','bass'].includes(type))return strings(p,type);
    if(['drum','bell','tambourine'].includes(type))return percussion(p,type);
    if(['celesta','organ','vibes'].includes(type))return keyboard(p,type);
    if(type==='tuba'){
      const r=ring(p,GOLD,0,.31,.45,.3);r.scale.x*=.72;rod(p,GOLD,[.21,.3,.45],[.21,.76,.45],.075);part(p,'cone',GOLD,.21,.91,.45,.25,.38,.25,[0,0,Math.PI]);cyl(p,DARK,.21,1.105,.45,.23,.012);rod(p,GOLD,[0,.91,.25],[-.19,.72,.4],.032);rod(p,GOLD,[-.19,.72,.4],[-.19,.35,.45],.034);for(let i=0;i<3;i++)box(p,SILVER,-.08+i*.08,.55,.62,.035,.12,.055,null,true);return [[-.2,.4,.46],[.1,.61,.62]];
    }
    if(type==='accordion'){
      const bellows=group(p,0,.45,.46);box(bellows,'#673e45',0,0,0,.48,.42,.22);for(let i=0;i<9;i++)box(bellows,GOLD,-.23+i*.058,0,.13,.018,.4,.045,null,true);box(p,'#314f54',-.34,.45,.46,.17,.49,.28);box(p,'#314f54',.34,.45,.46,.17,.49,.28);for(let i=0;i<7;i++)box(p,IVORY,.34,.28+i*.055,.62,.13,.035,.04);for(let i=0;i<8;i++)ball(p,IVORY,-.35+(i%2)*.06,.28+Math.floor(i/2)*.1,.62,.025,true);joints.push({kind:'accordion',node:bellows,phase:bots.length,amount:.08});return [[-.4,.45,.5],[.4,.45,.5]];
    }
    if(type==='harp'){
      rod(p,GOLD,[.35,-.48,.5],[.35,1.02,.5],.055);rod(p,GOLD,[-.22,-.48,.5],[.35,1.02,.5],.055);rod(p,GOLD,[-.22,-.48,.5],[.35,-.48,.5],.065);
      for(let i=0;i<8;i++){const x=-.15+i*.06;rod(p,IVORY,[x,-.44,.5],[x,-.35+(x+.15)*2.63,.5],.007,true);}return [[-.05,.25,.52],[.3,.32,.52]];
    }
    if(type==='flute'){
      rod(p,SILVER,[-.12,.91,.3],[.66,.91,.3],.035);for(let i=0;i<7;i++)ball(p,GOLD,.06+i*.075,.95,.3,.025,true);return [[.09,.91,.3],[.46,.91,.3]];
    }
    if(type==='bells'){
      for(let side of [-1,1]){rod(p,SILVER,[side*.36,-.57,.5],[side*.36,.72,.5],.035);rod(p,SILVER,[side*.36,-.57,.5],[side*.5,-.57,.7],.035);}rod(p,SILVER,[-.36,.72,.5],[.36,.72,.5],.035);
      for(let i=0;i<5;i++){const x=-.28+i*.14,h=.17+(4-i)*.055;rod(p,IVORY,[x,.72,.5],[x,.6,.5],.007,true);part(p,'cone',i%2?'#9ddfe1':'#c6caef',x,.6-h/2,.5,.075,h,.075);}
      return [[-.24,.45,.51],[.25,.55,.52]];
    }
    // A fan of hand-held tuned chimes, with separate hanging metal bars.
    rod(p,GOLD,[-.28,.62,.5],[.3,.62,.5],.03);for(let i=0;i<6;i++)cyl(p,SILVER,-.24+i*.095,.46-i*.02,.5,.021,.23+i*.04);return [[-.28,.62,.5],[.3,.62,.5]];
  }
  ENSEMBLES.forEach((def,ei)=>{
    const band=group(rigs,def.x,0,def.z);band.rotation.y=def.face;band.name=def.id;
    const members=[];
    def.parts.forEach((type,mi)=>{
      const [x,z,angle]=def.layout[mi],bot=group(band,x,0,z);bot.rotation.y=angle;
      band.updateMatrixWorld(true);const world=bot.getWorldPosition(new THREE.Vector3());
      // Walking elevation returns zero away from bridges; the drawn snow is
      // at -.2 and these four plaza slabs top out at .09.
      const authoredFloor=ei<4?.09:-.2,walkY=terrain?.elevation?.(world.x,world.z)??0;
      bot.position.y=walkY>0?Math.max(authoredFloor,walkY):authoredFloor;
      const slim=type==='flute'||type==='violin',bodyColor=mi%2?def.color:'#6e8586',width=slim?.43:.52;
      for(let s of [-1,1]){box(bot,DARK,s*.16,.08,.06,.24,.16,.37);cyl(bot,SILVER,s*.16,.36,0,.067,.43);ball(bot,GOLD,s*.16,.53,0,.09);}
      const upper=group(bot,0,.62,0);box(upper,bodyColor,0,.36,0,width,.61,.32);box(upper,def.accent,0,.59,.025,width+.04,.1,.37);box(upper,def.accent,-.15,.4,.19,.09,.32,.035,null,true);
      for(let i=0;i<3;i++)ball(upper,GOLD,.08,.3+i*.11,.18,.025,true);
      cyl(upper,DARK,0,.76,0,.085,.14);const head=group(upper,0,.98,0);
      if((ei+mi)%3===0)part(head,'sphere',bodyColor,0,0,0,.25,.23,.2);else box(head,bodyColor,0,0,0,.43,.39,.35);
      box(head,DARK,0,.015,.185,.34,.12,.03);for(let s of [-1,1])ball(head,'#ffe4a1',s*.09,.02,.212,.035,false,true);box(head,SILVER,0,-.105,.195,.13,.018,.02,null,true);
      cyl(head,def.color,0,.24,0,.29,.05);if(ei===0||ei===3){cyl(head,def.color,0,.36,0,.19,.23);box(head,GOLD,0,.33,.195,.28,.035,.015,null,true);}else if(ei===1){part(head,'cone',def.accent,0,.36,0,.22,.25,.22);ball(head,IVORY,0,.5,0,.065);}else {part(head,'sphere',def.accent,0,.27,0,.25,.09,.22);ball(head,GOLD,.16,.3,.12,.035,true);}
      const targets=instrument(upper,type),elbowHeight=type==='organ'?.49:.38;
      hand(upper,-1,targets[0],elbowHeight);hand(upper,1,targets[1],elbowHeight);
      const rig={bot,upper,head,type,phase:ei*.85+mi*1.63,home:bot.position.clone()};bots.push(rig);members.push(rig);
      // Only the actual torso/feet footprint, never the whole ensemble circle.
      obstacles.push({x:world.x,z:world.z,radius:.35,minY:bot.position.y,maxY:bot.position.y+1.9,kind:'band-robot',id:`${def.id}-${mi}`});
    });
    ensembles.push({...def,root:band,members});
  });
  let high=true,enabled=false,disposed=false,lastVisual=-Infinity,lastBeat=-1,lastEnsemble=-1,audibleEnsemble=null;
  for(const [key,b] of buckets){
    b.mesh=new THREE.InstancedMesh(shapes[b.shape],b.glow?lightMaterial:material,b.items.length);b.mesh.name=`band-${key}`;b.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);b.mesh.castShadow=false;b.mesh.receiveShadow=true;b.mesh.frustumCulled=false;
    b.items.forEach((item,i)=>b.mesh.setColorAt(i,item.color));b.mesh.instanceColor.needsUpdate=true;root.add(b.mesh);
  }
  function syncMatrices(){
    rigs.updateMatrixWorld(true);
    for(const b of buckets.values()){
      for(let i=0;i<b.items.length;i++){
        const item=b.items[i];
        b.mesh.setMatrixAt(i,!high&&item.detail?empty:item.node.matrixWorld);
      }
      b.mesh.instanceMatrix.needsUpdate=true;
    }
  }
  syncMatrices();
  function setEnabled(value){enabled=!!value&&!disposed;root.visible=enabled;if(!enabled){lastBeat=-1;lastEnsemble=-1;audibleEnsemble=null;}}
  function setQuality(value){high=!!value;syncMatrices();}
  function update(t,dt,context={}){
    if(!enabled||disposed||!Number.isFinite(t))return;
    if(context.outdoors===false){lastBeat=Math.floor(t*(74/60)*2);lastEnsemble=-1;audibleEnsemble=null;return;}
    if(t-lastVisual>=(high?1/30:1/15)||t<lastVisual){
      lastVisual=t;const beat=t*(74/60)*Math.PI*2;
      for(const bot of bots){bot.upper.rotation.z=['organ','celesta','vibes','bells','harp','drum'].includes(bot.type)?0:Math.sin(beat*.5+bot.phase)*.025;bot.head.rotation.y=Math.sin(t*.36+bot.phase)*.09;}
      for(const j of joints){const a=beat+j.phase;
        if(j.kind==='bow')j.node.position.x=j.base+Math.sin(a*.5)*j.amount;
        else if(j.kind==='strike')j.node.rotation.x=-Math.max(0,Math.sin(a))*j.amount;
        else if(j.kind==='bell')j.node.rotation.z=Math.sin(a*.5)*j.amount;
        else if(j.kind==='keys')j.node.position.y=j.base+Math.max(0,Math.sin(a*2))*j.amount;
        else if(j.kind==='accordion')j.node.scale.x=1+Math.sin(a*.25)*j.amount;
      }
      // getWorldPosition and worldToLocal refresh their own ancestor chains.
      for(const h of hands){h.target.getWorldPosition(v1);h.upper.worldToLocal(v1);h.palm.position.copy(v1);h.forearm.position.copy(v1).add(h.elbow).multiplyScalar(.5);v2.copy(v1).sub(h.elbow);h.forearm.scale.y=v2.length();h.forearm.quaternion.setFromUnitVectors(up,v2.normalize());}
      syncMatrices();
    }
    const beatIndex=Math.floor(t*(74/60)*2),p=context.player;
    if(!context.audible||!audio?.isEnabled?.()||!p){lastBeat=beatIndex;lastEnsemble=-1;audibleEnsemble=null;return;}
    let index=-1,distance=24;
    for(let i=0;i<ensembles.length;i++){const e=ensembles[i],d=Math.hypot(p.x-e.x,p.z-e.z);if(d<distance){distance=d;index=i;}}
    audibleEnsemble=index<0?null:ensembles[index].id;
    // Never catch up missed notes after a hidden tab, doorway, or slow frame.
    if(index!==lastEnsemble){lastBeat=beatIndex;lastEnsemble=index;return;}
    if(index<0||beatIndex===lastBeat)return;lastBeat=beatIndex;
    const e=ensembles[index],gain=Math.max(0,1-distance/24)**2,note=e.melody[beatIndex%8],hz=n=>440*2**((n-69)/12);
    if(note!==null)audio.tone(hz(note),index===1?.5:.24,index===0||index===3?'triangle':'sine',.045*gain);
    if(beatIndex%4===0)audio.tone(hz([50,47,43,45][Math.floor(beatIndex/8)%4]),.55,'sine',.032*gain);
    if((index===0||index===3)&&beatIndex%4===2)audio.tone(130,.055,'triangle',.025*gain);
  }
  function inspect(){let triangles=0,instances=0;for(const b of buckets.values()){const g=shapes[b.shape];triangles+=(g.index?g.index.count:g.attributes.position.count)/3*b.items.filter(o=>high||!o.detail).length;instances+=b.items.length;}
    return {enabled,quality:high?'high':'low',ensembleCount:ensembles.length,robotCount:bots.length,drawCalls:buckets.size,instances,triangles,newLights:0,audibleEnsemble,ensembles:ensembles.map(e=>({id:e.id,x:e.x,z:e.z,instruments:e.parts.slice()})),obstacles:obstacles.map(o=>({...o}))};
  }
  function dispose(){if(disposed)return;setEnabled(false);disposed=true;root.removeFromParent();for(const b of buckets.values())b.mesh.dispose();for(const geometry of Object.values(shapes))geometry.dispose();material.dispose();lightMaterial.dispose();}
  return {root,obstacles,setEnabled,setQuality,update,inspect,dispose};
}
