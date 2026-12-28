function thinkAloud(a){
 if(a.sick)return '身子不大舒服，今天在家好生歇息。';
 if(a.age<5)return '想和家人待在一起。';
 if(a.elder&&!a.out)return '如今不用赶着上工，正好在家歇歇。';
 const m=a.mind,other=m.friend&&resident(m.friend);
 const who=other?other.name:'老朋友',where=a.out&&label(a.out.t);
 if(a.partner&&a.out&&lifeMap.people.get(a.partner)?.out===a.out)return '和'+resident(a.partner).name+'约好去'+where+'，今天要早点出门。';
 const why=[
  '手头的事忙完啦。','走了一天，今晚想早点回家歇脚。','留些零钱明日用，今天就不出门了。','没找到顺路又有空位的地方，回家陪陪家人。',
  who+'也约了去'+where+'，正好一起坐坐。','听说灯会热闹，去'+where+'瞧瞧！',
  '有些疲惫，想在'+where+'歇一歇。','好久没和街坊说话了，去'+where+'找人聊聊。',seasonName()+'日正适合去'+where+'。',
  '我最喜欢去'+where+'了，今天也留个空。','城里还有不花钱的去处，就去'+where+'吧。',where+'离得近，又有空位，去走走。'
 ];
 return why[a.reason]||(where?'决定去'+where+'转转。':why[0])
}
function thoughtPanel(a){
 const m=a.mind,yesterday=pleasures[m.last],pal=m.friend&&lifeMap.people.get(m.friend);
 const planned=priceOf(a.lunch)+priceOf(a.out);
 const past=yesterday?'上回去了'+label(yesterday):m.spent?'上回只在外吃了午饭':'';
 const missing=a.need!==a.out?.t&&!lifeMap.sites.has(a.need);
 return '<div class="mindCard"><div class="mindHead"><b>'+natures[a.nature][0]+'</b>心情 '+m.mood+'　精力 '+m.energy+'　社交需求 '+m.social+'</div>'+
  '<div class="thought">「'+thinkAloud(a)+'」</div>'+
  '<div class="mindMoney">身上 '+m.purse+' 文 · 今日打算花 '+planned+' 文'+(past?'<br>'+past+'，共花 '+m.spent+' 文。':'')+'</div>'+
  (pal?'<div class="familyChips">熟人 '+chip(m.friend)+'</div>':'')+
  (missing?actions(button('want-'+a.need,'想去'+label(a.need)+' · 查看图鉴','light')):'')+'</div>'
}
function streetReport(){
 const y=city.life.yesterday;
 let tired=0,lonely=0,home=0,spend=0;
 const needs=new Map();
 for(const a of lifeMap.people.values()){
  if(a.mind.energy<42)tired++;
  if(a.mind.social>=64)lonely++;
  if(!a.out)home++;
  spend+=priceOf(a.out)+priceOf(a.lunch);
  if(!lifeMap.sites.has(a.need))needs.set(a.need,1+(needs.get(a.need)||0))
 }
 const picks=[...needs].sort((a,b)=>b[1]-a[1]).slice(0,3);
 return '<h3>街坊心声</h3>'+group(row('精力不足 / 想找人聊天',tired+' 人 / '+lonely+' 人'),row('下工直接回家',home+' 人'),row('今日预计花用',spend+' 文'))+
  (picks.length?'<p>街坊想去的地方还没开门。点名称查看如何在路边建造。</p>'+actions(...picks.map(([t,n])=>button('want-'+t,label(t)+' · '+n+' 人','light'))):'')+
  (y?'<h3>昨日坊市</h3>'+group(row('出游 / 结伴',y.visits+' 人 / '+y.pairs+' 对'),row('花用 / 商税入库',y.traded+' 文 / '+y.income+' 文'),row('平均心情 '+y.mood+' 分',signed(stats.report.neighbourMood)+' 民心')):'')+
  '<p>居民会看脚程、空位和钱袋再决定去哪儿。重税会减少余钱，岁钱能补贴家用。每天寅时结算，街坊花用的两成作为商税入库，心情影响民心。</p>'
}
