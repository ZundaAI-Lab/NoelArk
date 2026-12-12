import {MAIL_SPEED,MAIL_COLUMNS,MAIL_ROWS,MAIL_WIDTH,createMailPlan,mailTilePaths,mailJourneys,mailPointAt,mailOrderMatches} from './postal-timing.js';
export {createMailPlan,mailJourneys,mailOrderMatches} from './postal-timing.js';

export function postalPuzzle(api,plan=createMailPlan()){
 const {canvas,ctx:q,point}=api.canvas(660,400),tiles=plan.initial.map(t=>({...t}));
 let drag=null,selected=-1,running=false,attempted=false,time=0,done=false,journeys=mailJourneys(tiles),flash=-1,flashTime=0;
 const colors=['#8ecfc3','#dfa6b2','#edca83'],centers=MAIL_COLUMNS.map(x=>x+MAIL_WIDTH/2);
 const line=(points,color,width=4)=>{q.beginPath();points.forEach((p,i)=>i?q.lineTo(...p):q.moveTo(...p));q.strokeStyle=color;q.lineWidth=width;q.lineCap='round';q.lineJoin='round';q.stroke();};
 const dot=(x,y,r,color)=>{q.beginPath();q.arc(x,y,r,0,Math.PI*2);q.fillStyle=color;q.fill();};
 const label=(s,x,y,size=17,color='#f1e2bb')=>{q.fillStyle=color;q.font=`600 ${size}px system-ui`;q.textAlign='center';q.fillText(s,x,y);};
 const stamp=(mail,x,y,r=6)=>{const id=plan.stamps[mail],color=colors[id];q.fillStyle=color;q.beginPath();if(id===0)q.arc(x,y,r,0,Math.PI*2);else if(id===1){q.moveTo(x,y-r);q.lineTo(x+r,y+r);q.lineTo(x-r,y+r);q.closePath();}else{q.moveTo(x,y-r);q.lineTo(x+r,y);q.lineTo(x,y+r);q.lineTo(x-r,y);q.closePath();}q.fill();};
 const envelope=(mail,x,y)=>{q.fillStyle='#f4e7c7';q.fillRect(x-11,y-8,22,16);line([[x-11,y-8],[x,y+1],[x+11,y-8]],'#7f7162',1.3);stamp(mail,x,y+2,4);};
 const resetPreview=()=>{attempted=false;time=0;journeys=mailJourneys(tiles);api.status('');};
 const swap=(a,b)=>{if(a!==b){[tiles[a],tiles[b]]=[tiles[b],tiles[a]];resetPreview();}selected=-1;};
 const slotAt=p=>p.y>=96&&p.y<=334?MAIL_COLUMNS.findIndex(x=>p.x>=x-10&&p.x<=x+MAIL_WIDTH+10):-1;
 api.listen(canvas,'pointerdown',e=>{
  if(done||running||drag)return;const p=point(e);
  if(Math.hypot(p.x-615,p.y-66)<28){selected=-1;attempted=true;running=true;time=0;journeys=mailJourneys(tiles);api.status('');return;}
  const flip=centers.findIndex(x=>Math.hypot(p.x-x,p.y-365)<23);
  if(flip>=0){tiles[flip].flip=!tiles[flip].flip;flash=flip;flashTime=.45;selected=-1;resetPreview();return;}
  const i=slotAt(p);if(i<0)return;drag={i,id:e.pointerId,start:p,p,moved:false};canvas.setPointerCapture?.(e.pointerId);e.preventDefault?.();
 });
 api.listen(canvas,'pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;drag.p=point(e);if(Math.hypot(drag.p.x-drag.start.x,drag.p.y-drag.start.y)>6)drag.moved=true;});
 const release=(e,cancel=false)=>{if(!drag||drag.id!==e.pointerId)return;const held=drag;drag=null;if(cancel)return;const p=point(e),target=slotAt(p);if(held.moved){if(target>=0)swap(held.i,target);}else if(selected>=0&&selected!==held.i)swap(selected,held.i);else selected=selected===held.i?-1:held.i;};
 api.listen(canvas,'pointerup',e=>release(e));for(const name of ['pointercancel','lostpointercapture'])api.listen(canvas,name,e=>release(e,true));api.onCleanup(()=>{done=true;drag=null;});

 function cassette(tile,column,dx=0,dy=0,held=false){
  const x=MAIL_COLUMNS[column]+dx,cx=x+MAIL_WIDTH/2;
  q.fillStyle=held?'#34505a':'#193b48';q.fillRect(x-10,119+dy,MAIL_WIDTH+20,214);
  q.strokeStyle=held||selected===column||flash===column?'#edca83':'#62828a';q.lineWidth=held?3:1.5;q.strokeRect(x-10,119+dy,MAIL_WIDTH+20,214);
  q.fillStyle=held?'#9d956c':'#48616a';q.fillRect(cx-28,97+dy,56,19);for(let i=-1;i<=1;i++)line([[cx-14,102+dy+i*4],[cx+14,102+dy+i*4]],'#c3cab1',1);
  // The panel background must not erase the short connections across its rim.
  for(const y of MAIL_ROWS){line([[x-10,y+dy],[x,y+dy]],'#628b94',6);line([[x+MAIL_WIDTH,y+dy],[x+MAIL_WIDTH+10,y+dy]],'#628b94',6);}
  // Each path's dark rim interrupts the lower crossing: an overpass, not a junction.
  for(const path of mailTilePaths(tile)){const points=path.map(([px,py])=>[x+px,MAIL_ROWS[0]+py+dy]);line(points,'#102d3b',13);line(points,'#8aa8ad',7);line(points,'#c8d2c3',1.5);}
  for(const y of MAIL_ROWS){dot(x,y+dy,4,'#e1d7b5');dot(x+MAIL_WIDTH,y+dy,4,'#e1d7b5');}
  for(let i=0;i<=tile.id;i++)dot(cx+(i-tile.id/2)*10,326+dy,2.5,'#e8ce91');
 }
 api.loop(dt=>{
  if(done)return;if(running)time+=dt;flashTime-=dt;if(flashTime<=0)flash=-1;
  q.fillStyle='#102d3b';q.fillRect(0,0,660,400);
  dot(615,66,26,running?'#25414a':'#426d69');q.strokeStyle=running?'#78908f':'#f3d79b';q.lineWidth=2;q.strokeRect(600,56,30,21);line([[600,56],[615,68],[630,56]],q.strokeStyle,2);
  for(const y of MAIL_ROWS){line([[40,y],[87,y]],'#628b94',6);for(let i=0;i<2;i++)line([[MAIL_COLUMNS[i]+MAIL_WIDTH,y],[MAIL_COLUMNS[i+1],y]],'#628b94',6);line([[573,y],[615,y]],'#628b94',6);}
  tiles.forEach((tile,i)=>cassette(tile,i,0,0,drag?.i===i));
  for(let i=0;i<3;i++){
   const x=centers[i];dot(x,365,21,flash===i?'#587369':'#254652');label('↕',x,374,28,'#edca83');
   const y=MAIL_ROWS[i],goal=plan.goals[i];q.globalAlpha=attempted?.3:1;envelope(i,40,y);q.globalAlpha=1;
   q.fillStyle='#254652';q.fillRect(594,y-20,44,40);q.strokeStyle=colors[plan.stamps[goal.mail]];q.lineWidth=2;q.strokeRect(594,y-20,44,40);stamp(goal.mail,645,y+12,8);line([[602,y-12],[630,y-12]],'#152e39',3);
   dot(643,y-19,12,'#edca83');label(String(goal.rank),643,y-14,15,'#16313b');
  }
  if(attempted)for(const j of journeys){
   const travelled=time*MAIL_SPEED,p=mailPointAt(j.points,travelled);envelope(j.mail,...p);
   if(travelled>=j.distance){const correct=plan.goals[j.destination].mail===j.mail&&plan.goals[j.destination].rank===j.rank;label(j.rank+' '+(correct?'✓':'×'),616,MAIL_ROWS[j.destination]+44,17,correct?'#9bdfb0':'#f0a39b');}
  }
  if(drag?.moved){q.globalAlpha=.68;cassette(tiles[drag.i],drag.i,drag.p.x-drag.start.x,drag.p.y-drag.start.y,true);q.globalAlpha=1;}
  if(running&&time*MAIL_SPEED>Math.max(...journeys.map(j=>j.distance))+55){running=false;if(mailOrderMatches(plan,tiles)){done=true;api.finish(100,'三通が同じ印のポストへ、指定の順番で届きました。');}else api.status('交差の先と追い越した手紙を見て、管を入れ替えよう。');}
 });
}
export const postalRevision={start:postalPuzzle,category:'puzzle',goal:'同じ印のポストへ、①・②・③の順に手紙を届けよう。',rules:'3枚の管をドラッグで入れ替え、下の↕で上下を反転します。交差で行き先、迂回で届く順番を変え、右上の封筒で発送。失敗してもそのまま組み直せます。'};
