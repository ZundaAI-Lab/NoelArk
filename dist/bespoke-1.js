import {THREE,box,sphere,cylinder,cone,torus,line,group,label,star,mesh} from './kit.js';
const G='#d8b374',INK='#17323f',PAPER='#e9dbc3';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function floor(c,color){box(c.root,c.W,.3,c.D,color,0,-.18,0);}
function wall(c,x,z,w,h,angle,color){const a=box(c.root,w,h,.3,color,x,h/2,z);a.rotation.y=angle;return a;}
function entrance(c,color){for(const side of [-1,1])wall(c,side*(c.W/4+1.3),c.D/2,(c.W-5.2)/2,c.H,0,color);box(c.root,5.2,c.H-5.8,.3,color,0,(c.H+5.8)/2,c.D/2);}
function title(c){label(c.root,c.building.name,0,c.H-2.1,-c.D/2+.35,{size:1.25,bg:INK});}
function rod(p,a,b,r,color){const a3=new THREE.Vector3(...a),b3=new THREE.Vector3(...b),d=b3.clone().sub(a3),o=cylinder(p,r,r,d.length(),color,...a3.clone().add(b3).multiplyScalar(.5).toArray(),8);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o;}
function gear(p,x,y,z,r,color,teeth=12){const g=group(p,x,y,z);torus(g,r,.16,color);cylinder(g,r*.3,r*.3,.3,color,0,0,0,12).rotation.x=Math.PI/2;for(let i=0;i<teeth;i++){let a=i*Math.PI*2/teeth,o=box(g,.24,.37,.32,color,Math.sin(a)*r,Math.cos(a)*r,0);o.rotation.z=-a;}for(let i=0;i<6;i++){let a=i*Math.PI/3;rod(g,[0,0,0],[Math.sin(a)*r,Math.cos(a)*r,0],.06,color);}return g;}
function lamp(p,x,y,z,color=G){line(p,[[x,y+.8,z],[x,y,z]],G,.035);cone(p,.65,.55,'#b28e64',x,y-.15,z);sphere(p,.24,color,x,y-.5,z,.65);}
function display(c,name,description,x,z){c.station(name,description,x,z,false);}
function canvasBase(ctx,w=660,h=360){ctx.fillStyle='#102a36';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#345363';ctx.lineWidth=1;for(let x=0;x<w;x+=30){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}}
function text(ctx,str,x,y,color=PAPER,size=16){ctx.fillStyle=color;ctx.font=`${size}px sans-serif`;ctx.textAlign='center';ctx.fillText(str,x,y);}
function disk(ctx,x,y,r,fill,stroke=G){ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke();}
function audit(objective,interaction,state,failure,difference){return{objective,interaction,state,failure,difference};}
function worker(p,x,z,color,task){const g=group(p,x,0,z);for(let s of [-1,1]){box(g,.25,.7,.3,'#7c9697',s*.25,.48,0);box(g,.4,.2,.6,'#b9b094',s*.25,.15,.1);}box(g,.95,.95,.64,color,0,1.3,0);sphere(g,.48,'#c9b999',0,2.2,0);box(g,.72,.25,.1,INK,0,2.23,.4);for(let s of [-1,1])sphere(g,.07,'#b2e4d7',s*.2,2.23,.49,.5);line(g,[[-.48,1.7,0],[-.7,1.15,.4],[-.38,1.15,.72]],'#9fb3ac',.1);line(g,[[.48,1.7,0],[.68,1.3,.35],[.35,1.3,.72]],'#9fb3ac',.1);if(task==='ledger'){box(g,.9,.08,.6,PAPER,0,1.24,.65).rotation.x=.3;for(let i=0;i<5;i++)box(g,.55,.02,.025,'#617a7b',0,1.3,.42+i*.08);}else if(task==='tool'){rod(g,[-.4,1.15,.72],[.5,1.5,.75],.06,G);torus(g,.16,.05,'#abbeb8',.5,1.5,.75);}else if(task==='tray'){cylinder(g,.6,.6,.06,'#876247',0,1.15,.7,18);for(let s of [-1,1])cylinder(g,.15,.12,.25,PAPER,s*.25,1.32,.7,10);}else{cylinder(g,.22,.28,.6,color,0,1.45,.7,10);sphere(g,.08,G,0,1.85,.7);}return g;}
function windowView(p,x,y,z,w,h,color,angle=0,round=false){const g=group(p,x,y,z,angle);if(round){cylinder(g,w/2,w/2,.08,'#20394c',0,0,0,32,.1).rotation.x=Math.PI/2;torus(g,w/2,.13,color,0,0,.1);}else{box(g,w,h,.08,'#22394b',0,0,0,.1);for(let s of [-1,1]){box(g,.13,h+.2,.2,color,s*w/2,0,.1);box(g,w+.2,.13,.2,color,0,s*h/2,.1);}box(g,.07,h,.16,color,0,0,.13);box(g,w,.07,.16,color,0,0,.13);}for(let i=0;i<8;i++){const xx=Math.sin(i*2.7)*w*.34,yy=Math.cos(i*1.6)*h*.34;sphere(g,.035,'#c7dfdf',xx,yy,.07,.3);}for(let i=0;i<3;i++){const xx=(i-1)*w*.27,hh=h*.32;cone(g,w*.17,hh,'#547979',xx,-h*.29,.05,7);cone(g,w*.15,hh*.5,'#c6d9d5',xx,-h*.22,.1,7);}return g;}
function refineCrooked(c){const p=c.root;windowView(p,12.75,6.5,-7,3,4,'#b18b68',-Math.PI/2);windowView(p,-12.75,6.5,8,2.6,4.5,'#b18b68',Math.PI/2);worker(p,5.3,3.8,'#925c63','tool');for(let i=0;i<14;i++){const x=-10+i*.45;box(p,.28,.07,.7,'#d2b193',x,.075,11+(i%3)*.22);}for(let i=0;i<7;i++){let z=-10+i*3;box(p,.3,.1,1.9,'#ba8e62',12.5,3.6,z);cylinder(p,.13,.17,.8,['#cba274','#d4b9b3','#abc3b2'][i%3],12.25,4.05,z,8);}}
function refineSewing(c){const p=c.root;windowView(p,0,6.6,-14.7,8,3.1,'#baa68b');worker(p,-3.5,-7.5,'#836b92','ledger');for(let i=0;i<20;i++){let x=-13+(i%10)*.55,y=1.2+Math.floor(i/10)*.65;cylinder(p,.18,.18,.35,['#bb869e','#8eac9a','#c9b37b','#8b98b2'][i%4],x,y,-13.8,10);cylinder(p,.23,.23,.05,G,x,y+.2,-13.8,10);}for(let k=0;k<7;k++){let o=box(p,.8,.025,1.2,['#a88a99','#708f87'][k%2],-7+Math.sin(k)*1.6,1.9,-5+k*.7);o.rotation.y=k*.3;}for(let i=0;i<8;i++)line(p,[[13.4,2+i*.55,-5],[13.4,2+i*.55,5]],'#b2a48b',.035);}
function refineBrass(c){const p=c.root;windowView(p,-15.7,8,0,4,6,'#839e9e',Math.PI/2);windowView(p,15.7,9,11,3.5,5,'#839e9e',-Math.PI/2);worker(p,4.8,-7,'#718b7f','tool');for(let z of [-13,-8,-3,2,7,12]){box(p,.18,2,3.5,'#536777',15.5,2,z);for(let i=0;i<5;i++){rod(p,[15.2,1.6,z-1+i*.45],[15.2,2.7,z-1+i*.45],.045,G);torus(p,.13,.045,'#a6b8b2',15.2,2.8,z-1+i*.45).rotation.y=Math.PI/2;}}for(let i=0;i<8;i++)box(p,.35,.04,.35,'#bc9a6d',-8+i*.8,.06,5+Math.sin(i)*.25);}
function refineHat(c){const p=c.root;windowView(p,13.7,6,-5,4,6,'#c8a98c',-Math.PI/2,true);worker(p,3.5,8.9,'#9e6a86','ledger');for(let i=0;i<12;i++){const x=-12+(i%6)*1.25,y=2+Math.floor(i/6)*2;box(p,1.05,.7,1.05,['#8a6b80','#ab8863','#607b7a'][i%3],x,y,-12.8);box(p,1.13,.1,1.13,G,x,y+.4,-12.8);}for(let i=0;i<9;i++){const a=i*.8;const feather=group(p,9,1.95,6);line(feather,[[0,0,0],[Math.sin(a)*.7,.1,Math.cos(a)*.7]],G,.025);for(let k=0;k<4;k++)sphere(feather,.08,'#b595b9',Math.sin(a)*k*.18,.1,Math.cos(a)*k*.18).scale.set(1,.25,2);}}
function refineSky(c){const p=c.root;windowView(p,-12.7,8,-3,2.1,6,'#a2b7b8',Math.PI/2);worker(p,2.8,10.5,'#738ea3','tool');for(let i=0;i<11;i++){const z=-13+i*2.5;torus(p,.5,.055,'#8ba8b3',12.65,3.4,z).rotation.y=Math.PI/2;box(p,.12,.25,.8,G,12.6,2.45,z);}for(let i=0;i<16;i++){const a=i*.39;star(p,.11,'#c5d8c8',Math.cos(a)*9,10+Math.sin(a)*1.4,-18.7,.2);}for(let i=0;i<7;i++)box(p,.6,.08,.35,['#d9cdb3','#87a8ab'][i%2],5.2,2.25,-7+i*.45);}
function refineTowers(c){const p=c.root;windowView(p,-16.7,8,0,5,5,'#c19191',Math.PI/2);windowView(p,16.7,8,0,4,7,'#89b6a8',-Math.PI/2);worker(p,-4.8,10,'#8f717a','ledger');for(let i=0;i<18;i++){const x=-14+(i%6)*.75,z=10+Math.floor(i/6)*.8;box(p,.55,.65,.55,['#ae757e','#7a9e8b','#b49a71'][i%3],x,.36,z);box(p,.09,.67,.57,G,x,.36,z);}for(let side of [-1,1])for(let i=0;i<5;i++){const x=side*10+(i-2)*.6;line(p,[[x,14.8,-11],[x,13.2,-10],[x+.3,12.6,-8]],['#c897a1','#9ac4ae'][side<0?0:1],.07);}}
function refineShip(c){const p=c.root;worker(p,3.8,10,'#697f97','tray');for(let i=0;i<5;i++){const z=-13+i*5.5;windowView(p,15.7,7.5,z,2.2,2.2,G,-Math.PI/2,true);}for(let i=0;i<12;i++){const x=-6+(i%4)*1.3,z=9+Math.floor(i/4)*1.2;box(p,1,.7,.7,['#8a6a58','#617c7a','#9c7b6b'][i%3],x,.4,z);box(p,1.02,.12,.72,G,x,.4,z);torus(p,.13,.04,G,x,.8,z).rotation.x=Math.PI/2;}for(let i=0;i<6;i++){const a=i*Math.PI/3;rod(p,[0,6,-17.4],[Math.sin(a)*1.8,6+Math.cos(a)*1.8,-17.4],.075,G);}torus(p,1.6,.1,G,0,6,-17.4);}
function refineHelix(c){const p=c.root;worker(p,-4.5,12.6,'#8c879f','ledger');for(let side of [-1,1])for(let i=0;i<5;i++){let z=-13+i*6;windowView(p,side*13.7,11.8,z,2.3,4.5,'#9fafa3',side<0?Math.PI/2:-Math.PI/2);}for(let i=0;i<16;i++){const x=-10+(i%8)*.75,y=2.6+Math.floor(i/8)*.6;torus(p,.12,.035,G,x,y,10.4);line(p,[[x,y-.1,10.4],[x,y-.45,10.4]],G,.025);}for(let i=0;i<10;i++){const y=2+i*1.3;box(p,.15,.12,.8,'#cfb990',11.5,y,6);}}
function refineTide(c){const p=c.root;worker(p,4.1,10.5,'#739398','ledger');for(let i=0;i<6;i++){const x=-15+i*6;windowView(p,x,5.9,-14.7,2.2,4.2,'#9db6bb');}for(let side of [-1,1])for(let i=0;i<14;i++){const z=-11+i*1.5;box(p,.08,.055,.45,G,side*4.75,.64,z);}for(let i=0;i<10;i++){const x=-15+(i%5)*1.5,z=10.5+Math.floor(i/5)*1.1;let shell=sphere(p,.23,'#d2c9b1',x,.25,z);shell.scale.set(1,.3,1);for(let k=0;k<3;k++)torus(p,.13+k*.03,.012,'#ac9b7b',x,.28,z).rotation.x=Math.PI/2;}}
function refineTea(c){const p=c.root;worker(p,-4.2,9,'#73877a','tray');for(let i=0;i<5;i++){windowView(p,14.7,4.5,-13+i*6,3.1,4.3,'#b1ad8b',-Math.PI/2);for(let j=0;j<6;j++)box(p,.06,4.4,.04,'#b1ad8b',14.58,4.5,-14.3+i*6+j*.5);}for(let i=0;i<12;i++){let x=-5.5+(i%6)*.65,z=-15.9;const y=.5+Math.floor(i/6)*.7;cylinder(p,.25,.3,.5,['#819378','#8f7369','#b0a28b'][i%3],x,y,z,10);cylinder(p,.3,.3,.07,G,x,y+.28,z,10);}for(let i=0;i<7;i++){const a=i*.7;let petal=sphere(p,.1,'#bc91ad',-10+Math.cos(a)*.8,.09,7+Math.sin(a)*1.2);petal.scale.set(1,.25,.6);}}
function helixFinish(c){const p=c.root;
 for(let side of [-1,1]){const cx=side*8,r=side<0?4:3.3,spine=[];for(let i=0;i<35;i++){const a=i*.42,y=.25+i*.385,x=cx+Math.cos(a)*r,z=-3+Math.sin(a)*r;rod(p,[cx,y-.12,-3],[x,y-.12,z],.095,'#83999d');spine.push([x,y-.22,z]);box(p,2.25,.27,.13,'#d1b58a',x,y-.13,z).rotation.y=-a;rod(p,[x,y,z],[x,y+1.16,z],.035,G);}line(p,spine,'#667b86',.18);cylinder(p,.85,1.1,.28,'#ae9266',cx,.14,-3,16);for(let k=0;k<4;k++){const x=cx+r,z=-3+.9+k*.38;box(p,2.3,.12+k*.04,.38,'#6e7d86',x,.06+k*.02,z);}}
 // The double-thread brass inlay gives the central walk a route without furniture blocking it.
 for(let side of [-1,1]){const pts=[];for(let i=0;i<70;i++){const z=14-i*.42;pts.push([side*(1.6+.35*Math.sin(i*.13)),.04,z]);}line(p,pts,G,.035);}
 for(let i=0;i<18;i++){const z=-14+i*1.5;let o=box(p,.28,.035,.28,i%2?'#d4c09b':'#7d9d9e',0,.035,z);o.rotation.y=Math.PI/4;}
 for(let r of [2.2,2.45,3.5]){const o=torus(p,r,.025,'#ac9472',0,.04,8);o.rotation.x=Math.PI/2;}
 // Reception has a front, drawers, legs, keys, register and a red-shaded desk lamp.
 box(p,5,1.35,.4,'#7a6356',-7,.75,10.8);for(let x of [-9.3,-4.7])box(p,.18,1.5,1.7,'#b79e74',x,.75,10);for(let i=0;i<4;i++){box(p,1,.4,.05,'#997d65',-8.8+i*1.2,1,11.05);sphere(p,.055,G,-8.8+i*1.2,1,11.11);}box(p,.8,.4,.7,'#506674',-8.7,1.94,10);for(let i=0;i<6;i++)box(p,.07,.06,.08,PAPER,-9+i*.1,2.18,10.2);cylinder(p,.27,.27,.06,G,-5.1,1.78,10,12);cylinder(p,.035,.035,.75,G,-5.1,2.15,10,8);cone(p,.48,.45,'#9e6374',-5.1,2.64,10,16);
 const seat=group(p,6.2,0,11,.14);box(seat,4.8,.35,1.8,'#635069',0,.75,0);box(seat,4.9,1.4,.2,'#635069',0,1.6,-.8);for(let x of [-1.55,0,1.55])box(seat,1.4,.22,1.55,'#a58a9c',x,1.02,0);for(let x of [-2.15,2.15])for(let z of [-.6,.6])box(seat,.14,.6,.14,G,x,.35,z);c.solid(6.2,11,2.5);
 for(let i=0;i<5;i++){let x=-10+(i%3)*1.1,z=13+Math.floor(i/3)*.8;box(p,.9,.65,.65,['#6d8b8d','#9b7980','#ad9575'][i%3],x,.4,z);box(p,.1,.68,.67,G,x,.4,z);torus(p,.16,.04,G,x,.79,z).rotation.x=Math.PI/2;}
 for(let side of [-1,1]){const x=side*11.8,z=11.6;cylinder(p,.65,.5,1.2,'#8b7963',x,.6,z,12);for(let k=0;k<9;k++){const a=k*2.4;line(p,[[x,1,z],[x+Math.sin(a)*.5,2.3,z+Math.cos(a)*.5]],'#597e6d',.035);let leaf=sphere(p,.28,k%2?'#759382':'#547b69',x+Math.sin(a)*.6,2.2+k*.055,z+Math.cos(a)*.6);leaf.scale.set(.6,1.8,.4);}}
 for(let i=0;i<9;i++){const x=(i%3-1)*8,y=4+Math.floor(i/3)*4;for(let s of [-1,1])box(p,.12,2.55,.4,G,x+s*1.85,y,-15.9);box(p,3.85,.14,.45,G,x,y+1.27,-15.9);box(p,3.85,.14,.45,G,x,y-1.27,-15.9);sphere(p,.09,G,x+1.2,y-.4,-15.5);}
}

const crooked={id:'parcel-11',title:'蝋の川が眠る傾斜工房',description:'曲がった外壁の内側を、暖色の蝋の水路が一周する。職人は冷却板と重力で螺旋の灯芯を包み込む。',W:26,D:32,H:12,signature:'傾斜梁の下に蛇行する蝋槽と、冷却棚へ分岐する銅の樋',
 build(c){const p=c.root;floor(c,'#594035');entrance(c,'#5c4240');wall(c,-13,0,32,12,Math.PI/2,'#544545');wall(c,13,0,32,12,Math.PI/2,'#423f51');wall(c,0,-16,26,12,0,'#654f40');
  for(let i=0;i<9;i++){const z=-14+i*3.5;let b=box(p,26,.38,.45,'#352f34',0,10.3+(i%3)*.43,z);b.rotation.z=.035*Math.sin(i);lamp(p,(i%2?1:-1)*6,9.6,z,'#ffc98a');}
  for(let i=0;i<22;i++){const z=-14+i*1.25;box(p,.07,.025,28,'#a58056',-11+i,0,z*.02);}
  const vat=group(p,-6,0,-7);cylinder(vat,2.8,2.4,2.5,'#a57450',0,1.25,0,20);cylinder(vat,2.5,2.5,.08,'#e1ab64',0,2.56,0,28,.25);torus(vat,2.7,.13,G,0,2.6,0).rotation.x=Math.PI/2;c.solid(-6,-7,2.8);
  const stir=group(vat,0,3,0);stir.userData.dynamic=true;rod(stir,[-2,-.4,0],[2,-.4,0],.09,'#47382e');rod(stir,[0,-.5,0],[0,2.8,0],.12,G);c.animated.push(t=>stir.rotation.y=t*.24);
  const pts=[[-6,2.7,-4],[-8,2.4,-1],[-6,1.9,2],[-9,1.5,5],[-6,1.1,8]];line(p,pts,G,.35);line(p,pts.map(([x,y,z])=>[x,y+.13,z]),'#dfaa68',.23,.15);
  for(let i=0;i<7;i++){let x=6+(i%2)*3,z=-11+Math.floor(i/2)*5;box(p,2.2,.2,2.5,'#383d4a',x,1.5,z);for(let k=0;k<4;k++){const h=.7+(i+k)%3*.45;cylinder(p,.22,.27,h,['#e5b890','#b3d2c3','#cb8f9b'][i%3],x+(k%2-.5)*.8,1.6+h/2,z+(Math.floor(k/2)-.5)*.8,10);sphere(p,.07,'#ffe7ad',x+(k%2-.5)*.8,1.67+h,z+(Math.floor(k/2)-.5)*.8,.8);}c.solid(x,z,1.6);}
  for(let i=0;i<10;i++){const x=-10+i*2.2;let o=cylinder(p,.16,.3,3+(i%4)*.4,'#d7b38b',x,2,-15.3,7);o.rotation.z=.07*Math.sin(i);}
  refineCrooked(c);title(c);c.station('傾斜樋と冷却板','蝋を溢れさせず、螺旋の灯芯へ流す。',-3.8,-3,true);display(c,'冬至の曲がり蝋燭','温度差でゆっくり曲がる芯を、銅樋の流れで包んだ、この工房だけの灯り。',5,8);display(c,'冷却棚の七段階','透明な薄皮から深い琥珀まで、冷える速さで蝋の表情が変わる。',5,-9);
 },experience:{id:'parcel-11-experience',title:'蝋の螺旋水路',rules:'傾きで蝋を左右に導き、冷却で速さを調整。水路から溢れず8滴を灯芯へ届ける。',mechanic:'流体粒子を重力方向と冷却抵抗で連続誘導',audit:audit('8滴を下端の灯芯へ送る','傾斜・冷却スライダー','流体位置・冷え・供給滴数','水路から外れると蝋を失う','位置だけでなく流速と冷却を同時制御'),start(api){
 const {canvas,ctx:q,point}=api.canvas();let round=0,drop=null,aim=330,cool=false,lost=0,flash=0;const center=y=>330+Math.sin(y/(65+round*10)+round*.3)*75;
 function launch(){drop={x:center(20),y:20};aim=drop.x;}api.button('蝋を流す',()=>{if(!drop)launch();});api.button('左へ傾ける',()=>aim=Math.max(200,aim-35));api.button('右へ傾ける',()=>aim=Math.min(460,aim+35));const cold=api.button('冷却',()=>{cool=!cool;});api.listen(canvas,'pointerdown',e=>{aim=point(e).x;canvas.setPointerCapture?.(e.pointerId);});api.listen(canvas,'pointermove',e=>{if(e.buttons)aim=point(e).x;});api.loop(dt=>{canvasBase(q);q.lineWidth=76;q.strokeStyle='#5a7d7e';q.beginPath();for(let y=20;y<=315;y+=3)y===20?q.moveTo(center(y),y):q.lineTo(center(y),y);q.stroke();q.lineWidth=56;q.strokeStyle=cool?'#3a6879':'#203a40';q.stroke();if(drop){drop.x+=Math.max(-145,Math.min(145,(aim-drop.x)*5))*dt;drop.y+=(cool?42:90)*dt;disk(q,drop.x,drop.y,10,'#f4cd88');if(Math.abs(drop.x-center(drop.y))>28){drop=null;lost++;flash=.6;api.status('こぼれた場所から、傾きを見直そう。');}else if(drop.y>=310){round++;drop=null;api.tone(330+round*100,.2,'triangle',.05);if(round===3){api.finish(Math.max(40,100-lost*10),'三層の蝋で、螺旋の灯りができました。');return;}}}flash=Math.max(0,flash-dt);for(let i=0;i<3;i++){q.fillStyle=i<round?'#e5c18d':'#385361';q.fillRect(80,275-i*45,65,40);}text(q,'蝋燭',112,330);text(q,round+' / 3',112,90);text(q,cool?'❄':'☀',545,175,cool?'#a0dbe4':'#d9b47e',38);if(flash)text(q,'↻',330,180,'#e5a098',44);});
}}
};

const sewing={id:'parcel-12',title:'一本の糸でつながる仕立て回廊',description:'反物の壁が湾曲して裁断台を囲み、天井には縫い目を拡大した橋が渡る。一続きの針路で祝祭衣装を仕上げる工房。',W:30,D:30,H:11,signature:'曲面反物の帯・斜行裁断台・巨大針の吊り梁による三角の仕事場',
 build(c){const p=c.root;floor(c,'#5d4c59');entrance(c,'#615068');wall(c,-15,0,30,11,Math.PI/2,'#443d52');wall(c,15,0,30,11,Math.PI/2,'#685567');wall(c,0,-15,30,11,0,'#534657');
  for(let i=0;i<14;i++){const x=-13+i*2;box(p,.15,.035,28,'#b2a2a0',x,.03,0);box(p,28,.04,.1,'#8c7e8e',0,.04,-13+i*2);}
  for(let i=0;i<8;i++){let z=-12+i*3.4;line(p,[[-14,8,z],[-7,9.6,z+.5],[0,10.5,z],[8,8.8,z-.5],[14,9.6,z]],'#d4b5a3',.09);for(let x of [-9,9])lamp(p,x,8.5,z,'#ead2b7');}
  let cutting=group(p,-7,0,-3,.22);box(cutting,7,.22,10,'#a58066',0,1.7,0);box(cutting,6.7,.04,9.7,'#446b68',0,1.84,0);for(let i=-3;i<=3;i++)box(cutting,.035,.02,9.7,'#b9c3a3',i,1.87,0);for(let i=-4;i<=4;i++)box(cutting,6.7,.02,.035,'#b9c3a3',0,1.88,i);for(let x of [-3,3])for(let z of [-4.5,4.5])box(cutting,.25,1.7,.25,'#393943',x,.8,z);c.solid(-7,-3,4.3);
  const scissors=group(cutting,0,2,0);scissors.userData.dynamic=true;for(let s of [-1,1]){torus(scissors,.45,.09,G,s*.6,0,1.2).rotation.x=Math.PI/2;rod(scissors,[s*.6,0,1],[0,0,-.2],.08,G);rod(scissors,[0,0,-.2],[-s*.5,0,-1.6],.09,'#b8c6c5');}c.animated.push(t=>scissors.rotation.y=Math.sin(t*.35)*.12);
  for(let j=0;j<7;j++){let x=7+Math.sin(j*.8)*2.7,z=-11+j*3.3;const color=['#a97188','#6f9b91','#b69b70','#687fa0'][j%4];cylinder(p,.65,.65,7,color,x,3.5,z,14);cylinder(p,.75,.75,.18,G,x,7,z,14);c.solid(x,z,.8);for(let k=0;k<4;k++)torus(p,.66,.035,'#cfb69a',x,1+k*1.6,z).rotation.x=Math.PI/2;}
  for(let i=0;i<18;i++){let x=-12+(i%9)*3,z=-14.5;box(p,2.5,.45,.7,['#b78b91','#71968f','#8e7e9c'][i%3],x,1+Math.floor(i/9)*.55,z);}
  refineSewing(c);title(c);c.station('星襟の一筆縫い','同じ縫い目を重ねず、針を抜かずに全ての辺を縫う。',-2.8,3,true);display(c,'斜め裁断の星型布','布目に対して斜めに取ったパーツは、ロボットの関節にも沿って柔らかく曲がる。',-11,5);display(c,'七反の風の壁','反物を巻いた柱そのものが、裁断の静けさを守る吸音壁になっている。',5,-8);
 },experience:{id:'parcel-12-experience',title:'星襟の一筆ステッチ',rules:'金の針穴から開始。隣の穴をタップして、すべての縫い目を一度だけ通る。途中で糸は切れません。',mechanic:'辺を消費する一筆書きグラフの経路構築',audit:audit('11辺を一度ずつ縫って始点へ戻る','隣接針穴をタップ','現在穴・使用済み辺・糸の経路','通れない辺では縫えず、袋小路は解き直す','反射折り紙や記憶ゲームではなくEuler閉路'),start(a){const {canvas,ctx,point}=a.canvas();const pts=[[330,48],[480,110],[480,250],[330,310],[180,250],[180,110],[330,180]],edges=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[0,6],[6,2],[2,4],[4,6],[6,0]];/* Two parallel 0-6 seams are offset and intentionally sewn separately. */let used=new Set(),route=[0],now=0,history=[];const reset=()=>{used.clear();route=[0];now=0;history=[];a.status('外周と内側の縫い目を一本の糸で。');};a.button('一針戻す',()=>{if(history.length){used.delete(history.pop());route.pop();now=route.at(-1);}});a.button('糸をほどく',reset);reset();a.listen(canvas,'pointerdown',e=>{const p=point(e),n=pts.findIndex(q=>Math.hypot(q[0]-p.x,q[1]-p.y)<29);if(n<0)return;const edge=edges.findIndex((v,i)=>!used.has(i)&&((v[0]===now&&v[1]===n)||(v[1]===now&&v[0]===n)));if(edge<0){a.status('その穴へ未使用の縫い目がありません。');return;}used.add(edge);history.push(edge);a.tone(260+used.size*18,.08,'triangle',.03);now=n;route.push(n);a.status(`${used.size}/${edges.length} 本を縫いました。`);if(used.size===edges.length)a.finish(100,'一続きの糸で星襟を縫い上げました。');});a.loop(()=>{canvasBase(ctx);edges.forEach(([u,v],i)=>{ctx.strokeStyle=used.has(i)?'#dc9fb8':'#59737a';ctx.lineWidth=used.has(i)?6:3;ctx.beginPath();let offset=i===10?16:0;ctx.moveTo(pts[u][0]+offset,pts[u][1]);ctx.lineTo(pts[v][0]+offset,pts[v][1]);ctx.stroke();});pts.forEach(([x,y],i)=>{disk(ctx,x,y,22,i===now?'#d8b374':edges.some(([u,v],j)=>!used.has(j)&&((u===now&&v===i)||(v===now&&u===i)))?'#69a993':'#294b56');text(ctx,String(i+1),x,y+6,i===now?'#102a36':PAPER);});});}}
};

