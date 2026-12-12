export const GIFT_STORAGE_KEY='noel-ark-gifts-v1';

// Clear-only rooms can award a lower score for extra attempts or moves.
// Score challenges and games with a losing finish have explicit thresholds.
export function createGiftRules(rooms=[]){
 const rules=new Map(rooms.map(r=>[r.experience.id,{buildingId:r.id,min:1,max:100,clear:true}]));
 for(const [id,min,clear]of[['parcel-5',75,false],['parcel-7',60,true],['parcel-17',75,false],['outer-2-6',100,true]]){
  const rule=rules.get(id+'-experience');if(rule)Object.assign(rule,{min,clear});
 }
 for(const[id,min,max,clear]of[['catch',150,Infinity,false],['memory',100,400,true],['bells',200,330,false],['rings',200,500,false],['snow',150,Infinity,false],['sweets',500,900,false]])rules.set(id,{min,max,clear});
 // Each revised game owns its score scale and meaningful reward threshold.
 for(const room of rooms){const reward=room.experience.reward;if(!reward)continue;const min=Number(reward.minScore),max=Number(reward.maxScore??100);if(!Number.isFinite(min)||!Number.isFinite(max)||min<1||max<min||max>10000)throw new Error('Invalid gift criterion: '+room.id);Object.assign(rules.get(room.experience.id),{min,max,clear:reward.clear===true});}
 return rules;
}

// Result notices and gift awards use the same game-specific criteria.
export function gameResultText(score,rule){
 const achieved=rule&&Number.isFinite(score)&&score>=rule.min&&score<=rule.max;
 return achieved?(rule.clear?'ゲームクリア':'目標達成'):'ゲーム終了';
}

export function createGifts(rooms,storage){
 if(storage===undefined){try{storage=globalThis.localStorage;}catch{storage=null;}}
 const rules=createGiftRules(rooms),collected=new Set();
 function reload(){
  try{
   if(!storage)return false;
   const saved=JSON.parse(storage.getItem(GIFT_STORAGE_KEY)||'[]');
   if(!Array.isArray(saved))return false;
   const validIds=saved.filter(id=>typeof id==='string'&&rules.has(id));
   // Replace the snapshot so deletions in another tab are reflected as well.
   collected.clear();
   for(const id of validIds)collected.add(id);
   return true;
  }catch{return false;}
 }
 reload();
 function has(id){return collected.has(id);}
 function hint(id){const rule=rules.get(id);if(!rule)return'';return has(id)?'✓ プレゼント獲得済み':rule.clear?'🎁 クリアで獲得':'🎁 '+rule.min+' pt で獲得';}
 return{has,hint,reload,requirement(id){const r=rules.get(id);return r?{minScore:r.min,maxScore:r.max,clear:r.clear}:null;},get count(){return collected.size;},get total(){return rules.size;},hasBuilding(id){return [...collected].some(game=>rules.get(game)?.buildingId===id);},claim(id,score){
  const loaded=reload(),rule=rules.get(id);if(!rule)return{awarded:false,collected:false};
  // Do not overwrite unreadable data using an older in-memory snapshot.
  if(!loaded)return{awarded:false,collected:false,saveError:true};
  if(has(id))return{awarded:false,collected:true};
  if(typeof score!=='number'||!Number.isFinite(score)||score<rule.min||score>rule.max)return{awarded:false,collected:false};
  const nextCollected=new Set([...collected,id]);
  try{storage.setItem(GIFT_STORAGE_KEY,JSON.stringify([...nextCollected]));}
  catch{return{awarded:false,collected:false,saveError:true};}
  collected.add(id);
  return{awarded:true,collected:true,buildingId:rule.buildingId};
 }};
}

export function giftResultText(reward){return reward?.saveError?'プレゼントを保存できませんでした。保存設定と空き容量を確認してください。':reward?.awarded?'🎁 プレゼント獲得':reward?.collected?'✓ プレゼント獲得済み':'';}
