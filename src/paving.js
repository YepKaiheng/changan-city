// 石边、压条、砖缝、背光、迎光、高光。每种路面可以独立配纹饰。
const pavingColors=[
 ['#ad8555','#fae3b3','#d3ab76','#e6c28a','#f2d49b','#ffedbd'],
 ['#495763','#a3b8ba','#566575','#758a96','#8d9ea8','#c9d4cd'],
 ['#9c8c7c','#ffedab','#c1b8ae','#e4dfcd','#fff6df','#fffff7'],
 ['#833a31','#ffd16a','#993f30','#c2553c','#de7150','#ffab70'],
 ['#613732','#cb8850','#7e4428','#ac6431','#cc8345','#f8bc72'],
 ['#4a6041','#a4b165','#5a754a','#879173','#b3b295','#e6d8af']
];
const bridgeCache=new Map(),paveThumbs=new Map(),streetPreviews=new Map();
function roadMask(x,y){
 return around.reduce((mask,[dx,dy],i)=>roadNeighbor(x+dx,y+dy)?mask|(1<<i):mask,0)
}
function tracePattern(n,x=0,y=0){
 const notches=(r,col)=>{for(let i of [-1,1])for(let j of [-1,1])line(x+i*r,y,x,y+j*r/2,col)};
 const star=(u,v,r,c)=>{
  kite(u,v,r+1,r+1,'#aa5729');rect(u-r-1,v,2*r+3,1,c);rect(u,v-r,1,2*r+1,c);kite(u,v,r,r,c);rect(u-1,v-1,3,2,'#fffee1')
 };
 if(n===1){
  for(let [a,b] of [[-10,0],[0,4],[9,-2],[5,-5]]){
   rect(x+a-1,y+b,4,2,'#be4d68');rect(x+a,y+b-1,3,2,'#ffc1d2')
  }
  for(let i=0;i<5;i++){
   let u=x-2+cos(i*1.257)*3,v=y-1+sin(i*1.257)*2;
   oval(u,v+1,2,1,'#ba4960');oval(u,v,2,1,'#ff9ab4');dot(u-1,v,'#fff4e4')
  }
  rect(x-3,y-2,3,2,'#ffed8d')
 }else if(n===2){
  kite(x,y,13,7,'#995420');kite(x,y,11,6,'#ffdc63');kite(x,y,8,4,'#af5623');
  kite(x,y,5,3,'#ffda4c');notches(14,'#bd782c');rect(x-1,y-1,3,2,'#fff0ae')
 }else if(n===3){
  line(x-10,y+5,x+10,y-5,'#276350',2);
  for(let i=-1;i<=1;i++)for(let d of [-1,1]){
   let u=x+i*6,v=y-3*i+3*d;kite(u,v+1,4,3,'#266549');kite(u,v,4,2,d<0?'#aedf59':'#64b84a');dot(u-2,v,'#d5efa3')
  }
 }else if(n===4){
  kite(x,y,14,7,'#5d4242');kite(x,y,12,6,'#365672');star(x,y,4,'#ffbd34');star(x-8,y,1,'#ffe295');star(x+8,y,1,'#ffe295')
 }else if(n===5){
  for(let c of ['#648da2','#e3ffff']){
   let v=y+(c==='#648da2'?1:0);
   for(let d of [-1,1]){
    line(x-9,v-5*d,x+9,v+5*d,c);rect(x-11,v,23,1,c);
    for(let j of [-1,1]){rect(x+6*j,v+3*d-1,1,4,c);rect(x+6*j-1,v+3*d,4,1,c)}
   }
   kite(x,v,5,3,c)
  }
  kite(x,y,3,2,'#90cedc')
 }
}
function roadSprite(skin=0,mask=15){
 const id=skin*16+mask;
 if(roadTiles.has(id))return roadTiles.get(id);
 const mat=skin%6,p=pavingColors[mat];
 const s=sprite(78,42,39,21,()=>{
  function box(a,b,c,d,col){poly([iso(a,b),iso(c,b),iso(c,d),iso(a,d)],col)}
  for(let r of [15,14,12]){
   const col=p[r===15?0:r===14?1:2];
   box(-r,mask&1?-18:-r,r,mask&4?18:r,col);
   box(mask&8?-18:-r,-r,mask&2?18:r,r,col)
  }
  // 分行排砖，在路口和转角把外侧的行裁到路宽，保证不同路面也能无缝相接。
  const along=mat===4&&!(mask&10),h=mat===4?4:mat===2?12:6;
  const left=along?1:8,right=along?4:2,top=along?8:1,bottom=along?2:4;
  const pt=(u,v)=>along?iso(v,u):iso(u,v);
  for(let v=top&mask?-18:-12,row=0;v<(mask&bottom?18:12);row++){
   let end=v<-12?-12:Math.min(v+h,v<12?12:18),middle=v>=-12&&v<12;
   let L=middle&&(mask&left)?-18:-12,R=middle&&(mask&right)?18:12;
   const w=[6,12,12,9,36,7][mat];
   for(let a=mat===4?L:-18-(mat===1||mat===3||mat===5?row%2*Math.floor(w/2):0);a<R;a+=w){
    const u=Math.max(a,L),e=Math.min(R,a+w);
    if(e<=u)continue;
    const c=pick([p[3],p[4],p[4]]);
    if(mat===5){
     const [x,y]=pt((u+e)/2,(v+end)/2);
     let r=(e-u+end-v)*.4;oval(x,y,r,r*.44,c);rect(x-2,y-1,3,1,p[5]);
     if(rand()<.4)rect(x+2,y+1,2,1,'#b5d55a')
    }else{
     poly([pt(u,v),pt(e,v),pt(e,end),pt(u,end)],c);
     if(mat!==0||rand()<.24)edge(pt(u,v),pt(e,v),p[2]);
     if(mat>0&&mat<4)edge(pt(u,v),pt(u,end),p[2]);
     if(mat===4||rand()<.46)edge(pt(u+1,v+1),pt(e-1,v+1),p[5]);
     if(mat===4){dot(...pt(u+2,v+2),p[0]);dot(...pt(e-2,v+2),p[0]);edge(pt(-4,v+2),pt(rng(0,7),v+2),p[3])}
    }
   }
   v=end
  }
  tracePattern(Math.floor(skin/6))
 },mat*271+mask+123);
 roadTiles.set(id,s);return s
}
function roadBridge(skin,far,front){
 const n=skin*4+(far?2:0)+(front?1:0);
 if(!bridgeCache.has(n))bridgeCache.set(n,bridge(front,far,skin));
 return bridgeCache.get(n)
}
function roadThumb(n){
 if(!paveThumbs.has(n))paveThumbs.set(n,cropped(roadSprite(n,0)));
 return paveThumbs.get(n)
}
function streetPreview(n){
 if(!streetPreviews.has(n))streetPreviews.set(n,sprite(356,84,0,0,()=>{
  rect(0,0,356,84,'#aecb62');
  for(let i=0;i<390;i++)rect(rng(0,356),rng(0,84),rng(1,4),1,pick(['#8cb155','#cee776','#dded88']));
  for(let i=0;i<7;i++)tuft(167+i*11,9+i*6,8,leaves[i%2?0:2]);
  tree(121,39,1,1);tree(41,78,1.1,0);tuft(55,82,11,leaves[2]);
  for(let i=-3;i<=3;i++)stamp(roadSprite(n,10),101+36*i,42+18*i);
  stamp(pole,63,39);stamp(pole,151,53);
  for(let i=-40;i<=40;i++){
   line(264+2*i-84,84,264+2*i+84,0,Math.abs(i)<36?'#4ca9a2':Math.abs(i)>38?'#84715b':'#f1d6a6',2)
  }
  for(let i=0;i<240;i++){let y=rng(0,84);rect(264+84-y*2+rng(-70,65),y,rng(2,8),1,pick(['#6ac2b8','#3e9c9b','#a3dec1']))}
  for(let i of [-2,-1,2,3])stamp(roadSprite(n,10),246+36*i,33+18*i);
  for(let i of [0,1])for(let front of [false,true])stamp(roadBridge(n,!!i,front),246+i*36,33+i*18);
  tree(348,39,.9,4,true);rock(330,37,1.4);tuft(355,50,10,leaves[1])
 },748).toDataURL());
 return streetPreviews.get(n)
}
let pavingDraft=0,painting=false,roadTarget=null;
function openRoad(b=null){roadTarget=b;pavingDraft=b?b.skin||0:city.paving;show('pave')}
function pavingPanel(){
 const id=pavingDraft,m=id%6,n=Math.floor(id/6);
 const choices=(items,material)=>'<div class="paveOptions">'+items.map((name,i)=>{
  const value=material?n*6+i:m+i*6;
  return '<button class="look" data-do="roadPick'+value+'" aria-pressed="'+(value===id)+'" title="'+roadName(value)+'"><img alt="" src="'+roadThumb(value)+'"><span>'+name+'</span></button>'
 }).join('')+'</div>';
 return '<div class="paveScene"><img alt="路面与桥面预览" src="'+streetPreview(id)+'"><b>'+roadName(id)+'</b></div>'+
 '<div class="paveLabel">路面 <small>陆地 10 文 / 格　架桥 45 文 / 格</small></div>'+choices(roadNames,true)+
 '<div class="paveLabel">纹饰 <small>自由搭配 · 不另收费</small></div>'+choices(accents,false)+
 '<p>可拖动连续施工。铺新路只占空格，刷旧路只为已有道路和桥梁换装。</p>'+
 (roadTarget?actions(button('roadOne','仅换这一格 · 免费','selected')):'')+
 actions(button('roadLay','铺新路'),button('roadPaint','刷旧路 · 免费','light'))
}
function pavingAction(a){
 if(a==='roadMenu'||a==='lay'||a==='styles'&&mode==='road'){openRoad();return true}
 if(a==='changeRoad'){openRoad(focus);return true}
 if(menu!=='pave')return false;
 if(a.startsWith('roadPick')){
  const scroll=$('#body').scrollTop;
  pavingDraft=+a.slice(8);$('#body').innerHTML=pavingPanel();$('#body').scrollTop=scroll;
  return true
 }
 if(a==='roadOne'&&roadTarget){
  roadTarget.skin=pavingDraft;closeMenu();finish();burst(roadTarget.x,roadTarget.y,'换装完成');return true
 }
 if(a==='roadLay'||a==='roadPaint'){
  city.paving=pavingDraft;closeMenu();mode=null;choose('road',null,a==='roadPaint');save();return true
 }
 return false
}
function aimProblem(t,x,y,move=null){
 if(t==='road'&&painting)return kind(x,y)==='road'?'':'刷旧路只改变已有道路和桥梁';
 return problem(t,x,y,move)
}
function resurface(x,y){
 const b=at(x,y);
 if(b?.t!=='road'||(b.skin||0)===city.paving)return false;
 b.skin=city.paving;return true
}
function newRoad(x,y){return {...seedCell('road',x,y),skin:city.paving}}
