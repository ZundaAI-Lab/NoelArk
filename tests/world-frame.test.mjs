import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const main=fs.readFileSync(new URL('../dist/main.js',import.meta.url),'utf8');
// Execute the real orchestration with lightweight renderers, without requiring WebGL.
function frameHarness(){
 const gameDialog={open:false},events={},languages=[],calls={updates:0,renders:0,water:0,queued:0};
 const noop=()=>{};
 const context=vm.createContext({
  $:()=>gameDialog,last:0,elapsed:0,frames:0,frameAccum:0,fps:60,
  requestAnimationFrame:()=>calls.queued++,onLanguageChange:fn=>languages.push(fn),
  window:{addEventListener:(name,fn)=>events[name]=fn},innerWidth:800,innerHeight:600,
  document:{hidden:false},interior:null,started:true,aerial:false,ride:null,doorTransition:null,
  audio:{stopBand:noop},yaw:0,mobility:{active:null},anyDialog:()=>gameDialog.open,player:{},markers:[],scene:{matrixWorldAutoUpdate:true,updateMatrixWorld:()=>calls.matrices=(calls.matrices??0)+1},
  renderPass:{scene:{background:{isColor:true}}},
  camera:{updateProjectionMatrix:noop},
  renderer:{info:{reset:noop},setSize:noop},composer:{render:()=>calls.renders++,setSize:noop},
  boundaryVeil:{update:noop},water:{update:noop,render:()=>calls.water++},milestones:{update:noop},
  terrain:{update:()=>calls.updates++},park:{update:noop},crowd:{update:noop},
  updateDoorTransition:noop,updateMovement:noop,updateVehicles:noop,updateCamera:noop,updateHud:noop
 });
 const start=main.indexOf('let hudTick='),end=main.indexOf('// Explicit diagnostics',start);
 assert.ok(start>=0&&end>start);
 vm.runInContext(main.slice(start,end),context);
 return {context,gameDialog,events,languages,calls,frame:now=>context.frame(now)};
}

test('outdoor cameras share a single matrix update, including after a failed render',()=>{
 const {context:c,calls,frame}=frameHarness();
 c.water.render=()=>assert.equal(c.scene.matrixWorldAutoUpdate,false);
 c.composer.render=()=>assert.equal(c.scene.matrixWorldAutoUpdate,false);
 frame(16);
 assert.equal(calls.matrices,1);
 assert.equal(c.scene.matrixWorldAutoUpdate,true);
 assert.equal(c.renderPass.clear,false);
 c.composer.render=()=>{throw new Error('render failed');};
 assert.throws(()=>frame(32),/render failed/);
 assert.equal(c.scene.matrixWorldAutoUpdate,true);
 c.interior={update(){}};
 c.renderPass.scene={background:null};
 c.composer.render=()=>assert.equal(c.scene.matrixWorldAutoUpdate,true);
 frame(48);
 assert.equal(calls.matrices,2);
 assert.equal(c.renderPass.clear,true);
});

test('playing a minigame pauses 3D work and closing it resumes without a time jump',()=>{
 const h=frameHarness();h.frame(16);
 const elapsed=h.context.elapsed;
 h.gameDialog.open=true;
 h.frame(32);h.frame(10000);h.frame(20000);
 assert.equal(h.calls.updates,1);assert.equal(h.calls.renders,1);assert.equal(h.calls.water,1);
 assert.equal(h.context.elapsed,elapsed);
 h.gameDialog.open=false;h.frame(20016);
 assert.equal(h.calls.updates,2);assert.equal(h.calls.renders,2);
 assert.ok(Math.abs(h.context.elapsed-elapsed-.016)<1e-9);
 assert.equal(h.calls.queued,5);
});
test('resize and language changes repaint a paused world once without advancing it',()=>{
 const h=frameHarness();h.frame(16);h.gameDialog.open=true;
 h.events.resize();h.frame(32);h.frame(48);
 assert.equal(h.calls.renders,2);assert.equal(h.calls.updates,1);
 h.languages.forEach(fn=>fn());h.frame(64);h.frame(80);
 assert.equal(h.calls.renders,3);assert.equal(h.calls.updates,1);
});

test('storage reset removes facility badges and relocks milestone displays',()=>{
 let hasGift=true,badge={remove(){badge=null;}},count=-1,buildingSyncs=0,reloads=0,passportReads=0,passportRefreshes=0;
 const events={};
 const context=vm.createContext({
  gifts:{get count(){return hasGift?1:0;},has:()=>hasGift,reload(){hasGift=false;reloads++;}},
  milestones:{setCount:value=>count=value,syncPreference:()=>false},syncGondolaMap(){},worldNeedsRender:false,
  giftMilestoneDialog:{refresh(){}},renderShopDirectory(){},
  document:{querySelectorAll:()=>[{dataset:{facility:'catch'},querySelector:()=>badge}]},
  window:{addEventListener:(name,fn)=>events[name]=fn},GIFT_STORAGE_KEY:'gifts',
  rewardedBuildings:{sync:()=>buildingSyncs++},
  PASSPORT_STORAGE_KEY:'passport',stamps:new Set(['old']),
  readPassport(){passportReads++;return new Set();},refreshPassport(){passportRefreshes++;}
 });
 vm.runInContext(main.slice(main.indexOf('function refreshRewardControls(){')),context);
 assert.equal(count,1);
 events.storage({key:'gifts'});
 assert.equal(count,0);assert.equal(badge,null);assert.equal(buildingSyncs,1);
 assert.equal(context.worldNeedsRender,true);
 events.storage({key:null});assert.equal(reloads,2);
 events.storage({key:'unrelated'});assert.equal(reloads,2);
 assert.equal(passportReads,1);assert.equal(passportRefreshes,1);
 events.storage({key:'passport'});assert.equal(passportReads,2);assert.equal(reloads,2);
 assert.equal(vm.runInContext('stamps.size',context),0);
});
