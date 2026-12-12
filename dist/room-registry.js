import {GAME_TITLES} from './game-titles.js';
import {postalRevision} from './review-postal.js';
import {rooms as a} from './bespoke-0.js';
import {rooms as b} from './bespoke-1.js';
import {rooms as c} from './bespoke-2.js';
import {rooms as d} from './bespoke-3.js';
import {rooms as e} from './bespoke-4.js';
import {rooms as f} from './bespoke-5.js';
import {rooms as g} from './bespoke-6.js';
import {rooms as h} from './bespoke-7.js';
export const ROOMS=[...a,...b,...c,...d,...e,...f,...g,...h];
Object.assign(ROOMS.find(room=>room.id==='outer-0-6').experience,postalRevision);
for(const room of ROOMS)room.experience.title=GAME_TITLES[room.experience.id].ja;
// Search describes the current rules; old self-audit notes do not certify replacements.
const retainedMechanics=new Set(['parcel-26','parcel-28','outer-1-1','outer-2-0','outer-2-4']);
for(const room of ROOMS)if(!retainedMechanics.has(room.id)){room.experience.mechanic=room.experience.goal;delete room.experience.audit;}
export const ROOM_BY_ID=new Map(ROOMS.map(room=>[room.id,room]));
if(ROOM_BY_ID.size!==76)throw new Error('Expected 76 individually authored rooms');
if(new Set(ROOMS.map(r=>r.experience.id)).size!==76)throw new Error('Duplicate experience identity');
