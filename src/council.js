let highway=0;
function locked(t){return requirement(t)>city.quest||t==='grand'&&!builtProject(4)}
function lockText(t){
 if(t==='grand'&&city.quest>=requirement(t))return '先完成营造司的宫城营造';
 return '完成「'+goals()[requirement(t)-1]?.[0]+'」后可建造'
}
function publicWorks(){
 return '<h3>长安营造司　'+city.works.length+' / 5</h3><p>用工坊积攒的材料兴建公共工程，效果永久保留。缺材料时可在工坊切换至囤货，并调整陶土和木材的用途。</p>'+
 actions(button('industry','工坊库存','light'),button('catalogue','建筑图鉴'))+
 projects.map(([name,cost,parts,benefit],i)=>{
  let state=projectProblem(i),done=builtProject(i);
  return '<div class="group">'+row(name,done?'已竣工':val('coin',num(cost)),'good')+'<p>'+benefit+'</p>'+
   (done?'':'<div class="parts">'+parts.map(([j,k])=>'<span class="'+(city.stock[j]<k?'bad':'good')+'">'+resources[j]+' '+city.stock[j]+'/'+k+'</span>').join('')+'</div>'+
   actions(button('fund'+i,state||'交付钱粮物料','',!!state)))+'</div>'
 }).join('')
}
function policyPanel(){
 const s=stats;
 return '<h3>民心 '+s.mood+' / 100</h3>'+group(row('每月人丁税',val('coin',s.tax+' 文')),row('医疗、巡守与便民覆盖','+'+s.report.coverage+' 民心'),row('民心对迁入上限的影响',signed(s.report.shift)+' 人'),row('当前迁入上限',s.migration+' 人/月'))+
 '<p>每人每月记税 1、2 或 3 文，腊月末统一入库。轻徭使民心增加 14，重税减少 20。民心达到 65 或 80，迁入上限分别提高 1 人或 3 人。低于 40 时减少 2 人。</p>'+
 row('岁钱与坊间事件',signed(civicMood())+' 民心')+row('昨日街坊心情',signed(s.report.neighbourMood)+' 民心')+actions(button('day','查看街坊心声','light'))+actions(button('yearbook','岁末发钱 · 每人 '+city.life.gift+' 文','light'))+
 actions(...policies.map((t,i)=>button('tax'+i,t,i===city.policy?'selected':'light')))+
 '<h3>时令与民生</h3>'+group(row(seasonName()+'季粮食产量系数',s.report.seasonRate+'%'),row('御河疏浚',builtProject(0)?'产量 +10%':'未竣工'),row('每月居民口粮',s.report.residents+' 石'),row('店铺与粥棚用粮',s.report.feeding+' 石'))+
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
 if(a==='works'||a==='policy'){show(a);return true}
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
 const goods=products.map((k,i)=>'<tr><td>'+k+'</td><td>'+city.stock[i]+'</td><td>'+signed(z.made[i])+'</td><td>'+signed(-z.used[i])+'</td><td>'+z.stock[i]+'</td></tr>').join('');
 return actions(button('sites','工地与车队 · '+city.sites.length),button('depot','建材库 · 伐木、开山与贸易','light'))+'<h3>人手 '+(s.labor-s.free)+' / '+s.labor+'　空闲 '+s.free+' 人</h3>'+
 '<p>每百人中有 '+(builtProject(2)?70:65)+' 名劳力。选择优先招工的行业。按钮显示在岗人数和需求人数。</p>'+
 actions(...sectors.map((a,i)=>button('priority'+i,a+' '+s.staff[i]+'/'+s.demand[i],i===city.priority?'selected':'light')))+
 (s.idle.size?'<p class="bad">'+s.idle.size+' 处缺工。可调整招工顺序，或让其他店铺停工。</p>':'')+
 actions(button('hoard',city.hoard?'囤货中 · 改为售货':'售货中 · 改为囤货','light'),button('works','营造司'),button('trade','商队'))+
 '<h3>原料分配</h3>'+
 actions(button('bricksFirst',city.bricksFirst?'陶土先烧砖瓦 ⇄':'陶土先烧瓷器 ⇄','light'),button('furnitureFirst',city.furnitureFirst?'木材先做家具 ⇄':'木材先造纸 ⇄','light'))+
 (z.short.length?'<p class="bad">'+z.short.join('，')+'。请调整分配或增加原料产量。</p>':'')+
 '<h3>货物明细　每类上限 '+z.capacity+'</h3>'+row('商行 / 专卖店本月售货',z.exports+' / '+z.retail+' 文')+
 '<table><thead><tr><th>货物</th><th>库存</th><th>生产</th><th>耗售</th><th>月末</th></tr></thead><tbody>'+goods+'</tbody></table>'+
 '<h3>加工配方</h3>'+factoryOrder().map(t=>row(label(t),recipes[t][2].map(([j,n])=>n+resources[j]).join(' + ')+' → 1'+resources[recipes[t][0]])).join('')+
 '<p>木石由车夫送达后入库。月末结算其他原料，再按上表顺序加工、出售。同种原料优先供应排在前面的作坊。缺料时可点击作坊停工。</p>'+actions(button('cat1','建造作坊'),button('cat2','建造商铺','light'))
}
