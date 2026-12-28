// 个性稳定，选择取决于当天手头的钱、疲劳、人情、天气时节、实际步行距离和席位。
// 存档每行保存编号、精力、社交需求、余钱、心情、昨日去处、熟人、花费、岁钱累计，
// 以及今天的午歇门牌、休闲门牌、偏好、理由、住址和工作地址。0 表示没有门牌。
const outings={tea:'喝茶',park:'游园',garden:'赏桃',plum:'赏梅',gazebo:'纳凉',lotus:'赏荷',goTable:'下棋',
 swing:'荡秋千',bamboo:'听风',crane:'看鹤',library:'看书',gallery:'看画',stage:'看戏',opera:'听曲',
 tavern:'小酌',foodstall:'吃馄饨',market:'逛集',lantern:'赏灯',vine:'赏花',peony:'赏花',pennants:'许愿',chime:'听铃',bath:'泡汤',bookshop:'翻书',candy:'买蜜饯',painter:'游湖'};
const diversions=Object.keys(outings);
const natures=[
 ['好客','tea','market','goTable','tavern'],['好静','park','garden','bamboo','lotus'],
 ['好学','library','gallery','goTable','bookshop'],['爱热闹','stage','opera','lantern','market'],
 ['爱尝鲜','foodstall','tavern','tea','candy'],['爱远游','crane','gazebo','park','painter'],
 ['节俭','garden','plum','swing','vine'],['爱花木','peony','lotus','garden','plum']
];
const localPrices={tea:2,tavern:5,foodstall:2,market:1,lantern:1,opera:3,stage:2,painter:4,bath:2,candy:2,bookshop:1};
const pleasures=[null,...diversions];
const quietPlaces=new Set(['park','bamboo','plum','lotus','peony','garden','vine','gazebo','library','bath']);
const livelyPlaces=new Set(['tea','market','stage','opera','goTable','tavern','lantern','swing','foodstall']);
const seasonalFun=[['peony','garden','vine'],['lotus','gazebo','bamboo','painter'],['crane','chime','stage'],['plum','tea','bath','tavern']];
const lunchPlaces=['foodstall','soup','tea','market','tavern'];
const priceOf=b=>b?localPrices[b.t]||0:0;
const roomFor=b=>(['market','park','garden','stage','opera'].includes(b.t)?10:5)*(b.lv||1);
const homeDoor=b=>b?doorOf(b):0;
function walkLength(a,b){
 if(a===b)return 0;
 const {doors,nodes,neighbors,distances}=lifeMap;
 const src=doors.get(a),dst=doors.get(b);
 if(!src||!dst)return Infinity;
 const start=doorOf(src),end=doorOf(dst);
 let costs=distances.get(start);
 if(!costs){
  costs=new Map([[start,0]]);
  const q=[start];
  for(let i=0;i<q.length;i++){
   const k=q[i],d=costs.get(k)+1;
   if(d>36)continue;
   for(const n of neighbors.get(k))if(!costs.has(n)&&nodes.get(n).t!=='hall'){
    costs.set(n,d);q.push(n)
   }
  }
  distances.set(start,costs)
 }
 if(costs.has(end))return 2+costs.get(end);
 // 街坊若分居官署两侧，由内院穿行。
 if(distance(a,b)<=16&&distance(a,{x:0,y:0})<=18)return roadJourney(a,b).length-1;
 return Infinity
}
function startMind(a,previous){
 const h=familyOf(a.id);
 const n=mix32(a.roll+707);
 a.nature=n%natures.length;a.gift=giftTotal(h,a.id);a.wish=!!(h[6]&1<<slotOf(h,a.id));
 const record=previous||[a.id,44+(n>>>8)%48,20+(n>>>16)%68,3+(n>>>22)%10,57+n%23,0,0,0,a.gift];
 const [,energy,social,purse,mood,last,friend,spent,gifts]=record;
 a.mind={energy,social,purse:Math.min(99,purse+Math.max(0,a.gift-gifts)),mood,last,friend,spent};
 a.commute=Math.min(36,walkLength(a.home,a.work));
 a.likes=natures[a.nature].slice(1);
 if(a.child)a.likes.unshift('swing','crane','library');
 a.need=a.likes[0]
}
function selectMeal(a,day){
 if(!a.job||mix32(day+a.roll)%5>=3&&a.mind.energy>48)return null;
 let best=null,high=-Infinity;
 for(const t of lunchPlaces)for(const b of lifeMap.sites.get(t)||[]){
  if(b===a.work||distance(b,a.work)>8||priceOf(b)>a.mind.purse)continue;
  const walk=walkLength(a.work,b),booked=lifeMap.meals.get(b)||0;
  if(walk>8||booked>=roomFor(b))continue;
  const score=(a.likes.includes(t)?3:0)+(t==='soup'&&a.mind.purse<4?12:0)-walk-priceOf(b)*.7-booked*.7+mix32(day+a.roll+doorOf(b))%5;
  if(score>high){best=b;high=score}
 }
 return best
}
function decideEvening(a,day){
 const {energy,social,purse,last,friend,mood}=a.mind;
 const money=purse-priceOf(a.lunch);
 const spare=a.nature===6?2:0;
 const from=!a.job&&!a.child?a.home:a.work;
 const tired=energy<42||a.commute>16,lonely=social>=64;
 const partner=lifeMap.people.get(a.partner),company=lifeMap.people.get(friend);
 let best=null,score=tired?23:money<=1?14:7,reason=tired?1:money<=1?2:3;
 let wanted=-Infinity;
 for(const t of diversions){
  if(a.child&&['tavern','bath'].includes(t))continue;
  const likes=a.likes.indexOf(t);
  const bustle=livelyPlaces.has(t),calm=quietPlaces.has(t);
  const festive=city.festival&&['lantern','stage','opera','market'].includes(t);
  const timely=seasonalFun[season()].includes(t);
  const trend=likes<0?0:Math.max(4,14-likes*3);
  const same=pleasures[last]===t;
  const taste=14+trend+(calm&&tired?9:0)+(bustle&&lonely?10:0)+(timely?7:0)+(festive?16:0)+
   (mood<50&&calm?6:0)+(same?-7:0)+(mix32(day*117+a.roll+pleasures.indexOf(t)*71)%9);
  if(taste>wanted){wanted=taste;a.need=t}
  for(const b of lifeMap.sites.get(t)||[]){
   if(b===a.work||b===a.lunch||priceOf(b)>Math.max(0,money-spare)||distance(from,b)>20||distance(b,a.home)>22)continue;
   const crowd=lifeMap.bookings.get(b)||0,capacity=roomFor(b);
   if(crowd>=capacity)continue;
   const walk=walkLength(from,b),back=walkLength(a.home,b);
   if(walk>23||back>25)continue;
   const date=partner?.out===b,meet=company?.out===b;
   const rating=taste+(date?36:meet?18:0)+(lonely&&crowd?5:0)-(a.nature===1?10:5)*crowd/capacity-
    (walk+back)*(tired?.94:a.nature===5?.35:.56)-priceOf(b)*(money<6?2.4:.75);
   if(rating>score){
    best=b;score=rating;reason=date?12:meet?4:festive?5:calm&&tired?6:bustle&&lonely?7:timely?8:likes>=0?9:money<=2?10:11
   }
  }
 }
 a.reason=reason;
 return best
}
function planResidents(day){
 const saved=new Map((city.life.minds||[]).map(r=>[r[0],r])),map=lifeMap;
 map.bookings=new Map();map.meals=new Map();
 const addresses=new Map([...map.doors.keys()].map(b=>[doorOf(b),b]));
 const rows=city.life.minds=[],h=townHour()<4?townHour()+24:townHour();
 const people=[...map.people.values()];
 for(const a of people){startMind(a,saved.get(a.id));a.partner=bioOf(a.id).mate}
 for(const [a,b,,since] of city.life.ties)if(since&&map.people.has(a)&&map.people.has(b)){
  map.people.get(a).partner=b;map.people.get(b).partner=a
 }
 // 每天轮换先选座的人。到午间和下工后，已经开始的安排不能被新来客挤掉。
 people.sort((a,b)=>mix32(a.roll+day*917)-mix32(b.roll+day*917)||a.id-b.id);
 function reserve(ledger,b){if(b)ledger.set(b,(ledger.get(b)||0)+1)}
 for(const a of people){
  if(a.stay||a.elder)continue;
  const r=saved.get(a.id);
  if(!r||r[13]!==doorOf(a.home)||r[14]!==doorOf(a.work))continue;
  const lunch=addresses.get(r[9]),out=addresses.get(r[10]);
  if(h>=10&&(!r[9]||lunch&&lunchPlaces.includes(lunch.t)&&walkLength(a.work,lunch)<=8)){
   a.lunch=lunch||null;reserve(map.meals,lunch)
  }
  if(h>=13&&(!r[10]||out&&outings[out.t]&&walkLength(a.home,out)<=25)){
   a.out=out||null;a.need=pleasures[r[11]];a.reason=r[12];reserve(map.bookings,out)
  }
 }
 for(const a of people){
  if(a.stay){a.lunch=a.out=null;a.reason=1}
  if(a.lunch===undefined){a.lunch=selectMeal(a,day);reserve(map.meals,a.lunch)}
  if(a.out===undefined){a.out=decideEvening(a,day);reserve(map.bookings,a.out)}
  const m=a.mind;
  rows.push([a.id,m.energy,m.social,m.purse,m.mood,m.last,m.friend,m.spent,a.gift,homeDoor(a.lunch),homeDoor(a.out),pleasures.indexOf(a.need),a.reason,doorOf(a.home),doorOf(a.work)])
 }
}
function settleDay(){
 if(!lifeMap||lifeMap.city!==city||lifeMap.day>=townDay())return;
 const rows=[],met=new Map(),locals=new Map();
 let traded=0,happy=0,visits=0;
 for(const a of lifeMap.people.values())if(a.out){
  const group=locals.get(a.out)||[];
  const stop=itinerary(a).find(q=>q.kind==='play'&&q.site===a.out);
  if(!stop)continue;
  const other=group.find(b=>b.a.child===a.child&&Math.min(stop.end,b.end)-Math.max(stop.start,b.start)>.2);
  if(other){met.set(a.id,other.a.id);met.set(other.a.id,a.id);group.splice(group.indexOf(other),1)}
  else group.push({a,start:stop.start,end:stop.end});
  locals.set(a.out,group)
 }
 for(const a of lifeMap.people.values()){
  const m=a.mind,b=a.out,t=b?.t;
  const delta=a.lunch?6:0,relax=b?quietPlaces.has(t)?12:-6:23;
  const energy=clamp(m.energy+relax+delta+6-Math.ceil(a.commute*.9)-(a.job?5:0),10,100);
  const companion=met.get(a.id);
  const social=clamp(m.social+19-(companion?34:b&&livelyPlaces.has(t)?21:0),0,100);
  const wages=a.stay?0:a.elder?3:a.child?2:a.job?6-city.policy:4-city.policy;
  const paid=priceOf(b)+priceOf(a.lunch);
  const purse=clamp(m.purse+wages-paid,0,99);
  const mood=clamp(Math.round(.48*m.mood+29+(energy-50)*.18+(companion?6:0)+(a.likes.includes(t)?8:0)+
    (a.wish?4:0)-(social>80?8:0)-(city.policy-1)*6-(city.rice<stats.food?12:0)),5,100);
  happy+=mood;traded+=paid;visits+=+!!b;
  rows.push([a.id,energy,social,purse,mood,b?pleasures.indexOf(b.t):0,companion||m.friend,paid,a.gift,0,0,1,3,0,0])
 }
 const income=Math.floor(traded/5);
 city.life.minds=rows;
 city.life.yesterday={visits,pairs:met.size/2,traded,income,mood:rows.length?Math.round(happy/rows.length):50};
 city.coin+=income;
 if(income)log('坊市收市，街坊花用 '+traded+' 文，商税入库 '+income+' 文。');
 stats=calculate();syncRoutines();
 if(typeof document!=='undefined'){refresh();save()}
}
