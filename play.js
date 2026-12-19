'use strict';
const mini=$('mini'),map=$('map'),menu=$('menu');
const roads=surface(1200),range=limit+112;
const bindings={KeyW:'go',KeyA:'left',KeyD:'right',KeyS:'back',ArrowUp:'go',ArrowLeft:'left',ArrowDown:'back',ArrowRight:'right',ShiftLeft:'boost',ShiftRight:'boost',Space:'drift',KeyC:'view'};
const touches=new Map(),held=new Set();
let isReady=false,drag=null,last=0,redraw=true,cache={},perf=0,samples=0,measure=0;
function change(id,t){
 if(cache[id]!==t){$(id).textContent=t;cache[id]=t}
}
function cartography(){
 const g=roads.getContext('2d'),r=rng(9403),s=1200/range;
 g.scale(s,s);g.translate(56,limit+56);g.scale(1,-1);
 box(g,'#172239',-56,-56,range,range);
 box(g,'#548ca6',-16,-16,limit+32,limit+32);
 box(g,'#263148',-13,-13,limit+26,limit+26);
 for(let i=0;i<=blocks;i++){
   let x=i*S;
   for(let [width,col] of [[20,'#101c35'],[16,'#5d6b84']]){
     box(g,col,x-width/2,-8,width,limit+16);
     box(g,col,-8,x-width/2,limit+16,width)
   }
 }
 for(let i=0;i<blocks;i++)for(let j=0;j<blocks;j++){
   let x=i*S,z=j*S;
   if(parks.has(i*10+j)){
     box(g,'#28595e',x+11,z+11,S-22,S-22);
     dot(g,'#37786d',x+54,z+54,26);
     line(g,'#507677',3,x+11,z+11,x+97,z+97);line(g,'#507677',3,x+97,z+11,x+11,z+97)
   }else{
     for(let v of [0,1])for(let u of [0,1]){
       let left=x+14+v*42,top=z+14+u*42;
       box(g,'#364258',left,top,38,38);
       for(let k=0;k<4;k++)box(g,pick(r,['#1b263d','#273249','#222944']),left+1+18*(k%2),top+1+18*floor(k/2),r()*5+13,r()*5+13)
     }
     line(g,'#49556b',2,x+12,z+54,x+96,z+54);line(g,'#49556b',2,x+54,z+12,x+54,z+96)
   }
 }
}
function drawMap(full){
 let cv=full?map:mini,g=cv.getContext('2d'),w=cv.width,rad=w/2,s=full?w/range:w/(player.foot?180:335+abs(player.speed)*1.6);
 const px=full?limit/2:player.x,pz=full?limit/2:player.z,a=full?0:cam.a;
 const u=rad,v=full?rad:w*.56,to=destination();
 g.save();g.setTransform(1,0,0,1,0,0);
 box(g,grad(g,0,w,'#16476a','#112949'),0,0,w,w);
 for(let y=0;y<w;y+=w/12)line(g,'#5294b222',1,0,y,w,y);
 for(let x=0;x<w;x+=w/12)line(g,'#5294b222',1,x,0,x,w);
 g.translate(u,v);g.rotate(-a);g.scale(s,s);g.translate(-px,pz);
 if(!full){box(g,'#4897ab',-18,-limit-18,limit+36,limit+36);g.drawImage(roads,45*s0(),45*s0(),(limit+22)*s0(),(limit+22)*s0(),-11,-limit-11,limit+22,limit+22)}
 else g.drawImage(roads,-56,-limit-56,range,range);
 function s0(){return 1200/range}
 function point(o,col,border,size){
  dot(g,border,o.x,-o.z,(size+2.6)/s);dot(g,col,o.x,-o.z,size/s)
 }
 if(full){
   g.font='bold 22px sans-serif';g.textAlign='center';
   for(const [label,x,z] of [['北岸公路',380,778],['蓝港码头',380,-36],['星光广场',378,378],['南洋街',155,160],['霓虹港',580,155],['棕榈山庄',161,594],['极光新城',582,592]]){
     g.lineWidth=5;g.strokeStyle='#14203b';g.strokeText(label,x,-z);g.fillStyle='#c5dced';g.fillText(label,x,-z)
   }
 }
 if(to){
   let route=streetPath(player,to);
   if(sim.mode===0){
     let future=missions[0].points.slice(sim.step+1);
     g.beginPath();g.moveTo(to.x,-to.z);
     for(let [x,z] of future)g.lineTo(x*S,-z*S);
     g.setLineDash([9/s,7/s]);g.lineWidth=4.6/s;g.strokeStyle='#ffdb73b8';g.stroke();g.setLineDash([]);
     for(let [x,z] of future)point(pos(x*S,z*S),'#ffd675','#472848',5)
   }
   g.beginPath();g.moveTo(player.x,-player.z);
   for(let p of route)g.lineTo(p.x,-p.z);
   g.lineTo(to.x,-to.z);g.lineJoin='round';g.lineCap='round';g.strokeStyle='#ae5a4b';g.lineWidth=13/s;g.stroke();g.strokeStyle='#ffda64';g.lineWidth=8.5/s;g.stroke();
   let q=13/s;poly(g,'#ffdc65',to.x-q,-to.z,to.x,-to.z-q,to.x+q,-to.z,to.x,-to.z+q);dot(g,'#3c3047',to.x,-to.z,q*.46)
 }
 if(!full)for(let t of traffic)if(abs(t.x-px)<190&&abs(t.z-pz)<190)dot(g,'#c1c4d9',t.x,-t.z,3.8/s);
 for(let t of tokens)if(!t.taken){
   point(t,'#fc75ab','#361931',full?7:8);dot(g,'#fff4e5',t.x,-t.z,3.3/s)
 }
 if(player.foot){
   for(let o of parked)if(full||dist(o,player)<117)point(o,'#86c3ff','#111529',6.4)
 }
 for(let o of patrol){point(o,sin(sim.t*12)>0?'#ff3054':'#568bff','#f4edff',full?9:12)}
 g.translate(player.x,-player.z);g.rotate(player.a);
 g.scale(1/s,1/s);
 let n=full?.88:1.22;
 g.scale(n,n);poly(g,'#162041',0,-22,-17,16,0,10,17,16);poly(g,'#fbfffd',0,-19,-14,13,0,8,14,13);poly(g,'#1bffe2',0,-13,-9,9,0,5,9,9);
 g.restore();
 if(!full){
   let x=rad-sin(a)*(rad-35),y=rad-cos(a)*(rad-35);
   dot(g,'#13142bf2',x,y,21);g.fillStyle='#f9f2ff';g.font='bold 26px sans-serif';g.textAlign='center';g.fillText('N',x,y+9);
   if(to&&dist(player,to)*s>rad*.82){
     let b=atan2(to.x-px,to.z-pz)-a;
     let x=rad+sin(b)*(rad-18),y=rad-cos(b)*(rad-18);
     poly(g,'#ffda5d',x-13,y,x,y-13,x+13,y,x,y+13)
   }
 }
}
function hud(){
 const p=player,m=missions[sim.mode],k=round(abs(p.speed)*3.6),signal=sim.heat>0,pt=destination();
 let task=m.name,goal='',num='';
 if(sim.mode===0){
   num=sim.step+' / 5';
   goal=sim.step?['','直行前往下一个检查点','向东开往南洋街','向北开往北岸','向东冲过终点'][sim.step]:'穿过金色起点开始计时'
 }else if(sim.mode===1){goal=sim.step?'把包裹送到星光广场':'前往蓝港码头取货';num=sim.step+' / 2'}
 else if(sim.mode===2)goal='拉开 65 米并保持 6 秒';
 else{goal=pt?'跟随黄线前往目的地':'收集粉色星环';num=record.collect.length+' / '+tokens.length}
 if(nextTurn())goal='过检查点后'+nextTurn();
 if(p.foot){
   let o=closestCar();goal=o?(pad()?'点车形按钮驾驶 ':'按 F 驾驶 ')+rides[o.type].name:'靠近蓝点标出的停放车辆';task='步行探索';num=''
 }
 change('task',task);change('goal',goal);change('count',num);
 $('count').hidden=!num;
 change('district',areaName());change('cash',money(record.cash));
 if(cache.heat!==sim.heat){
   cache.heat=sim.heat;
   [...$('stars').children].forEach((n,i)=>n.classList.toggle('lit',i<sim.heat));
   $('stars').setAttribute('aria-label','追缉等级 '+sim.heat);
   $('pursuit').style.display=signal?'block':'none'
 }
 if(signal){
   let stop=sim.busted>0,far=sim.secure>0;
   const b=$('pursuit').firstElementChild,bar=$('pursuit').querySelector('i');
   b.textContent=stop?'即将被截停 · 快开走':far?'脱身倒计时 '+max(0,6-sim.secure).toFixed(1)+' s':'巡逻车距离 '+round(sim.near)+' m';
   bar.style.background=stop?'#ff4762':'#67ffea';
   bar.style.width=clamp(stop?sim.busted/3.5:sim.secure/6)*100+'%'
 }
 let t=sim.remaining;
 change('clock',t>0?String(floor(t/60)).padStart(2,'0')+':'+String(floor(t)%60).padStart(2,'0')+'.'+floor(t*10)%10:'');
 $('clock').style.color=t<12?'#ffbd7a':'white';
 if(cache.k!==k){
   cache.k=k;
   let digits=String(k);
   $('kph').innerHTML='<span>'+'0'.repeat(max(0,3-digits.length))+'</span>'+digits;
   let r=round(k/225*24)+2;
   [...$('tach').children].forEach((v,i)=>v.classList.toggle('on',i<r))
 }
 change('gear',!k?'N':p.speed<0?'R':String(min(6,1+floor(k/33))));
 $('fuel').firstElementChild.style.width=round(p.fuel*100)+'%';
 $('hit').style.opacity=sim.flash||0;
 if(!sim.msg)$('notice').style.opacity=0;
 $('keyboard').style.opacity=sim.started&&k>25?.0:1;
 drawMap(false)
}
function controls(){
 $('speedo').hidden=player.foot;
 document.querySelector('[data-btn=go] span').textContent=player.foot?'前进':'油门';
 document.querySelector('[data-btn=back] span').textContent=player.foot?'后退':'刹车';
 $('switch').querySelector('use').setAttribute('href',player.foot?'#i-car':'#i-walk');
 const keys=player.foot?[['W S','前后'],['A D','转向'],['Shift','奔跑'],['F','上车'],['M','地图']]:[['W S','油门 / 刹车'],['A D','转向'],['Space','漂移'],['Shift','氮气'],['F','下车'],['M','地图']];
 $('keyboard').innerHTML=keys.map(([k,label])=>'<span>'+k.split(' ').map(v=>'<kbd>'+v+'</kbd>').join('')+label+'</span>').join('');
 $('sound').querySelector('use').setAttribute('href',record.sound?'#i-sound':'#i-silent');
 $('sound').setAttribute('aria-label',record.sound?'关闭声音':'开启声音')
}
function fillMenu(){
 let names=['薄荷绿','樱桃红','琥珀黄','薰衣紫','珍珠白','海湾蓝','日落橙','曜石黑'];
 $('missions').innerHTML=missions.map((m,i)=>'<button class="'+(sim.mode===i?'selected':'')+'" data-mission="'+i+'"><div><strong>'+m.name+(record.done[i]?' ✓':'')+'</strong><span>'+m.desc+'</span></div><div class="pay">'+(i!==3?'RM '+money(m.prize):record.collect.length+' / '+tokens.length)+'</div></button>').join('');
 $('paints').innerHTML=palettes.slice(0,6).map((v,i)=>'<button data-color="'+i+'" class="'+(i===player.color?'chosen':'')+'" aria-label="'+names[i]+'" style="--c:'+v+'"></button>').join('');
 $('paints').parentElement.hidden=player.foot;
 $('mapinfo').textContent='点地图设置导航，切换至自由漫游'+(record.best?' · 最快 '+record.best.toFixed(1)+' s':'');
 $('help').textContent=pad()?'按住右下油门起步，刹停后继续按刹车可倒车。闪电键加速，滑痕键漂移。停车后点人形按钮下车。':'W / S 加速、刹车或倒车，A / D 转向，空格漂移，Shift 加速，F 上下车，C 回头看，R 返回公路，M 打开地图。';
 drawMap(true)
}
function releaseAll(){
 held.clear();touches.clear();input={};drag=null;cam.look=0;
 document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'))
}
function toggleMenu(show=!sim.paused){
 sim.paused=show;menu.hidden=!show;$('hud').hidden=show;
 releaseAll();soundTick();
 if(show){fillMenu();menu.firstElementChild.scrollTop=0}
 else{last=performance.now();redraw=true;controls();document.activeElement?.blur()}
}
function refreshInput(){
 input={};for(let k of held)input[bindings[k]]=true;
 for(let n of touches.values())input[n]=true;
 document.querySelectorAll('[data-btn]').forEach(b=>b.classList.toggle('held',!!input[b.dataset.btn]))
}
function listen(){
 $('stars').innerHTML='<svg><use href="#i-star"/></svg>'.repeat(5);
 $('tach').innerHTML='<i></i>'.repeat(24);
 for(let key of ['pause','quest','radar'])$(key).onclick=()=>toggleMenu(true);
 for(let key of ['resume','close'])$(key).onclick=()=>toggleMenu(false);
 $('sound').onclick=()=>{record.sound=!record.sound;save();if(record.sound){soundInit();tone(600)}soundTick();controls()};
 $('switch').onclick=changeRide;
 $('rescue').onclick=()=>{recover();toggleMenu(false)};
 $('full').hidden=!document.fullscreenEnabled;
 $('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('full').hidden=true}};
 $('paints').onclick=e=>{
   let b=e.target.closest('[data-color]');if(!b)return;
   record.color=player.color=+b.dataset.color;save();fillMenu();drawWorld();tone(587)
 };
 $('missions').onclick=e=>{
   let b=e.target.closest('[data-mission]');if(!b)return;
   let id=+b.dataset.mission;
   if(player.foot&&id!==3)recover();
   startMission(id);toggleMenu(false)
 };
 map.onclick=e=>{
   let b=map.getBoundingClientRect(),x=(e.clientX-b.left)*range/b.width-56,z=limit+56-(e.clientY-b.top)*range/b.height;
   startMission(3);sim.waypoint=roadPoint(x,z);toast('导航已设置 · '+round(dist(player,sim.waypoint))+' m');toggleMenu(false)
 };
 addEventListener('keydown',e=>{
   if(e.altKey||e.metaKey||e.ctrlKey||!isReady)return;
   if(['Escape','KeyP','KeyM'].includes(e.code)){e.preventDefault();if(!e.repeat)toggleMenu();return}
   if(sim.paused)return;
   if(!bindings[e.code]&&!['KeyR','KeyF'].includes(e.code))return;
   e.preventDefault();soundInit();
   if(e.code==='KeyF'){if(!e.repeat)changeRide();return}
   if(e.code==='KeyR'){if(!e.repeat)recover();return}
   sim.started=true;held.add(e.code);refreshInput()
 });
 addEventListener('keyup',e=>{held.delete(e.code);refreshInput()});
 addEventListener('pointerdown',e=>{if(e.target.closest('#sound')===null)soundInit()},{passive:true});
 document.querySelectorAll('[data-btn]').forEach(b=>{
   b.onpointerdown=e=>{
     e.preventDefault();b.setPointerCapture(e.pointerId);touches.set(e.pointerId,b.dataset.btn);
     sim.started=true;refreshInput()
   };
   b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>{touches.delete(e.pointerId);refreshInput()};
   b.oncontextmenu=e=>e.preventDefault()
 });
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);cam.look=1;drag={x:e.clientX,a:cam.drag}};
 cv.onpointermove=e=>{if(drag&&cv.hasPointerCapture(e.pointerId))cam.drag=clamp(drag.a+(drag.x-e.clientX)/innerWidth*4.2,-PI,PI)};
 cv.onlostpointercapture=cv.onpointerup=cv.onpointercancel=()=>{drag=null;cam.look=0};
 window.addEventListener('blur',releaseAll);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&sim.started&&!sim.paused)toggleMenu(true);last=performance.now();soundTick()});
 window.addEventListener('resize',()=>{resizeScene();tickCam(.05);drawWorld();if(sim.paused)fillMenu();redraw=true})
}
function loop(now){
 requestAnimationFrame(loop);
 if(sim.paused||document.hidden)return;
 if(!redraw&&(!sim.started||(abs(player.speed)<.01&&!sim.heat&&!sim.remaining&&Object.keys(input).length===0))&&!cam.look&&abs(cam.drag)<.003&&now-last<95)return;
 if(!redraw&&now-last<13.5)return;
 const delta=clamp((now-last)/1000,0,.18);
 last=now;redraw=false;
 let t=delta;const startOfFrame=performance.now();
 while(t>0){let step=min(1/75,t);advance(step);t-=step}
 hud();soundTick();drawWorld();
 if(sim.started&&abs(player.speed)>2){
   perf+=min(.08,delta);measure+=performance.now()-startOfFrame;samples++;
   if(samples>=18){
     let avg=perf/samples;
     const lowLimit=min(1,max(.58,Math.sqrt(370000/(W*H))*scaleQuality));
     if((avg>.034||measure/samples>32)&&scaleQuality>lowLimit+.01){scaleQuality=max(lowLimit,scaleQuality*.83);resizeScene();tickCam(0);drawWorld()}
     else if(avg<.019&&scaleQuality<.96){scaleQuality+=.04;resizeScene();tickCam(0);drawWorld()}
     samples=perf=measure=0
   }
 }
}
function boot(){
 try{
   prepareArt();makeRoad();cartography();resizeScene();listen();controls();
   tickCam(1);drawWorld();hud();isReady=true;$('boot').hidden=true;
   last=performance.now();requestAnimationFrame(loop)
 }catch(e){$('boot').innerText='载入中断，刷新后再试。 '+e.message;console.error(e)}
}
requestAnimationFrame(boot);
