// A tiny pixel rasterizer. Coordinates in the sprite routines are local to the ground anchor.
let C,rand=Math.random;
const round=Math.round, sin=Math.sin,cos=Math.cos,PI=Math.PI;
function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
const rng=(a,b)=>Math.floor(rand()*(b-a+1))+a,pick=a=>a[rng(0,a.length-1)];
function surface(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function sprite(w,h,ax,ay,fn,seed=102){
 const c=surface(w,h),prev=C,old=rand;
 C=c.getContext('2d',{willReadFrequently:w<=256});C.imageSmoothingEnabled=false;C.translate(ax,ay);rand=random(seed);
 fn();C=prev;rand=old;
 c.ax=ax;c.ay=ay;return c;
}
function stamp(s,x,y){C.drawImage(s,round(x)-s.ax,round(y)-s.ay)}
function rect(x,y,w,h,col){C.fillStyle=col;C.fillRect(round(x),round(y),round(w),round(h))}
function dot(x,y,c){rect(x,y,1,1,c)}
function line(x,y,x1,y1,c,w=1){
 const n=Math.max(1,Math.ceil(Math.max(Math.abs(x-x1),Math.abs(y-y1))));
 C.fillStyle=c;for(let i=0;i<=n;i++)C.fillRect(round(x+(x1-x)*i/n),round(y+(y1-y)*i/n),w,w)
}
function edge(p,q,c,w){line(p[0],p[1],q[0],q[1],c,w)}
const offset=([x,y],a,b)=>[x+a,y+b];
function poly(ps,c){
 let min=1e6,max=-1e6;
 for(let [,y] of ps){min=Math.min(min,y);max=Math.max(max,y)}
 C.fillStyle=c;
 for(let y=Math.ceil(min);y<max;y++){
  let xx=[];
  for(let i=0,j=ps.length-1;i<ps.length;j=i++){
   const [a,b]=ps[i],[d,e]=ps[j];
   if((b<=y&&y<e)||(e<=y&&y<b))xx.push(a+(d-a)*(y-b)/(e-b))
  }
  xx.sort((a,b)=>a-b);
  for(let i=0;i+1<xx.length;i+=2)C.fillRect(round(xx[i]),y,round(xx[i+1])-round(xx[i])+1,1);
 }
}
function oval(x,y,w,h,c){
 C.fillStyle=c;for(let i=-Math.floor(h);i<=h;i++){let d=round(w*Math.sqrt(1-i*i/(h*h+.1)));C.fillRect(round(x)-d,round(y)+i,d*2+1,1)}
}
function kite(x,y,w,h,c){poly([[x-w,y],[x,y-h],[x+w,y],[x,y+h]],c)}
function iso(x,y,z=0){return [x-y,(x+y)*.5-z]}
function block(x,y,w,d,z,h,top,left,right){
 let a=iso(x-w,y-d,z+h),b=iso(x+w,y-d,z+h),c=iso(x+w,y+d,z+h),e=iso(x-w,y+d,z+h);
 poly([e,c,offset(c,0,h),offset(e,0,h)],left);poly([c,b,offset(b,0,h),offset(c,0,h)],right);poly([a,b,c,e],top);
}
const stone=['#fff1c8','#d8bf98','#947765'],slate=['#bcb4a1','#aa957f','#76665b'],
 wood=['#e4a456','#a45b33','#693830'],red=['#faad52','#c7492b','#8d3028'],ink='#352635';
function base(w,d,z=0,h=3,x=0,y=0){
 block(x,y,w,d,z,h,'#837063','#85654b','#594840');
 block(x,y,w,d,z+1,h,...stone);block(x,y,w-2,d-2,z+h,1,...slate);
}
function stairs(x,y,w,z,steps=4){
 for(let i=0;i<steps;i++)block(x,y+i*2,w,1,z-i-1,1,...stone)
}
function lamp(x,y,s=1){
 const a=round(s*2),h=round(s*3);
 rect(x,y-3,1,h*2+7,'#552a24');rect(x,y+h*2+2,1,2,'#fbc03b');
 rect(x-a+1,y-1,a*2-1,h*2+2,'#8e231a');
 oval(x,y+h,a,h,'#b22b1c');oval(x,y+h-1,a,h-1,'#f34820');
 rect(x-a+1,y,1,h,'#ffb943');rect(x-1,y-1,2,1,'#ffca5e');rect(x-1,y+h*2+1,3,1,'#f29628');
}
function flag(x,y,c='#cb3c22',h=26){
 rect(x,y-h,2,h,'#56332b');rect(x,y-h,1,h-1,'#ae6537');
 rect(x-7,y-h+2,10,1,'#562529');rect(x-6,y-h+3,6,13,'#792526');rect(x-6,y-h+3,5,11,c);
 rect(x-6,y-h+12,5,1,'#ffb741');rect(x-4,y-h+5,1,5,'#ffde89');rect(x-5,y-h+7,3,1,'#ffde89');rect(x-1,y-h-1,3,2,'#ffca50');
}
const roofColors={
 blue:['#202839','#343951','#414c60','#53637a','#72899a','#b8c8c2'],
 sea:['#182e36','#22404b','#2c5462','#386c78','#57949b','#abcec2'],
 jade:['#19303b','#244441','#29605a','#3a8574','#69ad85','#c6d897'],
 sun:['#6c3023','#a44725','#c86725','#e98a24','#ffb733','#ffe378'],
 clay:['#652e2a','#823839','#a5462f','#c55c37','#ed8951','#ffd389'],
 plum:['#292337','#3c354e','#534463','#705977','#99799a','#d9b0b5']
};
// Curved hip roof. Each row narrows toward the ridge. Alternate ribs catch light from the west.
function roof(x,y,z,w,d,h,pal='blue',ridge=.6,gold=false){
 if(roofStyle){pal=['','clay','jade','sun','plum','sea'][roofStyle];gold=roofStyle===3||roofStyle===4}
 const p=roofColors[pal],metal=gold?['#95421e','#ef982c','#ffe074']:[p[0],p[3],p[5]];
 const peak=w*ridge, lift=Math.min(5,Math.ceil(w*.25)),n=10;
 function point(j,u,t){
  const W=w*(1-t)+peak*t,D=d*(1-t);
  let a=j%2===0?W*u:(j===1?1:-1)*W,b=j%2===0?(j===0?1:-1)*D:D*u;
  return iso(x+a,y+b,z+h*(.67*t*t+.33*t)+lift*Math.pow(Math.abs(u),3)*(1-t)**2)
 }
 for(let j of [2,3,1,0]){
  const light=j===0||j===3, width=j%2===0?w:d;
  const N=Math.max(6,round(width*.75));
  for(let i=0;i<N;i++){
   let u0=i*2/N-1,u1=(i+1)*2/N-1;
   let a=point(j,u0,0),b=point(j,u1,0);
   poly([a,b,offset(b,0,3),offset(a,0,3)],p[0]);
   edge(offset(a,0,2),offset(b,0,2),gold?'#914723':p[0]);
   edge(offset(a,0,1),offset(b,0,1),gold?'#f8b73e':p[1]);
   dot(a[0],a[1]+1,gold?'#fff398':p[4]);
   for(let v=0;v<n;v++){
    const c=point(j,u0,(v+1)/n),e=point(j,u1,(v+1)/n),k=light?3:2;
    poly([a,b,e,c],p[k+(v===n-1?-1:0)]);
    edge(a,c,p[Math.min(5,k+(v===0||v===7&&rand()<.22?2:1))]);
    if(v===0||v===4||v===8)dot(b[0]-1,b[1],p[k-1]);
    a=c;b=e;
   }
  }
 }
 for(let j of [0,1,3]){
  const u=j===3?-1:1;
  function corner(t){return point(j===3?0:j===1?1:0,j===1?-1:u,t)}
  for(let v=0;v<n;v++){
   let a=corner(v/n),b=corner((v+1)/n);
   edge(a,b,metal[0],2);edge(offset(a,0,-1),offset(b,0,-1),metal[1]);if(v%2===0)dot(a[0],a[1]-1,metal[2])
  }
  let [px,py]=corner(0);
  line(px,py,px+(j===3?-2:j===1?2:0),py-3,metal[0],2);
  line(px,py-1,px+(j===3?-2:j===1?2:0),py-4,metal[1]);dot(px,py-2,metal[2])
 }
 if(peak>0){
  let a=iso(x-peak,y,z+h),b=iso(x+peak,y,z+h);
  edge(a,b,metal[0],3);edge(offset(a,0,-1),offset(b,0,-1),metal[1],2);edge(offset(a,0,-1),offset(b,0,-1),metal[2]);
  for(let [px,py] of [a,b]){
   rect(px-1,py-4,3,5,metal[0]);rect(px,py-5,2,4,metal[1]);rect(px,py-5,1,3,metal[2]);
   dot(px+1,py-6,metal[1])
  }
 }else{
  const [px,py]=iso(x,y,z+h);rect(px-1,py-5,3,6,metal[0]);rect(px,py-7,1,8,metal[2]);rect(px-1,py-4,3,2,metal[1]);
 }
}
function facade(x,y,z,w,d,h,style='timber',bays=3,door=true){
 const imperial=style==='red',p=imperial?red:wood;
 block(x,y,w,d,z,h,'#7e4536',imperial?'#cd4225':'#ffe4a8',imperial?'#89272a':'#ce9464');
 for(let side=0;side<2;side++){
  const proj=(u,a)=>side?iso(x+w,y-u,z+a):iso(x+u,y+d,z+a),W=side?d:w,n=side?Math.max(2,bays-1):bays;
  function stripe(u,v,j,col,thick=1){edge(proj(u,j),proj(v,j),col,thick)}
  stripe(-W,W,1,p[2],2);
  for(let i=0;i<n;i++){
   const a=-W+i*2*W/n,b=a+2*W/n,ent=door&&!side&&i===Math.floor(n/2),bottom=ent?1:Math.floor(h*.23);
   const dim=side?'#472735':'#71312a';
   if(imperial||ent||i%2===0){
    poly([proj(a+1,bottom),proj(b-1,bottom),proj(b-1,h-2),proj(a+1,h-2)],dim);
    for(let k=Math.ceil(a+2);k<b-1;k+=2){
     edge(proj(k,bottom+1),proj(k,h-3),ent?'#362330':imperial?side?'#c6652e':'#ffb738':side?'#af704a':'#ffcd68');
    }
    stripe(a+1,b-1,Math.floor(h*.58),dim);stripe(a+1,b-1,bottom,p[2]);
    if(ent){let [a1,b1]=proj((a+b)*.5,h*.35);rect(a1-1,b1,2,1,'#e3a53a')}
   }
  }
  stripe(-W,W,h-1,side?'#55232a':'#732725',2);
  stripe(-W-1,W+1,h+1,imperial?'#226263':'#623333',2);
  for(let k=-W;k<W;k+=3){let [a,b]=proj(k,h);rect(a,b,2,2,imperial?'#f8b63d':'#cb8050')}
  for(let i=0;i<=n;i++){
   const [a,b]=proj(-W+i*2*W/n,0);
   rect(a-1,b-h,3,h,p[2]);rect(a-1,b-h+2,2,h-3,p[1]);rect(a-1,b-h+2,1,h-3,imperial?(side?'#df542b':'#fe7540'):'#df8545');
   rect(a-1,b-1,3,2,'#997e61');rect(a-1,b-1,2,1,'#f5d699')
  }
 }
}
const leaves=[
 ['#324f3c','#47733a','#629237','#89b63f','#adcf53','#dce97e'],
 ['#713939','#ae4d54','#d96969','#ef9390','#ffb7a7','#ffe3cf'],
 ['#2c5042','#376b45','#43844a','#62a451','#8dbf4b','#bfd96a'],
 ['#744330','#aa5d25','#d48029','#f4ad2b','#ffd354','#fff291'],
 ['#205048','#296953','#378467','#4c9969','#79b56b','#b2db79'],
 ['#664440','#a94030','#d84e29','#f47827','#ffa643','#ffdf78']
];
function tuft(x,y,r,p){
 oval(x,y+1,r,r*.78,p[0]);
 for(let i=0;i<r*3;i++){
  let a=rand()*PI*2,dx=cos(a)*r*.85,dy=sin(a)*r*.65;
  oval(x+dx,y+dy,Math.max(1,r*.28),Math.max(1,r*.22),p[0])
 }
 for(let i=1;i<5;i++){
  const w=r*(1.07-i*.145),h=w*.72;
  const X=x-r*i*.09,Y=y-r*i*.15;
  oval(X,Y,w,h,p[i]);
  for(let j=0;j<r*3;j++){
   const a=rand()*PI*2,t=rand()*.42+.58,xx=X+cos(a)*w*t,yy=Y+sin(a)*h*t;
   rect(xx,yy,rng(1,3),rng(1,2),rand()<.65?p[i]:p[i-1]);
  }
 }
 for(let j=0;j<r*2;j++){let a=rand()*PI*2,t=rand();rect(x-r*.35+cos(a)*r*t*.6,y-r*.65+sin(a)*r*t*.37,rand()<.35?2:1,1,p[5])}
}
function tree(x,y,s=1,id=0,slim=false){
 const p=leaves[id],h=round((slim?23:rng(16,21))*s),r=round((slim?9:rng(9,12))*s);
 oval(x+3,y,r*.95,r*.4,'#35512455');
 const branches=slim?[[-.5,1.05],[.6,1.17],[-.31,1.38],[.28,1.6],[0,1.92]]:
 [[-1.11,1.08],[.98,1.1],[.05,1.25],[-.63,1.48],[.5,1.49],[.01,1.78],[-.24,.98]];
 for(let b of branches){b[0]+=rand()*.45-.23;b[1]+=rand()*.26-.13}
 for(let [dx,dy] of branches){
  line(x,y-5,x+dx*r,y-h*dy*.82,'#5f3934',2);line(x,y-6,x+dx*r-1,y-h*dy*.82,'#ab6540')
 }
 rect(x-1,y-h*.75,3,h*.75,'#724338');rect(x-1,y-h*.66,1,h*.66,'#ba8251');
 line(x-3,y,x,y-4,'#8e5632');line(x+1,y-4,x+3,y,'#523c26');
 for(let [dx,dy] of branches){
  const R=r*(slim?.67:.89)*(rand()*.44+.72);
  const a=x+dx*r*(slim?.59:1),b=y-h*dy;
  tuft(a,b,R,p);
  for(let i=0;i<16;i++){
   let px=a+rng(-R,R),py=b+rng(-R*.86,R*.5);
   rect(px,py,rng(1,3),rng(1,2),p[rng(2,5)])
  }
 }
 if(id===1)for(let i=0;i<21;i++){
  rect(x+rng(-15,15),y+rng(-4,4),rng(1,2),1,pick(['#fbaca1','#fff1d2','#ec8c75']))
 }
}
function rock(x,y,s=1){
 oval(x+1,y,5*s,2*s,'#4a632c80');poly([[x-4*s,y],[x-3*s,y-4*s],[x+1,y-6*s],[x+4*s,y-3*s],[x+5*s,y],[x,y+1]],'#655e56');
 poly([[x-3*s,y],[x-3*s,y-4*s],[x+1,y-6*s],[x+2*s,y-3*s],[x,y]],'#a0a294');line(x-3*s,y-4*s,x+1,y-6*s,'#e7dbae')
}
function fence(a,b,n=3){
 for(let i of [2,4]){
  edge(offset(a,0,-i),offset(b,0,-i),'#76412a',2);edge(offset(a,0,-i),offset(b,0,-i),'#e4ab61')
 }
 for(let i=0;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n,y=a[1]+(b[1]-a[1])*i/n;
  rect(x-1,y-6,2,7,'#77402b');rect(x-1,y-6,1,5,'#e2974c');rect(x-1,y-7,2,1,'#ffdf92')
 }
}
function crate(x,y){block(x,y,3,3,0,5,...wood);block(x,y,3,3,4,1,'#994425','#ffc06a','#d87534');
 for(let i=0;i<16;i++)rect(x+rng(-3,3),y-rng(5,8),2,2,pick(['#e95626','#ff9c1b','#ffcb39','#ffe996']))}
