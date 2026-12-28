// 像素山水和道路都按格子绘制。缓存峰体与桥面，河岸只在水陆交界处勾线。
const ridgelineArt=new Map(),spanArt=new Map();
function mountainSprite(height,variant){
 const level=Math.max(0,Math.min(6,Math.floor((height-30)/11))),id=worldSeason*100+level*8+variant;
 if(ridgelineArt.has(id))return ridgelineArt.get(id);
 const s=sprite(114,160,57,134,()=>{
  const snow=worldSeason===3,gold=worldSeason===2;
  const rockFace=snow?['#c7d9d7','#9ebbbe','#73959e','#536f80','#355362']:['#bcc29b','#97a789','#748a7d','#526c68','#34545b'];
  const moss=snow?['#eff5de','#c6ddcc','#89b2a4']:gold?['#e1c65d','#ac933e','#877138']:['#a8c656','#759e46','#497941'];
  function pine(x,y,k){
   rect(x-1,y-k,2,k+1,'#574537');
   for(let j=0;j<3;j++){
    const h=y-j*k*.22-2,w=k*(.42-j*.09);
    poly([[x-w,h],[x,h-k*.65],[x+w,h],[x,h+2]],'#234f49');
    poly([[x-w,h-1],[x,h-k*.65],[x,h-2]],snow?'#dcebd6':'#468454');
    rect(x-2,h-k*.55,3,2,snow?'#fafde4':'#84ac54')
   }
  }
  function spire(x,y,h,w){
   const px=x+rng(-10,10),py=y-h,floor=y+4;
   const side=(dir)=>{
    const pts=[[px,py],[px+dir*w*.25,py+h*.13],[px+dir*w*.29,py+h*.23],[px+dir*w*.52,py+h*.37],[px+dir*w*.63,py+h*.57],[x+dir*w*.8,py+h*.67],[x+dir*w,y-2]];
    return pts
   };
   const left=side(-1),right=side(1);
   const toe=[x+3,floor],ridge=[px+3,py+h*.22],cut=[x-4,py+h*.61];
   poly([...left,toe,...right.slice().reverse()],rockFace[4]);
   poly([...left,toe,cut,ridge],rockFace[1]);
   poly([ridge,cut,toe,right[5],right[4],right[2]],rockFace[3]);
   poly([left[2],left[4],cut,ridge],rockFace[0]);
   poly([left[4],left[6],toe,cut],rockFace[2]);
   poly([ridge,right[3],right[5],cut],rockFace[2]);
   for(let i=0;i<15;i++){
    const t=rand()*.7+.23,dx=rng(-1,1)*w*.72*t,yy=py+h*t;
    const X=round(px+(x-px)*t+dx);
    line(X,yy,X+rng(-2,1),Math.min(y-3,yy+h*.12),pick(dx<0?rockFace.slice(0,3):rockFace.slice(2)),rng(1,3))
   }
   if(h>95||snow&&h>38){
    poly([[px,py-1],left[1],left[2],[px-3,py+h*.18],[px,py+h*.28],[px+2,py+h*.13],right[2],right[1]],'#ecf5e5');
    poly([[px,py],right[1],right[2],[px+2,py+h*.13]],'#badbdc')
   }
   for(let i=0;i<12;i++){
    const xx=x+rng(-w*.85,w*.85),yy=y-rng(1,9);
    oval(xx,yy,7,4,moss[2]);oval(xx-2,yy-2,6,3,pick(moss.slice(0,2)))
   }
   if(h>34){pine(x+w*.55,y-4,rng(10,17));pine(x-w*.65,y-3,rng(9,14))}
  }
  oval(5,2,44,14,'#24403966');
  const peak=variant===0||variant===3||variant===6;
  spire(-17,-6,16+level*3,25);spire(14,-4,19+level*4,25);
  spire(rng(-8,5),5,(peak?31+level*13:18+level*5)+rng(1,13),peak?38:32);
  if(!peak||level<3){
   for(let i=0;i<17;i++){
    const u=rng(-29,29),v=rng(-5,9),h=Math.abs(u)>22?3:12;
    oval(u,v-h+3,10,7,moss[2]);oval(u-2,v-h,9,5,pick(moss));
    if(i%3===0)pine(u,v-h,rng(12,26))
   }
  }
  spire(rng(-17,18),12,rng(11,18),18);
 },variant*768+level*173+51);
 ridgelineArt.set(id,s);return s
}
function waterSquare(i,j,x,y,v){
 const lake=v===LAKE,shade=lake?'#3596aa':'#40a9a6';
 kite(x,y,37,18,shade);
 for(let k=0;k<18;k++){
  const yy=rng(-15,15),span=29-Math.abs(yy)*1.9;
  rect(x+rng(-span,span)-2,y+yy,rng(3,9),rng(1,2),pick(lake?['#afeede83','#4bc7d67d','#266ba954']:['#adedd386','#3d8e976e','#64dcbeaa']))
 }
}
function bankEdge(i,j,x,y){
 const points=[[0,-18],[36,0],[0,18],[-36,0]];
 for(const [k,[dx,dy]] of around.entries()){
  if(river(i+dx,j+dy))continue;
  const a=points[k],b=points[(k+1)%4],sx=(b[0]-a[0])/4,sy=(b[1]-a[1])/4;
  const u=x+a[0],v=y+a[1],front=k===1||k===2;
  for(let d=11;d>=3;d-=3){
   const f=d/18;
   line(u+(x-u)*f-1,v+(y-v)*f-1,x+b[0]*(1-f)-1,y+b[1]*(1-f)-1,d>7?'#79f8ca29':'#8af5bd48',4)
  }
  for(let n=0;n<4;n++){
   const X=u+n*sx,Y=v+n*sy;
   line(X,Y+(front?-3:2),X+sx,Y+sy+(front?-3:2),'#297785',4);
   line(X,Y,X+sx,Y+sy,'#776e58',3);
   line(X,Y-1,X+sx,Y+sy,pick(['#ad9662','#bfaa77','#c9b87e']),3);
   line(X,Y-2,X+sx,Y+sy-2,front?'#dfd48f':'#f5de99',2);
   if(rand()<.28)for(let t=0;t<5;t++){
    const p=X+rng(-3,4);
    line(p,Y,p+rng(-3,3),Y-rng(4,10),pick(['#658438','#9cb449','#4e783d']),1)
   }
  }
  if(rand()<.24){
   const X=x+(a[0]+b[0])*.31,Y=y+(a[1]+b[1])*.34;
   for(let t=0;t<5;t++){
    const u=X+rng(-6,6),v=Y+rng(-3,3);
    oval(u,v+1,3,2,'#256d61');oval(u,v,3,2,pick(['#97c84d','#6aa955']));
    if(t===1){rect(u-2,v-3,4,2,'#ea82a8');rect(u,v-4,2,2,'#ffe5df')}
   }
  }
 }
}
function stampLand(ox,oy,a,b){
 const map=landMap(city.land),banks=[];
 for(let j=b-2;j<=b+18;j++)for(let i=a-2;i<=a+18;i++){
  const v=map.read(i,j);if(!v)continue;
  const [x,y]=tile(i,j);
  if(x<ox-44||x>=ox+W+44||y<oy-38||y>=oy+H+38)continue;
  rand=random(map.seed+landIndex(i,j)*1831);
  if(v===FLOW||v===LAKE){
   waterSquare(i,j,x,y,v);banks.push([i,j,x,y])
  }else if(v===FOOT||v===PEAK){
   kite(x,y,36,18,worldSeason===3?'#7c969957':v===PEAK?'#697451':'#b886475f');
   if(v===FOOT&&!at(i,j))for(let n=0;n<4;n++)rock(x+rng(-14,14),y+rng(-6,6),rand()+.8)
  }else if(v===WOOD)kite(x,y,36,18,'#196b3836')
 }
 for(const args of banks)bankEdge(...args)
}
function bridgeDeck(skin,mask){
 const id=skin*16+mask;
 if(spanArt.has(id))return spanArt.get(id);
 const s=sprite(90,72,45,40,()=>{
  for(const a of [-11,11])for(const b of [-11,11]){const [x,y]=iso(a,b);rect(x-2,y,5,9,'#644031');rect(x-2,y,2,9,'#b57c49')}
  stamp(roadSprite(skin,mask),0,0);stamp(roadSprite(skin,mask),0,-4);
  for(const [i,[a,b]] of around.entries()){
   if(mask&1<<i)continue;
   const side=n=>iso(13*a+b*n,13*b+a*n,4);
   edge(side(-12),side(12),'#70392b',2);
   edge(offset(side(-12),0,-5),offset(side(12),0,-5),['#c84724','#476876','#bd9567','#dc4622','#77808a','#53886f'][skin%6],2);
   for(const k of [-12,0,12]){
    const [x,y]=side(k);
    rect(x-1,y-7,3,8,'#884128');rect(x-1,y-8,3,2,'#ffcf73')
   }
  }
 });
 spanArt.set(id,s);return s
}
function inlandBoats(queue,visible){
 const map=landMap(city.land);
 function sail(x,y){
  const [u,v]=tile(x,y);
  if(!visible(u,v))return;
  for(const dx of [-.48,.48])for(const dy of [-.48,.48]){
   const i=round(x+dx),j=round(y+dy);
   if(!inTown(i,j)||!river(i,j)||at(i,j))return
  }
  queue.push({x:u,y:v+sin(elapsed*2),s:boat,d:v-8})
 }
 for(const path of map.tracks)for(let i=0;i<11;i++){
  const t=3+(i*11+elapsed*.22)%121,j=Math.floor(t),a=path[j],b=path[j+1];
  sail(a[0]+(b[0]-a[0])*(t-j),a[1]+(b[1]-a[1])*(t-j))
 }
 for(const [x,y,a,b] of map.basins){
  const t=elapsed*.067+x;
  sail(x+a*.5*cos(t),y+b*.44*sin(t))
 }
 for(const [i,j,u,v] of visibleGrid)if(visible(u,v)&&river(i,j)&&!at(i,j)){
  const phase=i*67+j*143;
  view.fillStyle='#c0ffecaa';view.fillRect(originX+(u+sin(phase+elapsed)*9)*scale,originY+(v+4*cos(phase))*scale,(5+4*sin(2*elapsed+phase))*scale,scale)
 }
}
