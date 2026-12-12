import {THREE} from './kit.js';
import {NEON_ART_MOTIFS} from './neon-art-motifs.js';

// Unlock timing is owned by gift-milestones.js; this module only builds and animates the artwork.
// The drawings are light, not invisible walls. Only their slender steel
// supports are solid, and those exact visible triangles are returned below.
export function createMilestoneNeonArt(scene,{terrain}={}){
  const root=new THREE.Group();root.name='gift-60-neon-art';
  root.userData.dynamic=true;root.visible=false;scene.add(root);
  const segments=[],joints=[],haloJoints=[],posts=[],artworks=[],skipped=[],seen=new Set();
  const motifs=new Map(NEON_ART_MOTIFS.map(m=>[m.id,m]));
  const layout=terrain?.neonArtLayout;
  const supportParts=[],dummy=new THREE.Object3D();
  const up=new THREE.Vector3(0,1,0),direction=new THREE.Vector3();
  const tubeGeometry=new THREE.CylinderGeometry(1,1,1,8,1,true);
  const jointGeometry=new THREE.SphereGeometry(1,10,8);
  const supportSource=new THREE.CylinderGeometry(1,1,1,8,1,false);

  function support(a,b,radius){
    dummy.position.copy(a).lerp(b,.5);
    dummy.quaternion.setFromUnitVectors(up,direction.copy(b).sub(a).normalize());
    dummy.scale.set(radius,a.distanceTo(b),radius);dummy.updateMatrix();
    supportParts.push(supportSource.clone().applyMatrix4(dummy.matrix));
  }
  for(const entry of layout?.artworks||[]){
    const motif=motifs.get(entry.id),scale=entry.scale??1,yaw=entry.yaw??0;
    if(!motif||seen.has(entry.id)||!Number.isFinite(entry.x+entry.z+yaw+scale)||scale<=0){skipped.push(entry.id);continue;}
    seen.add(entry.id);
    const cos=Math.cos(yaw),sin=Math.sin(yaw);
    const world=(x,y,z=0)=>new THREE.Vector3(entry.x+scale*(x*cos+z*sin),1+scale*y,entry.z+scale*(-x*sin+z*cos));
    const points=motif.strokes.flatMap(s=>s.points);
    const minX=Math.min(...points.map(p=>p[0])),maxX=Math.max(...points.map(p=>p[0]));
    const minY=Math.min(...points.map(p=>p[1])),maxY=Math.max(...points.map(p=>p[1]));
    const localJoints=new Set(),localHaloJoints=new Set();
    for(const stroke of motif.strokes){
      const color=new THREE.Color(stroke.color);
      const first=stroke.points[0],last=stroke.points[stroke.points.length-1];
      const closed=Math.hypot(first[0]-last[0],first[1]-last[1])<1e-6;
      for(let i=0;i<stroke.points.length;i++){
        const p=stroke.points[i],key=p.join(',')+'|'+stroke.color;
        if(!localJoints.has(key)){localJoints.add(key);joints.push({p:world(...p),scale,color});}
        const previous=stroke.points[i-1]||(closed?stroke.points[stroke.points.length-2]:null);
        const next=stroke.points[i+1]||(closed?stroke.points[1]:null);
        let corner=!previous||!next;
        if(previous&&next){const ax=p[0]-previous[0],ay=p[1]-previous[1],bx=next[0]-p[0],by=next[1]-p[1];corner=(ax*bx+ay*by)/Math.max(1e-12,Math.hypot(ax,ay)*Math.hypot(bx,by))<.8;}
        // Smooth sampled curves already have contiguous tube halos. Limit the
        // spherical halo to ends and corners to avoid bright beads at samples.
        if(corner&&!localHaloJoints.has(key)){localHaloJoints.add(key);haloJoints.push({p:world(...p),scale,color});}
        if(i){const a=world(...stroke.points[i-1]),b=world(...p);if(a.distanceToSquared(b)>1e-10)segments.push({a,b,scale,color});}
      }
    }
    // Attach each post to the lowest real stroke at its x, rather than ending
    // in empty space below a notional rectangular sign.
    for(const fraction of [.3,.7]){
      const x=minX+(maxX-minX)*fraction,hits=[];
      for(const stroke of motif.strokes)for(let i=1;i<stroke.points.length;i++){
        const a=stroke.points[i-1],b=stroke.points[i],dx=b[0]-a[0];
        if(Math.abs(dx)<1e-8){if(Math.abs(x-a[0])<1e-6)hits.push(Math.min(a[1],b[1]));continue;}
        const u=(x-a[0])/dx;if(u>=0&&u<=1)hits.push(a[1]+u*(b[1]-a[1]));
      }
      let attachX=x,attachY=Math.min(...hits);
      if(!hits.length){const nearest=points.reduce((a,b)=>Math.abs(a[0]-x)<Math.abs(b[0]-x)?a:b);[attachX,attachY]=nearest;}
      const top=world(attachX,attachY,-.18),bottom=top.clone();bottom.y=-.25;
      const radius=Math.max(.065,Math.min(.11,.065*scale));
      support(bottom,top,radius);support(top,world(attachX,attachY),radius*.7);
      posts.push({artwork:entry.id,a:bottom.toArray(),b:top.toArray(),radius,attachment:world(attachX,attachY).toArray()});
    }
    artworks.push({id:entry.id,name:motif.name,x:entry.x,z:entry.z,yaw,scale,
      width:(maxX-minX)*scale,bottom:1+minY*scale,top:1+maxY*scale,strokes:motif.strokes.length});
  }

  const supportGeometry=new THREE.BufferGeometry();
  const flatSupports=supportParts.map(g=>g.toNonIndexed());
  for(const name of ['position','normal']){
    const values=new Float32Array(flatSupports.reduce((n,g)=>n+g.attributes[name].array.length,0));let at=0;
    for(const part of flatSupports){values.set(part.attributes[name].array,at);at+=part.attributes[name].array.length;}
    supportGeometry.setAttribute(name,new THREE.BufferAttribute(values,3));
  }
  flatSupports.forEach(g=>g.dispose());
  supportParts.forEach(g=>g.dispose());supportSource.dispose();
  const supportMaterial=new THREE.MeshStandardMaterial({color:'#314548',roughness:.63,metalness:.5,transparent:true,opacity:0});
  const supports=new THREE.Mesh(supportGeometry,supportMaterial);supports.name='neon-art-solid-supports';
  supports.userData.collisionStepHeight=0;
  if(posts.length){supportGeometry.computeBoundingSphere();root.add(supports);}

  const coreMaterial=new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false,toneMapped:false});
  // A soft cylindrical halo works even when postprocessing bloom is disabled.
  // Its silhouette fades to zero instead of becoming a second thick tube.
  const haloMaterial=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,toneMapped:false,blending:THREE.AdditiveBlending,
    uniforms:{strength:{value:0}},
    vertexShader:`
      varying vec3 artColor; varying vec3 viewNormal; varying vec3 viewPosition;
      #include <common>
      #include <logdepthbuf_pars_vertex>
      void main(){
        vec4 local=instanceMatrix*vec4(position,1.0);
        vec4 view=modelViewMatrix*local;
        viewNormal=normalize(normalMatrix*mat3(instanceMatrix)*normal);
        viewPosition=view.xyz; artColor=instanceColor;
        gl_Position=projectionMatrix*view;
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader:`
      uniform float strength;
      varying vec3 artColor; varying vec3 viewNormal; varying vec3 viewPosition;
      #include <logdepthbuf_pars_fragment>
      void main(){
        #include <logdepthbuf_fragment>
        float facing=max(0.0,dot(normalize(viewNormal),normalize(-viewPosition)));
        gl_FragColor=vec4(artColor,pow(facing,2.4)*strength);
        #include <colorspace_fragment>
      }`
  });
  function batch(name,geometry,material,items,radius,isJoint){
    const mesh=new THREE.InstancedMesh(geometry,material,items.length);mesh.name=name;
    const white=new THREE.Color('#ffffff');
    items.forEach((item,i)=>{
      if(isJoint){dummy.position.copy(item.p);dummy.quaternion.identity();dummy.scale.setScalar(radius*item.scale);}
      else{dummy.position.copy(item.a).lerp(item.b,.5);dummy.quaternion.setFromUnitVectors(up,direction.copy(item.b).sub(item.a).normalize());dummy.scale.set(radius*item.scale,item.a.distanceTo(item.b),radius*item.scale);}
      dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
      const color=item.color.clone();if(material===coreMaterial)color.lerp(white,.14).multiplyScalar(1.45);
      mesh.setColorAt(i,color);
    });
    if(items.length){mesh.computeBoundingSphere();root.add(mesh);}
    return mesh;
  }
  const coreTubes=batch('neon-art-tubes',tubeGeometry,coreMaterial,segments,.065,false);
  const coreJoints=batch('neon-art-rounded-joins',jointGeometry,coreMaterial,joints,.065,true);
  const glowTubes=batch('neon-art-soft-glow',tubeGeometry,haloMaterial,segments,.22,false);
  const glowJoints=batch('neon-art-glow-joins',jointGeometry,haloMaterial,haloJoints,.22,true);
  const batches=[coreTubes,coreJoints,glowTubes,glowJoints];
  let enabled=false,disposed=false,high=true,fade=0;
  function applyLight(t=0){
    const pulse=.975+.025*Math.sin(t*.38);
    coreMaterial.opacity=fade*pulse;haloMaterial.uniforms.strength.value=fade*.19*pulse;
    supportMaterial.opacity=fade;
  }
  return {
    root,collisionRoots:posts.length?[supports]:[],
    setEnabled(value,{immediate=false}={}){
      if(disposed)return;const next=!!value;
      if(next!==enabled)fade=next&&immediate?1:0;
      else if(next&&immediate)fade=1;
      enabled=next;root.visible=enabled;applyLight();
    },
    setQuality(value){if(disposed)return;high=!!value;glowTubes.visible=glowJoints.visible=high;},
    update(t,dt){if(disposed||!enabled)return;fade=Math.min(1,fade+Math.max(0,dt)*.5);applyLight(t);},
    inspect(){return {enabled,disposed,high,fade,artworks:artworks.map(a=>({...a})),posts:posts.map(p=>({...p})),
      segments:segments.length,joints:joints.length,haloJoints:haloJoints.length,drawCalls:artworks.length?(high?5:3):0,skipped:[...skipped],
      collision:'Only visible steel supports are solid; neon contours are non-solid light.',audit:layout?.audit};},
    dispose(){
      if(disposed)return;disposed=true;enabled=false;root.visible=false;root.removeFromParent();
      for(const mesh of batches)mesh.dispose();
      for(const geometry of [tubeGeometry,jointGeometry,supportGeometry])geometry.dispose();
      for(const material of [coreMaterial,haloMaterial,supportMaterial])material.dispose();
      root.clear();
    }
  };
}
