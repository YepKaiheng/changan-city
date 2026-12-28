// 阶段编号表示已领取的营建令数量。旧城继续使用原始开放条件。
const stages=[
 ['街边安家','home field market tea well garden'],
 ['五谷丰登','cabin veg paddy mill granary orchard willows peony'],
 ['开张迎客','lumber quarry inn foodstall arch teastore post stoneLamp ribbons swing'],
 ['开学游园','school park watch clinic plum lotus gazebo bamboo goTable'],
 ['百姓安居','manor terrace tower opera shrine bath fire soup moonGate lionPair'],
 ['丝路初通','mulberry weaver pit kiln warehouse wharf bazaar caravan vine'],
 ['通衢新坊','court range fish stage tavern lantern drum painter pennants chime'],
 ['百工云集','mine paper print smith carpenter brick academy library stele'],
 ['山林药香','herb tonic apiary teaFarm dryer pharmacy ginkgo crane'],
 ['坊市兴盛','bookshop furnisher candy ironshop exchange dojo stones'],
 ['商贾辐辏','bank jeweler observatory gallery'],
 ['宫阙落成','grand']
];
const opening=new Map();
stages.forEach(([,list],i)=>list.split(' ').forEach(t=>opening.set(t,i)));
function requirement(t){
 return city.gradual?opening.get(t)??data[t][3]:data[t][3]
}
function unlocks(n){
 return city.gradual?(stages[n]?.[1]||'').split(' ').filter(Boolean):Object.keys(data).filter(t=>data[t][3]===n&&t!=='grand')
}
function guideValid(s){
 if(s.gradual!==undefined&&typeof s.gradual!=='boolean')return false;
 const g=s.tutor;
 return g===undefined||!!g&&Number.isInteger(g.step)&&g.step>=0&&g.step<=10&&
 ['active','seen','sent','answered'].every(k=>typeof g[k]==='boolean')
}
function newGuide(){return {step:0,active:false,seen:false,sent:false,answered:false}}
