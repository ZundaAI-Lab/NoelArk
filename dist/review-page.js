import {ROOMS} from './room-registry.js';
import {createExperiences} from './experiences.js';
import {createArcade,GAMES} from './games.js';
import {createAudio} from './audio.js';
import {installLanguageUI,onLanguageChange,t} from './i18n.js';
import {mountReviewUI} from './review-ui.js';
import {installDataReset} from './data-reset.js';

installLanguageUI();
installDataReset();
const audio=createAudio(),engine=createExperiences({rooms:ROOMS,audio}),arcade=createArcade({audio,sound:n=>audio.play(n)});
const catalog=[...ROOMS.map(r=>({id:r.experience.id,roomId:r.id,location:'indoor',building:r.title,title:r.experience.title,category:r.experience.category,goal:r.experience.goal||r.experience.rules})),...Object.entries(GAMES).map(([id,g])=>({id,roomId:null,location:'outdoor',building:null,title:g.title,category:g.category,goal:g.goal}))];
const indoor=new Set(ROOMS.map(r=>r.experience.id));
const ui=mountReviewUI({catalog,translate:t,openGame(id){engine.close();arcade.close();if(indoor.has(id))engine.open(id);else arcade.open(id);},download(text,filename){const url=URL.createObjectURL(new Blob([text],{type:'application/json;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download=filename;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}});
function refresh(){ui.refresh();document.title='NOËL ARK · '+t('ゲーム評価');}
onLanguageChange(refresh);refresh();
