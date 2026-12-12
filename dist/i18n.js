import {GAME_TITLE_PAIRS} from './game-titles.js';
import {EXHIBIT_STORY_PAIRS} from './exhibit-stories.js';
import {pairs as revisedGames} from './harsh-i18n.js';
import {pairs as reviewUI} from './review-i18n.js';
import {pairs as core,patterns as corePatterns} from './i18n-core.js';
import {pairs as roomsA,patterns as patternsA} from './i18n-rooms-a.js';
import {pairs as roomsB,patterns as patternsB} from './i18n-rooms-b.js';
import {pairs as playA,patterns as playPatternsA} from './play-i18n-a.js';
import {pairs as playC,patterns as playPatternsC} from './play-i18n-c.js';
import {pairs as playB,patterns as playPatternsB} from './play-i18n-b.js';

const dictionaries={ja:new Map(),en:new Map()},listeners=new Set(),cache={ja:new Map(),en:new Map()};
const uiPairs=[['空中ゴンドラ','Sky Gondola'],['プレゼント獲得済み','Gift collected'],['プレゼント獲得','Gift received'],['クリアで獲得','Clear to receive a gift'],['pt で獲得','pt to receive a gift'],['プレゼント','Gifts'],["降りる","Get off"],["着陸して降りる","Land and get off"],["設定","Settings"],["設定を閉じる","Close settings"],["表示言語","Language"],["散策を始める","Explore"],["入る","Enter"],["出る","Leave"],["見る","Examine"],["WASD / 矢印：移動　ドラッグ：見回す","WASD / Arrows: Move · Drag: Look"],["E：使う　M：地図　V：視点　Esc：閉じる / 降りる","E: Use · M: Map · V: View · Esc: Close / Exit"],["乗り物：W/S 加減速　A/D 旋回　B ブレーキ","Vehicles: W/S Speed · A/D Steer · B Brake"],["飛行：Space 上昇　C 下降","Flight: Space Up · C Down"],["タッチ：矢印で移動、スワイプで見回す","Touch: Arrows to move · Swipe to look"]];
uiPairs.push(['ゲームクリア','Game cleared'],['目標達成','Goal reached'],['ゲーム終了','Game finished']);
uiPairs.push(['データを削除','Delete data'],['保存データを削除しますか？','Delete saved data?'],['このブラウザのプレゼント、ハイスコア、評価・コメント、言語設定をすべて削除します。','Delete all gifts, high scores, reviews and comments, and the language setting saved in this browser.'],['削除すると元に戻せません。','This cannot be undone.'],['削除して初期化','Delete and reset'],['削除できませんでした。もう一度お試しください。','Could not delete the data. Please try again.']);
uiPairs.push(['プレゼントを保存できませんでした。保存設定と空き容量を確認してください。','Could not save your gift. Check your storage settings and available space.']);
const playUI=[['遊び方','How to play'],['遊びの種類','Game type'],['すべての遊び','All games'],['アクション','Action'],['パズル','Puzzles'],['リズム・タイミング','Rhythm & timing'],['工作・体験','Craft & discovery']];
const pairs=[...core,...roomsA,...roomsB,...uiPairs,...playA,...playB,...playC,...playUI,...reviewUI,...revisedGames,...GAME_TITLE_PAIRS,...EXHIBIT_STORY_PAIRS],patterns=[...playPatternsA,...playPatternsB,...playPatternsC,...corePatterns,...patternsA,...patternsB];
for(const [ja,en] of pairs){if(ja&&en){dictionaries.en.set(ja,en);if(!dictionaries.ja.has(en))dictionaries.ja.set(en,ja);}}
const fragments={ja:[...dictionaries.ja].filter(([s])=>s.length>1).sort((a,b)=>b[0].length-a[0].length),en:[...dictionaries.en].filter(([s])=>s.length>1&&/[\u3040-\u30ff\u3400-\u9fff]/u.test(s)).sort((a,b)=>b[0].length-a[0].length)};
const tries={ja:{},en:{}};for(const lang of ['ja','en'])for(const [source,target] of fragments[lang]){let node=tries[lang];for(const c of source)node=node[c]??=(Object.create(null));node.end={source,target};}
let language='ja';try{if(globalThis.localStorage?.getItem('noel-ark-language')==='en')language='en';}catch{}
export const getLanguage=()=>language;
export function onLanguageChange(fn){listeners.add(fn);return()=>listeners.delete(fn);}
function substitute(text,lang){
 // Match against the original string once: translated fragments must never be
 // translated a second time (or collide with short words inside longer words).
 let result='',i=0;
 while(i<text.length){let match=null;
  let node=tries[lang],j=i;while(j<text.length&&(node=node[text[j++]])){if(!node.end)continue;const {source,target}=node.end;
   if(lang==='ja'&&/[A-Za-z0-9]/.test(source[0])&&i>0&&/[A-Za-z0-9]/.test(text[i-1]))continue;
   if(lang==='ja'&&/[A-Za-z0-9]/.test(source.at(-1))&&/[A-Za-z0-9]/.test(text[i+source.length]||''))continue;
   match=[source,target];}
  if(match){result+=match[1];i+=match[0].length;}else result+=text[i++];
 }
 return result;
}
export function t(value,lang=language){
 const text=String(value??'');if(!text.trim()||text.trim()==='×')return text;
 if(cache[lang].has(text))return cache[lang].get(text);
 const leading=text.match(/^\s*/u)[0],trailing=text.match(/\s*$/u)[0],source=text.trim();let translated=dictionaries[lang].get(source);
 if(translated===undefined&&lang==='en')for(const [regex,replacement] of patterns){regex.lastIndex=0;if(regex.test(source)){regex.lastIndex=0;translated=source.replace(regex,replacement);translated=substitute(translated,lang);break;}}
 if(translated===undefined)translated=substitute(source,lang);
 const result=leading+translated+trailing;if(cache[lang].size>5000)cache[lang].clear();cache[lang].set(text,result);return result;
}
export function setLanguage(next){
 if(!['ja','en'].includes(next)||next===language)return;
 language=next;try{globalThis.localStorage?.setItem('noel-ark-language',next);}catch{}
 for(const listener of [...listeners])listener(next);
}

