// node tests/families.cjs  在独立城池内验证家庭成员、长期人口、关系、材料与交易。
const fs=require('node:fs'),path=require('node:path');
const sources=['expansion','scenes','chapters','workshops','households','kin','court','terrain','minds','materials','construction','model','people','routine','kinPanel'];
const code=sources.map(n=>fs.readFileSync(path.join(__dirname,'../src',n+'.js'),'utf8')).join('\n');
const restart=Function('localStorage',code+'\nreturn city;');
Function('assert','toast','restart',code+'\nfunction refresh(){syncRoutines()}\n('+test.toString()+')()')(require('node:assert/strict'),()=>{},restart);
function test(){
 const clone=structuredClone;
 function load(s){
  assert(valid(s),'无效存档，月序 '+s.month);city=modernize(s);stats=calculate();initHouseholds();lifeMap=null;syncRoutines()
 }
 function setup(){
  city=newCity(newLand('长安人家',5));city.life=freshLife();
  city.life.seed=1234;city.life.rng=1234;city.pop=0;city.quest=12;
  for(const [x,y] of [[-1,2],[-2,2],[0,-2],[2,2],[-4,-3],[3,0]])if(!at(x,y))city.cells[key(x,y)]=seedCell('home',x,y);
  stats=calculate();
  for(const u of surveyHomes().values()){
   for(const size of [1,1,1,3]){makeFamily(size,doorOf(u.b));city.pop+=size}
  }
  stats=calculate();newDecree();initHouseholds();syncRoutines()
 }
 function check(){
  assert(valid(city),'无效存档，月序 '+city.month);
  assert.equal(city.pop,residentsOf(register.inside));assert.equal(city.pop,lifeMap.people.size);
  assert.equal(city.life.posts.length,stats.labor-stats.free);
  const individual=new Set();
  for(const h of city.life.families)for(const id of members(h)){
   assert.equal(h,familyOf(id));assert(!individual.has(id));individual.add(id);
   const p=bioOf(id);
   assert.equal(p.died,undefined);assert.equal(resident(id).age,yearsOld(p));
   if(p.mate){assert.equal(bioOf(p.mate).mate,id);assert.equal(familyOf(p.mate),h)}
   if(p.ill||yearsOld(p)<16||yearsOld(p)>=65)assert(!lifeMap.people.get(id)?.job)
  }
  for(const u of register.homes.values()){
   assert(u.free>=0);assert.equal(u.seats,u.free+residentsOf(u.families))
  }
  for(const [a,b,,since] of city.life.ties)if(since){
   assert(!related(a,b));assert(yearsOld(bioOf(a))>=18&&yearsOld(bioOf(b))>=18)
  }
 }
 setup();check();
 const initial=clone(city);const people=register.heads.slice(),[a,b]=people;
 bioOf(a).female=false;bioOf(b).female=true;
 const names=[resident(a).name,resident(b).name];
 const pair=[a,b,77,1];city.life.ties.push(pair);
 familyOf(a)[6]=1;familyOf(a)[5]=12;
 const priorBirth=bioOf(a).born;bioOf(a).born=city.month-17*12;
 assert(!marryPair(pair));bioOf(a).born=priorBirth;
 assert(marryPair(pair));assert.equal(familyOf(a),familyOf(b));assert.equal(giftTotal(familyOf(a),a),12);
 assert(personalWish(resident(a)).fulfilled);
 const family=familyOf(a);assert.deepEqual([resident(a).name,resident(b).name],names);
 bioOf(b).due=city.month+1;
 const door=family[2];newborn(b,family,bioOf(b));
 const child=members(family)[2];assert.equal(yearsOld(bioOf(child)),0);assert.equal(giftTotal(family,child),0);assert(related(a,child));
 stats=calculate();settleHousing();syncRoutines();check();
 const childName=resident(child).name;
 assert.equal(childName[0],names[0][0]);
 assert(!Object.keys(city.life.book).some(k=>+k!==child&&resident(+k).name===childName));
 assert.equal(lifeMap.people.get(child).role,'幼童');
 assert(relationshipList(child).some(q=>q.p.id===b&&q.label==='母亲'));
 passAway(a);stats=calculate();settleHousing();syncRoutines();check();
 assert.equal(familyOf(child)[2],door);assert.equal(familyOf(a),undefined);assert.equal(bioOf(b).mate,undefined);
 assert(relationshipList(child).some(q=>q.p.id===a));assert.equal(resident(a).name,names[0]);
 load(clone(city));check();assert.equal(resident(b).name,names[1]);assert.equal(resident(child).name,childName);
 const saved=JSON.stringify(city),reopened=restart({getItem:k=>k===SAVE?saved:null});
 assert.deepEqual(reopened.life.book,JSON.parse(saved).life.book,'游戏启动时应能恢复带新生儿和故人的档案');
 const corrupt=clone(city);corrupt.life.book[child].parents=[child,b];assert(!valid(corrupt));
 console.log('通过：成年限制、婚后独立户籍、搬迁保留姓名和心愿、出生、丧偶、故人关系及存读');
 load(initial);
 let born=0,passed=0,weddings=0,ill=0,cured=0,love=0;
 for(let i=0;i<1200;i++){
  city.rice=10000;
  for(let n=0;n<80;n++)tickCity(.25,1);
  check();
  for(const [m,type,id] of city.life.chronicle)if(m===city.month){
   if(type===0)love++;if(type===1)weddings++;if(type===2){
    const name=resident(id).name;
    assert(!Object.keys(city.life.book).some(k=>+k<id&&fullName(+k)===name));
    born++
   }
   if(type===3)ill++;if(type===4)cured++;if(type===5)passed++
  }
  if(i%51===0)load(JSON.parse(JSON.stringify(city)))
 }
 assert(love&&weddings&&born&&passed&&ill&&cured);
 console.log('通过：百年城池逐月校验',{love,weddings,born,ill,cured,passed});
 load(initial);
 const old=clone(initial);old.stock=old.stock.slice(0,16);delete old.felled;delete old.life.book;delete old.life.ties;delete old.life.chronicle;
 load(old);assert.equal(city.stock.length,17);assert.equal(city.stock[STONE],24);
 const [x,y]=nearMaterial(STONE,0,0),coin=city.coin,stock=city.stock[STONE];
 assert(!fitsLand(seedCell('quarry',x,y),city.land));collect(STONE,x,y);
 function collect(n,x,y){
  const j=manualOrder(n,x,y);assert(j);assert(!manualOrder(n,x,y));
  const old=city.stock[n];
  for(let i=0;i<2400&&city.sites.includes(j);i++){assert.equal(city.stock[n],old);tickSites(.1)}
  assert(!city.sites.includes(j),'采集任务未完成 '+jobState(j))
 }
 assert.equal(landAt(x,y),FOOT);assert.equal(city.coin,coin-12);assert.equal(city.stock[STONE],stock+8);
 const rock=seedCell('quarry',x,y);city.cells[key(x,y)]=rock;
 assert(valid(city));load(clone(city));assert.equal(landAt(x,y),FOOT);
 const yieldInfo={};expandYield(rock,yieldInfo,{},city.coin);assert(yieldInfo.raw>=10);
 const tree=[-2,-2],wood=city.stock[TIMBER];assert(forestHere(...tree));collect(TIMBER,...tree);assert(!manualOrder(TIMBER,...tree));
 assert.equal(city.stock[TIMBER],wood+6);load(clone(city));assert(!forestHere(...tree));
 city.month+=12;regrowForest();assert(forestHere(...tree));
 const before=JSON.stringify(city);calculate(seedCell('home',4,-1));assert.equal(JSON.stringify(city),before);
 city.stock[STONE]=0;assert(!spendMaterials('home'));assert.equal(city.stock[TIMBER],wood+6);
 assert(!tradeGoods(STONE,false));assert(tradeGoods(STONE,true));assert(spendMaterials('home'));assert.equal(city.stock[STONE],4);
 assert(spendMaterials('market',1));assert.equal(city.stock[STONE],2);
 city.stock[TIMBER]=stats.supply.capacity;assert(!tradeGoods(TIMBER,true));assert(!manualOrder(TIMBER,...tree));
 assert(tradeGoods(TIMBER,false));city.coin=0;assert(!tradeGoods(STONE,true));
 assert(!valid({...initial,land:{...initial.land,dug:{'0,0':1}}}));
 console.log('通过：旧库存迁移、开山落档、取材不可重复、树木再生、建材扣费、仓储和商队交易')
}
