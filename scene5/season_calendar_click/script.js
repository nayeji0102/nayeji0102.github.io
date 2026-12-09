const ns='http://www.w3.org/2000/svg',chart=document.querySelector('#chart'),defs=document.querySelector('#defs');
function el(tag,attrs,parent){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);parent.append(n);return n}
const rows=[{name:'농어',fish:'bass',box:[40,108,314,104],y:134,bars:[[823,134,361,74,'b1']]},{name:'방어',fish:'yellowtail',box:[35,312,337,127],y:338,bars:[[470,338,240,74,'b2'],[1330,338,199,74,'b3']]},{name:'전어',fish:'shad',box:[45,530,258,101],y:544,bars:[[1086,544,339,74,'b4']]}];
const groups=[],clips=[];let selected=-1,p=[0,0,0],target=[0,0,0],last=0;const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
for(let i=0;i<13;i++){let x=470+i*1059/12;el('line',{x1:x,x2:x,y1:51,y2:618,stroke:'#79b7eb','stroke-width':1},chart);if(i<12){let t=el('text',{x:x+1059/24,y:40,'text-anchor':'middle','font-size':27,fill:'#151515'},chart);t.textContent=(i+1)+'월'}}
rows.forEach((r,i)=>{const g=el('g',{class:'row'},chart);groups.push(g);el('rect',{x:470,y:r.y,width:1059,height:74,rx:37,fill:'#d6e6f4'},g);const f=el('g',{class:'fish',tabindex:0,role:'button','aria-label':r.name+' 제철 강조','aria-pressed':'false'},g);let [x,y,w,h]=r.box;el('image',{href:'assets/'+r.fish+'.png',x,y,width:w,height:h},f);let t=el('text',{x:376,y:r.y+38,'font-size':30,fill:'#102c60','dominant-baseline':'middle'},f);t.textContent=r.name;function toggle(){selected=selected===i?-1:i;updateSelection()}f.addEventListener('click',toggle);f.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();toggle()}});r.bars.forEach(([x,y,w,h,id])=>{const colors={b1:['#9be0e4','#75d8be',31,295],b2:['#b0cded','#2c71c8',0,197],b3:['#b0cded','#2c71c8',43,156],b4:['#b0cded','#41a8d7',43,268]}[id];
const outer=el('rect',{x,y,width:0,height:h,rx:0,fill:colors[0]},g);const inner=el('rect',{x:x+colors[2],y,width:0,height:h,rx:0,fill:colors[1]},g);clips.push({outer,inner,w,h,i,offset:colors[2],iw:colors[3]})})});
function updateSelection(){groups.forEach((g,i)=>{g.style.opacity=selected<0||selected===i?1:.24;g.querySelector('.fish').setAttribute('aria-pressed',String(selected===i))})}
function draw(){clips.forEach(({outer,inner,w,h,i,offset,iw})=>{const width=w*ease(p[i]);const innerWidth=Math.max(0,Math.min(iw,width-offset));for(const [rect,v] of [[outer,width],[inner,innerWidth]]){rect.setAttribute('width',v);rect.setAttribute('rx',Math.min(h/2,v/2));rect.setAttribute('ry',h/2);rect.style.opacity=v>0?1:0;}})}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;function tick(t){let dt=Math.min(50,t-(last||t));last=t;for(let i=0;i<3;i++){p[i]+=(target[i]-p[i])*(reduced?1:1-Math.exp(-dt/190));if(Math.abs(target[i]-p[i])<.0001)p[i]=target[i]}draw();checkCompletion(t);requestAnimationFrame(tick)}requestAnimationFrame(tick);function move(d){if(selected>=0)target[selected]=clamp(target[selected]+d)}function route(d){if(!d)return;if(unlocked){if(parent!==window)parent.postMessage({type:'input',delta:d},'*');return;}if(selected>=0){if(completed[selected])return;const before=target[selected];const after=clamp(before+d/1800);target[selected]=after;if(after!==before)return;}if(parent!==window)parent.postMessage({type:'input',delta:d},'*');}
window.addEventListener('wheel',e=>{e.preventDefault();route(e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1))},{passive:false});let y;window.addEventListener('touchstart',e=>y=e.touches[0].clientY,{passive:true});window.addEventListener('touchmove',e=>{e.preventDefault();let n=e.touches[0].clientY;if(y!=null)route(y-n);y=n},{passive:false});window.addEventListener('touchend',()=>y=null);window.addEventListener('keydown',e=>{if(['ArrowDown','PageDown',' '].includes(e.key)){e.preventDefault();route(180)}else if(['ArrowUp','PageUp'].includes(e.key)){e.preventDefault();route(-180)}});draw();
// Require 85% visible fill per graph; finish the remaining fill automatically.
const completionThreshold=.85;
const bridge=document.querySelector('#story-bridge');
let completed=[false,false,false], revealAt=null, unlocked=false, previousProgress=0;
function setLimit(limit){if(parent!==window)parent.postMessage({type:'limit',limit},'*')}
function checkCompletion(t){
  for(let i=0;i<3;i++)if(!completed[i]&&ease(p[i])>=completionThreshold){completed[i]=true;target[i]=1;}
  if(completed.every(Boolean)&&revealAt===null){
    target.fill(1);selected=-1;updateSelection();
    document.querySelector('#graph-hint').classList.add('hidden');bridge.classList.add('visible');bridge.setAttribute('aria-hidden','false');revealAt=t;
  }
  if(revealAt!==null&&!unlocked&&t-revealAt>=450){unlocked=true;setLimit(1);}
}
function resetGraph(){selected=-1;target.fill(0);p.fill(0);completed.fill(false);revealAt=null;unlocked=false;updateSelection();draw();document.querySelector('#graph-hint').classList.remove('hidden');bridge.classList.remove('visible');bridge.setAttribute('aria-hidden','true');setLimit(.2);}
addEventListener('message',e=>{if(e.source!==parent||e.data?.type!=='state')return;const progress=e.data.p;if(progress===0&&previousProgress>0)resetGraph();previousProgress=progress;});
setLimit(.2);