const brass={id:'parcel-13',title:'歯数が響くロボット組立聖堂',description:'片側に機械の巨大な背骨、反対側にばらしたロボットの部品棚。頭上の駆動軸から、歯数の違う車輪へ動力が渡る。',W:32,D:34,H:15,signature:'高い片流れ鋸歯梁と多段歯車壁、独立したロボット整備ドック',
 build(c){const p=c.root;floor(c,'#4b5055');entrance(c,'#42535d');wall(c,-16,0,34,15,Math.PI/2,'#354953');wall(c,16,0,34,15,Math.PI/2,'#5a4a40');wall(c,0,-17,32,15,0,'#3b4d55');
  for(let z=-15;z<17;z+=5){line(p,[[-16,12,z],[-5,14.6,z],[0,11.4,z],[8,13.7,z],[16,11,z]],'#99a5a1',.22);box(p,31,.12,.55,'#253842',0,11,z);lamp(p,-5,11,z);lamp(p,8,10,z);}
  for(let i=0;i<12;i++)box(p,2,.025,.18,'#bd995a',-13+i*2.35,.02,12);for(let z=-14;z<9;z+=3)for(let x of [-3,3]){let s=box(p,.6,.03,.25,'#ad965e',x,.04,z);s.rotation.y=.7;}
  for(let i=0;i<9;i++){let x=-13+(i%3)*3.2,y=2.5+Math.floor(i/3)*3.2;const g=gear(p,x,y,-15.4,1.3+(i%2)*.28,i%2?'#8eaaa9':G,12+i%3*4);g.userData.dynamic=true;c.animated.push(t=>g.rotation.z=t*(i%2?-.23:.3));}
  for(let i=0;i<4;i++){const z=-10+i*6,x=8;const dock=group(p,x,0,z);box(dock,4,.3,4,'#233a44',0,.15,0);for(let s of [-1,1]){box(dock,.3,5,.3,'#9f8768',s*1.8,2.5,0);line(dock,[[s*1.8,4.5,0],[s*.8,3.5,0],[s*.8,2.7,.5]],'#9eb5af',.2);}box(dock,1.7,2,1.2,['#7a8c9f','#ba806b','#789c83','#b5a078'][i],0,2,0);sphere(dock,.75,'#c7b99b',0,3.8,0);box(dock,1.1,.4,.1,INK,0,3.9,.7);for(let s of [-1,1])sphere(dock,.14,'#9de4df',s*.3,3.9,.8,.8);c.solid(x,z,2.3);}
  for(let i=0;i<15;i++){let z=-13+i*1.8;box(p,2,.18,1.3,'#53616a',-13,1.1,z);gear(p,-13,1.55,z,.4,G,8);}
  refineBrass(c);title(c);c.station('動力比の接続盤','歯数と噛み合う回数で、出力軸を指定の速さへ導く。',-3.6,-10,true);display(c,'四つの整備ドック','目、肩、指先、脚。部品ごとに異なる減速比で、動きを滑らかにしている。',5,4);display(c,'九輪の動力壁','大きい歯車はゆっくり、小さい歯車は速く。同じ力を別の仕事へ変える金属の連鎖。',-9,-11);
 },experience:{id:'parcel-13-experience',title:'真鍮の変速列',rules:'3つの軸に歯車を選び、入力120rpmから出力40rpm・時計回りを作る。中間軸には同軸の2輪を付けられます。',mechanic:'複合歯車列の歯数比と回転符号の組合せ',audit:audit('120rpmから時計回り40rpmを得る','歯数ボタンと中間反転を操作','入力/中間複合歯数と出力速度','比が違うと出力速度と誤差が表示','複合歯車比と回転方向を同時設計'),start(api){
 const {canvas,ctx:q,point}=api.canvas();const choices=[10,20,30,40,60],teeth=[20,20,20,40],xs=[105,260,330,510];let idler=false,hold=0;const change=i=>{teeth[i]=choices[(choices.indexOf(teeth[i])+1)%choices.length];api.tone(130+teeth[i]*3,.08,'triangle',.03);};for(let i=0;i<4;i++)api.button(['入力輪','中間・受け輪','中間・送り輪','出力輪'][i],()=>change(i));api.button('中継輪',()=>{idler=!idler;});api.listen(canvas,'pointerdown',e=>{const p=point(e);let i=xs.reduce((best,x,j)=>Math.abs(p.x-x)<Math.abs(p.x-xs[best])?j:best,0);if(Math.abs(p.x-xs[i])<48&&Math.abs(p.y-170)<90)change(i);});api.loop((dt,t)=>{canvasBase(q);const rpm=120*teeth[0]/teeth[1]*teeth[2]/teeth[3],ok=Math.abs(rpm-40)<.1&&!idler;hold=ok?hold+dt:0;const rates=[120,-120*teeth[0]/teeth[1],-120*teeth[0]/teeth[1],rpm*(idler?-1:1)];q.strokeStyle='#8b9fa1';q.lineWidth=5;q.beginPath();q.moveTo(260,170);q.lineTo(330,170);q.stroke();for(let i=0;i<4;i++){const r=22+teeth[i]*.48;q.save();q.translate(xs[i],170);q.rotate(t*rates[i]*Math.PI/30*.18);disk(q,0,0,r,i===3&&ok?'#a4d2a4':'#b49562');for(let k=0;k<teeth[i];k++){q.save();q.rotate(k*Math.PI*2/teeth[i]);q.fillStyle='#e6c58a';q.fillRect(-2,r-3,4,8);q.restore();}q.strokeStyle='#243e49';q.lineWidth=4;q.beginPath();q.moveTo(0,0);q.lineTo(0,-r+8);q.stroke();q.restore();text(q,teeth[i]+' 歯',xs[i],270);}if(idler)disk(q,420,170,22,'#85b6b6');text(q,'120 rpm',105,65);text(q,'40 rpm ↻',510,65,ok?'#9ce0af':'#f1d48e',24);q.strokeStyle='#7ba3a0';q.lineWidth=3;q.beginPath();q.arc(510,170,66,-Math.PI/2,t*40*Math.PI/30*.18-Math.PI/2);q.stroke();text(q,rpm.toFixed(0)+' rpm '+(idler?'↺':'↻'),510,320);if(hold>1)api.finish(100,'歯車の動きがそろい、配送機が回り始めました。');});
}}
};

