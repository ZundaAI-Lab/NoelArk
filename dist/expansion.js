import {THREE,mesh,box,sphere,cylinder,cone,torus,line,group,label,star,garland,pine} from './kit.js';
import {createDoor} from './doors.js';
import {createStoreSign} from './store-signs.js';

const C={snow:'#cfdfeb',gold:'#dca858',light:'#ffc98a',dark:'#253e4b',green:'#276854'};
const zones=[
 {id:'steam-harbor',name:'蒸気港',x:-292,z:0,desc:'蒸気機関と空飛ぶ船の街',icon:'⚙',color:'#dca858'},
 {id:'ice-gallery',name:'氷晶回廊',x:285,z:-40,desc:'氷の彫刻と光の回廊',icon:'❄',color:'#97dbeb'},
 {id:'aurora-academy',name:'オーロラ学園街',x:-25,z:-300,desc:'星と発明を学ぶ冬の学園',icon:'✦',color:'#a9a3ef'},
 {id:'festival-theaters',name:'祝祭劇場街',x:40,z:300,desc:'音楽と舞台が灯る大通り',icon:'♫',color:'#e6a3bb'}
];
// Coordinates address plazas and curved alleyways, not a repeated polar/grid rule.
// type, English shop name, local X/Z, width/height/depth, wall/roof, individual detail.
const districts=[
 [
  ['airship','CLOUDLINER TERMINAL',-44,-27,23,27,14,'#566f7c','#8f6f56','水平飛行船・桟橋・係留ケーブル'],
  ['engine','MIDNIGHT ENGINE WORKS',-9,-58,18,23,16,'#546e73','#7c5d4c','機関車ボイラー・段違い煙突・動輪'],
  ['crane','CRANE & COPPER',34,-39,17,30,15,'#7b6455','#647987','片持ちクレーン・吊り工房・対角架構'],
  ['paddle','PADDLEWHEEL EXCHANGE',65,0,20,21,13,'#517d80','#a07958','巨大外輪・水車軸・段違い店舗'],
  ['submarine','NAUTILUS MERCANTILE',26,51,24,18,13,'#5d827f','#62748c','潜水艇本体・潜望鏡・球状船首'],
  ['sawtooth','THE FROST FOUNDRY',-31,65,24,16,16,'#7d6d65','#476777','異角度鋸歯屋根・階高工場窓'],
  ['pipeworks','SINGING STEAM PIPES',-56,28,17,29,15,'#655e79','#8b7155','湾曲パイプ群・金属リブ・放熱器'],
  ['compass','COMPASS OUTFITTERS',-70,-9,17,20,16,'#486f78','#9b7550','八角コンパス冠・斜め航海針']
 ],
 [
  ['geode','AMETHYST HOLLOW',-42,-29,18,24,16,'#73698d','#7d9bac','裂けた晶洞・内部紫晶・石の門'],
  ['prismvault','PRISM PASSAGE',-6,-63,22,21,16,'#63929c','#78a7b8','三角プリズム屋根・直交する光帯'],
  ['icewave','THE FROZEN WAVE',38,-51,19,24,15,'#4c8e9d','#83b3bf','横へ巻き上がる氷波・湾曲リブ'],
  ['frozenfall','CASCADE ATELIER',65,-9,18,28,16,'#607c99','#88b5c4','凍結滝・垂直氷柱・段違い展望室'],
  ['iceberg','DRIFTING ICE HOTEL',45,31,22,27,17,'#7799a8','#9fc3cc','傾斜した氷山二峰・斜め雪稜'],
  ['snowflake','SIXFOLD SNOW GALLERY',5,60,24,17,22,'#6c8b9c','#88acba','六放射棟・結晶の小枝・中央採光室'],
  ['icicle','ICICLE CLOISTER',-27,50,23,24,16,'#6a8499','#83a9c0','吊り氷柱の回廊・長いアーチ天蓋'],
  ['icesail','AURORA SAILMAKERS',-65,6,18,28,15,'#6a8f9a','#87b6c4','交差する氷の帆・帆柱・曲面店舗']
 ],
 [
  ['openbook','THE OPEN BOOK ACADEMY',-48,4,23,23,16,'#636c8c','#997a67','開いた本の二翼・金の背表紙・羽根ペン'],
  ['abacus','SCHOOL OF LITTLE NUMBERS',-29,60,19,22,15,'#7b7795','#54858d','立体算盤・大小の珠・横格子校舎'],
  ['hourglass','THE WINTER HOUR COLLEGE',21,49,18,31,17,'#626f87','#b18e65','砂時計塔・交差する円錐・側面支柱'],
  ['cap','GRADUATES HALL',62,17,21,24,18,'#646181','#4d8190','角帽の大屋根・房飾り・八面校舎'],
  ['origamibird','PAPERBIRD DESIGN SCHOOL',42,-35,22,23,17,'#7c859a','#9baab5','紙鳥の折れ翼・鳥の首・折れ屋根'],
  ['helix','TWIN HELIX LABORATORY',-3,-66,18,33,16,'#567a85','#8f83a6','二重螺旋骨格・梯子分子・円形研究棟'],
  ['rocket','NORTH STAR AERONAUTICS',-46,-48,18,32,18,'#6a7e8e','#9e8a75','ロケット尖頭・4枚安定翼・発射管制室'],
  ['kaleido','KALEIDOSCOPE INSTITUTE',-69,-14,19,26,18,'#6c6c93','#79a3a7','ずれた八角の万華鏡・光学輪・扇窓']
 ],
 [
  ['piano','THE GRAND PIANO OPERA',-53,-24,24,22,18,'#5a6375','#9b6f7d','ピアノの曲線平面・開いた蓋・立体鍵盤'],
  ['gramophone','THE GOLDEN GRAMOPHONE',-3,-64,18,28,16,'#7e6574','#b08a5c','大きな朝顔形ラッパ・レコード盤・台形舞台'],
  ['masks','THE TWO MASKS THEATRE',43,-40,24,25,17,'#8c6175','#647c96','二つの巨大仮面・波打つ幕・段違い袖棟'],
  ['drum','SNOWDRUM FESTIVAL HALL',68,0,21,20,18,'#976775','#7e718b','大太鼓の胴・張り糸・交差するばち'],
  ['ribbonhall','RIBBON DANCE PAVILION',41,45,24,23,17,'#697d91','#a07389','空中の大きなリボン帯・低い三分棟'],
  ['puppet','THE SILVER MARIONETTE',-5,68,20,28,16,'#8a6b7b','#6d8196','人形操りの十字架・吊り人形・舞台額縁'],
  ['snowglobe','THE SNOWGLOBE SALON',-47,39,21,25,19,'#6e7c91','#a5bec8','スノーグローブの骨組み・中の小さな街'],
  ['confetti','CONFETTI CRESCENDO',-70,-3,20,24,17,'#8b718e','#ad8e6d','交差する祝いの筒・扇状の金属花火・V字棟']
 ]
];

