import {THREE,box,sphere,cylinder,cone,torus,line,group,label,star} from './kit.js';

const GOLD='#d8ad64',INK='#18323f',PAPER='#e5dbbf',WOOD='#654633';
function floor(c,color){box(c.root,c.W,.32,c.D,color,0,-.18,0)}
function beam(p,a,b,r,color=GOLD){const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b),d=vb.clone().sub(va);const m=cylinder(p,r,r,d.length(),color,...va.add(vb).multiplyScalar(.5).toArray(),8);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m}
function frame(c,color){for(const side of [-1,1])box(c.root,(c.W-5.4)/2,c.H,.35,color,side*(c.W+5.4)/4,c.H/2,c.D/2);box(c.root,5.4,c.H-6.2,.35,color,0,(c.H+6.2)/2,c.D/2);for(const x of [-2.6,2.6])box(c.root,.22,6,.5,color,x,3,c.D/2-.3);box(c.root,5.4,.22,.5,color,0,6,c.D/2-.3);label(c.root,c.building.name,0,c.H-1.3,-c.D/2+.4,{size:1.1,bg:color});}
function lamp(p,x,y,z,color='#ffe3a0'){cylinder(p,.35,.7,.5,GOLD,x,y,z,10);sphere(p,.25,color,x,y-.25,z,.7);beam(p,[x,y+.3,z],[x,y+2,z],.035,INK)}
function ring(p,r,t,color,x,y,z){const m=torus(p,r,t,color,x,y,z);m.rotation.x=Math.PI/2;return m}
function book(p,x,y,z,h,color){box(p,.25,h,.6,color,x,y+h/2,z);box(p,.18,.04,.03,GOLD,x,y+h*.8,z+.31)}
function gear(p,x,y,z,r,color){const g=group(p,x,y,z);torus(g,r,.12,color);for(let i=0;i<12;i++){const a=i*Math.PI/6,m=box(g,.25,.45,.3,color,Math.sin(a)*r,Math.cos(a)*r,0);m.rotation.z=-a}return g}
function boxGift(p,x,y,z,w=1,color='#a44e60'){box(p,w,w,w,color,x,y+w/2,z);box(p,w*1.03,w*.12,w*1.03,GOLD,x,y+w*.65,z);box(p,w*.13,w*1.03,w*1.04,GOLD,x,y+w/2,z);torus(p,w*.2,.06,GOLD,x-w*.15,y+w+.1,z);torus(p,w*.2,.06,GOLD,x+w*.15,y+w+.1,z)}
function station(c,name,desc,x,z,game=false){c.station(name,desc,x,z,game)}
function artisan(c,x,z,color,pose=0){const g=group(c.root,x,0,z,pose);for(let s of [-1,1]){box(g,.25,.75,.3,'#566b72',s*.26,.5,0);box(g,.4,.22,.65,'#c3b08a',s*.26,.15,.1);beam(g,[s*.53,1.6,0],[s*.8,1.15,.35],.12,'#aeb8aa')}box(g,1.05,1.05,.65,color,0,1.35,0);box(g,.85,.75,.75,'#bba985',0,2.22,0);box(g,.67,.24,.1,INK,0,2.24,.41);for(let s of [-1,1])sphere(g,.06,'#98d7cb',s*.18,2.25,.49,.4);c.solid(x,z,.66);return g}
function note(p,x,y,z,w=.7,h=.9,rotation=0){const g=group(p,x,y,z,rotation);box(g,w,.025,h,PAPER);for(let i=0;i<4;i++)box(g,w*.65,.007,.015,'#786f61',0,.02,-h*.3+i*h*.15);return g}
function ceramic(p,x,y,z,color=PAPER,r=.25){cylinder(p,r,r*.8,.36,color,x,y+.18,z,12);cylinder(p,r*.84,r*.84,.015,'#54392c',x,y+.37,z,12);torus(p,r*.5,.038,color,x+r,y+.22,z);ring(p,r*1.42,.033,color,x,y+.02,z)}
function detailBell(c){const p=c.root;for(let s of [-1,1])for(let j=0;j<6;j++){let z=-12+j*4.5;for(let y of [1.2,2.1]){box(p,.08,.05,3.6,'#927e71',s*12.73,y,z);box(p,.08,.8,.06,'#927e71',s*12.72,y+.4,z+(j%2?1:-1))}}
 for(let i=0;i<3;i++){const x=-7+i*7;torus(p,1.2,.09,GOLD,x,10.8,-15.65);for(let j=0;j<12;j++){let a=j*Math.PI/6;beam(p,[x+Math.sin(a)*.95,10.8+Math.cos(a)*.95,-15.5],[x+Math.sin(a)*1.1,10.8+Math.cos(a)*1.1,-15.5],.025,PAPER)}beam(p,[x,10.8,-15.4],[x+.4,11.5,-15.4],.045,PAPER);line(p,[[x+1.8,13,-9],[x+1.8,9,-7],[x+1.8,5,-7]],'#b7a27a',.045)}
 for(let i=0;i<8;i++){let x=-9.5+i*.7;box(p,.45,.08,.25,'#647780',x,1.46,5.1);beam(p,[x,1.5,5.15],[x,1.5,5.65],.035,WOOD)}note(p,-8,1.43,3.4,1.1,.8,.2);cylinder(p,.2,.25,.6,'#9e6c4e',-5.1,1.7,3.1,10);beam(p,[-5,2,3.1],[-4.6,2.1,3.1],.035);
 const bot=artisan(c,-7,6.6,'#567b7c',Math.PI);box(bot,.7,.65,.04,'#ab8c60',0,1.25,.37);cylinder(bot,.55,.55,.25,'#6c6978',0,2.72,0,12);torus(bot,.16,.045,GOLD,.2,2.27,.5);label(p,'PHASE · I  II  III',-7,2.7,3.1,{size:.5,bg:INK});}
function detailCocoa(c){const p=c.root;for(let s of [-1,1])for(let z=-12;z<12;z+=4){const g=group(p,s*12.58,5,z,s<0?Math.PI/2:-Math.PI/2);box(g,2.7,4.5,.08,'#233f59',0,0,0);box(g,2.65,.7,.05,'#b2cdd1',0,-1.8,.1);for(let i=0;i<3;i++){const hh=.7+i*.25;cone(g,.48,hh,'#476b6d',-.8+i*.8,-1.25,.13,7);cone(g,.4,hh*.5,'#d2ded4',-.8+i*.8,-1,.17,7)}for(let k=0;k<8;k++)sphere(g,.025,PAPER,Math.sin(k*2.4)*1.1,-.5+(k*.37%2.3),.15,.3);for(let xx of [-1.45,0,1.45])box(g,.09,4.8,.18,GOLD,xx,0,.18);for(let yy of [-2.4,0,2.4])box(g,3,.1,.18,GOLD,0,yy,.18);box(g,3.4,.2,.65,'#bea27b',0,-2.5,.12);for(let xx of [-1.8,1.8]){box(g,.4,5,.16,'#7e3f50',xx,0,.21);torus(g,.23,.055,GOLD,xx,-.8,.35)}}
 for(let z of [7,11])for(let x of [-7,7]){ceramic(p,x-.5,1.92,z,'#b9cab6');ceramic(p,x+.65,1.92,z+.25);note(p,x,1.92,z-.65,.75,.55,.3);cylinder(p,.26,.32,.12,'#bd8c57',x,1.99,z+.7,12);for(let k=0;k<3;k++){let a=k*2.1,xx=x+Math.sin(a)*2,zz=z+Math.cos(a)*2;for(let s of [-1,1])beam(p,[xx+s*.25,.1,zz],[xx+s*.25,1.1,zz],.06,WOOD);const ch=group(p,xx,0,zz,a);box(ch,.8,.9,.12,'#7f4c55',0,1.65,.38);for(let sx of [-.34,.34])beam(ch,[sx,.9,.38],[sx,2.1,.38],.045,GOLD);c.solid(xx,zz,.5)}}
 for(let z=-8;z<3;z+=1.3){box(p,.07,1.35,.6,'#9b7151',4.72,.78,z);box(p,.1,.09,.7,GOLD,4.67,1.35,z)}for(let i=0;i<5;i++){cylinder(p,.24,.26,.8,['#8f7151','#789d90','#c9a967'][i%3],8.2,2.4,-6+i*1.1,10);cylinder(p,.28,.28,.1,GOLD,8.2,2.85,-6+i*1.1,10);box(p,.25,.23,.04,PAPER,8.2,2.4,-5.72+i*1.1)}
 const grinder=group(p,5.6,2,-7.6);box(grinder,.8,1,.8,WOOD,0,.5,0);cone(grinder,.65,.8,GOLD,0,1.4,0,16);beam(grinder,[0,1.85,0],[.7,1.85,0],.055);cylinder(grinder,.11,.11,.3,INK,.7,1.95,0,8);note(p,5.4,2.03,-1,1.1,.8,-.3);for(let j=0;j<9;j++)sphere(p,.07,'#72503c',6.5+(j%3)*.15,2.05,-1+(Math.floor(j/3)*.12));
 for(let s of [-1,1]){torus(p,.65,.07,'#795e41',-7+s*.8,3.1,-2.92);for(let k=0;k<6;k++){let a=k*Math.PI/3;beam(p,[-7+s*.8,3.1,-2.83],[-7+s*.8+Math.sin(a)*.5,3.1+Math.cos(a)*.5,-2.83],.025,GOLD)}}
 label(p,'MOON BLEND',0,6.8,-14.65,{size:1.2,bg:'#28433e'});for(let j=0;j<4;j++){box(p,3.2-j*.35,.035,.03,PAPER,-.4,5.5-j*.4,-14.6);box(p,.5,.035,.03,GOLD,2,5.5-j*.4,-14.6)}
 const bot=artisan(c,9.8,1,'#6c8b7c',-Math.PI/2);box(bot,.72,.9,.05,PAPER,0,1.13,.36);box(bot,.74,.14,.76,'#e5d8bc',0,2.65,0);cylinder(bot,.35,.42,.4,'#e5d8bc',0,2.88,0,12);ceramic(bot,.82,1.18,.35,'#d6b98a',.16);}
function detailPaper(c){const p=c.root;for(let s of [-1,1]){for(let i=0;i<7;i++){let x=s*7+(i%3-1)*1.3,z=-3+Math.floor(i/3)*2;const g=group(p,x,1.79,z,i*.4);torus(g,.15,.03,'#ae8b65',-.2,0,0).rotation.x=Math.PI/2;torus(g,.15,.03,'#ae8b65',.2,0,0).rotation.x=Math.PI/2;beam(g,[-.2,0,.15],[.25,0,.8],.025,'#94a8a6');beam(g,[.2,0,.15],[-.25,0,.8],.025,'#94a8a6')}for(let i=0;i<6;i++){let g=box(p,1.3,.035,.8,['#c2a998','#a6bca4','#d6c4a3'][i%3],s*7+(i%2-.5)*2,1.85,-3+i*.8);g.rotation.y=i*.2}}
 const cutter=group(p,7,1.78,2);box(cutter,2,.09,1.4,'#566c65');beam(cutter,[-.9,.1,-.5],[.9,.1,-.5],.045);for(let k=0;k<10;k++)box(cutter,.02,.01,1.2,PAPER,-.8+k*.17,.055,0);
 const bot=artisan(c,-10,1,'#a37c75',Math.PI/2);box(bot,.7,.9,.05,'#d3c6aa',0,1.1,.38);cone(bot,.65,.4,'#c6b99b',0,2.8,0,4);const sheet=box(bot,1,.035,.9,PAPER,.8,1.25,.5);sheet.rotation.z=-.3;
 for(let i=0;i<9;i++){const g=group(p,-10+i*2.5,5.5,-15.5);g.rotation.z=(i%3-1)*.15;box(g,1.7,2,.12,'#5b746c');box(g,1.4,1.7,.14,PAPER,0,0,.1);star(g,.5,['#779b8e','#bd9d80','#a993ac'][i%3],0,0,.2,0);beam(p,[-10+i*2.5,6.7,-15.5],[-10+i*2.5,8.5,-15.5],.022,GOLD)}
 for(let x of [-9,-5,5,9])for(let y of [1,2,3,4])box(p,.5,.13,.03,'#5e6557',x,y,-11.32);}
