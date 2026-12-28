let following=0,followTag='',lastClock='',lastArrival='',walkSprites=new Map(),followPoint=null;
const clockEl=$('#townClock'),sunEl=$('#sun'),followEl=$('#follow');
function updateClock(h){
 const text=watchName(h)+' '+hourStamp(h);
 if(lastClock!==text){
  lastClock=text;clockEl.textContent=text;sunEl.classList.toggle('moon',h<6||h>=19.5);
  clockEl.title=dayParts(h)+' · '+text;
  $('.plaque').title=dayParts(h)+' · '+text+'　点击查看居民作息'
 }
}
function stopFollowing(){
 watchOrder=null;following=0;followTag='';followPoint=null;followEl.hidden=true
}
function trackPerson(id){
 if(!lifeMap.people.has(id))return;
 closeMenu();choose(null);markedHouse=null;markedView=null;
 following=id;zoom=Math.max(.95,Math.min(1.35,zoom));projection();followTag='';
 followEl.hidden=false;$('#toast').hidden=true;
 updateFollow(townHour())
}
function updateFollow(h){
 const a=lifeMap.people.get(following);
 if(!a){stopFollowing();toast('这户人家暂时回到城门候迁');return}
 const pos=streetPosition(a,h);
 [camX,camY]=tile(pos.x,pos.y);position();
 followPoint={...pos,id:following};
 const token=following+'-'+pos.s.text+a.role+speed+(pos.s.task?jobName(pos.s.task):'');
 if(followTag!==token){
  const p=resident(following);followTag=token;
  followEl.innerHTML='<button data-do="meet'+p.id+'" class="who">'+face(p)+'<span>'+p.name+' · '+(pos.s.task?jobName(pos.s.task):a.role)+'<small>'+pos.s.text+'</small></span></button>'+
    '<button data-do="watchSpeed" class="followSpeed">'+(speed===0?'继续':speed===.35?'常速':'慢看')+'</button><button data-do="unfollow" aria-label="结束跟随">'+icons.close+'</button>'
 }
}
function followMark(){
 if(!following||!followPoint)return;
 const {x,y,s,px,py}=followPoint;
 const [u,v]=screen(x,y);
 if(!s.route)highlight(s.site.x,s.site.y,'#ffcf391e','#fff88f',2.5);
 else{
  const steps=s.route.slice(followPoint.k+1,followPoint.k+15);
  view.save();view.strokeStyle='#3c2539';view.lineWidth=4;view.beginPath();view.moveTo(u,v);
  for(const b of steps)view.lineTo(...screen(b.x,b.y));
  view.setLineDash([4,7]);view.stroke();view.strokeStyle='#ffe87f';view.lineWidth=2;view.stroke();view.restore()
 }
 const left=round(px??u),top=round((py??v-19*scale)-25*scale+sin(elapsed*4)*3);
 for(let i=0;i<6;i++){
  const a=12-i*2;
  view.fillStyle='#702e28';view.fillRect(left-a-2,top+i*2-2,a*2+4,6)
 }
 for(let i=0;i<6;i++){
  const a=12-i*2;
  view.fillStyle=i<2?'#fffaca':'#ffd93a';view.fillRect(left-a,top+i*2,a*2,2)
 }
}
function residentSchedule(p){
 const a=lifeMap.people.get(p.id);if(!a)return '';
 const s=currentStop(a),plan=itinerary(a);
 if(s.task){
  const j=s.task;
  return '<div class="schedule"><div><b>'+jobRole(j)+' · '+jobName(j)+'</b><small>'+jobState(j)+' · '+completion(j)+'%</small></div>'+
   actions(button('follow','跟随此人'),button('siteNo'+doorOf(j),'查看工地','light'))+'</div>'
 }
 const role=a.child||a.elder||a.stay?a.role:a.job?a.role+' · '+label(a.job.t)+' '+doorOf(a.job)+' 号':'自营 · '+a.role;
 const firstWork=plan.find(step=>step.kind==='work');
 const chips=plan.filter((q,i)=>i&&q.kind!=='walk'&&(q.kind!=='work'||q===firstWork)).map(q=>
  '<span class="'+(q===s?'now':'')+'"><b>'+hourStamp(q.start)+'</b>'+(q.kind==='home'?'归家':q.kind==='play'?(q.start<14?'午歇':outings[q.site.t]):q.site===a.home?a.child?'习字':'做活':label(q.site.t))+'</span>');
 return '<div class="schedule"><div><b>'+role+'</b><small>'+watchName(townHour())+' · '+s.text+'</small></div>'+
  '<div class="daySteps">'+chips.join('')+'</div>'+thoughtPanel(a)+actions(button('follow','跟随此人'),a.job||a.work!==a.home?button('office','查看'+label(a.work.t),'light'):'')+'</div>'
}
function onSite(b){
 const post=lifeMap.posts.get(doorOf(b));
 let html='';
 const seats=lifeMap.bookings.get(b)||0,breaks=lifeMap.meals.get(b)||0;
 if(seats||breaks)html+=row('今日预约 · 午间 / 闲游',breaks+' 人 / '+seats+' 人')+row('每场席位',roomFor(b)+' 人');
 if(post)html+='<div class="residence">当值名册 · '+post.crew.length+' 人<div class="familyChips">'+post.crew.map(a=>chip(a.id)).join('')+'</div></div>';
 if(!outings[b.t]&&!['school','academy','soup'].includes(b.t))return html;
 const arrivals=[];
 for(const a of lifeMap.people.values()){
  if(a.out!==b&&a.work!==b&&a.lunch!==b||a.job===b)continue;
  const s=currentStop(a);
  if(!s.route&&s.site===b)arrivals.push(a.id)
 }
 if(arrivals.length)html+='<div class="residence">此刻来访 · '+arrivals.length+' 人<div class="familyChips">'+arrivals.slice(0,6).map(chip).join('')+'</div></div>';
 return html
}
function dayPanel(){
 const h=townHour(),groups={walk:[],work:[],play:[],home:[]};
 for(const a of lifeMap.people.values())groups[currentStop(a,h).kind].push(a);
 return '<div class="timeBanner"><div>'+dayParts(h)+' · '+watchName(h)+'</div><b>'+hourStamp(h)+'</b></div>'+
  '<div class="streetList">'+Object.entries(groups).map(([k,rows])=>{
   const heading={walk:'在路上',work:'做活与读书',play:'闲游',home:'在家歇息'}[k];
   return '<div class="streetRow"><div>'+heading+'<b>'+rows.length+' 人</b></div>'+
    '<div class="familyChips">'+rows.slice(0,4).map(a=>chip(a.id)).join('')+'</div></div>'
  }).join('')+'</div>'+streetReport()+'<p>点击名字查看行程。一个昼夜 3 分钟，天亮和日落各 18 秒，深夜 12 秒。城务加速时天色照常变化。点「慢看」可放慢脚步。</p>'+
  actions(button('census','户籍'),button('watchSpeed',speed===.35?'恢复常速':'慢看','light'),button('guide','指南','light'))
}
function dayAction(a){
 if(a==='day'){show('day');return true}
 if(a.startsWith('want-')){
  const t=a.slice(5);
  openPicker(categories.findIndex(([,items])=>items.includes(t)));inspectPlan(t);return true
 }
 if(a==='follow'){nextLesson(4);trackPerson(selectedResident);return true}
 if(a==='office'){
  focus=lifeMap.people.get(selectedResident).work;show('building');return true
 }
 if(a==='watchSpeed'){const slow=menu==='day'?speed!==.35:speed!==.35&&speed!==0;
  if(menu)closeMenu();setSpeed(slow?.35:1);return true}
 if(a==='unfollow'){stopFollowing();return true}
 return false
}
// 缓存不同衣色、行当与步态。作息位置由同一份行程计算，跟随和名册不会另外抽样。
function citizenSprite(a,pose,f){
 const code=a.color+'-'+pose+'-'+f+'-'+a.child;
 if(walkSprites.has(code))return walkSprites.get(code);
 const im=sprite(32,32,16,27,()=>{
  const seated=pose==='tea'||pose==='book';
  if(a.child)C.scale(.82,.82);
  if(seated){rect(-5,-4,10,4,'#7a4324');rect(-6,-5,12,2,'#df9651');C.save();C.beginPath();C.rect(-14,-26,28,23);C.clip()}
  stamp(people[a.color][pose==='walk'?f:0],0,seated?3:0);
  if(seated)C.restore();
  if(pose==='tea'){
   block(-5,2,4,3,1,3,...wood);oval(-7,-6,3,1,'#864024');rect(-9,-7,5,2,'#ffefb9');rect(-8,-7,3,1,'#8f572e');
   rect(-8+f,-11,1,2,'#fffadd');dot(-7-f,-13,'#fffadd')
  }else if(pose==='book'){
   rect(-7,-7,8,5,'#a16132');rect(-7,-8,8,5,'#fff4bf');rect(-3,-7,1,5,'#cf9750');rect(-6,-6,2,1,'#76563d');rect(-1,-7,1,2,'#76563d')
  }else if(pose==='farm'){
   oval(0,-15,7,2,'#955533');oval(0,-16,7,2,'#ffd16a');rect(-3,-19,7,3,'#e9a33d');
   line(-2,-8,-10,-1-5*f,'#784225',2);rect(-12,-3-5*f,4,3,'#54555c');rect(-12,-3-5*f,4,1,'#b8d4bf')
  }else if(pose==='craft'){
   line(-3,-6,-8,-6-6*f,'#914425',2);rect(-10,-8-6*f,5,3,'#455364');rect(-10,-8-6*f,5,1,'#a0b4af');
   rect(-10,-3,6,3,'#673629');rect(-11,-4,8,2,'#e9a94d')
  }else if(pose==='shop'){
   rect(-9,-5,6,5,'#804223');rect(-10,-5,8,3,'#eca04c');rect(-9,-6,2,2,'#e7572c');rect(-6,-7+f,3,2,'#b0d75b')
  }else if(pose==='walk'&&!a.child&&a.job){
   rect(3,-10,4,6,'#6a3d27');rect(3,-9,3,4,'#d69148');rect(3,-8,4,1,'#ffe0a4')
  }else if(pose==='play'){
   rect(-5,-9-f*2,2,5,'#ffe5b5');rect(-6,-10-f*2,3,2,'#ffb394')
  }
 });
 walkSprites.set(code,im);return im
}
function gatherResidents(queue,visible,h){
 const occupancy=new Map(),dwellers=lifeMap.people,spots=[];
 const density=[0,1,2].includes(prefs.density)?prefs.density:1;
 const budget=Math.min([16,36,88][density],Math.ceil(dwellers.size*[.14,.27,.55][density]));
 const gap=Math.max(23/scale,[42,28,15][density]);
 const ids=lifeMap.street;
 let n=0;
 function queuePerson(a){
  if(taskOf(a.id))return;
  const pos=streetPosition(a,h),{s,x,y,from,to}=pos,watch=a.id===following;
  if(s.kind==='home'||s.site===a.home&&s.kind==='work')return;
  let [u,v]=tile(x,y),depth=v+3;
  if(!watch&&!visible(u,v))return;
  const f=(Math.floor(elapsed*(s.route?5:1.7)+a.slot))&1;
  let pose='walk',flip=false;
  if(s.route){
   if(from.t==='hall'||to.t==='hall')return;
   const lane=a.roll%11-5;
   u+=lane;v+=lane*.28;
   const bridge=city.land?4*((river(from.x,from.y)?1-pos.t:0)+(river(to.x,to.y)?pos.t:0)):canals.reduce((z,c)=>Math.max(z,clamp((1.5-Math.abs(x-c-.5))*1.12,0,1)*9),0);
   v-=bridge;
   flip=to.x-from.x>to.y-from.y;
   if(from.t!=='road'&&pos.t<.35||to.t!=='road'&&pos.t>.65)return;
   depth=tile(x,y)[1]+4
  }else{
   const count=occupancy.get(s.site)||0;
   if(count>=(density===2?2:1)&&!watch)return;
   occupancy.set(s.site,count+1);
   const farm=s.kind==='work'&&jobs[s.site.t]?.[0]===0;
   const tea=s.kind==='play'&&(s.start<14||['tea','foodstall','tavern'].includes(s.site.t));
   const book=a.child&&s.kind==='work'||s.site.t==='library'||s.site.t==='goTable';
   const wandering=s.kind==='play'&&!tea&&!book;
   const dx=wandering?sin(elapsed*.9+(a.roll%7))*7:farm?sin(elapsed*.63+a.slot)*4:0;
   u+=(count%2?12:-12)+dx;v+=(farm?4:12)-Math.abs(dx)*.32;depth=v+1;
   pose=tea?'tea':book?'book':wandering?'play':farm?'farm':jobs[s.site.t]?.[0]===1?'craft':'shop';
   flip=count%2===0
  }
  if(!watch&&spots.some(([x,y])=>(u-x)**2+(v-y)**2<gap**2))return;
  spots.push([u,v]);
  if(watch){followPoint.px=originX+u*scale;followPoint.py=originY+v*scale}
  const partner=a.partner&&dwellers.get(a.partner);
  const together=partner&&s.kind==='play'&&s.site===a.out&&partner.out===s.site&&currentStop(partner,h).kind==='play'&&currentStop(partner,h).site===s.site;
  queue.push({x:u,y:v,d:depth,s:citizenSprite(a,pose,f),flip,person:a.id,watch,pose,together});n++
 }
 if(following&&dwellers.has(following))queuePerson(dwellers.get(following));
 for(const a of ids){
  if(a.id!==following)queuePerson(a);
  if(n>=budget)break
 }
}
