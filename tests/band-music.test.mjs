import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.js';
import {createAudio} from '../dist/audio.js';
import {createMilestoneBands} from '../dist/milestone-bands.js';
import {BAND_RANGE,playBandStep} from '../dist/band-music.js';

test('each arrangement uses every instrument on its stage and repeats cleanly after eight bars',t=>{
  const bands=createMilestoneBands(new THREE.Scene());
  t.after(()=>bands.dispose());
  const ensembles=bands.inspect().ensembles;
  assert.equal(ensembles.length,6);
  for(const {id,instruments} of ensembles){
    const score=start=>{
      const notes=[];
      for(let s=0;s<64;s++)playBandStep(id,instruments,start+s,(part,pitch,length,level)=>{
        assert.ok(Number.isFinite(pitch)&&pitch>24&&pitch<100);
        assert.ok(length>0&&level>0);
        notes.push([s,part,pitch,length,level]);
      });
      return notes;
    };
    const phrase=score(0);
    assert.deepEqual(new Set(phrase.map(n=>n[1])),new Set(instruments),id);
    assert.deepEqual(phrase,score(64),id);
  }
});

test('the nearest stage tracks the listener, with silence indoors, above the band and after disabling',t=>{
  let playing=null,stops=0;
  const audio={
    updateBand(band,p,yaw,distance){
      playing={band,p,yaw,distance};return band.id;
    },
    stopBand(){playing=null;stops++;}
  };
  const bands=createMilestoneBands(new THREE.Scene(),{audio});
  t.after(()=>bands.dispose());
  const context={player:{x:-51,z:80},yaw:.2,hearBands:true,audible:false};
  const update=()=>bands.update(2,.05,context);
  update();assert.equal(playing,null);
  bands.setEnabled(true);update();
  assert.equal(playing.band.id,'gift-corner');assert.equal(playing.distance,3);
  assert.equal(playing.yaw,.2);
  for(const member of playing.band.members){
    assert.ok(Math.hypot(member.position.x+51,member.position.z-77)<2);
  }
  context.altitude=4;update();assert.equal(playing.distance,5);
  context.altitude=BAND_RANGE;update();assert.equal(playing,null);
  context.altitude=0;context.player.z=77+BAND_RANGE;update();assert.equal(playing,null);
  context.player.z=80;update();context.outdoors=false;update();assert.equal(playing,null);
  context.outdoors=true;update();bands.setEnabled(false);assert.equal(playing,null);
  assert.equal(stops,3);
});

test('band audio starts without music and has its own scheduler, panning and teardown',async t=>{
  const timers=new Set(),sources=[],pans=[];
  const doc=new EventTarget();
  const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},
    cancelScheduledValues(){},setTargetAtTime(value){this.target=value;}});
  const node=()=>({connect(){},disconnect(){},gain:param(),frequency:param(),delayTime:param(),Q:param()});
  class Context {
    currentTime=1;state='running';
    createGain=node;createBiquadFilter=node;createDelay=node;
    createDynamicsCompressor(){return {...node(),threshold:{},knee:{},ratio:{},attack:{},release:{}};}
    createStereoPanner(){const pan=param();pans.push(pan);return {...node(),pan};}
    createPeriodicWave(real,imag){return imag;}
    createOscillator(){
      const osc={...node(),detune:param(),start(at){this.at=at;},stop(at){this.end=at??0;},setPeriodicWave(wave){this.wave=wave;}};
      sources.push(osc);return osc;
    }
    async resume(){this.state='running';}
    async suspend(){this.state='suspended';}
  }
  const {setInterval,clearInterval}=globalThis;
  Object.assign(globalThis,{document:doc,AudioContext:Context,
    setInterval(fn){timers.add(fn);return fn;},clearInterval(fn){timers.delete(fn);}});
  t.after(()=>{delete globalThis.document;delete globalThis.AudioContext;Object.assign(globalThis,{setInterval,clearInterval});});
  const audio=createAudio(),bands=createMilestoneBands(new THREE.Scene(),{audio});
  const context={player:{x:-46,z:77},audible:true,yaw:0};
  const update=()=>bands.update(0,.05,context);
  bands.setEnabled(true);update();assert.equal(timers.size,0);
  audio.startAmbience();update();
  assert.equal(audio.isEnabled(),false);assert.equal(timers.size,1);
  assert.ok(sources.filter(s=>s.wave).length>=4);
  assert.ok(pans.every(p=>p.target<0));
  context.yaw=Math.PI;update();assert.ok(pans.every(p=>p.target>0));
  const organ=sources.find(s=>s.wave),end=organ.end;
  audio.toggle();await Promise.resolve();assert.equal(timers.size,2);
  audio.toggle();assert.equal(timers.size,1);assert.equal(organ.end,end);
  doc.hidden=true;doc.dispatchEvent(new Event('visibilitychange'));
  assert.equal(timers.size,0);assert.ok(organ.end<end);
  doc.hidden=false;doc.dispatchEvent(new Event('visibilitychange'));await Promise.resolve();update();
  assert.equal(timers.size,1);
  bands.dispose();assert.equal(timers.size,0);
});
