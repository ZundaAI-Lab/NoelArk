// Eight bars in D, with a different melody, phrasing and accompaniment at each plaza.
// Each bar has eight eighth-note slots. Durations below are in slots.
export const BAND_BPM=74;
export const BAND_RANGE=24;
const stepSeconds=30/BAND_BPM;
const chords=[
  [50,54,57],[43,47,50],[47,50,54],[45,49,52],
  [50,54,57],[43,47,50],[45,49,52],[50,54,57]
];
const tunes={
  'steam-brass':   [[0,2,3,6],[62,66,69,74, 71,67,69,71, 74,71,66,62, 64,69,73,69,
                               66,69,74,78, 79,74,71,67, 69,71,73,76, 74,69,66,62]],
  'crystal-chimes':[[0,3,4,7],[86,81,78,81, 83,79,74,78, 78,74,71,74, 76,81,85,81,
                               78,81,86,90, 91,86,83,79, 81,85,88,85, 86,81,78,74]],
  'academy-strings':[[0,2,4,6],[74,76,78,81, 83,81,79,78, 78,74,71,74, 76,78,76,73,
                                74,78,81,86, 83,81,79,74, 76,79,78,76, 74,69,66,74]],
  'theatre-swing': [[0,3,5,6],[69,74,78,76, 74,71,67,69, 71,74,78,81, 76,73,69,64,
                               66,69,74,78, 79,74,71,67, 69,73,76,79, 78,76,74,69]],
  'gift-corner':   [[0,1,4,6],[74,78,81,78, 79,78,74,71, 71,73,74,78, 76,73,69,73,
                               74,76,78,81, 83,81,79,74, 73,76,81,79, 78,76,74,62]],
  'tree-lullaby':  [[0,3,4,6],[81,78,74,78, 79,83,81,79, 78,74,71,74, 76,73,69,73,
                               74,78,81,86, 83,79,74,71, 73,76,78,76, 74,69,66,74]]
};

export function playBandStep(id,parts,step,emit){
  const bar=Math.floor(step/8)%8,s=step%8,chord=chords[bar];
  const [rhythm,melody]=tunes[id],i=rhythm.indexOf(s);
  const swing=id==='theatre-swing',accent=s===0?1:.83;
  for(const part of parts){
    const note=(pitch,duration,level=1)=>emit(part,pitch,duration,level*accent);
    switch(part){
      case 'trumpet':
        if(swing){
          if(s===2||s===7)note(chord[s===2?1:2]+12,.7,.56);
          break;
        }
        // Fall through for the brass melody.
      case 'bells':case 'violin':case 'sax':case 'accordion':case 'flute':
        if(i>=0){
          const length=(rhythm[i+1]??8)-s;
          note(melody[bar*4+i],length*(part==='trumpet'?.68:.93));
        }
        break;
      case 'tuba':if(s===0||s===4)note(chord[s===0?0:2]-12,1.55);break;
      case 'bass':if(s%2===0)note([chord[0],chord[1],chord[2],chords[(bar+1)%8][0]+1][s/2]-12,1.7);break;
      case 'drum':if(s%2===0||s===7)note(s%4===0?48:55,.7,s===7?.35:.75);break;
      case 'vibes':if(s===0||s===4)note(chord[s===0?0:2]+12,3);break;
      case 'chimes':if(s===2||s===6)note(chord[s===2?1:2]+24,2,.72);break;
      case 'cello':if(s===0||s===4)note(chord[s===0?0:2],3.8,.8);break;
      case 'harp':note(chord[[0,1,2,1,0,2,1,2][s]]+12,2,.63);break;
      case 'organ':
        if(s===0||s===4){note(chord[0],3.6,.83);note(chord[s===0?2:1]+12,3.4,.52);}
        break;
      case 'tambourine':if(s===2||s===6||s===7)note(82,.6,s===7?.32:.75);break;
      case 'celesta':if(s%2===0)note(chord[[0,2,1,2][s/2]]+24,2,.74);break;
      case 'bell':if(s===0||s===5)note(chord[s===0?2:1]+24,3,.55);break;
    }
  }
}

// Relative harmonic amplitudes, attack, release, vibrato in cents and peak level.
const sustained={
  tuba:      [[1,.68,.32,.14,.07],.055,.12,0,.093],
  trumpet:   [[1,.76,.62,.42,.28,.17,.11,.06],.024,.08,6,.055],
  sax:       [[1,.49,.69,.20,.29,.11,.08],.045,.11,14,.061],
  violin:    [[1,.55,.41,.32,.21,.23,.11,.09,.06],.065,.16,17,.058],
  cello:     [[1,.82,.4,.31,.34,.12,.14,.07],.09,.22,10,.085],
  organ:     [[1,.48,.12,.32,0,.09,0,.08],.022,.16,0,.071],
  accordion: [[1,.38,.59,.14,.23,.11,.08],.035,.09,0,.051],
  flute:     [[1,.14,.08,.02],.06,.13,9,.068]
};
// Partial frequency ratio, amplitude and decay time. Metal bars ring inharmonically.
const struck={
  bells:[[1,.063,1.9],[2.01,.023,.98],[2.74,.012,.61],[4.07,.007,.32]],
  bell:[[1,.074,2.3],[1.51,.027,1.2],[2.04,.022,.72],[3.83,.01,.28]],
  chimes:[[1,.056,1.4],[2.76,.016,.76],[5.42,.007,.29]],
  vibes:[[1,.079,2.1],[4,.019,.65],[9.1,.004,.18]],
  celesta:[[1,.058,1.5],[2,.018,.64],[2.76,.008,.32],[5.4,.004,.13]],
  harp:[[1,.062,1.25],[2,.024,.59],[3,.013,.29],[4,.007,.18]],
  bass:[[1,.115,.98],[2,.057,.58],[3,.025,.35],[5,.015,.14]]
};

