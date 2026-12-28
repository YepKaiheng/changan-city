let harvestMode=0,workPlot=null;
function materialIcon(i){
 return '<svg class="matIcon" viewBox="0 0 24 20" fill="none" shape-rendering="crispEdges" aria-hidden="true">'+
 (i===TIMBER?'<path fill="#5f321d" d="M1 9L12 3H20V6H23V12L12 18H3L1 16Z"/><path fill="#ab5727" d="M2 9L13 4H18L8 10V17H3Z"/><path fill="#f3a342" d="M4 8L14 3H19L9 8ZM10 12L21 6V10L10 15Z"/><path fill="#ffda82" d="M2 10H8V16H2Z"/><path fill="#bf6b31" d="M4 11H7V14H4Z"/>':
 '<path fill="#484051" d="M1 12L7 3H16L22 10V17L12 19L1 16Z"/><path fill="#9cabb2" d="M2 12L7 4L14 5L10 12L11 17L2 15Z"/><path fill="#e1eddf" d="M7 4H15L20 10L10 12L4 10Z"/><path fill="#73848b" d="M11 13L21 11V16L12 18Z"/>')+'</svg>'
}
function stockSummary(){
 return [TIMBER,STONE].map(n=>'<span>'+materialIcon(n)+resources[n]+' <b>'+city.stock[n]+'</b></span>').join('')
}
function showConstructionCost(t,level=0){
 const {wood,stone,summary,why}=buildNeeds(t,level);
 if(!summary)return '';
 return '<div class="buildBill">'+[[TIMBER,wood],[STONE,stone]].filter(([,n])=>n).map(([k,n])=>'<span class="'+(n>city.stock[k]?'bad':'')+'">'+materialIcon(k)+resources[k]+' '+n+' / 余 '+city.stock[k]+'</span>').join('')+
 (why?button('depot','补货','light'):'')+'</div>'
}
function materialsPanel(){
 const cap=stats.supply.capacity;
 return actions(button('sites','工地与车队 · '+city.sites.length+' 张工单','light'))+'<div class="matBanner">'+stockSummary()+'<small>每类可存 '+cap+' 份</small></div>'+
 [TIMBER,STONE].map((n,j)=>{
  const t=j?'quarry':'lumber',fee=j?45:35,full=city.stock[n]+incoming(n)+5>cap;
  return '<div class="matBox"><div class="matHeader"><img alt="" src="'+paintChoice(t,city.brush)+'"><div><b>'+label(t)+'</b>'+
   '<small>营业 '+count(t)+' 座 · 待入库 '+incoming(n)+' 份</small></div></div>'+
   '<p>'+(j?'派石匠开山花 12 文，运回 8 份石料，永久变为山麓。石料厂沿山壁采石，保留山峰。':'派伐木工砍树，车夫运回 6 份木材。空地一年长回。伐木场在林地增产。')+'</p>'+
   actions(button('gather'+n,j?'选地开山':'选地伐木'),button('plant-'+t,locked(t)?'查看解锁':'建'+label(t),'light'))+
   actions(button('buyMat'+n,full?'库容不足':'买 5 份 · '+fee+' 文','light',full||city.coin<fee),button('sellMat'+n,'卖 5 份 · '+(j?25:20)+' 文','light',city.stock[n]<5))+'</div>'
 }).join('')+
 '<p>建造和升级会用掉建材。铺路、种麦、建伐木场和石料厂只收铜钱。迁移免费，拆除只退铜钱。旧城没有山峰时，可建厂、交易或更换地形。</p>'+
 actions(button('industry','工坊库存','light'),button('trade','商队','light'))
}
function harvestHint(n){return n===STONE?'派人开山 · 每格 12 文，石料 8 份，永久改为山麓':'派人伐木 · 运回木材 6 份，空地一年后长回'}
function beginHarvest(n){
 const [x,y]=grid(camX,camY);
 const best=nearMaterial(n,x,y);
 if(!best){toast(n===STONE?'没有可达的山峰，可架桥、建石料厂或购买':'没有可达的林木，可架桥、建伐木场或购买');return}
 if(harvestProblem(n,...best)){toast(harvestProblem(n,...best),'warn');return}
 closeMenu();choose(null);harvestMode=n;visit(...best);dock()
}
function gatherAt(n,x,y){
 const msg=harvestProblem(n,x,y);
 if(msg){toast(msg,'warn');return}
 const j=manualOrder(n,x,y);
 if(j)announceSite(j)
}
function gatherPanel(){
 const [x,y]=workPlot,n=STONE,msg=harvestProblem(n,x,y);
 return '<p>山峰（'+x+'，'+y+'）不可营建。开山后永久变为山麓，可在这里铺路、开矿或建石料厂。开山也会影响相邻石料厂的产量。</p>'+
  group(row('开山费用','12 文'),row('可得石料','8 份'),row('库存',city.stock[n]+' / '+stats.supply.capacity))+
  actions(button('digHere',msg||'确认开山','',!!msg),button('depot','建材库','light'))
}
function materialAction(a){
 if(a==='depot'){show('depot');return true}
 if(a==='digHere'||a==='cutHere'){
  const pos=a==='cutHere'?picker?.site:workPlot;
  if(pos){closeMenu();choose(null);gatherAt(a==='cutHere'?TIMBER:STONE,...pos)}
  return true
 }
 if(a.startsWith('plant-')){
  openPicker(1);inspectPlan(a.slice(6));return true
 }
 if(a==='gather4'||a==='gather16'){beginHarvest(+a.slice(6));return true}
 if(a.startsWith('buyMat')||a.startsWith('sellMat')){
  const buy=a.startsWith('buyMat'),n=+a.substring(buy?6:7);
  if(tradeGoods(n,buy)){
   finish();const top=$('#body').scrollTop;show('depot');$('#body').scrollTop=top;
   toast((buy?'买入':'卖出')+resources[n]+' 5 份')
  }
  return true
 }
 return false
}
