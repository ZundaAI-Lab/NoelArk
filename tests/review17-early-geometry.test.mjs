import test from 'node:test';
import assert from 'node:assert/strict';
import {PAPER_FOLD_ANGLE,PAPER_FOLD_END,PAPER_FOLD_RADIUS,paperFoldLines,cutTemplate,clampPaperCut,snowCrystalPath,cutQuality,createMaze} from '../dist/harsh-games-0.js';
import {SHADOW_SPACE,SHADOW_SHAPES,SHADOW_TARGET,shadowSource,shadowMagnification,actorPolygon,projectComposite,clampShadowActor,shadowMatch} from '../dist/r4-shadow.js';
import {PINBALL_AWARDS,createPinballState,pinballContact,drawGift} from '../dist/r5-arcade-workshops.js';

test('six-arm snow folding uses a true 30-degree wedge and the same fold axes as its outline',()=>{
 const slope=Math.tan(PAPER_FOLD_ANGLE);
 for(const [x,y]of cutTemplate){assert.ok(x>=0&&x<=y*slope+1e-8);assert.ok(y>=0&&y<=PAPER_FOLD_RADIUS);}
 assert.ok(Math.abs(PAPER_FOLD_END[0]-PAPER_FOLD_END[1]*slope)<1e-8);
 const rays=paperFoldLines();assert.equal(rays.length,6);
 rays.forEach(([a,b],i)=>{assert.ok(Math.abs(a[0]+b[0])<1e-8);assert.ok(Math.abs(a[1]+b[1])<1e-8);assert.ok(Math.abs(Math.atan2(b[1],b[0])-i*Math.PI/6)<1e-8);});
 for(const [x,y]of snowCrystalPath(cutTemplate))assert.ok(Math.atan2(y,x)<=PAPER_FOLD_ANGLE+1e-8);
 for(const input of [[-10,30],[400,30],[80,-20],[400,400]]){const [x,y]=clampPaperCut(...input);assert.ok(x>=0&&x<=y*slope+1e-8&&y<=PAPER_FOLD_RADIUS);}
 assert.equal(cutQuality(cutTemplate),100);
});

test('visible shadow pieces and screen outlines obey one projection scale and opposite light parallax',()=>{
 for(const actor of [{x:290,y:280,a:.25},{x:370,y:300,a:-.6},{x:330,y:325,a:1}])for(const light of [-.3,0,.3]){
  const source=shadowSource(light),m=shadowMagnification(actor.y),piece=actorPolygon(actor,SHADOW_SHAPES[0]),shadow=projectComposite([actor],light,[SHADOW_SHAPES[0]])[0];
  piece.forEach(([x,y],i)=>{assert.ok(Math.abs(shadow[i][0]-(source.x+(x-source.x)*m))<1e-8);assert.ok(Math.abs(shadow[i][1]-(SHADOW_SPACE.screenCenterY+(y-actor.y)*m))<1e-8);});
 }
 const actor={x:330,y:300,a:0},left=projectComposite([actor],-.2,[SHADOW_SHAPES[0]])[0],right=projectComposite([actor],.2,[SHADOW_SHAPES[0]])[0];assert.ok(right.every((p,i)=>p[0]<left[i][0]));
 assert.ok(shadowMagnification(325)>shadowMagnification(280));assert.deepEqual(clampShadowActor(0,0),{x:SHADOW_SPACE.minX,y:SHADOW_SPACE.minY});assert.deepEqual(clampShadowActor(999,999),{x:SHADOW_SPACE.maxX,y:SHADOW_SPACE.maxY});
 assert.ok(SHADOW_TARGET.every(a=>JSON.stringify(clampShadowActor(a.x,a.y))===JSON.stringify({x:a.x,y:a.y})));assert.equal(shadowMatch(projectComposite(SHADOW_TARGET)).score,100);
});

test('pinball objective awards exceed routine bumper hits and complete sets produce substantial bonuses',()=>{
 assert.ok(PINBALL_AWARDS.lane>=PINBALL_AWARDS.bumper*5);assert.ok(PINBALL_AWARDS.target>=PINBALL_AWARDS.bumper*5);
 const s=createPinballState();for(let i=0;i<3;i++){s.time+=.3;pinballContact(s,'lane',i);}assert.equal(s.points,3*PINBALL_AWARDS.lane+PINBALL_AWARDS.lanes);
 const before=s.points;for(let i=0;i<4;i++){s.time+=.3;pinballContact(s,'target',i);}assert.equal(s.points-before,4*PINBALL_AWARDS.target+PINBALL_AWARDS.targets);
});

test('gifts retain four distinct original silhouettes instead of sharing one parcel icon',()=>{
 const recordings=[];for(let i=0;i<4;i++){const commands=[],q=new Proxy({}, {get:(_,name)=>(...args)=>commands.push([name,...args]),set:()=>true});drawGift(q,i,0,0);recordings.push(commands);}
 assert.equal(new Set(recordings.map(v=>JSON.stringify(v))).size,4);assert.ok(recordings[0].some(v=>v[0]==='fillRect'&&v[1]===11&&v[2]===-35));assert.ok(recordings[1].some(v=>v[0]==='arc'));assert.ok(recordings[2].some(v=>v[0]==='fillText'&&v[1]==='♪'));assert.ok(recordings[3].some(v=>v[0]==='quadraticCurveTo'));
});
