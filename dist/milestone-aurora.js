import {THREE} from './kit.js';

// Three independently drawn folds, all north of the inhabited city. The lower
// luminous hems and long, transparent rays are part of the same fixed mesh.
const CURTAINS = [
  {name:'jade-veil',x:-35,y:208,z:-440,width:920,height:104,phase:.2,opacity:.42},
  {name:'mint-fold',x:95,y:243,z:-502,width:800,height:114,phase:2.4,opacity:.34},
  {name:'violet-afterglow',x:-95,y:275,z:-566,width:870,height:93,phase:4.8,opacity:.23}
];

const vertexShader = /* glsl */`
  uniform float uTime;
  uniform float uPhase;
  uniform float uWidth;
  uniform float uHeight;
  varying vec2 vUv;
  varying float vFold;
  #include <common>
  #include <logdepthbuf_pars_vertex>
  void main(){
    vUv=uv;
    float u=uv.x;
    float v=uv.y;
    float phase=uPhase;
    // Independent long-period motions prevent the sky from reading as a
    // scrolling texture. The hem bends, while the upper rays lean with it.
    float broad=sin(u*8.8+phase+uTime*.058);
    float fold=sin(u*21.0+phase*.7-uTime*.073);
    float fine=sin(u*43.0+phase*1.4+uTime*.049);
    float hem=14.0*broad+6.0*fold+2.5*fine;
    vec3 p=position;
    p.x+=(8.0*sin(u*13.0+phase-uTime*.052)+11.0*broad)*v*v;
    p.y+=hem+(5.0*sin(u*11.0+phase+uTime*.065))*v;
    p.z+=22.0*broad+14.0*fold+6.0*fine+v*12.0*fold;
    vFold=.5+.5*fold;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);
    #include <logdepthbuf_vertex>
  }
`;

const fragmentShader = /* glsl */`
  uniform float uTime;
  uniform float uPhase;
  uniform float uOpacity;
  varying vec2 vUv;
  varying float vFold;
  #include <logdepthbuf_pars_fragment>
  void main(){
    #include <logdepthbuf_fragment>
    float u=vUv.x;
    float v=vUv.y;
    float phase=uPhase;
    // Several related ray widths, with no random per-frame noise or flicker.
    float drift=uTime*.041;
    float rays=.5+.5*sin(u*254.0+sin(u*47.0+phase-drift)*2.7+phase+drift);
    float fineRays=.5+.5*sin(u*473.0+sin(u*91.0+phase)*1.4-drift*.8);
    float cloud=.72+.20*sin(u*19.0+phase+uTime*.055)+.08*sin(u*63.0-phase-uTime*.043);
    float sides=smoothstep(0.0,.115,u)*smoothstep(0.0,.115,1.0-u);
    float bottom=smoothstep(0.0,.10,v);
    float top=1.0-smoothstep(.50,1.0,v);
    float shaft=exp(-v*1.6)*(.42+.39*rays+.19*fineRays);
    float hem=exp(-pow((v-.135)/.053,2.0));
    float breath=.94+.06*sin(uTime*.061+phase);
    float alpha=uOpacity*sides*bottom*top*cloud*(shaft*.82+hem*.30)*breath;
    vec3 emerald=vec3(.085,.78,.39);
    vec3 mint=vec3(.38,1.18,.77);
    vec3 violet=vec3(.39,.20,.69);
    vec3 light=mix(emerald,mint,.30+.47*vFold+.23*hem);
    light=mix(light,violet,smoothstep(.31,.88,v)*.76);
    light*=.91+.13*rays+.15*hem;
    gl_FragColor=vec4(light,alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function curtainGeometry(width,height){
  const columns=144,rows=12,positions=[],uvs=[],indices=[];
  for(let row=0;row<=rows;row++)for(let column=0;column<=columns;column++){
    const u=column/columns,v=row/rows;
    positions.push((u-.5)*width,v*height,0);uvs.push(u,v);
  }
  for(let row=0;row<rows;row++)for(let column=0;column<columns;column++){
    const a=row*(columns+1)+column,b=a+columns+1;
    indices.push(a,b,a+1,b,b+1,a+1);
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  geometry.setIndex(indices);geometry.computeBoundingBox();
  // Account for vertex shader displacement without per-frame bounds work.
  geometry.boundingBox.expandByScalar(58);
  geometry.boundingSphere=new THREE.Sphere();geometry.boundingBox.getBoundingSphere(geometry.boundingSphere);
  return geometry;
}

export function createMilestoneAurora(scene){
  // Own only the aurora curtains; enabling or disposing never changes other sky objects.
  const root=new THREE.Group();root.name='gift-milestone-aurora';
  root.userData.dynamic=true;root.visible=false;scene.add(root);
  let enabled=false,high=true,disposed=false,time=0;
  const ribbons=CURTAINS.map((design,index)=>{
    const material=new THREE.ShaderMaterial({
      name:'aurora-curtain-'+design.name,
      uniforms:{uTime:{value:0},uPhase:{value:design.phase},uWidth:{value:design.width},uHeight:{value:design.height},uOpacity:{value:design.opacity}},
      vertexShader,fragmentShader,transparent:true,depthWrite:false,depthTest:true,
      side:THREE.DoubleSide,blending:THREE.NormalBlending,toneMapped:true
    });
    material.forceSinglePass=true;
    const ribbon=new THREE.Mesh(curtainGeometry(design.width,design.height),material);
    ribbon.name='aurora-'+design.name;ribbon.position.set(design.x,design.y,design.z);
    // Transparent layers are ordered far-to-near. Foreground scenery occludes
    // them.
    ribbon.renderOrder=3-index;ribbon.castShadow=false;ribbon.receiveShadow=false;
    root.add(ribbon);return ribbon;
  });
  function setEnabled(value){if(disposed)return;enabled=!!value;root.visible=enabled;}
  function setQuality(value){if(disposed)return;high=!!value;ribbons[2].visible=high;}
  function update(t,dt,context={}){
    if(disposed||!enabled||context.outdoors===false)return;
    if(Number.isFinite(t))time=t;
    for(const ribbon of ribbons)ribbon.material.uniforms.uTime.value=time;
  }
  function inspect(){return{
    enabled,high,disposed,time,ribbons:ribbons.length,
    visibleRibbons:enabled&&!disposed?(high?3:2):0,
    drawCalls:enabled&&!disposed?(high?3:2):0,
    triangles:enabled&&!disposed?3456*(high?3:2):0,
    addedLights:0,
    designs:CURTAINS.map(d=>({...d})),
    motionPeriodsSeconds:[2*Math.PI/.073,2*Math.PI/.049],
    rootChildren:root.children.length
  };}
  function dispose(){
    if(disposed)return;disposed=true;enabled=false;root.visible=false;root.removeFromParent();
    for(const ribbon of ribbons){ribbon.geometry.dispose();ribbon.material.dispose();}
    root.clear();
  }
  return {root,setEnabled,setQuality,update,inspect,dispose};
}