// Paths are [x,z] points consumed by the terrain builder; all endpoints are open plazas.
const paths=[
 [[-178,2],[-211,-11],[-242,-20],[-268,-7],[-292,0]],
 [[181,-19],[214,-60],[235,-52],[265,-48],[285,-40]],
 [[-4,-190],[-8,-226],[-28,-260],[-25,-284],[-25,-300]],
 [[0,182],[10,215],[12,242],[16,260],[30,284],[40,300]]
];
function horizontalRing(p,r,y,color=C.gold,t=.22,x=0,z=0){let o=torus(p,r,t,color,x,y,z);o.rotation.x=Math.PI/2;return o}
function dome(p,r,y,color,stretch=.6){let o=mesh(p,new THREE.SphereGeometry(r,14,9,0,Math.PI*2,0,Math.PI/2),color,0,y,0);o.scale.y=stretch;return o}
function triangularRoof(p,w,d,h,y,color){let s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(0,h);s.lineTo(w/2,0);s.closePath();mesh(p,new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),color,0,y,-d/2);for(let z of [-d/2,d/2])line(p,[[-w/2,y+.2,z],[0,y+h+.2,z],[w/2,y+.2,z]],C.snow,.22)}
function rectangular(ctx,w,h,d,c,x=0,b=0,z=0){box(ctx.p,w,h,d,c,x,b+h/2,z);ctx.volumes.push({shape:'rect',w,h,d,x,b,z});return {w,h,d,x,b,z}}
function rounded(ctx,r,h,c,x=0,b=0,z=0,n=12){cylinder(ctx.p,r,r,h,c,x,b+h/2,z,n);ctx.volumes.push({shape:'round',r,h,x,b,z});return {r,h,x,b,z}}
function wheel(p,r,x,y,z,c=C.gold){torus(p,r,.36,c,x,y,z);for(let j=0;j<12;j++){let a=j*Math.PI/6,sp=box(p,r*1.85,.16,.22,c,x,y,z);sp.rotation.z=a;box(p,.7,.8,.65,c,x+Math.cos(a)*r,y+Math.sin(a)*r,z)}sphere(p,.7,c,x,y,z)}
function archRib(p,w,h,d,y,c=C.gold){for(let z of [-d*.5,d*.5])line(p,[[-w*.5,y,z],[-w*.43,y+h*.65,z],[0,y+h,z],[w*.43,y+h*.65,z],[w*.5,y,z]],c,.24)}

