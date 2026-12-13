import {t,installLanguageUI,onLanguageChange} from './i18n.js';
import {installDataReset} from './data-reset.js';
import {THREE,box,sphere,cylinder,torus,group,star,label,mergeStatic} from './kit.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {buildArchitecture} from './architecture.js';
import {buildPark} from './park.js';
import {buildCrowd} from './crowd.js';
import {buildTerrain} from './terrain.js';
import {createWaterSystem} from './water.js';
import {buildStreetLife} from './streetlife.js';
import {clearWaterPlacements} from './water-placement.js';
import {buildExpansion} from './expansion.js';
import {createInterior,describeInterior} from './interiors.js';
import {buildVehicles} from './vehicles.js';
import {createVehicleWorldCollision,combineVehicleWorldCollisions} from './vehicle-world-collision.js';
import {buildSnowSculptures} from './snow-sculptures.js';
import {buildBenches} from './benches.js';
import {createRewardedBuildings} from './visited-buildings.js';
import {createGifts,GIFT_STORAGE_KEY} from './gifts.js';
import {createGiftMilestones} from './gift-milestones.js';
import {installGiftMilestoneDialog} from './gift-milestone-dialog.js';
import {prepareIlluminationTrees} from './milestone-trees.js';
import {prepareNeonArtLayout} from './neon-art-layout.js';
import {createBoundaryVeil} from './boundary-veil.js';
import {createVehicleCamera} from './vehicle-camera.js';
import {resolveSceneryPosition,moveThroughScenery,findFreeSceneryPosition} from './scenery-motion.js';
import {createExperiences} from './experiences.js';
import {ROOMS} from './room-registry.js';
installLanguageUI();
const CITY_RADIUS=440, MAP_SCALE=.43;
import {createArcade,GAMES} from './games.js';
import {createAudio} from './audio.js';
const $=s=>document.querySelector(s), scene=new THREE.Scene();
scene.background=new THREE.Color('#10283c');scene.fog=new THREE.FogExp2('#163244',.0012);
const camera=new THREE.PerspectiveCamera(57,innerWidth/innerHeight,.12,1800);
// Keep centimetre-scale separation at the distant foothills and in aerial views.
// World-space ShaderMaterials must use the same logdepthbuf chunks as standard materials.
const renderer=new THREE.WebGLRenderer({antialias:true,logarithmicDepthBuffer:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.info.autoReset=false;$('#world').appendChild(renderer.domElement);
// Keep the directional sky fill and shadows independent of decorative sky objects.
scene.add(new THREE.HemisphereLight('#c0e7ff','#26394b',1.1));const skyLight=new THREE.DirectionalLight('#bedbff',1.7);skyLight.position.set(-220,520,260);skyLight.castShadow=true;skyLight.shadow.mapSize.set(4096,4096);Object.assign(skyLight.shadow.camera,{left:-470,right:470,top:470,bottom:-470,near:10,far:1400});skyLight.shadow.bias=-.00015;skyLight.shadow.normalBias=.45;scene.add(skyLight);const warm=new THREE.DirectionalLight('#ffca9a',.8);warm.position.set(60,50,140);scene.add(warm);const fill=new THREE.PointLight('#ffc18a',300,100,1.4);fill.position.set(0,20,0);scene.add(fill);
const terrain=buildTerrain(scene),architecture=buildArchitecture(scene),park=buildPark(scene),crowd=buildCrowd(scene,terrain),streetlife=buildStreetLife(scene),expansion=buildExpansion(scene);
terrain.addOuterHills([...architecture.buildings,...expansion.buildings]);
// Remove water-bound props before capturing colliders or batching their geometry.
clearWaterPlacements(scene,terrain,streetlife);
const water=createWaterSystem(terrain.waterSurfaces);
// Game directory names and goals are owned by GAMES; rides keep their own descriptions.
const facilities=[
 {id:'catch',name:GAMES.catch.title,area:'ギフト坂',x:-58,z:39,icon:'◇',description:GAMES.catch.goal},
 {id:'memory',name:GAMES.memory.title,area:'ガラス庭園',x:81,z:42,icon:'✧',description:GAMES.memory.goal},
 {id:'bells',name:GAMES.bells.title,area:'鐘の広場',x:-15,z:73,icon:'♫',description:GAMES.bells.goal},
 {id:'rings',name:GAMES.rings.title,area:'星樹の遊園地',x:-28,z:28,icon:'◎',description:GAMES.rings.goal},
 {id:'snow',name:GAMES.snow.title,area:'星樹の遊園地',x:28,z:28,icon:'❄',description:GAMES.snow.goal},
 {id:'sweets',name:GAMES.sweets.title,area:'菓子職人通り',x:76,z:-65,icon:'♧',description:GAMES.sweets.goal},
 ...park.rides.map(r=>({...r,area:'星樹の遊園地',icon:r.id==='wheel'?'☼':r.id==='carousel'?'♞':'☆',description:r.id==='wheel'?'空から眺める冬の街':r.id==='carousel'?'月鹿とまわる光の輪':'枝の間を抜ける星空の冒険'}))
];
const markers=[];for(const f of facilities){let g=group(scene,f.x,0,f.z);cylinder(g,1.1,1.35,.12,'#d6b37f',0,.16,0,24,.3);let ring=torus(g,1.55,.065,'#f5d39b',0,.24,0,1);ring.rotation.x=Math.PI/2;let s=star(g,.6,'#ffe3a0',0,3.6,0,1.4);s.userData.dynamic=true;markers.push(s);label(g,f.id.toUpperCase(),0,2.25,0,{size:.48,bg:'#123e43'});}
// Capture the authored surfaces before render batching removes their transforms.
// Reuse the same lamp colliders for riders and pedestrians.
const isLamp=o=>o.userData.sceneryObstacle==='lamp';
const lampCollision=createVehicleWorldCollision(terrain.sceneryRoots.filter(isLamp));
const cityCollision=createVehicleWorldCollision([architecture.root,expansion.root,streetlife.root,park.root,...terrain.sceneryRoots.filter(o=>!isLamp(o))]);
const staticCollision=combineVehicleWorldCollisions([cityCollision,lampCollision]);
const seating=buildBenches(scene,{terrain,buildings:[...architecture.buildings,...expansion.buildings],collision:staticCollision});
const sceneryRoots=[];scene.traverse(o=>{if(o.userData.sceneryObstacle&&!isLamp(o))sceneryRoots.push(o);});
let sceneryCollision=combineVehicleWorldCollisions([createVehicleWorldCollision(sceneryRoots),lampCollision]);
const seatCollision=createVehicleWorldCollision(seating.roots);
let worldCollision=combineVehicleWorldCollisions([staticCollision,seatCollision]);
prepareIlluminationTrees(scene,{terrain,buildings:[...architecture.buildings,...expansion.buildings],collision:worldCollision});
prepareNeonArtLayout(scene,{terrain,buildings:[...architecture.buildings,...expansion.buildings],collision:worldCollision});
const snowSculptures=buildSnowSculptures(scene,{terrain,buildings:[...architecture.buildings,...expansion.buildings],collision:worldCollision});
const snowSculptureCollision=createVehicleWorldCollision(snowSculptures.roots);
sceneryCollision=combineVehicleWorldCollisions([sceneryCollision,snowSculptureCollision]);
worldCollision=combineVehicleWorldCollisions([worldCollision,snowSculptureCollision]);
const merged=mergeStatic(scene);scene.traverse(o=>{if(o.isMesh&&!o.userData.water&&!o.material.map&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true}});
const boundaryVeil=createBoundaryVeil(scene,CITY_RADIUS,terrain.elevation);
const composer=new EffectComposer(renderer);
const renderPass=new RenderPass(scene,camera);
composer.addPass(renderPass);
const bloom=new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),.32,.6,1.05);
// The stock blur cuts off at one sigma, leaving a square around intense bursts.
// Fit three sigmas into each half-kernel. The shader normalizes both passes.
for(const material of bloom.separableBlurMaterials){
 const weights=material.uniforms.gaussianCoefficients.value;
 const sigma=(weights.length-.5)/3;
 for(let i=0;i<weights.length;i++)weights[i]=Math.exp(-.5*(i/sigma)**2);
}
composer.addPass(bloom);
composer.addPass(new OutputPass());
let started=false,aerial=true,yaw=0,pitch=.12,nearest=null,ride=null,toastTimer,last=performance.now(),elapsed=0,frames=0,fps=60,frameAccum=0;
const buildings=[...architecture.buildings,...expansion.buildings];
const gifts=createGifts(ROOMS);
const rewardedBuildings=createRewardedBuildings(buildings,gifts);
let interior=null,interiorBuilding=null,returnState=null,doorTransition=null,doorCooldown=0;
const player={x:0,z:145};const keys=new Set(),targetPos=new THREE.Vector3(),targetLook=new THREE.Vector3(),currentLook=new THREE.Vector3(-25,36,0);camera.position.set(150,111,224);camera.lookAt(currentLook);
const PASSPORT_STORAGE_KEY='noel-ark-passport';
// Always read the latest stamps from storage so a deletion in another tab is not undone by this tab's stale copy.
function readPassport(){let saved;try{saved=JSON.parse(localStorage.getItem(PASSPORT_STORAGE_KEY)||'[]')}catch{saved=[]}return new Set(Array.isArray(saved)?saved:[]);}
const musicSwitch=$('#sound');
const audio=createAudio(enabled=>{musicSwitch.checked=enabled;});
let stamps=readPassport();
installDataReset({onOpen:()=>keys.clear()});
const milestones=createGiftMilestones({scene,terrain,park,audio,buildings});
sceneryCollision=combineVehicleWorldCollisions([sceneryCollision,milestones.collision]);
worldCollision=combineVehicleWorldCollisions([worldCollision,milestones.collision]);
milestones.setCount(gifts.count,{immediate:true});
function toast(text){$('#toast').textContent=text;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3200)}
function refreshPassport(){$('#stamp-count').textContent=stamps.size;$('#stamp-dots').innerHTML=facilities.map(f=>`<span class="${stamps.has(f.id)?'done':''}" title="${f.name}"></span>`).join('')}
function addStamp(id){stamps=readPassport();stamps.add(id);try{localStorage.setItem(PASSPORT_STORAGE_KEY,JSON.stringify([...stamps]))}catch{}refreshPassport();}
function award(id,score){addStamp(id);audio.play('win');}
function collectGift(id,score){
 const reward=gifts.claim(id,score);
 // claim() also reloads changes made in other tabs, including deletions.
 rewardedBuildings.sync();refreshGiftMap();
 if(reward.saveError)toast('プレゼントを保存できませんでした。保存設定と空き容量を確認してください。');
 audio.play(reward.awarded?'win':'bell');
 return reward;
}
const arcade=createArcade({audio,onComplete:(id,score)=>{addStamp(id);return collectGift(id,score);},rewardHint:id=>gifts.hint(id),toast,sound:n=>audio.play(n)});const experiences=createExperiences({rooms:ROOMS,audio,onComplete:collectGift,rewardHint:id=>gifts.hint(id)});refreshPassport();
const buildingById=new Map(buildings.map(b=>[b.id,b]));
const colliders=[...architecture.colliders,...park.colliders,...streetlife.colliders,...expansion.colliders];
const sceneryEnvironment={elevation:terrain.elevation,collision:sceneryCollision,resolveLegacy:resolveLegacyOutdoor,isLegacyFree:isLegacyOutdoorFree};
const glassGarden=buildings.find(b=>b.type==='flower');
const zones=[{name:'雪あかりの港',x:0,z:145,desc:'橋とランタンに迎えられる、旅の入口',icon:'⚓'}, {name:'星樹の遊園地',x:0,z:37,desc:'巨大ツリーの中にひろがる光の世界',icon:'✧'}, {name:'ギフト坂',x:-62,z:45,desc:'リボンと不思議なおもちゃの工房',icon:'◇'}, {name:'ガラス庭園',...(doorApproach(glassGarden)??glassGarden.entrance.approach),buildingId:glassGarden.id,desc:'冬に咲く花と翡翠色の温室',icon:'❀'}, {name:'菓子職人通り',x:76,z:-67,desc:'砂糖の屋根と焼きたての甘い香り',icon:'♧'}, {name:'星見の丘',x:0,z:-104,desc:'三日月天文台と星空のホテル',icon:'☾'}, {name:'運河ホテル街',x:-74,z:-64,desc:'汽船の宿と時計仕掛けの街並み',icon:'♜'}, ...expansion.zones];
$('#destinations').innerHTML=zones.map((z,i)=>`<button data-zone="${i}"><span class="dest-symbol">${i+1}</span><span><b>${z.name}</b><small>${z.desc}</small></span></button>`).join('');
$('#destinations').insertAdjacentHTML('beforeend','<details class=attraction-list><summary>9つのアトラクションへ</summary>'+facilities.map(f=>`<button data-facility="${f.id}"><span class=dest-symbol>${f.icon}</span><span><b>${f.name}</b><small>${f.description}</small></span></button>`).join('')+'</details>');
const mapPoint=(x,z)=>[238+x*MAP_SCALE,216+z*MAP_SCALE];
const mapPaths=[[[0,195],[8,235],[36,263],[40,300]],[[-187,50],[-220,35],[-253,5],[-292,0]],[[198,27],[226,16],[254,-22],[285,-40]],[[-2,-185],[-12,-225],[-38,-262],[-25,-300]],[[-292,0],[-260,-190],[-25,-300],[240,-220],[285,-40],[230,220],[40,300],[-240,220],[-292,0]]];
$('#city-map svg').innerHTML='<circle cx="238" cy="216" r="194" fill="#102e38" stroke="#81988a66"/><circle cx="238" cy="216" r="99" fill="#153941" stroke="#a1ac8a33" stroke-dasharray="4 6"/>'+mapPaths.map(points=>'<polyline points="'+points.map(p=>mapPoint(...p).join(',')).join(' ')+'" fill="none" stroke="#6b948b" stroke-width="2" opacity=".6"/>').join('')+'<path d="M137 263Q238 275 340 258" stroke="#32748b" stroke-width="6" fill="none"/><circle cx="238" cy="216" r="21" fill="#2d5c4e" stroke="#c4b075"/><text x="238" y="220" text-anchor="middle" fill="#efcf8e" font-size="21">✧</text><g id="map-pins"></g><circle id="map-player" r="4" fill="#fff" stroke="#ffe3a8" stroke-width="3"/>';
$('#map-pins').innerHTML=zones.map((z,i)=>{const [x,y]=mapPoint(z.x,z.z);return '<g class="map-pin" data-zone="'+i+'" role="button" tabindex="0" aria-label="'+z.name+'へ移動"><title>'+z.name+'</title><rect x="'+(x-(i>=7?60:10))+'" y="'+(y-10)+'" width="'+(i>=7?120:20)+'" height="'+(i>=7?40:20)+'" fill="transparent"/><circle cx="'+x+'" cy="'+y+'" r="8" fill="#d8bb7d" stroke="#193d42"/><text x="'+x+'" y="'+(y+3.5)+'" text-anchor="middle" font-size="9" fill="#10282f">'+(i+1)+'</text>'+(i>=7?'<text x="'+x+'" y="'+(y+23)+'" text-anchor="middle" fill="#dbe3d8" font-size="11">'+z.name+'</text>':'')+'</g>'}).join('');
$('#city-map').addEventListener('click',e=>{const pin=e.target.closest('[data-zone]');if(pin)warp(+pin.dataset.zone)});
$('#city-map').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const pin=e.target.closest('[data-zone]');if(pin){e.preventDefault();warp(+pin.dataset.zone)}}});
function anyDialog(){return !!document.querySelector('dialog[open]')}
function showMap(){if(doorTransition)return;gifts.reload();rewardedBuildings.sync();refreshGiftMap();if(ride)endRide();keys.clear();const p=interior?returnState.position:player;$('#map-player').setAttribute('cx',238+p.x*MAP_SCALE);$('#map-player').setAttribute('cy',216+p.z*MAP_SCALE);$('#map-dialog').showModal()}
function start(){audio.startAmbience();started=true;aerial=false;$('#welcome').hidden=true;document.body.classList.add('playing');$('#camera-label').textContent='STREET VIEW';}
function warp(i){
 const z=zones[i];
 if(z.buildingId)return goToDoor(z.buildingId);
 if(doorTransition)return;if(mobility.active&&!leaveVehicle())return;if(interior)leaveInteriorNow();
 const previous={...player};player.x=z.x;player.z=z.z;resolveCollisions(previous);yaw=Math.atan2(-player.x,player.z);pitch=.12;$('#map-dialog').close();if(!started)start();aerial=false;$('#camera-label').textContent='STREET VIEW';}
