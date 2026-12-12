// Shared drawing and pointer lifecycle only; each room owns its own rules.
export function playBoard(api){
 const {canvas,ctx:q,point}=api.canvas(660,400);let stopped=false,pending=null,remaining=0;
 const b={q,canvas,point,active:()=>!stopped&&!pending,completion:()=>pending?1-remaining/.6:0,bg(){q.fillStyle='#102d3b';q.fillRect(0,0,660,400);},text(s,x,y,c='#f0e1bb',size=20){q.fillStyle=c;q.font=`${size}px sans-serif`;q.textAlign='center';q.fillText(s,x,y);},rect(x,y,w,h,c){q.fillStyle=c;q.fillRect(x,y,w,h);},dot(x,y,r,c){q.fillStyle=c;q.beginPath();q.arc(x,y,r,0,Math.PI*2);q.fill();},ring(x,y,r,c='#e9cc87',w=3){q.strokeStyle=c;q.lineWidth=w;q.beginPath();q.arc(x,y,r,0,Math.PI*2);q.stroke();},line(pts,c='#a9d5cb',w=4){q.strokeStyle=c;q.lineWidth=w;q.lineCap='round';q.beginPath();pts.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.stroke();},finish(text='できました！'){if(stopped||pending)return;pending=text;remaining=.6;api.tone?.(660,.15,'sine',.04);},loop(fn){api.loop((dt,t)=>{if(stopped)return;dt=Math.min(.05,Math.max(0,dt));if(!pending)fn(dt,t);if(pending){remaining-=dt;if(remaining<=0){stopped=true;api.finish(100,pending);}}});}};
 return b;
}
export function bindDrag(api,b,hit,move,end=()=>{}){
 let held=null,pointer=null;const release=(e,cancel=false)=>{if(held===null||e.pointerId!==undefined&&pointer!==e.pointerId)return;const old=held;held=null;pointer=null;end(old,cancel);};
 api.listen(b.canvas,'pointerdown',e=>{if(!b.active()||held!==null)return;const p=b.point(e),h=hit(p);if(h===null||h===undefined||h===false)return;held=h;pointer=e.pointerId;b.canvas.setPointerCapture?.(pointer);e.preventDefault?.();move(h,p,true);});
 api.listen(b.canvas,'pointermove',e=>{if(held!==null&&(pointer===undefined||e.pointerId===pointer)&&b.active())move(held,b.point(e),false);});
 api.listen(b.canvas,'pointerup',e=>release(e));for(const n of ['pointercancel','lostpointercapture'])api.listen(b.canvas,n,e=>release(e,true));
 api.onCleanup?.(()=>{held=null;pointer=null;});return()=>held;
}
export const limit=(v,a,b)=>Math.max(a,Math.min(b,v));
export function tapBoard(api,b,fn){api.listen(b.canvas,'pointerdown',e=>{if(b.active()){e.preventDefault?.();fn(b.point(e));}});}
