import {stories as a} from './exhibit-stories-0.js';
import {stories as b} from './exhibit-stories-1.js';
import {stories as c} from './exhibit-stories-2.js';
import {stories as d} from './exhibit-stories-3.js';
import {stories as e} from './exhibit-stories-4.js';
import {stories as f} from './exhibit-stories-5.js';
import {stories as g} from './exhibit-stories-6.js';
import {stories as h} from './exhibit-stories-7.js';

// Exhibition copy stays independent of geometry, interaction IDs and game rules.
export const EXHIBIT_STORIES=[...a,...b,...c,...d,...e,...f,...g,...h];
const key=(roomId,name)=>JSON.stringify([roomId,name]);
const byExhibit=new Map(EXHIBIT_STORIES.map(story=>[key(story[0],story[1]),story]));
if(byExhibit.size!==EXHIBIT_STORIES.length)throw Error('Duplicate exhibit story');
// These old captions referred to features absent from the model. Only the
// inspection caption changes; signs, station keys and world geometry stay put.
export const EXHIBIT_TITLES=[
 ['parcel-17','丸窓客室の気圧記録','帰りを待つ丸窓の客室','A Porthole Room to Come Home To'],
 ['parcel-20','高さの違う三つの軒','三つの軒と茶席','Three Eaves and a Place for Tea']
];
const titles=new Map(EXHIBIT_TITLES.map(row=>[key(row[0],row[1]),row[2]]));
export const EXHIBIT_STORY_PAIRS=[...EXHIBIT_STORIES,...EXHIBIT_TITLES].map(([, ,ja,en])=>[ja,en]);
export function describeExhibit(roomId,name,fallback){return byExhibit.get(key(roomId,name))?.[2]??fallback;}
export function exhibitName(roomId,name){return titles.get(key(roomId,name))??name;}