const hat={id:'parcel-14',title:'風を採寸する帽子の円形サロン',description:'巨大なつばが天井をつくり、帽子の柱が半円を描く。羽根の重心と風圧を測って、街の乗り物にも飛ばされない帽子を仕立てる。',W:28,D:28,H:13,signature:'吊られた巨大つばの放射天井と半円の帽子塔、横風実験台',
 build(c){const p=c.root;floor(c,'#6a4453');entrance(c,'#573b50');wall(c,-14,0,28,13,Math.PI/2,'#4a4357');wall(c,14,0,28,13,Math.PI/2,'#594450');wall(c,0,-14,28,13,0,'#4f3c4b');
  for(let r of [3,6,9,12]){let o=torus(p,r,.055,G,0,.04,-1);o.rotation.x=Math.PI/2;}cylinder(p,10.5,10.5,.32,'#373d4e',0,11.2,-1,48);cylinder(p,4.5,5.5,2.1,'#745268',0,12.3,-1,32);for(let i=0;i<16;i++){const a=i*Math.PI/8;rod(p,[Math.sin(a)*3,11,-1+Math.cos(a)*3],[Math.sin(a)*10,11,-1+Math.cos(a)*10],.045,G);lamp(p,Math.sin(a)*9,10.6,-1+Math.cos(a)*9);}
  for(let i=0;i<9;i++){const a=Math.PI*.15+i*Math.PI*.087,x=Math.cos(a)*10,z=-Math.sin(a)*10;const g=group(p,x,0,z);cylinder(g,.55,.85,2,'#bda881',0,1,0,12);sphere(g,.6,PAPER,0,2.5,0);cylinder(g,1.4,1.4,.14,['#496d70','#9b6674','#a17a56'][i%3],0,3,0,24);cylinder(g,.65,.9,1.3+i%3*.3,['#506a7e','#97607a','#577667'][i%3],0,3.7,0,16);const feather=group(g,.65,4.1,0);for(let k=0;k<6;k++){let leaf=sphere(feather,.22,G,k*.13,k*.25,0);leaf.scale.set(.5,1.4,.2);}c.solid(x,z,1.1);}
  let bench=group(p,7,0,6);box(bench,6,.22,3,'#a37f69',0,1.7,0);for(let side of [-1,1])box(bench,.2,1.7,2.8,'#3a3d4b',side*2.7,.8,0);const rig=group(bench,0,2,0);rig.userData.dynamic=true;cylinder(rig,1.3,1.3,.12,'#4c7278',0,.2,0,24);cylinder(rig,.6,.7,1.1,'#4c7278',0,.8,0,16);for(let i=0;i<5;i++)sphere(rig,.17,G,.65+i*.1,1+i*.2,0).scale.set(.6,1.5,.3);c.animated.push(t=>rig.rotation.z=Math.sin(t*.9)*.16);c.solid(7,6,2.9);
  for(let i=0;i<8;i++){const z=-10+i*2.6;box(p,1.5,.55,1.5,'#96765e',-12,.3,z);cylinder(p,.55,.55,.13,G,-12,.65,z,16);}
  refineHat(c);title(c);c.station('風圧の帽子台','重りの位置と羽の角度で、突風の中でも帽子を水平に保つ。',3.7,6,true);display(c,'九人の注文帽','背丈ではなく、乗り物の最高速度で分類された帽子たち。',-5,-6);display(c,'頭上の大つば','放射状の補強リブは、強風でつばが裏返るのを防ぐ実寸模型。',-8,5);
 },experience:{id:'parcel-14-experience',title:'風見帽の重心試験',rules:'重りの位置と羽の角度を調整。変わる風の中で傾きを±5°以内に8秒保つ。',mechanic:'風圧トルクと偏心錘の動的釣合い',audit:audit('傾斜5度以内を累計8秒','錘位置と羽角度の2スライダー','風圧・角度・角速度・安定時間','大きな傾きで安定時間が減る','水の浮力や荷物重量でなく時間変動する空力モーメント'),start(a){const {canvas,ctx,point}=a.canvas();let weight=70,feather=45,angle=.25,velocity=0,stable=0,time=0,touched=false;const adjust=(kind,value)=>{const old=kind==='weight'?weight:feather;if(Math.abs(old-value)<.01)return;if(!touched)stable=0;touched=true;if(kind==='weight')weight=value;else feather=value;}; a.listen(canvas,'pointerdown',e=>{const p=point(e);if(p.y>190)adjust('weight',clamp((p.x-330)/1.1,-100,100));else adjust('feather',clamp((p.x-330)/2,-60,60));canvas.setPointerCapture?.(e.pointerId);});a.listen(canvas,'pointermove',e=>{if(!e.buttons)return;const p=point(e);if(p.y>190)adjust('weight',clamp((p.x-330)/1.1,-100,100));else adjust('feather',clamp((p.x-330)/2,-60,60));});a.status('金の水平線とつばを重ねます。羽を寝かせるほど風を逃がせます。');a.loop((dt,t)=>{time+=dt;const wind=Math.sin(time*.55)*.4+.6,torque=wind*Math.sin(feather*Math.PI/180)*2+weight*.008+Math.sin(time*.8)*.45-angle*3;velocity+=(torque-velocity*3)*dt;angle=clamp(angle+velocity*dt,-.65,.65);if(touched&&Math.abs(angle)<.087)stable+=dt;else stable=0;canvasBase(ctx);ctx.strokeStyle=G;ctx.beginPath();ctx.moveTo(110,230);ctx.lineTo(550,230);ctx.stroke();ctx.save();ctx.translate(330,230);ctx.rotate(angle);ctx.fillStyle='#687e9d';ctx.fillRect(-145,-10,290,20);ctx.fillRect(-65,-100,130,90);disk(ctx,weight*1.1,-15,11,'#d8b374');ctx.translate(70,-95);ctx.rotate(feather*Math.PI/180);ctx.fillStyle='#d7a4b8';ctx.beginPath();ctx.ellipse(0,-42,12,58,0,0,Math.PI*2);ctx.fill();ctx.restore();for(let i=0;i<4;i++){const x=((time*65+i*140)%760)-50;text(ctx,Math.sin(time*.8)>0?'››':'‹‹',x,75+i*22,'#91cbc6',28);}text(ctx,`傾き ${(angle*180/Math.PI).toFixed(1)}°　安定 ${stable.toFixed(1)} / 4秒`,330,330);if(stable>=4&&touched)a.finish(100,'');});}}
};