function detailTheatre(c){const p=c.root;for(let s of [-1,1]){for(let i=0;i<4;i++){const g=group(p,s*12.3,3,-9+i*6,s<0?Math.PI/2:-Math.PI/2);box(g,2.4,3,.2,'#9d7a56');box(g,2.1,2.7,.2,'#24424c',0,0,.15);star(g,.65,'#c9ae75',0,.35,.3,0);for(let k=0;k<3;k++)box(g,1.3-k*.2,.05,.03,PAPER,0,-.65-k*.22,.3)}line(p,[[s*10,8,-10],[s*11,7,-5],[s*11,1,-5]],'#a99972',.035)}
 for(let i=0;i<6;i++){sphere(p,.12,'#f0d3a0',-7.5+i*3,.85,-6.4,.6);cylinder(p,.18,.22,.18,GOLD,-7.5+i*3,.68,-6.4,10)}
 const cue=group(p,9,0,5);box(cue,2.4,2,2,WOOD,0,1,0);const top=box(cue,2.6,.1,2.2,'#b6956e',0,2.1,0);for(let j=0;j<5;j++){cylinder(cue,.12,.12,.25,j%2?'#9d6d77':'#70a995',-.8+j*.4,2.3,-.4,10);beam(cue,[-.8+j*.4,2.2,.3],[-.8+j*.4,2.65,.1],.035,GOLD)}note(cue,0,2.2,.65,1.8,.6);c.solid(9,5,1.6);
 const bot=artisan(c,10.7,7,'#55698a',Math.PI);cylinder(bot,.5,.5,.6,'#536079',0,2.9,0,10);torus(bot,.16,.03,GOLD,-.2,2.25,.5);beam(bot,[-.8,1.15,.35],[-1.2,2.3,.4],.025,PAPER);}
function detailViolin(c){const p=c.root;for(let s of [-1,1])for(let j=0;j<6;j++){const z=-12+j*4.8,g=group(p,s*12.55,6,z,s<0?Math.PI/2:-Math.PI/2);box(g,2.2,3.1,.1,'#283a54');for(let k=0;k<4;k++){box(g,1.7,.025,.04,GOLD,0,-.4+k*.3,.15);sphere(g,.11,PAPER,-.5+k*.3,-.25+k*.3,.2)}}
 const bench=group(p,-8,0,8);box(bench,5,.2,1.8,'#9d7157',0,1.4,0);for(let x of [-2,2])for(let z of [-.6,.6])box(bench,.14,1.3,.14,WOOD,x,.65,z);for(let i=0;i<3;i++){const rosin=box(bench,.4,.2,.4,'#b77f3d',-1.5+i*1.4,1.6,0);torus(bench,.22,.025,GOLD,-1.5+i*1.4,1.75,0).rotation.x=Math.PI/2}c.solid(-8,8,2.3);
 const bot=artisan(c,6,5,'#66758a',-.5);box(bot,.5,.8,.06,'#d6c7a7',0,1.3,.37);sphere(bot,.07,GOLD,0,1.5,.45);sphere(bot,.07,GOLD,0,1.2,.45);const violin=group(bot,.7,1.7,.5,-.8);sphere(violin,.32,'#b47b42').scale.set(.7,1.4,.3);box(violin,.1,.7,.1,WOOD,0,.5,0);beam(bot,[-.8,1.4,.4],[1.1,2.1,.4],.025,PAPER);
 for(let j=0;j<5;j++){const z=-11+j*5;box(p,1.4,.15,1,'#9d7c58',8,1,z+1.7);for(let s of [-1,1])beam(p,[8+s*.5,.1,z+1.7],[8+s*.5,1,z+1.7],.065,WOOD);c.solid(8,z+1.7,.8)}}
function detailLantern(c){const p=c.root;for(let x of [-7,7]){for(let j=0;j<9;j++){const z=-6+(j%3)*1.2,xx=x+(Math.floor(j/3)-1)*1.2;box(p,.6,.035,.85,'#bba068',xx,2.05,z);for(let k=0;k<5;k++)box(p,.035,.01,.75,INK,xx-.22+k*.11,2.08,z)}note(p,x,2.08,-3.5,1.6,.7)}
 for(let s of [-1,1])for(let j=0;j<5;j++){const z=-10+j*5;for(let k=0;k<3;k++){const g=torus(p,.8+k*.2,.06,['#a2764f','#aebb9f','#788f9c'][k],s*12.5,4,z);g.rotation.y=Math.PI/2}box(p,.6,.1,2.6,WOOD,s*12.3,2.6,z)}
 const bench=group(p,8,0,8);box(bench,4.5,.2,2.5,'#9d784d',0,1.7,0);for(let x of [-1.9,1.9])for(let z of [-1,1])box(bench,.12,1.6,.12,WOOD,x,.8,z);for(let j=0;j<6;j++){torus(bench,.2,.035,GOLD,-1.7+j*.65,1.85,0).rotation.x=Math.PI/2;beam(bench,[-1.7+j*.65,1.83,.1],[-1.7+j*.65,1.83,.7],.03,'#9eb4b1')}c.solid(8,8,2.4);
 const bot=artisan(c,6,10,'#b48353',Math.PI);box(bot,.75,.85,.05,'#4f5c65',0,1.1,.37);cylinder(bot,.55,.7,.3,'#826446',0,2.73,0,8);const light=group(bot,.8,1,.55);cylinder(light,.22,.22,.5,PAPER,0,.2,0,6,.35);cone(light,.32,.2,GOLD,0,.55,0,6);}
function detailArcade(c){const p=c.root;for(let s of [-1,1])for(let z of [-9,-1,7]){const g=group(p,s*9,0,z,s>0?-.25:.25);for(let k=0;k<3;k++){torus(g,.25,.04,GOLD,-1+k,1.4,3.1);sphere(g,.16,k%2?'#6cc0ad':'#bb6783',-1+k,1.4,3.18,.2)}box(g,1,.55,.06,INK,0,.6,3.05);box(g,.12,.35,.08,GOLD,.2,.6,3.1);for(let y of [.3,.55,.8])box(g,1.2,.04,.07,'#a5a891',-1,.4+y,3.1);box(g,2,.35,.05,'#6e9b9b',0,3.2,-2.7);for(let j=0;j<8;j++)box(g,.13,.2,.03,GOLD,-.7+j*.2,3.2,-2.66)}
 for(let i=0;i<9;i++){const x=-12+i*3;star(p,.3,['#b897c0','#a8c9a3','#e0bd77'][i%3],x,7,-15.6,.4);box(p,.05,2,.06,'#637c8b',x,5.4,-15.65)}
 const robot=artisan(c,5.8,9,'#786591',-.7);box(robot,.6,.3,.06,'#d2aa65',0,1.6,.37);for(let i=0;i<3;i++)sphere(robot,.055,'#aee7c1',-.2+i*.2,1.6,.43,.5);torus(robot,.42,.08,'#ccab73',0,2.65,0).rotation.x=Math.PI/2;note(p,-9,1.98,10,.8,.6,.2);}
function detailPost(c){const p=c.root;for(let j=0;j<28;j++){let x=5+(j%4)*1.6,y=1+Math.floor(j/4)*1.1;torus(p,.1,.025,GOLD,x,y-.24,-11.22);for(let k=0;k<2;k++)box(p,.7,.04,.03,'#6f654f',x,y+.12+k*.13,-11.23)}
 for(let j=0;j<8;j++){let x=-11+(j%4)*1.3,z=6+Math.floor(j/4)*2.1;box(p,1,.4,1.4,'#a68b5e',x,.2,z);box(p,1.03,.07,1.43,'#d2b985',x,.3,z);box(p,.38,.025,.7,PAPER,x,.42,z);c.solid(x,z,.65)}
 const fan=group(p,-9,5,9);fan.userData.dynamic=true;cylinder(fan,.4,.4,.6,GOLD,0,0,0,12).rotation.x=Math.PI/2;for(let i=0;i<4;i++){let a=i*Math.PI/2,b=box(fan,.45,2,.15,'#7f9e91',Math.sin(a)*.8,Math.cos(a)*.8,0);b.rotation.z=-a}c.animated.push(t=>fan.rotation.z=t*.6);beam(p,[-9,1,9],[-9,5,9],.15,WOOD);c.solid(-9,9,.8);
 const bot=artisan(c,9,7,'#779887',Math.PI);box(bot,.8,.7,.05,'#a98760',0,1.2,.4);line(bot,[[-.5,1.8,.38],[.3,1,.43],[.5,.8,.4]],PAPER,.05);box(bot,.6,.35,.12,PAPER,-.8,1.15,.43);cone(bot,.55,.35,'#5f797d',0,2.8,0,8);cylinder(p,.2,.2,.4,'#86604f',8,1.9,3,8);cylinder(p,.35,.35,.1,'#b05f65',8,1.72,3,12);}
function detailGift(c){const p=c.root;for(let side of [-1,1]){for(let j=0;j<6;j++){let z=-13+j*5;for(let k=0;k<4;k++)box(p,.12,1.2,.12,'#c99c7f',side*15.5,3+k*1.5,z);let g=torus(p,.8,.09,'#ab8d65',side*15.45,8,z);g.rotation.y=Math.PI/2}}
 for(let i=0;i<8;i++){const g=group(p,5+(i%4)*1.2,1.85,-5+Math.floor(i/4)*1.6);box(g,.65,.08,.85,['#9cae8a','#bf9ba3','#c5b17e'][i%3]);for(let k=0;k<3;k++)box(g,.5,.01,.02,PAPER,0,.05,-.2+k*.15);torus(g,.13,.025,GOLD,.1,.1,.3).rotation.x=Math.PI/2}beam(p,[9.4,2,-6],[9.4,2,-2],.04);for(let k=0;k<14;k++)box(p,.25,.01,.03,INK,9.4,2.05,-5.8+k*.25);
 const bot=artisan(c,7,-.6,'#8c526c',Math.PI);box(bot,.8,.85,.05,'#b9c1aa',0,1.13,.38);box(bot,.7,.12,.72,'#698574',0,2.66,0);cone(bot,.42,.6,'#698574',0,2.95,0,8);torus(bot,.15,.035,GOLD,-.75,1.25,.4);beam(bot,[-.8,1.2,.4],[-.4,1.3,.7],.025,'#b5c7bc');}
function detailBooks(c){const p=c.root;for(let side of [-1,1])for(let j=0;j<4;j++){const z=-12+j*7;for(let y of [2,4,6,8]){const g=group(p,side*15.4,y,z,side<0?Math.PI/2:-Math.PI/2);for(let i=0;i<7;i++)book(g,-.9+i*.28,0,0,.6+(i%3)*.15,['#916f75','#759485','#b49a69'][i%3]);}}
 for(let j=0;j<4;j++){let x=7+j*1.2;box(p,.9,.2,1.2,'#b6a487',x,.1,11);box(p,.85,.15,1.15,'#6e8885',x,.28,11);box(p,.8,.12,1.1,'#967780',x,.43,11);c.solid(x,11,.65)}
 const lectern=group(p,7,0,6);box(lectern,2,1.6,1.3,'#765a43',0,.8,0);box(lectern,2.5,.15,2,PAPER,0,1.75,0).rotation.x=-.12;note(lectern,0,1.86,0,1.7,1.2);torus(lectern,.38,.04,GOLD,.6,1.95,0).rotation.x=Math.PI/2;beam(lectern,[.9,1.95,.2],[1.3,1.95,.6],.04);c.solid(7,6,1.5);
 const bot=artisan(c,-9,11,'#647f83',-.4);box(bot,.7,.9,.05,'#967c5b',0,1.1,.37);for(let side of [-1,1])torus(bot,.18,.04,GOLD,side*.2,2.25,.5);box(bot,.9,.12,.9,'#8b6b52',0,2.68,0);book(bot,.8,1.15,.45,.7,'#806774');}