function switchView(){if(doorTransition||mobility.active)return;if(interior){requestExit();return}if(ride){endRide();return}aerial=!aerial;$('#camera-label').textContent=aerial?'CITY VIEW':'STREET VIEW';if(!started&&!aerial)start()}
function beginRide(f){if(f.kind==='gondola'){const token=milestones.board(f.stationId);if(!token)return;ride={id:'gondola',token,start:elapsed,duration:Infinity};}else ride={id:f.id,start:elapsed,duration:f.lapSeconds,view:f.id==='wheel'?null:{yaw:0,pitch:0}};keys.clear();$('#interaction-panel').hidden=true;let n=document.createElement('button');n.className='';n.id='ride-exit';n.innerHTML="<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M10 4H4v16h6M9 12h12m-4-4 4 4-4 4\"/></svg>";n.classList.add('icon-button');n.setAttribute('aria-label','降りる');n.title='降りる';const panel=document.createElement('div');panel.id='ride-panel';panel.className='command-stack';panel.append(n);n.onclick=endRide;document.body.appendChild(panel);}
function endRide(){if(!ride)return;if(ride.id==='gondola'){const exit=milestones.disembark(ride.token);ride=null;keys.clear();nearest=null;if(exit){player.x=exit.x;player.z=exit.z;}$('#ride-panel')?.remove();snapCamera();updateHud();return;}if(elapsed-ride.start>5)award(ride.id,100);ride=null;$('#ride-panel')?.remove();pitch=.12;}
function interact(){if(anyDialog()||!started||aerial||doorTransition)return;if(ride){endRide();return;}if(mobility.active){leaveVehicle();return}if(nearest?.kind==='vehicle'){enterVehicle(nearest.vehicle);return}if(interior){if(nearest?.kind==='exit')requestExit();else if(nearest?.kind==='exhibit')showExhibit(nearest.item);return}if(nearest?.kind==='door'){requestEntrance(nearest.building);return}if(ride){endRide();return}if(nearest){if(nearest.kind==='gondola'||['wheel','carousel','coaster'].includes(nearest.id))beginRide(nearest);else{keys.clear();arcade.open(nearest.id)}}}
$('#start').onclick=start;$('#map-btn').onclick=showMap;$('#view-btn').onclick=switchView;$('#interaction').onclick=interact;$('#settings-btn').onclick=()=>{keys.clear();$('#settings-dialog').showModal()};$('#help-btn').onclick=()=>{keys.clear();$('#settings-dialog').close();$('#help-dialog').showModal()};
musicSwitch.addEventListener('change',()=>{
 if(musicSwitch.checked!==audio.isEnabled())audio.toggle();
});
$('#quality').addEventListener('change',event=>{
 const high=event.currentTarget.checked;
 terrain.setQuality(high);water.setQuality(high);milestones.setQuality(high);
 renderer.setPixelRatio(Math.min(devicePixelRatio,high?1.65:1));
 composer.setPixelRatio(renderer.getPixelRatio());
 bloom.enabled=high;renderer.shadowMap.enabled=high;
});
const snowfallSwitch=$('#snowfall'),snowfallKey='noel-ark-snowfall';
function loadSnowfall(){
 let enabled=true;
 try{enabled=localStorage.getItem(snowfallKey)!=='off';}catch{}
 snowfallSwitch.checked=enabled;
 terrain.setSnowfall(enabled);
}
loadSnowfall();
snowfallSwitch.addEventListener('change',()=>{
 const enabled=snowfallSwitch.checked;
 terrain.setSnowfall(enabled);
 try{
  if(enabled)localStorage.removeItem(snowfallKey);
  else localStorage.setItem(snowfallKey,'off');
 }catch{/* The switch still works for this session. */}
});
window.addEventListener('storage',event=>{
 if(event.key===snowfallKey||event.key===null)loadSnowfall();
});
$('#destinations').onclick=e=>{const shop=e.target.closest('[data-building]');if(shop){goToDoor(shop.dataset.building);return}let b=e.target.closest('[data-zone]');if(b)warp(+b.dataset.zone);let f=e.target.closest('[data-facility]');if(f){$('#map-dialog').close();window.noel.visit(f.dataset.facility);}};
for(const id of ['map-dialog','help-dialog','settings-dialog']){$('#'+id+' .close').onclick=()=>$('#'+id).close();$('#'+id).addEventListener('click',e=>{if(e.target===$('#'+id)){$('#'+id).close()}})}
window.addEventListener('keydown',e=>{if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)&&!anyDialog())e.preventDefault();if(e.repeat)return;if(e.code==='Escape'){keys.clear();if(anyDialog())return;if(interior)requestExit();else if(mobility.active&&!leaveVehicle())return;else if(ride)endRide();return}if(anyDialog()||doorTransition)return;keys.add(e.code);if(e.code==='KeyM')showMap();if(e.code==='KeyV')switchView();if(e.code==='KeyE')interact()});window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>keys.clear());document.addEventListener('visibilitychange',()=>{keys.clear();last=performance.now()});
// A moving ride has its own look offset. Leave the walking heading alone.
function dragView(dx,dy){
 const view=ride?.view;
 if(view){
  view.yaw+=dx*.004;
  view.pitch=THREE.MathUtils.clamp(view.pitch-dy*.003,-1.1,1.2);
 }else{
  yaw+=dx*.004;
  pitch=THREE.MathUtils.clamp(pitch-dy*.003,-1.1,1.2);
 }
}
let dragging=false,px=0,py=0,dragDistance=0;renderer.domElement.addEventListener('pointerdown',e=>{if(anyDialog()||doorTransition)return;dragging=true;dragDistance=0;px=e.clientX;py=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)});renderer.domElement.addEventListener('pointermove',e=>{if(!dragging)return;let dx=e.clientX-px,dy=e.clientY-py;dragDistance+=Math.abs(dx)+Math.abs(dy);dragView(dx,dy);px=e.clientX;py=e.clientY});for(let event of ['pointerup','pointercancel','lostpointercapture'])renderer.domElement.addEventListener(event,()=>dragging=false);
const touchKeys={forward:'KeyW',back:'KeyS',left:'KeyA',right:'KeyD',up:'Space',down:'KeyC',brake:'KeyB'};document.querySelectorAll('[data-move]').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(touchKeys[b.dataset.move])});for(let type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,()=>keys.delete(touchKeys[b.dataset.move]))});
const vehicleObstacles=[];
const mobility=buildVehicles(scene,{colliders:vehicleObstacles,pedestrianColliders:colliders,worldCollision,canalZ:terrain.canalZ,elevation:terrain.elevation,radius:CITY_RADIUS});
function enterVehicle(v){if(interior||ride||doorTransition)return;mobility.mount(v);vehicleCameraRig.reset();keys.clear();dragging=false;aerial=false;yaw=v.state.yaw;pitch=-.18;Object.assign(player,{x:v.state.x,z:v.state.z});document.body.classList.add('driving');$('#vehicle-bar').hidden=false;$('#vehicle-lift').hidden=v.type.mode!=='fly';$('#view-btn').hidden=true;updateHud();}
function leaveVehicle(){const result=mobility.dismount();if(!result)return false;vehicleCameraRig.reset();Object.assign(player,result.position);yaw=result.yaw;pitch=.05;keys.clear();document.body.classList.remove('driving');$('#vehicle-bar').hidden=true;$('#vehicle-lift').hidden=true;$('#view-btn').hidden=false;$('#camera-label').textContent='STREET VIEW';snapCamera();updateHud();return true;}
function goToVehicle(id){const v=mobility.vehicles.find(v=>v.id===id);if(!v||doorTransition)return;if(mobility.active&&!leaveVehicle())return;if(interior)leaveInteriorNow();if(ride)endRide();const approach=mobility.approach(v);if(!approach)return;Object.assign(player,approach);yaw=Math.atan2(v.state.x-player.x,player.z-v.state.z);pitch=-.1;$('#map-dialog').close();if(!started)start();aerial=false;$('#camera-label').textContent='STREET VIEW';snapCamera();updateHud();}
$('#vehicle-exit').onclick=leaveVehicle;
const garage=document.createElement('details');garage.className='attraction-list vehicle-directory';garage.innerHTML='<summary>街の乗り物 · 24台</summary>'+mobility.vehicles.map(v=>'<button data-vehicle="'+v.id+'"><span class="dest-symbol">◈</span><span><b>'+v.type.name+'</b><small>'+v.type.description+'</small></span></button>').join('');$('#destinations').append(garage);
$('#destinations').addEventListener('click',e=>{const b=e.target.closest('[data-vehicle]');if(b)goToVehicle(b.dataset.vehicle)});
function updateVehicles(dt){const v=mobility.active,previous=v?.state.yaw||0;mobility.update(dt,elapsed,{throttle:(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0),steer:(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0),lift:(keys.has('Space')?1:0)-(keys.has('KeyC')?1:0),brake:keys.has('KeyB')||(v?.type.mode!=='fly'&&keys.has('Space'))},!started||anyDialog()||!!interior||aerial||!!doorTransition);if(v){yaw+=v.state.yaw-previous;player.x=v.state.x;player.z=v.state.z;}}
// Obstructions affect visibility only, never the camera orbit.
const vehicleCameraRig=createVehicleCamera(),vehicleCameraAnchor=new THREE.Vector3();
function vehicleCamera(){const v=mobility.active,s=v.state;const distance=v.type.mode==='fly'?20:13,eye=s.y+v.type.eyeHeight+3;vehicleCameraAnchor.set(s.x,s.y+v.type.eyeHeight*.6,s.z);targetLook.set(s.x+Math.sin(yaw)*5,eye+Math.sin(pitch)*12,s.z-Math.cos(yaw)*5);targetPos.set(s.x-Math.sin(yaw)*distance,eye+5-Math.sin(pitch)*10,s.z+Math.cos(yaw)*distance);}

