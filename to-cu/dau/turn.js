// Xoay ngang ngay trong trang: điện thoại vẫn đứng dọc nhưng cả game nằm ngang, dùng khi máy khóa xoay hoặc app chat không cho xoay.
// Chỉ trận đấu mới xoay; menu, chọn võ sĩ và bản đồ luôn đứng theo máy.
// Bố cục đi theo các lớp is-por, is-tall, is-wide, is-low trên thẻ html thay cho @media, vì @media chỉ biết hướng thật của máy.
const TURN={on:false,want:false,fresh:null};
try{TURN.want=localStorage.getItem('tcdau-turn')==='1'}catch{}
// phần mép mà tai thỏ, vạch home hoặc nút của app che, tính theo chiều của game
const INS={t:0,r:0,b:0,l:0};let probe=null;
function insets(){if(!document.body)return;if(!probe){probe=document.createElement('div');probe.style.cssText='position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;padding:var(--it) var(--ir) var(--ib) var(--il)';document.body.append(probe);new ResizeObserver(layout).observe(probe,{box:'border-box'})}
  const s=getComputedStyle(probe);INS.t=parseFloat(s.paddingTop)||0;INS.r=parseFloat(s.paddingRight)||0;INS.b=parseFloat(s.paddingBottom)||0;INS.l=parseFloat(s.paddingLeft)||0}
function layout(){
  // bàn phím đang mở làm màn hình ngắn lại, đừng đổi hướng lúc đó
  if(document.activeElement?.tagName==='INPUT')return;
  const h=document.documentElement,w0=innerWidth,h0=innerHeight,can=matchMedia('(pointer:coarse)').matches&&h0>w0,was=TURN.on;TURN.on=can&&TURN.want&&document.getElementById('app')?.dataset.screen==='fight';
  const w=TURN.on?h0:w0,t=TURN.on?w0:h0,c=(k,v)=>h.classList.toggle(k,v);
  c('canturn',can);c('turn',TURN.on);c('is-tall',t>=w);c('is-wide',w>t);c('is-por',t>=w||w<=560);c('is-low',w>t&&t<=560);h.style.setProperty('--vw',w/100+'px');
  insets();c('is-app',!TURN.on&&w>t&&t<=560&&INS.t>=52);
  if(was!==TURN.on)TURN.fresh?.();document.querySelectorAll('.bturn').forEach(b=>{const s=TURN.on?'Xoay dọc':'Xoay ngang';b.setAttribute('aria-label',s);if(!b.firstElementChild)b.textContent=s})}
function turn(){TURN.want=!TURN.on;try{localStorage.setItem('tcdau-turn',TURN.want?'1':'0')}catch{}layout()}
// tọa độ ngón tay và khung của phần tử tính theo chiều của game, không theo chiều của máy
const ptX=e=>TURN.on?e.clientY:e.clientX,ptY=e=>TURN.on?innerWidth-e.clientX:e.clientY;
function boxOf(el){const r=el.getBoundingClientRect();return TURN.on?{left:r.top,right:r.bottom,top:innerWidth-r.right,bottom:innerWidth-r.left,width:r.height,height:r.width}:r}
layout();addEventListener('resize',layout);addEventListener('orientationchange',()=>setTimeout(layout,250));addEventListener('focusout',()=>setTimeout(layout,300));document.addEventListener('DOMContentLoaded',layout);

// ---------- Phóng to, thu nhỏ ----------
// Safari trên iPhone bỏ qua user-scalable=no nên trang có thể bị phóng to rồi kẹt lại; chặn hẳn, và trả về cỡ thường nếu vẫn lỡ bị phóng.
for(const t of['gesturestart','gesturechange','dblclick'])document.addEventListener(t,e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault()},{passive:false});
if(window.visualViewport){let zt=0;visualViewport.addEventListener('resize',()=>{clearTimeout(zt);if(visualViewport.scale>1.02&&document.activeElement?.tagName!=='INPUT')zt=setTimeout(()=>{const m=document.querySelector('meta[name=viewport]'),c='width=device-width,initial-scale=1,viewport-fit=cover';m.content=c+',minimum-scale=1,maximum-scale=1';setTimeout(()=>m.content=c,400)},350)})}
// Cử chỉ trên sàn đấu, giống Google Maps. Một ngón: dời chỗ nhìn. Hai ngón: chụm mở để thu phóng, xoắn để xoay, cùng trượt lên xuống để đổi độ cao góc nhìn.
// ZOOM.v: 1 là cỡ thường, lớn hơn là gần hơn. Chạm hai lần để về như cũ. VIEW là nơi mỗi bản game gắn phản ứng riêng.
const VIEW={pan(){},rot(){},tilt(){},drag(){},reset(){}};
const ZOOM={v:1,min:.8,max:2.6,by(k){this.v=Math.max(this.min,Math.min(this.max,this.v*k))}};
function pinchOn(el){const P=new Map();let tap=0,moved=false,g=null;
  const two=()=>{const[a,b]=P.values();return{d:Math.hypot(a.x-b.x,a.y-b.y)||1,a:Math.atan2(b.y-a.y,b.x-a.x),y:(a.y+b.y)/2,ya:a.y,yb:b.y}},turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
  el.addEventListener('pointerdown',e=>{if(e.target.closest('button,.key,.stick')||P.size>1)return;P.set(e.pointerId,{x:ptX(e),y:ptY(e)});if(P.size===1)moved=false;else{moved=true;const s=two();g={s,l:s,rot:false,zoom:false,tilt:false}}});
  addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;const x=ptX(e),y=ptY(e),dx=x-p.x,dy=y-p.y;if(!moved&&Math.hypot(dx,dy)<7)return;moved=true;p.x=x;p.y=y;
    if(P.size===1){if(!g)VIEW[e.pointerType==='mouse'?'drag':'pan'](dx,dy);return}
    // nhận ra ý định trước rồi mới làm, để chụm tay không lỡ xoay và xoay không lỡ nghiêng
    const n=two(),s=g.s,l=g.l,va=n.ya-s.ya,vb=n.yb-s.yb;
    if(!g.tilt&&!g.rot&&!g.zoom&&va*vb>0&&Math.min(Math.abs(va),Math.abs(vb))>9&&Math.abs(n.d/s.d-1)<.14&&Math.abs(turn(n.a-s.a))<.16)g.tilt=true;
    if(g.tilt)VIEW.tilt(n.y-l.y);
    else{const r=turn(n.a-l.a);if(g.rot)VIEW.rot(r);else if(Math.abs(turn(n.a-s.a))>.14)g.rot=true;if(g.zoom)ZOOM.by(n.d/l.d);else if(Math.abs(n.d/s.d-1)>.09)g.zoom=true}
    g.l=n});
  // nhấc một ngón thì ngón còn lại không dời hình nữa, tránh giật; phải nhấc hết rồi chạm lại
  for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(!P.delete(e.pointerId)||P.size)return;g=null;if(!moved&&t==='pointerup'){if(e.timeStamp-tap<320){ZOOM.v=1;VIEW.reset();tap=0}else tap=e.timeStamp}});
  el.addEventListener('wheel',e=>{e.preventDefault();ZOOM.by(Math.exp(-e.deltaY*.0015))},{passive:false})}
document.addEventListener('DOMContentLoaded',()=>pinchOn(document.getElementById('stage')));
