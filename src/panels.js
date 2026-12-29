function tradePanel(){
 const o=silkOrder();
 return '<h3>丝路货单 · 本季</h3>'+group(row('绢帛 '+o.silk+' 匹 / 瓷器 '+o.china+' 件',val('coin',num(o.price))),row('现有库存',city.stock[2]+' 匹 / '+city.stock[3]+' 件'))+
 actions(button('silk',o.reason||'交付丝路货单','',!!o.reason),button('industry','工坊','light'))+
 '<p>用道路接通开远门，雇人经营驿站。每季可各交付一单货物和一单粮食。</p>'
}
function stylePanel(single){
 const type=single?focus.t:(mode&&hasSkin(mode)?mode:'home'),sel=single?focus.skin||0:city.brush;
 return '<p>'+(single?'选择这座'+label(type)+'的皮肤，免费即时更换。':'选择新建筑的默认皮肤。已建建筑可点击后单独换装。')+'</p><div class="styles">'+
 skins.map((k,i)=>'<button data-do="'+(single?'repaint':'brush')+i+'" class="look '+(sel===i?'chosen':'')+'"><img src="'+paintChoice(type,i)+'" alt=""><span>'+(sel===i?'◆ ':'')+k+'</span></button>').join('')+
 '</div><p>皮肤只改变外观，不改变产量、加成或造价。</p>'
}
function panelAction(a){
 if(a.startsWith('jump')){toGate(+a.slice(-1));return true}
 if(a==='centerMap'){closeMenu();zoomBy(0);return true}
 if(['hoard','keepSilk','keepRetail'].includes(a)||a.startsWith('priority')){
  if(a==='hoard')city.keepRetail=city.hoard=!(city.hoard&&city.keepRetail);
  else if(a==='keepSilk')city.hoard=!city.hoard;
  else if(a==='keepRetail')city.keepRetail=!city.keepRetail;
  else city.priority=+a.slice(-1);
  stats=calculate();settleHousing();refresh();save();show('industry');return true
 }
 if(a==='silk'){
  let o=silkOrder();
  if(!o.reason){
   city.stock[2]-=o.silk;city.stock[3]-=o.china;city.coin+=o.price;city.silkOrders++;city.lastSilk=Math.floor(city.month/3);
   log('丝路货单已交付，收入 '+o.price+' 文。');stats=calculate();refresh();save();show('trade');toast('西域商客付了 '+o.price+' 文')
  }
  return true
 }
 if(a==='pauseShop'){focus.closed=!focus.closed;stats=calculate();settleHousing();refresh();save();show('building');return true}
 if(a.startsWith('brush')||a.startsWith('repaint')){
  const p=+a.slice(-1);
  if(a.startsWith('brush'))city.brush=p;
  else if(focus.t==='hall'){for(let b of Object.values(city.cells))if(b.t==='hall')b.skin=p}
  else focus.skin=p;
  closeMenu();rebuild();dock();save();toast((a.startsWith('brush')?'新建筑皮肤 · ':'换装完成 · ')+skins[p]);return true
 }
 return false
}
function tabBar(){
 $('#tabs').innerHTML=categories.map(([name,items],i)=>'<button data-do="cat'+i+'" aria-haspopup="dialog" class="'+(items.includes(mode)?'selected':'')+'">'+name+'<i class="openMark"></i></button>').join('')+
 '<button data-do="catalogue" class="catalogueBtn" aria-haspopup="dialog" title="浏览全部建筑 (B)">图鉴</button><button data-do="styles"><i class="swatch" style="background:'+['#8098aa','#e74730','#57c5a0','#ffb232','#e399be','#347862'][city.brush]+'"></i>皮肤</button><button data-do="gates">舆图</button><button data-do="views" class="'+(city.unreadViews?'fresh':'')+'" title="已发现 '+city.found.length+' / '+wonders.length+' 处胜景">胜景</button>'
}
function workplace(b,r){
 if(b.t==='road')return actions(button('changeRoad','更换路面 · '+roadName(b.skin||0)));
 const shift=city.sites.find(j=>j.mill===doorOf(b));
 let txt=r?.detail?'<p class="good">'+r.detail+'</p>':'';
 if(shift)txt+=actions(button('siteNo'+doorOf(shift),'本批工单 · '+jobState(shift),'light'));
 if(jobs[b.t]){
  const idle=stats.idle.has(key(b.x,b.y));
  txt+=row('用工 '+jobs[b.t][1]+' 人 · '+sectors[jobs[b.t][0]],b.closed?'手动停工':idle?'缺少劳力':r?'正常运作':'等候通路',r?'good':'bad');
  txt+=actions(button('pauseShop',b.closed?'复工':'停工','light'),button('industry','调配劳力'))
 }
 const crew=stats.services.posts.get(key(b.x,b.y));
 if(crew)txt+=row('坊务 · '+serviceJobs[b.t][0],crew+' 人当值');
 if(hasSkin(b.t)){
  const canRepeat=b.t!=='hall'&&b.t!=='grand'&&!locked(b.t);
  txt+=actions(button('skinOne','更换皮肤 · '+skins[b.skin||0],'light'),canRepeat?button('copyPlan','照样再建'):'')
 }
 return txt
}
// 按钮图标用 12 × 12 方格绘制，边缘不做平滑。
function pixelIcon(id){
 const symbols={
  guide:['..########..','.##......##.','##..####..##','#..##..##..#','#......##..#','#.....##...#','#....##....#','#....##....#','#..........#','##...##...##','.##......##.','..########..'],
  center:['.....##.....','....####....','...##..##...','..##....##..','.##......##.','##........##','..##....##..','..##.##.##..','..##.##.##..','..########..'],
  close:['#.......#','##.....##','.##...##.','..##.##..','...###...','..##.##..','.##...##.','##.....##','#.......#'],
  fold:['....##....','...####...','..##..##..','.##....##.','##......##'],
  settings:['....####....','.#..####..#.','###########.','.###....###.','###..##..###','###.####.###','###.####.###','###..##..###','.###....###.','.###########','.#..####..#.','....####....'],
  less:['##########','##########'],plus:['....##....','....##....','....##....','....##....','##########','##########','....##....','....##....','....##....','....##....'],
  mute:['....##......','...###......','..####..#..#','######...##.','######...##.','..####..#..#','...###......','....##......'],
  music:['.......####','...########','...##....##','...##....##','...##....##','...##....##','...##..####','.####.#####','#####..###.','.###.......'],
  pause:['###...###','###...###','###...###','###...###','###...###','###...###','###...###','###...###'],
  run:['##......','####....','######..','########','######..','####....','##......'],
  fast:['#.....#....','###...###..','#####.#####','###...###..','#.....#....'],
  fastest:['#...#...#..','##..##..##.','###.###.###','##..##..##.','#...#...#..']
 };
 const lines=symbols[id],w=lines[0].length,h=lines.length;
 let d='';lines.forEach((line,y)=>[...line].forEach((s,x)=>{if(s==='#')d+='M'+x+' '+y+'h1v1h-1z'}));
 return '<svg viewBox="0 0 '+w+' '+h+'" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true"><path d="'+d+'"/></svg>'
}
