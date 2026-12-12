import test from 'node:test';
import assert from 'node:assert/strict';
import {createOuterHills} from '../dist/outer-hills.js';
import {createVehicleState,stepVehicle} from '../dist/vehicle-motion.js';
import {findFreeSceneryPosition} from '../dist/scenery-motion.js';

test('hills leave the town, outer road and building approaches level',()=>{
 const building={x:35,z:368,width:20,depth:16},h=createOuterHills([building]);
 for(let a=0;a<Math.PI*2;a+=.05)for(let r=0;r<=330;r+=10)assert.equal(h.elevation(Math.cos(a)*r,Math.sin(a)*r),0);
 for(let x=-18;x<=18;x+=3)for(let z=-18;z<=18;z+=3)assert.equal(h.elevation(building.x+x,building.z+z),0);
 let peak=0,low=Infinity;
 for(let a=0;a<Math.PI*2;a+=.03){const y=h.elevation(Math.cos(a)*400,Math.sin(a)*400);peak=Math.max(peak,y);low=Math.min(low,y);assert.equal(h.elevation(Math.cos(a)*470,Math.sin(a)*470),0);}
 assert.ok(peak>30&&peak<45);assert.ok(peak-low>15);
});
test('walking heights follow the actual rendered triangles across both cell diagonals',()=>{
 const h=createOuterHills();
 for(let k=0;k<h.indices.length;k+=87){
  const ids=h.indices.slice(k,k+3),weights=[.17,.29,.54];let x=0,y=0,z=0;
  ids.forEach((i,j)=>{x+=h.positions[i*3]*weights[j];y+=(h.positions[i*3+1]+.18)*weights[j];z+=h.positions[i*3+2]*weights[j];});
  assert.ok(Math.abs(h.elevation(x,z)-y)<.00001);
 }
});
test('continuous foothills retain broad valleys and varied ridge heights',()=>{
 const h=createOuterHills(),profiles=[];
 for(let degrees=0;degrees<360;degrees+=5){
  const angle=degrees*Math.PI/180;let peak=0,crest=0;
  for(let r=340;r<=440;r+=2){const y=h.elevation(Math.cos(angle)*r,Math.sin(angle)*r);if(y>peak){peak=y;crest=r;}}
  profiles.push({peak,crest});
 }
 assert.ok(profiles.filter(p=>p.peak<8).length>=8,'low valleys');
 assert.ok(profiles.filter(p=>p.peak>30).length>=2,'higher ridges');
 assert.ok(profiles.filter(p=>p.peak>8&&p.peak<20).length>=10,'gradual intermediate shoulders');
 for(let a=0;a<Math.PI*2;a+=.02)assert.ok(h.elevation(Math.cos(a)*400,Math.sin(a)*400)>1,'foothills connect across the landscape');
 const crests=profiles.filter(p=>p.peak>5).map(p=>p.crest);
 assert.ok(Math.max(...crests)-Math.min(...crests)>=40,'summits do not follow one circle');
});
test('all vehicle modes stay above rising snow terrain',()=>{
 const hills=createOuterHills(),env={elevation:hills.elevation,radius:440};
 for(const mode of ['ground','hover','hop','fly']){
  const type={id:mode,mode,maxSpeed:25,hoverHeight:3,eyeHeight:2,radius:1},s=createVehicleState(type,{x:345,z:0,yaw:Math.PI/2});
  for(let i=0;i<350;i++){stepVehicle(s,type,{throttle:1},1/60,env);const ground=hills.elevation(s.x,s.z);assert.ok(s.y>=ground-1e-6,mode+' buried');if(mode==='ground')assert.equal(s.y,ground);if(mode==='hover')assert.ok(Math.abs(s.y-ground-3)<1e-6);}
  assert.ok(s.x>390,mode+' did not climb');
 }
});
test('pedestrian tree collision is queried at the hillside altitude',()=>{
 const elevations=[],env={elevation:()=>24,isLegacyFree:()=>true,collision:{overlaps:(x,y,z)=>{elevations.push(y);return Math.abs(x)<1&&Math.abs(z)<1;}}};
 const p=findFreeSceneryPosition({x:0,z:0},env);
 assert.ok(p&&Math.hypot(p.x,p.z)>=1);assert.ok(elevations.every(y=>y===24));
});
