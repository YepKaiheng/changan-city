// 民生、农工、商贸、文教各新增十二种独立建筑。数值为造价、繁荣、营建令门槛。
const additions=[
 {
 cabin:['茅舍',40,1,0,'容纳 6 人。靠近菜圃或果林，多住 3 人。'],
 terrace:['联排坊',210,5,0,'容纳 16 人。两格内有浴堂可多住 6 人，每月开销 4 文。'],
 court:['四合院',360,9,1,'容纳 20 人，靠近梅园或曲池增加 9 点繁荣。每月开销 6 文。'],
 paddy:['稻田',140,3,0,'每月收 15 石。临河或附近有水井多收 12 石，南泽再多 8 石。'],
 fish:['渔场',170,4,0,'沿河捕鱼，每月供粮 24 石，南泽额外 10 石。'],
 orchard:['果林',145,6,0,'每月产粮 12 石。附近有蜂场时多产 8 石，秋季多收 10 石。'],
 range:['牧场',220,5,0,'每月供粮 21 石。西陲额外 9 石，附近有商队院增加 16 文月收。'],
 veg:['菜圃',65,2,0,'每月产粮 9 石，水井灌溉时多收 6 石，可扩充茅舍。'],
 bath:['浴堂',230,9,0,'每月收入 12 文，有水井时另收 20 文。提升周围住宅舒适度。'],
 granary:['常平仓',340,7,1,'合理储粮，全城口粮消耗减少 5%，最多叠加四座。每月开销 8 文。'],
 fire:['武候铺',240,10,1,'守护两格内的住户，提升民心。附近有望楼时另增 8 点繁荣。每月开销 7 文。'],
 soup:['粥棚',130,5,0,'每月消耗 8 石粮，民心增加 4 点，最多计三座。附近有菜圃时仅耗 4 石。']
 },
 {
 lumber:['伐木场',150,2,0,'每批采木 6 份，北山林场额外 5 份。木材可造纸、制家具。'],
 paper:['纸坊',210,7,0,'每月最多造纸 3 份，每份用 2 份木材。临河上限增加 2 份。'],
 print:['印书局',350,12,1,'每月最多印 2 部书，每部用 2 份纸。靠近书院可增加 1 部产能。'],
 mine:['铁矿场',220,2,0,'每月采铁 5 份，西陲矿岭额外出产 5 份。'],
 smith:['铁匠铺',280,6,0,'每月最多生产 2 件铁器，每件用 2 份铁矿。附近有铁矿场时产能增加 1 件。'],
 carpenter:['木作坊',320,8,1,'每月制作 2 套家具。每套需要 3 份木材和 1 件铁器。'],
 herb:['药圃',140,4,0,'每月收获 5 份药草，附近有水井或在北山时多收 3 份。'],
 tonic:['制药坊',260,8,0,'每月最多炼 2 份药材，每份需 2 份药草。附近有医馆可多炼 1 份。'],
 teaFarm:['茶园',160,5,0,'每月采摘 6 份茶青，春季或东郊多收 4 份。'],
 dryer:['焙茶坊',240,6,0,'每月最多焙制 3 份茗茶，每份需 2 份茶青。附近有茶园可多焙 1 份。'],
 apiary:['蜂场',185,6,0,'每月采蜜 3 份，建在东郊或果林旁多收 2 份。'],
 brick:['砖瓦窑',270,4,0,'每月最多烧 3 批砖瓦，每批用 2 份陶土。与瓷窑共用原料。']
 },
 {
 bookshop:['书肆',260,11,0,'每月卖 2 部书，每部 85 文。靠近学堂或书院每部多赚 20 文。'],
 pharmacy:['药铺',245,8,0,'每月卖 2 份药材，每份 58 文。附近有医馆时每份多赚 18 文。'],
 teastore:['茗铺',235,8,0,'每月卖 2 份茗茶，每份 48 文。附近有茶肆每份多收 18 文。'],
 ironshop:['铁器行',255,5,0,'每月卖 2 件铁器，每件 55 文。附近有武馆每件增加 20 文。'],
 furnisher:['家具行',380,9,1,'每月可卖 2 套家具，每套 130 文。附近有宅院每套多赚 30 文。'],
 candy:['蜜饯铺',195,7,0,'每月卖 2 份蜂蜜，每份 42 文。附近有果林每份再赚 16 文。'],
 foodstall:['馄饨摊',90,3,0,'每月收入 26 文，消耗 4 石粮。附近有集市再赚 12 文。'],
 tavern:['酒楼',330,12,1,'每月收 60 文，消耗 9 石粮。两格内有戏楼或戏台可再得 30 文。'],
 bank:['钱庄',550,13,2,'每月收取现有铜钱的 1% 作为利息，单座上限 85 文。'],
 caravan:['商队院',410,12,1,'每接通一门，月收增加 22 文。邻近驿站另收 25 文。'],
 jeweler:['珠宝行',470,16,2,'每月收入 42 文。两格内每座宅院或四合院再增 12 文，最多计 4 座。'],
 exchange:['货市',460,14,1,'每月收 30 文。营业时，全城六类专卖店的货价提高 20%，同类加成不叠加。']
 },
 {
 shrine:['祠堂',210,16,0,'每月开销 4 文。附近有桃园额外增加 9 点繁荣。'],
 academy:['书院',430,21,1,'每月迁入上限增加 2 人。提升附近印书局产能，每月开销 16 文。'],
 library:['藏书楼',460,26,1,'附近有书院额外增加 20 点繁荣。每月开销 12 文。'],
 drum:['鼓楼',340,20,1,'钟鼓定时。两格内每座集市、客栈各多收 7 文，最多计 6 座。'],
 lantern:['灯市',300,14,0,'每月收入 22 文，灯会期间额外获得 70 文。'],
 plum:['梅园',130,13,0,'冬季赏梅，额外增加 12 点繁荣。可为四合院添景。'],
 observatory:['司天台',530,35,2,'每季首月观测得 45 文，扣除 10 文开销后净收 35 文。其余月份各支出 10 文。'],
 painter:['画舫',315,14,1,'只建于河岸，每月游船收入 38 文，靠近码头另收 22 文。'],
 dojo:['武馆',310,16,1,'每月收入 24 文。附近有武候铺时多得 16 文，能增加铁器行售价。'],
 stage:['戏台',240,12,0,'每月收入 18 文。附近有酒楼时可多得 18 文。'],
 gallery:['画院',390,22,1,'每月开销 6 文，附近有曲池或梅园时多得 16 点繁荣。'],
 grand:['大明宫',3600,150,0,'完成营造司的宫城工程后可建一座。每月开销 90 文，民心提升 12 点，迁入上限增加 5 人。']
 }
];
const newTypes=Object.assign({},...additions,{quarry:['石料厂',170,4,1,'每批采 5 份石料，山麓额外产 5 份。紧邻山峰再产 3 份。']});
const extraJobs={
 paddy:[0,2],fish:[0,2],range:[0,3],orchard:[0,2],veg:[0,1],bath:[2,2],
 lumber:[0,3],quarry:[1,3],mine:[1,3],herb:[0,2],teaFarm:[0,2],apiary:[0,2],
 paper:[1,2],print:[1,3],smith:[1,3],carpenter:[1,3],tonic:[1,2],dryer:[1,2],brick:[1,3],
 bookshop:[2,2],pharmacy:[2,2],teastore:[2,2],ironshop:[2,2],furnisher:[2,2],candy:[2,2],
 foodstall:[2,1],tavern:[2,3],bank:[2,3],caravan:[2,3],jeweler:[2,3],exchange:[2,3],painter:[2,2],lantern:[2,2],stage:[2,2]
};
const resources=['生丝','陶土','绢帛','瓷器','木材','铁矿','纸张','铁器','药草','药材','茶青','茗茶','书籍','家具','蜂蜜','砖瓦','石料'];
const houseTypes=['home','manor','cabin','terrace','court'];
const isHome=t=>houseTypes.includes(t);
const recipes={
 weaver:[2,2,[[0,3]]],kiln:[3,2,[[1,4]]],paper:[6,3,[[4,2]]],smith:[7,2,[[5,2]]],
 tonic:[9,2,[[8,2]]],dryer:[11,3,[[10,2]]],print:[12,2,[[6,2]]],carpenter:[13,2,[[4,3],[7,1]]],brick:[15,3,[[1,2]]]
};
const shops={bookshop:[12,85],pharmacy:[9,58],teastore:[11,48],ironshop:[7,55],furnisher:[13,130],candy:[14,42]};
const projects=[
 ['御河疏浚',950,[[15,8],[7,5],[4,12]],'平抑寒冬减产，全年粮食产量增加 10%。'],
 ['国子监书库',1300,[[6,12],[12,8],[4,15]],'每月迁入上限 +3，繁荣 +45。'],
 ['太医署',1650,[[8,15],[9,12],[14,10]],'民心提升 10 点，增加 5% 的人口作为劳力。'],
 ['万商会馆',2100,[[11,15],[3,12],[2,12]],'全城商铺总收入增加 15%。'],
 ['宫城营造',5200,[[13,18],[15,26],[4,35],[7,15]],'开放文教栏内的大明宫，建成后可完成最后一道营建令。']
];
const policies=['轻徭','常税','重税'];
const estate=[['皇城平原',0,0,'四通八达，适合居住和开市'],['西陲矿岭',-40,1,'铁矿 +5，牧场产粮 +9'],['东郊花甸',43,1,'茶青 +4，蜂蜜 +2'],['北山林场',1,-41,'木材 +5，药草 +3'],['南泽水乡',1,41,'稻田 +8，渔场 +10']];
const builtProject=n=>city.works.includes(n);
const districtCount=()=>new Set(stats.active.filter(b=>!scenic(b.t)).map(b=>region(b.x,b.y))).size;
function projectProblem(n){
 const p=projects[n];if(!p||builtProject(n))return '已竣工';
 if(n===4&&city.works.length<4)return '先完成前四项工程';
 if(city.coin<p[1])return '铜钱不足';
 if(p[2].some(([i,k])=>city.stock[i]<k))return '材料不足';
 return ''
}
function expandYield(b,r,n,funds){
 const {t,x,y}=b,d=region(x,y),s=season();
 switch(t){
  case 'cabin':r.beds=n.veg||n.orchard?9:6;break;
  case 'terrace':r.beds=n.bath?22:16;r.coin=-4;break;
  case 'court':r.beds=20;r.coin=-6;if(n.plum||n.park)r.rich+=9;break;
  case 'paddy':r.rice=15+(riverbank(x,y)||n.well?12:0)+(d===4?8:0);break;
  case 'fish':r.rice=d===4?34:24;break;
  case 'orchard':r.rice=12+(n.apiary?8:0)+(s===2?10:0);break;
  case 'range':r.rice=d===1?30:21;if(n.caravan)r.coin=16;break;
  case 'veg':r.rice=n.well?15:9;break;
  case 'bath':r.coin=n.well?32:12;break;
  case 'granary':r.coin=-8;break;
  case 'fire':r.coin=-7;if(n.watch)r.rich+=8;break;
  case 'soup':r.use=n.veg?4:8;break;
  case 'lumber':r.raw=d===3?11:6;r.material=4;break;
  case 'quarry':{
   const slope=landAt(x,y)===FOOT,cliff=around.some(([i,j])=>landAt(x+i,y+j)===PEAK);
   r.raw=5+(slope?5:0)+(cliff?3:0);r.material=STONE;
   if(slope||cliff)r.landBoost=r.bonus=[slope?'山麓 +5 石料':'',cliff?'邻峰 +3 石料':''].filter(Boolean).join(' · ');
   break
  }
  case 'mine':r.raw=d===1?10:5;r.material=5;break;
  case 'herb':r.raw=d===3||n.well?8:5;r.material=8;break;
  case 'teaFarm':r.raw=d===2||s===0?10:6;r.material=10;break;
  case 'apiary':r.raw=d===2||n.orchard?5:3;r.material=14;break;
  case 'paper':r.limit=riverbank(x,y)?5:3;break;
  case 'print':r.limit=n.academy?3:2;break;
  case 'smith':r.limit=n.mine?3:2;break;
  case 'tonic':r.limit=n.clinic?3:2;break;
  case 'dryer':r.limit=n.teaFarm?4:3;break;
  case 'bookshop':r.markup=n.school||n.academy?20:0;break;
  case 'pharmacy':r.markup=n.clinic?18:0;break;
  case 'teastore':r.markup=n.tea?18:0;break;
  case 'ironshop':r.markup=n.dojo?20:0;break;
  case 'furnisher':r.markup=n.manor?30:0;break;
  case 'candy':r.markup=n.orchard?16:0;break;
  case 'foodstall':r.use=4;r.coin=n.market?38:26;break;
  case 'tavern':r.use=9;r.coin=n.opera||n.stage?90:60;break;
  case 'bank':r.coin=Math.min(85,Math.floor(funds/100));break;
  case 'caravan':r.coin=r.gates*22+(n.post?25:0);break;
  case 'jeweler':r.coin=42+Math.min(4,(n.manor||0)+(n.court||0))*12;break;
  case 'exchange':r.coin=30;break;
  case 'shrine':r.coin=-4;if(n.garden)r.rich+=9;break;
  case 'academy':r.coin=-16;break;
  case 'library':r.coin=-12;if(n.academy)r.rich+=20;break;
  case 'drum':r.coin=Math.min(6,(n.market||0)+(n.inn||0))*7;break;
  case 'lantern':r.coin=city.festival?92:22;break;
  case 'plum':if(s===3)r.rich+=12;break;
  case 'observatory':r.coin=city.month%3?-10:35;break;
  case 'painter':r.coin=n.wharf?60:38;break;
  case 'dojo':r.coin=n.fire?40:24;break;
  case 'stage':r.coin=n.tavern?36:18;break;
  case 'gallery':r.coin=-6;if(n.park||n.plum)r.rich+=16;break;
  case 'grand':r.coin=-90;break
 }
}
function factoryOrder(){
 const clay=city.bricksFirst?['brick','kiln']:['kiln','brick'];
 const wood=city.furnitureFirst?['carpenter','paper','print']:['paper','print','carpenter'];
 return ['weaver',...clay,'smith',...wood,'tonic','dryer']
}
function makeSupply(active,yields,counts,plan){
 const capacity=40+60*(counts.warehouse||0),stock=city.stock.slice(),made=resources.map(()=>0),used=made.slice();
 // 产能只看实际营业的作坊。木石实收由车夫交货登记，月结不再发放一次。
 const throughput=made.slice(),limited=made.slice();
 [made[TIMBER],made[STONE]]=city.received;
 if(plan){const {wood,stone}=buildNeeds(plan.t);stock[TIMBER]=Math.max(0,stock[TIMBER]-wood);stock[STONE]=Math.max(0,stock[STONE]-stone)}
 const lists={};for(const b of active)(lists[b.t]??=[]).push(yields[key(b.x,b.y)]);
 function produce(r,i,q){
  const n=Math.max(0,Math.min(capacity-stock[i],q));stock[i]+=n;made[i]+=n;
  limited[i]+=q-n;
  r.detail=n?resources[i]+' +'+n+(n<q?' · 库容不足，少产 '+(q-n)+' 份':''):'库容已满';return n
 }
 for(const b of active){
  const r=yields[key(b.x,b.y)];
  if(!r.raw)continue;
  const i=r.material??(b.t==='mulberry'?0:1);
  throughput[i]+=r.raw;
  if(i===TIMBER||i===STONE)r.detail='每批最多 '+r.raw+' 份'+resources[i]+(stock[i]>=capacity?' · 库容已满':' · 运抵入库');
  else produce(r,i,r.raw)
 }
 for(const t of factoryOrder())for(const r of lists[t]||[]){
  const [i,limit,needs]=recipes[t];
  throughput[i]+=r.limit||limit;
  const q=Math.min(r.limit||limit,...needs.map(([j,k])=>Math.floor(stock[j]/k)));
  if(q<1){r.detail='缺少'+needs.filter(([j,k])=>stock[j]<k).map(([j])=>resources[j]).join('、');continue}
  const n=produce(r,i,q);
  for(const [j,k] of needs){stock[j]-=n*k;used[j]+=n*k}
 }
 let exports=0,retail=0;
 for(const b of active){
  const t=b.t,r=yields[key(b.x,b.y)];
  if(t!=='bazaar'&&!shops[t])continue;
  if(t==='bazaar'?city.hoard:city.keepRetail){r.detail='正在囤货';continue}
  if(t==='bazaar'){
   for(let i=2;i<4;i++)if(stock[i]){stock[i]--;used[i]++;r.coin+=Math.floor((i===2?65:80)*(counts.wharf?1.25:1))}
   exports+=r.coin
  }else{
   const [i,price]=shops[t],n=Math.min(stock[i],2);
   stock[i]-=n;used[i]+=n;
   r.coin=n*Math.floor((price+r.markup)*(counts.exchange?1.2:1));retail+=r.coin
  }
  r.detail=r.coin?'本月售货 +'+r.coin+' 文':'等待'+(t==='bazaar'?'绢帛或瓷器':resources[shops[t][0]])
 }
 const short=new Set();for(const t of Object.keys(recipes))for(const r of lists[t]||[])if(r.detail?.startsWith('缺少'))short.add(label(t)+r.detail);
 return {capacity,stock,made,used,throughput,limited,exports,retail,short:[...short]}
}
function festivalPlan(){
 // 筹备时确定灯会规模，开市后恢复售货或新开店铺不能追补更高的灯会收益。
 const coin=Math.max(980,Math.ceil(stats.trade*11/100)*10),rice=Math.max(80,Math.ceil(city.pop*.35));
 const limit=city.festival?city.fairLimit??stats.fair:Math.floor(coin*5/11);
 const wait=Math.max(0,city.nextFestival-city.month);
 const reason=city.festival?'灯会举办中':wait?'还需筹备 '+wait+' 个月':city.coin<coin||city.rice<rice?'钱粮不足':'';
 return {coin,rice,reason,limit}
}
function renewalPlan(){
 const level=city.renewal,coin=3600*2**level,rice=300*(level+1),crew=15*(level+1);
 const reason=city.quest<7?'先完成第七令':level>=8?'八期已竣工':stats.free+stats.services.crew<crew?'可调劳力不足':city.coin<coin||city.rice<rice?'钱粮不足':'';
 return {level,coin,rice,crew,reason}
}
function cityReport(a){
 const {homes,amenities,counts,healthy,protectedHomes,grain,trade,feeding}=a;
 const tax=city.pop*(1+city.policy),residents=Math.ceil(Math.ceil(city.pop/2)*(100-Math.min(4,counts.granary||0)*5)/100);
 const seasonRate=season()===2?120:season()===3&&!builtProject(0)?80:100;
 const harvest=Math.floor(grain*(seasonRate+(builtProject(0)?10:0))/100);
 const coverage=homes?Math.floor((amenities+healthy+protectedHomes)*9/homes):0;
 const deficit=city.rice+harvest<residents+feeding;
 const crew=a.crew;
 // 三人一石班饭，居民口粮和三个月的储备优先。俸钱在岁末从人丁税中结清。
 const meals=Math.min(Math.ceil(crew/3),Math.max(0,city.rice+harvest-4*(residents+feeding)));
 const pay=Math.ceil(crew*1.5);
 // 旧城已取得的十次圆愿加成保留，不再要求玩家逐户办理。
 const benefit=city.wishCount>=10?5:Math.min(5,Math.floor(crew/10));
 const neighbourMood=clamp(Math.round(((city.life?.yesterday?.mood??55)-55)/6),-6,6);
 const mood=clamp(54+city.renewal+benefit+neighbourMood+civicMood()+a.wonderMood+coverage+Math.min(3,counts.soup||0)*4+[14,0,-20][city.policy]+(city.festival?10:0)+(builtProject(2)?10:0)+(counts.grand?12:0)-(deficit?30:0),0,100);
 const shift=mood<40?-2:mood>=80?3:mood>=65?1:0;
 const extra=(benefit>=5?2:0)+2*(counts.academy||0)+(builtProject(1)?3:0)+(counts.grand?5:0);
 return {mood,neighbourMood,tax,residents,feeding,coverage,shift,extra,food:residents+feeding+meals,pay,meals,benefit,harvest,seasonRate,business:Math.floor(trade*(builtProject(3)?1.15:1))}
}
function longGoals(){
 return [
 ['百业兴起',4000,[['建筑种类',Object.keys(stats.counts).filter(t=>!scenic(t)).length,35],['印书产能',stats.supply.throughput[12],2],['家具产能',stats.supply.throughput[13],2]]],
 ['山川物产',5500,[['开发区域',districtCount(),5],['铁矿产能',stats.supply.throughput[5],10],['伐木产能',stats.supply.throughput[TIMBER],10]]],
 ['安居乐业',6600,[['城中人口',city.pop,450],['民心',stats.mood,80],['竣工工程',city.works.length,2]]],
 ['商旅云集',8000,[['专卖月收',stats.supply.retail,400],['竣工工程',city.works.length,4],['繁荣度',stats.rich,1400]]],
 ['万家灯火',12000,[['建成大明宫',count('grand'),1],['城中人口',city.pop,888],['繁荣度',stats.rich,2200]]]
 ]
}
