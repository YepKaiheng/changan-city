let draftLand=null,landReturn='',landIntent='';
const landColor=(v,x,y)=>[null,'#58c4d2','#3b93bd','#635c57','#286546','#eabc7a'][v]||['#b2c971','#c89f64','#ce9c7d','#82a563','#96bd76'][region(x,y)];
function landLegend(){
 return '<div class="terrainKey">'+landWords.slice(1).map((w,i)=>'<span><i style="background:'+landColor(i+1,0,0)+'"></i>'+w+'</span>').join('')+'</div>'
}
function terrainOverview(){
 const l=city.land;
 return landLegend()+'<p>'+landName(l)+(l?'　种子 '+landCode(l):' · 保留原有河网')+'</p>'+
 (l?actions(...[FLOW,LAKE,PEAK,WOOD].filter(v=>landMap(l).points[v]).map(v=>button('landVisit'+v,'看'+landWords[v],'light'))):'')+
 actions(button('world','山河种子 · 换地形','light'))+'<p>湖岸宜捕鱼、行画舫，山麓宜采铁、种药，林地宜伐木、养蜂。山峰需绕行，河湖均可架桥。</p>'
}
function seedPanel(){
 return '<div class="worldEditor"><div class="worldMap"><canvas width="540" height="300" id="landPreview" aria-label="山河全图预览"></canvas>'+landLegend()+
  '<div id="landTotals"></div><div class="seedShare"><input id="shareCode" aria-label="可分享的完整种子码" readonly>'+button('landCopy','复制种子','light')+'</div></div>'+
  '<div class="worldControls"><h3>选择山河</h3><div class="presetList">'+landStyles.map(([name],i)=>button('landPreset'+i,name,'light')).join('')+'</div>'+
  '<div class="seedInput"><input maxlength="29" aria-label="地形种子" id="seedName" value="'+draftLand.seed+'" placeholder="种子或完整种子码">'+button('landRoll','随机','light')+'</div>'+
  landFields.map((name,i)=>'<label>'+name+'<input type="range" min="1" max="'+landLimits[i]+'" id="landSlider'+i+'" value="'+draftLand.params[i]+'"><output></output></label>').join('')+
  '</div></div><div id="landStatus" role="status"></div>'+
  actions(button('landBack','返回','light'),button('landKeep','保留城池换地形'),button('landFresh','另开新城','light'))
}
function landClashes(l){return Object.values(city.cells).filter(b=>!fitsLand(b,l))}
function drawSeed(){
 const l=draftLand,m=landMap(l),g=$('#landPreview').getContext('2d');
 g.fillStyle='#173e42';g.fillRect(0,0,540,300);
 for(let y=LOW-1;y<=HIGH+1;y++)for(let x=LOW-1;x<=HIGH+1;x++){
  const v=m.read(x,y),u=270+2*(x-y),w=144+x+y,h=m.heights[landIndex(x,y)];
  g.fillStyle=!inTown(x,y)?'#ffe1a0':v?landColor(v,x,y):['#b7d481','#abcb78','#a7c674'][mix32(landIndex(x,y))%3];
  g.fillRect(u-2,w,4,3);
  if(!inTown(x,y))continue;
  if(v===PEAK){
   const z=Math.ceil(h*.09);g.fillStyle='#766f66';g.fillRect(u-2,w-z,4,z+2);
   g.fillStyle=h>80?'#fff5d5':'#a7af98';g.fillRect(u-2,w-z,2,2)
  }else if(v===WOOD&&mix32(x+y*173)%3===0){g.fillStyle='#538046';g.fillRect(u-1,w-2,2,4)}
 }
 for(const [x,y] of [[0,0],...gates.map(g=>g.slice(1))]){
  const u=270+2*(x-y),w=144+x+y;
  g.fillStyle='#542822';g.fillRect(u-5,w-5,10,10);
  g.fillStyle=x||y?'#fff3b7':'#ffb940';g.fillRect(u-3,w-3,6,6)
 }
 g.fillStyle='#ffe2a0';g.font='17px Town,sans-serif';g.fillText(landName(l),15,25);g.fillText('121 × 121',425,286);
 $('#shareCode').value=landCode(l);
 const [p,r,a,h]=m.counts;
 $('#landTotals').textContent='可用陆地 '+num(14641-r-a-h)+' 格　水域 '+Math.round((r+a)/146.41)+'%　山峰 '+Math.round(h/146.41)+'%';
 const conflicts=landClashes(l),same=landCode(l)===landCode(city.land);
 $('.worldEditor').dataset.ready='yes';
 $('#landStatus').textContent=conflicts.length?'有 '+conflicts.length+' 处冲突，含'+label(conflicts[0].t)+'（'+conflicts[0].x+'，'+conflicts[0].y+'）。换个种子或参数，可尝试保留城池。':same?'当前城池的地形。可调整参数，也可把完整种子码分享给朋友。':'现有建筑均可保留。预览不会改变存档，下一步需确认。';
 $('[data-do="landKeep"]').disabled=!!conflicts.length||same;
 $('[data-do="landFresh"]').disabled=false;$('[data-do="landCopy"]').disabled=false;
 $$('.presetList button').forEach((b,i)=>b.className='action '+(i===landStyle(l)?'selected':'light'));
 landFields.forEach((name,i)=>{
  const input=$('#landSlider'+i);input.value=l.params[i];input.nextElementSibling.textContent=l.params[i]
 })
}
function mountSeed(){
 const seed=$('#seedName');
 seed.addEventListener('input',()=>{
  const text=seed.value.trim(),match=text.match(/^([A-Za-z0-9_\u4e00-\u9fff-]{1,24})(?:~([1-4][1-6][1-5][1-5]))?$/);
  if(!match){
   $('#landStatus').textContent='输入 1 至 24 位汉字、字母、数字、横线或下划线，也可粘贴完整种子码。';
   for(const a of ['landKeep','landFresh','landCopy'])$('[data-do="'+a+'"]').disabled=true;
   return
  }
  draftLand={v:1,seed:match[1],params:match[2]?Array.from(match[2],Number):draftLand.params};
  if(match[2])seed.value=match[1];
  drawSeed()
 });
 landFields.forEach((_,i)=>$('#landSlider'+i).addEventListener('input',e=>{
  const params=draftLand.params.slice();params[i]=+e.target.value;
  draftLand={...draftLand,params};seed.value=draftLand.seed;drawSeed()
 }));
 drawSeed()
}
function confirmLand(){
 const keep=landIntent==='keep';
 return group(row('地貌',landName(draftLand)),row('种子码',landCode(draftLand)))+
  '<p>'+(keep?'只更换山河。城中 '+city.pop+' 名居民、全部建筑和钱粮都会保留。桥梁和地形收益会按新地图重算，采伐与开山痕迹会清除，未完工单将撤销并退还施工费用和材料，采下未入库的木石会丢失。':'将从开元元年重新开始，替换当前城池、居民和进度。')+'游戏仅有一个自动存档，想保留原城请先导出。</p>'+
  actions(button('export','导出旧城','light'),button('landEdit','继续调整','light'),button('landApply',keep?'确认更换':'确认覆盖开城','danger'))
}
function worldAction(a){
 if(a==='world'||a==='reset'){
  landReturn=menu||'settings';draftLand=city.land||newLand();
  if(a==='reset')draftLand=newLand();
  show('world');return true
 }
 if(!a.startsWith('land'))return false;
 if(a.startsWith('landVisit')){
  const v=+a.slice(-1),p=landMap(city.land).points[v];
  closeMenu();choose(null);zoom=.72;projection();visit(p[0],p[1]);toast(landInfo[v]);return true
 }
 if(a==='landBack'){show(landReturn);return true}
 if(a==='landEdit'){show('world');return true}
 if(a==='landCopy'){
  const input=$('#shareCode');input.focus();input.select();
  let ok=false;try{ok=document.execCommand('copy')}catch{}
  $('#landStatus').textContent=ok?'种子码已复制。朋友在「山河种子」里粘贴即可重现同一张地图。':'种子码已选中，按 Ctrl+C 复制。';return true
 }
 if(a==='landRoll'||a.startsWith('landPreset')){
  draftLand=a==='landRoll'?{...draftLand,seed:freshSeed()}:newLand(draftLand.seed,+a.slice(-1));
  $('#seedName').value=draftLand.seed;drawSeed();return true
 }
 if(a==='landKeep'||a==='landFresh'){
  landIntent=a==='landKeep'?'keep':'fresh';show('confirmLand');return true
 }
 if(a==='landApply'&&menu==='confirmLand'&&landValid(draftLand)){
  if(landIntent==='keep'){
   if(landClashes(draftLand).length)return true;
   backupTown();
   for(const j of [...city.sites])removeSite(j,true);
   city.land=draftLand;city.felled={};log('山河新貌 · '+landName(draftLand)+'。');changeCity(city);toast('建筑和居民已保留')
  }else changeCity(newCity(draftLand));
  if(width>740){zoomBy(.58);visit(0,0)}
  draftLand=null;return true
 }
 return false
}
