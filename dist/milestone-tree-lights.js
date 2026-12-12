import {THREE} from './kit.js';

const TAU=Math.PI*2;
const PALETTES={
  west:['#ffc66c','#ff936b','#ffe5a5'],
  east:['#71e9c0','#a3dcff','#ffe4a1'],
  north:['#c1a2ff','#84d8f1','#ffd080'],
  south:['#ffc571','#f59ab7','#ffe1a0']
};
const smooth=value=>{const x=Math.max(0,Math.min(1,value));return x*x*(3-2*x);};

// Capture before mergeStatic removes the pine children's world transforms.
// Height is local to the pine; the full matrix also supports rotated shop trees.
export function captureIlluminationTrees(scene){
  scene.updateMatrixWorld(true);
  const trees=[],position=new THREE.Vector3(),scale=new THREE.Vector3(),rotation=new THREE.Quaternion();
  scene.traverse(root=>{
    if(root.userData.sceneryObstacle!=='tree')return;
    const trunk=root.children[0],height=trunk?.geometry?.parameters?.height/.45;
    if(!Number.isFinite(height)||height<=0)return;
    root.matrixWorld.decompose(position,rotation,scale);
    trees.push({matrix:root.matrixWorld.clone(),height,
      position:{x:position.x,y:position.y,z:position.z},
      radius:height*.32*Math.max(Math.abs(scale.x),Math.abs(scale.z))});
  });
  return trees;
}

function starGeometry(){
  const shape=new THREE.Shape();
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5+Math.PI/2,r=i%2?.43:1;
    if(i)shape.lineTo(Math.cos(a)*r,Math.sin(a)*r);else shape.moveTo(Math.cos(a)*r,Math.sin(a)*r);
  }
  shape.closePath();
  const geometry=new THREE.ExtrudeGeometry(shape,{depth:.15,bevelEnabled:false});
  geometry.translate(0,0,-.075);return geometry;
}

// The nine-sided snow cones have flat faces, so circular strings would float
// away from their edges. Follow the polygon and hang gently between fastenings.
function rimPoint(height,tier,angle,phase,lobes,target){
  const sector=TAU/9,within=((angle%sector)+sector)%sector;
  const radius=height*.2944*(1-tier*.21)*Math.cos(Math.PI/9)/Math.cos(within-sector/2)+.045;
  const sag=Math.sin(angle*lobes*.5+phase)**2*height*.014;
  return target.set(Math.sin(angle)*radius,height*(.198+tier*.18)-sag,Math.cos(angle)*radius);
}

