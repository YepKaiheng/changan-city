// Cache terrain in isometric screen-space chunks. Only chunks touching a changed tile are evicted.
const W=576,H=288,tileset=new Map(),roadTiles=new Map();
let drawnLand='',oldCells=new Map(),viewKey='',visibleTiles=[],visibleGrid=[];
function terrainTile(){
 worldSeason=season();
 const palettes=[
 ['#86ae59','#96bb5d','#a7c965','#b0ce6c','#b9d674','#c3da79','#d0df82','#d8e58f'],
 ['#6b9f4f','#7cad56','#8ab757','#98c45c','#a3cc63','#afcf64','#c0d26c','#c9df81'],
 ['#a29e45','#b6ad49','#c5bc56','#d5c159','#e0ce64','#edd477','#f4dd8a','#f7e29b'],
 ['#93b7a4','#b0cabc','#c2d5bc','#d4e0ca','#dbe7d4','#e3eada','#f1f3df','#fff9de']
 ];
 const pal=palettes[worldSeason];water.palette=pal;
 terrain=sprite(W,H,0,0,()=>{
  rect(0,0,W,H,pal[3]);
  for(let j=0;j<440;j++){
   let x=rng(0,W),y=rng(0,H);
   let v=sin(x*.024+y*.05)+.75*cos(x*.053-y*.042)+.44*sin(y*.138);
   let t=clamp(round(3.2+v*.75+rand()*1.75-.9),1,6);
   let w=rng(5,25),h=w*.48;
   oval(x,y,w,h,pal[t]);
   for(let r=0;r<4;r++)rect(x+rng(-w,w),y+rng(-h,h),rng(3,10),rng(1,4),pal[t])
  }
  for(let j=0;j<1600;j++){
   let x=rng(0,W),y=rng(0,H),light=rand()<.48;
   rect(x,y,rng(1,5),1,pal[light?6:1]);
   if(rand()<.32){
    let c=pal[light?7:0];rect(x,y-2,1,2,c);dot(x-1,y-2,c);rect(x+2,y-2,1,2,c);dot(x+3,y-3,c);
    if(rand()<.28){
     rect(x+1,y-3,2,2,pick(['#fff9cf','#fff4ae','#f4b545','#fffce4']));dot(x-2,y-2,'#ffffce')
    }
   }
  }
 },98);
 tileset.clear();viewKey='';
}
function water(delta,start){
 const pal=water.palette;
  // Canal with irregular light, retaining stones and grassy verges
  const atRiver=(x,y)=>tile(x+delta,y);
  for(let i=0;i<45;i++){
   let x=4.5+i/22;
   let ink=['#469592','#48a2a3','#55b2b1','#59bbb4','#5fc1b6','#65c6b8'][clamp(Math.min(i,44-i)>>1,0,5)];
   edge(atRiver(x,start),atRiver(x,start+20),ink,3)
  }
  for(let i=0;i<980;i++){
   let [x,y]=atRiver(4.55+rand()*1.9,rand()*20+start);
   rect(x,y,rng(3,16),rng(1,2),pick(['#7bd3bf','#4bb4af','#9bdec6','#55bdb9']))
  }
  for(let j=start*4;j<(start+20)*4;j++){
   let a=j*.25,b=a+.25;
   for(let x of [4.5,6.5]){
    const [u,v]=atRiver(x,a);
    let col=pick(['#a69b73','#959171','#c5b885','#bcac7c']);
    if(x===4.5){
     line(u,v+6,u-9,v+10,'#357e7d',3);
     line(u,v,u-9,v+4,'#626959',7);line(u-1,v,u-8,v+4,col,5);
     line(u-2,v,u-9,v+4,'#f2d594',2);
     line(u-4,v-2,u-12,v+2,pal[0],3);
     if(rand()<.45)line(u+5,v+10,u+12,v+10,'#a8e8d2');
    }else{
     line(u,v,u-9,v+4,'#41897a',4);
     line(u+2,v+2,u-7,v+6,col,4);line(u+2,v+1,u-7,v+5,'#ffdea3',2);
     line(u+4,v+4,u-5,v+8,pal[1],3)
    }
    if(rand()<.5){
     let X=u+(x<5?-6:7),Y=v+(x<5?-3:5);
     for(let k=0;k<8;k++){let x1=X+rng(-4,4);line(x1,Y,x1+rng(-3,3),Y-rng(3,9),pick(['#427846','#87aa3a','#b9bc37','#588538']))}
    }
    if(rand()<.16){
     let [X,Y]=atRiver(x<5?x+.44:x-.24,b);
     for(let k=0;k<6;k++){let m=X+rng(-9,9),n=Y+rng(-4,4);oval(m,n+1,3,1,'#297868');oval(m,n,3,1,pick(['#a9cf46','#71b051','#90bc3d']));if(k===2)rect(m-1,n-3,3,3,'#ffacc4')}
    }
   }
  }

}