function resolveLegacyOutdoor(p){for(const c of colliders){if(c.buildingId){const b=buildingById.get(c.buildingId);if(b){const local=doorLocal(b,p);if(Math.abs(local.x)<1.65&&local.z>=b.entrance.localZ+.85)continue;}} let dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz),r=c.r+.7;if(d<r){if(d<.001){dx=1;dz=0;d=1}p.x=c.x+dx/d*r;p.z=c.z+dz/d*r}}let r=Math.hypot(p.x,p.z);if(r>CITY_RADIUS){p.x*=CITY_RADIUS/r;p.z*=CITY_RADIUS/r}let canalZ=terrain.canalZ(p.x);if(Math.abs(p.x)<237&&Math.abs(p.z-canalZ)<8.8&&![0,-85,120].some(x=>Math.abs(p.x-x)<5.6))p.z=canalZ+Math.sign(p.z-canalZ||1)*8.8;}
function isLegacyOutdoorFree(p){
 if(Math.hypot(p.x,p.z)>CITY_RADIUS+.00001)return false;
 for(const c of colliders){
  if(c.buildingId){const b=buildingById.get(c.buildingId);if(b){const local=doorLocal(b,p);if(Math.abs(local.x)<1.65&&local.z>=b.entrance.localZ+.85)continue;}}
  if(Math.hypot(p.x-c.x,p.z-c.z)<c.r+.7-.00001)return false;
 }
 return !(Math.abs(p.x)<237&&Math.abs(p.z-terrain.canalZ(p.x))<8.8-.00001&&![0,-85,120].some(x=>Math.abs(p.x-x)<5.6));
}
function resolveCollisions(previous=null){return resolveSceneryPosition(player,sceneryEnvironment,previous);}
function updateMovement(dt){
 if(!started||anyDialog()||aerial||doorTransition||mobility.active)return;
 if(ride&&ride.id!=='gondola')return;
 const forward=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0);
 const side=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0);
 if(!forward&&!side)return;
 const n=Math.hypot(forward,side),speed=(ride?1.25:22)*dt;
 const dx=(Math.sin(yaw)*forward+Math.cos(yaw)*side)*speed/n;
 const dz=(-Math.cos(yaw)*forward+Math.sin(yaw)*side)*speed/n;
 if(ride){milestones.gondola.movePassenger(ride.token,dx,dz);return;}
 if(!interior){moveThroughScenery(player,dx,dz,sceneryEnvironment);return;}
 const steps=Math.max(1,Math.ceil(speed/.25));
 for(let i=0;i<steps;i++){
  player.x+=dx/steps;player.z+=dz/steps;
  if(interior){
   const b=interior.bounds;
   if(elapsed>doorCooldown&&Math.abs(player.x)<1.65&&player.z>b.halfDepth-1.15){requestExit();break}
   resolveInteriorCollisions();
  }else resolveCollisions();
 }
}
function updateCamera(dt){if(mobility.active){vehicleCamera();vehicleCameraRig.update(vehicleCameraAnchor,targetPos,targetLook,camera.position,currentLook,dt);camera.lookAt(currentLook);return;}else if(ride?.id==='gondola'){const pose=milestones.ridePose(ride.token);if(!pose||pose.disembarkReady){endRide();return;}targetPos.copy(pose.eye);targetLook.copy(targetPos).add(new THREE.Vector3(Math.sin(yaw)*Math.cos(pitch)*25,Math.sin(pitch)*25,-Math.cos(yaw)*Math.cos(pitch)*25));}else if(ride){if(elapsed>=ride.start+ride.duration){endRide();return}park.rideCamera(ride,elapsed,targetPos,targetLook,yaw,pitch);}else if(aerial){let a=.5-yaw+(started?0:Math.sin(elapsed*.025)*.09),r=started?610:285;targetPos.set(Math.sin(a)*r,started?390:125,Math.cos(a)*r);targetLook.set(started?0:-23,started?23:37,0)}else{let bob=(keys.size?Math.sin(elapsed*8)*.06:0);targetPos.set(player.x,3.35+bob+(interior?0:terrain.elevation(player.x,player.z)),player.z);targetLook.copy(targetPos).add(new THREE.Vector3(Math.sin(yaw)*Math.cos(pitch)*25,Math.sin(pitch)*25,-Math.cos(yaw)*Math.cos(pitch)*25))}let smooth=1-Math.exp(-dt*(ride?4.5:started?7:1.5));if(ride?.id==='gondola')camera.position.copy(targetPos);else camera.position.lerp(targetPos,smooth);if(ride?.id==='gondola')currentLook.copy(targetLook);else currentLook.lerp(targetLook,smooth);camera.lookAt(currentLook)}
function updateHud(){renderer.domElement.dataset.fps=String(fps);renderer.domElement.dataset.position=JSON.stringify(player);renderer.domElement.dataset.interior=interiorBuilding?.id||'';renderer.domElement.dataset.vehicle=mobility.active?.type.id||'';renderer.domElement.dataset.altitude=String(mobility.active?.state.y||0);renderer.domElement.dataset.speed=String(mobility.active?.state.speed||0);renderer.domElement.dataset.drawCalls=String(renderer.info.render.calls);renderer.domElement.dataset.triangles=String(renderer.info.render.triangles);
 let n=null;if(interior){$('#district-name').textContent=interiorBuilding.name;$('#weather').textContent=describeInterior(interiorBuilding).title;const exitDistance=Math.hypot(player.x-interior.exit.x,player.z-interior.exit.z);if(exitDistance<4&&((interior.exit.x-player.x)*Math.sin(yaw)-(interior.exit.z-player.z)*Math.cos(yaw)>0||exitDistance<1.4))n={kind:'exit'};else{let dist=5;for(const item of interior.interactions){let d=Math.hypot(player.x-item.x,player.z-item.z);if(d<dist){dist=d;n={kind:'exhibit',item};}}}}
 else{let zone;if(Math.hypot(player.x,player.z)<50)zone='星樹の遊園地';else zone=zones.filter((_,i)=>i!==1).reduce((a,b)=>Math.hypot(player.x-a.x,player.z-a.z)<Math.hypot(player.x-b.x,player.z-b.z)?a:b).name;$('#district-name').textContent=zone;$('#weather').textContent=snowfallSwitch.checked?'SNOWFALL · −2°':'−2°';let dist=11;for(const f of facilities){let d=Math.hypot(player.x-f.x,player.z-f.z);if(d<dist){dist=d;n=f;}}const b=findDoor();if(b&&(!n||Math.hypot(player.x-b.entrance.x,player.z-b.entrance.z)<dist))n={kind:'door',building:b};const v=mobility.nearest(player);if(v&&!mobility.active&&n?.kind!=='door'){const dx=v.state.x-player.x,dz=v.state.z-player.z,d=Math.hypot(dx,dz),front=dx*Math.sin(yaw)-dz*Math.cos(yaw);if((front>0||d<3)&&(!n||d<Math.hypot(player.x-n.x,player.z-n.z)))n={kind:'vehicle',vehicle:v};}const station=milestones.nearest(player);if(station&&n?.kind!=='door')n=station;}
 if(mobility.active){const v=mobility.active;$('#vehicle-speed').textContent=Math.round(Math.abs(v.state.speed)*3.6)+' km/h';$('#vehicle-altitude').textContent=v.type.mode==='fly'?Math.round(v.state.y)+' m':'';$('#vehicle-exit').setAttribute('aria-label',v.state.y>10?'着陸して降りる':'降りる');$('#vehicle-exit').title=v.state.y>10?'着陸して降りる':'降りる';$('#camera-label').textContent='';}nearest=n;$('#interaction-panel').hidden=!!mobility.active||!n||!started||aerial||anyDialog()||!!ride||!!doorTransition;if(n){$('#near-name').textContent=n.kind==='vehicle'?n.vehicle.type.name:n.kind==='door'?n.building.name:n.kind==='exit'?interiorBuilding.name:n.kind==='exhibit'?(n.item.experience?describeInterior(interiorBuilding).experienceTitle:n.item.name):(GAMES[n.id]?.title??n.name);$('#near-label').textContent=n.kind==='vehicle'||n.kind==='gondola'?'乗る':n.kind==='door'?'入る':n.kind==='exit'?'出る':n.kind==='exhibit'?(n.item.experience?'遊ぶ':'見る'):['wheel','carousel','coaster'].includes(n.id)?'乗る':'遊ぶ';}}
