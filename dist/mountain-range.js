import {THREE,seeded,pine,group} from './kit.js';
import {HILL_EDGE,HILL_SECTORS,HILL_SNOW,foothillHeight} from './outer-hills.js';

// Bearings in degrees, measured from +Z. Leave passes in the front range
// where the more distant glacial peaks can be seen from the streets.
const front=[
 [0,87],[9,161],[16,100],[20,119],[32,24],[49,54],[58,30],
 [71,149],[78,89],[85,127],[91,209],[99,112],[103,129],[118,31],
 [137,81],[145,59],[152,126],[156,111],[169,165],[181,59],[195,29],
 [203,94],[212,68],[226,179],[231,148],[235,171],[245,101],
 [253,137],[268,31],[279,51],[287,38],[304,184],[313,107],[320,139],
 [336,51],[353,132]
];
const back=[
 [0,69],[18,110],[29,137],[35,86],[44,224],[53,142],[66,73],
 [88,75],[109,181],[116,151],[128,205],[143,82],[163,86],[184,59],
 [193,114],[199,162],[214,85],[236,79],[258,163],[266,104],
 [275,226],[285,164],[298,95],[317,60],[339,189],[343,167]
];
for(const range of [front,back])range.push([360,range[0][1]]);

const columns=HILL_SECTORS,rows=80,inner=HILL_EDGE,outer=1008;
const samples=3,width=columns*samples,height=rows*samples+1,dr=(outer-inner)/(height-1);
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>x*x*(3-2*x);
const mix=(a,b,t)=>a+(b-a)*t;
function crest(points,degrees){
 let i=1;
 while(degrees>points[i][0])i++;
 const [a,h]=points[i-1],[b,k]=points[i];
 const t=(degrees-a)/(b-a);
 // Round the valley floors but keep the highest points angular.
 return mix(h,k,h<k?t*(.45+.55*t):t*(1.55-.55*t));
}

function makeNoise(seed){
 const random=seeded(seed);
 const grid=Float32Array.from({length:256*256},()=>random()*2-1);
 return (x,z)=>{
  const i=Math.floor(x),j=Math.floor(z),u=smooth(x-i),v=smooth(z-j);
  const a=i&255,b=(i+1)&255,c=(j&255)<<8,d=((j+1)&255)<<8;
  return mix(mix(grid[c+a],grid[c+b],u),mix(grid[d+a],grid[d+b],u),v);
 };
}

function buildRelief(noise){
 const field=new Float32Array(width*height);
 for(let i=0;i<width;i++){
  const angle=i*2*Math.PI/width,s=Math.sin(angle),c=Math.cos(angle);
  const near=crest(front,i*360/width),far=crest(back,i*360/width);
  const spine=677+56*noise(s*5,c*5),divide=868+42*noise(c*7,s*7);
  for(let j=0;j<height;j++){
   const r=inner+j*dr,x=r*s,z=r*c;
   // Displace the watershed at multiple scales so that spurs fork as
   // they descend. Sample in world space to close the seam at 360°.
   const dx=noise(x/86,z/86),dz=noise(z/73,x/73);
   const u=x+29*dz+9*noise(z/27,x/27),v=z+24*dx+8*noise(x/32,z/32);
   const warp=29*dx+14*dz;
   const a=near*clamp(1-Math.abs(r-spine-warp)/211);
   const b=far*clamp(1-Math.abs(r-divide+warp*.8)/188);
   const foothill=(31+17*dz)*clamp(1-Math.abs(r-559+40*dx)/112);
   const mass=Math.max(a,b,foothill);
   const ridge=1-Math.abs(noise(u/84,v/84));
   const crag=1-Math.abs(noise((u+v)/51,(u-v)/51));
   const edge=1-Math.abs(noise(u/15,v/15));
   const rock=mass*(.59+ridge*(.27+.17*crag)+.1*crag+.05*edge);
   const erosion=3.5*noise((x+z)/19,(x-z)/19)+1.6*noise(x/6,z/6);
   const mountain=Math.max(0,rock+erosion)*smooth(clamp((outer-r)/99))-.35;
   const fade=smooth(clamp((r-inner)/(105+32*dx)));
   field[j*width+i]=fade===1?mountain:mix(foothillHeight(x,z,r)-.18,mountain,fade);
  }
 }
 return field;
}

