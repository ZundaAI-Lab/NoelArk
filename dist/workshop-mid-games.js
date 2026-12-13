import {GEAR_RADII,GEAR_AXLES,GEAR_SOURCE,GEAR_OUTPUT,gearNetwork,createTideGarden,tideGardenPath,cellOrientations,rotateTidePiece} from './workshop-mid-models.js';
const C={bg:'#102c39',paper:'#f4e5c9',gold:'#e6b76c',mint:'#81d5bd',red:'#ef9393',blue:'#7fbed5'};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const circle=(q,x,y,r,c)=>{q.fillStyle=c;q.beginPath();q.arc(x,y,r,0,Math.PI*2);q.fill();};
const line=(q,x,y,X,Y,c=C.gold,w=3)=>{q.strokeStyle=c;q.lineWidth=w;q.beginPath();q.moveTo(x,y);q.lineTo(X,Y);q.stroke();};
const text=(q,s,x,y,size=18,c=C.paper)=>{q.font=`600 ${size}px system-ui`;q.textAlign='center';q.textBaseline='middle';q.fillStyle=c;q.fillText(s,x,y);};
const base=q=>{q.fillStyle=C.bg;q.fillRect(0,0,660,400);};
const icon=(a,label,glyph,fn)=>a.iconButton?a.iconButton(label,glyph,fn):a.button(label,fn);
function gear(q,x,y,r,angle,color){q.save();q.translate(x,y);q.rotate(angle);q.fillStyle=color;const n=Math.round(r/3);q.beginPath();for(let i=0;i<n*4;i++){const rr=i%4<2?r:r-5,t=i/(n*4)*Math.PI*2;i?q.lineTo(Math.cos(t)*rr,Math.sin(t)*rr):q.moveTo(Math.cos(t)*rr,Math.sin(t)*rr);}q.closePath();q.fill();circle(q,0,0,r*.55,C.bg);circle(q,0,0,5,color);for(let i=0;i<4;i++){const t=i*Math.PI/2;line(q,0,0,Math.cos(t)*r*.7,Math.sin(t)*r*.7,color,4);}q.restore();}

