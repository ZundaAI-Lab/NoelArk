import {t,onLanguageChange} from './i18n.js';
import * as THREE from './vendor/three.module.js';
export {THREE};
const mats=new Map();
export function mat(color,glow=0,metal=0){let key=[color,glow,metal].join(':');if(!mats.has(key))mats.set(key,new THREE.MeshStandardMaterial({color,roughness:metal?.36:.78,metalness:metal,emissive:color,emissiveIntensity:glow}));return mats.get(key)}
export function mesh(parent,geo,color,x=0,y=0,z=0,glow=0){let m=new THREE.Mesh(geo,typeof color==='object'?color:mat(color,glow));m.position.set(x,y,z);parent.add(m);return m}
export function box(p,w,h,d,c,x=0,y=0,z=0,g=0){return mesh(p,new THREE.BoxGeometry(w,h,d),c,x,y,z,g)}
export function sphere(p,r,c,x=0,y=0,z=0,g=0){return mesh(p,new THREE.SphereGeometry(r,10,7),c,x,y,z,g)}
// Close the equator in local space so its outline follows the roof's scale and tilt.
export function roofDome(parent,radius,color,x,y,z,{segments=16,rows=10,half=false,lining='#aa8972'}={}){
 const span=half?Math.PI:Math.PI*2;
 const roof=mesh(parent,new THREE.SphereGeometry(radius,segments,rows,0,span,0,Math.PI/2),color,x,y,z);
 // A little reflected light keeps the eaves readable against the night sky.
 const underside=mesh(roof,new THREE.CircleGeometry(radius,segments,0,span),lining,0,0,0,.14);
 underside.rotation.x=Math.PI/2;
 if(half){
  // A shell panel is cut along the vertical diameter as well as the equator.
  const back=mesh(roof,new THREE.CircleGeometry(radius,rows*2,0,Math.PI),roof.material);
  back.rotation.y=Math.PI;
 }
 return roof;
}
export function cylinder(p,rt,rb,h,c,x=0,y=0,z=0,n=12,g=0){return mesh(p,new THREE.CylinderGeometry(rt,rb,h,n),c,x,y,z,g)}
export function cone(p,r,h,c,x=0,y=0,z=0,n=12){return cylinder(p,0,r,h,c,x,y,z,n)}
export function torus(p,r,t,c,x=0,y=0,z=0,g=0){return mesh(p,new THREE.TorusGeometry(r,t,5,32),c,x,y,z,g)}
export function line(p,pts,c,r=.12,g=0){let curve=new THREE.CatmullRomCurve3(pts.map(v=>new THREE.Vector3(...v)));return mesh(p,new THREE.TubeGeometry(curve,Math.max(12,pts.length*4),r,5,false),c,0,0,0,g)}
export function group(p,x=0,y=0,z=0,rot=0){let a=new THREE.Group();a.position.set(x,y,z);a.rotation.y=rot;p.add(a);return a}
export function seeded(s=1){return ()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
export function label(p,text,x,y,z,{size=3,color='#fff0b5',bg='#163332'}={}){
 const c=document.createElement('canvas');c.width=512;c.height=128;const q=c.getContext('2d');
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 function redraw(){q.fillStyle=bg;q.fillRect(0,0,512,128);q.strokeStyle=color;q.lineWidth=3;q.strokeRect(7,7,498,114);q.font='bold 42px Georgia, "Yu Gothic", "Noto Sans JP", sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillStyle=color;q.fillText(t(text),256,66,480);tex.needsUpdate=true;}
 const unsubscribe=onLanguageChange(redraw);tex.addEventListener('dispose',unsubscribe);redraw();
 const m=new THREE.Mesh(new THREE.PlaneGeometry(size*4,size),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));m.userData.labelSource=text;m.position.set(x,y,z);p.add(m);return m;
}
export function star(p,r,c,x,y,z,glow=1){let sh=new THREE.Shape();for(let i=0;i<10;i++){let a=i*Math.PI/5+Math.PI/2,rr=i%2?r*.43:r;let xx=Math.cos(a)*rr,yy=Math.sin(a)*rr;i?sh.lineTo(xx,yy):sh.moveTo(xx,yy)}sh.closePath();return mesh(p,new THREE.ExtrudeGeometry(sh,{depth:r*.18,bevelEnabled:false}),c,x,y,z,glow)}
export function garland(p,a,b,c='#ffc970',sag=1.5){let pts=[];for(let i=0;i<=12;i++){let t=i/12;let v=a.map((v,j)=>v+(b[j]-v)*t);v[1]-=Math.sin(t*Math.PI)*sag;pts.push(v);sphere(p,.14,i%3===0?'#91eeeb':c,...v,2)}line(p,pts,'#2c6654',.07)}
export function pine(p,x,z,h=8,seed=0){
 const g=group(p,x,0,z);g.userData.sceneryObstacle='tree';g.userData.collisionStepHeight=0;
 cylinder(g,.25,.45,h*.45,'#624d44',0,h*.2,0,7);
 for(let i=0;i<4;i++){
  const y=h*.25+i*h*.18,r=h*.32*(1-i*.21);
  const branches=cone(g,r,h*.45,'#154b42',0,y,0,9),snow=cone(g,r*.92,h*.30,'#b6d6d9',0,y+h*.09,0,9);
  // Soft branches leave room to pass. Keep the solid trunk at its actual size.
  branches.userData.collisionScaleXZ=snow.userData.collisionScaleXZ=.3;
 }
 return g;
}
// Bake transforms into shared buffers without expanding indexed triangles.
// Preserve vertex order, UV seams and hard normals, including mixed non-indexed parts.
export function combineGeometry(parts){
 const result=new THREE.BufferGeometry();
 const vertexCount=parts.reduce((n,{geometry:g})=>n+g.attributes.position.count,0);
 const normalMatrix=new THREE.Matrix3();
 for(const key of ['position','normal','uv']){
  if(!parts.every(({geometry:g})=>g.attributes[key]))continue;
  const size=parts[0].geometry.attributes[key].itemSize;
  const values=new Float32Array(vertexCount*size);
  let offset=0;
  for(const {geometry,matrix} of parts){
   const {array}=geometry.attributes[key];
   values.set(array,offset);
   if(key!=='uv'){
    const range=new THREE.BufferAttribute(values.subarray(offset,offset+array.length),size);
    if(key==='position')range.applyMatrix4(matrix);
    else range.applyNormalMatrix(normalMatrix.getNormalMatrix(matrix));
   }
   offset+=array.length;
  }
  result.setAttribute(key,new THREE.BufferAttribute(values,size));
 }
 if(parts.some(({geometry:g})=>g.index)){
  const length=parts.reduce((n,{geometry:g})=>n+(g.index?.count??g.attributes.position.count),0);
  const indices=vertexCount>65535?new Uint32Array(length):new Uint16Array(length);
  let base=0,offset=0;
  for(const {geometry:g} of parts){
   const count=g.attributes.position.count;
   if(g.index){
    for(const i of g.index.array)indices[offset++]=base+i;
   }else{
    for(let i=0;i<count;i++)indices[offset++]=base+i;
   }
   base+=count;
  }
  result.setIndex(new THREE.BufferAttribute(indices,1));
 }
 return result;
}

export function mergeStatic(root){
 root.updateMatrixWorld(true);
 const buckets=new Map(),remove=[];
 function visit(o){
  if(o.userData.dynamic)return;
  if(o.isMesh&&!o.material.map&&!o.material.transparent){
   const key=o.material.uuid+':'+o.renderOrder;
   if(!buckets.has(key))buckets.set(key,{material:o.material,renderOrder:o.renderOrder,parts:[]});
   buckets.get(key).parts.push({geometry:o.geometry,matrix:o.matrixWorld});
   remove.push(o);
  }
  for(const child of o.children)visit(child);
 }
 visit(root);
 for(const o of remove)o.removeFromParent();
 for(const {material,renderOrder,parts} of buckets.values()){
  const batch=new THREE.Mesh(combineGeometry(parts),material);
  batch.renderOrder=renderOrder;
  root.add(batch);
 }
 return {batches:buckets.size,meshes:remove.length};
}
