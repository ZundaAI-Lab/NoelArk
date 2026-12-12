import {THREE} from './kit.js';

const TAU=Math.PI*2;
const COLORS={west:'#ffd69a',east:'#a8efdc',north:'#d5c4ff',south:'#f6b5c4',tree:'#ffe8b1'};
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};

export function createMilestoneFestival(scene,{park}={}){
  const root=new THREE.Group();root.name='Holy Night — the connected city lights';root.userData.dynamic=true;root.visible=false;scene.add(root);
  const nodes=[],nodeMap=new Map(),links=[],wires=[],poles=[],motifRods=[],bulbs=[],coronaRods=[];
  const v=new THREE.Vector3(),aV=new THREE.Vector3(),bV=new THREE.Vector3(),up=new THREE.Vector3(0,1,0),dummy=new THREE.Object3D(),color=new THREE.Color();
  const node=a=>{const key=[a[0],a[2]].map(v=>v.toFixed(3)).join(',');if(nodeMap.has(key))return nodeMap.get(key);const n={id:nodes.length,p:new THREE.Vector3(...a.slice(0,3)),type:a[3],base:a[4],distance:Infinity};nodes.push(n);nodeMap.set(key,n);return n;};
  const ring=LAYOUT.ring.map(node),chains=Object.fromEntries(Object.entries(LAYOUT.chains).map(([id,as])=>[id,as.map(node)]));
  const link=(a,b,theme,kind='street')=>{const length=a.p.distanceTo(b.p);links.push({a,b,theme,kind,length,sag:kind==='tree'?0:Math.min(2.3,Math.hypot(b.p.x-a.p.x,b.p.z-a.p.z)*.045)});};
  for(let i=0;i<ring.length;i++){const q=ring[i].p,theme=Math.abs(q.x)>Math.abs(q.z)?(q.x>0?'east':'west'):(q.z>0?'south':'north');link(ring[i],ring[(i+1)%ring.length],theme);}
  for(const[id,as]of Object.entries(chains))for(let i=1;i<as.length;i++)link(as[i-1],as[i],id);
  // A small festoon under the lowest bough catches the four district threads.
  const tree=[];for(let i=0;i<4;i++){const a=i*Math.PI/2;tree.push(node([Math.sin(a)*51,29,Math.cos(a)*51,'tree',29]));}
  for(let i=0;i<4;i++){let previous=tree[i];for(let j=1;j<=8;j++){const a=(i+j/8)*Math.PI/2,next=j===8?tree[(i+1)%4]:node([Math.sin(a)*51,29,Math.cos(a)*51,'bough',29]);link(previous,next,'tree','tree');previous=next;}if(i!==1)link(ring[[0,7,17,26][i]],tree[i],'tree');}
  const crown=node([0,121,0,'crown',121]);
  for(let side=0;side<4;side++){
    let previous=tree[side];
    for(let i=1;i<=30;i++){
      const u=i/30,r=51*(1-u),a=side*Math.PI/2+Math.sin(u*Math.PI)*.22,y=29+92*u;
      const next=i===30?crown:node([Math.sin(a)*r,y,Math.cos(a)*r,'bough',y]);link(previous,next,'tree','tree');previous=next;
    }
  }
  crown.distance=0;const remaining=new Set(nodes);
  while(remaining.size){let n=null;for(const p of remaining)if(!n||p.distance<n.distance)n=p;remaining.delete(n);for(const e of links){const other=e.a===n?e.b:e.b===n?e.a:null;if(other)other.distance=Math.min(other.distance,n.distance+e.length);}}
  function rod(list,a,b,r,c){list.push({a:a.clone(),b:b.clone(),r,c});}
  for(const n of nodes){
    if(n.type!=='lamp'&&n.type!=='roof')continue;
    rod(poles,new THREE.Vector3(n.p.x,n.base-.15,n.p.z),n.p,.075,'#bca06d');
    rod(poles,new THREE.Vector3(n.p.x,n.base-.15,n.p.z),new THREE.Vector3(n.p.x,n.base+.25,n.p.z),.19,'#a98a59');
    for(const side of [-1,1])rod(poles,new THREE.Vector3(n.p.x+side*.38,n.p.y-.65,n.p.z),new THREE.Vector3(n.p.x,n.p.y-.1,n.p.z),.035,'#d3b47a');
    bulbs.push({p:n.p.clone().add(new THREE.Vector3(0,.16,0)),r:.19,c:new THREE.Color('#ffe8b1'),distance:n.distance,detail:false});
  }
  function point(e,u,target){return target.copy(e.a.p).lerp(e.b.p,u).addScaledVector(up,-Math.sin(u*Math.PI)*e.sag);}
  function motif(center,type,scale=1,angle=0){
    const cv=(x,y,z=0)=>new THREE.Vector3(center.x+Math.cos(angle)*x,center.y+y,center.z-Math.sin(angle)*x+z);
    const draw=(points,c=COLORS[type],radius=.035)=>{for(let i=1;i<points.length;i++)rod(motifRods,cv(...points[i-1]),cv(...points[i]),radius,c);};
    const s=scale;
    if(type==='north'){
      const ps=[];for(let i=0;i<=10;i++){const a=i*Math.PI/5+Math.PI/2,r=(i%2?.42:1)*s;ps.push([Math.cos(a)*r,Math.sin(a)*r]);}draw(ps);
      draw([[-s*.3,0],[s*.3,0]],'#ffe9be',.025);draw([[0,-s*.3],[0,s*.3]],'#ffe9be',.025);
    }else if(type==='east'){
      for(let i=0;i<6;i++){const a=i*Math.PI/3,dx=Math.cos(a),dy=Math.sin(a);draw([[0,0],[dx*s,dy*s]]);for(const side of [-1,1])draw([[dx*s*.55,dy*s*.55],[dx*s*.55+Math.cos(a+side*.9)*s*.3,dy*s*.55+Math.sin(a+side*.9)*s*.3]],'#d6f7ed',.025);}
    }else if(type==='west'){
      const ps=[];for(let i=0;i<=16;i++){const a=i/16*TAU;ps.push([Math.cos(a)*s*.76,Math.sin(a)*s*.76]);}draw(ps);
      for(let i=0;i<4;i++){const a=i*Math.PI/2,dx=Math.cos(a),dy=Math.sin(a);draw([[dx*s,dy*s],[-dy*s*.16,dx*s*.16],[-dx*s*.26,-dy*s*.26],[dy*s*.16,-dx*s*.16],[dx*s,dy*s]],'#ffe8b9');}
    }else if(type==='south'){
      for(const side of [-1,1]){const ps=[];for(let i=0;i<=10;i++){const a=i/10*TAU;ps.push([side*(.47+.46*Math.cos(a))*s,Math.sin(a)*s*.42]);}draw(ps);draw([[0,0],[side*.38*s,-.72*s],[side*.15*s,-.58*s]],'#ffdfb2');}
    }else{
      for(let petal=0;petal<6;petal++){const a=petal/6*TAU;const ps=[];for(let i=0;i<=6;i++){const q=i/6*TAU,rad=(.52+.42*Math.cos(q))*s,tan=Math.sin(q)*s*.21;ps.push([Math.cos(a)*rad-Math.sin(a)*tan,Math.sin(a)*rad+Math.cos(a)*tan]);}draw(ps,'#ffdfae',.026);}
    }
    bulbs.push({p:center.clone(),r:.16,c:new THREE.Color(COLORS[type]||COLORS.tree),distance:Math.hypot(center.x,center.z)+100,detail:false});
  }
  let motifCount=0;
  for(let ei=0;ei<links.length;ei++){
    const e=links[ei],steps=Math.max(1,Math.ceil(e.length/4));point(e,0,aV);
    for(let j=1;j<=steps;j++){point(e,j/steps,bV);rod(wires,aV,bV,e.kind==='tree'?.032:.045,'#537266');aV.copy(bV);}
    const count=Math.max(1,Math.floor(e.length/(e.kind==='tree'?3.2:2.6)));
    for(let j=0;j<count;j++){const u=(j+.5)/count;point(e,u,v);bulbs.push({p:v.clone(),r:e.kind==='tree'?.25:.23,c:new THREE.Color(COLORS[e.theme]),distance:e.a.distance+(e.b.distance-e.a.distance)*u,detail:j%2===1});}
    if(e.kind==='street'&&e.length>16&&(ei<35?ei%4===0:ei%2===0)){
      point(e,.5,v);const hang=v.clone().addScaledVector(up,-1.15);rod(wires,v,hang,.025,'#b69c70');const theme=ei<35&&ei%3===0?'tree':e.theme;
      motif(hang,theme,e.length>30?1.2:.85,Math.atan2(e.b.p.x-e.a.p.x,e.b.p.z-e.a.p.z));motifCount++;
    }
  }
  // Crown filigree is truly three dimensional and remains legible without bloom.
  const corona=new THREE.Group();corona.position.set(0,121,0);root.add(corona);
  for(let plane=0;plane<2;plane++){
    const radius=plane?9.6:8.4;let prev=null;
    for(let i=0;i<=64;i++){const a=i/64*TAU,p=new THREE.Vector3(Math.cos(a)*radius,Math.sin(a)*radius,0);if(plane)p.applyAxisAngle(up,Math.PI/2);if(prev)rod(coronaRods,prev,p,.045,'#ffe5a5');prev=p;}
    for(let i=0;i<8;i++){const a=i*Math.PI/4+.15,r=plane?10.6:9.4,outer=r+(i%2?1.15:2.4);const p=new THREE.Vector3(Math.cos(a)*r,Math.sin(a)*r,0),q=new THREE.Vector3(Math.cos(a)*outer,Math.sin(a)*outer,0);if(plane){p.applyAxisAngle(up,Math.PI/2);q.applyAxisAngle(up,Math.PI/2);}rod(coronaRods,p,q,.065,'#fff1ca');}
  }
  const ownedMaterials=[],ownedGeometry=[],meshes=[];
  const poleMaterial=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.38,metalness:.52});
  const wireMaterial=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.72,metalness:.18});
  const ornamentMaterial=new THREE.MeshBasicMaterial({color:'#ffffff'}),bulbMaterial=new THREE.MeshBasicMaterial({color:'#ffffff'}),crownMaterial=new THREE.MeshBasicMaterial({color:'#ffffff'});
  ownedMaterials.push(poleMaterial,wireMaterial,ornamentMaterial,bulbMaterial,crownMaterial);
  function rods(items,material,parent=root){const geometry=new THREE.CylinderGeometry(1,1,1,5,1,true);ownedGeometry.push(geometry);const m=new THREE.InstancedMesh(geometry,material,items.length);items.forEach((r,i)=>{dummy.position.copy(r.a).add(r.b).multiplyScalar(.5);dummy.quaternion.setFromUnitVectors(up,v.copy(r.b).sub(r.a).normalize());dummy.scale.set(r.r,r.a.distanceTo(r.b),r.r);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);m.setColorAt(i,color.set(r.c));});m.computeBoundingSphere();m.castShadow=false;m.receiveShadow=true;parent.add(m);meshes.push(m);return m;}
  rods(poles,poleMaterial).name='festival-existing-pole-and-roof-attachments';rods(wires,wireMaterial).name='festival-connected-catenaries';rods(motifRods,ornamentMaterial).name='festival-five-district-motifs';rods(coronaRods,crownMaterial,corona).name='festival-crown-corona';
  const bulbGeometry=new THREE.IcosahedronGeometry(1,0);ownedGeometry.push(bulbGeometry);const bulbBatches=[];
  for(const detail of [false,true]){const items=bulbs.filter(b=>b.detail===detail),mesh=new THREE.InstancedMesh(bulbGeometry,bulbMaterial,items.length);mesh.name=detail?'festival-fine-lights':'festival-primary-lights';items.forEach((b,i)=>{dummy.position.copy(b.p);dummy.quaternion.identity();dummy.scale.setScalar(b.r);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,b.c);});mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);mesh.computeBoundingSphere();root.add(mesh);meshes.push(mesh);bulbBatches.push({mesh,items,detail});}
  const baseStar=park?.crown?.star?.material?.emissiveIntensity??.16,baseHalo=park?.crown?.halo?.material?.emissiveIntensity??.12;
  let enabled=false,high=true,progress=0,lastVisual=-Infinity,disposed=false,lastTime=0;
  function light(t){
    const entry=smooth(progress),pulse=.96+.04*Math.sin(t*.095);
    for(const batch of bulbBatches){batch.mesh.visible=high||!batch.detail;for(let i=0;i<batch.items.length;i++){const b=batch.items[i],arrival=smooth((progress*1.23-(1-b.distance/700)*.23)),wave=.9+.1*Math.sin(t*.18+b.distance*.025);color.copy(b.c).multiplyScalar((.08+1.35*arrival)*wave);batch.mesh.setColorAt(i,color);}batch.mesh.instanceColor.needsUpdate=true;}
    ornamentMaterial.color.setScalar(.12+entry*1.32);crownMaterial.color.setScalar(.12+entry*1.7*pulse);corona.scale.setScalar(.8+.2*entry);
    if(park?.crown){park.crown.star.material.emissiveIntensity=baseStar+entry*(2.25*pulse-baseStar);park.crown.halo.material.emissiveIntensity=baseHalo+entry*(1.2-baseHalo);}
  }
  function restoreCrown(){if(park?.crown){park.crown.star.material.emissiveIntensity=baseStar;park.crown.halo.material.emissiveIntensity=baseHalo;}}
  function setEnabled(value,{immediate=false}={}){if(disposed)return;value=!!value;if(value===enabled){if(value&&immediate){progress=1;light(lastTime);}return;}enabled=value;root.visible=value;if(value){progress=immediate?1:0;lastVisual=-Infinity;light(lastTime);}else{progress=0;restoreCrown();}}
  function setQuality(value){high=!!value;for(const batch of bulbBatches)batch.mesh.visible=high||!batch.detail;}
  function update(t,dt,context={}){if(!enabled||disposed||!Number.isFinite(t))return;lastTime=t;progress=Math.min(1,progress+Math.max(0,Math.min(.1,dt||0))/12);if(context.outdoors===false)return;if(t-lastVisual>=(high?1/30:1/15)||t<lastVisual||progress<1){lastVisual=t;light(t);corona.rotation.y=Math.sin(t*.025)*.13;}}
  function inspect(){return {enabled,high,progress,connected:nodes.every(n=>Number.isFinite(n.distance)),nodeCount:nodes.length,linkCount:links.length,districts:Object.keys(chains),motifFamilies:['brass compass','ice crystal','academy star','theatre ribbon','winter rosette'],motifCount,bulbs:bulbs.length,drawCalls:meshes.length-(high?0:1),triangles:meshes.reduce((n,m)=>n+((m.geometry.index?.count??m.geometry.attributes.position.count)/3)*m.count*(m.visible?1:0),0),newLights:0,starIntensity:park?.crown?.star.material.emissiveIntensity??null,anchors:nodes.filter(n=>n.type==='lamp'||n.type==='roof').map(n=>({type:n.type,position:n.p.toArray(),base:n.base})),links:links.filter(e=>e.kind==='street').map(e=>({a:e.a.p.toArray(),b:e.b.p.toArray(),sag:e.sag,theme:e.theme}))};}
  function dispose(){if(disposed)return;setEnabled(false);disposed=true;root.removeFromParent();for(const m of meshes)m.dispose();for(const g of ownedGeometry)g.dispose();for(const m of ownedMaterials)m.dispose();}
  return {root,setEnabled,setQuality,update,inspect,dispose};
}

