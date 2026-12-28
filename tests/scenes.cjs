// node tests/scenes.cjs — 使用独立内存城池，不会访问浏览器存档。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const scripts=['expansion','scenes','chapters','workshops','households','kin','court','terrain','minds','materials','construction','model','people'];
const code=scripts.map(n=>fs.readFileSync(path.join(__dirname,'../src',n+'.js'),'utf8')).join('\n');
vm.runInNewContext(code+'\n('+tests.toString()+')()',{assert:require('node:assert/strict'),console,toast(){},refresh(){},structuredClone});
function tests(){
 const base=structuredClone(city);delete base.land;
 const put=(t,x,y,skin=0)=>city.cells[key(x,y)]={...seedCell(t,x,y),skin};
 const old=structuredClone(base);
 delete old.paving;delete old.found;delete old.unreadViews;
 assert(valid(old));modernize(old);assert.equal(old.paving,0);assert.equal(old.found.length,0);
 assert.equal(categories.length,5);assert(categories.every(([,items],i)=>items.length===(i===1?19:18)));
 assert.equal(new Set(categories.flatMap(([,items])=>items)).size,91);
 const all=categories.flatMap(([,items])=>items);
 assert.equal(opening.size,91);assert(all.every(t=>opening.has(t)));
 assert.equal(all.filter(t=>requirement(t)===0).length,6);
 assert.equal(all.filter(t=>requirement(t)<=1).length,14);
 for(const [n,need] of [[0,'home field market tea well garden'],[1,'mill'],[3,'school'],[4,'tower opera'],
    [5,'wharf post bazaar mulberry weaver kiln pit'],[6,'watch clinic'],[7,'smith lumber mine carpenter paper print'],
    [8,'herb tonic apiary teaFarm dryer'],[9,'pharmacy bookshop candy furnisher'],[11,'grand']]){
  for(const t of need.split(' '))assert(requirement(t)<=n,t+' 开放太晚')
 }
 assert(!valid({...base,tutor:{...base.tutor,step:11}}));
 delete old.tutor;delete old.gradual;city=old;
 assert(valid(old));assert.equal(requirement('market'),0);assert.equal(requirement('mill'),1);assert.equal(requirement('bamboo'),0);
 city=structuredClone(base);
 console.log('通过：六种起步、首令开放十四种、后续生产线解锁次序和旧城保留')
 assert.equal(wonders.length,24);assert.equal(new Set(wonders.map(w=>w[0])).size,24);
 assert.equal(new Set(Array.from({length:36},(_,i)=>roadName(i))).size,36);
 for(let n=0;n<36;n++){
  old.cells['1,1'].skin=old.paving=n;
  assert(valid(old))
 }
 old.cells['1,1'].skin=36;assert(!valid(old));
 for(const found of [[0,0],[24],[-1],['3'],42])assert(!valid({...base,found}));
 assert(!valid({...base,paving:36}));assert(!valid({...base,paving:1.5}));
 assert(valid({...base,found:wonders.map((_,i)=>i)}));
 console.log('通过：旧城兼容、91 种选项、36 种路面、无效外观和图鉴记录校验');
 for(const [i,[name,a,l,r,,field,bonus]] of wonders.entries()){
  city=structuredClone(base);
  city.quest=12;
  delete city.cells['2,0'];
  delete city.cells['2,-2'];
  delete city.cells['0,2'];
  const anchor=put(a,3,0),left=put(l,4,0),road=r.startsWith('road');
  const right=road?put('road',4,1,+r.slice(4)+30):put(r,4,2);
  for(const t of [a,l,r])assert(needName(t),name);
  assert(valid(city),name+' 样例不合法');
  stats=calculate();
  assert(stats.views.sets.has(i),name+' 没有生效');
  assert.equal(stats.views.total[field],bonus,name);
  assert.equal(stats.views.sets.get(i)[0],anchor);
  assert.equal(stats.views.sets.get(i)[1],left);
  assert.equal(stats.views.sets.get(i)[2],right);
  if(road){
   right.skin=0;assert(!calculate().views.sets.has(i));right.skin=+r.slice(4);
   assert(calculate().views.sets.has(i))
  }
  delete city.cells[key(left.x,left.y)];
  assert(!calculate().views.sets.has(i),name+' 缺少邻景仍生效');
  city.cells[key(left.x,left.y)]=left;
  delete city.cells[key(anchor.x,anchor.y)];
  const before=JSON.stringify(city);
  assert(!calculate().views.sets.has(i));
  assert(calculate(anchor).views.sets.has(i));
  assert.equal(JSON.stringify(city),before,'虚拟建造写入了存档')
 }
 console.log('通过：24 组逐项实地搭配、收益、拆散、预估与不同纹饰');
 city=structuredClone(base);
 put('lotus',12,12);put('moonGate',14,14);put('stoneLamp',10,10);
 const mood=calculate();assert.equal(mood.views.total.mood,4);
 assert.equal(mood.mood,58);assert(mood.live.has('12,12'));
 put('lotus',30,30);put('moonGate',31,30);put('stoneLamp',29,31);
 assert.equal(calculate().views.total.mood,4);
 delete city.cells['12,12'];assert.equal(calculate().views.sets.get(2)[0].x,30);
 delete city.cells['30,30'];put('lotus',12,13);assert(!calculate().views.sets.has(2));
 put('bamboo',-1,3);put('road',1,2,29);const withPath=calculate().rich;
 assert(calculate().views.sets.has(23));city.cells['1,2'].skin=0;assert.equal(withPath-calculate().rich,30);assert(!calculate().views.sets.has(23));
 city=structuredClone(base);
 const market=put('market',-1,2);const s=calculate();put('peony',-1,3);
 const after=calculate();assert.equal(after.income-s.income,42);assert.equal(after.rich-s.rich,6);
 market.closed=true;assert(!calculate().views.sets.has(0));
 market.closed=false;city.pop=0;assert(!calculate().views.sets.has(0));
 city.pop=32;delete city.cells['-1,1'];assert(!calculate().views.sets.has(0));
 console.log('通过：对角两格、同名不叠加、迁移主景、民心和月收、换路、停工缺工及断路')
}
