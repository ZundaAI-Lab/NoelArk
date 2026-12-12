// Original sixteen-bar winter miniature, synthesized locally after a gesture.
// No recorded tracks, downloads, or audio are started on page load.
export function createAudio() {
  let context = null, master = null, instrumentBus = null, musicBus = null;
  let enabled = false, timer = null, nextTime = 0, step = 0;
  const voices = new Set();
  const beat = 60 / 74;
  const chords = [
    [50,57,62,66], [47,54,59,62], [43,55,59,62], [45,57,61,64],
    [40,55,59,64], [43,55,59,66], [50,57,62,66], [45,57,61,64],
    [47,54,59,66], [43,55,59,62], [50,57,62,66], [45,57,61,64],
    [40,55,59,64], [43,55,59,62], [45,57,62,64], [50,57,62,66]
  ];
  const melody = [
    [74,null,78,81,null,78,76,null],
    [74,null,71,null,78,null,76,74],
    [71,null,74,78,null,79,78,null],
    [76,null,73,null,69,null,null,null],
    [76,null,79,83,null,81,79,null],
    [78,null,74,null,71,null,74,null],
    [78,null,81,86,null,81,78,76],
    [73,null,76,null,81,null,null,null],
    [78,null,83,null,81,78,76,null],
    [79,null,78,74,null,71,74,null],
    [78,null,81,null,86,null,85,81],
    [76,null,73,null,69,null,null,null],
    [71,null,76,79,null,78,76,null],
    [74,null,71,null,67,null,71,null],
    [73,null,76,81,null,78,76,null],
    [74,null,null,78,null,74,null,null]
  ];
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
      instrumentBus = context.createGain(); instrumentBus.gain.value = .6;
      instrumentBus.connect(master);
      musicBus = context.createGain(); musicBus.gain.value=focused?.08:1; musicBus.connect(instrumentBus);
      // A low, filtered echo suggests an open snowy square without a long wash.
      const delay = context.createDelay(2), feedback = context.createGain();
      const wet = context.createGain(), lowpass = context.createBiquadFilter();
      delay.delayTime.value = beat * .75; feedback.gain.value = .22; wet.gain.value = .19;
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
    // A delayed tab cannot create an unbounded backlog of missed notes.
    if (nextTime < context.currentTime - .1) nextTime = context.currentTime + .05;
    while (nextTime < context.currentTime + .18) {
      const bar = Math.floor(step / 8) % 16, eighth = step % 8;
      if (eighth === 0) {
        chords[bar].forEach((note, i) => voice(note, nextTime, beat * 5, i === 0 ? .036 : .015, 'sine', .8, musicBus));
      }
      const note = melody[bar][eighth];
      if (note !== null) bell(note, nextTime, eighth === 0 ? .085 : .062, musicBus);
      // Sparse little glints, with room between each phrase.
      if (eighth === 6 && bar % 4 === 2) bell(chords[bar][2] + 24, nextTime + .1, .025, musicBus);
      step = (step + 1) % 128; nextTime += beat / 2;
    }
  }

  function clearScheduler() { if (timer !== null) clearInterval(timer); timer = null; }
  function beginScheduler() {
    clearScheduler(); nextTime = context.currentTime + .12;
    schedule(); timer = setInterval(schedule, 80);
  }
  function silenceVoices() {
    for (const v of voices) { try { v.osc.stop(); } catch {} }
    voices.clear();
  }
  function stop() {
    enabled = false; clearScheduler();
    if (!context) return;
    const now = context.currentTime;
    master.gain.cancelScheduledValues(now); master.gain.setTargetAtTime(0, now, .035);
    silenceVoices();
  }
  function toggle() {
    if (enabled) { stop(); return false; }
    if (!init()) return false;
    enabled = true;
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
      clearScheduler(); silenceVoices(); context.suspend().catch(() => {});
    } else if (enabled) {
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
  let focused=false;
  function focusExperience(value){focused=!!value;if(musicBus&&context)musicBus.gain.setTargetAtTime(focused?.08:1,context.currentTime,.12);}
  return { toggle, isEnabled: () => enabled, play, stop, tone, firework, focusExperience };
}
