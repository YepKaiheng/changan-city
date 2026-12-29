const walls=new Map();
function rampart(right,style){
 const id=right+':'+style;if(walls.has(id))return walls.get(id);
 const wall=sprite(160,200,80,160,()=>{
  if(right)C.scale(-1,1);
  const over=style==='gate'||style==='corner',pavilion=over||style==='turret';
  const w=over?17:13,d=18,h=46;
  block(0,0,w,d,0,h,'#c1b796','#958572','#605952');
  for(let y=0;y<h;y+=4){
   for(let i=0;i<36;i++){
    const [x1,y1]=iso(w,i-18,y),[x2,y2]=iso(i-18,d,y);
    let gap=(i+y%8)%9===0;
    rect(x1,y1-3,1,3,gap?'#625957':['#827a71','#948676','#796f66'][((y/4)+Math.floor((i+y%8)/9))%3]);
    if(i>=18-w&&i<=18+w)rect(x2,y2-3,1,3,gap?'#93846f':['#b5a58b','#c0ad92','#a99b84'][((y/4)+Math.floor((i+y%8)/9))%3])
   }
  }
  for(let y of [0,5,37,42]){
   edge(iso(w,-d,y+3),iso(w,d,y+3),'#564f4b',3);
   edge(iso(w,-d,y+3),iso(w,d,y+3),'#b5a68e');
   edge(iso(w,-d,y+2),iso(w,d,y+2),'#94816b')
  }
  block(0,0,w,d,h,2,'#d6bea1','#7c685a','#544c49');
  for(let i=-18;i<18;i+=6){
   edge(iso(-w,i,h+2),iso(w,i,h+2),'#a4917c');
   for(let side of [-1,1]){
    block(side*(w-2),i+3,2,3,h+1,4,...slate);
    if(i%12===0)block(side*(w-2),i+3,2,3,h+4,5,...stone)
   }
  }
  if(style==='gate'||style==='water'){
   let z=style==='gate'?21:12;
   for(let i=-13;i<=13;i++){
    let [x,y]=iso(w+1,i,0),top=z+Math.sqrt(169-i*i);
    rect(x,y-top,1,top+1,'#d9c396');
    if(Math.abs(i)<=10)rect(x,y-top+4,1,top-3,ink);
    if(style==='water'&&Math.abs(i)<10&&i%4===0)rect(x,y-top+4,1,top-3,'#804638')
   }
   if(style==='gate'){
    for(let v of [-14,14])lamp(...iso(w+3,v,32),1.5);
    let [px,py]=iso(w,0,38);rect(px-7,py-4,15,7,'#7f2d1e');rect(px-6,py-3,13,5,'#c08832');rect(px-4,py-2,9,3,'#ffdf80')
   }
  }
  if(pavilion){
   const a=over?16:11;
   block(0,0,a+2,a+2,h+2,6,...red);
   facade(0,0,h+8,a,a,17,'red',over?5:3);roof(0,0,h+26,a+7,a+6,16,'sea',.5,true);
   if(over){
    facade(0,0,h+35,11,11,13,'red',3);roof(0,0,h+49,18,17,18,'blue',.56,true)
   }
   for(let j of [-1,1]){let [x,y]=iso(j*(a+1),-j*(a+1),h+5);flag(x,y,'#d4351c',38)}
  }
 },732);
 walls.set(id,wall);return wall
}
function fortType(i,j){
 const end=v=>v===LOW-1||v===HIGH+1;
 if(i<LOW-1||i>HIGH+1||j<LOW-1||j>HIGH+1||!end(i)&&!end(j))return null;
 const right=end(j),u=right?i:j;
 let t=end(i)&&end(j)?'corner':u===1?'gate':river(i,j)?'water':(u-1)%6===0?'turret':'wall';
 return rampart(right,t)
}
const atlas=$('#atlas'),atlasPen=atlas.getContext('2d');
let mapCache='',atlasDirty=true;
const survey=surface(520,270),pen=survey.getContext('2d');
atlas.width=520;atlas.height=270;
function drawSurvey(){
 if(!atlasDirty)return;
 pen.fillStyle='#254b49';pen.fillRect(0,0,520,270);
 const dotAt=(x,y,c,r=2)=>{pen.fillStyle=c;pen.fillRect(260+(x-y)*2-r,133+x+y-Math.floor(r/2),r*2,r+1)};
 for(let y=LOW-1;y<=HIGH+1;y++)for(let x=LOW-1;x<=HIGH+1;x++)
  dotAt(x,y,!inTown(x,y)?'#f2d896':landColor(landAt(x,y),x,y));
 for(let b of Object.values(city.cells))dotAt(b.x,b.y,!stats.live.has(key(b.x,b.y))?'#e93823':b.t==='road'?'#ffebc1':b.t==='hall'?'#ffd142':'#91462f',b.t==='road'?2:3);
 gates.forEach(([,x,y],i)=>dotAt(x,y,stats.links[i]?'#7bffb5':'#71313b',7));
 atlasDirty=false
}
function regionLabel(j){
 const [,x,y]=estate[j];
 return [260+2*(x-y),133+x+y+(j===0?-25:j===1||j===3?-17:17)]
}
function paintRegions(target){
 drawSurvey();
 const g=target.getContext('2d');
 g.drawImage(survey,0,0);
 g.font='16px Town, sans-serif';g.textAlign='center';
 // 错开主街与城门，保留中心路网。点击地名就能到达对应区域。
 for(const [j,[name]] of estate.entries()){
  const [u,v]=regionLabel(j);
  g.fillStyle='#192e33';g.fillRect(u-38,v-11,76,23);
  g.fillStyle=j?'#ffe9ae':'#ffce5c';g.fillText(name,u,v+5)
 }
}
function drawAtlas(){
 if(width<1031||height<610)return;
 const id=[camX,camY,scale,width,height].join();
 if(mapCache===id&&!atlasDirty)return;
 drawSurvey();mapCache=id;
 const g=atlasPen;g.drawImage(survey,0,0);
 g.strokeStyle='#ffffe3';g.lineWidth=4;
 const w=width/scale/18,h=height/scale/18;
 g.strokeRect(round(260+camX/18-w/2),round(133+camY/18-h/2),round(w),round(h));
 $('#plan button').textContent=regionNames[region(...grid(camX,camY))]+' · 舆图'
}
function visit(x,y){
 stopFollowing();
 [camX,camY]=tile(x,y);hover=null;hideTip();position()
}
function mapTravel(e){
 const r=e.currentTarget.getBoundingClientRect();
 const px=(e.clientX-r.x)/r.width*520,py=(e.clientY-r.y)/r.height*270;
 if(e.currentTarget!==atlas)for(let i=0;i<estate.length;i++){
  const [x,y]=regionLabel(i);
  if(Math.abs(x-px)<38&&Math.abs(y-py)<12){councilAction('area'+i);return}
 }
 const u=(px-260)/2,v=py-133;
 closeMenu();visit((v+u)/2,(v-u)/2);
}
atlas.addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.isPrimary)return;
 atlas.setPointerCapture(e.pointerId);mapTravel(e)
});
atlas.addEventListener('pointermove',e=>{if(atlas.hasPointerCapture(e.pointerId))mapTravel(e)});
function toGate(i){
 closeMenu();const [name,x,y]=gates[i];zoom=1;projection();visit(x,y);
 if(!stats.links[i])toast('将道路铺到金色标记处')
}
function markers(){
 for(let i=0;i<gates.length;i++){
  const [name,x,y]=gates[i], [u,v]=screen(x,y);
  if(u<-100||v<-100||u>width+100||v>height+140)continue;
  const connected=stats.links[i],yy=round(v+46*scale);
  view.fillStyle='#251b23';view.fillRect(u-54,yy-16,108,26);
  view.fillStyle=connected?'#95f3ac':'#ffe389';view.font='16px Town, sans-serif';view.textAlign='center';view.fillText(name+' '+(connected?'已通':'未通'),u,yy+3);
  if(!connected)highlight(x,y,'#ffe5465e','#fff59c',3)
 }
}