function bellRoom(c){const p=c.root;floor(c,'#4b4342');frame(c,'#6d3447');
 for(const s of [-1,1]){box(p,.4,c.H,c.D,'#473e52',s*c.W/2,c.H/2,0);for(let z=-14;z<=12;z+=5.2){cylinder(p,.38,.55,13,'#b09066',s*10.8,6.5,z,10);beam(p,[s*10.8,10,z],[s*5,15,z],.18);torus(p,1.2,.1,GOLD,s*11.75,7,z).rotation.y=Math.PI/2;lamp(p,s*8,10,z)}}
 box(p,c.W,15,.4,'#433649',0,7.5,-c.D/2);for(let z=-14;z<14;z+=1.4){box(p,5,.04,.045,GOLD,0,.03,z);for(let x of [-8,8])box(p,4,.04,1.1,'#675463',x,.02,z)}
 for(let i=0;i<3;i++){const x=-7+i*7,g=group(p,x,13,-9);g.userData.dynamic=true;beam(g,[0,0,0],[0,-7,0],.09);cylinder(g,1.1,1.8,2.4,GOLD,0,-8,0,20);ring(g,1.8,.14,'#865a3a',0,-9.2,0);sphere(g,.3,'#4e3b30',0,-9.5,0);c.animated.push(t=>g.rotation.z=Math.sin(t*(.85+i*.07)+i)*.14);if(i!==1)c.solid(x,-9,2.1)}
 for(let i=0;i<5;i++){const x=-9+i*4.5;gear(p,x,6,-c.D/2+.4,1.2,'#af8954');beam(p,[x,6,-14],[x,12,-14],.08)}
 const desk=group(p,-7,0,4);box(desk,6,1.4,3,WOOD,0,.7,0);for(let i=0;i<3;i++){cylinder(desk,.65,.65,.3,'#626b70',i*1.7-1.7,1.55,0,16);beam(desk,[i*1.7-1.7,1.7,0],[i*1.7-1.7,2.6,-.4],.07)}c.solid(-7,4,3.1);
 station(c,'三鐘クラッチ盤','塔の三本の振り子へ別々のクラッチがつながっている。静止ではなく、揃って揺れ続けることが完成の条件。',-3.6,4,true);station(c,'冬至の低音鐘','薄い縁、太い胴、長い舌。鐘の重さを支える梁は街の古い橋から移されたもの。',-7,-5.8);station(c,'時を分ける歯車壁','一日の長さを五つの比率へ分け、各鐘の振り子へ動きを渡す機械。',7,-11.5);
}
function cocoaRoom(c){const p=c.root;floor(c,'#7d5540');frame(c,'#774b40');
 for(let s of [-1,1]){box(p,.4,11,c.D,'#623c3b',s*c.W/2,5.5,0);for(let z=-12;z<12;z+=4){box(p,.2,5,2.8,'#3a5463',s*(c.W/2-.25),5,z);box(p,.35,.2,3.2,GOLD,s*(c.W/2-.4),2.5,z)}}box(p,c.W,11,.3,'#805741',0,5.5,-c.D/2);box(p,c.W,.25,c.D,'#4b3434',0,11,0);
 for(let z=-12;z<13;z+=3){beam(p,[-12,10,z],[0,10.8,z],.18,'#b98c58');beam(p,[0,10.8,z],[12,10,z],.18,'#b98c58')}for(let x=-11;x<12;x+=1.3)box(p,.05,.03,c.D-1,'#a17a55',x,.025,0);
 const kettle=group(p,-7,0,-5);sphere(kettle,2.1,'#b98754',0,3,0);cylinder(kettle,1.4,1.8,.5,GOLD,0,5.1,0,20);cone(kettle,1.7,.7,GOLD,0,5.5,0,20);torus(kettle,1.4,.18,GOLD,-2,3.2,0);line(kettle,[[1.8,3,0],[3.1,3.6,0],[3.3,4.8,0]],GOLD,.24);for(let i=0;i<4;i++)cylinder(kettle,.15,.2,1.2,WOOD,Math.sin(i*Math.PI/2)*1.5,.8,Math.cos(i*Math.PI/2)*1.5,8);c.solid(-7,-5,2.6);
 const steam=group(p,-4,5,-5);steam.userData.dynamic=true;for(let i=0;i<5;i++){const s=sphere(steam,.22,'#d8cdb5',Math.sin(i)*.3,i*.45,0,.05);s.scale.set(1,.4,1)}c.animated.push(t=>{steam.position.y=5.2+Math.sin(t*.7)*.25;steam.rotation.y=t*.15});
 const counter=group(p,7,0,-3);box(counter,4.5,1.8,12,'#654333',0,.9,0);box(counter,4.8,.2,12.3,'#d0b491',0,1.9,0);for(let j=0;j<8;j++){cylinder(counter,.28,.22,.6,PAPER,(j%2?1:-1)*1.4,2.3,-4.7+j*1.3,12);torus(counter,.18,.045,PAPER,(j%2?1:-1)*1.4+.3,2.35,-4.7+j*1.3)}for(let z=-8;z<3;z+=2)c.solid(7,z,2.6);
 for(let z of [7,11])for(let x of [-7,7]){cylinder(p,1.4,1.4,.2,'#ad8058',x,1.8,z,16);cylinder(p,.18,.4,1.7,WOOD,x,.85,z,8);for(let k=0;k<3;k++){let a=k*2.1;cylinder(p,.45,.45,.2,'#9f5e66',x+Math.sin(a)*2,1.15,z+Math.cos(a)*2,10)}c.solid(x,z,1.7);lamp(p,x,7.2,z)}
 for(let j=0;j<24;j++){const x=-10+(j%12)*1.7,y=3+Math.floor(j/12)*2;box(p,1.4,1,.7,j%3?'#785440':'#997852',x,y,-c.D/2+.6);box(p,1,.25,.03,PAPER,x,y,-c.D/2+1)}
 station(c,'月の熱交換器','銅釜の熱と二本の注ぎ口を操り、温度・濃さ・量がそろう一杯を仕上げる。',-3.8,-3,true);station(c,'遠い農園の豆箱','白い小票は海を渡った豆の産地帳。ローストの深さごとに木箱が分かれている。',7,-11);station(c,'窓辺の二人席','一つずつ形の違うカップを、旅人と店員が向かい合って使う小さな席。',-3.7,8);
}
function paperRoom(c){const p=c.root;floor(c,'#7d8d88');frame(c,'#6f8477');
 for(let s of [-1,1]){box(p,.35,10,c.D,'#b4bcb0',s*c.W/2,5,0);for(let z=-12;z<14;z+=3.2){box(p,.4,7,.14,'#776f57',s*(c.W/2-.25),3.5,z);box(p,.2,.1,3.1,'#776f57',s*(c.W/2-.4),3,z)}}box(p,c.W,10,.4,'#8a9b91',0,5,-c.D/2);
 for(let i=0;i<6;i++){const x=-12+i*4.8,g=box(p,5.4,.16,c.D,'#e5dfc6',x,10.7+(i%2)*1.1,0);g.rotation.z=(i%2?1:-1)*.3}for(let i=0;i<13;i++){let z=-14+i*2.3;line(p,[[-12,.03,z],[-4,.03,z+1.1],[4,.03,z-.4],[12,.03,z+1]],'#bcc7b7',.025)}
 for(let s of [-1,1]){let x=s*7;box(p,5,1.5,8,'#6d6a55',x,.75,-1);box(p,5.3,.15,8.3,'#d5cbb2',x,1.6,-1);c.solid(x,-3,2.7);c.solid(x,1,2.7);for(let j=0;j<9;j++){let q=box(p,.7,.025,1,'#e5dfc6',x+(j%3-1)*1.4,1.72+Math.floor(j/3)*.03,-3+Math.floor(j/3)*2);q.rotation.y=j*.12}}
 const mobile=group(p,0,7,-7);mobile.userData.dynamic=true;for(let j=0;j<8;j++){let a=j*Math.PI/4;beam(mobile,[0,1,0],[Math.sin(a)*5,0,Math.cos(a)*5],.03);const bird=group(mobile,Math.sin(a)*5,-.7,Math.cos(a)*5,a);for(let s of [-1,1]){const wing=cone(bird,.9,1.7,j%2?'#d4b8ab':'#c7d5b6',s*.8,0,0,3);wing.rotation.z=s*.9;}beam(bird,[0,.1,0],[0,.8,0],.02)}c.animated.push(t=>mobile.rotation.y=Math.sin(t*.2)*.3);
 for(let x of [-9,-5,5,9]){for(let y=1;y<7;y+=.55)box(p,3,.25,1.2,['#b5c8b6','#cdb0a5','#ded3a9'][Math.round(y*2)%3],x,y,-12);c.solid(x,-12,1.6)}
 station(c,'折り目の雪窓','一枚の紙を縦と横に反射させると、切り抜いた穴が四方へ広がる。',-3.5,1,true);station(c,'八羽の願い鳥','羽先に穴を開けず、一本の折り目だけで吊り下げた紙の鳥。風の弱い店内でも群れ全体が回る。',4,-7);station(c,'冬色の手漉き紙','透ける繊維と不ぞろいな端を残した紙。淡い色は雪の中で見つけた植物から採った。',7,-8.5);
}
function toyTheatre(c){const p=c.root;floor(c,'#63464e');frame(c,'#9b6470');
 box(p,c.W,12,.5,'#342b45',0,6,-c.D/2);for(let s of [-1,1]){box(p,.4,12,c.D,'#4e3d59',s*c.W/2,6,0);for(let j=0;j<6;j++)cylinder(p,.35,.35,10,j%2?'#b67b84':'#975c72',s*(c.W/2-.4),5,-12+j*5,8)}
 box(p,c.W,.3,c.D,'#293446',0,12,0);for(let i=0;i<21;i++)star(p,.14,'#d4bd8b',Math.sin(i*2.4)*13,11.7,-13+(i*3.7%27),.3);
 const stage=group(p,0,0,-10);box(stage,18,.7,7,'#9a7352',0,.35,0);box(stage,15,7,.2,'#d6c5a5',0,4,-2.8);for(let s of [-1,1]){box(stage,.7,9,1,GOLD,s*9,4.5,0);for(let k=0;k<4;k++)cylinder(stage,.35,.35,8,'#854354',s*(7+k*.55),4,.4,10)}box(stage,19,.8,1.3,GOLD,0,8.8,0);
 const puppet=group(stage,-4,2,-1);puppet.userData.dynamic=true;sphere(puppet,.65,'#c4a56f',0,2,0);box(puppet,1.1,1.6,.5,'#5d8990',0,.7,0);for(let s of [-1,1]){beam(puppet,[s*.5,1,0],[s*1.4,2,0],.12,GOLD);beam(puppet,[s*.3,0,0],[s*.65,-1.1,0],.12,INK)}c.animated.push(t=>{puppet.rotation.y=Math.sin(t*.55)*.3;puppet.position.y=2+Math.sin(t*.8)*.1});
 for(let s of [-1,1])for(let z of [1,5,9])for(let j=0;j<3;j++){let x=s*(4+j*2);box(p,1.3,.2,1.3,'#a26672',x,1,z);box(p,1.3,1.4,.2,'#a26672',x,1.7,z+.6);for(let a of [-.5,.5])beam(p,[x+a,0,z],[x+a,1,z],.07,GOLD);c.solid(x,z,.8)}
 for(let x of [-9,9]){const q=group(p,x,0,-4);cylinder(q,.3,.6,4,INK,0,2,0,8);cylinder(q,.7,.7,1.3,'#b19063',0,4,0,12).rotation.x=Math.PI/2;c.solid(x,-4,1);lamp(p,x,9,3)}
 station(c,'影役者の投影台','同じ人形でも光源の距離で影の大きさが変わる。画面の青い輪郭を影で満たそう。',-3.7,-5,true);station(c,'薄錫の主役','錫板の胴、真鍮の肘、木の頭を持つ小さな役者。左右の腕は異なる長さに作られている。',4,-7);station(c,'三列の特等席','小さな観客には前の低い椅子、大きな観客には奥の高い椅子。中央をあけて役者が客席を歩く。',4,8);
}
function violinRoom(c){const p=c.root;floor(c,'#8a6247');frame(c,'#795369');
 for(let s of [-1,1]){box(p,.4,14,c.D,'#5d627b',s*c.W/2,7,0);for(let z=-14;z<14;z+=3){let panel=box(p,.5,9,2,'#8c7866',s*(c.W/2-.4),4.5,z);panel.rotation.y=s*.18}}box(p,c.W,14,.4,'#4b536c',0,7,-c.D/2);
 for(let z=-13;z<=12;z+=5){line(p,[[-12,6,z],[-9,12,z],[0,13.7,z],[9,12,z],[12,6,z]],'#bc986b',.18);lamp(p,-7,9,z);lamp(p,7,9,z)}
 const violin=group(p,-7,0,-5);sphere(violin,2.5,'#a86e39',0,4,0).scale.set(.85,1.25,.3);sphere(violin,1.8,'#b77e42',0,6.8,0).scale.set(.9,.8,.35);box(violin,.65,5,.4,WOOD,0,9,0);torus(violin,.6,.16,'#b18658',0,11.7,0);for(let i=0;i<4;i++)beam(violin,[(i-1.5)*.13,2,.8],[(i-1.5)*.13,11,.3],.016,PAPER);for(let s of [-1,1])line(violin,[[s,3,.8],[s*1.4,4,.8],[s,5,.8]],INK,.09);c.solid(-7,-5,2.8);
 const bow=group(p,-4,4,-5);bow.userData.dynamic=true;beam(bow,[-1.8,-2,0],[1.8,4,0],.07,GOLD);beam(bow,[-1.6,-2,.1],[2,4,.1],.02,PAPER);c.animated.push(t=>bow.position.z=-5+Math.sin(t*.7)*.6);
 for(let j=0;j<5;j++){let z=-11+j*5;box(p,3,1.5,1,'#8b6350',8,.75,z);box(p,2.7,.12,2.2,PAPER,8,2,z-.2).rotation.x=-.35;for(let k=0;k<6;k++)box(p,2,.02,.02,'#4d4b4c',8,2.06+k*.04,z-.8+k*.22);c.solid(8,z,1.7)}
 for(let i=0;i<22;i++){const a=i*Math.PI/11;ring(p,2.5+i*.23,.018,i%2?'#b7956b':'#624e42',0,.04,4).scale.z=.65;}
 station(c,'冬の一弓','譜面の矢印が拍の線へ来たら、同じ向きに弓を引く。八つの音で冬の一節を奏でる。',-3.6,-2,true);station(c,'街を包む大提琴','人より大きな提琴は装飾ではなく、梁と一緒に振動する共鳴器。四本の弦は太さも違う。',-7,-9);station(c,'五つの未完の譜面','各譜面台に一人の奏者が立つ。空いている小節は訪れた人の演奏で埋めるために残した。',5,8);
}
function lanternRoom(c){const p=c.root;floor(c,'#3d4e58');frame(c,'#916644');
 for(let s of [-1,1]){box(p,.5,13,c.D,'#34495a',s*c.W/2,6.5,0);for(let z=-12;z<15;z+=4){box(p,.2,5,2,'#a46e48',s*(c.W/2-.4),5,z);for(let i=0;i<6;i++)box(p,.35,.07,2.2,GOLD,s*(c.W/2-.5),3+i*.7,z)}}box(p,c.W,13,.4,'#293f53',0,6.5,-c.D/2);
 for(let x of [-9,-5,5,9]){beam(p,[x,0,-12],[x,12,-12],.14);beam(p,[x,12,-12],[x,12,12],.14)}for(let z=-12;z<14;z+=2){box(p,3.6,.05,1.1,z%4?'#8d805a':'#5e827a',0,.04,z);box(p,4.2,.03,.07,GOLD,0,.07,z)}
 for(let j=0;j<15;j++){let x=(j%3-1)*8,z=-11+Math.floor(j/3)*5.3,y=7.5+(j%3)*1.2,g=group(p,x,y,z);g.userData.dynamic=true;beam(g,[0,1.5,0],[0,3.5,0],.035);cylinder(g,.8,.8,1.7,'#d8c397',0,0,0,6,.2);for(let k=0;k<6;k++){let a=k*Math.PI/3;beam(g,[Math.sin(a)*.85,-.9,Math.cos(a)*.85],[Math.sin(a)*.85,.9,Math.cos(a)*.85],.04,INK)}cone(g,1,.6,GOLD,0,1.1,0,6);c.animated.push(t=>g.rotation.z=Math.sin(t*.3+j)*.045)}
 for(let s of [-1,1]){box(p,5,2,5,'#72533f',s*7,1,-5);c.solid(s*7,-5,2.8);for(let j=0;j<3;j++){const g=group(p,s*7,3+j*.6,-5);g.rotation.y=j*.5;torus(g,1.25,.1,GOLD);for(let a=0;a<5;a++){const b=box(g,.45,2,.06,'#4d6370',Math.sin(a*1.2)*1,0,Math.cos(a*1.2)*.4);b.rotation.z=a*.4}}}
 station(c,'夜道へ開く三枚の窓','回る遮光板の隙間を一本の光線に合わせると、遠くの灯台に光が届く。',-3.7,-3,true);station(c,'十五灯の天井市','六角、細角、背高の灯籠。吊り棒の長さを変え、互いの光が重なりすぎない高さにした。',5,8);station(c,'真鍮の影見本','細い真鍮の板は内側から照らすと、板そのものより広い影を床に落とす。',7,-1.5);
}
function arcadeRoom(c){const p=c.root;floor(c,'#35464e');frame(c,'#725783');
 for(let s of [-1,1]){box(p,.4,10,c.D,'#354b61',s*c.W/2,5,0);for(let z=-12;z<13;z+=3.7){box(p,.12,7,.12,s<0?'#b388b3':'#79bfb3',s*(c.W/2-.3),3.5,z,.4)}}box(p,c.W,10,.4,'#4a3c65',0,5,-c.D/2);box(p,c.W,.25,c.D,'#253843',0,10,0);
 for(let z=-13;z<13;z+=4){let m=torus(p,6,.12,'#b88fbd',0,8.5,z,.4);m.scale.set(1.5,.25,1);m.rotation.x=Math.PI/2}for(let x=-14;x<15;x+=2)for(let z=-14;z<15;z+=2){let b=box(p,1.3,.04,1.3,(Math.round(x+z)%4)?'#4a6971':'#55657c',x,.03,z);b.rotation.y=Math.PI/4}
 for(let s of [-1,1])for(let k=0;k<3;k++){const x=s*9,z=-9+k*8,g=group(p,x,0,z,s>0?-.25:.25);box(g,3.5,1.6,6,'#5d4875',0,.8,0);const bed=box(g,3.1,.18,5.3,'#276b69',0,1.8,0);bed.rotation.x=-.12;for(let j=0;j<5;j++){cylinder(g,.36,.5,.3,j%2?'#cfb66a':'#b57986',Math.sin(j*2.3),2.1,-1.8+j*.85,12,.3)}box(g,3.4,3,.45,'#2b3e4b',0,3.5,-3);star(g,.8,'#efd79d',0,3.7,-2.7,.4);c.solid(x,z,3.3)}
 const ball=group(p,0,6,-11);ball.userData.dynamic=true;sphere(ball,1,'#b7d5d5',0,0,0,.2);for(let i=0;i<3;i++){let m=torus(ball,1.5+i*.35,.055,'#c9a96a');m.rotation.x=i*.7;m.rotation.y=i*.5}c.animated.push(t=>{ball.rotation.y=t*.3;ball.position.y=6+Math.sin(t)*.2});
 station(c,'銀球の冬迷宮','重力で落ちる一球を二枚のフリッパーで返し、三つのバンパーに触れさせる。',-5.2,0,true);station(c,'浮かぶマスター・ボール','競技用の銀球を百倍にした展示。周りの輪は、球がぶつかった瞬間の軌道を写している。',3.8,-10);station(c,'六台の機械式キャビネット','各台の上面には釘、バンパー、斜面が別の経路を描く。内部のベルは電子音を使わず鳴る。',5.2,8);
}
function postRoom(c){const p=c.root;floor(c,'#74684e');frame(c,'#8b7653');
 for(let s of [-1,1]){box(p,.4,12,c.D,'#64776d',s*c.W/2,6,0);for(let j=0;j<7;j++){const z=-13+j*4;box(p,.6,8,2.7,'#997d51',s*(c.W/2-.4),4,z);for(let yy=1;yy<7;yy+=1.4)box(p,.3,.08,2.7,PAPER,s*(c.W/2-.8),yy,z)}}box(p,c.W,12,.4,'#465f58',0,6,-c.D/2);
 for(let z=-14;z<15;z+=3.8)line(p,[[-12,7,z],[-7,11,z],[0,12.6,z],[7,11,z],[12,7,z]],'#a99166',.15);for(let s of [-1,1])beam(p,[s*7,10,-14],[s*7,10,14],.11);
 const nest=group(p,-7,0,-6);for(let j=0;j<7;j++){const r=torus(nest,2.1+j*.1,.12,'#94704a',0,1.4+j*.2,0);r.rotation.x=Math.PI/2+j*.035}for(let j=0;j<12;j++){let a=j*Math.PI/6;beam(nest,[Math.sin(a)*2.5,1.4,Math.cos(a)*2.5],[Math.sin(a+.5)*2.8,2.4,Math.cos(a+.5)*2.8],.07,'#b3935e')}c.solid(-7,-6,3.1);
 const bird=group(p,-7,4,-6);bird.userData.dynamic=true;sphere(bird,.65,'#c6bca4');cone(bird,.22,.7,GOLD,0,0,-.75,4).rotation.x=-Math.PI/2;for(let s of [-1,1]){let wing=sphere(bird,.6,'#b3d0c8',s*.75,0,0);wing.scale.set(1.6,.16,.8)}c.animated.push(t=>{bird.position.y=4+Math.sin(t*.8)*.3;bird.rotation.y=Math.sin(t*.4)*.4});
 for(let j=0;j<28;j++){let x=5+(j%4)*1.6,y=1+Math.floor(j/4)*1.1;box(p,1.4,.95,1.3,'#826b4d',x,y,-12);box(p,1,.5,.05,j%3?'#e0cba8':'#b4c7ad',x,y,-11.3)}
 box(p,6,1.6,3.5,'#87664b',7,.8,4);box(p,6.2,.12,3.7,PAPER,7,1.65,4);for(let j=0;j<14;j++){let m=box(p,.8,.05,.55,'#d4ba8e',5+(j%5),1.74+Math.floor(j/5)*.06,3+(j%3)*.5);m.rotation.y=j*.3}c.solid(7,4,3.3);for(let x of [-6,6])lamp(p,x,8,7);
 station(c,'雪風の郵便便','三層の風を抜けて窓口へ滑空する小鳥。翼の角度を微調整し、封筒を濡らさず届ける。',-3.4,-4,true);station(c,'共同配達巣','小鳥たちが休む巣の外周には、風向きを覚えるために異なる長さの枝を編み込んだ。',-7,-1.5);station(c,'二十八区の仕分け壁','番号のない引き出し。鳥たちは紙の香りと宛先の色で、遠くの地区を覚えている。',7,-8);
}
function giftRoom(c){const p=c.root;floor(c,'#81534f');frame(c,'#7d3d51');
 for(let s of [-1,1]){box(p,.4,14,c.D,'#775066',s*c.W/2,7,0);box(p,.2,1.2,c.D,GOLD,s*(c.W/2-.3),6,0);for(let z=-14;z<15;z+=5)box(p,.3,12,.6,'#bc8691',s*(c.W/2-.4),6,z)}box(p,c.W,14,.4,'#4e5c58',0,7,-c.D/2);
 for(let s of [-1,1]){const ribbon=group(p,s*7,11,-3);ribbon.rotation.z=s*.2;for(let j=0;j<5;j++){let m=torus(ribbon,1.8+j*.2,.18,j%2?'#b67483':GOLD,0,j*.25,0);m.scale.set(1.8,.65,1)}beam(p,[s*13,13,-13],[s*3,12,12],.22,'#b3828d')}for(let z=-14;z<15;z+=2.8){box(p,5,.04,.07,GOLD,0,.04,z);for(let x of [-9,9])box(p,7,.04,2.5,'#6f5150',x,.03,z)}
 for(let j=0;j<6;j++){let x=j<3?-9:9,z=-10+(j%3)*9;boxGift(p,x,0,z,2.4,['#6c8e76','#a65368','#876494'][j%3]);boxGift(p,x+.4,2.4,z-.2,1.3,'#b99b67');c.solid(x,z,2.1)}
 const balance=group(p,-6,0,3);cylinder(balance,.3,.5,5,GOLD,0,2.5,0,10);const arm=group(balance,0,5,0);arm.userData.dynamic=true;beam(arm,[-3,0,0],[3,0,0],.12);for(let s of [-1,1]){beam(arm,[s*2.7,0,0],[s*2.7,-2,0],.035);cylinder(arm,1.2,1,.16,GOLD,s*2.7,-2,0,16);boxGift(arm,s*2.7,-1.9,0,.7,s<0?'#739b82':'#b47a84')}c.animated.push(t=>arm.rotation.z=Math.sin(t*.5)*.09);c.solid(-6,3,2.1);
 const wrap=group(p,7,0,-4);box(wrap,5.8,1.7,4,WOOD,0,.85,0);box(wrap,6,.1,4.2,PAPER,0,1.75,0);for(let j=0;j<4;j++)cylinder(wrap,.5,.5,4,'#8c727d',-2+j*1.3,2.4,-1,12).rotation.z=Math.PI/2;c.solid(7,-4,3.1);
 station(c,'贈り物の重心箱','形も重さも違う贈り物を一つの箱へ。空間を埋めるだけでは、運ぶ時に箱が傾いてしまう。',3.4,-2,true);station(c,'左右で揺れる天秤','大きな箱が軽く、小さな箱が重いこともある。贈り物の重さを最後に確かめる真鍮の天秤。',-3.3,4.5);station(c,'帰りを待つ六つの包み','どの箱にも中身を想像できる違う形の結び目をつけた。積み上げてもリボンを潰さない置き方。',7,10);
}
function bookRoom(c){const p=c.root;floor(c,'#65523e');frame(c,'#5f6f77');
 for(let s of [-1,1]){box(p,.4,15,c.D,'#43515e',s*c.W/2,7.5,0);for(let z=-14;z<15;z+=3.4){box(p,.35,11,.18,GOLD,s*(c.W/2-.4),5.5,z);for(let y=1;y<11;y+=1.6)box(p,.8,.15,3.2,'#9a7951',s*(c.W/2-.5),y,z+1.5)}}box(p,c.W,15,.4,'#3e5060',0,7.5,-c.D/2);
 for(let j=0;j<12;j++){let x=-14+j*2.55,g=box(p,2.8,.18,c.D,'#c7b794',x,13.5+Math.sin(j*.55)*1.3,0);g.rotation.z=Math.cos(j*.55)*.14}for(let z=-13;z<14;z+=3.2){box(p,4,.04,2.8,'#657874',0,.04,z);box(p,4,.045,.06,GOLD,0,.07,z)}
 for(let side of [-1,1])for(let j=0;j<3;j++){let x=side*(6.5+j*2.5),z=-9+j*6.5;box(p,2.2,4+j*1.8,3.7,'#7c6347',x,(4+j*1.8)/2,z);for(let y=.5;y<4+j*1.8;y+=1.2){box(p,2.4,.12,3.8,'#ac8959',x,y,z);for(let k=0;k<6;k++)book(p,x-.8+k*.3,y+.08,z+1.6,.75+(k%3)*.14,['#945e60','#698076','#7c7590'][k%3])}c.solid(x,z,1.9)}
 const atlas=group(p,-6,2.4,5);for(let s of [-1,1]){let page=box(atlas,3.5,.16,4,PAPER,s*1.65,0,0);page.rotation.z=s*-.18;for(let j=0;j<6;j++)beam(atlas,[s*.6,.25,-1.4+j*.5],[s*3,.25,-1.4+j*.5],.025,'#8f8d77')}
 const page=group(atlas,0,.3,0);page.userData.dynamic=true;box(page,3.3,.06,3.8,'#e7dabb',1.65,0,0);c.animated.push(t=>page.rotation.z=-.25-Math.max(0,Math.sin(t*.3))*2.3);
 for(let x of [-9,9]){line(p,[[x,1,-13],[x,3,-9],[x,5,-5],[x,7,-1]],GOLD,.08);lamp(p,x,10,6)}
 station(c,'めくると変わる回廊','紙の扉は表と裏で通路が変わる。二つのページを行き来し、本の奥の星まで歩こう。',-3.1,5,true);station(c,'階段の背表紙','奥へ進むほど棚が高くなる。背表紙の列は外の階段の屋根線を内側へ写したもの。',6,-10);station(c,'自動でめくる大地図','薄い一枚の紙が回るたびに、地図の隠れていた道が現れる。入口へ戻る道だけは消えない。',-7,8.5);
}

