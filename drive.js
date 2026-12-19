'use strict';
let audio=null,noise=null;
function soundInit(){
 if(!record.sound)return;
 try{
  if(audio){if(audio.ac.state==='suspended')audio.ac.resume();return}
  const ac=new (window.AudioContext||window.webkitAudioContext)();
  const master=ac.createGain();master.gain.value=.31;master.connect(ac.destination);
  function osc(type,filter){
   let o=ac.createOscillator(),g=ac.createGain();o.type=type;g.gain.value=0;
   o.connect(g);g.connect(filter||master);o.start();return {o,g}
  }
  let filter=ac.createBiquadFilter();filter.type='lowpass';filter.frequency.value=310;filter.connect(master);
  let engine=osc('sawtooth',filter),sub=osc('triangle'),sirens=osc('sine');
  let buffer=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),a=buffer.getChannelData(0);
  for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
  let src=ac.createBufferSource(),through=ac.createBiquadFilter(),out=ac.createGain();src.buffer=buffer;src.loop=true;through.type='bandpass';through.frequency.value=1100;out.gain.value=0;src.connect(through);through.connect(out);out.connect(master);src.start();
  audio={ac,master,engine,sub,sirens,filter,out,through,buffer}
 }catch{}
}
function tone(f,d=.17,delay=0,kind='sine',amp=.32,until=f){
 if(!record.sound||!audio)return;
 const {ac,master}=audio,t=ac.currentTime+delay,g=ac.createGain(),o=ac.createOscillator();
 o.type=kind;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(until,t+d);
 g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(amp,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.02);
}
function soundTick(){
 if(!audio)return;
 const {ac,master,engine,sub,sirens,filter,out,through}=audio,t=ac.currentTime,p=player,s=abs(p.speed);
 const smooth=(v,x)=>v.setTargetAtTime(x,t,.055);
 const vol=p.foot?0:(.067+(input.go?.112:.028)+p.boost*.065),freq=36+s*1.56+(s%10)*4.3+(input.go?13:0);
 smooth(master.gain,!record.sound||sim.paused||document.hidden?0:.31);
 smooth(engine.g.gain,vol);smooth(engine.o.frequency,freq);smooth(sub.g.gain,vol*.64);smooth(sub.o.frequency,freq*.503);
 smooth(filter.frequency,180+s*7+p.boost*175);smooth(sirens.g.gain,sim.heat?.103*clamp(1-sim.near/120,.08,1):0);
 smooth(sirens.o.frequency,680+sin(sim.t*6.5)*247);
 smooth(out.gain,p.foot?0:s*.0015+(p.drift?.18:.0)+p.boost*.14);smooth(through.frequency,p.drift?1700:650+p.boost*630)
}
function toast(msg,time=2.4){$('notice').textContent=msg;sim.msg=time;$('notice').style.opacity='1'}
function money(v){return Math.floor(v).toLocaleString('en-US')}
function earn(n){record.cash=max(0,record.cash+n);save()}
function place(x,z,a){
 const p=player;
 Object.assign(p,{x,z,a,yaw:a,steer:0,side:0,speed:0,boost:0,brake:false,drift:false});
 cam.a=a;cam.drag=0;cam.look=0;sim.safe=1.4;sim.problem=0;sim.shake=0
}
function recover(){
 let p=player,g=roadPoint(p.x,p.z),a=round(p.a/(PI/2))*PI/2;
 if(g.x%S!==0)a=sin(a)>0?PI/2:-PI/2;
 if(g.z%S!==0)a=cos(a)>0?0:PI;
 if(g.z<24&&cos(a)<-.3||g.z>limit-24&&cos(a)>.3||g.x<24&&sin(a)<-.3||g.x>limit-24&&sin(a)>.3)a+=PI;
 if(p.foot){
   let car=closestCar(Infinity);
   if(car){parked.splice(parked.indexOf(car),1);p.color=car.color;p.type=car.type}
   p.foot=false;controls()
 }
 place(g.x-cos(a)*2.6,g.z+sin(a)*2.6,a);
 if(sim.heat){sim.secure=0;sim.busted=0}
 toast('已回到公路',1.5)
}
function closestCar(range=4.65){
 let near=null;
 for(const o of parked){let d=dist(o,player);if(d<range){near=o;range=d}}
 return near
}
function changeRide(){
 const p=player;
 if(p.foot){
   let o=closestCar();
   if(!o){
     const near=closestCar(Infinity);
     if(near)toast('靠近停放的车再上车 · '+round(dist(p,near))+' m');
     else toast('请靠近停放的车');return
   }
   parked.splice(parked.indexOf(o),1);
   p.type=o.type;p.color=o.color;p.foot=false;p.fuel=o.fuel??1;place(o.x,o.z,o.a);
   toast(rides[p.type].name+'  ·  '+round(rides[p.type].speed*3.6)+' KM/H',1.75);tone(90,.46,0,'triangle',.37,212)
 }else{
   if(abs(p.speed)>4){toast('先刹车，停稳后再下车',1.4);return}
   let loc;
   for(let a of [p.a-PI/2,p.a+PI/2,p.a+PI,p.a]){
     let b=pos(p.x+sin(a)*2.8,p.z+cos(a)*2.8);
     if(!solid(b.x,b.z,.4)){loc=b;break}
   }
   if(!loc){toast('这里太窄，换个地方下车');return}
   parked.push({x:p.x,z:p.z,a:p.a,type:p.type,color:p.color,speed:0,fuel:p.fuel});
   p.foot=true;place(loc.x,loc.z,p.a);tone(130,.12,0,'triangle',.38,44);
   toast(pad()?'靠近车辆，点车形按钮上车':'靠近停放的车，按 F 上车')
 }
 sim.started=true;controls()
}
function clearHeat(){
 sim.heat=0;sim.secure=0;sim.heatTime=0;sim.busted=0;sim.near=200;patrol.length=0;sim.sting=0;sim.cool=5
}
function summon(){
 let p=player;
 while(patrol.length<min(5,sim.heat+1)){
   let n=patrol.length,loc;
   for(let j=0;j<9;j++){
     let a=p.a+PI+[.13,-.22,1.35,-1.35,2.6][n]+j*PI/4,d=23+n*16;
     let q=pos(p.x+d*sin(a),p.z+d*cos(a));
     if(q.x<-7||q.z<-7||q.x>limit+7||q.z>limit+7)continue;
     loc=roadPoint(q.x,q.z);
     if(dist(loc,p)>16&&!patrol.some(v=>dist(v,loc)<7))break
   }
   if(!loc)loc=pos(grid(p.x),grid(p.z));
   patrol.push({...loc,a:atan2(p.x-loc.x,p.z-loc.z),type:1,color:4,cop:true,speed:n===0?9:13,route:[],think:0,id:n})
 }
}
function wanted(h){
 if(h<=sim.heat||sim.cool>0)return;
 sim.heat=min(5,h);sim.secure=0;sim.near=30;summon();tone(590,.22,0,'sine',.22,875);
 toast('巡逻车出动 · 拉开 65 米',2.2)
}
function startMission(id){
 clearHeat();
 Object.assign(sim,{mode:id,step:0,remaining:0,waypoint:null,cool:0,started:true,over:0});
 if(id===2){sim.remaining=missions[2].secs;wanted(2)}
 else toast(['驶向金色起点','去蓝港码头取货','','自由漫游 · 搜集星环'][id],1.8)
}
function won(){
 let id=sim.mode,m=missions[id],extra='';
 if(id===0){let score=m.secs-sim.remaining;record.best=record.best?min(record.best,score):score;extra=' · '+score.toFixed(1)+'s'}
 record.done[id]++;earn(m.prize);
 toast(m.name+'完成'+extra+'　+ RM '+money(m.prize),4);
 for(let i=0;i<5;i++)tone([392,493,587,784,988][i],.48,i*.094);
 sim.mode=3;sim.waypoint=null;sim.step=0;sim.remaining=0;
 if(id===2)clearHeat()
}
function fail(){
 toast('时间到 · 点任务栏可重试',3);tone(315,.55,0,'triangle',.38,105);
 sim.step=0;sim.remaining=0;sim.mode=3;sim.waypoint=null
}
function taskStep(dt){
 const p=player,m=missions[sim.mode],dest=destination();
 if(sim.remaining>0){
   sim.remaining-=dt;if(sim.remaining<=0){fail();return}
 }
 if(dest&&dist(p,dest)<(sim.mode===3?7:11.5)){
   if(sim.mode===3){
     sim.waypoint=null;toast('到达目的地');tone(665);return
   }
   if(!p.foot){
     sim.step++;
     if(sim.step===m.points.length){won();return}
     if(sim.step===1)sim.remaining=m.secs;
     tone(587,.24);tone(880,.29,.093);
     toast(sim.mode?'取货成功 · 赶往星光广场':['','计时开始 · 沿海直行','右转，进入南洋街','左转，驶向北岸','右转，冲向终点'][sim.step],1.9);
     player.fuel=min(1,player.fuel+.22);
   }
 }
 for(let t of tokens)if(!t.taken&&dist(player,t)<(p.foot?1.9:2.9)){
   t.taken=true;record.collect.push(t.id);let n=record.collect.length===tokens.length?3000:350;
   earn(n);p.fuel=1;toast('星环 '+record.collect.length+' / '+tokens.length+'　+ RM '+money(n),1.45);tone(820,.26);tone(1260,.29,.07)
 }
}
function openLine(a,b){
 let steps=Math.ceil(dist(a,b)/6);
 for(let i=1;i<steps;i++)if(solid(mix(a.x,b.x,i/steps),mix(a.z,b.z,i/steps),1))return false;
 return true
}
function chase(dt){
 let p=player;
 sim.cool=max(0,sim.cool-dt);
 if(!sim.heat){
   if(!p.foot&&abs(p.speed)>42)sim.sting+=dt;else sim.sting=max(0,sim.sting-dt*.65);
   if(sim.sting>=1.4)wanted(1);return
 }
 sim.heatTime+=dt;let near=1e6;
 if(sim.heatTime>=24&&sim.heat<5){sim.heatTime=0;wanted(sim.heat+1)}
 for(let v of patrol){
   let d=dist(p,v);near=min(near,d);v.think-=dt;
   if(v.think<=0){
     v.think=.17+v.id*.029;
     v.route=d<100&&openLine(v,p)?[]:streetPath(v,p);
     while(v.route.length&&dist(v,v.route[0])<8)v.route.shift()
   }
   let goal=v.route[0]||p,aim=atan2(goal.x-v.x,goal.z-v.z),turn=angle(aim-v.a);
   let targetSpeed=clamp(d*1.25,0,24+sim.heat*2+v.id*.6);
   if(d<4.2)targetSpeed=0;
   if(abs(turn)>.54)targetSpeed=min(10,targetSpeed);
   v.speed=approach(v.speed,targetSpeed,dt*(v.speed<targetSpeed?1.3:5.6));
   v.a+=clamp(turn,-dt*3.75,dt*3.75);
   let u=sin(v.a)*v.speed*dt,w=cos(v.a)*v.speed*dt;
   if(d>3.4&&!solid(v.x+u,v.z,.86))v.x+=u;
   if(d>3.4&&!solid(v.x,v.z+w,.86))v.z+=w;
   for(let o of patrol)if(o!==v&&dist(o,v)<3.6){
     let a=atan2(v.x-o.x,v.z-o.z),x=v.x+sin(a)*dt*3,z=v.z+cos(a)*dt*3;
     if(!solid(x,z,.85)){v.x=x;v.z=z}
   }
 }
 sim.near=near;
 sim.secure=near>65?sim.secure+dt:max(0,sim.secure-dt*2.4);
 sim.busted=near<7&&abs(p.speed)<4?sim.busted+dt:max(0,sim.busted-dt*2);
 if(sim.secure>6){
   if(sim.mode===2)won();
   else{let n=sim.heat*300;clearHeat();earn(n);toast('成功脱身　+ RM '+money(n));tone(620,.35);tone(900,.25,.15)}
 }else if(sim.busted>3.5){
   let fine=min(400,record.cash);earn(-fine);clearHeat();recover();sim.mode=3;sim.waypoint=null;sim.remaining=0;
   toast('被截停　− RM '+money(fine),3);tone(220,.7,0,'sawtooth',.18,52)
 }
}
function scatter(x,z,n=16){
 for(let i=0;i<n;i++)effects.push({x,z,h:.38,vx:Math.random()*9-4.5,vz:Math.random()*9-4.5,vh:Math.random()*5.4,life:.55+Math.random()*.45})
}
function impact(speed,x,z,car=false){
 if(sim.safe>0||speed<4)return;
 sim.safe=.65;sim.shake=clamp(speed*.007,.05,.26);sim.flash=clamp(speed/50,.22,.83);
 tone(120,.29,0,'sawtooth',.58,31);scatter(x,z);
 if(car&&speed>9)wanted(sim.heat+1)
}
function trafficStep(dt){
 const p=player;
 for(let o of traffic){
   const key=o.axis?'x':'z',side=o.axis?'z':'x',gap=(p[key]-o[key])*o.dir,yr=abs(p[side]-o[side]);
   o.brake=gap>0&&gap<10&&yr<2.5&&abs(p.speed)<3;
   if(o.wait>0)o.wait-=dt;
   else if(!o.brake)o[key]+=o.dir*o.speed*dt;
   if(o[key]>limit+8)o[key]=-8;
   else if(o[key]<-8)o[key]=limit+8
 }
 for(let o of people){
   const key=o.axis?'x':'z';o[key]+=o.pace*o.dir*dt;
   if(o[key]>o.origin+S-12)o.dir=-1;
   if(o[key]<o.origin+12)o.dir=1;
 }
}
function driving(dt){
 let p=player,r=rides[p.type],turn=Number(!!input.right)-Number(!!input.left);
 const move=(input.go||input.boost?1:0)-(input.back?1:0);
 const startSpeed=abs(p.speed),rev=p.speed<-.1;
 p.steer=approach(p.steer,turn,dt*(turn?10.8:14));
 if(p.foot){
   p.speed=approach(p.speed,move*(input.boost?8.7:5.4),12*dt);
   p.a+=p.steer*dt*2.7;p.yaw=p.a;
   p.run+=abs(p.speed)*dt*2.3;
   if(input.drift)p.speed=0
 }else{
   p.brake=!!input.back||!!input.drift;
   const drift=!!input.drift&&startSpeed>6&&abs(p.steer)>.11;
   let boost=input.boost&&!p.brake&&!rev&&p.fuel>.005&&!p.empty;
   if(boost)p.fuel=max(0,p.fuel-dt*.225);
   else p.fuel=min(1,p.fuel+dt*(drift?.147:.057));
   if(p.fuel<=.006)p.empty=true;
   if(p.fuel>.25||!input.boost)p.empty=false;
   p.boost=approach(p.boost,boost?1:0,dt*8);p.drift=drift;
   if(move*p.speed<-.08)p.speed+=move*min(startSpeed,dt*25);
   else if(move)p.speed+=dt*move*(move<0?8.1:boost?r.acc*1.98:r.acc*(1-.49*clamp(startSpeed/r.speed)));
   let loss=move?1.3:3.7;
   if(input.drift)loss+=drift?12:24;
   if(min(abs(offset(p.x)),abs(offset(p.z)))>10.5)loss+=startSpeed>14?15:2.5;
   loss+=abs(p.steer)*startSpeed*.069;
   p.speed=Math.sign(p.speed)*max(0,min(abs(p.speed),rev?13:r.speed+17,boost?99:startSpeed>r.speed?startSpeed-7*dt:r.speed)-dt*loss);
   let ang=clamp(startSpeed/6)*r.turn*(drift?2.55:1.88-.84*clamp(startSpeed/46));
   p.a+=p.steer*dt*ang*(rev?-1:1);
   if(!turn&&startSpeed>2){
     let straight=round(p.a/(PI/2))*PI/2;
     if(abs(p.a-straight)<.135)p.a=approach(p.a,straight,dt*4.5)
   }
   p.yaw+=angle(p.a-p.yaw)*(1-Math.exp(-dt*(drift?3.3:14)));
   if(drift){
     for(let s of [-1,1]){
       let x=p.x-cos(p.a)*s*.93-sin(p.a)*1.5,z=p.z+sin(p.a)*s*.93-cos(p.a)*1.5;
       let q=pos(x,z);
       if(p['tyre'+s])skids.push({p:p['tyre'+s],q});
       p['tyre'+s]=q;
       if(Math.random()<.4)effects.push({x,z,vx:Math.random()*2-1,vz:0,h:.22,vh:.56,life:.91,smoke:true})
     }
     if(skids.length>270)skids.splice(0,2)
   }else p.tyre1=p['tyre-1']=null;
 }
 let vx=sin(p.yaw)*p.speed,vz=cos(p.yaw)*p.speed,radius=p.foot?.34:1.32;
 let dx=vx*dt,dz=vz*dt,impactV=0;
 if(!solid(p.x+dx,p.z,radius))p.x+=dx;else impactV=abs(vx);
 if(!solid(p.x,p.z+dz,radius))p.z+=dz;else impactV=max(impactV,abs(vz));
 if(impactV>.1&&!p.foot){
   impact(impactV,p.x+sin(p.a)*1.8,p.z+cos(p.a)*1.8);
   if(impactV>startSpeed*.75)p.speed=-p.speed*.21;
   else p.speed*=1-abs(impactV/max(1,startSpeed))*.04;
   sim.problem+=dt;if(sim.problem>.7&&!sim.msg)toast(pad()?'按住刹车倒车，或在暂停菜单返回公路':'按 S 倒车，或按 R 返回公路',2.8)
 }else sim.problem=max(0,sim.problem-dt*.3);
 if(!p.foot&&sim.safe<=0&&startSpeed>2){
   for(let lot of [traffic,parked])for(let o of lot){
     if(abs(p.x-o.x)>4.5||abs(p.z-o.z)>4.5)continue;
     let ax=p.x-o.x,az=p.z-o.z,lat=ax*cos(o.a)-az*sin(o.a),lon=ax*sin(o.a)+az*cos(o.a);
     if(abs(lat)<2.01&&abs(lon)<3.88&&hypot(lat,lon)<3.95){
       let v=abs(p.speed-o.speed*cos(p.a-o.a));if(v<2.1)continue;
       impact(max(4,v),(p.x+o.x)/2,(p.z+o.z)/2,true);
       let k=lat<0?-1:1,xx=p.x+k*cos(o.a)*(2.16-abs(lat)),zz=p.z-k*sin(o.a)*(2.16-abs(lat));
       if(!solid(xx,zz,1.1)){p.x=xx;p.z=zz}
       p.speed*=.52;if(lot===traffic)o.wait=.33;
       break
     }
   }
 }
}
function advance(dt){
 sim.t+=dt;sim.safe=max(0,sim.safe-dt);sim.shake*=Math.exp(-6*dt);sim.flash=(sim.flash||0)*Math.exp(-4*dt);
 sim.msg=max(0,sim.msg-dt);
 if(sim.started){driving(dt);trafficStep(dt);taskStep(dt);chase(dt)}
 tickCam(dt);
 for(let i=effects.length-1;i>=0;i--){
   let o=effects[i];o.life-=dt*(o.smoke?1.32:2.35);o.x+=o.vx*dt;o.z+=o.vz*dt;o.h+=o.vh*dt;
   if(!o.smoke)o.vh-=9.8*dt;
   if(o.life<=0||o.h<0)effects.splice(i,1)
 }
}
