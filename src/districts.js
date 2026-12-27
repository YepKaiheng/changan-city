// 独立绘制各作坊、公共建筑和城防设施的像素图
let roofStyle=0;
function district(t){
 if(newTypes[t]){landmark(t);return}
 const p=roofStyle||0,cloth=['#217169','#c33024','#278b87','#cb8027','#b75098','#23604d'][p];
 function shed(x,y,w,d,h,pal='sea',type='timber'){
  base(w+2,d+2,0,2,x,y);facade(x,y,3,w,d,h,type,3);
  roof(x,y,5+h,w+5,d+4,Math.floor(w*.9)+3,pal,.6,type==='red')
 }
 function banner(x,y,col,letter){
  rect(x-1,y-24,2,25,'#623225');rect(x-9,y-23,12,2,'#994327');
  rect(x-10,y-21,10,14,'#683121');rect(x-9,y-21,9,13,col);
  rect(x-9,y-10,9,1,'#ffdd80');C.fillStyle='#fff6c7';C.font='bold 9px SimSun';C.fillText(letter,x-9,y-12)
 }
 function pot(x,y,c='#e68b38'){
  oval(x,y,4,2,'#502f2d');oval(x,y-3,3,4,'#8a4434');oval(x-1,y-4,2,3,c);rect(x-2,y-8,5,2,'#562c2b');rect(x-2,y-8,4,1,'#ffc277');dot(x-2,y-5,'#fff3b7')
 }
 if(t==='clinic'){
  shed(0,-4,12,8,13,'jade');stairs(0,7,5,4,3);banner(21,5,'#23724b','医');
  for(let i of [-17,6]){block(i/2+7,8-i/2,4,3,0,4,...wood);tuft(i-1,3,4,leaves[2]);dot(i,1,'#fff781')}
  lamp(-17,-12)
 }else if(t==='manor'){
  base(16,16,0,2);shed(-5,-6,10,7,15,'blue','red');shed(10,-3,5,8,11,'sea');
  tree(-12,1,.54,1);block(2,14,13,1,0,6,'#364863','#ffe3aa','#b4794c');block(15,0,1,14,0,6,'#3d536b','#f7cb85','#b67846');
  facade(1,14,1,4,2,7,'red',1);roof(1,14,9,7,4,5,'blue');lamp(-19,-4,.7);lamp(-7,2,.7)
 }else if(t==='mulberry'){
  kite(0,0,34,17,'#937239');kite(0,-1,31,15,'#91a545');
  for(let i of [-9,2,11])for(let j of [-10,0,10]){
   const [x,y]=iso(i,j);rect(x-1,y-8,2,9,'#754726');tuft(x,y-9,6,leaves[i===2?2:4]);
   for(let k=0;k<6;k++)rect(x+rng(-4,4),y-rng(5,10),1,2,k%2?'#8a3274':'#4c2a54')
  }
  fence([-28,3],[-2,16],3);fence([1,16],[29,2],3)
 }else if(t==='weaver'){
  shed(1,-5,12,8,14,'plum');
  for(let x of [-22,6])rect(x,-13,2,20,'#773e24');
  rect(-24,-14,34,2,'#8d4d2d');
  for(let i=0;i<5;i++){
   let x=i*5-20;rect(x,-12,4,14-i%2*3,['#de4b47','#ffba38','#fcebbb','#76c5ab','#706abd'][i]);rect(x,-12,1,11,'#fff3bc');rect(x,-3,4,1,'#f9cc77')
  }
  banner(21,4,'#934555','织')
 }else if(t==='pit'){
  block(0,0,16,16,0,2,'#d2975c','#94512d','#88422a');kite(1,-2,21,11,'#81452b');kite(1,-1,15,7,'#ab6136');
  fence([-28,-2],[-2,-15],4);fence([-2,-15],[23,-3],4);
  for(let i=0;i<9;i++){let x=rng(-18,9),y=rng(-4,4);oval(x,y,6,3,'#6a382c');oval(x,y-2,5,3,'#cc723b');rect(x-2,y-4,4,2,'#ffc075')}
  for(let i=0;i<3;i++)block(12,3,i+2,3,i*3,3,...wood);
  line(-13,6,-7,-17,'#7d442a',2);line(-14,-17,-2,-14,'#41514e',3);fence([1,15],[21,5],3)
 }else if(t==='kiln'){
  base(14,14);block(3,-8,4,4,3,28,'#69413a','#b56444','#77342c');block(3,-8,5,5,30,3,'#3f3636','#ed9157','#9b5332');
  for(let j=0;j<6;j++)edge(iso(-1,-4,7+j*4),iso(7,-4,7+j*4),'#77352c');
  for(let i=0;i<7;i++)oval(11+Math.floor(i/2),-35-i*3,2+i*.45,2,'#f2ebcf80');
  oval(-3,-8,15,12,'#743c31');oval(-4,-10,14,12,'#b95734');oval(-8,-13,10,7,'#dd7643');
  for(let i=0;i<35;i++)rect(rng(-14,3),rng(-17,-6),3,1,'#973c25');
  oval(-9,-2,6,7,'#50282b');oval(-9,0,4,4,'#ff4c0f');rect(-11,-2,3,5,'#ffc842');pot(9,7,'#6caab3');pot(15,3)
 }else if(t==='warehouse'){
  base(15,12);facade(0,0,4,13,10,14,'timber',3);roof(0,0,20,18,14,11,'clay');
  for(let i=0;i<4;i++){block(11-i*4,6+i*2,3,3,1,6,...wood);let [x,y]=iso(11-i*4,6+i*2);rect(x,y-9,1,8,'#633021')}
  banner(-16,3,'#9b3926','仓')
 }else if(t==='bazaar'){
  shed(-1,-4,13,10,16,'sun','red');
  for(let i=0;i<3;i++){let x=-19+i*7;rect(x,-16+i*3,7,12,cloth);rect(x,-7+i*3,7,2,'#ffd053');lamp(x,-17+i*3,.68)}
  pot(8,8,'#5fb7b1');crate(15,5);banner(23,3,cloth,'商');
  for(let i=0;i<4;i++)rect(-9,7-i*2,11,2,['#e96030','#f5c64b','#c56589','#62b9bc'][i])
 }else if(t==='wharf'){
  for(let i=-15;i<17;i+=4)block(i,0,2,16,1,3,...wood);
  shed(-6,-4,7,8,11,'blue');crate(-12,5);crate(-4,8);flag(17,2,cloth,37);
  poly([[16,-33],[3,-12],[16,-16]],'#ffedb3');poly([[18,-31],[26,-16],[18,-14]],'#f4b349');line(17,-32,28,0,'#775022');pot(8,8)
 }else if(t==='post'){
  shed(-5,-4,9,8,14,'clay');flag(18,0,cloth,33);banner(-17,5,'#984332','驿');
  fence([0,15],[25,3],3);rect(-5,-8,14,8,'#8a4c29');rect(-5,-7,11,5,'#cb7741');
  rect(-7,-16,5,11,'#9f562c');rect(-10,-15,6,5,'#b36d32');dot(-9,-14,ink);rect(-4,-17,2,8,ink);
  for(let x of [-5,-2,6,8])rect(x,-1,1,7,'#482833');
  rect(-1,-9,6,5,'#af2825');rect(-1,-6,6,1,'#ffdf58');line(8,-7,13,1,'#4e3127',2)
 }else if(t==='park'){
  oval(0,1,28,12,'#848650');oval(0,0,26,11,'#ffdf97');oval(0,-1,24,10,'#41878a');oval(-2,0,20,8,'#6fcfc2');
  for(let i=0;i<12;i++){let x=rng(-15,15),y=rng(-6,6);oval(x,y,3,1,'#51943a');if(i%3===0)rect(x-1,y-2,2,2,'#ff9f9e')}
  tree(-15,1,.6,1);rock(9,7);rock(-10,6,.68);
  for(let i of [-3,3])for(let j of [-3,3]){let [x,y]=iso(4+i,-6+j);rect(x,y-12,2,13,'#be4128')}
  roof(4,-6,13,8,8,10,'jade',0,true)
 }else if(t==='watch'){
  base(14,14,0,5);block(0,0,10,10,4,19,...slate);block(0,0,8,8,19,13,...stone);
  for(let i=0;i<3;i++){rect(-14+i*4,-10+i*2,2,6,ink);rect(10+i*3,-13-i*2,2,5,ink)}
  block(0,0,13,13,29,4,...wood);facade(0,0,33,10,10,12,'red',3);roof(0,0,47,15,15,16,'sea',0,true);flag(16,-28,cloth)
 }else if(t==='arch'){
  base(15,7,0,2);
  for(let x of [-12,-6,6,12]){block(x,0,2,2,2,23,...red);block(x,0,3,3,1,6,...stone)}
  block(0,0,15,2,18,5,...red);roof(0,0,24,17,5,7,'jade',.75,true);
  block(0,0,6,3,26,5,...red);roof(0,0,9+24,8,6,7,'sun',.75,true);lamp(-11,-20,.8);lamp(8,-10,.8)
 }
}
function embellish(t,p){
 if(!p||!hasSkin(t))return;
 const cols=['','#ee3e21','#42bca8','#ffbb21'],c=cols[p],big=t==='hall',a=big?44:19,v=big?12:5;
 if(p===4){
  tree(-a+1,v,.55,1);tuft(a-2,v,5,leaves[1]);
  for(let i=0;i<20;i++)rect(rng(-a,a),rng(4,11),2,1,pick(['#ffead3','#f294ac','#ffdedc']))
  rect(a,v-21,1,19,'#773248');oval(a,v-20,5,3,'#d95184');rect(a-4,v-19,9,1,'#ffb4bc')
 }else if(p===5){
  tree(a,v,.69,4,true);fence([-a,4],[-a+11,10],2);
  oval(-a+1,4,8,4,'#615043');oval(-a+1,3,7,3,'#65c5bc');rock(-a-3,1,.65);tuft(-a+3,0,4,leaves[2])
 }else if(p===1){
  for(let side of [-1,1]){
   let x=side*a;rect(x,v-21,1,22,'#6b3324');rect(x-3,v-22,7,2,'#a86523');lamp(x,v-19);lamp(x,v-10,.85)
  }
 }else if(p===2){
  for(let x of [a-5,a,a+4]){
   let h=rng(17,26);rect(x,v-h,2,h,'#277364');for(let i=0;i<4;i++){let y=v-h+5*i;rect(x,y,2,1,'#9ede83');line(x,y,x-4,y-3,'#4ec884',2);line(x,y+2,x+4,y-1,'#298d68',2)}
  }
  rock(-a,v);tuft(-a+3,v-1,4,leaves[4])
 }else{
  flag(a,v,'#cc3324',31);tuft(-a+1,v-4,7,leaves[3]);rect(a-6,v-28,5,7,c);rect(a-4,v-27,1,5,'#8c351c')
 }
}
function styled(t,p=0,lv=1,n=0){
 if(!p&&!n&&lv===1&&art[t])return art[t];
 const id=[t,p,lv,n].join('_');
 if(!art[id]){
  roofStyle=p;
  try{art[id]=building(t,lv,n)}finally{roofStyle=0}
 }
 return art[id]
}
function paintChoice(t,p){
 const token=t+'@'+p;
 if(!mini[token])mini[token]=cropped(styled(t,p));
 return mini[token]
}
