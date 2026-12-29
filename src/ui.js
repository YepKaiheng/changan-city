let speed=1,menu='',pending=null,toastEnd=0;
const pic=(i,cls='')=>'<img alt="" class="'+cls+'" src="'+mini[i]+'">';
const icons=Object.fromEntries(['center','guide','settings','plus','less','close','fold','music','mute'].map(i=>[i,pixelIcon(i)]));
function initUI(){
 for(let [t,s] of Object.entries(art))mini[t]=cropped(s);
 for(let k of ['center','guide','settings','less','plus','close'])$('button.square[data-do="'+k+'"],.zoom [data-do="'+k+'"],.close[data-do="'+k+'"]').innerHTML=icons[k];
 $('.ribbon i').innerHTML=icons.fold;
 $('.side [data-do="ledger"]').insertAdjacentHTML('afterbegin',pic('book'));
 $('.side [data-do="trade"]').insertAdjacentHTML('afterbegin',pic('shop'));
 $('.side [data-do="festival"]').insertAdjacentHTML('afterbegin',pic('festival'));
 $('.side [data-do="industry"]').insertAdjacentHTML('afterbegin',pic('weaver'));
 $('.side [data-do="works"]').insertAdjacentHTML('afterbegin',pic('grand'));
 $$('.speeds button').forEach((el,i)=>el.innerHTML=pixelIcon(['pause','run','fast','fastest'][i]));
 setSpeed(1);syncSound();refresh();dock()
}
const song=$('#soundtrack');
function syncSound(){
 const b=$('.utility [data-do="sound"]');
 b.innerHTML=prefs.sound?icons.music:icons.mute;b.title=prefs.sound?'关闭音乐':'开启音乐';
 song.volume=.42;
 if(!prefs.sound||document.hidden)song.pause();
 else song.play().catch(()=>{});
}
function setSpeed(n){
 speed=n;if(learning())mentor();
 const fast=$('[data-speed="4"]');
 fast.title=n===8?'八倍速 · 点击切回四倍速':n===4?'四倍速 · 再点开启八倍速':'四倍速 · 连点两次开启八倍速';
 fast.setAttribute('aria-label',fast.title);
 fast.innerHTML=n===8?'8×':n===4?'4×':pixelIcon('fastest');$$('[data-speed]').forEach(b=>{b.classList.toggle('on',+b.dataset.speed===Math.min(4,n));b.setAttribute('aria-pressed',+b.dataset.speed===Math.min(4,n))})
}
function toast(msg,style=''){
 let el=$('#toast');
 if(menu){
  el=$('#modalNotice');
  if(!el){el=document.createElement('div');el.id='modalNotice';el.setAttribute('role','status');$('#body').prepend(el)}
  $('#body').scrollTop=0
 }
 el.hidden=false;el.textContent=msg;el.className=style;
 clearTimeout(toastEnd);toastEnd=setTimeout(()=>el.hidden=true,2600)
}
function hideTip(){$('#tip').hidden=true}
function tip(html,X,Y,center=false){
 const el=$('#tip');el.innerHTML=html;el.hidden=false;
 let x=clamp(center?X-el.offsetWidth/2:X+19,8,width-el.offsetWidth-8);
 let y=center?Y-el.offsetHeight-16:Y+18;
 if(y+el.offsetHeight>height-10)y=Y-el.offsetHeight-18;
 el.style.left=x+'px';el.style.top=Math.max(8,y)+'px'
}
function conditions(q,links=false){return q[2].map(([title,n,max])=>'<div class="requirement '+(n>=max?'ok':'')+'"><i>'+(n>=max?'✓':'')+'</i>'+title+'<b>'+n+' / '+max+'</b>'+(links&&n<max?goalButton(title):'')+'</div>').join('')}
const compactValue=num;
function resource(k,title,n,add,sub=''){
 const value=compactValue(n);
 return '<button class="resource" data-do="'+(k==='pop'?'census':'ledger')+'" aria-label="'+title+' '+n+'" title="'+title+' '+n+' · '+(k==='pop'?'查看居民与住处':'查看收支与繁荣详情')+'">'+pic(k)+'<small>'+title+(add!==null?'<em class="'+(add<0?'bad':'')+'">'+(Math.abs(add)>=1000?(add>0?'+':'−')+(Math.abs(add)/1000).toFixed(1)+'千':signed(add))+'</em>':'')+'</small><strong>'+value+(sub?'<span> / '+sub+'</span>':'')+'</strong></button>'
}
function refresh(){
 syncRoutines();updateClock(townHour());mentor();updateCivic();discoverViews();
 $('#year').textContent=dateText();
 $('#month').textContent=seasonName()+' · '+months[city.month%12];
 $('#resources').innerHTML=resource('coin','铜钱',city.coin,stats.income)+resource('rice','粮食',city.rice,stats.net)+resource('pop','人口',city.pop,null,stats.cap)+resource('rich','繁荣',stats.rich,null)+siteResources();
 $('#mood').textContent='民心 '+stats.mood+'  ·  '+policies[city.policy];
 const q=goals()[city.quest];
 $('#objective').innerHTML=q?'<h3>'+q[0]+'</h3>'+conditions(q)+'<button data-do="'+(done(q)?'claim':'quests')+'" class="reward '+(done(q)?'ready':'')+'"><span>奖励 '+pic('coin')+'<b>'+q[1]+'</b></span><em>'+(done(q)?'领赏 ›':'详情 ›')+'</em></button>':'<h3>盛世长安</h3><button class="reward" data-do="quests">十二令皆成，继续营建 ›</button>';
 $('[data-do="trade"]').classList.toggle('notice',canTrade()||!silkOrder().reason);
 $('[data-do="industry"]').classList.toggle('notice',stats.idle.size>0);
 $('[data-do="festival"]').classList.toggle('lit',!!city.festival);
 if(terrain&&worldSeason!==season())rebuild();else groundChanged();
}
function dock(){
 tabBar();
 const items=['road',...shortcuts()];
 function tool(t){
  let lock=locked(t);
  return '<button class="tool '+(mode===t?'active ':'')+(lock?'locked ':'')+t+'" data-tool="'+t+'" aria-pressed="'+(mode===t)+'">'+(t==='road'?'<img alt="" src="'+roadThumb(city.paving)+'">':hasSkin(t)?'<img alt="" src="'+paintChoice(t,city.brush)+'">':pic(t))+'<b>'+label(t)+'</b><span class="cost">'+(t==='remove'?'返半价':lock?'待解锁':pic('coin')+data[t][1])+'</span></button>'
 }
 $('#dock').innerHTML=items.map(tool).join('')+tool('remove');
 const m=$('#mode');m.hidden=!mode&&!harvestMode;
 if(harvestMode)m.innerHTML='<span>'+harvestHint(harvestMode)+'</span><button data-do="depot">建材库</button><button data-do="cancel">取消</button>';
 if(mode){
  const hint=relocate?'迁移'+label(mode)+' · 点击空地，免费迁移':mode==='remove'?'点击建筑或道路拆除，返还一半铜钱':
   mode==='road'?roadName(city.paving)+(painting?' · 刷旧路免费':' · 拖动铺路，过河 45 文') :
   label(mode)+' · '+(scenic(mode)?'任选陆地，无须临街':shore(mode)?'选择临河的亮格':'点击临街亮格建造');
  const bill=relocate?'':buildNeeds(mode).summary;
  m.innerHTML='<span>'+hint+(bill?' · '+bill:'')+'</span>'+(mode==='road'?'<button data-do="roadMenu">换样式</button>':'')+'<button data-do="cancel">取消</button>'
 }
 canvas.classList.toggle('build',!!mode||!!harvestMode);hideTip()
}
function choose(t,b=null,paint=false){
 harvestMode=0;
 if(t==='grand'&&!b&&city.quest>=requirement(t)&&!builtProject(4)){show('works');return}
 if(t&&!b&&city.quest<requirement(t)){show('locked',t);return}
 stopFollowing();mode=mode===t&&!b?null:t;painting=mode==='road'&&paint;relocate=b;hover=null;dock()
}
function button(act,title,style='',disabled=false){
 return '<button class="action '+style+'" data-do="'+act+'" '+(disabled?'disabled':'')+'>'+title+'</button>'
}
const actions=(...a)=>'<div class="actions">'+a.join('')+'</div>';
const row=(k,v,cls='')=>'<div class="row"><span>'+k+'</span><b class="'+cls+'">'+v+'</b></div>';
const group=(...a)=>'<div class="group">'+a.join('')+'</div>';
const val=(k,n)=>'<span class="value">'+pic(k)+n+'</span>';
function show(type,extra){
 $('#toast').hidden=true;
 menu=type;hideTip();hover=null;
 $('#modal').classList.toggle('kinOpen',type==='network');
 $('#modal').classList.toggle('worldOpen',type==='world');
 $('#gameArea').inert=true;
 let title='',html='';
 $('#modal').classList.toggle('roadOpen',type==='pave');
 $('#modal').classList.toggle('viewsOpen',type==='views');
 $('#modal').classList.toggle('indexOpen',type==='catalogue');
 $('#modal').classList.toggle('civicOpen',Object.hasOwn(civicSections,type));
 if(type==='sitesOf'){title=label(extra)+' · 全城分布';html=sitesOf(extra)}
 else if(type==='levelPlan'){title='批量升级 · '+label(extra);html=levelPanel(extra)}
 else if(Object.hasOwn(civicSections,type)){title='长安 · '+civicSections[type];html=civicPanel(type)}
 else if(type==='catalogue'){title=picker.site?regionNames[region(...picker.site)]+' · 在此建造':'选择建筑';html=catalogue()}
 else if(type==='practice'){title='坊间事件演练';html=eventSchool()}
 else if(type==='welcome'){title='初到长安';html=welcomePanel()}
 else if(type==='depot'){title='建材库 · 采集与贸易';html=materialsPanel()}
 else if(type==='workPlot'){title='开山取石';html=gatherPanel()}
 else if(type==='network'){title='街坊关系网';html=familyNetwork()}
 else if(type==='familyNews'){title='长安 · 城中家事';html=familyNews()}
 else if(type==='sites'){title='工地与车队 · '+city.sites.length+' 张工单';html=siteList()}
 else if(type==='site'){title=jobName(activeSite)+' · 工单';html=siteDetail(activeSite)}
 else if(type==='cancelSite'){title='撤销工单';html=cancelDetails(activeSite)}
 else if(type==='world'){title='山河种子 · 地图预览';html=seedPanel()}
 else if(type==='confirmLand'){title='确认山河';html=confirmLand()}
 else if(type==='day'){title='长安一日';html=dayPanel()}
 else if(type==='pave'){title='道路工坊';html=pavingPanel()}
 else if(type==='views'){title='长安胜景录 · '+city.found.length+' / '+wonders.length;html=viewsPanel()}
 else if(type==='budget'){title='钱粮与用工';html=budgetPanel()}
 else if(type==='policy'){title='赋税与民心';html=policyPanel()}
 else if(type==='works'){title='营造司';html=actions(button('sites','工地与车队 · '+city.sites.length+' 张工单'))+publicWorks()}
 else if(type==='route'){title='官道工程';html=roadPlan()}
 else if(type==='industry'){title='工坊调度';html=inventory()}
 else if(type==='styles'||type==='skinOne'){title='建筑皮肤';html=stylePanel(type==='skinOne')}
 else if(type==='gates'){title='四门舆图';html=travelPanel()}
 else if(type==='ledger'){
  title='长安城务';
  let s=stats;
  html=actions(button('budget','钱粮与用工'),button('policy','赋税 · 民心 '+s.mood),button('works','营造司 '+city.works.length+'/5','light'))+'<h3>'+monthText()+' · 月度收支</h3>'+group(
   row('官署俸禄',val('coin',30)),row('商业总收入',val('coin',num(s.trade))),row('其中商行 · 专卖 · 胜景（加成前）',[s.supply.exports,s.supply.retail,s.views.total.coin].map(num).join(' / ')),city.festival?row('灯会增收',val('coin',s.fair),'good'):'',row('建筑开销',val('coin',s.freight-s.upkeep)),row('商运开销',val('coin',-s.freight)),row('每月结余',val('coin',signed(s.income)),s.income>=0?'good':'bad'),row('本月记税 · 腊月收取',val('coin',num(s.tax))),row('坊务俸钱 · 腊月结清',val('coin',-s.report.pay)),row('含税扣俸月收',val('coin',signed(s.income+s.netTax))))+
   actions(button('census','户籍'),button('letter','坊间'),button('exam','考核'),button('yearbook','岁报'))+
   group(row('官粮与农产',val('rice',s.grain+' 石')),row('居民与店铺消耗',val('rice',s.report.meals-s.food+' 石')),row('坊务班饭',val('rice',-s.report.meals+' 石')),row('每月余粮',val('rice',signed(s.net)+' 石'),s.net<0?'bad':'good'))+
   group(row('人口 / 容量',val('pop',city.pop+' / '+s.cap)),row('每月最多迁入',s.migration+' 人'),row('全城繁荣',val('rich',s.rich)),row('未通路建筑',s.off+' 座',s.off?'bad':''),row('机动劳力 / 总数',s.free+' / '+s.labor),row('医馆覆盖 · 巡守住户',s.healthy+' 户 · '+s.protectedHomes+' 户'))+
   migrationRows(s)+actions(button('views','胜景加成 · '+s.views.sets.size+' 处生效','light'))+
   actions(button('logs','大事记','light'),button('industry','工坊'),button('gates','城门'),button('trade','商队'))
 }else if(type==='festival'){
  title='长安灯会';
  const active=city.festival>0,{coin,rice,reason,limit}=festivalPlan();
  html=pic('festival','big')+'<h3>'+(active?'灯火满城 · 还剩 '+city.festival+' 个月':'花灯映御街，商客聚长安')+'</h3>'+
   '<p>灯会每半年可办一次，持续三个月。经费为当月商业收入的 110%，最低 980 文，粮食随人口增加。期间每月迁入上限增加 4 人，商业收入最多增加五成。增收上限在开市时按经费锁定。</p>'+
   group(row('全城空位',val('pop',Math.max(0,stats.cap-city.pop)+' 人')),row('按当前营业额增收',val('coin',Math.min(limit,Math.floor(stats.trade/2))+' 文')),row('本届每月增收上限',val('coin',limit+' 文')))+
   (active?actions(button('close','赏灯去')):group(row('铜钱',val('coin',num(city.coin)+' / '+coin),city.coin<coin?'bad':''),row('粮食',val('rice',num(city.rice)+' / '+rice),city.rice<rice?'bad':''))+
   actions(button('hold',reason||'花 '+coin+' 文和 '+rice+' 石粮举办灯会','danger',!!reason)))
 }else if(type==='trade'){
  title='往来商队';
  const [name,desc,rice,money,pop]=order();
  html=actions(button('depot','建材贸易 · 木材与石料','light'))+'<h3>'+seasonName()+'令 · '+name+'</h3><p>'+desc+' 订单每季更新一次。</p>'+
  group(row('交付粮食',val('rice',rice+' 石')),row('所需人口',val('pop',pop+' 人')),row('报酬',val('coin',money+' 文')))+
  actions(button('order',!orderReady()?'本季已交付':city.pop<pop?'人口不足':city.rice<rice?'粮食不足':'交付订单', '',!canTrade()))+
  '<h3>粮市</h3>'+row('库存',val('rice',city.rice)+'　'+val('coin',city.coin))+
  actions(button('buy','买 50 石 · 150 文','light',city.coin<150),button('sell','卖 50 石 · 80 文','light',city.rice<50))+
  '<p>本月全城共需 '+stats.food+' 石口粮。粮仓见底且当月产粮不足，居民会陆续迁出。</p>'+tradePanel()
 }else if(type==='logs'){
  title='长安大事记';
  html=city.logs.map(([a,b])=>'<div class="log"><small>'+escapeText(a)+'</small>'+escapeText(b)+'</div>').join('')+actions(button('ledger','回到城务'))
 }else if(type==='quests'){
  title='营建令';
  const notes=['在官署相连的道路旁再建民居。只要有余粮和空房，每月就会有新居民入住。','点击麦田升级，或把水磨建在河岸。产粮按总收成计算，升级只统计当前通路的建筑。','多开集市，借助周围民居提升收益。右侧商队每个季度带来一份新订单。','学堂吸引新居民。佛塔与桃园建在一起，能多获得 20 点繁荣。','用升级后的民居扩大人口容量，保证余粮充足。建造戏楼、佛塔，提升全城繁荣。'];
  notes.push('码头让商行卖货多赚两成半。交丝路货单前可先在工坊囤货，备足绢瓷，别忘记重新启用售货。','在舆图中修通四座城门的官道。把医馆、望楼安排在居民区，每座能照顾周围三格内的住户。');
  notes.push('建印书局和木作坊，产能按通路、在岗的作坊上限计算，实际产量还受原料和库容影响。建筑种类不含景观。','在舆图五地各建一座通路建筑，景观不计。西陲矿岭产铁，北山盛木。只计通路、在岗的矿场和伐木场产能，仓满或木材在途不影响领赏。','营业中的医馆、望楼和浴堂可以提高民心，也可以调低税率。在营造司完成两项工程。','专卖店需要库存才有收入。请开启售货，并建成前四项工程。','交付宫城物料，点「文教」选大明宫，继续拓展街坊，吸纳新住户。');
  const all=goals(),q=all[city.quest];
  html=(q?'<h3>第'+chinese(city.quest+1)+'令 · '+q[0]+'</h3><p>'+notes[city.quest]+'</p>'+group(conditions(q,true))+stageInfo(city.quest+1)+actions(button('claim','领取 '+q[1]+' 文','',!done(q))):'<p>十二道营建令已全部达成。你可以继续扩建长安。</p>'+actions(button('win','回顾结局'))) +
  '<h3>营建历程</h3>'+all.map(([k],i)=>row(chinese(i+1)+'　'+k,i<city.quest?'已达成':i===city.quest?'进行中':'未开启',i<=city.quest?'good':'')).join('')+
  '<p>领赏后会解锁新的建筑。点分类或图鉴，可查看每种建筑的解锁条件。</p>'
 }else if(type==='locked'){
  title=label(extra);html=pic(extra,'big')+'<p>'+data[extra][4]+'</p><p>'+lockText(extra)+'。</p>'+actions(button('quests','查看营建令'))
 }else if(type==='building'||type==='demolish'){
  const b=focus,t=b.t,k=key(b.x,b.y),r=stats.yields[k],connected=stats.live.has(k),up=['home','field','mill','market','tea','school','inn','opera'].includes(t);
  title=type==='demolish'?'确认拆除':label(t)+(up?' · '+chinese(b.lv)+'级':'');
  if(type==='demolish'){
   html=pic(t,'big')+'<p>拆除这'+(t==='road'?'段道路':'座'+label(t))+'可收回 '+refund(b)+' 文。'+(t==='road'?'与官署断开连接的建筑会暂停运作。':'')+'</p>'+
    actions(button('close','保留','light'),button('confirmRemove','拆除','danger'))
  }else{
   html='<div class="art"><img alt="" src="'+cropped(spriteFor(b))+'"><div>'+row('路网　',scenic(t)?'无须通路':connected?'已连通':'尚未通路',connected?'good':'bad')+
   (r?row('繁荣　',val('rich','+'+r.rich))+(r.coin?row('每月　',val('coin',signed(r.coin))):r.rice?row('每月　',val('rice','+'+r.rice)):'')+(r.beds?row('可住　',val('pop',r.beds)):''):'')+'</div></div>'+
   (!connected?'<p class="bad">暂停运作。请用道路连接到官署，建筑与道路要有一边相邻。</p>':'')+
   (r?.bonus?'<b class="good">街坊加成 · '+r.bonus+'</b>':'')+'<p>'+data[t][4]+'</p>'+workplace(b,r);
   html+=memberViews(b)+houseInfo(b)+onSite(b);
   if(library.includes(t))html+=actions(button('sitesOf-'+t,'全城'+label(t)+' · 定位'+(up?'与批量升级':''),'light'));
   if(up&&b.lv<3&&connected){
    html+='<p>下一级增加 '+({home:'6 个床位',field:'12 石月产',market:'16 文月收',tea:'16 文月收',inn:'24 文月收',school:'1 名迁入上限，月支出多 6 文',mill:'16 石月产',opera:'20 文月收'}[t])+'，繁荣 +4。</p>'+
     showConstructionCost(t,b.lv)+actions(button('upgrade',(buildNeeds(t,b.lv).why?'排队等料':'升级')+' · '+upgradeFee(b)+' 文','',city.coin<upgradeFee(b)||!!orderHere(b.x,b.y)))
   }
   html+=t==='hall'?actions(button('ledger','查看城务'),button('quests','营建令','light')):actions(t==='road'?'':button('move','迁移','light'),button('removeOne','拆除','danger'))
  }
 }else if(type==='win'){
  title='盛世长安';html=citySummary()
 }else if(type==='settings'){
  title='设置与存档';
  html='<h3>长安不是一天建成的</h3>'+row(monthText(),writable?'自动保存已开启':'无法保存，请导出',writable?'good':'bad')+
   (city.quest===12?actions(button('win','回顾结局')):'')+
   actions(button('save','立即保存'),button('export','导出存档','light'),button('import','导入存档','light'))+
   (loadFile(BACKUP)?actions(button('backup','恢复上一次替换前的旧城','light')):'')+
   '<p>导入、重开或更换山河前，会尝试在本机保留一份旧城。进度保存在当前浏览器中。移动游戏文件或清理浏览器数据前，建议先导出存档。</p>'+
   actions(button('sound','音乐 '+(prefs.sound?'开':'关'),prefs.sound?'selected':'light'),button('grid','网格 '+(prefs.grid?'开':'关'),prefs.grid?'selected':'light'))+
   actions(button('unlockStyle','建筑开放方式 · '+(city.gradual?'分阶段':'旧版'),'light'))+'<p>分阶段模式会随营建令逐批开放新建筑。切换不影响已建建筑。</p>'+
   '<h3>街上行人</h3>'+actions(...['稀疏','适中','热闹'].map((text,i)=>button('density'+i,text,(prefs.density??1)===i?'selected':'light')))+
   actions(button('world','山河种子 · '+landName(city.land),'light'))+
   actions(button('guide','游玩指南','light'),button('reset','重新开城','danger'))
 }else if(type==='guide'){
  title='游玩指南';html=actions(button('welcome','新手指引 · '+(city.tutor?.step||0)+' / 10'),button('day','长安一日','light'))+actions(button('eventSchool','坊间事件演练 · 10 种情景','light'))+'<h3>第一步　迎接新住户</h3><p>选择下方的「民居」，点击路边亮格建造。建两间后，等人口达到 50，点击营建令领赏。</p>'+
   '<h3>遇见长安人</h3><p>点人口、住宅或街上的行人查看户籍。城门外的人家按月整户迁入，须有一处通路住宅住得下全家。缺粮时暂停迁入。居民会自己圆愿、交友、成家和养病。想了解近况可在户籍里翻看家事簿，通关无需管理个人生活。</p>'+
   '<h3>跟着居民游长安</h3><p>点左上角时辰，看谁在赶路、做活或闲游。点居民名字，再点「跟随此人」，镜头就会跟着他。拖动地图或按 Esc 结束跟随。常速每 3 分钟一个昼夜，每 20 秒结算一个月，即一个昼夜跨过 9 个月。点两次四倍速或按 8 开启八倍速。加速只影响城务、运输和施工，居民作息和天色保持常速。</p>'+
   '<p>居民满 16 岁才可应聘。岗位优先留给原班人马，缺人时先找手艺相合的邻居。其他成人自营做活，孩子有学堂就去读书。茶肆、曲池、桃园和临街的景观都能吸引街坊。</p>'+
   '<h3>钱粮与用工</h3><p>第三令后，工坊优先招工，富余劳力到公共岗位当值。每两人每月合计三文俸钱，单数向上取整，每三人最多领一石班饭。商业收入扣除建筑开销后，超过 200 文的部分按两成计商运开销。第四令后，岁末按设置向邻州调拨余钱余粮。点城务里的「钱粮与用工」可切换为全部留存。</p>'+
   '<h3>坊间与朝廷</h3><p>坊间来信有三个月答复期。人丁税逐月记账，腊月末一次征收。点岁报选择发给每人的岁钱。每年正月朝廷下达新考题，腊月末根据达成情况奖惩。</p>'+
   '<h3>沿街经营</h3><p>点道路或按 R，选路面和纹饰，拖动铺路连接官署，过河自动架桥。选「刷旧路」可免费换装。红色叹号表示没有通路。点击已建建筑可查看加成、升级或免费迁移。</p>'+
   '<h3>寻找胜景</h3><p>在「景观」里挑选花木亭台，放到任意空地。点「胜景」读传闻，猜出三项搭配。也可点「揭晓搭配」查看附近还缺哪一项。集齐后自动加成，点「前往胜景」可在地图上找到它们。不同胜景可以共用建筑。</p>'+
   '<h3>粮食与商贸</h3><p>每两人每月消耗 1 石粮，麦田靠近水井能增产。集市靠近民居、茶肆靠近集市能增收。相邻加成范围为横竖各两格，包含对角。点击下方分类查看该类的全部建筑。</p>'+
   '<h3>工坊与皮肤</h3><p>在农工栏建桑园和织坊，或建陶土场和瓷窑。商行与专卖店可分别切换售货和囤货。缺工时调整行业优先级。木材和陶土不够时，可在工坊切换优先生产的货物。点击下方皮肤设定新建筑外观，已建建筑可以单独换装。</p>'+
   '<h3>选择建筑</h3><p>点分类查看全部建筑，按 B 查看图鉴，按 / 搜索。点图看详情，点价格直接选用。先点空地可预览建成后的变化，再点「在此建造」。屋顶遮挡时按 G 打开网格，按格子选地。</p>'+
   '<h3>快速营建</h3><p>点已建的建筑，选「照样再建」可沿用外观再建一座。下方保留最近选用的六种建筑。图鉴可定位已建建筑，也可一次安排同类建筑升级。确认前能查看总价和木石用量。</p>'+
   '<h3>工地与车队</h3><p>普通建筑要紧邻通往官署的街道，景观无此限制。选址先付铜钱，木石备齐才发车。工地连续三个月无路可达会自动撤单，退还钱和已领建材。车夫从官署、货栈或料场提货，送到工地后营造工夯土、立柱、铺瓦。点工地、工单或「营造」查看进度，跟随正在接活的街坊。夜间歇工，天亮续做，水上要先架桥。工单可撤销，铺路与迁移即时完成。</p>'+
   '<h3>采集与营建</h3><p>点上方木材与石料进入建材库。点击亮格砍树或开山，或向商队买卖材料。领取第二道赏钱后可造伐木场和石料厂，每月派一批工人采集，车夫送回才入库。石料厂靠山更高产。</p>'+
   '<h3>家庭和关系</h3><p>点户籍里的关系网查看恋人、配偶、父母、孩子和朋友。点城中家事查看婚讯、添丁、疾病与离世。病人会在家休养，医馆可以缩短病程。年满 65 岁会告老。</p>'+
   '<h3>地形与街坊</h3><p>从设置或舆图进入「山河种子」，可预览新地形。把完整种子码发给朋友就能重现同一张地图。山峰不可营建，山麓利采铁种药，林地利伐木养蜂，湖岸利捕鱼行舟。点击左上角时辰查看大家想去的地方。去户籍看个人的想法、钱袋和熟人。</p>'+
   '<h3>新城经营</h3><p>点舆图可修通官道、开发远郊。在城务调整税率、查看民心。秋季增产，冬季减产，营造司可疏浚御河抵御冬荒。</p>'+
   '<h3>地图操作</h3><p>拖动地图，滚轮或双指缩放。铺路时用鼠标右键拖动地图。按 Esc 或点右键取消选择，空格暂停，数字键 1、2、4、8 切换速度。点击或拖动小地图可跳转。打开窗口时游戏自动暂停。</p>'+
   actions(button('close','回到长安'))
 }else if(type==='load'){
  title='读取存档';
  html='<p>将读取人口为 '+pending.pop+' 人的长安城。这会替换当前进度，想要保留旧城可以先导出。</p>'+actions(button('settings','返回','light'),button('restore','确认替换','danger'))
 }
 $('#modalTitle').textContent=title;$('#body').innerHTML=html;$('#body').scrollTop=0;$('#veil').hidden=false;
 if(type==='world')mountSeed();
 if(type==='catalogue')mountPicker();
 if(type==='census'||type==='visitors')mountCivic();
 if(type==='gates'){paintRegions($('#survey'));$('#survey').addEventListener('pointerdown',mapTravel)}
 $('.close').focus({preventScroll:true})
}
function escapeText(s){let e=document.createElement('span');e.textContent=s;return e.innerHTML}
function closeMenu(){menu='';picker=null;$('#veil').hidden=true;$('#gameArea').inert=false;hover=null;hideTip()}
function finish(initial=false){
 stats=calculate();if(initial)initHouseholds();else settleHousing();rebuild();refresh();save()
}
function changeCity(s){
 if(s!==city)backupTown();
 activeSite=markedOrder=watchOrder=null;crewTasks.clear();orderHits=[];tileset.clear();viewKey='';
 city=modernize(s);lifeMap=null;fx=[];focus=null;directory=null;markedHouse=null;markedView=null;roadTarget=null;closeMenu();zoomBy(0);choose(null);finish(true);setSpeed(1);if(city.tutor&&!city.tutor.seen)show('welcome')
}
function action(a){
 if(/^density[0-2]$/.test(a)){prefs.density=+a.slice(-1);save();show('settings');return}
 if(managementAction(a)||siteAction(a)||materialAction(a)||kinAction(a)||worldAction(a)||trainingAction(a)||mentorAction(a)||dayAction(a)||pavingAction(a)||viewAction(a)||civicAction(a)||pickerAction(a)||councilAction(a)||panelAction(a))return;
 if(['industry','gates','styles','skinOne','settings','ledger','guide','trade','logs','quests','festival'].includes(a)){show(a);return}
 switch(a){
  case 'hold':{ 
   const {coin,rice,reason,limit}=festivalPlan();if(reason)break;
   city.coin-=coin;city.rice-=rice;city.festival=3;city.fairLimit=limit;city.nextFestival=city.month+6;log('长安灯会开市，坊间张灯结彩，宾客盈门。');
   stats=calculate();closeMenu();refresh();save();toast('长安灯会开市 · 商铺增收至多五成');break
  }
  case 'cancel':choose(null);break;

  case 'center':zoomBy(0);break;
  case 'less':zoomBy(.84);break;
  case 'plus':zoomBy(1.19);break;
  case 'close':closeMenu();break;
  case 'fold':$('#mission').classList.toggle('folded');break;
  case 'sound':prefs.sound=!prefs.sound;syncSound();save();if(menu)show('settings');break;
  case 'grid':prefs.grid=!prefs.grid;save();show('settings');break;
  case 'save':save();show('settings');toast(writable?'进度已保存':'浏览器无法保存，请导出存档。');break;
  case 'export':{
   let url=URL.createObjectURL(new Blob([JSON.stringify(city)],{type:'application/json'})),link=document.createElement('a');
   link.download='长安城_'+city.month+'月_'+city.pop+'人.json';link.href=url;link.click();setTimeout(()=>URL.revokeObjectURL(url),2000);break
  }
  case 'import':$('#import').click();break;
  case 'restore':if(valid(pending)){changeCity(pending);pending=null;toast('已载入存档')}break;
  case 'buy':case 'sell':case 'order':{
   if(a==='buy'&&city.coin>=150){city.coin-=150;city.rice+=50}
   else if(a==='sell'&&city.rice>=50){city.coin+=80;city.rice-=50}
   else if(a==='order'&&canTrade()){
    const [name,,n,g]=order();city.coin+=g;city.rice-=n;city.lastOrder=Math.floor(city.month/3);city.orders++;log('完成「'+name+'」订单，收入 '+g+' 文。');toast('订单已交付，获得 '+g+' 文')
   }
   stats=calculate();refresh();save();show('trade');nextLesson(6);break
  }
  case 'claim':{
   let q=goals()[city.quest];if(!q||!done(q))break;
   city.coin+=q[1];city.quest++;log('完成「'+q[0]+'」，获赏 '+q[1]+' 文。');
   closeMenu();stats=calculate();refresh();dock();
   if(city.quest===goals().length)city.ending=endRecord();
   save();
   const fresh=unlocks(city.quest);toast(city.quest===4?'岁末开始赈济邻州 · 可在钱粮与用工切换为全部留存':'获赏 '+q[1]+' 文'+(fresh.length?' · 新开放 '+fresh.length+' 种建筑与景观':''));
   nextLesson(9);
   if(city.quest===goals().length)show('win');break
  }
  case 'upgrade':{
   const j=commission(focus.t,focus.x,focus.y,focus);
   if(j){closeMenu();announceSite(j)}
   break
  }
  case 'move':closeMenu();choose(focus.t,focus);break;
  case 'removeOne':show('demolish');break;
  case 'confirmRemove':{
   let {x,y}=focus;
   if(!problem('remove',x,y)){
    const coin=refund(focus);city.coin+=coin;delete city.cells[key(x,y)];burst(x,y,'+'+coin+' 文');finish()
   }
   closeMenu();break
  }
 }
}
$('#import').addEventListener('change',async e=>{
 const file=e.target.files[0];if(!file)return;
 try{
  if(file.size>12*1024*1024)throw Error();
  const s=JSON.parse(await file.text());if(!valid(s))throw Error();
  pending=s;show('load')
 }catch{toast('无法识别这个存档，原进度已保留。','warn')}
 e.target.value=''
});
