// 引导只监听实际游戏动作，不替玩家付费施工或决定来信。
const lessons=[
 ['安置两户人家','home','在亮格下两张工单。等车夫送料、工人盖好房子，通路民居达到 6 座。点工地能跟随工人。','选址建民居'],
 ['把街道延出去','road','选好路面，点「铺新路」，在官署相连的街道尽头添一格。陆地 10 文，过河 45 文。','打开道路工坊'],
 ['种一片麦田','field','在通路空地建麦田。靠近水井能增产，缺粮会让居民外迁。','选址种麦田'],
 ['升级一座建筑','field','点麦田选「升级」，多收 12 石粮。也可升级其他通路建筑。','查看可升级建筑'],
 ['跟一位居民上工','pop','点「跟随此人」看看行程。农民下田，商贾出摊。拖动地图或点跟随栏的叉就能回来。','拜访一位街坊'],
 ['处理坊间急信','book','比较两种方案对钱粮和民心的影响，亲自决定。来信可从户籍的「坊间」再打开。','拆开来信'],
 ['和商队做买卖','shop','完成一笔当季订单，或在粮市买卖一次。记得给居民留口粮。','前往商队'],
 ['接下朝廷考题','hall','看看今年考什么、还差多少。腊月末按达成情况发赏或扣钱。','查看考核'],
 ['定下岁钱','coin','赋税按月记账，腊月收取。在岁报里点一个发放额度，岁钱会影响来年民心。','选择发放额度'],
 ['领取第一道赏钱','rich','民居达到 6 座、人口达到 50 人就能领赏，开启下一批建筑。缺人时先检查空房和粮食。','查看营建令']
];
let teachingPlot=null;
const learning=()=>city.tutor?.active&&city.tutor.step<lessons.length;
function welcomePanel(){
 const g=city.tutor||newGuide();
 return '<div class="welcomeArt"><img alt="长安街市" src="'+streetPreview(7)+'">'+pic('hall')+'</div>'+
 '<h3>来当一天长安城的父母官</h3><p>先安家、铺路、种粮，再跟一位街坊出门。接着亲手回一封急信，做一次买卖，定下全城的岁钱。</p>'+
 group(row('实操进度',g.step+' / '+lessons.length),row('街坊',city.pop+' 人 · '+register.inside.length+' 户'),row('已开放图鉴',library.filter(t=>!locked(t)).length+' / '+library.length))+
 actions(button('world','山河种子 · '+landName(city.land)+' · 换地图','light'))+
 actions(button('beginLessons',g.step===10?'重温指引':g.step?'继续指引':'跟着学','selected'),button('laterLessons','自己探索','light'))+
 (g.step>0&&g.step<10?actions(button('skipStep','跳过当前一步','light')):'')
}
function pendingLesson(i){
 const list=city.sites.filter(j=>!j.goods&&linked(j.t,j.x,j.y));
 if(i===0&&count('home')<6)return list.filter(j=>j.t==='home'&&!j.lv).length+count('home')>=6;
 return list.some(j=>i===2&&j.t==='field'&&!j.lv||i===3&&j.lv)
}
function mentor(){
 const el=$('#coach');
 if(!learning()){el.hidden=true;teachingPlot=null;return}
 const i=city.tutor.step,[title,img,note,go]=lessons[i];
 const ready=i===9&&city.quest===0&&done(goals()[0]);
 el.hidden=false;
 const info=i===0?'已通路 '+count('home')+' / 6 座 · 在建 '+city.sites.filter(j=>j.t==='home'&&!j.lv).length:i===9?'人口 '+city.pop+' / 50 · 民居 '+count('home')+' / 6':'';
 el.innerHTML='<button class="lessonTop" data-do="welcome">新手指引　'+(i+1)+' / 10 <small>设置</small></button>'+
  '<div class="lessonTitle">'+pic(img)+title+'</div><p>'+note+'</p>'+
  (info?'<b>'+info+'</b>':'')+button('tryLesson',pendingLesson(i)?speed?'查看施工进度':'继续施工':ready?'领取赏钱':go,'selected')+
  (i===9&&!ready?button('waitPeople',speed===4?'恢复常速':'加快时间','light'):'')+
  '<button data-do="laterLessons" class="lessonPause">暂停指引</button>'
}
function nextLesson(step){
 if(!learning()||city.tutor.step!==step)return;
 const g=city.tutor;
 g.step++;
 if(g.step===5&&g.answered)g.step++;
 if(g.step===9&&city.quest>0)g.step++;
 teachingPlot=null;
 if(g.step===10){
  g.active=false;log('熟悉城务，完成新手指引。');toast('已学完十步 · 点营建令查看下一批建筑')
 }
 mentor();save()
}
function afterConstruction(b){
 if(!learning()||!stats.live.has(key(b.x,b.y)))return;
 const i=city.tutor.step;
 if(i===0&&count('home')>=6||i===1&&b.t==='road'||i===2&&b.t==='field'){
  nextLesson(i);if(!gesture&&mode===b.t)choose(null)
 }else if(i===0&&b.t==='home')suggestPlot('home',false)
}
function suggestPlot(t,center=true){
 const choices=[];
 for(const b of stats.roads)for(const [dx,dy] of around){
  const x=b.x+dx,y=b.y+dy;
  if(!inTown(x,y)||at(x,y)||orderHere(x,y)||river(x,y)||landAt(x,y)===PEAK||shore(t)&&!riverbank(x,y))continue;
  const d=Math.abs(x)+Math.abs(y);
  const nearWell=t==='field'&&stats.active.some(q=>q.t==='well'&&Math.max(Math.abs(x-q.x),Math.abs(y-q.y))<=2);
  choices.push({x,y,score:d+(nearWell?-7:0)+(x<0?1:0)+(y<0?2:0)})
 }
 const b=choices.sort((a,b)=>a.score-b.score)[0];
 teachingPlot=b?{...b,t}:null;
 if(center&&b){zoom=1;projection();visit(b.x,b.y)}
}
function showTeachingPlot(now){
 const q=teachingPlot;if(!q||mode!==q.t||at(q.x,q.y)||orderHere(q.x,q.y))return;
 const [u,v]=screen(q.x,q.y);
 highlight(q.x,q.y,'#fff42e55','#ffffa5',3);
 const top=round(v-23*scale+sin(now/180)*4);
 for(let i=0;i<6;i++){
  view.fillStyle=i<2?'#ffee78':'#e86718';
  view.fillRect(round(u)-12+2*i,top+i*2,24-4*i,2)
 }
}
function openFirstLetter(){
 const l=city.life,g=city.tutor;
 if(!l.event&&!g.sent&&register.inside.length){
  const h=register.inside[0];
  l.event={kind:1,id:personId(h),end:city.month+2};l.previous=1;g.sent=true;
  log(resident(personId(h)).name+'捎来急信「一船新米」。');updateCivic();save()
 }
 if(l.event)show('letter');
 else toast(city.pop?'下一封来信会出现在「坊间」，可继续经营或跳过这一步。':'先为居民安家，才会有坊间来信。')
}
function mentorAction(a){
 if(a==='welcome'){show('welcome');return true}
 if(a==='beginLessons'||a==='laterLessons'||a==='skipStep'){
  const g=city.tutor??=newGuide();g.seen=true;g.active=a!=='laterLessons';
  if(g.step===10&&g.active){g.step=0;g.answered=false}
  closeMenu();choose(null);teachingPlot=null;
  if(a==='skipStep')nextLesson(g.step);
  else if(g.active&&g.step===0&&count('home')>=6)nextLesson(0);
  mentor();save();
  if(a==='laterLessons')toast('可从左下角「？」继续指引');
  return true
 }
 if(!learning())return false;
 if(a==='waitPeople'){setSpeed(speed===4?1:4);mentor();return true}
 if(a!=='tryLesson')return false;
 choose(null);
 const i=city.tutor.step;
 if(pendingLesson(i)){
  if(!speed){setSpeed(1);mentor()}else show('sites');
  return true
 }
 if(i<=2){
  if(i===0&&count('home')>=6){nextLesson(0);return true}
  const t=lessons[i][1];suggestPlot(t);
  if(i===1)openRoad();else choose(t)
 }else if(i===3){
  focus=['field','home','market','tea','school','inn','mill','opera'].map(t=>stats.active.find(b=>b.t===t&&b.lv<3&&!orderHere(b.x,b.y))).find(Boolean);
  if(focus)show('building');else toast('先在路旁新建一座麦田。')
 }else if(i===4){
  const people=[...lifeMap.people.values()];
  const who=people.find(a=>a.job&&currentStop(a).kind==='walk')||people.find(a=>a.job)||people[0];
  if(who)showPerson(who.id);else show('visitors')
 }else if(i===5)openFirstLetter();
 else if(i===6)show('trade');
 else if(i===7){show('exam');nextLesson(7)}
 else if(i===8)show('yearbook');
 else if(city.quest>0)nextLesson(9);
 else if(done(goals()[0]))action('claim');else show('quests');
 return true
}
function stageInfo(n){
 const list=unlocks(n);if(!list.length)return '';
 return '<div class="batch"><b>'+(n<=city.quest?'已开放':'领赏后开放')+' · '+list.length+' 种</b><span>'+list.map(label).join('、')+'</span></div>'
}
let rehearsal=0,decision=-1;
function eventSchool(){
 const d=incidents[rehearsal],answer=d[decision+2];
 const list=incidents.map(([name],i)=>button('scenario'+i,name,rehearsal===i?'selected':'light')).join('');
 const result=decision<0?'':group(row('选择',answer[0]),row('府库',num(500+answer[1])+' 文'),row('粮仓',200+answer[2]+' 石'),row('民心',60+answer[3]+' / 100'))+
  '<p class="memory">街坊'+answer[4]+'。'+(answer[3]?'民心变化持续三个月。':'')+'</p>';
 return '<div class="scenarios">'+list+'</div><h3>'+d[0]+'</h3><p>'+d[1]+'</p>'+
  '<div class="trial">练习城 · 500 文　200 石粮　民心 60<br>每次选择都从同一组数值开始，不改动你的城池。</div>'+
  '<div class="answers">'+d.slice(2).map((c,i)=>'<button data-do="practice'+i+'" aria-pressed="'+(i===decision)+'"><b>'+c[0]+'</b><span>'+effectText(c)+'</span></button>').join('')+'</div>'+
  result+actions(button('guide','返回指南','light'),button('scenario'+((rehearsal+1)%incidents.length),'下一件事'))
}
function trainingAction(a){
 if(a==='unlockStyle'){
  city.gradual=!city.gradual;choose(null);save();show('settings');return true
 }
 if(a==='eventSchool'||/^scenario[0-9]$/.test(a)){
  rehearsal=a==='eventSchool'?0:+a.slice(-1);decision=-1;show('practice');return true
 }
 if(a==='practice0'||a==='practice1'){
  decision=+a.slice(-1);show('practice');
  if($('#body').scrollHeight>$('#body').clientHeight)$('#body').scrollTop=$('#body').scrollHeight;
  return true
 }
 return false
}
