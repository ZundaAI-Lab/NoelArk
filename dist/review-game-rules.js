export function shuffled(values,random=Math.random){
 const result=[...values];
 for(let i=result.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}
 return result;
}
export function bellMelody(length,previous=[],random=Math.random){
 const notes=Array.from({length},()=>Math.floor(random()*4));
 // A new round is a new melody, including its opening note.
 if(previous.length&&notes[0]===previous[0])notes[0]=(notes[0]+1+Math.floor(random()*3))%4;
 return notes;
}
let previousCanal=null;
export function canalPlan(random=Math.random){
 const next={cargo:shuffled([0,0,0,0,1,1,1,1,2,2,2,2],random),ports:shuffled([0,1,2],random)};
 if(previousCanal){for(const key of ['cargo','ports'])if(next[key].every((v,i)=>v===previousCanal[key][i]))next[key].push(next[key].shift());}
 previousCanal={cargo:[...next.cargo],ports:[...next.ports]};return next;
}
export const SWEET_WAIT=14;
export const SWEET_RESULT_PAUSE=1.3;
export function ringLanding(aim,target){
 const offset=(aim-target)*510,hit=Math.abs(offset)<=22;
 return {offset,hit,score:hit?(Math.abs(offset)<=10?100:60):0};
}