function sculpt(ctx,t,w,h,d,c,r){const p=ctx.p;
 switch(t){
 case 'airship':{
  rectangular(ctx,w,8,d,c);rectangular(ctx,8,7,d*.8,r,-6,8,0);
  const ship=sphere(p,7,r,0,21,0);ship.scale.set(1.75,.75,.77);
  for(let x of [-8,-4,0,4,8]){let rr=Math.sqrt(Math.max(1,49-x*x/3))* .8;let q=torus(p,rr,.2,C.gold,x,21,0);q.rotation.y=Math.PI/2}
  box(p,9,3,3,c,0,15,0);for(let x of [-4,4])line(p,[[x,13,0],[x,20,-4]],C.gold,.16);
  let fin=cone(p,3.2,5,c,-11,21,0,3);fin.rotation.z=Math.PI/2;star(p,1.1,C.gold,3,27,0);break;}
 case 'engine':{
  rectangular(ctx,w,8,d,c);rectangular(ctx,7,12,d*.8,r,-5,8,0);
  let boiler=cylinder(p,4.6,4.6,16,r,2,12,0,16);boiler.rotation.z=Math.PI/2;
  for(let x of [-4,3,8]){let a=torus(p,4.7,.3,C.gold,x,12,0);a.rotation.y=Math.PI/2}
  for(let z of [-6,6])for(let x of [-6,0,6])wheel(p,2.6,x,4.3,z);
  for(let [x,hh] of [[3,9],[7,6]]){cylinder(p,1.3,1,hh,C.gold,x,15+hh/2,0,10);cylinder(p,1.8,1.8,.6,r,x,15+hh,0)}break;}
 case 'crane':{
  rectangular(ctx,w,11,d,c);rectangular(ctx,5,16,6,r,-5,11,-2);
  box(p,27,1.5,2,C.gold,2,27,-2);line(p,[[-5,27,-2],[-5,33,-2],[13,27,-2]],C.gold,.38);
  line(p,[[-13,27,-2],[-5,33,-2]],r,.38);line(p,[[13,27,-2],[13,18,-2]],C.gold,.12);
  box(p,5,4,5,r,13,16,-2);box(p,5.4,.35,5.4,C.snow,13,18.2,-2);
  for(let x=-8;x<13;x+=3)line(p,[[x,26.3,-3],[x+3,27.7,-3]],r,.17);break;}
 case 'paddle':{
  rectangular(ctx,w,11,d,c);rectangular(ctx,w*.55,7,d*.8,r,-3,11,-1);
  for(let z of [-d*.5-.8,d*.5+.8]){wheel(p,7,3,10,z);for(let j=0;j<12;j++){let a=j*Math.PI/6,b=box(p,2.5,1.1,1.3,c,3+Math.cos(a)*7,10+Math.sin(a)*7,z);b.rotation.z=a}}
  triangularRoof(p,w*.65,d,4,18,r);break;}
 case 'submarine':{
  rectangular(ctx,w*.8,7,d*.75,c);let hull=sphere(p,6,r,0,10,0);hull.scale.set(2.1,1,.85);
  rounded(ctx,3,5,c,0,13,0);line(p,[[0,18,0],[0,23,0],[3,23,0]],C.gold,.6);
  for(let z of [-5.1,5.1])for(let x of [-8,-4,0,4,8]){let q=torus(p,1,.22,C.gold,x,10,z);cylinder(p,.76,.76,.22,C.light,x,10,z,12,.5).rotation.x=Math.PI/2}
  for(let x of [-12,12]){let f=box(p,5,.35,6,c,x,10,0);f.rotation.z=x<0?.2:-.2}break;}
 case 'sawtooth':{
  rectangular(ctx,w,10,d,c);for(let i=0;i<4;i++){let rr=group(p,-w*.375+i*w*.25,10,0);triangularRoof(rr,w*.25+1,d+1,3+i%2*2,0,r);box(rr,w*.25*.8,2,.3,C.light,0,1.5,d*.5+.2,.35)}
  for(let z of [-d*.52,d*.52])line(p,[[-w*.5,11,z],[w*.5,11,z]],C.gold,.2);box(p,3,11,3,r,w*.3,15,-d*.3);box(p,4,.4,4,C.snow,w*.3,20.5,-d*.3);break;}
 case 'pipeworks':{
  rectangular(ctx,w,11,d,c);rectangular(ctx,w*.65,8,d*.7,r,-2,11,-1);
  for(let i=0;i<7;i++){let x=(i-3)*2,hh=8+6*Math.sin(i*.7+1)**2;line(p,[[x,9,0],[x,19+hh,0],[x+1,20+hh,0],[x+2,20+hh,0]],i%2?C.gold:r,.6);horizontalRing(p,.72,14,C.gold,.15,x,0)}
  for(let x=-6;x<=6;x+=2)box(p,.75,5,.7,C.gold,x,4,d*.55);break;}
 case 'compass':{
  rounded(ctx,w*.5,13,c,0,0,0,8);cylinder(p,w*.58,w*.5,3,r,0,14.5,0,8);horizontalRing(p,w*.57,16,C.gold,.35);
  for(let i=0;i<8;i++){let a=i*Math.PI/4,point=cone(p,2,7,i%2?C.snow:C.gold,Math.sin(a)*4.2,17,Math.cos(a)*4.2,3);point.rotation.z=Math.PI/2;point.rotation.y=a}
  let needle=box(p,.5,2,19,C.gold,0,18,0);needle.rotation.y=.48;sphere(p,1,C.gold,0,19,0);break;}
 case 'geode':{
  rectangular(ctx,w,9,d,c);for(let i of [-1,1]){let q=group(p,i*5.6,9,0);q.rotation.z=i*.16;cylinder(q,4,6,12,r,0,6,0,5);cone(q,4,7,r,0,15.5,0,5)}
  for(let i=0;i<7;i++){let x=(i-3)*1.4;cone(p,.9,4+i%3,'#a38ac4',x,12+i%2,0,5)}
  archRib(p,14,12,d,8,C.gold);break;}
 case 'prismvault':{
  rectangular(ctx,w,8,d,c);triangularRoof(p,w+1,d+1,12,8,r);
  for(let z=-d*.5;z<=d*.5;z+=3.2)line(p,[[-w*.5,8,z],[0,20,z],[w*.5,8,z]],C.gold,.16);
  for(let y=11;y<20;y+=3)line(p,[[-(20-y)*w/24,y,d*.5+.15],[(20-y)*w/24,y,d*.5+.15]],'#97dbeb',.18,.4);break;}
 case 'icewave':{
  rectangular(ctx,w,9,d,c);for(let z=-d*.45;z<=d*.46;z+=2.2){let pts=[[-w*.5,9,z],[-w*.5-1,16,z],[-5,24,z],[4,26,z],[10,21,z],[7,17,z]];line(p,pts,r,1.2);line(p,pts.map(v=>[v[0],v[1]+.85,v[2]]),C.snow,.18)}
  box(p,w*.6,1,d*.65,C.gold,1,10,0);break;}
 case 'frozenfall':{
  rectangular(ctx,w*.72,25,d*.6,c,-2);rectangular(ctx,w*.55,12,d*.8,r,5,0,2);
  for(let i=0;i<9;i++){let x=(i-4)*1.65,hh=12+(i*7)%13;cylinder(p,.33,.6,hh,r,x,26-hh/2,d*.32,5);cone(p,.6,3,C.snow,x,26-hh-1.5,d*.32,5)}
  for(let y of [10,18,26])box(p,w*.9,.6,d*.9,C.snow,-2,y,0);break;}
 case 'iceberg':{
  rectangular(ctx,w*.82,8,d*.8,c);for(let [x,hh,ang] of [[-5,22,-.13],[5,16,.23]]){let q=group(p,x,7,0);q.rotation.z=ang;cylinder(q,3.6,6.3,hh,r,0,hh/2,0,4);cone(q,3.6,6,C.snow,0,hh+3,0,4);for(let z of [-4,4])line(q,[[-4,2,z],[-2,hh,z],[0,hh+5,z]],'#bce1e6',.2)}break;}
 case 'snowflake':{
  rounded(ctx,5,13,c,0,0,0,6);for(let i=0;i<6;i++){let q=group(p,0,0,0,i*Math.PI/3);box(q,4,7,13,c,0,3.5,8);box(q,4.7,.35,13.7,C.snow,0,7.2,8);for(let s of [-1,1]){let b=box(q,3,5,6,r,s*2.5,2.5,10);b.rotation.y=s*.6;line(q,[[0,8,4],[0,8,14]],C.gold,.14);sphere(q,.3,C.light,s*4,5.3,12,.7)}}cone(p,6,5,r,0,15.5,0,6);break;}
 case 'icicle':{
  rectangular(ctx,w,8,d,c);for(let x of [-9,9])rectangular(ctx,4,10,d*.7,r,x,8,0);box(p,w+1,2,d+1,r,0,20,0);box(p,w+1.5,.4,d+1.5,C.snow,0,21.2,0);
  for(let i=-5;i<=5;i++){let len=3+(i*i)%6;let ic=cone(p,.75,len,C.snow,i*1.8,19-len*.5,d*.5);ic.rotation.z=Math.PI}archRib(p,w,7,d,14,C.gold);break;}
 case 'icesail':{
  rounded(ctx,7.5,10,c,0,0,0,10);for(let s of [-1,1]){let sh=new THREE.Shape();sh.moveTo(s*8,0);sh.quadraticCurveTo(s*1,15,s*2,24);sh.quadraticCurveTo(s*13,18,s*8,0);mesh(p,new THREE.ExtrudeGeometry(sh,{depth:1,bevelEnabled:false}),r,s*1,9,s*3);line(p,[[s*8,9,s*3],[s*3,22,s*3],[s*2,33,s*3]],C.snow,.25)}cylinder(p,.25,.35,29,C.gold,0,19,0);break;}
 case 'openbook':{
  rectangular(ctx,w,10,d,c);for(let s of [-1,1]){let page=box(p,w*.5,.8,d+1,C.snow,s*w*.24,14,0);page.rotation.z=s*.35;let cover=box(p,w*.53,.45,d+1.7,r,s*w*.24,13.5,0);cover.rotation.z=s*.35;for(let j=0;j<4;j++)line(p,[[s*1.5,13.8+j*.12,-d*.4],[s*w*.45,17+j*.12,-d*.4]],C.gold,.08)}
  cylinder(p,.55,.55,21,C.gold,-w*.4,17,-3);let feather=sphere(p,2,C.snow,-w*.4,28,-3);feather.scale.set(.5,3,.25);break;}
 case 'abacus':{
  rectangular(ctx,w,11,d,c);rectangular(ctx,w*.7,7,d*.8,r,0,11,-1);box(p,w+2,1.2,1.2,C.gold,0,23,d*.3);for(let x of [-w*.5,w*.5])box(p,1,13,1,C.gold,x,17,d*.3);
  for(let row=0;row<4;row++){let y=13+row*2.5;line(p,[[-w*.5,y,d*.3],[w*.5,y,d*.3]],C.gold,.14);for(let i=0;i<5;i++)sphere(p,.8,i%2?c:r,-6+i*2.5+(row%2),y,d*.3)}break;}
 case 'hourglass':{
  rounded(ctx,8.5,8,c,0,0,0,12);cylinder(p,1.5,6,10,r,0,13,0,12);cylinder(p,6,1.5,10,r,0,23,0,12);horizontalRing(p,6.5,8,C.gold,.6);horizontalRing(p,6.5,28,C.gold,.6);cone(p,5,3,C.snow,0,29.5,0,12);
  for(let a=0;a<Math.PI*2;a+=Math.PI/2)line(p,[[Math.sin(a)*7,8,Math.cos(a)*7],[Math.sin(a)*8,18,Math.cos(a)*8],[Math.sin(a)*7,28,Math.cos(a)*7]],C.gold,.4);break;}
 case 'cap':{
  rounded(ctx,9,17,c,0,0,0,8);let brim=box(p,24,1.3,24,r,0,18);brim.rotation.y=Math.PI/4;box(p,8,2,8,r,0,19);sphere(p,.7,C.gold,0,20.7,0);line(p,[[0,20.7,0],[8,20.2,3],[12,18,4],[12,10,4]],C.gold,.25);for(let i=0;i<5;i++)line(p,[[12,10,4],[11+i*.5,7,4]],C.gold,.15);break;}
 case 'origamibird':{
  rectangular(ctx,w*.8,11,d,c);for(let s of [-1,1]){let sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(s*15,11);sh.lineTo(s*9,0);sh.lineTo(s*4,-2);sh.closePath();mesh(p,new THREE.ExtrudeGeometry(sh,{depth:7,bevelEnabled:false}),r,0,16,-3.5);line(p,[[0,16,3.6],[s*15,27,3.6],[s*9,16,3.6]],C.snow,.23)}line(p,[[0,16,0],[2,22,0],[6,24,0]],C.gold,.7);cone(p,1.5,4,r,7,24,0,3).rotation.z=-Math.PI/2;break;}
 case 'helix':{
  rounded(ctx,8,10,c);for(let s of [0,Math.PI]){let pts=[];for(let i=0;i<=40;i++){let y=10+i*.55,a=i*.22+s;pts.push([Math.cos(a)*6,y,Math.sin(a)*6])}line(p,pts,r,.65)}
  for(let i=0;i<13;i++){let y=10+i*1.8,a=i*.72;line(p,[[Math.cos(a)*6,y,Math.sin(a)*6],[-Math.cos(a)*6,y,-Math.sin(a)*6]],C.gold,.2);sphere(p,.4,C.light,Math.cos(a)*6,y,Math.sin(a)*6,.8)}horizontalRing(p,8.3,10,C.snow,.3);break;}
 case 'rocket':{
  rectangular(ctx,w,8,d,c);rounded(ctx,4.6,17,C.snow,0,8,0,12);cone(p,4.6,9,r,0,29.5,0,12);horizontalRing(p,4.7,20,C.gold,.35);
  for(let i=0;i<4;i++){let q=group(p,0,8,0,i*Math.PI/2),sh=new THREE.Shape();sh.moveTo(3,0);sh.lineTo(9,0);sh.lineTo(4,12);sh.closePath();mesh(q,new THREE.ExtrudeGeometry(sh,{depth:.8,bevelEnabled:false}),r,0,0,-.4)}
  for(let y of [14,20]){torus(p,1.4,.25,C.gold,0,y,4.6);cylinder(p,1.1,1.1,.2,C.light,0,y,4.7,12,.7).rotation.x=Math.PI/2}break;}
 case 'kaleido':{
  rounded(ctx,9,9,c,0,0,0,8);for(let i=0;i<4;i++){let q=group(p,0,9+i*4,0,i*.19);cylinder(q,8-i*.8,9-i*.8,4,i%2?c:r,0,2,0,8);let ring=torus(q,8.8-i*.8,.25,C.gold,0,4,0);ring.rotation.x=Math.PI/2;for(let j=0;j<8;j++){let a=j*Math.PI/4;star(q,.6,C.light,Math.sin(a)*(8-i*.8),2,Math.cos(a)*(8-i*.8),.6)}}break;}
 case 'piano':{
  rectangular(ctx,w*.75,11,d,c,-2);rounded(ctx,7,11,c,6,0,-1);let lid=box(p,w,1,d+2,r,-1,17,0);lid.rotation.z=-.35;line(p,[[8,11,5],[8,20,5]],C.gold,.3);
  for(let i=0;i<16;i++){let x=-10+i*1.3;box(p,1.2,1.1,3,C.snow,x,8,d*.5+1.5);if(i%7!==2&&i%7!==6)box(p,.65,1.5,1.8,C.dark,x+.6,8.7,d*.5+.9)}break;}
 case 'gramophone':{
  rectangular(ctx,w,11,d,c);cylinder(p,7,7,.8,C.dark,0,12,0,24);horizontalRing(p,5.5,12.5,C.gold,.2);line(p,[[5,12,0],[6,16,0],[4,20,0],[1,22,0]],C.gold,.6);
  let trumpet=group(p,0,23,0);trumpet.rotation.z=-.7;cylinder(trumpet,8,1.4,9,r,0,3,0,12);cylinder(trumpet,7.5,7.5,.2,C.dark,0,7.6,0,12);horizontalRing(trumpet,8,7.6,C.gold,.35);break;}
 case 'masks':{
  rectangular(ctx,w,13,d,c);rectangular(ctx,6,7,d*.8,r,-9,13,-1);rectangular(ctx,5,10,d*.7,r,9,13,-1);
  for(let s of [-1,1]){let face=sphere(p,5,s<0?C.gold:'#a7c5ce',s*5,19,d*.5+.2);face.scale.set(.78,1.1,.25);for(let x of [-1.5,1.5])sphere(p,.6,C.dark,s*5+x,20,d*.5+1.35);line(p,[[s*5-2,17,d*.5+1.2],[s*5,17+s*.8,d*.5+1.4],[s*5+2,17,d*.5+1.2]],C.dark,.2)}
  for(let i=-4;i<=4;i++)cylinder(p,.8,.8,8,r,i*2.2,8,d*.52,8);break;}
 case 'drum':{
  rounded(ctx,10,14,c,0,0,0,20);cylinder(p,10.5,10.5,.8,C.snow,0,14.5,0,20);horizontalRing(p,10.5,14.2,C.gold,.4);horizontalRing(p,10.4,2,C.gold,.4);
  for(let i=0;i<16;i++){let a=i*Math.PI/8,b=a+Math.PI/8;line(p,[[Math.sin(a)*10.3,2,Math.cos(a)*10.3],[Math.sin(b)*10.3,14,Math.cos(b)*10.3]],C.gold,.12)}
  for(let s of [-1,1]){let stick=group(p,s*2,17,0);stick.rotation.z=s*.55;cylinder(stick,.35,.35,13,C.gold,0,0,0,8);sphere(stick,1.2,r,0,6.5,0)}break;}
 case 'ribbonhall':{
  rectangular(ctx,9,10,d,c,-7);rectangular(ctx,9,8,d*.8,c,7);rectangular(ctx,9,6,d*.7,r,0);
  for(let z of [-2,2]){let pts=[];for(let i=0;i<=48;i++){let a=i*Math.PI*2/48;pts.push([Math.sin(a)*14,18+Math.sin(a*2)*6,z+Math.cos(a)*3])}line(p,pts,r,.9);line(p,pts.map(v=>[v[0],v[1]+.8,v[2]]),C.gold,.14)}break;}
 case 'puppet':{
  rectangular(ctx,w,12,d,c);for(let x of [-8,8])box(p,1.4,16,2,C.gold,x,20,d*.2);box(p,19,1.5,2,C.gold,0,28,d*.2);box(p,3,1,11,r,0,29,d*.2);
  sphere(p,2,C.snow,0,22,d*.2);box(p,3.5,5,2,r,0,17.5,d*.2);
  for(let s of [-1,1]){line(p,[[s*1.5,19,d*.2],[s*4,21,d*.2],[s*6,19,d*.2]],C.gold,.5);line(p,[[s*1,15,d*.2],[s*2,11,d*.2]],C.gold,.6);line(p,[[s*6,19,d*.2],[s*5,28,d*.2]],C.snow,.06)}line(p,[[0,24,d*.2],[0,29,d*.2]],C.snow,.06);break;}
 case 'snowglobe':{
  rounded(ctx,10,8,c,0,0,0,20);horizontalRing(p,10.4,8,C.gold,.45);horizontalRing(p,10,9,C.snow,.35);
  for(let i=0;i<6;i++){let a=i*Math.PI/6,q=torus(p,10,.23,r,0,17,0);q.rotation.y=a}horizontalRing(p,10,17,r,.2);
  for(let [x,z,hh] of [[-4,0,6],[2,-2,8],[4,3,5]]){box(p,3,hh,3,r,x,8+hh/2,z);cone(p,2.6,3,C.snow,x,9.5+hh,z,4);box(p,1,1.2,.15,C.light,x,10+hh*.3,z+1.6,.7)}
  star(p,1.7,C.gold,0,28,0);break;}
 case 'confetti':{
  let l=group(p,-5,0,0,-.3),rr=group(p,5,0,0,.3);box(l,10,12,d,c,0,6,0);box(rr,10,10,d,r,0,5,0);ctx.volumes.push({shape:'rect',w:18,h:9,d,x:0,b:0,z:0});
  for(let s of [-1,1]){let cannon=group(p,s*4,17,0);cannon.rotation.z=-s*.55;cylinder(cannon,3.7,2,10,r,0,0,0,10);horizontalRing(cannon,3.8,5,C.gold,.4);for(let i=0;i<5;i++){let a=(i-2)*.2;line(p,[[s*7,21,0],[s*(8+i),25+i%2*3,Math.sin(a)*5],[s*(10+i),26-i%2,Math.sin(a)*10]],C.gold,.14);star(p,.5,C.light,s*(10+i),26-i%2,Math.sin(a)*10,.7)}}break;}
 }
}

