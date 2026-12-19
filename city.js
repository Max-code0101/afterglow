'use strict';
const $=id=>document.getElementById(id);
const TAU=Math.PI*2,PI=Math.PI,{sin,cos,abs,floor,round,min,max,hypot,sqrt,atan2}=Math;
const clamp=(v,l=0,h=1)=>max(l,min(v,h)),mix=(a,b,t)=>a+(b-a)*t,approach=(x,y,k)=>mix(x,y,1-Math.exp(-k)),mod=(a,b)=>((a%b)+b)%b,angle=a=>mod(a+PI,TAU)-PI;
function rng(seed){return function(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
const random=rng(50431),pick=(r,list)=>list[floor(r()*list.length)];
const S=108,blocks=7,limit=blocks*S,edge=limit+11,grid=n=>clamp(round(n/S)*S,0,limit),offset=n=>n-grid(n);
const dist=(p,q)=>hypot(q.x-p.x,q.z-p.z),pos=(x,z)=>({x,z});
const buildings=[],props=[],traffic=[],parked=[],people=[],tokens=[],patrol=[],effects=[],skids=[];
const palettes=['#27f3e4','#ff426b','#ffc240','#9f88ff','#f4f6ff','#4b84ff','#fe7233','#222741'];
const rides=[{name:'Sora GT',speed:50,acc:13,turn:1},{name:'Comet R',speed:55,acc:14.5,turn:.94},{name:'Terra 4',speed:41,acc:11.8,turn:1.16}];
const missions=[
 {name:'海岸冲刺',desc:'共 5 个检查点，穿过首个后计时',prize:1800,secs:65,points:[[0,1],[0,3],[2,3],[2,5],[4,5]]},
 {name:'午夜速递',desc:'前往港口取货，限时送到星光广场',prize:2600,secs:65,points:[[1,0],[5,4]]},
 {name:'甩掉追兵',desc:'引开巡逻车，拉开距离保持 6 秒',prize:3500,secs:90},
 {name:'自由漫游',desc:'收集星环，或点击地图自选目的地',prize:0}
];
let record={cash:2500,color:0,collect:[],best:0,done:[0,0,0],sound:true};
try{let old=JSON.parse(localStorage.getItem('afterglow2'));if(old&&Array.isArray(old.collect))Object.assign(record,old)}catch{}
function save(){try{localStorage.setItem('afterglow2',JSON.stringify(record))}catch{}}
let player={x:-2.58,z:17,a:0,yaw:0,speed:0,steer:0,side:0,type:0,color:record.color,foot:false,fuel:1,boost:0,drift:false,run:0,brake:false};
let sim={t:0,paused:false,mode:0,step:0,remaining:0,heat:0,heatTime:0,secure:0,busted:0,sting:0,shake:0,cool:0,msg:0,fail:0,started:false,idle:0,waypoint:null,route:[],problem:0,safe:0};
const cam={x:0,z:0,h:3,a:0,s:0,c:1,drag:0,look:0};
let input={};const pad=()=>matchMedia('(pointer:coarse),(max-width:900px),(max-height:520px)').matches;
function prop(kind,x,z,h,id=0,more={}){props.push({kind,x,z,h,id,...more})}
function tower(x,z,w,d,h,id){buildings.push({x,z,w,d,h,id,x1:x-w/2,x2:x+w/2,z1:z-d/2,z2:z+d/2})}
const parkList=[[0,3],[1,1],[3,3],[4,1],[2,6],[5,5],[6,2],[4,4]];
let parks=new Set(parkList.map(([i,j])=>i*10+j));
function areaName(){
 const {x,z}=player;
 if(x<24)return '落日大道';
 if(z<29)return '蓝港码头';
 if(z>limit-30)return '北岸公路';
 if(x>limit-30)return '东湾海堤';
 if(z>4.6*S)return x<3*S?'棕榈山庄':'极光新城';
 if(z<2*S)return x<3*S?'南洋街':'霓虹港';
 return x<2*S?'海星里':x>5*S?'电光街':'星光广场';
}
function makeCity(){
 for(let i=0;i<blocks;i++)for(let j=0;j<blocks;j++){
   let x=i*S,z=j*S,isPark=parks.has(i*10+j),downtown=i>=2&&i<=4&&j>1&&j<6;
   if(isPark){
     for(let k=0;k<15;k++)prop(k%2?'palm':'tree',x+19+random()*70,z+19+random()*70,6+random()*7,k%4);
     prop('art',x+54,z+54,16);
   }else{
     for(let v=0;v<2;v++)for(let u=0;u<2;u++){
       let w=32+random()*6,d=31+random()*7;
       let id=floor(random()*8),h=11+random()**2*31+(downtown?14+random()*36:0);
       if(i===0&&u===0){
         h=[17,22,10,27,32,16,21,36,40,18,32,18,50,11][2*j+v];
         id=[0,1,3,2,5,0,4,6,2,4,7,5,3,6][2*j+v];w=37;d=37;
       }
       let cx=x+(u?S-15-w/2:15+w/2),cz=z+(v?S-15-d/2:15+d/2);
       tower(cx,cz,w,d,h,id);
       if(h>23&&random()>.28)tower(cx,cz,w*.72,d*.72,h+4+random()*11,id);
     }
     let id=(i*3+j*2)%8;
     for(let v=0;v<2;v++){
       let nameIndex=(id+v)%8;
       prop('neon',x+14.5,z+34+v*37,10,nameIndex);
       if(i>0||j>1)prop('neon',x+S-14.5,z+30+v*39,9,(nameIndex+4)%8);
       if(i!==0||j!==0)prop('neon',x+30+v*39,z+14.5,11,(nameIndex+3)%8);
     }
   }
   if((i+j)%3!==1)prop('signal',x+10.15,z+S-10.25,6.8,0);
   if((i+j)%3===1)prop('signal',x+S-10.25,z+10.15,6.8,1);
 }
 for(let i=0;i<=blocks;i++)for(let j=0;j<blocks;j++)for(let s of [-1,1])for(let axis=0;axis<2;axis++){
   let coast=i===0&&s<0||i===blocks&&s>0;
   function pt(k,o){return axis?pos(j*S+k,i*S+s*o):pos(i*S+s*o,j*S+k)}
   function put(k,o,kind,h,id=0){let t=pt(k,o);prop(kind,t.x,t.z,h,id)}
   for(let k=0;k<4;k++){
      let n=17+k*23+random()*5;
      if(!i&&!j&&!axis)n=s<0?[25,52,73,92][k]:[20,45,69,89][k];
      let kind=coast||i<2||random()>.52?'palm':'tree';
      put(n,coast?12.8:12.25,kind,kind==='palm'?9+random()*4:6+random()*3,k);
   }
   for(let k of [34,80])put(!axis&&i===0&&j===0&&s<0&&k===34?22:k,10.75,'lamp',7.6,axis?2:1);
   if(!coast&&random()>.23){
     let p=pt(54+random()*11,8.8);
     parked.push({...p,a:axis?s<0?-PI/2:PI/2:s>0?PI:0,color:floor(random()*8),type:floor(random()*3),speed:0});
   }
   for(let k=0;k<(coast?2:1);k++){
     let n=15+random()*78,p=pt(n,11.6+random()*.7);
     people.push({...p,axis,origin:j*S,dir:random()<.5?-1:1,pace:.8+random()*.7,id:floor(random()*7),phase:random()*6});
   }
 }
 // Original road grid. Keep the centre lanes on the outbound promenade open.
 for(let i=0;i<=blocks;i++)for(let axis=0;axis<2;axis++)for(let k=0;k<6;k++){
    let s=k%2?1:-1,a=axis?s>0?PI/2:-PI/2:s>0?PI:0;
    let n=50+k*124+random()*73,t=i*S+s*(k%3?2.6:7.2);
    if(i===0&&!axis){if(!k)n=53;if(k===1)n=88}
    let p=axis?pos(n,t):pos(t,n);
    traffic.push({...p,a,axis,dir:axis?s:-s,speed:7+random()*7,color:k===0?4:floor(random()*8),type:floor(random()*3),wait:0});
 }
 // A second car on the promenade makes the first switch easy to find.
 parked.push({x:-8.3,z:27,a:0,color:2,type:1,speed:0});
 let loc=[[0,.72],[.5,4],[.5,1.5],[2.5,6.5],[4.5,1.5],[3.5,3.5],[5.5,5.5],[6.5,2.5],[4.5,4.5],[6.5,7],[7,4.6],[3.4,0],[2,2.4],[0,6.3],[6,1.6]];
 loc.forEach(([x,z],id)=>tokens.push({x:x*S+(id===0?-6:0),z:z*S,id,taken:record.collect.includes(id)}));
}
makeCity();
function solid(x,z,r=.75){
 if(x<-11+r||x>edge-r||z<-11+r||z>edge-r)return true;
 if(abs(offset(x))<15-r||abs(offset(z))<15-r)return false;
 return buildings.some(b=>x>b.x1-r&&x<b.x2+r&&z>b.z1-r&&z<b.z2+r);
}
function destination(){
 const m=missions[sim.mode];
 if(m.points){let pair=m.points[sim.step];return pair?pos(pair[0]*S,pair[1]*S):null}
 return sim.mode===3?sim.waypoint:null
}
function roadPoint(x,z){
 x=clamp(x,0,limit);z=clamp(z,0,limit);
 return abs(offset(x))<abs(offset(z))?pos(grid(x),z):pos(x,grid(z))
}
// Route over streets and through open plazas, with no turn through a building.
function streetPath(from,to){
 if(!to)return [];
 const a=roadPoint(from.x,from.z),b=roadPoint(to.x,to.z);
 const exits=p=>p.x%S===0?[pos(p.x,floor(p.z/S)*S),pos(p.x,Math.ceil(p.z/S)*S)]:[pos(floor(p.x/S)*S,p.z),pos(Math.ceil(p.x/S)*S,p.z)];
 let len=Infinity,best=[];
 if(a.x===b.x&&a.x%S===0||a.z===b.z&&a.z%S===0)best=[a,b];
 else for(let p of exits(a))for(let q of exits(b)){
   let n=dist(p,a)+abs(q.x-p.x)+abs(q.z-p.z)+dist(q,b);
   if(n<len-.01){best=[a,p,p.x===a.x?pos(p.x,q.z):pos(q.x,p.z),q,b];len=n}
 }
 let result=[];
 for(const v of best)if(!result.length||dist(v,result.at(-1))>1)result.push(v);
 for(let i=result.length-2;i>0;i--){
   const p=result[i-1],q=result[i],r=result[i+1];
   if((p.x===q.x&&q.x===r.x||p.z===q.z&&q.z===r.z)&&dist(p,r)>dist(q,p))result.splice(i,1);
 }
 return result;
}
