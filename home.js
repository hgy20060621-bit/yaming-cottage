(() => {
'use strict';
const $ = s => document.querySelector(s);
const all = s => Array.from(document.querySelectorAll(s));
const clamp = (v,a,b) => Math.min(b,Math.max(a,v));
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const art = $('#art'), dialog = $('#playroom'), speech = $('#greeting');
const scenes = {
  room:{
    ratio:1672/941, pet:{dog:[49.7,55,27,50],cat:[25.1,64.5,20,21],pig:[77.6,62,15,30]},
    stars:[[37.6,6.7],[44.9,9.3],[51,5.7],[57.1,9.1],[65,5.5]],
    lamp:[18,24],flame:[98,48.5],speech:20.5,
    glass:[[32,4],[68,4],[72,46],[63,46],[60,31],[56,29],[40,31],[34,45],[29,45]]
  },
  square:{
    ratio:1,pet:{dog:[48.8,59,36,36],cat:[20.3,65.8,25.9,15],pig:[79.6,65,17,20]},
    stars:[[30.8,7.6],[41.3,9.8],[50.5,7.1],[59.3,9.9],[70.4,7.4]],
    lamp:[11.5,35],flame:[98.4,54],speech:31,
    glass:[[27,5],[73,5],[77,53],[70,47],[61,47],[57,41],[39,42],[30,53],[21,53]]
  },
  portrait:{
    ratio:852/1846,pet:{dog:[49.5,60.5,35,19],cat:[20,65,27,10],pig:[80,65.2,19,10.5]},
    stars:[[24.4,19.5],[30.2,22.7],[40.1,24.5],[50,22.6],[59.8,24.5],[70,22.6],[76,19.5]],
    lamp:[9,42],flame:[97.3,54],speech:43,
    glass:[[36,13],[62,13],[74,21],[70,23],[75,51],[23,51],[28,23],[25,21]]
  }
};
let scene,aw,ah,offX,offY,pal='dog';
const place = (elem,x,y,w,h)=>{
  elem.style.left=x+'px';elem.style.top=y+'px';
  if(w)elem.style.width=w+'px';
  if(h)elem.style.height=h+'px';
};
const xPos=x=>offX+x*aw/100, yPos=y=>offY+y*ah/100;
function positionSpeech(){
 const [x,y,,h]=scene.pet[pal];
 const w=speech.offsetWidth/2;
 const left=clamp(xPos(x),w+14,innerWidth-w-14);
 const compact = innerWidth < 780 && innerWidth/innerHeight < 1.25;
 const top=pal==='dog'||compact?yPos(scene.speech):yPos(y-h/2)-speech.offsetHeight*.75-16;
 place(speech,left,Math.max(top,Math.min(100,innerHeight*.19)));
 speech.style.setProperty('--tip',clamp(w+xPos(x)-left,29,w*2-29)+'px');
}
function layout(){
 const ww=innerWidth, wh=innerHeight, ratio=ww/wh;
 scene=ratio<=.65?scenes.portrait:ratio<=1.25?scenes.square:scenes.room;
 // Preserve character proportions while keeping their faces inside the viewport.
 aw=ww;ah=wh;
 if (ratio < scene.ratio) aw=Math.min(wh*scene.ratio,ww*(scene===scenes.room?1.30:1.18));
 else ah=Math.min(ww/scene.ratio,wh*(scene===scenes.portrait?1.36:scene===scenes.square?1.18:1.12));
 offX=(ww-aw)/2;offY=(wh-ah)*(scene===scenes.room?.39:scene===scenes.portrait?.55:.49);
 Object.assign(art.style,{width:aw+'px',height:ah+'px',left:offX+'px',top:offY+'px',transform:'none'});
 for(const [id,[x,y,w,h]] of Object.entries(scene.pet))place($('#'+id),xPos(x),yPos(y),w*aw/100,h*ah/100);
 positionSpeech();
 const lights=$('#lights');lights.replaceChildren();
 [...scene.stars,scene.lamp,scene.flame].forEach(([x,y],i)=>{
  const light=document.createElement('i'); light.className='glow';
  const fire=i===scene.stars.length+1, lamp=i===scene.stars.length;
  light.style.cssText='left:'+x+'%;top:'+y+'%;--spread:'+(fire?'18%':lamp?'23%':'8%')+';--speed:'+(fire?.56:2.8+i*.15)+'s;--delay:-'+(i*1.38)+'s';
  lights.append(light);
 });
 prepareRain();
}
const canvas=$('#drizzle'),ctx=canvas.getContext('2d');
let drops=[],wind,drawId=0,last=0,glass;
function prepareRain(){
 canvas.width=Math.round(aw);canvas.height=Math.round(ah);
 glass=new Path2D();
 scene.glass.forEach(([x,y],i)=>glass[i?'lineTo':'moveTo'](x*aw/100,y*ah/100));
 glass.closePath();wind=scene===scenes.portrait?.13:.05;
 drops=Array.from({length:clamp(aw*ah/4900,120,330)},()=>({x:(.21+Math.random()*.58)*aw,y:Math.random()*ah*.56,s:.13+Math.random()**2*.92,a:Math.random()*.46+.08}));
 rainFrames();
}
function rainFrames(){
 cancelAnimationFrame(drawId);
 if (reduce.matches||dialog.open||document.hidden){ctx.clearRect(0,0,aw,ah);return}
 drawId=requestAnimationFrame(rainFrame);
}
function rainFrame(t){
 drawId=requestAnimationFrame(rainFrame);
 if(t-last<32)return;
 const dt=Math.min(.05,(t-last)/1000);last=t;
 ctx.clearRect(0,0,aw,ah);ctx.save();ctx.clip(glass);
 ctx.strokeStyle='#d2f0ff';ctx.lineCap='round';
 for(const d of drops){
   d.y+=dt*d.s*ah*.53;d.x-=dt*d.s*6;
   if(d.y>ah*.56){d.y=ah*wind;d.x=(.21+Math.random()*.58)*aw}
   ctx.globalAlpha=d.a;ctx.lineWidth=d.s*1.25;
   ctx.beginPath();ctx.moveTo(d.x,d.y);ctx.lineTo(d.x-.3,d.y+2+d.s*12);ctx.stroke();
 }
 ctx.restore();
}
const quotes={
 dog:['给你留了个暖和的位置','汪！再摸摸我的头嘛','你发呆，我来看门','我把尾巴摇成小风扇啦','今天就一起趴着吧','偷偷告诉你，我也会偷懒'],
 cat:['呼噜噜……摸得刚刚好','借你半个垫子，喵','睡醒再想也来得及','今天天气适合窝成一团'],
 pig:['哼唧，脸颊借你捏捏','我的小肚子很有弹性哦','今天就做一只懒懒猪','我负责把沙发坐暖']
};
const times={dog:1,pig:0,cat:0};
function hearts(x,y){
 if(reduce.matches)return;
 for(let i=0;i<6;i++){
  const el=document.createElementNS('http://www.w3.org/2000/svg','svg');
  const size=17+Math.random()*16;
  el.innerHTML='<use href="'+(i%3?'#heart':'#shine')+'"/>';
  el.style.cssText='position:absolute;filter:drop-shadow(0 1px 3px #9e3b1b55);color:'+['#fff1a7','#ff9095','#ffd9ca'][i%3];
  place(el,x-size/2,y-size/2,size,size);$('#sparks').append(el);
  const dx=(Math.random()-.5)*133, dy=49+Math.random()*70;
  const f=Math.round(dx*.46);
  const a=el.animate([{opacity:0,transform:'scale(.25)'},{opacity:1,offset:.19},{opacity:1,transform:'translate('+dx*.57+'px,'+-dy*.54+'px) rotate('+f+'deg)',offset:.59},{opacity:0,transform:'translate('+dx+'px,'+-dy+'px) scale(.6) rotate('+f+'deg)'}],{duration:920+Math.random()*310,delay:i*30,easing:'ease-out',fill:'both'});
  a.onfinish=()=>el.remove();
 }
}
function pet(id,ev){
 if(dialog.open)return;
 pal=id;
 const [x,y]=scene.pet[id];
 $('span[aria-live]').textContent=quotes[id][times[id]++%quotes[id].length];
 positionSpeech();
 hearts(ev?.clientX||xPos(x),ev?.clientY||yPos(y));
 if(!reduce.matches)speech.querySelector('span').animate([{opacity:.35},{opacity:1}],360);
}
for(const btn of all('.pet')){
 let then=0;
 btn.addEventListener('click',e=>pet(btn.id,e));
 btn.addEventListener('pointermove',e=>{
  if(!e.buttons||performance.now()-then<340)return;
  then=performance.now();hearts(e.clientX,e.clientY);
 });
}
speech.onclick=()=>pet(pal);
function immerse(on){
 $('#cabin').classList.toggle('immersed',on);$('#return').hidden=!on;
 all('header,nav,#pets,#greeting').forEach(el=>el.inert=on);
 $(on?'#return':'#quiet').focus({preventScroll:true});
}
$('#quiet').onclick=()=>immerse(true);
$('#return').onclick=()=>immerse(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#return').hidden)immerse(false)});
// Ambient rain is opt-in. Toy sounds only start in response to a gesture.
const rain=$('#rainLoop'),rainButton=$('#rain');
const rainState=playing=>{
 rainButton.setAttribute('aria-pressed',String(playing));
 rainButton.setAttribute('aria-label',playing?'暂停雨声':'播放雨声');
 rainButton.querySelector('span').textContent=playing?'雨声':'听雨';
};
// The loop is mixed at background level in the audio asset so mobile playback
// stays quiet even when the device controls media volume directly.
rainButton.onclick=async()=>{
 if(!rain.paused){rain.pause();return}
 try{await rain.play()}catch{rainState(false);rainButton.querySelector('span').textContent='重试'}
};
rain.onplaying=()=>rainState(true);rain.onpause=()=>rainState(false);
let ac,enabled=true,rustle;
const bank=new Map(), active=new Set(), pending=new Map();
const soundIds=['shell1','shell2','shell3','shell4','putty1','putty2','paper'];
const samples={shell:0,putty:0};
function prepare(name){
 if(pending.has(name))return pending.get(name);
 const src=$('#'+name).src;
 const task=fetch(src).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(sample=>bank.set(name,sample)).catch(()=>{});
 pending.set(name,task);return task;
}
function unlock(){
 if(!enabled)return;
 if(!ac){
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return;
  ac=new Audio();soundIds.forEach(prepare);
  rustle=ac.createBuffer(1,ac.sampleRate*.115,ac.sampleRate);
  const noise=rustle.getChannelData(0);
  for(let j=0;j<noise.length;j++)noise[j]=(Math.random()-.5)*Math.sin(j/noise.length*Math.PI);
 }
 if(ac.state!=='running')ac.resume().catch(()=>{});
}
function playSound(kind,force=1,pan=0){
 if(!enabled||!ac)return;
 const t=ac.currentTime;
 if(kind==='pencil'||kind==='drop'){
  const thump=kind==='drop';
  const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),g=ac.createGain();
  filter.type='bandpass';filter.frequency.value=thump?466:2200+Math.random()*1600;
  src.buffer=rustle;src.playbackRate.value=thump?.74:1+Math.random()*.5;
  g.gain.value=thump?.16:.035;src.connect(filter).connect(g).connect(ac.destination);src.start();
  if(thump){
   const hit=ac.createOscillator(),vol=ac.createGain();
   hit.frequency.setValueAtTime(174,t);hit.frequency.exponentialRampToValueAtTime(69,t+.13);
   vol.gain.setValueAtTime(.065,t);vol.gain.exponentialRampToValueAtTime(.0001,t+.135);
   hit.connect(vol).connect(ac.destination);hit.start();hit.stop(t+.14);
  }
  return;
 }
 const snap=kind==='shell',paper=kind==='crumple';
 let id='paper';
 if(!paper){
  const count=snap?4:2;
  samples[kind]=(samples[kind]+1+Math.floor(Math.random()*(count-1)))%count;
  id=kind+(samples[kind]+1);
 }
 const gain=(snap ? .49 : paper ? .47 : .41)*force;
 const speed=paper?1.04:snap?.91+Math.random()*.19:.83+Math.random()*.3;
 const buffer=bank.get(id);
 if(!buffer){
  const fallback=$('#'+id);fallback.volume=gain;fallback.playbackRate=speed;fallback.currentTime=0;
  fallback.play().catch(()=>{});return;
 }
 const src=ac.createBufferSource(),g=ac.createGain(),filter=ac.createBiquadFilter();
 src.buffer=buffer;src.playbackRate.value=speed;
 filter.type='lowpass';filter.frequency.value=snap?11000+force*4800:paper?11700:5800;
 const time=Math.min(buffer.duration/speed,paper?.82:snap?.13+.29*force:.22+.28*force);
 g.gain.setValueAtTime(gain,t);g.gain.setValueAtTime(gain,t+time*.59);
 g.gain.exponentialRampToValueAtTime(.0001,t+time);
 src.connect(filter).connect(g);
 if(ac.createStereoPanner){const lr=ac.createStereoPanner();lr.pan.value=pan*.44;g.connect(lr).connect(ac.destination)}
 else g.connect(ac.destination);
 src.onended=()=>active.delete(src);active.add(src);
 src.start();src.stop(t+time+.01);
}
function silence(){
 active.forEach(s=>{try{s.stop()}catch{}});active.clear();
 soundIds.forEach(name=>$('#'+name).pause());
}
let popLoad=0, lastPop=0;
function pop(size){
 if(!enabled||!ac)return;
 const t=ac.currentTime, o=ac.createOscillator(),g=ac.createGain();
 // Rapid swipes can pop several bubbles on one frame.
 popLoad*=Math.exp(-Math.max(0,t-lastPop)/.052);
 lastPop=t;
 o.frequency.setValueAtTime(420-220*size,t);o.frequency.exponentialRampToValueAtTime(930-440*size,t+.063);
 g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.081/Math.sqrt(1+popLoad),t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+.106);
 popLoad++;
 o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.11);
}
$('#audio').onclick=()=>{
 enabled=!enabled;$('#audio').setAttribute('aria-pressed',String(enabled));
 $('#audio use').setAttribute('href',enabled?'#sound':'#mute');
 if(enabled){unlock();pop(.4)}else silence();
};
// Only the shuffled letter numbers stay on this device. There is no text input here.
const letters=window.cabinMail;
const deckKey='yaming.mail.deck.v2';
let deck=[];
try{
 const stored=JSON.parse(localStorage.getItem(deckKey));
 if(stored?.count===letters.length&&Array.isArray(stored.deck)&&stored.deck.every(n=>Number.isInteger(n)&&n>=0&&n<letters.length)&&new Set(stored.deck).size===stored.deck.length)deck=stored.deck;
}catch{}
let lastId=-1;
function read(){
 if(!deck.length){
  deck=letters.map((_,i)=>i);
  for(let i=deck.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];
  }
  if(deck.at(-1)===lastId)deck.reverse();
 }
 lastId=deck.pop();
 try{localStorage.setItem(deckKey,JSON.stringify({count:letters.length,deck}))}catch{}
 const [msg,sign]=letters[lastId];
 $('.message').textContent=msg;$('.signature').textContent='—— '+sign;
 if(!reduce.matches){
  const letter=$('#letter');
  letter.getAnimations().forEach(m=>m.cancel());
  letter.animate([
   {transform:'perspective(850px) translateY(48px) rotateX(-22deg) rotate(4deg)',opacity:.04},
   {transform:'perspective(850px) translateY(-4px) rotateX(2deg) rotate(-2deg)',opacity:1,offset:.72},
   {transform:'rotate(-1deg)',opacity:1}
  ],{duration:550,easing:'cubic-bezier(.23,.75,.32,1)'});
 }
}
$('#read').onclick=read;
const paper=window.createPaper(playSound);
function clearNote(){paper.clear()}
function fitKeyboard(){
 if(!window.visualViewport)return;
 const v=window.visualViewport;
 if(dialog.open&&dialog.dataset.open==='bin'){
  dialog.style.height=v.height+'px';
  dialog.style.top=v.offsetTop+'px';
 }else{dialog.style.height='';dialog.style.top=''}
}
window.visualViewport?.addEventListener('resize',fitKeyboard);
window.visualViewport?.addEventListener('scroll',fitKeyboard);
const games={};
function activate(view,label){
 all('[data-view]').forEach(s=>s.hidden=s.dataset.view!==view);
 $('#activity').textContent=label;
 $('#audio').style.visibility=['squish','bubbles','bin'].includes(view)?'visible':'hidden';
 dialog.dataset.open=view;
 if(view==='bin'){unlock();clearNote()}
 dialog.showModal();fitKeyboard();rainFrames();
 if(view==='mail')read();
 if(view==='bubbles'){
  unlock();games.bubbles??=window.createBubbles($('#foam'),pop);
 }
 if(view==='squish'){
  unlock();games.squish??=window.createSquish($('#squishy'),playSound,color=>$('.flavor').style.background=color);
 }
 games[view]?.start();
}
for(const b of all('nav button'))b.onclick=()=>activate(b.dataset.open,b.textContent.trim());
$('#newFlavor').onclick=()=>games.squish.next();
$('#newShell').onclick=()=>games.squish.reset();
$('#more').onclick=()=>games.bubbles.refresh();
$('#foam').onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();games.bubbles.popOne()}};
$('#close').onclick=()=>dialog.close();
dialog.onclose=()=>{
 games[dialog.dataset.open]?.stop();delete dialog.dataset.open;silence();
 clearNote();fitKeyboard();rainFrames();
};
document.addEventListener('visibilitychange',rainFrames);
window.addEventListener('pagehide',()=>{clearNote();rain.pause()});
reduce.addEventListener('change',rainFrames);
window.addEventListener('resize',layout);
$('#scene').onload=layout;
layout();
})();