let hudTick=0,worldNeedsRender=true;
const gameDialog=$('#game-dialog');
function updateWorld(dt){
 elapsed+=dt;
 updateDoorTransition();updateMovement(dt);updateVehicles(dt);
 if(interior)interior.update(elapsed,dt);
 else{
  terrain.update(elapsed,dt);park.update(elapsed,dt);crowd.update(elapsed,dt,player);
  for(const marker of markers){
   marker.rotation.y=elapsed*.65;
   marker.position.y=3.6+Math.sin(elapsed*1.5+marker.parent.position.x)*.2;
  }
 }
 const inTown=started&&!aerial&&!interior&&!ride&&!doorTransition&&!document.hidden;
 const audible=inTown&&!anyDialog();
 milestones.update(elapsed,dt,{
  player,camera,outdoors:!interior,audible:audible&&!mobility.active,
  hearBands:audible||(inTown&&$('#settings-dialog').open),yaw,altitude:mobility.active?.state.y??0
 });
 updateCamera(dt);
 boundaryVeil.update(elapsed,started&&!interior&&!aerial&&!ride?player:null,mobility.active);
 hudTick+=dt;
 if(hudTick>.15){updateHud();hudTick=0;}
}
function renderWorld(){
 renderer.info.reset();
 // Three.js already clears the target for a solid background, even with autoClear off.
 renderPass.clear=!renderPass.scene.background?.isColor;
 if(interior)composer.render();
 else{
  // Both reflection cameras and the main camera see the same world transforms.
  water.update(elapsed);
  scene.updateMatrixWorld();
  const autoUpdate=scene.matrixWorldAutoUpdate;
  scene.matrixWorldAutoUpdate=false;
  try{
   water.render(renderer,scene,camera);
   composer.render();
  }finally{
   scene.matrixWorldAutoUpdate=autoUpdate;
  }
 }
 worldNeedsRender=false;
}
function frame(now){
 requestAnimationFrame(frame);
 const rawDt=(now-last)/1000,dt=Math.max(0,Math.min(rawDt,.06));
 // Advance the wall clock even while paused so closing a game cannot jump time.
 last=now;
 if(gameDialog.open){
  audio.stopBand();
  if(worldNeedsRender)renderWorld();
  return;
 }
 updateWorld(dt);renderWorld();
 frames++;frameAccum+=rawDt;
 if(frameAccum>2){fps=Math.round(frames/frameAccum);frames=0;frameAccum=0;}
}
onLanguageChange(()=>{worldNeedsRender=true;});
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);composer.setSize(innerWidth,innerHeight);worldNeedsRender=true;});
// Explicit diagnostics used for QA; the world itself stays playable without a console.
window.noel={snowSculptures,milestones,mobility,goToVehicle,player,buildings,goToDoor,facilities,zones,architecture,park,crowd,streetlife,expansion,merged,warp,interact,arcade,getState:()=>({started,aerial,interior:interiorBuilding?.id,transition:doorTransition?.kind,ride:ride?.id,nearest:nearest?.id,stamps:[...stamps],gifts:gifts.count,milestones:milestones.inspect().unlocked,yaw,pitch,fps,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,position:{...player},camera:camera.position.toArray()}),visit(id){if(doorTransition)return;if(mobility.active&&!leaveVehicle())return;if(interior)leaveInteriorNow();let f=facilities.find(f=>f.id===id);if(f){const previous={...player};player.x=f.x;player.z=f.z+3;resolveCollisions(previous);if(!started)start();aerial=false;$('#camera-label').textContent='STREET VIEW';yaw=Math.atan2(f.x-player.x,player.z-f.z);pitch=.05;updateHud()}},screenshotReady:true};

