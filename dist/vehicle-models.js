import {THREE,mat,mesh,box,sphere,cylinder,cone,torus,line,star,mergeStatic} from './kit.js';

export const VEHICLE_TYPES=[
 {id:'comet',name:'コメット・スプリンター',mode:'ground',maxSpeed:92,acceleration:38,drag:1.8,turnRate:1.8,hoverHeight:0,hopHeight:0,hopPeriod:0,climbSpeed:0,radius:1.8,eyeHeight:2.7,color:'#bd4558',description:'赤と金の高速三輪。力強い加速と鋭い旋回。'},
 {id:'sleigh',name:'ベルウッド・スレイ',mode:'ground',maxSpeed:58,acceleration:19,drag:.75,turnRate:1.25,hoverHeight:0,hopHeight:0,hopPeriod:0,climbSpeed:0,radius:1.7,eyeHeight:2.7,color:'#976445',description:'木と真鍮の雪そり。滑るような惰性で街を巡る。'},
 {id:'manta',name:'エメラルド・マンタ',mode:'hover',maxSpeed:72,acceleration:27,drag:1.4,turnRate:2.05,hoverHeight:2.1,hopHeight:0,hopPeriod:0,climbSpeed:0,radius:2.2,eyeHeight:2.2,color:'#39a99d',description:'青緑のエイ翼で浮遊する、しなやかな高速機。'},
 {id:'saucer',name:'ミッドナイト・ソーサー',mode:'hover',maxSpeed:60,acceleration:31,drag:2.7,turnRate:2.8,hoverHeight:3.1,hopHeight:0,hopPeriod:0,climbSpeed:0,radius:2.8,eyeHeight:2.7,color:'#8a65c5',description:'紫の光をまとう円盤。小回りと停止が得意。'},
 {id:'rabbit',name:'スノーラビット・ホッパー',mode:'hop',maxSpeed:50,acceleration:26,drag:2.2,turnRate:2.45,hoverHeight:0,hopHeight:6.5,hopPeriod:1.18,climbSpeed:0,radius:1.7,eyeHeight:3.8,color:'#e3c9d7',description:'白桃色のウサギ。ばね脚で軽快に跳び進む。'},
 {id:'frog',name:'ブラスフロッグ・リーパー',mode:'hop',maxSpeed:44,acceleration:21,drag:1.45,turnRate:1.65,hoverHeight:0,hopHeight:10.5,hopPeriod:1.85,climbSpeed:0,radius:2.0,eyeHeight:3.2,color:'#5d9c64',description:'緑と真鍮の跳躍機。ゆったり大きくひと跳び。'},
 {id:'airship',name:'スターリング小型飛行船',mode:'fly',maxSpeed:48,acceleration:12,drag:1.1,turnRate:.85,hoverHeight:4,hopHeight:0,hopPeriod:0,climbSpeed:15,radius:2.2,eyeHeight:3.5,color:'#4e85ae',description:'青い気球と金の索具。穏やかな空中遊覧。'},
 {id:'dragon',name:'アンバー・ドラゴン',mode:'fly',maxSpeed:74,acceleration:29,drag:1.35,turnRate:1.9,hoverHeight:3,hopHeight:0,hopPeriod:0,climbSpeed:26,radius:2.3,eyeHeight:3.5,color:'#d68c46',description:'橙と紫の翼竜機。羽ばたきながら立体的に飛ぶ。'}
];

