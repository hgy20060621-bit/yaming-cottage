(()=>{
'use strict';
const pi=Math.PI, tau=2*pi;
const clip=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=x=>{x=clip(x);return x*x*(3-2*x)};
const xy=(c,x,y,w,h,fill,edge,weight=1,angle=0)=>{
 c.beginPath();c.ellipse(x,y,w,h,angle,0,tau);
 if(fill){c.fillStyle=fill;c.fill()}
 if(edge){c.strokeStyle=edge;c.lineWidth=weight;c.stroke()}
};
const path=(c,d,fill,edge,weight=1)=>{
 const p=new Path2D(d);
 if(fill){c.fillStyle=fill;c.fill(p)}
 if(edge){c.strokeStyle=edge;c.lineWidth=weight;c.stroke(p)}
 return p;
};
function bitmap(width,height,d=1){
 const layer=document.createElement('canvas');
 layer.width=Math.ceil(width*d);layer.height=Math.ceil(height*d);
 const brush=layer.getContext('2d');
 brush.scale(d,d);brush.lineJoin=brush.lineCap='round';
 return brush;
}
function catDoodle(){
 const c=bitmap(68,50,2);
 const cocoa='#834828', honey='#ffa34b', cream='#fff7de';
 path(c,'M8 33Q5 18 12 6Q14 4 27 13Q36 11 43 13Q55 4 57 7Q63 21 60 33Q55 42 34 42Q14 42 8 33',honey,cocoa,2.2);
 path(c,'M12 19L14 10L22 15ZM47 15L55 10L57 20Z','#f58067');
 path(c,'M30 13Q32 28 22 29Q13 30 12 35Q16 41 34 41Q54 41 57 35Q54 29 43 28Q35 27 37 13Z',cream);
 path(c,'M13 24L18 24M12 29L15 29M51 24L56 24M54 29L57 29M24 15L27 19M42 16L40 19',null,'#da722e',2.4);
 path(c,'M19 25Q22 30 26 25M42 25Q46 30 49 25M28 32Q32 35 34 31Q37 35 40 32',null,'#713a27',2);
 xy(c,34,30,2.3,1.6,'#bd654c');
 for(const x of [20,48])xy(c,x,31,4,2,'#f38d77');
 path(c,'M4 41Q31 39 64 41',null,cocoa,2);
 for(const x of [19,49]){
  xy(c,x,41,6,5,cream,cocoa,1.8);
  path(c,'M'+(x-1.5)+' 43v2m3-2v2',null,'#c99166',1.2);
 }
 return c.canvas;
}

// The front and back are separate layers so a real rotating paper mesh can
// drop through the opening, pass behind the willow rim and settle inside.
function willow(front){
 const c=bitmap(220,160,2.5);
 c.translate(110,36);
 const dark='#66361f';
 if(!front){
  const shade=c.createLinearGradient(0,-26,0,20);
  shade.addColorStop(0,'#9b532e');shade.addColorStop(.56,'#512617');shade.addColorStop(1,'#32140e');
  xy(c,0,0,87,22,shade,dark,3);
  for(let i=-8;i<=8;i++){
   const u=i/9, x=u*83, h=-20*Math.sqrt(1-u*u);
   path(c,'M'+x+' '+h+'l'+(-x*.12)+' 23',null,'#e0965444',3);
  }
 }else{
  const body=path(c,'M-85 0Q-82 9 -64 88C-60 116 58 116 65 88Q79 26 85 0Z','#955025',dark,3);
  c.save();c.clip(body);
  const stripe=(u,row)=>[u*(84-row*2.42),row*10.75+(21-row*.43)*(1-u*u)];
  for(let i=-10;i<=10;i++){
   const u=Math.sin(i*pi/20);
   path(c,'M'+stripe(u,-1)+'L'+stripe(u,10),null,'#6e3719',9);
   path(c,'M'+stripe(u,-1)+'L'+stripe(u,10),null,'#f4b867',6.5);
  }
  for(let row=-1;row<=8;row++){
   for(let j=-10;j<10;j+=2){
    const u=j+(row%2?0:1);
    if(u>10||u< -10)continue;
    const a=stripe(Math.sin(Math.max(-10,u-1)*pi/20),row);
    const b=stripe(Math.sin(Math.min(10,u+1)*pi/20),row);
    const m=stripe(Math.sin(u*pi/20),row);
    const d='M'+a+'Q'+m+' '+b;
    path(c,d,null,dark,11);
    path(c,d,null,row%3?'#e89e54':'#f9b55e',8.9);
    path(c,'M'+a+'Q'+[m[0],m[1]-4.5]+' '+b,null,'#ffdaa4',2.4);
    path(c,'M'+a+'Q'+[m[0],m[1]+5]+' '+b,null,'#c37437',1.5);
   }
  }
  const sun=c.createLinearGradient(-84,0,84,0);
  [[0,'#6c2e1880'],[.33,'#ffda8f55'],[.65,'#f0b25820'],[1,'#5b201496']].forEach(([x,t])=>sun.addColorStop(x,t));
  c.fillStyle=sun;c.fillRect(-90,-4,180,120);c.restore();
  c.strokeStyle=dark;c.lineWidth=3;c.stroke(body);
  const foot='M-65 87C-61 112 57 112 65 87';
  path(c,foot,null,dark,9);path(c,foot,null,'#cb7636',5.5);
  c.save();c.translate(0,65);c.rotate(-.1);
  xy(c,0,2,26,25,'#72371875');
  xy(c,0,0,26,25,'#ffe7b5',dark,2.3);
  c.setLineDash([2.4,3.2]);xy(c,0,0,22,21,null,'#b36a3e',1.4);c.setLineDash([]);
  const print='#b86240';
  path(c,'M0 -3C-5 -3 -7 2 -10 6Q-13 14 -4 12Q0 10 5 12Q14 14 10 6Q5 -3 0 -3',print);
  for(const sign of [-1,1]){
   xy(c,sign*11,-4,3.1,4.2,print,null,0,sign*.5);
   xy(c,sign*4.1,-10,3.2,4.6,print,null,0,sign*.16);
  }
  c.restore();
 }
 const f=front?1:-1;
 const rim='M-86 0C-86 '+(29*f)+' 86 '+(29*f)+' 86 0';
 path(c,rim,null,dark,15);path(c,rim,null,'#e49c52',10.5);
 for(let i=0;i<26;i++){
  const a=(i+.5)*pi/26, x=-86*Math.cos(a), y=f*21.6*Math.sin(a);
  c.save();c.translate(x,y);
  c.rotate(Math.atan2(21.6*f*Math.cos(a),86*Math.sin(a)));
  path(c,'M-1 -5Q3 0 -1 5',null,'#87411f',1.8);
  path(c,'M-4 -5Q0 -1 -3 3',null,'#ffdc93',2);
  c.restore();
 }
 return c.canvas;
}

// Lay text out in a transient mirror to capture the browser's own line breaks,
// selection and input method behaviour stay entirely native in the textarea.
function inkLayout(field,caretOnly=false){
 const style=getComputedStyle(field), mirror=document.createElement('div');
 mirror.style.cssText='position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;padding:0;white-space:pre-wrap;width:'+field.clientWidth+'px';
 for(const key of ['fontFamily','fontSize','fontWeight','fontStyle','letterSpacing','lineHeight','overflowWrap','wordBreak','tabSize','textAlign','direction'])mirror.style[key]=style[key];
 const txt=field.value;
 if(caretOnly)mirror.textContent=txt.slice(0,field.selectionEnd);
 else mirror.textContent=txt;
 const marker=document.createElement('span');marker.textContent='\u200b';mirror.append(marker);
 document.body.append(mirror);
 const origin=mirror.getBoundingClientRect();
 const offset=node=>{
  const p=node.getBoundingClientRect();
  return {x:p.left-origin.left,y:p.top-origin.top+p.height*.5-field.scrollTop};
 };
 let measured;
 if(caretOnly)measured=offset(marker);
 else{
  measured=[];
  if(txt){
   const range=document.createRange(),node=mirror.firstChild;
   let index=0;
   const pieces=typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh',{granularity:'grapheme'}).segment(txt):Array.from(txt);
   for(const part of pieces){
    const glyph=part.segment||part;
    range.setStart(node,index);index+=glyph.length;range.setEnd(node,index);
    if(glyph==='\n')continue;
    const {x,y}=offset(range);
    if(y>=-18&&y<=field.clientHeight+18)measured.push({x,y,glyph});
   }
   range.detach();
  }
 }
 mirror.remove();mirror.textContent='';
 return measured;
}
function snapshot(sheet,field,cat){
 const box=sheet.getBoundingClientRect(), w=box.width, h=box.height;
 const c=bitmap(w,h,1.6);
 const paper=c.createRadialGradient(w*.3,h*.25,1,w*.3,h*.25,w);
 paper.addColorStop(0,'#fff9e8');paper.addColorStop(1,'#ffefd0');
 c.fillStyle=paper;c.fillRect(0,0,w,h);
 c.textBaseline='middle';
 for(const item of [sheet.querySelector('label'),field,sheet.querySelector('p')]){
  const p=item.getBoundingClientRect(),x=p.left-box.left,y=p.top-box.top,s=getComputedStyle(item);
  c.font=s.fontWeight+' '+s.fontSize+' '+s.fontFamily;c.fillStyle=s.color;
  if(item===field){
   c.save();c.beginPath();c.rect(x,y,p.width,p.height);c.clip();
   c.strokeStyle='#96644544';c.lineWidth=1;
   for(let j=35-(field.scrollTop%36);j<p.height;j+=36){
    c.beginPath();c.moveTo(x,y+j);c.lineTo(x+p.width,y+j);c.stroke();
   }
   for(const mark of inkLayout(field))c.fillText(mark.glyph,x+mark.x,y+mark.y+1);
   c.restore();
  }else{
   let line='',base=parseFloat(s.lineHeight)*.5;
   for(const ch of item.textContent){
    if(c.measureText(line+ch).width>p.width+1){c.fillText(line,x,y+base);line='';base+=parseFloat(s.lineHeight)}
    line+=ch;
   }
   c.fillText(line,x,y+base);
  }
 }
 const animal=cat.getBoundingClientRect();
 c.drawImage(cat,animal.x-box.x,animal.y-box.y,animal.width,animal.height);
 return c.canvas;
}

// Texture coordinates are fixed in the original page. At the end of the
// squeeze, the left and right edges share a seam on the back of the ball.
function creases(src){
 const segments=14,bands=9, vertices=[],faces=[],sphere=[];
 let seed=21;
 const noise=()=>{seed=(seed*48271)%2147483647;return seed/2147483647-.5};
 for(let j=0;j<=bands;j++){
  const ring=[];sphere.push(ring);
  for(let i=0;i<=segments;i++){
   const u=(i+(i&&i<segments?noise()*.65:0))/segments;
   const v=(j+(j&&j<bands?noise()*.7:0))/bands;
   const longitude=(u-.5)*tau+noise()*.19;
   const latitude=(v-.5)*pi, radius=1+noise()*.31;
   let target;
   if(j===0||j===bands)target=[0,j?1.02:-1.02,0];
   else if(i===segments)target=ring[0];
   else target=[radius*Math.sin(longitude)*Math.cos(latitude),radius*Math.sin(latitude)*.97,radius*Math.cos(longitude)*Math.cos(latitude)];
   ring.push(target);
   const x=u-.5,y=v-.5;
   const point={
    u:u*src.width,v:v*src.height,x,y,target,
    dx:noise()*.087+.024*Math.sin(j*2+i),
    dy:noise()*.122+.018*Math.cos(i*1.1+j),
    dz:noise()*.148+.023*Math.sin(6*x+4*y),
    delay:.11+.11*Math.cos(i*1.5+j*2)-.12*Math.max(Math.abs(x),Math.abs(y))
   };
   const k=vertices.length;vertices.push(point);
   if(i&&j){
    const a=vertices[k-segments-2],b=vertices[k-segments-1],d=vertices[k-1];
    if(noise()>.04)faces.push([a,b,point],[a,point,d]);else faces.push([a,b,d],[b,point,d]);
   }
  }
 }
 return {vertices,faces};
}
function paintMesh(c,model,src,w,h,r,t,spin,roll,flatten){
 const fold=Math.sin(t*pi), size=Math.min(w,h);
 const cs=Math.cos(spin),sn=Math.sin(spin),cx=Math.cos(roll),sx=Math.sin(roll);
 for(const a of model.vertices){
  const phase=smooth((t-a.delay*.7)/(.86-a.delay*.7));
  const [x,y,z]=a.target;
  const px=x*cs-z*sn,pz=x*sn+z*cs;
  const opacity=1-smooth((t-.61)/.39);
  const curl=fold*opacity;
  const k=fold*(1-.75*phase);
  const X=mix(w*a.x,px*r,phase)+size*k*a.dx-w*curl*a.x*Math.abs(a.y)*.53;
  const Y=mix(h*a.y,(y*cx-pz*sx)*r,phase)+size*k*a.dy-h*curl*a.y*Math.abs(a.x)*.64;
  const Z=mix(0,(pz*cx+y*sx)*r,phase)+size*fold*(a.dz+.15*a.x-.45*(a.x*a.x+a.y*a.y));
  const p=1/(1-Z/950);
  a.p=X*p;a.q=Y*p*flatten;a.z=Z;
 }
 for(const f of model.faces)f.depth=f[0].z+f[1].z+f[2].z;
 model.faces.sort((a,b)=>a.depth-b.depth);
 for(const [a,b,d] of model.faces){
  const x=b.p-a.p,y=b.q-a.q,z=b.z-a.z,l=d.p-a.p,m=d.q-a.q,n=d.z-a.z;
  const nz=x*m-y*l;
  if(Math.abs(nz)<.013||t>=.999&&nz<0)continue;
  const nx=y*n-z*m,ny=z*l-x*n;
  const light=(nz<0?-1:1)*(-.46*nx-.60*ny+.65*nz)/Math.hypot(nx,ny,nz);
  const shade=clip((.64-light)*.46,-.28,.53)*smooth(t/.27);
  const u=b.u-a.u,v=b.v-a.v,s=d.u-a.u,j=d.v-a.v;
  const det=u*j-v*s;
  if(Math.abs(det)<1e-6)continue;
  const A=(x*j-l*v)/det,B=(y*j-m*v)/det,C=(l*u-x*s)/det,D=(m*u-y*s)/det;
  const ox=(a.p+b.p+d.p)/3,oy=(a.q+b.q+d.q)/3;
  // A narrow overlap hides sub-pixel seams on high-DPI canvas renderers.
  c.save();c.beginPath();
  for(const q of [a,b,d]){
   const dx=q.p-ox,dy=q.q-oy,expand=1+1.25/(Math.hypot(dx,dy)||1);
   c.lineTo(ox+dx*expand,oy+dy*expand);
  }
  c.closePath();
  c.fillStyle='#fff2d4';c.fill();
  c.save();c.clip();
  c.transform(A,B,C,D,a.p-A*a.u-C*a.v,a.q-B*a.u-D*a.v);
  c.drawImage(src,0,0);
  c.restore();
  if(Math.abs(shade)>.008){
   c.globalAlpha=Math.abs(shade);c.fillStyle=shade>0?'#734526':'#ffffff';c.fill();
  }
  c.restore();
 }
}

window.createPaper=function createPaper(playSound=()=>{}){
 const $=s=>document.querySelector(s);
 const dialog=$('#playroom'),view=$('[data-view=bin]'),sheet=$('#sheet'),field=$('#thought'),btn=$('#toss'),message=view.querySelector('.gone');
 const calm=matchMedia('(prefers-reduced-motion: reduce)');
 const cat=catDoodle(),specks=document.createElement('span'),pencil=document.createElement('span');
 cat.className='ink-cat';specks.className='ink-specks';pencil.className='ink-pencil';
 pencil.innerHTML='<svg viewBox="0 0 16 48"><path d="M2 9V6Q2 2 6 2H10Q14 2 14 6V9Z" fill="#ff9287"/><path d="M2 9H14V33L8 46L2 33Z" fill="#f8c251"/><path d="M5 15V32" stroke="#ffeba1" stroke-width="2"/><path d="M2 9H14V14H2Z" fill="#e3ebe0"/><path d="M2 33L5 31L8 33L11 31L14 33L8 46Z" fill="#ffedc4"/><path d="M6 41H10L8 46Z" fill="#643c2c"/></svg>';
 for(const node of [cat,specks,pencil]){node.setAttribute('aria-hidden','true');sheet.append(node)}
 const initial=btn.textContent;
 const idle='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4.8 6.5 11 4l5.9 1.2 3.2 5.7-1.3 6.4-5.6 3.2-7-2.1-2.7-6.2Z" fill="#fff5d7"/><path d="m4.8 6.5 5 4.4 5.4-2.1 1.7-3.6M9.8 10.9 8.7 15l4.5 5.5m2-11.7 2.7 4.3-3.7 2.6" stroke-width="1.25"/></svg>';
 let current=null,frame=0,composing=false,penFrame=0,tilt=null,nib=null,lastPen=0;
 let front,back;
 function stopInk(){
  cancelAnimationFrame(penFrame);tilt?.cancel();nib?.cancel();specks.replaceChildren();
 }
 function feedPen(){
  cancelAnimationFrame(penFrame);
  if(calm.matches||!field.value||sheet.hidden)return;
  penFrame=requestAnimationFrame(()=>{
   if(composing||current||sheet.hidden||!dialog.open||!field.value)return;
   const spot=inkLayout(field,true);
   if(spot.y<0||spot.y>field.clientHeight)return;
   const box=sheet.getBoundingClientRect(),area=field.getBoundingClientRect();
   const x=area.left-box.left+spot.x,y=area.top-box.top+spot.y;
   pencil.style.left=(x-6)+'px';pencil.style.top=(y-30)+'px';
   const angle=x>box.width-34?12:29;
   nib?.cancel();
   nib=pencil.animate([
    {opacity:.15,transform:'translate(-8px,-4px) rotate('+angle+'deg)'},
    {opacity:.96,offset:.16,transform:'translate(-4px,1px) rotate('+(angle+4)+'deg)'},
    {opacity:.96,offset:.34,transform:'translate(0,-2px) rotate('+angle+'deg)'},
    {opacity:0,transform:'translate(2px,-8px) rotate('+(angle+6)+'deg)'}
   ],{duration:520,easing:'ease-out'});
   for(let i=0;i<3;i++){
    const mark=document.createElement('i');
    mark.style.left=(x-5)+'px';mark.style.top=(y-10)+'px';
    specks.append(mark);
    const dx=5+Math.random()*17-i*7,dy=-12-Math.random()*16;
    const motion=mark.animate([{opacity:0,transform:'scale(.2)'},{opacity:.88,offset:.18},{opacity:0,transform:'translate('+dx+'px,'+dy+'px) rotate(43deg) scale(.65)'}],{duration:430+Math.random()*85,easing:'ease-out'});
    motion.onfinish=()=>mark.remove();
   }
   tilt?.cancel();
   tilt=cat.animate([{transform:'translateY(0)'},{transform:'translateY(-2px) rotate(3deg)'},{transform:'translateY(0)'}],245);
  });
 }
 function sync(){
  if(current){
   if(current.landed)draw(current,2300);
   return;
  }
  btn.disabled=!field.value.trim()||composing;
 }
 function write(){
  sync();
  if(!composing&&field.value){
   if(performance.now()-lastPen>87){lastPen=performance.now();playSound('pencil')}
   feedPen();
  }
 }
 field.addEventListener('compositionstart',()=>{composing=true;stopInk();sync()});
 field.addEventListener('compositionend',()=>{composing=false;write()});
 field.addEventListener('input',write);
 field.addEventListener('scroll',stopInk);
 function clear(){
  cancelAnimationFrame(frame);stopInk();
  if(current){
   current.src.width=0;current.layer.width=0;
   current.layer.remove();current=null;
  }
  field.value='';field.readOnly=false;composing=false;
  field.scrollTop=0;sheet.hidden=false;message.hidden=true;
  view.classList.remove('paper-flight','landed');
  btn.innerHTML=idle;btn.append(initial);btn.disabled=true;
 }
 const observer=new ResizeObserver(()=>{if(current?.landed)sync()});
 observer.observe(dialog);
 function draw(a,ms){
  const w=dialog.clientWidth,h=dialog.clientHeight;
  if(!w||!h)return;
  const d=clip(Math.min(devicePixelRatio||1,Math.sqrt(2500000/(w*h))),1,2);
  const c=a.c;
  if(a.layer.width!==Math.ceil(w*d)||a.layer.height!==Math.ceil(h*d)){
   a.layer.width=Math.ceil(w*d);a.layer.height=Math.ceil(h*d);
  }
  c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);
  const top=dialog.querySelector('.topbar').getBoundingClientRect().bottom-dialog.getBoundingClientRect().top+12;
  const room=Math.max(145,h-top-(parseFloat(getComputedStyle(dialog).paddingBottom)||0));
  const scale=clip(Math.min(w*.0024,room/384),.40,1.32);
  const space=clip(room*.065,34,49);
  const finalY=top+(room-132*scale-space-btn.offsetHeight+32*scale)/2;
  const landedY=finalY+132*scale;
  view.style.setProperty('--relief',landedY+'px');view.style.setProperty('--again',(landedY+space)+'px');
  const offset=Math.min(w*.21,185,room*.46);
  const launchX=w*.5-offset, launchY=top+room*.56;
  const k=clip(ms/800), aim=smooth((ms-1460)/560);
  const jump=clip((ms-858)/506);
  const bounce=clip((ms-1364)/366);
  const settle=smooth((ms-1350)/200);
  const rise=smooth((ms-340)/425);
  const hit=Math.sin(bounce*tau*1.5)*Math.pow(1-bounce,1.85);
  const targetY=top+room*.64;
  const bx=w*.5+offset*(1-aim);
  const by=mix(targetY,finalY,aim)+(1-rise)*65*scale+hit*20*scale;
  const bs=scale*(.87+.13*rise);
  const basket=isFront=>{
   if(!rise)return;
   c.save();c.globalAlpha=rise;c.translate(bx,by);
   c.scale(bs*(1+hit*.09),bs*(1-hit*.16));c.rotate(-.06*hit);
   if(!isFront){
    xy(c,0,108,78,7,'#14060e38');xy(c,0,106,60,5,'#1706104d');
   }
   c.drawImage(isFront?front:back,-110,-36,220,160);c.restore();
  };
  basket(false);
  if(ms<1770&&!a.landed){
   const ramp=smooth(k),take=smooth((k-.24)/.76);
   const x=mix(a.x*w,launchX,take)+jump*(2*offset);
   const height=Math.min(room*.37,260);
   const anticipated=Math.sin(clip((ms-735)/123)*pi);
   const drop=mix(launchY,targetY+20*scale,jump)-4*jump*(1-jump)*height;
   const y=mix(a.y*h,drop,ramp)+anticipated*9*scale+settle*scale*29-23*scale*Math.sin(bounce*pi)+(jump===1?by-targetY:0);
   const radius=scale*(44+5*Math.sin(pi*jump));
   c.save();
   if(jump===1){c.beginPath();c.rect(bx-72*bs,0,144*bs,by+94*bs);c.clip()}
   c.translate(x+(jump===1?bx-w*.5-offset:0),y);
   c.rotate(-.18*Math.sin(k*pi*1.4)+.235*Math.sin(k*2.5*pi)+jump*2.75);
   paintMesh(c,a.model,a.src,a.width,a.height,radius,k,1.9*ramp+jump*3.6+bounce*.33,jump*2.62,1-hit*.23-anticipated*.13);
   if(ms<205){
    const peel=clip(ms/205);
    c.globalAlpha=1-peel;
    c.translate(0,-a.height*.5-peel*27);c.rotate(-.105+.32*peel);
    c.fillStyle='#f9b89ae6';c.fillRect(-56,-15,112,30);
    c.fillStyle='#ea8f7470';
    for(let i=-55;i<50;i+=16)c.fillRect(i,-15,8,30);
   }
   c.restore();
  }
  basket(true);
  if(ms>=1364&&ms<2000){
   const life=(ms-1364)/636;
   c.save();c.globalAlpha=1-life*life;
   for(let i=0;i<12;i++){
    const side=i%2?1:-1;
    c.save();
    c.translate(bx+side*(32+i*4+life*(58+13*Math.cos(i)))*scale,by-((123+i*19)*life-228*life*life)*scale);
    c.rotate((life+.2)*side*.7);c.scale(scale,scale);
    if(i%3===1){
     path(c,'M0 6C-15 -5 -4 -12 0 -5C7 -13 12 -3 0 6','#ffa49a');
    }else if(i%3===2){
     path(c,'M0 -9Q1 -1 7 0Q1 2 0 9Q-2 2 -7 0Q-1 -1 0 -9','#ffdc85');
    }else xy(c,0,0,2.7,2.7,'#ffedbe');
    c.restore();
   }
   c.restore();
  }
  if(ms>=1364&&!a.sounded){a.sounded=true;playSound('drop')}
  if(ms>=1770&&a.src.width){a.src.width=0;a.model=null}
 }
 function loop(now){
  if(!current)return;
  const ms=calm.matches?2200:Math.max(now-current.start,0);
  draw(current,ms);
  if(ms<2050){frame=requestAnimationFrame(loop);return}
  current.landed=true;
  message.hidden=false;btn.textContent='再丢一张';btn.disabled=false;
  view.classList.add('landed');
 }
 function toss(){
  if(current?.landed){clear();field.focus({preventScroll:true});return}
  if(current||composing||!field.value.trim())return;
  stopInk();
  const parent=dialog.getBoundingClientRect(),box=sheet.getBoundingClientRect();
  const src=calm.matches?document.createElement('canvas'):snapshot(sheet,field,cat);
  const layer=document.createElement('canvas');
  layer.className='toss-canvas';layer.setAttribute('aria-hidden','true');
  const c=layer.getContext('2d');
  front??=willow(true);back??=willow(false);
  current={src,layer,c,model:creases(src),
   x:(box.left+box.width/2-parent.left)/parent.width,
   y:(box.top+box.height/2-parent.top)/parent.height,
   width:box.width,height:box.height,start:performance.now()};
  field.value='';field.readOnly=true;field.blur();
  btn.disabled=true;sheet.hidden=true;
  view.classList.add('paper-flight');dialog.append(layer);dialog.scrollTop=0;
  if(!calm.matches)playSound('crumple');
  loop(current.start);
 }
 btn.addEventListener('click',toss);
 clear();
 return {clear,sync};
};
})();
