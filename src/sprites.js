const art={}, mini={}, people=[],trees=[],bushes=[];
function rail(x,y,X,Y,n){
 const a=iso(x,y,5),b=iso(X,Y,5);
 for(let i=1;i<5;i++)edge(offset(a,0,-i),offset(b,0,-i),i%2?'#b99678':'#ffebbb');
 for(let i=0;i<=n;i++){let [u,v]=iso(x+(X-x)*i/n,y+(Y-y)*i/n,5);rect(u-1,v-6,3,7,'#a87b60');rect(u-1,v-6,2,6,'#ffeecc');rect(u-1,v-7,3,1,'#fff7d7')}
}
function building(t,lv=1,n=0){
 const big=t==='hall';
 return sprite(big?166:96,big?162:148,big?83:48,big?121:122,()=>{
  if(big){
   base(32,30,0,4);base(26,23,5,3,0,-2);
   rail(-31,-29,-31,29,7);rail(-31,-29,31,-29,8);
   stairs(0,21,9,9,8);rail(-31,29,-10,29,3);rail(10,29,31,29,3);rail(31,29,31,-29,7);
   facade(0,-2,9,22,16,21,'red',5);
   for(let i of [-20,20]){
    for(let j of [17,-20]){let [a,b]=iso(i,j,9);rect(a-2,b-24,5,24,'#972b24');rect(a-1,b-24,2,23,'#f75d29');rect(a-2,b-3,5,2,'#fbbb45')}
    lamp(...iso(i,18,27),1.5)
   }
   roof(0,-2,32,32,25,19,'sun',.56,true);
   facade(0,-2,43,15,10,13,'red',5);
   roof(0,-2,57,24,18,20,'sun',.6,true);
   for(let y of [-21,21])flag(...iso(29,y,5),'#e53c20',35);
   for(let i of [-13,13]){
    let [u,v]=iso(i,29,6);rect(u-3,v-4,7,6,'#907462');rect(u-3,v-4,4,5,'#f6d79a');
    oval(u,v-7,3,4,'#a17748');oval(u-1,v-9,3,3,'#ecb359');rect(u-3,v-10,2,2,'#fff2a8')
   }
   for(let i of [-9,9])lamp(...iso(i,19,28),1.25);
   block(0,17,6,1,22,7,'#e59928','#452629','#86421c');
   edge(iso(-6,18,29),iso(6,18,29),'#ffcd57');
   for(let i of [-3,1]){let [u,v]=iso(i,18,26);rect(u,v,3,2,'#fcca45');dot(u+1,v-1,'#ffda5c')}
   embellish(t,roofStyle);return
  }
  if(t==='road'){
   for(let j=0;j<4;j++)for(let i=0;i<4;i++)block(i*8-12,j*8-12,4,4,0,5,pick(['#f1daaa','#e9c99a','#f7dfb1']),'#c39772','#946946')
  }
  if(t==='home'){
   kite(0,0,31,15,'#b3a368');kite(0,-1,29,14,'#e9c588');
   tree(16,-2,.55,n%2?1:2,true);
   base(11,10,0,2,-3,-4);
   facade(-3,-4,3,10,8,12,'timber',3);
   roof(-3,-4,16,16,13,12,n%2?'sea':'blue',.57);
   if(lv>1){facade(-3,-4,25,7,5,8);roof(-3,-4,34,12,9,10,lv===2?'blue':'jade',.6,lv===3)}
   lamp(-15,-12,.72);
   fence([-27,2],[-15,8],2);fence([-6,13],[0,16],1);fence([0,16],[22,5],3);
   tuft(6,7,4,leaves[0]);tuft(15,3,4,leaves[2]);
   for(let i=0;i<6;i++)dot(rng(4,8),rng(3,6),'#fff5d6')
  }
  if(t==='tower'){
   base(16,16,0,4);stairs(0,12,5,5,4);
   let z=5;
   for(let k=0;k<5;k++){
    let w=10-k,h=k?8:14;
    facade(0,0,z,w,w,h,'red',3,k===0);roof(0,0,z+h+1,w+5,w+5,k===4?13:10,k%2?'sea':'blue',0,true);z+=h+6;
   }
   rect(-1,-z-20,3,14,'#a15a23');rect(0,-z-24,1,19,'#ffc240');
   for(let j=0;j<5;j++){rect(-2,-z-j*2-11,5,1,'#ffce4a');dot(-1,-z-j*2-11,'#fff7a4')}
   tuft(17,1,5,leaves[0]);tuft(22,-1,3,leaves[2]);
  }
  if(['tea','inn','school','opera'].includes(t)){
   let tall=t!=='tea'||lv>1;
   let pal={tea:'jade',inn:'clay',school:'blue',opera:'sea'}[t];
   base(14,12,0,3,0,-1);stairs(0,9,6,4,4);
   facade(0,-2,4,12,9,14,t==='inn'?'timber':'red',3);
   roof(0,-2,20,18,14,12,pal,.62,t==='opera');
   if(tall){facade(0,-2,28,9,7,10,t==='school'?'timber':'red',3,false);roof(0,-2,39,15,11,11,pal,.61,lv===3||t==='opera')}
   lamp(-19,-16);lamp(1,-6);
   if(t==='tea'||t==='inn'){
    rect(17,-26,2,31,'#82412c');rect(14,-26,14,2,'#61362a');rect(19,-24,9,15,'#984127');rect(20,-24,7,13,t==='tea'?'#236955':'#dc3b24');
    C.fillStyle='#ffe998';C.font='bold 8px SimSun';C.fillText(t==='tea'?'茶':'酒',19,-15);
    crate(9,6)
   }
   if(t==='school')tuft(11,6,6,leaves[3]);
   if(t==='opera')flag(20,5);
  }
  if(t==='market'){
   kite(0,0,32,16,'#bc905d');kite(0,-1,31,15,'#efc989');
   base(12,9,0,2,1,-5);facade(1,-5,3,11,7,11,'timber',3);roof(1,-5,15,15,10,9,lv>1?'sun':'blue',.6);
   for(let a of [-12,12]){let [x,y]=iso(a,13);rect(x,y-13,2,13,'#783a22')}
   for(let i=0;i<8;i++){
    const a=-12+i*3,b=a+3,p=iso(a,3,17),q=iso(b,3,17),r=iso(a,14,13),s=iso(b,14,13);
    poly([p,q,s,r],i%2?'#ffedab':n%2?'#ef7526':'#e54a26');
    poly([r,s,offset(s,0,3),offset(r,0,3)],i%2?'#e39c54':'#a22f24')
   }
   for(let j of [-8,0,8])crate(j-11,j*.5+6);
   flag(24,2,n%2?'#d6451b':'#d13523',31);crate(12,7);crate(4,11);
  }
  if(t==='field'){
   block(0,0,17,17,0,2,'#8c5d31','#bb772d','#8e5725');
   for(let i=-15;i<=15;i+=5){
    edge(iso(i,-16,2),iso(i,16,2),'#c38636',3);
    for(let j=-15;j<=15;j+=2){
     let [x,y]=iso(i,j,2),h=rng(4,8);
     line(x,y,x-2,y-4,pick(['#d39b18','#feb81a','#ba8d1c']));rect(x,y-h,1,h,'#ffbc1c');rect(x-1,y-h,2,3,'#ffe44b');rect(x-1,y-h-1,1,2,'#fff092')
    }
   }
   fence([0,17],[32,1],4);fence([-30,2],[0,17],4);
   if(lv>1||n%2){rect(7,-22,1,19,'#80432b');rect(1,-15,13,2,'#663422');rect(5,-15,5,7,'#b94520');oval(7,-17,3,3,'#bb813b');rect(3,-20,9,2,'#f4c863')}
  }
  if(t==='well'){
   kite(0,0,23,11,'#cab281');
   for(let i=0;i<4;i++)block(0,0,8,8,i*2,2,'#e7d5ac','#ae8971','#765952');
   kite(0,-8,12,6,'#397f83');kite(0,-7,9,4,'#68c2b0');
   for(let i of [-7,7]){const [x,y]=iso(i,0,6);rect(x,y-14,2,14,'#82442c')}
   edge(iso(-7,0,15),iso(7,0,15),'#cf8242',2);rect(1,-15,1,8,'#7c4a2e');roof(0,0,21,11,7,7,'blue',.65);
   block(10,7,3,3,0,5,...wood);tuft(15,0,4,leaves[0])
  }
  if(t==='garden'){
   tree(8,-3,.94,[1,5,4,3,1,2][roofStyle]);tree(-13,2,.7,[1,5,4,3,5,4][roofStyle]);
   rock(7,7);tuft(0,7,5,leaves[2]);tuft(12,6,3,leaves[0]);fence([-25,2],[-9,10],2);
   for(let i=0;i<20;i++)rect(rng(-12,14),rng(0,11),2,1,pick(['#ef716a','#ffbb9b','#fff2d2']))
  }
  if(t==='mill'){
   base(12,12);facade(0,0,4,10,10,13);roof(0,0,19,16,13,11,'clay',.6);
   for(let i=0;i<16;i++){
    const x=13+11*cos(i*PI/8),y=-4+13*sin(i*PI/8);
    line(13,-4,x,y,'#8f4721',2);rect(x-2,y-2,5,5,'#633622');rect(x-1,y-2,4,4,'#d68436');rect(x-1,y-2,3,1,'#fcb759')
   }
   oval(13,-4,3,3,'#ffba52');oval(13,-4,1,1,'#46272b')
  }
  if(t==='remove'){
   line(-15,11,13,-22,'#553326',6);line(-15,10,12,-21,'#be6837',4);line(-15,10,11,-21,'#ecaa4b',2);
   poly([[-9,-30],[0,-36],[14,-30],[25,-17],[25,-5],[17,-13],[4,-25]],'#4a3840');
   poly([[-9,-30],[0,-34],[12,-29],[23,-17],[24,-8],[12,-22]],'#abc1ba');line(-8,-30,1,-33,'#ffefd2',2);
   rect(3,-30,10,10,'#69402c');rect(4,-30,8,8,'#db8143');rect(4,-30,8,2,'#ffcb73')
  }
  if(scenic(t))decorate(t);
  else if(extraTypes[t])district(t);
  embellish(t,roofStyle);
 },1302+lv*24+n*322)
}
function makePerson(i,f){
 return sprite(20,24,10,22,()=>{
  const col=[['#ac291e','#f35532'],['#1c5d78','#4888aa'],['#346250','#77ae76'],['#b74b56','#ff9d95'],['#895236','#eca04c'],['#664276','#aa80c3'],['#785340','#fff2ca']][i];
  rect(-3,-2,3,2,ink);rect(f?1:0,-2-f,3,2,ink);
  rect(-3,-9+f,7,7,ink);rect(-4,-5,9,3,col[0]);rect(-3,-6,5,4,col[1]);
  rect(-4,-9+f,9,4,col[0]);rect(-3,-9+f,6,3,col[1]);
  rect(-4,-6+f,2,1,'#ffd7a0');rect(4,-7+f,1,2,'#ffe0af');rect(-3,-6,6,1,'#f4bf6a');
  rect(-4,-15+f,8,6,ink);rect(-3,-16+f,6,8,ink);rect(-4,-13+f,6,4,'#ffb97f');rect(-4,-13+f,5,3,'#ffe0a3');
  dot(-3,-12+f,ink);dot(0,-12+f,ink);dot(1,-11+f,'#e37458');rect(-3,-15+f,4,1,'#604345');
  if(i===4||i===2){oval(0,-15+f,6,2,'#875126');oval(0,-16+f,5,2,'#ffd55a');rect(-2,-19+f,5,3,'#df973d');rect(-2,-19+f,3,1,'#ffdc71')}
  else {rect(-1,-19+f,4,4,ink);rect(-1,-18+f,2,1,'#715056');rect(-2,-16+f,5,1,col[1]);if(i===3||i===5)rect(3,-15+f,2,2,'#ff4f35')}
 })
}
function objectIcon(t){
 return sprite(32,32,16,16,()=>{
  if(t==='coin'){
   for(let [r,c] of [[13,'#713416'],[12,'#c76b16'],[11,'#ffbc22'],[10,'#ffe876'],[9,'#b55a11'],[8,'#f59613']])oval(0,0,r,r,c);
   oval(-1,-1,7,7,'#ffbc19');rect(-5,-5,10,10,'#ffe874');rect(-4,-4,8,8,'#b25d0d');rect(-3,-3,6,6,'#814216');rect(-8,-9,6,2,'#fff098');rect(-10,-7,3,2,'#fffbd1');rect(7,6,3,2,'#fff19d')
  }else if(t==='rice'){
   for(let k of [-5,3,9]){line(-7,13,k,-9,'#76432b',2);line(-7,12,k,-9,'#ffc235');
    for(let i=0;i<5;i++){let x=k-(k+7)*i/10+(i%2?2:-2),y=i*3-11;oval(x,y,2,3,'#a35b22');oval(x,y-1,2,2,'#ffca38');rect(x-1,y-3,2,3,'#ffef84')}}
   line(-7,11,-11,-3,'#649043',3);line(-7,11,11,1,'#7cac48',3);line(-6,10,10,1,'#c9d758');rect(-8,7,8,3,'#c45325')
  }else if(t==='pop'){
   for(let i of [1,0]){let x=i*11-5,y=i*2;
    oval(x,y+7,8,5,ink);oval(x,y+7,7,4,i?'#eb7843':'#428c86');
    rect(x-6,y-7,13,12,ink);rect(x-5,y-3,10,8,'#ffba7e');rect(x-5,y-3,8,6,'#ffe0a6');rect(x-3,y-1,2,2,ink);rect(x+2,y-1,2,2,ink);rect(x-4,y-9,9,3,ink);rect(x-2,y-13,5,5,ink);rect(x-3,y-10,7,2,i?'#ff8862':'#62b7a2');rect(x-5,y-7,6,1,'#705048');line(x-3,y+5,x,y+8,'#ffefd2',2)}
  }else if(t==='rich'){
   for(let i=0;i<5;i++){let a=i*.4*PI-PI/2,x=cos(a)*8,y=sin(a)*8;
    oval(x,y,6,6,'#84312e');oval(x,y,5,5,'#d54133');oval(x,y-1,5,4,'#ff8270');oval(x-1,y-3,2,1,'#ffd7ab')}
   oval(0,0,7,7,'#cb3725');for(let i=0;i<8;i++)line(0,0,7*cos(i*PI/4),7*sin(i*PI/4),'#ffdc60');oval(0,0,4,4,'#ffb11d');oval(0,-1,2,2,'#ffec80')
  }else if(t==='festival'){
   rect(-1,-16,3,32,'#ec9a24');rect(-3,10,7,3,'#b6471c');
   rect(-5,-14,11,4,'#ba5617');rect(-4,-13,9,2,'#ffcf50');
   oval(0,-1,12,10,'#792423');oval(0,-2,11,9,'#ee3422');oval(0,-2,8,9,'#ac241e');
   oval(0,-2,7,9,'#ef4624');oval(0,-2,4,9,'#ff8b21');oval(0,-1,2,7,'#ffd64b');
   rect(-5,7,11,3,'#b6431b');rect(-5,7,11,1,'#ffdb54');rect(-1,11,3,5,'#ffbe39');
   rect(-9,-7,3,2,'#ffce7e')
  }else if(t==='book'){
   rect(-10,-11,20,25,'#6f3e25');rect(-10,-11,18,24,'#d8bc83');rect(-11,-13,20,24,'#3c7b76');rect(-10,-12,18,22,'#519490');rect(-9,-11,2,21,'#275355');rect(0,-10,6,14,'#ffe2a3');for(let i=0;i<3;i++)rect(2,-8+i*4,2,2,'#955238');for(let i=0;i<4;i++)rect(-12,-10+i*6,5,1,'#f1c98e');rect(-10,11,18,1,'#fff6c8')
  }else if(t==='shop'){
   rect(-11,-4,23,17,'#612c28');rect(-9,0,18,10,'#ae5332');rect(-7,0,14,7,'#44232a');rect(-8,7,16,2,'#ffbf51');
   for(let i=0;i<5;i++){let a=-10+i*4,b=-14+i*6;poly([[a,-10],[a+4,-10],[b+5,0],[b,0]],i%2?'#fff4c2':'#ee5127');rect(b,0,6,3,i%2?'#d4a462':'#a52c1f')}
   rect(-11,-12,23,3,'#e09e45');rect(-9,-13,20,1,'#ffe282')
  }
 })
}
function iconsInit(){
 for(let t of ['coin','rice','pop','rich','book','shop','festival'])mini[t]=objectIcon(t).toDataURL();
 for(let t of Object.keys(data))art[t]=building(t);
 for(let i=0;i<7;i++)people.push([makePerson(i,0),makePerson(i,1)]);
 for(let i=0;i<24;i++)trees.push(sprite(60,80,30,70,()=>tree(0,0,.77+rand()*.53,i%6,i>=18),i*221+204));
 for(let i=0;i<16;i++)bushes.push(sprite(40,30,20,22,()=>{let p=leaves[[0,2,4][i%3]];tuft(3,0,6,p);tuft(-4,1,4,p);if(i%3===0)for(let j=0;j<9;j++)rect(rng(-6,6),rng(-6,0),2,1,'#fff8b9')},i*771+246))
}
function spriteFor(b){
 if(b.t==='road')return roadSprite(b.skin||0,15);
 const n=b.t==='home'||b.t==='field'||b.t==='market'?Math.abs(b.x*3+b.y)%2:0;
 return styled(b.t,b.skin||0,b.lv,n)
}
function cropped(s){
 let ctx=s.getContext('2d'),pixels=ctx.getImageData(0,0,s.width,s.height).data;
 let minX=s.width,minY=s.height,maxX=0,maxY=0;
 for(let i=3;i<pixels.length;i+=4)if(pixels[i]){
  let x=(i-3)/4%s.width,y=Math.floor(i/4/s.width);
  minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y)
 }
 let out=surface(maxX-minX+1,maxY-minY+1);
 out.getContext('2d').drawImage(s,-minX,-minY);return out.toDataURL();
}
