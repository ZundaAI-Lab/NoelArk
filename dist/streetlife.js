import {THREE,mesh,box,sphere,roofDome,cylinder,cone,torus,line,group,star,label,garland,pine} from './kit.js';
import {createWayfindingSign} from './wayfinding-signs.js';

// Small, individually shaped market pavilions tuck into the gaps in the main town.
// Coordinates and silhouettes are authored, rather than laid out on a grid.
export function buildStreetLife(scene){
 const root=group(scene),colliders=[];root.name='The little Christmas market';
 const snow='#cbdce3',wood='#634c47',gold='#d3ad72',lit='#ffce8c';
 const stalls=[
  [-23,55,'CANDLE & WAX','#9a5363','gable'],[-32,58,'NUTCRACKER','#47766f','bent'],
  [-46,85,'WINTER WOOL','#6d5a83','bonnet'],[-26,96,'BERRY PIE','#a46360','scallop'],
  [24,59,'LITTLE STARS','#527b8c','star'],[34,61,'CRYSTAL TEA','#4e8a80','glass'],
  [47,52,'CARAMEL CLOUD','#a48067','cloud'],[60,75,'MERRY MUSIC','#93687f','piano'],
  [-20,135,'THE WISH POST','#7a536b','envelope'],[18,135,'HOT CHESTNUTS','#8e6849','chimney'],
  [-60,-31,'SILVER BUTTON','#577a8a','spool'],[56,-45,'MINT & HONEY','#7c9c86','honey'],
  [23,-66,'POLAR PRINTS','#586f94','book'],[-45,-84,'MOON COOKIE','#8e717e','crescent']
 ];
 function roof(g,type,c){
  if(type==='gable'){for(let s of [-1,1]){let m=box(g,3.5,.28,5,c,s*1.4,5.5,0);m.rotation.z=-s*.42;let n=box(g,3.5,.12,5.05,snow,s*1.4,5.67,0);n.rotation.z=-s*.42}cone(g,.5,1.3,gold,0,7,0,8)}
  if(type==='bent'){line(g,[[-3,5,-2],[0,7,-2],[3,5.8,-2]],c,.5);for(let i=-2;i<=2;i++){line(g,[[-3,5,i],[0,7+i*.1,i],[3,5.8,i]],c,.5);line(g,[[-3,5.3,i],[0,7.3+i*.1,i],[3,6.1,i]],snow,.18)}}
  if(type==='bonnet'){let m=sphere(g,3.2,c,0,5,0);m.scale.set(1,.6,.8);let s=sphere(g,3.1,snow,0,5.35,0);s.scale.set(1,.44,.8);torus(g,1.3,.26,gold,0,7,0);}
  if(type==='scallop'){for(let i=-2;i<=2;i++){let m=sphere(g,.85,i%2?c:snow,i*1.15,5.35,1.9);m.scale.z=.55}box(g,6,.25,4.5,c,0,5,0);for(let j=0;j<3;j++)cylinder(g,2.5-j*.6,2.5-j*.6,.6,c,0,5.6+j*.6,-.5,14);sphere(g,.4,'#cc6673',0,7.2,-.5)}
  if(type==='star'){cone(g,4,2.2,c,0,5.9,0,5);cone(g,3.7,1.6,snow,0,6.2,0,5);star(g,1.3,gold,0,8,0,.7);}
  if(type==='glass'){
   const m=roofDome(g,3.2,c,0,5,0,{segments:12,rows:8,lining:'#74a9aa'});
   m.scale.z=.75;
   for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    const rib=group(m,0,0,0,a);
    box(rib,.075,.09,3.12,gold,0,-.035,1.56,.18);
    line(g,[[Math.sin(a)*3,5,Math.cos(a)*2.3],[Math.sin(a)*2.3,6.9,Math.cos(a)*1.7],[0,8.2,0]],gold,.09);
   }
   sphere(m,.19,lit,0,-.07,0,.7);
   sphere(g,.3,lit,0,8.5,0,.7);
  }
  if(type==='cloud'){for(let i=0;i<5;i++){let m=sphere(g,1.5,snow,(i-2)*1.25,5.3+Math.sin(i)*.35,0);m.scale.z=1.5}let stick=box(g,.15,1.5,.15,gold,0,7,0);star(g,.7,'#d9acb9',0,8,0,.3)}
  if(type==='piano'){box(g,6.3,.6,4.6,c,0,5,0);for(let i=0;i<12;i++){box(g,.48,.2,2,i%3===1?wood:snow,(i-5.5)*.5,5.45,1.5)}torus(g,.75,.17,gold,0,7,0);line(g,[[.7,7,0],[.7,9,0],[2,8.6,0]],gold,.17)}
  if(type==='envelope'){let sh=new THREE.Shape();sh.moveTo(-3,0);sh.lineTo(0,2);sh.lineTo(3,0);sh.lineTo(0,.8);sh.closePath();mesh(g,new THREE.ExtrudeGeometry(sh,{depth:4.5,bevelEnabled:false}),c,0,5,-2.25);line(g,[[-3,5.15,2.3],[0,7.15,2.3],[3,5.15,2.3]],snow,.18);sphere(g,.4,gold,0,5.6,2.4)}
  if(type==='chimney'){box(g,6.4,.6,4.8,c,0,5,0);box(g,6.5,.2,4.9,snow,0,5.4,0);cylinder(g,.8,1.3,2.8,wood,-1,6.8,-1,8);cylinder(g,1,1,.35,snow,-1,8.3,-1,8);for(let i=0;i<3;i++){let m=sphere(g,.45+i*.15,'#adbec8',-1+Math.sin(i)*.3,9+i*.7,-1);m.scale.y=.5}}
  if(type==='spool'){cylinder(g,2.7,2.7,1.8,c,0,5.8,0,16);cylinder(g,3.4,3.4,.3,gold,0,5,0,16);cylinder(g,3.4,3.4,.3,snow,0,6.8,0,16);for(let j=0;j<5;j++){let t=torus(g,2.75,.11,gold,0,5.2+j*.3,0);t.rotation.x=Math.PI/2}torus(g,.75,.2,gold,0,8,0)}
  if(type==='honey'){for(let j=0;j<4;j++)cylinder(g,3-j*.5,3.2-j*.5,.9,c,0,5.2+j*.7,0,6);for(let j=0;j<3;j++){let t=torus(g,2.8-j*.5,.15,snow,0,5.6+j*.7,0);t.rotation.x=Math.PI/2}sphere(g,.4,gold,0,8,0)}
  if(type==='book'){for(let s of [-1,1]){let m=box(g,3.4,.5,4.8,c,s*1.45,5.8,0);m.rotation.z=-s*.22;for(let i=0;i<3;i++){let n=box(g,3.4,.06,4.6,snow,s*1.45,5.9+i*.09,0);n.rotation.z=-s*.22}}star(g,.6,gold,0,7.1,1,.5)}
  if(type==='crescent'){cone(g,3.7,2.5,c,0,5.9,0,9);cone(g,3.5,1.5,snow,0,6.1,0,9);let m=mesh(g,new THREE.TorusGeometry(1.15,.33,6,24,Math.PI*1.5),gold,0,8,0,.5);m.rotation.z=.6}
 }
 stalls.forEach(([x,z,name,c,type],i)=>{
  let angle=Math.atan2(-x,Math.max(15,Math.abs(z))*.05),g=group(root,x,.12,z,angle);
  g.userData.marketId='market-'+i;
  box(g,6.3,.3,5.2,'#4d6470',0,.05,0);box(g,5.8,2.2,3.5,c,0,1.2,0);box(g,6.4,.23,4.5,wood,0,2.45,.35);box(g,6.5,.12,.45,snow,0,2.6,2.55);
  for(let a of [-2.65,2.65]){cylinder(g,.15,.19,5,wood,a,2.6,-1.7,7);sphere(g,.28,lit,a,4.5,1.7,1.2)}
  for(let k=-2;k<=2;k++){box(g,.09,2,.1,gold,k*1.1,1.3,1.81);box(g,.8,.4,.15,lit,k*1.1,1.2,1.9,.35)}
  roof(g,type,c);label(g,name,0,3.85,1.9,{size:.68,bg:c});garland(g,[-2.8,4.8,1.9],[2.8,4.8,1.9],lit,.45);
  for(let j=0;j<5;j++){let xx=-2.1+j*1.05;if(i%3===0){cylinder(g,.2,.28,.65,['#b76572','#e7c080','#70a394'][j%3],xx,2.9,1,8);sphere(g,.09,lit,xx,3.29,1,.8)}else if(i%3===1){box(g,.65,.65,.6,['#b85e6c','#d5b777','#759cb0'][j%3],xx,2.9,1);box(g,.08,.69,.65,gold,xx,2.9,1)}else{sphere(g,.3,['#c68c65','#e1c598','#b86e7b'][j%3],xx,2.85,1);torus(g,.26,.075,gold,xx,3.18,1)}}
  g.userData.marketCollider={x,z,r:3.55};colliders.push(g.userData.marketCollider);
 });
 // Four asymmetrical gateways are landmarks along the approach to the tree.
 for(let [z,h] of [[60,11],[139,10]]){for(let s of [-1,1]){let x=s*12;cylinder(root,.3,.45,h,wood,x,h/2,z,9);for(let j=0;j<5;j++){let m=torus(root,.4,.1,snow,x,1+j*1.6,z);m.rotation.x=Math.PI/2}sphere(root,.5,lit,x,h,z,1)}line(root,[[-12,h,z],[-7,h+2,z],[0,h+2.8,z],[7,h+2,z],[12,h,z]],'#2a6859',.38);garland(root,[-12,h,z],[12,h,z],lit,1.9);star(root,1,gold,0,h+1.1,z,1);}
 // Low planting islands, split logs and gift piles avoid the walking axis.
 for(let [x,z]of [[-17,62],[17,62],[-38,84],[21,147],[-15,158],[39,47],[-49,43],[-55,-76],[56,-82],[124,13],[-112,3]]){
  let g=group(root,x,0,z);let m=cylinder(g,2.5,2.8,.55,wood,0,.25,0,12);cylinder(g,2.45,2.45,.14,snow,0,.62,0,12);
  for(let j=0;j<5;j++){let a=j*2.4;let bush=sphere(g,.85,'#2f6656',Math.sin(a)*1.45,1,Math.cos(a)*1.45);bush.scale.y=.65;let cap=sphere(g,.75,snow,Math.sin(a)*1.45,1.4,Math.cos(a)*1.45);cap.scale.y=.22;sphere(g,.13,'#ca6172',Math.sin(a)*1.55,1.1,Math.cos(a)*1.55,.15)}colliders.push({x,z,r:2.5});
 }
 for(let [x,z]of [[-44,60],[42,88],[-18,127],[25,125],[-67,2],[65,-18]]){let g=group(root,x,0,z,.3);for(let j=0;j<5;j++){let xx=Math.sin(j*2)*1.3,zz=Math.cos(j*2)*1.3,h=.7+j*.13,y=j===4?1.7:h/2;box(g,1.1,h,1.1,['#a34f63','#477e73','#c7a368'][j%3],xx,y,zz);box(g,.12,h+.05,1.15,gold,xx,y,zz);box(g,1.15,.1,1.15,gold,xx,y+h*.25,zz);torus(g,.2,.06,gold,xx,y+h*.5+.1,zz)}
  for(let s of [-1,1]){let a=cylinder(g,.18,.18,5,wood,s*2,.5,0,8);a.rotation.z=Math.PI/2;let b=cylinder(g,.18,.18,5,snow,s*2,.65,0,8);b.rotation.z=Math.PI/2}}
 for(let [x,z,txt]of [[14,53,'STAR TREE'],[-13,129,'NOEL MARKET'],[65,8,'GLASS GARDEN'],[-62,-65,'MOON DISTRICT']]){createWayfindingSign(root,txt,x,z,{size:.65,bg:'#325c58',poleColor:wood,poleTop:.15,poleBottom:.2,starRadius:.45,starColor:gold,starGlow:.5})}
 return {root,count:stalls.length,colliders,buildings:stalls.map(([x,z,name,,shape],i)=>({id:'market-'+i,name,shape,x,z}))};
}
