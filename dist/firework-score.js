// Choreography and star trajectories are independent of the renderer.
export const FIREWORK_PATTERNS=Object.freeze(['peony','chrysanthemum','willow','palm','rings','heart','crossette']);
export const FIREWORK_LIMITS=Object.freeze({shells:12,highStars:240,lowStars:112,highTrail:24,lowTrail:8});
// Fan out from the tree's center into the sky around its crown. Keep the
// lowered burst altitude and dissolve falling trails above the branches.
export const FIREWORK_STAGE=Object.freeze({radius:58,laneScale:.28,heightScale:.4,heightOffset:86,launchHeight:1.5,launchRadius:0,burstScale:.75,fadeFloor:130,fadeCeiling:150});
// Bearings run clockwise from north (-Z). Each act rotates the arrangement
// around the crown, instead of moving the show to the outskirts of the city.
export const FIREWORK_SECTORS=Object.freeze([
  {id:'southeast',bearing:135},{id:'south',bearing:180},{id:'southwest',bearing:225},
  {id:'south-southeast',bearing:157.5},{id:'south-southwest',bearing:202.5}
].map(Object.freeze));
export const FIREWORK_PALETTES=Object.freeze([
  ['#ffbd61','#ffefbe','#ff674d'], ['#6fe5dc','#eaffed','#73a5ff'],
  ['#e49cff','#fff1ed','#ff6098'], ['#ffd17c','#fff8d4','#ef9959'],
  ['#88bbff','#ffffff','#b396ff'], ['#ff7ba0','#ffe5c2','#e7acff']
]);

// Each act contains 5–8 shots. Seconds from its start, shape, lane, height.
const ACTS=[
  [[0,'chrysanthemum',0,218],[2.8,'peony',-125,185],[4.3,'peony',125,202],[6.1,'rings',0,225],[7.5,'willow',0,242]],
  [[0,'rings',-105,210],[1.7,'rings',110,232],[3,'peony',0,195],[5,'heart',-70,213],[6.4,'heart',75,235],[8.2,'chrysanthemum',0,258]],
  [[0,'palm',-145,190],[.65,'palm',0,225],[1.3,'palm',145,190],[3,'peony',0,245],[5,'crossette',-85,215],[6.5,'crossette',90,235],[8.3,'willow',0,255]],
  [[0,'willow',-120,230],[2,'willow',125,252],[4,'palm',0,210],[6.5,'rings',0,238],[8.5,'peony',0,195]],
  [[0,'heart',-105,208],[2,'heart',110,231],[3.5,'rings',0,240],[5.5,'crossette',0,250],[6.6,'peony',-100,215],[8,'chrysanthemum',0,200]],
  [[0,'peony',-165,190],[.5,'peony',165,190],[2,'rings',0,238],[3.1,'heart',0,215],[4.5,'palm',-110,210],[5.2,'palm',110,210],[6.6,'chrysanthemum',0,240],[8,'willow',0,260]]
];

export function createFireworkScore(random=Math.random){
  let time=0,act=0,cursor=0,nextAct=2.5,launches=0,direction=null,bearing=null;
  return {
    advance(dt){
      if(!Number.isFinite(dt)||dt<=0)return [];
      // Resume gently after an inactive tab; never replay missed volleys.
      time+=Math.min(dt,.1);
      const shots=[],score=ACTS[act%ACTS.length],sector=FIREWORK_SECTORS[act%FIREWORK_SECTORS.length];
      while(cursor<score.length&&time>=nextAct+score[cursor][0]){
        const [,pattern,lane,height]=score[cursor++];
        const offset=(lane+(random()-.5)*16)*FIREWORK_STAGE.laneScale;
        const distance=FIREWORK_STAGE.radius+random()*8,y=height*FIREWORK_STAGE.heightScale+FIREWORK_STAGE.heightOffset;
        const angle=sector.bearing*Math.PI/180,sin=Math.sin(angle),cos=Math.cos(angle);
        direction=sector.id;bearing=sector.bearing;
        shots.push({pattern,x:offset*cos+distance*sin,y,z:offset*sin-distance*cos,
          direction,bearing,rotation:-angle,
          palette:(act+cursor-1)%FIREWORK_PALETTES.length,seed:Math.floor(random()*0xffffffff),flight:1.9+random()*.3});
        launches++;
      }
      if(cursor===score.length){act++;cursor=0;nextAct+=16+random()*8;}
      return shots;
    },
    reset(){time=0;act=0;cursor=0;nextAct=2.5;launches=0;direction=null;bearing=null;},
    inspect(){return {time,act:act%ACTS.length,launches,nextAct,direction,bearing};}
  };
}

