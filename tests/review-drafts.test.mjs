import test from 'node:test';
import assert from 'node:assert/strict';
import {createReviewDrafts,REVIEW_DRAFT_STORAGE_KEY} from '../dist/review-drafts.js';
import {deleteGameData} from '../dist/data-reset.js';
function storage(){const data=new Map();return{get length(){return data.size;},key:i=>[...data.keys()][i],getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};}
const catalog=[{id:'catch'}],record={verdict:'pass',comment:'keep',updatedAt:null};
test('tab drafts remain available for export if session storage fails',()=>{
 const drafts=createReviewDrafts(catalog,{getItem:()=>null,setItem(){throw Error('quota');}});
 drafts.set('catch',record);assert.equal(drafts.persisted,false);assert.equal(drafts.get('catch').comment,'keep');
});
test('full data reset clears local progress and this tab drafts',()=>{
 const local=storage(),session=storage();local.setItem('noel-ark-game-reviews-v1','reviews');local.setItem('other','keep');
 createReviewDrafts(catalog,session).set('catch',record);deleteGameData(local,session);
 assert.equal(local.getItem('noel-ark-game-reviews-v1'),null);assert.equal(local.getItem('other'),'keep');
 assert.equal(session.getItem(REVIEW_DRAFT_STORAGE_KEY),null);
});
test('failed full data reset restores both progress and tab drafts',()=>{
 const local=storage(),session=storage();local.setItem('noel-ark-game-reviews-v1','reviews');
 createReviewDrafts(catalog,session).set('catch',record);session.removeItem=()=>{throw Error('denied');};
 assert.throws(()=>deleteGameData(local,session));assert.equal(local.getItem('noel-ark-game-reviews-v1'),'reviews');
 assert.equal(createReviewDrafts(catalog,session).get('catch').comment,'keep');
});
