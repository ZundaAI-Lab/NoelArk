import {THREE,mat,mesh,box,sphere,roofDome,cylinder,cone,torus,line,group,label,star,garland,pine} from './kit.js';
import {createDoor} from './doors.js';
import {createStoreSign} from './store-signs.js';

// Every parcel is authored individually; neither the street plan nor its roofline is a grid.
const parcels=[
 ['bell','THE BELL HOUSE',-25,86.5,12,21,11,'#824951','#284b50',-.18],
 ['cocoa','MOON COCOA',31,91,13,13,12,'#775a4b','#734353',.25],
 ['fold','PAPER & WISHES',-53,127,12,15,10,'#a0745d','#3c6d6b',-.3],
 ['theater','TIN TOY THEATRE',58,91,17,18,14,'#437474','#9b5063',.42],
 ['violin','CAROL CONSERVATORY',-37,151,13,25,13,'#566786','#725964',-.1],
 ['lantern','LANTERN LANE',29,153,10,19,11,'#b06d46','#3c5b72',.2],
 ['arcade','THE WINTER ARCADE',78,150,18,12,11,'#6c5b7c','#29686a',.63],
 ['nest','LITTLE BIRD POST',-76,143,11,16,12,'#7c4b56','#387367',-.6],
 ['gift','THE GRAND GIFT',-85,56,19,23,17,'#934253','#35726a',-.8],
 ['books','STORYBOOK STAIRS',-110,79,14,21,12,'#4c6575','#9a6258',-.72],
 ['crooked','THE CROOKED CANDLE',-70,87,10,24,10,'#956d47','#485f84',-.5],
 ['sewing','VELVET & THREAD',-139,65,13,16,12,'#67517b','#376968',-1.0],
 ['gear','BRASS ROBOT WORKS',-105,20,17,19,14,'#5c7079','#956a40',-1.1],
 ['hat','HATTER OF NOEL',-145,21,14,19,12,'#7a4659','#304c60',-1.4],
 ['telescope','THE SKY MAKER',-160,97,12,18,13,'#71647b','#3a6f73',-.8],
 ['towers','TWIN RIBBON EMPORIUM',-113,125,18,24,13,'#784656','#3b797b',-.6],
 ['ship','THE STARBOARD HOTEL',-90,-61,23,24,12,'#456d7d','#815b71',-2.15],
 ['spiral','HOTEL HELIX',-124,-36,13,35,13,'#5d7194','#355e6b',-1.8],
 ['arch','THE TIDE GALLERY',-145,-72,23,15,12,'#637386','#4b577b',-2.0],
 ['pagoda','NIGHT ORCHID TEA',-102,-95,15,22,13,'#8b5b72','#3b6575',-2.55],
 ['lighthouse','SILVER BEACON',-165,-17,10,31,10,'#83989c','#53577a',-1.6],
 ['shell','THE PEARL PARLOUR',-155,-111,17,16,13,'#b2868f','#4d747f',-2.25],
 ['bridge','BRIDGEHOUSE BISTRO',-120,-142,20,19,12,'#78698a','#4e7583',-2.5],
 ['observatory','LUNAR OBSERVATORY',-24,-111,19,24,17,'#485675','#567f90',3.1],
 ['crescent','CRESCENT LIBRARY',17,-142,18,25,13,'#585d88','#417480',3.0],
 ['planet','PLANETARIUM 09',-58,-153,20,18,18,'#52658a','#7880a1',-2.9],
 ['crystal','POLAR CRYSTALS',29,-122,13,25,13,'#4c7a8e','#6c9eac',2.75],
 ['star','STARGAZER INN',-23,-178,17,22,13,'#6a627e','#3d737b',3.1],
 ['comet','THE COMET EXPRESS',65,-159,20,17,11,'#545d7c','#a37a60',2.7],
 ['harp','CELESTIAL MUSIC',-78,-185,13,26,12,'#5e6785','#4d8190',-2.8],
 ['candy','CANDY SPIRAL',85,-75,13,28,13,'#a66876','#81a8a3',2.3],
 ['cake','SUGAR SNOW PATISSERIE',115,-109,18,17,16,'#ac7f83','#8b5072',2.4],
 ['ginger','GINGER & GLOW',137,-61,15,16,12,'#a5744f','#794c63',2.0],
 ['macaron','MAISON MACARON',153,-126,16,20,13,'#a27999','#6c9b96',2.4],
 ['bottle','WINTER POTIONS',110,-25,12,25,12,'#4e9085','#875576',1.8],
 ['waffle','WAFFLE WORKSHOP',171,-45,15,17,12,'#a28358','#6c526f',1.85],
 ['icecream','SCOOPS OF SNOW',161,-88,12,21,12,'#8d7c9c','#669494',2.1],
 ['flower','THE GLASS GARDEN',105,14,22,20,20,'#468d83','#5b9695',1.2],
 ['greenhouse','FERN & FROST',113,57,20,13,14,'#588f83','#7eada5',1.1],
 ['mushroom','MOSS MUSHROOM CAFE',145,25,15,18,15,'#b18674','#9e546b',1.4],
 ['fan','ORIGAMI FLORIST',145,91,16,17,12,'#b18d7f','#6e9e91',1.0],
 ['windmill','THE WIND CHIME',173,60,13,25,13,'#778e8a','#536a83',1.3],
 ['teapot','THE EMERALD KETTLE',96,100,17,17,14,'#4c8c7c','#678c95',.75],
 ['terrace','HANGING GARDENS',179,120,19,23,15,'#718b85','#5c798a',.95]
];
const snow='#cfdfeb',gold='#dca858',lit='#ffc98a',dark='#253e4b';
function pitched(p,w,d,h,y,c){let sh=new THREE.Shape();sh.moveTo(-w/2,0);sh.lineTo(0,h);sh.lineTo(w/2,0);sh.closePath();let m=mesh(p,new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false}),c,0,y,-d/2);line(p,[[-w/2,y+.15,d/2+.1],[0,y+h+.15,d/2+.1],[w/2,y+.15,d/2+.1]],snow,.28);line(p,[[0,y+h+.2,-d/2],[0,y+h+.2,d/2]],snow,.25);return m}
function ring(p,r,y,c,t=.22){let m=torus(p,r,t,c,0,y,0);m.rotation.x=Math.PI/2;return m}
function dome(p,r,y,c,squash=1){let m=roofDome(p,r,c,0,y,0);m.scale.y=squash;return m}
function tower(p,x,z,r,h,c,roof){cylinder(p,r,r*1.06,h,c,x,h/2,z,12);cone(p,r*1.3,6,roof,x,h+3,z,12);cone(p,r*1.27,1.7,snow,x,h+1,z,12);sphere(p,.35,gold,x,h+6.2,z,.5)}
function clock(p,x,y,z,r=2){cylinder(p,r,r,.25,gold,x,y,z,32).rotation.x=Math.PI/2;cylinder(p,r*.87,r*.87,.3,'#173d48',x,y,z+.04,32).rotation.x=Math.PI/2;box(p,.13,r*.7,.2,lit,x,y+r*.28,z+.25,1);let hand=box(p,r*.6,.14,.2,lit,x+r*.2,y,z+.26,1);hand.rotation.z=.65;for(let i=0;i<12;i++){let a=i*Math.PI/6;sphere(p,.09,lit,x+Math.sin(a)*r*.72,y+Math.cos(a)*r*.72,z+.3,.7)}}
function wheel(p,r,x,y,z){torus(p,r,.3,gold,x,y,z);for(let i=0;i<10;i++){let a=i*Math.PI/5;let sp=box(p,r*2,.14,.2,gold,x,y,z);sp.rotation.z=a;let tooth=box(p,.5,.7,.55,gold,x+Math.cos(a)*r,y+Math.sin(a)*r,z);tooth.rotation.z=a}}
function wreath(p,x,y,z,r=1.2){torus(p,r,.34,'#276854',x,y,z);for(let i=0;i<8;i++){let a=i*Math.PI/4;sphere(p,.19,i%2?gold:'#b64056',x+Math.cos(a)*r,y+Math.sin(a)*r,z+.23,.3)}let a=box(p,.7,.5,.25,'#b64056',x-.3,y-r,z+.3);a.rotation.z=-.3;let b=box(p,.7,.5,.25,'#b64056',x+.3,y-r,z+.3);b.rotation.z=.3}
function balcony(p,w,y,z,c=gold){box(p,w,.4,2.1,c,0,y,z);for(let x=-w/2;x<=w/2;x+=.9)box(p,.12,1.6,.12,c,x,y+.8,z+1);box(p,w,.13,.13,c,0,y+1.55,z+1)}
function special(p,t,w,h,d,c,r){
 switch(t){
 case 'bell':{box(p,w,h*.57,d,c,0,h*.285);tower(p,-w*.36,0,2.7,h,c,r);tower(p,w*.36,0,2.1,h*.8,c,r);pitched(p,w+1,d+1,4,h*.57,r);torus(p,2.2,.32,gold,0,h*.74,d/2+.2);cylinder(p,1.2,1.7,2,gold,0,h*.75,d/2+.2,12);break;}
 case 'cocoa':{cylinder(p,w*.42,w*.46,h*.75,c,0,h*.375,0,16);ring(p,w*.48,h*.75,gold,.5);dome(p,w*.45,h*.76,r,.45);let handle=torus(p,3,.7,gold,w*.5,h*.4,0);handle.rotation.y=Math.PI/2;line(p,[[-2,h+1,0],[-3,h+3,0],[-1,h+5,0]],'#adc8cf',.25);break;}
 case 'fold':{box(p,w,h*.6,d,c,0,h*.3);for(let i=0;i<3;i++){let rf=box(p,w*.48,.45,d+1,r,(i-1)*w*.32,h*.75+(i===1?1.5:0));rf.rotation.z=i===1?.5:-.5;}box(p,w*.4,h*.35,d*.5,c,-w*.4,h*.7,0);break;}
 case 'theater':{cylinder(p,w*.5,w*.52,h*.65,c,0,h*.325,0,20);dome(p,w*.55,h*.65,r,.7);for(let i=-2;i<=2;i++)cylinder(p,.4,.45,h*.65+.1,gold,i*2.8,h*.325+.05,d*.5);star(p,2.2,gold,0,h+1,0,.7);balcony(p,w*.85,7,d*.55);break;}
 case 'violin':{box(p,w*.55,h*.72,d,c,0,h*.36);cylinder(p,w*.38,w*.38,h*.45,c,0,h*.225,0,16);tower(p,-3,-2,2.2,h,c,r);pitched(p,w*.9,d+1,7,h*.6,r);line(p,[[3,h*.6,d/2+.1],[5,h*.8,d/2+.1],[3,h,d/2+.1]],gold,.35);break;}
 case 'lantern':{cylinder(p,w*.43,w*.5,h*.7,c,0,h*.35,0,8);cylinder(p,w*.56,w*.43,h*.18,lit,0,h*.79,0,8,.35);cone(p,w*.65,4,r,0,h*.98,0,8);for(let i=0;i<8;i++){let a=i*Math.PI/4;box(p,.23,h*.85,.23,gold,Math.cos(a)*w*.46,h*.45,Math.sin(a)*w*.46)}break;}
 case 'arcade':{box(p,w,h*.8,d,c,0,h*.4);for(let i=-2;i<=2;i++){let a=torus(p,1.55,.28,gold,i*3.1,h*.43,d/2+.2);box(p,2.5,3,.3,dark,i*3.1,1.5,d/2+.2);cone(p,2.5,4,r,i*3.1,h+1,0,4)}break;}
 case 'nest':{box(p,w*.7,h*.65,d,c,0,h*.325);pitched(p,w*1.1,d+2,7,h*.65,r);cylinder(p,2,2,.6,gold,-2,h*.78,d/2+1,12).rotation.x=Math.PI/2;sphere(p,1.5,dark,-2,h*.78,d/2+1.2);balcony(p,w*.7+.4,5,d*.5);break;}
 case 'gift':{box(p,w,h,d,c,0,h/2);box(p,w+1.3,1.5,d+1.3,r,0,h);box(p,w*.17,h+.6,d+.3,gold,0,h/2);box(p,w+.3,h+.6,d*.15,gold,0,h/2);let b1=torus(p,3.8,.8,gold,-3,h+3,0);b1.scale.y=.62;b1.rotation.z=-.3;let b2=torus(p,3.8,.8,gold,3,h+3,0);b2.scale.y=.62;b2.rotation.z=.3;break;}
 case 'books':{for(let i=0;i<5;i++){let hh=h*(.5+i*.115);box(p,w/5-.12,hh,d,i%2?c:r,(i-2)*w/5,hh/2);box(p,w/5-.12,.35,d+.6,snow,(i-2)*w/5,hh+.175);for(let j=1;j<=3;j++)box(p,w/5-.4,.18,.3,gold,(i-2)*w/5,hh*j/4,d/2+.1)}break;}
 case 'crooked':{box(p,w,h*.6,d,c,0,h*.3);let up=group(p,-1.5,h*.6,0);up.rotation.z=-.15;box(up,w*.75,h*.24,d*.85,c,0,h*.12);let ro=cone(up,w*.75,h*.5,r,0,h*.43,0,4);ro.rotation.y=Math.PI/4;line(p,[[-4,h*.6,5],[-3,h*.8,5],[-1,h*1.03,5],[1,h*1.2,5]],gold,.2);break;}
 case 'sewing':{box(p,w,h*.8,d,c,0,h*.4);pitched(p,w+1,d+1,4,h*.8,r);cylinder(p,2,2,4,gold,-w*.35,h+2,-2);cylinder(p,3,3,.5,r,-w*.35,h+.2,-2);cylinder(p,3,3,.5,r,-w*.35,h+4,-2);torus(p,2.3,.2,gold,w*.3,h+3,0);break;}
 case 'gear':{box(p,w,h*.7,d,c,0,h*.35);box(p,w*.5,h*.3,d*.7,r,-w*.2,h*.85,-1);wheel(p,3.2,w*.27,h*.7,d/2+.3);wheel(p,2.2,-w*.17,h*.9,d/2+.3);cylinder(p,1,1,h*.8,gold,-w*.45,h*.7,-d*.3);dome(p,w*.27,h,r,.5);break;}
 case 'hat':{cylinder(p,w*.5,w*.47,h*.8,c,0,h*.4,0,16);cylinder(p,w*.74,w*.74,1.1,r,0,h*.8,0,16);cylinder(p,w*.43,w*.5,h*.42,r,0,h*1.01,0,16);ring(p,w*.51,h*.87,gold,.6);cone(p,w*.44,1.1,snow,0,h*1.24,0,16);break;}
 case 'telescope':{box(p,w,h*.6,d,c,0,h*.3);dome(p,w*.58,h*.6,r,.8);let t=group(p,0,h*.9,0);t.rotation.z=-.6;let tube=cylinder(t,1.9,2.5,8,gold,0,2,0,16);cylinder(t,2,2,.3,'#91dce2',0,6,0,16,.6);break;}
 case 'towers':{box(p,w,h*.55,d,c,0,h*.275);tower(p,-w*.32,0,3.6,h,c,r);tower(p,w*.32,0,2.7,h*.75,r,c);box(p,w*.7,2.5,d*.7,gold,0,h*.62,0);clock(p,0,h*.45,d/2+.3,2.3);break;}
 case 'ship':{let sh=new THREE.Shape();sh.moveTo(-w*.55,-d*.2);sh.lineTo(-w*.3,d*.5);sh.lineTo(w*.42,d*.5);sh.lineTo(w*.65,0);sh.lineTo(w*.35,-d*.5);sh.lineTo(-w*.35,-d*.5);sh.closePath();let hull=mesh(p,new THREE.ExtrudeGeometry(sh,{depth:h*.4,bevelEnabled:false}),c);hull.rotation.x=-Math.PI/2;box(p,w*.7,h*.4,d*.7,c,0,h*.6);box(p,w*.42,h*.25,d*.45,r,-2,h*.92);line(p,[[-w*.5,h*.45,0],[w*.55,h*.45,0]],gold,.3);cylinder(p,.2,.2,h*.8,gold,4,h*.85,0);garland(p,[-w*.5,h*.55,0],[4,h*1.25,0],lit,1);garland(p,[4,h*1.25,0],[w*.6,h*.5,0],lit,1);break;}
 case 'spiral':{for(let i=0;i<7;i++){let q=group(p,Math.sin(i*.6)*2,i*h/7,Math.cos(i*.6)*1.5,i*.15);box(q,w*(1-i*.045),h/7,d*(1-i*.045),c,0,h/14);box(q,w*(1-i*.045)+1,.35,d*(1-i*.045)+1,snow,0,h/7)}cone(p,4,6,r,1,h+3,0,10);break;}
 case 'arch':{
  const beamHeight=h*.25,beamY=h*.88,postHeight=beamY-beamHeight/2;
  for(const x of [-w*.36,w*.36])box(p,w*.28,postHeight,d,c,x,postHeight/2);
  box(p,w,beamHeight,d,r,0,beamY);
  let a=torus(p,w*.22,1.3,gold,0,h*.48,d/2);a.scale.y=1.3;box(p,w*.35,h*.5,d*.8,c,0,h*.8);pitched(p,w+1,d+1,3,h,r);break;}
 case 'pagoda':{for(let i=0;i<3;i++){let s=1-i*.21;box(p,w*s,h*.27,d*s,c,0,h*(i*.27+.135));let ro=cone(p,w*s*.8,h*.24,r,0,h*(i*.27+.33),0,4);ro.rotation.y=Math.PI/4;let sn=cone(p,w*s*.77,.7,snow,0,h*(i*.27+.25),0,4);sn.rotation.y=Math.PI/4}star(p,1.3,gold,0,h+2,0);break;}
 case 'lighthouse':{cylinder(p,w*.27,w*.47,h*.75,c,0,h*.375,0,16);cylinder(p,w*.45,w*.45,h*.15,lit,0,h*.825,0,12,.5);cone(p,w*.55,4,r,0,h*.96,0,12);for(let y=5;y<h*.75;y+=6)ring(p,w*(.47-y/h*.2),y,r,.7);ring(p,w*.5,h*.76,gold,.3);break;}
 case 'shell':{
  box(p,w,h*.4,d,c,0,h*.2);
  // Separate the overlapping backs of the seven fan panels to avoid z-fighting.
  for(let i=-3;i<=3;i++){
   const pet=roofDome(p,w*.48,i%2?c:r,0,h*.4,i*.08,{segments:12,half:true});
   pet.rotation.z=i*.18;pet.scale.set(.3,1.2,.65);
  }
  sphere(p,2.2,lit,0,h*.55,d*.5,.5);break;}
 case 'bridge':{box(p,w*.26,h*.7,d,c,-w*.37,h*.35);box(p,w*.26,h*.7,d,c,w*.37,h*.35);box(p,w,h*.4,d,c,0,h*.8);pitched(p,w+1,d+1,5,h,r);balcony(p,w*.9,h*.62,d*.5);break;}
 case 'observatory':{cylinder(p,w*.5,w*.52,h*.55,c,0,h*.275,0,20);dome(p,w*.56,h*.55,r,.75);line(p,[[0,h*.55,w*.56],[0,h*.93,w*.3],[0,h*1.02,0],[0,h*.93,-w*.3]],gold,.45);tower(p,-w*.47,-3,2,h*.7,c,r);ring(p,w*.52,h*.45,gold);break;}
 case 'crescent':{box(p,w*.65,h*.65,d,c,0,h*.325);let cr=torus(p,w*.45,1.6,gold,0,h*.83,0);cr.rotation.z=.5;star(p,2.2,lit,w*.2,h*.93,.2,.7);pitched(p,w*.7,d+1,4,h*.65,r);break;}
 case 'planet':{cylinder(p,w*.49,w*.52,h*.6,c,0,h*.3,0,20);dome(p,w*.52,h*.6,r,.7);let rg=torus(p,w*.7,.5,gold,0,h*.6,0);rg.rotation.x=1.1;rg.rotation.z=.2;sphere(p,1.5,lit,w*.62,h*.8,0,.5);break;}
 case 'crystal':{for(let i=0;i<5;i++){let x=(i-2)*w*.23,hh=h*(.6+.4*Math.sin(i*1.7+1)**2);cylinder(p,w*.2,w*.26,hh*.7,i%2?c:r,x,hh*.35,(i%2)*2,5);cone(p,w*.2,hh*.4,r,x,hh*.9,(i%2)*2,5);star(p,.7,lit,x,hh*.95,d*.2,.6)}break;}
 case 'star':{cylinder(p,w*.48,w*.53,h*.7,c,0,h*.35,0,5);cone(p,w*.65,h*.4,r,0,h*.9,0,5);star(p,4,gold,0,h*1.13,0,.9);for(let i=0;i<5;i++){let a=i*Math.PI*.4;tower(p,Math.cos(a)*w*.43,Math.sin(a)*w*.43,1.7,h*.6,c,r)}break;}
 case 'comet':{box(p,w,h*.6,d,c,0,h*.3);let ro=box(p,w+2,1,d+1,r,0,h*.62);ro.rotation.z=-.18;let a=torus(p,4,.5,gold,-w*.25,h*.8,0);star(p,2.5,gold,-w*.25,h*.8,0);for(let i=0;i<3;i++)line(p,[[-w*.2,h*.85+i,0],[w*.3,h*.9+i,0],[w*.6,h*1.1+i,0]],gold,.16,.4);break;}
 case 'harp':{box(p,w,h*.65,d,c,0,h*.325);tower(p,-w*.38,0,1.8,h,c,r);tower(p,w*.38,0,2,h*.82,c,r);line(p,[[-w*.4,h,0],[0,h*.85,0],[w*.4,h*.85,0]],gold,.65);for(let i=-2;i<=2;i++)box(p,.1,h*.32,.1,gold,i*1.6,h*.78,d/2+.1);break;}
 case 'candy':{cylinder(p,w*.42,w*.5,h*.77,c,0,h*.385,0,16);for(let j=0;j<3;j++){let pts=[];for(let i=0;i<=48;i++){let y=i/48*h*.8,a=i/48*Math.PI*4+j*Math.PI*2/3;pts.push([Math.cos(a)*w*.48,y+.7,Math.sin(a)*w*.48])}line(p,pts,j%2?snow:r,.55)}dome(p,w*.53,h*.77,r,.65);sphere(p,1.5,gold,0,h*1.13,0,.4);break;}
 case 'cake':{for(let i=0;i<3;i++){let rr=w*.53*(1-i*.23),yy=h*(i*.27+.14);cylinder(p,rr,rr,h*.28,i%2?r:c,0,yy,0,24);cylinder(p,rr+.2,rr+.2,.5,snow,0,yy+h*.14,0,24);for(let j=0;j<12;j++){let a=j*Math.PI/6;sphere(p,.5,i%2?c:r,Math.cos(a)*rr,yy+h*.14,Math.sin(a)*rr)}}cylinder(p,.3,.3,3,gold,0,h*.94,0);sphere(p,.7,lit,0,h*1.05,0,1);break;}
 case 'ginger':{box(p,w,h*.7,d,c,0,h*.35);pitched(p,w+2,d+2,7,h*.7,r);for(let i=-3;i<=3;i++){sphere(p,.65,snow,i*2,h*.72,d/2+1);sphere(p,.35,i%2?'#76bcb2':'#bc6178',i*2,h*.72+.4,d/2+1)}for(let i=0;i<5;i++){box(p,.4,h*.7,.4,snow,-w*.5+i*w/4,h*.35,d/2+.2)}break;}
 case 'macaron':{for(let i=0;i<3;i++){let yy=i*h*.3+h*.16;cylinder(p,w*.48,w*.48,h*.13,i%2?c:r,0,yy,0,20);dome(p,w*.49,yy+h*.065,i%2?c:r,.17);ring(p,w*.49,yy,lit,.3)}star(p,1.7,gold,0,h*1.07,0);break;}
 case 'bottle':{cylinder(p,w*.45,w*.5,h*.6,c,0,h*.3,0,16);cylinder(p,w*.22,w*.45,h*.2,c,0,h*.7,0,16);cylinder(p,w*.23,w*.23,h*.18,r,0,h*.89,0,12);cylinder(p,w*.28,w*.28,.8,gold,0,h*.99,0,12);sphere(p,2.2,lit,0,h*.48,d*.47,.4);break;}
 case 'waffle':{box(p,w,h*.75,d,c,0,h*.375);pitched(p,w+1,d+1,5,h*.75,r);for(let i=-2;i<=2;i++)for(let j=0;j<4;j++)box(p,2,2.3,.5,r,i*2.8,3+j*3,d/2+.2);box(p,w+2,.5,d+2,snow,0,h*.75);break;}
 case 'icecream':{cylinder(p,w*.44,w*.34,h*.65,c,0,h*.325,0,12);sphere(p,w*.49,r,0,h*.76,0);sphere(p,w*.39,snow,-1,h*.98,0);sphere(p,1.3,'#bc6178',-1,h*1.21,0);for(let i=-2;i<=2;i++){let rr=box(p,.2,h*.6,.2,gold,i*2,h*.32,d*.36);rr.rotation.z=.25}break;}
 case 'flower':{cylinder(p,w*.4,w*.47,h*.5,c,0,h*.25,0,16);for(let i=0;i<7;i++){let a=i*Math.PI*2/7,pet=roofDome(p,w*.29,r,Math.cos(a)*w*.28,h*.5,Math.sin(a)*w*.28,{segments:12,rows:8,lining:'#74a9aa'});pet.scale.set(1,1.2,.58);pet.rotation.y=-a;line(p,[[Math.cos(a)*w*.55,h*.5,Math.sin(a)*w*.55],[Math.cos(a)*w*.25,h*.95,Math.sin(a)*w*.25],[0,h,0]],gold,.2)}sphere(p,2,gold,0,h,0,.6);break;}
 case 'greenhouse':{box(p,w,h*.55,d,c,0,h*.275);let ro=mesh(p,new THREE.CylinderGeometry(d*.5,d*.5,w,16,1,false,0,Math.PI),'#76a7a5',0,h*.55,0);ro.rotation.z=Math.PI/2;for(let x=-w*.5;x<=w*.5;x+=3){let arc=torus(p,d*.5,.2,gold,x,h*.55,0);arc.rotation.y=Math.PI/2}box(p,w+.48,.25,d+1,snow,0,h*.55);for(let i=-2;i<=2;i++)pine(p,i*3,0,7);break;}
 case 'mushroom':{
  cylinder(p,w*.27,w*.36,h*.62,c,0,h*.31,0,12);
  const cap=roofDome(p,w*.65,r,0,h*.6,0,{lining:'#e5b694'});
  cap.scale.y=.65;
  // Taper the gills from the stem to just inside the snowy rim.
  for(let i=0;i<32;i++){
   const spoke=group(cap,0,0,0,i*Math.PI/16);
   const gill=cylinder(spoke,.055,.21,w*.36,'#aa8972',0,0,w*.44,6,.14);
   gill.rotation.x=Math.PI/2;
   gill.scale.z=2.2;
  }
  ring(p,w*.65,h*.6,snow,.4);
  for(let i=0;i<9;i++){let a=i*2.4,rr=w*(.2+(i%3)*.12);sphere(p,.7,snow,Math.cos(a)*rr,h*.6+Math.sqrt(Math.max(1,(w*.65)**2-rr**2))*.65,Math.sin(a)*rr)}break;}
 case 'fan':{box(p,w,h*.56,d,c,0,h*.28);for(let i=-3;i<=3;i++){let pp=group(p,0,h*.53,0,i*.22);let roof=box(pp,w*.75,.4,d*.75,r,0,Math.abs(i)*.5);roof.rotation.z=i*.21;line(pp,[[-w*.38,.4,d*.37],[w*.38,.4,d*.37]],snow,.2)}star(p,1.5,gold,0,h+1,0);break;}
 case 'windmill':{cylinder(p,w*.32,w*.48,h*.8,c,0,h*.4,0,8);cone(p,w*.5,5,r,0,h*.9,0,8);for(let i=0;i<4;i++){let arm=group(p,0,h*.72,d*.4);arm.rotation.z=i*Math.PI/2+.3;box(arm,1,8,.4,gold,0,4,0);box(arm,2.5,5,.25,r,1,5,0);for(let j=0;j<4;j++)box(arm,2.62,.1,.5,snow,1,3+j,0)}break;}
 case 'teapot':{sphere(p,w*.47,c,0,h*.42,0);cylinder(p,w*.3,w*.38,h*.4,c,0,h*.2);dome(p,w*.4,h*.7,r,.35);sphere(p,.8,gold,0,h*.88,0);torus(p,3,.65,gold,w*.46,h*.5,0);line(p,[[-w*.35,h*.4,0],[-w*.6,h*.55,0],[-w*.65,h*.8,0]],c,1.3);ring(p,w*.43,h*.25,gold);break;}
 case 'terrace':{for(let i=0;i<4;i++){let ww=w*(1-i*.18);box(p,ww,h*.25,d*(1-i*.12),c,i*.6,h*(i*.25+.125));box(p,ww+1,.35,d*(1-i*.12)+1,snow,i*.6,h*(i+1)*.25);for(let j=-1;j<=1;j++){sphere(p,1.3,'#317566',j*ww*.3+i*.6,h*(i+1)*.25+.8,d*(1-i*.12)*.4);sphere(p,.25,gold,j*ww*.3+i*.6,h*(i+1)*.25+1.8,d*(1-i*.12)*.4,.8)}}break;}
 }
}

