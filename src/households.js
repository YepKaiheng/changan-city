// 一户只对应一个地址。按户保存编号、人数、门牌、初见月、落户月、每人历年所得岁钱和个人心愿标记。
const doorAt=(x,y)=>1+(x-LOW)+(y-LOW)*(HIGH-LOW+1);
const doorOf=b=>doorAt(b.x,b.y);
const personId=(h,i=0)=>h[7]?.[i]??4*h[0]+i;
const residentsOf=rows=>rows.reduce((sum,h)=>sum+h[1],0);
let register;
function ageOf(h,i){
 const bio=city.life.book?.[personId(h,i)];if(bio)return yearsOld(bio);
 const seed=city.life.seed;
 const years=Math.floor((city.month-h[3])/12);
 if(i>=2)return 5+mix32(h[0]-1+seed)%6+(i===2?3:0)+years;
 return (h[1]>=3?32+mix32(h[0]-1+seed)%14-i*2:21+mix32(personId(h,i)+seed+3581)%36)+years
}
function workforce(){
 const ceiling=Math.floor(city.pop*(builtProject(2)?70:65)/100);
 if(!city.life)return ceiling;
 let adults=0;
 for(const h of city.life.families)if(h[2]){
  for(let j=0;j<h[1];j++)if(isAvailable(personId(h,j),ageOf(h,j)))adults++;
  if(adults>=ceiling)return ceiling
 }
 return adults
}
function lot(n){
 const l=city.life;
 l.rng=(Math.imul(l.rng,1664525)+1013904223)>>>0;
 return Math.floor(l.rng*n/4294967296)
}
function freshLife(){
 const seed=Math.floor(Math.random()*4294967296);
 return {seed,rng:seed,next:1,families:[],levy:0,gift:2,last:null,audit:null,event:null,
  nextEvent:city.month+1,previous:-1,goodwill:0,until:0,memories:[],priority:0}
}
function civicValid(s){
 const l=s.life;if(l===undefined)return s.pop<=500000;
 const nat=n=>Number.isSafeInteger(n)&&n>=0;
 if(!l||![l.seed,l.rng,l.next,l.levy,l.nextEvent,l.until,l.priority].every(nat)||l.next>1000000||
   ![0,2,5].includes(l.gift)||!Number.isInteger(l.goodwill)||Math.abs(l.goodwill)>30||
   !Number.isInteger(l.previous)||l.previous< -1||l.previous>=incidents.length||
   !Array.isArray(l.families)||!Array.isArray(l.memories)||l.memories.length>80)return false;
 let n=0;const ids=new Map(),living=new Set();
 for(const h of l.families){
  if(!Array.isArray(h)||![6,7,8].includes(h.length)||!h.slice(0,7).every(nat)||(h[6]||0)>=2**h[1]||!h[0]||h[0]>=l.next||ids.has(h[0])||
     h[1]<1||h[1]>4||h[2]>14641||h[3]>s.month||h[4]>s.month)return false;
  if(h.length===8&&(!Array.isArray(h[7])||h[7].length!==h[1]))return false;
  for(const id of members(h)){if(!nat(id)||id<4||id>=l.next*4||living.has(id))return false;living.add(id)}
  ids.set(h[0],h[1]);if(h[2])n+=h[1]
 }
 if(!kinValid(s,living))return false;
 const known=id=>nat(id)&&(living.has(id)||l.book?.[id]?.died!==undefined);
 if(l.minds!==undefined){
  if(!Array.isArray(l.minds)||l.minds.length>l.families.length*4)return false;
  const seen=new Set();
  for(const a of l.minds){
   if(!Array.isArray(a)||a.length!==15||!a.every(nat)||!living.has(a[0])||seen.has(a[0])||
    [1,2,3,4,7].some(i=>a[i]>100)||a[5]>=pleasures.length||a[6]&&!known(a[6])||
    [9,10,13,14].some(i=>a[i]>14641)||!a[11]||a[11]>=pleasures.length||a[12]>12)return false;
   seen.add(a[0])
  }
 }
 if(l.yesterday!==undefined){
  const y=l.yesterday;
  if(!y||![y.visits,y.pairs,y.traded,y.income,y.mood].every(nat)||y.mood>100||y.income!==Math.floor(y.traded/5))return false
 }
 if(l.posts!==undefined&&(!Array.isArray(l.posts)||l.posts.length>s.pop||
    !l.posts.every(a=>Array.isArray(a)&&a.length===2&&living.has(a[0])&&nat(a[1])&&a[1]>0&&a[1]<=14641)))return false;
 if(n!==s.pop||!l.memories.every(m=>Array.isArray(m)&&m.length===4&&m.every(nat)&&known(m[0])&&m[1]<incidents.length&&m[2]<2))return false;
 const a=l.audit,e=l.event,r=l.last;
 return !!a&&nat(a.kind)&&a.kind<decrees.length&&[a.due,a.target,a.reward,a.fine].every(nat)&&a.due>=s.month&&
  (e===null||nat(e.kind)&&e.kind<incidents.length&&living.has(e.id)&&nat(e.end)&&e.end>=s.month)&&
  (r===null||!!r&&[r.year,r.tax,r.gifts,r.per,r.pop,r.kind,r.amount,r.actual,r.target].every(nat)&&r.kind<decrees.length&&typeof r.passed==='boolean'&&typeof r.read==='boolean')
}
function makeFamily(size,address=0){
 const l=city.life;
 const row=[l.next++,size,address,city.month,address?city.month:0,0];
 l.families.push(row);return row
}
function surveyHomes(){
 const homes=new Map();
 for(const b of stats.active)if(isHome(b.t)){
  const seats=stats.yields[key(b.x,b.y)].beds;
  homes.set(doorOf(b),{b,seats,free:seats,families:[]})
 }
 return homes
}
function collectFamilies(homes){
 ensureKin();
 const r=register={homes,byPerson:new Map(),inside:[],outside:[],index:new Map(),heads:[],largest:0};
 for(const h of city.life.families){
  r.index.set(h[0],h);
  for(const id of members(h))r.byPerson.set(id,h);
  if(h[2])r.inside.push(h);
  else r.outside.push(h)
 }
 for(const h of r.inside)r.heads.push(personId(h));
 const e=city.life.event;
 if(e&&!r.byPerson.get(e.id)?.[2]){
  city.life.event=null;city.life.nextEvent=city.month+1
 }
 for(const u of homes.values())r.largest=Math.max(r.largest,u.free);
 r.outside.sort((a,b)=>(b[0]===city.life.priority)-(a[0]===city.life.priority)||a[0]-b[0])
}
function seatFamily(h,u){
 h[2]=doorOf(u.b);u.free-=h[1];u.families.push(h)
}
// 先保留现有住址，再让失去住房的整户迁往别处。候迁者只能在每月结算时进城。
function settleHousing(announce=true){
 let displaced=0,moved=0;
 for(;;){
  const homes=surveyHomes(),pending=[];
  for(const h of city.life.families)if(h[2]){
   const u=homes.get(h[2]);
   if(u&&u.free>=h[1])seatFamily(h,u);else pending.push(h)
  }
  let left=0;
  const available=Array.from(homes.values()),seek=[0,0,0,0,0];
  for(const h of pending){
   const size=h[1];
   while(seek[size]<available.length&&available[seek[size]].free<size)seek[size]++;
   const home=available[seek[size]];
   if(home){seatFamily(h,home);moved+=h[1]}
   else{h[2]=0;left+=h[1]}
  }
  if(!left){collectFamilies(homes);break}
  displaced+=left;city.pop-=left;stats=calculate()
 }
 if(displaced||moved){
  const note=(moved?moved+' 人搬入其他住宅。':'')+(displaced?displaced+' 人暂回城门候迁。':'');
  log(note);if(announce)toast(note,displaced?'warn':'')
 }
}
function ensureVisitors(){
 const target=Math.min(600,Math.max(8,stats.migration+3));
 let waiting=residentsOf(register.outside);
 while(waiting<target){
  const size=lot(3)+1;
  const h=makeFamily(size);
  enroll(h);for(const id of members(h))register.byPerson.set(id,h);
  register.outside.push(h);register.index.set(h[0],h);waiting+=size
 }
 if(!register.outside.some(h=>h[1]===1)){
  const h=makeFamily(1);enroll(h);register.byPerson.set(personId(h),h);register.outside.push(h);register.index.set(h[0],h)
 }
}
function initHouseholds(){
 if(!city.life){
  city.life=freshLife();
  let left=city.pop;
  const homes=Array.from(surveyHomes().values());
  // 旧城居民按原人口分布在所有通路住宅，保留原建筑和财物。
  const total=stats.cap;
  let cumulative=0,placed=0;
  for(const u of homes){
   cumulative+=u.seats;
   let amount=Math.min(u.seats,Math.round(cumulative*Math.min(total,city.pop)/total)-placed);
   while(amount>0){
    const n=Math.min(amount,1+lot(3));makeFamily(n,doorOf(u.b));
    amount-=n;left-=n;placed+=n
   }
  }
  if(left){
   city.pop-=left;log('旧城空房不足，'+left+' 人在城门候迁。');
   while(left>0){const n=Math.min(3,left);makeFamily(n);left-=n}
   stats=calculate()
  }
  stats=calculate();newDecree()
 }
 settleHousing(false);ensureVisitors()
}
function moveHousehold(old,b){
 if(jobs[old.t])for(const post of city.life.posts||[])if(post[1]===doorOf(old))post[1]=doorOf(b);
 if(!isHome(b.t))return;
 for(const h of register.homes.get(doorOf(old))?.families||[])h[2]=doorOf(b)
}
function migrationMonth(hungry){
 if(hungry){
  let left=0;
  for(let i=register.inside.length-1;i>=0&&left<5;i--){
   const h=register.inside[i];if(left+h[1]>5)continue;
   left+=h[1];h[2]=0
  }
  city.pop-=left;
  if(left)log('缺粮，'+left+' 位居民暂回城门。');
  return
 }
 let allowance=stats.migration,arrivals=0,first=null;
 const homes=Array.from(register.homes.values()).filter(u=>u.free);
 if(!homes.length)return;
 ensureVisitors();
 const cursor=[0,0,0,0,0];
 for(const h of register.outside){
  if(!allowance)break;
  const n=h[1];if(n>allowance)continue;
  while(cursor[n]<homes.length&&roomLeft(homes[cursor[n]])<n)cursor[n]++;
  const u=homes[cursor[n]];if(!u)continue;
  seatFamily(h,u);h[4]=city.month+1;
  if(city.life.priority===h[0])city.life.priority=0;
  if(!first)first=h;
  allowance-=n;city.pop+=n;arrivals+=n
 }
 if(arrivals){
  const who=resident(personId(first));
  log(who.name+'从'+who.origin+'来到长安，本月共 '+arrivals+' 人安家。');
  return {name:who.name,n:arrivals}
 }
}
