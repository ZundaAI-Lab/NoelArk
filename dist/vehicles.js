import {THREE} from './kit.js';
import {VEHICLE_TYPES,createVehicleModel} from './vehicle-models.js';
import {createVehicleState,stepVehicle} from './vehicle-motion.js';
import {placeVehicles} from './vehicle-placement.js';

export function buildVehicles(scene,{colliders,canalZ,elevation=()=>0,radius=440,worldCollision=null,pedestrianColliders=[]}) {
  const environment={colliders,canalZ,elevation,radius,worldCollision};
  const types=new Map(VEHICLE_TYPES.map(t=>[t.id,t]));
  let active=null;
  const vehicles=placeVehicles(VEHICLE_TYPES,colliders,canalZ,worldCollision).map(p=>{
    const type=types.get(p.typeId),model=createVehicleModel(type),state=createVehicleState(type,p);
    state.y+=elevation(state.x,state.z);
    scene.add(model.root);
    return {...p,type,model,state};
  });
  function freeGround(x,z,clearance=.8,ignore=null,height=3.5,parking=false){
    if(!Number.isFinite(x+z)||Math.hypot(x,z)>radius-clearance-1)return false;
    const ground=elevation(x,z);
    if(worldCollision?.overlaps(x,ground,z,clearance,height))return false;
    // A low roof can obstruct landing even though it has a nonzero minY.
    if(colliders.some(c=>(c.minY||0)<ground+height&&(c.height??Infinity)>ground&&Math.hypot(x-c.x,z-c.z)<c.r+clearance))return false;
    if(vehicles.some(v=>v!==ignore&&v.state.y<ground+Math.max(10,height)&&v.state.y+v.type.eyeHeight>ground&&Math.hypot(x-v.state.x,z-v.state.z)<v.type.radius+clearance))return false;
    const cx=Math.max(-236,Math.min(236,x)),waterZ=canalZ(cx);
    if(!Number.isFinite(waterZ))return false;
    // Parking never occupies the bridges. Pedestrians can use the full deck
    // only if their complete footprint clears both railings.
    const bridge=!parking&&[0,-85,120].some(b=>Math.abs(x-b)<=5.4-clearance);
    if(!bridge&&Math.abs(x)<237+clearance&&Math.abs(z-waterZ)<9.2+clearance)return false;
    for(const end of [-236,236])if(Math.hypot(x-end,z-canalZ(end))<13+clearance)return false;
    return true;
  }
  function freeWalking(x,z,ignore){
    // Pedestrians retain their existing collision model. Do not leave a rider
    // at a point that the next walking frame would immediately push away.
    return !pedestrianColliders.some(c=>Math.hypot(x-c.x,z-c.z)<c.r+.8)&&freeGround(x,z,.8,ignore);
  }
  function walkingExit(v,p,yaw=v.state.yaw){
    // Check a point next to the proposed (not yet committed) vehicle and a
    // short outward walking lane, so an exit cannot be a sealed pocket.
    for(let r=v.type.radius+1.3;r<8.8;r+=.65)for(let i=0;i<24;i++){
      const a=yaw+Math.PI/2+i*Math.PI/12,dx=Math.sin(a),dz=-Math.cos(a);
      const x=p.x+dx*r,z=p.z+dz*r;
      if(!freeWalking(x,z,v))continue;
      let open=true;
      for(let d=.5;d<=3;d+=.5)if(!freeWalking(x+dx*d,z+dz*d,v)){open=false;break;}
      if(open)return {x,z};
    }
    return null;
  }
  function landingCandidate(v,x,z){
    const parkedState=createVehicleState(v.type,{x,z,yaw:v.state.yaw});
    if(!freeGround(x,z,v.type.radius+1,v,parkedState.y+v.type.eyeHeight+.5,true))return null;
    parkedState.y+=elevation(x,z);
    const exit=walkingExit(v,{x,z});
    return exit?{x,z,exit,state:parkedState}:null;
  }
  function searchLanding(v,center,maxDistance,step=2){
    for(let r=0;r<=maxDistance;r+=step){
      const samples=r?Math.ceil(Math.PI*2*r/step):1;
      for(let i=0;i<samples;i++){
        const a=i*Math.PI*2/samples+r*.17;
        const found=landingCandidate(v,center.x+Math.cos(a)*r,center.z+Math.sin(a)*r);
        if(found)return found;
      }
    }
    return null;
  }
  function landingSpot(v){
    // Every fallback performs the same footprint + pedestrian-exit checks.
    // A home bay is an address, not a reservation: another car may occupy it.
    return searchLanding(v,v.state,110)||searchLanding(v,v.home,110)||searchLanding(v,{x:0,z:0},radius-15,8);
  }
  return {
    vehicles,types:VEHICLE_TYPES,
    get active(){return active;},
    nearest(p){let found=null,d=9;for(const v of vehicles){const n=Math.hypot(p.x-v.state.x,p.z-v.state.z);if(v.state.y-elevation(v.state.x,v.state.z)<10&&n<d){found=v;d=n;}}return found;},
    approach(v){
      if(!vehicles.includes(v))return null;
      const exit=walkingExit(v,v.state);
      // Never substitute the vehicle centre when all boarding sides are
      // obstructed. The caller can retain its current safe player position.
      return exit;
    },
    mount(v){active=v;v.state.speed=0;v.state.vx=0;v.state.vz=0;v.state.verticalSpeed=0;return v;},
    dismount(){
      if(!active)return null;
      const v=active,p=landingSpot(v);
      if(!p)return null;
      delete v.state._riverCrossing;
      Object.assign(v.state,p.state);
      active=null;
      return {position:p.exit,yaw:v.state.yaw};
    },
    update(dt,t,input,paused){
      if(active&&!paused){
        const parked=vehicles.filter(v=>v!==active).map(v=>({x:v.state.x,z:v.state.z,r:v.type.radius,height:v.state.y+5,minY:v.state.y}));
        stepVehicle(active.state,active.type,input,dt,{...environment,colliders:[...colliders,...parked]});
      }
      for(const v of vehicles){const s=v.state;v.model.root.position.set(s.x,s.y,s.z);v.model.root.rotation.y=-s.yaw;v.model.animate(t,s.speed,v===active);}
    }
  };
}