const GOLD='#dca858',DARK='#263b49',CREAM='#e6e6dc',GLASS='#82d8df',PINK='#d893b1';
const rad=Math.PI/2;
function oval(p,r,color,x,y,z,sx,sy,sz,glow=0){let o=sphere(p,r,color,x,y,z,glow);o.scale.set(sx,sy,sz);return o}
function ring(p,r,t,color,x,y,z){let o=torus(p,r,t,color,x,y,z);o.rotation.x=rad;return o}
function rod(p,a,b,r,color){let start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.clone().sub(start);let o=cylinder(p,r,r,delta.length(),color,...start.clone().add(end).multiplyScalar(.5).toArray(),8);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return o}
function plan(p,points,height,color,x=0,y=0,z=0){const shape=new THREE.Shape();points.forEach(([xx,zz],i)=>i?shape.lineTo(xx,-zz):shape.moveTo(xx,-zz));shape.closePath();let o=mesh(p,new THREE.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false}),color,x,y,z);o.rotation.x=-rad;return o}
function spinPart(parent,x,y,z,build){let g=new THREE.Group();build(g);mergeStatic(g);g.userData.dynamic=true;g.position.set(x,y,z);parent.add(g);return g}
function wheel(parent,x,y,z,r=.62){return spinPart(parent,x,y,z,g=>{
 let tire=cylinder(g,r,r,.38,DARK,0,0,0,14);tire.rotation.z=rad;
 for(let s of [-1,1]){let hub=cylinder(g,r*.65,r*.65,.06,GOLD,s*.22,0,0,12);hub.rotation.z=rad;let rim=torus(g,r*.78,.055,CREAM,s*.24,0,0);rim.rotation.y=rad;for(let j=0;j<5;j++){let a=j*Math.PI*2/5;rod(g,[s*.25,0,0],[s*.25,Math.cos(a)*r*.55,Math.sin(a)*r*.55],.045,DARK)}}
})}
function propeller(parent,x,y,z,r=1){return spinPart(parent,x,y,z,g=>{
 cylinder(g,.18,.18,.45,GOLD,0,0,0,8).rotation.x=rad;
 for(let j=0;j<3;j++){let a=j*Math.PI*2/3,o=oval(g,1,CREAM,Math.sin(a)*r*.48,Math.cos(a)*r*.48,0,.15,r*.55,.045);o.rotation.z=-a}
 sphere(g,.2,GOLD,0,0,-.26);
})}
function cockpit(p,x,y,z,color){
 box(p,1.25,.24,1.3,DARK,x,y,z);box(p,1.25,.9,.2,color,x,y+.48,z+.58);box(p,.85,.6,.12,DARK,x,y+.5,z+.45);
 for(let s of [-1,1]){box(p,.13,.35,1.3,GOLD,x+s*.7,y+.2,z);rod(p,[x+s*.5,y+.45,z-.55],[x+s*.5,y+.72,z-.85],.08,GOLD)}
 const dashboard=box(p,1.2,.38,.23,DARK,x,y+.55,z-.9);for(let i=-1;i<=1;i++)sphere(p,.095,GLASS,x+i*.28,y+.69,z-1.03,.6);
 return spinPart(p,x,y+.12,z,g=>{
  box(g,.56,.62,.4,CREAM,0,.38,0);oval(g,.38,CREAM,0,.99,-.04,1,.9,.9);
  box(g,.48,.16,.1,DARK,0,1.02,-.36);for(let s of [-1,1]){sphere(g,.055,GLASS,s*.13,1.03,-.43,.7);rod(g,[s*.31,.6,0],[s*.48,.38,-.65],.11,CREAM)}
  cylinder(g,.36,.36,.08,color,0,1.3,-.04,10);sphere(g,.07,GOLD,0,1.41,-.04);
 });
}
function rivets(p,a,b,count=8){for(let i=0;i<count;i++){let t=i/(count-1);sphere(p,.055,GOLD,a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t)}}
function headlight(p,x,y,z,r=.22,color='#ffe1a4'){sphere(p,r,color,x,y,z,.8);torus(p,r*1.15,.045,GOLD,x,y,z-.03)}

// Integrate the wing cycle: elapsed time * changing speed makes the pose jump
// on acceleration, braking and mounting, especially after a long session.
function wingBeat(wings,{period,fastPeriod,idleAmplitude,amplitude,offset}){
 let phase=0,effort=0;
 return (t,s,active,dt)=>{
  // Ease the amplitude and cadence across mounting and speed changes.
  const target=active?.7+.3*s:0;
  effort+=(target-effort)*(1-Math.exp(-dt/1.1));
  const cycle=period+(fastPeriod-period)*effort;
  phase=(phase+dt*Math.PI*2/cycle)%(Math.PI*2);
  const angle=offset+Math.sin(phase)*(idleAmplitude+(amplitude-idleAmplitude)*effort);
  for(const {wing,s:side} of wings)wing.rotation.z=side*angle;
 };
}

