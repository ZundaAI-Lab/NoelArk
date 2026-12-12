import {ROOM_BY_ID} from './room-registry.js';
import {createAuthoredRoom} from './room-runtime.js';
export function describeInterior(building){const r=ROOM_BY_ID.get(building.id);if(!r)throw Error('Missing authored interior '+building.id);return{theme:r.id,title:r.title,description:r.description,experienceTitle:r.experience.title,mechanic:r.experience.mechanic};}
export function createInterior(building){const r=ROOM_BY_ID.get(building.id);if(!r)throw Error('Missing authored interior '+building.id);return createAuthoredRoom(r,building);}
