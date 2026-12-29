// node tests/construction.cjs 运行真实工单逻辑，逐帧校验库存、占地、街坊和路线。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const scripts=['expansion','scenes','chapters','workshops','households','kin','court','terrain','minds','materials','construction','model','people','routine'];
const code=scripts.map(n=>fs.readFileSync(path.join(__dirname,'../src',n+'.js'),'utf8')).join('\n');
const restart=Function('localStorage',code+'\nreturn city');
Function('assert','toast','restart',code+'\nfunction refresh(){syncRoutines()}\n('+test.toString()+')()')(assert,()=>{},restart);
function test(){
 const dup=o=>JSON.parse(JSON.stringify(o));
 function fresh(){
  city=newCity(newLand('营建记',5));
  // 对每次测试固定户籍和工人特征。
  const old=Math.random;Math.random=()=>.3423;
  try{stats=calculate();initHouseholds()}finally{Math.random=old}
  lifeMap=null;city.sunTime=40;city.quest=12;city.coin=200000;city.rice=200000;recalc()
 }
 function recalc(){stats=calculate();settleHousing();syncRoutines()}
 function reload(){
  assert(valid(city));const json=JSON.stringify(city);
  const loaded=restart({getItem:k=>k===SAVE?json:null});
  assert.deepEqual(loaded.sites,JSON.parse(json).sites);
  city=loaded;lifeMap=null;recalc()
 }
 function check(){
  assert(valid(city),'工单存档异常 '+JSON.stringify(city.sites));
  const used=new Set();
  for(const j of city.sites)if(j.who){
   assert(!used.has(j.who));used.add(j.who);assert.equal(crewTasks.get(j.who),j);
   const bio=bioOf(j.who);assert(isAvailable(j.who,yearsOld(bio)));
   if(inShift()&&lifeMap.people.has(j.who)){
    const a=lifeMap.people.get(j.who);
    assert.equal(currentStop(a).task,j);
    const p=streetPosition(a);assert(Number.isFinite(p.x)&&Number.isFinite(p.y))
   }
  }
 }
 function steps(n=1){for(let i=0;i<n;i++)tickSites(.1);check()}
 function until(fn,limit=1700){
  for(let i=0;i<limit&&!fn();i++){tickSites(.1);if(i%13===0)check()}
  assert(fn(),'等待超时 '+JSON.stringify(city.sites));check()
 }
 fresh();
 const old=dup(city);delete old.sites;assert(valid(old));assert.deepEqual(modernize(old).sites,[]);
 const x=-1,y=2,stock=city.stock.slice(),money=city.coin,beds=stats.cap;
 let j=commission('home',x,y);assert.equal(j.phase,'send');recalc();
 assert.equal(city.coin,money-80);assert(!at(x,y));assert.equal(stats.cap,beds);
 assert.equal(city.stock[TIMBER],stock[TIMBER]-3);assert.equal(city.stock[STONE],stock[STONE]-1);
 assert(!commission('home',x,y));assert(problem('road',x,y));assert(!manualOrder(TIMBER,x,y));
 steps(10);const t=j.pos;assert(t>0&&t<j.path.length-1);const first=j.who;
 const broken=dup(city);broken.sites[0].path[0]=14641;assert(!valid(broken));
 reload();j=city.sites[0];assert.equal(j.pos,t);assert.equal(j.who,first);
 until(()=>j.phase==='work'&&j.done>1);assert(j.delivered);assert(!at(x,y));
 const injured=j.who;bioOf(injured).ill=city.month;bioOf(injured).recover=city.month+3;
 recalc();assert.notEqual(injured,j.who);
 const work=j.done;city.sunTime=172;steps(100);assert.equal(j.done,work);assert(!taskOf(j.who));
 city.sunTime=41;steps();reload();until(()=>!city.sites.length);
 assert.equal(at(x,y).lv,1);assert(stats.cap>beds);assert.equal(city.stock[TIMBER],stock[TIMBER]-3);
 const bill=city.coin,current=city.stock.slice();
 j=commission('home',x,y,at(x,y));recalc();steps(15);assert.equal(at(x,y).lv,1);removeSite(j,true);recalc();
 assert.equal(city.coin,bill);assert.deepEqual(city.stock,current);
 j=commission('home',x,y,at(x,y));recalc();until(()=>!city.sites.length);assert.equal(at(x,y).lv,2);
 console.log('通过：旧档、新建和升级延迟生效、病中换班、夜间停工、断点读档与撤销退款');
 fresh();city.stock[TIMBER]=0;city.stock[STONE]=0;recalc();
 const home=commission('home',x,y);assert.equal(home.phase,'wait');
 const tree=nearMaterial(TIMBER,0,0),rock=nearMaterial(STONE,0,0);
 const cut=manualOrder(TIMBER,...tree),dig=manualOrder(STONE,...rock);recalc();steps(5);
 assert(cut.who&&dig.who);assert(forestHere(...tree));assert.equal(landAt(...rock),PEAK);
 until(()=>cut.phase==='pick');assert(!forestHere(...tree));assert.equal(city.stock[TIMBER],0);
 until(()=>cut.phase==='back');assert.equal(city.stock[TIMBER],0);reload();
 until(()=>city.sites.some(q=>q.goods===STONE&&q.phase==='back'));
 assert.equal(landAt(...rock),FOOT);assert.equal(city.stock[STONE],0);reload();
 until(()=>!city.sites.length);assert.equal(at(x,y).t,'home');
 assert.equal(city.stock[TIMBER],3);assert.equal(city.stock[STONE],7);
 advance();assert.equal(city.stock[TIMBER],3);assert.equal(city.stock[STONE],7);
 console.log('通过：缺料先立工地、砍树开山、空车接货、运回入库、自动发料施工、跨月不重复扣料');
 fresh();delete city.land;delete city.cells[key(5,1)];delete city.cells[key(6,1)];
 recalc();const balance=city.coin;
 assert.match(problem('home',8,2),/铺路/);assert(!commission('home',8,2));assert.equal(city.coin,balance);
 for(const i of [5,6])city.cells[key(i,1)]=seedCell('road',i,1);
 recalc();const target=commission('home',8,2);
 recalc();steps();assert(target.who&&!target.blocked);
 assert(target.path.includes(doorAt(5,1)));delete city.cells[key(5,1)];recalc();assert(target.blocked);
 city.cells[key(5,1)]=seedCell('road',5,1);recalc();until(()=>!city.sites.length);
 assert.equal(at(8,2).t,'home');
 const before=[city.coin,city.stock[TIMBER],city.stock[STONE]];
 const stuck=commission('home',8,0);assert(stuck);delete city.cells[key(5,1)];recalc();
 assert(stuck.blocked);reload();
 for(let i=0;i<3;i++){
  before[0]+=stats.income;advance();
  if(i<2)assert(orderHere(8,0))
 }
 assert(!orderHere(8,0));assert.deepEqual([city.coin,city.stock[TIMBER],city.stock[STONE]],before);
 console.log('通过：未通路不收费、断桥停运、复桥续建、跨存档持续阻塞退钱退料');
 fresh();city.stock[TIMBER]=city.stock[STONE]=0;
 for(const [x,y,t] of [[-1,2,'lumber'],[2,2,'quarry']])city.cells[key(x,y)]=seedCell(t,x,y);
 recalc();check();assert.equal(city.sites.filter(j=>j.mill).length,2);
 for(const j of city.sites){
  assert.equal(lifeMap.people.get(j.who).job.t,j.t);
  assert.equal(stats.supply.made[j.goods],0);assert.equal(stats.supply.stock[j.goods],0)
 }
 const gains=city.sites.map(j=>[j.goods,j.qty]);steps(3);reload();
 until(()=>!city.sites.length);
 for(const [n,qty] of gains){
  assert.equal(city.stock[n],qty);assert.equal(stats.supply.made[n],qty);assert.equal(stats.supply.stock[n],qty)
 }
 recalc();assert.equal(city.sites.length,0);
 for(let i=0;i<2100;i++){
  tickCity(.2,2);
  if(i%90===0){check();reload()}
 }
 for(const n of [TIMBER,STONE])assert.equal(city.stock[n],stats.supply.capacity);
 assert.equal(city.sites.length,0);
 console.log('通过：两类工场按月派工、工人有名有岗、货到才结算、仓满停运');
 fresh();delete city.land;
 const put=(t,x,y)=>city.cells[key(x,y)]=seedCell(t,x,y);
 const mill=put('lumber',-1,-2);city.stock[TIMBER]=0;
 const sealed=newSite(3,-1,'lumber',0,0,TIMBER,6,doorOf(mill));
 mill.batch=city.month;sealed.blocked=true;
 put('warehouse',3,-2);put('quarry',2,-1);put('home',3,0);put('home',4,-1);
 assert(forestHere(3,-1));reload();
 const retry=city.sites.find(j=>j.mill===doorOf(mill));
 assert(retry&&!retry.blocked&&retry.who);assert.notEqual(doorOf(retry),doorOf(sealed));
 assert.equal(city.stock[TIMBER],0);until(()=>!city.sites.includes(retry));
 assert.equal(city.stock[TIMBER],retry.qty);
 console.log('通过：旧档采场被围自动改派、原采场树木保留，送抵才入库');
 fresh();delete city.land;
 for(const b of Object.values(city.cells))if(jobs[b.t])b.closed=true;
 put('lumber',-1,-2);put('lumber',-2,2);put('mine',2,2);put('mine',0,5);
 put('carpenter',-4,-1);put('print',2,-1);city.stock[5]=39;
 for(const n of [TIMBER,12,13])city.stock[n]=40;
 recalc();
 assert.equal(stats.supply.made[5],1);assert.equal(stats.supply.limited[5],9);
 for(const c of goals()[7][2].slice(1).concat(goals()[8][2].slice(1)))assert(c[1]>=c[2],c[0]);
 assert.equal(stats.supply.made[TIMBER],0);assert.equal(stats.supply.made[12],0);assert.equal(stats.supply.made[13],0);
 advance();assert.equal(stats.supply.made[5],0);assert.equal(stats.supply.throughput[5],10);
 at(-1,-2).closed=true;recalc();assert.equal(stats.supply.throughput[TIMBER],6);
 const legacy=dup(city);legacy.hoard=true;legacy.festival=2;
 for(const k of ['received','nextFestival','keepRetail','wishCount','renewal'])delete legacy[k];
 assert(valid(legacy));modernize(legacy);assert(legacy.keepRetail);assert.equal(legacy.nextFestival,legacy.month+5);
 assert(!valid({...legacy,received:[0,-5]}));assert(!valid({...legacy,renewal:9}));
 console.log('通过：第八、九令产能独立于仓容，停工不计入，旧版囤货、灯会和存档兼容');
 fresh();
 for(const x of [0,2])for(const y of [5,6,7])commission('home',x,y);
 recalc();assert.equal(crewTasks.size,4);steps(4);reload();until(()=>!city.sites.length);
 for(const x of [0,2])for(const y of [5,6,7])assert.equal(at(x,y).t,'home');
 console.log('通过：并行工单、居民不重影、六处工地按队列完工');
 fresh();
 for(const h of register.inside)h[2]=0;
 city.pop=0;recalc();assert(!lifeMap.people.size);
 const rescued=commission('home',x,y);recalc();steps();assert(rescued.who);reload();
 until(()=>!city.sites.length);assert.equal(city.pop,0);assert.equal(at(x,y).t,'home');
 console.log('通过：空城由城门候迁者临时帮工，落户前不增加人口')
}
