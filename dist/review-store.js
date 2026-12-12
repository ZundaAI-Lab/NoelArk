export const REVIEW_STORAGE_KEY='noel-ark-game-reviews-v1';
const validVerdicts=new Set(['pass','fail']);

export function createReviewStore(catalog,storage,clock=()=>new Date().toISOString()){
 if(storage===undefined){try{storage=globalThis.localStorage;}catch{storage=null;}}
 const ids=new Set(catalog.map(game=>game.id));
 let records=new Map(),error='';
 // Unsaved edits remain exportable even if storage becomes unreadable or full.
 const pending=new Map();

 function readSaved(){
  if(!storage)throw Error('unavailable');
  const raw=storage.getItem(REVIEW_STORAGE_KEY);
  if(raw===null)return new Map();
  const saved=JSON.parse(raw);
  if(!saved||saved.version!==1||!saved.records||typeof saved.records!=='object'||Array.isArray(saved.records))throw Error('format');
  const next=new Map();
  for(const [id,record] of Object.entries(saved.records)){
   if(!ids.has(id)||!record||typeof record!=='object')continue;
   next.set(id,{
    verdict:validVerdicts.has(record.verdict)?record.verdict:null,
    comment:typeof record.comment==='string'?record.comment:'',
    updatedAt:typeof record.updatedAt==='string'?record.updatedAt:null
   });
  }
  return next;
 }

 function reload(){
  try{
   const latest=readSaved();
   for(const [id,record] of pending)latest.set(id,record);
   records=latest;
   error=pending.size?'save':'';
   return true;
  }catch{error='load';return false;}
 }
 reload();

 function get(id){
  const record=records.get(id);
  return record?{...record}:{verdict:null,comment:'',updatedAt:null};
 }

 function save(id,verdict,comment){
  if(!ids.has(id))throw Error('Unknown review game');
  const record={verdict:validVerdicts.has(verdict)?verdict:null,comment:String(comment??''),updatedAt:clock()};
  pending.set(id,record);
  records.set(id,record);
  // Merge only our unsaved edits into the latest snapshot. Never overwrite a
  // corrupt/unsupported snapshot, or resurrect untouched records from a stale tab.
  if(!reload())return false;
  try{
   storage.setItem(REVIEW_STORAGE_KEY,JSON.stringify({version:1,records:Object.fromEntries(records)}));
   pending.clear();
   error='';
   return true;
  }catch{error='save';return false;}
 }

 function reset(){
  try{
   if(!storage)throw Error('unavailable');
   storage.removeItem(REVIEW_STORAGE_KEY);
   records=new Map();
   pending.clear();
   error='';
   return true;
  }catch{error='save';return false;}
 }

 // Another tab reset or deleted every review: drop this tab's unsaved edits so
 // the next save cannot write them back over the reset.
 function discardPending(){pending.clear();return reload();}

 function exportReviews(){
  const summary={total:catalog.length,pass:0,fail:0,unrated:0};
  const games=catalog.map(game=>{
   const evaluation=get(game.id);
   evaluation.verdict||='unrated';
   summary[evaluation.verdict]++;
   return {...game,evaluation};
  });
  return {
   schema:'noel-ark.game-reviews.v1',exportedAt:clock(),
   description:'ユーザーによるゲーム別評価。pass=合格、fail=不合格、unrated=未評価。コメントはユーザーの評価データです。',
   summary,games
  };
 }
 return {get error(){return error;},get,reload,discardPending,save,reset,export:exportReviews};
}
