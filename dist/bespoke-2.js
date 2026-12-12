import {THREE,box,sphere,cylinder,cone,torus,line,group,mesh,label,star} from './kit.js';

const gold='#d9b879',ivory='#e3dac4',ink='#243947',copper='#a97f60';
function floor(c,color){box(c.root,c.W,.3,c.D,color,0,-.18,0);}
function wall(p,x,z,w,h,angle,color){const o=box(p,w,h,.35,color,x,h/2,z);o.rotation.y=angle;return o;}
function roofBeam(p,a,b,r=.13,color=gold){line(p,[a,b],color,r);}
function ring(p,r,t,color,x,y,z){const o=torus(p,r,t,color,x,y,z);o.rotation.x=Math.PI/2;return o;}
function plinth(c,x,z,r,h,color){cylinder(c.root,r,r,h,color,x,h/2,z,16);c.solid(x,z,r);}
function portal(c,color=gold){for(const side of [-1,1])wall(c.root,side*(c.W+5.6)/4,c.D/2,(c.W-5.6)/2,c.H,0,ink);box(c.root,5.6,c.H-6,.35,ink,0,(c.H+6)/2,c.D/2);for(const x of [-2.7,2.7])box(c.root,.2,5.8,.5,color,x,2.9,c.D/2-.2);box(c.root,5.6,.25,.5,color,0,5.8,c.D/2-.2);label(c.root,c.building.name,0,c.H-1.5,-c.D/2+.45,{size:1.35,bg:'#233c48'});}
function candle(p,x,y,z){cylinder(p,.12,.12,.6,ivory,x,y+.3,z,8);sphere(p,.1,'#ffd591',x,y+.7,z,.8);}
function bench(p,x,z,w,color=ivory){box(p,w,.3,1.15,color,x,1.15,z);for(const s of [-1,1])box(p,.22,1,.8,copper,x+s*(w/2-.2),.5,z);}
function littleBooks(p,x,y,z,n=8){for(let i=0;i<n;i++){const h=.6+(i%3)*.15;box(p,.19,h,.48,['#486b76','#996d79','#a48e62'][i%3],x+i*.23,y+h/2,z);box(p,.15,.035,.035,gold,x+i*.23,y+h*.8,z+.25);}}
function audit(objective,interaction,state,failure,difference){return{objective,interaction,state,failure,difference};}
function board(api,w=660,h=360){const a=api.canvas(w,h),q=a.ctx;function bg(){q.fillStyle='#102937';q.fillRect(0,0,w,h);q.strokeStyle='#244855';q.lineWidth=1;for(let x=20;x<w;x+=40){q.beginPath();q.moveTo(x,0);q.lineTo(x,h);q.stroke();}q.fillStyle='#e8d8b5';q.font='15px sans-serif';}function text(t,x,y,color='#e8d8b5',size=15){q.fillStyle=color;q.font=size+'px sans-serif';q.textAlign='center';q.fillText(t,x,y);}function stroke(points,color='#dfbe80',width=3){q.strokeStyle=color;q.lineWidth=width;q.beginPath();points.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.stroke();}function dot(x,y,r,color){q.fillStyle=color;q.beginPath();q.arc(x,y,r,0,Math.PI*2);q.fill();}return {...a,q,bg,text,stroke,dot};}

const beacon={id:'parcel-21',title:'十二閃の水先案内塔',description:'銀の灯台の心臓部。三つの海路が混線しないよう、十二枚の遮光板が異なる光の文章を書きます。',W:26,D:30,H:17,signature:'南口から二股の制御台へ分かれ、背面の縦長フレネル塔と階段状観測窓を仰ぐ',build(c){
 const p=c.root;floor(c,'#42535b');wall(p,-13,0,30,17,Math.PI/2,'#354856');wall(p,13,0,30,17,Math.PI/2,'#354856');wall(p,0,-15,26,17,0,'#263c52');
 for(let z=-12;z<13;z+=3){box(p,24,.025,.06,gold,0,.02,z);for(let s of [-1,1]){box(p,.15,15,.2,'#819a9f',s*12.5,7.5,z);box(p,.4,3,1.4,'#87bac9',s*12.4,7+(z+12)*.14,z,.15);}}
 for(let x=-10;x<=10;x+=5)roofBeam(p,[x,14.4,14],[x,17,-8],.22,'#87969b');box(p,26,.3,30,'#334953',0,17,0);
 plinth(c,-7,-6,2.3,1.1,'#8d9ba0');const tower=group(p,-7,1.1,-6);cylinder(tower,1.4,1.8,6,ink,0,3,0,16);for(let y=1;y<6;y+=.55)ring(tower,1.8,.13,'#9bd3d3',0,y,0);const optic=group(tower,0,6.5,0);optic.userData.dynamic=true;for(let i=0;i<12;i++){let a=i*Math.PI/6;const fin=box(optic,.12,2.5,1.4,i%3?'#91bec1':gold,Math.sin(a)*1.2,0,Math.cos(a)*1.2);fin.rotation.y=a;}sphere(optic,.55,'#ffdfa5',0,0,0,.9);c.animated.push(t=>optic.rotation.y=t*.2);
 for(let s of [-1,1]){let g=group(p,s*7,0,6,s*.17);box(g,5.6,1.4,2.3,'#4f6971',0,.7,0);box(g,5.7,.15,2.4,copper,0,1.5,0);for(let i=0;i<12;i++){let x=(i%6-2.5)*.8,z=Math.floor(i/6)*.7-.35;cylinder(g,.19,.19,.1,i%3?'#8cd3c0':'#edb76d',x,1.62,z,10,.2);}c.solid(s*7,6,2.8);}
 for(let i=0;i<3;i++){let z=-9+i*4;box(p,3.7,2.2,.2,'#415f72',7,4,z);for(let k=0;k<5;k++)sphere(p,.08,gold,5.8+k*.55,4+Math.sin(k+i)*.6,z+.16,.3);}bench(p,7,-5,4,'#9bb7b4');c.solid(7,-5,2);
 portal(c);c.station('十二枚の遮光盤','三つの航路へ異なる点滅を送る、銀の灯台固有の符号盤。',-4.5,6,true);c.station('回転フレネルの心臓','十二枚のレンズが灯火を細い帯に集めます。銀の縁の角度を変えると、港ごとの明滅周期になります。',-3.8,-6);c.station('漂流瓶の海路図','北湾・東礁・月の入江。三枚の海図は地形ではなく、光が届く時刻を記した航路です。',5,-1);
},experience:{id:'parcel-21-experience',title:'十二閃の航路信号',rules:'各航路の長短符号を遮光板12枚へ刻み、送信してください。短い光は1枚、長い光は3枚。光の間は1枚消灯します。',mechanic:'時間幅を持つ点滅符号を三航路へ独立に編成して光信号を運航する',audit:audit('3航路すべてが指定符号を受信','遮光板セルを切替えて送信','3×12の明暗列と走査位相','誤信号ではその航路の船が待機','音順記憶ではなく時間幅の符号を自分で編集'),start(api){
 const b=board(api),signals=[[1,3,1],[3,1,1],[1,1,3]];let route=0,input=[],pressed=false,duration=0,travel=0,flash=0;
 function down(){if(travel||pressed||input.length>=3)return;pressed=true;duration=0;}
 function up(){if(!pressed)return;pressed=false;input.push(duration>=.5?3:1);api.tone(420,duration>=.5?.3:.1,'sine',.04);if(input.length===3){if(input.every((v,i)=>v===signals[route][i]))travel=.01;else{flash=.7;input=[];api.status('点は短く、線は長く。もう一度。');}}}
 const light=api.button('灯りを押す',()=>{if(!pressed&&duration===0){input.push(1);if(input.length>=3){if(input.every((v,i)=>v===signals[route][i]))travel=.01;else input=[];}}});
 api.listen(light,'pointerdown',e=>{e.preventDefault();light.setPointerCapture?.(e.pointerId);down();});api.listen(light,'pointerup',up);api.listen(light,'pointercancel',()=>pressed=false);api.listen(b.canvas,'pointerdown',e=>{b.canvas.setPointerCapture?.(e.pointerId);down();});api.listen(b.canvas,'pointerup',up);api.listen(b.canvas,'pointercancel',()=>pressed=false);api.listen(window,'keydown',e=>{if(e.code==='Space'&&!e.repeat){e.preventDefault();down();}});api.listen(window,'keyup',e=>{if(e.code==='Space'){e.preventDefault();up();}});api.listen(window,'blur',()=>pressed=false);api.button('消す',()=>{input=[];duration=0;pressed=false;});
 api.loop(dt=>{if(pressed)duration+=dt;if(travel){travel+=dt;if(travel>1.4){route++;if(route===3){api.finish(100,'三隻の船が光の合図で港へ帰りました。');return;}input=[];travel=0;duration=0;}}flash=Math.max(0,flash-dt);b.bg();b.text(['北湾','東礁','月入江'][route],330,35);b.text(signals[route].map(v=>v===1?'·':'−').join('   '),330,95,'#edcf90',44);let x=165;for(const v of input){b.q.fillStyle='#e3bc7e';b.q.fillRect(x,145,v*42,20);x+=v*42+18;}if(pressed){b.q.fillStyle='#fff0ac';b.q.fillRect(x,145,Math.min(126,42+duration*168),20);}b.dot(550,220,36,pressed?'#fff0ac':flash?'#b86c78':'#bda577');b.q.strokeStyle='#9bc4c3';b.q.lineWidth=5;b.q.strokeRect(515,260,70,75);const px=100+travel*260;b.q.fillStyle='#c59478';b.q.beginPath();b.q.moveTo(px-35,275);b.q.lineTo(px+35,275);b.q.lineTo(px+20,300);b.q.lineTo(px-20,300);b.q.fill();b.text('·  短く      −  長く',285,340,'#d2dcd2',20);});
}}};

