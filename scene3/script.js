const names=['spring','summer','autumn','winter'], labels=['봄','여름','가을','겨울'], coords=[[597.12, 536.13], [1279.87, 149.85], [1223.39, 494.48], [423.67, 770.98]], paths=[...document.querySelectorAll('#routes path')], fish=document.querySelector('#fish'), hint=document.querySelector('#hint'), title=document.querySelector('#title');
const buttons=[], arts=[], panels=[];let leg=0, distance=0, target=0, phase='move', last=performance.now(), gateY=0, originY=0, previousY=0;const span=2400;
for(let i=0;i<4;i++){let art=new Image();art.src=`assets/${names[i]}.svg`;art.className='marker-art';art.alt='';document.querySelector('#markers').append(art);arts.push(art);let b=document.createElement('button');b.className='hit';b.style.left=coords[i][0]/1649*100+'%';b.style.top=coords[i][1]/928*100+'%';b.disabled=true;b.setAttribute('aria-label',labels[i]+' 해역 설명');b.setAttribute('aria-expanded','false');document.querySelector('#markers').append(b);buttons.push(b);let panel=new Image();panel.src=`assets/${names[i]}-info.svg`;panel.className='panel';panel.alt=['봄: 동해 중·남부. 5월 무렵부터 북쪽 해역으로 이동하기 시작한다.','여름: 동해 중·북부. 높은 수온을 피해 상대적으로 서늘한 북쪽 바다로 이동한다.','가을: 동해 남부 연안. 수온이 낮아지면서 남쪽 해역으로 이동하는 경향을 보인다.','겨울: 남해·제주 해역. 비교적 따뜻한 남쪽 바다에 머물며 겨울 어장을 형성한다.'][i];panel.setAttribute('aria-hidden','true');document.querySelector('#panels').append(panel);panels.push(panel);b.addEventListener('click',()=>{if(i!==leg)return;if(phase==='arrived'){phase='open';panel.classList.add('open');panel.setAttribute('aria-hidden','false');b.setAttribute('aria-expanded','true');hint.textContent='같은 계절 지점을 다시 클릭하여 설명을 닫아주세요';b.classList.remove('ready')}else if(phase==='open'){panel.classList.remove('open');panel.setAttribute('aria-hidden','true');b.setAttribute('aria-expanded','false');b.disabled=true;leg++;distance=0;target=0;originY=gateY;phase='move';hint.textContent='스크롤하여 다음 계절로 이동하세요'}})}
const svgNS='http://www.w3.org/2000/svg';for(let i=1;i<4;i++){let p=paths[i], l=p.getTotalLength(), d=l*.48, q=p.getPointAtLength(d), r=p.getPointAtLength(d+2), a=Math.atan2(r.y-q.y,r.x-q.x)*180/Math.PI;let el=document.createElementNS(svgNS,'path');el.setAttribute('d','M-23 -19 L24 0 L-23 19 L-14 0Z');el.setAttribute('transform',`translate(${q.x} ${q.y}) rotate(${a})`);document.querySelector('#arrows').append(el)}
function lock(){if(Math.abs(scrollY-gateY)>1)window.scrollTo(0,gateY)}
function rewind(y){
  hint.classList.remove('story-bridge');
  panels.forEach((p,i)=>{p.classList.remove('open');p.setAttribute('aria-hidden','true');buttons[i].setAttribute('aria-expanded','false');buttons[i].disabled=true;buttons[i].classList.remove('ready')});
  const old=leg; leg=Math.min(4,Math.max(0,Math.floor(y/span))); originY=leg*span;
  if(old!==leg)distance=paths[leg%4].getTotalLength();
  phase='move'; target=Math.max(0,Math.min(1,(y-originY)/span));
  arts.forEach((a,i)=>a.classList.toggle('active',i<leg));
  hint.textContent=leg===0?'스크롤하여 방어의 이동을 따라가세요':'스크롤하여 다음 계절로 이동하세요';
}
window.addEventListener('scroll',()=>{
 let y=scrollY;
 if((phase==='arrived'||phase==='open'||phase==='done')&&y<gateY-1){rewind(y)}
 else if(phase==='done'){return}
 else if(phase!=='move'){lock();return}
 if(y<originY){rewind(y)}
 let end=originY+span;if(y>end){window.scrollTo(0,end);y=end}
 target=Math.max(0,Math.min(1,(y-originY)/span));title.style.opacity=y>12?'0':'1';
},{passive:true});
function frame(now){let dt=Math.min(40,now-last)/1000;last=now;let p=paths[leg%4],len=p.getTotalLength();if(phase==='move'){const goal=target*len;const delta=goal-distance;distance+=delta*(1-Math.exp(-dt/0.105));if(Math.abs(goal-distance)<0.35)distance=goal;if(target>=.999&&distance>=len-.5){distance=len;if(leg===4){phase='done';gateY=originY+span;hint.innerHTML='<span class="bridge-ko">계절을 따라 이동하는 방어.<br>그렇다면 다른 물고기들은 겨울을 어떻게 보낼까?</span><span class="bridge-en" lang="en">Defense that moves with the seasons. So, how do other fish spend the winter?</span>';hint.classList.add('story-bridge');return requestAnimationFrame(frame)}phase='arrived';gateY=originY+span;window.scrollTo(0,gateY);buttons[leg].disabled=false;buttons[leg].classList.add('ready');arts[leg].classList.add('active');hint.textContent=labels[leg]+' 지점을 클릭해 해역 정보를 확인하세요'}}let q=p.getPointAtLength(distance),r=p.getPointAtLength(Math.min(len,distance+2)),s=p.getPointAtLength(Math.max(0,distance-2)), angle=Math.atan2((r.y-s.y)*innerHeight/928,(r.x-s.x)*innerWidth/1649)*180/Math.PI;fish.style.left=q.x/1649*100+'%';fish.style.top=q.y/928*100+'%';fish.style.transform=`translate(-50%,-50%) rotate(${angle}deg)`;requestAnimationFrame(frame)}
window.addEventListener('wheel',e=>{if((phase==='arrived'||phase==='open')&&e.deltaY>0){e.preventDefault();lock()}},{passive:false});history.scrollRestoration='manual';window.scrollTo(0,0);requestAnimationFrame(frame);

window.storyLimit=()=>phase==='done'?12000:originY+span;window.storySet=p=>{window.scrollTo(0,p*12000)};
if(parent!==window){addEventListener('message',e=>{if(e.source!==parent||e.data?.type!=='state')return;window.storyExit=e.data.exit||0;window.storySet?.(e.data.p);});let previous='';setInterval(()=>{let limit=1;limit=phase==='done'?1.01:(originY+span)/12000; let msg=JSON.stringify({type:'limit',limit});if(msg!==previous){previous=msg;parent.postMessage(JSON.parse(msg),'*')}},80);}
