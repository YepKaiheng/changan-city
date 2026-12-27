// 一个昼夜跨三个结算月。时辰和行程由存档中的月内进度推算，暂停、读档都不会改变位置。
const townHour=()=>(((city.month+1)%3)*8+city.part*8/DURATION+7.5)%24;
const townDay=()=>Math.floor((city.month+1+(city.part/DURATION)+3.5/8)/3);
const hourStamp=h=>String(Math.floor(h)%24).padStart(2,'0')+':'+String(Math.floor(h*6)%6)+'0';
const watchName=h=>'子丑寅卯辰巳午未申酉戌亥'[Math.floor((h+1)/2)%12]+'时';
const dayParts=h=>h<5?'夜深':h<7?'晨曦':h<11?'清晨':h<14?'正午':h<17?'午后':h<19?'黄昏':h<22?'入夜':'夜深';
const workingRoles={
 field:'农民',mill:'磨坊工',mulberry:'蚕农',pit:'采土工',weaver:'织工',kiln:'陶工',market:'商贾',tea:'茶师',
 inn:'店伙计',opera:'乐师',bazaar:'商贾',wharf:'船工',post:'驿卒',paddy:'农民',fish:'渔夫',range:'牧人',
 orchard:'果农',veg:'菜农',bath:'浴堂伙计',lumber:'伐木工',mine:'矿工',herb:'药农',teaFarm:'采茶人',
 apiary:'蜂农',paper:'纸匠',print:'刻印匠',smith:'铁匠',carpenter:'木匠',tonic:'药师',dryer:'焙茶师',
 brick:'窑工',bookshop:'书商',pharmacy:'药铺伙计',teastore:'茶商',ironshop:'铁器商',furnisher:'家具商',
 candy:'蜜饯师傅',foodstall:'馄饨师傅',tavern:'厨子',bank:'账房',caravan:'商队伙计',jeweler:'金匠',
 exchange:'货商',painter:'船工',lantern:'灯匠',stage:'艺人'
};
const matchesCraft=[
 ['carpenter','furnisher','lumber'],['weaver','mulberry'],['tea','teastore','teaFarm','dryer'],['kiln','brick','pit'],
 ['wharf','fish','painter'],['herb','tonic','pharmacy'],['print','painter','lantern'],['print','bookshop','bank','post'],
 ['mill','foodstall','candy'],['orchard','apiary','veg'],['smith','mine','ironshop'],['stage','opera'],
 ['paper','print'],['field','paddy','mill'],['weaver','market'],['lantern','jeweler'],['caravan','bazaar','exchange','market'],
 ['orchard','veg','teaFarm','mulberry'],['foodstall','tavern','inn'],['bank','exchange','post']
];
const outings={tea:'喝茶',park:'游园',garden:'赏桃',plum:'赏梅',gazebo:'纳凉',lotus:'赏荷',goTable:'下棋',
 swing:'荡秋千',bamboo:'听风',crane:'看鹤',library:'看书',gallery:'看画',stage:'看戏',opera:'听曲',
 tavern:'小酌',foodstall:'吃馄饨',market:'逛集',lantern:'赏灯',vine:'赏花',peony:'赏花',pennants:'许愿',chime:'听铃'};
