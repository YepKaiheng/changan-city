// node tests/campaign.cjs  从新城逐令领赏。只替换浏览器界面，不注入人口、材料、金钱或任务进度。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=n=>fs.readFileSync(path.join(__dirname,'../src',n+'.js'),'utf8');
const logic=['expansion','scenes','chapters','workshops','households','kin','court','terrain','minds','materials','construction','model','people','routine','management','council','panels'].map(read).join('\n');
const ui=read('ui'),buttons=ui.slice(ui.indexOf('function action('),ui.indexOf("$('#import').addEventListener"));
const stubs=['siteAction','materialAction','kinAction','worldAction','trainingAction','mentorAction','dayAction','pavingAction','viewAction','civicAction','pickerAction','nextLesson','dock','closeMenu','toast','toGate','show'].map(n=>'function '+n+'(){}');
const roads=read('paving').match(/^function newRoad.*$/m)[0];
let seed=1732;
const rng=Object.assign(Object.create(Math),{random:()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)});
const controls={pace:process.argv.includes('--slow')?2:process.argv.includes('--sell')?1:0,sell:process.argv.includes('--sell'),years:process.argv.includes('--five-years')?5:0};
Function('assert','Math','controls',[logic,roads,buttons,...stubs,'function refresh(){syncRoutines()}','function finish(){stats=calculate();settleHousing();refresh()}','('+campaign.toString()+')()'].join('\n'))(assert,rng,controls);
function campaign(){
 function report(){
  const {labor,free,services,idle}=stats;
  const hands=city.life.posts;
  assert.equal(hands.length,labor-free);assert.equal(new Set(hands.map(p=>p[0])).size,hands.length);
  assert.equal(hands.filter(([,door])=>{const {x,y}=pointOf(door);return services.posts.has(key(x,y))}).length,services.crew);
  assert.equal(stats.food,stats.report.residents+stats.report.feeding+stats.report.meals);
  assert(stats.report.pay<=stats.tax);assert(valid(city));
  console.log('  城况',city.month,city.pop,city.coin,city.rice,services.crew,free,labor,Math.round(free*100/labor)+'%',idle.size)
 }
 city=newCity(newLand('营建记',5));stats=calculate();initHouseholds();refresh();
 const status=()=>JSON.stringify([city.month,city.coin,city.rice,stats.free,goals()[city.quest],city.stock]);
 function wait(test,hint,months=48){
  const end=city.month+months;
  while(!test()){
   if(city.month>end)assert.fail(hint+' '+status());
   tickCity(.125,4)
  }
 }
 function buy(n,qty){
  while(city.stock[n]<qty){
   if(!tradeGoods(n,true))return false;
   finish()
  }
  return true
 }
 function build(t,zone=-1){
  const upgrade=typeof t==='object'?t:null;
  if(upgrade)t=upgrade.t;
  const [w,s]=materialCost(t,upgrade?.lv);
  wait(()=>buy(TIMBER,w)&&buy(STONE,s)&&city.coin>=(upgrade?upgradeFee(upgrade):data[t][1]),'备料 '+t);
  let position=upgrade;
  if(!position){
   const choices=[];
   for(const b of stats.roads)for(const [u,v] of around){
    const x=b.x+u,y=b.y+v;
    if(x===1||y===1||zone>=0&&zone!==region(x,y)||problem(t,x,y))continue;
    let score=Math.abs(x)+Math.abs(y);
    if(t==='clinic'||t==='watch')score-=serviceRangeFor(t,x,y)*100;
    choices.push({x,y,score})
   }
   position=choices.sort((a,b)=>a.score-b.score)[0]
  }
  assert(position,'无位置 '+t+' '+status());
  const j=commission(t,position.x,position.y,upgrade);assert(j,t+' 无法开工');finish();
  return j
 }
 function serviceRangeFor(t,x,y){
  const near=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y))<=3;
  return stats.active.filter(h=>isHome(h.t)&&near(h,{x,y})&&!stats.active.some(c=>c.t===t&&near(c,h))).length
 }
 function groupBuild(...list){
  const start=city.month;
  const work=list.map(t=>Array.isArray(t)?build(...t):build(t));
  wait(()=>work.every(j=>!city.sites.includes(j)),'施工 '+work.map(j=>j.t));
  for(const j of work)assert.equal(at(j.x,j.y)?.t,j.t);
  wait(()=>city.month>=start+controls.pace*work.length,'分期施工',140)
 }
 function repeat(t,n){groupBuild(...Array(n).fill(t))}
 function trade(n){while(city.orders<n){wait(canTrade,'订单');action('order')}}
 function claim(n){
  assert.equal(city.quest,n-1);wait(()=>done(goals()[city.quest]),'营建令 '+n,80);
  const q=goals()[city.quest];action('claim');assert.equal(city.quest,n);
  assert(valid(city),'存档 '+n);report();
  console.log(n,q[0],city.month+' 月',q[2].map(([k,v])=>k+v).join(' '))
 }
 function fund(n){
  wait(()=>buy(TIMBER,projects[n][2].find(([i])=>i===TIMBER)?.[1]||0)&&!projectProblem(n),'工程 '+n);
  action('fund'+n);assert(builtProject(n))
 }
 console.log('  城况 月份 人口 府库 存粮 坊务 机动 劳力 机动占比 缺工建筑');
 groupBuild('home','home');claim(1);
 groupBuild(...stats.active.filter(b=>b.t==='field'),'field','field','field');claim(2);
 groupBuild('market','market','home','home','home','home','lumber','quarry');trade(2);claim(3);
 for(let i=0;i<4;i++){
  action('route'+i);wait(()=>city.coin>=mainRoad(i).cost&&!mainRoad(i).blocker,'官道 '+i);action('roadBuy')
 }
 groupBuild('school','school','school','inn','park','tea','home','home','home','home','field','field','clinic','watch');claim(4);
 groupBuild('manor','manor','manor','clinic','watch','manor','manor','manor','clinic','watch');repeat('tower',5);trade(4);claim(5);
 action('keepSilk');
 groupBuild('wharf','post','warehouse','mulberry','mulberry','weaver','weaver','pit','pit','pit','kiln','kiln','bazaar');
 while(city.silkOrders<2){wait(()=>!silkOrder().reason,'丝路');action('silk')}
 action('keepSilk');claim(6);
 for(const t of ['clinic','watch'])for(let i=0;i<8&&stats[t==='clinic'?'healthy':'protectedHomes']<12;i++)groupBuild(t);
 claim(7);
 groupBuild(['mine',1],['lumber',3],['range',2],['range',4],'paper','paper','paper','print','smith','smith','carpenter','brick','academy','library','veg','soup','soup','fire','bath','granary','orchard','lantern');
 claim(8);claim(9);
 repeat('range',8);repeat('manor',12);action('tax0');fund(0);fund(1);claim(10);if(controls.sell)action('tax1');
 groupBuild('herb','herb','tonic','apiary','teaFarm','dryer','exchange','bookshop','furnisher','pharmacy','candy','teastore','ironshop');
 action('keepRetail');fund(2);fund(3);repeat('tower',9);action('keepRetail');claim(11);
 action('keepRetail');repeat('range',9);repeat('manor',22);repeat('tower',14);
 fund(4);groupBuild('grand');if(controls.sell)action('keepRetail');claim(12);
 assert.equal(city.quest,goals().length);assert.equal(city.ending.pop,city.pop);
 const won=city.ending.month;wait(()=>city.month>won,'通关后继续经营');
 for(let y=1;y<=controls.years;y++){
  wait(()=>city.month>=won+12*y,'通关后第 '+y+' 年');report();
  assert(city.coin>0&&city.rice>0&&city.pop>=888);
  assert(stats.free<stats.labor*.35&&stats.free>=stats.labor*.09);assert.equal(stats.idle.size,0)
 }
 assert.equal(city.ending.month,won);assert(valid(city));
 console.log('通过：从新城完成十二令并逐令验证存档')
}