const sky={id:'parcel-15',title:'光の焦点を鍛える鏡面工房',description:'天文台ではなく、望遠鏡の鏡そのものを研磨する工場。斜めの光線梁と巨大鏡、長い光学ベンチが夜空を室内へ引き寄せる。',W:26,D:38,H:14,signature:'長軸光学ベンチと傾斜した巨大凹面鏡、放射状の細い光天井',
 build(c){const p=c.root;floor(c,'#364c61');entrance(c,'#374658');wall(c,-13,0,38,14,Math.PI/2,'#293e50');wall(c,13,0,38,14,Math.PI/2,'#33445d');wall(c,0,-19,26,14,0,'#25374c');
  for(let z=-17;z<18;z+=2)box(p,25,.035,.08,'#587e90',0,.03,z);for(let x of [-10,-5,5,10])line(p,[[x,13,17],[x*.4,13,-4],[0,12,-17]],'#88acb6',.08,.15);
  const mirror=group(p,-6,5,-13,.25);cylinder(mirror,4,4,.3,'#aac7ce',0,0,0,48,.08).rotation.x=Math.PI/2;torus(mirror,4.1,.2,G);for(let i=0;i<12;i++){const a=i*Math.PI/6;sphere(mirror,.14,G,Math.sin(a)*4.1,Math.cos(a)*4.1,.3);}c.solid(-6,-13,3.4);
  const bench=group(p,6,0,0);box(bench,3.4,.3,26,'#546c79',0,1.9,0);for(let z of [-12,-6,0,6,12]){box(bench,3.6,.25,1,'#aab9ad',0,2.1,z);box(bench,.45,2,.45,'#9f8866',0,3.1,z);torus(bench,1.2,.11,G,0,4.5,z);cylinder(bench,1.1,1.1,.07,'#82a8b4',0,4.5,z,32,.1).rotation.x=Math.PI/2;c.solid(6,z,1.9);}
  let ray=group(p,6,4.5,0);ray.userData.dynamic=true;for(let i=0;i<5;i++)line(ray,[[(i-2)*.35,0,12],[(i-2)*.2,0,0],[0,0,-12]],'#b9e2d9',.025,.5);c.animated.push(t=>ray.scale.x=.7+Math.sin(t*.6)*.3);
  for(let j=0;j<7;j++){const z=-11+j*4;box(p,1.5,.18,2.8,'#55616a',-11,1.1,z);sphere(p,.46,'#b3c6c6',-11,1.7,z);for(let i=0;i<4;i++)cylinder(p,.12,.17,.7,'#c59e72',-11.5+i*.34,1.6,z+.7,8);}
  refineSky(c);title(c);c.station('曲率と焦点の光学ベンチ','鏡の曲率を変え、光の集まる位置へ受光板を置く。',3.5,4,true);display(c,'冬空を磨く六層鏡','街の星明かりを集める面は、薄い研磨を重ねて少しずつ曲率を整えた。',-4,-8);display(c,'五枚の試験レンズ','同じ光でも、レンズを通るたびに進む向きが変わる。光路の細線で収束を見比べる。',9,8);
 },experience:{id:'parcel-15-experience',title:'一粒の星を結像する',rules:'鏡の曲率と受光板位置を動かし、焦点を一致させる。星像が小さくなったら撮影。3つの星で成功する。',mechanic:'凹面鏡の焦点と像面位置の連続的マッチング',audit:audit('異なる3つの入射条件で像のぼけを8以下にする','曲率と受光板位置スライダー','焦点距離・像距離・ぼけ径','ぼけている写真は保存されず再調整','角度反射パズルではなく曲率依存の光学結像'),start(a){const {canvas,ctx,point}=a.canvas();let curve=50,screen=50,round=0,object=[800,540,1200],done=0; a.range('鏡の曲率',25,85,50,v=>curve=+v);a.range('受光板の位置',20,100,50,v=>screen=+v);a.listen(canvas,'pointerdown',e=>{const p=point(e);if(p.x<170)curve=clamp(85-p.y/5,25,85);else screen=clamp((p.x-175)/3,20,100);canvas.setPointerCapture?.(e.pointerId);});a.listen(canvas,'pointermove',e=>{if(!e.buttons)return;const p=point(e);if(p.x<170)curve=clamp(85-p.y/5,25,85);else screen=clamp((p.x-175)/3,20,100);});const focal=()=>75+curve*1.8,focus=()=>1/(1/focal()-1/object[round]),actual=()=>100+screen*3;const shot=a.button('星像を撮影',()=>{const blur=Math.abs(focus()-actual());if(blur<8){done++;round++;a.tone(350+done*100,.18,'sine',.04);if(round===3){a.finish(100,'距離の違う三つの星を、一粒の光として結像しました。');return;}a.status(`星像 ${done}/3。次は別の距離から届く光です。`);}else a.status(`像が ${Math.round(blur)} だけぼけています。光の交点へ受光板を。`);});a.loop(()=>{canvasBase(ctx);const f=focus(),at=actual(),mx=75;ctx.strokeStyle='#bdcdd4';ctx.lineWidth=9;ctx.beginPath();ctx.arc(115,175,65+curve*.5,Math.PI*.6,Math.PI*1.4);ctx.stroke();for(let i=-2;i<=2;i++){ctx.strokeStyle='#93d5d1';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(600,175+i*40);ctx.lineTo(mx,175+i*40);ctx.lineTo(mx+f,175);ctx.lineTo(610,175+(610-mx-f)*(-i*40/f));ctx.stroke();}ctx.fillStyle='#e5b87b';ctx.fillRect(mx+at,65,7,220);disk(ctx,mx+at,175,Math.max(3,Math.min(55,Math.abs(f-at)*.65)),'#fff2c6');text(ctx,'凹面鏡',90,315);text(ctx,'受光板',mx+at,315);text(ctx,`撮影 ${done}/3`,520,35);});}}
};

