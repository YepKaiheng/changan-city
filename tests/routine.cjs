// node tests/routine.cjs — 使用独立内存城池，不会访问浏览器存档。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const scripts=['expansion','scenes','chapters','workshops','households','kin','court','terrain','minds','materials','construction','model','people','routine','lights'];
const code=scripts.map(n=>fs.readFileSync(path.join(__dirname,'../src',n+'.js'),'utf8')).join('\n');
vm.runInNewContext(code+'\n('+tests.toString()+')()',{assert:require('node:assert/strict'),console,toast(){},refresh(){},structuredClone});
function tests(){
 function populate(){
  city=newCity();city.life=freshLife();city.life.seed=1546;
  city.month=2;city.quest=12;
  city.cells['-1,2']=seedCell('school',-1,2);
  city.cells['2,2']=seedCell('park',2,2);
  city.cells['4,0']=seedCell('home',4,0);
  city.cells['7,0']=seedCell('tea',7,0);
  city.pop=0;stats=calculate();
  for(const b of stats.active.filter(b=>isHome(b.t))){
   const n=stats.yields[key(b.x,b.y)].beds;
   for(let i=0;i+4<=n;i+=4){makeFamily(4,doorOf(b));city.pop+=4}
  }
  newDecree();refreshMap()
 }
 function refreshMap(){
  stats=calculate();settleHousing(false);syncRoutines()
 }
 function check(){
  assert(valid(city),'存档校验');
  assert.equal(lifeMap.people.size,city.pop);
  assert.equal(city.life.posts.length,stats.labor-stats.free);
  assert.equal(new Set(city.life.posts.map(p=>p[0])).size,city.life.posts.length);
  const roles=new Set();
  for(const b of stats.active)if(jobs[b.t]||stats.services.posts.has(key(b.x,b.y))){
   const {crew}=lifeMap.posts.get(doorOf(b));assert.equal(crew.length,jobs[b.t]?.[1]||stats.services.posts.get(key(b.x,b.y)));
   for(const a of crew){
    assert.equal(b,a.job);assert(!a.child);assert(a.role);
    assert(!roles.has(a.id));roles.add(a.id)
   }
  }
  for(const a of lifeMap.people.values()){
   assert.equal(resident(a.id).child,a.child);
   assert(a.role&&a.work&&a.home);
   const plan=itinerary(a);
   assert.equal(plan[0].site,a.home);assert.equal(plan.at(-1).site,a.home);
   let last=4,place=a.home;
   for(const q of plan){
    assert.equal(last,q.start);assert(q.end>q.start&&q.end<=28);
    last=q.end;
    if(q.route){
     assert.equal(q.route[0],place);
     assert.equal(q.route.at(-1),q.site);
     for(let i=0;i<q.route.length;i++){
      const b=q.route[i];assert.equal(at(b.x,b.y),b);
      if(i>0)assert.equal(distance(b,q.route[i-1]),1);
      if(i>0&&i<q.route.length-1){
       assert(['hall','road'].includes(b.t));assert(stats.live.has(key(b.x,b.y)))
      }
     }
     place=q.site
    }else assert.equal(q.site,place)
   }
   assert.equal(last,28);
   for(const h of [0,2,3.99,4,5.7,6,7.2,8,9,12,14,16,18,20,22,23.99]){
    const p=streetPosition(a,h);
    assert(Number.isFinite(p.x)&&Number.isFinite(p.y));
    if(h<5||h>=23)assert.equal(p.s.kind,'home')
   }
  }
 }
 populate();check();
 assert.equal(stats.labor,city.pop/2);
 assert(Object.keys(jobs).every(t=>workingRoles[t]));
 const all=Array.from(lifeMap.people.values());
 assert(all.some(a=>a.child));assert(all.filter(a=>a.child).every(a=>a.work.t==='school'));
 assert(all.some(a=>a.out?.t==='tea'));assert(all.some(a=>a.out?.t==='park'));
 const riverWork=all.find(a=>a.job===at(7,0));assert(riverWork);
 assert(itinerary(riverWork).some(q=>q.route?.some(b=>river(b.x,b.y))));
 assert(all.some(a=>itinerary(a).some(q=>q.kind==='play'&&q.start<14)));
 assert.equal(townHour(),7.5);const first=townDay();city.part=19.999;
 const prevHour=townHour();city.month++;city.part=0;
 assert(Math.abs(townHour()-prevHour)<.001);assert.equal(first,townDay());
 assert(skyAt(12).night===0&&skyAt(21).night===1&&skyAt(19).amber>.9);
 assert(skyAt(21).lamps===1&&skyAt(7.5).lamps===0);
 const beforeClock=structuredClone(city);
 const close=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' 与 '+b+' 应一致');
 for(const month of [2,3,4,5,22,23])for(let n=0;n<160;n++){
  const part=n/8;
  const old={...beforeClock,month,part};delete old.sunTime;
  city=modernize(old);
  close(townHour(),(((month+1)%3)*8+part*8/20+7.5)%24);
  assert.equal(townDay(),Math.floor((month+1+part/20+3.5/8)/3));
  assert.equal(modernize(structuredClone(city)).sunTime,city.sunTime)
 }
 for(const bad of [-1,'12',Infinity,NaN,null])assert(!valid({...beforeClock,sunTime:bad}));
 for(const rate of [0,.35,1,2,4]){
  city=structuredClone(beforeClock);
  for(let i=0;i<16;i++)tickCity(.25,rate);
  close(city.sunTime-beforeClock.sunTime,4*Math.min(1,rate));
  close(city.part,4*rate)
 }
 city=structuredClone(beforeClock);
 const duration=[0,0,0,0];
 let last=0;
 for(let i=0;i<1800;i++){
  city.sunTime=beforeClock.sunTime+(i+.5)/10;
  const light=skyAt(townHour());
  const slot=light.night===0?0:light.night===1?2:light.amber>0?1:3;
  duration[slot]++;
  assert(Math.abs(light.night-last)<.011,'明暗不能跳变');
  if(slot===1)assert(light.night>=last);
  if(slot===3)assert(light.night<=last);
  last=light.night
 }
 assert.deepEqual(duration,[1320,180,120,180]);
 city=structuredClone(beforeClock);
 console.log('通过：180 秒昼夜、双向 18 秒渐变、12 秒深夜、暂停、倍率与旧档时辰迁移');
 console.log('通过：居民、岗位、儿童入学、跨河通勤、午歇、饮茶、游园、回家及跨月昼夜连续性');
 const record=JSON.stringify(city);
 const posts=JSON.stringify(city.life.posts);lifeMap=null;city=JSON.parse(record);
 refreshMap();check();assert.equal(JSON.stringify(city.life.posts),posts);
 const before=JSON.stringify(city);calculate(seedCell('market',-2,3));assert.equal(JSON.stringify(city),before);
 city.cells['7,0'].closed=true;refreshMap();check();assert(!lifeMap.posts.has(doorAt(7,0)));
 city.cells['7,0'].closed=false;delete city.cells['5,1'];refreshMap();check();
 assert(!lifeMap.posts.has(doorAt(7,0)));
 city.cells['5,1']=seedCell('road',5,1);refreshMap();check();assert(lifeMap.posts.has(doorAt(7,0)));
 const school=at(-1,2);delete city.cells[key(school.x,school.y)];refreshMap();check();
 assert([...lifeMap.people.values()].filter(a=>a.child).every(a=>a.home===a.work));
 for(const b of Object.values(city.cells))if(b.t==='road')delete city.cells[key(b.x,b.y)];
 refreshMap();check();assert.equal(city.pop,0);
 console.log('通过：存读留任、预览无副作用、停业、断路、复工、在家习字、全城迁出');
 populate();
 for(let n=0;n<144;n++){
  city.rice=10000;for(let j=0;j<80;j++)tickCity(.25,1);syncRoutines();check()
 }
 console.log('通过：连续十二年存档校验，岗位与实际用工一致，路径无跨格穿行')
}
