import {THREE,seeded} from './kit.js';

// Each cell repeats in world space. The nearest copy is transparent before it
// wraps, so turning, walking or boarding the gondola never drags the snow along.
const layers=[
 {span:26,count:520},
 {span:96,count:3700},
 {span:420,count:2800}
];

const vertexShader=`
 #include <common>
 #include <logdepthbuf_pars_vertex>
 uniform float time;
 uniform float pixelScale;
 attribute vec4 flake;
 varying vec2 spin;
 varying vec3 shape;
 void main(){
  float span=flake.x, size=flake.y, speed=flake.z, phase=flake.w;
  float flutter=phase+time*(.72+speed*.48);
  float gust=time*.34+position.z*.024;
  vec3 drift=vec3(time*.24+1.05*sin(gust)+.23*sin(flutter),
                  -time*speed+.085*sin(flutter*1.6),
                  .72*cos(gust*.8)+.18*cos(flutter*1.3));
  vec3 offset=mod(position+drift-cameraPosition+span*.5,span)-span*.5;
  float distanceToEye=length(offset);
  float height=cameraPosition.y+offset.y;
  float visibility=smoothstep(.8,3.6,distanceToEye)*(1.0-smoothstep(.32,.495,distanceToEye/span));
  visibility*=smoothstep(-.15,.35,height)*(1.0-smoothstep(155.0,180.0,height));
  vec4 mv=viewMatrix*vec4(cameraPosition+offset,1.0);
  gl_Position=projectionMatrix*mv;
  #include <logdepthbuf_vertex>
  float diameter=pixelScale*(.08+.14*size)/max(1.0,-mv.z);
  gl_PointSize=clamp(diameter,2.6,clamp(pixelScale*.048,16.0,48.0));
  float focus=smoothstep(2.0,7.0,distanceToEye);
  float angle=phase+time*(.25+.55*cos(phase))+.42*sin(flutter);
  spin=vec2(cos(angle),sin(angle));
  float opacity=visibility*mix(.17,.8,focus)*(.83+.15*cos(flutter*1.4));
  shape=vec3(opacity*min(1.0,diameter/2.6),.35+.65*focus,.74+.23*sin(flutter));
 }
`;

const fragmentShader=`
 #include <logdepthbuf_pars_fragment>
 varying vec2 spin;
 varying vec3 shape;
 void main(){
  vec2 p=gl_PointCoord*2.0-1.0;
  float r2=dot(p,p);
  if(r2>=1.0||shape.x<.003)discard;
  #include <logdepthbuf_fragment>
  // A tumbling cluster of ice crystals with a diffuse edge. The closest
  // flakes soften out of focus instead of filling the view with white discs.
  vec2 q=mat2(spin.x,-spin.y,spin.y,spin.x)*p;
  q.y/=shape.z;
  float body=exp(-5.5*dot(q,q));
  vec2 lobe=q-vec2(.24,.14);
  body+=.42*exp(-13.0*dot(lobe,lobe));
  float soft=exp(-3.2*r2);
  float alpha=mix(soft,.78*body+.22*soft,shape.y)*shape.x;
  alpha*=1.0-smoothstep(.46,1.0,r2);
  gl_FragColor=vec4(vec3(.79,.91,1.0),alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
`;

function createFlakes(){
 const random=seeded(71225),positions=[],flakes=[];
 for(const {span,count} of layers)for(let i=0;i<count;i++){
  positions.push(random()*span,random()*span,random()*span);
  flakes.push(span,random()**2,.68+random()*1.02,random()*Math.PI*2);
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geometry.setAttribute('flake',new THREE.Float32BufferAttribute(flakes,4));
 const uniforms={time:{value:0},pixelScale:{value:1}};
 const snow=new THREE.Points(geometry,new THREE.ShaderMaterial({
  vertexShader,fragmentShader,uniforms,transparent:true,depthWrite:false
 }));
 snow.name='Drifting snow';
 snow.frustumCulled=false;
 const viewport=new THREE.Vector4();
 snow.onBeforeRender=(renderer,scene,camera)=>{
  uniforms.pixelScale.value=renderer.getCurrentViewport(viewport).w*.5*camera.projectionMatrix.elements[5];
 };
 return snow;
}

export function createSnowfall(scene,random){
 const positions=new Float32Array(2800*3);
 for(let i=0;i<positions.length;i+=3){
  positions[i]=(random()-.5)*900;
  positions[i+1]=random()*180;
  positions[i+2]=(random()-.5)*900;
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
 const simple=new THREE.Points(geometry,new THREE.PointsMaterial({
  color:'#d7e9e4',size:.3,transparent:true,opacity:.65,depthWrite:false
 }));
 const flakes=createFlakes();
 let enabled=true,high=true;
 function syncVisibility(){
  flakes.visible=enabled&&high;
  simple.visible=enabled&&!high;
 }
 syncVisibility();
 scene.add(flakes,simple);
 return {
  setEnabled(value){enabled=!!value;syncVisibility();},
  setQuality(value){high=!!value;syncVisibility();},
  update(t,dt){
   if(!enabled)return;
   flakes.material.uniforms.time.value=t;
   if(!simple.visible)return;
   for(let i=0;i<positions.length;i+=3){
    positions[i]+=Math.sin(t*.3+i)*dt*.6;
    positions[i+1]-=dt;
    if(positions[i+1]<0)positions[i+1]=170;
   }
   geometry.attributes.position.needsUpdate=true;
  }
 };
}
