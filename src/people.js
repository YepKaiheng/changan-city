// 人物资料由城池种子与户号固定生成，不必在存档中反复保存整篇小传。
const clanNames='沈陆李杜苏秦谢王许孟陈赵崔顾林程杨韩温张裴韦柳白元卢高宋罗周徐霍黎曹马薛石方陶贺蒋姜金余萧孙吴章唐齐邵袁段闻钟夏郑胡何叶乔戴丁席任万曾郁董楚文关范施潘闵彭舒田';
const origins=['扬州','洛阳','敦煌','益州','泉州','汴州','襄阳','苏州','凉州','江陵','越州','杭州','登州','太原','剑州','同州','蒲州','凤翔','鄯州','宣州'];
const vocations=[
 ['木匠','随师父拆过一座老戏台，最喜欢闻刨开松木时的一股清香','想给每一户新邻居做块小门牌'],
 ['织工','家里三代织绢，闭着眼也能听出哪根经线松了','想把晚霞的颜色织进一匹新绢'],
 ['茶师','靠一口小焙炉供弟弟念完了蒙学','正在试一种用梅花雪水烹的茶'],
 ['陶工','第一只烧成的碗歪了口，至今仍拿它盛饭','想烧出一只薄得能透灯影的盏'],
 ['船工','幼时在渡口牵缆绳，能从水纹看出哪里有暗滩','想攒钱置条自己的篷船'],
 ['药师','跟祖父进山采药，认路的本事比认字学得早','想为怕苦的孩子配一味甜药丸'],
 ['画师','曾在驿站用烧焦的柳条替行人画小像','想画下长安一年里的十二轮月亮'],
 ['书手','替乡亲写了七年的家书，见过不少纸上的悲欢','愿给不识字的新邻居免费读信'],
 ['饼师','带着一只缺角的擀面杖走南闯北，烙出的饼外脆里软','想把清晨第一炉胡饼留给守门人'],
 ['花农','行囊里一直藏着故园的几枚桃核','盼有一天从自家窗前看见满街飞花'],
 ['铁匠','小时候给父亲拉风箱，后来学会给旧农具换刃','想打一把能用上二十年的好锄头'],
 ['乐师','曾跟着商队在风沙里走了三个月，记下沿路听到的号子','总想在上元夜为街坊奏一支新曲'],
 ['纸匠','离乡时只带了一张竹帘，那是母亲亲手编的捞纸帘','正设法让桑皮纸久放也不发黄'],
 ['谷农','手掌上的老茧是赶着春雨开荒时留下的','想在城郊种一畦故乡的香稻'],
 ['绣工','年轻时靠补衣谋生，最拿手的是把破洞绣成一只燕子','想为城门外等房的人缝些暖袖'],
 ['灯匠','一路背着祖传的竹篾箱，扎出的兔灯会动耳朵','想在元宵节挂一盏比坊门还高的灯'],
 ['行商','走过西边的盐道，随身带着一杆铜秤','打算攒下一间铺面的本钱'],
 ['园丁','曾救活一株被大雪压折的老梅树','想在井边搭一架乘凉的紫藤'],
 ['厨子','最初在渡口替人烧水，后来学会用一口锅煮出十种汤','想请全坊吃一顿不重样的团圆饭'],
 ['仓吏','从小爱替家里记账，一页纸能写下整月的米粮出入','打算教街坊做一把公平的量米斗']
];
const keepsakes=['一本缺了封面的游记','一只刻着乳名的木碗','半串旧铜钱','一柄画着归雁的折扇','母亲缝的蓝布袋','一枚磨得发亮的棋子','一枝从老家带来的竹笛','写着故乡地名的木片','一方手刻的小印','两颗圆润的河卵石','一支磨秃了的旧笔','一枚小巧的铜铃'];
const childhood=['在河滩上给每一块石头起名字','跟着晚归的船数灯笼','用树枝在沙地上画城墙','在风里追着纸鸢跑','翻开旧书找藏在里面的花瓣','拿炭笔把邻居的猫画在门上','把每次攒下的铜钱排成一条龙','躲在树荫下听说书人讲古'];
const firstChars='清怀景若知云明长修书安望松月子墨承一远元白南秋青言亦平听文昭向少晴雪晚星锦兰如庭静初采新春和永归行思';
const lastChars=['舟川山衡远明砚林朗然之言安庭风松岳泉鸿年石宁平达章文泽野生光麟棠桐白洲鸣游尘城渊青澄亭容微','玉棠禾月宁雨竹兰音雪溪荷娘云乔央春桃芷烟桐燕笙莲香瑶绫锦露珠羽萤萝芙蕊微蓝柳菱秋晴鸢容梨华'];
function mix32(value){
 let n=value>>>0;n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);
 return (n^(n>>>16))>>>0
}
function fullName(id,bio=bioOf(id)){
 const seed=city.life.seed,f=Math.floor(id/4)-1;
 const family=clanNames[((bio.clan??f)*23+seed)%clanNames.length];
 const given=bio.given??((Math.floor(f/clanNames.length)*4+id%4)*211+mix32(family.charCodeAt(0)+seed)%10007);
 const first=firstChars[given%firstChars.length],letters=lastChars[+bio.female];
 let last=letters[Math.floor(given/firstChars.length)%letters.length];
 if(first===last)last=letters[(letters.indexOf(last)+1)%letters.length];
 return family+first+last
}
function nameBaby(child){
 // 新生儿随父姓。独立选取名字，避开已登记的同名街坊和故人。
 const l=city.life,bio=l.book[child],used=new Set();
 for(const key in l.book)if(+key!==child)used.add(fullName(+key));
 const size=firstChars.length*lastChars[+bio.female].length;
 const start=mix32(child+l.seed+35789)%size;
 for(let i=0;i<size;i++){
  bio.given=(start+i)%size;
  if(!used.has(fullName(child,bio)))break
 }
}
function resident(id){
 const h=familyOf(id),bio=bioOf(id);if(!bio)return null;
 const seed=city.life.seed,f=Math.floor(id/4)-1,base=mix32(f+seed),roll=mix32(id+seed+3581);
 const from=n=>origins[n%origins.length],origin=bio.bornHere?'长安':from(base);
 const female=bio.female;
 const small=bio.parents.length>0,age=yearsOld(bio);
 const name=fullName(id,bio);
 const skill=roll%vocations.length;
 const [trade,detail,goal]=vocations[skill],keepsake=keepsakes[mix32(roll)%keepsakes.length];
 const child=age<16;
 const story=age<5?name+'在'+origin+'出生，家人为孩子珍藏着'+keepsake+'。':small?(name+'在'+origin+'长大，'+(child?'最爱':'小时候最爱')+childhood[roll%childhood.length]+'。最珍惜的是'+keepsake+'。'+(child?'长大后想当一名'+trade+'。':detail+'。')):
   (name+'是'+origin+'人，'+detail+'。随身带着'+keepsake+'，'+goal+'。');
 return {id,h,name,age,origin,trade:child?'蒙童':trade,story,roll,child,female,color:(roll>>>9)%7,skill}
}
const wishes=[
 ['carpenter','想借一张刨台做门牌','新刻的门牌已经挂上了坊门'],
 ['weaver','想试织一幅晚霞锦','终于织出了心中那片晚霞'],
 ['tea','想请茶客尝尝新焙的茶','乡邻喝完了整整三壶新茶'],
 ['kiln','想借窑火烧一只薄盏','新烧的薄盏迎着灯光透出了指影'],
 ['wharf','想在河边学着修船','亲手补好了第一条渡船'],
 ['clinic','想找郎中试调甜药','孩子们终于肯喝那碗药了'],
 ['gallery','想办一场小小的画展','十二幅月景画挂满了长廊'],
 ['paper','想给邻里备些家书用纸','给整条街的人家送去了信纸'],
 ['mill','想磨出一袋做胡饼的细面','把第一炉热饼送给了城门守卫'],
 ['garden','想亲手栽下一棵桃树','故乡的桃核在长安发出了新芽'],
 ['smith','想试一试长安的炉火','给老农打了一把趁手的新锄头'],
 ['stage','想在众人面前奏一曲','在满堂喝彩中奏完了新曲'],
 ['mulberry','想采些桑皮改进纸张','薄而结实的新纸终于制成了'],
 ['paddy','想种一季故乡的香稻','收起首把稻穗，留作来年的种子'],
 ['market','想在市上摆个补衣摊','一针一线绣出的燕子很受欢迎'],
 ['lantern','想把亲手做的灯挂上街','兔灯一路照着孩子们回家'],
 ['bazaar','想谈成一笔丝路生意','接到了来自远方的第一张货单'],
 ['well','想在井边搭葡萄架','井边终于有了乘凉的绿荫'],
 ['tavern','想为邻居做顿团圆饭','满桌热菜让新邻居记住了家的味道'],
 ['granary','想替粮仓校准量斗','新量斗上刻好了第一道准线']
];
function personalWish(p){
 const [type,request,done]=p.age<16?['school','想进学堂学写自己的名字','已经能工工整整写出自己的名字了']:wishes[p.skill];
 const bit=1<<slotOf(p.h,p.id);
 return {type,request,done,bit,fulfilled:!!(p.h[6]&bit),ready:!!(p.h[2]&&count(type))}
}
function addressOf(h){
 const u=register.homes.get(h[2]);if(!u)return '城门外 · 等候安家';
 const b=u.b;return regionNames[region(b.x,b.y)]+' · '+label(b.t)+' '+h[2]+' 号'
}
const faces=new Map();
function portrait(who){
 const {roll:r,child,female,color,age}=who;
 const code=[color,(r>>>6)%4,(r>>>13)%4,female,child,age>=37,age>=55].join('-');
 if(faces.has(code))return faces.get(code);
 const image=sprite(40,42,0,0,()=>{
  const [robe,shade]=[['#db5437','#942b2a'],['#4989a8','#284764'],['#47987b','#21534c'],['#dd8295','#a44162'],['#dd9032','#964122'],['#9071ae','#5e416d'],['#f0d998','#bb8559']][color];
  const hair=age>=55?'#827875':'#352633',shadow='#241e29',light=age>=55?'#b7aaa0':'#584049';
  const skin=['#ffcb91','#ffdaac','#ebb179','#ffd298'][(r>>>6)%4],edge='#c47c57';
  const hat=(r>>>13)%4;
  rect(0,0,40,42,'#efbb71');rect(2,2,36,38,'#ffdf9f');
  for(let i=0;i<32;i++)rect(rng(2,36),rng(2,38),2,2,'#f5ce87');
  if(child)C.translate(0,3);
  oval(20,20,13,13,shadow);rect(8,18,25,female?17:8,hair);
  if(female||child){
   for(const side of [-1,1]){
    oval(20+side*10,10,5,5,shadow);oval(20+side*10,9,4,4,hair);
    rect(18+side*10,8,4,1,light);rect(17+side*10,12,6,2,robe)
   }
  }else{
   rect(15,3,11,8,shadow);rect(17,4,7,4,hair);rect(18,4,2,4,light);
   rect(13,8,15,3,shade);rect(14,8,13,1,'#ffca54')
  }
  oval(20,41,16,11,shadow);oval(20,42,15,11,shade);oval(20,41,12,10,robe);
  rect(16,28,9,7,edge);
  line(13,32,23,42,'#fff0bd',3);line(25,32,16,41,shade,4);line(25,32,16,41,'#ffefbf',2);
  for(const x of [8,30]){rect(x,21,3,5,edge);rect(x+1,21,2,3,skin)}
  oval(20,23,10,10,edge);oval(20,22,10,10,skin);
  rect(11,18,19,9,skin);rect(11,24,3,2,'#f39671');rect(26,24,3,2,'#f39671');
  for(let x of [14,24]){
   rect(x,21,3,4,shadow);dot(x,21,'#fff9cb');rect(x-1,19,4,1,hair)
  }
  rect(18,28,5,1,'#943e36');rect(19,29,3,1,'#ff987a');
  if(!female&&!child&&age>=37){rect(16,26,9,1,hair);rect(18,30,5,3,hair);rect(19,33,3,2,hair)}
  oval(20,13,10,4,hair);rect(11,12,19,5,hair);rect(13,11,8,1,light);
  if(hat%2){rect(11,15,5,3,hair);rect(15,15,3,2,hair)}else{rect(22,15,7,3,hair);rect(25,17,3,2,hair)}
  if(female){oval(29,14,3,3,robe);rect(28,13,3,3,'#ffe06d');rect(30,25,1,4,'#ca9425');rect(29,29,3,2,'#ffee7d')}
  else if(!child&&hat===0){rect(8,11,25,5,shade);rect(10,11,21,3,robe);rect(19,12,3,3,'#ffed8b')}
  else if(!child&&hat===2){rect(7,10,27,6,shadow);rect(11,6,19,7,hair);rect(10,11,21,2,'#62505a')}
 },(r&0x6000)+color);
 const url=image.toDataURL();faces.set(code,url);return url
}