const diversions=Object.keys(outings);
const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
let lifeMap;
function nearestSite(t,from,skip){
 const list=lifeMap.sites.get(t);
 if(!list)return null;
 let best=null,d=Infinity;
 for(const b of list)if(b!==skip){
  const n=distance(b,from);
  if(n<d){best=b;d=n}
 }
 return best
}
function arrangeJobs(){
 const {posts,people}=lifeMap;
 const pool=new Set();
 for(const h of register.inside)for(let j=0;j<h[1];j++){
  const id=personId(h,j),roll=mix32(id+city.life.seed+3581);
  const a={id,home:register.homes.get(h[2]).b,roll,skill:roll%vocations.length,child:ageOf(h,j)<16,color:(roll>>>9)%7};
  people.set(id,a);if(!a.child)pool.add(a)
 }
 function employ(a,post){
  if(!post||!pool.has(a)||post.crew.length>=post.size)return;
  a.job=post.b;a.role=workingRoles[a.job.t];a.slot=post.crew.length;
  post.crew.push(a);pool.delete(a)
 }
 // 保留仍有效的岗位。空缺优先找手艺相符的街坊，同等条件就近上工。
 for(const [id,address] of city.life.posts||[])employ(people.get(id),posts.get(address));
 for(const skilled of [true,false])for(const post of posts.values()){
  while(post.crew.length<post.size){
   let best=null,d=Infinity;
   for(const a of pool){
    if(skilled&&!matchesCraft[a.skill].includes(post.b.t))continue;
    const n=distance(a.home,post.b);
    if(n<d){best=a;d=n;if(d<=1)break}
   }
   if(!best)break;
   employ(best,post)
  }
 }
 city.life.posts=[];
 for(const [door,post] of posts)for(const a of post.crew)city.life.posts.push([a.id,door]);
 for(const a of people.values()){
  if(a.job){a.work=a.job;continue}
  a.slot=a.roll%3;
  if(a.child){
   a.work=nearestSite('school',a.home)||nearestSite('academy',a.home)||a.home;
   a.role=a.work===a.home?'在家读书':'学童'
  }else{
   // 自营手艺人白天出摊、采办或交货，不重复占用商铺编制。
   a.role=vocations[a.skill][0];
   const types=[wishes[a.skill][0],...matchesCraft[a.skill],'market','bazaar','post'];
   a.work=types.map(t=>nearestSite(t,a.home)).find(Boolean)||a.home
  }
 }
}
function planOuting(a,day){
 const salt=mix32(a.roll+day*271),from=a.work;
 let best=null,score=Infinity;
 for(const t of diversions){
  if(a.child&&t==='tavern')continue;
  const b=nearestSite(t,from,from);
  if(!b)continue;
  const park=['park','garden','lotus','swing','crane','gazebo','goTable'].includes(t);
  const weight=(t==='tea'||t==='park'?5:t==='market'?-4:0)+(a.child&&park?5:0)+(city.festival&&t==='lantern'?8:0);
  const cost=distance(from,b)*.7+distance(a.home,b)*.3+mix32(salt+doorOf(b))%13-weight;
  if(cost<score){score=cost;best=b}
 }
 return best
}
function doorRoad(b){
 for(const [dx,dy] of [[0,1],[1,0],[0,-1],[-1,0]]){
  const c=at(b.x+dx,b.y+dy);
  if(c?.t==='road'&&stats.live.has(key(c.x,c.y)))return c
 }
}
function syncRoutines(){
 const day=townDay();
 if(lifeMap?.stats===stats&&lifeMap.day===day&&lifeMap.city===city)return;
 const old=lifeMap;
 const map=lifeMap={city,day,stats,people:new Map(),posts:new Map(),sites:new Map(),doors:new Map(),paths:new Map(),
  nodes:new Map(),neighbors:new Map(),routes:0};
 for(const road of stats.roads)map.nodes.set(doorOf(road),road);
 for(const b of Object.values(city.cells))if(b.t==='hall')map.nodes.set(doorOf(b),b);
 for(const [i,b] of map.nodes){
  const edges=[];
  for(const [dx,dy] of around){
   const x=b.x+dx,y=b.y+dy;
   if(!inTown(x,y))continue;
   const k=doorAt(x,y);if(map.nodes.has(k))edges.push(k)
  }
  map.neighbors.set(i,edges)
 }
 for(const b of stats.active){
  const door=doorRoad(b);
  if(!door)continue;
  map.doors.set(b,door);
  if(!map.sites.has(b.t))map.sites.set(b.t,[]);
  map.sites.get(b.t).push(b);
  if(jobs[b.t])map.posts.set(doorOf(b),{b,size:jobs[b.t][1],crew:[]})
 }
 arrangeJobs();
 for(const a of map.people.values()){
  a.out=planOuting(a,day);
  if(a.job&&mix32(day+a.roll)%5<3){
   const stops=['foodstall','soup','tea','market','tavern'].map(t=>nearestSite(t,a.work,a.work)).filter(b=>b&&distance(b,a.work)<=6);
   a.lunch=stops[0]
  }
  const prev=old?.city===city&&old.day===day&&old.people.get(a.id);
  if(prev&&prev.child===a.child&&prev.job===a.job&&prev.work===a.work&&prev.home===a.home&&prev.out===a.out&&prev.lunch===a.lunch&&old.stats.roads.length===stats.roads.length&&
    prev.plan&&prev.plan.every(s=>!s.route||s.route.every(b=>at(b.x,b.y)===b)))a.plan=prev.plan
 }
 const all=Array.from(map.people.values());
 map.street=all.length<=260?all:Array.from({length:260},(_,j)=>all[(day*173+Math.floor(j*all.length/260))%all.length]);
}
function roadJourney(a,b){
 const {doors,paths,nodes,neighbors}=lifeMap;
 const start=doorOf(doors.get(a)),end=doorOf(doors.get(b));
 const id=start*15000+end,back=end*15000+start;
 let road=paths.get(id);
 if(!road){
  if(paths.has(back))road=paths.get(back).slice().reverse();
  else{
   // 相邻街区先走街巷。只有在官署两侧街道彼此独立时才穿过内院。
   for(const courtyard of [false,true]){
    const parent=new Map([[start,0]]),q=[start];
    for(let j=0;j<q.length&&!parent.has(end);j++){
     const k=q[j];
     for(const n of neighbors.get(k)){
      if(parent.has(n)||!courtyard&&nodes.get(n).t==='hall')continue;
      parent.set(n,k);q.push(n)
     }
    }
    if(parent.has(end)){
     road=[];for(let i=end;i;i=parent.get(i))road.push(nodes.get(i));
     road.reverse();break
    }
   }
  }
  paths.set(id,road);lifeMap.routes++
 }
 return [a,...road,b]
}
function itinerary(a){
 if(a.plan)return a.plan;
 const {home,work,child,job,out,roll}=a;
 const plan=[];
 const noise=n=>(mix32(roll+n)%100)/100;
 let where=home,time=4;
 function stay(until,kind,text){
  plan.push({start:time,end:until,kind,text,site:where});time=until
 }
 function walk(to,text,limit){
  if(to===where)return;
  const route=roadJourney(where,to);
  const end=time+Math.min(limit,.35+(route.length-1)*(.23+noise(7)*.11));
  plan.push({start:time,end,kind:'walk',text,site:to,route});time=end;where=to
 }
 const early=job&&jobs[job.t][0]===0;
 const leave=child?7+noise(1):early?5.8+noise(1)*1.3:6.2+noise(1)*2.3;
 stay(leave,'home','在家歇息');
 walk(work,child?'去'+label(work.t)+'上学':job?'去'+label(work.t)+'上工':'去'+label(work.t)+'办事',3.2);
 const workText=child?(work===home?'在家习字':'在'+label(work.t)+'读书'):job?'在'+label(work.t)+'上工':
  work===home?'在家做活':work.t==='market'?'在集市摆摊':'在'+label(work.t)+'采办';
 if(a.lunch){
  const snack=a.lunch.t==='tea'?'吃茶点':a.lunch.t==='soup'?'喝粥':'吃午饭';
  const road=roadJourney(work,a.lunch);
  if(road.length<=10&&time<11.85){
   stay(Math.max(time+.45,10.6+noise(6)*1.13),'work',workText);
   walk(a.lunch,'去'+label(a.lunch.t)+snack,.85);
   stay(time+.56+noise(8)*.28,'play','在'+label(a.lunch.t)+snack);
   walk(work,'回'+label(work.t)+'上工',.85)
  }
 }
 if(!job&&!child&&work!==home){
  stay(Math.max(time+.8,10.5+noise(2)*1.8),'work',workText);
  walk(home,'回家做活',2.8)
 }
 stay(Math.max(time+.5,(child?13.2:early?13.7:14.6)+noise(3)*2.1),'work',where===home&&!child?'在家做活':workText);
 if(out){
  walk(out,'去'+label(out.t)+outings[out.t],2.2);
  const until=Math.max(time+.65,(child?17.8:18.6)+noise(4)*(child?1.2:1.7));
  stay(until,'play','在'+label(out.t)+outings[out.t])
 }
 walk(home,'沿街回家',2.45);
 stay(28,'home','在家歇息');
 a.plan=plan;return plan
}
function currentStop(a,hour=townHour()){
 const h=hour<4?hour+24:hour;
 return itinerary(a).find(s=>h<s.end)
}
function streetPosition(a,hour=townHour()){
 const s=currentStop(a,hour),r=s.route;
 if(!r)return {s,x:s.site.x,y:s.site.y};
 const h=hour<4?hour+24:hour;
 const along=(h-s.start)/(s.end-s.start)*(r.length-1);
 const k=Math.min(r.length-2,Math.floor(along)),t=along-k,from=r[k],to=r[k+1];
 return {s,x:from.x+(to.x-from.x)*t,y:from.y+(to.y-from.y)*t,from,to,k,t}
}