// Each workshop has its own state and rules. These helpers only draw shared UI primitives.
function back(q,w=660,h=360){q.fillStyle='#102b3b';q.fillRect(0,0,w,h);q.lineWidth=1;q.strokeStyle='#254858';for(let x=0;x<w;x+=30){q.beginPath();q.moveTo(x,0);q.lineTo(x,h);q.stroke()}for(let y=0;y<h;y+=30){q.beginPath();q.moveTo(0,y);q.lineTo(w,y);q.stroke()}}
function txt(q,text,x,y,color='#ead9b8',size=16){q.fillStyle=color;q.font=size+'px sans-serif';q.textAlign='center';q.fillText(text,x,y)}
function dot(q,x,y,r,color){q.fillStyle=color;q.beginPath();q.arc(x,y,r,0,Math.PI*2);q.fill()}
const norm=a=>Math.atan2(Math.sin(a),Math.cos(a));
function pendulumGame(api){const {ctx:q}=api.canvas();let phase=[0,1.8,4.1],held=[false,false,false],locked=0,lastBeat=[0,0,0];const controls=api.panel();controls.style.display='flex';controls.style.flexWrap='wrap';const bs=phase.map((_,i)=>api.button('第'+(i+1)+'鐘を止める',()=>{held[i]=!held[i];bs[i].textContent='第'+(i+1)+'鐘を'+(held[i]?'放す':'止める');},controls));
 api.loop((dt,t)=>{phase=phase.map((a,i)=>a+(held[i]?0:dt*1.65));for(let i=0;i<3;i++){const beat=Math.floor(phase[i]/(Math.PI*2));if(beat!==lastBeat[i]){lastBeat[i]=beat;api.tone([262,330,392][i],.22,'sine',.045);}}const err=Math.max(Math.abs(norm(phase[0]-phase[1])),Math.abs(norm(phase[0]-phase[2])));locked=err<.22&&held.every(v=>!v)?locked+dt:0;back(q);for(let i=0;i<3;i++){let x=140+i*190,a=Math.sin(phase[i])*.6,y=90;const bx=x+Math.sin(a)*130,by=y+Math.cos(a)*130;q.strokeStyle=held[i]?'#ce7388':'#dec17d';q.lineWidth=4;q.beginPath();q.moveTo(x,y);q.lineTo(bx,by);q.stroke();dot(q,bx,by,23,held[i]?'#945267':'#d0ad63');dot(q,x,y,5,'#f2d9a0');txt(q,held[i]?'Ⅱ':Math.cos(phase[i])>0?'→':'←',x,290,'#e9d1a1',28);txt(q,'第'+(i+1)+'鐘',x,315);q.strokeStyle='#51687a';q.beginPath();q.arc(x,45,25,0,Math.PI*2);q.stroke();q.strokeStyle='#e8c384';q.beginPath();q.moveTo(x+25,15);q.lineTo(x+25,75);q.stroke();dot(q,x+Math.cos(phase[i])*25,45+Math.sin(phase[i])*25,4,'#9de3d0')}txt(q,'三本が動いたまま、3秒そろえる',330,340);api.status('同期保持 '+locked.toFixed(1)+' / 3 秒');if(locked>=3)api.finish(100,'三つの振り子が同じ時を刻み始めました。');});}
