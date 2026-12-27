// 苑景。花、绦带、石雕均随建筑皮肤换色。
function decorate(t){
 const color=['#de4872','#ed4223','#159a8f','#ea9027','#b969b1','#377d97'][roofStyle];
 const light=['#ffb8bc','#ff9761','#93e6b9','#ffe06f','#ffb6db','#8edef3'][roofStyle];
 const grey=['#dcdabd','#aba98f','#696e63'];
 function flower(x,y,r=3){
  oval(x,y+1,r+1,r,'#833848');
  for(let i=0;i<5;i++)oval(x+cos(i*1.26)*r*.75,y+sin(i*1.26)*r*.7,r*.64,r*.61,i<3?color:light);
  oval(x-1,y-1,1,1,'#fff9c4');rect(x,y,2,1,'#ffbe37')
 }
 function post(x,y,z,h){
  block(x,y,2,2,z,3,...slate);block(x,y,1.2,1.2,z+3,h-3,...wood);block(x,y,1.5,1.5,z+h-3,2,...red)
 }
 function pool(){
  oval(0,1,29,14,'#615c55');oval(0,-1,29,14,'#f0ddb5');
  for(let k=0;k<28;k++){let a=k*PI/14;line(27*cos(a),13*sin(a)-1,29*cos(a),14*sin(a)-1,'#a5917f')}
  oval(0,-1,26,12,'#766f5e');oval(0,0,25,11,'#2d8788');oval(-1,1,24,10,'#56c8b8');
  for(let i=0;i<45;i++){
   let a=rand()*PI*2,r=rand();rect(cos(a)*21*r-2,sin(a)*9*r,rng(2,6),1,pick(['#c8f6d9','#3fa89e','#7fdec6']))
  }
  for(let x of [-13,10]){oval(x,6,2,1,'#f47529');dot(x-1,5,'#fff3b0');rect(x+3,5,1,3,'#ffbb45')}
 }
 function pad(x,y){
  oval(x,y+1,5,2,'#145f57');oval(x,y,5,2,'#5fa541');oval(x-1,y-1,4,1,'#a6d553');rect(x+1,y,4,1,'#3b9c8c')
 }
 function grass(){
  kite(0,0,31,15,'#657d3c');kite(0,-1,30,14,'#8fbc4c');
  for(let j=0;j<105;j++){const [x,y]=iso(rng(-13,13),rng(-13,13));rect(x,y,2,1,pick(['#bcdb69','#d9e579','#6e9b3e','#7daf39']))}
 }
 function frame(){
  base(16,11,0,2);
  for(const i of [-12,12])for(const j of [-7,7])post(i,j,3,26);
  for(const i of [-7,7])block(0,i,18,1,28,3,...wood)
 }
 if(t==='peony'){
  block(0,0,16,16,0,4,...wood);block(0,0,15,15,3,2,...stone);block(0,0,14,14,4,1,'#6e593e',...slate);
  for(let r=-1;r<=1;r++)for(let i=-1;i<=1;i++){
   let [x,y]=iso(i*9,r*9,7);tuft(x,y,7,leaves[(r+i)%2?0:4]);flower(x-2,y-6,rng(2,4));flower(x+4,y-3,2)
  }
 }else if(t==='willows'){
  grass();rock(-9,4,1.4);line(-2,1,3,-24,'#583a30',5);line(-2,-1,3,-26,'#aa7541',2);
  for(let x of [-17,18,5,-7,12,-13,0]){
   let y=-39+Math.abs(x)*.53;
   line(4,-18,x,y,'#694332',2);tuft(x,y,9,leaves[2]);
   for(let j=-6;j<=5;j+=2){
    let h=rng(10,26);
    for(let i=0;i<h;i++){
     let u=x+j+2*sin(i*.15);
     rect(u,y+i,i%3?1:2,1,leaves[2][i%5?2+(j+6)%3:4]);if(i%4===0)dot(u-1,y+i,'#d2e66a')
    }
   }
  }
  tuft(8,5,5,leaves[4]);flower(8,1,2)
 }else if(t==='lotus'){
  pool();
  for(let [x,y] of [[-16,-3],[10,-6],[4,0],[16,2],[-7,5]]){
   pad(x,y);pad(x-3,y+2);line(x,y,x+1,y-6,'#317457');flower(x+1,y-7,3)
  }
 }else if(t==='bamboo'){
  grass();
  for(let i=0;i<13;i++){
   let x=-18+3*i,y=rng(-6,5),h=rng(31,58),slant=rng(-6,6);
   line(x,y,x+slant,y-h,'#214c3b',3);line(x,y,x+slant,y-h,'#76aa38',2);
   for(let j=5;j<h;j+=7){
    let a=x+j/h*slant,b=y-j;rect(a,b,3,1,'#d2e57a');
    if(j>=15)for(let k of [-1,1]){
     let d=rng(3,9);line(a,b,a+d*k,b-5,'#396537');
     for(let w=0;w<4;w++)line(a+k*d,b-5,a+k*(d+4-w),b-9+2*w,leaves[4][rng(1,5)],2)
    }
   }
  }
  fence([-24,2],[1,14]);rock(13,7,1.4)
 }else if(t==='ginkgo'||t==='pennants'){
  grass();const gold=t==='ginkgo';tree(0,2,1.23,gold?3:0,gold);
  if(gold){
   for(let i=0;i<50;i++)rect(rng(-18,18),rng(-6,9),2,1,pick(['#e18b23','#ffe155','#fff69d']));
   block(7,8,7,3,0,4,...wood)
  }else for(let i=0;i<11;i++){
   let x=-18+4*i,y=rng(-40,-22);rect(x,y,1,10,'#af2927');rect(x-1,y+5,3,8,i%2?color:'#e33520');rect(x-1,y+5,3,1,'#ffcb5e');rect(x,y+7,1,4,'#fff5a2')
  }
 }else if(t==='vine'||t==='chime'){
  frame();
  if(t==='vine'){
   for(let i=-16;i<=16;i+=5)block(i,0,1,12,31,1,...wood);
   for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)tuft(...iso(i*7,j*7,33),7,leaves[4]);
   for(let i=-22;i<=21;i+=3){
    let v=-22-Math.abs(i)*.44+rng(-3,3);
    for(let j=0,r=rng(5,12);j<r;j+=2)oval(i+j%3-1,v+j,1.85-j/r,1,pick(roofStyle?[light,color,'#ffe5d2']:['#8664ad','#e8bbee','#c893dd']))
   }
  }else{
   for(let i=-13;i<=13;i+=5){
    let [x,y]=iso(i,8,27);rect(x,y,1,15,'#632b22');oval(x,y+6,2,3,'#995024');oval(x-1,y+5,2,2,'#ffbd49');rect(x-3,y+7,6,1,'#fff484');
    rect(x-1,y+10,3,6,i%2?color:'#12928d');dot(x,y+12,'#ffe48d')
   }
   roof(0,0,30,19,12,12,'jade',.72)
  }
 }else if(t==='gazebo'){
  pool();base(9,9,1,5);
  for(let i of [-7,7])for(let j of [-7,7])post(i,j,6,22);
  rail(-8,8,8,8,3);rail(8,8,8,-8,3);lamp(-13,-19);lamp(13,-19);
  roof(0,0,28,15,15,17,'jade',0,true);pad(15,4);pad(-14,4)
 }else if(t==='moonGate'){
  grass();tree(3,-7,.69,1);
  // 一圈石框内透出桃花，洞口一直开到门槛。
  for(let x=-21;x<=21;x++){
   let y=x*.5,r=Math.sqrt(Math.max(0,144-x*x));
   for(let z=0;z<33;z++){
    let d=x*x+(z-13)*(z-13);
    if(r&&d<144)continue;
    rect(x,y-z,1,2,d<175?'#605954':d<205?'#d1b796':z<4?'#998472':z>29?'#c8b99a':'#fff4d1')
   }
  }
  block(0,-1,21.5,2,32,2,...slate);roof(0,0,34,22,4,5,'blue',.9);
  tuft(-19,-6,6,leaves[2]);tuft(18,9,6,leaves[0]);flower(17,5,2)
 }else if(t==='stones'){
  pool();
  for(let [x,y,w,h] of [[-8,-2,10,29],[4,-5,11,41],[13,1,8,23],[-16,0,6,14],[6,5,7,13]]){
   poly([[x-w,y],[x-w*.7,y-h*.64],[x-3,y-h],[x+w*.5,y-h+4],[x+w,y-4],[x,y+3]],'#4b5753');
   poly([[x-w,y],[x-w*.7,y-h*.64],[x-3,y-h],[x+w*.33,y-h+4],[x,y-h*.5],[x+2,y-4]],'#9ca493');
   line(x-w*.7,y-h*.64,x-3,y-h,'#f6e5bf',2);tuft(x-1,y-h+2,4,leaves[4])
  }
  line(-3,-22,-6,5,'#3aa4bb',4);line(-3,-22,-6,5,'#b7f7ef',2);oval(-4,7,6,1,'#e1fff2')
 }else if(t==='stoneLamp'){
  grass();tuft(11,-1,8,leaves[4]);rock(-11,2,1.5);
  for(let [w,z,h] of [[9,0,3],[6,3,3],[3,6,13],[6,19,3],[8,22,2]])block(0,0,w,w,z,h,...grey);
  block(0,0,5,5,24,10,'#fbab3d','#fff7a0','#ffba3e');
  for(let x of [-5,0,5])for(let y of [-5,0,5])if(x===5||y===5)block(x,y,.65,.65,24,10,...slate);
  roof(0,0,34,10,10,8,'blue',0);flower(12,4,3)
 }else if(t==='lionPair'){
  for(let a of [-7,7]){
   let x=a*2;
   block(a,-a,8,8,0,5,...slate);block(a,-a,9,9,5,2,...stone);
   oval(x+2,-14,7,9,grey[2]);oval(x,-15,6,9,grey[1]);
   for(let i of [-4,3]){rect(x+i-2,-15,4,9,grey[2]);rect(x+i-2,-14,3,8,grey[0]);oval(x+i-1,-7,3,2,grey[0])}
   oval(x,-21,9,8,grey[2]);
   for(let i=0;i<10;i++){let u=x+7*cos(i*.63),v=-22+7*sin(i*.63);oval(u,v,3,3,grey[2]);oval(u-1,v-1,2,2,grey[0])}
   oval(x-1,-21,6,6,grey[1]);for(let j of [-4,2]){oval(x+j,-23,2,2,'#f8f2cc');rect(x+j-1,-23,2,2,ink)}
   oval(x-1,-18,5,2,grey[0]);rect(x-3,-20,4,2,ink);rect(x-2,-16,3,1,ink);
   oval(x-2,-13,3,2,color);dot(x-3,-14,light)
  }
 }else if(t==='goTable'){
  grass();for(let a of [-12,12]){block(a,-a,4,4,0,5,...grey);block(a,-a,5,5,5,2,...stone)}
  block(0,0,5,5,0,10,...slate);block(0,0,10,10,10,3,...wood);
  for(let i=-8;i<=8;i+=2){edge(iso(i,-8,13),iso(i,8,13),'#a76a3c');edge(iso(-8,i,13),iso(8,i,13),'#a76a3c')}
  for(let i=0;i<21;i++)oval(...iso(rng(-3,3)*2,rng(-3,3)*2,14),1,1,i%2?ink:'#fffbe5')
 }else if(t==='swing'){
  grass();
  for(let i of [-14,14])for(let j of [-8,8]){
   edge(iso(i,j),iso(i,0,34),'#754025',3);edge(iso(i,j),iso(i,0,34),'#e69d4f')
  }
  block(0,0,18,2,33,3,...wood);
  for(let i of [-7,7])edge(iso(i,0,34),iso(i,4,7),color,2);
  block(0,4,8,3,6,2,...wood);tuft(-12,-42,5,leaves[2]);flower(-13,-44,2);tuft(14,-28,5,leaves[2]);flower(13,-30,2)
 }else if(t==='ribbons'){
  grass();
  for(let i of [-1,1,0]){
   let x=i*16,y=i?0:6;block(x/2+y,-x/2+y,5,5,0,4,...slate);flag(x+2,y-4,i===0?color:i<0?'#1a9585':'#ea4825',i?34:53);
   if(!i){rect(x-4,y-41,6,15,color);rect(x-4,y-29,6,1,'#ffcc39');rect(x-2,y-39,2,6,'#ffec92');lamp(x+6,y-50)}
  }
 }else if(t==='stele'){
  grass();base(13,8);block(0,0,10,5,4,4,...stone);
  block(0,0,8,3,7,30,'#c2bbaa','#646762','#494b53');block(0,0,10,4,37,3,...grey);
  for(let i=-5;i<=5;i+=3)for(let z=12;z<=34;z+=2){let [x,y]=iso(i,3,z);rect(x,y,rng(1,2),1,'#ffe5a4')}
  tuft(-17,0,6,leaves[2]);rock(14,4,1.5);flower(-16,-5)
 }else if(t==='crane'){
  pool();pad(17,2);pad(-17,-3);
  for(let d of [-1,1]){
   let x=d*10,y=d*3;
   for(let u of [-2,2])line(x+u,y,x+u,y-14,'#433139');
   oval(x,y,6,1,'#c0fff1');oval(x,y-15,7,5,'#aba8a3');oval(x,y-16,7,4,'#fff7d9');
   line(x+3*d,y-16,x+8*d,y-12,ink,2);line(x+1*d,y-15,x+7*d,y-11,ink,2);
   line(x-4*d,y-17,x-2*d,y-27,'#fff5cc',3);line(x-2*d,y-27,x-5*d,y-33,'#3e3241',3);
   oval(x-5*d,y-33,3,2,'#fff8d9');rect(x-5*d-1,y-36,4,2,'#e33529');dot(x-6*d,y-33,ink);line(x-8*d,y-33,x-13*d,y-31,'#643525')
  }
 }
}
