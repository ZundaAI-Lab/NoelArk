// Original sixteen-bar winter miniature, synthesized locally after a gesture.
// No recorded tracks, downloads, or audio are started on page load.
export function createAudio() {
  let context = null, master = null, instrumentBus = null, musicBus = null, gameBus = null;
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
      // Timing cues bypass the square's echo and the town music switch.
      gameBus = context.createGain();
      gameBus.gain.value = .55;
      gameBus.connect(compressor);
      instrumentBus = context.createGain(); instrumentBus.gain.value = .6;
      instrumentBus.connect(master);
      musicBus = context.createGain(); musicBus.gain.value=focused?0:1; musicBus.connect(instrumentBus);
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
  function silenceVoices(includeGame = true) {
    for (const v of voices) {
      if (v.game && !includeGame) continue;
      v.osc.stop();
      voices.delete(v);
    }
    if (includeGame) sustained.clear();
  }
  function stop() {
    enabled = false; clearScheduler();
    if (!context) return;
    const now = context.currentTime;
    master.gain.cancelScheduledValues(now); master.gain.setTargetAtTime(0, now, .035);
    silenceVoices(false);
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
    } else if (enabled || (inGame && gameSound)) {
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
  return { toggle, isEnabled: () => enabled, play, stop, tone, firework, focusExperience,
    beginGame, endGame, cue, sustain, setGameSound, gameSoundEnabled:()=>gameSound };
}