const pearl={id:'parcel-22',title:'真珠の二重共鳴殻',description:'二つの貝殻が向き合う音のサロン。壁を走る螺旋は装飾ではなく、真珠へ音を届ける反射面です。',W:32,D:28,H:13,signature:'左の巨大扇殻と右の小殻を非対称に置き、波形床と低い曲面天蓋で包む',build(c){
 const p=c.root;floor(c,'#718b91');for(let x=-15;x<16;x+=1.4){const pts=[];for(let z=-13;z<14;z+=2)pts.push([x+Math.sin(z*.4)*.35,.03,z]);line(p,pts,x%3?'#99b7b4':gold,.035);}
 wall(p,-16,0,28,13,Math.PI/2,'#5a747d');wall(p,16,0,28,13,Math.PI/2,'#5a747d');wall(p,0,-14,32,13,0,'#756374');
 for(let i=0;i<13;i++){let x=-15+i*2.5;line(p,[[x,9.5,13],[x*.72,12,-2],[x*.45,11.2,-13]],'#c4b0b8',.24);}box(p,32,.2,28,'#465a70',0,13,0);
 const shell=group(p,-8,1,-6);for(let i=0;i<15;i++){let a=-1.3+i*.185;line(shell,[[0,0,0],[Math.sin(a)*3,3,-.8],[Math.sin(a)*5,6.5,-1.1],[Math.sin(a)*5.5,8,-.7]],i%2?'#d8bab5':'#b58da0',.24);}cylinder(shell,2.1,2.5,.6,'#a58592',0,0,0,24);c.solid(-8,-6,2.5);const pearlBall=sphere(shell,1.05,'#f0e2d3',0,2,0,.2);pearlBall.userData.dynamic=true;c.animated.push(t=>pearlBall.position.y=2+Math.sin(t*.7)*.2);
 const other=group(p,9,1,-2,-.5);for(let i=0;i<9;i++){let a=i*Math.PI/8;line(other,[[0,0,0],[Math.cos(a)*2,2,.2],[Math.cos(a)*3.6,4.7,-.5]],'#caa394',.2);}c.solid(9,-2,2.1);for(let k=0;k<5;k++){let x=6+k*.7;ring(p,.28,.05,gold,x,1.7,5);cylinder(p,.18,.22,1.5,'#7dada8',x,.75,5,10);}bench(p,8,7,6,'#bca4aa');c.solid(8,7,2.8);
 for(let z of [-10,-4,3,9]){const lamp=group(p,-13,0,z);line(lamp,[[0,0,0],[0,3,0],[.7,3.8,0]],gold,.08);sphere(lamp,.35,'#f1d0b4',.7,3.8,0,.5);}
 portal(c,'#d5b1aa');c.station('双殻の反響卓','二枚の反射板から同じ真珠へ音を集める実験。',-4.6,-3,true);c.station('浮遊真珠','音圧が等しく届く点を真珠で示した模型。波の重なる場所だけ、真珠が静かに浮かびます。',-5.5,-8);c.station('五潮の耳杯','潮の異なる時間に採った貝を、五つの小杯へ組み込みました。大きさではなく内側の曲率で響きが変わります。',6,4);
},experience:{id:'parcel-22-experience',title:'真珠へ集まる二つの声',rules:'上と下の反射板を傾け、2本の音線を右の真珠へ集めて2秒保ってください。',mechanic:'二つの反射法線の角度を連続調節して二波の焦点を一致させる',audit:audit('両反射音線が真珠半径12px内に2秒到達','反射板角度スライダー','反射方向と集束継続時間','ずれると集束時間が減る','周波数でなく反射幾何の二波集束'),start(api){
 const b=board(api);let a=0,d=0,hold=0,drag=-1;api.listen(b.canvas,'pointerdown',e=>{const p=b.point(e);drag=p.y<180?0:1;b.canvas.setPointerCapture?.(e.pointerId);});api.listen(b.canvas,'pointermove',e=>{if(drag<0)return;const p=b.point(e),v=Math.max(-30,Math.min(30,(p.y-(drag?250:110))*.25));if(drag)d=v;else a=v;});for(const ev of ['pointerup','pointercancel'])api.listen(b.canvas,ev,()=>drag=-1);api.range('上の貝殻',-30,30,a,v=>a=+v,api.root,.5);api.range('下の貝殻',-30,30,d,v=>d=+v,api.root,.5);api.loop((dt,t)=>{b.bg();const ys=[110,250],angles=[a,d];b.dot(550,180-Math.min(1,hold/2)*14,14,hold?'#c0ead0':'#f0dcc9');b.text('真珠',550,214);let ok=true;ys.forEach((y,i)=>{let an=angles[i]*Math.PI/180,end=y+Math.tan(2*an)*240;const color=i?'#d4a8cc':'#8fdad2';b.stroke([[80,y],[310,y],[550,end]],color,3);b.stroke([[310-Math.cos(an)*38,y-Math.sin(an)*38],[310+Math.cos(an)*38,y+Math.sin(an)*38]],'#f4d493',8);for(let j=0;j<6;j++){let f=(t*.7+j/6)%1;b.dot(310+240*f,y+(end-y)*f,3,color);}ok&&=Math.abs(end-180)<12;});hold=ok?hold+dt:0;b.text(`集束 ${(Math.min(2,hold)).toFixed(1)} / 2.0 秒`,330,330);if(hold>=2){api.tone(523,.35,'sine',.05);api.finish(100,'二つの貝殻の声が真珠の位置で重なりました。');}});
}}};

const bridge={id:'parcel-23',title:'空中橋梁の晩餐工房',description:'橋そのものが食堂の天井。客席をつなぐ骨組みの下で、力がどの部材へ流れるかを調べます。',W:36,D:30,H:14,signature:'左右の食事デッキを巨大なトラス梁が結び、床には荷重線と運河の細い模型溝',build(c){
 const p=c.root;floor(c,'#716554');wall(p,-18,0,30,14,Math.PI/2,'#4f6175');wall(p,18,0,30,14,Math.PI/2,'#4f6175');wall(p,0,-15,36,14,0,'#3d5165');
 for(let z of [-10,0,10]){box(p,35,.5,.5,copper,0,10,z);box(p,35,.3,.4,gold,0,13,z);for(let x=-17;x<17;x+=4.25){roofBeam(p,[x,10,z],[x+2.125,13,z],.18);roofBeam(p,[x+2.125,13,z],[x+4.25,10,z],.18);}for(let x of [-16,16]){box(p,.4,13,.4,copper,x,6.5,z);c.solid(x,z,.35);}}
 for(let s of [-1,1])for(let z of [-8,2,10]){let x=s*10;box(p,7,.22,2.6,'#ad8d68',x,1.9,z);for(let xx of [-2.8,2.8])box(p,.22,1.8,1.6,'#3e5965',x+xx,.9,z);c.solid(x,z,3.2);for(let k=0;k<4;k++){cylinder(p,.3,.3,.05,ivory,x+(k-1.5)*1.5,2.05,z,16);candle(p,x+(k-1.5)*1.5,2.07,z);}}
 box(p,2.3,.025,26,'#4f91a0',0,.02,0);for(let z=-12;z<13;z+=2)box(p,4.5,.04,.2,'#b9aa89',0,.04,z);const cart=group(p,7,3.2,-11);cart.userData.dynamic=true;box(cart,1.3,.6,.7,'#95634c');for(let s of [-1,1])sphere(cart,.2,gold,s*.5,-.35,0);c.animated.push(t=>cart.position.x=7+Math.sin(t*.5)*6);
 for(let x=-12;x<15;x+=6){label(p,'TRUSS '+(x+18),x,6,-14.7,{size:.65,bg:'#345063'});for(let i=0;i<3;i++)roofBeam(p,[x-1+i,3,-14.5],[x+i,5,-14.5],.07);}
 box(p,36,.3,30,'#46576b',0,14,0);portal(c);c.station('橋の荷重実験台','少ない斜材で荷車を支える、食堂の橋梁設計盤。',-4,2,true);c.station('客席を支える三連トラス','三本の大梁の三角形は、押す力と引く力を分けるための形です。上を走る給仕台車の荷重もここを流れます。',5,-9);c.station('床下の縮尺運河','本物の橋脚間隔を床へ縮めました。木の渡し板をたどると、梁の力の道も読み取れます。',0,7);
},experience:{id:'parcel-23-experience',title:'四径間の橋守り',rules:'斜材をタップして追加・撤去。予算4本で全4径間を三角形に補強し、荷車を渡してください。左右どちら向きの斜材でも構いません。',mechanic:'有限部材でトラスの三角形を成立させ移動荷重に耐える構造を組む',audit:audit('4本の予算内で荷車が全4径間通過','斜材候補をタップし試験走行','8本の斜材選択と荷車の位置/たわみ','未補強径間では橋がたわみ試験停止','可変荷重を支える構造トポロジー設計'),start(api){
 const b=board(api);let bars=Array(8).fill(false),run=false,car=65,broken=-1;const nodes=Array.from({length:5},(_,i)=>[70+i*130,245]);let spans=Array.from({length:4},(_,i)=>[[nodes[i][0],245],[nodes[i+1][0],135],[nodes[i][0],135],[nodes[i+1][0],245]]);
 api.listen(b.canvas,'pointerdown',e=>{if(run)return;let p=b.point(e);let bay=Math.floor((p.x-70)/130);if(bay<0||bay>3||p.y<120||p.y>260)return;let local=(p.x-(70+bay*130))/130;let idx=bay*2+(p.y<(245-110*local)?1:0);bars[idx]=!bars[idx];});api.button('荷車を渡す',()=>{if(bars.filter(Boolean).length>4){api.status('予算は4本です。余分な斜材を外してください。');return;}car=70;broken=-1;run=true;api.status('移動荷重をかけています');});
 api.loop(dt=>{b.bg();b.stroke(nodes,'#d3af7a',6);b.stroke(nodes.map(([x])=>[x,135]),'#829b9e',3);for(let i=0;i<5;i++)b.stroke([[nodes[i][0],135],nodes[i]],'#829b9e',3);spans.forEach((p,i)=>{b.stroke([p[0],p[1]],bars[i*2]?'#8bd7b6':'#365563',bars[i*2]?6:2);b.stroke([p[2],p[3]],bars[i*2+1]?'#8bd7b6':'#365563',bars[i*2+1]?6:2);b.text('径間 '+(i+1),135+i*130,285,'#a5bdc5',13);});for(let x of [70,590]){b.stroke([[x-25,310],[x,250],[x+25,310]],'#cfb991',8);}if(run){car+=dt*80;let i=Math.min(3,Math.floor((car-70)/130));if(!bars[i*2]&&!bars[i*2+1]){run=false;broken=i;api.status('径間'+(i+1)+'に三角形がありません。斜材を組み直してください。');}if(car>=590){run=false;api.finish(100,'四つの径間が荷重を橋台へ受け渡し、給仕車が渡りきりました。');}}if(broken>=0){b.stroke([[70+broken*130,245],[135+broken*130,280],[200+broken*130,245]],'#dd8c8e',9);b.text('↻',135+broken*130,110,'#f1b1a4',30);}b.q.fillStyle='#d88376';b.q.fillRect(car-18,207,36,25);b.dot(car-12,238,7,gold);b.dot(car+12,238,7,gold);b.text('斜材 '+bars.filter(Boolean).length+' / 4',330,30);});
}}};

