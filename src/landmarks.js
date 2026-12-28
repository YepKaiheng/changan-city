// 民居、工场、铺面、园林的装配图。屋顶、货物与院落共用同一投影。
function landmark(t){
 const style=roofStyle,accent=['#ce4c29','#bd2323','#278b78','#f7a628','#ae517d','#396f56'][style];
 const rb=['#ed8e31','#b93a22','#289692','#efb62c','#df82ac','#429345'][style];
 const loc=Object.keys(newTypes).indexOf(t);
 const ivory='#ffebbb';
 function yard(){kite(0,0,33,16,'#a77848');kite(0,-2,32,15,'#edc586')}
 function hut(x,y,w,d,h,pal='sea',redwood=false,z=2){
  if(z===2)base(w+1,d+1,0,2,x,y);
  facade(x,y,z+1,w,d,h,redwood?'red':'timber',w>8?3:2);
  roof(x,y,z+2+h,w+5,d+4,Math.floor(w*.68)+6,pal,.6,redwood)
 }
 function steeple(w,n,pal,gold=true){
  base(w+3,w+3,0,4);let z=4;
  for(let i=0;i<n;i++){
   let r=w-i*1.35;facade(0,0,z,r,r,13,i%2?'timber':'red',3);
   roof(0,0,z+15,r+5,r+5,12,pal,i===n-1?0:.32,gold);z+=19
  }
 }
 function pile(x,y,c,kind=0){
  oval(x,y+1,7,3,'#5e393a77');
  if(kind===1){
   for(let i=0;i<3;i++){rect(x-6,y-2-i*3,12,3,ink);rect(x-5,y-2-i*3,10,2,c);rect(x+2,y-2-i*3,1,2,ivory)}
  }else if(kind===2){
   oval(x,y-4,5,5,'#814330');oval(x-1,y-5,4,4,c);rect(x-3,y-10,6,2,'#633029');rect(x-3,y-10,6,1,ivory);rect(x-3,y-6,2,3,'#ffe0a2')
  }else{
   rect(x-6,y-5,12,6,'#82432b');rect(x-5,y-4,10,3,'#ce7637');
   for(let j=0;j<7;j++){let i=x+rng(-5,3),v=y-rng(6,10);rect(i,v,3,3,c);rect(i,v,2,1,'#ffe98b')}
  }
 }
 function sign(x,y,g,c=accent){
  rect(x,y-27,2,28,'#67352b');rect(x-13,y-25,17,2,'#a0532f');
  rect(x-13,y-23,13,16,ink);rect(x-12,y-22,11,14,c);rect(x-12,y-10,11,1,'#ffb93d');
  C.fillStyle='#ffedab';C.font='bold 10px SimSun';C.fillText(g,x-12,y-12)
 }
 function canopy(x,y,c,w=5){
  for(let i of [0,w*4-1])rect(x+i,y,2,14,'#713826');
  for(let i=0;i<w;i++){
   let xx=x+i*4;poly([[xx+4,y-8],[xx+8,y-8],[xx+4,y+1],[xx,y+1]],i%2?ivory:c);
   rect(xx,y+1,4,3,i%2?'#e79247':'#892e22')
  }
 }
 function plants(c,kind){
  block(0,0,16,16,0,2,'#815132','#b17949','#825634');
  for(let i=-13;i<=13;i+=6){
   edge(iso(i,-15,2),iso(i,15,2),kind==='rice'?'#69bbaa':'#ae733d',5);
   for(let j=-13;j<=13;j+=5){
    let [x,y]=iso(i,j,3);oval(x,y-1,4,2,'#3f682c');
    if(kind==='rice'){line(x,y,x-1,y-7,'#579531',2);line(x,y-1,x+3,y-5,c)}
    else {oval(x,y-3,3,2,pick([c,c,'#749e31']));rect(x-2,y-5,3,2,'#cbe577');if(kind==='bloom')rect(x+1,y-4,2,2,'#fff0bf')}
   }
  }
  fence([0,16],[28,2],3)
 }
 function burner(x,y){
  rect(x-4,y-29,9,25,'#854637');rect(x-3,y-28,4,22,'#bb6533');rect(x-5,y-30,11,3,'#5b3736');
  for(let i=0;i<5;i++)oval(x+i,y-35-i*3,2+i,2,'#ded4c08c');
  oval(x,y-6,10,9,'#753528');oval(x-2,y-8,8,7,'#bd5b30');oval(x-4,y-4,4,5,'#362434');rect(x-6,y-5,5,4,'#ff5d10');rect(x-5,y-6,2,4,'#ffdd2e')
 }
 function rack(x,y,n,c){
  rect(x,y-20,n*4+2,18,'#59322a');rect(x,y-2,n*4+2,3,'#bd6d30');
  for(let v=0;v<2;v++)for(let i=0;i<n;i++){
   rect(x+2+i*4,y-18+v*8,3,6,pick([c,c,'#eda44b']));rect(x+2+i*4,y-16+v*8,2,1,ivory)
  }
 }
 function drum(x,y){
  rect(x-8,y-9,3,11,'#823523');rect(x+5,y-9,3,11,'#823523');
  oval(x,y-12,9,9,ink);oval(x,y-12,8,8,'#c04327');oval(x-2,y-13,6,7,ivory);oval(x-2,y-13,2,3,'#d58c43')
 }
 function flags(){flag(-20,3,accent,29);flag(22,4,'#e58c28',34)}
 if(t==='quarry'){
  yard();
  for(let i=0;i<14;i++)rock(rng(-17,15),rng(-8,1),rng(8,20)*.1);
  for(let i=0;i<4;i++)block(-6,1,6,6,i*5,4,...slate);
  for(const x of [-14,3]){rect(x,-33,4,33,'#683c2d');rect(x+1,-33,2,31,'#af733c')}
  rect(-17,-35,35,5,'#73422c');rect(-17,-35,35,2,'#de9d59');
  line(4,-22,14,-33,'#9b5b2f',2);line(14,-31,14,-16,'#3b3024');
  block(3,-11,5,4,6,6,...slate);flag(-12,0,accent,44);
  for(let j=0;j<3;j++)block(2+j*4,11-j*3,4,3,1,5,...stone);
  sign(21,6,'石',accent);return
 }
 if(loc<12){
  switch(t){
   case 'cabin':yard();hut(-1,-3,9,6,8,'clay');tree(-15,3,.54,0);fence([0,15],[18,6],2);pile(8,5,rb);break;
   case 'terrace':yard();for(let x of [-10,0,10])hut(x,-1,5,9,12,'blue');for(let x of [-10,0,10])lamp(x-9,x/2-7,.74);break;
   case 'court':yard();hut(-6,-8,9,6,15,'plum');hut(-10,6,5,8,10,'sea');hut(9,-5,6,9,10,'sea');block(5,14,9,1,0,5,...stone);tree(3,5,.44,1);break;
   case 'paddy':plants('#c4dd46','rice');fence([-28,2],[-7,12],2);flag(-17,5,accent,16);break;
   case 'fish':block(0,0,16,16,0,2,'#529f9f','#976637','#5a3933');for(let j=0;j<12;j++){let x=rng(-14,14),y=rng(-5,6);rect(x,y,4,1,ivory);dot(x+4,y-1,'#ffd85b')}
    for(let i=-14;i<=14;i+=5)block(11,i,4,2,2,2,...wood);
    hut(-9,-7,7,5,8,'jade');for(let j=0;j<5;j++){line(1,-19+j*3,19,-9+j*3,'#e2cb92');line(2+j*4,-18+j*2,2+j*4,-6+j*2,'#e2cb92')}rect(1,-21,2,26,'#713c22');break;
   case 'orchard':for(let [x,y] of [[1,-5],[-14,3],[12,4]]){tree(x,y,.62,0);for(let n=0;n<10;n++){rect(x+rng(-7,6),y-rng(11,21),3,3,'#e84c1b')}}pile(-1,11,rb);break;
   case 'range':fence([-26,1],[0,-12]);fence([0,-12],[24,0]);hut(-7,-3,6,5,8,'clay');
    for(let [x,y] of [[9,0],[-7,6],[4,10]]){rect(x-3,y-2,1,4,ink);rect(x+3,y-2,1,4,ink);oval(x,y-4,5,4,ivory);rect(x-7,y-6,4,4,'#5b3828');dot(x-6,y-6,'white')}fence([5,14],[25,4]);break;
   case 'veg':plants('#5fbc50');pile(-9,6,'#ff8531');break;
   case 'bath':yard();hut(-4,-6,11,8,13,'sea');oval(4,4,14,7,'#975537');oval(4,3,13,6,'#f3c664');oval(4,3,11,5,'#40b8b2');for(let i=0;i<13;i++)oval(rng(-4,12),rng(-19,0),3,2,'#f8fffb86');sign(23,1,'汤');break;
   case 'granary':for(let [x,y] of [[-6,-6],[8,-6],[0,9]]){block(x,y,6,6,1,14,...wood);block(x,y,6,6,7,1,...red);roof(x,y,16,8,8,9,'sun',0)}pile(5,9,'#f7be35');break;
   case 'fire':base(14,12);hut(0,-2,10,9,13,'blue',true);drum(-10,8);flag(16,3,accent,38);break;
   case 'soup':yard();canopy(-16,-11,accent,7);for(let x of [-10,5]){oval(x,2,7,6,ink);oval(x,0,7,3,'#b49670');oval(x,0,6,2,ivory);line(x,0,x+6,-9,'#99532b',2)}pile(14,6,'#eccc70')
  }
 }else if(loc<24){
  switch(t){
   case 'lumber':tree(9,-3,1.05,4,true);tree(-10,2,.8,2,true);
    for(let i=0;i<3;i++){line(-14,6-i*5,10,-6-i*5,'#81402a',5);oval(-13,9-i*5,3,3,'#df9140');oval(-13,9-i*5,2,2,ivory)}break;
   case 'paper':hut(3,-7,10,6,13,'jade');for(let i=0;i<3;i++){let x=i*10-20;rect(x,-15,10,19,'#9b6036');rect(x+1,-14,8,15,ivory);rect(x+3,-13,4,1,'#fffef1')}pile(13,5,ivory,1);break;
   case 'print':hut(0,-4,12,9,14,'blue');rack(-16,7,5,'#607891');sign(19,5,'印');pile(10,9,ivory,1);break;
   case 'mine':for(let i=0;i<17;i++)rock(rng(-18,17),rng(-8,3),rand()*1.7+.8);
    rect(-9,-16,18,16,ink);rect(-12,-19,4,21,'#72412a');rect(8,-19,4,21,'#72412a');rect(-14,-21,28,5,'#ac693a');lamp(0,-15,.8);pile(3,10,'#7c8794');break;
   case 'smith':hut(-5,-4,9,7,11,'blue');burner(13,2);rect(-15,-4,13,4,'#303342');rect(-11,0,6,6,'#585767');rect(-14,5,12,3,ink);line(-3,-8,-11,-16,'#993e24',2);rect(-13,-16,6,5,'#9599aa');break;
   case 'carpenter':yard();hut(-2,-6,12,7,13,'clay');block(4,9,8,4,6,2,...wood);for(let i of [-4,5])rect(i-5,6,2,5,'#623523');pile(12,5,'#e69b45',1);drum(-16,4);break;
   case 'herb':plants('#b17bdf','bloom');sign(-12,7,'药','#2b7750');break;
   case 'tonic':hut(0,-6,9,8,14,'plum');burner(-11,3);pile(9,8,'#59958b',2);pile(18,3,'#eba330',2);break;
   case 'teaFarm':for(let j of [-10,0,10])for(let i=-13;i<=13;i+=4){let [x,y]=iso(i,j);tuft(x,y-4,5,leaves[j===0?2:0])}pile(2,12,'#8abc39');break;
   case 'dryer':hut(0,-7,10,8,12,'sea');for(let i=0;i<3;i++){let x=i*11-13;oval(x,3,6,5,'#965438');oval(x,0,6,3,'#ebb14f');oval(x,0,5,2,'#7ca03c')}sign(20,6,'茗');break;
   case 'apiary':tree(-12,1,.75,1);for(let x of [-5,6,17]){rect(x-4,-9,9,14,'#8e4a21');for(let n=0;n<4;n++)rect(x-4,-8+n*3,9,2,'#ffae28');oval(x,-9,6,3,'#ffdb68');rect(x-1,-1,3,2,ink)}for(let i=0;i<10;i++)rect(rng(-8,18),rng(-22,-13),2,1,'#f9d221');break;
   case 'brick':burner(8,-5);burner(-11,1);pile(5,10,'#cf5937',1);pile(17,4,'#ed7548',1)
  }
 }else if(loc<36){
  yard();
  const i=loc-24,colors=['#475574','#259662','#5d944b','#57586a','#b05424','#df901e','#e54430','#a52a1c','#b36a2d','#813635','#904977','#475c77'];
  const c=colors[i],g='书药茗铁木蜜面酒钱驿玉货'[i];
  if(i===6){canopy(-14,-13,c,6);block(2,4,12,5,2,7,...wood);for(let k=-1;k<=1;k++){oval(k*6,-4,3,2,ivory);rect(k*6,-6,3,1,'#f1bc49')}}
  else if(i===9){fence([-30,0],[0,-15]);canopy(-19,-18,c,7);flag(10,-6,accent,36);crate(-9,6);crate(8,5);crate(15,1)}
  else{
   const pal=['blue','jade','sea','blue','clay','sun','sea','clay','sun','sea','plum','sea'][i];
   hut(1,-6,10+i%3,6+i%4,11+i%5,pal,i>=7);
   if([7,8,10,11].includes(i))hut(1,-6,8,6,10,pal,true,24);
   if(i===0)rack(-17,7,5,'#68849a');
   if(i===1){rack(-14,5,5,'#ae533c');pile(7,8,'#54986b',2)}
   if(i===2){canopy(-20,-7,c);pile(8,7,c,2)}
   if(i===3)for(let k=0;k<4;k++){let x=-16+k*6;rect(x,-9,2,17,'#714328');rect(x-2,-14,7,6,'#929299');rect(x-2,-14,6,1,'#f9ffff')}
   if(i===4){pile(-8,8,'#c25d23',1);block(10,9,6,4,4,3,...wood)}
   if(i===5){canopy(-19,-8,c,7);pile(-6,8,'#ff8b28');pile(9,7,'#f14c4c')}
   if(i===7){lamp(-15,-13,1.3);pile(-4,7,c,2);pile(9,6,ivory,2)}
   if(i===8){oval(-11,-9,8,8,'#814228');oval(-11,-10,7,7,'#ffcb3e');rect(-13,-12,5,5,'#854821');pile(6,7,'#ffe953')}
   if(i===10){pile(-11,4,'#42bda4');pile(1,9,'#f7df5d');pile(12,5,'#e95ea7')}
   if(i===11){canopy(-22,-11,c,6);crate(5,7);crate(12,5);flag(-21,5,accent)}
  }
  sign(22,3,g,style?accent:c)
 }else switch(t){
  case 'shrine':base(16,15);hut(0,-4,11,9,16,'clay',true,4);stairs(0,5,7,6,5);pile(-12,6,'#875440',2);lamp(1,-11);break;
  case 'academy':base(16,15);hut(-4,-6,12,8,17,'jade',true);hut(9,1,5,8,12,'blue');tree(-15,6,.45,4);sign(2,12,'学');break;
  case 'library':steeple(12,3,'plum');rack(-13,5,4,'#5266a4');lamp(8,-11);break;
  case 'drum':steeple(11,2,'clay');drum(-4,3);flags();break;
  case 'lantern':yard();for(let y of [-7,6]){rect(-21,y-20,44,2,'#713226');for(let x of [-20,20])rect(x,y-20,2,23,'#8f4327');for(let x=-15;x<=15;x+=7)lamp(x,y-17,1.3)}flag(0,4,accent,36);break;
  case 'plum':for(let [x,y] of [[0,-3],[-13,3],[15,5]]){tree(x,y,x?.66:.97,1);for(let j=0;j<12;j++)rect(x+rng(-9,7),y-rng(13,27),2,2,'#c62c52')}fence([-14,9],[0,16]);rock(6,9);break;
  case 'observatory':base(15,15,0,9);base(11,11,9,10);base(9,9,19,6);rect(-1,-45,3,22,'#854128');for(let k=0;k<95;k++){let a=k*.067;for(let s of [-1,1])rect(14*sin(a),-41+13*cos(a)*s+s*6*sin(a),2,2,s===1?'#de8f22':'#ffd96a')}oval(0,-41,5,5,'#29546a');line(-9,-60,11,-25,'#edab31',2);break;
  case 'painter':oval(0,0,30,12,'#3c9f9e');for(let i=-22;i<22;i++)rect(i,3-i*.36,2,6,'#784130');hut(0,0,5,10,9,'plum',true);flag(21,-2,accent,26);lamp(-11,-7);break;
  case 'dojo':hut(-2,-6,12,7,16,'blue',true);flags();for(let x of [-8,7]){rect(x,-11,3,20,'#9c4725');rect(x-4,-6,11,3,'#dc823a')}break;
  case 'stage':base(15,13,0,6);for(let i of [-11,11])for(let j of [-9,9]){const [x,y]=iso(i,j);rect(x,y-26,3,21,'#b93429')}roof(0,0,27,17,14,13,'jade',.7,true);lamp(-19,-20);lamp(3,-10);drum(8,4);break;
  case 'gallery':hut(0,-4,12,7,13,'plum');for(let x of [-15,-4,7]){rect(x,-14,10,20,'#87422c');rect(x+1,-12,8,16,ivory);poly([[x+1,0],[x+5,-10],[x+8,1]],'#51827b');rect(x+1,-11,2,2,'#da3526')}break;
  case 'grand':{
   base(17,17,0,4);base(15,14,4,4);
   rail(-17,16,-6,16,3);rail(6,16,17,16,3);rail(17,16,17,-16,6);
   stairs(0,14,6,8,6);
   facade(0,-2,8,15,12,19,'red',5);
   for(let x of [-14,-8,8,14])lamp(...iso(x,11,23),.9);
   roof(0,-2,28,21,17,14,'sun',.68,true);
   facade(0,-2,38,12,9,13,'red',5);roof(0,-2,51,17,13,16,'sun',.6,true);
   block(0,10,5,1,18,6,'#ffd25a','#1a2e3b','#672122');
   for(let x of [-3,0,3]){const [u,v]=iso(x,11,22);rect(u,v,2,2,'#ffde5c')}
   for(let x of [-1,1]){
    const [i,j]=x>0?[14,-14]:[-14,14];
    facade(i,j,5,5,5,16,'red',2);roof(i,j,21,9,8,11,'sun',.3,true);
    lamp(...iso(i,j+5,16),.8);flag(x*33,3,accent,24)
   }
   break
  }
 }
}
