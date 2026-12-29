'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const key=(x,y)=>x+','+y, around=[[0,-1],[1,0],[0,1],[-1,0]];
const num=n=>Math.abs(n)>=10000?(n/10000).toFixed(1)+'万':Math.round(n).toLocaleString('en-US'), signed=n=>(n>0?'+':'')+num(n);
const inTown=(x,y)=>x>=LOW&&y>=LOW&&x<=HIGH&&y<=HIGH;
const data={
 ...extraTypes,
 ...landscapes,
 road:['道路',10,0,0,'点击挑选路面与纹饰。拖动连续铺路，陆地每格 10 文，水上每格 45 文。旧路可免费换装。'],
 home:['民居',80,2,0,'容纳 10 人，按户入住。附近有水井或桃园可多住 4 人。'],
 field:['麦田',100,2,0,'每月收获 18 石。两格内有水井或水磨，额外收获 8 石。'],
 market:['集市',160,6,0,'每月收入 25 文。两格内每间民居增加 6 文，最多计 4 间。'],
 tea:['茶肆',180,8,0,'每月收入 18 文。两格内有集市，额外收入 25 文。'],
 well:['水井',60,3,0,'为两格内的民居和麦田供水。多个水井效果不叠加。'],
 garden:['桃园',90,10,0,'两格内的民居增加 4 个床位，和水井共用此加成。'],
 school:['学堂',250,15,1,'每座学堂让全城每月多迁入 1 人。每月开销 6 文。'],
 inn:['客栈',300,12,1,'每月收入 42 文。两格内若有茶肆，额外收入 30 文。'],
 mill:['水磨',240,8,1,'建在河岸上。每月产粮 32 石，并提高两格内麦田的产量。'],
 opera:['戏楼',360,25,2,'每月收入 35 文。两格内若有客栈，额外增加 15 点繁荣。'],
 tower:['佛塔',500,38,2,'每月开销 12 文。两格内若有桃园，额外增加 20 点繁荣。'],
 hall:['长安官署',0,10,0,'全城道路的起点。每月获得 30 文俸禄、8 石官粮。点击城务可查看每月收支。'],
 remove:['拆除',0,0,0,'点击建筑或道路，拆除后返还已投入铜钱的一半。']
};
const builtTypes=Object.keys(data).filter(k=>!['remove','hall'].includes(k));
const label=t=>data[t][0],fee=(t,x,y)=>t==='road'&&river(x,y)?45:data[t][1];
const at=(x,y)=>city.cells[key(x,y)],kind=(x,y)=>at(x,y)?.t;
const months=['正月','二月','三月','四月','五月','六月','七月','八月','九月','十月','冬月','腊月'];
function chinese(n){
 const d='零一二三四五六七八九';
 return n>99?String(n):n<10?d[n]:(n>=20?d[Math.floor(n/10)]:'')+'十'+(n%10?d[n%10]:'');
}
const dateText=()=> '开元'+(city.month<12?'元':chinese(1+Math.floor(city.month/12)))+'年';
const season=()=>Math.floor(city.month%12/3);
const seasonName=()=>['春','夏','秋','冬'][season()];
const monthText=()=>dateText()+' · '+months[city.month%12];
const seedCell=(t,x,y,lv=1)=>({t,x,y,lv});
function newCity(land=newLand()){
 const cells={},put=(...a)=>{let b=seedCell(...a);cells[key(b.x,b.y)]=b};
 for(let x=LOW;x<=8;x++)put('road',x,1);
 for(let y=-8;y<=7;y++)put('road',1,y);
 for(let y=-5;y<=4;y++)put('road',-3,y);
 for(let x=-5;x<=3;x++)put('road',x,-3);
 for(let x=-5;x<=1;x++)put('road',x,4);
 for(let x=-1;x<=0;x++)for(let y=-1;y<=0;y++)put('hall',x,y);
 for(let a of [
 ['home',-4,0],['home',-2,-4],['home',0,3],['home',2,-2],
 ['tea',-2,2],['tower',-4,2],['garden',-4,3],['garden',-2,0],
 ['well',0,2],['market',2,0],['field',3,2],['field',4,2],
 ['market',-4,-2],['field',-5,-4],['inn',0,-4]
 ])put(...a);
 return modernize({v:1,land,gradual:true,tutor:newGuide(),cells,month:2,part:0,coin:1280,rice:360,pop:32,quest:0,orders:0,lastOrder:-1,festival:0,
  logs:[['三月','春风入长安，沿街修建两座民居，迎接新住户。']]});
}
const SAVE='changan-v1-town', PREFS='changan-v1-settings', DURATION=20;
// 从寅时四点换班算起。天亮和日落各 18 秒，白昼 132 秒，深夜共 12 秒。
// 归家路上保留 6 秒，等居民都到家后再加快后半夜的时钟。
const sunCycle=180;
const sunTimes=[0,1,19,151,169,175,sunCycle];
const sunHours=[4,5,7.5,17,21,23,28];
function convertSunTime(value,from,to){
 let i=1;
 while(i<from.length-1&&value>from[i])i++;
 return to[i-1]+(value-from[i-1])*(to[i]-to[i-1])/(from[i]-from[i-1])
}
function legacySunTime(s){
 // 旧城把时辰绑在结算月上，升级时保留原有时辰和当天的出行安排。
 const h=(((s.month+1)%3)*8+s.part*8/DURATION+7.5)%24;
 const day=Math.floor((s.month+1+s.part/DURATION+3.5/8)/3);
 return day*sunCycle+convertSunTime(h<4?h+24:h,sunHours,sunTimes)
}
const townHour=()=>convertSunTime(city.sunTime%sunCycle,sunTimes,sunHours)%24;
const townDay=()=>Math.floor(city.sunTime/sunCycle);
function tickCity(dt,rate){
 const prevDay=townDay();
 city.sunTime+=dt*Math.min(1,rate);
 if(townDay()!==prevDay&&typeof syncRoutines==='function')settleDay();
 city.part+=dt*rate;
 if(city.part>=DURATION){city.part-=DURATION;advance()}
 tickSites(dt*rate)
}
let writable=true;
function loadFile(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
const BACKUP=SAVE+'-before-replace';
function backupTown(){
 try{localStorage.setItem(BACKUP,JSON.stringify(city));return true}catch{return false}
}
function endRecord(){
 let eldest=null;
 for(const h of register.inside)for(const id of members(h)){
  const age=yearsOld(bioOf(id));
  if(!eldest||age>eldest.age)eldest={id,age}
 }
 return {month:city.month,pop:city.pop,families:register.inside.length,rich:stats.rich,
  buildings:Object.values(city.cells).filter(b=>b.t!=='road'&&b.t!=='hall').length,views:city.found.length,
  works:city.works.length,elder:eldest?resident(eldest.id).name:'',age:eldest?.age||0}
}
function valid(s){
 if(!s||s.v!==1||!landValid(s.land)||!workValid(s)||typeof s.cells!=='object'||!s.cells||!Array.isArray(s.logs)||!civicValid(s))return false;
 if(s.ending!==undefined){
  const r=s.ending;
  if(!r||s.quest!==12||typeof r.elder!=='string'||r.elder.length>40||r.month>s.month||
   ![r.month,r.pop,r.families,r.rich,r.buildings,r.views,r.works,r.age].every(n=>Number.isSafeInteger(n)&&n>=0))return false
 }
 if(s.fairLimit!==undefined&&(!s.festival||!Number.isSafeInteger(s.fairLimit)||s.fairLimit<0))return false;
 if(s.festival!==undefined&&![0,1,2,3].includes(s.festival))return false;
 if(s.sunTime!==undefined&&(!Number.isFinite(s.sunTime)||s.sunTime<0||s.sunTime>Number.MAX_SAFE_INTEGER))return false;
 if(!['coin','rice','month','pop','quest','orders','lastOrder'].every(n=>Number.isSafeInteger(s[n])&&s[n]>=(n==='lastOrder'?-1:0))||!Number.isFinite(s.part)||!(s.part>=0&&s.part<DURATION)||s.quest>12||!extensionValid(s)||!guideValid(s))return false;
 if(!s.logs.every(l=>Array.isArray(l)&&l.length===2&&l.every(x=>typeof x==='string')))return false;
 for(let [k,b] of Object.entries(s.cells)){
  if(!b||!Number.isInteger(b.x)||!Number.isInteger(b.y)||!inTown(b.x,b.y)||key(b.x,b.y)!==k||![1,2,3].includes(b.lv))return false;
  if(!builtTypes.includes(b.t)&&b.t!=='hall'||!fitsLand(b,s.land))return false;
  if(!(b.t==='road'?validRoad(b.skin??0):[0,1,2,3,4,5].includes(b.skin??0))||typeof(b.closed??false)!=='boolean')return false;
  if(b.t==='hall'&&!(b.x>=-1&&b.x<=0&&b.y>=-1&&b.y<=0))return false;
 }
 return siteValid(s)&&['-1,-1','0,-1','-1,0','0,0'].every(k=>s.cells[k]?.t==='hall');
}
let saved=loadFile(SAVE),city=valid(saved)?modernize(saved):newCity();
let prefs={sound:false,grid:false,...loadFile(PREFS)};
function save(){
 try{ localStorage.setItem(SAVE,JSON.stringify(city));localStorage.setItem(PREFS,JSON.stringify(prefs));writable=true }
 catch{ writable=false }
}
function log(msg){city.logs.unshift([monthText(),msg]);city.logs=city.logs.slice(0,40)}
let stats;
function calculate(plan=null){
 // Flood-fill from all four squares of the prefecture. Only connected roads conduct traffic.
 const live=new Set(), roads=[], list=Object.values(city.cells), counts={};
 // 空地预览只在本次结算加入候选建筑，路网和真实存档保持原样。
 const funds=plan?city.coin-fee(plan.t,plan.x,plan.y):city.coin;
 const neighbor=plan?(x,y)=>x===plan.x&&y===plan.y?plan:at(x,y):at;
 if(plan)list.push(plan);
 for(let b of list)if(b.t==='hall'){roads.push(b); live.add(key(b.x,b.y))}
 for(let b of roads)for(let [dx,dy] of around){
  const c=at(b.x+dx,b.y+dy), k=key(b.x+dx,b.y+dy);
  if(c&&c.t==='road'&&!live.has(k)){live.add(k);roads.push(c)}
 }
 let active=[],off=0;
 for(let b of list){
  if(b.t==='hall'||b.t==='road')continue;
  if(scenic(b.t)||around.some(([dx,dy])=>kind(b.x+dx,b.y+dy)==='road'&&live.has(key(b.x+dx,b.y+dy)))){
   active.push(b)
  }else off++;
 }
 for(let b of active)live.add(key(b.x,b.y));
 const labor=allocate(active,live),connected=active;
 active=active.filter(b=>!labor.idle.has(key(b.x,b.y))&&!labor.closed.has(key(b.x,b.y)));
 for(let b of active)counts[b.t]=(counts[b.t]||0)+1;
 let healthy=0,protectedHomes=0,homes=0,amenities=0,feeding=0;
 const yields={};
 let cap=0,rich=10,trade=0,grain=8,upkeep=0,migration=3,upgrades=0;
 for(let b of active){
  const {t,x,y,lv}=b,k=key(x,y), near={};
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
   const q=neighbor(x+i,y+j);if(!q||q===b||!live.has(key(q.x,q.y))||labor.idle.has(key(q.x,q.y))||labor.closed.has(key(q.x,q.y)))continue;
   if(Math.max(Math.abs(i),Math.abs(j))<=2||q.t==='clinic'||q.t==='watch')near[q.t]=(near[q.t]||0)+1
  }
  const r=yields[k]={coin:0,rice:0,beds:0,rich:data[t][2]+(lv-1)*4,bonus:''};
  switch(t){
   case 'home':case 'manor':{
    r.beds=(t==='home'?10:22)+6*(lv-1);
    if(t==='manor')r.coin=-8;
    const tips=[];
    if(near.well||near.garden){r.beds+=4;tips.push('宜居 +4 人')}
    if(near.clinic){if(t==='manor')r.beds+=6;tips.push(t==='manor'?'医馆 +6 人':'有医馆')}
    if(near.watch){r.rich+=2;tips.push('巡守 +2 繁荣')}
    r.bonus=tips.join(' · ');break
   }
   case 'clinic':r.coin=-10;break;
   case 'watch':r.coin=-8;break;
   case 'park':r.coin=-5;if(near.tea||near.inn){r.rich+=9;r.bonus='游园 +9 繁荣'}break;
   case 'arch':{const n=Math.min(4,(near.market||0)+(near.tea||0))*4;r.rich+=n;if(n)r.bonus='市井 +'+n+' 繁荣';break}
   case 'mulberry':r.raw=near.well?6:4;if(near.well)r.bonus='灌溉 +2 生丝';break;
   case 'pit':r.raw=riverbank(x,y)?8:5;if(r.raw===8)r.bonus='临河 +3 陶土';break;
   case 'weaver':r.limit=near.mulberry?3:2;if(near.mulberry)r.bonus='桑织联营 · 产能 +1';break;
   case 'kiln':r.limit=near.pit?3:2;if(near.pit)r.bonus='就地取材 · 产能 +1';break;
   case 'warehouse':r.coin=-5;break;
   case 'wharf':r.coin=32;break;
   case 'post':r.coin=labor.gateCount*18;r.bonus='通达 '+labor.gateCount+' 座城门';break;
   case 'field': r.rice=18+12*(lv-1);if(near.well||near.mill){r.rice+=8;r.bonus='灌溉 +8 石'}break;
   case 'market':r.coin=25+16*(lv-1);if(near.home){let v=6*Math.min(4,near.home);r.coin+=v;r.bonus='街坊 +'+v+' 文'}break;
   case 'tea':r.coin=18+16*(lv-1);if(near.market){r.coin+=25;r.bonus='茶市 +25 文'}break;
   case 'school':migration+=lv;r.coin=-6*lv;break;
   case 'inn':r.coin=42+24*(lv-1);if(near.tea){r.coin+=30;r.bonus='待客 +30 文'}break;
   case 'mill':r.rice=32+16*(lv-1);break;
   case 'opera':r.coin=35+20*(lv-1);if(near.inn){r.rich+=15;r.bonus='宾客 +15 繁荣'}break;
   case 'tower':r.coin=-12;if(near.garden){r.rich+=20;r.bonus='禅境 +20 繁荣'}break;
  }
  if(newTypes[t]){r.gates=labor.gateCount;expandYield(b,r,near,funds)}
  landYield(b,r);
  if(isHome(t)){
   homes++;
   if(near.clinic)healthy++;
   if(near.watch){protectedHomes++;if(t!=='home'&&t!=='manor')r.rich+=2}
   if(near.bath||near.fire)amenities++
  }
  feeding+=r.use||0;
  upgrades+=lv-1;cap+=r.beds;grain+=r.rice;rich+=r.rich;
  if(r.coin>0)trade+=r.coin;else upkeep-=r.coin;
 }
 const supply=makeSupply(active,yields,counts,plan);
 const views=findWonders(active,yields,live,neighbor),extra=views.total;
 trade+=supply.exports+supply.retail+extra.coin;
 rich+=extra.rich;grain+=extra.grain;migration+=extra.migration;
 const report=cityReport({crew:labor.services.crew,homes,amenities,counts,healthy,protectedHomes,grain,trade,feeding,wonderMood:extra.mood});
 const {tax,food,mood,harvest,business}=report;
 migration=Math.max(1,migration+Math.floor(healthy/3)+report.shift+report.extra+(city.festival?4:0));
 if(builtProject(1))rich+=45;
 const fair=city.festival?Math.min(city.fairLimit??Infinity,Math.floor(business*.5)):0;
 const freight=city.quest>=3?Math.floor(Math.max(0,business-upkeep-200)*.2):0;
 upkeep+=freight;
 const income=30+business+fair-upkeep,netTax=tax-report.pay;
 return {counts,views,live,roads:roads.slice(4),active,connected,off,yields,upgrades,tax,netTax,freight,food,trade:business,fair,upkeep,cap,rich,grain:harvest,income,net:harvest-food,migration,...labor,supply,healthy,protectedHomes,mood,report,hasGrand:list.some(b=>b.t==='grand')};
}
const count=t=>stats.counts[t]||0;
function goals(){
 return [
  ['安居长安',300,[['建造民居',count('home'),6],['城中人口',city.pop,50]]],
  ['五谷丰登',450,[['每月产粮',stats.grain,105],['升级次数',stats.upgrades,3]]],
  ['东西两市',650,[['开设集市',count('market'),4],['商队订单',city.orders,2],['含税月收',stats.income+stats.netTax,450]]],
  ['诗书满城',900,[['开设学堂',count('school'),3],['城中人口',city.pop,120],['繁荣度',stats.rich,270]]],
  ['万国来朝',1500,[['城中人口',city.pop,200],['繁荣度',stats.rich,500],['商队订单',city.orders,4]]],
  ['丝路通商',2000,[['经营码头',count('wharf'),1],['丝路货单',city.silkOrders,2],['商行售货',stats.supply.exports,160]]],
  ['四门通衢',3500,[['连通城门',stats.gateCount,4],['医馆覆盖',stats.healthy,12],['巡守住户',stats.protectedHomes,12]]],...longGoals()
 ];
}
const done=q=>q[2].every(([,n,max])=>n>=max);
const order=()=>[
 ['西域商队','春日启程，驼队需备足干粮。',100,360,30],
 ['曲江游宴','游人如织，酒楼急收新麦。',140,530,45],
 ['秋收粮船','粮船即将东行，船家出价收粮。',180,720,60],
 ['冬至粥棚','街坊合办粥棚，官府贴补粮钱。',120,480,35]
][season()];
const orderReady=()=>city.lastOrder!==Math.floor(city.month/3);
const canTrade=()=>orderReady()&&city.rice>=order()[2]&&city.pop>=order()[4];
function advance(){
 const hungry=city.rice+stats.net<0;
 city.stock=stats.supply.stock.slice();city.received=[0,0];
 city.coin=Math.max(0,city.coin+stats.income);
 city.rice=Math.max(0,city.rice+stats.net);
 civicMonth(hungry);refresh();save();
}
function problem(t,x,y,move=null){
 if(!inTown(x,y))return '请在城墙内营建';
 if(orderHere(x,y))return '此处已有工单，请点工地查看';
 if(t==='remove'){
  if(!at(x,y))return '这里没有建筑';
  return kind(x,y)==='hall'?'官署不可拆除':'';
 }
 if(at(x,y))return '此地已有建筑';
 if(landAt(x,y)===PEAK)return '山峰不可营建，请沿山麓绕行';
 if(river(x,y)&&t!=='road')return '水面只能架桥';
 if(shore(t)&&!riverbank(x,y))return label(t)+'需紧邻河岸或湖岸';
 if(t!=='road'&&!linked(t,x,y))return '请先铺路，选紧邻通往官署街道的亮格';
 if(!move&&t==='grand'&&(!builtProject(4)||stats.hasGrand||city.sites.some(j=>j.t==='grand')))return '完成宫城营造后限建一座大明宫';
 if(!move&&city.quest<requirement(t))return '请先完成营建目标';
 if(!move&&city.coin<fee(t,x,y))return '铜钱不足';
 return '';
}
function linked(t,x,y){
 return scenic(t)||around.some(([a,b])=>stats.live.has(key(x+a,y+b))&&(kind(x+a,y+b)==='road'||t==='road'&&kind(x+a,y+b)==='hall'));
}
const upgradeFee=b=>Math.round(data[b.t][1]*(b.lv===1?1.25:1.8));
function refund(b){
 let amt=fee(b.t,b.x,b.y);
 for(let i=1;i<b.lv;i++)amt+=upgradeFee({...b,lv:i});
 return Math.floor(amt/2);
}
stats=calculate();initHouseholds();
