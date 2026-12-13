import {THREE} from './kit.js';
import {HILL_SECTORS} from './outer-hills.js';

const reach=60;

// The snow mesh and this inward-facing curtain share the same radial samples.
// Only submit the nearby arc, including across the zero-angle seam.
export function createBoundaryVeil(scene,radius,elevation){
 const step=2*Math.PI/HILL_SECTORS;
 const halfArc=Math.ceil(Math.asin(reach/radius)/step)+1;
 const positions=[],uv=[],indices=[];
 for(let i=0;i<=HILL_SECTORS+2*halfArc;i++){
  const angle=(i-halfArc)*step,x=radius*Math.sin(angle),z=radius*Math.cos(angle);
  const ground=elevation(x,z);
  positions.push(x,ground,z,x,ground,z);
  uv.push(angle,0,angle,1);
  if(i){
   const j=2*i;
   indices.push(j-2,j-1,j,j,j-1,j+1);
  }
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 geometry.setIndex(indices);
 const uniforms={
  time:{value:0},strength:{value:0},reach:{value:reach},focus:{value:new THREE.Vector3()},
  clearance:{value:0},contact:{value:new THREE.Vector3()},opening:{value:0},width:{value:1}
 };
 const material=new THREE.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:`
   #include <common>
   #include <logdepthbuf_pars_vertex>
   uniform vec3 focus;
   uniform float clearance;
   varying vec3 world;
   varying float ground,angle;
   void main(){
    ground=position.y;
    angle=uv.x;
    // A high-flying rider sees the same veil without drawing a 270 m tall wall.
    world=position;
    // At the walking limit the eye would lie on the wall's plane. Keep the
    // visible edges in front of the near clip without moving the collision.
    world.xz+=normalize(position.xz)*clearance;
    world.y=mix(max(ground-1.0,focus.y-52.0),focus.y+62.0,uv.y);
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.0);
    #include <logdepthbuf_vertex>
   }`,
  fragmentShader:`
   #include <logdepthbuf_pars_fragment>
   uniform vec3 focus;
   uniform float time,strength,reach,opening,width;
   uniform vec3 contact;
   varying vec3 world;
   varying float ground,angle;
   void main(){
    #include <logdepthbuf_fragment>
    float h=world.y-ground;
    // Only clear the patch around the point of contact, even with a chase camera.
    vec3 delta=world-contact;
    delta.y*=1.35;
    float localFade=mix(1.0,smoothstep(0.78,2.1,length(delta)/width),opening);
    float nearEye=smoothstep(0.35,1.8,distance(cameraPosition,world));
    float arc=1.0-smoothstep(reach*0.62,reach,distance(focus.xz,world.xz));
    float heightFade=1.0-smoothstep(18.0,51.0,abs(world.y-focus.y));
    float mask=strength*localFade*nearEye*arc*heightFade*smoothstep(-0.3,1.8,h);

    // Whole numbers of waves around the ring keep the folds continuous at north.
    float t=time*0.55,y=world.y;
    float fold=sin(angle*53.0+y*0.083+t)+0.54*sin(angle*89.0-y*0.12-t*1.27);
    float drift=angle*117.0+fold*1.7+0.067*y-t;
    float light=0.5+0.5*sin(drift);
    float thread=pow(0.5+0.5*sin(3.0*drift+sin(angle*211.0+t)),6.0);
    float glow=0.27+0.45*light+0.26*thread+0.17*fold;
    float tint=0.5+0.5*sin(angle*27.0+0.07*y+fold*0.7+t*0.6);
    vec3 ice=mix(vec3(0.09,0.88,1.0),vec3(0.69,0.43,1.0),tint);
    // Trace the snow line with a narrow core and a softer halo above it.
    float rim=abs(h-0.46-0.08*sin(angle*165.0+t*1.6));
    float hem=0.65*exp(-rim*2.5)+2.4*exp(-rim*17.0);
    float glint=pow(0.5+0.5*sin(angle*191.0-t*2.0+fold),9.0);
    hem*=0.85+0.6*glint;
    gl_FragColor=vec4(ice*(0.265*glow+hem),mask);
   }`
 });
 const mesh=new THREE.Mesh(geometry,material);
 mesh.name='Boundary veil';
 mesh.frustumCulled=false;
 mesh.visible=false;
 scene.add(mesh);
 function update(time,player,vehicle){
  const distance=player?Math.hypot(player.x,player.z):0;
  const gap=Math.max(0,radius-distance-(vehicle?.type.radius??0));
  mesh.visible=!!player&&gap<reach;
  if(!mesh.visible)return;
  const {x,z}=player;
  const sector=Math.round(Math.atan2(x,z)/step);
  geometry.setDrawRange(((sector+HILL_SECTORS)%HILL_SECTORS)*6,halfArc*12);
  uniforms.focus.value.set(x,vehicle?vehicle.state.y+vehicle.type.eyeHeight:elevation(x,z)+3.35,z);
  uniforms.time.value=time;
  uniforms.strength.value=1-THREE.MathUtils.smoothstep(gap,30,reach);
  uniforms.opening.value=1-THREE.MathUtils.smoothstep(gap,1,6);
  uniforms.width.value=vehicle?vehicle.type.radius:1;
  const clearance=vehicle?0:2.4*Math.max(0,1-gap/5)**2;
  uniforms.clearance.value=clearance;
  const scale=(radius+clearance)/distance;
  const centerY=vehicle?vehicle.state.y+vehicle.type.eyeHeight*.5:uniforms.focus.value.y;
  uniforms.contact.value.set(x*scale,centerY,z*scale);
 }
 return {mesh,update};
}
