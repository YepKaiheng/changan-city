// 营建令、图鉴和工地共用建筑选择器，不跳过解锁、选址或付费检查。
const goalLinks={
 建造民居:['建民居','home'],城中人口:['看户籍','census'],每月产粮:['种麦田','field'],升级次数:['去升级','upgradeList'],
 开设集市:['建集市','market'],商队订单:['交订单','trade'],含税月收:['查收支','ledger'],开设学堂:['建学堂','school'],
 繁荣度:['寻胜景','views'],经营码头:['建码头','wharf'],丝路货单:['看货单','trade'],商行售货:['看工坊','industry'],
 连通城门:['修官道','gates'],医馆覆盖:['建医馆','clinic'],巡守住户:['建望楼','watch'],建筑种类:['选建筑','catalogOpen'],
 印书产能:['印书局','print'],家具产能:['木作坊','carpenter'],开发区域:['看舆图','gates'],铁矿产能:['建矿场','mine'],
 伐木产能:['伐木场','lumber'],民心:['调赋税','policy'],竣工工程:['看工程','works'],专卖月收:['查售货','industry'],建成大明宫:['去营造','grand']
};
function goalButton(title){
 const [name,dest]=goalLinks[title]||[];
 return dest?button('goal-'+dest,name,'light goalLink'):''
}
const canLevel=b=>['home','field','mill','market','tea','school','inn','opera'].includes(b.t)&&b.lv<3&&stats.live.has(key(b.x,b.y))&&!orderHere(b.x,b.y);
function levelPlan(t){
 const list=Object.values(city.cells).filter(b=>b.t===t&&canLevel(b));
 const orders=[];let coin=0,wood=0,stone=0;
 for(const b of list.sort((a,b)=>a.lv-b.lv)){
  const [w,s]=materialCost(t,b.lv),c=upgradeFee(b);
  if(coin+c>city.coin||wood+w>city.stock[TIMBER]||stone+s>city.stock[STONE])break;
  orders.push(b);coin+=c;wood+=w;stone+=s
 }
 return {orders,coin,wood,stone,total:list.length}
}
function levelPanel(t){
 const {orders,coin,wood,stone,total}=levelPlan(t);
 return '<p>通路且可升级的'+label(t)+'共 '+total+' 座。按等级从低到高安排，每座升一级，钱或建材不足时只安排备料齐全的部分。</p>'+
  group(row('本批安排',orders.length+' 座'),row('费用',num(coin)+' 文'),row('建材','木材 '+wood+' · 石料 '+stone))+
  '<p>确认后逐座派车施工，可在工地列表里分别撤销。</p>'+
  actions(button('sitesOf-'+t,'逐座查看','light'),button('levelAll-'+t,orders.length?'确认开工':'钱或建材不足','',!orders.length))
}
function sitesOf(t){
 const list=Object.values(city.cells).filter(b=>b.t===t);
 const levels=list.filter(canLevel).length;
 return (levels?actions(button('levelPlan-'+t,'批量升级 · '+levels+' 座可选')):'')+
  '<p>共 '+list.length+' 座。点位置前往地图，点详情可升级、迁移或查看运营状况。</p>'+
  list.map(b=>{
   const k=key(b.x,b.y),status=orderHere(b.x,b.y)?'施工中':b.closed?'停工':stats.idle.has(k)?'缺人':stats.live.has(k)?'运作中':'未通路';
   return actions(button('locate-'+doorOf(b),regionNames[region(b.x,b.y)]+' ('+b.x+', '+b.y+')','light'),button('inspect-'+doorOf(b),chinese(b.lv)+'级 · '+status+' ›'))
  }).join('')
}
function markBuilding(b){
 closeMenu();choose(null);visit(b.x,b.y);
 markedHouse={x:b.x,y:b.y,until:performance.now()+5500};
 toast(label(b.t)+' · '+regionNames[region(b.x,b.y)]+' ('+b.x+', '+b.y+')')
}
function managementAction(a){
 if(a.startsWith('goal-')){
  const t=a.slice(5);
  if(t==='upgradeList'){
   const eligible=stats.active.find(b=>b.t==='field'&&canLevel(b))||Object.values(city.cells).find(canLevel);
   if(eligible){focus=eligible;show('building')}else show('sites')
  }else if(t==='grand'&&!builtProject(4))show('works');
  else if(library.includes(t)){openPicker(categories.findIndex(([,keys])=>keys.includes(t)));inspectPlan(t)}
  else action(t);
  return true
 }
 if(a.startsWith('inspect-')||a.startsWith('locate-')){
  const {x,y}=pointOf(+a.split('-')[1]),b=at(x,y);
  if(b&&a.startsWith('inspect-')){focus=b;show('building')}
  else if(b)markBuilding(b);
  return true
 }
 const [op,t]=a.split('-');
 if(op==='sitesOf'||op==='levelPlan'){show(op,t);return true}
 if(op==='levelAll'){
  const {orders}=levelPlan(t);
  for(const b of orders)commission(t,b.x,b.y,b);
  finish();show('sites');toast('已安排 '+orders.length+' 座'+label(t)+'升级');return true
 }
 if(a==='win'&&city.quest===goals().length){show('win');return true}
 if(a==='backup'){
  pending=loadFile(BACKUP);
  if(valid(pending))show('load');else toast('还没有可恢复的旧城。');
  return true
 }
 return false
}
function citySummary(){
 const p=city.ending||endRecord();
 const awards=[['两千居民',city.pop,2000],['曲径通幽',city.found.length,3],['胜景满城',city.found.length,wonders.length],['惠及邻州',Math.min(city.finance.aid,60000),60000],['八坊焕新',city.renewal,8]];
 return pic('grand','big')+'<h3>十二令皆成，长安万家灯火。</h3>'+
  '<p>'+(city.ending?'通关时历经 '+Math.max(0,p.month-2)+' 个月。':'旧档未记录通关时刻，以下为此刻城况。')+'</p>'+
  group(row('居民与人家',p.pop+' 人 · '+p.families+' 户'),row('繁荣度',num(p.rich)),row('建筑与景观',p.buildings+' 座'),row('收录胜景',p.views+' / '+wonders.length),row('公共工程',p.works+' / '+projects.length),
   p.elder?row('城中长者',escapeText(p.elder)+' · '+p.age+' 岁'):'')+
  '<h3>继续经营 · 现在的长安</h3>'+group(conditions(['',0,awards]))+
  actions(button('views','查胜景','light'),button('works','看工程','light'),button('close','继续经营'))
}
function migrationRows(s){
 const n=s.counts.academy||0;
 const parts=[['基础',3],['学堂',s.active.filter(b=>b.t==='school').reduce((a,b)=>a+b.lv,0)],['书院',2*n],['医馆',Math.floor(s.healthy/3)],['胜景',s.views.total.migration],['国子监',builtProject(1)?3:0],['大明宫',s.counts.grand?5:0],['民心',s.report.shift],['坊务',s.report.benefit>=5?2:0],['灯会',city.festival?4:0]];
 return '<p>迁入上限来自'+parts.filter(([,v])=>v).map(([k,v])=>k+' '+signed(v)).join('、')+'。实际迁入还要有粮，且空房能容下整户。</p>'
}
