// ---------- Tủ đồ 3D: tự chọn kiểu tóc, màu tóc, áo quần, mũ, đồ đeo cho từng nhân vật ----------
// Chỉ có ở bản 3D và chỉ để đẹp. Tách khỏi gói trang bị L dùng chung với bản 2D (look.js), nên đấu chéo 2D và 3D không lệch nhau.
// D = {h kiểu tóc, c màu tóc, o áo quần, m mũ, x đồ đeo (tối đa 4)}; thiếu khóa nào thì phần đó giữ như gốc.
const DO={
 h:[['gai','Tóc gai'],['gon','Ngắn gọn'],['vuot','Vuốt ngược'],['cua','Húi cua'],['mai','Tóc mái'],['dai','Tóc dài'],['xoan','Dài xoăn'],['lo','Ngang vai'],['bup','Búp bê'],['bui','Tóc búi'],['qua','Tóc xoăn'],['xu','Tóc xù']],
 c:['#1f1a1e','#4a342c','#7a4a28','#b06a35','#f2c14a','#d92b34','#ff6fb0','#8d4fe0','#2b55c8','#26ad62','#e6e7ee'],
 o:[['vang','Vest vàng'],['hoodie','Áo nỉ'],['phong','Đi biển'],['song','Áo sóng'],['vo','Võ phục'],['somi','Sơ mi'],['aodai','Áo dài đỏ'],['hong','Váy hồng'],['tron','Áo trơn']],
 m:[['mucavoi','Mũ cá voi'],['mucu',`Mũ cú ${TEN.tr.h}`],['nonla','Nón lá'],['khan','Khăn đóng'],['bang','Băng đầu'],['no','Nơ hồng'],['notrang','Nơ trắng']],
 x:[['kinh','Kính tròn'],['tainghe','Tai nghe'],['xich','Dây chuyền'],['xichto','Dây chữ T'],['tui','Túi chéo'],['tuicu',`Túi cú ${TEN.tr.h}`],['bong','Bóng bay'],['bedo','Em bé trên đầu'],['rong','Rồng con'],['cu',`Cú ${TEN.tr.h} con`],['kiemlung','Kiếm đôi'],['kiemeo','Kiếm đeo hông'],['kiemvang','Kiếm vàng']]};
const doHas=(k,v)=>DO[k].some(e=>e[0]===v);
function cleanD(D){if(!D||typeof D!=='object')return null;const o={};for(const k of['h','o','m'])if(doHas(k,D[k]))o[k]=D[k];if(DO.c.includes(D.c))o.c=D.c;if(Array.isArray(D.x)){const x=[...new Set(D.x)].filter(v=>doHas('x',v)).slice(0,4);if(x.length)o.x=x}return Object.keys(o).length?o:null}
let DOS=null;const dos=()=>DOS??=store.get('tudo',{});
const myD=i=>CHARS[i].bird?null:cleanD(dos()[CHARS[i].id]);
function setD(i,D){const d=cleanD(D),a=dos();if(d)a[CHARS[i].id]=d;else delete a[CHARS[i].id];store.set('tudo',a)}
const dress3=(i,L,D)=>{const c=dress(CHARS[i],L);return D&&!c.bird?{...c,do:D,lk:(c.lk||'')+JSON.stringify(D)}:c};
// người đang đấu mặc gì: đồ của mình lấy trong máy, đồ của bạn chơi qua mạng lấy từ thông tin họ gửi
function dOf(f){if(f.D!==undefined)return f.D;let D=null;try{
  if(G.demo);else if(NET&&!G.ffa){const k=netHost()?0:1;D=f.side===k?myD(f.i):NET.pick?.D||null}
  else if(G.ffa){if(f.side===G.me)D=myD(f.i);else if(NET){const q=NET.m?.s?.[f.side]?.[0];if(f.cpu||q===null&&f.side)return f.D=null;const p=NET.room.peers().find(p=>!p.sameTab&&(p.peer===q||!f.side&&netGuest()&&p.presence.c===NET.code&&p.presence.r==='h'))?.presence.pick;if(!p)return null;D=p.i===f.i?cleanD(p.D):null}}
  else if(!f.cpu)D=myD(f.i)}catch{}
  return f.D=D}
