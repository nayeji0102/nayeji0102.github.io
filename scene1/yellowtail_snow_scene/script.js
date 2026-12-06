(()=>{'use strict';
const track=document.getElementById('track');
const fish=document.getElementById('fish');
const description=document.getElementById('description');
const hint=document.getElementById('hint');
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
let target=0,shown=0,last=0,active=false;
function requestFrame(){if(!active){active=true;requestAnimationFrame(frame)}}
function move(delta){target=clamp(target+delta);requestFrame()}
function frame(time){
 const dt=Math.min(64,Math.max(0,time-(last||time)));last=time;
 shown+=(target-shown)*(reduced?1:1-Math.exp(-dt/210));
 if(Math.abs(shown-target)<.00004)shown=target;
 // 화면은 고정, 방어와 설명만 스크롤 입력에 반응
 const t=smooth(shown);
 const x=(1-2*t)*112;
 fish.style.transform=`translate3d(${x}vw,0,0)`;
 const appear=smooth((shown-.29)/.14),disappear=1-smooth((shown-.66)/.15);
 const opacity=appear*disappear;
 description.style.opacity=String(opacity);
 description.style.transform=`translate3d(0,${(1-opacity)*14}px,0)`;
 hint.style.opacity=String(1-smooth(shown/.11));
 if(shown!==target)requestAnimationFrame(frame);else{active=false;last=0}
}
window.addEventListener('wheel',e=>{
 e.preventDefault();
 // 마우스 휠과 트랙패드 모두 단계가 너무 빨리 넘어가지 않도록 제한
 const pixels=e.deltaMode===1?e.deltaY*16:e.deltaMode===2?e.deltaY*innerHeight:e.deltaY;
 move(Math.max(-100,Math.min(100,pixels))/1800);
},{passive:false});
let touchY=null;
window.addEventListener('touchstart',e=>{touchY=e.touches[0]?.clientY??null},{passive:true});
window.addEventListener('touchmove',e=>{if(touchY===null)return;e.preventDefault();const y=e.touches[0].clientY;move((touchY-y)/1300);touchY=y},{passive:false});
window.addEventListener('touchend',()=>touchY=null);
window.addEventListener('keydown',e=>{
 const k=e.key;
 if(['ArrowDown','PageDown',' ','ArrowUp','PageUp','Home','End'].includes(k)){
  e.preventDefault();
  if(k==='Home')target=0;
  else if(k==='End')target=1;
  else move(['ArrowUp','PageUp'].includes(k)?-.11:.11);
  requestFrame();
 }
});
window.storySet=p=>{target=clamp(p);requestFrame()};
requestFrame();
})();

if(parent!==window){addEventListener('message',e=>{if(e.source!==parent||e.data?.type!=='state')return;window.storyExit=e.data.exit||0;window.storySet?.(e.data.p);});let previous='';setInterval(()=>{let limit=1;let msg=JSON.stringify({type:'limit',limit});if(msg!==previous){previous=msg;parent.postMessage(JSON.parse(msg),'*')}},80);}
