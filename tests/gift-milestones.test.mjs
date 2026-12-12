import test from 'node:test';
import assert from 'node:assert/strict';
import {THREE} from '../dist/kit.js';
import {createGiftMilestones,GIFT_MILESTONES} from '../dist/gift-milestones.js';

function createStorage(){
 const data=new Map();
 return {data,getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value),removeItem:key=>data.delete(key)};
}
function world(t,storage){
 const milestones=createGiftMilestones({scene:new THREE.Scene(),terrain:{elevation:()=>0},park:{},storage});
 t.after(()=>milestones.dispose());
 return milestones;
}

test('each gift reward starts on, stays unlocked while off and can be enabled independently',t=>{
 const storage=createStorage(),m=world(t,storage);
 for(const {id,count} of GIFT_MILESTONES){
  m.setCount(count-1);
  assert.equal(m.isUnlocked(id),false);
  assert.equal(m.setEnabled(id,true),false);
  assert.equal(m.inspect().features[id],undefined);
  m.setCount(count);
  assert.equal(m.isEnabled(id),true);
  assert.equal(m.setEnabled(id,false),true);
  assert.equal(m.isUnlocked(id),true);
  assert.equal(m.inspect().features[id].enabled,false);
  assert.deepEqual(m.inspect().enabled,[]);
 }
 m.setCount(82);
 assert.equal(m.inspect().unlocked.length,8);
 assert.equal(m.collision.stats.triangles,0);
 assert.equal(m.board(),null);
 m.setEnabled('gondola',true);
 assert.ok(m.collision.stats.triangles>0);
 assert.deepEqual(m.inspect().enabled,['gondola']);
 m.setEnabled('gondola',false);
 assert.equal(m.collision.stats.triangles,0);
 m.setCount(0);
 assert.equal(storage.data.size,0);
 m.setCount(80);
 assert.equal(m.inspect().enabled.length,8);
});

test('independent tabs retain opt-outs without editing gifts or building disabled features on reload',t=>{
 const storage=createStorage(),a=world(t,storage),b=world(t,storage);
 storage.setItem('noel-ark-gifts-v1','["catch"]');
 a.setCount(80);b.setCount(80);
 a.setEnabled('fireworks',false);
 b.setEnabled('aurora',false);
 for(const key of storage.data.keys()){
  a.syncPreference(key);
  b.syncPreference(key);
 }
 const c=world(t,storage);c.setCount(80);
 for(const m of [a,b,c]){
  assert.equal(m.isEnabled('fireworks'),false);
  assert.equal(m.isEnabled('aurora'),false);
  assert.equal(m.inspect().enabled.length,6);
 }
 assert.equal(c.inspect().features.fireworks,undefined);
 const keys=[...storage.data.keys()];
 a.setEnabled('fireworks',true);
 for(const key of keys)c.syncPreference(key);
 assert.equal(c.isEnabled('fireworks'),true);
 assert.equal(c.isEnabled('aurora'),false);
 assert.equal(storage.getItem('noel-ark-gifts-v1'),'["catch"]');
});

test('storage failures leave controls usable for the current session',t=>{
 const fail=()=>{throw Error('unavailable');};
 const m=world(t,{getItem:fail,setItem:fail,removeItem:fail});
 m.setCount(10);
 assert.equal(m.isEnabled('bands'),true);
 assert.equal(m.setEnabled('bands',false),false);
 m.setCount(11);
 assert.equal(m.isEnabled('bands'),false);
 m.setEnabled('bands',true);
 assert.equal(m.isEnabled('bands'),true);
});
