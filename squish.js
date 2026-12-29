(()=>{
'use strict';
const {sin,cos,hypot,abs,min,max,exp,sqrt,PI}=Math;
const rand=(a,b)=>a+Math.random()*(b-a);
const clamp=(x,a,b)=>max(a,min(b,x));

const TAU=PI*2;
const palette=[
 ['#ffdfd4','#ffb2b9','#ff889b','#ce4f73','#963854','#fff4df'],
 ['#fff0b9','#ffcf74','#ff9e48','#df673c','#963e28','#fff6db'],
 ['#e7ffe6','#93e3cf','#50c5c2','#368c9a','#275b69','#efffff'],
 ['#ffe9ff','#e1c0ff','#c18cf2','#8357bb','#663878','#fff6fd']
];
const body=new Path2D('M-179 31C-182 -60 -116 -145 0 -145C116 -145 182 -60 179 31C178 119 94 155 0 155C-94 155 -178 119 -179 31Z');
const ear=new Path2D('M-54 -5Q-16 -70 15 -65C43 -61 46 -13 37 37Z');

// A randomly fractured wax coat in material coordinates. A piece may split,
// loosen and eventually fall. Its neighbours retain their individual state.
function wax(){
 const seeds=[];
 for(let y=-170;y<=180;y+=31)for(let x=-192;x<=200;x+=34){
  let u=x+rand(-14,14),v=y+rand(-12,12);
  if(hypot(u/218,(v-5)/195)<1)seeds.push({u,v});
 }
 return seeds.map(s=>{
  let {u,v}=s;
  let poly=[[-215,-186],[215,-186],[215,186],[-215,186]];
  for(const p of seeds){
   if(p===s)continue;
   const a=p.u-u,b=p.v-v;
   const side=([x,y])=>a*(x-u-a/2)+b*(y-v-b/2);
   const result=[];
   for(let j=0;j<poly.length;j++){
    const m=poly[j],n=poly[(j+1)%poly.length],f=side(m),g=side(n);
    if(f<=0)result.push(m);
    if((f>0)!=(g>0))result.push([m[0]+(n[0]-m[0])*f/(f-g),m[1]+(n[1]-m[1])*f/(f-g)]);
   }
   poly=result;
  }
  const shape=new Path2D();
  poly.forEach(([x,y],i)=>shape[i?'lineTo':'moveTo'](x-u,y-v));shape.closePath();
  return {u,v,shape,level:0,angle:rand(-.36,.36),hard:rand(.65,1.25),tone:Math.random()};
 });
}
const range=240,side=2*range,step=12,n=side/step+1,N=n*n;
const inkScale=2,texel=side*inkScale;
const texture=()=>{const t=document.createElement('canvas');t.width=t.height=texel;return t};
function skin(c,flavor,closed,tiles){
 const [cream,milk,pink,berry,shade,soft]=palette[flavor];
 c.setTransform(inkScale,0,0,inkScale,range*inkScale,range*inkScale);
 c.clearRect(-range,-range,side,side);
 c.lineJoin='round';c.lineCap='round';
 const grad=(x,y,r,...stops)=>{
  const g=c.createRadialGradient(x,y,0,x,y,r);
  stops.forEach(([i,k])=>g.addColorStop(i,k));return g;
 };
 const oval=(x,y,w,h,color,rot=0,line=null,size=2)=>{
  c.beginPath();c.ellipse(x,y,w,h,rot,0,TAU);
  c.fillStyle=color;c.fill();
  if(line){c.strokeStyle=line;c.lineWidth=size;c.stroke()}
 };
 const draw=(path,color,line=null,width=2)=>{
  c.fillStyle=color;c.fill(path);
  if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(path)}
 };
 function cracks(egg){
 const chipped=tiles.filter(t=>t.level>0);
 // The creamy centre shows through the wax. No automatic respawn.
 for(const t of chipped){
  c.save();c.translate(t.u,t.v);
  if(t.level===3){
   draw(t.shape,egg?grad(1,0,37,[0,"#ffc94e"],[.88,"#ff9918"],[1,"#ff7d1b"]):grad(1,0,36,[0,soft],[.7,cream],[1,milk]));
  }else{
   draw(t.shape,t.tone>.5?'#fff8ee1d':'#8b30500d',shade+'cb',t.level===1?2:4.2);
   c.translate(-.65,-1.1);c.lineWidth=t.level===1?1.15:2.7;c.strokeStyle='#ffffeb';c.stroke(t.shape);
  }
  c.restore();
 }
 for(const t of chipped){
  if(t.level!==2)continue;
  c.save();c.translate(t.u+3+t.angle*7,t.v+1);c.rotate(t.angle);c.scale(.84,.88);
  c.shadowColor=shade+'bf';c.shadowOffsetY=4;c.shadowBlur=5;
  draw(t.shape,t.tone>.56?cream:milk,soft,1.2);c.restore();
 }
 }
 // Two rounded dessert moulds use the same deformable material as the pig.
 if(flavor===1){
  const egg=new Path2D('M-176 46C-183 4 -147 -13 -144 -43C-137 -85 -104 -139 -45 -137C1 -137 35 -161 71 -137Q114 -122 120 -91C133 -58 174 -39 172 1Q169 54 147 69C121 86 125 126 62 136C20 145 -19 158 -40 143C-88 116 -112 138 -150 101Q-176 72 -176 46Z');
  draw(egg,grad(-46,-55,227,[0,'#fffefd'],[.48,'#fffbe8'],[.84,'#f7dca2'],[1,'#df923e']),'#e59b46',5);
  c.save();c.clip(egg);c.strokeStyle='#fff3bc';c.lineWidth=5;c.stroke(egg);
  oval(2,15,102,89,grad(0,9,89,[0,'#ca691bd9'],[.74,'#db7e16ba'],[1,'#e69c3100']));
  oval(-3,0,87,79,grad(-25,-36,120,[0,'#fff575'],[.5,'#ffcd21'],[.82,'#ff9710'],[1,'#e3730e']),0,'#fda324',2);
  oval(-37,-48,22,8,'#ffffe6c7',-.47);oval(-59,-30,6,6,'#fffadcd9');
  for(const d of [-1,1]){
   oval(28*d,6,5.8,8.9,'#69320d');oval(28*d-1,3,2,2,'#fff');
   oval(46*d,21,11,6,'#ff7758b0');
  }
  c.beginPath();c.moveTo(-8,14);c.quadraticCurveTo(0,26,8,14);c.lineWidth=4;c.strokeStyle='#713516';c.stroke();
  for(const [x,y] of [[109,31],[-117,23],[-82,-90],[45,94],[114,-31],[-91,77]]){
   oval(x,y,6,6,'#f8ddaa');oval(x-1,y-2,6,6,'#fffdf4');
  }
  cracks(true);c.restore();return;
 }
 if(flavor===2){
  const mould=new Path2D('M-157 21C-214 -29 -179 -124 -117 -103C-114 -181 -26 -194 0 -151C32 -192 115 -172 116 -104C178 -127 213 -34 157 23C186 100 111 178 26 149C-2 139 -7 139 -30 149C-110 175 -189 104 -157 21Z');
  draw(mould,grad(-12,-42,247,[0,'#fffef6'],[.56,'#dcfff0'],[.84,'#76c7bb'],[1,'#479e9e']),'#558d85',3);
  c.save();c.clip(mould);
  for(const d of [-1,1]){
   c.save();c.scale(d,1);
   for(const [x,y,w,h,a] of [[55,-101,36,47,-.19],[130,-42,32,43,.32]]){
    oval(x,y+6,w+3,h+1,'#8ad4bc');
    oval(x,y,w,h,grad(x-11,y-23,72,[0,'#fff9e7'],[.5,milk],[.93,pink],[1,berry]),a);
    oval(x-13,y-23,9,4,'#fffffed8',-.96);
   }
   c.restore();
  }
  const pad=new Path2D('M-107 73C-104 36 -62 43 -48 5C-27 -42 24 -40 49 4C69 38 108 32 108 77C108 119 70 125 25 111Q-2 101 -30 112C-79 130 -109 110 -107 73Z');
  draw(pad,grad(-35,12,135,[0,cream],[.53,milk],[.84,pink],[1,berry]),'#4faea6',3);
  oval(-19,-1,16,5,'#fffdecbd',-.55);cracks(false);c.restore();return;
 }
 for(const d of [-1,1]){
  c.save();c.scale(d,1);c.translate(106,-100);c.rotate(.20);
  draw(ear,grad(10,-65,90,[0,soft],[.34,milk],[.68,pink],[1,berry]),shade,2);
  draw(new Path2D('M-35 -5Q-6 -52 14 -49Q30 -45 26 13Z'),grad(2,-47,55,[0,pink],[.9,berry]));
  oval(-9,-45,12,3,'#fff9',-.71);c.restore();
 }
 const glaze=grad(-35,-57,229,[0,cream],[.38,milk],[.73,pink],[.89,berry],[1,shade]);
 draw(body,glaze,shade,2.1);
 c.save();c.clip(body);
 oval(1,88,183,75,grad(0,109,161,[0,cream+'b0'],[1,pink+'00']));
 c.strokeStyle=soft+'88';c.lineWidth=7;c.stroke(body);
 c.fillStyle=grad(-92,-121,211,[0,'#fffae9b0'],[.58,cream+'20'],[1,cream+'00']);c.fill(body);
 draw(new Path2D('M-137 -41C-137 -71 -75 -127 -14 -123Q11 -120 -1 -109C-40 -86 -75 -97 -112 -51Q-137 -20 -137 -41Z'),'#fffefa73');
 oval(-83,-94,30,8,'#fffff5e6',-.54);oval(-130,-49,7,12,'#fffffae3',.58);
 oval(-20,-116,9,5,'#fffeeecc');oval(122,-59,22,6,'#fffee59c',.94);
 oval(141,-32,4,6,'#fffdecaa',-.2);
 cracks(false);
 c.restore();
 for(const d of [-1,1]){
  c.save();c.scale(d,1);
  oval(103,29,48,34,grad(103,29,39,[0,'#fe7070c7'],[1,'#ff677000']));
  for(let i=-1;i<=1;i++)oval(102+9*i,29,1.9,5.7,'#c9424794',-.5);
  if(closed){
   c.beginPath();c.moveTo(46,-6);c.quadraticCurveTo(63,11,79,-7);
   c.strokeStyle='#572623';c.lineWidth=6.8;c.stroke();
  }else{
   oval(63,-7,15.9,18.1,grad(62,-14,27,[.1,'#2c1716'],[.72,'#522624'],[1,'#a45736']));
   oval(59,-14,5.4,5.9,'#fffef7');oval(68,-3,2.6,2.6,'#fff0bd');
  }
  c.restore();
 }
 if(flavor===3){
  c.lineWidth=4;c.strokeStyle='#733953';
  for(const d of [-1,1]){
   c.beginPath();c.moveTo(0,18);c.quadraticCurveTo(11*d,36,23*d,16);c.stroke();
   for(let j=0;j<3;j++){
    c.beginPath();c.moveTo(116*d,5+j*12);c.lineTo(149*d,-4+j*20);c.strokeStyle='#854674';c.lineWidth=3;c.stroke();
   }
   oval(34*d,-122,8,18,'#9857c67e',.27*d);
  }
  oval(0,-126,9,21,'#9857c68f');
  draw(new Path2D('M-11 12Q-15 5 0 6Q15 5 11 12L3 20Q0 22 -3 20Z'),'#cb5775','#8d4362');
  oval(-4,10,3,2,'#fff8d6');
 }else{
 oval(0,28,51,36,grad(0,20,54,[0,shade+'a0'],[1,shade+'00']));
 oval(0,19,44,32,grad(-9,-6,63,[0,'#fff1dd'],[.34,'#ffb09d'],[.75,'#ff7d7e'],[1,'#d34265']),0,'#c55b64',2.5);
 for(const d of [-1,1])oval(15*d,19,6.4,10.4,'#932e43',d*.04,'#ff9789',1.5);
 oval(-15,-1,9,3,'#fffdebd6',-.28);
 }
 for(const d of [-1,1]){
  c.save();c.scale(d,1);c.translate(96,120);c.rotate(.34);
  oval(-6,0,46,44,shade+'42');
  oval(0,0,40,43,grad(-9,-28,73,[0,soft],[.5,milk],[.87,pink],[1,berry]),0,shade+'d1',2.3);
  oval(-12,-26,11,5,'#fffbebc4',-.68);oval(7,14,24,20,pink+'a1',-.24);c.restore();
 }
}

// A triangular surface with yielding rest positions and a separate elastic
// displacement. z is depth into the wax. Differences in height drive lighting.
function clay(){
 const points=Array.from({length:N},(_,i)=>{
  const x=(i%n)*step-range,y=Math.floor(i/n)*step-range;
  return {x,y,X:x,Y:y,dx:0,dy:0,z:0,vx:0,vy:0,vz:0,px:0,py:0,pz:0,ex:0,ey:0,ez:0,light:0};
 });
 const links=[];
 for(let i=0;i<N;i++){
  if(i%n)links.push([points[i-1],points[i],true]);
  if(i>=n)links.push([points[i-n],points[i],false]);
 }
 function load(finger,dt){
  const {x,y}=finger;
  let dx=x-finger.ox,dy=y-finger.oy;
  finger.ox=x;finger.oy=y;
  const travel=hypot(dx,dy);
  const dose=clamp(dt/.28,0,1)*exp(-2.65*finger.age);
  const inwardX=-clamp(x/151,-1,1),inwardY=-clamp(y/135,-1,1);
  finger.age+=dt;
  const push=min(1,finger.age*10);
  for(const p of points){
   const u=p.X-x,v=p.Y-y,r2=u*u+v*v;
   if(r2>63000)continue;
   const small=exp(-r2/4700),wide=exp(-r2/12700);
   const gap=wide-small;
   const rx=small*inwardX*49+gap*inwardX*5+u*small*.32;
   const ry=small*inwardY*47+gap*inwardY*5+v*small*.36;
   const drop=-45*small+20*gap;
   p.ex+=(rx*.56+dx*.32*wide)*push;p.ey+=(ry*.56+dy*.32*wide)*push;
   p.ez+=drop*.67*push;
   // The inner putty keeps a dent and a portion of each stroke. Fingers
   // advect nearby material while distant edges stay where they were.
   const knead=clamp(dose+travel*.00058,0,.42);
   p.px+=rx*knead*.89+dx*wide*.81;
   p.py+=ry*knead*.89+dy*wide*.81;
   p.pz+=drop*knead*.92;
   p.px=clamp(p.px,-min(107,max(26,233+p.x)),min(107,max(26,233-p.x)));
   p.py=clamp(p.py,-min(110,max(22,230+p.y)),min(110,max(22,223-p.y)));
   p.pz=clamp(p.pz,-72,31);
  }
  return travel;
 }
 function solve(hands,dt,calm){
  for(const p of points)p.ex=p.ey=p.ez=0;
  let movement=0;
  for(const f of hands)movement+=load(f,dt);
  // Limit plastic strain to prevent inverted triangles and runaway stretch.
  const limit=(v,a)=>v> a?(v-a)*.48:v< -a?(v+a)*.48:0;
  for(let round=0;round<3;round++){
   for(const [a,b,xAxis] of links){
    const dx=limit(b.px-a.px,xAxis?7.4:6.7);
    const dy=limit(b.py-a.py,xAxis?6.7:7.4);
    const dz=limit(b.pz-a.pz,9.6);
    a.px+=dx;b.px-=dx;a.py+=dy;b.py-=dy;a.pz+=dz;b.pz-=dz;
   }
  }
  const damp=exp(-dt*21);
  for(const p of points){
   const tx=p.px+p.ex,ty=p.py+p.ey,tz=p.pz+p.ez;
   p.vx=(p.vx+dt*420*(tx-p.dx))*damp;
   p.vy=(p.vy+dt*420*(ty-p.dy))*damp;
   p.vz=(p.vz+dt*420*(tz-p.z))*damp;
   p.dx=calm?tx:p.dx+p.vx*dt;p.dy=calm?ty:p.dy+p.vy*dt;p.z=calm?tz:p.z+p.vz*dt;
   p.X=p.x+p.dx;p.Y=p.y+p.dy;
  }
  for(const [a,b,hor] of links){
   const dx=limit(b.X-a.X-(hor?step:0),hor?8.5:6.9);
   const dy=limit(b.Y-a.Y-(hor?0:step),hor?6.9:8.5);
   a.X+=dx;b.X-=dx;a.Y+=dy;b.Y-=dy;
  }
  for(let i=n+1;i<N-n-1;i++){
   const p=points[i],zx=(points[i+1].z-points[i-1].z)/24,zy=(points[i+n].z-points[i-n].z)/24;
   // Soft upper-left area light, contact shadow in steep thumbprints.
   const lum=(.54*zx+.85*zy+.62)/sqrt(1+zx*zx+zy*zy);
   p.light=clamp((lum-.62)*78+p.z*.64+max(0,lum-1.023)*130,-103,53);
  }
  return movement;
 }
 function sample(u,v){
  const i=clamp((u+range)/step,0,n-1.001),j=clamp((v+range)/step,0,n-1.001);
  const k=Math.floor(i)+n*Math.floor(j),a=i%1,b=j%1;
  const value=prop=>(1-b)*((1-a)*points[k][prop]+a*points[k+1][prop])+b*((1-a)*points[k+n][prop]+a*points[k+n+1][prop]);
  return [value('X'),value('Y')];
 }
 return {points,sample,solve};
}

// Orthographic software renderer, one scan conversion per triangle. Keeps
// the toy working in embedded mobile browsers with WebGL disabled.
function surface(){
 const skinMap=texture(),ink=skinMap.getContext('2d',{willReadFrequently:true});
 const target=document.createElement('canvas'),out=target.getContext('2d');
 let paint,buf,data,res,mag;
 function size(px){
  if(px===res)return;
  res=px;mag=px/side;target.width=target.height=px;
  buf=out.createImageData(px,px);data=new Uint32Array(buf.data.buffer);
 }
 function paintSkin(flavor,closed,tiles){
  skin(ink,flavor,closed,tiles);
  paint=new Uint32Array(ink.getImageData(0,0,texel,texel).data.buffer);
 }
 function tri(a,b,d){
  let ax=(a.X+range)*mag,ay=(a.Y+range)*mag;
  let bx=(b.X+range)*mag,by=(b.Y+range)*mag;
  let cx=(d.X+range)*mag,cy=(d.Y+range)*mag;
  if(ay>by){let t=a;a=b;b=t;t=ax;ax=bx;bx=t;t=ay;ay=by;by=t}
  if(ay>cy){let t=a;a=d;d=t;t=ax;ax=cx;cx=t;t=ay;ay=cy;cy=t}
  if(by>cy){let t=b;b=d;d=t;t=bx;bx=cx;cx=t;t=by;by=cy;cy=t}
  const det=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);if(abs(det)<.0001)return;
  const sx=(cy-ay)/det,sy=(ax-cx)/det,tx=(ay-by)/det,ty=(bx-ax)/det;
  const ux=2*((b.x-a.x)*sx+(d.x-a.x)*tx),uy=2*((b.x-a.x)*sy+(d.x-a.x)*ty);
  const vx=2*((b.y-a.y)*sx+(d.y-a.y)*tx),vy=2*((b.y-a.y)*sy+(d.y-a.y)*ty);
  const lx=(b.light-a.light)*sx+(d.light-a.light)*tx,ly=(b.light-a.light)*sy+(d.light-a.light)*ty;
  const last=min(res,Math.ceil(cy-.5));
  for(let y=max(0,Math.ceil(ay-.5));y<last;y++){
   const r=y+.5;
   const l=ax+(r-ay)*(cx-ax)/(cy-ay);
   const h=r<by?ax+(r-ay)*(bx-ax)/(by-ay):bx+(r-by)*(cx-bx)/(cy-by);
   const x0=max(0,Math.ceil(min(l,h)-.50001)),x1=min(res,Math.ceil(max(l,h)-.49999));
   let u=(a.x+range)*2+ux*(x0+.5-ax)+uy*(r-ay),v=(a.y+range)*2+vx*(x0+.5-ax)+vy*(r-ay);
   let light=a.light+lx*(x0+.5-ax)+ly*(r-ay);
   for(let i=y*res+x0,end=y*res+x1;i<end;i++,u+=ux,v+=vx,light+=lx){
    const argb=paint[(v|0)*texel+(u|0)];
    if(!argb)continue;
    if(light<1&&light>-1){data[i]=argb;continue}
    const add=(light*.9)|0;
    const red=min(255,max(0,(argb&255)+(add<0?add*.69:add)));
    const green=min(255,max(0,((argb>>8)&255)+add));
    const blue=min(255,max(0,((argb>>16)&255)+add*.79));
    data[i]=(argb&0xff000000)|(blue<<16)|(green<<8)|red;
   }
  }
 }
 function render(points){
  data.fill(0);
  for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){
   const k=j*n+i,p=points[k],q=points[k+1],r=points[k+n],s=points[k+n+1];
   tri(p,q,r);tri(q,s,r);
  }
  out.putImageData(buf,0,0);return target;
 }
 return {paintSkin,render,size};
}