function cocoaGame(api){
 const {ctx:q}=api.canvas();let volume=0,heat=22,solid=0,stream=0,kind=0,served=false;
 function pour(cocoa){if(served)return;const amount=Math.min(25,400-volume);heat=(heat*volume+(cocoa?75:15)*amount)/(volume+amount||1);volume+=amount;solid+=cocoa?amount*.6:0;stream=.25;kind=cocoa?1:2;api.tone(cocoa?260:350,.08,'sine',.04);}
 api.button('ココアを注ぐ',()=>pour(true));api.button('ミルクを注ぐ',()=>pour(false));api.button('温める',()=>{if(volume)heat=Math.min(85,heat+5);});api.button('冷ます',()=>{heat=Math.max(15,heat-5);});api.button('少し捨てる',()=>{const rest=Math.max(0,volume-25);solid*=rest/(volume||1);volume=rest;});
 api.button('渡す',()=>{if(volume>=330&&volume<=370&&Math.abs(heat-60)<=4&&Math.abs(solid/(volume||1)-.2)<=.035){served=true;api.finish(100,'目盛り、湯気、色がそろった一杯を届けました。');}else api.status('カップ横の三つの印を緑に。');});
 api.loop(dt=>{stream=Math.max(0,stream-dt);back(q);const color=solid/(volume||1),ok=[Math.abs(volume-350)<=20,Math.abs(heat-60)<=4,Math.abs(color-.2)<=.035];q.strokeStyle='#e7d6b5';q.lineWidth=6;q.strokeRect(170,75,170,230);q.fillStyle=`rgb(${Math.round(210-color*240)},${Math.round(166-color*260)},${Math.round(113-color*160)})`;q.fillRect(176,299-volume*.52,158,volume*.52);q.strokeStyle='#9bd6b0';q.lineWidth=4;q.beginPath();q.moveTo(160,117);q.lineTo(350,117);q.stroke();if(stream){q.strokeStyle=kind===1?'#995b3e':'#eee1c1';q.lineWidth=10;q.beginPath();q.moveTo(255,30);q.lineTo(255,299-volume*.52);q.stroke();}for(let i=0;i<3;i++){dot(q,420,105+i*80,16,ok[i]?'#9bd6b0':'#485e69');txt(q,['量','温かさ','濃さ'][i],490,112+i*80);const value=[volume/400,heat/100,color/.4][i],target=[.875,.6,.5][i],tolerance=[.05,.04,.0875][i],gy=129+i*80;q.fillStyle='#294e59';q.fillRect(445,gy,150,10);q.fillStyle='#88c49f';q.fillRect(445+(target-tolerance)*150,gy,tolerance*300,10);dot(q,445+Math.max(0,Math.min(1,value))*150,gy+5,6,'#f1d18b');}q.fillStyle='#d9e7dc88';for(let i=0;i<3;i++){q.beginPath();q.ellipse(220+i*35,60-heat*.25,4,Math.max(2,heat*.3),0,0,Math.PI*2);q.fill();}txt(q,Math.round(volume)+' ml',255,335);txt(q,'見本',70,95);q.fillStyle='#a16e51';q.fillRect(40,115,60,65);});
}
function foldGame(api){const {canvas,ctx:q,point}=api.canvas();let cuts=new Set(),vertical=false,horizontal=false;const desired=new Set(['0,1','1,2','2,0']);api.button('縦の折り目を開く／閉じる',()=>{vertical=!vertical;draw()});api.button('横の折り目を開く／閉じる',()=>{horizontal=!horizontal;draw()});api.button('雪窓に飾る',()=>{if(vertical&&horizontal&&cuts.size===3&&[...desired].every(v=>cuts.has(v)))api.finish(100,'切り抜き三つが反射し、十二の光の穴になりました。');else api.status('左の原紙の切り抜きと、右の金の輪郭が一致するように開いてください。')});api.listen(canvas,'pointerdown',e=>{const p=point(e),x=Math.floor((p.x-20)/90),y=Math.floor((p.y-60)/90);if(x<0||x>2||y<0||y>2)return;let key=x+','+y;api.tone(260+x*70+y*30,.08,'triangle',.03);cuts.has(key)?cuts.delete(key):cuts.add(key);draw()});
 function draw(){back(q);txt(q,'原紙をタップして穴を切る',155,35);txt(q,'開いた雪窓',470,45);for(let x=0;x<3;x++)for(let y=0;y<3;y++){q.fillStyle=cuts.has(x+','+y)?'#123344':'#e4d7b8';q.fillRect(20+x*90,60+y*90,86,86)}for(let x=0;x<6;x++)for(let y=0;y<6;y++){const a=x<3?x:5-x,b=y<3?y:5-y,open=(x<3||vertical)&&(y<3||horizontal),cut=cuts.has(a+','+b)&&open;q.fillStyle=!open?'#304757':cut?'#163d50':'#d9d2b5';q.fillRect(330+x*43,75+y*43,40,40);if(desired.has(a+','+b)){q.strokeStyle='#d7a955';q.lineWidth=2;q.strokeStyle=cut?'#96d6ab':'#d7a955';q.strokeRect(337+x*43,82+y*43,26,26)}}api.status('縦 '+(vertical?'開':'閉')+' ／ 横 '+(horizontal?'開':'閉')+' ／ 切り抜き '+cuts.size)}draw();}
