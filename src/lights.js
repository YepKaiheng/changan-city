// 灯光独立于地形分块，天色变化不触发地图重绘或画布缩放。
const smooth=t=>{const k=clamp(t,0,1);return k*k*(3-2*k)};
function skyAt(h){
 const amber=smooth(1-Math.abs(h-19)/2);
 const dawn=smooth(1-Math.abs(h-6.25)/1.25);
 const fade=1-smooth((h-5)/2.5)+smooth((h-17)/4);
 const night=fade*(.5+.5*fade);
 const lamps=1-smooth((h-5.25)/1.9)+smooth((h-17.8)/2.7);
 return {night,lamps,amber,dawn}
}
let amberGlow;
function makeGlow(){
 const c=surface(96,96),ctx=c.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,48);
 g.addColorStop(0,'rgba(255,180,68,.94)');g.addColorStop(.2,'rgba(255,128,28,.51)');
 g.addColorStop(.57,'rgba(230,80,13,.16)');g.addColorStop(1,'rgba(176,49,13,0)');
 ctx.fillStyle=g;ctx.fillRect(0,0,96,96);return c
}
// 只取绘制后仍可见的窗格、灯芯，保留屋脊、隔扇和树叶的遮挡。
function lightMask(s){
 if(s.warm!==undefined)return s.warm;
 const pixels=s.getContext('2d').getImageData(0,0,s.width,s.height);
 const a=pixels.data;let hits=0;
 for(let i=0;i<a.length;i+=4){
  const c=a[i]*65536+a[i+1]*256+a[i+2];
  if(c===0xffb738||c===0xffcd68||c===0xc6652e||c===0xaf704a||c===0xf34820||c===0xffb943){
   a[i]=255;a[i+1]=c===0xf34820?103:192;a[i+2]=c===0xf34820?21:71;hits++
  }else a[i+3]=0
 }
 if(!hits)return s.warm=null;
 const c=surface(s.width,s.height);c.getContext('2d').putImageData(pixels,0,0);
 return s.warm=c
}
function lightTown(queue,h){
 const {night,lamps,dawn,amber}=skyAt(h);
 if(!(night||lamps||dawn||amber||city.festival))return;
 view.save();
 const clarity=mode?.64:1;
 function veil(color,alpha,op='source-over'){
  if(alpha<=0)return;
  view.globalCompositeOperation=op;view.globalAlpha=alpha*clarity;
  view.fillStyle=color;view.fillRect(0,0,width,height)
 }
 veil('#ffbd96',dawn*.23);veil('#ff8843',amber*.28);
 veil('#ffbc8b',amber*.39,'multiply');
 veil('#192858',night*.52);veil('#7869b5',night*.87,'multiply');
 if(lamps||city.festival){
  if(!amberGlow)amberGlow=makeGlow();
  view.globalCompositeOperation='lighter';
  const glow=(x,y,r,k,aspect=1)=>{
   if(k<=.01)return;
   view.globalAlpha=Math.min(1,k);
   view.drawImage(amberGlow,round(x-r),round(y-r*aspect),round(r*2),round(r*2*aspect))
  };
  const lighting=Math.min(1,lamps*(city.festival?1.22:1)+.15*city.festival/3);
  for(const o of queue){
   const px=round(originX+o.x*scale),py=round(originY+o.y*scale);
   const flicker=.93+.055*sin(elapsed*3.5+o.x)+.015*sin(elapsed*7+o.y);
   const aura=(dx,dy,r,k=1,ratio=1)=>glow(px+dx*scale,py+dy*scale,r*scale,k*lighting*flicker,ratio);
   function wick(dx,dy,r,k=1){
    aura(dx,dy,r,k);
    if(scale<.6)return;
    view.globalAlpha=lighting*.92*k;view.fillStyle='#ff8232';
    view.fillRect(round(px+(dx-2)*scale),round(py+(dy-3)*scale),round(4*scale),round(6*scale));
    view.fillStyle='#ffe285';view.fillRect(round(px+(dx-1)*scale),round(py+(dy-1)*scale),round(2*scale),round(3*scale))
   }
   if(o.person){
    if(o.pose==='walk'&&scale>.64){
     const dx=o.flip?7:-7,dy=round(-9+sin(elapsed*5+o.x*.03));
     aura(dx,dy,16,.74);
     view.globalAlpha=lighting;view.fillStyle='#ffbf4b';
     view.fillRect(round(px+(dx-1.4)*scale),round(py+(dy-1.5)*scale),round(3*scale),round(4*scale));
     view.fillStyle='#fff3a5';view.fillRect(round(px+dx*scale),round(py+dy*scale),Math.ceil(scale),Math.ceil(scale))
    }
    continue
   }
   if(o.tag==='pole'){
    const d=o.flip?-7:7;
    wick(d,-16,25);aura(d,0,26,.71,.48);continue
   }
   if(o.tag==='bridge'){
    wick(-13,-12,16,.82);
    const tide=sin(elapsed*3+o.x);
    aura(-22,6,25,.53,.42);
    view.globalAlpha=lighting*.75;view.fillStyle='#ffb84a';
    for(let j=0;j<5;j++)view.fillRect(round(px+(-23+tide*(j%3+1)+j)*scale),round(py+(5+j*2)*scale),round((9-j)*scale),Math.max(1,round(scale*.7)));
    continue
   }
   if(o.s===boat){wick(-13,-4,14,.75);aura(-12,8,15,.45,.38);continue}
   const b=o.b;if(!b)continue;
   const k=key(b.x,b.y);
   if(!stats.live.has(k)||stats.idle.has(k)||b.closed)continue;
   const t=b.t;
   if(scenic(t)){
    if(t==='stoneLamp'){wick(0,-26,33);aura(0,0,22,.48,.47)}
    else if(t==='gazebo'){wick(-13,-16,20);wick(13,-16,20);aura(0,4,24,.5,.42)}
    else if(t==='ribbons')wick(6,-43,17);
    continue
   }
   if(['field','paddy','range','orchard','mine','quarry','lumber','pit','apiary','mulberry','teaFarm','veg','herb','garden','plum','well','fish'].includes(t))continue;
   const home=isHome(t),late=['inn','tea','market','tavern','lantern','opera','foodstall','post','stage','bazaar'].includes(t);
   const stagger=(mix32(doorOf(b))%100)/100;
   const rest=home?21.8+stagger*2:late?21.2+stagger*1.75:19.8+stagger;
   let power=1;
   if(home||jobs[t]||t==='school'){
    const hour=h<4?h+24:h;
    power=.14+.86*(hour<12?smooth((hour-4.55-stagger)/1.35):1-smooth((hour-rest)/.8));
    if(city.festival&&late)power=Math.max(power,.86);
    if(home&&!register.homes.get(doorOf(b))?.families.length)power=.08
   }
   const light=lightMask(o.s);
   if(light){
    view.globalAlpha=power*lighting;
    view.drawImage(light,round(originX+(o.x-o.s.ax)*scale),round(originY+(o.y-o.s.ay)*scale),round(o.s.width*scale),round(o.s.height*scale))
   }
   if(t==='hall'||t==='grand'){
    aura(-11,-18,46,.92);aura(22,-12,30,.8);aura(0,-50,36,.8);
    if(t==='hall')for(const x of [-20,-9,9,20])wick(x-18,(x+18)/2-24,19);
   }else if(t==='tower'){
    for(let i=0;i<5;i++)aura(0,-10-i*14,19-i,.7)
   }else if(t==='market'){
    aura(-10,-6,25,power);wick(18,-8,19,power)
   }else if(t==='home'){
    wick(-15,-10,22,power);aura(2,-5,21,power*.73)
   }else if(['tea','school','inn','opera'].includes(t)){
    wick(-19,-13,23,power);wick(1,-3,17,power);aura(0,-10,28,power*.67)
   }else if(t==='lantern'){
    for(let j of [-14,0,14])aura(j,-14,24,power)
   }else if(light||home||late){
    aura(-9,-8,24,power*.77);aura(9,-7,19,power*.64)
   }
  }
  if(city.festival&&!mode){
   for(let i=0;i<25;i++){
    const k=i%4,t=elapsed*.48+i;
    const x=round((i*.618033988%1)*width+22*sin(t)+8*k*cos(t*.64)),y=round((height+100)-((i*.31789%1)*(height+180)+elapsed*(5+k*2))%(height+180));
    const f=(2+k)*scale*.52;
    glow(x,y,6*f,lighting);
    view.globalCompositeOperation='source-over';view.globalAlpha=.92;
    view.fillStyle='#e14314';view.fillRect(x-f,y-2*f,f*2,2.6*f);
    view.fillStyle='#ffb535';view.fillRect(x-.65*f,y-f,1.3*f,f*2);
    view.fillStyle='#fffbc2';view.fillRect(x-.3*f,y,.6*f,.72*f);
    view.globalCompositeOperation='lighter'
   }
  }
 }
 view.restore()
}
