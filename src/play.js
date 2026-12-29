let gesture=null,pointers=new Map(),pinch=0;
function selectAt(px,py){
 visibleWorld();
 let [u,v]=worldPos(px,py),square=grid(u,v);
 if(harvestMode||prefs.grid||mode&&mode!=='remove'||orderHere(...square))return square;
 const work=hitOrder(px,py);if(work)return [work.x,work.y];
 const [cx,cy]=tile(...square),target=at(...square);
 // Keep the footprint of a building selectable even behind a taller neighbour.
 if(target&&target.t!=='road'&&Math.abs(cx-u)+2*Math.abs(cy-v)<23)return square;
 let objects=scenery.filter(o=>o.b&&u>=o.x-o.s.ax&&u<o.x+o.s.width-o.s.ax&&v>=o.y-o.s.ay&&v<o.y+o.s.height-o.s.ay).sort((a,b)=>b.d-a.d);
 for(let o of objects){
  if(!o.s.mask)o.s.mask=o.s.getContext('2d').getImageData(0,0,o.s.width,o.s.height).data;
  let idx=Math.floor(u-o.x+o.s.ax)+Math.floor(v-o.y+o.s.ay)*o.s.width;
  if(o.s.mask[idx*4+3]>100)return [o.b.x,o.b.y]
 }
 return square
}
function place(x,y){
 if(harvestMode){gatherAt(harvestMode,x,y);return}
 const site=orderHere(x,y);
 if(site&&!relocate&&mode!=='road'){choose(null);openSite(site);return}
 if(!mode){
  focus=at(x,y);
  if(focus)show('building');
  else if(!inTown(x,y))toast('请在城墙内营建');
  else if(river(x,y))openRoad();
  else if(landAt(x,y)===PEAK){workPlot=[x,y];show('workPlot')}
  else openPicker(-1,[x,y]);
  return
 }
 const bad=aimProblem(mode,x,y,relocate);
 if(bad){toast(bad,'warn');return}
 if(mode==='road'&&painting){
  if(resurface(x,y)){finish();burst(x,y,'换装完成')}else toast('此处已是'+roadName(city.paving));
  return
 }
 if(mode==='remove'){focus=at(x,y);show('demolish');return}
 const paid=relocate?0:fee(mode,x,y);
 if(!relocate&&mode!=='road'){
  const j=commission(mode,x,y);
  if(j)announceSite(j);
  return
 }
 if(relocate)delete city.cells[key(relocate.x,relocate.y)];
 const b=mode==='road'?newRoad(x,y):seedCell(mode,x,y,relocate?.lv||1);
 if(relocate)moveHousehold(relocate,b);
 if(hasSkin(mode)){b.skin=relocate?relocate.skin||0:city.brush;b.closed=!!relocate?.closed}
 city.cells[key(x,y)]=b;city.coin-=paid;
 const wasMove=!!relocate;
 if(wasMove)choose(null);
 finish();if(!wasMove)afterConstruction(b);burst(x,y,paid?'−'+paid+' 文':'迁移完成');
 if(!stats.live.has(key(x,y)))toast('这里尚未通路，用道路连接到官署。','warn')
}
function pave(to){
 const g=gesture;
 if(!g||!g.last)return;
 let [x,y]=g.last,[X,Y]=to,changed=false;
 function put(){
  if(painting){if(resurface(x,y))changed=true;return}
  if(kind(x,y)==='road')return;
  const bad=problem('road',x,y);
  if(bad){if(!g.warn){toast(bad,'warn');g.warn=true}return}
  city.coin-=fee('road',x,y);city.cells[key(x,y)]=newRoad(x,y);(g.added??=[]).push(at(x,y));changed=true
 }
 put();
 for(let i=0;(x!==X||y!==Y)&&i<270;i++){
  if(Math.abs(x-X)>=Math.abs(y-Y))x+=Math.sign(X-x);else y+=Math.sign(Y-y);
  put()
 }
 g.last=to;
 if(changed){finish();if(learning()&&city.tutor.step===1)for(const b of g.added||[])if(stats.live.has(key(b.x,b.y))){nextLesson(1);break}}
}
const dist=()=>{let [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)};
canvas.addEventListener('pointerdown',e=>{
 if(menu)return;
 e.preventDefault();hideTip();canvas.setPointerCapture(e.pointerId);
 let x=e.clientX,y=e.clientY;
 pointers.set(e.pointerId,{x,y});
 if(pointers.size>=2){pinch=dist();gesture=null;canvas.classList.remove('moving');return}
 hover=selectAt(x,y);
 gesture={x,y,camX,camY,moved:false,button:e.button,road:mode==='road'&&e.button===0,last:hover,person:personAt(x,y)?.id};
});
canvas.addEventListener('pointermove',e=>{
 if(menu)return;
 const x=e.clientX,y=e.clientY;
 if(pointers.has(e.pointerId))pointers.set(e.pointerId,{x,y});
 if(pointers.size>=2){
  let [a,b]=pointers.values(),d=dist();if(pinch>0&&d>0)zoomBy(d/pinch,(a.x+b.x)/2,(a.y+b.y)/2);pinch=d;return
 }
 const g=gesture;
 if(g){
  let dx=x-g.x,dy=y-g.y;
  if(Math.hypot(dx,dy)>5)g.moved=true;
  if(g.moved){
   if(g.road){hover=selectAt(x,y);if(key(...g.last)!==key(...hover))pave(hover)}
   else {stopFollowing();canvas.classList.add('moving');camX=g.camX-dx/scale;camY=g.camY-dy/scale;position();hover=null}
   return
  }
 }
 hover=selectAt(x,y);
 if(e.pointerType==='touch')return;
 if(harvestMode){
  const why=harvestProblem(harvestMode,...hover);
  tip(why||harvestHint(harvestMode),x,y);return
 }
 const p=personAt(x,y);
 if(p){
  hover=null;canvas.style.cursor='pointer';const a=lifeMap.people.get(p.id);tip('<b>'+p.name+' · '+(taskOf(p.id)?jobRole(taskOf(p.id)):a.role)+'</b>'+currentStop(a).text+'　点击拜访',x,y);return
 }
 const [i,j]=hover,b=at(i,j),site=orderHere(i,j);
 if(site&&!mode){tip('<b>'+jobName(site)+' · '+completion(site)+'%</b>'+jobState(site)+'　点击查看工单',x,y);canvas.style.cursor='pointer';return}
 if(!mode&&b){
  const r=stats.yields[key(i,j)],active=[];
  for(const [id,group] of stats.views.sets)if(group.includes(b))active.push(wonders[id][0]);
  const extra=active.length?'<small>胜景 · '+active.join('、')+'</small>':'';
  if(b.t==='road'){
   tip('<b>'+roadName(b.skin||0)+'</b>'+(stats.live.has(key(i,j))?'点击免费换装':'尚未连通官署')+extra,x,y);
   canvas.style.cursor='pointer';return
  }
  tip('<b>'+label(b.t)+'</b>'+(!stats.live.has(key(i,j))?'<span class="bad">未通路 · 暂停运作</span>':b.closed?'已停工':stats.idle.has(key(i,j))?'缺少人手，去工坊调整分工':r?.detail||r?.bonus||'点击查看详情')+extra,x,y);
  canvas.style.cursor='pointer'
 }else{
  canvas.style.cursor='';hideTip();
  if(!mode&&inTown(i,j)){
   const v=landAt(i,j);
   if(v||riverbank(i,j))tip('<b>'+plotName(i,j)+'</b>'+(riverbank(i,j)&&bankName(i,j)==='湖岸'?landInfo[LAKE]:landInfo[v]),x,y)
  }
  if(mode&&inTown(i,j)){
   const error=aimProblem(mode,i,j,relocate);
   if(error)tip('<span class="bad">'+error+'</span>',x,y);
   else if(mode==='remove')tip('拆除'+label(b.t)+' · 返还 '+refund(b)+' 文',x,y);
   else if(mode==='road'&&painting)tip(roadName(b.skin||0)+' → '+roadName(city.paving),x,y);
   else if(!relocate&&mode!=='road'&&width>714)tip('<b>'+label(mode)+' · '+fee(mode,i,j)+' 文</b>'+plotForecast(mode,i,j),x,y);
   else if(!linked(mode,i,j))tip('尚未通路',x,y)
  }
 }
});
canvas.addEventListener('pointerup',e=>{
 const g=gesture;gesture=null;pointers.delete(e.pointerId);canvas.classList.remove('moving');
 if(!g||menu)return;
 if(!g.moved){
  if(g.button===2)choose(null);
  else if(g.button===0&&g.person&&!mode&&!harvestMode)showPerson(g.person);
  else if(g.button===0)place(...selectAt(e.clientX,e.clientY))
 }else if(g.road){
  gesture=g;pave(selectAt(e.clientX,e.clientY));gesture=null
 }
 hover=null;hideTip();
});
canvas.addEventListener('pointercancel',e=>{gesture=null;pointers.delete(e.pointerId);canvas.classList.remove('moving')});
canvas.addEventListener('pointerleave',()=>{hover=null;hideTip()});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('wheel',e=>{e.preventDefault();if(!menu)zoomBy(e.deltaY<0?1.12:1/1.12,e.clientX,e.clientY)},{passive:false});
$('#dock').addEventListener('pointerover',e=>{
 if(e.pointerType==='touch')return;
 let b=e.target.closest('[data-tool]');if(!b){hideTip();return}
 let t=b.dataset.tool,r=b.getBoundingClientRect();
 tip('<b>'+label(t)+'</b>'+data[t][4]+(locked(t)?'<small>'+lockText(t)+'</small>':''),r.left+r.width/2,r.top,true)
});
$('#dock').addEventListener('pointerleave',hideTip);
document.addEventListener('click',e=>{
 if(prefs.sound&&song.paused)syncSound();
 if(e.target===$('#veil')){closeMenu();return}
 const b=e.target.closest('button');
 if(!b||b.disabled||menu&&!b.closest('#modal'))return;
 const {tool,do:a,speed:n}=b.dataset;
 if(tool==='road')openRoad();else if(tool)choose(tool);
 if(n!==undefined)setSpeed(n==='4'&&speed===4?8:+n);
 if(a)action(a);
 if(e.detail&&document.activeElement===b)b.blur();
});
window.addEventListener('keydown',e=>{
 if(e.isComposing||e.metaKey||e.ctrlKey||e.altKey)return;
 if(menu==='catalogue'&&navigatePlans(e))return;
 if(e.repeat)return;
 if(e.key==='Escape'){if(menu)closeMenu();else choose(null);return}
 if(menu)return;
 if(e.code==='KeyR'){openRoad();return}
 if(e.key==='b'||e.key==='B'||e.key==='/'){
  e.preventDefault();openPicker();if(e.key==='/')$('#findBuilding').focus();return
 }
 if(e.code==='Space'){e.preventDefault();setSpeed(speed?0:1)}
 if(['1','2','4','8'].includes(e.key))setSpeed(+e.key);
 if(e.key==='g'||e.key==='G'){prefs.grid=!prefs.grid;save()}
 if(e.key==='+'||e.key==='=')zoomBy(1.19);
 if(e.key==='-')zoomBy(.84);
 if(e.key==='Home')zoomBy(0)
});
window.addEventListener('resize',()=>{
 if((innerWidth<715&&width>=715)||(innerHeight<570&&height>=570))$('#mission').classList.add('folded');
 resize();dock();draw(performance.now())
});
window.addEventListener('pagehide',save);
window.addEventListener('beforeunload',e=>{
 save();
 if(!writable){e.preventDefault();e.returnValue=true}
});
document.addEventListener('visibilitychange',()=>{save();syncSound();last=performance.now()});
function boot(){
 iconsInit();resize();rebuild();initUI();
 if(width<715||height<570)$('#mission').classList.add('folded');
 if(city.tutor&&!city.tutor.seen)show('welcome');
 else if(!city.land&&!prefs.landNotice){prefs.landNotice=true;toast('已保留旧城河道 · 点设置里的「山河种子」体验新地形')}
 save();if(!writable)toast('当前浏览器无法自动保存，可在设置中导出存档。','warn');
}
let last=performance.now(),repaint=0;
function frame(now){
 const dt=clamp((now-last)/1000,0,.25);last=now;
 if(!document.hidden&&!menu&&speed){
  elapsed+=dt*Math.sqrt(speed);
  tickCity(dt,speed);
 }
 if(!document.hidden&&now-repaint>=1000/65){
  $('#sun circle').style.strokeDasharray=(city.part/DURATION*100)+' 100';
  draw(now);repaint=now
 }
 requestAnimationFrame(frame);
}
boot();last=performance.now();requestAnimationFrame(frame);
