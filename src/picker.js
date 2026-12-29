// 分类、图鉴、地图空地使用同一个选择器。预览只改变临时状态。
const library=categories.flatMap(([,items])=>items);
const starterTools=['home','field','well','garden','market','tea'];
let picker=null;
function shortcuts(){
 const recent=Array.isArray(prefs.recent)?prefs.recent:[];
 return [...new Set([...recent.filter(t=>library.includes(t)&&!locked(t)),...starterTools])].slice(0,6)
}
function rememberTool(t){
 if(library.includes(t))prefs.recent=[t,...shortcuts().filter(k=>k!==t)].slice(0,6)
}
function openPicker(group=-1,site=null){
 const keys=group<0?library:categories[group][1];
 const t=[mode,...shortcuts()].find(k=>keys.includes(k))||keys.find(k=>!locked(k))||keys[0];
 picker={group,t,site,skin:city.brush,query:'',available:false};
 show('catalogue')
}
function pickerProblem(t){
 if(locked(t))return lockText(t);
 if(t==='grand'&&(stats.hasGrand||city.sites.some(j=>j.t==='grand')))return '大明宫限建一座';
 if(data[t][1]>city.coin)return '还差 '+num(data[t][1]-city.coin)+' 文';
 if(picker.site)return problem(t,...picker.site);
 return ''
}
function catalogue(){
 const site=picker.site;
 let location='';
 if(site){
  const connected=linked('home',...site);
  location='<div class="plotLine">'+(connected?'<b class="good">已通路</b>':'<b class="bad">未通路 · 仅可布景</b>')+
   ' · '+plotName(...site)+(forestHere(...site)?'<button data-do="cutHere">派人伐木</button>':'')+'<button data-do="freePick">换个位置</button></div>'
 }
 return '<div class="catalogue"><div class="plans">'+
  '<div class="pickerTools"><label class="findPlan"><svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M3 1H9V2H11V4H12V9H11V10H12V11H13V12H14V13H15V15H12V14H11V13H10V12H9V11H3V10H1V8H0V4H1V2H3ZM3 4H2V8H4V9H8V8H10V4H8V3H4V4Z"/></svg>'+
  '<input id="findBuilding" aria-label="搜索全部建筑" type="search" maxlength="24" placeholder="搜索全部建筑" autocomplete="off"></label>'+
  '<button class="available" data-do="available" aria-pressed="false"><i></i>只看可建</button>'+
  '<span class="budget">'+val('coin',num(city.coin)+' 文')+'</span></div>'+
  '<div class="catmenu"></div><div class="entries" aria-label="建筑列表"></div>'+
  '<div class="planHint">'+(site?'选好建筑和皮肤，再点「在此建造」':'点图看详情，点价格直接选用')+'<span id="matches" aria-live="polite"></span></div></div>'+
  '<div class="detailCol">'+location+'<div class="inspect"></div></div></div>'
}
function pickerList(){
 const p=picker,query=p.query.trim(),group=query?-1:p.group;
 const all=group===-1?library:categories[group][1];
 const keys=all.filter(t=>(!query||label(t).includes(query))&&(!p.available||!pickerProblem(t)&&!buildNeeds(t).why));
 if(!keys.includes(p.t))p.t=keys.find(t=>!pickerProblem(t))||keys[0];
 $('.catmenu').innerHTML=[['全部',library],...categories].map(([name,items],j)=>
  button('list'+(j?j-1:'All'),name+' '+items.length,j===group+1?'selected':'light')).join('');
 const entries=$('.entries');
 entries.innerHTML=keys.map(t=>{
  const why=pickerProblem(t),lock=locked(t);
  const title=lock?(requirement(t)>city.quest?'第'+chinese(requirement(t))+'令':'未解锁'):t==='grand'&&stats.hasGrand?'已建成':data[t][1]+' 文';
  const instant=!p.site&&!why;
  const price=instant?'<button class="entryPrice" data-do="take-'+t+'" aria-label="直接选用'+label(t)+'，'+title+'">'+pic('coin')+data[t][1]+'</button>':'';
  const info=instant?'':'<span class="entryPrice">'+title+'</span>';
  return '<div class="entry'+(p.t===t?' pick':'')+(why?' unavailable':'')+'" data-key="'+t+'">'+
   '<button class="entryArt" data-do="look-'+t+'" aria-pressed="'+(p.t===t)+'" aria-label="'+label(t)+'，'+title+'">'+
   '<img alt="" src="'+paintChoice(t,p.skin)+'"><b>'+label(t)+'</b>'+info+'</button>'+price+'</div>'
 }).join('')||'<div class="emptyPlans">没有匹配的建筑'+button('resetSearch','显示全部','light')+'</div>';
 entries.scrollTop=0;
 const selected=$('.entry.pick');
 if(selected&&selected.offsetTop+selected.offsetHeight>entries.clientHeight)entries.scrollTop=selected.offsetTop-selected.offsetHeight;
 $('#matches').textContent=keys.length+' 种';
 $('.available').setAttribute('aria-pressed',String(p.available));
 previewPlan()
}
function siteEstimate(t){
 const [x,y]=picker.site;
 if(!linked(t,x,y))return '<div class="bad">建成后需铺路才能运作</div>';
 if(picker.estimates.has(t))return picker.estimates.get(t);
 const html=plotForecast(t,x,y);
 picker.estimates.set(t,html);return html
}
// 鼠标在同一格内移动时复用预估。月结、落成或变更建筑后按新城况重算。
let lastForecast=null;
function plotForecast(t,x,y){
 const k=key(x,y);
 if(lastForecast?.k===k&&lastForecast.t===t&&lastForecast.stats===stats)return lastForecast.html;
 const forecast=calculate(seedCell(t,x,y)),r=forecast.yields[k];
 const effects=[];
 for(const [field,name] of [['income','月收'],['net','余粮'],['cap','床位'],['rich','繁荣'],['mood','民心'],['migration','迁入上限']]){
  const delta=forecast[field]-stats[field];
  if(delta)effects.push(name+' '+signed(delta))
 }
 if(r?.detail)effects.unshift(r.detail);
 if(r?.bonus)effects.unshift(r.bonus);
 if(r?.landBoost&&r.landBoost!==r.bonus)effects.unshift(r.landBoost);
 for(const i of forecast.views.sets.keys())if(!stats.views.sets.has(i))effects.unshift(city.found.includes(i)?'重现「'+wonders[i][0]+'」':'似有一处新胜景');
 let html=!r?'<div class="bad">缺少人手，建成后暂时停工</div>':
  '<div class="forecast">预计　'+effects.join('　')+'</div>';
 if(r&&forecast.idle.size>stats.idle.size)html+='<div class="bad">会有其他店铺缺工</div>';
 lastForecast={k,t,stats,html};return html
}
function previewPlan(){
 const {t,site,skin}=picker;
 const pane=$('.inspect');
 if(!t){pane.innerHTML='<div class="emptyPlans">'+pic('hall','big')+'换个名称，或关闭「只看可建」</div>';return}
 const d=data[t],j=jobs[t],why=pickerProblem(t);
 const samples=skins.map((name,i)=>'<button data-do="swatch'+i+'" class="sample '+(i===skin?'pick':'')+'" aria-pressed="'+(i===skin)+'"><img src="'+paintChoice(t,i)+'" alt="">'+name+'</button>').join('');
 const owned=Object.values(city.cells).filter(b=>b.t===t).length;
 const note=!why&&buildNeeds(t).why?'<div class="bad">'+buildNeeds(t).why+'，备齐后自动发车</div>':why?'<div class="bad">'+why+'</div>':site?siteEstimate(t):j&&stats.free+stats.services.crew<j[1]?'<div class="bad">劳力紧张，可去工坊调配人手</div>':'';
 pane.innerHTML='<div class="selectedArt"><img src="'+paintChoice(t,skin)+'" alt=""><div><h3>'+label(t)+'</h3>'+val('coin',d[1]+' 文')+'<br>'+val('rich','+'+d[2])+'</div></div>'+
  '<div class="needs">'+(scenic(t)?'景观 · 无须通路或招工':j?sectors[j[0]]+' · 用工 '+j[1]+' 人　可调 '+(stats.free+stats.services.crew)+' 人':serviceJobs[t]?'坊务按全城余力自动安排':'无须招工')+'</div>'+
  showConstructionCost(t)+'<p>'+d[4]+'</p><div class="samples">'+samples+'</div>'+
  (owned&&!site?actions(button('sitesOf-'+t,'已建 '+owned+' 座 · 定位与管理','light')):'')+
  '<div class="planBottom">'+note+
  (locked(t)?button('condition','查看解锁条件','light'):button('usePlan',why?'暂不可建':(site?buildNeeds(t).why?'先立工地':'在此建造':'选用')+' · '+label(t)+(site?'　'+d[1]+' 文':''),'',!!why))+'</div>'
}
function mountPicker(){
 picker.estimates=new Map();
 const input=$('#findBuilding');input.value=picker.query;
 input.addEventListener('input',()=>{picker.query=input.value;pickerList()});
 pickerList()
}
function navigatePlans(e){
 if(e.target.id==='findBuilding'){
  if(e.key!=='Enter'&&e.key!=='ArrowDown')return false;
  const top=$('.entry.pick')||$('.entry');
  e.preventDefault();
  if(top){
   inspectPlan(top.dataset.key);
   const next=e.key==='Enter'&&$('.planBottom button:enabled');
   (next||top.querySelector('.entryArt')).focus()
  }
  return true
 }
 const card=e.target.closest('.entry');
 if(!card)return false;
 const step={ArrowUp:-6,ArrowDown:6,ArrowLeft:-1,ArrowRight:1}[e.key];
 if(!step)return false;
 e.preventDefault();
 const entries=$$('.entry'),target=entries[entries.indexOf(card)+step];
 if(target){
  inspectPlan(target.dataset.key);target.querySelector('.entryArt').focus()
 }else if(step===-6)$('#findBuilding').focus();
 return true
}
function inspectPlan(t){
 picker.t=t;
 for(const el of $$('.entry.pick, .entry[data-key="'+t+'"]')){
  const on=el.dataset.key===t;
  el.classList.toggle('pick',on);el.querySelector('.entryArt').setAttribute('aria-pressed',String(on))
 }
 previewPlan();
 if(matchMedia('(max-width:750px)').matches&&$('.detailCol').getBoundingClientRect().bottom>$('#body').getBoundingClientRect().bottom)
  $('#body').scrollTop=$('#body').scrollHeight
}
function startPlan(t,skin,site=null){
 closeMenu();city.brush=skin;rememberTool(t);
 mode=null;choose(t);
 if(site){place(...site);choose(null)}
 save()
}
function takePlan(t){
 if(t&&!pickerProblem(t))startPlan(t,picker.skin,picker.site)
}
function pickerAction(a){
 if(a==='copyPlan'&&menu==='building'){
  startPlan(focus.t,focus.skin||0);return true
 }
 if(a==='catalogue'||/^cat[0-4]$/.test(a)){
  openPicker(a==='catalogue'?-1:+a.slice(-1));return true
 }
 if(a==='returnPlans'){show('catalogue');return true}
 if(menu!=='catalogue')return false;
 if(a==='available'){picker.available=!picker.available;pickerList();return true}
 if(a==='resetSearch'||a.startsWith('list')){
  picker.query=$('#findBuilding').value='';
  if(a==='resetSearch')picker.available=false;
  picker.group=a==='resetSearch'||a==='listAll'?-1:+a.slice(-1);
  pickerList();return true
 }
 if(a.startsWith('look-')){inspectPlan(a.slice(5));return true}
 if(a.startsWith('take-')){takePlan(a.slice(5));return true}
 if(a.startsWith('swatch')){
  picker.skin=+a.slice(-1);
  for(const entry of $$('.entry'))entry.querySelector('img').src=paintChoice(entry.dataset.key,picker.skin);
  previewPlan();return true
 }
 if(a==='usePlan'){takePlan(picker.t);return true}
 if(a==='freePick'){picker.site=null;show('catalogue');return true}
 if(a==='condition'){
  show(picker.t==='grand'&&city.quest>=requirement(picker.t)?'works':'quests');
  $('#body').insertAdjacentHTML('afterbegin',button('returnPlans','返回选建筑','light'));
  return true
 }
 return false
}
