import {box,group,label} from './kit.js';

// Set the shop name from the real portal plane, never from the nominal building
// depth. A few low eaves or facade decorations need slightly longer brackets.
const PROJECTIONS={fold:.5,arcade:.5,nest:.5,sewing:.5,telescope:.5,pagoda:.65,waffle:.5,paddle:.5};

export function createStoreSign(parent,name,{doorZ,size,color,type}){
 const projection=PROJECTIONS[type]??.35,y=6.2,z=doorZ+projection,width=size*4;
 const mounting=group(parent);mounting.name='shop-sign-mount';
 box(mounting,width+.08,size+.08,.12,color,0,y,z-.09);
 // Two slim fittings rise from the fixed lintel. Everything remains above the
 // doorway and the visit badge, with no posts extending into the walking area.
 const lower=y-size/2+.08,base=4.65,back=doorZ-.12,front=z-.1;
 for(const x of [-1.15,1.15]){
  box(mounting,.09,lower-base,.09,'#a58a59',x,(base+lower)/2,back);
  box(mounting,.09,.09,front-back,'#a58a59',x,lower,(back+front)/2);
 }
 const sign=label(parent,name,0,y,z,{size,bg:color});sign.name='shop-name-sign';
 sign.userData.storeSign={doorZ,projection,width,height:size};
 return sign;
}