function decorate(p,t,w,h,d,c,r,index){
 const round=['cocoa','lantern','hat','spiral','observatory','planet','candy','cake','macaron','bottle','icecream','flower','mushroom','windmill','teapot'].includes(t);
 const projection={theater:.52,planet:.52,star:.53,candy:.5,cocoa:.46,hat:.5,lantern:.5,observatory:.52,flower:.47,macaron:.48,cake:.53,bottle:.5}[t]??0;
 const localZ=Math.max(d*.5+.9,w*projection+.55,t==='spiral'?d*.5+2.4:0);
 const front=d*.5+.24,doorFrameZ=localZ-.5;
 // Deep, illuminated portals and snowy doorsteps make every street-facing elevation readable.
 box(p,3.2,4.7,.7,dark,0,2.35,doorFrameZ);
 const hinge=createDoor(p,localZ,r);
 box(p,4.3,.35,2.2,snow,0,.2,localZ+.4);
 for(const x of [-1.36,1.36])box(p,.16,4.55,.2,gold,x,2.32,localZ-.12);
 box(p,2.88,.16,.2,gold,0,4.57,localZ-.12);
 for(const x of [-1.85,1.85]){box(p,.2,5.1,.25,gold,x,2.55,front+.1);sphere(p,.32,lit,x,5.2,front+.1,1.2)}
 const rows=Math.max(1,Math.min(4,Math.floor(h*.68/4.5))),cols=Math.max(2,Math.min(4,Math.floor(w/3.5)));
 for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
  let x=(col-(cols-1)/2)*(w*.72/cols),y=6.5+row*4.1;if(y>h*.73||Math.abs(x)<1.9&&row===0)continue;
  let z=round?Math.sqrt(Math.max(1,(w*.45)**2-x*x))+.12:front;
  if(index%4===0){cylinder(p,.85,.85,.24,gold,x,y,z,12).rotation.x=Math.PI/2;cylinder(p,.65,.65,.28,lit,x,y,z+.15,12,.7).rotation.x=Math.PI/2}
  else{box(p,1.7,2.25,.35,gold,x,y,z);box(p,1.38,1.95,.4,lit,x,y,z+.1,.65);box(p,.12,2,.45,r,x,y,z+.33);box(p,1.44,.12,.45,r,x,y,z+.33);box(p,2.1,.22,.8,snow,x,y-1.22,z+.2)}
 }
 // Side windows and timber ribs remain visible from winding side streets.
 for(const side of [-1,1])for(let i=0;i<3;i++){let x=side*(w*.5+.12),z=(i-1)*d*.27;if(!round){box(p,.25,2.2,1.7,gold,x,5.2,z);box(p,.3,1.8,1.35,lit,x+side*.12,5.2,z,.5);box(p,.35,.18,2,snow,x,4,z)}}
 if(!round){for(const x of [-w*.48,w*.48])box(p,.22,Math.min(h*.66,15),.25,gold,x,Math.min(h*.66,15)/2,front);box(p,w+.4,.3,.6,snow,0,h*.64,front-.16)}
 wreath(p,index%2?-w*.27:w*.26,Math.max(4.5,Math.min(h*.45,9)),front+.65,.8+index%3*.15);
 if(index%3===0)balcony(p,w*.55,Math.min(10,h*.57),front,gold);
 garland(p,[-w*.45,7.8,front+.5],[w*.45,7.8,front+.5],lit,.65);
 if(index%3===1){for(const side of [-1,1]){let x=side*(w*.5+1);cylinder(p,.4,.5,5,'#a84c61',x,2.5,front,10);for(let j=0;j<4;j++)ringAt(p,x,1+j,front,.45,snow);sphere(p,.6,lit,x,5.4,front,.6)}}
 if(index%4===2){box(p,1.8,4,1.8,r,w*.28,h*.8,-d*.3);box(p,2.3,.4,2.3,snow,w*.28,h*.8+2,-d*.3)}
 if(index%5===0){star(p,1.2,gold,-w*.35,h*.76,front+.2,.8);star(p,.7,gold,w*.33,h*.85,front+.2,.8)}
 return {hinge,localZ};
}
function ringAt(p,x,y,z,r,c){let a=torus(p,r,.13,c,x,y,z);a.rotation.x=Math.PI/2}