const towers={id:'parcel-16',title:'二つの塔を結ぶ荷物の空中回廊',description:'左は赤い贈り物の塔、右は緑の仕入れ塔。頭上の渡り廊下と滑車で荷物が行き交い、地上の広い梱包広場から全体を見渡せる。',W:34,D:32,H:16,signature:'赤緑の二重塔・頭上連絡橋・対向する昇降籠と中央の開放広場',
 build(c){const p=c.root;floor(c,'#53434b');entrance(c,'#51404b');wall(c,-17,0,32,16,Math.PI/2,'#654456');wall(c,17,0,32,16,Math.PI/2,'#3d605f');wall(c,0,-16,34,16,0,'#3e4753');
  for(let side of [-1,1]){const x=side*10;for(let z of [-10,6]){for(let sx of [-3,3])box(p,.42,14,.42,G,x+sx,7,z);for(let y of [3,7,11,14])box(p,6.5,.22,5,'#4e6270',x,y,z);for(let i=0;i<12;i++){let yy=3+Math.floor(i/4)*4,xx=x+(i%4-1.5)*1.3;box(p,1,.8,1,['#b8757c','#739a83','#be9e66'][i%3],xx,yy+.6,z);box(p,.12,.85,1.02,G,xx,yy+.6,z);}c.solid(x,z,3.6);}line(p,[[x-3,14,-10],[x,15.6,-10],[x+3,14,-10]],G,.16);}
  box(p,20,.35,3,'#8b725b',0,10.4,-9);for(let z of [-10.5,-7.5]){box(p,20,.15,.12,G,0,12,z);for(let x=-9;x<=9;x+=1)box(p,.09,1.5,.09,G,x,11.2,z);}
  const rig=group(p,0,13,2);for(let x of [-10,10])torus(rig,.8,.18,G,x,0,0);line(rig,[[-10,0,0],[0,.5,0],[10,0,0]],PAPER,.06);
  for(let side of [-1,1]){const basket=group(p,side*10,4,2);basket.userData.dynamic=true;box(basket,3,.18,2.4,'#9c755b',0,0,0);for(let x of [-1.5,1.5])for(let z of [-1.2,1.2])box(basket,.1,1.5,.1,G,x,.75,z);for(let y of [.5,1.4]){box(basket,3,.12,2.4,'#b8966c',0,y,0);}line(p,[[side*10,13,2],[side*10,2,2]],PAPER,.05);c.animated.push(t=>basket.position.y=5+side*Math.sin(t*.35)*2);}
  for(let i=0;i<18;i++){let a=i*Math.PI/9;box(p,.12,.04,1.5,G,Math.sin(a)*5,.04,4+Math.cos(a)*5).rotation.y=a;}
  refineTowers(c);title(c);c.station('二塔の配送滑車','荷の重量と取り付け位置で両方の籠を釣り合わせる。',3,3,true);display(c,'上空のリボン橋','買い物客ではなく包装材の専用通路。リボンが空中の橋を渡り、二つの塔を一つの店にする。',-5,-7);display(c,'逆向きの二つの籠','一方の荷が降りる力で、もう片方の荷を持ち上げる。追加の動力を使わない配送機。',6,8);
 },experience:{id:'parcel-16-experience',title:'二塔のリボン滑車',rules:'4つの荷物を左右の籠へ置き、滑車の支点も調整。両塔のトルクを等しくして配送してください。',mechanic:'離散荷物割当と滑車腕長の積による荷重釣合い',audit:audit('荷物4個を全配置し左右トルク差1以下','荷物ごとの左/右移動と支点選択','左右重量・腕長・傾き','釣合わないと籠が傾き配送できない','帽子の動的風圧と異なり離散荷重と機械的倍率'),start(api){
 const {canvas,ctx:q,point}=api.canvas(),weights=[2,3,5,6];let sides=[0,0,0,0],arm=4,drag=-1,hold=0;const positions=()=>{const l=weights.reduce((n,w,i)=>n+(sides[i]===-1?w:0),0),r=weights.reduce((n,w,i)=>n+(sides[i]===1?w:0),0),angle=Math.max(-.3,Math.min(.3,(l*arm-r*(8-arm))*.018)),pivot=150+arm*45;return weights.map((_,i)=>{if(!sides[i])return{x:190+i*90,y:325};const n=sides.slice(0,i).filter(v=>v===sides[i]).length,x=(sides[i]<0?150:510)-pivot+(n%2-.5)*48,y=103-Math.floor(n/2)*38;return{x:pivot+Math.cos(angle)*x-Math.sin(angle)*y,y:115+Math.sin(angle)*x+Math.cos(angle)*y};});};for(let i=0;i<4;i++)api.button(weights[i]+' kg',()=>{sides[i]=sides[i]===0?-1:sides[i]===-1?1:0;});api.button('支点を左へ',()=>arm=Math.max(2,arm-.25));api.button('支点を右へ',()=>arm=Math.min(6,arm+.25));api.listen(canvas,'pointerdown',e=>{const p=point(e);if(Math.hypot(p.x-(150+arm*45),p.y-115)<48)drag=4;else{const nearest=positions().map((v,i)=>({i,d:Math.hypot(p.x-v.x,p.y-v.y)})).sort((a,b)=>a.d-b.d)[0];drag=nearest.d<43?nearest.i:-1;}canvas.setPointerCapture?.(e.pointerId);});api.listen(canvas,'pointermove',e=>{if(drag===4)arm=Math.max(2,Math.min(6,(point(e).x-150)/45));});api.listen(canvas,'pointerup',e=>{if(drag>=0&&drag<4){const p=point(e);sides[drag]=p.y<290?(p.x<330?-1:1):0;}drag=-1;});api.listen(canvas,'pointercancel',()=>drag=-1);api.loop(dt=>{const l=weights.reduce((n,w,i)=>n+(sides[i]===-1?w:0),0),r=weights.reduce((n,w,i)=>n+(sides[i]===1?w:0),0),delta=l*arm-r*(8-arm),ok=sides.every(Boolean)&&Math.abs(delta)<1;hold=ok?hold+dt:0;canvasBase(q);const px=150+arm*45,angle=Math.max(-.3,Math.min(.3,delta*.018));q.strokeStyle='#698b8c';q.setLineDash([5,5]);q.beginPath();q.moveTo(100,115);q.lineTo(560,115);q.stroke();q.setLineDash([]);q.save();q.translate(px,115);q.rotate(angle);q.strokeStyle=ok?'#a3d6a8':'#e4bc7e';q.lineWidth=7;q.beginPath();q.moveTo(150-px,0);q.lineTo(510-px,0);q.stroke();for(const x of [150,510]){q.lineWidth=2;q.beginPath();q.moveTo(x-px,0);q.lineTo(x-px,125);q.stroke();q.fillStyle=x===150?'#9d6e7d':'#679c8d';q.fillRect(x-px-65,125,130,30);}q.restore();disk(q,px,115,17,'#f4d497');for(let i=0;i<4;i++){const {x,y}=positions()[i];q.fillStyle='#c9a671';q.fillRect(x-17,y-19,34,34);text(q,String(weights[i]),x,y+5,INK);}text(q,'支点',px,75);if(hold>.7)api.finish(100,'荷物が釣り合い、二塔へ同時に届きました。');});
}}
};