export function createTreeIllumination(scene,descriptors,{name='illuminated-winter-trees'}={}){
  const root=new THREE.Group();root.name=name;root.userData.dynamic=true;root.visible=false;scene.add(root);
  const core=[],detail=[],stars=[],wirePositions=[],wireColors=[],themes=new Set();
  const local=new THREE.Vector3(),point=new THREE.Vector3(),previous=new THREE.Vector3();
  const dummy=new THREE.Object3D(),matrix=new THREE.Matrix4(),color=new THREE.Color();
  let ringCount=0;
  for(const tree of descriptors){
    const h=tree.height,{x,z}=tree.position;
    const theme=Math.abs(x)>Math.abs(z)?(x<0?'west':'east'):(z<0?'north':'south');
    themes.add(theme);const palette=PALETTES[theme];
    const seed=Math.abs(Math.sin(x*12.9898+z*78.233+h*3.17)*43758.5453)%1;
    const phase=seed*TAU,lobes=seed>.5?6:9;
    for(let tier=0;tier<4;tier++){
      const radius=h*.2944*(1-tier*.21);
      const count=Math.max(12,Math.min(40,Math.round(TAU*radius/Math.max(.65,h*.065)/2)*2));
      const segments=count*2,wireColor=new THREE.Color(palette[tier%3]).multiplyScalar(.38);
      for(let j=0;j<=segments;j++){
        rimPoint(h,tier,j/segments*TAU,phase,lobes,local);point.copy(local).applyMatrix4(tree.matrix);
        if(j){wirePositions.push(previous.x,previous.y,previous.z,point.x,point.y,point.z);for(let end=0;end<2;end++)wireColors.push(wireColor.r,wireColor.g,wireColor.b);}
        previous.copy(point);
      }
      for(let j=0;j<count;j++){
        const angle=(j+.25*(tier%2))/count*TAU;
        rimPoint(h,tier,angle,phase,lobes,local);
        dummy.position.copy(local);dummy.rotation.set(0,0,0);
        const r=Math.max(.12,Math.min(.24,h*.012));dummy.scale.setScalar(r);dummy.updateMatrix();
        matrix.multiplyMatrices(tree.matrix,dummy.matrix);
        const accent=(j+tier+Math.floor(seed*3))%5===0;
        (j%2?detail:core).push({matrix:matrix.clone(),color:new THREE.Color(palette[accent?1:tier%2?2:0])});
      }
      ringCount++;
    }
    // Two intersecting stars read from every approach, including aerial views.
    const topper=Math.max(.42,Math.min(1.15,h*.049));
    for(let side=0;side<2;side++){
      dummy.position.set(0,h*1.03+topper*.78,0);dummy.rotation.set(0,phase+side*Math.PI/2,0);dummy.scale.setScalar(topper);dummy.updateMatrix();
      matrix.multiplyMatrices(tree.matrix,dummy.matrix);
      stars.push({matrix:matrix.clone(),color:new THREE.Color(palette[theme==='east'?2:0])});
    }
  }
  const bulbGeometry=new THREE.IcosahedronGeometry(1,0),topperGeometry=starGeometry();
  const coreMaterial=new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false});
  const detailMaterial=coreMaterial.clone(),starMaterial=coreMaterial.clone();
  function batch(items,geometry,material,label){
    const mesh=new THREE.InstancedMesh(geometry,material,items.length);mesh.name=label;
    items.forEach((item,i)=>{mesh.setMatrixAt(i,item.matrix);mesh.setColorAt(i,item.color);});
    mesh.computeBoundingSphere();mesh.castShadow=false;mesh.receiveShadow=false;root.add(mesh);return mesh;
  }
  const coreMesh=batch(core,bulbGeometry,coreMaterial,'tree-light-primary-bulbs');
  const detailMesh=batch(detail,bulbGeometry,detailMaterial,'tree-light-fine-bulbs');
  const starMesh=batch(stars,topperGeometry,starMaterial,'tree-light-crossed-stars');
  const wireGeometry=new THREE.BufferGeometry();
  wireGeometry.setAttribute('position',new THREE.Float32BufferAttribute(wirePositions,3));
  wireGeometry.setAttribute('color',new THREE.Float32BufferAttribute(wireColors,3));wireGeometry.computeBoundingSphere();
  const wireMaterial=new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:0,depthWrite:false});
  const wireMesh=new THREE.LineSegments(wireGeometry,wireMaterial);wireMesh.name='tree-light-scalloped-strings';root.add(wireMesh);
  let enabled=false,high=true,disposed=false,progress=0,lastTime=0;
  function apply(){
    const fade=smooth(progress);coreMaterial.opacity=detailMaterial.opacity=starMaterial.opacity=wireMaterial.opacity=fade;
    coreMaterial.color.setScalar(1.55+.06*Math.sin(lastTime*.24));
    detailMaterial.color.setScalar(1.7+.16*Math.sin(lastTime*.31+1.3));
    starMaterial.color.setScalar(1.8+.07*Math.sin(lastTime*.19+.7));
  }
  function setEnabled(value,{immediate=false}={}){
    if(disposed)return;const on=!!value;
    if(on!==enabled)progress=on&&immediate?1:0;
    else if(on&&immediate)progress=1;
    enabled=on;root.visible=on;apply();
  }
  function setQuality(value){if(disposed)return;high=!!value;detailMesh.visible=high;}
  function update(t,dt,context={}){
    if(disposed||!enabled)return;
    if(Number.isFinite(dt))progress=Math.min(1,progress+Math.max(0,dt)/4);
    if(context.outdoors===false)return;
    if(Number.isFinite(t))lastTime=t;apply();
  }
  function inspect(){return {enabled,disposed,quality:high?'high':'low',progress,
    treeCount:descriptors.length,garlandCount:ringCount,bulbs:core.length+detail.length,
    visibleBulbs:enabled?core.length+(high?detail.length:0):0,topperCount:descriptors.length,
    drawCalls:enabled&&descriptors.length?(high?4:3):0,addedLights:0,
    themes:[...themes],fadeSeconds:4};}
  function dispose(){
    if(disposed)return;disposed=true;enabled=false;root.visible=false;root.removeFromParent();
    for(const mesh of [coreMesh,detailMesh,starMesh])mesh.dispose();
    for(const geometry of [bulbGeometry,topperGeometry,wireGeometry])geometry.dispose();
    for(const material of [coreMaterial,detailMaterial,starMaterial,wireMaterial])material.dispose();root.clear();
  }
  return {root,setEnabled,setQuality,update,inspect,dispose};
}
