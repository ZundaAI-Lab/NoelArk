import test from 'node:test';
import assert from 'node:assert/strict';
import {SECTIONS,BGM_BARS,LOOP_BEATS,BGM_TEMPO,compileScore,parseChord,parsePhrase,noteToMidi} from '../dist/bgm-score.js';
import {createAudio} from '../dist/audio.js';

test('the soundtrack is a 64-bar loop with exactly four beats in every bar',()=>{
  assert.equal(BGM_BARS,64);assert.equal(LOOP_BEATS,256);
  for(const section of SECTIONS){
    assert.equal(section.melody.length,section.chords.length,section.id);
    section.melody.forEach((bar,i)=>assert.equal(parsePhrase(bar).beats,4,`${section.id} bar ${i+1}`));
    for(const bar of section.chords)for(const symbol of bar.split(' '))parseChord(symbol);
  }
  const {events,beats}=compileScore();
  assert.equal(beats,256);
  assert.ok(events.every(e=>e.beat>=0&&e.beat<256&&Number.isFinite(e.offset)&&e.vel>0));
  assert.deepEqual(events,[...events].sort((a,b)=>a.beat-b.beat));
});

test('every melody note that starts with a chord is a tone of that chord',()=>{
  let bar=0;
  for(const section of SECTIONS){
    section.chords.forEach((symbols,i)=>{
      const segments=symbols.split(' '),length=4/segments.length;
      for(const note of parsePhrase(section.melody[i]).notes){
        if(note.beat%length!==0)continue;
        const chord=parseChord(segments[note.beat/length],section.transpose||0);
        assert.ok(chord.pcs.includes((note.midi+(section.transpose||0))%12),`bar ${bar+i+1} ${chord.symbol}`);
      }
    });
    bar+=section.chords.length;
  }
});

test('the last chord is the dominant of the first, so the loop resolves into bar 1',()=>{
  const first=parseChord(SECTIONS[0].chords[0].split(' ')[0]);
  const last=parseChord(SECTIONS.at(-1).chords.at(-1).split(' ').at(-1));
  assert.equal((last.root+5)%12,first.root);
  assert.equal(noteToMidi('a4'),69);assert.equal(noteToMidi('bb4'),70);assert.equal(noteToMidi('f#5'),78);
});

test('the scheduler plays past the loop point without gaps, backlog or runaway voices',async t=>{
  const started=[];let now=0,interval=null,live=new Set();
  const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},cancelScheduledValues(){},setTargetAtTime(){}});
  const node=()=>({connect(){},disconnect(){},gain:param(),frequency:param(),Q:param(),pan:param(),delayTime:param()});
  const source=extra=>{
    const s={...node(),detune:param(),...extra,start(at){if(at<now-1e-9)throw Error('scheduled in the past');started.push(at);live.add(s);},stop(at){s.end=at??now;}};
    return s;
  };
  class Context{
    sampleRate=8000;state='suspended';get currentTime(){return now;}
    createGain=node;createDelay=node;createBiquadFilter=node;createStereoPanner=node;createConvolver=node;
    createDynamicsCompressor(){return {connect(){},threshold:{},knee:{},ratio:{},attack:{},release:{}};}
    createOscillator(){return source();}
    createBufferSource(){return source();}
    createBuffer(channels,length){const data=Array.from({length:channels},()=>new Float32Array(length));return {getChannelData:i=>data[i]};}
    async resume(){this.state='running';}
    async suspend(){this.state='suspended';}
  }
  const saved={set:globalThis.setInterval,clear:globalThis.clearInterval};
  globalThis.document=new EventTarget();globalThis.AudioContext=Context;
  globalThis.setInterval=fn=>{interval=fn;return 1;};globalThis.clearInterval=()=>{interval=null;};
  t.after(()=>{delete globalThis.document;delete globalThis.AudioContext;globalThis.setInterval=saved.set;globalThis.clearInterval=saved.clear;});
  const audio=createAudio();
  assert.equal(audio.toggle(),true);
  await new Promise(resolve=>setImmediate(resolve));
  assert.ok(interval);
  const loopSeconds=LOOP_BEATS*60/BGM_TEMPO;let peak=0;
  while(now<loopSeconds+20){
    now+=.08;interval();
    for(const s of live)if(s.end!==undefined&&s.end<=now){live.delete(s);s.onended?.();}
    peak=Math.max(peak,live.size);
  }
  started.sort((a,b)=>a-b);
  let gap=0;for(let i=1;i<started.length;i++)gap=Math.max(gap,started[i]-started[i-1]);
  assert.ok(gap<1.5,`longest silence ${gap}s`);
  assert.ok(started.some(at=>at>loopSeconds+.1&&at<loopSeconds+1),'bar 1 starts again after the loop');
  assert.ok(peak<400,`${peak} live sources`);
  audio.toggle();assert.equal(interval,null);
});
