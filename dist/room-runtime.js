import {THREE,group,label,star,mergeStatic} from './kit.js';
import {describeExhibit,exhibitName} from './exhibit-stories.js';
function informationMaterial(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const q=canvas.getContext('2d');
 q.beginPath();q.arc(64,64,54,0,Math.PI*2);q.fillStyle='rgba(20,29,31,.25)';q.fill();q.strokeStyle='#9c998c';q.lineWidth=3;q.stroke();
 q.fillStyle='#bcb7a8';q.beginPath();q.arc(64,40,6,0,Math.PI*2);q.fill();q.fillRect(59,55,10,34);q.fillRect(53,85,22,5);
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
 return new THREE.SpriteMaterial({map,transparent:true,opacity:.8,depthTest:true,depthWrite:false,toneMapped:false});
}
export function createAuthoredRoom(room,building){
 const {W,D,H}=room,scene=new THREE.Scene();scene.background=new THREE.Color(room.background||'#152530');const root=group(scene);root.name='interior-'+building.id;
 const colliders=[],interactions=[],animated=[];
 const ctx={root,building,W,D,H,colliders,interactions,animated,solid(x,z,r){colliders.push({x,z,r});},station(name,description,x,z,game=false){interactions.push({id:building.id+'-station-'+interactions.length,name:game?name:exhibitName(room.id,name),description:game?description:describeExhibit(room.id,name,description),x,z,...(game?{experience:room.experience.id}:{})});}};
 room.build(ctx);
 let infoMaterial,infoGeometry;
 for(const item of interactions){
  if(!item.experience){
   infoMaterial??=informationMaterial();const marker=new THREE.Sprite(infoMaterial);infoGeometry??=marker.geometry.clone();marker.geometry=infoGeometry;marker.name='info-marker-'+item.id;marker.position.set(item.x,3.6,item.z);marker.scale.set(.34,.34,1);root.add(marker);continue;
  }
  const marker=star(root,.6,'#ffe3a0',item.x,3.6,item.z,1.4);marker.name='game-marker-'+item.id;marker.userData.dynamic=true;animated.push(t=>{marker.rotation.y=t*.65;marker.position.y=3.6+Math.sin(t*1.5+item.x)*.2;});
 }
 const exit=label(root,'EXIT',0,4.9,D/2-.35,{size:.65,bg:'#24483e'});exit.rotation.y=Math.PI;
 scene.add(new THREE.HemisphereLight(room.sky||'#e4ebec',room.ground||'#5f6974',1.55));const key=new THREE.DirectionalLight(room.light||'#ffe0b2',1.0);key.position.set(-W*.25,H*.78,D*.25);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-W,right:W,top:D,bottom:-D,near:.1,far:150});key.shadow.bias=-.0003;key.shadow.normalBias=.025;scene.add(key);const fill=new THREE.PointLight(room.fill||'#ffd7a6',46,Math.max(W,D)*1.5,1.4);fill.position.set(0,H*.72,0);scene.add(fill);
 const original=new Set();scene.traverse(o=>{if(o.geometry)original.add(o.geometry)});mergeStatic(scene);scene.traverse(o=>{if(o.isMesh&&!o.material?.transparent&&!o.material?.map){o.castShadow=true;o.receiveShadow=true;}});const geometries=new Set(),ownedMaterials=new Set(),textures=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of o.material?(Array.isArray(o.material)?o.material:[o.material]):[]){if(m.map||m.userData.interiorOwned)ownedMaterials.add(m);if(m.map)textures.add(m.map);}});for(const g of original)if(!geometries.has(g))g.dispose();let disposed=false;
 return{scene,theme:room.id,title:room.title,description:room.description,signature:room.signature,spawn:{x:0,z:D/2-3,yaw:0},bounds:{halfWidth:W/2-.55,halfDepth:D/2-.45},exit:{x:0,z:D/2-.8},colliders,interactions,update(t,dt){if(disposed)return;for(const fn of animated){if(typeof fn==='function')fn(t,dt);else if(fn?.update)fn.update(t,dt);}},dispose(){if(disposed)return;disposed=true;for(const g of geometries)g.dispose();for(const t of textures)t.dispose();for(const m of ownedMaterials)m.dispose();key.shadow.map?.dispose();key.shadow.mapPass?.dispose();animated.length=0;scene.clear();}};
}
