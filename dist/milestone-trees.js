import {captureIlluminationTrees,createTreeIllumination} from './milestone-tree-lights.js';

// Capture transforms and clearances while the authored objects still exist.
// Rendering can then batch the original city without changing its collisions.
export function prepareIlluminationTrees(scene,{terrain}){
  const existing=captureIlluminationTrees(scene);
  terrain.illuminationTrees={existing};
  return terrain.illuminationTrees;
}

export function createMilestoneTreeLights(scene,{terrain}={}){
  return createTreeIllumination(scene,terrain?.illuminationTrees?.existing||[],{name:'gift-40-illuminated-trees'});
}
