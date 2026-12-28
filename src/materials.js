// 木材沿用旧城的工坊库存，石料在末尾追加，旧资源序号不变。
const TIMBER=4,STONE=16;
function materialCost(t,level=0){
 if(level)return [2*level,2*level];
 if(['road','remove','hall','lumber','quarry','field','garden','paddy','veg','mulberry','orchard','range','herb','teaFarm'].includes(t)||scenic(t))return [0,0];
 if(t==='well')return [0,2];
 if(t==='home'||t==='cabin')return [3,1];
 if(t==='grand')return [24,30];
 if(t==='market'||t==='tea')return [3,2];
 return data[t][1]<230?[3,2]:data[t][1]<390?[5,4]:[7,6]
}
function buildNeeds(t,level=0){
 const [wood,stone]=materialCost(t,level),w=Math.max(0,wood-city.stock[TIMBER]),s=Math.max(0,stone-city.stock[STONE]);
 const summary=[wood?'木材 '+wood:'',stone?'石料 '+stone:''].filter(Boolean).join(' · ');
 return {wood,stone,w,s,summary,why:w||s?'缺'+[w?'木材 '+w:'',s?'石料 '+s:''].filter(Boolean).join('、'):''}
}
function spendMaterials(t,level=0){
 const bill=buildNeeds(t,level);
 if(bill.why)return false;
 city.stock[TIMBER]-=bill.wood;city.stock[STONE]-=bill.stone;return true
}
function workValid(s){
 for(const [jobs,stone] of [[s.felled,false],[s.land?.dug,true]]){
  if(jobs===undefined)continue;
  if(!jobs||Array.isArray(jobs)||typeof jobs!=='object')return false;
  for(const [k,n] of Object.entries(jobs)){
   const [x,y]=k.split(',').map(Number);
   if(!Number.isInteger(x)||!Number.isInteger(y)||!inTown(x,y)||k!==key(x,y))return false;
   if(stone?n!==1||landMap(s.land).read(x,y)!==PEAK:!Number.isSafeInteger(n)||n<0||n>s.month+12)return false
  }
 }
 return true
}
function groveDensity(i,j,outside,ground,border){
 if([[2,2],[-1,2],[-2,-1],[0,-2],[2,-1]].some(([u,v])=>i===u&&j===v))return .01;
 if([[-2,-2],[3,-2],[-2,3],[2,-4],[-5,1],[-1,-5],[4,0],[4,-4],[-5,0]].some(([u,v])=>i===u&&j===v))return 1;
 return outside?.94:ground===WOOD?.91:ground===FOOT?.2:border?.77:.22
}
function forestHere(x,y){
 if(!inTown(x,y)||at(x,y)||river(x,y)||landAt(x,y)===PEAK||city.felled[key(x,y)]>city.month)return false;
 const toss=((Math.imul((x+37)*731231+(y+31)*277919,1664525)+1013904223)>>>0)/4294967296;
 return toss<groveDensity(x,y,false,landAt(x,y),Math.min(x,y)<LOW+2||Math.max(x,y)>HIGH-2)
}
function harvestable(n,x,y){
 if(!inTown(x,y)||at(x,y))return false;
 return n===STONE?landAt(x,y)===PEAK:forestHere(x,y)
}
function harvestProblem(n,x,y){
 if(!harvestable(n,x,y))return n===STONE?'请选择空置山峰':'请选择有树的空地';
 if(city.stock[n]+(n===STONE?8:6)>stats.supply.capacity)return '库容不足，可建货栈或先卖出部分建材';
 if(n===STONE&&city.coin<12)return '开山需要 12 文';
 return ''
}
function takeResource(n,x,y){
 if(harvestProblem(n,x,y))return false;
 if(n===STONE){
  (city.land.dug??={})[key(x,y)]=1;city.stock[STONE]+=8;city.coin-=12
 }else{
  city.felled[key(x,y)]=city.month+12;city.stock[TIMBER]+=6
 }
 return true
}
function tradeGoods(n,buy){
 if(![STONE,TIMBER].includes(n))return false;
 const coin=n===STONE?(buy?-45:25):(buy?-35:20);
 const balance=city.stock[n]+(buy?5:-5);
 if(buy&&balance>stats.supply.capacity||balance<0||city.coin+coin<0)return false;
 city.coin+=coin;city.stock[n]=balance;return true
}
function regrowForest(){
 let changed=false;
 for(const [k,m] of Object.entries(city.felled))if(m<=city.month){
  changed=true;delete city.felled[k]
 }
 if(changed&&typeof tileset!=='undefined'){tileset.clear();viewKey=''}
}
