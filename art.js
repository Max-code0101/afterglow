'use strict';
const cv=$('scene'),ctx=cv.getContext('2d',{alpha:false});
let W,H,F,Y,unit,atm,paintAssets=[],textures=[],clouds,skyline,treeArt=[],icons=[],shine={},heightMap;
const surface=(w,h=w)=>{let s=document.createElement('canvas');s.width=w;s.height=h;return s};
function grad(c,y,b,...stops){let g=c.createLinearGradient(0,y,0,b);stops.forEach((x,i)=>g.addColorStop(i/(stops.length-1),x));return g}
function poly(c,fill,...v){c.fillStyle=fill;c.beginPath();c.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);c.closePath();c.fill()}
function line(c,color,w,...v){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);c.stroke()}
function box(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
function dot(c,col,x,y,r,h=r){c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,h,0,0,TAU);c.fill()}
function halo(c,x,y,r,rgb,op=1,ry=r){
 let key=rgb;
 if(!shine[key]){
   let a=surface(128),g=a.getContext('2d'),t=g.createRadialGradient(64,64,0,64,64,64);
   for(let [v,u] of [[0,1],[.09,.82],[.24,.43],[.53,.13],[1,0]])t.addColorStop(v,'rgba('+rgb+','+u+')');
   box(g,t,0,0,128,128);shine[key]=a
 }
 let o=c.globalAlpha;c.globalAlpha=o*clamp(op);c.drawImage(shine[key],x-r,y-ry,2*r,2*ry);c.globalAlpha=o
}
function field(sz,seed){
 let r=rng(seed),a=Float32Array.from({length:sz*sz},()=>r()-.5);
 return function(x,y){
   let i=floor(x),j=floor(y),u=x-i,v=y-j,g=i&(sz-1),h=(i+1)&(sz-1),k=(j&(sz-1))*sz,l=((j+1)&(sz-1))*sz;
   u*=u*(3-2*u);v*=v*(3-2*v);
   return mix(mix(a[k+g],a[k+h],u),mix(a[l+g],a[l+h],u),v)
 }
}
function createSky(){
 let r=rng(123),n=field(256,347);
 clouds=surface(2400,342);
 let c=clouds.getContext('2d'),im=c.createImageData(2400,342),a=im.data;
 for(let y=0;y<342;y++)for(let x=0;x<2400;x++){
   let i=(x+y*2400)*4,u=x*.007,v=y*.036,m=n(u*.67,v*.66)+.14;
   let w=v+m*.63+.12*n(u*8,v*6);
   let t=n(u,w)+n(u*2,w*2)*.51+n(u*4,w*4)*.24+n(u*9,w*9)*.13+n(u*23,w*18)*.06;
   let s=clamp((t-.14)*6),p=clamp((t-.12)*2)*clamp(1-y/361);
   a[i]=255-p*172;a[i+1]=128+y*.17-p*130;a[i+2]=160-p*44;
   a[i+3]=(s*.62+clamp((t+.12)*2)*.13)*255*clamp((342-y)/50)*(.44+.48*n(u*.4,w*.6)+.38);
 }
 c.putImageData(im,0,0);
 for(let i=0;i<230;i++){
   let x=r()*2400,y=r()*140,s=r()*1.4;dot(c,'#fff7e89e',x,y,s*.6);
   if(i%17===0){halo(c,x,y,7,'255,223,211',.5);line(c,'#fff6',.8,x-3,y,x+3,y);line(c,'#fff6',.7,x,y-4,x,y+4)}
 }
 skyline=surface(5400,490);c=skyline.getContext('2d');
 for(let k=0;k<3;k++){
   c.beginPath();c.moveTo(0,490);
   for(let i=0;i<=5400;i+=4){
     let y=433+k*17+n(i*.006,k+8)*64+n(i*.022,k)*19+n(i*.08,k)*8;
     c.lineTo(i,y)
   }
   c.lineTo(5400,490);c.fillStyle=['#fa839795','#ad5888ac','#8d4d88be'][k];c.fill()
 }
 function highrise(x,y,w,h,k,light){
   let co=['#d06a8d','#914e83','#503868','#2e2958'][k],rgb=['#fc9c91','#fb87a6','#bd688e','#9d5787'][k];
   box(c,grad(c,y,y+h,co,['#e57894','#c66991','#996098','#624583'][k]),x,y,w,h);
   box(c,rgb,x,y,w*.18,h);
   if(r()>.6)box(c,rgb,x,y,w,1.8);
   if(k===3){box(c,light,x+w-3,y+1,1.6,h);box(c,light,x+1,y+1,1,h)}
   let v=k===3?6:5;
   for(let i=y+4;i<y+h-2;i+=v)for(let j=x+w*.23;j<x+w-4;j+=4){
     let t=r();if(t>.71)box(c,t>.93?light:'#f5bdd287',j,i,2+r(),k===3?3:1.5)
   }
 }
 for(let k=0;k<3;k++){
   for(let x=0;x<5400;){
     let w=9+r()*31,h=8+r()**2*max(1,(99-k*23)*(1-.9*Math.exp(-(((x-2350)/180)**2))));
     highrise(x,490-h,w,h,k,'#ffc484');
     if(r()>.69)box(c,'#ad577e',x+w*.5,484-h,1.3,8);
     x+=w*.85+r()*4;
   }
 }
 // The two observation spires and a sky bridge across the bay.
 for(let group of [1780,2620,3820,4600]) {
   let h=group===2620?171:128;
   for(let i=0;i<6;i++){
     let x=group-172+i*38,w=18+r()*23;
     let y=490-(r()*.65+.25)*h;highrise(x,y,w,490-y,2,'#ffbc93');
     if(i%3===0)highrise(x+4,y-12,w-8,12,2,'#ffba89')
   }
   box(c,'#5d3b71',group+12,490-h*.48,45,7);box(c,'#ffaf83',group+12,490-h*.48,45,2);
   for(let x of [group,group+46]){
     let y=490-h*.67;highrise(x,y,30,490-y,3,'#ffdb96');
     for(let k=0;k<5;k++){
       let w=27-4*k;highrise(x+15-w*.5,y-12*(k+1),w,12,3,'#ff9e79');
       box(c,'#ffc3b6',x+15-w*.5,y-12*(k+1),w,1.5)
     }
     poly(c,'#443163',x+12,y-60,x+15,y-88,x+18,y-60);dot(c,'#fff7e7',x+15,y-88,1.5);halo(c,x+15,y-88,9,'255,66,76',.7)
   }
 }
 for(let x=1970;x<=2240;x+=135){
   box(c,'#77467c',x-2,424,5,66);
   for(let k=-5;k<=5;k++)line(c,'#a1527aaa',.9,x,425+abs(k)*1.7,x+k*13.5,475)
 }
 box(c,'#8a4d79',1897,474,410,4);for(let x=1897;x<2307;x+=12)dot(c,'#ffcb9e',x,473,1);
}
function sky(){
 const c=ctx;
 box(c,grad(c,0,Y,'#50336f','#a14b91','#eb6894','#ff937b','#ffd17b'),0,0,W,Y+1);
 let u=angle(-.31-cam.a),sx=W*.5+Math.tan(clamp(u,-1.32,1.32))*F,sy=Y-H*.178;
 if(W/H<1)sx=W*.5+Math.tan(clamp(u,-1.35,1.35))*F*.8;
 let R=min(H*.097,W*.131);
 if(abs(u)<1.5){
   halo(c,sx,sy,R*6.3,'255,147,72',.87,R*4.3);halo(c,sx,sy,R*3,'255,183,63',1);
   halo(c,sx,sy,R*1.68,'255,227,94',.96);dot(c,grad(c,sy-R,sy+R,'#ffffdf','#fffbbb','#ffce59'),sx,sy,R)
 }
 let scale=Y/342;
 let off=mod(-cam.a*F*.93+W*.5-1314*scale,2400*scale)-2400*scale;
 for(let x=off;x<W;x+=2400*scale)c.drawImage(clouds,x,0,2400*scale,Y);
 if(abs(u)<1.5)halo(c,sx,sy,R*1.73,'255,247,158',.62);
 let s=F*TAU/5400;
 off=mod(-cam.a*F+W*.5-2510*s,5400*s)-5400*s;
 for(let x=off;x<W;x+=5400*s)c.drawImage(skyline,x,Y-490*s,5400*s,490*s);
 box(c,grad(c,Y,Y+H*.23,'#ff9a96','#9d618f','#47467c','#19547a'),0,Y,W,H-Y);
 if(abs(u)<1.5)halo(c,sx,Y,R*2.6,'255,183,97',.8,H*.19);
 const r=rng(682);for(let i=0;i<425;i++){
  let t=r()**2,y=Y+H*t*.24,x=r()*W+sin(sim.t*1.05+i)*3;
  let a=abs(u)<1.5&&abs(x-sx)<R*(r()+.2);
  box(c,a?'#ffe79ed6':r()>.52?'#ffccd450':'#15336e47',x,y,r()*(.008+t*.05)*H,.4+1.8*t)
 }
 // A flock crosses the sun at different speeds.
 if(abs(u)<1.45)for(let i=0;i<7;i++){
    let x=sx+H*(mod(.2+sim.t*.014,2.6)-.38+sin(i*3.5)*.062),y=sy+H*(cos(i*1.71)*.044-.07);
    let w=H*(.004+(i%3)*.0016),j=w*(.23+.42*sin(i*6.01+sim.t*4));
    line(c,'#673454',1.3*unit,x-w,y-j,x-.3*w,y-.19*w,x,y,x+.47*w,y-.28*w,x+w,y-j*.9)
 }
}
function palm(id){
 let s=surface(400,560),c=s.getContext('2d'),r=rng(987+id),lean=[21,-12,35,-34][id],cx=200+lean,cy=132;
 let u=t=>200+lean*t*t-lean*.3*sin(PI*t);
 for(let i=0;i<59;i++){
   let t=i/59,a=u(t),b=u((i+1)/59),d=7.9-t*3.2,y=560-t*428;
   poly(c,'#241930',a-d,y,a+d,y,b+d+1,y-9,b-d-1,y-9);
   poly(c,'#754052',a-d,y,a-d+3.5,y,b-d+4,y-9,b-d-1,y-9);
   line(c,'#472841',1.3,b-d,y-7,b+3,y-4)
 }
 for(let i=0;i<24;i++){
  let j=i%2?-1:1,turn=(i%12)/12,dx=j*(75+r()*59)*(.6+sin(turn*PI)*.52),dy=-93+turn*204+r()*16,peak=r()*16+20;
  let base=i<12?'#46234a':i%2?'#171931':'#221733';
  let x0=cx,y0=cy;
  for(let k=0;k<34;k++){
    let t=(k+1)/34,x=cx+dx*t,y=cy+dy*t-peak*sin(t*PI);
    line(c,base,4*(1-t)+.6,x0,y0,x,y);
    let len=(10+sin(t*PI)*22)*(r()*.55+.58)*(1-t*.58);
    for(let sign of [1,-1]){
     let ex=x+j*len*.68-(y-y0)*sign*3,ey=y+len*sign*.53+len*.31;
     poly(c,base,x0,y0,x,y,ex,ey)
    }
    if(k<26)line(c,i<12?'#a84c58':'#643149',.9,x0,y0-1,x,y-1);
    x0=x;y0=y
  }
 }
 dot(c,'#28203d',cx,cy+4,11,9);return s
}
function tree(id){
 let s=surface(340,400),c=s.getContext('2d'),r=rng(id*88+644);
 box(c,'#281d38',164,178,13,222);
 for(let k=0;k<170;k++){
 let a=r()*TAU,t=sqrt(r())*112,x=170+cos(a)*t,y=145+sin(a)*t;
 dot(c,pick(r,['#24304b','#213453','#302141','#533651','#272343']),x,y,10+r()*26)
 }
 return s
}
function neon(id){
 const names=['MIRAGE','OASIS','LUNA','HOTEL','RAYA','ARCADE','SENJA','SURF'],name=names[id];
 let s=surface(220,632),c=s.getContext('2d'),pink=id%2===0,col=pink?'#ff4286':'#12ebff';
 box(c,'#231737',38,17,144,598);box(c,'#552349',43,22,134,588);box(c,'#170f2c',48,25,124,580);
 c.shadowColor=col;c.shadowBlur=14;c.strokeStyle=col;c.lineWidth=5;c.strokeRect(51,29,118,570);c.textAlign='center';
 c.font='bold '+min(88,round(449/name.length))+'px sans-serif';
 let dy=492/name.length;
 for(let i=0;i<name.length;i++){
  c.fillStyle=col;c.fillText(name[i],110,54+dy*(i+.77));
  c.fillStyle='#fff4e4';c.fillText(name[i],110,54+dy*(i+.77))
 }
 for(let i=0;i<3;i++)line(c,col,5,69+i*9,547+13*i,110,558+13*i,151-i*9,547+13*i);
 return s
}
function facade(id){
 const w=768,h=768,s=surface(w,h),c=s.getContext('2d',{willReadFrequently:true}),r=rng(18+id*99);
 const colors=[['#ffaf91','#6d365c','#ff4789','#ffca98'],['#6976a8','#28213f','#2aebff','#ffe4b4'],['#b678a6','#40265f','#fe93dc','#ffbd90'],['#ed8b7e','#5f3459','#ff9050','#ffe9ac'],['#4d67a6','#202149','#55fff4','#87e8f5'],['#ad5e97','#46275b','#ff46ad','#e586c8'],['#725499','#281f4b','#73abff','#ffbf85'],['#ed9d97','#542b5b','#ffc767','#ffd3ac']][id];
 const [top,bot,ne,win]=colors;
 const count=[5,7,10,4,14,8,14,6][id],cols=[10,9,12,7,15,10,15,10][id],rh=610/count,rw=720/cols;
 box(c,grad(c,0,h,top,bot),0,0,w,h);
 box(c,'#552748',0,0,w,13);box(c,ne,0,12,w,5);box(c,'#ffe7cd',0,13,w,1.2);
 for(let i=0;i<count;i++){
   let y=30+i*rh;
   box(c,'#3520469e',14,y-2,740,rh*.9);
   for(let k=0;k<cols;k++){
     let x=25+k*rw,lit=r()>.68;
     box(c,lit?grad(c,y,y+rh,win,'#c36478','#392043'):grad(c,y,y+rh,'#3a3059','#191834','#514071'),x,y,rw*.9,rh*.74);
     if(lit){
       for(let t=0;t<4;t++)box(c,'#44234070',x+rw*r()*.8,y+rh*.32,rw*.06,rh*.43);
       halo(c,x+rw*.4,y+rh*.37,rw*1.4,'255,113,43',.22);
     }
     box(c,'#201837',x+rw*.46,y,2,rh*.75);box(c,'#443056',x,y+rh*.75,rw,rh*.043);
     if(k%3===1&&!lit)box(c,'#9e709259',x,y,rw*.18,rh*.74)
   }
   if(id%3===0||id===1){
    box(c,'#43325595',8,y+rh*.45,752,rh*.4);
    for(let k=0;k<48;k++)box(c,'#171732',10+15.7*k,y+rh*.46,1.8,rh*.39);
    box(c,'#170f2f',6,y+rh*.44,756,3);
    box(c,colors[0],0,y+rh*.85,w,rh*.095);
    box(c,'#211a3b',0,y+rh*.94,w,rh*.08);
    if(i%2===0){c.shadowBlur=12;c.shadowColor=ne;box(c,ne,0,y+rh*.84,w,3.2);c.shadowBlur=0}
   }
 }
 for(let x of [6,754]){
   box(c,'#3e2852',x,12,12,626);
   box(c,ne,x+2,15,2.7,622)
 }
 box(c,'#161328',0,640,w,128);
 for(let i=0;i<8;i++){
   let x=i*96;
   box(c,grad(c,690,764,i%3===0?'#ffca91':'#7760a0','#292039','#16152b'),x+8,686,81,73);
   for(let j=0;j<6;j++){
     box(c,'#1b163080',x+8+r()*72,702+r()*38,5+r()*6,51)
   }
   box(c,'#16112c',x+47,682,4,80);
   box(c,'#ffac8566',x+4,693,86,2);
   box(c,top,x,638,8,128);box(c,ne,x+2,687,1.8,78);
   if(id%3===0)for(let j=0;j<8;j++)box(c,j%2?'#e58098':'#772853',x+12*j,675,12,17)
 }
 box(c,'#27132e',0,639,w,36);box(c,ne,0,639,w,3);box(c,ne,0,675,w,4);
 c.shadowBlur=9;c.shadowColor=ne;c.fillStyle=ne;c.textAlign='center';c.font='italic 900 27px sans-serif';
 c.fillText(['M I R A G E    ★    B E A C H   C L U B','O A S I S   •   S U I T E S','L U N A   /   C A F É','S O R A    M O T O R S','R A Y A    C E N T R A L','G A M E   A R C A D E','S E N J A    P L A Z A','S U R F   •   C O A S T'][id],384,667);
 c.shadowBlur=0;
 let buf=c.getImageData(0,0,w,h).data;
 return buf;
}
function prepareArt(){
 createSky();for(let i=0;i<4;i++)treeArt.push(palm(i));
 for(let i=0;i<4;i++)treeArt.push(tree(i));
 for(let i=0;i<8;i++){icons.push(neon(i));textures.push(facade(i))}
}
