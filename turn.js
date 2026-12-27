// Xoay ngang ngay trong trang: điện thoại vẫn đứng dọc nhưng cả game nằm ngang, dùng khi máy khóa xoay hoặc app chat không cho xoay.
// Bố cục đi theo các lớp is-por, is-tall, is-wide, is-low trên thẻ html thay cho @media, vì @media chỉ biết hướng thật của máy.
const TURN={on:false,want:false,fresh:null};
try{TURN.want=localStorage.getItem('dccn-turn')==='1'}catch{}
// phần mép mà tai thỏ, vạch home hoặc nút của app che, tính theo chiều của game
const INS={t:0,r:0,b:0,l:0};let probe=null;
function insets(){if(!document.body)return;if(!probe){probe=document.createElement('div');probe.style.cssText='position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;padding:var(--it) var(--ir) var(--ib) var(--il)';document.body.append(probe);new ResizeObserver(layout).observe(probe,{box:'border-box'})}
  const s=getComputedStyle(probe);INS.t=parseFloat(s.paddingTop)||0;INS.r=parseFloat(s.paddingRight)||0;INS.b=parseFloat(s.paddingBottom)||0;INS.l=parseFloat(s.paddingLeft)||0}
function layout(){
  // bàn phím đang mở làm màn hình ngắn lại, đừng đổi hướng lúc đó
  if(document.activeElement?.tagName==='INPUT')return;
  const h=document.documentElement,w0=innerWidth,h0=innerHeight,can=matchMedia('(pointer:coarse)').matches&&h0>w0,was=TURN.on;TURN.on=can&&TURN.want;
  const w=TURN.on?h0:w0,t=TURN.on?w0:h0,c=(k,v)=>h.classList.toggle(k,v);
  c('canturn',can);c('turn',TURN.on);c('is-tall',t>=w);c('is-wide',w>t);c('is-por',t>=w||w<=560);c('is-low',w>t&&t<=560);h.style.setProperty('--vw',w/100+'px');
  insets();c('is-app',!TURN.on&&w>t&&t<=560&&INS.t>=52);
  if(was!==TURN.on)TURN.fresh?.();document.querySelectorAll('.bturn').forEach(b=>{const s=TURN.on?'Xoay dọc':'Xoay ngang';b.setAttribute('aria-label',s);if(!b.firstElementChild)b.textContent=s})}
function turn(){TURN.want=!TURN.on;try{localStorage.setItem('dccn-turn',TURN.want?'1':'0')}catch{}layout()}
// tọa độ ngón tay và khung của phần tử tính theo chiều của game, không theo chiều của máy
const ptX=e=>TURN.on?e.clientY:e.clientX,ptY=e=>TURN.on?innerWidth-e.clientX:e.clientY;
function boxOf(el){const r=el.getBoundingClientRect();return TURN.on?{left:r.top,right:r.bottom,top:innerWidth-r.right,bottom:innerWidth-r.left,width:r.height,height:r.width}:r}
layout();addEventListener('resize',layout);addEventListener('orientationchange',()=>setTimeout(layout,250));addEventListener('focusout',()=>setTimeout(layout,300));document.addEventListener('DOMContentLoaded',layout);
