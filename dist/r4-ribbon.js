// Free ribbons: only the visible frame, objects, ring order and the line already drawn constrain the route.
export const RIBBON_BOUNDS=[35,55,625,350];
export const RIBBON_LEVELS=[
 {start:[35,225],end:[95,105],gates:[[625,205],[340,85],[340,280]],edgeGates:[0],posts:[{x:160,y:160,w:80,h:95},{x:445,y:150,w:80,h:95}]},
 {start:[35,300],end:[560,85],gates:[[625,300],[35,85],[330,85],[330,215]],edgeGates:[0,1],posts:[{x:160,y:180,w:80,h:85},{x:435,y:180,w:85,h:85}]}
];
const C={bg:'#102d3b',frame:'#77928d',gold:'#edca83',green:'#9ed5b3',red:'#f2a296',pink:'#d795b7',paper:'#edf1dc',dim:'#526e71'};
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
export function ribbonDistance(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));return distance(p,[a[0]+t*dx,a[1]+t*dy]);}
export function ribbonCross(a,b,c,d){if(Math.max(a[0],b[0])+1e-7<Math.min(c[0],d[0])||Math.max(c[0],d[0])+1e-7<Math.min(a[0],b[0])||Math.max(a[1],b[1])+1e-7<Math.min(c[1],d[1])||Math.max(c[1],d[1])+1e-7<Math.min(a[1],b[1]))return false;return cross(a,b,c)*cross(a,b,d)<=1e-8&&cross(c,d,a)*cross(c,d,b)<=1e-8;}
function hitsBox(a,b,r){const x=r.x-5,y=r.y-5,w=r.w+10,h=r.h+10,inside=p=>p[0]>=x&&p[0]<=x+w&&p[1]>=y&&p[1]<=y+h,corners=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];return inside(a)||inside(b)||corners.some((p,i)=>ribbonCross(a,b,p,corners[(i+1)%4]));}
export function createRibbonState(level=0){return{level,path:[[...RIBBON_LEVELS[level].start]],visited:0,history:[{length:1,visited:0}],capture:null,rejected:null,arrived:false};}
function record(s){const last=s.history.at(-1);if(last.length!==s.path.length||last.visited!==s.visited)s.history.push({length:s.path.length,visited:s.visited});}
export function ribbonCheckpoint(s){record(s);}
export function undoRibbon(s){if(s.history.at(-1)?.length===s.path.length&&s.history.length>1)s.history.pop();const mark=s.history.at(-1);s.path.length=mark.length;s.visited=mark.visited;s.capture=null;s.rejected=null;s.arrived=false;}
export function ribbonBlock(s,z,anchor=false){
 const spec=RIBBON_LEVELS[s.level],a=s.path.at(-1),[l,t,r,b]=RIBBON_BOUNDS;
 if(!anchor&&(z[0]<=l||z[0]>=r||z[1]<=t||z[1]>=b))return'frame';
 if(spec.posts.some(p=>hitsBox(a,z,p)))return'object';
 const prev=s.path.at(-2);
 // Only the adjacent segment may share the current endpoint. Collinear reversal is still forbidden.
 if(prev&&Math.abs(cross(prev,a,z))<1e-7&&(z[0]-a[0])*(a[0]-prev[0])+(z[1]-a[1])*(a[1]-prev[1])<0)return'ribbon';
 for(let i=0;i<s.path.length-2;i++)if(ribbonCross(a,z,s.path[i],s.path[i+1]))return'ribbon';
 return null;
}
// Subdivision catches fast mouse movement. It does not choose, snap or prescribe a route.
export function moveRibbon(s,p){
 if(s.arrived)return false;const spec=RIBBON_LEVELS[s.level],origin=s.path.at(-1);
 if(s.capture){if(distance(p,s.capture)<28)return false;s.capture=null;}
 const steps=Math.max(1,Math.ceil(distance(origin,p)/8));let changed=false;
 for(let i=1;i<=steps;i++){
  const a=s.path.at(-1),z=[origin[0]+(p[0]-origin[0])*i/steps,origin[1]+(p[1]-origin[1])*i/steps];if(distance(a,z)<2)continue;
  const g=spec.gates[s.visited],edge=g&&spec.edgeGates.includes(s.visited),hit=g&&ribbonDistance(g,a,z)<=24;
  const to=edge&&hit?[...g]:z,reason=ribbonBlock(s,to,!!(edge&&hit));
  if(reason){s.rejected={at:z,reason};return changed;}
  const premature=spec.gates.findIndex((v,j)=>j>s.visited&&ribbonDistance(v,a,to)<19);
  if(premature>=0){s.rejected={at:spec.gates[premature],reason:'order'};return changed;}
  s.path.push(to);changed=true;s.rejected=null;
  if(hit){s.visited++;record(s);if(edge){s.capture=[...g];return true;}}
  if(s.visited===spec.gates.length&&distance(to,spec.end)<24){const reason=ribbonBlock(s,spec.end);if(!reason){if(distance(to,spec.end)>1e-7)s.path.push([...spec.end]);s.arrived=true;record(s);return true;}}
 }
 return changed;
}
export function ribbonRoute(api){
 const b=api.canvas(660,400),q=b.ctx;let stage=0,s=createRibbonState(),pointer=null,gesture=null,run=0,done=false;
 const undo=api.iconButton('リボンを一手戻す','↶',()=>{if(run||done)return;pointer=null;gesture=null;undoRibbon(s);sync();draw();});
 const line=(points,color,width)=>{q.beginPath();points.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.strokeStyle=color;q.lineWidth=width;q.lineJoin='round';q.lineCap='round';q.stroke();};
 const dot=(p,r,color)=>{q.beginPath();q.arc(...p,r,0,Math.PI*2);q.fillStyle=color;q.fill();};
 const ring=(p,r,color,w=2)=>{q.beginPath();q.arc(...p,r,0,Math.PI*2);q.strokeStyle=color;q.lineWidth=w;q.stroke();};
 const text=(v,x,y,size,color=C.paper)=>{q.fillStyle=color;q.font='600 '+size+'px system-ui';q.textAlign='center';q.fillText(v,x,y);};
 function sync(){undo.disabled=done||!!run||s.path.length<2;}
 function draw(){
  const spec=RIBBON_LEVELS[stage];q.fillStyle=C.bg;q.fillRect(0,0,660,400);
  const[l,t,r,bottom]=RIBBON_BOUNDS;line([[l,bottom],[l,t],[r,t],[r,bottom],[l,bottom]],C.frame,6);
  for(const[p,box]of spec.posts.entries()){
   q.fillStyle=p?'#5d617c':'#37625d';q.beginPath();q.roundRect(box.x,box.y,box.w,box.h,6);q.fill();
   line([[box.x+box.w*.5,box.y+2],[box.x+box.w*.5,box.y+box.h-2]],'#c8c298',5);line([[box.x+2,box.y+box.h*.5],[box.x+box.w-2,box.y+box.h*.5]],'#c8c298',5);
   q.strokeStyle=C.gold;q.lineWidth=2;q.beginPath();q.ellipse(box.x+box.w*.5-7,box.y+box.h*.5-5,9,5,.5,0,Math.PI*2);q.ellipse(box.x+box.w*.5+7,box.y+box.h*.5-5,9,5,-.5,0,Math.PI*2);q.stroke();
  }
  if(s.path.length>1){line(s.path,'#945b78',11);line(s.path,C.pink,5);}
  dot(spec.start,16,'#a0758f');ring(spec.start,23,C.gold,2);ring(spec.start,9,C.paper,2);
  let tip=s.path.at(-1);
  if(run){const total=s.path.slice(1).reduce((v,p,i)=>v+distance(p,s.path[i]),0);let left=total*Math.min(run/1.3,1);for(let i=1;i<s.path.length;i++){const a=s.path[i-1],p=s.path[i],d=distance(a,p);if(left<=d){tip=[a[0]+(p[0]-a[0])*left/d,a[1]+(p[1]-a[1])*left/d];break;}left-=d;}dot(tip,10,C.paper);}else{dot(tip,8,s.rejected?C.red:C.gold);ring(tip,13,s.rejected?C.red:C.paper,2);}
  spec.gates.forEach((p,i)=>{
   const color=i<s.visited?C.green:i===s.visited?C.gold:C.frame;
   if(spec.edgeGates.includes(i)){q.fillStyle='#879e9a';q.fillRect(p[0]-9,p[1]-31,18,62);dot([p[0],p[1]-27],2,C.bg);dot([p[0],p[1]+27],2,C.bg);}
   dot(p,22,C.bg);ring(p,22,color,4);text(i<s.visited?'✓':String(i+1),p[0],p[1]+7,21,color);
  });
  const e=spec.end;line([[e[0],e[1]+13],[e[0],e[1]-20]],C.paper,3);q.fillStyle=s.visited===spec.gates.length?C.green:C.dim;q.beginPath();q.moveTo(e[0],e[1]-20);q.lineTo(e[0]+18,e[1]-14);q.lineTo(e[0],e[1]-7);q.fill();if(s.arrived)text('✓',e[0]+27,e[1]+8,23,C.green);
  if(s.rejected){const p=s.rejected.at;ring([Math.max(13,Math.min(647,p[0])),Math.max(67,Math.min(340,p[1]))],12,C.red,3);}
  for(let i=0;i<2;i++)dot([318+i*24,22],5,i<stage+(run>=1.3?1:0)?C.gold:C.dim);
  text(s.visited+' / '+spec.gates.length,598,383,17,s.visited===spec.gates.length?C.green:C.gold);
 }
 api.listen(b.canvas,'pointerdown',e=>{if(pointer!==null||run||done||s.arrived)return;const p=b.point(e);if(distance([p.x,p.y],s.path.at(-1))>24)return;pointer=e.pointerId;gesture={length:s.path.length,visited:s.visited,history:s.history.length,capture:s.capture};b.canvas.setPointerCapture?.(pointer);e.preventDefault?.();});
 api.listen(b.canvas,'pointermove',e=>{if(e.pointerId!==pointer||done||run)return;const p=b.point(e);moveRibbon(s,[p.x,p.y]);sync();draw();});
 api.listen(b.canvas,'pointerup',e=>{if(e.pointerId!==pointer)return;const p=b.point(e);moveRibbon(s,[p.x,p.y]);pointer=null;gesture=null;record(s);if(s.arrived)run=.001;sync();draw();});
 for(const type of ['pointercancel','lostpointercapture'])api.listen(b.canvas,type,e=>{if(e.pointerId!==pointer)return;pointer=null;if(gesture){s.path.length=gesture.length;s.visited=gesture.visited;s.history.length=gesture.history;s.capture=gesture.capture;s.arrived=false;s.rejected=null;}gesture=null;sync();draw();});
 api.onCleanup(()=>{done=true;pointer=null;gesture=null;});
 sync();draw();api.loop(dt=>{if(done||!run)return;run+=dt;draw();if(run>=1.65){if(stage===1){done=true;sync();api.finish(100,'');}else{stage++;s=createRibbonState(stage);run=0;sync();draw();}}});
}