// Bake light and snow cover at higher resolution than the silhouette.
// Rock and snow share a single surface, including at grazing angles.
function surfaceMaps(field,noise){
 const pixels=new Uint8ClampedArray(width*height*4);
 // Only the near slopes need a second texture for the town's live lighting.
 const snowRows=Math.ceil(125/dr)+1,albedo=new Uint8ClampedArray(width*snowRows*4);
 const snowBase=new THREE.Color(HILL_SNOW.base),snowTop=new THREE.Color(HILL_SNOW.top);
 for(let j=0;j<height;j++){
  const r=inner+j*dr,arc=2*Math.PI*r/width;
  const fog=smooth(clamp((r-556)/299));
  for(let i=0;i<width;i++){
   const k=j*width+i,h=field[k];
   const left=field[i?k-1:k+width-1],right=field[i===width-1?k-width+1:k+1];
   const low=j?field[k-width]:h,high=j===height-1?h:field[k+width];
   const tangent=(left-right)/(2*arc),radial=(low-high)/(2*dr);
   const ny=1/Math.sqrt(1+tangent*tangent+radial*radial);
   const angle=i*2*Math.PI/width;
   const nx=(tangent*Math.cos(angle)+radial*Math.sin(angle))*ny;
   const nz=(radial*Math.cos(angle)-tangent*Math.sin(angle))*ny;
   const light=clamp(-.68*nx+.55*ny+.48*nz);
   const relief=clamp(.5+(4*h-left-right-low-high)*.1);
   const x=Math.sin(angle)*r,z=Math.cos(angle)*r;
   const drift=noise(x/37,z/37);
   const grain=noise((x+z)/4,(x-z)/4);
   const apron=1-smooth(clamp((r-inner-6)/(84+27*drift+8*grain)));
   const frost=smooth(clamp((h-33+23*fog+22*drift)/73));
   const snow=smooth(clamp((ny+.37*frost+.16*relief+.14*drift+.14*grain-.87)*6))*frost;
   const glint=(.22+.78*light)*(.64+.49*relief+.17*grain);
   const haze=fog*(1-.55*snow);
   const p=k*4;
   if(j<snowRows){
    const t=clamp((h+.18)/HILL_SNOW.height);
    albedo[p]=255*apron*mix(snowBase.r,snowTop.r,t);
    albedo[p+1]=255*apron*mix(snowBase.g,snowTop.g,t);
    albedo[p+2]=255*apron*mix(snowBase.b,snowTop.b,t);
    albedo[p+3]=255;
   }
   // Account for the baked texture's sRGB encoding during the transition.
   const fade=Math.sqrt(1-apron);
   pixels[p]=(14+37*glint+snow*(28+98*glint)+63*haze)*fade;
   pixels[p+1]=(32+44*glint+snow*(36+102*glint)+59*haze)*fade;
   pixels[p+2]=(56+62*glint+snow*(45+95*glint)+58*haze)*fade;
   pixels[p+3]=255;
  }
 }
 const map=new THREE.DataTexture(new Uint8Array(albedo.buffer),width,snowRows);
 map.repeat.y=height/snowRows;
 const emissiveMap=new THREE.DataTexture(new Uint8Array(pixels.buffer),width,height);
 emissiveMap.colorSpace=THREE.SRGBColorSpace;
 for(const texture of [map,emissiveMap]){
  texture.wrapS=THREE.RepeatWrapping;
  texture.generateMipmaps=true;
  texture.minFilter=THREE.LinearMipmapLinearFilter;
  texture.magFilter=THREE.LinearFilter;
  texture.needsUpdate=true;
 }
 return {map,emissiveMap};
}