export function fireworkRandom(seed){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
}

export function createBurstStars(pattern,seed,high=true){
  if(!FIREWORK_PATTERNS.includes(pattern))throw new RangeError('Unknown firework pattern');
  const random=fireworkRandom(seed),count=high?FIREWORK_LIMITS.highStars:FIREWORK_LIMITS.lowStars;
  const stars=[],tau=Math.PI*2,golden=Math.PI*(3-Math.sqrt(5));
  function add(x,y,z,life,drag,gravity,delay=0,ox=0,oy=0,oz=0,glitter=0){
    // Preserve each motif's proportions while fitting its falling trails in
    // the smaller space between the lowered burst and the tree crown.
    const scale=FIREWORK_STAGE.burstScale;
    stars.push({velocity:[x*scale,y*scale,z*scale],origin:[ox*scale,oy*scale,oz*scale],life:life*(.9+random()*.2),drag,gravity:gravity*scale,delay,
      size:.7+random()*.5,seed:random(),color:random(),glitter});
  }
  for(let i=0;i<count;i++){
    const a=i*golden,z=1-2*(i+.5)/count,r=Math.sqrt(1-z*z),j=.93+random()*.14;
    if(pattern==='rings'){
      const angle=tau*Math.floor(i/2)/Math.ceil(count/2),outer=i%2===0,speed=outer?37:24;
      const tilt=outer?.38:-.65;
      add(Math.cos(angle)*speed,Math.sin(angle)*speed*Math.cos(tilt),Math.sin(angle)*speed*Math.sin(tilt),3.4,.48,1.7);
    }else if(pattern==='heart'){
      const angle=tau*i/count,s=Math.sin(angle),thickness=.97+random()*.06;
      add(16*s*s*s*2.3*thickness,(13*Math.cos(angle)-5*Math.cos(2*angle)-2*Math.cos(3*angle)-Math.cos(4*angle))*2.3*thickness,(random()-.5)*3,3.6,.5,1.6);
    }else if(pattern==='palm'){
      const branch=i%9,angle=branch*tau/9+.16,speed=(.45+Math.floor(i/9)/Math.ceil(count/9)*.55)*44;
      add(Math.cos(angle)*speed*.85,speed*(.42+.3*Math.sin(branch*2.7)),Math.sin(angle)*speed*.6,4.4,.35,5.1,0,0,0,0,1);
    }else if(pattern==='crossette'){
      // Eight travelling stars split into distinct four-pronged crosses.
      const branch=i%8,angle=branch*tau/8,split=i>=16,arm=Math.floor(i/8)%4*tau/4;
      const ox=Math.cos(angle)*29,oy=Math.sin(angle)*29;
      if(split)add(Math.cos(arm)*19*j,Math.sin(arm)*19*j,(random()-.5)*8,2.4,.65,3.2,1.05,ox,oy,0,1);
      else add(Math.cos(angle)*35,Math.sin(angle)*35,0,1.08,.38,1.4);
    }else{
      const willow=pattern==='willow',chrysanthemum=pattern==='chrysanthemum';
      const inner=i%5===0,speed=(inner?.48:1)*(willow?34:chrysanthemum?44:40)*j;
      add(Math.cos(a)*r*speed,z*speed,Math.sin(a)*r*speed,
        willow?4.9:chrysanthemum?4.2:3.2,willow?.32:.56,2.3,0,0,0,0,willow||chrysanthemum?1:0);
    }
  }
  return stars;
}