const lunar={id:'parcel-24',title:'月影の三点測候室',description:'三晩分の観測窓を一本の回廊で結ぶ天文台。大望遠鏡ではなく、記録の間に隠れた軌道が主役です。',W:30,D:36,H:18,signature:'三つの斜め観測スリット、左偏心望遠鏡、右の連続記録机を円弧天井で統合',build(c){
 const p=c.root;floor(c,'#344653');wall(p,-15,0,36,18,Math.PI/2,'#23364a');wall(p,15,0,36,18,Math.PI/2,'#23364a');wall(p,0,-18,30,18,0,'#1b2f46');
 for(let i=0;i<9;i++){let z=-15+i*4;line(p,[[-14.5,8,z],[-10,15,z],[0,17.5,z],[10,15,z],[14.5,8,z]],'#647c96',.17);}for(let x of [-10,-5,0,5,10])roofBeam(p,[x,16.5,-17],[x,16.5,17],.07,'#879ab4');
 for(let i=0;i<90;i++){let x=Math.sin(i*2.4)*13,z=Math.cos(i*1.77)*16;sphere(p,.035+(i%5)*.008,'#d7e6e5',x,16.7-Math.abs(x)*.11,z,.7);}
 for(let k=0;k<3;k++){let x=(k-1)*8;box(p,5,8,.25,'#6c8fba',x,8,-17.7,.1);line(p,[[x-2.5,4,-17.4],[x+.5,12,-17.4]],gold,.14);label(p,['NIGHT I','NIGHT II','NIGHT III'][k],x,3,-17.45,{size:.65,bg:'#2e4b67'});}
 plinth(c,-8,-3,2.2,1.4,'#60788a');cylinder(p,.55,.8,1.9,'#81959c',-8,2.35,-3,16);cylinder(p,1.2,1.2,.24,gold,-8,3.35,-3,20);for(let sx of [-1.15,1.15]){box(p,.2,1.45,.3,'#81959c',-8+sx,4.05,-3);roofBeam(p,[-8+sx,4.65,-3],[-8,4.65,-3],.13,gold);}const scope=group(p,-8,3.5,-3);scope.userData.dynamic=true;const tube=cylinder(scope,.65,.9,6,'#b1bbbc',0,1,0,16);tube.rotation.x=.8;const lens=cylinder(scope,.62,.62,.04,'#6a9cb1',0,1+Math.cos(.8)*3,Math.sin(.8)*3,20);lens.rotation.x=.8;const rim=torus(scope,.69,.1,gold,0,1+Math.cos(.8)*3,Math.sin(.8)*3);rim.rotation.x=.8-Math.PI/2;c.animated.push(t=>scope.rotation.y=Math.sin(t*.13)*.2);for(let i=0;i<4;i++){let z=-10+i*6;box(p,4.2,.2,2.5,'#5f7087',9,1.8,z);for(let sx of [-1.75,1.75])for(let sz of [-.9,.9])box(p,.16,1.7,.16,'#a3ada7',9+sx,.85,z+sz);box(p,3.6,.13,.13,gold,9,.65,z);c.solid(9,z,2);for(let k=0;k<5;k++){box(p,.55,.04,.9,ivory,7.5+k*.7,1.94,z);sphere(p,.07,gold,7.5+k*.7,2.01,z,.2);}}
 for(let r of [3,6,9])ring(p,r,.025,'#879b9d',0,.035,1);for(let z=-14;z<17;z+=4)star(p,.16,gold,0,.08,z,.1).rotation.x=-Math.PI/2;
 portal(c);c.station('三夜の軌道計算機','三つの観測位置から、まだ見ぬ次の位置を予測します。',5,8,true);c.station('偏心架台の測候鏡','この架台は北を向いたまま微小な弧だけを追います。大きな鏡より、同じ時刻を正しく刻む機構が重要です。',-4.8,-3);c.station('夜ごとの星のずれ','三枚の記録は同じ星空に見えても、彗星だけが位置を変えます。間隔が広がれば、加速度も読み取れます。',5,-11);
},experience:{id:'parcel-24-experience',title:'まだ見ぬ第四夜',rules:'三夜の観測点を手掛かりに上下速度と曲がりを設定し、第四夜・第五夜の彗星を予測。照準が両夜とも12px以内なら成功。',mechanic:'時刻付き三観測点から二次軌道を推定し未来位置を外挿',audit:audit('時刻6と8の予測誤差がともに12px以内','初期上下速度と曲率の連続調節','二次軌道予測線と将来残差','誤差を示して再観測','反射でも重力操作でもなく観測からの軌道推定'),start(api){
 const b=board(api);let vy=0,curve=0,reveal=false,drag=0;api.listen(b.canvas,'pointerdown',e=>{drag=b.point(e).x<380?1:2;b.canvas.setPointerCapture?.(e.pointerId);});api.listen(b.canvas,'pointermove',e=>{if(!drag)return;const y=b.point(e).y;if(drag===1)vy=Math.max(-30,Math.min(10,(y-240-curve*16)/4));else curve=Math.max(0,Math.min(4,(y-240-vy*8)/64));reveal=false;});for(const ev of ['pointerup','pointercancel'])api.listen(b.canvas,ev,()=>drag=0);api.range('初期上下速度',-30,10,vy,v=>{vy=+v;reveal=false;},api.root,.5);api.range('軌道の曲がり',0,4,curve,v=>{curve=+v;reveal=false;},api.root,.1);api.button('未来を観測',()=>{reveal=true;let errs=[6,8].map(t=>Math.abs((240+vy*t+curve*t*t)-(240-15*t+2*t*t)));if(errs.every(e=>e<12))api.finish(Math.round(100-Math.max(...errs)),'まだ現れていない彗星を、観測記録から正しく迎えました。');else api.status('第四夜の誤差 '+errs[0].toFixed(0)+' / 第五夜 '+errs[1].toFixed(0)+'。三つの点の曲がり方を見直せます。');});api.loop((dt,t)=>{b.bg();let pts=[];for(let a=0;a<=8;a+=.1)pts.push([80+a*60,240+vy*a+curve*a*a]);b.stroke(pts,'#d0b47f',2);for(let a of [0,2,4]){let x=80+a*60,y=240-15*a+2*a*a;b.dot(x,y,7,'#a6e1dc');b.text('時刻 '+a,x,y-17);}for(let a of [6,8]){let x=80+a*60,y=240+vy*a+curve*a*a;b.stroke([[x-8,y],[x+8,y]],'#d9c49b',2);b.stroke([[x,y-8],[x,y+8]],'#d9c49b',2);b.text('予測 '+a,x,310);if(reveal)b.dot(x,240-15*a+2*a*a,6,'#dd8c9c');}b.dot(320,240+vy*4+curve*16,15,'#d8b77a');b.dot(560,240+vy*8+curve*64,15,'#d8b77a');b.text('三つの記録から、未来の照準を置く',330,28);});
}}};

const crescent={id:'parcel-25',title:'逆行する月の書庫',description:'出来事の結果から原因へ、本が過去に向かって並ぶ書庫。読書机の灯りも、閉じた本へ向かって巻き戻ります。',W:28,D:38,H:15,signature:'左右交互の三日月本棚と背面の巨大な開いた本、巻き戻る頁の天井吊り装置',build(c){
 const p=c.root;floor(c,'#615343');wall(p,-14,0,38,15,Math.PI/2,'#4c4b65');wall(p,14,0,38,15,Math.PI/2,'#4c4b65');wall(p,0,-19,28,15,0,'#393e56');box(p,28,.3,38,'#30374c',0,15,0);
 for(let k=0;k<6;k++){let side=k%2?-1:1,z=-13+k*5;const g=group(p,side*9.8,0,z);for(let j=0;j<7;j++){let a=-1.1+j*.36,x=Math.cos(a)*1.8*side,zz=Math.sin(a)*2.2;box(g,.2,8,.5,gold,x,4,zz);for(let y of [1,2.8,4.6,6.4]){box(g,1.5,.13,.7,'#987e5b',x,y,zz);littleBooks(g,x-.55,y+.08,zz,5);}}c.solid(side*9.8,z,2.8);}
 const giant=group(p,0,5.8,-18.3);for(let s of [-1,1]){const page=box(giant,7.5,8,.25,ivory,s*3.6,0,0);page.rotation.y=s*.18;for(let k=0;k<14;k++)box(giant,5.4,.045,.04,'#9d8c7c',s*3.6,3-k*.44,.7);}const pages=group(p,0,11,0);pages.userData.dynamic=true;for(let k=0;k<7;k++){let page=box(pages,1.7,.04,2.6,'#cbbd9b',Math.sin(k)*3,k*.26,Math.cos(k)*5);page.rotation.z=k*.16;}c.animated.push(t=>pages.rotation.y=-t*.09);
 for(let x of [-6,6])for(let z of [-7,6]){box(p,3,.2,2,ivory,x,1.8,z);box(p,.2,1.8,1.8,copper,x,.9,z);c.solid(x,z,1.7);candle(p,x,1.95,z);littleBooks(p,x-.8,1.95,z+.4,5);}
 for(let z=-16;z<17;z+=2){let a=box(p,.5,.04,.5,gold,0,.025,z);a.rotation.y=Math.PI/4;}portal(c);c.station('原因へ戻る六枚の頁','結末から始まり、出来事が成り立つ順へ頁を並べ直す読書台。',3.8,6,true);c.station('巻き戻る空中製本','綴じ糸をほどかず、頁だけが後ろ向きに舞います。書庫の司書はここから失われた前の一頁を探します。',0,-2);c.station('大きな空白の終章','最後の本には結果だけが書かれています。原因を読者がつなげなければ、文字は浮かんできません。',0,-14);
},experience:{id:'parcel-25-experience',title:'灯りの理由を遡る本',rules:'結末から原因へ6枚を並べます。2枚をタップすると入れ替わります。「なぜ？」の矢印が全てつながる順を見つけてください。',mechanic:'逆時間の因果鎖をページ交換で組み立てる非線形物語編集',audit:audit('灯りから結晶採取へ6段の逆因果鎖完成','2枚選んで位置交換','6枚の順序と因果リンク','不成立リンクの位置を表示して続行','色や数字の並べ替えではなく結果と前提の論理接続'),start(api){
 const b=board(api,660,390),cards=[['氷を掘る','眠る鉱脈から結晶を採った'],['レンズを磨く','採った結晶が光を集める'],['灯台を直す','磨いたレンズを灯火に据えた'],['船が帰る','灯台の光が船を導いた'],['贈り物が届く','帰った船が小箱を運んだ'],['窓に灯り','届いた小箱の灯りを飾った']];let order=[2,5,0,4,1,3],selected=-1,bad=-1;const cardButtons=Array.from({length:6},(_,i)=>{const button=api.button('',()=>choose(i));button.style.fontSize='16px';button.style.whiteSpace='normal';button.style.textAlign='left';button.style.minHeight='48px';button.style.width='100%';return button;});function choose(i){bad=-1;if(selected<0)selected=i;else{[order[selected],order[i]]=[order[i],order[selected]];selected=-1;}draw();}
 function draw(){b.bg();b.text('結末　← なぜ？ ←　原因',330,26);order.forEach((id,i)=>{cardButtons[i].textContent=(i+1)+' · '+cards[id][0]+' — '+cards[id][1];cardButtons[i].style.borderColor=selected===i?'#e8c381':bad===i?'#d58e98':'#526c75';let x=25+(i%3)*215,y=52+Math.floor(i/3)*160;b.q.fillStyle=selected===i?'#526f72':bad===i?'#704854':'#294754';b.q.fillRect(x,y,195,133);b.text(String(i+1),x+20,y+24,'#dfc48e',15);b.text(['💎','🔍','🗼','⛵','🎁','🪟'][id],x+98,y+46,'#f4e2b8',28);b.text(cards[id][0],x+98,y+72,'#f4e2b8',15);b.text(selected===i?'✓':'↔',x+98,y+110,'#b7d2d3',24);});}
 api.listen(b.canvas,'pointerdown',e=>{let p=b.point(e),col=Math.floor((p.x-25)/215),row=Math.floor((p.y-52)/160),i=row*3+col;if(row<0||row>1||col<0||col>2)return;choose(i);});api.button('物語を遡る',()=>{bad=order.findIndex((v,i)=>v!==5-i);if(bad<0)api.finish(100,'窓の灯りから、最初の結晶へ。六枚の頁に一つの理由が通りました。');else{api.status((bad+1)+'頁目で因果が途切れています。その出来事を可能にした直前の原因を探しましょう。');draw();}});draw();
}}};