// Interpolate within the same triangle split used by both detail levels.
function groundHeight(positions,u,v,step){
 const i=Math.floor(u/step),j=Math.floor(v/step),stride=columns+1;
 const a=(j*stride+i)*step*3+1,b=a+step*3,c=a+step*3*stride;
 const x=u/step-i,y=v/step-j;
 if(step===2&&j===0&&x+y<1){
  // The coarse first row retains the midpoint shared with the snow hills.
  const mid=2*Math.min(x,1-x-y);
  return positions[a]*(1-x-y-mid/2)+positions[b]*(x-mid/2)+positions[c]*y+positions[a+3]*mid;
 }
 return x+y<1
  ?positions[a]*(1-x-y)+positions[b]*x+positions[c]*y
  :positions[c+step*3]*(x+y-1)+positions[b]*(1-y)+positions[c]*(1-x);
}

// Continue the town's snow-covered pines into the first spruce stands.
// Keep these background trees out of collision and festival registration.
function addEdgeGroves(parent,positions,elevation){
 const random=seeded(1393),groves=group(parent);
 groves.name='snowline-groves';
 for(let i=0;i<78;i++){
  const bearing=random()*Math.PI*2,radius=452+random()*30;
  const size=2+Math.floor(random()*4);
  for(let j=0;j<size;j++){
   const angle=bearing+(random()-.5)*.085,r=radius+(random()-.5)*11;
   const x=r*Math.sin(angle),z=r*Math.cos(angle);
   const h=5+random()*9;
   let y=elevation(x,z)-.18;
   if(r>=inner){
    const u=((angle/(2*Math.PI)+1)%1)*columns,v=(r-inner)*rows/(outer-inner);
    const high=groundHeight(positions,u,v,1),low=groundHeight(positions,u,v,2);
    if(Math.abs(high-low)>.14*h)continue;
    y=Math.min(high,low);
   }
   const tree=pine(groves,x,z,h);
   delete tree.userData.sceneryObstacle;
   tree.position.y=y-.08;
  }
 }
}

