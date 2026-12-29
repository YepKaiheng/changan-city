// 人物编号终身不变。户籍第八项只在家庭成员发生变化时写入，旧档仍可按原门牌序号读取。
const members=h=>h[7]||Array.from({length:h[1]},(_,i)=>4*h[0]+i);
const bioOf=id=>city.life.book?.[id];
const familyOf=id=>register.byPerson.get(id);
const slotOf=(h,id)=>h[7]?h[7].indexOf(id):id%4;
const giftTotal=(h,id)=>h[5]+(bioOf(id)?.carry||0);
const yearsOld=(p,m=city.month)=>Math.max(0,Math.floor(((p.died??m)-p.born)/12));
const kinNames=['相恋','成亲','添丁','染病','康复','离世','结交','成年','安享晚年'];
const isAvailable=(id,age)=>age>=16&&age<65&&bioOf(id)?.ill===undefined;
function recordLife(type,id,other=0){
 const l=city.life;
 l.chronicle.unshift([city.month,type,id,other]);l.chronicle.length=Math.min(96,l.chronicle.length)
}
function enroll(h){
 const l=city.life;
 for(let i=0;i<h[1];i++){
  const id=personId(h,i);if(l.book[id])continue;
  const roll=mix32(id+l.seed+3581),parents=i>=2?[personId(h),personId(h,1)]:[];
  const p=l.book[id]={born:city.month-ageOf(h,i)*12-(city.month-h[3])%12,
   female:i===1||!!(roll&1)&&(i!==0||h[1]===1),parents};
  if(h[1]>=3&&i<2){p.mate=personId(h,1-i);p.since=h[3]}
  // 旧存档的长者分批自然谢世，避免升级时同一月突然失去一代居民。
  if(yearsOld(p)>=70)p.grace=city.month+12+roll%96
 }
}
function ensureKin(){
 const l=city.life;
 l.book??={};l.ties??=[];l.chronicle??=[];
 for(const h of l.families)enroll(h)
}
function kinValid(s,live){
 const l=s.life,book=l.book;
 if(book===undefined)return !l.families.some(h=>h[7])&&l.ties===undefined&&l.chronicle===undefined;
 if(!book||typeof book!=='object'||Array.isArray(book)||!Array.isArray(l.ties)||!Array.isArray(l.chronicle)||l.chronicle.length>96)return false;
 const known=id=>Number.isSafeInteger(id)&&id>=4&&id<4*l.next&&Object.hasOwn(book,id)&&!!book[id];
 const date=m=>Number.isSafeInteger(m)&&m>=0&&m<=s.month;
 for(const id of live)if(!known(id))return false;
 for(const [k,p] of Object.entries(book)){
  const id=Number(k);
  if(String(id)!==k||!known(id)||!Number.isSafeInteger(p.born)||p.born>s.month||typeof p.female!=='boolean'||
    !Array.isArray(p.parents)||![0,2].includes(p.parents.length)||new Set(p.parents).size!==p.parents.length||
    p.parents.some(n=>!known(n)||book[n].born>=p.born)||!Number.isSafeInteger(p.carry??0))return false;
  if(p.given!==undefined&&(!Number.isSafeInteger(p.given)||p.given<0||p.given>65535))return false;
  if(p.died!==undefined?(!date(p.died)||p.died<p.born||live.has(id)):!live.has(id))return false;
  if(p.bornHere!==undefined&&typeof p.bornHere!=='boolean'||p.clan!==undefined&&(!Number.isSafeInteger(p.clan)||p.clan<0||p.clan>=l.next)||p.lastBaby!==undefined&&!date(p.lastBaby))return false;
  if(p.mate!==undefined&&(!known(p.mate)||p.mate===id||book[p.mate].mate!==id||!date(p.since)||yearsOld(p,p.since)<18||!live.has(id)||!live.has(p.mate)))return false;
  if(p.spouseAtDeath!==undefined&&(!known(p.spouseAtDeath)||p.died===undefined))return false;
  if(p.widowed!==undefined&&(!known(p.widowed)||book[p.widowed].died===undefined))return false;
  if(p.ill!==undefined&&(!date(p.ill)||!Number.isInteger(p.recover)||p.recover<=p.ill))return false;
  if(p.due!==undefined&&(!p.mate||!p.female||!Number.isSafeInteger(p.due)||p.due<0))return false;
  if(p.grace!==undefined&&!Number.isSafeInteger(p.grace))return false
 }
 const pairs=new Set(),dating=new Set();
 for(const t of l.ties){
  if(!Array.isArray(t)||t.length!==4)return false;
  const [a,b,v,start]=t;
  if(!known(a)||!known(b)||a>=b||!Number.isInteger(v)||v<1||v>100||!date(start)||pairs.has(a+','+b))return false;
  pairs.add(a+','+b);
  if(start){
   if(dating.has(a)||dating.has(b)||book[a].mate||book[b].mate||!live.has(a)||!live.has(b)||
    yearsOld(book[a],start)<18||yearsOld(book[b],start)<18||related(a,b,book))return false;
   dating.add(a);dating.add(b)
  }
 }
 return l.chronicle.every(q=>Array.isArray(q)&&q.length===4&&date(q[0])&&Number.isInteger(q[1])&&q[1]>=0&&q[1]<kinNames.length&&known(q[2])&&(q[3]===0||known(q[3])))
}
function related(a,b,book=city.life.book){
 if(Math.floor(a/4)===Math.floor(b/4))return true;
 function line(id){
  const found=new Set([id]),q=[id];
  for(let i=0;i<q.length;i++)for(const p of book[q[i]].parents)if(!found.has(p)){found.add(p);q.push(p)}
  return found
 }
 const left=line(a);
 for(const id of line(b))if(left.has(id))return true;
 return false
}
function releaseMember(h,id){
 const ids=members(h),i=ids.indexOf(id);
 if(i<0)throw Error('户籍与成员不符');
 const p=bioOf(id),flags=h[6]||0,done=(flags>>i)&1;
 p.carry=giftTotal(h,id);
 ids.splice(i,1);h[1]--;h[6]=(flags&((1<<i)-1))|((flags>>(i+1))<<i);h[7]=ids;
 if(h[2])register.homes.get(h[2]).free++;
 if(!h[1])city.life.families.splice(city.life.families.indexOf(h),1);
 return done
}
function canLeaveHome(id){
 const h=familyOf(id),rest=members(h).filter(p=>p!==id);
 return !rest.some(n=>yearsOld(bioOf(n))<16)||rest.some(n=>yearsOld(bioOf(n))>=18)
}
function roomLeft(u){
 let free=u.free;
 for(const h of u.families)for(const id of members(h))if(bioOf(id)?.due!==undefined)free--;
 return free
}
function matchHome(a,b){
 const ha=familyOf(a),hb=familyOf(b);
 if(!ha?.[2]||!hb?.[2]||ha===hb||!canLeaveHome(a)||!canLeaveHome(b))return null;
 let best=null,high=-1;
 for(const [door,u] of register.homes){
  const seats=roomLeft(u)+(ha[2]===door?1:0)+(hb[2]===door?1:0);
  if(seats<2)continue;
  const score=Math.min(seats,4)*2+Number(door===ha[2]||door===hb[2]);
  if(score>high){high=score;best=u;if(score===9)break}
 }
 return best
}
function marryPair(t){
 const [a,b]=t,pa=bioOf(a),pb=bioOf(b),u=matchHome(a,b);
 if(!u||pa.mate||pb.mate||yearsOld(pa)<18||yearsOld(pb)<18||related(a,b))return false;
 const flags=releaseMember(familyOf(a),a)+2*releaseMember(familyOf(b),b);
 const l=city.life,h=[l.next++,2,doorOf(u.b),city.month,city.month,0,flags,[a,b]];
 l.families.push(h);u.free-=2;u.families.push(h);
 register.byPerson.set(a,h);register.byPerson.set(b,h);
 pa.mate=b;pb.mate=a;pa.since=pb.since=city.month;t[3]=0;
 recordLife(1,a,b);
 return true
}
function newborn(id,h,p){
 const l=city.life,other=p.mate,child=4*l.next++,u=register.homes.get(h[2]);
 if(!h[7]){h[6]??=0;h[7]=members(h)}
 h[7].push(child);h[1]++;u.free--;city.pop++;
 l.book[child]={born:city.month,female:!!(mix32(child+l.seed)&1),parents:[other,id],bornHere:true,clan:bioOf(other).clan??Math.floor(other/4)-1,carry:-h[5]};
 nameBaby(child);register.byPerson.set(child,h);delete p.due;p.lastBaby=city.month;
 recordLife(2,child,id);
}
function prepareBirths(){
 const l=city.life;
 for(const h of register.inside){
  if(h[1]>=4||!h[2])continue;
  for(const id of members(h)){
   const p=l.book[id];
   if(!p?.female||!p.mate||bioOf(p.mate).female||familyOf(p.mate)!==h)continue;
   const age=yearsOld(p);
   if(p.due===undefined){
    if(age<20||age>44||p.ill||city.month-p.since<2||city.month-(p.lastBaby??-30)<24||city.rice<stats.food||mix32(l.seed+id+city.month*71)%5!==0)continue;
    let u=register.homes.get(h[2]);
    if(roomLeft(u)<1){
     const newHouse=Array.from(register.homes.values()).find(v=>roomLeft(v)>h[1]);
     if(!newHouse)continue;
     u.free+=h[1];u.families.splice(u.families.indexOf(h),1);seatFamily(h,newHouse)
    }
    p.due=city.month+9
   }
   break
  }
 }
}
function passAway(id){
 const l=city.life,p=bioOf(id),h=familyOf(id);
 if(!h||p.died!==undefined)return;
 if(p.mate){
  const partner=bioOf(p.mate);
  partner.widowed=id;p.spouseAtDeath=p.mate;
  for(const q of [partner,p]){delete q.mate;delete q.since;delete q.due}
 }
 p.died=city.month;delete p.ill;delete p.recover;
 for(const t of l.ties)if(t[0]===id||t[1]===id)t[3]=0;
 if(h[2])city.pop--;
 releaseMember(h,id);register.byPerson.delete(id);
 if(l.event?.id===id){l.event=null;l.nextEvent=city.month+1}
 recordLife(5,id);
}
function careNear(h){
 const b=register.homes.get(h[2])?.b;
 return !!b&&stats.active.some(v=>v.t==='clinic'&&Math.max(Math.abs(v.x-b.x),Math.abs(v.y-b.y))<=3)
}
function healthMonth(){
 const l=city.life;
 for(const [id,h] of [...register.byPerson]){
  const p=bioOf(id),years=yearsOld(p),salt=mix32(id+l.seed+city.month*337);
  if(city.month-p.born===16*12)h[6]=(h[6]||0)&~(1<<slotOf(h,id));
  if((city.month-p.born)%12===0&&h[2]){
   if(years===18)recordLife(7,id);
   if(years===65)recordLife(8,id)
  }
  if(city.month-p.born>=12*(72+mix32(id+l.seed+812)%21)&&city.month>=(p.grace||0)){
   passAway(id);continue
  }
  if(p.ill!==undefined){
   if(p.recover<=city.month||careNear(h)&&city.month>p.ill){
    delete p.ill;delete p.recover;recordLife(4,id)
   }
  }else if(h[2]&&salt%1000<(years>=65?34:years<10?17:9)+(city.rice<stats.food?35:0)){
   if(careNear(h)&&salt%3!==0)continue;
   p.ill=city.month;p.recover=city.month+2+salt%3;recordLife(3,id)
  }
 }
 l.posts=l.posts?.filter(([id])=>familyOf(id)?.[2]&&isAvailable(id,yearsOld(bioOf(id))));
 l.minds=l.minds?.filter(r=>!!familyOf(r[0]))
}
function socialMonth(){
 const l=city.life,live=typeof syncRoutines==='function'&&lifeMap?.city===city?lifeMap:null;
 const index=new Map(),paired=new Set(),degrees=new Map(),seen=new Set(),buckets=new Map();
 function countEdge(id){degrees.set(id,(degrees.get(id)||0)+1)}
 for(const t of l.ties){
  index.set(t[0]+','+t[1],t);countEdge(t[0]);countEdge(t[1]);
  if(t[3]){paired.add(t[0]);paired.add(t[1])}
 }
 function meet(a,b,strength){
  if(a>b)[a,b]=[b,a];
  if(a===b||!familyOf(a)?.[2]||!familyOf(b)?.[2]||familyOf(a)===familyOf(b))return;
  const k=a+','+b;if(seen.has(k))return;seen.add(k);
  let t=index.get(k);
  if(!t){
   if(degrees.get(a)>=10||degrees.get(b)>=10)return;
   t=[a,b,1,0];l.ties.push(t);index.set(k,t);countEdge(a);countEdge(b)
  }
  const old=t[2];t[2]=Math.min(100,t[2]+strength);
  if(old<30&&t[2]>=30&&l.chronicle[0]?.[0]!==city.month)recordLife(6,a,b)
 }
 const singles=[];
 for(const [id,h] of register.byPerson){
  if(!h[2])continue;
  const p=bioOf(id),a=live?.people.get(id);
  if(yearsOld(p)<5||p.ill)continue;
  if(!p.mate&&yearsOld(p)>=18&&!paired.has(id))singles.push(id);
  if(a?.mind.friend)meet(id,a.mind.friend,17);
  for(const address of ['h'+h[2],a?.job&&'j'+doorOf(a.job),a?.out&&'o'+doorOf(a.out)])if(address){
   const list=buckets.get(address)||[];
   for(const other of list.slice(-2))meet(id,other,9);
   list.push(id);buckets.set(address,list)
  }
 }
 // 同街成年街坊也会由邻里牵线，跨户交往不要求两人同在一家店。
 const singleByAge=singles.sort((a,b)=>l.book[a].born-l.book[b].born);
 for(let i=0;i<singleByAge.length;i++){
  const id=singleByAge[i];
  for(let j=i+1;j<Math.min(i+8,singleByAge.length);j++){
   const other=singleByAge[j];
   if(familyOf(id)===familyOf(other)||related(id,other))continue;
   if(Math.abs(l.book[id].born-l.book[other].born)>12*16)break;
   meet(id,other,8);break
  }
 }
 for(const t of l.ties){
  const [a,b,v,start]=t,pa=bioOf(a),pb=bioOf(b);
  if(!familyOf(a)?.[2]||!familyOf(b)?.[2]||pa.mate||pb.mate)continue;
  if(start){
   if(city.month-start>=6&&!pa.ill&&!pb.ill)marryPair(t);
   continue
  }
  if(paired.has(a)||paired.has(b)||v<42||yearsOld(pa)<18||yearsOld(pb)<18||Math.abs(pa.born-pb.born)>12*18||
    related(a,b)||familyOf(a)===familyOf(b)||mix32(a*331+b*271+l.seed)%100>=64)continue;
  t[3]=city.month;paired.add(a);paired.add(b);
  recordLife(0,a,b);
 }
}
function kinMonth(){
 for(const h of register.inside)if(h[2]&&h[1]<4)for(const id of members(h)){
  const p=bioOf(id);
  if(p.due<=city.month&&familyOf(p.mate)===h&&register.homes.get(h[2]).free>0){
   newborn(id,h,p);break
  }
 }
 healthMonth();socialMonth();
 // 由居民自己达成心愿。同一人换户时，releaseMember 会连同记录一起迁移。
 for(const h of city.life.families)if(h[2]&&city.month-h[4]>=2){
  for(let i=0;i<h[1];i++){
   const id=personId(h,i);
   if((h[6]||0)&1<<i||bioOf(id).ill!==undefined||yearsOld(bioOf(id))<5)continue;
   if(mix32(city.life.seed+id*41+city.month*71)%6)continue;
   const w=personalWish(resident(id));
   if(w.ready)h[6]=(h[6]||0)|w.bit
  }
 }
}
