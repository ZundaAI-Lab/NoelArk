import {THREE} from './kit.js';

// Calm winter water: world-space capillary waves, depth absorption and a real
// reflected view of the city. The bed is shaded here because the island's snow
// ground extends beneath the canal; alpha blending would expose that snow.
export function createWaterSurface(geometry,{height=.12,kind='canal',center=[0,0],opening=[0,0]}={}){
 const material=new THREE.ShaderMaterial({
  uniforms:{...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),time:{value:0},reflectionMap:{value:null},reflectionMatrix:{value:new THREE.Matrix4()},hasReflection:{value:0},pool:{value:kind==='pool'?1:0},poolCenter:{value:new THREE.Vector2(...center)},opening:{value:new THREE.Vector2(...opening)}},
  vertexShader:`varying vec3 waterWorld; varying vec2 waterUv; varying vec4 mirrorCoord;
   uniform mat4 reflectionMatrix;
   #include <fog_pars_vertex>
   #include <common>
   #include <logdepthbuf_pars_vertex>
   void main(){vec4 world=modelMatrix*vec4(position,1.0);waterWorld=world.xyz;waterUv=uv;mirrorCoord=reflectionMatrix*world;vec4 mvPosition=viewMatrix*world;gl_Position=projectionMatrix*mvPosition;
   #include <logdepthbuf_vertex>
   #include <fog_vertex>
   }`,
  fragmentShader:`uniform float time; uniform float pool; uniform float hasReflection;uniform vec2 poolCenter;uniform vec2 opening;
   uniform sampler2D reflectionMap; varying vec3 waterWorld;varying vec2 waterUv;varying vec4 mirrorCoord;
   #include <fog_pars_fragment>
   float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   vec2 pebbles(vec2 p){
    vec2 cell=floor(p),f=fract(p);float nearest=8.0,second=8.0,tint=0.0;
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
     vec2 id=cell+vec2(float(x),float(y));vec2 point=vec2(hash(id),hash(id+57.3));
     vec2 delta=vec2(float(x),float(y))+point-f;float d=dot(delta,delta);
     if(d<nearest){second=nearest;nearest=d;tint=hash(id+9.2);}else second=min(second,d);
    }
    return vec2(smoothstep(.012,.07,second-nearest),tint);
   }
   float waves(vec2 p){
    float detail=1.0/(1.0+length(cameraPosition.xz-p)*.025);
    return sin(dot(p,vec2(.42,.21))-time*.62)*.11
     +sin(dot(p,vec2(-.31,.73))+time*.43)*.065
     +sin(dot(p,vec2(1.84,.67))-time*1.13+sin(p.y*.21))*.026*detail
     +sin(dot(p,vec2(-2.73,2.15))+time*1.52)*.012*detail;
   }
   #include <logdepthbuf_pars_fragment>
   void main(){
     #include <logdepthbuf_fragment>
    vec2 p=waterWorld.xz;
    float edge=mix(min(waterUv.y,1.0-waterUv.y)*15.0,(1.0-length(waterUv-.5)*2.0)*12.0,pool);
    if(dot(opening,opening)>.5){vec2 relative=p-poolCenter;float along=dot(relative,opening);float side=abs(dot(relative,vec2(-opening.y,opening.x)));edge=mix(edge,7.5-side,smoothstep(4.0,9.8,along));}
    edge=max(edge,0.0);
    float depth=mix(.14,3.8,smoothstep(0.0,5.0,edge));
    float shore=smoothstep(0.02,.65,edge);
    float h=waves(p);float dx=(waves(p+vec2(.055,0.0))-h)/.055;
    float dz=(waves(p+vec2(0.0,.055))-h)/.055;
    vec3 normal=normalize(vec3(-dx*shore,1.0,-dz*shore));
    vec3 eye=normalize(cameraPosition-waterWorld);
    float facing=clamp(dot(normal,eye),0.0,1.0);
    float fresnel=.025+.975*pow(1.0-facing,5.0);
    // Refraction offsets the pebbled river bed independently of the reflection.
    vec2 bed=p+normal.xz*(.35+depth*.26);
    vec2 stone=pebbles(bed*3.2);
    vec3 bedColor=mix(vec3(.055,.076,.071),vec3(.14,.16,.13),stone.y)*mix(.68,1.0,stone.x);
    bedColor=mix(bedColor,vec3(.085,.105,.09),smoothstep(30.0,95.0,length(cameraPosition-waterWorld)));
    vec3 absorption=exp(-vec3(.83,.38,.26)*depth/max(.3,facing));
    vec3 body=bedColor*absorption+vec3(.009,.045,.054)*(1.0-absorption);
    vec2 projected=mirrorCoord.xy/max(mirrorCoord.w,.001);
    vec2 distortion=normal.xz*.025*shore/(1.0+length(cameraPosition-waterWorld)*.009);
    vec2 sampleUv=clamp(projected+distortion,vec2(.002),vec2(.998));
    vec3 reflected=texture2D(reflectionMap,sampleUv).rgb;
    vec3 sky=mix(vec3(.012,.027,.043),vec3(.075,.12,.15),pow(1.0-facing,2.0));
    reflected=mix(sky,reflected,hasReflection);
    float reflectionStrength=.13+fresnel*.83;
    vec3 color=mix(body,reflected,reflectionStrength);
    // A narrow, irregular frozen lip belongs to the bank, not ocean foam.
    float ice=(1.0-smoothstep(.03,.24+sin(p.x*2.7+p.y)*.06,edge))*.32;
    color=mix(color,vec3(.19,.29,.31),ice);
    gl_FragColor=vec4(color,1.0);
    #include <fog_fragment>
   }`,
  side:THREE.DoubleSide,depthWrite:true,toneMapped:false,fog:true
 });
 const mesh=new THREE.Mesh(geometry,material);
 mesh.name=kind==='pool'?'reflective-pool':'reflective-canal';
 mesh.userData.dynamic=true;mesh.userData.water=true;mesh.userData.kind=kind;mesh.userData.waterHeight=height;
 mesh.castShadow=false;mesh.receiveShadow=false;
 return mesh;
}

