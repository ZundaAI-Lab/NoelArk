const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const HAT_DRAG_RADIANS=Math.PI/360,HAT_TURN_SPEED=6,HAT_RETRY_PAUSE=.6;
const ellipse=(x,y,rx,ry,count=24)=>Array.from({length:count},(_,i)=>[x+Math.cos(i*TAU/count)*rx,y+Math.sin(i*TAU/count)*ry]);
// These same three solid silhouettes are rendered by the game. The soft feather
// is decoration, not a rigid collision surface. The pivot is inside the crown.
export const HAT_BODY=[[[-24,-21],[24,-21],[24,16],[-24,16]],ellipse(0,-21,24,4),ellipse(0,16,44,5)];
const curve=(duration,...points)=>({duration,points});
const horizontal=(x,y,width,gapX,gapWidth)=>[{x,y,w:gapX-x,h:10},{x:gapX+gapWidth,y,w:x+width-gapX-gapWidth,h:10}];
const vertical=(x,y,height,gapY,gapHeight)=>[{x,y,w:10,h:gapY-y},{x,y:gapY+gapHeight,w:10,h:y+height-gapY-gapHeight}];
export const HAT_LEVELS=[
 {color:'#ba8fa8',initialAngle:0,head:{x:520,y:240},beams:horizontal(50,196,230,111,78),segments:[
  curve(2.6,[150,310],[150,255],[150,135],[150,100]),
  curve(2,[150,100],[230,65],[450,65],[520,130]),
  curve(1.6,[520,130],[520,160],[520,205],[520,224])]},
 {color:'#88b5b1',initialAngle:0,head:{x:520,y:240},beams:[...horizontal(55,205,205,106,78),...vertical(340,45,220,91,78)],segments:[
  curve(2.6,[145,315],[145,265],[145,160],[145,130]),
  curve(2.4,[145,130],[225,130],[380,130],[460,130]),
  curve(1.5,[460,130],[520,130],[520,190],[520,224])]},
 {color:'#aaa1ca',initialAngle:Math.PI/2,head:{x:530,y:240},beams:[...vertical(205,170,180,240,80),...horizontal(230,190,185,270,80)],segments:[
  curve(2.3,[85,280],[155,280],[250,280],[310,280]),
  curve(1.9,[310,280],[310,220],[310,155],[310,110]),
  curve(1.1,[310,110],[370,75],[475,75],[530,120]),
  curve(1.4,[530,120],[530,160],[530,200],[530,224])]}
];
export const hatDuration=level=>level.segments.reduce((sum,s)=>sum+s.duration,0);
export function hatRailPosition(level,time){
 let remaining=Math.max(0,time),segment=level.segments.at(-1);
 for(const candidate of level.segments){segment=candidate;if(remaining<=candidate.duration)break;remaining-=candidate.duration;}
 const t=clamp(remaining/segment.duration,0,1),u=1-t,[a,b,c,d]=segment.points;
 return{x:u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],y:u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]};
}
export function hatPolygons(position,angle){const c=Math.cos(angle),s=Math.sin(angle);return HAT_BODY.map(poly=>poly.map(([x,y])=>[position.x+x*c-y*s,position.y+x*s+y*c]));}
export function polygonsOverlap(a,b){
 for(const polygon of[a,b])for(let i=0;i<polygon.length;i++){
  const p=polygon[i],n=polygon[(i+1)%polygon.length],axis=[p[1]-n[1],n[0]-p[0]],project=poly=>poly.map(v=>v[0]*axis[0]+v[1]*axis[1]);
  const aa=project(a),bb=project(b);if(Math.max(...aa)<=Math.min(...bb)||Math.max(...bb)<=Math.min(...aa))return false;
 }
 return true;
}
export const rectanglePolygon=r=>[[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h]];
export function hatBeamContact(position,angle,beams){const shapes=hatPolygons(position,angle);return beams.findIndex(beam=>shapes.some(shape=>polygonsOverlap(shape,rectanglePolygon(beam))));}
export function hatHeadContact(position,angle,head){const face=ellipse(head.x,head.y+24,24,24);return hatPolygons(position,angle).some(shape=>polygonsOverlap(shape,face));}
export const hatCanLand=angle=>Math.cos(angle)>=Math.cos(25*Math.PI/180);
export function createHatFlight(level){return{time:0,angle:level.initialAngle,targetAngle:level.initialAngle,phase:'ready',impact:null};}
export function advanceHatFlight(state,level,dt){
 if(state.phase!=='flying'||!Number.isFinite(dt)||dt<=0)return;
 // Sweep rotation as well as translation, including large input changes and
 // slow frames. A drag cannot teleport the rigid brim through a frame.
 const duration=hatDuration(level),elapsed=Math.min(dt,duration-state.time+.01),steps=Math.ceil(elapsed*240),step=elapsed/Math.max(1,steps);
 for(let i=0;i<steps&&state.phase==='flying';i++){
  state.angle+=clamp(state.targetAngle-state.angle,-HAT_TURN_SPEED*step,HAT_TURN_SPEED*step);
  state.time=Math.min(duration,state.time+step);const p=hatRailPosition(level,state.time),beam=hatBeamContact(p,state.angle,level.beams);
  if(beam>=0){state.phase='miss';state.impact={...p,angle:state.angle,beam,reason:'beam'};}
  else if(hatHeadContact(p,state.angle,level.head)){state.phase=hatCanLand(state.angle)?'landed':'miss';state.impact={...p,angle:state.angle,reason:'head'};}
  else if(state.time>=duration){state.phase='miss';state.impact={...p,angle:state.angle,reason:'head'};}
 }
}
