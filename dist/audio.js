// Original 64-bar soundtrack (bgm-score.js), synthesized locally after a gesture.
// No recorded tracks, downloads, or audio are started on page load.
import { createBandPlayer } from './band-music.js';
import { compileScore, BGM_TEMPO, LOOP_BEATS } from './bgm-score.js';

export function createAudio(onEnabledChange) {
  let context = null, master = null, instrumentBus = null, musicBus = null, gameBus = null;
  let enabled = false, timer = null, noiseBuffer = null;
  const voices = new Set();
  let townStarted = false, bands = null, musicConnected = false;
  // The effects echo keeps the original tempo-synced timing of the town cues.
  const echoBeat = 60 / 74;
  const score = compileScore(), secondsPerBeat = 60 / BGM_TEMPO, loopSeconds = LOOP_BEATS * secondsPerBeat;
  let cursor = 0, loopStart = 0;
  const hz = midi => 440 * 2 ** ((midi - 69) / 12);

  function init() {
    if (context) return true;
    const AudioContextClass = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AudioContextClass) return false;
    try {
      context = new AudioContextClass();
      master = context.createGain(); master.gain.value = 0;
      const compressor = context.createDynamicsCompressor();
      compressor.threshold.value = -19; compressor.knee.value = 16;
      compressor.ratio.value = 3; compressor.attack.value = .012; compressor.release.value = .3;
      master.connect(compressor); compressor.connect(context.destination);
      // Timing cues bypass the square's echo and the town music switch.
      gameBus = context.createGain();
      gameBus.gain.value = .55;
      gameBus.connect(compressor);
      instrumentBus = context.createGain(); instrumentBus.gain.value = .6;
      instrumentBus.connect(master);
      musicBus = context.createGain(); musicBus.gain.value=focused?0:1;
      // Street musicians go directly to the limiter, independent of both sound switches.
      bands = createBandPlayer(context, compressor, musicNote, envelope);
      // A low, filtered echo suggests an open snowy square without a long wash.
      const delay = context.createDelay(2), feedback = context.createGain();
      const wet = context.createGain(), lowpass = context.createBiquadFilter();
      delay.delayTime.value = echoBeat * .75; feedback.gain.value = .22; wet.gain.value = .19;
      lowpass.type = 'lowpass'; lowpass.frequency.value = 2900;
      instrumentBus.connect(delay); delay.connect(lowpass); lowpass.connect(wet); wet.connect(master);
      lowpass.connect(feedback); feedback.connect(delay);
      return true;
    } catch { context = null; return false; }
  }

  function voice(midi, at, duration, volume, type = 'sine', attack = .006, bus = instrumentBus) {
    if (!context || voices.size > 100) return;
    const osc = context.createOscillator(), envelope = context.createGain();
    osc.type = type; osc.frequency.value = hz(midi);
    envelope.gain.setValueAtTime(0, at);
    envelope.gain.linearRampToValueAtTime(volume, at + attack);
    envelope.gain.exponentialRampToValueAtTime(.0001, at + duration);
    osc.connect(envelope); envelope.connect(bus);
    const entry = { osc, envelope }; voices.add(entry);
    osc.onended = () => { osc.disconnect(); envelope.disconnect(); voices.delete(entry); };
    osc.start(at); osc.stop(at + duration + .03);
    return () => { try { osc.stop(); } catch {} };
  }

  function bell(midi, at, volume = .09, bus = instrumentBus) {
    voice(midi, at, 2.4, volume, 'sine', .006, bus);
    voice(midi + 12, at, .85, volume * .22, 'sine', .006, bus);
    voice(midi + 19, at, .31, volume * .055, 'sine', .006, bus);
  }

  function schedule() {
    if (!enabled || !context || context.state !== 'running' || document.hidden) return;
    scheduleMusic();
  }

  function clearScheduler() { if (timer !== null) clearInterval(timer); timer = null; }
  function beginScheduler() {
    clearScheduler(); alignMusic();
    schedule(); timer = setInterval(schedule, 80);
  }
  function silenceVoices(includeGame = true) {
    for (const v of voices) {
      if (v.game && !includeGame) continue;
      v.osc.stop();
      voices.delete(v);
    }
    if (includeGame) sustained.clear();
  }
  function stop() {
    enabled = false; clearScheduler(); onEnabledChange?.(false);
    if (!context) return;
    const now = context.currentTime;
    master.gain.cancelScheduledValues(now); master.gain.setTargetAtTime(0, now, .035);
    silenceVoices(false);
  }
  // Starting the tour is a user gesture even if BGM is never switched on.
  function startAmbience() {
    if (!init()) return;
    townStarted = true;
    if (!document.hidden && context.state !== 'running') context.resume().catch(() => {});
  }
  function stopBand() { bands?.stop(); }
  function updateBand(band, player, yaw, distance, time) {
    if (!townStarted || document.hidden || inGame) { stopBand(); return null; }
    return bands.update(band, player, yaw, distance, time);
  }
  function toggle() {
    if (enabled) { stop(); return false; }
    if (!init()) { onEnabledChange?.(false); return false; }
    // Defer the long hall impulse until the soundtrack is actually requested.
    if (!musicConnected) { connectMusic(); musicConnected = true; }
    enabled = true; onEnabledChange?.(true);
    context.resume().then(() => {
      if (!enabled) return;
      if (document.hidden) { context.suspend().catch(() => {}); return; }
      master.gain.cancelScheduledValues(context.currentTime);
      master.gain.setTargetAtTime(.65, context.currentTime, .2);
      beginScheduler();
    }).catch(stop);
    return true;
  }
  function play(name = 'bell') {
    if (!enabled || !context || context.state !== 'running' || document.hidden) return;
    const at = context.currentTime + .01;
    if (/^bell[0-3]$/.test(name)) bell([72,76,79,83][Number(name.slice(-1))], at, .11);
    else if (name === 'win') [74,78,81,86].forEach((n,i) => bell(n, at + i * .16, .12));
    else if (name === 'chime') [81,86].forEach((n,i) => bell(n, at + i * .13, .07));
    else if (name === 'click') voice(86, at, .1, .035);
    else bell(81, at, .09);
  }
  document.addEventListener('visibilitychange', () => {
    if (!context) return;
    if (document.hidden) {
      clearScheduler(); bands?.stop(true); silenceVoices(); context.suspend().catch(() => {});
    } else if (townStarted || enabled || (inGame && gameSound)) {
      context.resume().then(() => { if (enabled && !document.hidden) beginScheduler(); }).catch(stop);
    }
  });
  function tone(frequency, duration=.25, type='sine', volume=.08) {
    if (!enabled || !context || context.state !== 'running' || document.hidden) return;
    if (![frequency,duration,volume].every(Number.isFinite) || frequency <= 0) return;
    const midi=69+12*Math.log2(Math.max(30,Math.min(12000,frequency))/440);
    return voice(midi,context.currentTime+.005,Math.max(.03,Math.min(4,duration)),Math.max(0,Math.min(.12,volume)),['sine','triangle','square','sawtooth'].includes(type)?type:'sine');
  }
  let fireworkNoise=null;
  function firework(strength=.65,delay=0){
    if(!enabled||!context||context.state!=='running'||document.hidden)return;
    if(!Number.isFinite(strength)||!Number.isFinite(delay)||voices.size>96)return;
    if(!fireworkNoise){
      fireworkNoise=context.createBuffer(1,Math.ceil(context.sampleRate*1.6),context.sampleRate);
      const samples=fireworkNoise.getChannelData(0);
      for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    }
    const at=context.currentTime+Math.max(0,Math.min(1.5,delay));
    const source=context.createBufferSource(),filter=context.createBiquadFilter(),envelope=context.createGain();
    const volume=Math.max(0,Math.min(1,strength))*.19;
    source.buffer=fireworkNoise;filter.type='lowpass';
    filter.frequency.setValueAtTime(850,at);filter.frequency.exponentialRampToValueAtTime(90,at+1.4);
    envelope.gain.setValueAtTime(0,at);envelope.gain.linearRampToValueAtTime(volume,at+.018);
    envelope.gain.exponentialRampToValueAtTime(.0001,at+1.5);
    source.connect(filter);filter.connect(envelope);envelope.connect(instrumentBus);
    const entry={osc:source,envelope};voices.add(entry);
    source.onended=()=>{source.disconnect();filter.disconnect();envelope.disconnect();voices.delete(entry);};
    source.start(at);source.stop(at+1.6);
    voice(30,at,.95,volume*.65,'sine',.01);
  }
  // The play gesture unlocks cues even when the town soundtrack hasn't been started.
  let focused=false, inGame=false, gameSound=true;
  const sustained = new Map();
  function focusExperience(value){
    focused=!!value;
    if(musicBus&&context)musicBus.gain.setTargetAtTime(focused?0:1,context.currentTime,.07);
  }
  function clearGame(finished=false){
    sustained.clear();
    for(const v of voices)if(v.game){
      // Let the very last strike speak before fading the results screen in.
      const at=context.currentTime+(finished?.13:0);
      v.envelope.gain.cancelScheduledValues(at);
      v.envelope.gain.setTargetAtTime(0,at,.004);
      v.osc.stop(at+.023);
    }
  }
  function setGameSound(on){
    gameSound=!!on;
    if(!on)clearGame();
    else if(inGame){
      if(!init())gameSound=false;
      else if(!document.hidden)context.resume().catch(()=>{});
    }
    return gameSound;
  }
  function beginGame(){
    clearGame();
    stopBand();
    inGame=true;
    focusExperience(true);
    setGameSound(gameSound);
  }
  function endGame(finished=false){
    inGame=false;
    clearGame(finished);
    focusExperience(false);
  }
  function audible(){
    return inGame && gameSound && context && context.state!=='closed' && !document.hidden;
  }
  function partial(freq,at,shape='sine'){
    const osc=context.createOscillator(), envelope=context.createGain();
    osc.type=shape;
    osc.frequency.setValueAtTime(freq,at);
    envelope.gain.setValueAtTime(0,at);
    osc.connect(envelope);
    envelope.connect(gameBus);
    const entry={osc,envelope,game:true};
    voices.add(entry);
    osc.onended=()=>{
      voices.delete(entry);
      osc.disconnect();
      envelope.disconnect();
    };
    return entry;
  }

  // One audio-clock onset per note, including all its partials and transients.
  function cue(kind,freq,length=.5,level=.09,delay=0){
    if(!audible() || voices.size>92 || ![freq,length,level,delay].every(Number.isFinite))return;
    if(freq<30 || freq>4000 || level<=0)return;
    const at=context.currentTime+.004+Math.max(0,Math.min(delay,.25));
    const duration=Math.max(.06,Math.min(length,3)), peak=Math.min(.18,level);
    function sound(ratio,amplitude,decay=1,attack=.004,shape='sine',bend=1){
      const {osc,envelope}=partial(freq*ratio,at,shape);
      const gain=envelope.gain,end=at+Math.max(.04,duration*decay);
      if(bend!==1)osc.frequency.exponentialRampToValueAtTime(freq*ratio*bend,at+.048);
      gain.linearRampToValueAtTime(peak*amplitude,at+attack);
      if(kind==='bow'){
        // A restrained 5.6 Hz vibrato that develops after the bow attack.
        for(let i=0;i<duration*45-5;i++){
          const t=.09+i/45;
          const vibrato=.005*Math.min(1,(t-.09)*8)*Math.sin(2*Math.PI*5.6*t);
          osc.frequency.linearRampToValueAtTime(freq*ratio*(1+vibrato),at+t);
        }
        gain.linearRampToValueAtTime(peak*amplitude*.7,at+duration*.71);
      }else if(kind==='bell'||kind==='pluck'||kind==='bass'){
        gain.exponentialRampToValueAtTime(peak*amplitude*.16,at+(end-at)*.52);
      }
      gain.exponentialRampToValueAtTime(.0001,end);
      osc.start(at);
      osc.stop(end+.01);
    }
    switch(kind){
      case 'bell':
        sound(1,1); sound(2.01,.32,.62); sound(2.72,.21,.35); sound(4.07,.12,.2);
        break;
      case 'bow':
        sound(1,.74,1,.032,'triangle'); sound(2,.25,1,.024); sound(3,.13,1,.038);
        break;
      case 'drum':
        sound(1.85,1,1,.002,'sine',.54); sound(2.5,.32,.42,.003,'triangle',.65);
        sound(7.2,.2,.13,.001,'triangle',.5);
        break;
      case 'wood':
        sound(1,1,1,.002,'triangle'); sound(1.51,.36,.48,.002);
        break;
      case 'pluck':
        sound(1,1); sound(2,.33,.6); sound(3,.13,.35,.002,'triangle');
        break;
      case 'bass':
        sound(1,1,1,.012,'triangle'); sound(2,.22,.6);
        break;
    }
  }
  // Held notes follow press/release or a moving tuning peg, without stacking tones.
  function sustain(key,freq,level=.065){
    if(!audible())return;
    const at=context.currentTime;
    let note=sustained.get(key);
    if(!freq){
      if(!note)return;
      note.envelope.gain.setTargetAtTime(0,at,.008);
      note.osc.stop(at+.05);
      sustained.delete(key);
    }else if(Number.isFinite(freq)&&freq>=30&&freq<=4000){
      if(!note){
        if(voices.size>96)return;
        note=partial(freq,at);
        sustained.set(key,note);
        note.envelope.gain.setTargetAtTime(level,at,.006);
        note.osc.start(at);
      }else if(note.freq!==freq){
        note.osc.frequency.setTargetAtTime(freq,at,.01);
      }
      note.freq=freq;
    }
  }
  // ---- Soundtrack engine ----------------------------------------------------
  // Dry music runs to the master; a generated hall reverb gives the square its
  // space. Without convolver support the music falls back to the effects echo.
  function connectMusic() {
    if (!context.createConvolver || !context.createBuffer) { musicBus.connect(instrumentBus); return; }
    const level = context.createGain(); level.gain.value = 1.05;
    const send = context.createGain(); send.gain.value = .34;
    const reverb = context.createConvolver(), tone = context.createBiquadFilter();
    reverb.buffer = hallImpulse(3.4);
    tone.type = 'lowpass'; tone.frequency.value = 5200;
    musicBus.connect(level); level.connect(master);
    level.connect(send); send.connect(reverb); reverb.connect(tone); tone.connect(master);
  }
  function hallImpulse(seconds) {
    const rate = context.sampleRate, length = Math.ceil(rate * seconds), predelay = Math.floor(rate * .022);
    const impulse = context.createBuffer(2, length, rate);
    for (let channel = 0; channel < 2; channel++) {
      const data = impulse.getChannelData(channel);
      let smooth = 0;
      for (let i = predelay; i < length; i++) {
        const t = (i - predelay) / (length - predelay);
        // Darkens as it decays, like a snowy, soft-walled hall.
        smooth += (Math.random() * 2 - 1 - smooth) * (.62 - .5 * t);
        data[i] = smooth * Math.exp(-5.2 * t) * (1 - t);
      }
    }
    return impulse;
  }
  function noise() {
    if (!noiseBuffer && context.createBuffer) {
      noiseBuffer = context.createBuffer(1, Math.ceil(context.sampleRate * 2), context.sampleRate);
      const samples = noiseBuffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    }
    return noiseBuffer;
  }
  // One music note: its sources, filters and envelopes, released together.
  function musicNote(pan = 0, bus = musicBus, registry = voices) {
    const nodes = [], sources = [];
    let out = bus;
    if (pan !== null && context.createStereoPanner) {
      const panner = context.createStereoPanner(); panner.pan.value = Math.max(-1, Math.min(1, pan));
      panner.connect(bus); nodes.push(panner); out = panner;
    }
    const note = {
      out,
      gain() { const g = context.createGain(); g.gain.value = 0; nodes.push(g); return g; },
      filter(type, frequency, q = .7) {
        const f = context.createBiquadFilter(); f.type = type; f.frequency.value = frequency;
        if (f.Q) f.Q.value = q; nodes.push(f); return f;
      },
      osc(type, frequency, at, detune = 0) {
        const o = context.createOscillator(); o.type = type; o.frequency.value = frequency;
        if (detune && o.detune) o.detune.value = detune;
        sources.push(o); o.start(at); return o;
      },
      noise(at) {
        const buffer = noise(); if (!buffer || !context.createBufferSource) return null;
        const source = context.createBufferSource(); source.buffer = buffer;
        sources.push(source); source.start(at, Math.random() * 1.5); return source;
      },
      // A gentle vibrato that arrives after the attack, shared by a note's oscillators.
      vibrato(oscillators, at, cents) {
        if (!oscillators.every(o => o.detune)) return;
        const lfo = note.osc('sine', 5.1, at), depth = note.gain();
        depth.gain.setValueAtTime(0, at); depth.gain.linearRampToValueAtTime(cents, at + .45);
        lfo.connect(depth); for (const o of oscillators) depth.connect(o.detune);
      },
      finish(end) {
        if (!sources.length) return;
        const entry = { osc: { stop(at) { for (const source of sources) { try { source.stop(at); } catch {} } } } };
        registry.add(entry);
        sources[0].onended = () => {
          for (const node of [...sources, ...nodes]) { try { node.disconnect(); } catch {} }
          registry.delete(entry);
        };
        for (const source of sources) source.stop(end);
      }
    };
    return note;
  }
  // Attack, optional decay toward a sustain ratio until release, then fade out.
  function envelope(param, at, attack, peak, releaseAt, release, sustain = 1) {
    const top = Math.max(.0002, peak), held = Math.max(at + attack + .01, releaseAt);
    param.setValueAtTime(0, at);
    param.linearRampToValueAtTime(top, at + attack);
    param.exponentialRampToValueAtTime(Math.max(.0001, top * sustain), held);
    param.exponentialRampToValueAtTime(.0001, held + release);
    return held + release;
  }
  const panFor = midi => ((midi * 7) % 11 - 5) / 12;
  const instruments = {
    pad(ev, at, seconds) {
      const n = musicNote(panFor(ev.midi) * .9), f = hz(ev.midi), amp = n.gain();
      const lowpass = n.filter('lowpass', 650, .5), attack = Math.min(.75, seconds * .35);
      lowpass.frequency.setValueAtTime(650, at);
      lowpass.frequency.linearRampToValueAtTime(1150 + 700 * ev.vel, at + attack);
      for (const detune of [-8, 8]) n.osc('sawtooth', f, at, detune).connect(lowpass);
      const sub = n.gain(); sub.gain.value = .3; n.osc('triangle', f / 2, at).connect(sub); sub.connect(lowpass);
      lowpass.connect(amp); amp.connect(n.out);
      n.finish(envelope(amp.gain, at, attack, .0105 * ev.vel, at + seconds, 1.15, .82) + .05);
    },
    celesta(ev, at) {
      const n = musicNote(panFor(ev.midi) * .5), f = hz(ev.midi), peak = .072 * ev.vel;
      let end = at;
      for (const [ratio, amount, decay] of [[1, 1, 2.6], [2, .3, 1.15], [2.76, .085, .5], [5.4, .035, .2]]) {
        if (f * ratio > 15000) continue;
        const g = n.gain(); n.osc('sine', f * ratio, at).connect(g); g.connect(n.out);
        g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(peak * amount, at + .004);
        g.gain.exponentialRampToValueAtTime(.0001, at + decay); end = Math.max(end, at + decay);
      }
      n.finish(end + .05);
    },
    box(ev, at) {
      const n = musicNote(panFor(ev.midi) * 1.2), f = hz(ev.midi), peak = .03 * ev.vel;
      for (const [ratio, amount, decay] of [[1, 1, 1.5], [3, .1, .32], [5.95, .03, .09]]) {
        const g = n.gain(); n.osc('sine', f * ratio, at).connect(g); g.connect(n.out);
        g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(peak * amount, at + .003);
        g.gain.exponentialRampToValueAtTime(.0001, at + decay);
      }
      n.finish(at + 1.55);
    },
    harp(ev, at) {
      const n = musicNote(panFor(ev.midi)), f = hz(ev.midi), amp = n.gain(), lowpass = n.filter('lowpass', 2300);
      n.osc('triangle', f, at).connect(lowpass);
      const octave = n.gain(); octave.gain.value = .22; n.osc('sine', f * 2, at).connect(octave); octave.connect(lowpass);
      lowpass.connect(amp); amp.connect(n.out);
      amp.gain.setValueAtTime(0, at); amp.gain.linearRampToValueAtTime(.034 * ev.vel, at + .004);
      amp.gain.exponentialRampToValueAtTime(.0001, at + 1.9);
      n.finish(at + 1.95);
    },
    flute(ev, at, seconds) {
      const n = musicNote(-.12), f = hz(ev.midi), amp = n.gain();
      const body = n.osc('triangle', f, at), overtone = n.gain(), air = n.osc('sine', f * 2, at);
      overtone.gain.value = .16; air.connect(overtone);
      body.connect(amp); overtone.connect(amp); amp.connect(n.out);
      n.vibrato([body, air], at, 9);
      const breath = n.noise(at);
      if (breath) {
        const band = n.filter('bandpass', f * 2, 1.4), puff = n.gain();
        breath.connect(band); band.connect(puff); puff.connect(n.out);
        puff.gain.setValueAtTime(0, at); puff.gain.linearRampToValueAtTime(.012 * ev.vel, at + .02);
        puff.gain.exponentialRampToValueAtTime(.0001, at + .16);
      }
      n.finish(envelope(amp.gain, at, .07, .064 * ev.vel, at + seconds * .94, .24, .78) + .05);
    },
    strings(ev, at, seconds) {
      const n = musicNote(.1), f = hz(ev.midi), amp = n.gain(), lowpass = n.filter('lowpass', 1500, .6);
      lowpass.frequency.setValueAtTime(1300, at); lowpass.frequency.linearRampToValueAtTime(2500, at + .3);
      const bows = [-10, 0, 10].map(detune => n.osc('sawtooth', f, at, detune));
      for (const bow of bows) bow.connect(lowpass);
      lowpass.connect(amp); amp.connect(n.out);
      n.vibrato(bows, at, 11);
      n.finish(envelope(amp.gain, at, .13, .03 * ev.vel, at + seconds * .97, .45, .86) + .05);
    },
    bass(ev, at, seconds) {
      const n = musicNote(0), f = hz(ev.midi), amp = n.gain(), lowpass = n.filter('lowpass', 720);
      n.osc('sine', f, at).connect(amp);
      n.osc('triangle', f, at).connect(lowpass); lowpass.connect(amp); amp.connect(n.out);
      n.finish(envelope(amp.gain, at, .012, .078 * ev.vel, at + seconds * .92, .2, .55) + .05);
    },
    shaker(ev, at) {
      const n = musicNote(ev.bright ? .35 : -.25), source = n.noise(at); if (!source) return;
      const high = n.filter('highpass', 6200), amp = n.gain();
      source.connect(high); high.connect(amp); amp.connect(n.out);
      amp.gain.setValueAtTime(0, at); amp.gain.linearRampToValueAtTime(.028 * ev.vel, at + .004);
      amp.gain.exponentialRampToValueAtTime(.0001, at + .07);
      if (ev.bright) {
        const ring = n.filter('bandpass', 9400, 5), jingle = n.gain();
        high.connect(ring); ring.connect(jingle); jingle.connect(n.out);
        jingle.gain.setValueAtTime(0, at); jingle.gain.linearRampToValueAtTime(.06 * ev.vel, at + .006);
        jingle.gain.exponentialRampToValueAtTime(.0001, at + .2);
      }
      n.finish(at + .22);
    },
    kick(ev, at) {
      // A felt-mallet low drum: soft enough to sit under the melody.
      const n = musicNote(0), amp = n.gain(), drum = n.osc('sine', 118, at);
      drum.frequency.setValueAtTime(118, at); drum.frequency.exponentialRampToValueAtTime(47, at + .24);
      drum.connect(amp); amp.connect(n.out);
      amp.gain.setValueAtTime(0, at); amp.gain.linearRampToValueAtTime(.12 * ev.vel, at + .005);
      amp.gain.exponentialRampToValueAtTime(.0001, at + .42);
      n.finish(at + .45);
    }
  };
  // Restart at the beginning of the current bar, so a resume never begins mid-phrase.
  function alignMusic() {
    const events = score.events;
    const beat = cursor < events.length ? events[cursor].beat : 0;
    const barBeat = Math.floor(beat / 4) * 4;
    cursor = events.findIndex(ev => ev.beat >= barBeat);
    if (cursor < 0) cursor = 0;
    loopStart = context.currentTime + .15 - barBeat * secondsPerBeat;
  }
  function scheduleMusic() {
    const events = score.events, now = context.currentTime, horizon = now + .25;
    // A throttled timer cannot create a backlog of missed notes: pick up from the current bar.
    if (loopStart + events[cursor].beat * secondsPerBeat < now - .1) alignMusic();
    for (;;) {
      if (cursor >= events.length) { cursor = 0; loopStart += loopSeconds; }
      const ev = events[cursor], at = loopStart + ev.beat * secondsPerBeat + ev.offset;
      if (at > horizon) break;
      cursor++;
      if (voices.size > 90) continue;
      try { instruments[ev.kind](ev, Math.max(at, now + .005), ev.dur * secondsPerBeat); } catch {}
    }
  }
  const musicPosition = () => ({ cursor, loopStart, loopSeconds });
  return { startAmbience, updateBand, stopBand, toggle, isEnabled: () => enabled, play, stop, tone, firework, focusExperience,
    beginGame, endGame, cue, sustain, setGameSound, gameSoundEnabled:()=>gameSound };
}
