import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createGiftRules} from '../dist/gifts.js';

test('README outdoor gift thresholds match the game rules',()=>{
 const readme=fs.readFileSync(new URL('../README.txt',import.meta.url),'utf8');
 const rules=createGiftRules();
 for(const [id,label] of [['catch','贈り物キャッチ'],['bells','ベル'],['rings','輪投げ'],['snow','雪玉'],['sweets','お菓子']]){
  const match=readme.match(new RegExp(label+'(\\d+)点'));
  assert.ok(match,`Missing threshold for ${id}`);
  assert.equal(Number(match[1]),rules.get(id).min,id);
 }
 assert.match(readme,/絵合わせクリア/);assert.equal(rules.get('memory').clear,true);
});
