const CITY_RADIUS = 440;
const BOUNDARY = CITY_RADIUS - 15;
const CLEARANCE = 2.5;
const TYPES = ['comet','sleigh','manta','saucer','rabbit','frog','airship','dragon'];

// Hand-picked addresses, not a grid: the first two are the arrival harbour's
// drive and free-flight introductions; the others belong to distinct quarters.
const ADDRESSES = [
  ['comet',8,155,0], ['airship',-8,155,0],
  ['sleigh',-42,150,.35], ['manta',62,145,-.4],
  ['saucer',-70,14,1.4], ['rabbit',76,14,-1.4],
  ['frog',1,-103,Math.PI], ['dragon',-108,-70,.5],
  ['sleigh',-302,11,-.5], ['manta',-281,-11,2.1],
  ['airship',-304,-13,.4], ['dragon',-280,13,-2.3],
  ['comet',274,-30,-.7], ['rabbit',297,-48,1.8],
  ['frog',275,-52,.5], ['saucer',297,-28,-2.3],
  ['comet',-37,-291,-.5], ['sleigh',-13,-309,1.9],
  ['airship',-38,-311,.5], ['frog',-12,-288,-2.2],
  ['manta',28,310,-.5], ['saucer',52,290,2.1],
  ['rabbit',27,288,.5], ['dragon',53,313,-2.2]
];

/** Places three of every type on land, with a clear drive-out lane.
 * Yaw uses the game's convention: forward = (sin(yaw), -cos(yaw)).
 * No scene objects or mutable world state are created by this module.
 */
export function placeVehicles(types, colliders = [], canalZ = x => 111+Math.sin(x*.025)*13, worldCollision = null) {
  const entries = Array.isArray(types)
    ? types.map(t => [t.id || t.typeId, t])
    : types instanceof Map ? [...types] : Object.entries(types || {});
  const byId = new Map(entries);
  for (const id of TYPES) if (!byId.has(id)) throw new Error(`Missing vehicle type: ${id}`);
  const radii = new Map(TYPES.map(id => {
    const type = byId.get(id), radius = Number(type.radius ?? type.collisionRadius ?? 2.5);
    if (!Number.isFinite(radius) || radius <= 0) throw new Error(`Invalid vehicle radius: ${id}`);
    return [id, radius];
  }));
  const obstacles = colliders.filter(c => Number.isFinite(c.x) && Number.isFinite(c.z) && Number.isFinite(c.r));
  const placed = [], escapeLanes = [], serial = new Map();
  let clearanceHeight=4;

  function waterFree(x,z,radius) {
    // Do not park on bridges. The entire hull must clear the banks and the
    // two round lagoons, including the shore decoration around the water.
    const clampedX = Math.max(-236,Math.min(236,x));
    const bank = canalZ(clampedX);
    if (!Number.isFinite(bank)) throw new Error('canalZ must return a finite number');
    if (Math.abs(x) < 237+radius+CLEARANCE && Math.abs(z-bank) < 11+radius+CLEARANCE) return false;
    for (const end of [-236,236])
      if (Math.hypot(x-end,z-canalZ(end)) < 13.5+radius+CLEARANCE) return false;
    return true;
  }
  function free(x,z,radius,extra=0) {
    if (Math.hypot(x,z)+radius > BOUNDARY) return false;
    if (!waterFree(x,z,radius+extra)) return false;
    if (worldCollision?.overlaps(x,0,z,radius+CLEARANCE+extra,clearanceHeight)) return false;
    for (const c of obstacles)
      if ((c.minY||0)<clearanceHeight&&(c.height??Infinity)>0&&Math.hypot(x-c.x,z-c.z) < c.r+radius+CLEARANCE+extra) return false;
    for (const v of placed)
      if (Math.hypot(x-v.x,z-v.z) < Math.max(10,radius+radii.get(v.typeId)+CLEARANCE)+extra) return false;
    return true;
  }
  function segmentDistance(x,z,a,b) {
    const dx=b.x-a.x,dz=b.z-a.z;
    const t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)));
    return Math.hypot(x-a.x-dx*t,z-a.z-dz*t);
  }
  function preservesEarlierExits(x,z,radius) {
    for(const lane of escapeLanes)
      if(segmentDistance(x,z,lane.a,lane.b) < Math.max(10,radius+lane.radius+CLEARANCE))return false;
    return true;
  }
  function exitYaw(x,z,radius,preferred) {
    // Aim toward the address's promenade first, then fan to both sides. The
    // front lane is 14 m long and the reverse lane 6 m: no trapped spawns.
    for(let k=0;k<24;k++) {
      const offset = k===0 ? 0 : Math.ceil(k/2)*Math.PI/12*(k%2?1:-1);
      const yaw=preferred+offset,dx=Math.sin(yaw),dz=-Math.cos(yaw);
      let clear=true;
      for(let d=-6;d<=14;d+=.5) {
        if(!free(x+dx*d,z+dz*d,radius)){clear=false;break;}
      }
      if(clear){
        const a={x:x-dx*6,z:z-dz*6},b={x:x+dx*14,z:z+dz*14};
        for(const c of obstacles)
          if((c.minY||0)<clearanceHeight&&(c.height??Infinity)>0&&segmentDistance(c.x,c.z,a,b)<c.r+radius+CLEARANCE){clear=false;break;}
        if(clear)for(const v of placed)
          if(segmentDistance(v.x,v.z,a,b)<Math.max(10,radius+radii.get(v.typeId)+CLEARANCE)){clear=false;break;}
      }
      if(clear)return yaw;
    }
    return null;
  }
  function search(x,z,radius,preferred) {
    // Concentric spiral samples keep the chosen address as close as possible
    // to the hand-authored anchor while testing more angles at larger radii.
    for(let ring=0;ring<=42;ring++) {
      const distance=ring*1.6, samples=ring===0?1:Math.ceil(Math.PI*2*distance/1.6);
      for(let i=0;i<samples;i++) {
        const angle=i*Math.PI*2/samples+ring*.61803398875;
        const px=x+Math.cos(angle)*distance,pz=z+Math.sin(angle)*distance;
        if(!free(px,pz,radius)||!preservesEarlierExits(px,pz,radius))continue;
        const yaw=exitYaw(px,pz,radius,preferred);
        if(yaw!==null)return {x:px,z:pz,yaw};
      }
    }
    throw new Error(`No open vehicle address near ${x}, ${z}`);
  }
  for(const [typeId,anchorX,anchorZ,preferredYaw] of ADDRESSES) {
    const type=byId.get(typeId),spawnY=type.mode==='hover'?type.hoverHeight:type.mode==='fly'?Math.max(2,type.hoverHeight||2):0;
    clearanceHeight=spawnY+(type.eyeHeight||3.5)+.5;
    const radius=radii.get(typeId),p=search(anchorX,anchorZ,radius,preferredYaw);
    const number=(serial.get(typeId)||0)+1;serial.set(typeId,number);
    const vehicle={id:`vehicle-${typeId}-${number}`,typeId,x:p.x,z:p.z,yaw:p.yaw,home:{x:p.x,z:p.z}};
    placed.push(vehicle);
    const dx=Math.sin(p.yaw),dz=-Math.cos(p.yaw);
    escapeLanes.push({a:{x:p.x-dx*6,z:p.z-dz*6},b:{x:p.x+dx*14,z:p.z+dz*14},radius});
  }
  return placed;
}