export function installLanguageUI(){
 const originals=new WeakMap(),attributes=new WeakMap(),controls=[];
 function selector(parent,before=null){const select=document.createElement('select');select.className='language-select';select.dataset.noI18n='true';select.setAttribute('aria-label','表示言語 / Language');for(const [value,label] of [['ja','日本語'],['en','English']]){const option=document.createElement('option');option.value=value;option.textContent=label;select.append(option);}select.value=language;select.addEventListener('change',()=>setLanguage(select.value));parent.insertBefore(select,before);controls.push(select);}
 selector(document.querySelector('#language-settings'));controls[0].id='display-language';
 function excluded(node){return node.parentElement?.closest('script,style,[data-no-i18n],textarea,input');}
 function textNode(node){if(excluded(node)||!node.nodeValue.trim())return;let record=originals.get(node);if(!record||node.nodeValue!==record.rendered)record={source:node.nodeValue};const translated=t(record.source);record.rendered=translated;originals.set(node,record);if(node.nodeValue!==translated)node.nodeValue=translated;}
 function element(el){if(el.closest?.('[data-no-i18n]'))return;let records=attributes.get(el);if(!records){records={};attributes.set(el,records);}for(const key of ['aria-label','title','placeholder','alt']){const value=el.getAttribute(key);if(!value)continue;let record=records[key];if(!record||record.rendered!==value)record={source:value};record.rendered=t(record.source);records[key]=record;if(value!==record.rendered)el.setAttribute(key,record.rendered);}}
 function walk(root){if(root.nodeType===3){textNode(root);return;}if(root.nodeType!==1)return;if(root.matches('script,style,[data-no-i18n]'))return;element(root);for(const child of root.childNodes)walk(child);}
 const options={subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','title','placeholder','alt']};
 const observer=new MutationObserver(records=>{observer.disconnect();for(const record of records){if(record.type==='characterData')textNode(record.target);else if(record.type==='attributes')element(record.target);else for(const node of record.addedNodes)walk(node);}observer.observe(document.body,options);});
 function refresh(){observer.disconnect();document.documentElement.lang=language;document.title=language==='ja'?'NOËL ARK — 星樹のクリスマス都市':'NOËL ARK — The Christmas Tree City';for(const control of controls)control.value=language;walk(document.body);observer.observe(document.body,options);}
 onLanguageChange(refresh);refresh();
}

// Record only the current canvas frame. A language switch replays its drawing
// commands, translating text without restarting the puzzle or changing scores.
export function localizeCanvas(context,registerCleanup=()=>{}){
 const canvas=context.canvas,commands=[];let replaying=false,baseline={};
 const properties=['fillStyle','strokeStyle','font','textAlign','textBaseline','lineWidth','lineCap','lineJoin','globalAlpha','globalCompositeOperation','shadowColor','shadowBlur','shadowOffsetX','shadowOffsetY'];
 const drawing=new Set(['save','restore','beginPath','closePath','moveTo','lineTo','arc','arcTo','ellipse','rect','roundRect','bezierCurveTo','quadraticCurveTo','fill','stroke','fillRect','strokeRect','clearRect','fillText','strokeText','translate','rotate','scale','transform','setTransform','resetTransform','setLineDash','clip','drawImage']);
 const paintText=(method,args)=>{const copy=[...args];copy[0]=t(copy[0]);const x=Number(copy[1]),transform=context.getTransform?.();if(copy.length<4&&x>24&&x<canvas.width-24&&(!transform||transform.isIdentity)){const available=context.textAlign==='center'?2*Math.min(x,canvas.width-x):context.textAlign==='right'||context.textAlign==='end'?x:canvas.width-x;copy.push(Math.max(20,available-8));}context[method](...copy);};
 const paintBlock=([text,x,y,width,lineHeight])=>{const translated=t(text),tokens=/\s/.test(translated)?translated.split(/(\s+)/):[...translated];let line='',row=0;for(const token of tokens){if(line&&context.measureText(line+token).width>width){context.fillText(line.trim(),x,y+row++*lineHeight,width);line=token.trimStart();}else line+=token;}if(line)context.fillText(line.trim(),x,y+row*lineHeight,width);};
 function reset(){commands.length=0;baseline=Object.fromEntries(properties.map(k=>[k,context[k]]));baseline.transform=context.getTransform?.();}
 reset();
 const off=onLanguageChange(()=>{if(!commands.length)return;replaying=true;context.save();try{context.resetTransform();context.clearRect(0,0,canvas.width,canvas.height);for(const key of properties)context[key]=baseline[key];if(baseline.transform)context.setTransform(baseline.transform);for(const command of commands){if(command.set)context[command.set]=command.value;else if(command.method==='fillTextBlock')paintBlock(command.args);else if(command.method==='fillText'||command.method==='strokeText')paintText(command.method,command.args);else context[command.method](...command.args);}}finally{context.restore();replaying=false;}});
 registerCleanup(off);
 return new Proxy(context,{get(target,key){if(key==='fillTextBlock')return(...args)=>{if(commands.length<12000)commands.push({method:key,args:[...args]});paintBlock(args);};const value=target[key];if(typeof value!=='function')return value;if(key==='measureText')return text=>target.measureText(t(text));return(...args)=>{if(!replaying&&drawing.has(key)){if((key==='clearRect'||key==='fillRect')&&args[0]===0&&args[1]===0&&args[2]>=canvas.width&&args[3]>=canvas.height)reset();if(commands.length<12000)commands.push({method:key,args:[...args]});}if(key==='fillText'||key==='strokeText')return paintText(key,args);return value.apply(target,args);};},set(target,key,value){target[key]=value;if(!replaying&&properties.includes(key)&&commands.length<12000)commands.push({set:key,value});return true;}});
}