function windowBay(p,x,y,z,angle,color){let q=group(p,x,y,z,angle);box(q,1.65,2.2,.32,C.gold);box(q,1.35,1.9,.37,C.light,0,0,.16,.6);box(q,.12,2,.43,color,0,0,.35);box(q,1.45,.12,.43,color,0,0,.35);box(q,2,.23,.75,C.snow,0,-1.2,.18)}
function finishVolume(p,v,color){
 let rows=Math.min(3,Math.max(1,Math.floor(v.h/4.3)));
 for(let j=0;j<rows;j++){let y=v.b+2.7+j*(Math.max(1,v.h-5)/Math.max(1,rows-1));
  if(v.shape==='round'){for(let k=0;k<8;k++){let a=k*Math.PI/4;windowBay(p,v.x+Math.sin(a)*(v.r+.15),y,v.z+Math.cos(a)*(v.r+.15),a,color)}}
  else for(let side=0;side<4;side++){
   let angle=side*Math.PI/2,span=side%2?v.d:v.w,dep=side%2?v.w:v.d,n=Math.max(2,Math.min(5,Math.floor(span/3.5)));
   for(let i=0;i<n;i++){let off=(i-(n-1)/2)*span*.78/n;windowBay(p,v.x+Math.sin(angle)*(dep*.5+.16)+Math.cos(angle)*off,y,v.z+Math.cos(angle)*(dep*.5+.16)-Math.sin(angle)*off,angle,color)}
  }
 }
 if(v.shape==='round')horizontalRing(p,v.r+.25,v.b+v.h,C.snow,.25,v.x,v.z);
 else{box(p,v.w+.6,.3,v.d+.6,C.snow,v.x,v.b+v.h+.08,v.z);for(let side of [-1,1]){box(p,.22,v.h,.25,C.gold,v.x+side*v.w*.48,v.b+v.h/2,v.z+v.d*.5+.2);box(p,.22,v.h,.25,C.gold,v.x+side*v.w*.48,v.b+v.h/2,v.z-v.d*.5-.2)}}
}
function entrance(p,w,d,roof,name,type){
 const projection={snowflake:15.1,pipeworks:d*.55+1.05,compass:w*.5+.95,drum:10.95,snowglobe:10.95}[type]??0;
 let front=d*.5+.5,localZ=Math.max(d*.5+1,projection);
 box(p,3.2,4.6,.5,C.dark,0,2.3,localZ-.4);
 const hinge=createDoor(p,localZ,roof);
 box(p,4.7,.35,2.3,C.snow,0,.2,localZ+.3);
 for(const x of [-1.36,1.36])box(p,.16,4.55,.2,C.gold,x,2.32,localZ-.1);
 box(p,2.88,.16,.2,C.gold,0,4.57,localZ-.1);
 const sign=createStoreSign(p,name,{doorZ:localZ,size:Math.min(1.9,w/7),color:roof,type});garland(p,[-w*.43,8,front+.5],[w*.43,8,front+.5],C.light,.75);
 for(let x of [-w*.44,w*.44]){box(p,.25,5,.25,C.gold,x,2.5,front);box(p,.7,1.1,.7,C.gold,x,5,front);box(p,.5,.85,.73,C.light,x,5,front,.75);cone(p,.6,.7,roof,x,5.9,front,4)}
 let back=group(p,0,0,0,Math.PI);garland(back,[-w*.4,7,front],[w*.4,7,front],C.light,.6);torus(back,1.3,.3,C.green,0,5.1,front+.2);star(back,.55,C.gold,0,3.9,front+.35,.5);
 return {hinge,localZ,sign};
}

