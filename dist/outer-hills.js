// A cached height field shared by the snow mesh, pedestrians and vehicles.
// The entire outer road fits inside 330 m; its verges remain level as well.
export const HILL_EDGE=464,HILL_SECTORS=1024;
export const HILL_SNOW={base:'#a5c5cf',top:'#d2e0e2',height:38};
const START=332,STEP=4,ROWS=(HILL_EDGE-START)/STEP;
export {START as HILL_START};
const ANGLE=2*Math.PI/HILL_SECTORS,SIN=Math.sin(ANGLE),COS=Math.cos(ANGLE);
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;
function noise(x,z){
 const ix=Math.floor(x),iz=Math.floor(z),u=smooth(0,1,x-ix),v=smooth(0,1,z-iz);
 const hash=(a,b)=>{let n=Math.imul(a,374761393)^Math.imul(b,668265263)^1217;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295*2-1;};
 return mix(mix(hash(ix,iz),hash(ix+1,iz),u),mix(hash(ix,iz+1),hash(ix+1,iz+1),u),v);
}
function relief(x,z){
 // One continuous landscape, not a sum of separately bounded hill shapes.
 // Large warped fields form watersheds; smaller fields shape their shoulders.
 const wx=x+38*noise(x/190+18,z/190),wz=z+38*noise(x/177,z/177-13);
 const u=wx*.86+wz*.51,v=-wx*.51+wz*.86;
 const broad=.65*noise(wx/215+3.7,wz/215-8.4)+.35*noise(u/104-6.2,v/104+2.8);
 const upland=smooth(-.12,.62,broad);
 const ridge=1-Math.abs(noise(u/140+8.1,v/140-4.7));
 const shoulder=noise(u/58-2.5,v/58+7.3);
 return Math.max(0,2+30*upland+5*ridge*upland+2*shoulder*upland);
}

// The same ridges continue across the walking limit and under the first
// mountain slopes. Wind-built drifts break up the edge of the open snow.
export function foothillHeight(x,z,r){
 const rise=342+15*noise(x/160+9,z/160-5);
 const drift=5+5*noise(x/42,z/42)+2*noise(x/18,z/18);
 return relief(x,z)*smooth(Math.max(338,rise),rise+57,r)+Math.max(0,drift)*smooth(420,485,r);
}

export function createOuterHills(buildings=[]){
 const clearings=buildings.filter(b=>Math.hypot(b.x,b.z)>270).map(b=>({x:b.x,z:b.z,r:Math.hypot(b.width/2,b.depth/2)+18}));
 const count=HILL_SECTORS*(ROWS+1);
 const heights=new Float32Array(count),positions=new Float32Array(count*3),indices=[];
 // Share the mountain range's bearings so the two meshes meet vertex for vertex.
 for(let i=0;i<HILL_SECTORS;i++){
  const s=Math.sin(i*ANGLE),c=Math.cos(i*ANGLE);
  for(let j=0;j<=ROWS;j++){
   const k=j*HILL_SECTORS+i,r=START+j*STEP,x=r*s,z=r*c;
   let h=foothillHeight(x,z,r);
   for(const b of clearings){
    const open=smooth(b.r,b.r+48,Math.hypot(x-b.x,z-b.z));
    h*=mix(open,1,smooth(444,HILL_EDGE,r));
   }
   heights[k]=h;positions.set([x,h-.18,z],k*3);
   if(j===ROWS)continue;
   const next=j*HILL_SECTORS+(i+1)%HILL_SECTORS;
   indices.push(k,k+HILL_SECTORS,next,next,k+HILL_SECTORS,next+HILL_SECTORS);
  }
 }
 function elevation(x,z){
  const distanceSq=x*x+z*z;
  if(!(distanceSq>START*START&&distanceSq<=(HILL_EDGE+.0001)**2))return 0;
  const i=(Math.floor(Math.atan2(x,z)/ANGLE)+HILL_SECTORS)%HILL_SECTORS;
  // Resolve the point along the two bounding rays. Their coefficients
  // sum to the interpolated ring radius, even between radial grid lines.
  const s=Math.sin(i*ANGLE),c=Math.cos(i*ANGLE);
  const right=(c*x-s*z)/SIN,r=s*x+c*z+(1-COS)*right;
  if(r<START||r>HILL_EDGE+.0001)return 0;
  const j=Math.min(ROWS-1,Math.floor((r-START)/STEP)),inner=START+j*STEP;
  const a=j*HILL_SECTORS+i,b=j*HILL_SECTORS+(i+1)%HILL_SECTORS;
  // Use the actual Float32 vertices for the final barycentric weights.
  const origin=right/inner+(r-inner)/STEP<=1?a:b+HILL_SECTORS;
  const o=origin*3,p=b*3,q=(a+HILL_SECTORS)*3;
  const px=positions[p]-positions[o],pz=positions[p+2]-positions[o+2];
  const qx=positions[q]-positions[o],qz=positions[q+2]-positions[o+2];
  const dx=x-positions[o],dz=z-positions[o+2],det=px*qz-pz*qx;
  const u=(dx*qz-dz*qx)/det,v=(dz*px-dx*pz)/det;
  return heights[origin]*(1-u-v)+heights[b]*u+heights[a+HILL_SECTORS]*v;
 }
 return {positions,indices,elevation};
}
