// A cached height field shared by the snow mesh, pedestrians and vehicles.
// The entire outer road fits inside 330 m; its verges remain level as well.
const SIZE=468,STEP=4,COUNT=SIZE*2/STEP+1;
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
export function createOuterHills(buildings=[]){
 const clearings=buildings.filter(b=>Math.hypot(b.x,b.z)>270).map(b=>({x:b.x,z:b.z,r:Math.hypot(b.width/2,b.depth/2)+18}));
 const heights=new Float32Array(COUNT*COUNT),positions=new Float32Array(COUNT*COUNT*3),indices=[];
 for(let iz=0;iz<COUNT;iz++)for(let ix=0;ix<COUNT;ix++){
  const x=ix*STEP-SIZE,z=iz*STEP-SIZE,r=Math.hypot(x,z),i=iz*COUNT+ix;
  let h=0;
  if(r>338&&r<459){
   // Vary where foothills begin, without pushing any terrain onto the road.
   const foothill=342+15*noise(x/160+9,z/160-5);
   h=relief(x,z)*smooth(Math.max(338,foothill),foothill+57,r)*(1-smooth(431,459,r));
   for(const b of clearings)h*=smooth(b.r,b.r+48,Math.hypot(x-b.x,z-b.z));
  }
  heights[i]=h;positions.set([x,h-.18,z],i*3);
 }
 for(let z=0;z<COUNT-1;z++)for(let x=0;x<COUNT-1;x++){
  const a=z*COUNT+x,b=a+1,c=a+COUNT,d=c+1;
  if(heights[a]+heights[b]+heights[c]+heights[d]>0)indices.push(a,c,b,b,c,d);
 }
 function elevation(x,z){
  if(!Number.isFinite(x+z)||Math.abs(x)>=SIZE||Math.abs(z)>=SIZE)return 0;
  const gx=(x+SIZE)/STEP,gz=(z+SIZE)/STEP,ix=Math.floor(gx),iz=Math.floor(gz),u=gx-ix,v=gz-iz,i=iz*COUNT+ix;
  // Use the same diagonal and barycentric interpolation as the rendered mesh.
  return u+v<=1?heights[i]*(1-u-v)+heights[i+1]*u+heights[i+COUNT]*v:
   heights[i+1]*(1-v)+heights[i+COUNT]*(1-u)+heights[i+COUNT+1]*(u+v-1);
 }
 return {positions,indices,elevation};
}