const planets={id:'parcel-26',title:'九番惑星の重力劇場',description:'中央を空けた環状の観客席の上で、実物大の軌道模型が回る空間。空に吊られた小さな惑星ほど、速く一周します。',W:36,D:36,H:17,signature:'九重の偏心軌道を吊る八角天井、左右二つの半円観覧席と軌道投射床',build(c){
 const p=c.root;floor(c,'#253746');for(let s of [-1,1]){wall(p,s*18,0,36,17,Math.PI/2,'#273b51');wall(p,s*12,-16,12,17,s*.35,'#273b51');}wall(p,0,-18,17,17,0,'#273b51');
 for(let k=0;k<9;k++){const orbit=group(p,0,10+k*.5,-3);orbit.rotation.z=(k-4)*.035;ring(orbit,3+k*.8,.065,k%2?'#7899a7':gold,0,0,0);const moving=group(orbit);moving.userData.dynamic=true;const planet=sphere(moving,.28+(k%4)*.13,['#ca9788','#97b3b8','#8c84a6'][k%3],3+k*.8,0,0,.12);c.animated.push(t=>moving.rotation.y=t*(.17-k*.013)+k);}
 for(let i=0;i<16;i++){let a=i*Math.PI/8;roofBeam(p,[Math.sin(a)*17,16.8,Math.cos(a)*17],[0,16.8,0],.14,'#688293');}const ceiling=cylinder(p,18,18,.25,'#1c3046',0,17,0,8);for(let rr of [3,6,9,12])ring(p,rr,.03,'#637a91',0,.025,-1);
 for(let s of [-1,1])for(let k=0;k<5;k++){let z=-9+k*4,x=s*(8+Math.cos(k*.6)*2);bench(p,x,z,4.1,'#718195');c.solid(x,z,2.2);for(let j=0;j<3;j++)sphere(p,.08,'#b5e2e1',x+(j-1)*1.1,1.35,z+.5,.4);}for(let s of [-1,1]){box(p,3,.4,3,'#546473',s*6,.2,11);c.solid(s*6,11,1.6);cylinder(p,1,1,.12,gold,s*6,1.9,11,20);}
 portal(c);c.station('九番惑星の発射卓','中心質量と接線速度を変えて、戻ってくる軌道を設計します。',3.8,10,true);c.station('速度の異なる九つの空','近い惑星と遠い惑星では公転に必要な速度が異なります。この模型は半径ごとに回転を変えています。',0,-4);c.station('失われた軌道の席','観覧席の間隔は等間隔ではありません。惑星が滞在する時間の長さを、空席の広さで表しました。',-5,-7);
},experience:{id:'parcel-26-experience',title:'戻ってくる小さな惑星',rules:'中心星の質量と発射速度を調整し発射。惑星を半径80〜145の帯に10秒保ってください。衝突や脱出は調整して再発射できます。',mechanic:'逆二乗重力と接線初速による軌道シミュレーション',audit:audit('軌道半径80..145を連続10秒維持','質量と速度スライダーで初期条件設定し発射','位置・速度を重力で積分','中心衝突/帯外で試験終了','観測予測でなく重力場を自分で設定する軌道形成'),start(api){
 const b=board(api);let mass=8,speed=25,drag=false,pos={x:110,y:0,vx:0,vy:25},run=false,time=0,trail=[],done=false;function launch(){if(run||done)return;pos={x:110,y:0,vx:0,vy:speed};time=0;trail=[];run=true;drag=false;launchButton.disabled=true;speedControl.disabled=true;}api.range('中心星の質量',4,16,mass,v=>mass=+v,api.root,.5);const speedControl=api.range('接線発射速度',20,65,speed,v=>{if(!run&&!done)speed=+v;},api.root,.5);api.listen(b.canvas,'pointerdown',e=>{if(!run&&!done&&Math.hypot(b.point(e).x-440,b.point(e).y-180)<50){drag=true;b.canvas.setPointerCapture?.(e.pointerId);}});api.listen(b.canvas,'pointermove',e=>{if(drag){speed=Math.max(20,Math.min(65,(180-b.point(e).y)*.5));api.syncRange(speedControl,speed);}});api.listen(b.canvas,'pointerup',()=>{if(drag)launch();drag=false;});api.listen(b.canvas,'pointercancel',()=>drag=false);const launchButton=api.iconButton('軌道へ発射','🚀',launch);api.loop(dt=>{if(run){for(let i=0;i<4;i++){let r=Math.hypot(pos.x,pos.y),step=dt/4,g=mass*18000/(r*r*r);pos.vx-=pos.x*g*step;pos.vy-=pos.y*g*step;pos.x+=pos.vx*step;pos.y+=pos.vy*step;}const r=Math.hypot(pos.x,pos.y);time+=dt;trail.push([330+pos.x,180+pos.y]);if(trail.length>450)trail.shift();if(r<80||r>145){run=false;launchButton.disabled=false;speedControl.disabled=false;pos={x:110,y:0,vx:0,vy:speed};api.status(r<80?'引力が勝っています。速度を上げるか質量を下げて再発射。':'軌道が外へ広がりました。速度を下げるか質量を増やして再発射。');}else if(time>=10){run=false;done=true;launchButton.disabled=true;}}b.bg();if(!run&&!done){b.stroke([[440,180],[440,180-speed*2]],'#e2c38a',4);b.text('引いて放す',440,45);}b.q.strokeStyle='#295a64';b.q.lineWidth=65;b.q.beginPath();b.q.arc(330,180,112.5,0,Math.PI*2);b.q.stroke();b.stroke(trail,'#9bd5d3',2);b.dot(330,180,14+mass*.4,'#efc386');b.dot(330+pos.x,180+pos.y,7,'#aabfe9');b.stroke([[330+pos.x,180+pos.y],[330+pos.x+pos.vx*.5,180+pos.y+pos.vy*.5]],'#e0d4af',2);b.text(`安定軌道 ${Math.min(time,10).toFixed(1)} / 10秒`,330,30);if(done){b.text('✓',330,340,'#9ce0b6',26);api.finish(100,'');}});
}}};

const crystals={id:'parcel-27',title:'北極光の断面研磨室',description:'磨かれた結晶の中を歩く工房。冷たい壁の向こうから入る光が、切断面を伝って暖かな一点へ届きます。',W:26,D:34,H:16,signature:'左右で傾斜が異なる結晶壁、背面の六角断面塔、斜め研磨台と光路の床埋込線',build(c){
 const p=c.root;floor(c,'#688e9d');for(let s of [-1,1]){wall(p,s*13,0,34,16,Math.PI/2,'#43677e');for(let k=0;k<7;k++){let z=-14+k*4.5,facet=box(p,1,13,3.8,k%2?'#7babb9':'#a3c6ca',s*12.2,6.5,z);facet.rotation.z=s*(.05+k*.012);}}
 wall(p,0,-17,26,16,0,'#385f78');for(let k=0;k<7;k++){let x=-12+k*4;line(p,[[x,14,16],[x*.7,15.5,-2],[x*.5,13.5,-16]],'#c2ded9',.2);}box(p,26,.2,34,'#4a6a84',0,16,0);
 plinth(c,-7,-7,2.8,.8,'#557f91');const shard=group(p,-7,4.5,-7);shard.userData.dynamic=true;const outer=cylinder(shard,1.4,2.1,6,'#9bc6d2',0,0,0,6,.1);outer.rotation.z=.13;cone(shard,1.4,2.1,'#d0e4db',0,4,0,6);for(let y=-2;y<3;y+=.65)torus(shard,1.45,.04,gold,0,y,0);c.animated.push(t=>shard.rotation.y=t*.08);
 for(let k=0;k<3;k++){const g=group(p,7,0,-9+k*8,.2-k*.2);box(g,4,.3,3,'#7794a0',0,1.5,0);for(let x of [-1.5,1.5])box(g,.3,1.5,2,ink,x,.75,0);for(let j=0;j<5;j++){let crystal=cylinder(g,.05,.3,.9+j*.15,['#96bec6','#a4b6dc','#cbdbd0'][j%3],(j-2)*.6,2.2,0,5);crystal.rotation.z=(j-2)*.12;}c.solid(7,-9+k*8,2.4);}
 for(let k=0;k<5;k++)line(p,[[-11,.04,12-k*2],[-3,.04,8-k*2],[4,.04,-2-k*2],[11,.04,-12+k]],k%2?'#c6d4a7':'#8bcae1',.045);
 portal(c,'#bed9d4');c.station('双面の研磨盤','二枚の内部反射面を調節して、光を結晶の出口まで届けます。',4.2,7,true);c.station('六角柱の眠る青','表面だけでなく内側にも境界がある結晶。透明でなくても、磨いた面の幾何は光の進路を変えます。',-3.7,-7);c.station('五つの試し削り','同じ石から切り出した五片。面の傾斜が異なるため、出口に見える色の位置も変わります。',4,-8);
},experience:{id:'parcel-27-experience',title:'結晶内部の折り返し',rules:'2枚の反射面を回して、左から入る光を上の小窓を経由し右の受光口へ導きます。光が両方の窓へ入ると成功です。',mechanic:'二段の内部反射と中継開口制約を持つ結晶光路設計',audit:audit('中継窓y50±12と出口y180±12を両方通過','2面の角度スライダー','二反射後の光路座標','壁または中継開口を外すと遮断','一つの焦点集束でなく順序付き反射経路を通す'),start(api){
 const b=board(api);let a=-8,d=15,drag=0;api.listen(b.canvas,'pointerdown',e=>{drag=b.point(e).x<320?1:2;b.canvas.setPointerCapture?.(e.pointerId);});api.listen(b.canvas,'pointermove',e=>{if(!drag)return;const p=b.point(e);if(drag===1)a=Math.max(-38,Math.min(-5,(p.y-180)*.2));else d=Math.max(-20,Math.min(20,(p.y-50)*.2));});for(const ev of ['pointerup','pointercancel'])api.listen(b.canvas,ev,()=>drag=0);api.range('第一切断面',-38,-5,a,v=>a=+v,api.root,.5);api.range('第二切断面',-20,20,d,v=>d=+v,api.root,.5);let held=0;api.loop(dt=>{b.bg();const angle=a*Math.PI/180,an2=d*Math.PI/180,y1=180+Math.tan(2*angle)*130,outAngle=2*an2-2*angle,y2=y1+Math.tan(outAngle)*130;const via=Math.abs(y1-50)<12,ok=via&&Math.abs(y2-180)<12;held=ok?held+dt:0;b.q.fillStyle='#355c73';b.q.beginPath();[[170,180],[240,35],[430,35],[505,180],[430,325],[240,325]].forEach(([x,y],i)=>i?b.q.lineTo(x,y):b.q.moveTo(x,y));b.q.closePath();b.q.fill();b.stroke([[60,180],[250,180],[380,y1],...(via?[[510,y2],[600,y2]]:[])],'#f4d18f',3);for(let [x,y,an]of [[250,180,angle],[380,y1,an2]])b.stroke([[x-Math.cos(an)*40,y-Math.sin(an)*40],[x+Math.cos(an)*40,y+Math.sin(an)*40]],'#abd9df',7);b.q.strokeStyle=via?'#96e0b7':'#e3a4a0';b.q.lineWidth=3;b.q.strokeRect(366,36,28,28);b.q.strokeRect(496,166,28,28);b.text('入口',80,215);b.text('中継窓',380,20);b.text('受光口',565,215);b.text(via?'中継窓を通過':'まず上の中継窓へ',330,347);if(held>1.2)api.finish(100,'二つの結晶面で光が折り返し、北極光が受光口に届きました。');});
}}};

