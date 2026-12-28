let kinFocus=0,kinHistory=[];
function relationshipList(id){
 const l=city.life,me=bioOf(id),links=new Map(),home=familyOf(id);
 function add(n,label,score,kind='kin'){
  if(!n||n===id||links.has(n)||!bioOf(n))return;
  links.set(n,{p:resident(n),label,score,kind})
 }
 const ties=l.ties.filter(t=>t[0]===id||t[1]===id).sort((a,b)=>b[2]-a[2]);
 add(me.mate||me.spouseAtDeath,'配偶',100,'love');add(me.widowed,'故去配偶',100,'love');
 for(const [a,b,v,start] of ties)if(start)add(a===id?b:a,'恋人',v,'love');
 for(const n of me.parents)add(n,bioOf(n).female?'母亲':'父亲');
 for(const [key,p] of Object.entries(l.book)){
  const n=+key;
  if(p.parents.includes(id))add(n,p.female?'女儿':'儿子');
  else if(p.parents.some(parent=>me.parents.includes(parent))||Math.floor(n/4)===Math.floor(id/4)&&!p.parents.length&&!me.parents.length)
   add(n,p.born<me.born?p.female?'姐姐':'哥哥':p.female?'妹妹':'弟弟')
 }
 if(home)for(const n of members(home))add(n,'同住家人');
 for(const [a,b,v] of ties)add(a===id?b:a,v>=70?'挚友':v>=30?'朋友':'相识',v,'pal');
 const a=lifeMap.people.get(id);
 if(a){
  add(a.mind.friend,'玩伴',null,'pal');
  if(a.job)for(const coworker of lifeMap.posts.get(doorOf(a.job))?.crew||[])add(coworker.id,'同僚',null,'pal');
  for(const h of register.homes.get(doorOf(a.home))?.families||[])if(h!==home)add(personId(h),'邻里',null,'pal')
 }
 return [...links.values()]
}
function relationStatus(id){
 const p=bioOf(id);
 if(p.died!==undefined)return '已故 · 享年 '+yearsOld(p)+' 岁';
 const parts=[];
 if(p.ill!==undefined)parts.push('养病中');
 if(p.due!==undefined)parts.push(p.due<=city.month?'待添丁':'距添丁约 '+(p.due-city.month)+' 个月');
 if(p.mate)parts.push('已婚');
 else if(city.life.ties.some(t=>t[3]&&(t[0]===id||t[1]===id)))parts.push('恋爱中');
 else if(p.widowed)parts.push('丧偶');
 else if(yearsOld(p)>=18)parts.push('未婚');
 if(yearsOld(p)>=65)parts.push('已告老');
 return parts.join(' · ')||(yearsOld(p)<5?'幼童':'未成年')
}
function kinButton(p){
 const a=bioOf(p.id),sick=a.ill!==undefined&&p.h?.[2];
 return '<div class="kinside"><b>'+relationStatus(p.id)+'</b>'+button('kin-'+p.id,'关系网','light')+
  (sick?button('heal-'+p.id,'请郎中 20 文','',city.coin<20):'')+'</div>'
}
function familyEvents(id=0){
 const l=city.life;
 const rows=l.chronicle.filter(([,type,a,b])=>!id||id===a||id===b||type===2&&bioOf(a).parents.includes(id));
 return rows.slice(0,id?6:42).map(([m,type,a,b])=>{
  const who=n=>'<button class="whoKin" data-do="kin-'+n+'">'+resident(n).name+'</button>';
  const partner=b?who(b):'';
  const content=[who(a)+' 和 '+partner+' 开始交往',who(a)+' 和 '+partner+' 结为夫妻',
   partner+' 家添了新成员 '+who(a),who(a)+' 染病休养',who(a)+' 病愈',who(a)+' 辞世',who(a)+' 和 '+partner+' 成了朋友',
   who(a)+' 年满十八',who(a)+' 告老归家'][type];
  return '<div class="kinEvent"><small>'+civicDate(m)+'</small><span>'+content+'</span></div>'
 }).join('')||'<p>暂无新记事。街坊相遇、相恋、成家和添丁的消息都会留在这里。</p>'
}
function familyNews(){
 const residents=[...lifeMap.people.keys()],book=city.life.book;
 const sick=residents.filter(id=>book[id].ill!==undefined),babies=residents.filter(id=>book[id].due!==undefined);
 const dating=city.life.ties.filter(t=>t[3]&&familyOf(t[0])?.[2]&&familyOf(t[1])?.[2]);
 let pairs=0;for(const id of residents)if(book[id].mate)pairs++;
 const list=ids=>'<div class="familyChips">'+ids.slice(0,12).map(id=>'<button data-do="kin-'+id+'">'+face(resident(id))+resident(id).name+'</button>').join('')+'</div>';
 return group(row('恋人 / 夫妻',dating.length+' 对 / '+pairs/2+' 对'),row('待添丁 / 养病',babies.length+' 人 / '+sick.length+' 人'))+
  (dating.length?'<h3>两情相悦</h3>'+dating.slice(0,8).map(([a,b,,m])=>'<div class="kinCouple">'+list([a,b])+'<span>'+
   (city.month-m<6?'相恋 '+(city.month-m)+' 个月':!canLeaveHome(a)||!canLeaveHome(b)?'照看家人':!matchHome(a,b)?'需要婚房':'准备成家')+'</span></div>').join(''):'')+
  (sick.length?'<h3>在家休养</h3>'+list(sick):'')+(babies.length?'<h3>家有喜事</h3>'+list(babies):'')+
  '<p>成年街坊经常相遇，会逐渐熟悉。恋人交往至少半年，有合适住处才会成亲。添丁要有空床和口粮。医馆可照料三格内的住户，病中也可请郎中上门。</p>'+
  actions(button('census','查看户籍'),button('cat0','增建住宅','light'))+'<h3>家事簿</h3>'+familyEvents()
}
function familyNetwork(){
 const id=kinFocus,p=resident(id),bio=bioOf(id),links=relationshipList(id);
 const orbit=links.slice(0,8),lines=[],nodes=[];
 for(let i=0;i<orbit.length;i++){
  const {p,label,kind}=orbit[i],angle=2*Math.PI*i/orbit.length-Math.PI/2;
  const x=50+38*Math.cos(angle),y=50+38*Math.sin(angle);
  const c=kind==='love'?'#bc4341':kind==='kin'?'#8a5630':'#34776b';
  lines.push('<line x1="50" y1="50" x2="'+x+'" y2="'+y+'" stroke="'+c+'" stroke-width=".76" '+(kind==='pal'?'stroke-dasharray="2,1"':'')+'/>');
  nodes.push('<button class="kinNode '+kind+'" data-do="kin-'+p.id+'" style="left:'+x+'%;top:'+y+'%">'+face(p)+'<span>'+p.name+'</span><small>'+label+'</small></button>')
 }
 const list=links.map(({p,label,score,kind})=>'<button class="kinListRow '+kind+'" data-do="kin-'+p.id+'">'+face(p)+
  '<span><b>'+p.name+'</b><small>'+label+' · '+(bioOf(p.id).died!==undefined?'已故':p.age+' 岁')+'</small></span>'+
  (score?'<b title="亲密度">'+score+'</b>':'')+' ›</button>').join('');
 const a=lifeMap.people.get(id);
 const status=bio.died!==undefined?civicDate(bio.died)+' 辞世':(a?a.role:'候迁')+' · '+p.age+' 岁';
 return '<div class="kinSummary"><b>'+p.name+'　'+status+'</b><small>'+relationStatus(id)+'</small></div>'+
  '<div class="kinLayout"><div class="kinRing"><svg viewBox="0 0 100 100" preserveAspectRatio="none">'+lines.join('')+'</svg>'+
   '<div class="kinNode self">'+face(p)+'<span>'+p.name+'</span></div>'+nodes.join('')+'</div>'+
   '<div class="kinList"><b>相识与亲属 · '+links.length+' 人</b>'+(list||'<p>等待新的相识。</p>')+'</div></div>'+
  '<p>点击头像查看对方的关系网。红线为伴侣，棕线为亲属，绿虚线为街坊。数字为亲密度。</p>'+
  (bio.ill!==undefined?'<p>预计还要休养 '+Math.max(1,bio.recover-city.month)+' 个月，医馆覆盖后能提早康复。</p>':'')+
  actions(kinHistory.length?button('kinBack','上一个人','light'):'',p.h?button('meet'+id,'个人档案'):'',
   bio.ill!==undefined&&a?button('heal-'+id,'请郎中 20 文','',city.coin<20):'',button('familyNews','全城家事','light'))+
   '<h3>个人记事</h3>'+familyEvents(id)
}
function kinAction(a){
 if(a==='familyNews'){show('familyNews');return true}
 if(a==='kinBack'){kinFocus=kinHistory.pop();show('network');return true}
 if(a.startsWith('kin-')){
  if(menu!=='network')kinHistory=[];else kinHistory.push(kinFocus);
  if(kinHistory.length>48)kinHistory.shift();
  kinFocus=+a.slice(4);show('network');return true
 }
 if(a.startsWith('heal-')){
  const id=+a.slice(5),p=bioOf(id);
  if(p?.ill!==undefined&&familyOf(id)?.[2]&&city.coin>=20){
   delete p.ill;delete p.recover;city.coin-=20;recordLife(4,id);
   finish();showPerson(id);toast(resident(id).name+'已康复')
  }
  return true
 }
 return false
}