// One box for the entire winding canal also covers dry land. Group complete
// triangles so even a sliver of visible water keeps its reflection pass.
function canalBounds(geometry){
 const index=geometry.index,position=geometry.attributes.position,point=new THREE.Vector3();
 const boxes=[],count=index?.count??position.count,groupSize=8*3;
 for(let first=0;first<count;first+=groupSize){
  const bounds=new THREE.Box3();
  for(let i=first;i<Math.min(first+groupSize,count);i++){
   bounds.expandByPoint(point.fromBufferAttribute(position,index?index.getX(i):i));
  }
  boxes.push(bounds.expandByScalar(.05));
 }
 return boxes;
}

export function createWaterSystem(surfaces){
 const planes=new Map(),canals=new Map();
 for(const surface of surfaces){
  if(surface.userData.kind==='canal')canals.set(surface,canalBounds(surface.geometry));
  const height=surface.userData.waterHeight;
  if(!planes.has(height)){
   const target=new THREE.WebGLRenderTarget(768,384,{type:THREE.HalfFloatType,depthBuffer:true});
   target.texture.colorSpace=THREE.LinearSRGBColorSpace;
   planes.set(height,{height,target,camera:new THREE.PerspectiveCamera(),matrix:new THREE.Matrix4(),surfaces:[]});
  }
  const plane=planes.get(height);plane.surfaces.push(surface);
  surface.material.uniforms.reflectionMap.value=plane.target.texture;
  surface.material.uniforms.reflectionMatrix.value=plane.matrix;
 }
 const frustum=new THREE.Frustum(),viewProjection=new THREE.Matrix4(),box=new THREE.Box3();
 const normal=new THREE.Vector3(0,1,0),clipPlane=new THREE.Plane(),clip=new THREE.Vector4(),q=new THREE.Vector4();
 const eye=new THREE.Vector3(),direction=new THREE.Vector3(),targetPoint=new THREE.Vector3();
 function visible(surface){
  if(!surface.visible||!frustum.intersectsBox(box.setFromObject(surface)))return false;
  const sections=canals.get(surface);
  return !sections||sections.some(bounds=>frustum.intersectsBox(box.copy(bounds).applyMatrix4(surface.matrixWorld)));
 }
 return {
  setQuality(high){for(const plane of planes.values())plane.target.setSize(high?768:384,high?384:192);},
  update(time){for(const s of surfaces)s.material.uniforms.time.value=time;},
  render(renderer,scene,camera){
   camera.updateMatrixWorld();
   eye.setFromMatrixPosition(camera.matrixWorld);
   viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(viewProjection);
   for(const p of planes.values()){
    if(eye.y<=p.height+.05||!p.surfaces.some(visible))continue;
    const mirror=p.camera;camera.getWorldDirection(direction);
    mirror.copy(camera,false);mirror.position.set(eye.x,2*p.height-eye.y,eye.z);
    targetPoint.copy(eye).add(direction);targetPoint.y=2*p.height-targetPoint.y;
    mirror.up.copy(camera.up);mirror.up.y*=-1;mirror.lookAt(targetPoint);mirror.updateMatrixWorld();
    p.matrix.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
    p.matrix.multiply(mirror.projectionMatrix).multiply(mirror.matrixWorldInverse);
    // Oblique near plane excludes the snow island below the water from the mirror.
    clipPlane.set(normal,-p.height).applyMatrix4(mirror.matrixWorldInverse);
    clip.set(clipPlane.normal.x,clipPlane.normal.y,clipPlane.normal.z,clipPlane.constant);
    const m=mirror.projectionMatrix.elements;
    q.set((Math.sign(clip.x)+m[8])/m[0],(Math.sign(clip.y)+m[9])/m[5],-1,(1+m[10])/m[14]);
    clip.multiplyScalar(2/clip.dot(q));m[2]=clip.x;m[6]=clip.y;m[10]=clip.z+1-.003;m[14]=clip.w;
    mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();
    const previous={target:renderer.getRenderTarget(),xr:renderer.xr.enabled,shadow:renderer.shadowMap.autoUpdate,tone:renderer.toneMapping,auto:renderer.autoClear,viewport:renderer.getViewport(new THREE.Vector4()),scissor:renderer.getScissor(new THREE.Vector4()),test:renderer.getScissorTest()};
    const hidden=surfaces.map(s=>s.visible);
    try{
     surfaces.forEach(s=>s.visible=false);renderer.xr.enabled=false;renderer.shadowMap.autoUpdate=false;
     renderer.toneMapping=THREE.NoToneMapping;renderer.autoClear=true;
     renderer.setRenderTarget(p.target);renderer.setScissorTest(false);renderer.render(scene,mirror);
     p.surfaces.forEach(s=>s.material.uniforms.hasReflection.value=1);
    }finally{
     surfaces.forEach((s,i)=>s.visible=hidden[i]);renderer.xr.enabled=previous.xr;renderer.shadowMap.autoUpdate=previous.shadow;
     renderer.toneMapping=previous.tone;renderer.autoClear=previous.auto;renderer.setRenderTarget(previous.target);
     renderer.setViewport(previous.viewport);renderer.setScissor(previous.scissor);renderer.setScissorTest(previous.test);
    }
   }
  },
  dispose(){for(const p of planes.values())p.target.dispose();for(const s of surfaces){s.geometry.dispose();s.material.dispose();}}
 };
}