function spruceGeometry(detailed){
 const positions=[],uv=[];
 // Stagger the three branch tiers. Only their outward faces are visible.
 const tiers=detailed?[[0,1,.61,0],[.29,.8,.79,.54],[.56,.57,1,1]]:[[0,1,1,0]];
 for(const [y,r,top,turn] of tiers){
  for(let k=0;k<4;k++){
   const a=turn+k*Math.PI/2,b=a+Math.PI/2;
   positions.push(r*Math.sin(a),y,r*Math.cos(a),r*Math.sin(b),y,r*Math.cos(b),0,top,0);
   uv.push(0,y*.6,1,y*.45,.5,1);
  }
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 return geometry;
}

// Dark spruce stands give the foothills scale. Use one instanced draw,
// with a vertical gradient for the blue light caught by the upper boughs.
function addTreeline(parent,positions,noise,{map:snowMap,emissiveMap}){
 const random=seeded(571),trees=[],pine=new THREE.Object3D();
 const tint=new THREE.Color();
 const pixels=emissiveMap.image.data,albedo=snowMap.image.data;
 for(let n=0;n<27000;n++){
  const u=random()*columns,v=2+random()*19;
  const angle=u*2*Math.PI/columns,r=inner+(outer-inner)*v/rows;
  const x=r*Math.sin(angle),z=r*Math.cos(angle);
  const band=noise(x/51,z/51)+.44*noise(z/17,x/17);
  if(band<Math.abs(v-10)*.066-.31)continue;
  const full=groundHeight(positions,u,v,1),light=groundHeight(positions,u,v,2);
  const y=Math.min(full,light);
  if(y>31+12*band)continue;
  const near=clamp(1-v/10);
  const h=3+random()*5+band*2+4*near,turn=random()*Math.PI,brightness=(.65+random()*.75)*(1+near);
  // Skip ledges where switching detail would bury much of a tree.
  if(Math.abs(full-light)>.26*h)continue;
  pine.position.set(x,y-.4,z);
  pine.rotation.y=turn;
  pine.scale.set(h*.32,h,h*.32);
  pine.updateMatrix();
  trees.push({matrix:pine.matrix.clone(),brightness});
  // Bake contact shadows onto the snow instead of submitting the forest
  // to the city's real-time shadow pass.
  for(let dz=-1;dz<=1;dz++)for(let dx=-2;dx<=2;dx++){
   const k=4*((Math.round(v*samples)+dz)*width+(Math.round(u*samples)+dx+width)%width);
   const shade=1-.32*Math.max(0,1-.19*dx*dx-.57*dz*dz);
   for(let c=0;c<3;c++){
    pixels[k+c]*=shade;
    if(k<albedo.length)albedo[k+c]*=shade*shade;
   }
  }
 }
 const map=new THREE.DataTexture(new Uint8Array([
  16,37,51,255, 24,46,59,255, 53,81,97,255, 110,141,162,255
 ]),1,4);
 map.colorSpace=THREE.SRGBColorSpace;
 map.magFilter=THREE.LinearFilter;
 map.needsUpdate=true;
 const forest=new THREE.InstancedMesh(spruceGeometry(true),new THREE.MeshBasicMaterial({map}),trees.length);
 forest.name='alpine-spruces';
 trees.forEach(({matrix,brightness},i)=>{
  forest.setMatrixAt(i,matrix);
  forest.setColorAt(i,tint.setScalar(brightness));
 });
 parent.add(forest);
 return forest;
}

function triangles(step){
 // Keep every point along the join even when the rest of the grid is coarse.
 const stride=columns+1,indices=new Uint32Array(columns*rows*6/(step*step)+(step===2?3*columns/2:0));
 let k=0;
 for(let j=0;j<rows;j+=step)for(let i=0;i<columns;i+=step){
  const a=j*stride+i,b=a+step*stride;
  if(step===2&&j===0){
   indices[k++]=a;indices[k++]=b;indices[k++]=a+1;
   indices[k++]=a+1;indices[k++]=b;indices[k++]=a+2;
  }else{
   indices[k++]=a;indices[k++]=b;indices[k++]=a+step;
  }
  indices[k++]=a+step;indices[k++]=b;indices[k++]=b+step;
 }
 return new THREE.BufferAttribute(indices,1);
}

export function createMountainRange(parent){
 const noise=makeNoise(8343),field=buildRelief(noise),count=(columns+1)*(rows+1);
 const positions=new Float32Array(count*3),uv=new Float32Array(count*2);
 for(let i=0;i<=columns;i++){
  const angle=(i%columns)*2*Math.PI/columns;
  for(let j=0;j<=rows;j++){
   const k=j*(columns+1)+i,r=inner+(outer-inner)*j/rows;
   positions[k*3]=Math.sin(angle)*r;
   positions[k*3+1]=field[j*samples*width+(i%columns)*samples];
   positions[k*3+2]=Math.cos(angle)*r;
   uv[k*2]=(i*samples+.5)/width;
   uv[k*2+1]=(j*samples+.5)/height;
  }
 }
 const geometry=new THREE.BufferGeometry(),full=triangles(1),light=triangles(2);
 geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
 geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2));
 geometry.setIndex(full);
 geometry.computeVertexNormals();
 const normals=geometry.attributes.normal,n=new THREE.Vector3(),other=new THREE.Vector3();
 for(let j=0;j<=rows;j++){
  const a=j*(columns+1),b=a+columns;
  n.fromBufferAttribute(normals,a).add(other.fromBufferAttribute(normals,b)).normalize();
  normals.setXYZ(a,n.x,n.y,n.z);normals.setXYZ(b,n.x,n.y,n.z);
 }
 const maps=surfaceMaps(field,noise);
 const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({...maps,emissive:0xffffff,roughness:.95}));
 mesh.receiveShadow=true;
 mesh.name='alpine-valley';
 parent.add(mesh);
 const forest=addTreeline(parent,positions,noise,maps);
 const spruce=forest.geometry,simpleSpruce=spruceGeometry(false);
 return {
  joinHills(hills,elevation){
   const edge=hills.attributes.normal;
   for(let i=0;i<columns;i++){
    const k=edge.count-columns+i;
    n.fromBufferAttribute(normals,i).add(other.fromBufferAttribute(edge,k)).normalize();
    normals.setXYZ(i,n.x,n.y,n.z);edge.setXYZ(k,n.x,n.y,n.z);
   }
   normals.setXYZ(columns,normals.getX(0),normals.getY(0),normals.getZ(0));
   addEdgeGroves(parent,positions,elevation);
  },
  setQuality(high){
   geometry.setIndex(high?full:light);
   forest.geometry=high?spruce:simpleSpruce;
  }
 };
}
