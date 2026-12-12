import {THREE} from './kit.js';

// Each roadside is a separate strand. Follow the road's offset curve, including
// bends, rather than cutting across the carriageway between alternating poles.
export function createMilestoneOuterLights(scene,{terrain}={}){
  const root=new THREE.Group();root.name='gift-60-outer-lamp-illuminations';
  root.userData.dynamic=true;root.visible=false;scene.add(root);
  const links=[],wires=[],bulbs=[],themes=['#ffcf8e','#c8c3ff','#abe9dc','#f1b7cc'];
  for(const {road,side,offset,anchors} of terrain?.benchLayout?.outerLampLanes||[]){
    const roadCurve=new THREE.CatmullRomCurve3(terrain.benchLayout.outerWalks[road].map(([x,z])=>new THREE.Vector3(x,0,z)));
    for(let i=1;i<anchors.length;i++){
      const from=anchors[i-1],to=anchors[i];
      const a=new THREE.Vector3(...from.position),b=new THREE.Vector3(...to.position);
      const length=a.distanceTo(b),sag=Math.min(.75,length*.02);
      const path=new THREE.Curve();
      path.getPoint=u=>{
        if(u===0)return a.clone();if(u===1)return b.clone();
        const t=from.t+(to.t-from.t)*u,p=roadCurve.getPoint(t),tangent=roadCurve.getTangent(t);
        return new THREE.Vector3(p.x-tangent.z*offset*side,a.y+(b.y-a.y)*u-Math.sin(Math.PI*u)*sag,p.z+tangent.x*offset*side);
      };
      const arcLength=path.getLength(),segments=Math.ceil(arcLength/1.5);
      const points=Array.from({length:segments+1},(_,j)=>path.getPointAt(j/segments));
      links.push({road,side,a:a.toArray(),b:b.toArray(),sag,points:points.map(p=>p.toArray())});
      for(let j=0;j<segments;j++)wires.push([points[j],points[j+1]]);
      const count=Math.ceil(arcLength/1.35);
      for(let j=1;j<count;j++)bulbs.push({p:path.getPointAt(j/count),color:j%3===0?themes[road%4]:'#ffe0ab'});
    }
  }
  const wireMaterial=new THREE.MeshStandardMaterial({color:'#355950',roughness:.75});
  const bulbMaterial=new THREE.MeshBasicMaterial({color:'#ffffff',toneMapped:false,transparent:true,opacity:0});
  const wireGeometry=new THREE.CylinderGeometry(.035,.035,1,5,1,true),bulbGeometry=new THREE.SphereGeometry(.15,8,6);
  const cable=new THREE.InstancedMesh(wireGeometry,wireMaterial,wires.length),lamps=new THREE.InstancedMesh(bulbGeometry,bulbMaterial,bulbs.length);
  cable.name='outer-lamp-cables';lamps.name='outer-lamp-bulbs';
  const dummy=new THREE.Object3D(),up=new THREE.Vector3(0,1,0),direction=new THREE.Vector3();
  wires.forEach(([a,b],i)=>{dummy.position.copy(a).lerp(b,.5);dummy.quaternion.setFromUnitVectors(up,direction.copy(b).sub(a).normalize());dummy.scale.set(1,a.distanceTo(b),1);dummy.updateMatrix();cable.setMatrixAt(i,dummy.matrix);});
  dummy.quaternion.identity();dummy.scale.setScalar(1);
  bulbs.forEach(({p,color},i)=>{dummy.position.copy(p);dummy.updateMatrix();lamps.setMatrixAt(i,dummy.matrix);lamps.setColorAt(i,new THREE.Color(color));});
  cable.computeBoundingSphere();lamps.computeBoundingSphere();root.add(cable,lamps);
  let enabled=false,disposed=false,fade=0;
  return {
    root,
    setEnabled(value,{immediate=false}={}){if(disposed)return;enabled=!!value;root.visible=enabled;fade=enabled&&immediate?1:0;bulbMaterial.opacity=fade;},
    // Both quality modes retain the complete strand, at just two draw calls.
    setQuality(){},
    update(t,dt){if(disposed||!enabled)return;fade=Math.min(1,fade+Math.max(0,dt)*.65);bulbMaterial.opacity=fade*(.96+.04*Math.sin(t*.65));},
    inspect(){return {enabled,disposed,trees:0,links,bulbs:bulbs.length,drawCalls:2,minHeight:links.length?Math.min(...links.map(e=>Math.min(e.a[1],e.b[1])-e.sag))-.15:null};},
    dispose(){if(disposed)return;disposed=true;enabled=false;root.removeFromParent();wireGeometry.dispose();bulbGeometry.dispose();wireMaterial.dispose();bulbMaterial.dispose();cable.dispose();lamps.dispose();root.clear();}
  };
}