const ship={id:'parcel-17',title:'乾いた船底の潮位ホテル',description:'船底を反転させた丸い肋骨と、客室の丸窓が続くロビー。ガラスの床標本の下では、左右のバラスト水が船の姿勢を支えている。',W:32,D:36,H:14,signature:'船殻断面の連続肋骨・片舷客室列・左右水槽の透明模型',
 build(c){const p=c.root;floor(c,'#71543e');entrance(c,'#3e5562');wall(c,-16,0,36,14,Math.PI/2,'#35545f');wall(c,16,0,36,14,Math.PI/2,'#604e48');wall(c,0,-18,32,14,0,'#374b58');
  for(let z=-15;z<17;z+=4){line(p,[[-15,1,z],[-14,6,z],[-9,11.8,z],[0,13.7,z],[9,11.8,z],[14,6,z],[15,1,z]],'#b49465',.26);lamp(p,0,12,z,'#efcc92');}
  for(let x=-14;x<16;x+=.8)box(p,.045,.035,35,'#3f3934',x,.03,0);
  for(let i=0;i<6;i++){const z=-13+i*5;box(p,.25,6,3.8,'#80604e',-14.7,3,z);const port=torus(p,1.1,.17,G,-14.45,3.7,z);port.rotation.y=Math.PI/2;cylinder(p,1,1,.08,'#618d9d',-14.4,3.7,z,32,.12).rotation.z=Math.PI/2;label(p,'CABIN '+(i+1),-13.8,1.4,z,{size:.5,bg:'#334d58'}).rotation.y=Math.PI/2;}
  const hull=group(p,7,0,-4);box(hull,6,.35,17,'#3d514e',0,.6,0);for(let side of [-1,1]){box(hull,1.9,1.8,13,'#467f8b',side*1.8,1.6,0);box(hull,2,.12,13.2,G,side*1.8,2.6,0);for(let j=0;j<8;j++)torus(hull,.23,.07,G,side*1.8,2.8,-5.5+j*1.6).rotation.x=Math.PI/2;}const boat=group(hull,0,3.5,0);boat.userData.dynamic=true;box(boat,3,.55,8,'#815949',0,0,0);box(boat,2.2,1.2,2,'#d8c0a1',0,.8,1);cylinder(boat,.1,.1,4,G,0,2,-1,8);c.animated.push(t=>boat.rotation.z=Math.sin(t*.5)*.1);c.solid(7,-4,4.2);
  for(let i=0;i<9;i++){const x=-11+i*2.5;torus(p,.6,.13,i%2?'#b57671':'#cbb58d',x,3,-17.4);line(p,[[x,3.7,-17.4],[x,6,-17.4]],G,.035);}
  refineShip(c);title(c);c.station('左右バラストの水槽','水を移し、波を受けても傾かない船を作る。',3.8,3,true);display(c,'乾いた船底の肋骨','本来は船の中に隠れる骨格を、宿の天井として表に出した。大きな船の内側を歩く。',-8,7);display(c,'丸窓客室の気圧記録','丸窓の縁に刻まれた目盛りは、航海ごとに変わった空と海の圧力の記録。',-11,-8);
 },experience:{id:'parcel-17-experience',title:'船底のバラスト航海',rules:'左右のポンプで水を移動。積荷が移る3回の波を越え、傾きを小さく保って15秒航行する。',mechanic:'液体バラストの移送量を蓄積して船体の静的/動的復元力を調整',audit:audit('15秒の航行で姿勢安定率75%以上','左/右ポンプの押下と停止','タンク水位・偏心貨物・船体角度','大傾斜の時間が安定率を下げる','単純釣合いでなく流量を積分する移送ポンプと変動積荷'),start(a){const {ctx}=a.canvas();let water=0,pump=0,time=0,angle=0,stable=0,running=false;const controls=a.panel();a.button('左へ送水',()=>pump=-1,controls);a.button('ポンプ停止',()=>pump=0,controls);a.button('右へ送水',()=>pump=1,controls);a.button('出航',()=>running=true);a.status('船体中央にある小さな錘が動きます。傾いた側と逆へ送水。');a.loop((dt,t)=>{const cargo=time<5?-.6:time<10?.65:-.25;if(running){time+=dt;water=clamp(water+pump*dt*.85,-1,1);angle+=(cargo+water*.9-angle)*Math.min(1,dt*2);if(Math.abs(angle)<.22)stable+=dt;if(time>=15){const quality=Math.round(stable/15*100);a.finish(quality,quality>=75?'三つの積荷変化を越え、客室を水平に保ちました。':`安定率 ${quality}%。ポンプは止めても水位を保ちます。`);return;}}canvasBase(ctx);ctx.fillStyle='#3a7d8f';ctx.fillRect(0,260,660,100);ctx.save();ctx.translate(330,205);ctx.rotate(angle*.35);ctx.fillStyle='#9e7356';ctx.beginPath();ctx.moveTo(-180,0);ctx.lineTo(180,0);ctx.lineTo(135,65);ctx.lineTo(-135,65);ctx.closePath();ctx.fill();for(let side of [-1,1]){ctx.strokeStyle=G;ctx.strokeRect(side*95-45,-90,90,88);ctx.fillStyle='#82c6cc';const fill=45+side*water*35;ctx.fillRect(side*95-42,-fill,84,fill);}disk(ctx,cargo*100,-12,15,'#d5b274');ctx.restore();ctx.strokeStyle='#9bd5ac';ctx.lineWidth=3;ctx.strokeRect(235,185,190,42);text(ctx,'安定 '+Math.round(stable/Math.max(.1,time)*100)+'%',330,70);if(time%5>3.7&&time<10)text(ctx,'積荷が動きます →',330,105,'#f3d18d',20);text(ctx,`航行 ${time.toFixed(1)} / 15秒`,330,35);text(ctx,`左 ${(50-water*40).toFixed(0)}%　右 ${(50+water*40).toFixed(0)}%`,330,325);});}}
};

const helix={id:'parcel-18',title:'螺旋客室をめぐる昇降中庭',description:'二本の螺旋回廊が吹き抜けを巻き、片側を小さな客室カプセルが昇る。受付では到着予定を組み、待ち続ける客をつくらない。',W:28,D:34,H:18,signature:'左右の異径螺旋回廊・高い吹抜け・昇る一つの客室カプセル',
 build(c){const p=c.root;floor(c,'#40586a');entrance(c,'#3d4d61');wall(c,-14,0,34,18,Math.PI/2,'#344b5b');wall(c,14,0,34,18,Math.PI/2,'#555369');wall(c,0,-17,28,18,0,'#354754');
  for(let side of [-1,1]){const cx=side*8,r=side<0?4:3.3,pts=[];for(let i=0;i<=110;i++){const a=i*.13,y=.25+i*.125;pts.push([cx+Math.cos(a)*r,y,-3+Math.sin(a)*r]);}line(p,pts,'#b89b72',.2);line(p,pts.map(([x,y,z])=>[x,y+1.2,z]),'#ddc593',.07);for(let i=0;i<35;i++){const a=i*.42,y=.25+i*.385;let step=box(p,2.3,.12,1.3,'#6e7d86',cx+Math.cos(a)*r,y,-3+Math.sin(a)*r);step.rotation.y=-a;}cylinder(p,.35,.5,17,G,cx,8.5,-3,16);c.solid(cx,-3,4.7);}
  for(let i=0;i<9;i++){let x=(i%3-1)*8,y=4+Math.floor(i/3)*4;box(p,3.5,2.3,.6,'#6c7c84',x,y,-16.2);box(p,2.7,1.5,.1,'#adc6c4',x,y,-15.8,.12);label(p,String(101+i),x,y-.8,-15.7,{size:.35,bg:'#314a54'});}
  const cage=group(p,9,2,6);cage.userData.dynamic=true;box(cage,3,.2,2.5,'#ad946d',0,0,0);for(let x of [-1.4,1.4])for(let z of [-1.1,1.1])box(cage,.1,3,.1,G,x,1.5,z);box(cage,3,.2,2.5,'#ad946d',0,3,0);c.animated.push(t=>cage.position.y=2+(Math.sin(t*.22)+1)*5.4);line(p,[[9,1,6],[9,17,6]],'#d5c9a2',.055);c.solid(9,6,2);
  for(let i=0;i<12;i++){const a=i*Math.PI/6;lamp(p,Math.sin(a)*10,16,-3+Math.cos(a)*10);}
  box(p,5,.2,2,'#9e7e66',-7,1.6,10);for(let i=0;i<8;i++)box(p,.45,.45,.3,['#a5b9b0','#c29a94'][i%2],-8.7+i*.5,1.93,10);c.solid(-7,10,2.6);
  refineHelix(c);helixFinish(c);title(c);c.station('螺旋昇降の運行卓','客の行き先をまとめて、昇降機の停止順を組む。',-3.8,9,true);display(c,'二重螺旋の客室路','上りと下りが別の螺旋を使い、旅人同士が狭い踊り場で向かい合わずに済む。',-3.5,-7);display(c,'星空へ昇るカプセル','客室の一つを丸ごと昇降機にした、景色を楽しみながら眠れる部屋。',6,7);
 },experience:{id:'parcel-18-experience',title:'螺旋ホテルの停止計画',rules:'定員2人の昇降機。停止階を予約し、1階→4階、2階→5階、4階→1階の3組を全員届ける。',mechanic:'容量制限付き昇降機の経路スケジューリング',audit:audit('3組の客を目的階へ運ぶ','階の停止キューを作って運行','現在階・客の待機/搭乗/到着・定員','満員時は乗れず、空運行は手数増加','螺旋路を単なる迷路でなく送迎の順序最適化として遊ぶ'),start(a){const {ctx}=a.canvas();let floorN=1,queue=[],riding=[],people=[{from:1,to:4,state:0},{from:2,to:5,state:0},{from:4,to:1,state:0}],travel=0,moves=0,running=false;const floorBtns=a.panel();for(let n=1;n<=5;n++)a.button(n+'階',()=>{if(queue.length<12){queue.push(n);a.status('停止予約 '+queue.join(' → '));}},floorBtns);function stop(){for(let i=riding.length-1;i>=0;i--){const p=people[riding[i]];if(p.to===floorN){p.state=2;riding.splice(i,1);}}people.forEach((p,i)=>{if(p.state===0&&p.from===floorN&&riding.length<2){p.state=1;riding.push(i);}});if(people.every(p=>p.state===2))a.finish(Math.max(40,100-Math.max(0,moves-5)*5),'全員が螺旋客室へ到着しました。');}a.button('運行を始める',()=>{running=true;stop();});a.button('予約を一つ戻す',()=>{queue.pop();a.status('停止予約 '+queue.join(' → '));});a.button('予約を消す',()=>{queue=[];a.status('停止予約を消しました。');});a.loop((dt)=>{if(running&&queue.length){travel+=dt;if(travel>1){travel=0;floorN=queue.shift();moves++;stop();}}canvasBase(ctx);for(let n=1;n<=5;n++){const y=315-n*50;ctx.strokeStyle='#5e7b85';ctx.beginPath();ctx.moveTo(80,y);ctx.lineTo(570,y);ctx.stroke();text(ctx,n+'階',60,y+5);people.forEach((p,i)=>{if(p.from===n&&p.state===0){disk(ctx,160+i*55,y-15,13,'#d4b274');text(ctx,String(p.to),160+i*55,y-10,INK,13);}});}ctx.fillStyle='#8bb0b6';ctx.fillRect(400,315-floorN*50-38,90,38);text(ctx,riding.map(i=>'→'+people[i].to).join(' ')||'0/2',445,315-floorN*50-13,INK);for(const p of people)if(p.state===2)text(ctx,'✓',560,315-p.to*50-10,'#a1d7a9',25);text(ctx,`到着 ${people.filter(p=>p.state===2).length}/3　停止 ${moves}回`,330,30);text(ctx,'予約 '+queue.join(' → '),330,340);});}}
};