// The visitor can approach a parcel from any direction. Rear elevations have their
// own lit galleries and side streets have projecting lanterns, never blank slabs.
function allAround(p,t,w,h,d,c,r,index){
 const round=['cocoa','theater','lantern','hat','observatory','planet','candy','cake','macaron','bottle','icecream','flower','mushroom','windmill','teapot','lighthouse','star'].includes(t);
 if(round){
  let rad=w*({mushroom:.31,windmill:.42,lighthouse:.4,flower:.43,icecream:.39,hat:.48,theater:.5,planet:.51,observatory:.51,cake:.53,macaron:.49,teapot:.44}[t]??.46);
  let yy=Math.min(h*.25,6.5);
  for(let i=1;i<8;i++){
   let a=i*Math.PI/4,face=group(p,Math.sin(a)*(rad+.12),yy,Math.cos(a)*(rad+.12),a);
   cylinder(face,.82,.82,.28,gold,0,0,.08,12).rotation.x=Math.PI/2;
   cylinder(face,.61,.61,.34,lit,0,0,.23,12,.65).rotation.x=Math.PI/2;
   box(face,.1,1.2,.2,r,0,0,.48);box(face,1.2,.1,.2,r,0,0,.48);
   box(face,1.9,.2,.65,snow,0,-.95,.2);
   if(i%2===1){sphere(face,.22,lit,0,1.4,.3,.8);line(face,[[-.7,1.4,.2],[0,1.05,.35],[.7,1.4,.2]],'#2c6654',.1)}
  }
  if(!['cake','macaron','teapot'].includes(t)){ring(p,rad+.1,Math.min(h*.55,12),gold,.16);ring(p,rad+.18,Math.min(h*.55,12)+.2,snow,.12)}
  return;
 }
 if(t==='crystal'){
  for(let i=0;i<8;i++){let a=i*Math.PI/4;star(p,.7,lit,Math.sin(a)*w*.45,2.6+Math.cos(a)*.4,Math.cos(a)*d*.48,.5)}
  return;
 }
 let ww=w*({nest:.7,violin:.75,crescent:.65}[t]??1);
 let hh=h*({gift:1,books:.5,spiral:.65,arch:.85,bridge:.95,shell:.4,terrace:.24,fan:.55,sewing:.8,waffle:.75}[t]??.56);
 const rear=group(p,0,0,-d*.5-.14,Math.PI);
 // Snow-lined cornices, timber divisions and separated window bays give depth.
 box(rear,ww+.4,.28,.7,snow,0,hh,.1);
 box(rear,ww+.4,.2,.5,gold,0,.85,.1);
 for(let x=-ww*.46;x<=ww*.47;x+=ww*.46)box(rear,.21,hh,.26,r,x,hh*.5,.12);
 const rows=hh>17?4:hh>11?3:hh>6?2:1;
 const cols=ww>16?5:ww>11?4:3;
 for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
  let x=(col-(cols-1)/2)*(ww*.78/cols),y=2.5+row*((hh-4)/Math.max(1,rows-1));
  if(['arch','bridge'].includes(t)&&Math.abs(x)<ww*.23&&y<h*.65)continue;
  box(rear,1.65,2,.4,gold,x,y,.12);box(rear,1.32,1.7,.44,lit,x,y,.28,.6);
  box(rear,.12,1.8,.47,r,x,y,.52);box(rear,1.45,.13,.47,r,x,y,.52);
  box(rear,2,.24,.8,snow,x,y-1.1,.3);
  if(index%3===1){box(rear,.35,2.15,.2,r,x-1,y,.2);box(rear,.35,2.15,.2,r,x+1,y,.2)}
 }
 garland(rear,[-ww*.46,Math.max(4,hh-.65),.5],[ww*.46,Math.max(4,hh-.65),.5],lit,.8);
 if(hh>8)wreath(rear,0,Math.min(hh*.6,8),.62,index%2?1.1:.85);
 if(index%5===0&&hh>10)balcony(rear,ww*.5,Math.min(hh*.57,8),.3,gold);
 // Side-wall bays are capped at the actual lower volume, avoiding floating trim.
 for(const side of [-1,1]){
  const face=group(p,side*(ww*.5+.13),0,0,side*Math.PI/2);
  box(face,d+.4,.25,.65,snow,0,Math.min(hh,12),.1);
  for(let k=-1;k<=1;k++){
   let x=k*d*.28,y=Math.min(hh*.62,8.8);
   if(y>6){box(face,1.7,2,.3,gold,x,y,.15);box(face,1.35,1.7,.35,lit,x,y,.32,.5);box(face,.1,1.8,.4,r,x,y,.52);box(face,2,.2,.7,snow,x,y-1.1,.2)}
  }
  // A warm glass lantern hanging clear of each side reads well at street level.
  line(face,[[-d*.33,4.7,.1],[-d*.33,4.7,1],[-d*.33,4.25,1]],gold,.1);
  box(face,.55,.85,.55,gold,-d*.33,3.9,1);box(face,.42,.66,.58,lit,-d*.33,3.9,1,.8);
 }
}

