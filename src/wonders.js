let bookIndex=0,markedView=null,clueOpen=false;
// 只有城市正式结算后才能收录胜景，选地预估不改动图鉴。
function discoverViews(){
 const fresh=[...stats.views.sets.keys()].filter(i=>!city.found.includes(i));
 if(!fresh.length)return;
 for(const i of fresh){
  city.found.push(i);
  log('收录胜景「'+wonders[i][0]+'」 · '+bonusText(i))
 }
 const i=fresh.at(-1),b=stats.views.sets.get(i)[0];
 city.unreadViews=true;tabBar();save();
 burst(b.x,b.y,wonders[i][0],'#fff6ab');
 toast(fresh.length>1?'新发现 '+fresh.length+' 处胜景 · 点胜景查看':'发现「'+wonders[i][0]+'」 · '+bonusText(i))
}
function openViews(i){
 bookIndex=i??city.found.at(-1)??0;clueOpen=false;
 if(city.unreadViews){city.unreadViews=false;tabBar();save()}
 show('views')
}
function memberViews(b){
 let html='';
 for(let [i,cells] of stats.views.sets){
  if(cells.includes(b))html+=actions(button('viewInfo'+i,'胜景 · '+wonders[i][0]+'　'+bonusText(i),'selected'))
 }
 return html
}
function viewSearch(i){
 const [,t,l,r]=wonders[i];
 let best=null;
 for(const b of stats.active){
  if(b.t!==t)continue;
  const nearby=new Set();
  for(let x=b.x-2;x<=b.x+2;x++)for(let y=b.y-2;y<=b.y+2;y++){
   const q=at(x,y);if(!q||q===b)continue;
   if(q.t==='road'&&stats.live.has(key(x,y)))nearby.add('road'+((q.skin||0)%6));
   else if(stats.yields[key(x,y)])nearby.add(q.t)
  }
  const missing=[l,r].filter(k=>!nearby.has(k));
  if(!best||best.missing.length>missing.length)best={b,missing}
 }
 if(!best)return '<p>尚无运作中的'+needName(t)+'。点上方图案查看建造条件。</p>';
 const {b,missing}=best;
 return '<p>'+regionNames[region(b.x,b.y)]+'的'+needName(t)+'附近还缺'+missing.map(needName).join('、')+'。</p>'+actions(button('locate-'+doorOf(b),'前往中心 · '+b.x+'，'+b.y,'light'))
}
function viewDetail(){
 const i=bookIndex,[name,anchor,l,r,hint]=wonders[i],known=city.found.includes(i),active=stats.views.sets.has(i);
 const artOf=t=>t.startsWith('road')?'<img alt="" src="'+roadThumb(+t.slice(4))+'">':pic(t);
 const recipe=[anchor,l,r].map((t,j)=>{
  const reveal=known||clueOpen;
  return reveal?'<button data-do="viewPlan'+j+'" title="查看'+needName(t)+'">'+artOf(t)+needName(t)+'</button>':'<div class="mystery"><span>?</span>'+(j?'邻景':'中心')+'</div>'
 }).join('');
 return '<div class="sceneHeader">'+pic(anchor)+'<div><small>第'+chinese(i+1)+'景 · '+(active?'生效中':known?'已收录':'寻访中')+'</small><h3>'+name+'</h3></div></div>'+
 '<div class="clue">'+hint+'</div><div class="recipe">'+recipe+'</div>'+
 (known?'<div class="viewReward">'+(active?'生效中':'未生效')+'　'+bonusText(i)+'</div>'+
  (active?actions(button('locateView','前往胜景')):viewSearch(i)):
  clueOpen?viewSearch(i):actions(button('clue','揭晓搭配 · 查看还缺什么','light')))+
 '<div class="viewRules">以第一项为中心，另两项放在横竖各 2 格内，含对角。景观随处可放，其他建筑须运作，道路须通官署。</div>'
}
function viewsPanel(){
 const {sets,total}=stats.views;
 const summary=Object.entries(total).filter(([,n])=>n).map(([k,n])=>bonusNames[k]+' +'+n).join('　');
 return '<div class="viewSummary"><b>生效 '+sets.size+' 处</b><span>'+(summary||'循着坊间传闻，寻找藏在长安的风景。')+'</span></div>'+
 '<div class="viewBook"><div class="viewList">'+wonders.map(([name,t],i)=>{
  const known=city.found.includes(i);
  return '<button data-do="viewInfo'+i+'" class="'+(sets.has(i)?'alive':known?'known':'')+'" aria-pressed="'+(bookIndex===i)+'">'+
   (known?pic(t):'<i>'+String(i+1).padStart(2,'0')+'</i>')+'<span>'+name+'</span></button>'
 }).join('')+'</div><div class="viewDetail">'+viewDetail()+'</div></div>'+
 '<div class="viewRules">同名胜景全城只生效一次。拆散后保留图鉴，重聚后恢复加成。商收和产粮显示基础值，实际结算受季节、工程和灯会影响。</div>'
}
function viewAction(a){
 if(a==='views'){openViews();return true}
 if(a.startsWith('viewInfo')){
  const i=+a.slice(8);
  if(menu!=='views')openViews(i);
  else{
   bookIndex=i;clueOpen=false;
   $$('.viewList button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
   $('.viewDetail').innerHTML=viewDetail();
   if(width<=750)$('#body').scrollTop=0
  }
  return true
 }
 if(menu!=='views')return false;
 if(a==='clue'){clueOpen=true;$('.viewDetail').innerHTML=viewDetail();return true}
 if(a.startsWith('viewPlan')){
  const t=wonders[bookIndex][1+Number(a.slice(-1))];
  if(t.startsWith('road')){
   pavingDraft=+t.slice(4)+Math.floor(city.paving/6)*6;roadTarget=null;show('pave')
  }else{
   openPicker(categories.findIndex(([,items])=>items.includes(t)));
   inspectPlan(t);$('.entry.pick')?.scrollIntoView({block:'nearest'})
  }
  return true
 }
 if(a==='locateView'){
  const cells=stats.views.sets.get(bookIndex);
  if(cells){
   closeMenu();choose(null);markedHouse=null;
   zoom=Math.min(1,width/680,height/540);projection();visit(cells[0].x,cells[0].y);
   markedView={i:bookIndex,until:performance.now()+6200};toast(wonders[bookIndex][0]+' · '+bonusText(bookIndex))
  }
  return true
 }
 return false
}
function drawViewMark(now){
 if(!markedView||mode||now>=markedView.until)return;
 const cells=stats.views.sets.get(markedView.i);if(!cells)return;
 view.save();
 cells.forEach(({x,y},j)=>{
  const [u,v]=screen(x,y),c=j?'#affff2':'#ffea7d';
  highlight(x,y,j?'#5ef6ff38':'#ffbb3938',c,3);
  const left=round(u-11),top=round(v-20+sin(now/180)*3);
  view.fillStyle='#452339';view.fillRect(left-2,top-2,26,23);
  view.fillStyle=c;view.fillRect(left,top,22,19);
  for(let a=0;a<4;a++)view.fillRect(left+3+a*2,top+19+2*a,16-4*a,2);
  view.fillStyle='#462823';view.font='16px Town,sans-serif';view.textAlign='center';view.fillText(String(j+1),left+11,top+15)
 });
 view.restore()
}