// Surveyed attachment points: existing lamppost shafts and six actual roof surfaces.
// The eastern link bends around the glass conservatory rather than cutting through it.
const LAYOUT={"ring":[[0,12.8,77,"lamp",6.62],[14.29837,12.8,78.79052,"lamp",7.12],[28.91238,12.8,77.03675,"lamp",7.62],[42.56754,12.8,71.24606,"lamp",6.62],[53.95587,12.8,61.75746,"lamp",7.12],[62.23637,12.8,49.63185,"lamp",7.62],[67.33224,12.8,36.23302,"lamp",6.62],[51,29,0,"tree",29],[70.8359,12.8,9.59537,"lamp",7.62],[70.98275,12.8,-3.18784,"lamp",6.62],[70.49607,12.8,-16.09027,"lamp",7.12],[68.86505,12.8,-29.43433,"lamp",7.62],[65.15625,12.8,-43.00927,"lamp",6.62],[58.50853,12.8,-55.93989,"lamp",7.12],[48.61357,12.8,-66.91083,"lamp",7.62],[35.94708,12.8,-74.64488,"lamp",6.62],[21.63858,12.8,-78.40562,"lamp",7.12],[7.04531,12.8,-78.27982,"lamp",7.62],[-6.75914,12.8,-75.10023,"lamp",6.62],[-19.3311,12.8,-70.04466,"lamp",7.12],[-30.87102,12.8,-64.10432,"lamp",7.62],[-41.90536,12.8,-57.67778,"lamp",6.62],[-52.80188,12.8,-50.48376,"lamp",7.12],[-63.36803,12.8,-41.82887,"lamp",7.62],[-72.74223,12.8,-31.09152,"lamp",6.62],[-79.64283,12.8,-18.17796,"lamp",7.12],[-82.86218,12.8,-3.72134,"lamp",7.62],[-81.77037,12.8,11.07655,"lamp",6.62],[-76.58545,12.8,24.88412,"lamp",7.12],[-68.27947,12.8,36.74275,"lamp",7.62],[-58.16568,12.8,46.38558,"lamp",6.62],[-47.36669,12.8,54.21554,"lamp",7.12],[-36.41895,12.8,60.95505,"lamp",7.62],[-25.19935,12.8,67.14342,"lamp",6.62],[-13.19939,12.8,72.73464,"lamp",7.12]],"chains":{"west":[[-279.27208,12.5,12.72792,"lamp",6.82],[-248.87546,12.5,18.30668,"lamp",6.62],[-223.28467,12.5,20.85751,"lamp",6.62],[-198.17561,12.5,36.26772,"lamp",6.62],[-190.51695,12.5,57.73828,"lamp",6.62],[-139,20.33,59,"roof",17.33],[-105,24.375,27,"roof",21.375],[-76.58545,12.8,24.88412,"lamp",7.12]],"east":[[299.2705,12.5,-29.02945,"lamp",6.82],[265.16876,12.5,-37.40732,"lamp",6.82],[263.105,12.5,-18.43555,"lamp",6.62],[241.35666,12.5,11.35957,"lamp",6.62],[218.06549,12.5,11.08117,"lamp",6.62],[194.89266,12.5,19.08834,"lamp",6.62],[145,20.2175,28,"roof",17.2175],[80,25.08,26,"roof",22.08],[51,29,0,"tree",29]],"north":[[-9.42776,12.5,-290.97196,"lamp",6.82],[-29.60327,12.5,-266.34199,"lamp",6.62],[-13.04848,12.5,-241.41084,"lamp",6.62],[-17.83811,12.5,-216.72854,"lamp",6.62],[2.82308,12.5,-203.97887,"lamp",6.62],[-10,29.28,-178,"roof",24.28],[-22,27.90307,-111,"roof",24.90307],[7.04531,12.8,-78.27982,"lamp",7.62]],"south":[[46.93316,12.5,283.38882,"lamp",6.82],[29.57498,12.5,270.04326,"lamp",6.62],[9.67524,12.5,249.93982,"lamp",6.62],[13.79788,12.5,227.08273,"lamp",6.62],[8.33507,12.5,193.3337,"lamp",6.62],[10.79149,12.5,170,"lamp",6.42],[9.77647,15,148,"lamp",6.42],[9.39456,15,126,"lamp",6.42],[-10.72744,12.5,104,"lamp",6.42],[-10,12.5,82,"lamp",6.42],[0,12.8,77,"lamp",6.62]]}};
