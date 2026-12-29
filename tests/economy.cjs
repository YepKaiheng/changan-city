// node tests/economy.cjs  以同一座测试城核对三种岁末政策、坊务人员、旧档和个人生活。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const files=['expansion','scenes','chapters','workshops','households','kin','court','terrain','minds','materials','construction','model','people','routine','almanac','kinPanel'];
const src=files.map(n=>fs.readFileSync(path.join(__dirname,'../src',n+'.js'),'utf8')).join('\n');
Function('assert','toast','Math',src+'\nfunction refresh(){syncRoutines()}\n('+test.toString()+')()')(assert,()=>{},Object.assign(Object.create(Math),{random:()=>.281}));
function test(){
 const clone=o=>JSON.parse(JSON.stringify(o));
 function resume(s){city=modernize(clone(s));lifeMap=null;stats=calculate();initHouseholds();refresh();assert(valid(city))}
 city=newCity(newLand('营建记',5));city.quest=9;city.pop=316;city.coin=250000;city.rice=60000;stats=calculate();
 const candidates=[];
 for(const b of stats.roads)for(const [dx,dy] of around){
  const x=b.x+dx,y=b.y+dy;
  if(!problem('manor',x,y)&&!candidates.some(c=>c.x===x&&c.y===y))candidates.push({x,y})
 }
 candidates.sort((a,b)=>Math.abs(a.x)+Math.abs(a.y)-Math.abs(b.x)-Math.abs(b.y));
 function put(t){const {x,y}=candidates.shift();city.cells[key(x,y)]=seedCell(t,x,y)}
 for(let i=0;i<15;i++)put('manor');
 for(const t of ['clinic','school','watch','academy','library','warehouse'])put(t);
 stats=calculate();initHouseholds();refresh();
 assert.equal(stats.labor,Math.floor(city.pop*.65));assert(stats.services.crew>0);
 for(const [k,n] of stats.services.posts){
  const b=city.cells[k],post=lifeMap.posts.get(doorOf(b));assert.equal(post.crew.length,n);
  for(const a of post.crew){assert.equal(a.role,serviceJobs[b.t][0]);assert.equal(a.work,b);assert.equal(a.job,b);assert(isAvailable(a.id,a.age))}
 }
 assert.equal(stats.staff.reduce((a,b)=>a+b,0)+stats.services.crew+stats.free,stats.labor);
 assert.equal(stats.report.meals,Math.ceil(stats.services.crew/3));
 const snapshot=clone(city);city.rice=0;stats=calculate();assert.equal(stats.report.meals,0);
 resume(snapshot);
 for(let i=0;i<40;i++)put('mine');
 stats=calculate();refresh();assert(stats.services.crew<50);assert.equal(stats.idle.size,0);
 assert.equal(new Set(city.life.posts.map(x=>x[0])).size,city.life.posts.length);
 console.log('通过：坊务人员实际在岗、增产自动让出人手、缺粮不发班饭');
 resume(snapshot);
 while(city.month<11){advance();assert(valid(city))}
 const before=clone(city);
 for(const mode of [0,1,2]){
  resume(before);city.finance.mode=mode;
  const coin=city.coin+stats.income,rice=city.rice+stats.net;
  const tax=city.life.levy+stats.tax,pay=city.finance.pay+stats.report.pay;
  assert(pay>0&&pay<tax);advance();
  const r=city.life.last;assert.equal(r.pay,pay);assert.equal(r.tax,tax);
  assert.equal(city.coin,coin+tax-pay+(r.passed?r.amount:-r.amount)-r.gifts-r.sent);
  assert.equal(city.rice,rice-r.sacks);
  assert.equal(city.finance.pay,0);assert.equal(city.finance.coin,city.coin);
  assert.equal(city.finance.aid,r.sent+2*r.sacks);
  if(!mode){assert.equal(r.sent+r.sacks,0);assert.equal(aidBonus(),0)}
  else{assert(r.sent>0&&r.sacks>0);assert.equal(aidBonus(),12)}
  assert(valid(city));assert(!valid({...city,finance:{...city.finance,mode:3}}))
 }
 const old=clone(before);delete old.finance;old.life.priority=old.life.families[0][0];old.life.event={id:register.heads[0],kind:1,end:old.month+2};
 assert(valid(old));resume(old);assert.equal(city.life.priority,0);assert.equal(city.life.event.id,0);
 assert.equal(city.finance.coin,old.coin+old.life.levy);assert.equal(city.finance.rice,old.rice);
 const plan=reservePlan(stats,old.coin,old.rice);assert.equal(plan.sent+plan.sacks,0);
 assert(!valid({...city,finance:{...city.finance,pay:city.life.levy+1}}));
 console.log('通过：三档年结逐项对账、旧城积蓄和已记税款受保护、旧来信转为公议');
 resume(snapshot);
 for(let i=0;i<14;i++)put('bookshop');
 city.stock[12]=40;city.keepRetail=true;stats=calculate();
 const {coin,limit}=festivalPlan();assert.equal(coin,980);assert.equal(limit,445);
 city.festival=3;city.fairLimit=limit;city.nextFestival=city.month+6;city.keepRetail=false;
 stats=calculate();refresh();assert(stats.trade/2>limit);assert.equal(stats.fair,limit);assert(valid(city));
 resume(city);assert.equal(stats.fair,limit);for(let i=0;i<3;i++)advance();
 assert(!city.festival&&city.fairLimit===undefined);assert(festivalPlan().reason);assert(valid(city));
 console.log('通过：开灯会后恢复售货或重读存档不会放大增收，三个月后正常落幕');
 resume(snapshot);
 selectedResident=register.heads[0];const bio=bioOf(selectedResident);bio.ill=city.month;bio.recover=city.month+2;
 const state=JSON.stringify(city);
 for(const op of ['heal-'+selectedResident,'firstFamily','wishPlan','fulfil']){
  assert.equal(kinAction(op),false);assert.equal(civicAction(op),false)
 }
 assert.equal(JSON.stringify(city),state);
 for(let i=0;i<18;i++)advance();
 assert(register.inside.some(h=>h[6]>0));assert.equal(city.wishCount,0);
 assert(!city.logs.some(([,line])=>/结为恋人|成亲|辞世|添了孩子/.test(line)));
 assert(valid(city));console.log('通过：个人干预入口失效，心愿与生活自行推进，私事不挤占城务记录')
}
