export const BRIDGES=[0,-85,120].map(x=>({x,z:111+Math.sin(x*.025)*13,halfWidth:6.5,halfDeck:12,halfLength:20,height:1.05,ground:-.2}));

// These same cross sections define both the visible stone and traversal height.
export function bridgeSections(b){return[-b.halfLength,-b.halfDeck,b.halfDeck,b.halfLength].map((z,i)=>({z,top:i===0||i===3?b.ground:b.height,bottom:i===0||i===3?b.ground-.25:b.height-.7}));}
export function bridgeHeight(b,z){const d=Math.abs(z-b.z);if(d>=b.halfLength)return b.ground;if(d<=b.halfDeck)return b.height;return b.ground+(b.height-b.ground)*(b.halfLength-d)/(b.halfLength-b.halfDeck);}
export function bridgeElevation(x,z){for(const b of BRIDGES)if(Math.abs(x-b.x)<=b.halfWidth&&Math.abs(z-b.z)<=b.halfLength)return Math.max(0,bridgeHeight(b,z));return 0;}
