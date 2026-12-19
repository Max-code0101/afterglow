'use strict';
function tint(hex,k,add=0){
 let val=parseInt(hex.slice(1),16),a=i=>round(clamp(((val>>i)&255)*k+add,0,255));
 return 'rgb('+a(16)+','+a(8)+','+a(0)+')'
}
function rgb(hex){let n=parseInt(hex.slice(1),16);return (n>>16)+','+(n>>8&255)+','+(n&255)}
const colors=palettes.map(hex=>[tint(hex,.25,5),tint(hex,.53,6),tint(hex,.8,7),hex,tint(hex,.72,78),tint(hex,.32,168)]);
function vehicle(v,driver=false){
 const c=ctx,x=v.x-cam.x,z=v.z-cam.z,X=cam.c*x-cam.s*z,Z=cam.s*x+cam.c*z;
 const k=F/Z,a=v.a-cam.a,cs=cos(a),sn=sin(a),back=cs*Z+sn*X>0,sign=back?-1:1,side=(sn*Z-cs*X)>0?1:-1;
 const police=v.cop,clr=police?4:v.color,type=police?1:v.type,suv=type===2,gl=colors[clr],base=palettes[clr];
 const low='#0a0a19',dark='#16142b',trim='#31314d',rubber='#080713';
 const w=suv?1.06:type===1?1.09:1.145,ht=suv?1.7:type?1.33:1.31,L=suv?2.18:2.24;
 let q=driver?player.steer*clamp(abs(player.speed)*.055)*.038:0;
 if(Z<1.4||Z>300)return;
 let px=W/2+X*k,py=Y+cam.h*k;
 if(px<-k*5||px>W+k*5)return;
 function p(x,y,d){
   x*=w;let u=F/max(.22,Z+cs*d-sn*x);
   return [W*.5+u*(X+cs*x+sn*d),Y+u*(cam.h-y+q*x)]
 }
 function Q(fill,...coords){
   c.beginPath();c.fillStyle=fill;
   for(let i=0;i<coords.length;i+=3){let [x,y]=p(coords[i],coords[i+1],coords[i+2]);if(i)c.lineTo(x,y);else c.moveTo(x,y)}
   c.closePath();c.fill()
 }
 function stroke(color,b,...coords){
   c.beginPath();c.strokeStyle=color;c.lineWidth=max(.6,k*b);
   for(let i=0;i<coords.length;i+=3){let [x,y]=p(coords[i],coords[i+1],coords[i+2]);if(i)c.lineTo(x,y);else c.moveTo(x,y)}c.stroke()
 }
 function strip(y1,y2,d,x1,x2,col){Q(col,x1,y1,d,x1,y2,d,x2,y2,d,x2,y1,d)}
 function gt(h1,h2,...cols){return grad(c,p(0,h1,sign*L)[1],p(0,h2,sign*L)[1],...cols)}
 let floorY=p(0,0,L*sign)[1],lite=back?'255,22,58':'255,226,166';
 if(Z<65){
  dot(c,'#0b071b86',px,py,k*(abs(cs)*1.55+abs(sn)*2.4),k*.4);
  Q('#08061891',-1.03,.012,-2.13,1.03,.012,-2.13,1.03,.012,2.13,-1.03,.012,2.13);
  if(driver){halo(c,px,floorY-.1*k,1.78*k,'7,5,18',.82,k*.46)}
  if(driver){
    halo(c,px,floorY,k*2.3,rgb(base),.55,k*.48);
    halo(c,px,floorY+.04*k,k*1.67,rgb(base),.52,k*.25)
  }
  for(let s of [-1,1]){
    let [u]=p(s*.77,0,sign*L);halo(c,u,floorY+.17*k,k*.47,lite,driver?.36:.3,k*.83)
  }
 }
 if(Z>72){
   dot(c,'#261932',px,py,k*1.28,k*.22);
   let m=k*(1+abs(sn)*1.1);box(c,gl[1],px-m,py-k*.92,m*2,k*.8);box(c,gl[3],px-m,py-k*.94,m*2,k*.16);
   poly(c,dark,px-.88*m,py-.9*k,px-.56*m,py-k*ht,px+.53*m,py-k*ht,px+.91*m,py-.9*k);
   for(let s of [-1,1]){halo(c,px+s*m*.71,py-k*.67,k*.8,lite,.68);box(c,back?'#ff7894':'#fffaca',px+s*m*.68-m*.21,py-.71*k,m*.42,max(.9,k*.13))}
   return
 }
 // Tires, side sills and the cut-outs below the fenders.
 for(let s of [-side,side])for(let d of [-1.46,1.43]){
   let R=suv?.398:.35;
   Q(rubber,s*.72,.03,d-R,s*1.01,.03,d-R,s*1.01,.64,d-R,s*.72,.64,d-R);
   let pt=p(s*.983,R,d),rw=max(k*.05,abs(p(s*.983,R,d+R)[0]-p(s*.983,R,d-R)[0])/2),rh=abs(pt[1]-p(s*.983,0,d)[1]);
   dot(c,rubber,...pt,rw,rh)
 }
 Q(low,-1,.14,-2.22,1,.14,-2.22,1,.14,2.2,-1,.14,2.2);
 for(let s of [-side,side]){
   Q(gl[1],s,.21,-2.16,s,.78,-2.18,s,.96,-1.42,s,.9,.4,s,.78,1.59,s,.52,2.14,s,.21,2.13);
   Q(gl[2],s,.84,-2.16,s,.94,-1.52,s,.83,1.57,s,.65,2.05,s,.49,.94,s,.65,-.85);
   Q(gl[0],s,.3,-1.09,s,.69,-.96,s,.59,.86,s,.38,.97);
   Q(gl[3],s,.3,-1.2,s,.21,-1.96,s,.2,1.86,s,.3,1.04);
   Q(low,s,.23,-2.14,s,.12,-2.11,s,.13,2.11,s,.21,2.1);
   stroke(gl[4],.018,s,.8,-2.16,s,.87,-1.6,s,.8,1.5,s,.59,2.13);
   if(police)Q('#262642',s,.45,-1,s,.81,-1,s,.76,1.18,s,.39,1.09)
 }
 for(let d of [-1.46,1.43]){
   let R=suv?.398:.35,s=side,pt=p(s*1.01,R,d),rw=abs(p(s*1.01,R,d+R)[0]-p(s*1.01,R,d-R)[0])*.48,rh=abs(pt[1]-p(s*1.01,0,d)[1]);
   if(rw<.018*k)continue;
   dot(c,rubber,...pt,rw*1.15,rh*1.11);dot(c,trim,...pt,rw*.8,rh*.81);dot(c,'#101222',...pt,rw*.7,rh*.7);
   if(Z<35)for(let j=0;j<7;j++){
     let t=j*TAU/7+sim.t*v.speed*.8;
     line(c,'#928fa0',max(.62,rw*.085),pt[0],pt[1],pt[0]+rw*.67*cos(t),pt[1]+rh*.67*sin(t))
   }
   dot(c,gl[2],...pt,rw*.19,rh*.19)
 }
 const y=suv?1.075:.88,rz=suv?-1.44:-.69,fz=suv?.57:.37;
 Q(gl[3],-1,y,-2.18,1,y,-2.18,1,y,1.58,.93,.62,2.2,-.93,.62,2.2,-1,y,1.58);
 Q(gt(y,y-.48,gl[5],gl[2],gl[3]),-1,y,1.01,1,y,1.01,.92,.62,2.2,-.92,.62,2.2);
 for(let s of [-1,1]){
   Q(gl[1],s*.34,y+.007,1.21,s*.6,y+.007,1.21,s*.46,.74,1.92,s*.38,.74,1.92);
   Q(gl[2],s*.955,y,-1.77,s*.73,ht,rz,s*.74,ht,fz,s*.94,y,1.14);
   Q('#13142a',s*.86,y+.035,-1.31,s*.705,ht-.045,rz+.14,s*.712,ht-.04,fz-.05,s*.91,y+.026,1.03);
   Q('#49355b',s*.81,y+.067,-1.07,s*.705,ht-.08,rz+.2,s*.695,ht-.08,.13);
   stroke(gl[4],.02,s*.95,y,-1.67,s*.72,ht,rz,s*.73,ht,fz,s*.94,y,1.11);
 }
 Q('#1e192e',-.895,y,1.16,.895,y,1.16,.721,ht,fz,-.721,ht,fz);
 Q(grad(c,p(0,ht,fz)[1],p(0,y,1.04)[1],'#d37b94','#624466','#282033'),-.858,y+.016,1.09,.858,y+.016,1.09,.673,ht-.028,fz,-.673,ht-.028,fz);
 Q(gt(ht+.08,ht-.1,gl[5],gl[2]),-.735,ht,rz,.735,ht,rz,.735,ht,fz,-.735,ht,fz);
 Q('#281a34',-.63,ht+.001,rz+.06,.63,ht+.001,rz+.06,.62,ht+.001,fz-.04,-.62,ht+.001,fz-.04);
 Q(gl[1],-.97,y,-1.78,.97,y,-1.78,.735,ht,rz,-.735,ht,rz);
 let yy=p(0,ht,rz)[1],end=p(0,y,-1.69)[1];
 Q(grad(c,yy,end,'#17142e','#493153','#733d62','#19182e'),-.805,y+.018,-1.74,.805,y+.018,-1.74,.679,ht-.03,rz,-.679,ht-.03,rz);
 for(let s of [-1,1]){
   Q(gl[3],s*.67,ht,rz,s*.74,ht,rz,s*.995,y,-1.71,s*.807,y,-1.74);
   stroke(gl[5],.019,s*.73,ht,rz,s*.968,y+.01,-1.77);
   Q('#161527',s*.93,y+.01,.66,s*.98,y+.09,.68,s*1.21,y+.13,.74,s*1.19,y+.02,.73);
   Q(gl[2],s*1.03,y+.09,.7,s*1.1,y+.17,.73,s*1.23,y+.15,.76,s*1.21,y+.08,.72)
 }
 if(back){
   for(let j=0;j<6;j++){
    let t=j/6,z=mix(-1.725,rz,t),h=mix(y+.021,ht-.029,t),w=.78-t*.116;
    stroke('#20192dd9',.015,-w,h,z,w,h,z)
   }
   stroke(gl[5],.016,-.74,ht,rz,.74,ht,rz);
   stroke('#ff8585',.019,-.195,ht-.045,rz,.195,ht-.045,rz)
 }
 if(police){
   let st=sin(sim.t*16)>0;
   for(let s of [-1,1]){
     let [x0,y0]=p(.36*s,ht+.09,0),rgb=s===-1?'255,29,61':'31,117,255';
     box(c,'rgb('+rgb+')',x0-k*.33,y0-k*.07,k*.66,k*.15);
     if(st===(s===1)){halo(c,x0,y0,k*1.5,rgb,1);halo(c,x0,y0,k*2,rgb,.93,k*.4);dot(c,'white',x0,y0,k*.19,k*.055)}
   }
 }
 // Rear fascia and front bumper. Each lamp is projected at its own depth.
 if(back){
   let D=-L;
   Q(gt(y,.14,gl[4],gl[2],gl[1],gl[0]),-.985,y,D,.985,y,D,1,.4,D,.93,.2,D,-.93,.2,D,-1,.4,D);
   strip(y-.04,y,D,-.95,.95,gl[3]);
   Q(low,-.975,y-.064,D,.975,y-.064,D,.902,y-.305,D,.36,y-.27,D,.27,y-.35,D,-.27,y-.35,D,-.36,y-.27,D,-.902,y-.305,D);
   Q(low,-.965,.34,D,-.74,.422,D,-.39,.38,D,-.29,.52,D,.29,.52,D,.39,.38,D,.74,.422,D,.965,.34,D,.91,.13,D,-.91,.13,D);
   strip(.09,.15,D,-.93,.93,'#08081a');
   for(let s of [-1,1]){
     Q(gl[3],s*.99,.26,D,s*.97,.48,D,s*.85,.42,D,s*.3,.38,D,s*.41,.33,D,s*.89,.32,D);
     stroke(gl[4],.014,s*.93,.47,D,s*.78,.41,D,s*.36,.4,D);
     Q('#391426',s*.943,y-.084,D,s*.192,y-.1,D,s*.338,y-.227,D,s*.866,y-.259,D);
     for(let j=0;j<(type===1?3:2);j++){
      let dz=j*.062,h=y-.117-dz;
      stroke('#fa103f',.052,s*(.92-dz),h,D,s*(.35+dz),h-.012,D,s*(.21+dz*2),h-.032,D);
      stroke('#ffded1',.016,s*(.92-dz),h+.002,D,s*(.35+dz),h-.01,D,s*(.21+dz*2),h-.032,D)
     }
     stroke('#f22352',.023,s*.78,.52,D,s*.91,.53,D);
     for(let j=0;j<2;j++){
       let [xx,yy]=p(s*(.77-j*.131),.231,D);
       dot(c,'#a9929e',xx,yy,k*.075,k*.07);dot(c,'#252031',xx,yy,k*.061,k*.058);dot(c,'#060617',xx,yy,k*.05,k*.046);
       if(driver&&player.boost>.1){
         let rad=k*(.23+.16*sin(sim.t*59));
         halo(c,xx,yy,rad*1.8,'0,140,255',.93);
         poly(c,'#54fbffea',xx-k*.065,yy,xx+k*.064,yy,xx+s*k*.1,yy+rad);dot(c,'white',xx,yy,k*.059)
       }
     }
     for(let j=0;j<3;j++){let u=s*(.12+j*.123);stroke(trim,.022,u,.14,D,u,.295,D)}
     let [xx,yy]=p(s*.64,y-.147,D);
     halo(c,xx,yy,k*(v.brake?1.13:.87),'255,6,40',v.brake?.97:.7,k*.31);
     halo(c,xx,yy,k*.83,'255,45,58',.58,k*.12);
   }
   for(let s of [-1,1]){
     Q('#0c0918',s*.76,.126,D,s*.96,.135,D,s*.957,.055,D,s*.78,.058,D);
     stroke(gl[1],.013,s*.91,.138,D,s*.97,.165,D,s*.99,.232,D);
   }
   Q('#c9fff8',-.073,.766,D,0,.729,D,.073,.766,D,0,.676,D);
   if(Z<26&&abs(cs)>.42){
     strip(.345,.539,D,-.252,.252,'#0d0d1b');
     strip(.368,.52,D,-.222,.222,'#edddc2');
     let [tx,ty]=p(0,.42,D),pw=abs(p(.4,.4,D)[0]-p(0,.4,D)[0]);
     c.fillStyle='#16132b';c.textAlign='center';c.font='900 '+max(5,round(k*.151))+'px monospace';
     c.fillText(police?'PATROL':type===0?'SORA 01':type===1?'COMET':'TERRA',tx,ty,pw);
   }
   if(type!==2&&!police){
     for(let s of [-1,1]){strip(y,y+.16,D+.19,s*.59,s*.69,dark);strip(y+.087,y+.186,D+.19,s*1.014,s*1.052,gl[2])}
     strip(y+.11,y+.161,D+.14,-1.041,1.041,'#101022');
     Q(gl[1],-1.04,y+.16,D+.14,1.04,y+.16,D+.14,.973,y+.16,D+.37,-.973,y+.16,D+.37);
     stroke(gl[4],.016,-1.035,y+.158,D+.14,1.035,y+.158,D+.14)
   }
 }else{
   Q(gl[2],-.94,.63,L,.94,.63,L,.97,.18,L,-.97,.18,L);
   strip(.13,.27,L,-1,1,low);strip(.24,.42,L,-.61,.61,dark);
   for(let s of [-1,1]){
    strip(.475,.603,L,.41*s,.929*s,'#fffddb');let [x1,y1]=p(s*.69,.53,L);
    halo(c,x1,y1,k*1.14,'255,193,104',.83);halo(c,x1,y1,k*.91,'255,254,222',.79,k*.23)
   }
 }
}