const inn={id:'parcel-28',title:'五つの静夜を抱く星宿',description:'五つの小さな宿泊アルコーブが、一つの夜空の庭を囲みます。灯りを全部つけることが、ここでのもてなしではありません。',W:34,D:32,H:12,signature:'五方向の天蓋付きアルコーブと星形中庭、交互の窓・遮光ルーバー・小さな宿帳カウンター',build(c){
 const p=c.root;floor(c,'#666277');wall(p,-17,0,32,12,Math.PI/2,'#4a4a65');wall(p,17,0,32,12,Math.PI/2,'#4a4a65');wall(p,0,-16,34,12,0,'#363d58');box(p,34,.2,32,'#283449',0,12,0);
 const spots=[[-10,-10],[0,-11],[10,-10],[-11,4],[11,4]];spots.forEach(([x,z],i)=>{const g=group(p,x,0,z);for(let s of [-1,1]){box(g,.16,6,.16,gold,s*2.4,3,-1.5);box(g,.16,6,.16,gold,s*2.4,3,1.6);}box(g,5,.25,3.5,['#8b7087','#567d88','#9b856d'][i%3],0,6,0);box(g,4.4,.6,2.5,'#c1b0a4',0,.75,0);box(g,3.7,.25,1.8,'#839a9d',0,1.18,.2);for(let k=0;k<2;k++)box(g,1.4,.3,.65,ivory,(k-.5)*1.8,1.4,-.7);star(g,.4,gold,0,5,.5,.2);c.solid(x,z,2.6);});
 for(let i=0;i<5;i++){let a=i*Math.PI*2/5,pts=[[Math.sin(a)*3,.03,Math.cos(a)*3],[Math.sin(a+Math.PI/5)*1.3,.03,Math.cos(a+Math.PI/5)*1.3],[Math.sin(a+Math.PI*2/5)*3,.03,Math.cos(a+Math.PI*2/5)*3]];line(p,pts,gold,.08);}
 for(let i=0;i<35;i++){let a=i*2.4,r=2+Math.sqrt(i)*1.7;sphere(p,.06,'#c7dceb',Math.sin(a)*r,11.6,Math.cos(a)*r,.5);}const mobile=group(p,0,8.7,1);mobile.userData.dynamic=true;for(let i=0;i<5;i++){let a=i*Math.PI*2/5;line(mobile,[[0,1,0],[Math.sin(a)*2,0,Math.cos(a)*2]],gold,.04);star(mobile,.4,ivory,Math.sin(a)*2,-.3,Math.cos(a)*2,.15);}c.animated.push(t=>mobile.rotation.y=t*.08);
 box(p,4.5,1.6,2,'#897562',-7,.8,11);c.solid(-7,11,2.3);littleBooks(p,-8,1.65,11,7);candle(p,-5.8,1.65,11);portal(c);c.station('五室の夜灯盤','泊客の安眠条件に合わせて、窓と回廊の灯りを整えます。',-4.3,11,true);c.station('灯りを消すための天蓋','鳥型ロボットは暗闇で眠り、時計型ロボットは弱い灯りを必要とします。同じ明るさが誰にも合うわけではありません。',7,5);c.station('星形の空白庭','星の中央には何も置きませんでした。旅人が窓を見上げるための、静かな空白です。',0,3);
},experience:{id:'parcel-28-experience',title:'五室へおやすみを',rules:'窓をタップして点灯。各行と各列の数字は必要な灯りの数です。緑の小鳥の部屋は必ず暗く、星印の部屋は必ず明るくして全条件を満たしてください。',mechanic:'行列の照度総数と個室制約を同時充足する宿泊灯り論理盤',audit:audit('行/列合計と明暗固定条件をすべて満たす','5×5窓の点灯切替','25ビットの窓状態と制約残差','未充足の行列数字が赤く残る','物語順序でなく二次元の集計制約論理'),start(api){
 const b=board(api,660,410),goal=[[1,0,1,0,0],[0,1,0,1,0],[1,0,0,0,1],[0,1,1,0,0],[0,0,0,1,1]],grid=Array.from({length:5},()=>Array(5).fill(0)),fixedOn=[[0,0],[2,4],[4,3]],fixedOff=[[0,4],[1,0],[3,4]];let complete=false;
 function status(){const rows=grid.map(r=>r.reduce((a,v)=>a+v,0)),cols=grid[0].map((_,x)=>grid.reduce((a,r)=>a+r[x],0)),ok=rows.every(v=>v===2)&&cols.every(v=>v===2)&&fixedOn.every(([r,c])=>grid[r][c])&&fixedOff.every(([r,c])=>!grid[r][c]);return {rows,cols,ok};}
 function draw(){const counts=status();b.bg();b.text('行にも列にも、灯りは2つ',330,27);for(let r=0;r<5;r++){b.text(counts.rows[r]+'/2',510,95+r*59,counts.rows[r]===2?'#9ce0b6':'#db9d9e',20);for(let c=0;c<5;c++){const x=160+c*61,y=60+r*59;b.q.fillStyle=grid[r][c]?'#e6bf7c':'#355064';b.q.fillRect(x,y,48,47);if(fixedOn.some(([rr,cc])=>rr===r&&cc===c))b.text('✦',x+24,y+32,'#faf2c9',22);if(fixedOff.some(([rr,cc])=>rr===r&&cc===c))b.text('☾',x+24,y+32,'#8fceaf',25);}}counts.cols.forEach((v,i)=>b.text(v+'/2',184+i*61,386,v===2?'#9ce0b6':'#db9d9e',20));if(counts.ok&&!complete){complete=true;api.finish(100,'');}}
 api.listen(b.canvas,'pointerdown',e=>{if(complete)return;const p=b.point(e),c=Math.floor((p.x-160)/61),r=Math.floor((p.y-60)/59);if(c>=0&&c<5&&r>=0&&r<5){grid[r][c]^=1;draw();}});draw();
}}};

