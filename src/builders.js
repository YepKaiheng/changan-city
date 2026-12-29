// 工单、居民档案和地图共用任务进度。可跟着同一张工单在交接时切换视角。
let activeSite=null,watchOrder=null,markedOrder=null,orderHits=[];
const constructionArt=new Map();
function siteResources(){
 const hammer='<svg viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true"><path fill="#5a3126" d="M1 19L13 7L17 11L5 23H2Z"/><path fill="#da7934" d="M3 19L14 8L16 10L5 21H3Z"/><path fill="#3c3240" d="M5 5L11 1L17 3L23 9L23 12L18 17L12 11L13 9L10 6L6 7Z"/><path fill="#70808b" d="M7 5L12 2L16 4L22 10L18 15L14 11L15 9L11 5Z"/><path fill="#d0dee0" d="M8 4L12 2L16 4L20 8L18 9L14 5L12 4ZM15 11L17 9L20 12L18 14Z"/></svg>';
 function entry(id,action,icon,name,n,hint){
  return '<button id="'+id+'" class="resource'+(action==='sites'&&n?' busy':'')+'" data-do="'+action+'" title="'+hint+'" aria-label="'+name+' '+n+'，'+hint+'">'+icon+'<small>'+name+'</small><strong>'+compactValue(n)+'</strong></button>'
 }
 return entry('stockChip','depot',materialIcon(TIMBER),'木材',city.stock[TIMBER],'建材库 · 伐木与贸易')+
  entry('stoneChip','depot',materialIcon(STONE),'石料',city.stock[STONE],'建材库 · 开山与贸易')+
  entry('siteChip','sites',hammer,'工单',city.sites.length,'工地与车队')
}
function announceSite(j){
 markedOrder=j;
 if(!j.goods&&!j.lv){tileset.clear();viewKey=''}
 finish();dock();

 if(learning()&&city.tutor.step===0&&j.t==='home'){
  if(count('home')+city.sites.filter(q=>q.t==='home'&&!q.lv&&linked(q.t,q.x,q.y)).length<6)suggestPlot('home',false);
  else {choose(null);teachingPlot=null}
 }
 if(learning()&&city.tutor.step===2&&j.t==='field')choose(null);
 if(!speed)toast('工单已登记，按空格继续时间');
 else if(j.phase==='wait')toast(buildNeeds(j.t,j.lv).why+' · 建材备齐后自动发车');
 else if(j.blocked)toast('前路不通，可架桥或开山打通便道','warn');
 else if(!inShift())toast('夜间歇工，清晨五时继续');
 else if(!j.goods&&!linked(j.t,j.x,j.y))toast('建成后需接通官署道路才能运作','warn')
}
function openSite(j){activeSite=j;markedOrder=j;show('site')}
function workerName(j){
 if(!j.who)return '等待派工';
 return (lifeMap.people.has(j.who)?'':'候迁帮工 · ')+resident(j.who).name+' · '+jobRole(j)
}
function workBar(j){return '<div class="workBar"><i style="width:'+completion(j)+'%"></i></div>'}
function siteList(){
 const items=[...city.sites].sort((a,b)=>!!a.mill-!!b.mill);
 return group(row('工地与采场',items.length+' 处'),row('待入库','木材 '+incoming(TIMBER)+' · 石料 '+incoming(STONE)))+
  (items.map(j=>'<button class="siteRow" data-do="siteNo'+doorOf(j)+'"><img alt="" src="'+paintChoice(j.t,j.skin)+'"><span><b>'+jobName(j)+'　'+completion(j)+'%</b>'+
   '<small>'+jobState(j)+' · '+(j.who?resident(j.who).name:'第 '+doorOf(j)+' 号')+'</small>'+workBar(j)+'</span>›</button>').join('')||
   '<p>暂无工单。选建筑后点击空地，或去建材库派人伐木、开山。</p>')+
  '<p>清晨五时出工，晚九时歇工。最多同时办理四张手动工单。车队优先走街道，遇水需架桥。点击上面的工单可以全程跟随。</p>'+
  actions(button('depot','采集与买卖'),button('catalogOpen','选择建筑','light'))
}
function missingSupplies(j){
 if(j.phase!=='wait')return '';
 const {w,s,why}=buildNeeds(j.t,j.lv);
 return '<p class="bad">'+why+'</p>'+[[w,TIMBER,'lumber',35],[s,STONE,'quarry',45]].map(([missing,n,t,price])=>{
  if(!missing)return '';
  const full=city.stock[n]+incoming(n)+5>stats.supply.capacity;
  return actions(button('supply-'+n,full?'库容不足':'买 5 份'+resources[n]+' · '+price+' 文','',full||city.coin<price),button('plant-'+t,(locked(t)?'查看':'建')+label(t),'light'))
 }).join('')
}
function siteDetail(j){
 const n=completion(j),have=!!j.who,live=have&&lifeMap.people.has(j.who),g=j.goods;
 const stages=g?['前往采场','开采','装车','入库']:['备料','送料','施工','落成'];
 const stage=g?j.phase==='back'?3:j.phase==='pick'?2:routeEnd(j)?1:0:j.phase==='work'?2:j.phase==='send'?1:0;
 const materials=g?resources[g]+' '+j.qty+' 份':buildNeeds(j.t,j.lv).summary||'只需铜钱';
 let msg='';
 if(j.blocked)msg='前路不通。可铺路架桥或先开采外围山峰。'+(g?'也可撤销后另选地点。':'若仍无路，约 '+Math.max(0,3-city.month+(j.stuckSince??city.month))+' 个月后自动退款。');
 else if(j.phase==='wait')msg='已付铜钱，木石备齐后才会从库中取料。可下采集工单，也可直接买入。';
 else if(j.mill)msg=j.mill===doorOf(j)?'附近没有合适的采场，使用场内的育林地或料坑。':g===STONE?'石料厂沿山壁取料，保留山峰。':'这一格树木采完后，空地一年长回。';
 else if(g)msg=g===STONE?'石匠开山后山峰永久变为山麓。运到仓库才会增加库存。':'树木伐倒后会留下树桩。车夫来接货，运到仓库才会增加库存。';
 else msg='车夫从官署、货栈或料场发车。营造工到场后夯土、架梁、铺瓦。'+(j.lv?'施工期间保留原有等级。':linked(j.t,j.x,j.y)?'竣工后开始运作。':'建成后需通路才能运作。');
 return '<div class="siteHead"><img src="'+paintChoice(j.t,j.skin)+'" alt=""><div><b>'+jobState(j)+'　'+n+'%</b>'+workBar(j)+'</div></div>'+
  '<div class="workSteps">'+stages.map((s,i)=>'<b class="'+(i===stage?'doing':i<stage?'done':'')+'">'+s+'</b>').join('')+'</div>'+
  group(row('选址',regionNames[region(j.x,j.y)]+' · '+j.x+'，'+j.y),row(g?'本批产出':j.delivered?'已送达':j.phase==='wait'?'材料需求':'本单备料',materials),row('当值',workerName(j)))+
  '<p>'+msg+'</p>'+missingSupplies(j)+actions(button('visitSite','前往现场','light'),button('watchSite','全程跟随','',!live||!inShift()))+
  actions(live?button('meet'+j.who,'拜访'+resident(j.who).name,'light'):'',button('sites','全部工单','light'),button('depot','建材库','light'))+
  actions(j.mill?button('factorySite','查看'+label(j.t),'light'):'',button('cancelSite','撤销这张工单','danger'))
}
function cancelDetails(j){
 const back=j.goods?j.phase!=='work'?'采场已经开采，撤销会放弃本批木石，地形不变。':j.goods===STONE?(j.mill?'取消本批采石，山峰保留。':'退回 12 文开山费。'):'取消伐木，树木保留。':'退回 '+(j.lv?upgradeFee(j):fee(j.t,j.x,j.y))+' 文和本单已领取的建材。';
 return '<p>确定要撤销「'+jobName(j)+'」吗？'+back+(j.mill?'工场从下月起可重新派工。':'')+'</p>'+actions(button('siteNo'+doorOf(j),'继续施工','light'),button('dropSite','确认撤销','danger'))
}
function siteAction(a){
 if(a==='sites'){show('sites');return true}
 if(a==='catalogOpen'){openPicker();return true}
 if(a.startsWith('siteNo')){
  const j=city.sites.find(q=>doorOf(q)===+a.slice(6));
  if(j)openSite(j);else show('sites');return true
 }
 const j=activeSite;
 if(!j||!city.sites.includes(j))return false;
 if(a.startsWith('supply-')&&j.phase==='wait'){
  const n=+a.slice(7);
  if(tradeGoods(n,true)){
   finish();openSite(j);toast('买入'+resources[n]+' 5 份'+(j.phase==='wait'?'':' · 已备齐材料'))
  }
  return true
 }
 if(a==='factorySite'&&j.mill){
  const p=pointOf(j.mill);focus=at(p.x,p.y);show('building');return true
 }
 if(a==='visitSite'){
  closeMenu();choose(null);zoom=Math.max(1,zoom);projection();visit(j.x,j.y);markedOrder=j;return true
 }
 if(a==='watchSite'&&j.who){trackPerson(j.who);watchOrder=j;zoom=Math.max(zoom,1.45);projection();return true}
 if(a==='cancelSite'){show('cancelSite');return true}
 if(a==='dropSite'&&menu==='cancelSite'){
  if(j.mill){const m=pointOf(j.mill);at(m.x,m.y).batch=city.month}
  removeSite(j,true);activeSite=null;tileset.clear();viewKey='';closeMenu();finish();toast('工单已撤销');return true
 }
 return false
}
function followOrder(){
 const j=watchOrder;
 if(!j)return;
 if(!city.sites.includes(j)||!inShift()||!j.who||!lifeMap.people.has(j.who)){
  stopFollowing();visit(j.x,j.y);return
 }
 if(j.who!==following){following=j.who;followTag=''}
}
function hitOrder(x,y){
 return orderHits.findLast(b=>Math.abs(b.x-x)<b.w&&y>=b.y-2&&y<=b.y+23)?.j
}
// 料堆和独轮车用同一套木料、石料图形。
function cargo(x,y,logs,blocks){
 if(blocks){
  for(const [u,v] of [[0,0],[6,0],[3,-4]]){
   rect(x+u,y+v,6,5,'#344158');rect(x+u+1,y+v,4,4,'#8c99a2');
   rect(x+u,y+v,5,1,'#e8e4cf');rect(x+u,y+v+1,1,2,'#c2c8c8')
  }
 }
 if(logs){
  const h=y-(blocks?8:0);
  for(const [u,v] of [[0,0],[5,0],[2,-4]]){
   line(x+u+1,h+v+1,x+u+8,h+v-2,'#59301d',4);
   line(x+u+1,h+v,x+u+8,h+v-3,'#cf722a',2);
   line(x+u+1,h+v,x+u+8,h+v-3,'#ffa638');
   rect(x+u,h+v+1,5,4,'#542e24');rect(x+u+1,h+v+1,3,3,'#ffd17c');dot(x+u+2,h+v+2,'#c36e37')
  }
 }
}
function builderArt(j,a,move){
 const cart=j.phase!=='work',kind=j.goods;
 const loads=j.phase==='send'?materialCost(j.t,j.lv):j.phase==='back'||j.phase==='pick'&&j.load>.48?[kind===TIMBER,kind===STONE]:[0,0];
 const f=Math.floor(elapsed*(move?6:5))%4;
 const code=['person',a.color,cart,kind,move,!!loads[0],!!loads[1],f].join('/');
 if(!constructionArt.has(code))constructionArt.set(code,sprite(64,42,30,36,()=>{
  const stride=move?f%2:0;
  if(cart){
   const bounce=move?stride:0;
   line(-7,-6,14,-5,'#563428',2);line(-7,-6,14,-5,'#e59e4b');
   rect(-16,-7,17,4,'#502823');rect(-15,-7,16,2,'#c76d2e');
   cargo(-15,-12+bounce,loads[0],loads[1]);
   rect(-17,-10,18,2,'#6b3623');rect(-17,-10,18,1,'#f4b955');
   for(const x of [-17,-10,-2])rect(x,-13,2,8,'#955022');
   oval(-8,-3,4,4,'#362433');oval(-8,-3,3,3,'#d89a43');
   const spokes=[[3,0],[2,2],[0,3],[-2,2]],[u,v]=spokes[f];
   for(const [x,y] of [[u,v],[-v,u]])line(-8-x,-3-y,-8+x,-3+y,'#643622');
   rect(-9,-4,2,2,'#fff19c');
   stamp(people[a.color][stride],7,0);
   line(10,-7,2,-6,'#ffcd95',2);
   rect(3,-16+stride,9,2,'#bb4033');rect(11,-15+stride,3,2,'#ff8b4f')
  }else{
   stamp(people[a.color][stride],0,0);
   rect(-5,-16+stride,11,2,'#633429');rect(-5,-17+stride,11,2,'#f5aa35');rect(-3,-19+stride,7,3,'#ffd466');
   const [x,y]=move?[4,-19]:[[-4,-21],[-10,-17],[-14,-7],[-13,-6]][f];
   line(1,-5,x,y,'#513023',3);line(1,-5,x,y,'#d8923c',1);rect(-2,-8,3,3,'#ffcb94');
   if(kind===STONE){
    line(x-4,y+2,x+3,y-2,'#253341',3);line(x-4,y+2,x+3,y-2,'#b4dce0',1);rect(x-4,y+3,1,3,'#c3d2d6')
   }else{
    rect(x-3,y-1,7,4,'#382838');rect(x-3,y-2,6,3,'#879ba9');rect(x-3,y-2,5,1,'#e0eaeb');
    if(kind===TIMBER){rect(x-4,y-1,3,5,'#b8c7c4');rect(x-4,y,1,4,'#fffde0')}
   }
   if(!move&&f>=2){
    for(let i=0;i<6;i++)rect(-16+(i*7+f)%11,-6-(i*5+f)%8,2,2,i%2?'#fff8cb':kind===TIMBER?'#e78432':'#ffbb38')
   }
  }
 }));
 return constructionArt.get(code)
}
function frameArt(j){
 const level=!j.done?0:Math.min(5,1+Math.floor(j.done/buildTime(j)*5));
 const farm=scenic(j.t)||['field','paddy','garden','veg','herb','range','teaFarm','mulberry','orchard'].includes(j.t);
 const code=['frame',j.t,level,j.lv,j.skin,j.delivered,Math.abs(j.x*3+j.y)%2].join('/');
 if(constructionArt.size>420)constructionArt.clear();
 if(!constructionArt.has(code))constructionArt.set(code,sprite(110,140,55,115,()=>{
  if(!j.lv){
   kite(0,2,34,17,'#885336');kite(0,0,34,17,'#db9b5c');kite(0,0,30,15,'#c3804b');
   for(let i=0;i<30;i++){const [x,y]=iso(rng(-13,13),rng(-13,13));rect(x,y,rng(1,4),1,pick(['#985038','#efbe77']))}
   if(level>0&&!farm)base(13,12);
  }
  if(level>=2){
   const building=spriteFor({...j,lv:j.lv+1});
   C.save();C.beginPath();C.rect(-52,-(level===5?105:farm?4*level:level*7-7),104,130);C.clip();
   stamp(building,0,0);C.restore()
  }
  const h=level===0||farm?6:level<=2?17:level===3?27:34;
  for(const [a,b] of [[-29,0],[0,14],[29,0],[0,-14]]){
   if(b<0&&level>1)continue;
   rect(a-1,b-h,3,h+2,'#633726');rect(a-1,b-h,1,h,'#ffc45c');rect(a-1,b-h,3,2,'#ffda8b');
   rect(a-1,b-h+4,3,1,'#56322b')
  }
  for(const sign of [-1,1]){
   const end=sign*29;
   for(const z of level>1&&!farm?[h,h/2]:[h]){
    line(0,14-z,end,-z,'#5d3323',2);line(0,13-z,end,-1-z,level?'#efb153':'#fff1bb')
   }
   if(level>0&&!farm){
    line(0,11,end,2-h,'#744127',2);line(0,10,end,1-h,'#db9945');
    if(level>1){line(0,14-h,end,0,'#703620',2);line(0,13-h,end,-1,'#fabc53')}
   }
  }
  if(level>=2&&!farm){
   line(4,15,11,-9,'#723821',2);line(10,12,17,-12,'#723821',2);
   for(let i=0;i<6;i++)line(5+i,13-i*4,11+i,10-i*4,'#ffd592',2)
  }
  if(j.delivered&&level<4){const [w,s]=materialCost(j.t,j.lv);cargo(-17,6,w,s)}
  flag(21,-3,'#eb4a22',17)
 }));
 return constructionArt.get(code)
}
function gatherBuilders(queue,visible){
 orderHits=[];
 const exposed=[];
 for(const j of city.sites){
  const [x,y]=tile(j.x,j.y);
  if(visible(x,y)){
   if(j===markedOrder||j===watchOrder||city.sites.length===1||j.who)exposed.push([x,y,17]);
   highlight(j.x,j.y,'#ffc74022',j.blocked?'#ff6847':'#ffe47e',2);
   if(!j.goods)queue.push({s:frameArt(j),x,y,d:y+2});
   else if(j.phase==='pick'){
    if(!constructionArt.has(j.goods))constructionArt.set(j.goods,sprite(32,40,16,30,()=>cargo(-7,-4,j.goods===TIMBER,j.goods===STONE)));
    queue.push({s:constructionArt.get(j.goods),x,y:y+10,d:y+10})
   }
  }
  if(!inShift()||!j.who)continue;
  const a=lifeMap.people.get(j.who)||resident(j.who),pos=crewStop(j),move=!!pos.s.route;
  const [u,v]=tile(pos.x,pos.y),watch=following===j.who;
  if(!visible(u,v)&&!watch)continue;
  if(move)exposed.push([u,v,9]);
  const dx=move?(j.who%5-2)*1.5:j.phase==='work'?17:-10,dy=move?-4*(river(pos.from.x,pos.from.y)?1-pos.t:0)-4*(river(pos.to.x,pos.to.y)?pos.t:0):10;
  const flip=move?pos.to.x-pos.from.x>pos.to.y-pos.from.y:j.phase==='pick';
  if(watch){followPoint.px=originX+(u+dx)*scale;followPoint.py=originY+(v+dy)*scale}
  queue.push({x:u+dx,y:v+dy,d:v+16,s:builderArt(j,a,move),person:lifeMap.people.has(j.who)?j.who:0,flip,watch,worker:true})
 }
 // 淡出工人前方的高物，在街角和密林里也能看清动作。
 if(exposed.length)for(const o of queue){
  if(!o.b&&!['mountain','tree','wall','pole'].includes(o.tag))continue;
  if(exposed.some(([u,v,r])=>o.d>v+7&&Math.abs(o.x-u)<(o.b?.t==='hall'?63:o.tag==='pole'?6:31)+r&&o.y-o.s.ay<v+1&&o.y>v-8))
   o.fade=true
 }
}
function drawOrders(){
 view.save();view.textAlign='center';view.font='13px Town,sans-serif';
 for(const j of city.sites){
  const [x,y]=screen(j.x,j.y),left=round(x),p=completion(j);
  if(x<0||x>width||y<0||y>height+120)continue;
  const over=hover&&hover[0]===j.x&&hover[1]===j.y;
  const expanded=!following&&scale>.73&&(markedOrder===j||over||city.sites.length===1);
  const w=expanded?53:20,top=round(y-(j.goods?42:47)*scale);
  const title=j.phase==='wait'?'等待备料':jobState(j);
  view.fillStyle='#452a22';view.fillRect(left-w-2,top-2,w*2+4,expanded?26:9);
  if(expanded){
   view.fillStyle='#173d49';view.fillRect(left-w,top,w*2,16);view.fillStyle='#ffecb1';
   view.fillText(title+' '+p+'%',left,top+13)
  }
  const lineY=top+(expanded?17:0);
  view.fillStyle='#724932';view.fillRect(left-w,lineY,w*2,5);
  view.fillStyle=j.blocked?'#f36338':'#fbbf3e';view.fillRect(left-w,lineY,round(w*2*p/100),5);
  view.fillStyle='#ffec8d';view.fillRect(left-w,lineY,round(w*2*p/100),2);
  orderHits.push({j,x:left,y:top,w})
 }
 view.restore()
}