export function buildArchitecture(scene){
 const root=group(scene),colliders=[],landmarks=[],buildings=[];
 parcels.forEach(([type,name,x,z,w,h,d,c,r,rot],i)=>{
  // Southern shops address the entrance promenade; other fronts face the
  // curved inner streets. This keeps entry viewpoints lively on both sides.
  const facing=z>70&&Math.abs(x)<85?Math.atan2(-x,-8):Math.atan2(-x,-z);
  // Keep the bell house parallel to the narrow strip between the road and canal.
  const rotation=type==='bell'?2.98:facing+(rot%1)*.08;
  const p=group(root,x,.08,z,rotation);p.name=name;
  box(p,w+1.8,.35,d+1.8,'#496374',0,.05,0);
  special(p,type,w,h,d,c,r);const door=decorate(p,type,w,h,d,c,r,i);allAround(p,type,w,h,d,c,r,i);
  const sign=createStoreSign(p,name,{doorZ:door.localZ,size:Math.min(1.8,w/5.6),color:r,type});
  const radius=Math.max(w,d)*.51;
  const id=`parcel-${i+1}`,normalX=Math.sin(rotation),normalZ=Math.cos(rotation),approachRadius=Math.max(radius+.7+1.5,door.localZ+2.5);
  const entrance={x:x+normalX*door.localZ,z:z+normalZ*door.localZ,normalX,normalZ,localZ:door.localZ,approach:{x:x+normalX*approachRadius,z:z+normalZ*approachRadius},hinge:door.hinge,sign};
  colliders.push({x,z,r:radius,buildingId:id});
  buildings.push({id,type,name,x,z,rotation,color:c,accent:r,entrance,sign,shape:type,detail:`${type}専用の立体屋根・付属物、${i%4===0?'円形窓':'十字桟窓'}、${i%3===0?'張り出しバルコニー':i%3===1?'キャンディ柱':'煙突'}、${i%5===0?'吊り星':'立体リース'}`,width:w,height:h,depth:d});
  if(['bell','gift','ship','observatory','candy','flower'].includes(type))landmarks.push({name,x,z});
  // Pairs of unequal trees and parcel-specific small objects soften the boundaries.
  if(type==='bell'){pine(p,-8,1,5);pine(p,8,1,4);}
  else if(i%2===0){pine(p,-w*.6-1,-d*.3,5+i%4);pine(p,w*.55+1,-d*.5,4+(i*3)%5)}
  if(i%4===0){box(p,1.7,1.5,1.7,'#8e4154',-w*.55,.8,d*.52);box(p,1.8,.17,1.8,gold,-w*.55,1.2,d*.52);box(p,.18,1.6,1.8,gold,-w*.55,.8,d*.52)}
  if(i%4===1){sphere(p,.8,snow,w*.62,.8,d*.4);sphere(p,.57,snow,w*.62,1.95,d*.4);cylinder(p,.7,.7,.25,dark,w*.62,2.45,d*.4);cylinder(p,.45,.45,.6,dark,w*.62,2.8,d*.4);sphere(p,.1,gold,w*.62,2,d*.4+.55)}
 });
 return {root,colliders,landmarks,count:parcels.length,buildings};
}