export function gears(a){
 const {canvas,ctx:q,point}=a.canvas(660,400),radii=[...GEAR_RADII];
 for(let i=radii.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[radii[i],radii[j]]=[radii[j],radii[i]];}
 const pieces=radii.map((r,i)=>({r,x:77+i*125,y:327,home:77+i*125,slot:-1}));let held=-1,offset={x:0,y:0},time=0,stable=0;
 a.listen(canvas,'pointerdown',e=>{const p=point(e);held=pieces.findLastIndex(g=>Math.hypot(p.x-g.x,p.y-g.y)<=g.r);if(held<0)return;canvas.setPointerCapture?.(e.pointerId);offset={x:p.x-pieces[held].x,y:p.y-pieces[held].y};pieces[held].slot=-1;});
 a.listen(canvas,'pointermove',e=>{if(held<0)return;const p=point(e);pieces[held].x=clamp(p.x-offset.x,58,602);pieces[held].y=clamp(p.y-offset.y,56,342);});
 function release(cancel){if(held<0)return;const p=pieces[held],slot=GEAR_AXLES.findIndex(s=>Math.hypot(s.x-p.x,s.y-p.y)<29);if(!cancel&&slot>=0&&!pieces.some((v,i)=>i!==held&&v.slot===slot)){p.slot=slot;p.x=GEAR_AXLES[slot].x;p.y=GEAR_AXLES[slot].y;}else{p.slot=-1;p.x=p.home;p.y=327;}held=-1;}
 a.listen(canvas,'pointerup',()=>release(false));for(const ev of ['pointercancel','lostpointercapture'])a.listen(canvas,ev,()=>release(true));
 a.loop(dt=>{time+=dt;const state=gearNetwork(pieces);stable=state.complete&&held<0?stable+dt:0;base(q);
  q.fillStyle='#183b49';q.beginPath();q.roundRect(30,30,465,242,24);q.fill();
  GEAR_AXLES.forEach(s=>{circle(q,s.x,s.y,9,'#5b7b84');circle(q,s.x,s.y,3,C.paper);});
  gear(q,GEAR_SOURCE.x,GEAR_SOURCE.y,GEAR_SOURCE.r,state.jammed?0:time,C.mint);text(q,'動力',68,91,14,C.mint);
  gear(q,GEAR_OUTPUT.x,GEAR_OUTPUT.y,GEAR_OUTPUT.r,state.complete?time:0,state.complete?C.mint:'#78929c');
  line(q,448,159,552,159,state.complete?C.mint:'#47646d',5);q.fillStyle=state.complete?C.mint:'#58717c';q.fillRect(524,108,57,39);q.fillRect(530,153,45,47);circle(q,540,124,5,C.bg);circle(q,565,124,5,C.bg);circle(q,539,210,10,C.gold);circle(q,567,210,10,C.gold);
  pieces.forEach((p,i)=>{gear(q,p.x,p.y,p.r,state.live.includes(p)?time*(p.slot%2?1:-1)*20/p.r:0,state.jammed&&p.slot>=0?C.red:state.live.includes(p)?C.mint:i===held?C.paper:C.gold);text(q,String(p.r),p.x,p.y+1,13,C.paper);});
  if(state.jammed||state.complete)text(q,state.jammed?'歯車が重なっています':'動力が届きました',330,18,14,state.jammed?C.red:C.paper);
  text(q,`${state.live.length} / 5`,567,253,24,state.complete?C.mint:C.gold);
  if(stable>1.1)a.finish(100,'大きさと軸の組み合わせで動力がつながりました。');
 });
}

export {featherHat} from './hat-throw-game.js';