window.createSquish=(canvas,effect,setFlavor)=>{
 const ctx=canvas.getContext('2d'),model=surface();
 const calm=matchMedia('(prefers-reduced-motion:reduce)');
 let mesh,tiles,flavor=0,crumbs=[],sprays=[],running=false,raf,zoom,W,H,old=0,clock=0;
 let dirty=true,lastClosed=false,lastSnap=-1,lastRub=-1,stopAt=0,wasSplit=false;
 const fingers=new Map();
 function fresh(){
  mesh=clay();tiles=wax();crumbs=[];sprays=[];fingers.clear();dirty=true;wasSplit=false;
  canvas.setAttribute('aria-label','按住或拖动'+['草莓小猪','流心煎蛋','薄荷肉垫','葡萄小猫'][flavor]+'，也可以按空格键捏碎脆壳');
  setFlavor(palette[(flavor+1)%palette.length][1]);wake(.5);
 }
 function release(t,x,y){
  if(calm.matches)return;
  const col=palette[flavor];
  const velX=x*.87+rand(-60,60);
  const edge=(Math.sign(x)||1)*rand(136,203);
  crumbs.push({shape:t.shape,x,y,angle:t.angle,dx:velX,dy:rand(-184,-64),rot:rand(-7,7),size:rand(.29,.52),
   color:t.tone>.56?col[0]:col[1],landY:rand(161,198),landX:edge,bounce:0});
  for(let k=0;k<3;k++)sprays.push({x,y,dx:rand(-158,158),dy:rand(-183,0),r:rand(1,4.3),life:rand(.25,.72)});
 }
 function press(f,initial=false){
  let force=0;
  const radius=initial?38:43+min(1,(f.age/.66)**.7)*65;
  for(const t of tiles){
   if(t.level>=3||hypot(t.u/184,(t.v-4)/158)>1.01)continue;
   const [x,y]=mesh.sample(t.u,t.v);
   const r=hypot(x-f.x,y-f.y)*t.hard;
   const level=r<radius*.61?3:r<radius*.91?2:r<radius*1.34?1:0;
   if(level<=t.level)continue;
   if(level===3)release(t,x,y);
   force+=level-t.level;t.level=level;dirty=true;wasSplit=true;
  }
  if(force&&(initial||clock-lastSnap>.157)){
   effect('shell',clamp(.39+force/38,.42,1),f.x/280);lastSnap=clock;
  }else if(!force&&initial&&clock-lastRub>.12){effect('putty',.67,f.x/280);lastRub=clock}
 }
 function debris(dt,behind){
  for(const s of crumbs){
   if((s.bounce===2)!==behind)continue;
   if(!behind){
    s.x+=(s.landX-s.x)*dt*2.8+s.dx*dt*.21;s.dy+=dt*1190;s.y+=s.dy*dt;s.angle+=s.rot*dt;
    if(s.y>s.landY){
     s.y=s.landY;s.dy=-s.dy*.19;s.bounce++;s.rot*=.6;
    }
   }
   ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.angle);ctx.scale(s.size,s.size);
   ctx.fillStyle='#85473195';ctx.fill(s.shape);ctx.translate(-1,-4);
   ctx.fillStyle=s.color;ctx.fill(s.shape);ctx.strokeStyle='#fff8db';ctx.lineWidth=2;ctx.stroke(s.shape);ctx.restore();
  }
  if(behind)return;
  ctx.save();
  for(const p of sprays){
   p.life-=dt;p.x+=p.dx*dt;p.dy+=810*dt;p.y+=p.dy*dt;
   ctx.globalAlpha=clamp(p.life*3,0,1);ctx.fillStyle='#ffefdf';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,TAU);ctx.fill();
  }
  sprays=sprays.filter(p=>p.life>0);ctx.restore();
 }
 function wake(seconds=.7){
  stopAt=clock+seconds;
  if(!running||document.hidden||raf)return;
  old=performance.now();raf=requestAnimationFrame(draw);
 }
 function draw(t){
  raf=0;
  if(!running||document.hidden||!zoom)return;
  const elapsed=clamp((t-old)/1000,.001,.05);clock+=elapsed;old=t;
  const steps=Math.ceil(elapsed/.018);
  let moved=0;
  for(let i=0;i<steps;i++)moved+=mesh.solve(fingers.values(),elapsed/steps,calm.matches);
  for(const [id,f] of fingers){
   press(f);
   if(f.done&&f.age>.12)fingers.delete(id);
  }
  if(moved>1&&clock-lastRub>.28&&clock-lastSnap>.12){
   effect('putty',clamp(moved/19,.32,.83));lastRub=clock;
  }
  const closed=fingers.size>0;
  if(dirty||lastClosed!==closed){model.paintSkin(flavor,closed,tiles);dirty=false;lastClosed=closed}
  const surfaceImage=model.render(mesh.points);
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);
  ctx.translate(W*.5,H*.495);ctx.scale(zoom,zoom);
  const [foot,bottom]=mesh.sample(0,158);
  ctx.save();ctx.translate(foot,bottom+9);ctx.scale(1,.20);
  const shadow=ctx.createRadialGradient(0,0,0,0,0,218);
  shadow.addColorStop(0,'#1c071696');shadow.addColorStop(.62,'#280c1746');shadow.addColorStop(1,'#30132000');
  ctx.fillStyle=shadow;ctx.fillRect(-220,-220,440,440);ctx.restore();
  debris(elapsed,true);
  ctx.drawImage(surfaceImage,-range,-range,side,side);debris(elapsed,false);
  if(closed)stopAt=clock+1.26;
  if(clock<stopAt)raf=requestAnimationFrame(draw);
 }
 function fit(){
  const dpr=min(window.devicePixelRatio||1,2);
  W=canvas.width=Math.round(canvas.clientWidth*dpr);H=canvas.height=Math.round(canvas.clientHeight*dpr);
  zoom=min(W/506,H/490,1.43*dpr);
  model.size(clamp(Math.round(zoom*side*1.17),404,800));wake(.25);
 }
 const observer=new ResizeObserver(fit);
 function point(e){
  const b=canvas.getBoundingClientRect();
  return [(e.clientX-b.left-b.width*.5)*W/b.width/zoom,(e.clientY-b.top-b.height*.495)*H/b.height/zoom];
 }
 function begin(id,x,y){
  if(!fingers.size&&performance.now()-old>360){clock+=.45;lastSnap=-1;lastRub=-1}
  const f={x,y,ox:x,oy:y,done:false,age:0};
  fingers.set(id,f);press(f,true);wake(1.3);
 }
 function end(id){
  const f=fingers.get(id);if(!f)return;
  f.done=true;wake(1.25);
 }
 canvas.addEventListener('pointerdown',e=>{
  if(!running||e.button!==0)return;
  const [x,y]=point(e);
  if(hypot(x/213,y/191)>1.05&&!wasSplit)return;
  if(abs(x)>238||abs(y)>228)return;
  e.preventDefault();canvas.setPointerCapture(e.pointerId);begin(e.pointerId,x,y);
 });
 canvas.addEventListener('pointermove',e=>{
  const f=fingers.get(e.pointerId);if(!f||f.done)return;
  const [x,y]=point(e);f.x=clamp(x,-220,220);f.y=clamp(y,-214,214);wake();
 });
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(evt,e=>end(e.pointerId));
 canvas.addEventListener('keydown',e=>{
  if(e.key===' '||e.key==='Enter'){
   e.preventDefault();if(!e.repeat)begin('key',rand(-95,95),rand(-78,78));
  }
 });
 canvas.addEventListener('keyup',()=>end('key'));canvas.addEventListener('blur',()=>end('key'));
 function visibility(){
  fingers.clear();cancelAnimationFrame(raf);raf=0;
  if(running&&!document.hidden)wake();
 }
 return {
  start(){
   running=true;if(!mesh)fresh();fit();observer.observe(canvas);
   document.addEventListener('visibilitychange',visibility);wake();
  },
  stop(){running=false;visibility();observer.disconnect();document.removeEventListener('visibilitychange',visibility)},
  reset:fresh,next(){flavor=(flavor+1)%palette.length;fresh()}
 };
};
})();
