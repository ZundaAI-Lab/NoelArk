import {THREE,box,sphere,torus,mergeStatic} from './kit.js';

/** A left-hinged door. Positive/negative rotation.y can be animated by its owner.
 * Geometry is merged before the hinge receives any placement or parent transform:
 * a later world-wide merge therefore leaves the three local meshes untouched. */
export function createDoor(parent,localZ,color='#5c6874'){
 const hinge=new THREE.Group();
 hinge.name='opening-shop-door';
 const width=2.4,height=4.15,center=width/2,gold='#dca858',glass='#83c8d2';
 box(hinge,width,height,.18,color,center,height/2+.16,0);
 // Recessed wood panels and raised brass borders remain legible when the door swings.
 for(const x of [.64,1.76]){
  box(hinge,.88,1.18,.08,color,x,.94,.125);
  for(const side of [-1,1])box(hinge,.045,1.18,.045,gold,x+side*.44,.94,.18);
  for(const y of [.35,1.53])box(hinge,.9,.045,.045,gold,x,y,.18);
 }
 box(hinge,1.88,1.52,.06,glass,center,3.18,.125,.22);
 for(const x of [.24,2.16])box(hinge,.08,1.64,.08,gold,x,3.18,.2);
 for(const y of [2.39,3.97])box(hinge,1.98,.08,.08,gold,center,y,.2);
 box(hinge,.065,1.55,.08,gold,center,3.18,.2);
 box(hinge,1.9,.065,.08,gold,center,3.18,.2);
 box(hinge,2.22,.08,.08,gold,center,2.04,.2);
 box(hinge,.14,.42,.14,gold,2.08,1.9,.23);
 sphere(hinge,.105,gold,2.08,1.9,.34);
 // Small festive wreath, modeled with the same three materials as the leaf.
 torus(hinge,.34,.075,color,center,2.19,.27);
 for(let i=0;i<6;i++){const a=i*Math.PI/3;sphere(hinge,.055,gold,center+Math.cos(a)*.34,2.19+Math.sin(a)*.34,.32)}
 const bowLeft=box(hinge,.21,.13,.07,gold,center-.09,1.85,.32);bowLeft.rotation.z=-.3;
 const bowRight=box(hinge,.21,.13,.07,gold,center+.09,1.85,.32);bowRight.rotation.z=.3;
 mergeStatic(hinge);
 hinge.userData.dynamic=true;
 hinge.userData.doorWidth=width;
 hinge.userData.closedRotation=0;
 hinge.userData.openRotation=-Math.PI*.52;
 hinge.position.set(-width/2,0,localZ);
 parent.add(hinge);
 return hinge;
}