export function tideBridge(a,garden=createTideGarden()){
 const {size,ox,oy,width,height,rocks,flowers}=garden,{canvas,ctx:q,point}=a.canvas(660,400);
 const home=i=>({x:35,y:32+i*91}),pieces=garden.pieces.map((cells,i)=>{const shapes=cellOrientations(cells);return{cells:shapes[Math.floor(Math.random()*shapes.length)],...home(i),gx:-1,gy:-1,placed:false};});
 let held=-1,selected=-1,offset={x:0,y:0},walk=null,travel=0,time=0,rejected=-1,flash=0;
 const scale=(p,i)=>p.placed||i===held?size:21;
 const rotate=()=>{if(selected<0||walk)return;const p=pieces[selected];if(!rotateTidePiece(p,garden,pieces)){rejected=selected;flash=.6;}else{rejected=-1;if(!p.placed)Object.assign(p,home(selected));walk=tideGardenPath(pieces.filter(p=>p.placed),garden);}draw();};
 const occupied=(x,y,i)=>pieces.some((p,j)=>j!==i&&p.placed&&p.cells.some(([u,v])=>p.gx+u===x&&p.gy+v===y));
 a.listen(canvas,'pointerdown',e=>{if(walk)return;const p=point(e);if(Math.hypot(p.x-220,p.y-350)<25){rotate();return;}held=pieces.findLastIndex((piece,i)=>{const s=scale(piece,i);return piece.cells.some(([x,y])=>p.x>=piece.x+x*s&&p.x<piece.x+(x+1)*s&&p.y>=piece.y+y*s&&p.y<piece.y+(y+1)*s);});if(held<0)return;canvas.setPointerCapture?.(e.pointerId);const piece=pieces[held],s=piece.placed?size:21;offset={x:(p.x-piece.x)/s*size,y:(p.y-piece.y)/s*size};piece.placed=false;piece.x=p.x-offset.x;piece.y=p.y-offset.y;selected=held;});
 a.listen(canvas,'pointermove',e=>{if(held<0)return;const p=point(e);pieces[held].x=p.x-offset.x;pieces[held].y=p.y-offset.y;});
 function release(cancel){if(held<0)return;const piece=pieces[held],gx=Math.round((piece.x-ox)/size),gy=Math.round((piece.y-oy)/size),valid=!cancel&&piece.cells.every(([x,y])=>gx+x>=0&&gx+x<width&&gy+y>=0&&gy+y<height&&!rocks.some(([u,v])=>gx+x===u&&gy+y===v)&&!occupied(gx+x,gy+y,held));
  if(valid)Object.assign(piece,{gx,gy,x:ox+gx*size,y:oy+gy*size,placed:true});else Object.assign(piece,{...home(held),placed:false});held=-1;walk=tideGardenPath(pieces.filter(p=>p.placed),garden);draw();}
 a.listen(canvas,'pointerup',()=>release(false));for(const ev of ['pointercancel','lostpointercapture'])a.listen(canvas,ev,()=>release(true));
 function draw(){base(q);circle(q,220,350,24,selected>=0?'#375a65':'#223f4c');text(q,'↻',220,350,29,selected>=0?C.gold:'#617d84');
  q.fillStyle='#23576b';q.fillRect(ox-8,oy-8,size*width+16,size*height+16);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){q.strokeStyle='#407687';q.lineWidth=1;q.strokeRect(ox+x*size,oy+y*size,size,size);}
  rocks.forEach(([x,y])=>{q.fillStyle='#4b6870';q.beginPath();q.roundRect(ox+x*size+2,oy+y*size+2,size-4,size-4,12);q.fill();});
  pieces.forEach((piece,i)=>{const s=scale(piece,i);piece.cells.forEach(([x,y])=>{q.fillStyle=['#ccb791','#9cc5b8','#c1b1d2','#b6cd9f'][i];q.fillRect(piece.x+x*s+1,piece.y+y*s+1,s-2,s-2);q.strokeStyle=rejected===i&&flash>0?C.red:selected===i?C.gold:'#e8e3ca77';q.lineWidth=selected===i?2:1;q.strokeRect(piece.x+x*s+3,piece.y+y*s+3,s-6,s-6);});});
  flowers.forEach(([x,y])=>{const cx=ox+(x+.5)*size,cy=oy+(y+.5)*size;for(let k=0;k<5;k++)circle(q,cx+Math.cos(k*1.256)*7,cy+Math.sin(k*1.256)*7,5,walk&&walk.slice(0,Math.floor(travel)+1).some(p=>p[0]===x&&p[1]===y)?C.mint:'#e5b0ce');circle(q,cx,cy,4,C.gold);});
  text(q,'⚑',ox+(garden.end[0]+.5)*size,oy+(garden.end[1]+.5)*size,27,C.gold);
  let pos=garden.start;if(walk){const at=Math.min(walk.length-1,travel),i=Math.floor(at),next=walk[Math.min(i+1,walk.length-1)];pos=[walk[i][0]+(next[0]-walk[i][0])*(at-i),walk[i][1]+(next[1]-walk[i][1])*(at-i)];}
  const x=ox+(pos[0]+.5)*size,y=oy+(pos[1]+.5)*size;circle(q,x,y,11,C.mint);circle(q,x-4,y-2,2,C.bg);circle(q,x+4,y-2,2,C.bg);
  if(!walk)text(q,'START',ox+(garden.start[0]+.5)*size,oy+(garden.start[1]+.5)*size+18,12,C.mint);
  for(let i=0;i<9;i++)line(q,291+i*32,344+Math.sin(time+i)*3,303+i*32,344+Math.sin(time+i)*3,C.blue,2);
 }
 a.loop(dt=>{time+=dt;flash=Math.max(0,flash-dt);if(walk){travel+=dt*3;if(travel>walk.length){draw();a.finish(100,'二つの花を巡る石組みが完成しました。');return;}}draw();});draw();
}