export function createBandPlayer(context,output,makeNote,envelope){
  const waves=new Map();
  let current=null;
  function play(group,part,midi,slots,level,at){
    const note=makeNote(null,group.channels.get(part),group.voices);
    const f=440*2**((midi-69)/12);
    const amp=note.gain();amp.connect(note.out);
    if(sustained[part]){
      const [harmonics,attack,release,vibrato,peak]=sustained[part];
      if(!waves.has(part)){
        const sine=new Float32Array([0,...harmonics]);
        waves.set(part,context.createPeriodicWave(new Float32Array(sine.length),sine));
      }
      const carriers=[];
      for(const cents of part==='accordion'?[-5,5]:[0]){
        const osc=note.osc('sine',f,at,cents);
        osc.setPeriodicWave(waves.get(part));
        if(part==='trumpet'||part==='sax'){
          osc.frequency.setValueAtTime(f*.976,at);
          osc.frequency.exponentialRampToValueAtTime(f,at+attack);
        }
        osc.connect(amp);carriers.push(osc);
      }
      if(vibrato)note.vibrato(carriers,at,vibrato);
      note.finish(envelope(amp.gain,at,attack,peak*level,at+slots*stepSeconds,release,.8)+.02);
      return;
    }
    if(struck[part]){
      amp.gain.value=level;
      let tail=0;
      for(const [ratio,peak,decay] of struck[part]){
        const g=note.gain();
        note.osc('sine',f*ratio,at).connect(g);g.connect(amp);
        g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(peak,at+.004);
        g.gain.exponentialRampToValueAtTime(.0001,at+decay);
        tail=Math.max(tail,decay);
      }
      if(part==='vibes'){
        const tremolo=note.gain();tremolo.gain.value=.16*level;
        note.osc('sine',4.8,at).connect(tremolo);tremolo.connect(amp.gain);
      }
      note.finish(at+tail+.02);
      return;
    }
    const drum=part==='drum';
    if(drum){
      const skin=note.osc('sine',f*1.38,at);
      skin.frequency.setValueAtTime(f*1.38,at);
      skin.frequency.exponentialRampToValueAtTime(f*.65,at+.09);
      skin.connect(amp);
    }else{
      for(const ratio of [3.18,4.32,5.73])note.osc('sine',f*ratio,at).connect(amp);
    }
    const noise=note.noise(at);
    if(noise){
      const filter=note.filter(drum?'bandpass':'highpass',drum?1700:5500);
      const grit=note.gain();grit.gain.value=drum?.55:2.4;
      noise.connect(filter);filter.connect(grit);grit.connect(amp);
    }
    note.finish(envelope(amp.gain,at,.003,(drum?.135:.014)*level,at+.016,.25,.7)+.02);
  }

  function schedule(){
    const g=current,now=context.currentTime;
    if(!g||context.state!=='running')return;
    // Skip missed beats on slow frames. Audio time keeps the ensemble together.
    if(g.next<now-.06){
      const skipped=Math.ceil((now-g.next)/stepSeconds);
      g.step+=skipped;g.next+=skipped*stepSeconds;
    }
    while(g.next<=now+.2){
      const at=Math.max(now+.005,g.next);
      playBandStep(g.band.id,g.band.parts,g.step,(...args)=>play(g,...args,at));
      g.step++;
      g.next+=stepSeconds*(g.band.id==='theatre-swing'?(g.step%2?1.24:.76):1);
    }
  }
  function stop(immediate=false){
    if(!current)return;
    const g=current,now=context.currentTime;
    current=null;clearInterval(g.timer);
    g.volume.gain.cancelScheduledValues(now);
    g.volume.gain.setTargetAtTime(0,now,.012);
    for(const voice of g.voices)voice.osc.stop(immediate?now:now+.08);
    if(immediate)g.volume.disconnect();
  }
  function update(band,player,yaw,distance,time){
    if(!band||context.state!=='running'){stop();return null;}
    const now=context.currentTime;
    if(band!==current?.band){
      stop();
      const volume=context.createGain(),filter=context.createBiquadFilter(),channels=new Map();
      volume.gain.value=0;volume.connect(output);
      filter.type='lowpass';filter.connect(volume);
      for(const part of band.parts){
        const channel=context.createStereoPanner?.()??context.createGain();
        channel.connect(filter);channels.set(part,channel);
      }
      const step=Math.floor(time/stepSeconds);
      current={band,volume,filter,channels,voices:new Set(),step,next:now+.025,timer:setInterval(schedule,65)};
    }
    const g=current,near=1-distance/BAND_RANGE;
    if(g.x===player.x&&g.z===player.z&&g.yaw===yaw&&g.distance===distance)return band.id;
    g.x=player.x;g.z=player.z;g.yaw=yaw;g.distance=distance;
    g.volume.gain.setTargetAtTime(.84*near*near*(3-2*near),now,.055);
    g.filter.frequency.setTargetAtTime(1200+near*8500,now,.08);
    const rightX=Math.cos(yaw),rightZ=Math.sin(yaw);
    for(const member of band.members){
      const pan=g.channels.get(member.type).pan;
      if(!pan)continue;
      const x=member.position.x-player.x,z=member.position.z-player.z;
      pan.setTargetAtTime(.88*(x*rightX+z*rightZ)/Math.max(2,Math.hypot(x,z)),now,.055);
    }
    schedule();
    return band.id;
  }
  return {update,stop};
}