const express={id:'parcel-29',title:'彗星列車の転轍庫',description:'二本の線路が一つの街へ合流する車庫。巨大な分岐器と制動輪が、贈り物を載せた列車の間隔を守ります。',W:38,D:34,H:14,signature:'左右の車庫線・片側だけの整備ガントリー・背面の信号壁と頭上を走る小列車',build(c){
 const p=c.root;floor(c,'#53565e');wall(p,-19,0,34,14,Math.PI/2,'#3d4d60');wall(p,19,0,34,14,Math.PI/2,'#3d4d60');wall(p,0,-17,38,14,0,'#293f54');
 for(let x of [-10,10]){for(let dx of [-.75,.75])box(p,.14,.05,30,'#b9bdba',x+dx,.04,0);for(let z=-15;z<16;z+=1.1)box(p,2.3,.04,.2,copper,x,.025,z);}for(let z of [-12,-4,4,12]){line(p,[[-18,9,z],[-9,13,z],[9,13,z],[18,9,z]],gold,.2);for(let x of [-18,18])box(p,.3,9,.3,'#8a97a1',x,4.5,z);}box(p,38,.3,34,'#344758',0,14,0);
 const engine=group(p,-10,0,-6);cylinder(engine,1,1.3,5,'#668f93',0,2,0,12).rotation.x=Math.PI/2;box(engine,2.3,2.4,2.2,'#a5765f',0,2,2.5);for(let s of [-1,1])for(let z of [-1.5,.8,2.5]){let w=torus(engine,.65,.16,gold,s*1.2,.75,z);w.rotation.y=Math.PI/2;}cylinder(engine,.35,.45,1.8,ink,0,3.7,-1.4,10);c.solid(-10,-6,3.7);
 for(let z of [-8,0,8]){box(p,4,1.6,2,'#6c7888',10,.8,z);c.solid(10,z,2.3);for(let k=0;k<6;k++)cylinder(p,.16,.16,.15,k%2?'#b5d4bc':'#d8aa7e',8.4+k*.6,1.7,z,8);}
 const train=group(p,0,10,-10);train.userData.dynamic=true;for(let k=0;k<3;k++){box(train,1.5,.8,.9,['#ac7f66','#5c8c96','#8a7598'][k],k*1.8,0,0);for(let s of [-1,1])sphere(train,.18,gold,k*1.8+s*.5,-.5,.3);}c.animated.push(t=>train.position.x=Math.sin(t*.2)*11);
 for(let i=0;i<7;i++){let x=(i-3)*3.5;box(p,2.4,3,.18,'#1e3449',x,5.3,-16.7);sphere(p,.22,i%3?'#b6cb99':'#cb9d90',x,5.8,-16.5,.4);label(p,String(i+1),x,4.5,-16.45,{size:.4,bg:'#314859'});}portal(c);c.station('合流の制動卓','重い列車はすぐには止まりません。制動距離を見込み、合流へ順に通します。',6.8,8,true);c.station('彗星号の動輪','金色の動輪は速さの象徴ではなく、滑らず重い贈り物を運ぶための機構です。',-5.8,-5);c.station('天井を走る運行模型','庫内の小列車が合流区間の占有時間を知らせます。線路は空いて見えても、次の車両が近づいています。',0,-9);
},experience:{id:'parcel-29-experience',title:'二列車の合流管制',rules:'A・Bの制動レバーを操作し、中央の合流点へ5秒以上の間隔で通してください。停止させて待たせても構いません。両方を右端へ届ければ成功。',mechanic:'慣性と停止距離を持つ二列車を単線合流へ時間差で通す',audit:audit('2列車が合流点を5秒以上空けて通過し終点へ到着','独立ブレーキレバーをオン/オフ','各車の位置速度と合流通過時刻','時間差不足は安全停止し再試験','線路パズルでなく連続制動距離と占有時間の管制'),start(api){
 const b=board(api);let trains=[{x:55,v:25,brake:false,passed:null},{x:55,v:32,brake:false,passed:null}],time=0,run=false,failed=false;const controls=api.panel();const buttons=trains.map((tr,i)=>api.button('列車 '+('AB'[i])+'：走行',()=>{tr.brake=!tr.brake;buttons[i].textContent='列車 '+('AB'[i])+(tr.brake?'：制動中':'：走行');},controls));api.button('管制を開始 / やり直す',()=>{trains.forEach(t=>{t.x=55;t.v=0;t.passed=null;});time=0;failed=false;run=true;api.status('合流占有時間は5秒。どちらかを手前で待機させましょう。');});api.loop(dt=>{b.bg();const ys=[105,255];for(let i=0;i<2;i++){b.stroke([[40,ys[i]],[280,ys[i]],[380,180],[615,180]],'#879ba2',6);b.text('AB'[i],36,ys[i]-20);let tr=trains[i];if(run&&!failed){tr.v=Math.max(0,Math.min(i?38:32,tr.v+(tr.brake?-14:7)*dt));tr.x=Math.min(600,tr.x+tr.v*dt);if(tr.x>=380&&tr.passed===null){tr.passed=time;let other=trains[1-i];if(other.passed!==null&&Math.abs(tr.passed-other.passed)<5){failed=true;run=false;api.status('合流間隔が5秒未満でした。片方を早めに制動して再試験できます。');}}}let y=tr.x<280?ys[i]:tr.x<380?ys[i]+(180-ys[i])*(tr.x-280)/100:180;b.q.fillStyle=i?'#b58da9':'#8bc4bb';b.q.fillRect(tr.x-17,y-12,34,24);b.text(Math.round(tr.v)+' m/s',tr.x,y-20,'#e4d0a4',11);const stopping=tr.v*tr.v/28;b.q.strokeStyle='#e4b56a';b.q.setLineDash([4,4]);b.stroke([[tr.x,y+19],[Math.min(615,tr.x+stopping),y+19]],'#e4b56a',2);b.q.setLineDash([]);}if(run){time+=dt;if(trains.every(t=>t.x>=600)){run=false;api.finish(100,'二本の彗星列車が安全な間隔で単線へ入り、贈り物を届けました。');}}const lastPass=Math.max(...trains.map(t=>t.passed??-99)),remaining=Math.max(0,5-(time-lastPass));b.dot(380,145,17,remaining>0?'#d98785':'#9bd6ac');if(remaining>0)b.text(remaining.toFixed(1),380,150,'#183b43',15);b.dot(380,180,6,'#f6d394');b.text('合流点',380,215);b.text('破線は停止までの距離',330,335,'#b9cbd0');});
}}};

const harp={id:'parcel-30',title:'倍音の柱廊ハープ堂',description:'三本の巨大な弦柱と、長さの異なる小さなハープ。音程を暗記する場所ではなく、波がどう重なるかを見るサロンです。',W:30,D:32,H:18,signature:'背面に三連ハープの扇状弦幕、左右に音響柱廊、床の節線と低い実験弦台',build(c){
 const p=c.root;floor(c,'#6b6265');wall(p,-15,0,32,18,Math.PI/2,'#4f546d');wall(p,15,0,32,18,Math.PI/2,'#4f546d');wall(p,0,-16,30,18,0,'#3d475f');box(p,30,.25,32,'#303d54',0,18,0);
 for(let s of [-1,1])for(let z of [-12,-6,0,6,12]){cylinder(p,.35,.5,14,'#a79f93',s*13,7,z,10);cone(p,.65,.6,gold,s*13,14.3,z,10);c.solid(s*13,z,.55);line(p,[[s*13,14.6,z],[s*8,16.7,z],[s*3,17.4,z]],gold,.13);}
 for(let x of [-8,0,8]){const g=group(p,x,0,-12);line(g,[[-2,.6,0],[-2,12,0],[0,14,0],[2.8,10,0],[2.8,.6,0],[-2,.6,0]],gold,.22);for(let i=0;i<13;i++){let xx=-1.6+i*.32,top=12.3-Math.max(0,xx)*.7;line(g,[[xx,1,0],[xx,top,0]],i%3?'#bbcbd0':'#dcad9d',.025);}c.solid(x,-12,2.8);}
 const waves=group(p,0,8,-5);waves.userData.dynamic=true;for(let i=0;i<20;i++){let x=(i-9.5)*.45;const o=sphere(waves,.09,'#bbdbe2',x,Math.sin(i*.5),0,.35);o.userData.index=i;}c.animated.push(t=>waves.children.forEach((o,i)=>o.position.y=Math.sin(i*.5-t*2)*.7));
 for(let s of [-1,1]){let g=group(p,s*7,0,6);box(g,5.5,.2,2.6,'#a28a72',0,1.8,0);for(let x of [-2,2])box(g,.2,1.8,2,ink,x,.9,0);for(let k=0;k<5;k++)line(g,[[-2,2,-.9+k*.4],[1+k*.2,2,-.9+k*.4]],ivory,.025);c.solid(s*7,6,2.8);bench(p,s*7,10,4,'#8e879c');c.solid(s*7,10,2.1);}
 for(let z=-8;z<14;z+=2.5){let pts=[];for(let x=-11;x<=11;x+=.5)pts.push([x,.04,z+Math.sin(x*.6)*.25]);line(p,pts,'#baa88c',.028);}portal(c);c.station('うなりを見る弦長台','弦長を整数比へ近づけて、三つの倍音が揺らぐ速さを消します。',3.8,5,true);c.station('三連ハープの節','弦の端は動かず、真ん中だけが震えます。弦を短くすると節の間隔が狭くなり、同じ時間に多く振動します。',0,-8);c.station('空中の音の断面','二つの音が少しずれると、強め合う場所がゆっくり移ります。ここに並ぶ珠は、その見えない移動を表しています。',-3,-3);
},experience:{id:'parcel-30-experience',title:'うなりが消える三本の弦',rules:'基準弦100に対し、2倍・3倍・4倍の倍音になるよう三本の長さを調節。うなりを全て0.12未満にして3秒保ちます。波の重なりで確認できます。',mechanic:'弦長の逆数から倍音周波数を計算し干渉のうなりを収束させる',audit:audit('3本の倍音偏差0.12未満を3秒維持','3弦長の連続スライダー','基音との周波数比と干渉包絡','ずれるとうなりが戻り安定時間リセット','旋律記憶ではなく長さ比・周波数・干渉の調律'),start(api){
 const b=board(api),lengths=[62,45,38],targets=[2,3,4];let active=-1,hold=0,pluck=-1,ring=0;const set=(i,x)=>lengths[i]=Math.max(18,Math.min(80,(x-110)/5));for(let i=0;i<3;i++){api.button('第'+(i+1)+'弦を聴く',()=>{pluck=i;ring=1;api.tone(130.8*targets[i],.6,'triangle',.04);api.tone(130.8*100/lengths[i],.6,'triangle',.04);});}api.listen(b.canvas,'pointerdown',e=>{const p=b.point(e),i=Math.round((p.y-90)/95);if(i>=0&&i<3&&Math.abs(p.y-(90+i*95))<44){active=i;set(i,p.x);b.canvas.setPointerCapture?.(e.pointerId);}});api.listen(b.canvas,'pointermove',e=>{if(active>=0)set(active,b.point(e).x);});for(const ev of ['pointerup','pointercancel'])api.listen(b.canvas,ev,()=>active=-1);api.loop((dt,t)=>{b.bg();ring=Math.max(0,ring-dt);let ok=true;for(let i=0;i<3;i++){const y=90+i*95,f=100/lengths[i],diff=Math.abs(f-targets[i]);ok&&=diff<.12;const width=lengths[i]*5,pts=[];for(let x=0;x<=width;x+=3)pts.push([110+x,y+Math.sin(x/width*Math.PI)*Math.sin(t*f*35)*(pluck===i?ring*12:2)]);b.stroke(pts,diff<.12?'#a0dfb2':'#dabb83',3);b.stroke([[110,y-22],[110,y+22]],'#b4c7c4',8);b.stroke([[110+width,y-24],[110+width,y+24]],'#edcea0',12);const phase=diff<.12?0:t*diff*5;b.dot(560-Math.sin(phase)*18,y,8,'#a8dce1');b.dot(560+Math.sin(phase)*18,y,8,'#e7bd8c');b.text(targets[i]+'♪',65,y+6,'#d8c7a2',22);}hold=ok?hold+dt:0;if(hold>1.5){api.tone(261.6,.65,'triangle',.04);api.tone(392.4,.65,'triangle',.04);api.tone(523.2,.65,'triangle',.04);api.finish(100,'三本の弦がひとつの和音に溶け合いました。');}});
}}};

