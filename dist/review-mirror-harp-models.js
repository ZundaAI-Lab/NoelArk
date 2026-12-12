// Keep free-angle optics. Two baffles hide the receiver from the first two
// mirrors and hide the final mirror from the first, including all mirror tips.
export const mirrorCenters=[[390,100],[150,290],[510,310]];
export const mirrorSource=[24,100];
export const mirrorObstacles=[[448,135,18,145],[530,40,16,175]];
const direction=(from,to)=>Math.atan2(to[1]-from[1],to[0]-from[0]);
const ab=direction(mirrorCenters[0],mirrorCenters[1]);
const bc=direction(mirrorCenters[1],mirrorCenters[2]);
const out=direction(mirrorCenters[2],[640,110]);
export const mirrorSolution=[ab/2,(ab+bc)/2,(bc+out)/2];
// A broad receiver compensates for the longer optical path. The task is to
// discover a route, not to acquire substantially finer pointer precision.
export const mirrorReceiver={x:640,y:110,halfHeight:55};
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
export function traceMirrors(angles){
 let p=[...mirrorSource],d=[1,0],last=-1;
 const path=[p],hits=[];
 for(let step=0;step<8;step++){
  let nearest=1000,hit=null;
  const test=(a,z,kind,i)=>{
   const v=[z[0]-a[0],z[1]-a[1]],ap=[a[0]-p[0],a[1]-p[1]],den=cross(d,v);
   if(Math.abs(den)<1e-7)return;
   const t=cross(ap,v)/den,u=cross(ap,d)/den;
   if(t>.01&&u>=0&&u<=1&&t<nearest){nearest=t;hit={kind,i};}
  };
  angles.forEach((a,i)=>{
   if(i===last)return;
   const [x,y]=mirrorCenters[i],v=[Math.cos(a)*46,Math.sin(a)*46];
   test([x-v[0],y-v[1]],[x+v[0],y+v[1]],'mirror',i);
  });
  for(const [x,y,w,h]of mirrorObstacles){
   test([x,y],[x+w,y],'wall');test([x+w,y],[x+w,y+h],'wall');
   test([x+w,y+h],[x,y+h],'wall');test([x,y+h],[x,y],'wall');
  }
  test([640,40],[640,370],'exit');test([20,40],[640,40],'wall');
  test([20,370],[640,370],'wall');test([20,40],[20,370],'wall');
  const end=[p[0]+d[0]*nearest,p[1]+d[1]*nearest];path.push(end);
  if(!hit||hit.kind!=='mirror')return{path,hits,success:hit?.kind==='exit'&&Math.abs(end[1]-mirrorReceiver.y)<=mirrorReceiver.halfHeight,obstacles:mirrorObstacles};
  hits.push(hit.i);
  const a=angles[hit.i],v=[Math.cos(a),Math.sin(a)],dot=d[0]*v[0]+d[1]*v[1];
  d=[2*dot*v[0]-d[0],2*dot*v[1]-d[1]];p=end;last=hit.i;
 }
 return{path,hits,success:false,obstacles:mirrorObstacles};
}

// Both traces use the same phase, amplitude and horizontal scale. At zero beat
// they coincide after a vertical translation, even when audio is unavailable.
export function harpWaveforms(beat,time){
 const reference=[],current=[];
 for(let x=0;x<=360;x+=3){
  const carrier=Math.sin(x*.14+time*5)*14;
  reference.push([150+x,309+carrier]);
  current.push([150+x,353+carrier*Math.cos(x/120*Math.PI*beat)]);
 }
 return{reference,current};
}
