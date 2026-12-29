// node tests/civic.cjs — 使用独立内存城池，不会访问浏览器存档。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const scripts=['expansion','scenes','chapters','workshops','households','kin','court','terrain','minds','materials','construction','model','people'];
const code=scripts.map(n=>fs.readFileSync(path.join(__dirname,'../src',n+'.js'),'utf8')).join('\n');
vm.runInNewContext(code+'\n('+tests.toString()+')()',{assert:require('node:assert/strict'),console,toast(){},refresh(){},structuredClone});
function tests(){
 const clone=structuredClone,original=clone(city);
 delete original.land; // 本组沿固定的旧城坐标拆路迁户，种子地图另测。
 const load=s=>{city=clone(s);stats=calculate();initHouseholds()};
 const check=()=>{
  assert(valid(city),'存档必须有效');
  assert.equal(city.pop,residentsOf(register.inside));
  assert(city.pop<=stats.cap);
  let sum=0;
  for(const [id,u] of register.homes){
   assert(u.free>=0&&stats.live.has(key(u.b.x,u.b.y)));
   for(const h of u.families){assert.equal(h[2],id);sum+=h[1]}
   assert.equal(residentsOf(u.families),u.seats-u.free)
  }
  assert.equal(sum,city.pop);
  assert(register.outside.every(h=>h[2]===0))
 };
 const update=()=>{stats=calculate();settleHousing();check()};
 const turn=()=>{advance();check()};
 check();
 const snapshot=JSON.stringify(city),p=resident(register.heads[0]);
 load(JSON.parse(snapshot));assert.equal(resident(p.id).name,p.name);assert.equal(resident(p.id).story,p.story);
 const old=clone(original);delete old.life;assert(valid(old));load(old);check();assert.equal(city.pop,32);
 const bad=clone(original);bad.life.families[0][1]=20;assert(!valid(bad));
 for(let i=0;i<20;i++)turn();
 assert.equal(city.pop+[...register.homes.values()].reduce((s,u)=>s+u.free-roomLeft(u),0),stats.cap);
 const home=register.homes.values().next().value,ids=home.families.map(h=>h[0]),cap=city.pop;
 const oldHome=home.b,next=seedCell('home',-1,2);
 moveHousehold(oldHome,next);delete city.cells[key(oldHome.x,oldHome.y)];city.cells['-1,2']=next;update();
 assert(ids.every(id=>register.index.get(id)[2]===doorOf(next)));
 for(const [k,b] of Object.entries(city.cells))if(isHome(b.t))delete city.cells[k];
 update();assert.equal(city.pop,0);
 for(let i=0;i<6;i++)turn();
 assert.equal(city.pop,0);assert.equal(stats.tax,0);assert.equal(stats.labor,0);
 city.cells['-10,4']=seedCell('home',-10,4);update();turn();assert.equal(city.pop,0);
 for(let y=2;y<4;y++)city.cells[key(-10,y)]=seedCell('road',-10,y);
 update();assert.equal(city.pop,0);
 const first=register.outside.find(h=>h[1]<=stats.migration);
 city.life.priority=register.outside.at(-1)[0];modernize(city);settleHousing();assert.equal(city.life.priority,0);
 turn();assert(first[2]>0);assert(city.pop<=3);
 delete city.cells['-10,3'];update();assert.equal(city.pop,0);
 city.cells['-10,3']=seedCell('road',-10,3);update();turn();assert(city.pop>0);
 console.log('通过：住房、迁移、自动候迁、断路、恢复与旧城导入');
 load(original);
 city.rice=0;
 for(const [k,b] of Object.entries(city.cells))if(b.t==='field')delete city.cells[k];
 update();turn();assert(city.pop<32);
 for(const success of [false,true]){
  load(original);let tax=0;
  city.life.gift=5;
  while(city.month<11){city.policy=city.month%3;stats=calculate();tax+=stats.tax;turn();assert.equal(city.life.levy,tax)}
  const a=city.life.audit;a.kind=0;a.target=success?1:99999;
  const pop=city.pop,before=city.coin+stats.income,net=success?a.reward:-a.fine;
  tax+=stats.tax;turn();
  const r=city.life.last;
  assert.equal(r.tax,tax);assert.equal(r.passed,success);assert.equal(r.gifts,pop*5);
  assert.equal(city.coin,before+tax+net-pop*5);assert.equal(city.life.levy,0);
  assert.notEqual(city.life.audit.kind,0);assert.equal(city.life.audit.due,23);
  const rate=stats.tax;turn();assert.equal(city.life.levy,rate);
 }
 console.log('通过：缺粮、逐月计税、年末发钱、考核奖惩、跨年换题');
 for(let kind=0;kind<incidents.length;kind++)for(const choice of [0,1]){
  load(original);
  const e=city.life.event={kind,id:register.heads[0],end:city.month+2};
  const c=incidents[kind][2+choice],coin=city.coin,rice=city.rice;
  assert(decideIncident(choice));assert(!decideIncident(choice));assert.equal(city.coin,coin+c[1]);assert.equal(city.rice,rice+c[2]);
  assert.equal(civicMood(),c[3]);assert.equal(city.life.memories[0][0],0);check();
  for(let i=0;i<3;i++)turn();assert.equal(civicMood(),0)
 }
 load(original);turn();assert(city.life.event);
 for(let i=0;i<3;i++)turn();assert(!city.life.event);
 for(let i=0;i<120;i++){if(city.life.event)decideIncident(1);turn();if(i%11===0)load(city)}
 console.log('通过：十类事件全部选项、不可重复领取、到期、十年存读');
}