const roadNeighbor=(x,y)=>['road','hall'].includes(kind(x,y))||!inTown(x,y)&&(x===1||y===1);
function drawPath(b,x,y){
 stamp(roadSprite(b.skin||0,roadMask(b.x,b.y)),x,y)
}
function makeChunk(cx,cy){
 const ox=cx*W,oy=cy*H,objects=[],cells=[];
 let owner=false;
 function push(s,x,y,d=y,b=null,flip=false,tag=''){if(owner)objects.push({s,x,y,d,b,flip,tag})}
 const c=sprite(W,H,0,0,()=>{
  C.translate(-ox,-oy);stamp(terrain,ox,oy);
  const a=(cx+cy)*8,b=(cy-cx)*8-8;
  if(season()!==3){
   for(let j=b-1;j<=b+17;j++)for(let i=a-1;i<=a+17;i++){
    const tint=i<-20?'#f2b4353b':i>21?'#fa819921':j<-20?'#094f631c':j>21?'#2783512b':'';
    if(tint)kite(...tile(i,j),36,18,tint)
   }
  }
  if(city.land)stampLand(ox,oy,a,b);
  else for(let strip of canals)if(strip>=a-3&&strip<=a+18){
   const start=b-2;

   rand=random(start*768+strip*73);
   water(strip-5,start)
  }
  for(let j=b-3;j<=b+19;j++)for(let i=a-3;i<=a+19;i++){
   let [x,y]=tile(i,j),b=at(i,j);
   if(x<ox-72||x>=ox+W+72||y<oy-42||y>=oy+H+42)continue;
   owner=x>=ox&&x<ox+W&&y>=oy&&y<oy+H;
   if(owner&&inTown(i,j))cells.push([i,j,x,y]);
   rand=random((i+37)*731231+(j+31)*277919);
   if(b){
    if(b.t==='road'){
     if(!river(i,j))drawPath(b,x,y);
     if(river(i,j)){
      if(city.land){push(bridgeDeck(b.skin||0,roadMask(i,j)),x,y,y-3,null,false,'bridge');continue}
      const far=river(i-1,j);
      push(roadBridge(b.skin||0,far,false),x,y,y-14);push(roadBridge(b.skin||0,far,true),x,y,y+12,null,false,'bridge')
     }else{
      const axis=kind(i,j-1)==='road'&&kind(i,j+1)==='road';
      const lateral=kind(i-1,j)==='road'&&kind(i+1,j)==='road';
      const gate=axis&&lateral;
      if(gate||axis&&Math.abs(j)%4===1||lateral&&Math.abs(i)%4===1||lateral&&i===4||!axis&&!lateral){
       const dx=gate?25:12,dy=gate?0:axis?6:-6;
       push(pole,x-dx,y-dy,y-dy+1,null,false,'pole');
       if(gate)push(pole,x+dx,y+dy,y+dy+1,null,true,'pole')
      }
     }
    }else if(b.t==='hall'){
     if(!i&&!j){oval(7,-14,64,28,'#5b402033');push(spriteFor(b),0,-18,2,b)}
    }else{
     oval(x+3,y+1,b.t==='garden'?25:30,12,'#46341031');
     let s=spriteFor(b);push(s,x,y,y,b)
    }
    continue
   }
   const outside=!inTown(i,j);
   if(outside&&(i===1||j===1))drawPath({x:i,y:j},x,y);
   const wall=fortType(i,j);
   if(wall){push(wall,x,y,y+1,null,false,'wall');continue}
   if(river(i,j))continue;
   const ground=landAt(i,j);
   if(ground===PEAK){
    if(owner){
     const m=landMap(city.land),idx=landIndex(i,j);
     const h=m.heights[idx],stamp=mix32(m.seed+idx);
     push(mountainSprite(h,stamp%8),x+(stamp%11-5),y,y,null,false,'mountain')
    }
    continue
   }
   if(!outside&&orderHere(i,j)?.goods===0)continue;
   if(outside&&(Math.abs(i-1)<=1||Math.abs(j-1)<=1)){
    if((i===0||j===0)&&(i+j)%5===0)push(pole,x,y,y+1,null,false,'pole');
    if(i!==1&&j!==1&&rand()<.48)push(pick(bushes),x,y,y,null,false,'bush');
    continue
   }
   let toss=rand(),border=Math.min(i,j)<LOW+2||Math.max(i,j)>HIGH-2;
   if(city.felled[key(i,j)]>city.month){
    oval(x,y+3,7,3,'#60391f');rect(x-5,y-3,10,6,'#834826');oval(x,y-3,6,3,'#db9e54');oval(x,y-3,3,1,'#ffdea2');continue
   }
   const grove=groveDensity(i,j,outside,ground,border);
   let count=toss<grove?outside?1:border?2:1:0;
   for(let k=0;k<count;k++){
    let id=pick(i<-21?[3,5,0,3]:j<-21?[4,4,2]:i>21?[1,1,0,1]:[0,2,2,4,0,0,2,1,1,1,3]);
    if(worldSeason===1&&id===1)id=2;
    if(worldSeason===2&&id!==4)id=pick([3,5,3]);
    if(worldSeason===3)id=pick([2,4,4]);
    if(!outside&&[[3,-2],[-2,3],[-2,-2],[-5,0],[2,-4]].some(([u,v])=>u===i&&v===j))id=season()===2?5:1;
    let u=x+rng(-12,10),v=y+rng(-6,6);
    oval(u+6,v+1,19,8,'#29543140');push(trees[id+6*rng(0,3)],u,v,v,null,false,'tree')
   }
   if(toss<grove+.25){
    let u=x+rng(-15,15),v=y+rng(-4,9);push(pick(bushes),u,v,v,null,false,'bush')
   }
   if(Math.abs(i)>19||Math.abs(j)>19){
    if(j<-20&&toss<.12){rock(x+9,y-3,1.9);rock(x-5,y,1.3)}
    if(i>22&&toss>.35&&toss<.65)for(let t=0;t<20;t++)rect(x+rng(-16,16),y+rng(-6,7),2,2,pick(['#fea249','#e47777','#ffdb72']))
   }
   if(rand()<.10){rock(x,y,rand()*.65+.55);rock(x-5,y+1,.4)}
  }
 },223);
 return {c,ox,oy,objects,cells}
}
function rebuild(){
 const stamp=landCode(city.land);
 if(!terrain||worldSeason!==season()||drawnLand!==stamp){drawnLand=stamp;terrainTile()}
 if(!boat){boat=makeBoat();pole=lanternPost()}
 const fresh=new Map();
 function mark(x,y){
  const [u,v]=tile(x,y);
  for(let i=Math.floor((u-80)/W);i<=Math.floor((u+80)/W);i++)
   for(let j=Math.floor((v-48)/H);j<=Math.floor((v+48)/H);j++)tileset.delete(key(i,j))
 }
 for(let [k,b] of Object.entries(city.cells)){
  const prev=oldCells.get(k),id=[b.t,b.lv,b.skin].join('-');
  fresh.set(k,{b,id});
  if(!prev||prev.b!==b||prev.id!==id)mark(b.x,b.y)
 }
 for(let [k,{b}] of oldCells)if(!fresh.has(k))mark(b.x,b.y);
 oldCells=fresh;viewKey='';groundChanged()
}
function visibleWorld(){
 const x0=Math.floor((-originX/scale-94)/W),x1=Math.floor(((width-originX)/scale+94)/W);
 const y0=Math.floor((-originY/scale-58)/H),y1=Math.floor(((height-originY)/scale+153)/H);
 const id=[x0,x1,y0,y1].join(':');
 if(id===viewKey)return;
 const list=[];
 for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++){
  const k=key(cx,cy);let t=tileset.get(k);
  if(!t)t=makeChunk(cx,cy);else tileset.delete(k);
  tileset.set(k,t);list.push(t)
 }
 while(tileset.size>Math.max(58,list.length+12))tileset.delete(tileset.keys().next().value);
 scenery=list.flatMap(t=>t.objects);visibleGrid=list.flatMap(t=>t.cells);
 visibleTiles=list;viewKey=id
}
function drawGround(){
 visibleWorld();
 for(const {c,ox,oy} of visibleTiles){
  const x=round(originX+ox*scale),y=round(originY+oy*scale);
  if(x>=width||y>=height)continue;
  const w=round(originX+(ox+W)*scale)-x,h=round(originY+(oy+H)*scale)-y;
  if(x+w>0&&y+h>0)view.drawImage(c,x,y,w,h)
 }
}