function shadowGame(api){
 const {canvas,ctx:q,point}=api.canvas();let light=110,puppet=210,tilt=-30,drag=null;
 const turn=n=>tilt=Math.max(-60,Math.min(60,tilt+n));api.button('左に回す',()=>turn(-5));api.button('右に回す',()=>turn(5));api.listen(canvas,'pointerdown',e=>{const p=point(e);drag=p.x<140?'light':'actor';canvas.setPointerCapture?.(e.pointerId);});api.listen(canvas,'pointermove',e=>{if(!drag)return;const p=point(e);if(drag==='light')light=Math.max(-10,Math.min(290,(p.x-35)*4));else puppet=Math.max(120,Math.min(300,(p.x-95)/.4));});for(const ev of ['pointerup','pointercancel','lostpointercapture'])api.listen(canvas,ev,()=>drag=null);
 function actor(x,y,scale,angle,outline){q.save();q.translate(x,y);q.rotate(angle);q.scale(scale,scale);q.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?23:46;i?q.lineTo(Math.cos(a)*r,Math.sin(a)*r):q.moveTo(Math.cos(a)*r,Math.sin(a)*r);}q.closePath();if(outline){q.strokeStyle='#f5d68b';q.lineWidth=2;q.stroke();}else{q.fillStyle='#10202b';q.fill();}q.restore();}
 let stable=0;api.loop(dt=>{back(q);const scale=420/(420-puppet+light),ok=Math.abs(scale-1.8)<.12&&Math.abs(tilt-20)<=5;stable=ok?stable+dt:0;q.fillStyle=ok?'#abd4bc':'#a7bdb3';q.fillRect(295,35,330,265);actor(460,165,scale,tilt*Math.PI/180);actor(460,165,1.8,20*Math.PI/180,true);const lx=35+light*.25,px=95+puppet*.4;dot(q,lx,270,23,'#f5d793');actor(px,220,.65,tilt*Math.PI/180);q.strokeStyle='#f4d18f88';for(const yy of [190,250]){q.beginPath();q.moveTo(lx,270);q.lineTo(px,yy);q.lineTo(295,270+(yy-270)*(295-lx)/(px-lx||1));q.stroke();}txt(q,'灯りを動かす',75,335);txt(q,'役者を動かす',220,335);if(stable>.6)api.finish(100,'星の役者が金の影にぴったり重なりました。');});
}
function bowGame(api){
 const {canvas,ctx:q,point}=api.canvas(660,360);const notes=Array.from({length:8},(_,i)=>({at:2+i*.9,dir:i%2?1:-1,state:0}));let time=0,score=0,flash=0,lastX=null,bow=330;
 function stroke(dir){const note=notes.find(n=>!n.state&&Math.abs(n.at-time)<.34);if(!note||note.dir!==dir){flash=-.25;return;}note.state=1;score++;flash=.4;api.tone([262,294,330,392,440,392,330,523][notes.indexOf(note)],.32,'triangle',.07);}
 api.button('弓を左へ',()=>stroke(-1));api.button('弓を右へ',()=>stroke(1));api.listen(canvas,'pointerdown',e=>{lastX=point(e).x;canvas.setPointerCapture?.(e.pointerId);});api.listen(canvas,'pointermove',e=>{if(lastX===null)return;const x=point(e).x;bow=Math.max(140,Math.min(520,x));if(Math.abs(x-lastX)>32){stroke(Math.sign(x-lastX));lastX=x;}});for(const e of ['pointerup','pointercancel','lostpointercapture'])api.listen(canvas,e,()=>lastX=null);api.listen(window,'keydown',e=>{if(e.repeat)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();stroke(e.key==='ArrowLeft'?-1:1);}});
 api.loop(dt=>{time+=dt;flash=flash>0?Math.max(0,flash-dt):Math.min(0,flash+dt);for(const n of notes)if(!n.state&&time>n.at+.34)n.state=-1;back(q);q.fillStyle=flash>0?'#82cda3':flash<0?'#ab6575':'#426473';q.fillRect(152,65,56,126);q.strokeStyle='#f4d397';q.lineWidth=3;q.beginPath();q.moveTo(180,60);q.lineTo(180,200);q.stroke();for(const n of notes){const x=180+(n.at-time)*150;if(x<40||x>620)continue;dot(q,x,125,25,n.state===1?'#92d7b1':n.state===-1?'#8b5667':'#dcbf84');txt(q,n.dir<0?'←':'→',x,134,'#183540',28);}for(let i=0;i<4;i++){q.strokeStyle=i===1&&flash>0?'#f5d680':'#728b90';q.beginPath();q.moveTo(90,245+i*13);q.lineTo(570,245+i*13);q.stroke();}q.save();q.translate(bow,265);q.rotate(-.4);q.fillStyle='#c99a67';q.fillRect(-5,-55,10,110);q.restore();txt(q,'矢印が線に来たら、同じ向きへ弓を引く',330,330);txt(q,score+' / 8',570,35);if(time>9.1)api.finish(score/8*100,score>=6?'一節のメロディーが街へ響きました。':'拍の線を見ながら、もう一度弾けます。');});
}
function shutterGame(api){
 const {canvas,ctx:q,point}=api.canvas();let phase=[0,1.6,3.4],held=[false,false,false],hold=0;function toggle(i){held[i]=!held[i];api.tone(held[i]?260+i*80:160,.08,'sine',.03);}for(let i=0;i<3;i++)api.button('遮光板 '+(i+1),()=>toggle(i));api.listen(canvas,'pointerdown',e=>{const p=point(e);const i=Math.round((p.x-180)/150);if(i>=0&&i<3&&Math.abs(p.x-(180+i*150))<55)toggle(i);});
 api.loop(dt=>{back(q);let end=620,all=true;for(let i=0;i<3;i++){if(!held[i])phase[i]+=dt*(.8+i*.12);const x=180+i*150,target=260-(x-30)/590*180,hole=180+Math.sin(phase[i])*95,ok=Math.abs(hole-target)<19;all&&=ok&&held[i];q.fillStyle='#69808b';q.fillRect(x-15,40,30,270);q.fillStyle=ok?'#b4dfb9':'#163948';q.fillRect(x-16,hole-23,32,46);dot(q,x,target,5,'#f4ce81');if(!ok&&end===620)end=x;txt(q,held[i]?'▶':'Ⅱ',x,335,'#e6d3a9',26);}q.strokeStyle='#f4d38b';q.lineWidth=5;q.beginPath();q.moveTo(30,260);q.lineTo(end,260-(end-30)/590*180);q.stroke();dot(q,620,80,22,all?'#a7e6b8':'#45606d');hold=all?hold+dt:0;if(hold>.5)api.finish(100,'三つの窓がそろい、灯台へ光が届きました。');});
}
function pinballGame(api){const {canvas,ctx:q}=api.canvas();let ball={x:560,y:280,vx:-95,vy:-430},left=false,right=false,balls=3,hits=new Set(),time=0;const row=api.panel();row.style.display='flex';row.style.justifyContent='space-between';const l=api.button('左フリッパー',()=>{},row),r=api.button('右フリッパー',()=>{},row);function hold(b,side){api.listen(b,'pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);side(true)});for(let n of ['pointerup','pointercancel','lostpointercapture'])api.listen(b,n,()=>side(false));}hold(l,v=>left=v);hold(r,v=>right=v);api.listen(window,'keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();left=true;}if(e.key==='ArrowRight'){e.preventDefault();right=true;}});api.listen(window,'keyup',e=>{if(e.key==='ArrowLeft')left=false;if(e.key==='ArrowRight')right=false;});api.listen(window,'blur',()=>{left=false;right=false;});const bumpers=[{x:240,y:115},{x:420,y:115},{x:330,y:195}];
 api.loop(dt=>{time+=dt;for(let k=0;k<3;k++){let d=dt/3;ball.vy+=240*d;ball.x+=ball.vx*d;ball.y+=ball.vy*d;if(ball.x<75||ball.x>585){ball.x=Math.max(75,Math.min(585,ball.x));ball.vx*=-.9}if(ball.y<35){ball.y=35;ball.vy=Math.abs(ball.vy)*.9}bumpers.forEach((b,i)=>{let dx=ball.x-b.x,dy=ball.y-b.y,n=Math.hypot(dx,dy);if(n<32){n=Math.max(.01,n);ball.x=b.x+dx/n*33;ball.y=b.y+dy/n*33;ball.vx=dx/n*270;ball.vy=dy/n*270;if(!hits.has(i))api.tone([262,330,392][i],.18,'triangle',.06);hits.add(i)}});for(const [x,active,sgn] of [[230,left,1],[430,right,-1]]){const dx=sgn*85,dy=active?-40:10,u=Math.max(0,Math.min(1,((ball.x-x)*dx+(ball.y-315)*dy)/(dx*dx+dy*dy))),px=x+dx*u,py=315+dy*u;if(Math.hypot(ball.x-px,ball.y-py)<16&&ball.vy>0){ball.y=py-17;ball.vy=active?-350-u*100:-120;ball.vx=sgn*(active?70+u*210:55);api.tone(160,.05,'triangle',.035);}}if(ball.y>360){balls--;ball={x:555,y:270,vx:-130,vy:-430};}}back(q);q.strokeStyle='#a6c4ba';q.lineWidth=5;q.strokeRect(65,25,530,320);bumpers.forEach((b,i)=>{dot(q,b.x,b.y,26,hits.has(i)?'#b7dd9b':'#b083a5');dot(q,b.x,b.y,13,'#edd19b')});for(const [x,active,sgn] of [[230,left,1],[430,right,-1]]){q.strokeStyle=active?'#f2d790':'#9f8c72';q.lineWidth=13;q.beginPath();q.moveTo(x,315);q.lineTo(x+sgn*85,active?275:325);q.stroke()}dot(q,ball.x,ball.y,9,'#d7e9e4');api.status('残り '+balls+' 球 · バンパー '+hits.size+' / 3');if(hits.size===3)api.finish(Math.max(60,100-Math.floor(time/4)),'三つの機械ベルを銀球で鳴らしました。');else if(balls<=0||time>90)api.finish(hits.size*25,'銀球の旅が終わりました。フリッパーを少し早めに構えると高く返せます。');});}
