// Fit the playable surface, never the result dock. Pointer coordinates already
// use getBoundingClientRect, so the rare whole-surface fallback stays accurate.
export function installGameFit(viewport){
 const surface=document.createElement('div');surface.className='game-fit-surface';
 surface.append(...viewport.childNodes);viewport.append(surface);viewport.classList.add('game-fit-viewport');
 const dock=viewport.parentElement?.querySelector(':scope > .game-finish-dock');
 const original=new Map(),statusFloors=new Map(),tileHeights=new Map();let frame=0,disposed=false,last=null;
 const remember=el=>{if(!original.has(el))original.set(el,el.getAttribute('style'));};
 const completed=()=>dock?.hasAttribute('data-complete');
 function schedule(force=false){if(disposed||frame||(!force&&completed()))return;frame=requestAnimationFrame(()=>{frame=0;fit();});}
 function fit(){
  if(disposed||!viewport.isConnected)return;
  const width=Math.max(0,viewport.clientWidth-8),height=Math.max(0,viewport.clientHeight-8);
  if(width<1||height<1)return;
  if(last&&(last.width!==width||last.height!==height))statusFloors.clear();
  surface.style.cssText=`width:${width}px;left:4px;top:4px;transform:none`;
  const canvases=[...surface.querySelectorAll('canvas')];
  for(const canvas of canvases){remember(canvas);canvas.style.width='100%';canvas.style.height='auto';canvas.style.maxWidth='100%';}
  const statuses=[...surface.querySelectorAll('.bespoke-status,#arcade-message')];
  for(const status of statuses){
   remember(status);status.style.minHeight='';
   const natural=Math.max(status.getBoundingClientRect().height,status.scrollHeight);
   const floor=Math.max(statusFloors.get(status)||0,natural);
   statusFloors.set(status,floor);status.style.minHeight=floor+'px';
  }
  const sizes=canvases.map(canvas=>({canvas,width:canvas.getBoundingClientRect().width}));
  // DOM-only memory/bell boards retain their icon size; reduce only excess
  // button height before considering an overall scale.
  const tiles=canvases.length?[]:[...surface.querySelectorAll('.game-grid > button')];
  const tileSizes=tiles.map(button=>{remember(button);if(!tileHeights.has(button))tileHeights.set(button,button.getBoundingClientRect().height);const height=tileHeights.get(button);button.style.height=height+'px';return {button,height};});
  const bounds=()=>({height:Math.max(surface.getBoundingClientRect().height,surface.scrollHeight),width:Math.max(width,surface.scrollWidth)});
  function resize(factor){
   for(const {canvas,width:w} of sizes)canvas.style.width=Math.max(1,w*factor)+'px';
   for(const {button,height:h} of tileSizes)button.style.height=Math.max(44,h*factor)+'px';
   return bounds();
  }
  let natural=bounds(),canvasFactor=1;
  if(natural.height>height&&(sizes.length||tiles.length)){
   const minimum=sizes.length ? .35 : 0;
   let lo=minimum,hi=1;resize(lo);
   // Find the largest board that fits while leaving controls and text at 1:1.
   if(bounds().height<=height){for(let i=0;i<10;i++){const mid=(lo+hi)/2;if(resize(mid).height<=height)lo=mid;else hi=mid;}canvasFactor=lo;}
   else canvasFactor=minimum;
   natural=resize(canvasFactor);
  }
  const scale=Math.min(1,height/Math.max(1,natural.height),width/Math.max(1,natural.width));
  surface.style.transform=`scale(${scale})`;
  surface.style.left=(4+(width-natural.width*scale)/2)+'px';
  viewport.dataset.fitScale=scale.toFixed(4);viewport.dataset.canvasFit=canvasFactor.toFixed(4);
  viewport.scrollTop=viewport.scrollLeft=0;
  last={width,height,scale,canvasFactor,surfaceHeight:natural.height,visibleHeight:natural.height*scale};
 }
 const resizeObserver=new ResizeObserver(()=>schedule(true));resizeObserver.observe(viewport);
 const mutationObserver=new MutationObserver(records=>{
  if(completed())return;
  const structure=records.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1));
  const scale=last?.scale||1;
  const overflow=surface.scrollHeight*scale>viewport.clientHeight-7||surface.scrollWidth*scale>viewport.clientWidth-7;
  if(structure||overflow)schedule();
 });
 mutationObserver.observe(surface,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','class','style']});
 const languageObserver=new MutationObserver(()=>schedule(true));languageObserver.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 document.fonts?.ready.then(()=>schedule(true));schedule(true);
 return {
  refresh(){schedule(true);},inspect(){return last&&{...last};},
  dispose(){if(disposed)return;disposed=true;cancelAnimationFrame(frame);resizeObserver.disconnect();mutationObserver.disconnect();languageObserver.disconnect();
   for(const [element,style] of original){if(style===null)element.removeAttribute('style');else element.setAttribute('style',style);}
   if(surface.parentElement===viewport){surface.replaceWith(...surface.childNodes);viewport.classList.remove('game-fit-viewport');delete viewport.dataset.fitScale;delete viewport.dataset.canvasFit;}
  }
 };
}
