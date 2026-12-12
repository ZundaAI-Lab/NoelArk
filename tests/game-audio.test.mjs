import test from 'node:test';
import assert from 'node:assert/strict';
import {createAudio} from '../dist/audio.js';
import {ROOMS} from '../dist/room-registry.js';
import {DRUM_CHART} from '../dist/harsh-games-7.js';
import {melody} from '../dist/harsh-games-0.js';

function game(id){
  const {experience}=ROOMS.find(r=>r.id===id);
  assert.equal(experience.audio,true);
  const events=[],notes=[],held=[],listeners=new Map();
  const ctx=new Proxy({}, {get:()=>()=>{}});
  const api={
    canvas:()=>({canvas:{style:{}},ctx,point:e=>e}),
    listen:(_,name,fn)=>listeners.set(name,fn),
    score(track){events.push(...track);return ()=>{};},
    cue:(...args)=>notes.push(args),
    sustain:(...args)=>held.push(args),
    onCleanup(){},loop(fn){this.tick=fn;}
  };
  experience.start(api);
  return {api,events,notes,held,press:(x,y)=>listeners.get('pointerdown')({x,y})};
}

test('the drum accompaniment follows delayed beats and leaves every rest silent',()=>{
  const {api,events,press,notes}=game('outer-3-3');
  assert.deepEqual(events.filter(e=>e[1]==='pluck').map(e=>e[0]),
    DRUM_CHART.filter(n=>!n.rest).map(n=>n.at));
  for(const n of DRUM_CHART.filter(n=>n.rest)){
    assert.ok(!events.some(([at])=>Math.abs(at-n.at)<.15));
  }
  const first=DRUM_CHART[0];
  api.tick(first.at);
  press([150,330,510][first.lane],330);
  press([150,330,510][first.lane],330);
  assert.deepEqual(notes.map(n=>n[0]),['drum','wood']);
});

test('the violin count-in and guide tones line up with all 14 bow strokes',()=>{
  const {events}=game('parcel-5');
  const beats=events.filter(e=>e[1]==='wood').map(e=>e[0]);
  assert.deepEqual(beats,[0,.5,1,1.5,...melody.map(n=>n.at)]);
  assert.deepEqual(events,[...events].sort((a,b)=>a[0]-b[0]));
});

test('lighthouse signal audio follows short, long, short flashes',()=>{
  const {api,held}=game('parcel-21');
  const durations=[];
  let duration=0;
  for(let i=0;i<310;i++){
    api.tick(.01,i/100);
    if(held.at(-1)[1])duration+=.01;
    else if(duration){durations.push(duration);duration=0;}
  }
  assert.equal(durations.length,3);
  durations.forEach((d,i)=>assert.ok(Math.abs(d-[.24,.78,.24][i])<.025));
});

test('synthesis starts on play, reuses held oscillators and stops on mute, hide and exit',t=>{
  const instances=[],oscillators=[];
  const param=()=>({setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},cancelScheduledValues(){},setTargetAtTime(value){this.target=value;}});
  const node=()=>({connect(){},disconnect(){},gain:param(),frequency:param(),delayTime:param()});
  class Context {
    constructor(){instances.push(this);this.currentTime=1;}
    createGain=node;
    createDelay=node;
    createBiquadFilter=node;
    createDynamicsCompressor(){return {connect(){},threshold:{},knee:{},ratio:{},attack:{},release:{}};}
    createOscillator(){
      const osc={...node(),start(at){this.startTime=at;},stop(at){this.stopTime=at??0;}};
      oscillators.push(osc);
      return osc;
    }
    async resume(){this.state='running';}
    async suspend(){this.state='suspended';}
  }
  const doc=new EventTarget();
  globalThis.document=doc;
  globalThis.AudioContext=Context;
  t.after(()=>{delete globalThis.document;delete globalThis.AudioContext;});
  const audio=createAudio();
  audio.cue('bell',660);
  assert.equal(instances.length,0);
  audio.beginGame();
  assert.equal(audio.isEnabled(),false);
  audio.sustain('string',440);
  audio.sustain('string',445);
  assert.equal(oscillators.length,1);
  assert.equal(oscillators[0].frequency.target,445);
  audio.setGameSound(false);
  assert.ok(oscillators[0].stopTime<1.05);
  audio.beginGame();
  audio.cue('drum',147);
  assert.equal(oscillators.length,1);
  audio.setGameSound(true);
  audio.cue('bell',330,.8,.1,.05);
  assert.equal(oscillators.length,5);
  assert.ok(oscillators.slice(1).every(o=>Math.abs(o.startTime-1.054)<1e-6));
  doc.hidden=true;doc.dispatchEvent(new Event('visibilitychange'));
  assert.ok(oscillators.every(o=>o.stopTime===0));
  audio.cue('wood',550);
  assert.equal(oscillators.length,5);
  doc.hidden=false;doc.dispatchEvent(new Event('visibilitychange'));
  audio.sustain('beacon',523);
  audio.endGame();
  audio.cue('bell',880);
  assert.equal(oscillators.length,6);
  assert.ok(oscillators.at(-1).stopTime<1.05);
  assert.equal(instances.length,1);
});