function birdGame(api){const {canvas,ctx:q,point}=api.canvas();let trim=0,b={x:40,y:190,vy:-8},launched=false,attempt=0;api.button('翼を上げる',()=>trim=Math.min(1,trim+.18));api.button('翼を下げる',()=>trim=Math.max(-1,trim-.18));api.listen(canvas,'pointerdown',e=>{trim=Math.max(-1,Math.min(1,(180-point(e).y)/140));canvas.setPointerCapture?.(e.pointerId);});api.listen(canvas,'pointermove',e=>{if(e.buttons)trim=Math.max(-1,Math.min(1,(180-point(e).y)/140));});api.button('郵便鳥を放す',()=>{b={x:40,y:190,vy:-8};launched=true;attempt++;});api.loop((dt,t)=>{back(q);for(let i=0;i<3;i++){q.fillStyle=['#244b60','#2b5b65','#335d60'][i];q.fillRect(0,i*110,660,110);for(let x=25;x<620;x+=75){txt(q,i===1?'‹‹':'››',x+Math.sin(t)*5,45+i*110,'#7ca0a4',22)}}q.fillStyle='#b8a078';q.fillRect(590,125,45,100);q.fillStyle='#183d4a';q.fillRect(588,155,50,45);txt(q,'郵便窓',610,250);for(let j=0;j<2;j++){q.fillStyle='#294e48';q.beginPath();q.moveTo(220+j*210,330);q.lineTo(260+j*210,220-j*40);q.lineTo(300+j*210,330);q.fill();}if(launched){const wind=b.y<110?22:b.y<220?-15:35;b.x+=(105+wind)*dt;b.vy+=(12-trim*38)*dt;b.vy=Math.max(-70,Math.min(70,b.vy));b.y+=b.vy*dt;if(b.y<20||b.y>330||(b.x>220&&b.x<300&&b.y>220+Math.abs(b.x-260)*2.75-7)||(b.x>430&&b.x<510&&b.y>180+Math.abs(b.x-470)*3.75-7)){launched=false;api.status('風に押されました。トリムを変えて再出発できます。')}if(b.x>590){launched=false;if(b.y>150&&b.y<205)api.finish(Math.max(60,110-attempt*10),'封筒は雪風を越え、郵便窓へ届きました。');else api.status('窓の高さを通り過ぎました。途中でも翼の角度を変えられます。')}}q.save();q.translate(b.x,b.y);q.fillStyle='#e4d2a7';q.beginPath();q.moveTo(-18,0);q.lineTo(-5,-12);q.lineTo(15,0);q.lineTo(-5,10);q.fill();q.strokeStyle='#b6d5ca';q.lineWidth=5;q.beginPath();q.moveTo(-3,0);q.lineTo(-20,-20-trim*20);q.moveTo(-3,0);q.lineTo(13,-20-trim*20);q.stroke();q.fillStyle='#af8281';q.fillRect(-8,9,14,8);q.restore();});}
function packingGame(api){const {canvas,ctx:q,point}=api.canvas();const parcels=[{name:'木馬',w:2,h:1,m:3,c:'#9b6c7c'},{name:'望遠鏡',w:1,h:2,m:2,c:'#638f9e'},{name:'オルゴール',w:2,h:2,m:5,c:'#ab955f'},{name:'星の鈴',w:1,h:1,m:1,c:'#8aa984'}];let chosen=0,rot=false,placed=[];const row=api.panel();row.style.display='flex';row.style.flexWrap='wrap';parcels.forEach((p,i)=>api.button(p.name,()=>{chosen=i;draw();},row));api.button('90°回す',()=>{rot=!rot;draw()});api.button('箱を空にする',()=>{placed=[];draw()});api.button('ふたを閉じる',()=>{const mass=placed.reduce((s,p)=>s+p.m,0),cx=placed.reduce((s,p)=>s+(p.x+p.w/2)*p.m,0)/mass;if(placed.length===4&&Math.abs(cx-2.5)<.42)api.finish(100,'四つの形が収まり、重心も持ち手の真下にそろいました。');else api.status('全4個を入れ、金の重心点を中央の緑帯へ合わせてください。');});api.listen(canvas,'pointerdown',e=>{const p=point(e),x=Math.floor((p.x-155)/65),y=Math.floor((p.y-30)/65);if(x<0||y<0||x>=5||y>=4)return;const original=parcels[chosen],v={...original,x,y,w:rot?original.h:original.w,h:rot?original.w:original.h,index:chosen};const rest=placed.filter(v=>v.index!==chosen);if(x+v.w>5||y+v.h>4||rest.some(a=>x<a.x+a.w&&x+v.w>a.x&&y<a.y+a.h&&y+v.h>a.y)){api.status('その場所は収まりません。向きを変えるか空いた場所を選んでください。');return;}placed=[...rest,v];draw()});function draw(){back(q);const preview=parcels[chosen];q.fillStyle=preview.c;q.fillRect(40,110,(rot?preview.h:preview.w)*30,(rot?preview.w:preview.h)*30);txt(q,preview.m+' kg',78,205,'#e4d6b6',20);for(let x=0;x<5;x++)for(let y=0;y<4;y++){q.strokeStyle='#80968f';q.strokeRect(155+x*65,30+y*65,65,65)}for(const p of placed){q.fillStyle=p.c;q.fillRect(158+p.x*65,33+p.y*65,p.w*65-6,p.h*65-6);txt(q,p.name,155+(p.x+p.w/2)*65,30+(p.y+p.h/2)*65-8,'#fff2d2',13);txt(q,p.m+' kg',155+(p.x+p.w/2)*65,30+(p.y+p.h/2)*65+14,'#fff2d2',14)}const m=placed.reduce((s,p)=>s+p.m,0),cx=m?placed.reduce((s,p)=>s+(p.x+p.w/2)*p.m,0)/m:2.5;q.fillStyle='#4e9c80';q.fillRect(155+2.08*65,310,.84*65,15);q.fillStyle='#b69a6f';q.fillRect(155,316,325,3);dot(q,155+cx*65,316,7,'#f5d78a');api.status('選択：'+parcels[chosen].name+' '+(rot?'縦横反転':'通常')+' ／ 梱包 '+placed.length+'/4');}draw();}
function pageMaze(api){const {canvas,ctx:q,point}=api.canvas();const N=7,origin={x:0,y:6};let p={...origin},page=0,moves=0,history=[];const route=new Set(['0,6','1,6','2,6','2,5','2,4','3,4','4,4','4,3','4,2','5,2','6,2','6,1','6,0']),gatesA=new Set(['1,6','4,3','6,1']),gatesB=new Set(['2,5','5,2']);for(let x=0;x<N;x++)for(let y=0;y<N;y++)if(!route.has(x+','+y)){gatesA.add(x+','+y);gatesB.add(x+','+y);}api.button('一歩戻る',()=>{const prev=history.pop();if(prev){p=prev.p;page=prev.page;moves++;draw();}});api.button('ページをめくる',()=>{const next=page?gatesA:gatesB;if(next.has(p.x+','+p.y)){api.status('この場所は次のページでは閉じます。一歩進んでからめくってください。');return;}history.push({p:{...p},page});page=1-page;moves++;draw()});const arrows=api.panel();arrows.style.display='flex';arrows.style.justifyContent='center';for(const [label,dx,dy]of [['左',-1,0],['上',0,-1],['下',0,1],['右',1,0]])api.button(label,()=>move(dx,dy),arrows);function move(dx,dy){const x=p.x+dx,y=p.y+dy,walls=page?gatesB:gatesA;if(x<0||y<0||x>=N||y>=N||walls.has(x+','+y)){api.status('このページでは閉じた道です。めくると壁の位置が変わります。');return;}history.push({p:{...p},page});p={x,y};moves++;draw();if(x===6&&y===0)api.finish(Math.max(40,100-Math.max(0,moves-17)*3),'二枚のページを渡り、物語の終わりの星へ届きました。')}api.listen(canvas,'pointerdown',e=>{const q=point(e),x=Math.floor((q.x-174)/44),y=Math.floor((q.y-20)/44);if(Math.abs(x-p.x)+Math.abs(y-p.y)===1)move(x-p.x,y-p.y)});function draw(){back(q);const walls=page?gatesB:gatesA;for(let x=0;x<N;x++)for(let y=0;y<N;y++){q.fillStyle=walls.has(x+','+y)?'#425466':page?'#b7c9bd':'#c9bca0';q.fillRect(174+x*44,20+y*44,41,41);if(walls.has(x+','+y)){q.strokeStyle='#ddc28b';q.strokeRect(182+x*44,28+y*44,25,25);if(!(page?gatesA:gatesB).has(x+','+y)){txt(q,'↻',194+x*44,48+y*44,'#a1d7bd',23);}}}dot(q,194+p.x*44,40+p.y*44,13,'#315d70');txt(q,'✦',194+6*44,48,'#a5693a',25);txt(q,page?'裏のページ':'表のページ',330,350);api.status('手数 '+moves+' ／ 星へ進む');}draw();}

function exp(id,title,rules,mechanic,start,objective,interaction,state,failure){return{id:id+'-experience',title,rules,mechanic,start,audit:{objective,interaction,state,failure,difference:mechanic}}}
export const rooms=[
 {id:'parcel-1',title:'三鐘の振り子回廊',description:'三本の巨大な振り子が梁から降りる、鐘楼の機械を内側から歩く回廊。',W:26,D:32,H:16,signature:'三連吊鐘・高い肋骨梁・位相クラッチ机・音の床目盛',build:c=>{bellRoom(c);detailBell(c)},experience:exp('parcel-1','三鐘のクラッチ協奏','各鐘を止める／放すで位相を合わせ、動いたまま3秒間同期させます。','停止クラッチによる周期運動の位相同期',pendulumGame,'三位相差0.22rad未満を全鐘運動中3秒保持','3本の停止クラッチ','3つの連続位相と同期時間','位相が外れると保持時間が0')},
 {id:'parcel-2',title:'月釜と二人席の喫茶工房',description:'巨大な銅釜、遠い農園の豆箱、窓辺の小さな席が、一杯のココアの旅をつなぐ。',W:26,D:30,H:11,signature:'巨大銅釜の左作業場・長い右カウンター・後方二人席・寄棟梁',build:c=>{cocoaRoom(c);detailCocoa(c)},experience:exp('parcel-2','月の一杯・熱交換調律','二つの注ぎ口と熱交換器を調整し、350±20ml・60±3℃・濃度20±3.5%をそろえて渡します。','流入量と熱収支と溶質量の三変数制御',cocoaGame,'量温度濃度の3条件を同時達成','3つの流量/加熱スライダー','体積・温度・溶質質量','範囲外では受取不可、釜を空にして再調整可能')},
 {id:'parcel-3',title:'願い鳥の折り屋根工房',description:'折り重なる天井の下で手漉き紙を広げ、吊り鳥と雪窓を作る紙の仕事場。',W:28,D:32,H:12,signature:'鋸折り紙天井・左右大作業卓・八羽モビール・薄紙積層棚',build:c=>{paperRoom(c);detailPaper(c)},experience:exp('parcel-3','一枚から十二の光','左の原紙を切り抜き、縦横の折り目を開いて右の金の輪郭と一致させます。','四面反射で複製される原紙の切り抜き集合',foldGame,'2軸開放と指定3切り抜きが一致','原紙9セルと2軸開閉ボタン','原紙穴集合と2つの反射状態','完成条件が異なると飾れず修正可能')},
 {id:'parcel-4',title:'錫の役者と影の舞台',description:'薄い錫の役者、二台の投影灯、三列の小さな客席。裏と表を歩ける影芝居の劇場。',W:28,D:32,H:12,signature:'奥の透過スクリーン舞台・両端投影灯・中央通路を空けた三列客席・星天井',build:c=>{toyTheatre(c);detailTheatre(c)},experience:exp('parcel-4','星役者の影合わせ','光源の距離、役者の奥行きと角度を調整して、影を金の輪郭へ重ねます。','透視投影による影の倍率と姿勢の一致',shadowGame,'投影倍率1.8±0.09と回転22±5度','3つの投影パラメータ','光源位置・人形位置・回転角','輪郭が合うまで舞台開始不可')},
 {id:'parcel-5',title:'大提琴の共鳴サロン',description:'梁と一緒に響く巨大な提琴と五つの譜面台。吸音板が弦の形をなぞる演奏室。',W:26,D:32,H:14,signature:'左壁の二層提琴・移動弓・右側五譜面台・波状音響天井・楕円共鳴床',build:c=>{violinRoom(c);detailViolin(c)},experience:exp('parcel-5','冬の一弓','弓の速さと押す力を調整し、20秒間できるだけ澄んだ響きを保ちます。','弓速度に依存する摩擦圧の連続追従',bowGame,'20秒間の音質積分を最大化','速度と圧力の連続スライダー','速度依存の理想圧と音質積分','押し過ぎ・不足で音質得点が下がる')},
 {id:'parcel-6',title:'十五灯の夜道工房',description:'高さも形も異なる十五灯が、一本の床道へ細い光を届ける灯籠の仕事場。',W:26,D:32,H:13,signature:'中央光路タイル・三列吊り灯籠・両側回転遮光板台・金属吊り架構',build:c=>{lanternRoom(c);detailLantern(c)},experience:exp('parcel-6','対岸までの一本の光','3枚の遮光板を回し、小窓を通して橙の光を右奥の灯台へ届けます。','回転円盤の開口高度と直線光束の幾何交差',shutterGame,'全3開口が光線高さ±15px以内','3つの遮光角スライダー','角度から算出される開口位置と遮光位置','最初の不一致板で光が止まる')},
 {id:'parcel-7',title:'銀球の六機アーケード',description:'左右六台の機械台と空中の銀球模型。ボールの物理だけで灯りが変わる遊技室。',W:32,D:32,H:10,signature:'六つの傾斜遊技筐体・浮遊軌道球・菱形床・横長光輪天井',build:c=>{arcadeRoom(c);detailArcade(c)},experience:exp('parcel-7','銀球と三つの鐘','左右フリッパーを押し続けて球を返し、3球以内に3つのバンパーへ当てます。','重力球・反発バンパー・二枚フリッパーの連続物理',pinballGame,'全3バンパーへ一度ずつ接触','左右フリッパーの押し保持','球位置速度と接触済バンパー集合','落球で残球減少、3球または90秒で終了')},
 {id:'parcel-8',title:'小鳥の配達巣と仕分け室',description:'枝を編んだ共同巣、二十八区の仕分け棚、風を記録する吊り梁がある小鳥の郵便局。',W:28,D:34,H:13,signature:'左共同巣・奥の小箱仕分壁・右発送机・尖りアーチ連続梁',build:c=>{postRoom(c);detailPost(c)},experience:exp('parcel-8','雪風の郵便便','鳥を放し、翼のトリムを途中で調整。樹木を避け、右の郵便窓へ封筒を届けます。','高度別横風と翼トリムによる滑空軌跡制御',birdGame,'樹木と上下境界を避け窓高度150..205で右岸へ','発進ボタンと飛行中トリム','鳥の位置と垂直速度・高度別風','衝突や窓外通過で再発進可能')},
 {id:'parcel-9',title:'重さを量るリボン大商館',description:'六つの大包み、揺れる天秤、長い包装台。贈り物の重さまで考えて包む商館。',W:32,D:34,H:14,signature:'六大包みの周遊列・左天秤・右包装台・交差リボン天井・中央搬送路',build:c=>{giftRoom(c);detailGift(c)},experience:exp('parcel-9','傾かない贈り箱','贈り物を選び、箱のマスへ置きます。必要なら90°回し、4個すべてを入れて重心を緑帯へ。','異形矩形梱包と重量付き重心の同時制約',packingGame,'非重複4個収納と重心2.5±0.42','品物選択・回転・盤面配置','各品物の占有矩形と重さ','重複や外側配置は拒否、重心不一致では完了不可')},
 {id:'parcel-10',title:'ページ梁と階段書架の図書室',description:'天井の頁、奥へ高くなる背表紙、ひとりでめくる大地図。紙の建築を歩く図書室。',W:32,D:34,H:15,signature:'左右の段階上昇書架・波打つ頁天井・左大地図・中央細道のページ割',build:c=>{bookRoom(c);detailBooks(c)},experience:exp('parcel-10','表裏のページ迷宮','隣のマスか方向ボタンで移動。ページをめくると壁が切り替わります。右上の星へ進みます。','二層の壁集合をページ反転で切り替える迷路探索',pageMaze,'7×7盤面の左下から右上へ到達','方向ボタン/隣接セルとページ切替','プレイヤー座標と現在ページ','現在ページの壁への移動を拒否')}
];

