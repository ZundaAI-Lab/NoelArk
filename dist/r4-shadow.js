// Three independently movable pieces form one sampled union silhouette.
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const SHADOW_SPACE=Object.freeze({lightY:365,screenDepthY:213,screenCenterY:132,minX:150,maxX:510,minY:280,maxY:325});
export const SHADOW_TARGET=[{x:330,y:280,a:0},{x:330,y:300,a:0},{x:330,y:320,a:0}];
export const shadowSource=angle=>({x:330+Math.tan(angle)*110,y:SHADOW_SPACE.lightY});
export const shadowMagnification=y=>(SHADOW_SPACE.lightY-SHADOW_SPACE.screenDepthY)/(SHADOW_SPACE.lightY-y);
export const clampShadowActor=(x,y)=>({x:clamp(x,SHADOW_SPACE.minX,SHADOW_SPACE.maxX),y:clamp(y,SHADOW_SPACE.minY,SHADOW_SPACE.maxY)});
const silhouettes=[
 [[-90,12],[-100,-55],[-50,-35],[-25,-10],[-15,16]],
 [[-90,12],[-52,-2],[28,-5],[35,20],[10,37],[-50,30]],
 [[-30,2],[10,-4],[28,-32],[25,-58],[36,-75],[51,-76],[67,-67],[50,-61],[44,-62],[42,-45],[50,-20],[46,4],[25,30],[-25,34]]
];
export const SHADOW_SHAPES=silhouettes.map((poly,i)=>poly.map(p=>p.map(v=>v*1.12/shadowMagnification(SHADOW_TARGET[i].y))));
let lastStart='';
export function createShadowStart(random=Math.random){
 const positions=[225,330,435];for(let i=2;i>0;i--){const j=Math.floor(random()*(i+1));[positions[i],positions[j]]=[positions[j],positions[i]];}
 const actors=SHADOW_TARGET.map((target,i)=>({x:positions[i]+(random()-.5)*28,y:SHADOW_SPACE.minY+8+random()*(SHADOW_SPACE.maxY-SHADOW_SPACE.minY-16),a:(random()<.5?-1:1)*(.45+random()*2.2)}));
 if(JSON.stringify(actors)===lastStart)actors[0].a+=.35;lastStart=JSON.stringify(actors);return actors;
}
export const SHADOW_START=createShadowStart(()=>.3);
export function actorPolygon(actor,shape){const c=Math.cos(actor.a),s=Math.sin(actor.a);return shape.map(([x,y])=>[actor.x+x*c-y*s,actor.y+x*s+y*c]);}
export function projectComposite(actors,light=0,shapes=SHADOW_SHAPES){
 const source=shadowSource(light);
 return actors.map((actor,i)=>{if(!actor)return[];const m=shadowMagnification(actor.y);return actorPolygon(actor,shapes[i]).map(([x,y])=>[source.x+(x-source.x)*m,SHADOW_SPACE.screenCenterY+(y-actor.y)*m]);});
}
function inside(x,y,p){let yes=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])yes=!yes;return yes;}
const CELLS=[];for(let y=39;y<211;y+=2)for(let x=31;x<629;x+=2)CELLS.push([x,y]);
export function shadowMask(polys){const bounds=polys.map(p=>[Math.min(...p.map(v=>v[0])),Math.max(...p.map(v=>v[0])),Math.min(...p.map(v=>v[1])),Math.max(...p.map(v=>v[1]))]);return Uint8Array.from(CELLS,([x,y])=>polys.some((p,i)=>{const b=bounds[i];return x>=b[0]&&x<=b[1]&&y>=b[2]&&y<=b[3]&&inside(x,y,p);})?1:0);}
const targetPolys=projectComposite(SHADOW_TARGET),targetMask=shadowMask(targetPolys);
export function shadowMatch(polys){const mask=shadowMask(polys);let union=0,intersection=0,extra=0,missing=0;for(let i=0;i<mask.length;i++){union+=!!(mask[i]||targetMask[i]);intersection+=mask[i]&&targetMask[i];extra+=mask[i]&&!targetMask[i];missing+=!mask[i]&&targetMask[i];}const iou=intersection/(union||1);return {score:Math.round(100*iou*iou),iou,extra,missing,mask};}
export function shadowContributions(){const masks=targetPolys.map(p=>shadowMask([p])),areas=masks.map(m=>m.reduce((a,b)=>a+b,0)),unique=masks.map((m,j)=>m.reduce((n,v,i)=>n+(v&&!masks.some((other,k)=>k!==j&&other[i])?1:0),0));return {a:areas[0],b:areas[1],c:areas[2],uniqueA:unique[0],uniqueB:unique[1],uniqueC:unique[2]};}
export function shadow(api){const {canvas,ctx:q,point}=api.canvas(660,400),actors=createShadowStart();let light=(Math.random()-.5)*.5,drag=null,done=false;
canvas.style.cursor='grab';const handle=a=>[a.x+Math.cos(a.a)*35,a.y+Math.sin(a.a)*35];
function line(p,color,width=2){q.beginPath();p.forEach((v,i)=>i?q.lineTo(...v):q.moveTo(...v));q.strokeStyle=color;q.lineWidth=width;q.stroke();}
function poly(p,color){q.beginPath();p.forEach((v,i)=>i?q.lineTo(...v):q.moveTo(...v));q.closePath();q.fillStyle=color;q.fill();}
function dot(x,y,r,color){q.beginPath();q.arc(x,y,r,0,TAU);q.fillStyle=color;q.fill();}
function txt(s,x,y,size=16,color='#edc777'){q.font='600 '+size+'px system-ui';q.textAlign='center';q.fillStyle=color;q.fillText(s,x,y);}
function photograph(){if(done||drag)return;done=true;draw();api.finish(shadowMatch(projectComposite(actors,light)).score,'');}
function draw(){const polys=projectComposite(actors,light),match=shadowMatch(polys);q.fillStyle='#102d3a';q.fillRect(0,0,660,400);
// The beam is drawn ONCE, not once per blocker. All three lie inside its continuous volume.
const source=shadowSource(light);q.globalAlpha=.14;poly([[source.x,source.y],[35,SHADOW_SPACE.screenDepthY],[625,SHADOW_SPACE.screenDepthY]],'#edc777');q.globalAlpha=1;
q.fillStyle='#dbe2d1';q.fillRect(29,37,602,176);txt('ひとつの影',330,25,16);
// One raster union: overlapping shadows have exactly the same ink.
for(let i=0;i<CELLS.length;i++){if(!targetMask[i]&&!match.mask[i])continue;const [x,y]=CELLS[i];q.fillStyle=match.mask[i]?(targetMask[i]?'#263e46':'#aa6867'):'#c3ac6d';q.fillRect(x-1,y-1,2,2);}
// Target contour only at the boundary of the union, never internal actor outlines.
q.fillStyle='#a4843e';const stride=299;for(let i=0;i<targetMask.length;i++)if(targetMask[i]&&(!targetMask[i-1]||!targetMask[i+1]||!targetMask[i-stride]||!targetMask[i+stride])){const[x,y]=CELLS[i];q.fillRect(x-1,y-1,2,2);}
// Centers and outlines use the same physical scale as the shadow projection.
for(let i=0;i<3;i++){
 const a=actors[i],c=['#8bcbd8','#b6a3dc','#e3b984'][i],m=shadowMagnification(a.y);
 q.globalAlpha=.18;line([[source.x,source.y],[source.x+(a.x-source.x)*m,SHADOW_SPACE.screenDepthY]],c,1);q.globalAlpha=1;
 poly(actorPolygon(a,SHADOW_SHAPES[i]),'#f4e4bd');const h=handle(a);line([[a.x,a.y],h],c);dot(a.x,a.y,4,c);dot(...h,9,'#1b4050');txt('↻',h[0],h[1]+5,15,c);
}
q.save();q.translate(source.x,source.y);q.rotate(-Math.atan2(330-source.x,source.y-SHADOW_SPACE.screenDepthY));poly([[-15,-4],[-10,-20],[10,-20],[15,-4]],'#edc777');line([[0,-21],[0,-26]],'#edc777',3);dot(0,-29,8,'#8bcbd8');q.restore();dot(source.x,source.y,9,'#1b4050');
const enabled=!drag&&!done;dot(601,354,25,enabled?'#36545b':'#19333d');q.strokeStyle=enabled?'#edc777':'#667a7e';q.lineWidth=2;q.strokeRect(585,344,32,21);line([[590,344],[594,337],[606,337],[610,344]],q.strokeStyle,2);q.beginPath();q.arc(601,354,7,0,TAU);q.stroke();
if(done)txt(match.score+'%',598,311,21,match.score>=70?'#93ddb5':'#edc777');
if(done&&match.score>=98)txt('✓',598,282,24,'#93ddb5');

}
api.listen(canvas,'pointerdown',e=>{
 if(done)return;const p=point(e),source=shadowSource(light);
 if(Math.hypot(p.x-601,p.y-354)<28){photograph();return;}
 for(let i=actors.length-1;i>=0;i--){const h=handle(actors[i]);if(Math.hypot(p.x-h[0],p.y-h[1])<12){drag={kind:'rotate',i};break;}}
 if(!drag){let i=-1;for(let j=actors.length-1;j>=0;j--)if(inside(p.x,p.y,actorPolygon(actors[j],SHADOW_SHAPES[j]))||Math.hypot(p.x-actors[j].x,p.y-actors[j].y)<12){i=j;break;}
  if(i>=0)drag={kind:'move',i,dx:actors[i].x-p.x,dy:actors[i].y-p.y};else if(Math.hypot(p.x-source.x,p.y-source.y)<38)drag={kind:'light',dx:source.x-p.x};
 }
 if(drag){e.preventDefault?.();canvas.setPointerCapture?.(e.pointerId);}
});
api.listen(canvas,'pointermove',e=>{
 if(!drag||done)return;const p=point(e);
 if(drag.kind==='move'){Object.assign(actors[drag.i],clampShadowActor(p.x+drag.dx,p.y+drag.dy));}
 else if(drag.kind==='rotate'){const a=actors[drag.i];a.a=Math.atan2(p.y-a.y,p.x-a.x);}
 else light=clamp(Math.atan((p.x+drag.dx-330)/110),-.6,.6);
 draw();
});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])api.listen(canvas,ev,()=>{drag=null;});
api.loop(()=>{if(!done)draw();});draw();}
