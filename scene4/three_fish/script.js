/*
 * 겨울 바다 — 텍스트 및 말풍선 확장판
 * 1) 화면 고정, 휠/터치/키보드로 물고기만 오른쪽→가운데 이동
 * 2) 스크롤 진행에 따라 원본 SVG 설명이 순차 등장
 * 3) 클릭 시 기존 배/알 오버레이 모션과 함께 해당 물고기의 원본 대사가 등장
 * 4) 다시 클릭 시 대사와 변화 레이어만 사라짐
 */
const ocean=document.querySelector('#ocean');
const fishes=[...document.querySelectorAll('.fish')];
const hint=document.querySelector('#hint');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const viewed=new Set();
function markViewed(fish){viewed.add(fish.dataset.fish);if(parent!==window&&viewed.size===fishes.length)parent.postMessage({type:"fishGate",open:true},"*");}
let progress=0;
let displayedProgress=0;
let frameRunning=false;
let lastFrame=0;
function animateFrame(time){
 const dt=Math.min(48,Math.max(0,time-(lastFrame||time)));
 lastFrame=time;
 const blend=reduced?1:1-Math.exp(-dt/230);
 displayedProgress+=(progress-displayedProgress)*blend;
 if(Math.abs(progress-displayedProgress)<0.00005)displayedProgress=progress;
 draw();
 if(displayedProgress!==progress)requestAnimationFrame(animateFrame);
 else{frameRunning=false;lastFrame=0}
}
function scheduleDraw(){
 if(!frameRunning){frameRunning=true;requestAnimationFrame(animateFrame)}
}

const captionConfig={yellowtail:[.20,.43],bass:[.36,.59],shad:[.52,.76]};
const entryConfig={yellowtail:[0,.55],bass:[.16,.71],shad:[.32,.87]};
const smoothStep=(v)=>{v=clamp(v,0,1);return v*v*(3-2*v)};

function draw(){
 document.querySelector("#story-bridge").classList.toggle("visible",displayedProgress>=.94);
 const w=ocean.clientWidth;
 fishes.forEach(fish=>{
  const fw=fish.offsetWidth;
  const start=w/2+fw/2+30;
  const end=-fw/2;
  const [a,b]=entryConfig[fish.dataset.fish];
  const t=smoothStep((displayedProgress-a)/(b-a));
  const x=start+(end-start)*t-(window.storyExit||0)*w*1.2;
  if(window.gsap)gsap.set(fish,{x});
  else fish.style.transform=`translate3d(${x}px,0,0)`;
  fish.disabled=displayedProgress<.88;
 });
 document.querySelectorAll('[data-caption]').forEach(el=>{
  const [start,end]=captionConfig[el.dataset.caption];
  const t=smoothStep((displayedProgress-start)/(end-start));
  el.style.opacity=String(t);
  el.style.transform=`translateY(${(1-t)*12}px)`;
 });
 hint.textContent=displayedProgress>=.88?'물고기를 클릭하면 변화한 모습과 말풍선을 볼 수 있어요':'스크롤하면 물고기들이 가운데로 이동합니다';
}
function move(delta){progress=clamp(progress+delta,0,1);scheduleDraw()}
window.addEventListener('wheel',e=>{e.preventDefault();move(e.deltaY/800)},{passive:false});
let previousY=null;
window.addEventListener('touchstart',e=>{previousY=e.touches[0]?.clientY??null},{passive:true});
window.addEventListener('touchmove',e=>{if(previousY===null)return;e.preventDefault();const y=e.touches[0].clientY;move((previousY-y)/560);previousY=y},{passive:false});
window.addEventListener('touchend',()=>previousY=null);
window.addEventListener('keydown',e=>{
 if(['ArrowDown','PageDown',' '].includes(e.key)){e.preventDefault();move(.18)}
 if(['ArrowUp','PageUp'].includes(e.key)){e.preventDefault();move(-.18)}
});
window.addEventListener('resize',scheduleDraw);

fishes.forEach(fish=>fish.addEventListener('click',()=>{
 if(fish.disabled)return;
 const active=!fish.classList.contains('is-changed');
 fish.classList.toggle('is-changed',active);
 fish.setAttribute('aria-pressed',String(active));
 const layer=fish.querySelector('.overlay');
 const speech=fish.querySelector('.speech');
 const organ=fish.querySelector('.organ');
 if(window.gsap&&!reduced){
  gsap.killTweensOf([layer,speech,organ].filter(Boolean));
  if(active){
   gsap.fromTo(layer,{opacity:0,clipPath:'inset(65% 0 35% 0)',scaleY:.92},{opacity:1,clipPath:'inset(0% 0 0% 0)',scaleY:1,duration:1.05,ease:'power2.out'});
   if(organ)gsap.fromTo(organ,{opacity:0,clipPath:'inset(100% 0 0 0)',scale:.96},{opacity:.72,clipPath:'inset(0% 0 0 0)',scale:1,duration:.95,delay:.28,ease:'power2.out'});
   gsap.fromTo(speech,{autoAlpha:0,y:9,scale:.96},{autoAlpha:1,y:0,scale:1,duration:.55,delay:.55,ease:'power2.out',onComplete:()=>markViewed(fish)});
  }else{
   gsap.to(layer,{opacity:0,clipPath:'inset(65% 0 35% 0)',scaleY:.92,duration:.65,ease:'power2.inOut'});
   if(organ)gsap.to(organ,{opacity:0,clipPath:'inset(100% 0 0 0)',scale:.96,duration:.55,ease:'power2.inOut'});
   gsap.to(speech,{autoAlpha:0,y:9,scale:.96,duration:.3,ease:'power2.in'});
  }
 }else{
  layer.style.opacity=active?'1':'0';
  layer.style.clipPath=active?'inset(0 0 0 0)':'inset(65% 0 35% 0)';
  layer.style.transform=active?'scaleY(1)':'scaleY(.92)';
  if(organ){organ.style.opacity=active?'.72':'0';organ.style.clipPath=active?'inset(0 0 0 0)':'inset(100% 0 0 0)';organ.style.transform=active?'scale(1)':'scale(.96)'}
  speech.style.visibility=active?'visible':'hidden';
  speech.style.opacity=active?'1':'0';
  speech.style.transform=active?'translateY(0) scale(1)':'translateY(9px) scale(.96)';
  if(active)markViewed(fish);
 }
 speech.setAttribute('aria-hidden',String(!active));
}));
draw();

window.storySet=p=>{if(p===0){viewed.clear();if(parent!==window)parent.postMessage({type:"fishGate",open:false},"*");fishes.forEach(fish=>{fish.classList.remove('is-changed');fish.setAttribute('aria-pressed','false');const layer=fish.querySelector('.overlay'),organ=fish.querySelector('.organ'),speech=fish.querySelector('.speech');if(window.gsap)gsap.killTweensOf([layer,organ,speech].filter(Boolean));[layer,organ,speech].filter(Boolean).forEach(el=>el.removeAttribute('style'));speech.setAttribute('aria-hidden','true');});}progress=p;scheduleDraw()};
if(parent!==window){addEventListener('message',e=>{if(e.source!==parent||e.data?.type!=='state')return;window.storyExit=e.data.exit||0;window.storySet?.(e.data.p);});let previous='';setInterval(()=>{let limit=1;let msg=JSON.stringify({type:'limit',limit});if(msg!==previous){previous=msg;parent.postMessage(JSON.parse(msg),'*')}},80);}
