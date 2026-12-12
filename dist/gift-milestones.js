import {createMilestoneBands} from './milestone-bands.js';
import {createMilestoneBoats} from './milestone-boats.js';
import {createMilestoneGondola} from './milestone-gondola.js';
import {createMilestoneAurora} from './milestone-aurora.js';
import {createMilestoneFestival} from './milestone-festival.js';
import {createMilestoneTreeLights} from './milestone-trees.js';
import {createMilestoneNeonArt} from './milestone-neon-art.js';
import {createMilestoneFireworks} from './milestone-fireworks.js';
import {createVehicleWorldCollision} from './vehicle-world-collision.js';

// This table is the sole authority for gift unlock thresholds.
export const GIFT_MILESTONES=Object.freeze([
  {id:'bands',count:10},{id:'boats',count:20},{id:'gondola',count:30},
  {id:'treeLights',count:40},{id:'aurora',count:50},{id:'neonArt',count:60},{id:'festival',count:70},{id:'fireworks',count:80}
]);

// The saved gifts are the only source of progress. Components never receive
// the player controls or a storage handle; earning a gift cannot move a camera.
const preferenceKey=id=>'noel-ark-reward-off-v1:'+id;

export function createGiftMilestones({scene,terrain,park,audio,buildings=[],storage}){
  if(storage===undefined){try{storage=globalThis.localStorage;}catch{storage=null;}}
  const factories={bands:createMilestoneBands,boats:createMilestoneBoats,
    gondola:createMilestoneGondola,treeLights:createMilestoneTreeLights,aurora:createMilestoneAurora,
    neonArt:createMilestoneNeonArt,festival:createMilestoneFestival,fireworks:createMilestoneFireworks};
  const parts=new Map(),enabled=new Set(),worlds=new Map();
  let count=0,high=true,disposed=false;
  // Store only opt-outs, one key per reward so concurrent tabs cannot overwrite
  // choices for unrelated rewards. Gift progress remains independent.
  const disabled=new Set();
  function readPreference(id){
    try{
      if(storage?.getItem(preferenceKey(id))==='1')disabled.add(id);
      else disabled.delete(id);
    }catch{/* Keep the current session's selection if storage is unavailable. */}
  }
  for(const {id} of GIFT_MILESTONES)readPreference(id);
  function savePreference(id){
    if(!storage)return false;
    try{
      if(disabled.has(id))storage.setItem(preferenceKey(id),'1');
      else storage.removeItem(preferenceKey(id));
      return true;
    }catch{return false;}
  }
  function isUnlocked(id){
    return !disposed&&GIFT_MILESTONES.some(step=>step.id===id&&count>=step.count);
  }
  // Apply immediately even if saving fails. The dialog reports unsaved changes.
  function setEnabled(id,on){
    if(!isUnlocked(id))return false;
    if(on)disabled.delete(id);else disabled.add(id);
    sync(true);
    return savePreference(id);
  }
  function syncPreference(key){
    const step=GIFT_MILESTONES.find(item=>preferenceKey(item.id)===key);
    if(!step||!isUnlocked(step.id))return false;
    readPreference(step.id);
    sync(true);
    return true;
  }
  function setCount(value,{immediate=false}={}){
    if(disposed)return;
    count=Number.isFinite(value)?Math.max(0,Math.floor(value)):0;
    for(const step of GIFT_MILESTONES){
      // A reward that is earned again after a reset starts enabled.
      if(count<step.count&&disabled.delete(step.id))savePreference(step.id);
    }
    sync(immediate);
  }
  function sync(immediate){
    for(const step of GIFT_MILESTONES){
      const on=count>=step.count&&!disabled.has(step.id);
      if(on&&!parts.has(step.id)){
        const part=factories[step.id](scene,{terrain,park,audio,buildings});
        parts.set(step.id,part);part.setQuality(high);
        const collision=part.collision||(part.collisionRoots?.length?createVehicleWorldCollision(part.collisionRoots):null);
        if(collision)worlds.set(step.id,collision);
      }
      if(on===enabled.has(step.id))continue;
      parts.get(step.id)?.setEnabled(on,{immediate});
      if(on)enabled.add(step.id);else enabled.delete(step.id);
    }
  }
  const collision={
    contact(x,y,z,r,h,any=false){let best=null;for(const[id,w]of worlds){if(!enabled.has(id))continue;const hit=w.contact(x,y,z,r,h,any);if(hit&&any)return hit;if(hit&&(!best||hit.depth>best.depth))best=hit;}return best;},
    overlaps(...args){for(const[id,w]of worlds)if(enabled.has(id)&&w.overlaps(...args))return true;return false;},
    contains(...args){for(const[id,w]of worlds)if(enabled.has(id)&&w.contains(...args))return true;return false;},
    sweepVertical(x,z,r,h,oldY,targetY){let result=null;for(const[id,w]of worlds){if(!enabled.has(id))continue;const hit=w.sweepVertical(x,z,r,h,oldY,targetY);if(hit!==null&&(result===null||(targetY<oldY?hit>result:hit<result)))result=hit;}return result;},
    get stats(){return Object.fromEntries(['triangles','meshes','cells'].map(k=>[k,[...worlds].reduce((s,[id,w])=>s+(enabled.has(id)?w.stats?.[k]||0:0),0)]));}
  };
  return {
    collision,setCount,isUnlocked,setEnabled,syncPreference,
    // Read-only feature state for UI; never inspect geometry or create features when rendering.
    isEnabled(id){return enabled.has(id);},
    setQuality(value){high=!!value;for(const p of parts.values())p.setQuality(high);},
    update(t,dt,context){if(disposed)return;for(const[id,p]of parts)if(enabled.has(id))p.update(t,dt,context);},
    nearest(player){return enabled.has('gondola')?parts.get('gondola').nearest(player):null;},
    board(id){return enabled.has('gondola')?parts.get('gondola').board(id):null;},
    ridePose(token){return parts.get('gondola')?.ridePose(token)||null;},
    disembark(token){return parts.get('gondola')?.disembark(token)||null;},
    get gondola(){return parts.get('gondola')||null;},
    inspect(){return {count,quality:high?'high':'low',unlocked:GIFT_MILESTONES.filter(s=>isUnlocked(s.id)).map(s=>s.id),enabled:[...enabled],features:Object.fromEntries([...parts].map(([id,p])=>[id,p.inspect()]))};},
    dispose(){if(disposed)return;disposed=true;for(const p of parts.values())p.dispose();parts.clear();enabled.clear();worlds.clear();}
  };
}