// Play metadata belongs to the experience; authored rooms remain unchanged.
const playRevision=[
 {
  "category": "timing",
  "goal": "鐘を止めて、三つの拍をそろえよう。",
  "rules": "動く拍の点が同じ位置と向きになるよう、各鐘を止める／放す。三つが動いたまま3秒そろえば完成。",
  "mechanic": "停止クラッチと視覚拍・三和音による振り子の位相同期",
  "audio": true,
  "audit": {
   "objective": "鐘を止めて、三つの拍をそろえよう。",
   "interaction": "動く拍の点が同じ位置と向きになるよう、各鐘を止める／放す。三つが動いたまま3秒そろえば完成。",
   "state": "停止クラッチと視覚拍・三和音による振り子の位相同期",
   "failure": "失敗した箇所を見て同じ盤面で修正、またはやり直す。",
   "difference": "停止クラッチと視覚拍・三和音による振り子の位相同期"
  }
 },
 {
  "category": "craft",
  "goal": "注いで温めて、カップ横の三つの印を緑に。",
  "rules": "ココアとミルクを注ぎ、温める／冷ますで調整。量・温かさ・濃さがそろったら渡す。入れすぎは少し捨てられます。",
  "mechanic": "少量注入・温冷調整・排出で目盛りと色を合わせるココア調合",
  "audio": false,
  "audit": {
   "objective": "注いで温めて、カップ横の三つの印を緑に。",
   "interaction": "ココアとミルクを注ぎ、温める／冷ますで調整。量・温かさ・濃さがそろったら渡す。入れすぎは少し捨てられます。",
   "state": "少量注入・温冷調整・排出で目盛りと色を合わせるココア調合",
   "failure": "失敗した箇所を見て同じ盤面で修正、またはやり直す。",
   "difference": "少量注入・温冷調整・排出で目盛りと色を合わせるココア調合"
  }
 },
 {
  "category": "craft",
  "goal": "紙を切って開き、金の穴模様を作ろう。",
  "rules": "左の紙をタップして切り抜き、縦横の折り目を開く。右の金枠が緑になったら飾ります。",
  "mechanic": "四面反射と一致色の即時表示による雪窓の切抜き工作",
  "audio": false,
  "audit": {
   "objective": "紙を切って開き、金の穴模様を作ろう。",
   "interaction": "左の紙をタップして切り抜き、縦横の折り目を開く。右の金枠が緑になったら飾ります。",
   "state": "四面反射と一致色の即時表示による雪窓の切抜き工作",
   "failure": "失敗した箇所を見て同じ盤面で修正、またはやり直す。",
   "difference": "四面反射と一致色の即時表示による雪窓の切抜き工作"
  }
 },
 {
  "category": "puzzle",
  "goal": "灯りと役者を動かし、金の影へ重ねよう。",
  "rules": "左下の灯りと役者をドラッグ。回転ボタンで向きを変え、影の大きさと傾きをそろえます。",
  "mechanic": "光源と役者の直接移動・角度調整による投影輪郭パズル",
  "audio": false,
  "audit": {
   "objective": "灯りと役者を動かし、金の影へ重ねよう。",
   "interaction": "左下の灯りと役者をドラッグ。回転ボタンで向きを変え、影の大きさと傾きをそろえます。",
   "state": "光源と役者の直接移動・角度調整による投影輪郭パズル",
   "failure": "失敗した箇所を見て同じ盤面で修正、またはやり直す。",
   "difference": "光源と役者の直接移動・角度調整による投影輪郭パズル"
  }
 },
 {
  "category": "timing",
  "goal": "矢印が線に来たら、同じ向きへ弓を引こう。",
  "rules": "矢印を先読みし、金の線で左右へスワイプ。左右ボタン・矢印キーでも演奏できます。8音の一節を弾きます。",
  "mechanic": "予告音符の方向と拍を往復運弓で合わせる短い演奏",
  "audio": true,
  "audit": {
   "objective": "矢印が線に来たら、同じ向きへ弓を引こう。",
   "interaction": "矢印を先読みし、金の線で左右へスワイプ。左右ボタン・矢印キーでも演奏できます。8音の一節を弾きます。",
   "state": "予告音符の方向と拍を往復運弓で合わせる短い演奏",
   "failure": "失敗した箇所を見て同じ盤面で修正、またはやり直す。",
   "difference": "予告音符の方向と拍を往復運弓で合わせる短い演奏"
  }
 },
 {
  "category": "timing",
  "goal": "動く小窓を止め、光の道をつなごう。",
  "rules": "窓が光の点を通る瞬間に板をタップ。止め直しは同じ板をもう一度。三枚を通ると灯台が点灯します。",
  "mechanic": "回転する遮光窓を適時停止し一本の光路を作るタイミング操作",
  "audio": false,
  "audit": {
   "objective": "動く小窓を止め、光の道をつなごう。",
   "interaction": "窓が光の点を通る瞬間に板をタップ。止め直しは同じ板をもう一度。三枚を通ると灯台が点灯します。",
   "state": "回転する遮光窓を適時停止し一本の光路を作るタイミング操作",
   "failure": "失敗した箇所を見て同じ盤面で修正、またはやり直す。",
   "difference": "回転する遮光窓を適時停止し一本の光路を作るタイミング操作"
  }
 },
 {
  "category": "action",
  "goal": "左右フリッパーで、三つのベルを鳴らそう。",
  "rules": "左右ボタンを押し続けるか矢印キーで球を返す。3球で三つのバンパーを点灯させます。",
  "mechanic": "球と可動フリッパー線分の接触で三つのベルを狙う物理アクション",
  "audio": false,
  "audit": {
   "objective": "左右フリッパーで、三つのベルを鳴らそう。",
   "interaction": "左右ボタンを押し続けるか矢印キーで球を返す。3球で三つのバンパーを点灯させます。",
   "state": "球と可動フリッパー線分の接触で三つのベルを狙う物理アクション",
   "failure": "失敗した箇所を見て同じ盤面で修正、またはやり直す。",
   "difference": "球と可動フリッパー線分の接触で三つのベルを狙う物理アクション"
  }
 },
 {
  "category": "action",
  "goal": "翼を上下して、木を避けて郵便窓へ。",
  "rules": "鳥を放し、盤面を上下になぞって翼の角度を変える。上下ボタンも使えます。失敗したらすぐ再出発。",
  "mechanic": "翼の姿勢と高度別横風を見ながら配達する滑空操作",
  "audio": false,
  "audit": {
   "objective": "翼を上下して、木を避けて郵便窓へ。",
   "interaction": "鳥を放し、盤面を上下になぞって翼の角度を変える。上下ボタンも使えます。失敗したらすぐ再出発。",
   "state": "翼の姿勢と高度別横風を見ながら配達する滑空操作",
   "failure": "失敗した箇所を見て同じ盤面で修正、またはやり直す。",
   "difference": "翼の姿勢と高度別横風を見ながら配達する滑空操作"
  }
 },
 {
  "category": "puzzle",
  "goal": "四つの荷物を詰め、重心を緑の帯へ。",
  "rules": "品物の形と重さを見て箱へ置く。回転や置き直しで全4個を収め、金の重心点を中央へそろえます。",
  "mechanic": "形状プレビューと重量表示を使う異形梱包・重心パズル",
  "audio": false,
  "audit": {
   "objective": "四つの荷物を詰め、重心を緑の帯へ。",
   "interaction": "品物の形と重さを見て箱へ置く。回転や置き直しで全4個を収め、金の重心点を中央へそろえます。",
   "state": "形状プレビューと重量表示を使う異形梱包・重心パズル",
   "failure": "失敗した箇所を見て同じ盤面で修正、またはやり直す。",
   "difference": "形状プレビューと重量表示を使う異形梱包・重心パズル"
  }
 },
 {
  "category": "puzzle",
  "goal": "ページをめくり、星まで道をつなごう。",
  "rules": "隣のマスか方向ボタンで進む。回転印の壁はページをめくると開きます。一歩戻して考え直せます。",
  "mechanic": "表裏の壁予告と一手取消で進む二層ページ迷路",
  "audio": false,
  "audit": {
   "objective": "ページをめくり、星まで道をつなごう。",
   "interaction": "隣のマスか方向ボタンで進む。回転印の壁はページをめくると開きます。一歩戻して考え直せます。",
   "state": "表裏の壁予告と一手取消で進む二層ページ迷路",
   "failure": "失敗した箇所を見て同じ盤面で修正、またはやり直す。",
   "difference": "表裏の壁予告と一手取消で進む二層ページ迷路"
  }
 }
];
rooms.forEach((room,i)=>Object.assign(room.experience,playRevision[i]));

const playTitles={"parcel-1":"三つ鐘のハーモニー","parcel-2":"月のココアをつくろう","parcel-5":"冬の弓リズム"};
for(const room of rooms)if(playTitles[room.id])room.experience.title=playTitles[room.id];

import {revisions as harshRevision} from './harsh-games-0.js';
rooms.forEach((room,i)=>Object.assign(room.experience,harshRevision[i],{audit:{objective:harshRevision[i].goal,interaction:harshRevision[i].rules,state:harshRevision[i].title,failure:'盤面の結果を確認して再挑戦できます。',difference:harshRevision[i].title}}));