const tide={id:'parcel-19',title:'引き潮の彫刻が現れる二重水庭',description:'左右の浅い水庭を回廊が縁取り、干潮でだけ現れるアーチの破片が並ぶ。見上げる波形天井と足元の潮位線がつながる展示室。',W:36,D:30,H:12,signature:'左右の潮位水庭・低い波形天井・奥に連なる未完成アーチ',
 build(c){const p=c.root;floor(c,'#667b86');entrance(c,'#465f70');wall(c,-18,0,30,12,Math.PI/2,'#3d596b');wall(c,18,0,30,12,Math.PI/2,'#526c7b');wall(c,0,-15,36,12,0,'#3f586c');
  for(let z=-13;z<15;z+=2){const pts=[];for(let x=-18;x<=18;x+=3)pts.push([x,10.2+Math.sin(x*.23+z*.12)*.9,z]);line(p,pts,'#9fbfc8',.12);}for(let x of [-14,-7,7,14])lamp(p,x,9.2,-3,'#a4d6de');
  for(let side of [-1,1]){const x=side*10;box(p,10,.4,18,'#3b5f6c',x,.2,-1);box(p,9.4,.04,17.4,'#5c96a4',x,.43,-1,.08);for(let z of [-10,8])box(p,10.6,.25,.3,G,x,.6,z);for(let xx of [x-5,x+5])box(p,.3,.25,18.5,G,xx,.6,-1);c.solid(x,-1,5.9);for(let i=0;i<6;i++){let zz=-8+i*2.8;line(p,[[x-3,.5,zz],[x-1,.5,zz+.3],[x+1,.5,zz-.3],[x+3,.5,zz]],'#b5d9dd',.025,.1);}}
  const sculpture=group(p,0,0,-12);for(let side of [-1,1]){line(sculpture,[[side*11,0,0],[side*10,4,0],[side*7,7,0],[side*4,8,0]],'#adcccd',.65);for(let k=0;k<6;k++){const a=k*.2;box(sculpture,.3,1,.5,G,side*(10-k),2+k*.8,.6).rotation.z=side*a;}}
  const tideLine=group(p,0,0,0);tideLine.userData.dynamic=true;for(let s of [-1,1])box(tideLine,9,.025,17,'#72adb7',s*10,.48,-1,.08);c.animated.push(t=>tideLine.position.y=.04+Math.sin(t*.4)*.06);
  for(let i=0;i<7;i++){let x=-15+i*5;box(p,2,.55,1.6,'#7c9298',x,.3,12);sphere(p,.35,'#c9d8d4',x,.9,12).scale.set(1,.5,1);}
  refineTide(c);title(c);c.station('潮位の組立水門','水位を変えて露出する破片を、同じ高さでつなぐ。',3.7,6,true);display(c,'引き潮の未完成アーチ','満潮では影しか見えず、潮が引くと一本ずつ現れる石。完成よりも現れる順番を展示する。',-4,-10);display(c,'足元の八つの潮位線','青い縁に刻んだ線は、同じ景色を違う水位で見た時間の記録。',-4,8);
 },experience:{id:'parcel-19-experience',title:'干潮のアーチをつなぐ',rules:'水門で潮位を調整。露出した石片を選び、指定水位で浮かべて同じ接合印へ。水位が高いと石は拾えず、低すぎると台へ届きません。',mechanic:'連続潮位による可操作領域制限と段階的組立',audit:audit('4段のアーチ部材を対応する足場へ接合','潮位スライダーと石/台のタップ','潮位・露出状態・選択石・接合進捗','水没石は選べず、違う台では接合しない','水位が操作の可否そのものを変える組立'),start(api){
 const {canvas,ctx:q,point}=api.canvas(),stones=[{x:100,y:255},{x:150,y:210},{x:520,y:255},{x:560,y:180}],targets=[{x:250,y:265},{x:290,y:220},{x:330,y:175},{x:370,y:130}];let waterY=140,selected=-1,done=new Set(),drag=false;api.button('水位を上げる',()=>waterY=Math.max(90,waterY-15));api.button('水位を下げる',()=>waterY=Math.min(315,waterY+15));api.listen(canvas,'pointerdown',e=>{const p=point(e);if(p.x>605){drag=true;canvas.setPointerCapture?.(e.pointerId);return;}if(selected>=0){const target=targets[selected];if(Math.hypot(p.x-target.x,p.y-target.y)<43&&Math.abs(waterY-18-target.y)<16){done.add(selected);selected=-1;api.tone(390+done.size*60,.16,'triangle',.05);if(done.size===4)api.finish(100,'水に運ばれた石が、ひとつのアーチになりました。');return;}}const i=stones.findIndex((s,j)=>!done.has(j)&&Math.hypot(p.x-s.x,p.y-s.y)<38);if(i>=0){if(waterY>stones[i].y+20)selected=i;else api.status('水を下げて、石を出そう。');}});api.listen(canvas,'pointermove',e=>{if(drag)waterY=Math.max(90,Math.min(315,point(e).y));});for(const ev of ['pointerup','pointercancel'])api.listen(canvas,ev,()=>drag=false);api.loop(()=>{canvasBase(q);q.fillStyle='#347b91';q.fillRect(0,waterY,600,360-waterY);for(let i=0;i<4;i++){const p=targets[i],match=selected===i&&Math.abs(waterY-18-p.y)<16;q.strokeStyle=done.has(i)?'#d3c9ac':match?'#a6e4b7':'#738e91';q.lineWidth=4;q.strokeRect(p.x-24,p.y-22,48,44);text(q,['Ⅰ','Ⅱ','Ⅲ','Ⅳ'][i],p.x,p.y+7);if(done.has(i))continue;const s=stones[i];if(i!==selected){disk(q,s.x,s.y,23,waterY>s.y+20?'#c4c6ad':'#457386');text(q,['Ⅰ','Ⅱ','Ⅲ','Ⅳ'][i],s.x,s.y+7,INK);}}if(selected>=0){const p=targets[selected];q.fillStyle='#927653';q.fillRect(p.x-35,waterY-3,70,8);disk(q,p.x,waterY-22,21,'#e1c995');text(q,['Ⅰ','Ⅱ','Ⅲ','Ⅳ'][selected],p.x,waterY-15,INK);}q.strokeStyle='#a0bac0';q.lineWidth=6;q.beginPath();q.moveTo(630,90);q.lineTo(630,315);q.stroke();disk(q,630,waterY,20,'#dfbb7e');text(q,done.size+' / 4',65,45);});
}}
};

const tea={id:'parcel-20',title:'夜蘭の三煎を待つ茶の離れ',description:'低い軒が三つの茶席を包み、竹格子の向こうに蘭の夜庭が見える。湯を重ねるたびに変わる香りを、三煎で一つの物語にする。',W:30,D:34,H:10,signature:'低い三重軒と互い違いの茶席、竹格子越しの月下蘭庭',
 build(c){const p=c.root;floor(c,'#8d8b65');entrance(c,'#565d54');wall(c,-15,0,34,10,Math.PI/2,'#425854');wall(c,15,0,34,10,Math.PI/2,'#50605d');wall(c,0,-17,30,10,0,'#324b52');
  for(let x=-14;x<=14;x+=3.5)for(let z=-15;z<17;z+=6){box(p,3.35,.04,5.8,(Math.round(x/3.5)+Math.round(z/6))%2?'#969c79':'#89916d',x,.035,z);box(p,.08,.05,5.8,'#415551',x-1.67,.05,z);}
  for(let z of [-11,-1,9]){box(p,29,.25,8.4,'#3c4e4b',0,8.7,z);for(let i=-7;i<=7;i++)box(p,.1,.3,8.6,'#a99b72',i*1.9,8.48,z);for(let x of [-13,13])cylinder(p,.15,.15,8.7,'#a6a179',x,4.35,z,8);lamp(p,0,8,z,'#eddfb5');}
  for(let i=0;i<3;i++){const x=i%2?-7:7,z=-10+i*9;box(p,5.6,.2,5.2,'#405950',x,.15,z);box(p,3.6,.18,2.6,'#6a4c3c',x,1.3,z);for(let sx of [-1.45,1.45])for(let sz of [-.95,.95])box(p,.18,1.05,.18,'#6a4c3c',x+sx,.68,z+sz);box(p,2.95,.12,.12,'#8b7252',x,.5,z);for(let s of [-1,1])box(p,1.4,.18,1.4,'#a67c85',x+s*2,.28,z+1.6);cylinder(p,.55,.7,.7,'#527e6f',x,1.74,z,16);torus(p,.45,.09,G,x,2,z+.5);for(let k=0;k<3;k++){cylinder(p,.22,.18,.25,PAPER,x-1+k,1.55,z+.7,12);cylinder(p,.18,.18,.015,'#78895b',x-1+k,1.69,z+.7,12);}c.solid(x,z,2.8);}
  for(let j=0;j<18;j++)cylinder(p,.065,.065,7,'#9eae8d',-14.5,3.5,-15+j*1.7,6);for(let z=-14;z<16;z+=5){cylinder(p,.65,.5,1.2,'#73695b',-12,1,z,12);for(let k=0;k<5;k++){const a=k*1.3;line(p,[[-12,1.4,z],[-12+Math.sin(a),3,z+Math.cos(a)*.6],[-12+Math.sin(a)*1.4,4.2,z]],'#739073',.04);for(let l=0;l<4;l++){let b=sphere(p,.18,'#bf91ae',-12+Math.sin(a)*1.4+Math.cos(l*Math.PI/2)*.2,4.2+Math.sin(l*Math.PI/2)*.2,z);b.scale.z=.5;}}}
  const steam=group(p,7,2,-10);steam.userData.dynamic=true;for(let i=0;i<4;i++){const s=sphere(steam,.14,'#c8d5bb',Math.sin(i)*.12,.3+i*.25,0,.06);s.scale.y=1.8;}c.animated.push(t=>{steam.position.y=2+Math.sin(t*.7)*.14;steam.rotation.y=t*.2;});
  refineTea(c);title(c);c.station('三煎の香り帳','煎を重ねるたびに変わる抽出を、湯量と待ち時間で整える。',3.9,-6,true);display(c,'月下蘭の竹格子','夜だけ開く蘭を、茶の湯気が届く距離に植えた庭。香りは花から、色は葉から借りる。',-9,6);display(c,'高さの違う三つの軒','席ごとに軒の奥行きを変え、香りが広がる速さと、話す声の響きを変えている。',3.9,9);
 },experience:{id:'parcel-20-experience',title:'夜蘭三煎の香り譜',rules:'一煎目は花、二煎目は甘み、三煎目は余韻。湯量と抽出秒数を決め、三つの香りを各目標帯へ合わせる。',mechanic:'茶葉の残存成分が次煎へ引き継がれる逐次抽出',audit:audit('3煎それぞれの指定成分を目標帯内へ抽出','湯量と時間を決めて注ぐ','葉に残る花/甘み/余韻成分と三杯の味','強く抽出しすぎると次の煎の成分が減る','独立した注文合わせでなく前の抽出が後に影響する連続工程'),start(api){
 const {ctx:q}=api.canvas();let leaves=[100,100,100],round=0,time=0,run=false,wrong=0,history=[];const rates=[.42,.34,.26],target=[.4,.3,.22];
 api.button('淹れる',()=>{if(!run){time=0;run=true;}});api.button('注ぐ',()=>{if(!run)return;const value=leaves[round]/100*(1-Math.exp(-time*rates[round]));if(Math.abs(value-target[round])>.07){wrong++;time=0;run=false;api.status('金の帯で注ぐと、香りがそろいます。');return;}const before=[...leaves];leaves=leaves.map((r,i)=>r*Math.exp(-time*rates[i]));history.push({before,time});run=false;round++;api.tone(262+round*90,.25,'sine',.04);if(round===3)api.finish(Math.max(40,100-wrong*8),'花、甘み、余韻の三杯を淹れました。');});
 api.button('試し直す',()=>{time=0;run=false;if(history.length){const h=history.pop();leaves=h.before;round--;}});
 api.loop(dt=>{if(run)time+=dt;canvasBase(q);const current=Math.min(round,2),value=leaves[current]/100*(1-Math.exp(-time*rates[current])),x=180+current*150;for(let i=0;i<3;i++){const px=180+i*150;q.strokeStyle=i===current?'#eac58c':'#6e8e90';q.lineWidth=5;q.strokeRect(px-45,115,90,155);q.fillStyle=['#c89ba8','#d8bd79','#7fafa0'][i];const amount=i<round?95:i===current?value*145:0;q.fillRect(px-40,265-amount,80,amount);text(q,['花','甘み','余韻'][i],px,310);if(i<round)text(q,'✓',px,100,'#b0dfb7',24);}q.strokeStyle='#f7d98c';q.lineWidth=4;q.strokeRect(x-52,265-(target[current]+.07)*145,104,.14*145);disk(q,x,265-value*145,8,'#f7ecd0');for(let i=0;i<3;i++){q.fillStyle=['#ad8294','#a49263','#668f7b'][i];q.fillRect(80+i*170,35,leaves[i]*1.3,14);}text(q,'茶葉の香り',330,78);});
}}
};

