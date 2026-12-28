// 存档只记录种子和四个参数。版本 1 的生成规则与旧城固定河道分开保存。
const landStyles=[
 ['秦川春晓',2,3,3,3],['烟波水乡',4,6,1,2],['太白群峰',1,2,5,3],
 ['终南林海',2,3,3,5],['沃野千里',1,1,1,1],['山湖交错',3,5,4,3]
];
const landLimits=[4,6,5,5],landFields=['河流','湖泊','山势','林密'];
const freshSeed=()=>Math.floor(Math.random()*0x100000000).toString(36).toUpperCase().padStart(7,'0');
function newLand(seed=freshSeed(),style=0){return {v:1,seed,params:landStyles[style].slice(1)}}
function landValid(l){
 return l===undefined||!!l&&l.v===1&&typeof l.seed==='string'&&/^[A-Za-z0-9_\u4e00-\u9fff-]{1,24}$/.test(l.seed)&&
  Array.isArray(l.params)&&l.params.length===4&&l.params.every((n,i)=>Number.isInteger(n)&&n>=1&&n<=landLimits[i])
}
const landCode=l=>l?l.seed+'~'+l.params.join(''):'旧城 · 三渠';
const landStyle=l=>l?landStyles.findIndex(row=>row.slice(1).every((n,i)=>l.params[i]===n)):-1;
const landName=l=>l?landStyles[landStyle(l)]?.[0]||'自定山河':'旧城三渠';
const mapsByLand=new WeakMap(),recentLands=new Map();
const PLAIN=0,FLOW=1,LAKE=2,PEAK=3,WOOD=4,FOOT=5;
const landWords=['平地','河流','湖泊','山峰','林地','山麓'];
const landInfo=['可在路边营建','水上可架桥，沿岸可建水磨和码头','湖岸渔场多收 8 石，画舫增收 16 文','点击山峰可开山取石，清理后变为山麓','伐木场多产 4 份木材，蜂场多产 2 份蜂蜜','铁矿场多产 4 份铁矿，药圃多产 3 份药草'];
const landIndex=(x,y)=>(y+63)*129+x+63;
function makeLand(l){
 const codes=new Uint8Array(129*129),heights=new Uint8Array(codes.length);
 let seed=1747;for(const ch of l.seed)seed=mix32(seed+ch.charCodeAt(0));
 const [streams,lakes,mountains,woods]=l.params;
 const unit=(k)=>mix32(seed+Math.imul(k,573307))/4294967296;
 const wave=(j,n)=>Math.sin(n*.116+unit(400+j)*6.28)*.64+Math.sin(n*.25+unit(450+j)*6.28)*.24+Math.sin(n*.056+unit(500+j)*6.28)*.8;
 const tracks=[],basins=[],points=[],counts=[0,0,0,0,0,0];
 const hash=(x,y)=>unit(7919*x+101*y+3309);
 const free=(x,y)=>Math.abs(x)>8||Math.abs(y)>8;
 const read=(x,y)=>x>=-63&&x<=65&&y>=-63&&y<=65?codes[landIndex(x,y)]:PLAIN;
 // 主河在官署旁留出两格古渡，此后河宽、河弯和支流交汇位置均随种子变化。
 for(let j=0;j<streams;j++){
  const path=[],cross=j===1||j===3;
  let lastRange=null;
  const base=[5.5,-24-unit(41)*13,-30-unit(42)*10,25+unit(43)*14][j];
  for(let n=-63;n<=65;n++){
   const bend=wave(j,n);
   const r=j===0?Math.min(1,Math.max(0,(Math.abs(n)-8)/19)):1;
   const center=j===0?5.5+r*(18+5*unit(45)+bend*9):base+bend*8;
   const radius=1.08+r*(.86+.54*Math.sin(n*.17+unit(500+j)*6.28)+.28*wave(6+j,n));
   let lo=Math.ceil(center-radius),hi=Math.floor(center+radius);
   if(lastRange){lo=Math.min(lo,lastRange[1]);hi=Math.max(hi,lastRange[0])}
   lastRange=[lo,hi];
   for(let q=lo;q<=hi;q++){
    const [x,y]=cross?[n,q]:[q,n];
    if(Math.abs(x)<=62&&Math.abs(y)<=62&&(!j||free(x,y))&&!(Math.abs(x-1)<=1&&Math.abs(y)>=58||Math.abs(y-1)<=1&&Math.abs(x)>=58))codes[landIndex(x,y)]=FLOW
   }
   path.push(cross?[n,center]:[center,n])
  }
  tracks.push(path)
 }
 // 每座湖占据一处独立盆地，椭圆边界叠加三道弯曲岸线。保留四条官道路基。
 const beds=[[-12,10],[33,-17],[-39,-35],[-31,36],[12,43],[44,30]];
 for(let j=0;j<lakes;j++){
  const [u,v]=beds[j],cx=u+Math.round((unit(66+j)-.5)*(j?15:4)),cy=v+Math.round((unit(80+j)-.5)*(j?12:4));
  const a=5+unit(112+j)*(j?7:3),b=4+unit(153+j)*(j?5:2);
  for(let y=cy-13;y<=cy+13;y++)for(let x=cx-17;x<=cx+17;x++){
   if(!inTown(x,y)||!free(x,y)||Math.abs(x-1)<2||Math.abs(y-1)<2)continue;
   const p=(x-cx)/a,q=(y-cy)/b;
   if(p*p+q*q<1+.15*wave(77+j,x*3+y)+.19*wave(90+j,y*4-x)+.1*hash(x,y))codes[landIndex(x,y)]=LAKE
  }
  basins.push([cx,cy,a,b])
 }
 const ridges=[[-10,-11],[16,-8],[-42,17],[18,20],[-22,-40],[42,-35],[-48,-12],[-16,43],[44,12],[6,-48],[-42,46],[43,44]];
 for(let j=0;j<2+2*mountains;j++){
  const [u,v]=ridges[j],cx=u+Math.floor(unit(200+j)*(j<2?3:12))-(j<2?1:6),cy=v+Math.floor(unit(240+j)*(j<2?3:12))-(j<2?1:6);
  const size=3.4+mountains*.5+unit(350+j)*2,dir=unit(278+j)>.5?1:-1;
  for(let k=-2;k<=2;k++){
   const xx=cx+k*3,yy=cy+dir*(k*2+Math.sin(k*1.8+unit(301+j)*6)*1.7);
   const r=size*(1-.17*Math.abs(k));
   for(let y=Math.floor(yy-r-2);y<=yy+r+2;y++)for(let x=Math.floor(xx-r-2);x<=xx+r+2;x++){
    if(!inTown(x,y)||!free(x,y)||Math.abs(x-1)<2||Math.abs(y-1)<2)continue;
    const i=landIndex(x,y),d=Math.hypot(x-xx,y-yy)/r;
    const h=1-d+.17*hash(x,y)+.13*wave(j,x*3+y*4);
    if(h<=0||read(x,y)===FLOW||read(x,y)===LAKE)continue;
    heights[i]=Math.max(heights[i],Math.min(100,Math.round(h*96)));
    codes[i]=heights[i]>29?PEAK:FOOT
   }
  }
 }
 for(let y=LOW;y<=HIGH;y++)for(let x=LOW;x<=HIGH;x++){
  const i=landIndex(x,y);
  if(!codes[i]&&free(x,y)&&wave(31,x+2*y)*.55+wave(33,y*2-x)*.6+hash(x,y)*.9>1.67-woods*.27)codes[i]=WOOD;
  const v=codes[i];counts[v]++;
  if(v&&(!points[v]||Math.abs(x)+Math.abs(y)<points[v][2]))points[v]=[x,y,Math.abs(x)+Math.abs(y)]
 }
 // 选湖心与主峰作为舆图跳转点。
 points[LAKE]=basins[0].slice(0,2);
 let high=0;
 for(let y=-18;y<=18;y++)for(let x=-18;x<=18;x++)if(heights[landIndex(x,y)]>high&&read(x,y)===PEAK){
  high=heights[landIndex(x,y)];points[PEAK]=[x,y]
 }
 return {seed,read,heights,counts,points,tracks,basins}
}
function landMap(l){
 if(!mapsByLand.has(l)){
  const token=landCode(l);
  if(!recentLands.has(token)){
   if(recentLands.size>=5)recentLands.delete(recentLands.keys().next().value);
   recentLands.set(token,makeLand(l))
  }
  mapsByLand.set(l,recentLands.get(token))
 }
 return mapsByLand.get(l)
}
function landAt(x,y,l=city.land){
 return l?(l.dug?.[key(x,y)]===1?FOOT:landMap(l).read(x,y)):canals.some(c=>x===c||x===c+1)?FLOW:PLAIN
}
function river(x,y,l=city.land){const v=landAt(x,y,l);return v===FLOW||v===LAKE}
function riverbank(x,y,l=city.land){return !river(x,y,l)&&around.some(([a,b])=>river(x+a,y+b,l))}
function fitsLand(b,l){
 const v=l?landAt(b.x,b.y,l):canals.some(c=>c===b.x||c+1===b.x)?FLOW:PLAIN;
 if(v===PEAK||((v===FLOW||v===LAKE)&&b.t!=='road'))return false;
 return !shore(b.t)||(l?riverbank(b.x,b.y,l):canals.some(c=>b.x===c-1||b.x===c+2))
}
function bankName(x,y){return around.some(([a,b])=>landAt(x+a,y+b)===LAKE)?'湖岸':'河岸'}
function plotName(x,y){
 const v=landAt(x,y);
 return landWords[v]+(v!==PEAK&&riverbank(x,y)?' · '+bankName(x,y):'')
}
function landYield(b,r){
 if(!city.land)return;
 const {t,x,y}=b,v=landAt(x,y);
 let extra='';
 if(v===FOOT){
  if(t==='mine'){r.raw+=4;extra='山麓铁矿 +4'}
  if(t==='herb'){r.raw+=3;extra='山麓药草 +3'}
 }else if(v===WOOD){
  if(t==='lumber'){r.raw+=4;extra='林地木材 +4'}
  if(t==='apiary'){r.raw+=2;extra='林地蜂蜜 +2'}
 }
 if(shore(t)&&bankName(x,y)==='湖岸'){
  if(t==='fish'){r.rice+=8;extra='湖鱼 +8 石'}
  if(t==='painter'){r.coin+=16;extra='湖景 +16 文'}
 }
 if(extra){r.landBoost=extra;r.bonus=[r.bonus,extra].filter(Boolean).join(' · ')}
}