function comet(p,motion){
 const red='#bd4558';
 plan(p,[[-1.15,2.2],[-1.25,-.4],[-.35,-3.15],[.35,-3.15],[1.25,-.4],[1.15,2.2]],.62,red,0,.75);
 plan(p,[[-.13,1.8],[-.19,-1.1],[0,-3.18],[.19,-1.1],[.13,1.8]],.04,GOLD,0,1.39);
 for(let s of [-1,1]){
  oval(p,.8,red,s*1.35,1.2,1.5,.53,.58,1.45);line(p,[[s*1.18,1.43,2],[s*1.24,1.45,.3],[s*.27,1.4,-2.9]],GOLD,.055);
  cylinder(p,.18,.24,1,DARK,s*.62,.92,2.38,10).rotation.x=rad;headlight(p,s*.62,1.14,-1.8);
  box(p,.13,.8,.2,GOLD,s*1.15,1.9,2.1);rivets(p,[s*1.17,1.45,.2],[s*1.14,1.45,2],6);
 }
 let spoiler=box(p,3.5,.16,.62,red,0,2.35,2.1);spoiler.rotation.x=-.12;box(p,2.9,.08,.15,GOLD,0,2.45,2.36);
 let windshield=box(p,1.45,.62,.09,GLASS,0,1.85,-.6);windshield.rotation.x=-.35;
 const wheels=[wheel(p,0,.65,-2.25,.65),wheel(p,-1.4,.7,1.55,.7),wheel(p,1.4,.7,1.55,.7)];
 motion.push((t,s,a,dt,velocity)=>wheels.forEach(w=>w.rotation.x-=velocity*dt/.68));
 star(p,.31,GOLD,0,1.47,-1.5,.2).rotation.x=-rad;
 return cockpit(p,0,1.42,.65,red);
}
function sleigh(p,motion){
 const wood='#976445',red='#9f4e64';
 for(let s of [-1,1]){
  line(p,[[s*1.35,.22,2.6],[s*1.35,.2,-1.7],[s*1.35,.45,-2.9],[s*1.35,1.15,-3.35],[s*1.35,1.6,-3],[s*1.35,1.3,-2.65]],GOLD,.16);
  for(let z of [-1.4,.5,1.8])rod(p,[s*1.3,.25,z],[s*1.1,1,z],.13,wood);
  line(p,[[s*1.16,1,-2.2],[s*1.5,1.4,-1.8],[s*1.4,1.6,.2],[s*1.2,2.55,1.8]],wood,.19);
  line(p,[[s*1.18,1.25,-2.1],[s*1.33,1.55,-1.4],[s*1.24,2.05,1.4]],GOLD,.06);
 }
 plan(p,[[-1.2,2.2],[-1.3,-1.7],[-.8,-2.3],[.8,-2.3],[1.3,-1.7],[1.2,2.2]],.28,wood,0,.95);
 for(let x=-.9;x<=.9;x+=.3)box(p,.035,.025,3.9,GOLD,x,1.25,0);
 box(p,2.25,1.6,.25,red,0,1.95,1.75);line(p,[[-1.15,2.7,1.75],[0,3.05,1.85],[1.15,2.7,1.75]],GOLD,.1);
 for(let [x,z,sz,c] of [[-.6,2.2,.7,red],[.4,2.25,.6,'#568a79']]){box(p,sz,sz,sz,c,x,1.35,z);box(p,.09,sz+.04,sz+.05,GOLD,x,1.35,z);torus(p,.18,.04,GOLD,x,1.35+sz*.5,z)}
 const bells=spinPart(p,0,1.8,-2.25,g=>{for(let x of [-.55,0,.55]){cylinder(g,.15,.24,.27,GOLD,x,0,0,8);sphere(g,.06,DARK,x,-.13,0)}line(g,[[-.8,.2,0],[0,.42,0],[.8,.2,0]],GOLD,.04)});
 motion.push((t,s,a)=>bells.rotation.z=Math.sin(t*(3+s*8))*.06*s);
 headlight(p,-1,1.4,-1.95,.2);headlight(p,1,1.4,-1.95,.2);
 return cockpit(p,0,1.23,.25,red);
}
function manta(p,motion){
 const teal='#39a99d',deep='#236b7a';
 oval(p,1,teal,0,.65,-.1,1,.65,2.2);
 plan(p,[[-.8,-1.5],[0,-3.1],[.8,-1.5],[.7,1.2],[-.7,1.2]],.22,deep,0,.45);
 const wings=[];
 for(let s of [-1,1]){
  const wing=spinPart(p,s*.65,.6,.1,g=>{
   plan(g,[[0,-1.5],[s*1.2,-1.2],[s*2.65,.25],[s*2.5,1.5],[s*.9,.85],[0,1.5]],.18,teal);
   line(g,[[0,.22,-1.4],[s*1.15,.26,-.7],[s*2.6,.2,.3]],GOLD,.06);
   for(let j=0;j<3;j++)line(g,[[s*.2,.2,-.6+j*.6],[s*1.3,.2,j*.4],[s*2.4,.2,.5+j*.35]],deep,.08);
   sphere(g,.17,GLASS,s*2.5,.3,.6,.7);
  });wings.push({wing,s});headlight(p,s*.6,.95,-1.6,.24,GLASS);
 }
 line(p,[[0,.55,1.5],[0,.35,2.5],[0,.7,3.8]],GOLD,.12);
 plan(p,[[-.6,3],[0,4],[.6,3],[0,3.3]],.1,teal,0,.65);
 for(let s of [-1,1]){ring(p,.5,.1,GOLD,s*.65,.25,.8);sphere(p,.27,GLASS,s*.65,.12,.8,.5)}
 motion.push(wingBeat(wings,{period:4.8,fastPeriod:3.4,idleAmplitude:.16,amplitude:.28,offset:.08}));
 return cockpit(p,0,1.05,.25,deep);
}
function saucer(p,motion){
 const purple='#8a65c5';
 cylinder(p,2.7,1.7,.65,purple,0,.42,0,32);cylinder(p,1.4,2.7,.7,purple,0,1.06,0,32);ring(p,2.7,.13,GOLD,0,.75,0);
 for(let i=0;i<16;i++){let a=i*Math.PI/8;sphere(p,.12,i%2?GLASS:PINK,Math.sin(a)*2.66,.76,Math.cos(a)*2.66,.6)}
 const orbit=spinPart(p,0,.2,0,g=>{
  ring(g,1.5,.09,GOLD,0,0,0);for(let i=0;i<3;i++){let a=i*Math.PI*2/3,rr=cylinder(g,.34,.43,.18,DARK,Math.sin(a)*1.6,0,Math.cos(a)*1.6,12);sphere(g,.22,GLASS,Math.sin(a)*1.6,-.13,Math.cos(a)*1.6,.7)}
 });motion.push((t,s,a)=>orbit.rotation.y=t*(a?2.8:1));
 // Cutaway forward windscreen leaves the seat visible from the chase camera.
 let glass=mesh(p,new THREE.SphereGeometry(1.5,16,9,Math.PI*.5,Math.PI,0,Math.PI*.5),GLASS,0,1.22,-.08);glass.scale.y=.8;
 for(let a of [-1,1])line(p,[[a*1.48,1.25,0],[a*1.1,2.05,-.7],[0,2.45,-.1]],GOLD,.055);
 cylinder(p,.06,.07,1.5,GOLD,0,1.8,1.4,6);sphere(p,.2,PINK,0,2.6,1.4,.8);
 return cockpit(p,0,1.3,.3,purple);
}
function springLeg(p,x,y,z,color){return spinPart(p,x,y,z,g=>{
 cylinder(g,.22,.29,1.1,GOLD,0,.55,0,8);const pts=[];for(let i=0;i<=50;i++){let a=i*Math.PI*.25;pts.push([Math.cos(a)*.36,i/50*1.1,Math.sin(a)*.36])}line(g,pts,color,.075);
 oval(g,.75,CREAM,0,.08,-.28,.7,.22,1.25);line(g,[[-.35,.18,-.7],[0,.2,-.9],[.35,.18,-.7]],GOLD,.04);
})}
function rabbit(p,motion){
 const blush='#d893b1';
 oval(p,1,CREAM,0,1.65,.3,1.12,.92,1.55);oval(p,.85,CREAM,0,2.35,-1.1,1,.9,.8);
 oval(p,.65,PINK,0,1.7,-.35,.9,.6,.9);for(let s of [-1,1]){oval(p,.2,DARK,s*.37,2.48,-1.76,.7,1,.45);sphere(p,.075,GLASS,s*.37,2.53,-1.84,.5)}sphere(p,.17,blush,0,2.12,-1.82);
 const ears=[];for(let s of [-1,1]){
  let ear=spinPart(p,s*.4,2.85,-1.05,g=>{oval(g,.6,CREAM,0,.8,0,.42,1.65,.3);oval(g,.5,blush,0,.83,-.15,.3,1.6,.13);line(g,[[0,.1,-.18],[0,1.6,-.18]],GOLD,.035)});ear.rotation.z=-s*.13;ears.push({ear,s});
 }
 const legs=[springLeg(p,-.9,.1,.9,blush),springLeg(p,.9,.1,.9,blush),springLeg(p,-.7,.1,-.8,blush),springLeg(p,.7,.1,-.8,blush)];
 oval(p,.48,CREAM,0,1.8,1.87,1,1,1);ring(p,.48,.08,GOLD,0,1.45,1.87);
 motion.push((t,s,a)=>{let phase=t*Math.PI*2/1.18,flex=a?.82+.18*Math.cos(phase):1;legs.forEach(g=>g.scale.y=flex);ears.forEach(v=>v.ear.rotation.z=-v.s*(.13+Math.sin(phase)*.05*(a?1:.2)));});
 return cockpit(p,0,2.1,.45,blush);
}
function frog(p,motion){
 const green='#5d9c64',deep='#38654d';
 oval(p,1,green,0,1.6,.1,1.45,.8,1.6);oval(p,1,green,0,1.8,-1,1.25,.62,.9);oval(p,.7,CREAM,0,1.1,-.9,1.4,.42,.8);
 for(let s of [-1,1]){sphere(p,.53,GOLD,s*.73,2.35,-1.25);sphere(p,.39,CREAM,s*.73,2.43,-1.43);sphere(p,.2,DARK,s*.73,2.45,-1.72);sphere(p,.065,GLASS,s*.66,2.52,-1.88,.6)}
 line(p,[[-.8,1.45,-1.75],[0,1.3,-1.94],[.8,1.45,-1.75]],GOLD,.08);
 const legs=[];for(let s of [-1,1]){
  const leg=spinPart(p,s*.95,.15,.75,g=>{
   oval(g,.7,green,s*.4,.65,.15,.65,.85,1.1);rod(g,[0,1,.2],[s*.85,.55,1.15],.19,GOLD);rod(g,[s*.85,.55,1.15],[s*.65,.2,-.6],.15,GOLD);
   oval(g,.7,deep,s*.7,.03,-.65,1.05,.2,1);for(let j=-1;j<=1;j++)line(g,[[s*.7,.1,-.9],[s*.7+j*.35,.08,-1.55]],GOLD,.085);
  });legs.push({leg,s});
  rod(p,[s*.7,1.4,-.7],[s*1.1,.4,-1.6],.13,GOLD);oval(p,.5,green,s*1.1,.23,-1.7,.85,.25,1);
 }
 for(let x of [-.6,0,.6])sphere(p,.18,GOLD,x,2.22,1.05);
 motion.push((t,s,a)=>legs.forEach(v=>v.leg.rotation.x=a?Math.sin(t*Math.PI*2/1.85)*.2:Math.sin(t)*.015));
 return cockpit(p,0,2.05,.55,deep);
}
function airship(p,motion){
 const blue='#4e85ae',deep='#365d7f';
 oval(p,1,blue,0,4.1,0,1.7,1.65,3.55);
 for(let z of [-2.4,-1.2,0,1.2,2.4]){let r=Math.sqrt(Math.max(.1,1-z*z/12.6));let band=torus(p,1.69*r,.055,GOLD,0,4.1,z);band.scale.y=.98;}
 for(let x of [-1,1])line(p,[[x*.9,1.1,1.3],[x*1.3,3.2,1.5],[x*1.3,3.2,-1.5],[x*.9,1.1,-1.3]],GOLD,.08);
 plan(p,[[-.85,1.7],[-1,-1.3],[0,-2],[1,-1.3],[.85,1.7]],.65,deep,0,.5);
 for(let s of [-1,1]){line(p,[[s*.9,1.15,1.5],[s*.95,1.2,-1.1],[0,1.25,-1.9]],GOLD,.07);oval(p,.38,blue,s*1.55,1.6,.6,.7,.7,1.4);rod(p,[s*.8,1.1,.6],[s*1.55,1.6,.6],.11,GOLD)}
 const props=[propeller(p,-1.55,1.6,.02,.85),propeller(p,1.55,1.6,.02,.85)];
 for(let s of [-1,1])plan(p,[[0,2.25],[s*1.75,3.3],[s*1.65,3.8],[0,3.4]],.12,deep,0,4.05);
 let fin=plan(p,[[-.1,2.1],[0,3.85],[.1,2.1]],1.7,deep,0,4.15);line(p,[[0,4.3,2.4],[0,5.8,3.4],[0,4.3,3.75]],GOLD,.07);
 for(let s of [-1,1]){headlight(p,s*.6,1.1,-1.65,.18);star(p,.32,GOLD,s*1.65,4.1,-.4,.2).rotation.y=s*rad}
 motion.push((t,s,a)=>props.forEach((g,i)=>g.rotation.z=t*(a?14+s*20:2)*(i?1:-1)));
 return cockpit(p,0,1.2,-.15,blue);
}
function dragon(p,motion){
 const orange='#d68c46',purple='#7f5d9c';
 oval(p,1,orange,0,1.15,.15,.78,.7,1.65);oval(p,.65,orange,0,1.7,-1.8,.8,.8,1.4);oval(p,.45,GOLD,0,1.45,-2.45,.85,.48,1.2);
 for(let s of [-1,1]){
  sphere(p,.2,CREAM,s*.39,1.97,-2.05);sphere(p,.105,DARK,s*.43,1.98,-2.19);headlight(p,s*.4,1.42,-2.7,.13,'#ffe1a4');
  line(p,[[s*.4,2.05,-1.65],[s*.65,2.6,-1.25],[s*.72,2.9,-.9]],GOLD,.13);
  rod(p,[s*.55,1,.4],[s*.85,.4,.7],.15,purple);oval(p,.4,GOLD,s*.85,.24,.5,.65,.3,1.1);
 }
 line(p,[[0,1.2,1.4],[0,1,2.4],[0,1.5,3.4],[0,1.3,4.15]],orange,.23);plan(p,[[-.5,3.4],[0,4.35],[.5,3.4],[0,3.7]],.12,purple,0,1.25);
 for(let z of [-.7,0,.7,1.4,2.1])cone(p,.22,.6,GOLD,0,1.9,z,4);
 const wings=[];for(let s of [-1,1]){
  const wing=spinPart(p,s*.55,1.65,.1,g=>{
   plan(g,[[0,-.65],[s*1.3,-1.65],[s*2.65,-1],[s*2.8,1.45],[s*1.8,.75],[s*1.3,1.65],[s*.7,.8],[0,1.15]],.1,purple);
   line(g,[[0,.15,-.6],[s*1.3,.2,-1.6],[s*2.65,.15,-1],[s*2.8,.1,1.45]],GOLD,.075);
   for(let [xx,zz] of [[2.8,1.45],[1.8,.75],[1.3,1.65],[.7,.8]])line(g,[[0,.17,-.5],[s*1.2,.2,-.25],[s*xx,.13,zz]],orange,.065);
   sphere(g,.13,GLASS,s*2.65,.2,-1,.6);
  });wings.push({wing,s});
 }
 motion.push(wingBeat(wings,{period:4.6,fastPeriod:2.8,idleAmplitude:.14,amplitude:.48,offset:-.08}));
 return cockpit(p,0,1.75,.35,purple);
}

const builders={comet,sleigh,manta,saucer,rabbit,frog,airship,dragon};
export function createVehicleModel(type){
 const config=typeof type==='string'?VEHICLE_TYPES.find(v=>v.id===type):type;
 if(!config||!builders[config.id])throw new Error('Unknown vehicle type');
 const root=new THREE.Group();root.name=`vehicle-${config.id}`;
 const motion=[],pilot=builders[config.id](root,motion);pilot.visible=false;
 // All rigid body geometry is local here. Do not merge after world placement.
 mergeStatic(root);root.userData.dynamic=true;root.userData.vehicleType=config.id;
 let lastTime=null;
 return {root,animate(t,speed=0,active=false){
  const dt=lastTime===null?0:Math.max(0,Math.min(.1,t-lastTime));lastTime=t;
  const velocity=Number.isFinite(speed)?speed:0,normalized=Math.min(1,Math.abs(velocity)/config.maxSpeed);
  pilot.visible=Boolean(active);
  for(const update of motion)update(t,normalized,Boolean(active),dt,velocity);
 }};
}
