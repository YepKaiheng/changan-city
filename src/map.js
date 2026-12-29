const canvas=$('#map'),view=canvas.getContext('2d',{alpha:false});
let width,height,scale=1,originX,originY,zoom=1,camX=0,camY=0;
let terrain,scenery=[],worldSeason=-1,boat,elapsed=0,fx=[],hover=null,mode=null,relocate=null,focus=null;
const tile=(x,y)=>[(x-y)*36,(x+y)*18];
function grid(x,y){return [Math.floor(y/36+x/72+.5),Math.floor(y/36-x/72+.5)]}
function worldPos(px,py){return [(px-originX)/scale,(py-originY)/scale]}
function screen(x,y){const [u,v]=tile(x,y);return [u*scale+originX,v*scale+originY]}
function position(){
 let a=camY/36+camX/72,b=camY/36-camX/72;
 [camX,camY]=tile(clamp(a,LOW-.6,HIGH+.6),clamp(b,LOW-.6,HIGH+.6));
 originX=round(width*.5-camX*scale);originY=round(height*(width<700?.47:.488)-camY*scale)
}
function resize(){
 width=innerWidth;height=innerHeight;
 if(canvas.width!==width)canvas.width=width;
 if(canvas.height!==height)canvas.height=height;
 view.imageSmoothingEnabled=false;
 projection();
}
function projection(){
 scale=Math.max(.36,width/4900,height/2950,Math.min(5,Math.max(height<=570?.85:1.16,Math.min(width/790,height/438))*zoom));
 position();
}
function zoomBy(f,x=width/2,y=height*.488){
 const [a,b]=worldPos(x,y);
 zoom=f?clamp(zoom*f,.19,2.6):1;
 if(!f){stopFollowing();camX=camY=0}
 projection();
 if(f){const [u,v]=worldPos(x,y);camX+=a-u;camY+=b-v;position()}
 hover=null;hideTip();
}
function bridge(front,far=false,skin=0){
 const mat=skin%6,deck=pavingColors[mat],railColor=['#df4425','#3d6370','#e8ceb8','#d6372e','#98532e','#498472'][mat];
 return sprite(100,80,50,53,()=>{
  function p(i,j){return iso(i,j,2+8*Math.sin((far?18-i:i+18)/36*PI/2))}
  let y=front?13:-13;
  if(!front){
   block(0,0,18,14,0,5,'#e4ad6d','#94452e','#5f352f');
   for(let i=-18;i<18;i+=3){
    poly([p(i,-13),p(i,13),p(i+3,13),p(i+3,-13)],mat?pick([deck[3],deck[4]]):pick(['#cb8348','#e79e5a','#f2ba6e']));
    edge(p(i,-13),p(i,13),mat?deck[2]:'#a95331')
   }
   tracePattern(Math.floor(skin/6),...p(0,0))
  }
  for(let i=-18;i<18;i++){
   let [x,v]=p(i,y);
   if(front){rect(x,v,2,6,'#81352a');rect(x,v,2,2,'#fa993c')}
   for(let h of [3,7]){rect(x,v-h,2,2,mat?deck[0]:'#a12c23');dot(x,v-h-1,mat?deck[1]:'#fd8440')}
   if((i+18)%9===0){rect(x-1,v-9,3,11,'#842127');rect(x-1,v-10,2,10,railColor);rect(x-1,v-11,3,2,'#ffca42');dot(x,v-12,'#ffef9f')}
  }
 });
}
function makeBoat(){
 return sprite(90,65,45,46,()=>{
  for(let i=0;i<4;i++)oval(0,2,26-i*2,5-i,'#27787555');
  poly([[-26,8],[-1,-10],[24,-11],[13,3],[-13,14],[-22,13]],'#753922');
  poly([[-26,7],[-2,-10],[24,-12],[4,2],[-16,11]],'#dfa355');
  block(0,0,5,9,3,7,...wood);
  for(let i=-6;i<=6;i++){
   let z=10+Math.sqrt(40-i*i);
   edge(iso(i,-11,z),iso(i,10,z),i%3?'#ffc665':'#c37a36',2)
  }
  line(-25,7,-20,10,'#ffb55a',2);line(9,-3,25,0,'#805339');lamp(-13,-6,.65)
 })
}
function lanternPost(){
 return sprite(28,44,14,39,()=>{
  oval(2,0,6,2,'#633a2044');
  rect(-1,-25,3,25,'#4e3025');rect(-1,-24,1,24,'#c0642b');
  rect(-2,-4,5,5,'#786050');rect(-2,-5,4,4,'#c7ae83');
  rect(-2,-23,10,2,'#652e1c');line(0,-17,5,-22,'#864424',2);
  rect(-2,-23,11,1,'#e59236');
  lamp(7,-20,1.3);rect(-2,-28,5,4,'#7f361b');rect(-1,-28,2,3,'#ec9529');
  dot(0,-29,'#ffe776')
 })
}
let pole;
let walkerHits=[];
function personAt(x,y){
 if(mode||prefs.grid||scale<.8)return null;
 const hit=walkerHits.findLast(p=>Math.abs(x-p.x)<Math.max(6,(p.worker?13:5)*scale)&&y>p.y-19*scale&&y<p.y);
 return hit?resident(hit.id):null
}
function groundChanged(){
 mapCache='';atlasDirty=true;walkerHits=[];
 const h=register.inside.find(h=>h[4]===city.month&&h[3]<city.month);
 if(h&&lastArrival!==city.life.seed+'-'+h[0]){
  lastArrival=city.life.seed+'-'+h[0];
  const b=register.homes.get(h[2]).b;
  burst(b.x,b.y,resident(personId(h)).name+(h[1]>1?'一家':'')+'入住','#fff3aa')
 }
}
function highlight(x,y,fill,border,thick=1.5){
 let [u,v]=screen(x,y);
 view.beginPath();view.moveTo(u-36*scale,v);view.lineTo(u,v-18*scale);view.lineTo(u+36*scale,v);view.lineTo(u,v+18*scale);view.closePath();
 if(fill){view.fillStyle=fill;view.fill()}view.strokeStyle=border;view.lineWidth=thick;view.stroke()
}
function burst(x,y,text,color='#ffdf65'){
 fx.push({x,y,text,color,start:performance.now()})
}
function draw(now){
 const hour=townHour();
 if(lifeMap?.day!==townDay())syncRoutines();
 updateClock(hour);
 if(watchOrder)followOrder();
 if(following)updateFollow(hour);
 view.fillStyle='#9bbd5e';view.fillRect(0,0,width,height);
 const paint=(s,x,y,flip=false)=>{
  const X=round(originX+(x-s.ax)*scale),Y=round(originY+(y-s.ay)*scale);
  if(flip){view.save();view.translate(round(originX+x*scale),0);view.scale(-1,1);view.drawImage(s,round(-s.ax*scale),Y,round(s.width*scale),round(s.height*scale));view.restore()}
  else view.drawImage(s,X,Y,round(s.width*scale),round(s.height*scale))
 };
 drawGround();
 let xmin=-originX/scale-100,xmax=xmin+width/scale+200,ymin=-originY/scale-65,ymax=ymin+height/scale+210;
 const visible=(u,v)=>u>xmin&&u<xmax&&v>ymin&&v<ymax;
 let hs=hover&&inTown(...hover),bad=hs&&mode?aimProblem(mode,...hover,relocate):'';
 if(harvestMode)for(const [x,y,px,py] of visibleGrid){
  if(visible(px,py)&&harvestable(harvestMode,x,y))highlight(x,y,'#ffe27344','#fffba0',2)
 }
 if(prefs.grid||mode){
  for(let [x,y,px,py] of visibleGrid)if(visible(px,py)){
   let good=mode==='road'&&painting?kind(x,y)==='road':mode&&!scenic(mode)&&mode!=='remove'&&!at(x,y)&&linked(mode,x,y)&&!problem(mode,x,y,relocate);
   highlight(x,y,good?'#f7ffae4f':null,good?'#fffee6dc':'#62492740',good?1.7:1);
   if(good&&mode!=='road'&&(!hs||x!==hover[0]||y!==hover[1])){
    let [u,v]=screen(x,y);
    view.fillStyle='#387453aa';view.fillRect(u-5,v-1,11,3);view.fillRect(u-1,v-5,3,11)
   }
  }
 }
 if(hs&&mode)highlight(...hover,bad?'#ec301580':'#a9ff8566',bad?'#ff7850':'#fffee3',2.4);
 const radius=mode==='clinic'||mode==='watch'?3:mode==='bath'||mode==='fire'?2:0;
 const coverage=hs&&!bad&&radius?serviceRange(...hover,radius):null;
 if(coverage){
  for(let i=-radius;i<=radius;i++)for(let j=-radius;j<=radius;j++){
   let x=hover[0]+i,y=hover[1]+j;
   if(inTown(x,y))highlight(x,y,'#2160bf39','#d5fdff9e',1)
  }
 }
 const queue=scenery.filter(o=>visible(o.x,o.y));
 gatherResidents(queue,visible,hour);
 gatherBuilders(queue,visible);
 if(city.land)inlandBoats(queue,visible);
 else for(let strip of canals)for(let j=0;j<18;j++){
  const y=61-((elapsed*.24+63+j*6.7)%120),x=strip+.56;
  if(!at(strip,round(y))&&!at(strip+1,round(y))&&visible(...tile(x,y))){
   let [u,v]=tile(x,y);queue.push({x:u,y:v+sin(elapsed*2),s:boat,d:v-8})
  }
 }
 if(!city.land)for(let strip of canals)for(let i=0;i<650;i++){
  let [u,v]=tile(strip-.2+i*491%151/100,-61+i*.193);
  if(!visible(u,v))continue;
  view.fillStyle='#c0ffecbb';view.fillRect(originX+(u+sin(i+elapsed)*4)*scale,originY+v*scale,(4+4*sin(2*elapsed+i))*scale,scale)
 }
 queue.sort((a,b)=>a.d-b.d);
 walkerHits=[];
 let hoverKey=hs?key(...hover):null;
 for(let o of queue){
  const hovering=hs&&o.b&&(o.b.t==='hall'?kind(...hover)==='hall':hoverKey===key(o.b.x,o.b.y));
  if(o.person){
   walkerHits.push({x:originX+o.x*scale,y:originY+o.y*scale,id:o.person,worker:o.worker});
   view.beginPath();view.ellipse(originX+o.x*scale,originY+o.y*scale,6*scale,2.6*scale,0,0,Math.PI*2);view.fillStyle='#50302459';view.fill()
  }
  if(o.tag==='wall'&&o.d>0&&(mode||hs&&Math.abs(tile(...hover)[0]-o.x)<55&&Math.abs(tile(...hover)[1]-o.y)<80))view.globalAlpha=.3;
  if(harvestMode&&(o.tag==='mountain'||o.tag==='tree'))view.globalAlpha=.6;
  if(mode&&o.tag&&o.tag!=='wall')view.globalAlpha=hover&&Math.abs(o.x-tile(...hover)[0])<35&&Math.abs(o.y-tile(...hover)[1])<35?.12:.35;
  if(relocate===o.b&&relocate)view.globalAlpha=.35;
  if(o.fade){view.globalAlpha=Math.min(view.globalAlpha,.22);o.fade=false}
  if(hovering&&!mode)view.filter='brightness(1.15)';
  paint(o.s,o.x,o.y,o.flip);
  if(o.together){
   const u=round(originX+o.x*scale),v=round(originY+(o.y-32)*scale+sin(elapsed*3)*2),pixel=Math.max(1,round(scale));
   view.fillStyle='#ff5374';
   for(const [l,r,j] of [[-2,2,0],[1,2,0],[-3,7,1],[-3,7,2],[-2,5,3],[-1,3,4],[0,1,5]])view.fillRect(u+l*pixel,v+j*pixel,r*pixel,pixel)
  }
  view.globalAlpha=1;if(hovering&&!mode)view.filter='none'
 }
 if(!mode&&hs&&!at(...hover))highlight(...hover,'#ffffbb2b','#fffee1ae',1.8);
 lightTown(queue,hour);
 if(following){
  const actor=queue.find(o=>o.watch);
  if(actor){
   paint(actor.s,actor.x,actor.y,actor.flip);
   const i=walkerHits.findIndex(a=>a.id===following);
   if(i>=0)walkerHits.push(...walkerHits.splice(i,1))
  }
  followMark()
 }
 drawOrders();drawAtlas();markers();drawViewMark(now);showTeachingPlot(now);
 if(markedHouse&&now<markedHouse.until&&!mode){
  const {x,y}=markedHouse,[u,v]=screen(x,y);
  highlight(x,y,'#ffda5738','#fff784',3);
  const y0=round(v-68*scale+sin(now/200)*5);
  view.fillStyle='#682428';view.fillRect(u-22,y0-20,44,23);
  view.fillStyle='#ffe27b';view.font='16px Town,sans-serif';view.textAlign='center';view.fillText('住处',u,y0-3);
  for(let i=0;i<5;i++)view.fillRect(u-10+2*i,y0+3+2*i,20-4*i,2)
 }
 if(coverage){
  for(let {b,added} of coverage){
   const [u,v]=screen(b.x,b.y);
   view.fillStyle='#212238';view.fillRect(u-11,v-11,23,22);
   view.fillStyle=added?'#94ff8c':'#f5cb70';view.font='16px Town,sans-serif';view.textAlign='center';view.fillText(added?'+':'已',u,v+5)
  }
  const [u,v]=screen(...hover);
  const x=clamp(round(u),108,width-108),y=clamp(round(v-64*scale),100,height-100);
  view.fillStyle='#172c3c';view.fillRect(x-98,y-16,196,29);view.fillStyle='#ffde81';view.font='16px Town,sans-serif';view.textAlign='center';
  view.fillText(linked(mode,...hover)?'覆盖 '+coverage.length+' 户 · 新增 '+coverage.filter(a=>a.added).length+' 户':'通路后才可提供服务',x,y+4)
 }
 for(let {b} of queue){
  if(!b||b.t==='hall')continue;
  const k=key(b.x,b.y);
  if(!stats.live.has(k)){
   let [u,v]=screen(b.x,b.y);v-=30*scale;
   view.beginPath();view.arc(u,v,10,0,PI*2);view.fillStyle='#bc4225';view.fill();
   view.font='bold 14px sans-serif';view.fillStyle='white';view.textAlign='center';view.fillText('!',u,v+5);
   continue
  }
  if(!stats.idle.has(k)&&!b.closed)continue;
  let [u,v]=screen(b.x,b.y);v-=31*scale;
  view.fillStyle='#341e18';view.fillRect(u-18,v-10,36,19);
  view.fillStyle=b.closed?'#dbd6c4':'#ffbf42';view.font='12px Town,sans-serif';view.textAlign='center';view.fillText(b.closed?'停工':'缺工',u,v+4)
 }
 if(mode&&hs&&!bad&&mode!=='remove'){
  view.globalAlpha=.82;
  const pos=tile(...hover);
  if(mode==='road'){
   if(river(...hover)){
    if(city.land)paint(bridgeDeck(city.paving,roadMask(...hover)),...pos);
    else for(let front of [false,true])paint(roadBridge(city.paving,river(hover[0]-1,hover[1]),front),...pos)
   }else paint(roadSprite(city.paving,roadMask(...hover)),...pos)
  }else paint(styled(mode,relocate?relocate.skin||0:city.brush),...pos);
  view.globalAlpha=1
 }
 if(season()!==1){
  view.fillStyle=['#ffd3c5','#ffffff','#ffbf4a','#ffffff'][season()];
  for(let i=0;i<(season()===3?110:36);i++){
   const x=(i*411+elapsed*(10+i%6)+sin(i+elapsed)*11)%width,y=(i*269+elapsed*(13+i%8))%height;
   view.fillRect(x,y,1.8*scale,scale)
  }
 }
 fx=fx.filter(e=>now-e.start<1400);
 for(let e of fx){
  let [u,v]=screen(e.x,e.y),t=(now-e.start)/1400;v-=scale*(24+t*29);
  view.globalAlpha=Math.min(1,3-3*t);view.font='bold 19px "Microsoft YaHei"';view.textAlign='center';view.strokeStyle='#432315';view.lineWidth=4;view.lineJoin='round';
  view.strokeText(e.text,u,v);view.fillStyle=e.color;view.fillText(e.text,u,v);view.globalAlpha=1
 }
}
