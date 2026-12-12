import {THREE,box,cylinder,group,label,star} from './kit.js';

// Owns freestanding district/route sign geometry. Keep both text faces outside
// the full pole radius at the board height; callers only select position/style.
// Wall-mounted shop signs remain the responsibility of store-signs.js.
export function createWayfindingSign(parent,text,x,z,{size,bg,poleColor,poleTop,poleBottom,starRadius,starColor,starGlow}){
 const g=group(parent,x,0,z);g.name='wayfinding-sign';
 const height=5,y=4;
 cylinder(g,poleTop,poleBottom,height,poleColor,0,height/2,0,8);
 // The tapered pole is widest at one of the board's two vertical edges.
 const radiusAt=h=>poleBottom+(poleTop-poleBottom)*h/height;
 const radius=Math.max(radiusAt(y-size/2),radiusAt(y+size/2));
 const halfDepth=radius+.025;
 // Real backing encloses the pole, so it cannot show through either side.
 box(g,size*4,size,halfDepth*2,bg,0,y,0);
 const face=label(g,text,0,y,halfDepth+.008,{size,bg});
 face.material.side=THREE.FrontSide;
 // Reuse the geometry, material and live language texture; rotate the rear
 // face so the text reads normally from the opposite direction as well.
 const rear=face.clone();rear.position.z=-face.position.z;rear.rotation.y=Math.PI;g.add(rear);
 star(g,starRadius,starColor,0,5.7,0,starGlow);
 return g;
}
