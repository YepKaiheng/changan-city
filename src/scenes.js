const roadNames=['石板路','青砖道','白玉路','朱砂道','松木栈','苔石径'];
const accents=['素面','落英','金菱','青叶','星灯','瑞雪'];
const validRoad=n=>Number.isInteger(n)&&n>=0&&n<roadNames.length*accents.length;
const roadName=n=>roadNames[n%6]+' · '+accents[Math.floor(n/6)];
const landscapes={
 peony:['牡丹圃',60,6,0,'一丛富贵花，开在小苑里。'],
 willows:['垂柳',42,4,0,'柳条随风拂过青石，最宜点缀河岸。'],
 lotus:['莲池',95,9,0,'石砌小池中，红莲和浮萍交错。'],
 bamboo:['竹林',65,6,0,'一架篱笆围住数竿新竹。'],
 ginkgo:['银杏',70,7,0,'金叶铺地，行人常在树下歇脚。'],
 vine:['藤萝架',85,8,0,'紫藤攀上木架，垂下一串串小花。'],
 gazebo:['湖心亭',155,14,0,'青瓦亭子立在一池碧水上。'],
 moonGate:['月洞门',110,11,0,'白墙间留一轮圆月，借来墙外风景。'],
 stones:['假山',95,9,0,'湖石叠成山峦，山脚流出一线清泉。'],
 stoneLamp:['石灯笼',48,5,0,'一盏小灯，为晚归的人照路。'],
 pennants:['祈愿树',120,12,0,'树上挂满了街坊系下的愿签。'],
 lionPair:['石狮',100,10,0,'一对镇坊石狮，昂首望向长街。'],
 goTable:['棋台',64,6,0,'石桌上黑白未分，等一位过路棋友。'],
 swing:['秋千',55,5,0,'木架上缠着彩绳，是孩童常来的地方。'],
 ribbons:['彩幡',52,5,0,'三面彩旗，在坊市上空招展。'],
 chime:['风铃廊',125,12,0,'廊下铜铃相和，风过便有清音。'],
 stele:['诗碑',86,9,0,'石碑上刻有本地文人留下的诗句。'],
 crane:['双鹤池',145,14,0,'丹顶鹤并立浅滩，细看还能找到游鱼。']
};
const scenic=t=>Object.hasOwn(landscapes,t);
// 存档使用固定编号。以第一座为中心，在横、纵各两格内寻找其余两项，含对角。
const wonders=[
 ['花开富贵','peony','market','tea','市上卖茶的人说，春天最盼那一圃花开。','coin',42],
 ['柳岸归舟','willows','wharf','painter','系缆的树下，游船正要靠岸。','coin',72],
 ['荷塘月色','lotus','moonGate','stoneLamp','灯下的圆月，正好映在莲叶间。','mood',4],
 ['竹间书声','bamboo','school','library','藏书千卷，风过青竿，又听见孩子晨读。','migration',2],
 ['古寺秋声','ginkgo','tower','shrine','塔影落在金叶上，香火也旺了。','rich',52],
 ['花下蜜语','vine','apiary','orchard','一架紫花引来蜜蜂，果子也多结几筐。','grain',24],
 ['曲水流觞','gazebo','park','tavern','小亭边的曲水，漂来一杯酒。','coin',68],
 ['一窗两季','moonGate','garden','plum','透过圆门看庭院，一边春色，一边冬香。','rich',46],
 ['山泉煮茗','stones','well','teastore','山脚的井水清甜，焙好的茶才卖得好。','coin',45],
 ['长街不夜','stoneLamp','lantern','arch','石灯照坊门，灯市迟迟不散。','mood',4],
 ['春风有信','pennants','post','home','家书随驿马而来，树上的心愿也有了着落。','migration',2],
 ['镇坊安民','lionPair','watch','fire','两座石兽守着街口，楼上和铺中都有人值夜。','mood',5],
 ['手谈半日','goTable','tea','academy','书院散课，茶客在石桌上争一局黑白。','rich',43],
 ['童声满巷','swing','home','school','放学回家的孩子还想再荡一回。','mood',3],
 ['万商云集','ribbons','caravan','bazaar','彩旗下，商队正和铺子交割货物。','coin',85],
 ['丝竹和鸣','chime','opera','stage','廊下风铃一响，楼上楼下两台戏。','coin',75],
 ['诗传长安','stele','print','bookshop','石上好诗，印出来才好卖给读书人。','rich',54],
 ['鹤舞仙庭','crane','herb','clinic','白鹤落在药圃旁，郎中说此地宜养生。','mood',4],
 ['炊烟袅袅','soup','veg','well','一眼清泉，一篮鲜菜，熬得一锅热粥。','grain',16],
 ['锦绣长安','weaver','mulberry','market','桑叶养蚕，织出的锦绣赶早市。','coin',50],
 ['纸上春秋','print','paper','academy','有纸，有书版，还要有人来校读。','migration',2],
 ['前店后坊','carpenter','smith','furnisher','木作铺子一头听打铁，一头听叫卖。','coin',78],
 ['朱雀迎宾','arch','inn','road3','坊门迎客，投宿的人沿着朱红的路走来。','coin',52],
 ['苔径听泉','well','bamboo','road5','一条生苔的小径穿过竹影，尽头有井。','rich',30]
];
const bonusNames={coin:'商收',rich:'繁荣',grain:'产粮',mood:'民心',migration:'迁入上限'};
const bonusText=i=>bonusNames[wonders[i][5]]+' +'+wonders[i][6]+({coin:' 文/月',grain:' 石/月',migration:' 人/月'}[wonders[i][5]]||'');
const needName=t=>t.startsWith('road')?roadNames[+t.slice(4)]:label(t);
function findWonders(active,yields,live,neighbor){
 const total={coin:0,rich:0,grain:0,mood:0,migration:0},sets=new Map();
 for(const b of active){
  const rules=centers.get(b.t);if(!rules)continue;
  for(const i of rules){
   if(sets.has(i))continue;
   const [name,,left,right,,field,add]=wonders[i];
   let first,second;
   for(let r=1;r<=2&&!(first&&second);r++){
    for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++){
     if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;
     const q=neighbor(b.x+dx,b.y+dy);if(!q)continue;
     const k=key(q.x,q.y),road=q.t==='road';
     if(road?!live.has(k):!yields[k])continue;
     const t=road?'road'+((q.skin||0)%6):q.t;
     if(t===left&&!first)first=q;
     if(t===right&&!second)second=q
    }
   }
   if(first&&second){sets.set(i,[b,first,second]);total[field]+=add}
  }
 }
 return {sets,total}
}
const centers=new Map();
wonders.forEach(([,t],i)=>{if(!centers.has(t))centers.set(t,[]);centers.get(t).push(i)});
