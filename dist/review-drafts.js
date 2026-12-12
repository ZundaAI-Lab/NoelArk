export const REVIEW_DRAFT_STORAGE_KEY='noel-ark-review-drafts-v1';

// sessionStorage keeps conflicting edits separate for each tab, including reloads.
export function createReviewDrafts(catalog,storage){
 const ids=new Set(catalog.map(game=>game.id)),records=new Map();
 try{
  const saved=JSON.parse(storage?.getItem(REVIEW_DRAFT_STORAGE_KEY)||'{}');
  for(const [id,record] of Object.entries(saved)){
   if(ids.has(id)&&record&&typeof record.comment==='string')records.set(id,{
    verdict:['pass','fail'].includes(record.verdict)?record.verdict:null,
    comment:record.comment,updatedAt:typeof record.updatedAt==='string'?record.updatedAt:null
   });
  }
 }catch{}
 let persisted=true;
 function persist(){
  try{
   if(!storage)throw Error('unavailable');
   if(records.size)storage.setItem(REVIEW_DRAFT_STORAGE_KEY,JSON.stringify(Object.fromEntries(records)));
   else storage.removeItem(REVIEW_DRAFT_STORAGE_KEY);
   persisted=true;
  }catch{persisted=false;}
 }
 return {
  has:id=>records.has(id),get:id=>records.has(id)?{...records.get(id)}:null,
  set(id,record){records.set(id,{...record});persist();},
  delete(id){records.delete(id);persist();},clear(){records.clear();persist();},
  get persisted(){return persisted;}
 };
}
