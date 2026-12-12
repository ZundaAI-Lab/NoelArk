// Asymmetric pinned bridge: material length, axial stiffness and compression capacity govern every build.
export const bridgeNodes=[[70,250],[240,250],[410,250],[580,250],[155,125],[325,130],[470,315]];
export const bridgeFixed=[0,3,6],bridgeDeck=[[0,1],[1,2],[2,3]];
export const BRIDGE_BUDGET=23,BRIDGE_UNIT=50,BRIDGE_MAX_SPAN=300;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const bridgeCandidates=bridgeNodes.flatMap((A,a)=>bridgeNodes.flatMap((B,b)=>b>a&&Math.hypot(B[0]-A[0],B[1]-A[1])<=BRIDGE_MAX_SPAN&&!bridgeDeck.some(([u,v])=>u===a&&v===b)&&!(bridgeFixed.includes(a)&&bridgeFixed.includes(b))?[[a,b]]:[]));
export const bridgeCost=i=>{const[a,b]=bridgeCandidates[i],A=bridgeNodes[a],B=bridgeNodes[b];return Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1])/BRIDGE_UNIT);};
export const bridgeWood=ids=>[...ids].reduce((sum,i)=>sum+bridgeCost(i),0);
export function createBridgeTrial(selected){
 selected=[...new Set(selected)].sort((a,b)=>a-b);
 const nodes=bridgeNodes.map(([x,y])=>({x,y,vx:0,vy:0})),edges=[...bridgeDeck,...selected.map(i=>bridgeCandidates[i])].map(([a,b],i)=>({a,b,deck:i<3,rest:Math.hypot(nodes[b].x-nodes[a].x,nodes[b].y-nodes[a].y),stress:0,compression:0,fatigue:0,broken:false}));
 return{nodes,edges,used:new Set(edges.flatMap(e=>[e.a,e.b])),time:0,acc:0,phase:'run',cart:{x:70,y:250,angle:0,vx:60,vy:0,spin:0,falling:false},breaks:[],fallAt:null,inspectionAt:null};
}
function physics(s,dt){
 s.time+=dt;const cart=s.cart,forces=s.nodes.map(()=>({x:0,y:28}));
 if(!cart.falling){const t=clamp((cart.x-70)/170,0,2.99999),a=Math.floor(t),f=t-a;forces[a].y+=400*(1-f);forces[a+1].y+=400*f;}
 for(const e of s.edges){if(e.broken)continue;const a=s.nodes[e.a],b=s.nodes[e.b],dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy),nx=dx/L,ny=dy/L,extension=L-e.rest,velocity=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny,F=(30000/e.rest)*extension+2*velocity;forces[e.a].x+=F*nx;forces[e.a].y+=F*ny;forces[e.b].x-=F*nx;forces[e.b].y-=F*ny;
  e.compression=e.deck?0:Math.max(0,-F)/(1400*22500/e.rest**2);
  const strain=Math.abs(extension)/e.rest,bend=e.deck?Math.abs(Math.atan2(dy,dx))/.16:0;e.stress=Math.max(strain/.075,bend,e.compression);e.fatigue=e.stress>1?e.fatigue+dt*(e.stress):Math.max(0,e.fatigue-dt*2);
  if(e.fatigue>.16){e.broken=true;s.breaks.push({time:s.time,a:e.a,b:e.b,x:(a.x+b.x)/2,y:(a.y+b.y)/2});}
 }
 for(const i of s.used){if(bridgeFixed.includes(i))continue;const n=s.nodes[i],f=forces[i];n.vx=(n.vx+f.x*dt)*Math.exp(-2.4*dt);n.vy=(n.vy+f.y*dt)*Math.exp(-2.4*dt);n.x+=n.vx*dt;n.y+=n.vy*dt;if(n.y>361){n.y=361;n.vy*=.1;n.vx*=.98;}}
 if(!cart.falling){cart.x+=60*dt;const t=clamp((cart.x-70)/170,0,2.99999),i=Math.floor(t),e=s.edges[i],a=s.nodes[i],b=s.nodes[i+1],f=clamp((cart.x-a.x)/(b.x-a.x),0,1),oldY=cart.y;cart.y=a.y+(b.y-a.y)*f;cart.angle=Math.atan2(b.y-a.y,b.x-a.x);cart.vy=(cart.y-oldY)/dt;
  if(e.broken||Math.abs(cart.angle)>.58){cart.falling=true;cart.spin=cart.angle>=0?1.35:-1.35;s.fallAt=s.time;cart.vy=Math.max(25,cart.vy);}
  else if(cart.x>=598){cart.x=598;cart.y=250;cart.angle=0;s.phase='success';}
 }else{cart.vy+=125*dt;cart.x+=cart.vx*dt;cart.y+=cart.vy*dt;cart.angle+=cart.spin*dt;if(cart.y>354){cart.y=354;cart.vy=0;cart.vx*=Math.exp(-4*dt);cart.spin*=Math.exp(-4*dt);}if(s.time-s.fallAt>=2.15&&cart.y>=350){s.phase='inspection';s.inspectionAt=s.time;}}
}
export function stepBridgeTrial(s,dt){if(s.phase!=='run')return;s.acc+=Math.min(dt,.25);while(s.acc>=1/240&&s.phase==='run'){physics(s,1/240);s.acc-=1/240;}}


