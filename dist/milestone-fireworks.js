import {THREE} from './kit.js';
import {createFireworkScore,createBurstStars,FIREWORK_LIMITS,FIREWORK_PALETTES,FIREWORK_STAGE} from './firework-score.js';

// The GPU integrates every spark and its trail. Only per-shell time uniforms
// change each frame; there are no per-frame particle arrays or dynamic lights.
const vertexShader=`
  attribute vec3 velocity;
  attribute vec3 tint;
  attribute vec4 motion;
  attribute vec4 sparkle;
  uniform float age;
  uniform float pixelScale;
  uniform float flight;
  uniform vec3 target;
  uniform vec3 launchPoint;
  uniform float rocket;
  uniform vec2 crownFade;
  varying vec3 vColor;
  varying float vAlpha;
  #include <common>
  #include <logdepthbuf_pars_vertex>
  void main(){
    float lag=sparkle.x;
    float t=age-motion.w-lag;
    float life=motion.x;
    float progress=clamp(t/life,0.0,1.0);
    float travel=(1.0-exp(-motion.y*max(t,0.0)))/motion.y;
    vec3 p=position+velocity*travel;
    p.y-=.5*motion.z*max(t,0.0)*max(t,0.0);
    float tail=exp(-lag*4.0);
    float fade=(1.0-smoothstep(.44,1.0,progress))*smoothstep(0.0,.035,t);
    float twinkle=mix(1.0,.45+.55*pow(abs(sin(t*20.0+sparkle.z*81.0)),6.0),sparkle.w*smoothstep(.35,.8,progress));
    vColor=mix(tint,vec3(1.0,.34,.07),smoothstep(.52,1.0,progress)*.55);
    if(rocket>.5){
      float f=clamp(t/flight,0.0,1.0);
      // Rise through the center, then open into a fan. The horizontal
      // distance only increases, so no rocket curves back toward the tree.
      float outward=smoothstep(0.0,1.0,f);
      p=mix(launchPoint,target,vec3(outward,1.0-pow(1.0-f,1.55),outward));
      p+=velocity*lag*.12;
      fade=smoothstep(0.0,.06,t)*(1.0-smoothstep(.94,1.0,f));
      tail=exp(-lag*5.0);
      vColor=mix(vec3(1.0,.36,.055),vec3(1.0,.89,.58),tail);
    }
    float density=rocket>.5?1.0:mix(.5,1.0,1.0-step(.001,lag));
    vAlpha=fade*tail*twinkle*density*step(0.0,t)*step(t,life);
    // Let low, falling stars dissolve above the crown, preserving the full
    // width of each motif even when its burst is close to the tree.
    if(rocket<.5)vAlpha*=smoothstep(crownFade.x,crownFade.y,(modelMatrix*vec4(p,1.0)).y);
    vec4 mv=modelViewMatrix*vec4(p,1.0);
    gl_Position=projectionMatrix*mv;
    #include <logdepthbuf_vertex>
    gl_PointSize=clamp(pixelScale*sparkle.y*(.7+tail*.6)/max(1.0,-mv.z),1.0,32.0);
  }
`;
const fragmentShader=`
  varying vec3 vColor;
  varying float vAlpha;
  #include <logdepthbuf_pars_fragment>
  void main(){
    #include <logdepthbuf_fragment>
    float r=length(gl_PointCoord-.5)*2.0;
    if(r>1.0||vAlpha<.003)discard;
    float halo=exp(-r*r*5.0)*(1.0-smoothstep(.65,1.0,r));
    float core=exp(-r*r*32.0);
    gl_FragColor=vec4(vColor*(1.4+core*2.8),vAlpha*halo);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function createMilestoneFireworks(scene,{audio}={}){
  const root=new THREE.Group();root.name='eighty-gift-fireworks';root.userData.dynamic=true;
  root.visible=false;scene.add(root);
  const score=createFireworkScore(),shells=[],viewport=new THREE.Vector4(),paletteColors=FIREWORK_PALETTES.map(p=>p.map(c=>new THREE.Color(c)));
  let enabled=false,high=true,disposed=false,bursts=0,lastPattern=null;
  function points(stars,shot,isRocket=false,camera=null){
    // A common launch origin sits just above the ground at the tree center.
    const samples=isRocket?48:high?FIREWORK_LIMITS.highTrail:FIREWORK_LIMITS.lowTrail;
    const length=stars.length*samples;
    const position=new Float32Array(length*3),velocity=new Float32Array(length*3),tint=new Float32Array(length*3);
    const motion=new Float32Array(length*4),sparkle=new Float32Array(length*4);
    const colors=paletteColors[shot.palette];
    for(let i=0;i<stars.length;i++)for(let j=0;j<samples;j++){
      const star=stars[i],n=i*samples+j,k=n*3,q=n*4;
      position.set(star.origin,k);velocity.set(star.velocity,k);
      const golden=shot.pattern==='willow'||shot.pattern==='palm';
      const color=golden?paletteColors[3][star.color>.82?1:0]:colors[star.color<.18?1:star.color>.84?2:0];
      tint.set([color.r,color.g,color.b],k);
      motion.set([star.life,star.drag,star.gravity,star.delay],q);
      const tail=isRocket?.48:golden?.72:shot.pattern==='chrysanthemum'?.4:.22;
      sparkle.set([j/(samples-1)*tail,star.size*(j===0?1.45:.72),star.seed,star.glitter],q);
    }
    const geometry=new THREE.BufferGeometry();
    for(const [name,array,size] of [['position',position,3],['velocity',velocity,3],['tint',tint,3],['motion',motion,4],['sparkle',sparkle,4]])
      geometry.setAttribute(name,new THREE.BufferAttribute(array,size));
    const material=new THREE.ShaderMaterial({vertexShader,fragmentShader,uniforms:{
      age:{value:0},pixelScale:{value:1000},flight:{value:shot.flight},
      crownFade:{value:new THREE.Vector2(FIREWORK_STAGE.fadeFloor,FIREWORK_STAGE.fadeCeiling)},
      target:{value:new THREE.Vector3(shot.x,shot.y,shot.z)},
      launchPoint:{value:new THREE.Vector3(0,FIREWORK_STAGE.launchHeight,0)},
      rocket:{value:isRocket?1:0}},
      transparent:true,depthWrite:false,depthTest:true,blending:THREE.AdditiveBlending});
    const object=new THREE.Points(geometry,material);object.frustumCulled=false;object.renderOrder=6;
    object.onBeforeRender=(renderer,renderScene,camera)=>{
      material.uniforms.pixelScale.value=renderer.getCurrentViewport(viewport).w*camera.projectionMatrix.elements[5]*.95;
    };
    if(!isRocket){
      object.position.set(shot.x,shot.y,shot.z);object.rotation.y=shot.rotation;
      // Set a flat motif's orientation once when it opens, so hearts and rings
      // remain legible from the viewing location without tracking camera turns.
      if(camera&&['heart','rings','crossette'].includes(shot.pattern))
        object.rotation.y=Math.atan2(camera.position.x-shot.x,camera.position.z-shot.z);
    }
    root.add(object);return object;
  }
  function release(object){root.remove(object);object.geometry.dispose();object.material.dispose();}
  function clear(){for(const shell of shells)release(shell.object);shells.length=0;}
  function launch(shot){
    if(shells.length>=FIREWORK_LIMITS.shells)return;
    const stars=[{origin:[0,0,0],velocity:[0,0,0],life:shot.flight,drag:1,gravity:0,delay:0,size:1.65,seed:0,color:0,glitter:0}];
    shells.push({shot,age:0,burst:false,object:points(stars,shot,true),duration:shot.flight});
  }
  return {
    root,
    setEnabled(value){
      if(disposed||enabled===!!value)return;
      enabled=!!value;root.visible=enabled;score.reset();clear();bursts=0;lastPattern=null;
    },
    setQuality(value){high=!!value;},
    update(t,dt,context={}){
      if(disposed||!enabled)return;
      const visible=context.outdoors!==false&&!(typeof document!=='undefined'&&document.hidden);
      root.visible=visible;if(!visible||!Number.isFinite(dt)||dt<=0)return;
      const delta=Math.min(dt,.1);
      for(const shot of score.advance(delta))launch(shot);
      for(let i=shells.length-1;i>=0;i--){
        const shell=shells[i];shell.age+=delta;
        if(shell.age>=shell.duration){
          release(shell.object);
          if(shell.burst){shells.splice(i,1);continue;}
          shell.age-=shell.duration;shell.burst=true;
          const stars=createBurstStars(shell.shot.pattern,shell.shot.seed,high);
          stars.push({origin:[0,0,0],velocity:[0,0,0],life:.24,drag:1,gravity:0,delay:0,size:9,seed:0,color:.1,glitter:0});
          shell.object=points(stars,shell.shot,false,context.camera);
          shell.duration=Math.max(...stars.map(s=>s.life+s.delay))+.8;
          bursts++;lastPattern=shell.shot.pattern;
          if(context.audible){
            const distance=context.camera?.position.distanceTo(shell.object.position)||350;
            audio?.firework?.(.65,distance/343);
          }
        }
        shell.object.material.uniforms.age.value=shell.age;
      }
    },
    inspect(){return {enabled,quality:high?'high':'low',activeShells:shells.length,vertices:shells.reduce((n,s)=>n+s.object.geometry.attributes.position.count,0),bursts,lastPattern,...score.inspect()};},
    dispose(){if(disposed)return;disposed=true;enabled=false;clear();scene.remove(root);}
  };
}