function attendant(c,x,z,color,work){
 const p=group(c.root,x,0,z,-.2);for(let s of [-1,1]){box(p,.3,.8,.32,'#7f969b',s*.27,.55,0);box(p,.42,.2,.6,'#d7c7a8',s*.27,.18,-.08);line(p,[[s*.5,1.7,0],[s*.65,1.1,-.15],[s*.3,1.4,-.4]],'#b4bfb9',.12);}box(p,1.1,1,.72,color,0,1.4,0);box(p,.82,.72,.7,'#d8cfb7',0,2.3,0);box(p,.67,.26,.05,ink,0,2.33,-.38);for(let s of [-1,1])sphere(p,.07,'#9fe1dc',s*.17,2.34,-.43,.6);cylinder(p,.48,.48,.15,gold,0,2.75,0,12);cylinder(p,.3,.4,.32,color,0,2.95,0,10);c.solid(x,z,.7);work(p);return p;
}
function pane(p,x,y,z,w,h,angle=0){const g=group(p,x,y,z,angle);box(g,w,h,.08,'#29465e',0,0,0,.1);for(let s of [-1,1]){box(g,.12,h+.3,.18,gold,s*(w/2+.08),0,.1);box(g,w+.3,.12,.18,gold,0,s*(h/2+.08),.1);}return g;}
function microDetails(c,id){const p=c.root;
 if(id==='parcel-21'){
  attendant(c,5.2,8.7,'#5a7f91',g=>{for(let s of [-1,1])cylinder(g,.14,.18,.42,ink,s*.18,1.7,-.55,8).rotation.x=Math.PI/2;});
  for(let s of [-1,1]){const w=pane(p,s*12.7,10,8,2,5,s<0?Math.PI/2:-Math.PI/2);for(let k=0;k<5;k++)box(w,1.8,.08,.12,'#627d91',0,-1.6+k*.8,.15);for(let k=0;k<14;k++)sphere(w,.025,ivory,Math.sin(k*2.7)*.8,Math.cos(k*1.3)*2.1,.17,.3);}
  for(let k=0;k<5;k++){let z=-10+k*2;ring(p,.5,.09,copper,10,.35,z);ring(p,.5,.09,copper,10,.55,z);box(p,.8,.05,.65,ivory,9.9,.73,z);}
  for(let i=0;i<6;i++){box(p,1.1,.6,.7,'#4e747e',-9.6+i*.55,.35,12.4);sphere(p,.13,'#e1c696',-9.6+i*.55,.8,12.4,.25);}
 }else if(id==='parcel-22'){
  attendant(c,-5.5,5.5,'#a38198',g=>{line(g,[[-.3,1.5,-.4],[.5,2.2,-.45]],gold,.045);torus(g,.22,.045,ivory,.5,2.2,-.45);});
  for(let z of [-8,6]){const port=group(p,15.7,6,z,-Math.PI/2);cylinder(port,1.5,1.5,.1,'#2e5666',0,0,0,32).rotation.x=Math.PI/2;torus(port,1.65,.14,'#c7a5a0');for(let k=0;k<6;k++)line(port,[[-1.1,-.8+k*.3,.1],[0,-.55+k*.3,.1],[1.1,-.8+k*.3,.1]],'#77a9ad',.04);}
  for(let i=0;i<9;i++){const s=sphere(p,.28,'#caa3ad',10+(i%3)*.6,.35,-10+Math.floor(i/3)*.7);s.scale.set(1.2,.5,1);torus(p,.16,.04,gold,10+(i%3)*.6,.53,-10+Math.floor(i/3)*.7).rotation.x=Math.PI/2;}
  box(p,4,.16,1.2,'#a38e83',-8,1.7,7);for(let sx of [-1.7,1.7])for(let sz of [-.4,.4])box(p,.14,1.62,.14,copper,-8+sx,.81,7+sz);box(p,3.5,.1,.1,gold,-8,.65,7);c.solid(-8,7,2);for(let i=0;i<5;i++){cylinder(p,.12,.18,.45,ivory,-9.3+i*.6,2,7,10);torus(p,.11,.035,gold,-9.1+i*.6,2,7);}
 }else if(id==='parcel-23'){
  attendant(c,5.4,4.5,'#8c6973',g=>{line(g,[[-.2,1.6,-.4],[.45,2,-.5]],gold,.065);torus(g,.2,.06,gold,.45,2,-.5);});
  const w=pane(p,0,7.2,-14.75,28,3);for(let i=0;i<12;i++){let x=-12+i*2.2;box(w,.12,3,.18,'#789396',x,0,.13);box(w,1.2,.6,.1,'#77979c',x,-1,.16);cone(w,.8,1.2,ivory,x,-.3,.15,4);}for(let k=0;k<6;k++){box(p,1.2,.06,.75,ivory,6.5+k*.9,2.05,10);for(let j=0;j<3;j++)line(p,[[6.1+k*.9+j*.15,2.12,9.8],[6.1+k*.9+j*.15,2.12,10.2]],gold,.025);}
  for(let s of [-1,1]){box(p,1.5,2.3,1.1,'#536b76',s*14.5,1.15,-12);c.solid(s*14.5,-12,.9);for(let k=0;k<4;k++)box(p,1.4,.1,1,'#ac987b',s*14.5,.5+k*.5,-12);}
 }else if(id==='parcel-24'){
  attendant(c,5.4,1,'#5b799c',g=>{const notebook=box(g,.8,.05,.65,ivory,0,1.6,-.5);notebook.rotation.x=.4;line(g,[[.25,1.6,-.6],[.45,2,-.7]],gold,.03);});
  for(let k=0;k<3;k++){let x=(k-1)*8;for(let j=0;j<20;j++)sphere(p,.035,'#d7e7e5',x+Math.sin(j*2.4)*2,5+((j*1.3)%6),-17.5,.5);}const moon=sphere(p,1.2,'#bac6d2',-8,10,-17.4,.15);moon.scale.z=.08;for(let i=0;i<6;i++){box(p,1.2,.45,.9,'#587185',-10+i*.7,.25,11);cylinder(p,.12,.15,.8,gold,-10+i*.7,.9,11,8);}for(let i=0;i<5;i++){const chart=pane(p,14.7,6,-11+i*5,3,2,-Math.PI/2);for(let k=0;k<8;k++)sphere(chart,.04,ivory,Math.sin(k)*1.2,Math.cos(k*1.4)*.7,.12,.25);}
 }else if(id==='parcel-25'){
  attendant(c,-4.4,10,'#927d8b',g=>{for(let k=0;k<4;k++)box(g,.75,.15,.55,['#bca272','#779795','#9d7389'][k%3],0,1.4+k*.15,-.5);});
  for(let side of [-1,1]){const lunette=group(p,side*13.7,11,-7,side<0?Math.PI/2:-Math.PI/2);cylinder(lunette,2.2,2.2,.08,'#243c57',0,0,0,32).rotation.x=Math.PI/2;torus(lunette,2.25,.12,gold);sphere(lunette,1.25,ivory,-.35,0,.1).scale.z=.06;sphere(lunette,1.1,'#243c57',.25,.35,.2).scale.z=.06;}
  for(let i=0;i<8;i++){let z=-13+i*3.5;box(p,.5,.04,.9,ivory,-4.2,.04,z);line(p,[[-4.35,.09,z-.25],[-4.05,.09,z+.25]],'#9a7b64',.025);}for(let i=0;i<5;i++)littleBooks(p,5+i*.3,.1,13,4);
 }else if(id==='parcel-26'){
  attendant(c,-4.1,9.5,'#7a7d9c',g=>{ring(g,.46,.035,gold,0,1.7,-.55);sphere(g,.18,'#8ec9bf',.46,1.7,-.55);});
  for(let side of [-1,1]){const cabinet=group(p,side*15,0,1);box(cabinet,2,3,7,'#3d5869',0,1.5,0);c.solid(side*15,1,1.4);for(let k=0;k<6;k++){sphere(cabinet,.18+(k%3)*.08,['#ae8f7c','#7b9ba0','#a89bb7'][k%3],0,3.3,-2.7+k*1.1);ring(cabinet,.35,.035,gold,0,3.2,-2.7+k*1.1);}}
  for(let k=0;k<7;k++){const g=group(p,(k-3)*3.7,5.5,-17.6);torus(g,.8,.07,'#829bb1');sphere(g,.35,['#b3b5a0','#8ea7bd','#ac8196'][k%3]);label(g,String(k+1),0,-1.4,0,{size:.35,bg:'#2b4358'});}
 }else if(id==='parcel-27'){
  attendant(c,4.2,-1,'#7b9ca9',g=>{line(g,[[-.4,1.6,-.5],[-.4,2,-.5],[.4,2,-.5],[.4,1.6,-.5]],gold,.055);sphere(g,.2,'#b8dadd',0,1.7,-.5);});
  for(let k=0;k<18;k++){const s=cylinder(p,.04,.14,.25+(k%4)*.13,k%2?'#9fc8d8':'#c3d6d2',-10+(k%6)*.7,.25,6+Math.floor(k/6)*.7,5);s.rotation.z=k*.4;}for(let i=0;i<5;i++){const g=group(p,-12.7,5.3,-10+i*5,Math.PI/2);torus(g,.85,.08,'#b4d5dd');cylinder(g,.75,.75,.05,'#85b0c4',0,0,0,6,.12).rotation.x=Math.PI/2;for(let k=0;k<6;k++){let a=k*Math.PI/3;line(g,[[0,0,.12],[Math.sin(a)*.7,Math.cos(a)*.7,.12]],ivory,.025);}}
 }else if(id==='parcel-28'){
  attendant(c,-10.4,11,'#8b7c98',g=>{box(g,.85,.35,.65,'#bfd3cd',0,1.55,-.5);box(g,.9,.08,.7,gold,0,1.77,-.5);});
  for(let [x,z]of [[-10,-10],[0,-11],[10,-10]]){const w=pane(p,x,5,-15.7,3,3.8);for(let k=0;k<7;k++)sphere(w,.035,ivory,Math.sin(k*2)*1.2,Math.cos(k)*1.5,.14,.4);for(let s of [-1,1])box(w,.6,4,.15,'#9a8196',s*1.8,0,.2);}
  for(let s of [-1,1])for(let k=0;k<3;k++){box(p,1.2,.7,.8,['#8c6957','#648a8b','#958696'][k],s*(8+k*1.4),.4,11.3);box(p,.15,.75,.85,gold,s*(8+k*1.4),.4,11.3);torus(p,.18,.05,gold,s*(8+k*1.4),.88,11.3);}for(let z of [-4,3,10]){cylinder(p,.3,.4,1,'#8d7e70',-15,.5,z,10);sphere(p,.3,'#f0d4a7',-15,1.5,z,.4);}
 }else if(id==='parcel-29'){
  attendant(c,5.7,-2,'#5e8190',g=>{cylinder(g,.22,.25,.55,'#b89067',0,1.6,-.5,10);line(g,[[0,1.9,-.5],[.55,2,-.6]],gold,.055);});
  for(let z of [-11,-3,5,13]){const w=pane(p,-18.7,8,z,5,3.2,Math.PI/2);for(let k=0;k<4;k++)box(w,.12,3.3,.15,'#89a8ac',(k-1.5)*1.25,0,.14);for(let k=0;k<3;k++)cone(w,.6,1.2,'#d5e3de',-1.6+k*1.5,-.6,.17,4);}
  for(let k=0;k<7;k++){const wheel=torus(p,.45+(k%2)*.15,.1,gold,14.4,.7,-10+k*3);wheel.rotation.y=Math.PI/2;for(let j=0;j<5;j++){let a=j*Math.PI*2/5;line(p,[[14.4,.7,-10+k*3],[14.4,.7+Math.sin(a)*.5,-10+k*3+Math.cos(a)*.5]],'#788a91',.04);}}for(let k=0;k<5;k++)box(p,1.2,.7,.9,'#997454',-15,.4,5+k*1.3);
 }else if(id==='parcel-30'){
  attendant(c,-4.1,2,'#8a7699',g=>{line(g,[[-.2,1.4,-.5],[-.2,2,-.5],[.3,2,-.5]],gold,.05);torus(g,.12,.04,gold,.3,2,-.5);});
  for(let s of [-1,1])for(let z of [-9,3,12]){const w=pane(p,s*14.7,8,z,2.7,6,s<0?Math.PI/2:-Math.PI/2);for(let k=0;k<5;k++){const glass=box(w,.48,5.7,.04,['#638f9b','#9690b1','#bd9b8f'][k%3],(k-2)*.5,0,.1);line(w,[[(k-2)*.5,-2.8,.14],[(k-2)*.5+.2,0,.14],[(k-2)*.5,2.8,.14]],gold,.035);}}
  for(let s of [-1,1])for(let k=0;k<5;k++){cylinder(p,.07,.07,.35,gold,s*7+(k-2)*.75,2.1,5.2,8);box(p,.3,.06,.12,ivory,s*7+(k-2)*.75,2.3,5.2);}for(let k=0;k<6;k++){let z=-5+k*2.5;box(p,.6,.08,.8,ivory,11,.15,z);line(p,[[10.8,.21,z-.2],[11.2,.21,z+.2]],'#657b8d',.025);}
 }
}