export function bridgeBuilder(api){
 const {canvas,ctx:q,point}=api.canvas(660,400),chosen=new Set();
 let trial=null,finished=false,drag=null,press=null,hover=null;
 const C={bg:'#102d3b',gold:'#efd18d',mint:'#9ce5c3',red:'#f39495',paper:'#e9eadc',dim:'#45616a'};
 const line=(pts,color,width=3)=>{q.strokeStyle=color;q.lineWidth=width;q.lineCap='round';q.lineJoin='round';q.beginPath();pts.forEach((p,i)=>i?q.lineTo(...p):q.moveTo(...p));q.stroke();};
 const dot=(x,y,r,color)=>{q.fillStyle=color;q.beginPath();q.arc(x,y,r,0,Math.PI*2);q.fill();};
 const ring=(p,r,color,width=2)=>{q.strokeStyle=color;q.lineWidth=width;q.beginPath();q.arc(...p,r,0,Math.PI*2);q.stroke();};
 const text=(s,x,y,size=18,color=C.paper)=>{q.font=`600 ${size}px system-ui`;q.fillStyle=color;q.textAlign='center';q.fillText(s,x,y);};
 const poly=(pts,color)=>{q.fillStyle=color;q.beginPath();pts.forEach((p,i)=>i?q.lineTo(...p):q.moveTo(...p));q.closePath();q.fill();};
 const used=()=>bridgeWood(chosen),remaining=()=>BRIDGE_BUDGET-used();
 const pair=(a,b)=>bridgeCandidates.findIndex(([u,v])=>u===Math.min(a,b)&&v===Math.max(a,b));
 const canAdd=i=>i>=0&&!chosen.has(i)&&bridgeCost(i)<=remaining();
 const nearPin=p=>bridgeNodes.findIndex(([x,y])=>Math.hypot(p.x-x,p.y-y)<=20);
 function nearBeam(p){let id=-1,best=10;for(const i of chosen){const [a,b]=bridgeCandidates[i],A=bridgeNodes[a],B=bridgeNodes[b],dx=B[0]-A[0],dy=B[1]-A[1],t=clamp(((p.x-A[0])*dx+(p.y-A[1])*dy)/(dx*dx+dy*dy),.12,.88),d=Math.hypot(p.x-A[0]-dx*t,p.y-A[1]-dy*t);if(d<best){best=d;id=i;}}return id;}
 const icon=(label,glyph,fn)=>api.iconButton?api.iconButton(label,glyph,fn):api.button(glyph,fn);
 const go=icon('荷車で試す','🚚',()=>{if(trial||finished||drag||press)return;trial=createBridgeTrial([...chosen]);hover=null;sync();draw();});
 const repair=icon('橋を直す','🛠',()=>{if(!trial||trial.phase==='run'||finished)return;trial=null;hover=null;sync();draw();});
 function sync(){go.disabled=!!trial||finished||!!drag||!!press;repair.disabled=!trial||trial.phase==='run'||finished;canvas.style.cursor=trial?'default':drag?'grabbing':'crosshair';}
 function member(e,nodes,color,width){
  const a=nodes[e.a],b=nodes[e.b],dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1;
  // Bow is a visualisation of this member's measured compression, not an answer flag.
  const bow=e.deck?0:Math.pow(clamp((e.compression??0)-.35,0,1.3),2)*19;
  const at=t=>[a.x+dx*t-dy/L*(4*t*(1-t)*bow),a.y+dy*t+dx/L*(4*t*(1-t)*bow)];
  for(const [from,to]of(e.broken?[[0,.4],[.6,1]]:[[0,1]])){const pts=[];for(let i=0;i<=8;i++)pts.push(at(from+(to-from)*i/8));line(pts,e.broken?C.red:color,width);}
 }
 function draw(){
  q.fillStyle=C.bg;q.fillRect(0,0,660,400);
  q.fillStyle='#28566c';q.fillRect(0,329,660,71);
  for(let j=0;j<3;j++)for(let i=0;i<6;i++)line([[35+i*115+j*14,344+j*17],[83+i*115+j*14,344+j*17]],'#477d91',2);
  q.fillStyle='#5a747a';q.fillRect(0,252,70,148);q.fillRect(580,252,80,148);
  line([[0,250],[70,250]],C.paper,8);line([[580,250],[660,250]],C.paper,8);
  poly([[419,400],[520,400],[512,356],[491,330],[484,307],[461,305],[439,335]],'#758a86');
  poly([[461,305],[470,331],[449,365],[419,400],[439,335]],'#91a39a');
  line([[470,319],[470,336]],C.mint,5);
  for(const x of [58,570]){line([[x-7,261],[x+13,261]],C.mint,3);for(let i=0;i<3;i++)line([[x-7+i*8,262],[x-12+i*8,269]],'#91a39a',2);}
  // Quantities are known before a placement, and the ruler uses the same unit as costs.
  text('木材',53,29,16);text(`${remaining()} / ${BRIDGE_BUDGET}`,130,29,20,remaining()?C.gold:C.dim);
  for(let i=0;i<BRIDGE_BUDGET;i++){q.fillStyle=i<remaining()?C.gold:C.dim;q.fillRect(24+i*8,39,5,9);}
  text('梁の最長',536,23,14);text('6',620,23,17,C.gold);
  line([[480,39],[630,39]],C.paper,2);for(let i=0;i<=6;i++)line([[480+i*25,34],[480+i*25,44]],C.paper,2);
  const nodes=trial?trial.nodes:bridgeNodes.map(([x,y])=>({x,y}));
  const edges=trial?trial.edges:[...bridgeDeck,...[...chosen].sort((a,b)=>a-b).map(i=>bridgeCandidates[i])].map(([a,b],i)=>({a,b,deck:i<3,stress:0,compression:0,broken:false}));
  const hovered=!trial&&!drag&&hover&&nearPin(hover)<0?nearBeam(hover):-1;
  for(const e of edges){const id=pair(e.a,e.b),color=e.stress>.72?C.red:e.deck?C.paper:id===hovered?'#fff2c8':C.gold;member(e,nodes,color,e.deck?7:id===hovered?7:5);}
  if(drag){
   const A=bridgeNodes[drag.from],end=nearPin(drag.p),i=pair(drag.from,end),valid=canAdd(i),B=end>=0?bridgeNodes[end]:[clamp(drag.p.x,0,660),clamp(drag.p.y,60,370)];
   line([A,B],valid?C.gold:C.dim,4);
   const amount=Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1])/BRIDGE_UNIT);
   text(amount?`−${amount}`:'',330,29,22,valid?C.gold:C.dim);
  }else if(hovered>=0)text(`+${bridgeCost(hovered)}`,330,29,22,C.mint);
  nodes.forEach((n,j)=>{
   const fixed=bridgeFixed.includes(j),color=fixed?C.mint:C.paper;
   if(trial&&!fixed&&!trial.used.has(j)){dot(n.x,n.y,4,C.dim);return;}
   if(drag&&j!==drag.from){const index=pair(drag.from,j),ok=canAdd(index);dot(n.x,n.y,fixed?8:6,ok?color:C.dim);if(ok){ring([n.x,n.y],15,C.gold,3);text(String(bridgeCost(index)),n.x+22,n.y-15,15,C.gold);}return;}
   dot(n.x,n.y,fixed?8:6,color);if(fixed)ring([n.x,n.y],12,color,2);if(drag&&j===drag.from)ring([n.x,n.y],17,C.gold,3);
  });
  const cart=trial?.cart??{x:70,y:250,angle:0};q.save();q.translate(cart.x,cart.y);q.rotate(cart.angle);q.fillStyle=C.gold;q.fillRect(-22,-30,34,19);q.fillStyle=C.mint;q.fillRect(8,-35,17,24);q.fillStyle=C.bg;q.fillRect(12,-31,9,9);dot(-13,-5,7,C.bg);dot(17,-5,7,C.bg);dot(-13,-5,3,C.paper);dot(17,-5,3,C.paper);q.restore();
  if(!trial)text('点を結ぶ · 梁を押すと外す',330,79,15);
  if(trial?.phase==='inspection')text('🛠',330,385,25,C.gold);
  if(trial?.phase==='success')text('✓',620,205,32,C.mint);
 }
 api.listen(canvas,'pointerdown',e=>{
  if(trial||finished||drag||press)return;const p=point(e),node=nearPin(p);
  if(node>=0)drag={from:node,p,pointer:e.pointerId};
  else{const id=nearBeam(p);if(id<0)return;press={id,p,pointer:e.pointerId};}
  canvas.setPointerCapture?.(e.pointerId);e.preventDefault?.();hover=null;sync();draw();
 });
 api.listen(canvas,'pointermove',e=>{
  if(trial||finished)return;const p=point(e);
  if(drag){if(e.pointerId!==drag.pointer)return;drag.p=p;}
  else if(press){if(e.pointerId!==press.pointer)return;}
  else hover=p;
  draw();
 });
 function release(e,cancel=false){
  if(finished||trial)return;const held=drag||press;if(!held||e.pointerId!==held.pointer)return;
  const p=point(e);
  if(!cancel){
   if(drag){const to=nearPin(p),i=pair(drag.from,to);if(to!==drag.from&&canAdd(i))chosen.add(i);}
   else if(Math.hypot(p.x-press.p.x,p.y-press.p.y)<10&&nearBeam(p)===press.id)chosen.delete(press.id);
  }
  drag=null;press=null;hover=null;sync();draw();
 }
 api.listen(canvas,'pointerup',e=>release(e));
 for(const event of ['pointercancel','lostpointercapture'])api.listen(canvas,event,e=>release(e,true));
 api.listen(canvas,'pointerleave',()=>{if(!drag&&!press&&!trial&&!finished){hover=null;draw();}});
 api.loop(dt=>{if(!trial||trial.phase!=='run'||finished)return;stepBridgeTrial(trial,dt);sync();draw();if(trial.phase==='success'){finished=true;sync();api.finish(100,'');}});
 api.onCleanup(()=>{finished=true;drag=null;press=null;});sync();draw();
}
