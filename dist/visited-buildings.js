import {THREE} from './kit.js';

export function createRewardedBuildings(buildings,gifts){
 const markers=new Map();
 const backing=new THREE.CircleGeometry(.25,24);
 const backingMaterial=new THREE.MeshBasicMaterial({color:'#143c38',transparent:true,opacity:.9});
 const shape=new THREE.Shape();
 shape.moveTo(-.17,.005);shape.lineTo(-.115,.06);shape.lineTo(-.035,-.025);
 shape.lineTo(.14,.155);shape.lineTo(.195,.10);shape.lineTo(-.035,-.135);shape.closePath();
 const checkGeometry=new THREE.ShapeGeometry(shape),checkMaterial=new THREE.MeshBasicMaterial({color:'#a9efd4'});
 for(const b of buildings){
  const marker=new THREE.Group();marker.name=`gift-${b.id}`;marker.userData.dynamic=true;
  marker.position.set(1.67,4.34,b.entrance.localZ+.25);
  marker.visible=gifts.hasBuilding(b.id);
  marker.add(new THREE.Mesh(backing,backingMaterial));
  const check=new THREE.Mesh(checkGeometry,checkMaterial);check.position.z=.012;marker.add(check);
  // Attach to the fixed facade, so the badge does not swing with the door.
  b.entrance.hinge.parent.add(marker);markers.set(b.id,marker);
 }
 return{markers,sync(){for(const[id,marker]of markers)marker.visible=gifts.hasBuilding(id);}};
}
