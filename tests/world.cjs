// node tests/world.cjs — 仅在内存构建城池，不读取本地游戏进度。
const fs=require('node:fs'),path=require('node:path');
const sources=['expansion','scenes','chapters','workshops','households','kin','court','terrain','minds','materials','construction','model','people','routine','council'];
const src=sources.map(n=>fs.readFileSync(path.join(__dirname,'../src',n+'.js'),'utf8')).join('\n');
Function('assert','toast','refresh',src+'\n('+test.toString()+')()')(require('node:assert/strict'),()=>{},()=>{});
function test(){
 const original=structuredClone(city);
 const seen=new Set();
 function load(s){
  assert(valid(s));city=modernize(s);stats=calculate();initHouseholds();lifeMap=null;syncRoutines()
 }
 for(let style=0;style<landStyles.length;style++)for(let n=0;n<10;n++){
  const l=newLand('长安'+n,style),m=landMap(l),s=newCity(l);
  assert(valid(s),landCode(l)+' 初始城池');
  assert.equal(m.counts.reduce((p,n)=>p+n),121*121);
  for(const v of [FLOW,LAKE,PEAK,WOOD,FOOT]){
   assert(m.counts[v]>0,landCode(l)+' 应有'+landWords[v]);
   assert.equal(m.read(...m.points[v]),v)
  }
  assert(m.counts[0]+m.counts[4]+m.counts[5]>6500);
  seen.add(m.counts.join());
  assert.equal(m.tracks.length,l.params[0]);assert.equal(m.basins.length,l.params[1]);
  for(let i=LOW;i<=HIGH;i++){
   assert(m.read(i,1)!==PEAK&&m.read(1,i)!==PEAK);
   if(Math.abs(i-1)===60)assert(!river(i,1,l)&&!river(1,i,l))
  }
  for(const track of m.tracks){
   for(let i=4;i<=123;i++){
    const [x,y]=track[i].map(Math.round);
    assert(river(x,y,l),'河道不能断流 '+landCode(l)+' '+[x,y])
   }
  }
  if(n===0){
   const reconstructed=makeLand(structuredClone(l));
   for(let x=LOW;x<=HIGH;x++)for(let y=LOW;y<=HIGH;y++)assert.equal(m.read(x,y),reconstructed.read(x,y));
   load(s);
   for(let g=0;g<4;g++){
    const road=mainRoad(g);
    assert.equal(road.blocker,null);
    assert(road.cells.every(([x,y])=>!problem('road',x,y)))
   }
   const [x,y]=m.points[PEAK];
   assert(problem('road',x,y));assert(problem('home',x,y));assert(!valid({...city,cells:{...city.cells,[key(x,y)]:seedCell('road',x,y)}}));
   assert.equal(fee('road',...m.points[LAKE]),45);
   assert(problem('home',...m.points[LAKE]));
   const boost=(t,v)=>{
    const [x,y]=m.points[v],r={raw:0,bonus:''};landYield({x,y,t},r);return r.raw
   };
   assert.equal(boost('mine',FOOT),4);assert.equal(boost('herb',FOOT),3);assert.equal(boost('lumber',WOOD),4);
   let bank=null;
   for(let i=LOW;i<=HIGH&&!bank;i++)for(let j=LOW;j<=HIGH;j++){
    if(m.read(i,j)!==PEAK&&riverbank(i,j)&&bankName(i,j)==='湖岸'){bank=[i,j];break}
   }
   assert(bank);
   const r={rice:0,bonus:''};landYield({x:bank[0],y:bank[1],t:'fish'},r);assert.equal(r.rice,8);
   assert(fitsLand(seedCell('fish',...bank),city.land));
   assert(!fitsLand(seedCell('mill',0,0),city.land))
  }
 }
 assert.equal(seen.size,60);
 const q=structuredClone(original);delete q.land;load(q);
 assert(river(5,44)&&river(39,-24)&&!river(8,19)&&riverbank(-34,13));
 assert(valid(city));assert(fitsLand(seedCell('mill',4,15),undefined));
 for(const land of [null,{},newLand(''),newLand('<img>'),{...newLand(),params:[1,9,1,1]},{...newLand(),v:2}])assert(!valid({...q,land}));
 console.log('通过：60 张种子地图、重复生成、四门通路、湖岸选址与山林物产、旧城三渠和异常种子');
 city=newCity(newLand('市井'));city.life=freshLife();city.life.seed=1234;city.life.rng=1234;
 delete city.life;stats=calculate();
 city.life={...freshLife(),seed:1234,rng:1234};city.pop=0;
 for(const u of surveyHomes().values())for(let j=0;j<2;j++){makeFamily(4,doorOf(u.b));city.pop+=4}
 newDecree();stats=calculate();initHouseholds();lifeMap=null;syncRoutines();
 const skills=new Set(),places=new Set();
 let n=0,friendships=0;
 for(let i=0;i<8;i++){
  const daily=lifeMap;
  const before=JSON.stringify(city.life.minds);
  for(const [b,count] of [...daily.bookings,...daily.meals])assert(count<=roomFor(b));
  for(const a of daily.people.values()){
   const m=a.mind;skills.add(a.nature);
   assert(a.reason>0&&a.reason<=12&&a.need);
   if(a.reason===12)assert(a.partner&&a.out&&daily.people.get(a.partner)?.out===a.out);
   assert(priceOf(a.lunch)+priceOf(a.out)<=m.purse);
   assert(!a.child||!['bath','tavern'].includes(a.out?.t));
   assert(!a.out||daily.doors.has(a.out));
   if(a.out)places.add(a.out.t);
   if(m.friend){friendships++;assert(resident(m.friend))}
  }
  const clock=city.sunTime;city.sunTime=townDay()*180+153;
  stats=calculate();syncRoutines();const plan=JSON.stringify(city.life.minds);
  load(JSON.parse(JSON.stringify(city)));
  assert.equal(JSON.stringify(city.life.minds),plan,'黄昏读档行程不得改变');
  const funds=city.coin;
  city.sunTime=(townDay()+1)*180;settleDay();const result=city.life.yesterday;
  assert.equal(city.coin,funds+Math.floor(result.traded/5));assert.equal(result.income,city.coin-funds);
  assert.notEqual(before,JSON.stringify(city.life.minds));
  const paid=city.coin;settleDay();assert.equal(city.coin,paid);
  assert(valid(city));n+=result.traded;
 }
 assert.equal(skills.size,8);assert(places.size>=3);assert(friendships>0&&n>0);
 const frozen=JSON.stringify(city);calculate(seedCell('field',2,2));assert.equal(JSON.stringify(city),frozen);
 const bad=structuredClone(city);bad.life.minds[0][1]=101;assert(!valid(bad));
 const a=lifeMap.people.values().next().value;
 a.mind.purse=0;a.lunch=null;a.out=decideEvening(a,2);assert.equal(priceOf(a.out),0);
 const balance=a.mind.purse;const h=register.index.get(Math.floor(a.id/4));
 const prev=city.life.minds.find(r=>r[0]===a.id);h[5]+=5;startMind(a,prev);assert.equal(a.mind.purse,Math.min(99,prev[3]+5));
 console.log('通过：8 种性格、预算、席位、熟人、岁钱、黄昏读档、模拟 8 天消费，商税只入库一次')
}
