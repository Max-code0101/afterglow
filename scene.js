'use strict';
let sceneBuf,world,frame,depths,ceilings,road,grass,glints,scaleQuality=1,camFar=288;
const TS=1536;
function makeRoad(){
 const sf=surface(TS),g=sf.getContext('2d',{willReadFrequently:true}),r=rng(631),n=field(128,897);
 const u=TS/S;g.translate(TS/2,TS/2);g.scale(u,u);
 box(g,'#8a6574',-54,-54,108,108);
 for(let k=-54;k<55;k+=2.25){
  box(g,'#724c68',-54,k,108,.074);box(g,'#70516a',k,-54,.068,108)
 }
 for(let j=0;j<2;j++){
   for(let s of [-1,1]){
    box(g,'#b1868f',s*10.28,-54,s*.34,108);
    for(let t=-54;t<54;t+=1.8)if(abs(t)>10.8)box(g,round(t/1.8)%2?'#c45f6b':'#ebc0a0',s*10.16,t,s*.28,1.8)
   }
   g.rotate(PI/2)
 }
 for(let j=0;j<2;j++){box(g,'#37334e',-10.21,-54,20.42,108);g.rotate(PI/2)}
 for(let j=0;j<2;j++){
   for(let s of [-1,1]){
    for(let t of [-1,1]){
      box(g,'#e2a34e',s*.099,t*14.6,s*.134,t*40);
      box(g,'#bab0b1',s*9.51,t*14.6,s*.131,t*40);
      for(let m=0;m<5;m++)box(g,'#d2bbc1',s*4.95,t*(16.75+8*m),s*.145,t*3.3);
      for(let m=0;m<8;m++)box(g,'#a396a8',s*(.36+m*1.2),t*11.3,s*.57,t*2.6);
      for(let lane of [2.55,7.3])for(let a of [-1,1]){
        box(g,'#2b283f6e',s*lane+a*.8-.24,t*16.4,.48,t*38)
      }
    }
    box(g,'#d6c2bc',-.13*s ,-14.95*s,-s*9.25,-.25*s);
    let p=-s*7.19;
    box(g,'#b2a5b2',p-.11,-27*s,.22,-3*s);
    poly(g,'#b2a5b2',p-.7,-28.35*s,p,-26.45*s,p+.7,-28.35*s,p,-27.88*s);
   }
   g.rotate(PI/2)
 }
 g.resetTransform();
 let im=g.getImageData(0,0,TS,TS),a=im.data;grass=new Uint32Array(TS*TS);
 for(let y=0;y<TS;y++)for(let x=0;x<TS;x++){
   let i=y*TS+x,rx=abs(x/TS-.5)*S,rz=abs(y/TS-.5)*S;
   let m=n(x*.007,y*.007)*18+n(x*.07,y*.07)*12,shade=clamp(16-min(rx,rz),0,4)*1.5;
   let d=m+(r()-.5)*27+(r()<.02?24:0)+shade-8;
   a[i*4]+=d;a[i*4+1]+=d;a[i*4+2]+=d;
   let col=(d*.66)|0;grass[i]=0xff483d29+col*0x10101;
 }
 road=new Uint32Array(im.data.buffer);
}
function resizeScene(){
 let w=innerWidth,h=innerHeight,scale=min(1.55,devicePixelRatio||1,Math.sqrt(1450000/w/h))*scaleQuality;
 W=cv.width=round(w*scale);H=cv.height=round(h*scale);unit=H/800;
 sceneBuf=surface(W,H);world=sceneBuf.getContext('2d');
 frame=world.createImageData(W,H);depths=new Float32Array(W);ceilings=new Int32Array(W);

}
function tickCam(dt){
 const p=player,walk=p.foot,portrait=W/H<.89,n=clamp(abs(p.speed)/52);
 const aim=p.a+cam.drag+(input.view?PI:0);
 let da=angle(aim-cam.a);
 cam.a+=da*(1-Math.exp(-dt*(abs(da)>1.5?13:walk?14:7.6)));
 if(!cam.look)cam.drag=approach(cam.drag,0,3.2*dt);
 cam.c=cos(cam.a);cam.s=sin(cam.a);
 let fac=min(1.01*H,W*1.045);
 F=fac*(1-n*.074-p.boost*.085);
 Y=round(H*(portrait?.432:.421));
 let behind=(walk?5.3:7.94+.59*n)*(portrait?1.08:1),height=(walk?2.3:2.56+n*.34);
 if(portrait)height*=clamp(.72*H/W,1,1.7);
 // Stop the chase camera at a facade when reversing into a wall.
 for(let d=.6;d<=behind;d+=.5){
   let x=p.x-cam.s*d,z=p.z-cam.c*d;
   if(x>0&&x<limit&&z>0&&z<limit&&solid(x,z,.09)){
      behind=max(walk?1.5:3.2,d-.5);height=walk?1.85:max(1.4,height*behind/8);break
   }
 }
 cam.x=p.x-behind*cam.s;cam.z=p.z-behind*cam.c;cam.h=height;
 if(sim.shake>0){cam.h+=sim.shake*(Math.random()-.5);cam.x+=sim.shake*(Math.random()-.5)}
}
function project(x,z,h=0){
 let dx=x-cam.x,dz=z-cam.z,Z=dx*cam.s+dz*cam.c,K=F/max(.1,Z);
 return {x:W*.5+(dx*cam.c-dz*cam.s)*K,y:Y+(cam.h-h)*K,k:K,d:Z}
}
function worldFloor(buf){
 let ff=F*cam.h,step=TS/S,ds=cam.s,dc=cam.c,xx=cam.x,zz=cam.z;
 let xTiles=new Int8Array(100);
 for(let code of parks)xTiles[code]=1;
 for(let y=Y+1;y<H;y++){
  let k=cam.h/(y-Y),D=k*F;
  if(D>315)continue;
  let dx=k*dc,dz=-k*ds,x=xx+ds*D-dx*W*.5,z=zz+dc*D-dz*W*.5;
  let fr=clamp((D-12)*.0047,0,.86),tr=round(fr*148),tg=round(fr*63)<<8,tb=round(fr*62)<<16,ti=tr+tg+tb;
  for(let i=y*W,end=i+W;i<end;i++,x+=dx,z+=dz){
   if(x< -13.6||x>limit+13.6||z< -13.6||z>limit+13.6)continue;
   let bx=(x/S+.5)|0,bz=(z/S+.5)|0,rx=x-bx*S,rz=z-bz*S;
   let ix=((rx+54)*step)|0,iz=((rz+54)*step)|0,k=ix+iz*TS;
   let col=road[k];
   if(abs(rx)>14.5&&abs(rz)>14.5&&xTiles[(x/S|0)*10+(z/S|0)])col=grass[k];
   if(x< -10.7||x>limit+10.7||z< -10.7||z>limit+10.7){
      if(abs(rx)<=10.5&&abs(rz)<=10.5)col=0xff755f75;
      if(x< -13.1||x>limit+13.1||z< -13.1||z>limit+13.1)col=0xff977698
   }
   if(ti&&col<0xffa09089)col+=ti;
   buf[i]=col;
  }
 }
}
function walls(buf){
 let faces=[];
 function face(x,z,x1,z1,b,shade){
  let u=x-cam.x,v=z-cam.z,u2=x1-cam.x,v2=z1-cam.z;
  let d=u*cam.s+v*cam.c,e=u2*cam.s+v2*cam.c,t=u*cam.c-v*cam.s,t2=u2*cam.c-v2*cam.s;
  if(max(d,e)<.15)return;
  let a=0,B=1;
  if(d<.15){a=(.15-d)/(e-d);t=mix(t,t2,a);d=.15}
  if(e<.15){let n=(.15-e)/(d-e);B=mix(1,a,n);t2=mix(t2,t,n);e=.15}
  let l=W/2+t*F/d,r=W/2+t2*F/e;
  if(l>r){[l,r]=[r,l];[d,e]=[e,d];[a,B]=[B,a]}
  if(l>=W||r<0||r-l<.35)return;
  faces.push({l,r,d,e,a,B,b,shade,n:min(d,e)})
 }
 for(let b of buildings){
   let dx=b.x-cam.x,dz=b.z-cam.z,d=dx*cam.s+dz*cam.c;
   if(d<-27||d>camFar||abs(dx*cam.c-dz*cam.s)>max(0,d+27)*W/(2*F)+28)continue;
   if(cam.x<b.x1)face(b.x1,b.z1,b.x1,b.z2,b,1);
   else if(cam.x>b.x2)face(b.x2,b.z2,b.x2,b.z1,b,.75);
   if(cam.z<b.z1)face(b.x2,b.z1,b.x1,b.z1,b,.76);
   else if(cam.z>b.z2)face(b.x1,b.z2,b.x2,b.z2,b,1.05);
 }
 faces.sort((a,b)=>a.n-b.n);
 depths.fill(Infinity);ceilings.fill(H);
 let bytes=frame.data;
 for(let {l,r,d,e,a,B,b,shade} of faces){
   let L=max(0,Math.ceil(l-.5)),R=min(W,Math.ceil(r-.5));
   let tex=textures[b.id],inv=1/(r-l),id=1/d,ie=1/e;
   for(let x=L;x<R;x++){
     let u=(x+.5-l)*inv,iz=id+(ie-id)*u,D=1/iz;
     let front=D<depths[x],k=F*iz,top=Y+(cam.h-b.h)*k,end=Y+cam.h*k;
     let yi=max(0,top|0),ye=min(H,Math.ceil(end),front?H:ceilings[x]);
     if(ye<=yi)continue;
     if(front)depths[x]=D;
     ceilings[x]=min(yi,ceilings[x]);
     let tx=767-(clamp((a+(B-a)*u*ie*D)*768,0,767)|0),m=768/(b.h*k),v=(yi+.5-top)*m;
     let haze=clamp((D-13)/258,0,1),fog=haze*(1.2-.2*haze),light=(1-fog)*shade;
     let red=197*fog+(shade>=1?8:0),green=97*fog,blue=148*fog+7;
     for(let j=yi*W+x,j1=ye*W+x;j<j1;j+=W,v+=m){
       let t=4*(tx+min(767,max(0,v|0))*768);
       let h=(tex[t]*light+red)|0,bg=(tex[t+1]*light+green)|0,bl=(tex[t+2]*light+blue)|0;
       buf[j]=0xff000000|(min(bl,255)<<16)|(min(bg,255)<<8)|min(h,255)
     }
   }
 }
}
function scenery(){
 let buf=new Uint32Array(frame.data.buffer);
 buf.fill(0);worldFloor(buf);walls(buf);
 world.putImageData(frame,0,0);ctx.drawImage(sceneBuf,0,0);
 let c=ctx;
 // Shimmer and the long reflection from the western sun across the asphalt.
 let ang=angle(-.31-cam.a);
 if(abs(ang)<1.3){
   let x=W/2+Math.tan(ang)*F;
   halo(c,x,Y,H*.38,'255,140,75',.51,H*.57);
   halo(c,x,Y+.02*H,H*.153,'255,173,94',.48,H*.42)
 }
}
function reflection(){
 let c=ctx;
 // A single mirrored pass keeps software canvases responsive.
 c.save();c.globalAlpha=.157;c.translate(0,2*Y);c.scale(1,-1);
 c.drawImage(cv,0,0,W,Y,0,0,W,Y);
 c.restore()
}
// A world-space stroke clips at the camera plane.
function mark(a,b,y,w,col){
 let p=project(a.x,a.z,y),q=project(b.x,b.z,y);
 if(p.d<.6&&q.d<.6)return;
 if(p.d<.6){let k=(.6-p.d)/(q.d-p.d);p=project(mix(a.x,b.x,k),mix(a.z,b.z,k),y)}
 if(q.d<.6){let k=(.6-q.d)/(p.d-q.d);q=project(mix(b.x,a.x,k),mix(b.z,a.z,k),y)}
 if(p.x<0&&q.x<0||p.x>W&&q.x>W||p.d>200&&q.d>200)return;
 let dx=q.x-p.x,dy=q.y-p.y,u=w*.5/max(.02,hypot(dx,dy)),vx=dy*u,vy=-dx*u;
 poly(ctx,col,p.x+vx*p.k,p.y+vy*p.k,p.x-vx*p.k,p.y-vy*p.k,q.x-vx*q.k,q.y-vy*q.k,q.x+vx*q.k,q.y+vy*q.k)
}
function promenade(){
 let c=ctx;
 for(let side of [0,1,2,3]){
   let m=side%2?limit+13.27:-13.27,camAlong=side<2?cam.z:cam.x;
   if(abs((side<2?cam.x:cam.z)-m)>150)continue;
   let start=clamp(floor((camAlong-175)/5)*5,-13,limit+14);
   for(let i=start;i<min(limit+13,camAlong+175);i+=5){
     let a=side<2?pos(m,i):pos(i,m),b=side<2?pos(m,i+5):pos(i+5,m),p=project(a.x,a.z);
     if(p.d<.45||p.x<-p.k*6||p.x>W+p.k*6)continue;
     line(c,'#312742',max(.8,p.k*.134),p.x,p.y,p.x,p.y-.9*p.k);
     mark(a,b,.32,.06,'#3e3551');mark(a,b,.79,.088,'#362944');mark(a,b,.867,.024,'#ffbd96');
     dot(c,'#ffd391',p.x,p.y-p.k*.9,max(.82,p.k*.06))
   }
 }
}
function lightProp(obj,p){
 const {x,y,k}=p,c=ctx,h=k*obj.h,sign=obj.id===1?(obj.x<grid(obj.x)?1:-1)*cam.c:(obj.z<grid(obj.z)?-1:1)*cam.s;
 let l=x+sign*2.28*k,t=y-h;
 let col='#211b37';
 line(c,col,max(1,k*.119),x,y,x,t+.84*k,x+sign*.2*k,t+.47*k,l-sign*k*.37,t,l,t);
 line(c,'#b3757e',max(.5,.026*k),x-.053*k,y,x-.053*k,t+.86*k);
 box(c,col,x-.122*k,y-1.03*k,k*.245,k*1.03);
 box(c,'#20162d',l-k*.42,t-.058*k,k*.84,max(1,.154*k));
 dot(c,'#ffedd3',l,t+.09*k,k*.36,max(1,k*.062));
 halo(c,l,t,k*1.48,'255,148,52',.78);halo(c,l,t,k*1.9,'255,222,116',.54,k*.32);
 if(k>6)halo(c,l,y,k*1.62,'255,120,67',.31,k*2.48)
}
function signalProp(o,p){
 let {x,y,k}=p,c=ctx,s=o.id?1:-1,dx=s*(cam.c*.955+cam.s*.07),h=y-o.h*k,head=x+dx*7*k;
 line(c,'#231d33',max(1,k*.161),x,y,x,h+.6*k,x+.55*dx*k,h,head,h);
 line(c,'#544466',max(.6,k*.072),x,h+1.26*k,x+2.7*dx*k,h);
 for(let it of [0,1]){
   let a=head-it*dx*4.4*k;
   box(c,'#221832',a-k*.32,h,k*.64,k*1.46);
   for(let j=0;j<3;j++){
     let lit=(j===2)===(mod(sim.t+o.x*.1,21)<14)&&j!==1;
     dot(c,lit?j?'#5affb1':'#ff4a50':'#473346',a,h+k*(.29+j*.44),k*.165);
     if(lit)halo(c,a,h+k*(.29+j*.44),1.05*k,j?'57,255,153':'255,24,20',.76)
   }
 }
}
function person(o,p,main=false){
 const c=ctx,x=p.x,y=p.y,k=p.k,walk=main?player.run:sim.t*6+o.phase;
 const sw=sin(walk)*(main?clamp(abs(player.speed)/4)*.4:.25),jacket=main?'#f6723a':palettes[o.id],dark='#1e1b31';
 c.save();c.translate(x,y);c.scale(k,k);c.lineCap='round';
 dot(c,'#1912298a',0,0,.56,.097);
 for(let i of [-1,1]){
   let foot=i*(.11+sw),ankle=-.08-abs(sw)*(i*cos(walk)>0?.58:0);
   line(c,dark,.135,i*.12,-.89,i*(.115+sw*.67),-.5,foot,ankle);
   line(c,'#ece9ea',.105,foot-.024,ankle,foot+.079,ankle)
 }
 dot(c,'#9c5749',0,-1.61,.166,.206);dot(c,'#241627',0,-1.705,.19,.154);
 if(main)box(c,'#171528',-.154,-1.705,.31,.212);
 poly(c,jacket,-.244,-1.42,0,-1.5,.244,-1.42,.19,-.78,-.2,-.78);
 for(let i of [-1,1]){
   line(c,jacket,.154,i*.22,-1.346,i*(.3-.35*sw),-1.113,i*(.27-sw*.63),-.86);
   dot(c,'#a66155',i*(.26-sw*.63),-.793,.062,.096)
 }
 if(main){
  poly(c,'#25203b',-.22,-1.435,0,-1.5,.22,-1.435,.135,-1.282,0,-1.21,-.135,-1.282);
  line(c,'#fff4d9',.028,-.148,-1.029,.157,-1.029);
  line(c,'#fff4d9',.027,-.093,-1.11,.09,-1.11)
 }
 c.restore()
}
function token(o,p){
 let c=ctx,k=p.k,x=p.x,y=p.y-k*(1.32+.13*sin(sim.t*3.3+o.id)),a=.22+abs(cos(sim.t*2+o.id))*.78;
 dot(c,'#11092c5c',x,p.y,.86*k,.18*k);
 halo(c,x,y,k*1.55,'255,76,167',.65);
 c.strokeStyle='#fff1ab';c.lineWidth=max(1.4,k*.074);c.beginPath();c.ellipse(x,y,k*.54*a,k*.54,0,0,TAU);c.stroke();
 c.strokeStyle='#ff78ad';c.lineWidth=max(1,k*.06);c.beginPath();c.ellipse(x,y,k*.81,k*.21,-.43,0,TAU);c.stroke();
 dot(c,'#fff58d',x,y,k*.15);halo(c,x,p.y,k,'255,90,137',.78,k*.22)
}
function drawProp(o,p){
 let c=ctx,h=p.k*o.h,x=p.x,y=p.y;
 if(o.kind==='palm'||o.kind==='tree'){
   let n=o.kind==='tree'?o.id+4:o.id,w=h*treeArt[n].width/treeArt[n].height;
   c.drawImage(treeArt[n],x-w*.5,y-h,w,h);
   if(p.d<65)dot(c,'#21153174',x,y,h*.07,h*.009)
 }else if(o.kind==='neon'){
   let w=h*.348,t=y-h-3.2*p.k;
   c.drawImage(icons[o.id],x-w*.5,t,w,h);
   halo(c,x,t+h*.5,w*.85,o.id%2?'26,193,255':'255,42,120',.41,h*.71);
   if(p.d<88)halo(c,x,y,w*.65,o.id%2?'28,199,255':'255,33,100',.39,h*.32)
 }else if(o.kind==='lamp')lightProp(o,p);
 else if(o.kind==='signal')signalProp(o,p);
 else if(o.kind==='art'){
   let r=h*.43;
   line(c,'#514172',r*.19,x-r*.34,y,x,y-h*.56,x+r*.34,y);
   for(let i=0;i<3;i++){
    c.strokeStyle=['#ff62ad','#71ffee','#ffd788'][i];c.lineWidth=.032*h;
    c.beginPath();c.ellipse(x,y-h*.61,r,r*.48,i*1.02+sim.t*.09,0,TAU);c.stroke()
   }
   halo(c,x,y-h*.61,r,'255,109,193',.65)
 }
}
function checkpoint(p){
 const c=ctx,{x,y,k}=p;
 if(p.d<3||p.d>180)return;
 let r=k*7,b=y-k*.08;
 let haze=grad(c,y-k*6,y,'#ffbb4200','#ffbb4210','#ffc74570');
 box(c,haze,x-r,b-k*6,r*2,k*6);
 c.lineWidth=max(1.8,k*.115);c.strokeStyle='#ffe574';c.beginPath();c.ellipse(x,b,r,r*.17,0,0,TAU);c.stroke();
 for(let i of [-1,1]){
   let X=x+i*r;
   halo(c,X,b-k*2.15,k*1.84,'255,161,21',.7,k*5.88);
   let g=grad(c,b-k*6,b,'#ffb81e00','#ffc643','#ffffa9');box(c,g,X-.16*k,b-6*k,k*.32,6*k)
 }
 halo(c,x,y,r*1.35,'255,169,23',.44,.24*r)
}
function nextTurn(){
 if(sim.mode!==0||sim.step<1||sim.step>3)return null;
 let b=destination(),d=dist(b,player);
 if(!b||d>110)return null;
 let [x,z]=missions[0].points[sim.step+1],dir=angle(atan2(x*S-b.x,z*S-b.z)-player.a);
 if(abs(dir)<.65||abs(dir)>2.5)return null;
 return dir<0?'左转':'右转'
}
function beacon(dest){
 if(!dest)return;
 let c=ctx,d=dist(player,dest),p=project(dest.x,dest.z,5),a=angle(atan2(dest.x-player.x,dest.z-player.z)-cam.a);
 let size=clamp(H*.029,15*W/innerWidth,31*W/innerWidth),x=p.x;
 let side=p.d<.9||x<2*size||x>W-2*size;
 let y=side?Y-H*.078:clamp(p.y-size*2.7,H*.21,Y-.082*H);
 if(side)x=a>0?W-size*1.96:size*1.96;
 let turn=nextTurn();
 let dir=side?(a>0?-PI/2:PI/2):turn?(turn==='左转'?PI/2:-PI/2):0;
 c.save();c.translate(x,y);c.scale(size,size);
 c.shadowColor='#41172ec4';c.shadowBlur=9;
 poly(c,'#ffd556',0,-1,1,0,0,1,-1,0);
 c.shadowBlur=0;
 poly(c,'#261934',0,-.81,.81,0,0,.81,-.81,0);
 c.rotate(dir);
 poly(c,'#ffe26c',-.38,-.22,0,.04,.38,-.22,.38,.09,0,.39,-.38,.09);c.rotate(-dir);
 c.font='bold .81px Rush, sans-serif';c.textAlign='center';
 c.scale(.01,.01);c.font='bold 85px Rush, sans-serif';let text=round(d)+' M';
 c.lineWidth=17;c.strokeStyle='#281a3ca6';c.strokeText(text,0,-123);c.fillStyle='#fff';c.fillText(text,0,-123);
 c.restore()
}
function drawWorld(){
 let c=ctx;sky();scenery();promenade();
 let list=[],cars=[],p=player,target=destination();
 function add(o,kind,wide=4,far=165){
   let dx=o.x-cam.x,dz=o.z-cam.z,t=dx*cam.s+dz*cam.c;
   if(t<.75||t>far||abs(dx*cam.c-dz*cam.s)>t*W*.5/F+wide)return;
   let q=project(o.x,o.z);
   if(q.x>0&&q.x<W&&depths[q.x|0]+1.1<t)return;
   if(kind===0)list.push({o,q,kind});
   else cars.push({o,q,kind})
 }
 for(let o of props)add(o,0,o.kind==='signal'?9:5,179);
 for(let o of people)if(dist(o,player)>1.86)add(o,1,1,87);
 for(let o of traffic)add(o,2,3,174);
 for(let o of parked)add(o,2,3,150);
 for(let o of patrol)add(o,2,3,210);
 for(let o of tokens)if(!o.taken)add(o,3,1,122);
 if(target)add(target,4,10,182);
 list.sort((a,b)=>b.q.d-a.q.d);
 for(let {o,q} of list){
   c.globalAlpha=clamp((180-q.d)/114,.08,1);
   drawProp(o,q)
 }
 c.globalAlpha=1;reflection();
 for(let s of skids)mark(s.p,s.q,.027,.17,'#151223ad');
 cars.sort((a,b)=>b.q.d-a.q.d);
 for(let {o,q,kind} of cars){
   c.globalAlpha=clamp((177-q.d)/90,.2,1);
   if(kind===2)vehicle(o);else if(kind===1)person(o,q);else if(kind===3)token(o,q);else checkpoint(q)
 }
 c.globalAlpha=1;
 if(p.foot)person(p,project(p.x,p.z),true);else vehicle(p,true);
 for(let e of effects){
   let q=project(e.x,e.z,e.h);
   if(q.d<.5)continue;
   if(e.smoke) {c.globalAlpha=e.life*.51;dot(c,'#e4bdd2',q.x,q.y,q.k*(1-e.life)*.78);c.globalAlpha=1}
   else{halo(c,q.x,q.y,q.k*.31,'255,102,32',e.life);line(c,'#ffeb84',max(1,q.k*.02),q.x,q.y,q.x-e.vx*.012*q.k,q.y+e.vh*.015*q.k)}
 }
 if(p.boost>.03){
  let r=rng(299);c.globalAlpha=p.boost*.65;
  for(let i=0;i<48;i++){
    let a=r()*TAU,b=mod(r()+sim.t*1.3,.67)+.35,m=cos(a)*W*.78,n=sin(a)*H*.66;
    line(c,'#a1ffffa1',1.5*unit,W/2+m*b,Y+n*b,W/2+m*(b+.07),Y+n*(b+.07))
  }
  c.globalAlpha=1
 }
 beacon(target)
}