const doBtn=p=>p&&S.mode!=='two'||CHARS[S.sel[p]].bird?'':`<button class="lkb" data-do="open${p}">${S.mode==='net'||S.mode==='ffa'?'Tóc, mũ, đồ đeo':'Thay đồ'}</button>`;
// ---------- Bảng thay đồ ----------
let doP=0,doT='h',doQ=[],doR=0;const DOT=[['h','Tóc'],['o','Áo quần'],['m','Mũ'],['x','Đồ đeo']];
function doUI(){const i=S.sel[doP];
  dlg(`<div class="lkp"><canvas id="lkc"></canvas><b>${esc(nameOf(i))}</b><button data-do="rnd">Ngẫu nhiên</button><button data-do="old">Như cũ</button></div><div class="lkr"><div class="lkt" role="tablist">${DOT.map(([k,n])=>`<button role="tab" data-do="t${k}" aria-selected="${doT===k}">${n}</button>`).join('')}</div><p id="lkn"></p><div class="lkg do"></div><button class="big" data-do="ok">Xong</button></div>`);
  $('dlg').firstElementChild.classList.add('look');const g=document.querySelector('.lkg'),b=(f,v,h)=>`<button data-dv="${v}" data-df="${f}">${h}</button>`,pics=(k,z)=>b(k,'',`<canvas></canvas><b>${k==='x'?'Bỏ hết':k==='m'?'Không mũ':'Như cũ'}</b>`)+DO[k].map(([v,n])=>b(k,v,`<canvas></canvas><b>${n}</b>`)).join('');
  g.innerHTML=doT==='h'?`<h3>Màu tóc</h3>${b('c','','<i class="sw old">Cũ</i>')+DO.c.map(v=>b('c',v,`<i class="sw" style="background:${v}"></i>`)).join('')}<h3>Kiểu tóc</h3>`+pics('h'):pics(doT);doMark();doPics();doShow()}
// ảnh nhỏ: chính nhân vật mặc thử món đó, chụp lần lượt từng ô để máy không khựng
function doPics(){const i=S.sel[doP],D=myD(i)||{},k=++doR;doQ=[...document.querySelectorAll('.lkg.do canvas')].map(q=>[q,q.parentNode.dataset]);
  const next=()=>{const e=doQ.shift();if(!e||k!==doR||!e[0].isConnected||$('dlg').hidden)return;const[q,d]=e,t={...D};if(!d.dv)delete t[d.df];else t[d.df]=d.df==='x'?[d.dv]:d.dv;if(window.View?.mini)View.mini(q,dress3(i,null,cleanD(t)),d.df);setTimeout(next,16)};if(window.View?.mini)setTimeout(next,60)}
function doMark(){const D=myD(S.sel[doP])||{};document.querySelectorAll('[data-dv]').forEach(b=>{const{dv:v,df:f}=b.dataset;b.setAttribute('aria-pressed',f==='x'?v?!!D.x?.includes(v):!D.x:(D[f]||'')===v)});
  $('lkn').textContent=doT==='x'?`Đang đeo ${D.x?.length||0} trong tối đa 4 món.`:'Chỉ để cho đẹp, không đổi sức mạnh.'}
function doShow(){const q=$('lkc'),i=S.sel[doP],net=S.mode==='net'||S.mode==='ffa';if(q)requestAnimationFrame(()=>{if(q.isConnected)face(q,i,1,net?myL(i):null,myD(i))})}
function doSet(i,D){setD(i,D);if(NET)send({pick:myPick()});doMark();doShow()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-do],[data-dv]');if(!b)return;const d=b.dataset;
  if(d.do?.startsWith('open')){doP=+d.do[4];return doUI()}const i=S.sel[doP],D={...(myD(i)||{})};
  if(d.dv!==undefined){const f=d.df,v=d.dv;if(!v)delete D[f];else if(f==='x'){const x=D.x?[...D.x]:[],n=x.indexOf(v);if(n>=0)x.splice(n,1);else{if(x.length>3){$('lkn').textContent='Đủ 4 món rồi. Bấm vào một món đang đeo để bỏ bớt.';return}x.push(v)}D.x=x}else D[f]=v;doSet(i,D);if(f==='c')doPics();return}
  if(d.do==='ok'){doR++;$('dlg').hidden=true;return selectUI()}
  if(d.do==='old'){doSet(i,null);return doPics()}
  if(d.do==='rnd'){const r=a=>a[Math.random()*a.length|0],o={h:r(DO.h)[0],c:r(DO.c),o:r(DO.o)[0],x:[r(DO.x)[0],r(DO.x)[0]]};if(Math.random()<.6)o.m=r(DO.m)[0];doSet(i,o);return doPics()}
  doT=d.do[1];doUI()});
// ---------- Nét vẽ phẳng mà bản đồ Vượt ải cần (bản 2D để ở stage.js) ----------
function rng(s){return()=>(s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0,((s^s>>>13)>>>0)/4294967296)}
function tree(g,x,y,r,c1,c2){for(const[a,b,k]of[[0,0,1],[-.8,.25,.7],[.8,.25,.75],[-.3,-.6,.7],[.45,-.5,.65]])dot(g,x+a*r,y+b*r,r*k,c1);for(const[a,b,k]of[[-.1,-.3,.7],[-.8,.05,.45],[.6,-.2,.45]])dot(g,x+a*r,y+b*r,r*k,c2)}