export const rooms=[crooked,sewing,brass,hat,sky,towers,ship,helix,tide,tea];

// Play metadata belongs to the experience; authored rooms remain unchanged.
const playRevision=[
 {
  "category": "action",
  "goal": "樋を左右に傾け、三層の蝋燭を作ろう。",
  "rules": "蝋を流し、左右になぞって滴を水路へ。冷却でゆっくり流せます。こぼれたらすぐ一滴をやり直せます。",
  "mechanic": "傾斜誘導と冷却減速で三つの曲線を通す溶蝋アクション",
  "audio": false,
  "audit": {
   "objective": "樋を左右に傾け、三層の蝋燭を作ろう。",
   "interaction": "蝋を流し、左右になぞって滴を水路へ。冷却でゆっくり流せます。こぼれたらすぐ一滴をやり直せます。",
   "state": "傾斜誘導と冷却減速で三つの曲線を通す溶蝋アクション",
   "failure": "失敗した箇所を見て同じ盤面で修正、またはやり直す。",
   "difference": "傾斜誘導と冷却減速で三つの曲線を通す溶蝋アクション"
  }
 },
 {
  "category": "puzzle",
  "goal": "光る穴へ針を進め、一本の糸で縫おう。",
  "rules": "すべての縫い目を一度ずつ通る。中央へは二本の別の縫い目があります。一針ずつ戻せます。",
  "mechanic": "未使用辺と接続可能穴を可視化した一筆縫製経路",
  "audio": false,
  "audit": {
   "objective": "光る穴へ針を進め、一本の糸で縫おう。",
   "interaction": "すべての縫い目を一度ずつ通る。中央へは二本の別の縫い目があります。一針ずつ戻せます。",
   "state": "未使用辺と接続可能穴を可視化した一筆縫製経路",
   "failure": "失敗した箇所を見て同じ盤面で修正、またはやり直す。",
   "difference": "未使用辺と接続可能穴を可視化した一筆縫製経路"
  }
 },
 {
  "category": "craft",
  "goal": "歯車を交換し、配送輪の動きを金の針へ。",
  "rules": "四つの輪をタップして交換。二つの中間輪は同じ軸で回ります。右の輪を40rpm・時計回りへそろえます。",
  "mechanic": "歯数比を実回転速度へ反映した複合歯車列の組立",
  "audio": false,
  "audit": {
   "objective": "歯車を交換し、配送輪の動きを金の針へ。",
   "interaction": "四つの輪をタップして交換。二つの中間輪は同じ軸で回ります。右の輪を40rpm・時計回りへそろえます。",
   "state": "歯数比を実回転速度へ反映した複合歯車列の組立",
   "failure": "失敗した箇所を見て同じ盤面で修正、またはやり直す。",
   "difference": "歯数比を実回転速度へ反映した複合歯車列の組立"
  }
 },
 {
  "category": "action",
  "goal": "錘と羽の角度を調整し、帽子を4秒間水平に保とう。",
  "rules": "帽子の下を左右になぞると錘が動き、上をなぞると羽の角度が変わります。つばを金の水平線に近づけ、傾きを5度以内で4秒間保ちます。",
  "mechanic": "見える羽角と風圧を一致させた動的釣合い操作",
  "audio": false,
  "audit": {
   "objective": "錘と羽の角度を調整し、帽子を4秒間水平に保とう。",
   "interaction": "帽子の下を左右になぞると錘が動き、上をなぞると羽の角度が変わります。つばを金の水平線に近づけ、傾きを5度以内で4秒間保ちます。",
   "state": "見える羽角と風圧を一致させた動的釣合い操作",
   "failure": "失敗した箇所を見て同じ盤面で修正、またはやり直す。",
   "difference": "見える羽角と風圧を一致させた動的釣合い操作"
  }
 },
 {
  "category": "craft",
  "goal": "鏡と受光板を動かし、小さな星を撮ろう。",
  "rules": "左の鏡を上下、受光板を左右へ動かす。光が一点へ集まったら撮影。三つの距離の星を集めます。",
  "mechanic": "鏡曲率と像面を直接動かす三段階の結像撮影",
  "audio": false,
  "audit": {
   "objective": "鏡と受光板を動かし、小さな星を撮ろう。",
   "interaction": "左の鏡を上下、受光板を左右へ動かす。光が一点へ集まったら撮影。三つの距離の星を集めます。",
   "state": "鏡曲率と像面を直接動かす三段階の結像撮影",
   "failure": "失敗した箇所を見て同じ盤面で修正、またはやり直す。",
   "difference": "鏡曲率と像面を直接動かす三段階の結像撮影"
  }
 },
 {
  "category": "puzzle",
  "goal": "荷物を籠へ運び、支点を動かして水平に。",
  "rules": "荷物を左右の籠へドラッグ。金の支点も左右に動かせます。4個すべてを置いて水平にすれば配送。",
  "mechanic": "可動支点と荷物の直接配置による腕長・重量の釣合い",
  "audio": false,
  "audit": {
   "objective": "荷物を籠へ運び、支点を動かして水平に。",
   "interaction": "荷物を左右の籠へドラッグ。金の支点も左右に動かせます。4個すべてを置いて水平にすれば配送。",
   "state": "可動支点と荷物の直接配置による腕長・重量の釣合い",
   "failure": "失敗した箇所を見て同じ盤面で修正、またはやり直す。",
   "difference": "可動支点と荷物の直接配置による腕長・重量の釣合い"
  }
 },
 {
  "category": "action",
  "goal": "左右へ水を送り、船を水平に保とう。",
  "rules": "傾きと逆へポンプを動かし、水平になったら停止。積荷の移動予告と安定度を見て15秒航行します。",
  "mechanic": "積荷移動の予告と安定帯を使うバラスト航海",
  "audio": false,
  "audit": {
   "objective": "左右へ水を送り、船を水平に保とう。",
   "interaction": "傾きと逆へポンプを動かし、水平になったら停止。積荷の移動予告と安定度を見て15秒航行します。",
   "state": "積荷移動の予告と安定帯を使うバラスト航海",
   "failure": "失敗した箇所を見て同じ盤面で修正、またはやり直す。",
   "difference": "積荷移動の予告と安定帯を使うバラスト航海"
  }
 },
 {
  "category": "puzzle",
  "goal": "停止階を選び、三人を行きたい部屋へ。",
  "rules": "定員2人。客の行先を見て停止予約を並べ、運行します。最後の予約は一つだけ取り消せます。",
  "mechanic": "搭乗客の行先を保持表示する定員付き送迎計画",
  "audio": false,
  "audit": {
   "objective": "停止階を選び、三人を行きたい部屋へ。",
   "interaction": "定員2人。客の行先を見て停止予約を並べ、運行します。最後の予約は一つだけ取り消せます。",
   "state": "搭乗客の行先を保持表示する定員付き送迎計画",
   "failure": "失敗した箇所を見て同じ盤面で修正、またはやり直す。",
   "difference": "搭乗客の行先を保持表示する定員付き送迎計画"
  }
 },
 {
  "category": "craft",
  "goal": "水を上げ下げし、浮いた石を同じ印へ。",
  "rules": "水を下げて石をタップ。右の水位取手を動かし、浮き台と接合枠の高さが合ったら枠をタップします。",
  "mechanic": "実水面に追従する浮き台と接合影で組み立てる潮位アーチ",
  "audio": false,
  "audit": {
   "objective": "水を上げ下げし、浮いた石を同じ印へ。",
   "interaction": "水を下げて石をタップ。右の水位取手を動かし、浮き台と接合枠の高さが合ったら枠をタップします。",
   "state": "実水面に追従する浮き台と接合影で組み立てる潮位アーチ",
   "failure": "失敗した箇所を見て同じ盤面で修正、またはやり直す。",
   "difference": "実水面に追従する浮き台と接合影で組み立てる潮位アーチ"
  }
 },
 {
  "category": "timing",
  "goal": "香りの点が金の帯に来たら、お茶を注ごう。",
  "rules": "淹れると茶葉の香りが出ます。点が金の帯へ入ったら注ぐ。三煎で葉の変化を味わい、失敗した一杯は試し直せます。",
  "mechanic": "前煎の残存成分が次の抽出へ引き継がれる注ぎ時の見極め",
  "audio": false,
  "audit": {
   "objective": "香りの点が金の帯に来たら、お茶を注ごう。",
   "interaction": "淹れると茶葉の香りが出ます。点が金の帯へ入ったら注ぐ。三煎で葉の変化を味わい、失敗した一杯は試し直せます。",
   "state": "前煎の残存成分が次の抽出へ引き継がれる注ぎ時の見極め",
   "failure": "失敗した箇所を見て同じ盤面で修正、またはやり直す。",
   "difference": "前煎の残存成分が次の抽出へ引き継がれる注ぎ時の見極め"
  }
 }
];
rooms.forEach((room,i)=>Object.assign(room.experience,playRevision[i]));

const playTitles={"parcel-11":"螺旋のキャンドルづくり","parcel-13":"歯車で配送機を動かそう","parcel-14":"風に負けない帽子","parcel-15":"星のピントを合わせよう","parcel-16":"二つの籠を釣り合わせよう","parcel-19":"潮のアーチを組み立てよう","parcel-20":"夜蘭の三杯を淹れよう"};
for(const room of rooms)if(playTitles[room.id])room.experience.title=playTitles[room.id];
// Human review revision: mechanics are implemented independently from room geometry.
import {revisions as harshRevisions} from './harsh-games-1.js';
for(const room of rooms)if(harshRevisions[room.id])Object.assign(room.experience,harshRevisions[room.id]);