export const rooms=[beacon,pearl,bridge,lunar,crescent,planets,crystals,inn,express,harp];
for(const room of rooms){const build=room.build;room.build=c=>{build(c);microDetails(c,room.id);};}

// Play metadata belongs to the experience; authored rooms remain unchanged.
const playRevision=[
 {
  "category": "timing",
  "goal": "灯りを短く・長く押し、船へ合図しよう。",
  "rules": "見本の点と線の順に灯りを押します。点は短く、線は長く。三つの光を送ると船が応えます。",
  "mechanic": "押す時間で長短の光信号を刻み船を呼ぶ時間符号操作",
  "audio": true,
  "audit": {
   "objective": "灯りを短く・長く押し、船へ合図しよう。",
   "interaction": "見本の点と線の順に灯りを押します。点は短く、線は長く。三つの光を送ると船が応えます。",
   "state": "押す時間で長短の光信号を刻み船を呼ぶ時間符号操作",
   "failure": "失敗した箇所を見て同じ盤面で修正、またはやり直す。",
   "difference": "押す時間で長短の光信号を刻み船を呼ぶ時間符号操作"
  }
 },
 {
  "category": "craft",
  "goal": "二つの貝を回し、真珠を浮かせよう。",
  "rules": "上下の貝を選んで上下になぞり、二本の音線を真珠へ。両方が届くと真珠が浮き上がります。",
  "mechanic": "反射面の直接回転と集束による浮遊真珠の装置調整",
  "audio": false,
  "audit": {
   "objective": "二つの貝を回し、真珠を浮かせよう。",
   "interaction": "上下の貝を選んで上下になぞり、二本の音線を真珠へ。両方が届くと真珠が浮き上がります。",
   "state": "反射面の直接回転と集束による浮遊真珠の装置調整",
   "failure": "失敗した箇所を見て同じ盤面で修正、またはやり直す。",
   "difference": "反射面の直接回転と集束による浮遊真珠の装置調整"
  }
 },
 {
  "category": "craft",
  "goal": "斜めの梁を四本組み、荷車を渡そう。",
  "rules": "線をタップして梁を追加・撤去。各区間を三角形にして荷車を渡す。沈んだ区間を直してすぐ再試験できます。",
  "mechanic": "未補強箇所のたわみを可視化した四径間の橋組立",
  "audio": false,
  "audit": {
   "objective": "斜めの梁を四本組み、荷車を渡そう。",
   "interaction": "線をタップして梁を追加・撤去。各区間を三角形にして荷車を渡す。沈んだ区間を直してすぐ再試験できます。",
   "state": "未補強箇所のたわみを可視化した四径間の橋組立",
   "failure": "失敗した箇所を見て同じ盤面で修正、またはやり直す。",
   "difference": "未補強箇所のたわみを可視化した四径間の橋組立"
  }
 },
 {
  "category": "puzzle",
  "goal": "軌道の取手を動かし、彗星の未来を狙おう。",
  "rules": "三つの青い観測点を参考に金の取手をドラッグ。未来を観測してずれを確かめ、照準を合わせます。",
  "mechanic": "二次軌道の直接編集と観測比較による未来位置推測",
  "audio": false,
  "audit": {
   "objective": "軌道の取手を動かし、彗星の未来を狙おう。",
   "interaction": "三つの青い観測点を参考に金の取手をドラッグ。未来を観測してずれを確かめ、照準を合わせます。",
   "state": "二次軌道の直接編集と観測比較による未来位置推測",
   "failure": "失敗した箇所を見て同じ盤面で修正、またはやり直す。",
   "difference": "二次軌道の直接編集と観測比較による未来位置推測"
  }
 },
 {
  "category": "puzzle",
  "goal": "六枚の絵を、結果から原因へ並べよう。",
  "rules": "窓の灯りから最初の結晶まで遡ります。二枚をタップして交換し、「物語を遡る」で確かめます。",
  "mechanic": "象徴絵と短文を入れ替える逆因果の物語編集",
  "audio": false,
  "audit": {
   "objective": "六枚の絵を、結果から原因へ並べよう。",
   "interaction": "窓の灯りから最初の結晶まで遡ります。二枚をタップして交換し、物語を再生して確かめます。",
   "state": "象徴絵と短文を入れ替える逆因果の物語編集",
   "failure": "失敗した箇所を見て同じ盤面で修正、またはやり直す。",
   "difference": "象徴絵と短文を入れ替える逆因果の物語編集"
  }
 },
 {
  "category": "action",
  "goal": "中心星の質量と発射速度を調整し、惑星を10秒間周回させよう。",
  "rules": "中心星の質量と発射速度を目盛りで調整します。右の惑星を上へ引いて離すか、発射ボタンを押します。青い帯から外れた場合は調整して再発射し、10秒間帯の中を回れば完成です。",
  "mechanic": "接線方向の引き発射と重力場による軌道形成",
  "audio": false,
  "audit": {
   "objective": "惑星を引いて放し、青い軌道を一周しよう。",
   "interaction": "中心星の質量と発射速度を目盛りで調整します。右の惑星を上へ引いて離すか、発射ボタンを押します。青い帯から外れた場合は調整して再発射し、10秒間帯の中を回れば完成です。",
   "state": "接線方向の引き発射と重力場による軌道形成",
   "failure": "失敗した箇所を見て同じ盤面で修正、またはやり直す。",
   "difference": "接線方向の引き発射と重力場による軌道形成"
  }
 },
 {
  "category": "puzzle",
  "goal": "結晶面を回し、上の窓から出口へ光を通そう。",
  "rules": "左の面を上下になぞり、まず上の窓へ。次に右の面を動かして出口へ。つながった光路が答えです。",
  "mechanic": "実際の反射点と中継窓を一致させる二段光路パズル",
  "audio": false,
  "audit": {
   "objective": "結晶面を回し、上の窓から出口へ光を通そう。",
   "interaction": "左の面を上下になぞり、まず上の窓へ。次に右の面を動かして出口へ。つながった光路が答えです。",
   "state": "実際の反射点と中継窓を一致させる二段光路パズル",
   "failure": "失敗した箇所を見て同じ盤面で修正、またはやり直す。",
   "difference": "実際の反射点と中継窓を一致させる二段光路パズル"
  }
 },
 {
  "category": "puzzle",
  "goal": "星と月の条件を守り、各行・各列の窓を二つずつ灯そう。",
  "rules": "窓をタップして点灯・消灯を切り替えます。星の窓は必ず点灯、月の窓は必ず消灯させます。すべての行と列の表示を2/2にし、星と月の条件も満たせば完成です。",
  "mechanic": "行列の現在灯数と星・月条件を使う灯り論理盤",
  "audio": false,
  "audit": {
   "objective": "星と月の条件を守り、各行・各列の窓を二つずつ灯そう。",
   "interaction": "窓をタップして点灯・消灯を切り替えます。星の窓は必ず点灯、月の窓は必ず消灯させます。すべての行と列の表示を2/2にし、星と月の条件も満たせば完成です。",
   "state": "行列の現在灯数と星・月条件を使う灯り論理盤",
   "failure": "失敗した箇所を見て同じ盤面で修正、またはやり直す。",
   "difference": "行列の現在灯数と星・月条件を使う灯り論理盤"
  }
 },
 {
  "category": "action",
  "goal": "信号を見て制動し、二列車を順番に通そう。",
  "rules": "列車ごとのブレーキを切り替える。合流信号が緑になってから次を通す。破線は停止までの距離です。",
  "mechanic": "停止距離と可視の合流占有信号で運行する列車管制",
  "audio": false,
  "audit": {
   "objective": "信号を見て制動し、二列車を順番に通そう。",
   "interaction": "列車ごとのブレーキを切り替える。合流信号が緑になってから次を通す。破線は停止までの距離です。",
   "state": "停止距離と可視の合流占有信号で運行する列車管制",
   "failure": "失敗した箇所を見て同じ盤面で修正、またはやり直す。",
   "difference": "停止距離と可視の合流占有信号で運行する列車管制"
  }
 },
 {
  "category": "timing",
  "goal": "弦の端を動かし、揺れる二つの光を重ねよう。",
  "rules": "弦の端を左右へ動かして長さを調整。弦を聴くと基準音と比べられます。二つの光が重なると和音が響きます。",
  "mechanic": "弦長と基準倍音のうなりを可聴・可視比較する調律",
  "audio": true,
  "audit": {
   "objective": "弦の端を動かし、揺れる二つの光を重ねよう。",
   "interaction": "弦の端を左右へ動かして長さを調整。弦を聴くと基準音と比べられます。二つの光が重なると和音が響きます。",
   "state": "弦長と基準倍音のうなりを可聴・可視比較する調律",
   "failure": "失敗した箇所を見て同じ盤面で修正、またはやり直す。",
   "difference": "弦長と基準倍音のうなりを可聴・可視比較する調律"
  }
 }
];
rooms.forEach((room,i)=>Object.assign(room.experience,playRevision[i]));

const playTitles={"parcel-21":"灯台の長短シグナル","parcel-30":"三本の弦を調律しよう"};
for(const room of rooms)if(playTitles[room.id])room.experience.title=playTitles[room.id];
import {harshRevisions2} from './harsh-games-2.js';
for(const room of rooms)if(harshRevisions2[room.id]){const revision=harshRevisions2[room.id];Object.assign(room.experience,revision,{mechanic:revision.rules,audit:{objective:revision.goal,interaction:revision.rules,state:revision.title,failure:'失敗はプレゼント対象外。無効な操作は実行しません。',difference:revision.title}});}
