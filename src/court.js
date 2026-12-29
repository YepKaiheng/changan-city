// 腊月在旧年人口上结算，正月才给新落户人家计税。
const decrees=[
 ['招徕百姓','城中人口','人',()=>city.pop,12,'沿街建住宅，给候迁的人家留够空位。'],
 ['仓廪充实','存粮','石',()=>city.rice,160,'秋收后留足冬粮，少向商队卖粮。'],
 ['百工兴旺','营业中的建筑种类','种',()=>Object.keys(stats.counts).filter(t=>!scenic(t)).length,3,'添三两种新行当，记得留足人手。景观不计。',72],
 ['坊市繁华','繁荣度','点',()=>stats.rich,48,'在集市旁建坊门，或在桃园旁建佛塔。'],
 ['安民之策','民心','点',()=>stats.mood,9,'调低税率、布置粥棚或举办灯会。',90],
 ['巡守有方','望楼覆盖住宅','户',()=>stats.protectedHomes,3,'在住宅三格内建望楼，可在图鉴中查看解锁条件。'],
 ['通达四方','接通城门','座',()=>stats.gateCount,1,'点击舆图的修官道，把主街延伸到城门。',4],
 ['良医入坊','医馆覆盖住宅','户',()=>stats.healthy,3,'在成排住宅旁开医馆，三格以内都算。'],
 ['广建居所','可住人数','人',()=>stats.cap,24,'水井、桃园、升级或新建住宅能增加床位。']
];
function newDecree(){
 const l=city.life;
 const choices=decrees.map((d,i)=>i).filter(i=>(!city.gradual||i!==5&&i!==7||city.quest>=3)&&i!==l.audit?.kind&&(i!==5||city.quest>0)&&decrees[i][3]()<(decrees[i][6]||Infinity));
 const kind=city.gradual&&city.month===2&&!l.audit?0:choices[lot(choices.length)],d=decrees[kind],initial=d[3](),monthsLeft=12-city.month%12;
 const extra=Math.max(1,Math.ceil(d[4]*monthsLeft/12));
 const target=Math.min(initial+extra,d[6]||Infinity);
 const scale=city.quest>=7?Math.floor(Math.max(0,stats.income+stats.netTax)/10):0;
 l.audit={kind,target,due:city.month+monthsLeft-1,reward:480+Math.min(city.pop*3,2400)+scale*5,fine:100+Math.min(city.pop,700)+scale*3}
}
const incidents=[
 ['雨夜借瓦','一场急雨掀开了邻家的屋顶。天色已晚，孩子们挤在檐下等雨停，想借官仓的油布救急。',['连夜补屋',-110,0,7,'和邻居修好漏雨的屋顶'],['借出廊房',0,-16,3,'在官署廊下照料借宿的邻居']],
 ['一船新米','城外粮船搁浅了。船家愿拿两袋米作谢礼，只求凑一班脚夫帮忙卸货。',['出钱雇工',-90,95,3,'帮粮船把新米送进粮仓'],['召集乡邻',0,32,1,'带街坊把粮船推回深水']],
 ['灯谜擂台','手抄的灯谜贴满半条街，连过路商旅都停下来猜。有人提议借这份热闹办一夜灯市。',['请来乐师',-120,0,10,'在花灯下赢得了第一名'],['摆摊收租',140,0,-2,'把灯谜写在了商贩的幌子上']],
 ['故乡来信','远方捎来一封家书，信里夹了一小把耐寒的种子。若有试田，今年说不定能多收一茬。',['开辟试田',-150,140,2,'在河畔种活了故乡的麦种'],['分给邻里',0,25,4,'把家乡的麦种分给了邻居']],
 ['失物招领','在城门外捡到一只绣囊，里面是一家商队的盘缠。失主急着赶路，愿意重谢寻找的人。',['收下谢礼',180,0,0,'归还商队遗落的绣囊'],['谢礼济贫',0,0,8,'把寻回钱袋的谢礼捐给了粥棚']],
 ['百家食谱','带来一本沾满油渍的旧食谱，想请坊中各家烧一道故乡菜，让新来的住户也认认门。',['设百家宴',0,-55,10,'张罗了一场人人称赞的百家宴'],['抄录售卖',125,0,1,'把家传菜谱抄给了食肆']],
 ['榆树下的书声','街边有几个孩子拿树枝在地上写字。若置一套笔墨，就能请识字的邻居来教他们。',['购置笔墨',-90,0,8,'在榆树下办起了小小的学堂'],['捐出木板',0,0,2,'把旧木板磨成了孩子的写字板']],
 ['驼铃远客','一队远客想用西域香料换些口粮。若把香料转卖给酒楼，能替府库挣一笔钱。',['与商旅换货',260,-65,1,'帮驼队换到了西行的口粮'],['赠茶送行',0,0,3,'在城门边送了一壶热茶']],
 ['曲江赛舟','河岸的旧龙舟修好了。两队水手都来请示，想在曲江比一比谁划得快。',['开赛设赏',-135,0,9,'敲响了赛舟的第一声鼓'],['招揽游船',155,0,0,'撑着游船带客人看了场龙舟赛']],
 ['冬衣互换','有人拿来几件旧衣，说是家里孩子穿小了。若能在坊口搭个棚子，便能让邻里互换冬衣。',['搭棚添棉',-75,0,7,'在坊口忙着给旧衣缝上新棉'],['沿门送衣',0,0,3,'挨家挨户送去了冬衣']]
];
function civicMood(){
 const l=city.life;if(!l)return 0;
 return (l.until>city.month?l.goodwill:0)+(l.last?.per>=5?9:l.last?.per>=2?4:0)
}
function eventCostOk(c){return city.coin+c[1]>=0&&city.rice+c[2]>=0}
function decideIncident(i){
 const l=city.life,e=l.event;if(!e)return false;
 const c=incidents[e.kind][2+i];if(!c||!eventCostOk(c))return false;
 city.coin+=c[1];city.rice+=c[2];l.goodwill=c[3];l.until=city.month+3;
 l.memories.unshift([0,e.kind,i,city.month]);l.memories.length=Math.min(l.memories.length,80);
 log('坊间「'+incidents[e.kind][0]+'」选用「'+c[0]+'」。'+effectText(c));l.event=null;l.nextEvent=city.month+3+lot(3);
 return true
}
function effectText(c){
 return [[c[1],' 文'],[c[2],' 石'],[c[3],' 民心']].filter(([n])=>n).map(([n,s])=>signed(n)+s).join(' · ')
}
function rollIncident(){
 const l=city.life;
 if(l.event&&city.month>l.event.end){
  log('「'+incidents[l.event.kind][0]+'」由坊邻自行照应，府库没有收支。');
  l.event=null;l.nextEvent=city.month+1+lot(3)
 }
 if(l.event||city.month<l.nextEvent||!register.inside.length)return;
 const pool=incidents.map((_,i)=>i).filter(i=>i!==l.previous&&(i!==9||season()===3));
 const kind=pool[lot(pool.length)];
 l.previous=kind;l.event={id:0,kind,end:city.month+2};
 log('坊间来报「'+incidents[kind][0]+'」。三个月内可前往坊间处理。');
 toast('坊间来信 · '+incidents[kind][0])
}
function yearEnd(){
 const l=city.life,a=l.audit,actual=decrees[a.kind][3](),passed=actual>=a.target;
 const f=city.finance,tax=l.levy,pay=f.pay;
 city.coin+=tax-pay;l.levy=f.pay=0;
 const amount=passed?a.reward:Math.min(a.fine,city.coin);
 city.coin+=passed?amount:-amount;
 const per=city.pop?Math.min(l.gift,Math.floor(city.coin/city.pop)):0;
 const gifts=per*city.pop;city.coin-=gifts;
 for(const h of register.inside)h[5]+=per;
 const {sent,sacks}=reservePlan(stats,city.coin,city.rice);
 city.coin-=sent;city.rice-=sacks;
 f.coin=city.coin;f.rice=city.rice;f.aid+=sent+2*sacks;
 if(sent||sacks)log('邻州收到 '+num(sent)+' 文、'+num(sacks)+' 石赈济，见岁报。');
 l.last={year:1+Math.floor(city.month/12),tax,pay,sent,sacks,pop:city.pop,per,gifts,amount,kind:a.kind,passed,actual,target:a.target,read:false};
 log('岁末收税 '+num(tax)+' 文，付俸 '+num(pay)+' 文，发岁钱 '+num(gifts)+' 文。朝廷考核「'+decrees[a.kind][0]+'」'+(passed?'通过，赏':'未达，罚')+amount+' 文。')
}
function civicMonth(hungry){
 const annual=city.month%12===11;
 city.life.levy+=stats.tax;city.finance.pay+=stats.report.pay;
 if(annual)yearEnd();
 if(!hungry)prepareBirths();
 const move=migrationMonth(hungry);
 city.month++;regrowForest();kinMonth();
 if(city.festival&&!--city.festival){delete city.fairLimit;log('灯会圆满落幕，坊市恢复日常。')}
 if(hungry)toast('粮食不足，已暂停迁入。请建农田或前往商队购粮。','warn');
 else if(city.month%3===0)log(seasonName()+'季来临，商队带来了新订单。');
 stats=calculate();settleHousing();ensureVisitors();
 if(annual)newDecree();
 if(move&&!annual&&city.month<14)toast(move.n+' 人在长安安家');
 rollIncident();
 if(annual)toast('新岁已至 · '+(city.life.last.passed?'考核通过':'考核未达')+'，点击岁报查看')
}