export function buildExpansion(scene){
 const root=group(scene);root.name='outer-city-expansion';let buildings=[],colliders=[];
 districts.forEach((parcels,di)=>{
  const zone=zones[di];
  parcels.forEach(([type,name,dx,dz,w,h,d,color,roof,detail],i)=>{
   let x=zone.x+dx,z=zone.z+dz,rotation=Math.atan2(-dx,-dz)+(i%3-1)*.06;
   let p=group(root,x,.06,z,rotation);p.name=name;let ctx={p,volumes:[]};
   box(p,w+2,.28,d+2,'#496374',0,.1);sculpt(ctx,type,w,h,d,color,roof);ctx.volumes.forEach(v=>finishVolume(p,v,roof));const door=entrance(p,w,d,roof,name,type);
   pine(p,-w*.58-1,-d*.5-1,5+i%4);if(i%2===0)pine(p,w*.6+1,-d*.35,4+i%3);
   for(let side of [-1,1]){box(p,1.7,.8,1.7,roof,side*(w*.5+1),.4,d*.3);sphere(p,.9,C.green,side*(w*.5+1),1.1,d*.3);sphere(p,.18,C.light,side*(w*.5+1),1.8,d*.3,.8)}
   const id=`outer-${di}-${i}`,radius=Math.max(w,d)*.56,normalX=Math.sin(rotation),normalZ=Math.cos(rotation),approachRadius=Math.max(radius+.7+1.5,door.localZ+2.5);
   const entry={x:x+normalX*door.localZ,z:z+normalZ*door.localZ,normalX,normalZ,localZ:door.localZ,approach:{x:x+normalX*approachRadius,z:z+normalZ*approachRadius},hinge:door.hinge,sign:door.sign};
   buildings.push({id,name,type,x,z,rotation,color,accent:roof,entrance:entry,sign:door.sign,shape:type,detail,district:zone.name,width:w,height:h,depth:d});
   colliders.push({x,z,r:radius,buildingId:id});
  });
  // The actual warp point remains empty. Small monuments sit outside its clear center.
  const monument=group(root,zone.x+13,.15,zone.z+10);
  cylinder(monument,2.3,3,.8,'#496374',0,.4,0,12);cylinder(monument,.38,.5,5,C.gold,0,3,0,10);
  if(di===0){let rr=torus(monument,2.3,.3,C.gold,0,7,0);rr.rotation.y=.5;star(monument,1.3,C.gold,0,7,0,.7)}
  if(di===1){for(let i=0;i<6;i++){let a=i*Math.PI/3;line(monument,[[0,7,0],[Math.cos(a)*3,7+Math.sin(a)*3,0]],'#97dbeb',.22,.45)}}
  if(di===2){sphere(monument,1.3,'#a9a3ef',0,7,0,.4);let rr=torus(monument,2.5,.15,C.gold,0,7,0);rr.rotation.x=.65;rr.rotation.y=.4}
  if(di===3){for(let i=-1;i<=1;i++){sphere(monument,.65,C.gold,i*1.5,6+i*.4,0);line(monument,[[i*1.5,6+i*.4,0],[i*1.5,9+i*.4,0],[i*1.5+1,8.7+i*.4,0]],C.gold,.14)}}
 });
 return {root,count:buildings.length,buildings,colliders,zones:zones.map(z=>({...z})),paths:paths.map(p=>p.map(v=>[...v]))};
}
