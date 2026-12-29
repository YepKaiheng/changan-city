let highway=0;
function locked(t){return requirement(t)>city.quest||t==='grand'&&!builtProject(4)}
function lockText(t){
 if(t==='grand'&&city.quest>=requirement(t))return '先完成营造司的宫城营造';
 return '完成「'+goals()[requirement(t)-1]?.[0]+'」后可建造'
}
function budgetPanel(){
 const s=stats,f=city.finance,l=city.life,crew=s.services.crew;
 const plan=reservePlan(s,city.coin,city.rice),staffed=s.labor-s.free-crew;
 const rows=[];
 const roles=new Map();
 for(const b of s.active){
  const n=s.services.posts.get(key(b.x,b.y));
  if(!n)continue;
  const job=serviceJobs[b.t][0];roles.set(job,(roles.get(job)||0)+n)
 }
 for(const [name,n] of roles)rows.push(name+' '+n+' 人');
 const meter=(n,k)=>'<i style="width:'+(s.labor?n*100/s.labor:0)+'%;background:'+k+'"></i>';
 const options=['全部留存','常例赈济','优先赈济'];
 const target=f.mode?group(
  row('府库留存底线',Math.max(f.coin,plan.cash).toLocaleString()+' 文'),
  row('粮仓留存底线',Math.max(f.rice,plan.grain).toLocaleString()+' 石'),
  row('按当前结余试算赈济',num(plan.sent)+' 文 · '+num(plan.sacks)+' 石')):'';
 return '<h3>全城用工 · '+s.labor+' 人</h3>'+
  '<div class="staffBar">'+meter(staffed,'#2d7969')+meter(crew,'#a8492e')+meter(s.free,'#d19b41')+'</div>'+
  '<div class="staffKey"><b>工坊 '+staffed+'</b><b>坊务 '+crew+'</b><b>机动 '+s.free+'</b></div>'+
  (rows.length?'<details class="crewList"><summary>查看坊务分工</summary><p>'+rows.join('　')+'</p></details>':'')+
  '<p>第三令后，工坊先招人。富余劳力可到学堂、医馆和街坊等处当值，每十人增加一点民心，最多五点。新工坊开张时自动调回。</p>'+
  group(row('每月计俸 · 腊月结清',num(s.report.pay)+' 文'),row('每月班饭 · 先留三个月口粮',s.report.meals+' 石'),row('含税扣俸月收',signed(s.income+s.netTax)+' 文'),row('每月余粮',signed(s.net)+' 石',s.net<0?'bad':''))+
  (city.keepRetail&&city.quest>=9?'<p class="bad">专卖店正在囤货。交付工程材料后可在工坊恢复售货。</p>':'')+
  '<h3>岁末余钱与余粮</h3>'+
  actions(...options.map((v,i)=>button('reserves'+i,v,i===f.mode?'selected':'light')))+
  (city.quest<4?'<p>第四令后才开始调拨，现可预选。攒钱修大工程时可选「全部留存」。</p>':'')+
  (f.mode?'<p>腊月先结税俸、考核与岁钱，再向邻州调拨。钱粮分别计算，仅将超过留存底线的部分拨出'+(f.mode===1?'九成':'全部')+'。留存底线取年初存量和城务储备中的较高值。实际以腊月结算后为准。</p>'+target:
   '<p>岁末保留全部余钱余粮，适合筹备大型工程。班饭、俸钱与岁钱仍照常结算。</p>')+
  (l.last?row('上年赈济',num(l.last.sent||0)+' 文 · '+num(l.last.sacks||0)+' 石'):'')+
  row('累计善款折合',num(f.aid)+' 文 · 车速 +'+aidBonus()+'%')+
  '<p>每石折两文。每满五千文，邻州协助维护驿路，车队加速 1%，上限 12%。</p>'+
  actions(button('industry','调度工坊','light'),button('yearbook','查看岁报','light'),button('ledger','城务收支','light'))
}
function renewalPanel(){
 const {level,crew,coin,rice,reason}=renewalPlan();
 return '<h3>坊巷整修　'+level+' / 8 期</h3><p>每期从机动劳力和坊务人员中临时召集人手，修好坊巷后归还。攒钱时可在「钱粮与用工」里选择全部留存。每期增加 1 点民心，建造和升级施工速度提升 4%。不影响运输和开采。</p>'+
  group(row('已获加成','民心 +'+level+' · 施工 +'+4*level+'%'),...(level<8?[
   row('本期劳力 / 可调',crew+' / '+(stats.free+stats.services.crew)+' 人'),row('钱粮预算',num(coin)+' 文 · '+num(rice)+' 石'),
   actions(button('budget','钱粮与用工','light'),button('renewTown',reason||'拨款整修第'+chinese(level+1)+'期','',!!reason))]:[]))
}
function publicWorks(){
 return '<h3>长安营造司　'+city.works.length+' / 5</h3><p>用工坊积攒的材料兴建公共工程，效果永久保留。缺材料时可在工坊切换至囤货，并调整陶土和木材的用途。</p>'+
 actions(button('industry','工坊库存','light'),button('catalogue','建筑图鉴'))+
 projects.map(([name,cost,parts,benefit],i)=>{
  let state=projectProblem(i),done=builtProject(i);
  return '<div class="group">'+row(name,done?'已竣工':val('coin',num(cost)),'good')+'<p>'+benefit+'</p>'+
   (done?'':'<div class="parts">'+parts.map(([j,k])=>'<span class="'+(city.stock[j]<k?'bad':'good')+'">'+resources[j]+' '+city.stock[j]+'/'+k+'</span>').join('')+'</div>'+
   actions(button('fund'+i,state||'交付钱粮物料','',!!state)))+'</div>'
 }).join('')+(city.quest>=7?renewalPanel():'')
}
function policyPanel(){
 const s=stats;
 return '<h3>民心 '+s.mood+' / 100</h3>'+group(row('每月人丁税',val('coin',s.tax+' 文')),row('坊务俸钱',s.report.pay+' 文'),row('坊务带来的民心','+'+s.report.benefit),row('医疗、巡守与便民覆盖','+'+s.report.coverage+' 民心'),row('民心对迁入上限的影响',signed(s.report.shift)+' 人'),row('当前迁入上限',s.migration+' 人/月'))+
 '<p>每人每月记税 1、2 或 3 文，腊月末统一入库。轻徭使民心增加 14，重税减少 20。民心达到 65 或 80，迁入上限分别提高 1 人或 3 人。低于 40 时减少 2 人。</p>'+
 row('岁钱与坊间事件',signed(civicMood())+' 民心')+row('昨日街坊心情',signed(s.report.neighbourMood)+' 民心')+actions(button('day','查看街坊心声','light'))+actions(button('yearbook','岁末发钱 · 每人 '+city.life.gift+' 文','light'))+
 actions(...policies.map((t,i)=>button('tax'+i,t,i===city.policy?'selected':'light')))+
 '<h3>时令与民生</h3>'+group(row(seasonName()+'季粮食产量系数',s.report.seasonRate+'%'),row('御河疏浚',builtProject(0)?'产量 +10%':'未竣工'),row('每月居民口粮',s.report.residents+' 石'),row('店铺与粥棚用粮',s.report.feeding+' 石'),row('坊务班饭',s.report.meals+' 石'))+
 '<p>秋收增加两成，冬季减产两成。建医馆、望楼、浴堂、武候铺覆盖住宅，或搭粥棚、办灯会都能提高民心。缺粮会减少 30 点民心。</p>'+
 actions(button('ledger','城务','light'),button('works','营造司'))
}
function mainRoad(i){
 const [,x,y]=gates[i],dx=Math.sign(x-1),dy=Math.sign(y-1),cells=[];
 let cost=0,blocker=null;
 for(let a=1,b=1;inTown(a,b);a+=dx,b+=dy){
  const c=at(a,b)||orderHere(a,b);
  if(!c){cost+=fee('road',a,b);cells.push([a,b])}
  else if(c.t!=='road'&&!blocker)blocker=c
 }
 return {cells,cost,blocker}
}
function roadPlan(){
 const [name]=gates[highway],{cells,cost,blocker}=mainRoad(highway);
 return '<h3>修通'+name+'官道</h3><p>沿官署前的主街直达城门，保留已经铺好的道路。水上架桥每格 45 文，陆路每格 10 文。</p>'+
 group(row('新铺路面',roadName(city.paving)),row('新铺格数',cells.length+' 格'),row('其中桥面',cells.filter(([x,y])=>river(x,y)).length+' 格'),row('总费用',val('coin',cost+' 文')),row('现有铜钱',val('coin',num(city.coin)+' 文')))+
 (blocker?'<p class="bad">路上有'+label(blocker.t)+'。可迁移后再修，或自己铺路绕开。</p>'+actions(button('obstacle','前往查看')):
 actions(button('gates','返回','light'),button('roadBuy',cost>city.coin?'铜钱不足':'确认修通','',cost>city.coin||!cells.length)))
}
function travelPanel(){
 return '<h3>长安城 · 121 × 121 格</h3><canvas id="survey" width="520" height="270" title="点选目的地"></canvas>'+
 terrainOverview()+'<p>点击地图即可前往。每座驿站从每条连通的官道获得 18 文月收。</p>'+
 gates.map(([name],i)=>'<div class="gateRow"><b>'+name+'</b><span class="'+(stats.links[i]?'good':'bad')+'">'+(stats.links[i]?'已通':'未通')+'</span>'+button('jump'+i,'前往','light')+(stats.links[i]?'':button('route'+i,'修官道'))+'</div>').join('')+
 '<h3>五地物产</h3>'+estate.map(([name,,,info],i)=>'<button class="regionLink" data-do="area'+i+'"><b>'+name+'</b> '+info+' ›</button>').join('')+
 actions(button('centerMap','回到官署'),button('lay','手动铺路','light'))
}
function councilAction(a){
 if(a==='renewTown'){
  const {coin,rice,reason}=renewalPlan();
  if(!reason){
   city.coin-=coin;city.rice-=rice;city.renewal++;
   log('坊巷整修第'+chinese(city.renewal)+'期竣工，民心 +1，施工速度 +4%。');
   stats=calculate();refresh();save();show('works');toast('坊巷整修完成 · 施工速度已提升 '+city.renewal*4+'%')
  }
  return true
 }
 if(/^reserves[0-2]$/.test(a)){
  const top=$('#body').scrollTop;
  city.finance.mode=Number(a.at(-1));save();show('budget');$('#body').scrollTop=top;return true
 }
 if(a==='budget'||a==='works'||a==='policy'){show(a);return true}
 const i=+a.slice(-1);
 if(a==='bricksFirst'||a==='furnitureFirst'){
  let top=$('#body').scrollTop;city[a]=!city[a];stats=calculate();refresh();save();show('industry');$('#body').scrollTop=top;return true
 }
 if(a.startsWith('fund')){
  if(!projectProblem(i)){
   city.coin-=projects[i][1];for(let [n,k] of projects[i][2])city.stock[n]-=k;city.works.push(i);
   log('营造司完成'+projects[i][0]+'。');stats=calculate();settleHousing();refresh();dock();save();show('works');toast(projects[i][0]+'竣工')
  }return true
 }
 if(a.startsWith('tax')){city.policy=i;stats=calculate();refresh();save();show('policy');return true}
 if(a.startsWith('area')){const [name,x,y]=estate[i];closeMenu();visit(x,y);toast(name);return true}
 if(a.startsWith('route')){highway=i;show('route');return true}
 if(a==='roadBuy'||a==='obstacle'){
  const r=mainRoad(highway);closeMenu();
  if(r.blocker)visit(r.blocker.x,r.blocker.y);
  else if(a==='roadBuy'&&r.cost<=city.coin&&r.cells.length){
   city.coin-=r.cost;for(const [x,y] of r.cells)city.cells[key(x,y)]=newRoad(x,y);
   log(gates[highway][0]+'官道修通，耗资 '+r.cost+' 文。');finish();toGate(highway);toast(gates[highway][0]+'官道已通')
  }
  return true
 }
 return false
}
function inventory(){
 const s=stats,z=s.supply;
 const goods=products.map((k,i)=>{
  const full=z.limited[i]||z.throughput[i]&&city.stock[i]>=z.capacity;
  return '<tr><td>'+k+'</td><td>'+city.stock[i]+'</td><td>'+z.throughput[i]+'</td><td class="'+(full?'bad':'')+'">'+signed(z.made[i])+'</td><td>'+signed(-z.used[i])+'</td><td>'+z.stock[i]+'</td></tr>'
 }).join('');
 const capped=products.flatMap((k,i)=>z.limited[i]?[k+'少产 '+z.limited[i]+' 份']:city.stock[i]>=z.capacity&&z.throughput[i]?[k+'已满']:[]);
 return actions(button('sites','工地与车队 · '+city.sites.length),button('depot','建材库 · 伐木、开山与贸易','light'))+'<h3>人手 '+(s.labor-s.free)+' / '+s.labor+'　机动 '+s.free+' 人</h3>'+
 actions(button('budget','钱粮与用工 · 坊务 '+s.services.crew+' 人','light'))+
 '<p>每百人中至多有 '+(builtProject(2)?70:65)+' 名劳力。下面显示在岗和需求人数，点击选择优先招工的行业。坊务人员可自动转入工坊。</p>'+
 actions(...sectors.map((a,i)=>button('priority'+i,a+' '+s.staff[i]+'/'+s.demand[i],i===city.priority?'selected':'light')))+
 (s.idle.size?'<p class="bad">'+s.idle.size+' 处缺工。可调整招工顺序，或让其他店铺停工。</p>':'')+
 '<h3>售货安排</h3><p>商行经营绢帛和瓷器，专卖店经营书籍、家具等。分别点击可切换囤货和售货。</p>'+
 actions(button('keepSilk','商行 · '+(city.hoard?'囤货':'售货'),city.hoard?'selected':'light'),button('keepRetail','专卖店 · '+(city.keepRetail?'囤货':'售货'),city.keepRetail?'selected':'light'))+
 actions(button('hoard',city.hoard&&city.keepRetail?'全部售货':'全部囤货','light'),button('works','营造司'),button('trade','商队'))+
 '<h3>原料分配</h3>'+
 actions(button('bricksFirst',city.bricksFirst?'陶土先烧砖瓦 ⇄':'陶土先烧瓷器 ⇄','light'),button('furnitureFirst',city.furnitureFirst?'木材先做家具 ⇄':'木材先造纸 ⇄','light'))+
 (z.short.length?'<p class="bad">'+z.short.join('，')+'。请调整分配或增加原料产量。</p>':'')+
 '<h3>货物明细　每类上限 '+z.capacity+'</h3>'+row('商行 / 专卖店本月售货',z.exports+' / '+z.retail+' 文')+
 (capped.length?'<p class="bad">库容不足 · '+capped.join('，')+'。可增建货栈或出售存货。</p>':'')+
   '<p>产能按营业中的作坊计算。木石列本月已运抵数量，已计入库存，其他货物列月末预计产量。未到的车货单列在工单里。</p>'+
   '<table><thead><tr><th>货物</th><th>库存</th><th>产能</th><th>产入</th><th>耗售</th><th>月末</th></tr></thead><tbody>'+goods+'</tbody></table>'+
 '<h3>加工配方</h3>'+factoryOrder().map(t=>row(label(t),recipes[t][2].map(([j,n])=>n+resources[j]).join(' + ')+' → 1'+resources[recipes[t][0]])).join('')+
 '<p>木石由车夫送达后入库。月末结算其他原料，再按上表顺序加工、出售。同种原料优先供应排在前面的作坊。缺料时可点击作坊停工。</p>'+actions(button('cat1','建造作坊'),button('cat2','建造商铺','light'))
}
