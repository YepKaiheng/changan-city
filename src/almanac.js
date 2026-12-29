const civicSections={census:'户籍',visitors:'候迁',letter:'坊间',exam:'考核',yearbook:'岁报'};
const civicDate=m=>'开元'+(m<12?'元':chinese(1+Math.floor(m/12)))+'年'+months[m%12];
const face=(p,cls='')=>'<img class="portrait '+cls+'" alt="" src="'+portrait(p)+'">';
let directory,selectedResident=0,markedHouse=null;
function updateCivic(){
 const l=city.life,a=l.audit,e=l.event,r=l.last;
 const news=r&&!r.read&&(!e||city.month%12===0)?'yearbook':e?'letter':'exam';
 const person=news==='letter'?resident(e.id):null;
 const recent=l.chronicle.find(([m,k])=>city.month-m<=4&&[0,1,2,5,7,8].includes(k));
 const wire=recent?resident(recent[2]).name+' · '+kinNames[recent[1]]:'亲友与家事';
 $('#civic').innerHTML='<button class="houseCount" data-do="census">'+pic('pop')+'户籍 '+register.inside.length+' 户</button>'+
 '<button class="waitingCount" data-do="visitors">候迁 '+register.outside.length+' 户</button>'+
 '<button data-do="'+news+'" class="dispatch '+(news==='exam'?'':'fresh')+'">'+
 (person?face(person):pic(news==='exam'?'book':'coin'))+'<span><b>'+
 (news==='exam'?'朝廷考核':news==='yearbook'?'岁报已到':'坊间来信')+'</b><small>'+
 (news==='exam'?decrees[a.kind][0]+' · 余'+(a.due-city.month+1)+'月':news==='yearbook'?'查看上年赏罚':incidents[e.kind][0])+'</small></span></button>'+
 '<button data-do="familyNews" class="familyWire">'+wire+' ›</button>'
}
function houseInfo(b){
 if(!isHome(b.t))return '';
 const u=register.homes.get(doorOf(b));
 const count=u?u.seats-u.free:0;
 if(!u)return '<p>接通官署后，城外住户才会迁入。</p>';
 return '<div class="residence">'+row('门牌 '+doorOf(b)+' 号',u.families.length+' 户 · '+count+' / '+u.seats+' 人')+
  (count?'<div class="familyChips">'+u.families.slice(0,4).map(h=>chip(personId(h))).join('')+'</div>'+actions(button('houseBook','查看这栋住宅的全部住户','light')):actions(button('visitors','查看候迁人家','light')))+'</div>'
}
function chip(id){
 const p=resident(id);
 return '<button data-do="meet'+id+'">'+face(p)+p.name+'</button>'
}
function civicPanel(type){
 let html='<div class="civicTabs">'+Object.entries(civicSections).map(([k,v])=>{
  const news=k==='letter'&&city.life.event||k==='yearbook'&&city.life.last&&!city.life.last.read;
  return button(k,v,(k===type?'selected':'light')+(news&&k!==type?' unread':''))
 }).join('')+'</div>';
 if(type==='census'||type==='visitors'){
  const waiting=type==='visitors',house=directory?.address;
  const rows=house?register.homes.get(house).families:waiting?register.outside:register.inside.slice().reverse();
  const heading=house?'门牌 '+house+' 号　'+rows.length+' 户 · '+residentsOf(rows)+' 人':waiting?'城门等候 '+rows.length+' 户 · '+residentsOf(rows)+' 人':'在城 '+rows.length+' 户 · '+city.pop+' 人';
  directory={address:house,rows,amount:48,waiting};
  html+='<div class="familyHead"><div class="rosterTitle"><b>'+heading+'</b><span>空床 '+(stats.cap-city.pop)+'　每月可迁 '+stats.migration+' 人</span></div>'+button('familyNews','城中家事','light')+'</div>'+
    '<div class="roster"><div class="personList"><input id="findPerson" type="search" placeholder="查姓名、手艺或岗位" aria-label="查找居民" autocomplete="off" maxlength="25"><div id="matchesPeople"></div></div><div id="personal"></div></div>'+
    (waiting?'<p class="familyNote">一家人需同住一处。整户住得下、有通路、粮食够，才会在下月进城。候迁者不纳税，也不计入劳力。</p>':'')
 }else if(type==='letter')html+=letterPanel();
 else if(type==='exam')html+=examPanel();
 else html+=annualPanel();
 return html
}
function findPeople(){
 const q=$('#findPerson').value.trim(),matches=[];
 for(const h of directory.rows){
  for(let j=0;j<h[1];j++){
   const p=resident(personId(h,j));
   if(!q||[p.name,p.trade,p.origin,String(h[2]),lifeMap.people.get(p.id)?.role||'',taskOf(p.id)?jobRole(taskOf(p.id)):'',h[2]?label(lifeMap.people.get(p.id).work.t):''].some(v=>v.includes(q)))matches.push(p);
  }
  if(matches.length>directory.amount)break
 }
 $('#matchesPeople').innerHTML=matches.slice(0,directory.amount).map(p=>{
  const h=p.h,w=personalWish(p);
  return '<button data-do="readPerson'+p.id+'" class="personRow">'+face(p)+
   '<span><b>'+p.name+'</b><small>'+((taskOf(p.id)?jobRole(taskOf(p.id)):lifeMap.people.get(p.id)?.role)||p.trade)+' · '+(h[2]?h[2]+' 号':h[1]+' 人同行')+'</small></span><i>'+
   (city.life.priority===h[0]?'优先':h[2]&&h[4]===city.month&&h[4]>h[3]?'新':w.ready&&!w.fulfilled?'愿':'')+'</i></button>'
 }).join('')+(matches.length>directory.amount?button('morePeople','查看更多','light'):'');
 if(!matches.length){
  $('#personal').innerHTML='<h3>'+(q?'未查到此人':'城中暂无住户')+'</h3>'+actions(button('visitors','城门候迁'),button('cat0','建造住宅','light'));return
 }
 readPerson(matches.find(p=>p.id===selectedResident)?.id||matches[0].id)
}
function mountCivic(){
 if(!$('#findPerson'))return;
 $('#findPerson').addEventListener('input',()=>{directory.amount=48;findPeople();$('#matchesPeople').scrollTop=0});
 if(selectedResident){
  let idx=0;for(const h of directory.rows){if(h[0]===familyOf(selectedResident)?.[0])break;idx+=h[1]}
  if(idx>=45){
   const selected=directory.rows.find(h=>h[0]===familyOf(selectedResident)?.[0]);
   if(selected)directory.rows=[selected,...directory.rows.filter(h=>h!==selected)]
  }
 }
 findPeople();
 const row=$('.personRow.chosen');
 if(row)$('#matchesPeople').scrollTop=Math.max(0,row.offsetTop-56)
}
function readPerson(id){
 selectedResident=id;
 const p=resident(id),h=p.h,l=city.life,waiting=!h[2];
 for(const el of $$('.personRow'))el.classList.toggle('chosen',el.dataset.do==='readPerson'+id);
 const memory=l.memories.find(m=>m[0]===id),w=personalWish(p);
 const wish=w.fulfilled?'<div class="wishDone">已圆愿 · '+w.done+'。</div>':'<div class="wish"><span>心愿 · '+w.request+'</span>'+
  (w.ready?button('fulfil','圆愿 +30 文'):button('wishPlan','需要'+label(w.type),'light'))+'</div>';
 const reason=stats.net+city.rice<0?'城中缺粮':register.largest<h[1]?'没有能住下全家的空房':stats.migration<h[1]?'本月迁入名额不足':'可在下月安家';
 $('#personal').innerHTML='<div class="personHero">'+face(p)+'<div><h3>'+p.name+'</h3><div>'+p.age+' 岁 · '+p.origin+' · '+(p.child?p.trade:'手艺　'+p.trade)+'</div><small>'+
  (waiting?'初见于'+civicDate(h[3]):civicDate(h[4])+' 落户')+'</small></div></div>'+
  kinButton(p)+(waiting?'':residentSchedule(p))+'<p class="story">'+p.story+'</p>'+(waiting?'':wish+'<p>全城已圆愿 '+city.wishCount+' 次 · '+(city.wishCount>=10?'民心 +5，迁入上限 +2 已生效':'满 10 次永久增加 5 民心和 2 人迁入上限')+'</p>')+
  (memory?'<div class="memory">'+civicDate(memory[3])+'，'+incidents[memory[1]][2+memory[2]][4]+'。</div>':'')+
  '<div class="familyBlock"><b>'+addressOf(h)+'</b><div class="familyChips">'+
  Array.from({length:h[1]},(_,j)=>chip(personId(h,j))).join('')+'</div></div>'+
  (waiting?row('全家 '+h[1]+' 人',reason,reason.startsWith('可')?'good':'bad'):
  row('历年所得岁钱',val('coin',num(giftTotal(h,p.id))+' 文')))+
  (waiting?actions(button('firstFamily',l.priority===h[0]?'取消优先':'优先安置此户'),button('cat0','建造住宅','light')):
  actions(button('locateHome','前往住处'),button('viewHome','查看住宅','light')))
}
function showPerson(id){
 const p=resident(id);if(!p)return;
 if(!p.h){kinAction('kin-'+id);return}
 directory=null;selectedResident=id;show(p.h[2]?'census':'visitors')
}
function letterPanel(){
 const e=city.life.event;
 if(!e){
  const history=city.life.memories.slice(0,6);
  return '<div class="dispatchHead">'+pic('garden')+'<div><h3>坊间近事</h3>眼下街巷安静，暂时没有来信。</div></div>'+
    (history.length?history.map(([id,k,i,m])=>'<div class="memory">'+civicDate(m)+' · '+incidents[k][0]+
     '<p>'+resident(id).name+incidents[k][i+2][4]+'。</p>'+chip(id)+'</div>').join(''):'<p>居民会带来请求和机会。留意左侧的坊间来信，每封信会等你三个月。</p>')+actions(button('census','拜访居民'),button('eventSchool','事件演练','light'),button('logs','大事记','light'))
 }
 const d=incidents[e.kind],p=resident(e.id);
 return '<div class="dispatchHead">'+face(p)+'<div><h3>'+d[0]+'</h3>'+p.name+' · '+p.trade+'　剩 '+(e.end-city.month+1)+' 个月</div></div>'+
 '<p class="letterBody">'+d[1]+'</p>'+
 '<div class="answers">'+d.slice(2).map((c,i)=>'<button data-do="resolve'+i+'" '+(!eventCostOk(c)?'disabled':'')+'><b>'+c[0]+'</b><span>'+effectText(c)+'</span>'+(eventCostOk(c)?'':'<small>钱粮不足</small>')+'</button>').join('')+'</div>'+
 '<p>现有 '+num(city.coin)+' 文、'+num(city.rice)+' 石。民心变化持续三个月。逾期由街坊自行处理，府库无收支。</p>'+
 actions(button('meet'+p.id,'看看来信人','light'),button('close','稍后再议','light'))
}
function examPanel(){
 const a=city.life.audit,d=decrees[a.kind],value=d[3](),left=a.due-city.month+1;
 return '<div class="dispatchHead">'+pic('hall')+'<div><h3>朝廷考核 · '+d[0]+'</h3>'+civicDate(a.due)+'末查验　剩 '+left+' 个月</div></div>'+
  '<div class="edict">'+row(d[1],num(value)+' / '+num(a.target)+' '+d[2],value>=a.target?'good':'bad')+
  '<div class="meter"><div style="width:'+clamp(value/a.target*100,0,100)+'%"></div></div><p>'+d[5]+'</p></div>'+
  group(row('达标赏钱',val('coin','+'+num(a.reward)+' 文'),'good'),row('未达标罚钱',val('coin','−'+num(a.fine)+' 文'),'bad'))+
  '<p>每年正月随机颁布一道新考题，以腊月末的实际情况为准。罚钱最多扣至府库为零。</p>'+
  actions(button('yearbook','岁末钱粮'),button('ledger','城务','light'))
}
function annualPanel(){
 const l=city.life,r=l.last;
 let prev='';
 if(r){
  const d=decrees[r.kind];
  prev='<h3>开元'+(r.year===1?'元':chinese(r.year))+'年 · 岁末结算</h3>'+group(
   row(d[0]+'　'+num(r.actual)+' / '+num(r.target),r.passed?'考核通过':'未达标',r.passed?'good':'bad'),
   row('全年实收人丁税','+'+num(r.tax)+' 文'),row('朝廷赏罚',signed(r.passed?r.amount:-r.amount)+' 文'),
   row(r.pop+' 人 · 每人领 '+r.per+' 文','−'+num(r.gifts)+' 文'),row('岁末合计',signed(r.tax+(r.passed?r.amount:-r.amount)-r.gifts)+' 文'))
 }
 return prev+'<h3>'+dateText()+' · 人丁税与岁钱</h3>'+group(row('已记未收',val('coin',num(l.levy)+' 文')),row('本月应记 · '+policies[city.policy],num(stats.tax)+' 文'),row('按现有人口预计发放',num(l.gift*city.pop)+' 文'),row('岁钱与坊间事件带来的民心',signed(civicMood())))+
 '<p>选定每人岁钱。腊月末先收全年人丁税，结清考核奖惩，再给在城居民发钱。府库不足时按能负担的整数均分。</p>'+
 actions(...[0,2,5].map((n,i)=>button('gift'+n,(n?n+' 文':'不发')+' · 民心 +'+[0,4,9][i],l.gift===n?'selected':'light')))+
 '<p>实际发到每人 2 文或 5 文，来年民心分别增加 4 点或 9 点。新岁入城的住户从新年起计税。</p>'+
 actions(button('policy','调整赋税','light'),button('exam','查看考核'))
}
function civicAction(a){
 if(Object.hasOwn(civicSections,a)){
  directory=null;selectedResident=0;
  if(a==='yearbook'&&city.life.last){city.life.last.read=true;save();updateCivic()}
  show(a);return true
 }
 if(a==='houseBook'){directory={address:doorOf(focus)};selectedResident=0;show('census');return true}
 if(a.startsWith('meet')){showPerson(+a.slice(4));return true}
 if(a.startsWith('readPerson')){readPerson(+a.slice(10));return true}
 if(a==='morePeople'){
  const y=$('#matchesPeople').scrollTop;directory.amount+=48;findPeople();$('#matchesPeople').scrollTop=y;return true
 }
 if(a==='wishPlan'){
  const t=personalWish(resident(selectedResident)).type;
  openPicker(categories.findIndex(([,items])=>items.includes(t)));inspectPlan(t);return true
 }
 if(a==='fulfil'){
  const p=resident(selectedResident),w=personalWish(p);
  if(!w.ready||w.fulfilled)return true;
  p.h[6]=(p.h[6]||0)|w.bit;city.coin+=30;city.wishCount++;
  if(city.wishCount===10)log('十次圆愿，街坊口耳相传。民心永久 +5，每月迁入上限 +2。');
  log(p.name+w.done+'，送来谢礼 30 文。');
  stats=calculate();save();refresh();findPeople();return true
 }
 if(a==='firstFamily'){
  const h=resident(selectedResident).h,l=city.life;
  l.priority=l.priority===h[0]?0:h[0];settleHousing();save();directory=null;show('visitors');return true
 }
 if(a==='locateHome'||a==='viewHome'){
  const p=resident(selectedResident),u=register.homes.get(p.h[2]);
  if(a==='viewHome'){focus=u.b;show('building')}
  else{
   closeMenu();choose(null);zoom=1;projection();visit(u.b.x,u.b.y);
   markedHouse={x:u.b.x,y:u.b.y,until:performance.now()+4500};toast(p.name+'的家 · '+label(u.b.t))
  }
  return true
 }
 if(a.startsWith('gift')){nextLesson(8);city.life.gift=+a.slice(-1);save();show('yearbook');return true}
 if(a.startsWith('resolve')){
  if(decideIncident(+a.slice(-1))){
   if(learning()){city.tutor.answered=true;nextLesson(5)}
   stats=calculate();refresh();save();show('letter')
  }
  return true
 }
 return false
}
