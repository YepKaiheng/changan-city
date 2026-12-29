// 城市边界与四座城门，坐标指向门内最后一格道路
const LOW=-59,HIGH=61,canals=[-33,5,39];
const region=(x,y)=>x<-20?1:x>21?2:y<-20?3:y>21?4:0;
const regionNames=['皇城平原','西陲矿岭','东郊花甸','北山林场','南泽水乡'];
const gates=[['明德门',1,HIGH],['开远门',LOW,1],['春明门',HIGH,1],['玄武门',1,LOW]];
const categories=[
 ['民生',['home','field','well','garden','clinic','manor']],
 ['农工',['mill','mulberry','weaver','pit','kiln','warehouse']],
 ['商贸',['market','tea','inn','bazaar','wharf','post']],
 ['文教',['school','opera','tower','park','watch','arch']]
];
categories.forEach(([,items],i)=>items.push(...Object.keys(additions[i])));
categories[1][1].push('quarry');
categories.push(['景观',Object.keys(landscapes)]);
const extraTypes={
 ...newTypes,
 clinic:['医馆',220,10,0,'照料三格内的所有住宅。每覆盖 3 户，迁入上限增加 1 人。每月开销 10 文。'],
 manor:['宅院',420,12,1,'容纳 22 人。附近有水井或桃园再多住 4 人，附近有医馆再多住 6 人。每月开销 8 文。'],
 mulberry:['桑园',120,3,0,'养蚕制丝，每月产 4 份生丝。两格内若有水井，额外收获 2 份。'],
 weaver:['织坊',260,9,0,'每月最多织 2 匹绢，每匹消耗 3 份生丝。两格内有桑园，产量上限增加 1 匹。'],
 pit:['陶土场',130,3,0,'每月开采 5 份陶土。建在河岸时，每月额外得到 3 份。'],
 kiln:['瓷窑',280,9,0,'每月最多烧制 2 件瓷器，每件消耗 4 份陶土。两格内有陶土场，上限增加 1 件。'],
 warehouse:['货栈',180,6,0,'17 种货物每种增加 60 格库容。若拆除后超出上限，已入库的货物仍会保留。每月开销 5 文。'],
 bazaar:['商行',360,14,0,'每月自动售出最多 1 匹绢和 1 件瓷器，分别获 65 文和 80 文。可在工坊中切换为囤货。'],
 wharf:['码头',320,11,1,'只可建在河岸。每月收入 32 文，所有商行自动售货单价提高 25%，多个码头不叠加。'],
 post:['驿站',240,8,0,'每连通一座城门，每月可得 18 文。接通开远门并建驿站后，商队会承接丝路货单。'],
 park:['曲池',200,17,0,'游园赏荷。两格内有茶肆或客栈，增加 9 点繁荣。每月开销 5 文。'],
 watch:['望楼',280,12,1,'守护三格内的所有住宅。每覆盖一户，额外增加 2 点繁荣。相同住户只计一次，每月开销 8 文。'],
 arch:['坊门',150,9,0,'两格内每有一座集市或茶肆，增加 4 点繁荣，最多计 4 座。']
};
const skins=['原貌','朱砂','青瓷','鎏金','绛雪','竹影'];
const products=resources;
const sectors=['农桑','制器','商贸'];
// 每座建筑的行业和用工数。住宅、官营服务设施不占作坊的劳力。
const jobs={
 ...extraJobs,
 field:[0,2],mill:[0,3],mulberry:[0,2],pit:[1,2],weaver:[1,3],kiln:[1,3],
 market:[2,2],tea:[2,2],inn:[2,3],opera:[2,3],bazaar:[2,2],wharf:[2,3],post:[2,2]
};
const shore=t=>['mill','wharf','painter','fish'].includes(t);
const hasSkin=t=>t!=='road'&&t!=='remove';
// 公共岗位只从行业招工后的余力中招募，每个岗位都有建筑、居民与通勤路线。
const serviceJobs={
 clinic:['医师',8],watch:['巡卒',8],school:['塾师',5],academy:['博士',12],fire:['武候',8],
 soup:['粥棚帮厨',4],granary:['仓吏',8],warehouse:['库吏',8],well:['井工',3],
 library:['校书郎',6],park:['园丁',5],garden:['花匠',2],tower:['修缮匠',4],grand:['宫卫',48],
 arch:['门吏',3],observatory:['司历',6],shrine:['守祠人',3],drum:['更夫',3],gallery:['画师',4],
 home:['坊丁',2],cabin:['坊丁',1],manor:['宅院管事',4],terrace:['坊丁',3],court:['坊丁',4]
};
function publicRoster(active,free,labor){
 const posts=new Map();
 if(city.quest<3)return {posts,crew:0};
 const sites=active.filter(b=>serviceJobs[b.t]&&!b.closed);
 // 轮流补齐各处当值人员，保留机动劳力。工坊扩产时会自动释放这些岗位。
 const limit=Math.min(free-Math.ceil(labor*.14),Math.floor((city.pop-72)*.42));
 let crew=0;
 for(let shift=0;crew<limit;shift++){
  const prev=crew;
  for(const b of sites){
   if(serviceJobs[b.t][1]<=shift)continue;
   posts.set(key(b.x,b.y),shift+1);
   if(++crew>=limit)break
  }
  if(crew===prev)break
 }
 return {posts,crew}
}
function aidBonus(){return Math.min(12,Math.floor(city.finance.aid/5000))}
function reservePlan(s,coin,rice){
 // 同时保护年初存量和城务储备，防止更新旧档或切换政策后追扣积蓄。
 const f=city.finance,generous=f.mode===2,enabled=city.quest>=4&&f.mode>0;
 const cash=Math.max(8000,Math.ceil((s.upkeep*12+city.pop*10+6000)*(generous?.65:1)));
 const grain=Math.max(900,s.food*(generous?6:10)+900+1000*(s.counts.granary||0));
 const share=(v,start,floor)=>enabled?Math.floor(Math.max(0,v-Math.max(floor,start))*(generous?1:.9)):0;
 const sent=share(coin,f.coin,cash),sacks=share(rice,f.rice,grain);
 return {cash,grain,sent,sacks}
}
function initBudget(s){
 s.finance??={coin:s.coin+(s.life?.levy||0),rice:s.rice,pay:0,mode:1,aid:0};
 if(s.life){
  s.life.priority=0;
  if(s.life.event)s.life.event.id=0
 }
}
function budgetValid(s){
 const f=s.finance,r=s.life?.last;
 return (!r||[r.pay??0,r.sent??0,r.sacks??0].every(n=>Number.isSafeInteger(n)&&n>=0)&&(r.pay??0)<=r.tax)&&
  (f===undefined||!!f&&[0,1,2].includes(f.mode)&&[f.coin,f.rice,f.pay,f.aid].every(n=>Number.isSafeInteger(n)&&n>=0)&&f.pay<=(s.life?.levy||0))
}
function modernize(s){
 initBudget(s);
 s.sunTime??=legacySunTime(s);
 if(!s.wide){
  // Extend only axes that already reached a former gate. Never replace a player's construction.
  for(let [x,y,dx,dy] of [[-16,1,-1,0],[18,1,1,0],[1,18,0,1],[1,-16,0,-1]]){
   if(s.cells[x+','+y]?.t!=='road')continue;
   for(let i=x+dx,j=y+dy;i>=LOW&&i<=HIGH&&j>=LOW&&j<=HIGH;i+=dx,j+=dy){
    if(!s.cells[i+','+j])s.cells[i+','+j]={t:'road',x:i,y:j,lv:1}
   }
  }
  s.wide=true
 }
 const starter=!s.stock||s.stock.length<17;
 s.stock=resources.map((_,i)=>s.stock?.[i]??0);
 if(starter){s.stock[TIMBER]=Math.max(s.stock[TIMBER],30);s.stock[STONE]=24}
 s.felled??={};s.sites??=[];s.received??=[0,0];
 s.works??=[];s.policy??=1;s.bricksFirst??=false;s.furnitureFirst??=false;
 s.priority??=0;s.hoard??=false;s.silkOrders??=0;s.lastSilk??=-1;s.brush??=0;
 s.keepRetail??=s.hoard;
 s.nextFestival??=s.festival?s.month+s.festival+3:0;
 s.renewal??=0;s.wishCount??=0;
 s.paving??=0;s.found??=[];s.unreadViews??=false;
 return s
}
function extensionValid(s){
 if(!budgetValid(s))return false;
 if(s.received!==undefined&&(!Array.isArray(s.received)||s.received.length!==2||!s.received.every(n=>Number.isSafeInteger(n)&&n>=0)))return false;
 if(![s.renewal??0,s.wishCount??0,s.nextFestival??0].every(n=>Number.isSafeInteger(n)&&n>=0)||(s.renewal??0)>8||(s.nextFestival??0)>s.month+6)return false;
 return [s.keepRetail,s.bricksFirst,s.furnitureFirst,s.wide,s.unreadViews].every(v=>v===undefined||typeof v==='boolean')&&
 validRoad(s.paving??0)&&(s.found===undefined||Array.isArray(s.found)&&new Set(s.found).size===s.found.length&&s.found.every(i=>Number.isInteger(i)&&!!wonders[i]))&&
 (s.stock===undefined||Array.isArray(s.stock)&&[4,16,resources.length].includes(s.stock.length)&&s.stock.every(n=>Number.isSafeInteger(n)&&n>=0))&&
 [0,1,2].includes(s.priority??0)&&skins[s.brush??0]!==undefined&&Number.isInteger(s.brush??0)&&[0,1,2].includes(s.policy??1)&&
 (s.works===undefined||Array.isArray(s.works)&&new Set(s.works).size===s.works.length&&s.works.every(n=>[0,1,2,3,4].includes(n)))&&typeof (s.hoard??false)==='boolean'&&
 Number.isSafeInteger(s.silkOrders??0)&&(s.silkOrders??0)>=0&&Number.isSafeInteger(s.lastSilk??-1)
}
function allocate(active,live){
 const labor=workforce(),demand=[0,0,0],staff=[0,0,0],idle=new Set(),closed=new Set();
 let free=labor;
 for(let j=0;j<3;j++){
  const sector=(j+city.priority)%3;
  for(let b of active){
   const job=jobs[b.t];if(!job||job[0]!==sector)continue;
   if(b.closed){closed.add(key(b.x,b.y));continue}
   const need=job[1];demand[sector]+=need;
   if(need<=free){free-=need;staff[sector]+=need}
   else idle.add(key(b.x,b.y))
  }
 }
 const links=gates.map(([,x,y])=>kind(x,y)==='road'&&live.has(key(x,y)));
 const services=publicRoster(active,free,labor);
 return {labor,free:free-services.crew,services,staff,demand,idle,closed,links,gateCount:links.filter(Boolean).length}
}
function silkOrder(){
 const [silk,china,price]=[[4,2,1000],[3,4,1200],[6,3,1480],[4,5,1600]][season()];
 let reason=city.lastSilk===Math.floor(city.month/3)?'本季已交付':!stats.links[1]?'请接通开远门':!count('post')?'需要营业中的驿站':city.stock[2]<silk||city.stock[3]<china?'绢帛或瓷器不足':'';
 return {silk,china,price,reason}
}
function serviceRange(x,y,radius=3){
 const near=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y))<=radius;
 const services=stats.active.filter(b=>(radius===2?b.t==='bath'||b.t==='fire':b.t===mode)&&b!==relocate);
 return stats.active.filter(b=>isHome(b.t)&&near({x,y},b))
  .map(b=>({b,added:!services.some(q=>near(q,b))}))
}
