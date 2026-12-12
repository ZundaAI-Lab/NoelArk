import {THREE,seeded} from './kit.js';

export const STAR_COUNTS=Object.freeze({low:1800,field:10500,high:22000});
const normal=new THREE.Vector3(.75,.56,.35).normalize();
const along=new THREE.Vector3().crossVectors(normal,new THREE.Vector3(0,1,0)).normalize();
const across=new THREE.Vector3().crossVectors(along,normal).normalize();

function catalog(){
 const random=seeded(9241224),positions=[],colors=[],appearance=[],direction=new THREE.Vector3();
 const palette=['#e4edff','#c4d9ff','#fff3db','#b0ccff','#ffdbb8'].map(c=>new THREE.Color(c));
 for(let i=0;i<STAR_COUNTS.high;i++){
  if(i<STAR_COUNTS.field){
   const y=random()*.995+.005,a=random()*Math.PI*2,r=Math.sqrt(1-y*y);
   direction.set(Math.cos(a)*r,y,Math.sin(a)*r);
  }else{
   // Concentrate fine stars in the galactic plane, with irregular broad edges.
   const longitude=random()*Math.PI*2;
   const width=.12+.09*(.5+.3*Math.sin(longitude+1.3)+.2*Math.cos(longitude*3-.8));
   const latitude=(random()+random()+random()-1.5)*width*(random()<.22?2.1:1);
   direction.copy(along).multiplyScalar(Math.cos(longitude)*Math.cos(latitude)).addScaledVector(across,Math.sin(longitude)*Math.cos(latitude)).addScaledVector(normal,Math.sin(latitude));
   if(direction.y<0)direction.negate();
  }
  positions.push(direction.x,direction.y,direction.z);
  const c=palette[Math.floor(random()*palette.length)];colors.push(c.r,c.g,c.b);
  const bright=i<STAR_COUNTS.field&&random()<.012;
  const size=bright?5+random()*6:i<STAR_COUNTS.field?1.15+Math.pow(random(),3)*2.6:.8+random()*1.2;
  appearance.push(size,bright?1.1+random()*.7:.26+random()*.6,random()*Math.PI*2,bright?1:0);
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geometry.setAttribute('tint',new THREE.Float32BufferAttribute(colors,3));
 geometry.setAttribute('appearance',new THREE.Float32BufferAttribute(appearance,4));
 return geometry;
}

const starVertex=`
 attribute vec3 tint;
 attribute vec4 appearance;
 uniform float time;
 uniform float pixels;
 uniform float highQuality;
 varying vec3 vTint;
 varying float vLight;
 varying float vBright;
 void main(){
  // Celestial directions follow camera rotation, never its world translation.
  vec3 viewDirection=mat3(viewMatrix)*position;
  gl_Position=projectionMatrix*vec4(viewDirection*1000.0,1.0);
  gl_Position.z=gl_Position.w*.99999;
  float twinkle=1.0+highQuality*(.085*sin(time*(.7+appearance.z*.09)+appearance.z)+.035*sin(time*1.37+appearance.z*3.0));
  vLight=appearance.y*twinkle*smoothstep(.005,.16,position.y);
  vTint=tint;vBright=appearance.w*highQuality;
  gl_PointSize=clamp(pixels*mix(min(appearance.x,2.4),appearance.x,highQuality),1.0,22.0);
 }
`;
const starFragment=`
 varying vec3 vTint;
 varying float vLight;
 varying float vBright;
 void main(){
  vec2 p=gl_PointCoord*2.0-1.0;
  float r=length(p);
  if(r>1.0)discard;
  float core=exp(-r*r*19.0),halo=exp(-r*r*4.5)*.24;
  float rays=(exp(-abs(p.x)*32.0)*exp(-abs(p.y)*5.0)+exp(-abs(p.y)*32.0)*exp(-abs(p.x)*5.0))*.16*vBright;
  float edge=1.0-smoothstep(.65,1.0,r);
  gl_FragColor=vec4(vTint*(1.35+core*.8),vLight*(core+halo+rays)*edge);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
`;

const skyVertex=`
 varying vec3 direction;
 void main(){
  direction=position;
  gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.0);
  gl_Position.z=gl_Position.w*.999999;
 }
`;
const skyFragment=`
 uniform sampler2D grain;
 uniform vec3 galacticNormal;
 uniform vec3 galacticAlong;
 uniform vec3 galacticAcross;
 uniform vec3 zenith;
 uniform vec3 horizon;
 varying vec3 direction;
 // Sample a volume in celestial direction space: there is no stretched
 // longitude/latitude texture or repeated dark line along the galactic plane.
 float volume(vec3 p){
  float layer=floor(p.z),f=fract(p.z);f=f*f*(3.0-2.0*f);
  vec2 uv=(p.xy+vec2(7.0,13.0)*layer)/32.0;
  return mix(texture2D(grain,uv).r,texture2D(grain,uv+vec2(7.0,13.0)/32.0).r,f);
 }
 float cloud(vec3 p){
  const mat3 turn=mat3(.0,.8,.6,-.8,.36,-.48,-.6,-.48,.64);
  float n=volume(p)*.53;
  p=turn*p*2.03+vec3(11.7,3.1,8.4);n+=volume(p)*.27;
  p=turn*p*2.07+vec3(5.3,17.2,2.8);n+=volume(p)*.13;
  p=turn*p*2.01;n+=volume(p)*.07;
  return n;
 }
 void main(){
  vec3 d=normalize(direction);
  float latitude=asin(clamp(dot(d,galacticNormal),-1.0,1.0));
  vec3 galactic=vec3(dot(d,galacticAlong),dot(d,galacticAcross),dot(d,galacticNormal));
  float structure=cloud(galactic*2.4+vec3(8.2,1.7,5.4));
  vec3 warp=vec3(volume(galactic*3.1+4.7),volume(galactic*3.1+17.3),volume(galactic*3.1+29.1))-.5;
  vec3 flowing=galactic+warp*.19;
  float wisps=cloud(flowing*8.0+vec3(3.1,7.4,12.8));
  float center=latitude+(structure-.5)*.18;
  float width=.085+.23*smoothstep(.25,.75,structure);
  float band=exp(-pow(center/width,2.0));
  float veil=exp(-pow((latitude+warp.y*.12)/(.28+.22*structure),2.0));
  // Broken dust clouds vary in both directions instead of forming a stripe.
  float dust=smoothstep(.47,.72,cloud(flowing*12.0+vec3(19.4,2.8,6.3)));
  float clusters=smoothstep(.24,.76,wisps);
  float glow=(band*(.035+.29*clusters)+veil*.032)*(.45+.75*structure)*(1.0-dust*.72);
  float visibility=smoothstep(-.04,.24,d.y);
  vec3 sky=mix(horizon,zenith,smoothstep(-.08,.75,d.y));
  vec3 starlight=mix(vec3(.24,.32,.49),vec3(.47,.37,.43),structure)*glow*visibility;
  gl_FragColor=vec4(sky+starlight,1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
`;

export function createStarSky(scene){
 const root=new THREE.Group();root.name='Deep winter star sky';root.userData.dynamic=true;scene.add(root);
 const random=seeded(20261225),size=128,data=new Uint8Array(size*size*4);
 // Periodic smooth noise baked once. Four texture reads per octave group keep
 // the sky independent of per-frame CPU particle work or additional lights.
 const latticeSize=32,lattice=Array.from({length:latticeSize*latticeSize},()=>random());
 const at=(x,y)=>lattice[((y+latticeSize)%latticeSize)*latticeSize+(x+latticeSize)%latticeSize];
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const gx=x/4,gy=y/4,ix=Math.floor(gx),iy=Math.floor(gy),tx=gx-ix,ty=gy-iy,u=tx*tx*(3-2*tx),v=ty*ty*(3-2*ty);
  const a=at(ix,iy)*(1-u)+at(ix+1,iy)*u,b=at(ix,iy+1)*(1-u)+at(ix+1,iy+1)*u,n=Math.round((a*(1-v)+b*v)*255),i=(y*size+x)*4;
  data.set([n,n,n,255],i);
 }
 const texture=new THREE.DataTexture(data,size,size);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.magFilter=texture.minFilter=THREE.LinearFilter;texture.needsUpdate=true;
 const background=new THREE.Mesh(new THREE.SphereGeometry(1000,64,32),new THREE.ShaderMaterial({
  vertexShader:skyVertex,fragmentShader:skyFragment,
  uniforms:{grain:{value:texture},galacticNormal:{value:normal},galacticAlong:{value:along},galacticAcross:{value:across},zenith:{value:new THREE.Color('#030917')},horizon:{value:new THREE.Color('#173347')}},
  side:THREE.BackSide,transparent:true,depthWrite:false,depthTest:true
 }));
 background.name='Milky Way and atmospheric night sky';background.renderOrder=-2000;background.frustumCulled=false;root.add(background);
 const stars=new THREE.Points(catalog(),new THREE.ShaderMaterial({
  vertexShader:starVertex,fragmentShader:starFragment,uniforms:{time:{value:0},pixels:{value:1.5},highQuality:{value:1}},
  transparent:true,depthWrite:false,depthTest:true,blending:THREE.AdditiveBlending
 }));
 stars.name='Layered colored stars';stars.renderOrder=-1999;stars.frustumCulled=false;root.add(stars);
 const viewport=new THREE.Vector4();
 stars.onBeforeRender=renderer=>{const h=renderer.getCurrentViewport(viewport).w;stars.material.uniforms.pixels.value=Math.max(.7,Math.min(2.2,h/900));};
 let high=true,disposed=false;
 function setQuality(value){if(disposed)return;high=!!value;background.visible=high;stars.geometry.setDrawRange(0,high?STAR_COUNTS.high:STAR_COUNTS.low);stars.material.uniforms.highQuality.value=high?1:0;}
 setQuality(true);
 return {root,setQuality,update(time){if(!disposed&&Number.isFinite(time))stars.material.uniforms.time.value=time;},
  inspect:()=>({high,disposed,stars:disposed?0:stars.geometry.drawRange.count,drawCalls:disposed?0:high?2:1,lights:0}),
  dispose(){if(disposed)return;disposed=true;root.removeFromParent();for(const o of [background,stars]){o.geometry.dispose();o.material.dispose();}texture.dispose();root.clear();}
 };
}
