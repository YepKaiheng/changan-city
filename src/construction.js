// 工单保存在城池中。路线以门牌号存放，路程可精确恢复到两格之间。
const pointOf=n=>({x:(n-1)%121+LOW,y:Math.floor((n-1)/121)+LOW});
let indexedSites,plotIndex=new Map();
function orderHere(x,y){
 if(indexedSites!==city.sites||plotIndex.size!==city.sites.length){
  indexedSites=city.sites;plotIndex=new Map(city.sites.map(j=>[doorOf(j),j]))
 }
 return inTown(x,y)?plotIndex.get(doorAt(x,y)):undefined
}
const incoming=n=>city.sites.reduce((s,j)=>s+(j.goods===n?j.qty:0),0);
const inShift=()=>townHour()>=5&&townHour()<21;
const crewTasks=new Map();
let lastDispatch=null,lastShift=false;
function jobName(j){return j.goods?(j.goods===TIMBER?'伐木':j.mill?'采石':'开山'):(j.lv?'升级':'新建')+label(j.t)}
function jobRole(j){
 return j.phase!=='work'?'车夫':j.goods===TIMBER?'伐木工':j.goods===STONE?'石匠':'营造工'
}
function buildTime(j){
 if(j.goods)return j.goods===STONE?5:3.6;
 if(scenic(j.t)||j.t==='field')return 3.5;
 return j.t==='grand'?30:5+Math.min(10,data[j.t][1]/75)+j.lv*1.8
}
function workStage(j){
 if(j.goods)return j.goods===TIMBER?'挥斧伐木':'凿岩取石';
 const p=j.done/buildTime(j);
 return p<.3?'夯实地基':p<.7?'立柱架梁':'铺瓦收尾'
}
const routeEnd=j=>j.path.length>0&&j.pos>=j.path.length-1;
function jobState(j){
 if(j.phase==='wait')return '等料 · '+buildNeeds(j.t,j.lv).why;
 if(!inShift())return '夜间歇工';
 if(j.blocked)return '道路不通';
 if(!j.who)return '等候人手';
 if(j.phase==='work')return routeEnd(j)?workStage(j):'赶往'+(j.goods?'采场':'工地');
 if(j.phase==='pick')return routeEnd(j)?'装车':'空车接货';
 return j.phase==='back'?'运回'+resources[j.goods]:'运料到场'
}
function completion(j){
 const trip=j.path.length>1?j.pos/(j.path.length-1):j.who?1:0;
 const p=j.phase==='wait'?0:j.phase==='send'?.25*trip:j.phase==='pick'?.58+.12*trip:
  j.phase==='back'?.7+.3*trip:j.goods?.12*trip+.46*j.done/buildTime(j):
  (j.delivered?.25:0)+.1*trip+(j.delivered?.65:.9)*j.done/buildTime(j);
 return Math.min(99,Math.floor(p*100))
}
function siteValid(s){
 if(s.sites===undefined)return true;
 if(!Array.isArray(s.sites)||s.sites.length>14641||!s.wide)return false;
 const doors=new Set(),hands=new Set(),mills=new Set();
 const validDoor=i=>Number.isInteger(i)&&i>0&&i<=14641;
 for(const j of s.sites){
  if(!j||typeof j.blocked!=='boolean'||!Number.isInteger(j.x)||!Number.isInteger(j.y)||!inTown(j.x,j.y)||doors.has(doorOf(j)))return false;
  doors.add(doorOf(j));
  const k=key(j.x,j.y),b=s.cells[k],ground=s.land?landAt(j.x,j.y,s.land):canals.some(c=>j.x===c||j.x===c+1)?FLOW:PLAIN;
  if(![0,TIMBER,STONE].includes(j.goods)||![0,1,2].includes(j.lv)||!Number.isInteger(j.skin)||j.skin<0||j.skin>5||
    !Number.isSafeInteger(j.qty)||j.qty<0||!Number.isSafeInteger(j.who)||j.who<0||!Number.isSafeInteger(j.mill)||j.mill<0||
    typeof j.delivered!=='boolean'||!Number.isFinite(j.done)||j.done<0||!Number.isFinite(j.pos)||j.pos<0||
    !Number.isFinite(j.load)||j.load<0||j.load>2||!Array.isArray(j.path)||j.path.length>14641||
    j.pos>Math.max(0,j.path.length-1)||!!j.who!==!!j.path.length)return false;
  if(j.goods){
   if(j.lv||j.t!==(j.goods===TIMBER?'lumber':'quarry')||!['work','pick','back'].includes(j.phase)||j.qty<1||j.qty>15)return false;
   if(j.mill){
    if(!validDoor(j.mill)||mills.has(j.mill))return false;
    mills.add(j.mill);
    const m=pointOf(j.mill);
    if(s.cells[key(m.x,m.y)]?.t!==j.t)return false
   }else if(j.qty!==(j.goods===TIMBER?6:8))return false;
   if(b&&j.mill!==doorOf(j)||ground===FLOW||ground===LAKE)return false;
   if(j.goods===STONE&&!b&&ground!==(j.mill||j.phase==='work'?PEAK:FOOT))return false;
   if(j.goods===TIMBER&&!b&&(ground===PEAK||j.phase==='work'&&!treeOn(s,j.x,j.y,ground)))return false
  }else{
   if(!builtTypes.includes(j.t)||['road','hall'].includes(j.t)||j.mill||j.qty||!fitsLand(j,s.land)||
    !['wait','send','work'].includes(j.phase)||(j.lv?b?.lv!==j.lv||b.t!==j.t:!!b))return false;
   if(j.phase==='wait'&&j.who||j.delivered&&j.phase!=='work'||j.phase==='work'&&materialCost(j.t,j.lv).some(Boolean)!==j.delivered)return false
  }
  if(j.done>buildTime(j)+.001||j.stuckSince!==undefined&&(!Number.isSafeInteger(j.stuckSince)||j.stuckSince<0||j.stuckSince>s.month))return false;
  if(j.who){
   if(hands.has(j.who)||!s.life?.book?.[j.who]||s.life.book[j.who].died!==undefined)return false;
   hands.add(j.who);
   if(j.path[j.phase==='back'?0:j.path.length-1]!==doorOf(j))return false;
   for(let i=0;i<j.path.length;i++){
    const n=j.path[i];
    if(!validDoor(n)||i&&Math.abs(n-j.path[i-1])!==121&&!(Math.abs(n-j.path[i-1])===1&&Math.floor((n-1)/121)===Math.floor((j.path[i-1]-1)/121)))return false
   }
  }
 }
 return Object.values(s.cells).every(b=>b.batch===undefined||Number.isSafeInteger(b.batch)&&b.batch>=0&&b.batch<=s.month)
}
function resetRoute(j){
 crewTasks.delete(j.who);j.who=0;j.pos=0;j.path=[];j.blocked=false
}
function newSite(x,y,t,lv,skin,goods=0,qty=0,mill=0){
 const j={x,y,t,lv,skin,goods,qty,mill,phase:goods?'work':'wait',done:0,load:0,delivered:false};
 resetRoute(j);city.sites.push(j);indexedSites=null;return j
}
function reserveOrder(j){
 if(j.phase!=='wait'||!spendMaterials(j.t,j.lv))return false;
 j.phase=materialCost(j.t,j.lv).some(Boolean)?'send':'work';return true
}
function commission(t,x,y,b=null){
 if(orderHere(x,y)||b&&(b.lv>=3||at(x,y)!==b||!linked(t,x,y))||!b&&problem(t,x,y))return;
 const cost=b?upgradeFee(b):fee(t,x,y);
 if(city.coin<cost)return;
 city.coin-=cost;
 const j=newSite(x,y,t,b?.lv||0,b?.skin??city.brush);
 reserveOrder(j);lastDispatch=null;return j
}
function manualOrder(n,x,y){
 if(harvestProblem(n,x,y))return;
 if(n===STONE)city.coin-=12;
 lastDispatch=null;
 return newSite(x,y,n===STONE?'quarry':'lumber',0,0,n,n===STONE?8:6)
}
function returnPayment(j){
 if(j.goods){if(!j.mill&&j.goods===STONE&&j.phase==='work')city.coin+=12;return}
 city.coin+=j.lv?upgradeFee(j):fee(j.t,j.x,j.y);
 if(j.phase!=='wait'){
  const [wood,stone]=materialCost(j.t,j.lv);city.stock[TIMBER]+=wood;city.stock[STONE]+=stone
 }
}
function removeSite(j,refund=false){
 const i=city.sites.indexOf(j);if(i<0)return;
 if(refund)returnPayment(j);
 resetRoute(j);city.sites.splice(i,1);lastDispatch=indexedSites=null
}
// 官道优先，也可走旱地便道。水上只能走桥，山峰只可作为开采终点。
function stepCost(x,y){
 if(!inTown(x,y))return 0;
 const b=at(x,y);
 if(b)return b.t==='road'?1:b.t==='hall'?2:0;
 if(river(x,y)||landAt(x,y)===PEAK||orderHere(x,y))return 0;
 return 3
}
function nearMaterial(n,x,y){
 const seen=new Set(),q=[at(0,0)];
 let best,score=Infinity;
 for(let i=0;i<q.length;i++){
  const b=q[i];
  for(const [dx,dy] of around){
   const u=b.x+dx,v=b.y+dy,k=doorAt(u,v);
   if(!inTown(u,v)||seen.has(k))continue;
   seen.add(k);
   const d=(u-x)**2+(v-y)**2+(u<=0&&u>=-2&&v<=0&&v>=-2?16:0);
   if(d<score&&harvestable(n,u,v)){best=[u,v];score=d}
   if(stepCost(u,v))q.push({x:u,y:v})
  }
 }
 return best
}
function laborPath(start,end){
 if(start===end)return [start];
 const target=pointOf(end),cost=new Int32Array(14642),parent=new Int32Array(14642);
 const buckets=[[start]];let low=0;
 cost[start]=1;
 while(low<buckets.length){
  const d=buckets[low]?.pop();if(!d){low++;continue}
  if(d===end){
   const path=[];for(let n=d;n;n=parent[n])path.push(n);
   return path.reverse()
  }
  const p=pointOf(d);
  for(const [a,b] of around){
   const x=p.x+a,y=p.y+b;
   if(!inTown(x,y))continue;
   const n=doorAt(x,y);
   if(cost[n]&&cost[n]<=cost[d]+1)continue;
   const w=n===end?1:stepCost(x,y);
   if(!w||cost[n]&&cost[n]<=cost[d]+w)continue;
   cost[n]=cost[d]+w;parent[n]=d;
   const score=cost[n]+Math.abs(target.x-x)+Math.abs(target.y-y);
   (buckets[score]??=[]).push(n)
  }
 }
 return []
}
function sourceFor(j){
 const types=j.goods?['warehouse']:['warehouse','lumber','quarry'];
 const choices=[at(0,0)];
 for(const t of types)for(const b of lifeMap.sites.get(t)||[]){
  if(t==='warehouse'||materialCost(j.t,j.lv)[t==='lumber'?0:1])choices.push(b)
 }
 return choices.sort((a,b)=>distance(a,j)-distance(b,j))[0]
}
function dispatchMill(b,skip=null){
 const door=doorOf(b);
 if(!skip&&b.batch===city.month||city.sites.some(j=>j.mill===door)||orderHere(b.x,b.y))return;
 const n=b.t==='lumber'?TIMBER:STONE;
 const qty=Math.min(stats.yields[key(b.x,b.y)].raw,stats.supply.capacity-city.stock[n]-incoming(n));
 if(qty<=0)return;
 // 近郊采场可持续开采山壁。没有可达资源时改用场内育林地或料坑。
 let plot=b;
 search:for(let r=1;r<=5;r++)for(let dx=-r;dx<=r;dx++)for(const dy of new Set([r-Math.abs(dx),Math.abs(dx)-r])){
  const x=b.x+dx,y=b.y+dy;
  if(skip&&x===skip.x&&y===skip.y||!harvestable(n,x,y))continue;
  const path=laborPath(door,doorAt(x,y));if(!path.length||path.length>12)continue;
  plot={x,y};break search
 }
 b.batch=city.month;return newSite(plot.x,plot.y,b.t,0,0,n,qty,door)
}
function assignSite(j){
 const role=jobRole(j),porter=role==='车夫',door=doorOf(j);
 let best=null,priority=Infinity;
 const mill=j.mill?lifeMap.posts.get(j.mill):null;
 for(const a of lifeMap.people.values()){
  if(crewTasks.has(a.id)||!isAvailable(a.id,a.age))continue;
  const specialist=a.role===role||role==='营造工'&&[0,10].includes(a.skill);
  const value=(mill?.crew.includes(a)?-500:a.job?160:0)+(specialist?-200:0)+distance(a.home,j)+(j.prev===a.id?90:0);
  if(value<priority){best=a;priority=value}
 }
 // 全城无劳力时，候迁的成年人可临时来帮工，完工不占城内床位。
 if(!best&&![...lifeMap.people.values()].some(a=>isAvailable(a.id,a.age))){
  for(const h of register.outside){
   const id=members(h).find(i=>!crewTasks.has(i)&&isAvailable(i,yearsOld(bioOf(i))));
   if(id){best={id,home:at(0,0)};break}
  }
 }
 if(!best)return;
 let from=porter?sourceFor(j):mill?.b||best.home;
 if(!porter&&!mill&&lifeMap.people.has(best.id)){
  const current=streetPosition(best);
  const here=current.from?(current.t<.5?current.from:current.to):current.s.site;
  if(here)from=here
 }
 let path=laborPath(doorOf(from),door);
 if(!path.length&&from!==at(0,0))path=laborPath(doorAt(0,0),door);
 if(!path.length){j.blocked=true;return}
 delete j.stuckSince;
 j.who=best.id;j.path=j.phase==='back'?path.reverse():path;j.pos=0;j.blocked=false;
 crewTasks.set(j.who,j)
}
function reconcileSites(){
 if(typeof lifeMap==='undefined'||!lifeMap)return;
 crewTasks.clear();
 for(const j of [...city.sites]){
  if(j.mill&&lifeMap.posts.get(j.mill)?.b.t!==j.t){
   if(j.phase==='work'){removeSite(j);continue}
   // 运输中的货即使原厂停工也会送完。
   const m=pointOf(j.mill);
   if(at(m.x,m.y)?.t!==j.t){removeSite(j);continue}
  }
  if(j.who){
   const a=lifeMap.people.get(j.who),bio=bioOf(j.who);
   const absent=!bio||!familyOf(j.who)||!isAvailable(j.who,yearsOld(bio))||!a&&lifeMap.people.size>0;
   const blocked=j.path.slice(Math.floor(j.pos)+1,-1).some(d=>{const {x,y}=pointOf(d);return !stepCost(x,y)});
   const depot=pointOf(j.path[j.phase==='back'?j.path.length-1:0]);
   if(absent||blocked||j.phase!=='work'&&!['hall','warehouse','quarry','lumber'].includes(kind(depot.x,depot.y)))resetRoute(j);
   else crewTasks.set(j.who,j)
  }
 }
 let changed=false;
 for(const j of city.sites)if(reserveOrder(j))changed=true;
 for(const t of ['lumber','quarry'])for(const b of lifeMap.sites.get(t)||[])dispatchMill(b);
 lastShift=inShift();lastDispatch=lifeMap;
 if(!lastShift){if(changed)lifeMap.stats=stats=calculate();return}
 let manual=0;
 for(const j of city.sites)if(!j.mill&&j.who)manual++;
 for(const j of [...city.sites]){
  if(j.who||j.phase==='wait'||!j.mill&&manual>=4)continue;
  assignSite(j);
  if(j.who&&!j.mill)manual++;
  if(!j.blocked)continue;
  if(j.mill){
   // 建筑围住了原采场。尚未开采的本批立即换址，已采下的货不能凭空入库。
   const mill=lifeMap.posts.get(j.mill)?.b;
   removeSite(j);
   if(mill&&j.phase==='work'){
    const retry=dispatchMill(mill,j);
    if(retry)assignSite(retry)
   }else log(label(j.t)+'的运路中断，本批木石未入库。下月重新派工。')
  }else if(!j.goods){
   j.stuckSince??=city.month;
   if(city.month-j.stuckSince>=3){
    removeSite(j,true);changed=true;
    log(jobName(j)+'连续三个月无路可达，已撤单退回铜钱和建材。');
    if(typeof tileset!=='undefined'){tileset.clear();viewKey=''}
   }
  }
 }
 if(changed)lifeMap.stats=stats=calculate();
}
function crewStop(j){
 const d=Math.floor(j.pos),end=routeEnd(j);
 const from=pointOf(j.path[d]),to=pointOf(j.path[end?d:d+1]),t=j.pos-d;
 const s={kind:end?'work':'walk',text:jobRole(j)+' · '+jobState(j),site:j,task:j};
 if(!end)s.route=j.path.map(pointOf);
 return {x:from.x+(to.x-from.x)*t,y:from.y+(to.y-from.y)*t,from,to,k:d,t,s}
}
function taskOf(id){return inShift()?crewTasks.get(id):null}
function completeOrder(j){
 const {x,y,t,lv}=j;
 if(j.goods){
  city.stock[j.goods]+=j.qty;city.received[j.goods===TIMBER?0:1]+=j.qty;
  if(typeof burst==='function'){
   const dest=pointOf(j.path.at(-1));burst(dest.x,dest.y,resources[j.goods]+' +'+j.qty,'#c0ffce')
  }
 }else{
  let b=at(x,y);
  if(lv)b.lv++;
  else city.cells[key(x,y)]={...seedCell(t,x,y),skin:j.skin};
  if(typeof burst==='function')burst(x,y,label(t)+(lv?'升级':'落成'),'#ffea7e');
  log(resident(j.who).name+'完成了'+jobName(j)+'。')
 }
 removeSite(j)
}
function resourceReady(j){
 if(j.goods===TIMBER){
  if(j.mill!==doorOf(j))city.felled[key(j.x,j.y)]=city.month+12
 }else if(!j.mill)(city.land.dug??={})[key(j.x,j.y)]=1;
 if(typeof tileset!=='undefined'){tileset.clear();viewKey=''}
 j.prev=j.who;j.phase='pick';resetRoute(j);lastDispatch=null
}
function tickSites(dt){
 if(typeof lifeMap==='undefined'||!lifeMap)return;
 if(lastDispatch!==lifeMap||lastShift!==inShift())reconcileSites();
 if(!lastShift||!city.sites.length||!dt)return;
 let dirty=false;const built=[];
 for(const j of [...city.sites]){
  if(!j.who)continue;
  if(!routeEnd(j)){
   const q=pointOf(j.path[Math.floor(j.pos)+1]),road=kind(q.x,q.y)==='road';
   const step=j.phase==='work'?2.4:Math.min(1.7,(j.path.length-1)/(j.phase==='pick'?1.9:3.1));
   j.pos=Math.min(j.path.length-1,j.pos+dt*step*(road?1.28:1)*(j.phase==='work'?1:1+aidBonus()/100));continue
  }
  if(j.phase==='work'){
   j.done=Math.min(buildTime(j),j.done+dt*(j.goods?1:1+city.renewal*.04));
   if(j.done<buildTime(j))continue;
   if(j.goods)resourceReady(j);else{built.push(j);completeOrder(j)}
   dirty=true
  }else if(j.phase==='send'){
   j.prev=j.who;j.delivered=true;j.phase='work';resetRoute(j);lastDispatch=null
  }else if(j.phase==='pick'){
   j.load+=dt;
   if(j.load>=1){j.load=1;j.phase='back';j.path.reverse();j.pos=0}
  }else{completeOrder(j);dirty=true}
 }
 if(dirty){
  if(typeof finish==='function')finish();
  else{stats=calculate();settleHousing();syncRoutines()}
  for(const j of built)if(typeof afterConstruction==='function'){
   if(j.lv){if(stats.live.has(key(j.x,j.y)))nextLesson(3)}
   else afterConstruction(at(j.x,j.y))
  }
 }
 if(lastDispatch!==lifeMap)reconcileSites()
}