// Doors keep their actual facade transforms; interiors are built only while visited.
function doorLocal(b,p){const dx=p.x-b.x,dz=p.z-b.z,c=Math.cos(b.rotation),s=Math.sin(b.rotation);return{x:dx*c-dz*s,z:dx*s+dz*c};}
function findDoor(){let closest=null,score=Infinity;for(const b of buildings){const p=doorLocal(b,player),e=b.entrance,max=Math.max(e.localZ+5,Math.max(b.width,b.depth)*.56+3);if(Math.abs(p.x)>3.4||p.z<e.localZ+.2||p.z>max)continue;const d=Math.hypot(player.x-e.x,player.z-e.z);if(d<score){score=d;closest=b;}}return closest;}
function isOutdoorFree(p){if(Math.hypot(p.x,p.z)>CITY_RADIUS-.8||sceneryCollision.overlaps(p.x,terrain.elevation(p.x,p.z),p.z,.72,3.35))return false;for(const c of colliders){if(Math.hypot(p.x-c.x,p.z-c.z)<c.r+.72)return false;}return !(Math.abs(p.x)<237&&Math.abs(p.z-terrain.canalZ(p.x))<8.9&&![0,-85,120].some(x=>Math.abs(p.x-x)<5.5));}
function doorApproach(b){
 const e=b.entrance;
 // The door corridor is intentionally exempt from its building's walking
 // circle. Prefer a checked point in that corridor, on the door's side of any
 // nearby tree, rather than placing visitors beyond the old parcel radius.
 for(const distance of [2.2,1.5,1.05,3,3.8,4.6])for(const side of [0,.6,-.6,1.2,-1.2]){
  const p={x:e.x+e.normalX*distance+e.normalZ*side,z:e.z+e.normalZ*distance-e.normalX*side};
  if(isLegacyOutdoorFree(p)&&!sceneryCollision.overlaps(p.x,terrain.elevation(p.x,p.z),p.z,.72,3.35))return p;
 }
 for(let step=0;step<=12;step+=.5){const p={x:e.approach.x+e.normalX*step,z:e.approach.z+e.normalZ*step};if(isOutdoorFree(p))return p;}
 return findFreeSceneryPosition(e.approach,{...sceneryEnvironment,isLegacyFree:isOutdoorFree});
}
function snapCamera(){camera.position.set(player.x,3.35+(interior?0:terrain.elevation(player.x,player.z)),player.z);targetPos.copy(camera.position);currentLook.copy(camera.position).add(new THREE.Vector3(Math.sin(yaw)*Math.cos(pitch)*25,Math.sin(pitch)*25,-Math.cos(yaw)*Math.cos(pitch)*25));targetLook.copy(currentLook);camera.lookAt(currentLook);}
function goToDoor(id){if(doorTransition)return;if(mobility.active&&!leaveVehicle())return;const b=buildingById.get(id);if(!b)return;if(interior)leaveInteriorNow();if(ride)endRide();const approach=doorApproach(b);if(!approach)return;const previous={...player};Object.assign(player,approach);resolveCollisions(previous);yaw=Math.atan2(b.entrance.x-player.x,player.z-b.entrance.z);pitch=-.03;$('#map-dialog').close();if(!started)start();aerial=false;$('#camera-label').textContent='STREET VIEW';snapCamera();updateHud();}
function requestEntrance(b){if(doorTransition||interior||mobility.active)return;keys.clear();dragging=false;nearest=null;$('#interaction-panel').hidden=true;doorTransition={kind:'enter',building:b,start:elapsed};audio.play('bell');}
function requestExit(){if(!interior||doorTransition)return;keys.clear();nearest=null;$('#interaction-panel').hidden=true;doorTransition={kind:'exit',start:elapsed};}
function enterInteriorNow(b){const nextRoom=createInterior(b);returnState={position:{...player},yaw,pitch};interiorBuilding=b;interior=nextRoom;renderPass.scene=interior.scene;Object.assign(player,{x:interior.spawn.x,z:interior.spawn.z});yaw=interior.spawn.yaw;pitch=.02;aerial=false;doorCooldown=elapsed+.8;document.body.classList.add('inside');$('#room-name').textContent=b.name;$('#room-theme').textContent=describeInterior(b).title;$('#view-btn').innerHTML="<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M10 4H4v16h6M9 12h12m-4-4 4 4-4 4\"/></svg>";$('#view-btn').setAttribute('aria-label','建物から街へ戻る');$('#camera-label').textContent='INTERIOR';$('#view-btn').title='建物から街へ戻る';$('#room-bar').hidden=false;snapCamera();}
function leaveInteriorNow(){if(!interior)return;const old=interior;interior=null;renderPass.scene=scene;Object.assign(player,returnState.position);const b=interiorBuilding;b.entrance.hinge.rotation.y=0;yaw=Math.atan2(b.entrance.normalX,-b.entrance.normalZ);pitch=.05;resolveCollisions();interiorBuilding=null;returnState=null;old.dispose();document.body.classList.remove('inside');$('#view-btn').title='俯瞰と散策を切り替え';$('#room-bar').hidden=true;$('#view-btn').innerHTML="<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12Z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/></svg>";$('#view-btn').setAttribute('aria-label','俯瞰と散策を切り替え');$('#camera-label').textContent='STREET VIEW';nearest=null;keys.clear();snapCamera();}
function updateDoorTransition(){if(!doorTransition)return;const t=elapsed-doorTransition.start;if(doorTransition.kind==='enter')doorTransition.building.entrance.hinge.rotation.y=-Math.min(1,t/.35)*1.45;if(t>.22)$('#door-fade').classList.add('active');if(t>.55){const d=doorTransition;doorTransition=null;try{if(d.kind==='enter')enterInteriorNow(d.building);else leaveInteriorNow();}catch(e){console.error('Door transition failed',e);if(d.building)d.building.entrance.hinge.rotation.y=0;toast('入口を開けませんでした。もう一度お試しください。');}$('#door-fade').classList.remove('active');updateHud();}}
function resolveInteriorCollisions(){const b=interior.bounds;for(let iteration=0;iteration<3;iteration++){player.x=THREE.MathUtils.clamp(player.x,-b.halfWidth+.75,b.halfWidth-.75);player.z=THREE.MathUtils.clamp(player.z,-b.halfDepth+.75,b.halfDepth-.75);for(const c of interior.colliders){let dx=player.x-c.x,dz=player.z-c.z,d=Math.hypot(dx,dz),r=c.r+.65;if(d<r){if(d<.001){dx=1;dz=0;d=1}player.x=c.x+dx/d*r;player.z=c.z+dz/d*r;}}}player.x=THREE.MathUtils.clamp(player.x,-b.halfWidth+.75,b.halfWidth-.75);player.z=THREE.MathUtils.clamp(player.z,-b.halfDepth+.75,b.halfDepth-.75);}
function showExhibit(item){keys.clear();if(item.experience){experiences.open(item.experience);return}$('#exhibit-title').textContent=item.name;$('#exhibit-description').textContent=item.description;$('#exhibit-place').textContent=interiorBuilding.name;$('#exhibit-dialog').showModal();}
$('#exhibit-dialog .close').onclick=()=>$('#exhibit-dialog').close();$('#room-exit').onclick=requestExit;
const directory=document.createElement('details');directory.className='attraction-list shop-directory';directory.innerHTML='<summary>建物のドアへ · 76棟</summary><label class="shop-search-label">建物を探す<input id="shop-search" type="search" placeholder="店名・空間・体験" autocomplete="off"></label><div id="shop-results"></div>';
const playCategories={action:'アクション',puzzle:'パズル',timing:'リズム・タイミング',craft:'工作・体験'};
const categoryFilter=document.createElement('select');categoryFilter.id='play-category';categoryFilter.setAttribute('aria-label','遊びの種類');categoryFilter.innerHTML='<option value="">すべての遊び</option>'+Object.entries(playCategories).map(([value,name])=>'<option value="'+value+'">'+name+'</option>').join('');directory.insertBefore(categoryFilter,directory.querySelector('#shop-results'));
$('#destinations').insertBefore(directory,garage);
function renderShopDirectory(){const term=$('#shop-search').value.trim().toLocaleLowerCase(),matches=buildings.filter(b=>{const d=describeInterior(b),game=ROOMS.find(r=>r.id===b.id)?.experience;if(categoryFilter.value&&game?.category!==categoryFilter.value)return false;return[b.name,d.title,d.description,d.experienceTitle,d.mechanic,playCategories[game?.category]||''].flatMap(s=>[s,t(s,'ja'),t(s,'en')]).join(' ').toLocaleLowerCase().includes(term)});$('#shop-results').innerHTML=matches.length?matches.map(b=>{const game=ROOMS.find(r=>r.id===b.id)?.experience;return'<button data-building="'+b.id+'"><span class="dest-symbol">⌂</span><span><b><span>'+b.name+'</span>'+giftBadge(gifts.hasBuilding(b.id))+'</b><small>'+(playCategories[game?.category]||describeInterior(b).title)+'</small></span></button>'}).join(''):'<p class="shop-empty">見つかりませんでした。別の言葉で探してください。</p>';}
categoryFilter.addEventListener('change',renderShopDirectory);
$('#shop-search').addEventListener('input',renderShopDirectory);renderShopDirectory();onLanguageChange(renderShopDirectory);
const doorRay=new THREE.Raycaster(),doorMouse=new THREE.Vector2();renderer.domElement.addEventListener('pointerup',e=>{if(dragDistance>7||interior||doorTransition||!started||aerial||anyDialog()||ride||mobility.active)return;const b=findDoor();if(!b)return;const rect=renderer.domElement.getBoundingClientRect();doorMouse.set((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2);doorRay.setFromCamera(doorMouse,camera);if(doorRay.intersectObject(b.entrance.hinge,true).length)requestEntrance(b);});

requestAnimationFrame(frame);setTimeout(()=>{$('#loading').style.opacity='0';setTimeout(()=>$('#loading').remove(),750)},350);
window.addEventListener('error',e=>{console.error('NOEL ARK',e.error);if($('#loading'))$('#load-text').textContent='読み込みに失敗しました。ページを再読み込みしてください。'});


// Travel is offered only on the map, after the line has opened. It never boards.
let gondolaMapButton=null;
function syncGondolaMap(){
 const active=milestones.isEnabled('gondola');
 // A second tab can disable the gondola while this tab is riding it.
 if(!active&&ride?.id==='gondola')endRide();
 if(!active&&!gondolaMapButton)return;
 if(!gondolaMapButton){gondolaMapButton=document.createElement('button');gondolaMapButton.dataset.gondola='station';gondolaMapButton.innerHTML='<span class="dest-symbol" aria-hidden="true">◈</span><span><b>空中ゴンドラ</b></span>';gondolaMapButton.onclick=goToGondola;$('#destinations').append(gondolaMapButton);}
 gondolaMapButton.hidden=!active;gondolaMapButton.style.display=active?'':'none';
}
function goToGondola(){
 if(!milestones.isEnabled('gondola')||doorTransition)return;if(mobility.active&&!leaveVehicle())return;if(interior)leaveInteriorNow();if(ride)endRide();
 const point=milestones.gondola?.inspect().exitPoint;if(!point)return;
 const previous={...player};player.x=point[0];player.z=point[2];resolveCollisions(previous);yaw=-Math.PI/2;pitch=.03;$('#map-dialog').close();if(!started)start();aerial=false;snapCamera();updateHud();
}
function giftBadge(collected){return collected?'<span class="gift-check" aria-label="プレゼント獲得済み">✓</span>':'';}
const giftMilestoneDialog=installGiftMilestoneDialog({gifts,milestones,onChange:refreshRewardControls});
function refreshRewardControls(){
 syncGondolaMap();worldNeedsRender=true;
}
function refreshGiftMap(){
 // Update the world first, then present its actual enabled state. No per-frame UI updates.
 milestones.setCount(gifts.count);refreshRewardControls();
 giftMilestoneDialog.refresh();renderShopDirectory();
 for(const button of document.querySelectorAll('[data-facility]')){
  const existing=button.querySelector('.gift-check');
  if(!gifts.has(button.dataset.facility)){existing?.remove();continue;}
  if(existing)continue;
  const badge=document.createElement('span');badge.className='gift-check';
  badge.setAttribute('aria-label','プレゼント獲得済み');badge.textContent='✓';
  button.querySelector('b')?.append(badge);
 }
}
window.addEventListener('storage',e=>{
 if(e.key===GIFT_STORAGE_KEY||e.key===null){gifts.reload();rewardedBuildings.sync();refreshGiftMap();}
 else if(milestones.syncPreference(e.key)){refreshRewardControls();giftMilestoneDialog.refresh();}
 if(e.key===PASSPORT_STORAGE_KEY||e.key===null){stamps=readPassport();refreshPassport();}
});
refreshGiftMap();
