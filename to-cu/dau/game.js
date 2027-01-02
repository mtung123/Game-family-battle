const N=CHARS.length;
const $=i=>document.getElementById(i),app=$('app'),cv=$('cv'),ctx=cv.getContext('2d');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const store={get(k,d){try{return JSON.parse(localStorage.getItem('tcdau-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('tcdau-'+k,JSON.stringify(v))}catch{}}};
// ---------- Tiền xu, nâng cấp, nhân vật đã mua ----------
// Năm nhân vật ai vào game cũng có sẵn; người đầu tiên là nhân vật mặc định
const FREE=['vosiset','hoahong','keongot','nhocsong','cumun'];
const FRESH={v:2,coins:0,owned:[...FREE],up:{dmg:0,reg:0,spd:0},lv:0,earned:0,rev:0,names:{},names2:{},eq:{w:[null,null,null,null],k:null},tr:0};
// đối thủ của 20 ải, dễ tới khó, ải cuối là trùm
const LADDER='mayman,nhockhoan,nhocsong,khankem,daydo,keongot,sominang,somila,khoacman,cumun,ngoncai,aovang,vayhoa,hoahong,polonau,aodo,kinhram,bongtrang,kinhcuoi,balixi'.split(',');
// Nhân vật đã bỏ khỏi game: ai lỡ mua thì trả lại đúng số xu
const GONE={goc:0,trum:0,timthep:500,so10:250,kenji:300,amara:500,lucia:400,erik:700,priya:450,omar:550,rosa:500,mateo:450,aroha:600,jisoo:500,henry:450,nia:400};
// Bản lưu cũ (chưa có v:2): ai từng mua nhân vật nay thành miễn phí cũng được trả xu, và tên đặt cho Võ Sĩ Sét chuyển sang Võ Sĩ Sét
const WAS={vosiset:700,hoahong:600,keongot:400,nhocsong:250,cumun:500};
function refund(p){const old=p.v!==2,n=p.owned.length;let back=0;
  p.owned=p.owned.filter(id=>{if(id in GONE){back+=GONE[id];return false}if(old&&id in WAS)back+=WAS[id];return true});
  p.owned=[...new Set([...FREE,...p.owned])];p.coins+=back;p.v=2;
  // Trùm Sữa không còn: ai đang mang chiêu học từ ải 20 thì chuyển sang chiêu của trùm mới
  const eqk=p.eq?.k==='trum';if(eqk)p.eq.k=LADDER[19];
  for(const k of['names','names2'])if(p[k]?.goc){p[k].vosiset??=p[k].goc;delete p[k].goc}
  return old||eqk||back>0||n!==p.owned.length}
const load=s=>({...structuredClone(FRESH),v:0,...s});
const saved=store.get('save',null);let P=saved?load(saved):structuredClone(FRESH);const refunded=saved?refund(P):false;const names=TEN.nv;
const nameOf=i=>names[CHARS[i].id]||CHARS[i].n;
// tên theo từng bên, nên hai bên cùng một nhân vật vẫn đặt được tên khác nhau
const nameAt=p=>{const i=S.sel[p];return p?P.names2[CHARS[i].id]||nameOf(i)+(S.sel[0]===i?' 2':''):nameOf(i)};
const owns=i=>P.owned.includes(CHARS[i].id);
const UPS=[{k:'dmg',n:'Sát thương',d:'Mỗi cấp đánh đau hơn 12%'},{k:'reg',n:'Hồi máu',d:'Thanh máu tự hồi dần trong trận'},{k:'spd',n:'Tốc độ',d:'Mỗi cấp chạy nhanh hơn 7%'}],COST=[100,180,280,400,550];
const byId=id=>CHARS.findIndex(c=>c.id===id),LEVELS=LADDER.map(byId);
const prize=l=>60+20*l,again=l=>Math.round(prize(l)*.4/5)*5;
let remote=null,remoteT=0;
function save(){P.rev++;store.set('save',P);clearTimeout(remoteT);remoteT=setTimeout(()=>remote?.set(structuredClone(P)).catch(()=>{}),600)}
const coin=n=>`<span class="xu"><i></i>${n}</span>`;
function showCoins(){document.querySelectorAll('.wallet').forEach(e=>e.innerHTML=coin(P.coins))}
async function connect(){try{const[db,user]=await Promise.all([window.claude?.use?.('db'),window.claude?.use?.('user')]);const id=db&&user&&await user.id();if(!id)return;
  const doc=db.doc('data/users/'+id+'/save'),s=await doc.get();if(s.metadata?.fromCache&&!s.exists)return;const r=s.exists?s.data():null;remote=doc;
  if(r&&(r.earned>P.earned||(r.earned===P.earned&&r.rev>P.rev))){const c=JSON.parse(JSON.stringify(r));Object.assign(names,c.names);P=load({...c,names});if(refund(P))save();else store.set('save',P);if(!owns(S.sel[0]))S.sel[0]=0;showCoins();if(screen==='select')selectUI();if(screen==='shop')shopUI()}
  else if(P.rev>(r?r.rev:0))save()}catch{}}
const touch=matchMedia('(pointer:coarse)').matches;app.classList.toggle('touch',touch);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// d: số khung hình giữa hai quyết định, a: độ hung hăng, b: tỉ lệ đỡ, m: hệ số sát thương của máy
const DIFF=[{n:'Dễ',d:36,a:.28,b:.08,m:.65},{n:'Vừa',d:22,a:.5,b:.3,m:.9},{n:'Khó',d:12,a:.72,b:.58,m:1},{n:'Siêu khó',d:6,a:.9,b:.82,m:1.15}];
// sàn chòi cá đứng đầu danh sách chọn và được chọn sẵn; số thứ tự trong STAGES giữ nguyên vì gửi qua mạng
const HUTI=STAGES.findIndex(s=>s.id==='choica');
let S={wk:store.get('wk',[0,1]),mode:'level',lv:1,sel:[0,byId('aodo')],act:0,stage:HUTI,diff:0,muted:store.get('muted',false)};
let G=null,quiet=false,paused=false,screen='title',tick=0;

// ---------- Âm thanh ----------
let AC,master,mus=0,next=0;
function audio(){if(AC){AC.state==='suspended'&&AC.resume();return}try{AC=new(window.AudioContext||webkitAudioContext)();master=AC.createGain();master.gain.value=S.muted?0:.5;master.connect(AC.destination)}catch{}}
function tone(f,t0,d,type='square',v=.12,f2){if(!AC)return;const o=AC.createOscillator(),e=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t0);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+d);e.gain.setValueAtTime(v,t0);e.gain.exponentialRampToValueAtTime(.001,t0+d);o.connect(e).connect(master);o.start(t0);o.stop(t0+d)}
let nbuf;function noise(t0,d,v,fq){if(!AC)return;if(!nbuf){nbuf=AC.createBuffer(1,AC.sampleRate/2,AC.sampleRate);const a=nbuf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const s=AC.createBufferSource(),f=AC.createBiquadFilter(),e=AC.createGain();s.buffer=nbuf;f.type='bandpass';f.frequency.value=fq;e.gain.setValueAtTime(v,t0);e.gain.exponentialRampToValueAtTime(.001,t0+d);s.connect(f).connect(e).connect(master);s.start(t0);s.stop(t0+d)}
const SFX={
 swing(t){noise(t,.09,.14,1800)},hit(t){noise(t,.12,.6,700);tone(210,t,.12,'square',.18,70)},big(t){noise(t,.25,.8,380);tone(160,t,.3,'sawtooth',.22,40)},
 block(t){tone(720,t,.06,'triangle',.2,420)},jump(t){tone(280,t,.14,'triangle',.16,620)},spec(t){[440,660,880,1320].forEach((f,i)=>tone(f,t+i*.045,.14,'square',.1))},
 bell(t){for(const f of[880,1320,1760])tone(f,t,.7,'sine',.14)},ko(t){tone(600,t,.8,'sawtooth',.2,60);noise(t,.5,.6,300)},win(t){[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,t+i*.12,.2,'square',.12))},pick(t){tone(660,t,.07,'square',.1,990)}};
const sfx=n=>{if(quiet)return;record('s',n);if(AC&&screen!=='title'||n==='pick')AC&&SFX[n](AC.currentTime)};
const MEL=[0,2,4,7,4,2,4,-1,7,9,7,4,2,4,0,-1,4,7,9,12,9,7,4,-1,2,4,2,0,-3,0,2,-1];
setInterval(()=>{if(!AC||S.muted||document.hidden||paused||screen!=='fight'){next=0;return}if(next<AC.currentTime)next=AC.currentTime+.05;while(next<AC.currentTime+.35){const i=mus++%64,n=MEL[i%32],h=.17;if(n>=0||n===-3)tone(392*2**((n+(i>31?5:0))/12),next,h*.9,'triangle',.07);if(i%4===0)tone(98*2**(([0,0,5,7][(i>>4)&3])/12),next,h*1.6,'triangle',.13);if(i%2)noise(next,.03,.05,7000);if(i%8===4)noise(next,.1,.1,1500);next+=h}},120);

// ---------- Điều khiển ----------
const KEYS={KeyA:[0,'l'],KeyD:[0,'r'],KeyW:[0,'u'],KeyS:[0,'d'],KeyF:[0,'p'],KeyG:[0,'k'],KeyH:[0,'s'],ArrowLeft:[1,'l'],ArrowRight:[1,'r'],ArrowUp:[1,'u'],ArrowDown:[1,'d'],KeyJ:[1,'p'],KeyK:[1,'k'],KeyL:[1,'s'],Numpad1:[1,'p'],Numpad2:[1,'k'],Numpad3:[1,'s'],Space:[0,'j'],KeyC:[0,'b'],KeyR:[0,'w'],KeyI:[1,'w'],Digit1:[0,'w0'],Digit2:[0,'w1'],Digit3:[0,'w2'],Digit4:[0,'w3'],Digit7:[1,'w0'],Digit8:[1,'w1'],Digit9:[1,'w2'],Digit0:[1,'w3'],KeyZ:[0,'m0'],KeyX:[0,'m1'],KeyV:[0,'m2'],KeyB:[0,'m3'],KeyN:[0,'mn']};
// Ải 1 tới 20: ải sau luôn khó hơn ải trước một chút. Máy nhanh tay và đỡ giỏi dần; sức đánh (m) và sức chịu đòn (df) bù trừ chỉ số của từng võ sĩ, để ải sau không vô tình dễ hơn.
function levelD(l){const o={},c=CHARS[LEVELS[l-1]],q=(l-1)/19;if(l===1)Object.assign(o,{d:40,a:.23,b:.05});else{const x=(l-2)/18*2.5,i=Math.min(2,x|0),a=DIFF[i],b=DIFF[i+1];for(const k of['d','a','b'])o[k]=lerp(a[k],b[k],x-i)}
  o.m=(.52+.68*q**.85)/(.76+c.pow*.04);o.df=(1.04-.16*q)/(1.18-c.def*.03);return o}
const newIn=()=>({l:0,r:0,d:0,u:0,p:0,k:0,s:0,n:0,w:0,g:0,j:0,b:0});
// Người chơi xoay máy quay ra phía sau thì trái phải trên màn hình đảo lại, nên phím trái phải cũng đảo theo. Chỉ đổi khi không giữ hướng nào.
let flip=false;const heldLR=new Set();
// Nút Chiêu: giữ thì tung tuyệt chiêu (s), chạm nhanh thì vật (g). Chờ thêm một khung hình để máy chậm vẫn kịp nhận lúc nhả tay
const holdT=[0,0],HOLD=230;
// phím mũi tên trong loạn đấu cũng đi theo góc máy quay
const KR={},LRUD=['r','d','l','u'];function turnKey(k,on){const i=LRUD.indexOf(k);if(i<0||!G?.ffa)return k;if(on)KR[k]=LRUD[(((i-Math.round((window.View?.C?.yaw||0)/(Math.PI/2)))%4)+4)%4];return KR[k]||k}
function press(pl,k,on){if(k==='s'){const t=holdT[pl];clearTimeout(t);holdT[pl]=0;if(!G||screen!=='fight')return;if(on){const id=setTimeout(()=>requestAnimationFrame(()=>{if(holdT[pl]!==id)return;holdT[pl]=0;if(screen==='fight'&&!paused)press1(pl,'s',1)}),HOLD);holdT[pl]=id}else if(t)press1(pl,'g',1);return}press1(pl,k,on)}
function press1(pl,k,on){if(!G||screen!=='fight')return;if(!G.ffa&&(k==='l'||k==='r')){if(on&&!heldLR.size)flip=!!window.View?.back(flip);on?heldLR.add(pl+k):heldLR.delete(pl+k);if(flip)k=k==='l'?'r':'l'}if(k[0]==='m'){if(on)moveKey(k);return}if(k[0]==='w'){if(on)weaponKey(S.mode==='two'?pl:0,k);return}if(S.mode==='ffa'){if(NET)pressF(k,on);else if(G.ffa){const n=meF().in;'lrudnb'.includes(k)?n[k]=on?1:0:on&&(n[k]=8)}return}if(S.mode==='net'){if(NET)netPress(k,on);return}if(S.mode!=='two')pl=0;const n=G.f[pl].in;if('lrdn'.includes(k))n[k]=on?1:0;else if(on)n[k]=8;if(k==='u')n.uh=on}
addEventListener('keydown',e=>{if(screen!=='fight')return;if(e.code==='Escape'||e.code==='KeyP'){if(!e.repeat)togglePause();return}if(!$('dlg').hidden)return;const k=KEYS[e.code];if(k){e.preventDefault();e.repeat||press(k[0],turnKey(k[1],1),1)}});
addEventListener('keyup',e=>{const k=KEYS[e.code];k&&press(k[0],turnKey(k[1],0),0)});
const relAll=()=>{holdT.forEach(clearTimeout);holdT.fill(0);heldLR.clear();if(NET)NET.held=0;relF()},relF=()=>G&&G.f.forEach(f=>f.cpu||(f.in=newIn()));addEventListener('blur',relAll);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&screen==='fight'&&G.phase!=='end'&&!paused&&!NET)togglePause()});
const STICK='<svg class="dir" viewBox="0 0 120 120"><path d="M60 6l11 13H49zM60 114l11-13H49zM6 60l13-11v22zM114 60l-13-11v22z"/></svg><i class="nub"></i>';
const KB=[[['w','Vũ khí: rút hoặc cất',weaponBtn],['s','Giữ: tuyệt chiêu. Chạm nhanh: vật','Chiêu'],['p','Đấm','Đấm'],['k','Đá','Đá']]];
const KF=[[['j','Nhảy','Nhảy'],KB[0][1],KB[0][0],KB[0][2],KB[0][3],['b','Giữ để đỡ','Đỡ']]];
function pads(){const n=S.mode==='two'?2:1;app.classList.toggle('two',n===2);app.classList.toggle('ffa',S.mode==='ffa');$('pads').innerHTML=Array.from({length:n},(_,p)=>`<div class="pad"><div class="stick" data-p="${p}" role="button" aria-label="Núm di chuyển"><div class="ring">${STICK}</div></div>${(S.mode==='ffa'?KF:KB).map(g=>`<div class="grp">${g.map(([k,l,h])=>`<div class="key" role="button" aria-label="${l}" data-p="${p}" data-k="${k}">${h}</div>`).join('')}<div class="wps">${WEP.map((w,i)=>`<div class="key wp" role="button" aria-label="${w[0]}" data-p="${p}" data-k="w${i}"><svg viewBox="0 0 24 24">${WICO[i]}</svg><b>${i===3?'Dây':w[0]}</b></div>`).join('')}</div>${movesHTML()}</div>`).join('')}</div>`).join('');document.querySelectorAll('#pads [data-mi]').forEach(c=>moveIcon(c,+c.dataset.mi))}
// Núm xoay: lấy điểm chạm làm tâm. Lên = nhảy, xuống = ngồi, trái phải = đi, nháy rồi giữ = chạy
const sticks=new Map(),lastTap=[0,0];
function stickOn(e,el){const p=+el.dataset.p,r=boxOf(el),ring=el.firstElementChild,R=ring.offsetWidth/2,cx=Math.max(r.left+R,Math.min(r.right-R,ptX(e))),cy=Math.max(r.top+R,Math.min(r.bottom-R,ptY(e)));
  ring.style.transform=`translate(${cx-r.left-r.width/2}px,${cy-r.top-r.height/2}px)`;el.classList.add('dn');
  sticks.set(e.pointerId,{el,p,ring,cx:ptX(e),cy:ptY(e),R,t:e.timeStamp,run:e.timeStamp-lastTap[p]<330,h:{}})}
function stickMove(e){const s=sticks.get(e.pointerId);if(!s)return;let x=ptX(e)-s.cx,y=ptY(e)-s.cy;const d=Math.hypot(x,y),m=s.R*.62,k=d>m?m/d:1;
  // kéo quá xa thì tâm đi theo ngón tay, để đổi hướng được ngay
  if(d>s.R*1.25){const q=1-s.R*1.25/d;s.cx+=x*q;s.cy+=y*q}
  s.ring.lastElementChild.style.transform=`translate(${x*k}px,${y*k}px)`;
  // loạn đấu: núm chỉ hướng theo màn hình, nên đổi theo góc máy quay đang xoay
  if(G?.ffa&&window.View?.C){const w=View.C.yaw,c=Math.cos(w),n=Math.sin(w);[x,y]=[x*c+y*n,y*c-x*n]}
  const dn=y>17&&y>Math.abs(x)*.9,F=S.mode==='ffa',want=F?{l:x<-11&&-x>d*.38,r:x>11&&x>d*.38,u:y<-11&&-y>d*.38,d:y>11&&y>d*.38}:{l:x<-11&&!dn,r:x>11&&!dn,d:dn,u:y<-19&&-y>Math.abs(x)*.45};want.n=s.run&&(want.l||want.r||F&&(want.u||want.d));
  for(const q of['n','l','r','d','u'])if(!!want[q]!==!!s.h[q]){s.h[q]=want[q];press(s.p,q,want[q]?1:0)}}
function stickOff(e){const s=sticks.get(e.pointerId);if(!s)return;sticks.delete(e.pointerId);for(const q in s.h)if(s.h[q])press(s.p,q,0);if(e.timeStamp-s.t<240)lastTap[s.p]=e.timeStamp;s.el.classList.remove('dn');s.ring.style.transform=s.ring.lastElementChild.style.transform=''}
const ptr=new Map();
// đổi chiều giữa trận thì nhả hết phím đang giữ
TURN.fresh=()=>{for(const s of sticks.values()){s.el.classList.remove('dn');s.ring.style.transform=s.ring.lastElementChild.style.transform=''}sticks.clear();for(const k of ptr.values())k.classList.remove('dn');ptr.clear();relAll()};
function setPtr(id,el){const o=ptr.get(id)||null;if(o===el)return;if(o){o.classList.remove('dn');press(+o.dataset.p,o.dataset.k,0)}if(el){ptr.set(id,el);el.classList.add('dn');press(+el.dataset.p,el.dataset.k,1)}else ptr.delete(id)}
const keyAt=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest?.('.key')||null;
$('pads').addEventListener('pointerdown',e=>{e.preventDefault();audio();const st=e.target.closest('.stick');if(st){stickOn(e,st);return}setPtr(e.pointerId,keyAt(e))});
addEventListener('pointermove',e=>{stickMove(e);if(ptr.has(e.pointerId)){const k=keyAt(e);k&&setPtr(e.pointerId,k)}});
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{stickOff(e);setPtr(e.pointerId,null)});
document.addEventListener('contextmenu',e=>{e.target.closest('#pads,#stage')&&e.preventDefault()});

// ---------- Trận đấu ----------
// Trùm cuối: một thanh máu như mọi người, đòn trúng nhẹ hơn 15%
// mép sàn: võ sĩ không ra khỏi đây. Đấu hai người sàn hẹp hơn để cả sàn nằm gọn trong màn hình
const wall=()=>G.ffa?48:STAGES[G.stage].e||150;
const BOSSD=.85;
// Máy khách khi đấu qua mạng chỉ tự đoán trước đường đi của chính mình (SOLO). Ai trúng ai là do chủ phòng quyết, nên không có cảnh văng đi rồi giật về
let SOLO=null,soloStop=0;const guess=()=>quiet&&!!NET,FREE_ST=['idle','block','atk','draw','sp','climb'];
function stepSolo(){const f=SOLO,o=foe(f);if(G.phase!=='fight'||f.dead)return;if(soloStop>0){soloStop--;return}
  if(G.ffa){setZ(f.z);onFloor(f,()=>{controlF(f,o);bodyF(f,o)});deck(f)}else{onFloor(f,()=>{control(f,o);body(f,o)});
    // không đi xuyên qua đối thủ, kẻo chủ phòng lại đẩy ngược về
    const e=f.x-o.x;if(Math.abs(e)<46&&Math.abs(tot(f)-tot(o))<100&&![f,o].some(q=>['down','held','throw','fly'].includes(q.st)))f.x=o.x+(e>0||!e&&f.side?46:-46);f.x=Math.max(wall(),Math.min(W-wall(),f.x));deck(f)}
  for(const p of G.proj)if(p.own===f)flyP(p,[])}
// Chỗ võ sĩ hiện trên màn hình máy khách không bao giờ nhảy quá xa trong một khung hình: lệch thì chạy nhanh tới chỗ đúng
function ease(){for(const f of G.f){const p=f.vu;let x=f.x+(f.ox||0),y=tot(f)+(f.oy||0),z=(f.z||0)+(f.oz||0);if(p&&G.phase==='fight'&&p[3]===G.round){const lim=(a,b,m)=>b+Math.max(-m,Math.min(m,a-b));x=lim(x,p[0],19);y=lim(y,p[1],23);z=lim(z,p[2],8);f.ox=x-f.x;f.oy=y-tot(f);f.oz=z-(f.z||0)}f.vu=[x,y,z,G.round]}}
// chạy lại các phím bấm chủ phòng chưa kịp nhận, chỉ cho võ sĩ của mình
function replaySelf(f,l,put){if(!FREE_ST.includes(f.st))return;SOLO=f;soloStop=G.stop;try{for(const m of l){put(f.in,m);stepSolo()}}finally{SOLO=null}}
function fighter(i,side,cpu,L){const f=gear({i,L,mvs:L?.[0],c:{...dress(CHARS[i],L),kid:CHARS[i].h<.9},up:!cpu&&S.mode!=='two'&&S.mode!=='net'&&S.mode!=='ffa'?P.up:null,side,cpu,wins:0,in:newIn(),pose:POSE.idle});if(L)setMv(f,0);return f}
function reset(f){f.c.h=CHARS[f.i].h;Object.assign(f,{b:0,fd:0,grown:0,turn:0,pn:0,kn:0,wn:0,arm:0,et:0,ex:0,wk:f.cpu?Math.random()*4|0:S.mode==='net'?f.wk||0:S.wk[f.side]||0,x:f.side?620:340,y:0,vx:0,vy:0,face:f.side?-1:1,hp:100,gh:100,mt:f.mt||40,guard:100,st:'idle',t:0,mv:null,inv:0,combo:0,flash:0,rot:0,aiT:20,in:newIn(),expr:'calm',pose:POSE.idle})}
function start(a,b,opt){ZOOM.v=1;VIEW.reset();G={f:[fighter(a,0,opt.cpu0,opt.L?.[0]),fighter(b,1,opt.cpu1,opt.L?.[1])],stage:opt.stage,demo:opt.demo,D:opt.D||DIFF[1],round:0,proj:[],pop:[],dust:[],shake:0,stop:0,slow:0,cam:null};G.f.forEach((f,p)=>f.nm=opt.demo?nameOf(f.i):nameAt(p));
  // võ sĩ canh ải 20 là trùm cuối: khó bị hất ngã, gần thua thì hóa khổng lồ
  if(!opt.demo&&(opt.trum||S.mode==='level'&&S.lv===20))G.f[1].c.boss=1;window.View?.start(!!opt.demo);round()}
function round(){G.round++;G.f.forEach(reset);G.f.forEach(perch);G.fi=null;G.proj=[];G.phase=G.demo?'fight':'intro';G.pt=0;G.time=(G.f[1].c.boss?99:60)*60;hud(true);if(!G.demo){say('Hiệp '+G.round);sfx('bell')}}
let sayT;function say(t,ms=1000){const s=$('say');clearTimeout(sayT);s.textContent=G&&G.demo?'':t;s.classList.remove('pop');void s.offsetWidth;s.classList.add('pop');if(ms)sayT=setTimeout(()=>s.textContent='',ms)}
const MV={
 // đấm: thẳng phải, thẳng trái, bổ nghiêng, móc trái, móc phải, móc dưới lên
 p1:{s:4,a:3,r:9,dmg:3.4,reach:62,push:2.8,stun:18,y:.62,nx:1},p2:{s:4,a:3,r:10,dmg:3.4,reach:64,push:2.8,stun:18,y:.62,nx:1},pa:{s:5,a:3,r:10,dmg:3.4,reach:62,push:2.8,stun:19,y:.72,nx:1},
 ph:{s:5,a:3,r:10,dmg:3.4,reach:60,push:2.8,stun:19,y:.68,nx:1},pg:{s:5,a:3,r:10,dmg:3.4,reach:60,push:2.8,stun:19,y:.68,nx:1},pu:{s:6,a:4,r:18,dmg:8,reach:58,push:7,kd:1,lift:8,y:.8},
 // đá: hai chân thay nhau, bụng rồi ngực rồi đầu
 k1:{s:6,a:4,r:12,dmg:6,reach:78,push:4,stun:22,y:.5,nx:1,by:'k'},k2:{s:6,a:4,r:12,dmg:6,reach:78,push:4,stun:22,y:.6,nx:1,by:'k'},k3:{s:7,a:4,r:14,dmg:6.5,reach:76,push:4,stun:23,y:.85,nx:1,by:'k'},k4:{s:8,a:4,r:18,dmg:8,reach:76,push:9,kd:1,lift:7,y:.9,by:'k'},
 lp:{s:4,a:3,r:9,dmg:4,reach:60,push:3,stun:16,y:.3},lk:{s:7,a:4,r:17,dmg:7,reach:78,push:4,kd:1,lift:4,y:.12},air:{s:4,a:12,r:4,dmg:8,reach:58,push:6,stun:20,y:.4}};
// mỗi lần bấm là sang thế kế tiếp, kể cả khi đòn trước hụt
Object.assign(MV,WMV);
const SEQ={p:['p1','p2','pa','ph','pg','pu'],k:['k1','k2','k3','k4']};
function swing(f,b){const w=f.arm&&b==='p',c=w?'wn':b+'n',L=w?[0,1,2].map(i=>'w'+(f.wk||0)+i):SEQ[b],n=(f[c]||0)%L.length;f[c]=(n+1)%L.length;f.in[b]=0;set(f,'atk',L[n]);sfx('swing')}
const BUSY=['down','grow','sit','throw','held','fly','bub','kneel','pat'];
const SOFT=['BỤP!','PÓC!','BOING!'],POW=['BỐP!','BINH!','CHÁT!','BỘP!','HỰ!','ÁI!'];
function hit(a,d,o){
  if(guess())return 0;
  if(d.inv>0||BUSY.includes(d.st)||G.phase!=='fight')return 0;
  if(G.ffa){if(d.dead||ally(a,d)||!o.mul&&!o.pz&&Math.abs(a.z-d.z)>BAND+(o.sp?14:0))return 0;d.by=a.side;if(o.sp&&!o.mul)for(const e of G.f)if(e!==a&&e!==d&&!e.dead&&Math.abs(e.x-d.x)<70&&Math.abs(e.z-d.z)<BAND)hit(a,e,{...o,mul:1})}
  const dir=o.dir??a.face,pw=.76+a.c.pow*.04,df=(1.18-d.c.def*.03)*(d.cpu&&!mate(d)&&G.D.df||1),ai=a.cpu&&!G.demo&&!mate(a)?G.D.m:1;
  const hx=o.x??(a.x+d.x)/2+a.face*8,hy=o.y??GY-d.y-95*d.c.h;
  if(d.st==='block'&&dir===-d.face){d.hp=Math.max(1,d.hp-o.dmg*(d.c.boss?.1:.12));d.guard-=o.dmg*2.4;d.vx=dir*(o.push||4)*.8;gain(a,3);G.stop=3;sfx('block');puff(hx,hy,4,'#bfe6ff');
    if(d.guard<=0){d.guard=100;set(d,'dizzy');pop('CHOÁNG!',d.x,GY-d.y-210*d.c.h,'#ff8fc4');sfx('big')}return 1}
  const wv=a.st==='atk'&&a.mv?.[0]==='w'?wvar(a):null;d.combo++;const base=o.sp&&!o.fin,dmg=o.dmg*(o.sp&&!a.c.boss&&(rivals(a,d)||rivals(d,a))?2:1)*(base?.62:1)*(G.ffa?.8:1)*pw*df*ai*(a.c.boss?1.05:1)*(d.c.boss?BOSSD:1)*(a.up?1+a.up.dmg*.12:1)*(wv?wv.m:1)*Math.max(.45,1-(d.combo-1)*.12);d.hp=Math.max(0,d.hp-dmg);if(wv?.heal&&a.hp>0){a.hp=Math.min(100,a.hp+wv.heal);puff(a.x,GY-90*a.c.h,3,wv.c)}gain(a,o.dmg*(o.sp?.4:1.5));gain(d,o.dmg*.9);d.flash=5;d.face=-dir;
  const dy=d.y-(d.rd||0);let kd=o.kd||d.hp<=0||dy>4||d.combo>=6;d.vx=dir*(o.push||4);
  // đòn giữa tuyệt chiêu chỉ làm choáng, đòn cuối mới hất ngã
  let stun=o.stun||16;if(base&&d.hp>0&&dy<=4){kd=0;d.vx*=.5;stun=Math.max(stun,24)}
  if(d.hp<=0&&d.c.soft){set(d,'sit');d.vx=0;kd=0;puff(d.x,GY-60,16,'#e6bfa8')}
  else if(d.c.boss){set(d,'hurt');d.stun=kd?18:11;if(kd){d.combo=0;d.inv=40}}
  else if(d.hp>0&&wv?.ice&&o.kd&&d.combo<5){set(d,'frozen');puff(d.x,GY-90*d.c.h,12,'#d8f6ff');pop('ĐÓNG BĂNG!',d.x,GY-d.y-205*d.c.h,'#8fe3ff')}
  else if(d.st==='flee'&&!kd)d.vx=0;
  else if(kd){set(d,'down');d.vy=o.lift||6;d.vx=dir*Math.max(5,o.push||5);d.combo=0}else{set(d,'hurt');d.stun=stun}
  G.stop=kd?5:3;if(!calm&&!quiet&&(!G.ffa||a===meF()||d===meF()))G.shake=kd?9:4;sfx(kd?'big':'hit');if(!G.ffa||kd)pop(d.c.soft?SOFT[Math.random()*3|0]:POW[Math.random()*POW.length|0],hx,hy-26,kd?'#ff6b3d':'#ffd23f');puff(hx,hy,kd?9:5,'star');
  if(d.hp<=0&&G.phase==='fight')finish();return 1}
// ---------- Vật: đứng sát nhau mà bấm tuyệt chiêu thì nhấc bổng rồi quăng, trẻ nhỏ thì chỉ bong bóng nảy ra xa ----------
const NEAR=80;
const grab=(f,o)=>!guess()&&Math.abs(o.x-f.x)<NEAR&&(!G.ffa||!o.dead&&Math.abs(o.z-f.z)<BAND)&&Math.abs(o.y)<20&&!(o.inv>0)&&!BUSY.includes(o.st);
function slam(a,d,n){if(guess()||G.phase!=='fight')return;d.by=a.side;const ai=a.cpu&&!G.demo&&!mate(a)?G.D.m:1;d.hp=Math.max(0,d.hp-n*(.76+a.c.pow*.04)*(1.18-d.c.def*.03)*(d.cpu&&!mate(d)&&G.D.df||1)*ai*(d.c.boss?BOSSD:1)*(a.up?1+a.up.dmg*.12:1));gain(d,n);d.combo=0;d.flash=5}
function toss(f,o){const t=f.t;f.vx=0;
  if(o.c.soft){if(o.st==='held'){o.x=lerp(o.x,f.x+f.face*52,.2);if(t===14){sfx('jump');pop('BOING!',o.x,GY-190*o.c.h,'#ffd23f');slam(f,o,12);if(o.hp<=0){set(o,'sit');finish()}else{set(o,'bub');o.vx=f.face*9;o.vy=7.5;o.y=.1}}}return t>34}
  if(o.st==='held'){
    if(t===12&&(f.face>0?W-f.x:f.x)<280)f.face=-f.face; // sát mép thì quăng ngược về phía rộng
    const q=Math.max(0,Math.min(1,(t-10)/14)),e=q*q*(3-2*q);o.face=-f.face;o.x=lerp(o.x,f.x+f.face*lerp(46,2,e),.45);o.y=t<10?0:lerp(66*o.c.h,190*f.c.h,e);
    if(t===10)sfx('jump');
    if(t===32){set(o,'fly');o.vx=f.face*10.5;o.vy=7;sfx('big');pop('VẬT!',f.x,GY-250*f.c.h,'#ff6b3d')}}
  return t>52}
// Vượt ải có chiều sâu: bản 3D giữ số hàng (z3) để đặt chữ và bụi đúng chỗ, không dời lên xuống như bản 2D
const rowY=()=>G.adv?.zm?YR:0,pop=(t,x,y,c,z=ZR)=>quiet||(y-=YR-rowY(),record('p',t,x,y,c,z),0)||addPop({t,x,y:y+zoff(z),z,z3:rowY(),c,a:0});
function puff(x,y,n,c,z=ZR){if(quiet)return;const z3=rowY();y-=YR-z3;if(n>3)record('d',x,y,n,c,z);y+=zoff(z);for(let i=0;i<n;i++)G.dust.push({x,y,z,z3,vx:(Math.random()-.5)*9,vy:-Math.random()*7-1,c,a:0,r:Math.random()*6})}
function set(f,s,m){f.st=s;f.t=0;f.mv=m||null;f.done=0}
function koText(){const[a,b]=G.f;if(a.hp<=0||b.hp<=0){const s=G.f.find(f=>f.hp<=0);say(s.c.boss?fname(s)+' chịu thua!':s.c.soft?'Hết sức rồi!':'K.O.!',1500)}else say(G.w?'Hết giờ!':'Hòa!',1500);hud(true)}
function finish(){if(quiet||G.ffa)return;G.phase='ko';G.pt=0;const[a,b]=G.f;G.slow=calm?0:50;const w=a.hp===b.hp?null:a.hp>b.hp?a:b;G.w=w;
  if(w)w.wins++;else{a.wins++;b.wins++}
  koText();sfx(a.hp<=0||b.hp<=0?'ko':'bell')}
const can=f=>f.st==='idle';
function control(f,o){
  const n=f.in,dir=n.r-n.l,air=f.y>0;for(const k of['u','p','k','s','g'])if(n[k]>0)n[k]--;
  // nháy một hướng rồi giữ đúng hướng đó thì chạy
  f.sT=(f.sT||0)+1;if(dir!==(f.pd||0)){f.run=0;if(dir){if(dir===f.ld&&f.sT<20)f.run=1;f.ld=dir}f.sT=0;f.pd=dir}const run=dir&&(f.run||n.n);
  if(n.w>0)n.w--;if(n.wk!==undefined)f.wk=n.wk;wantMv(f,n);
  if(can(f)){
    f.face=o.x>=f.x?1:-1;
    if(!air){
      if(n.w){n.w=0;if(f.arm||f.mt<(f.c.cost||50)){set(f,'draw');f.vx=0}else pop('CHIÊU ĐÃ ĐẦY!',f.x,GY-222*f.c.h,'#ff9fd0');return}
      if((n.s||n.g)&&f.mt>=(f.c.cost||50)&&(n.s||grab(f,o))){const th=!n.s;n.s=n.g=0;f.mt-=f.c.cost||50;if(th){set(f,'throw');set(o,'held');o.vx=o.vy=0;o.face=-f.face;sfx('spec');return}startSp(f);sfx('spec');return}
      if(n.d){set(f,'block');return}
      if(n.p){swing(f,'p');return}
      if(n.k){swing(f,'k');return}
      if(n.u){n.u=0;f.vy=12.4;f.y=.1;f.vx=dir*(2.4+f.c.spd*.32)*(run?1.3:1);sfx('jump');return}
      f.vx=dir*(2.3+f.c.spd*.3)*(f.up?1+f.up.spd*.07:1)*(dir===-f.face?.8:1)*(run?1.85:1);f.walk=dir?(f.walk||0)+(run?.27:.17)*dir*f.face:0;if(run&&f.t%7===0)puff(f.x-dir*16,GY-4,1,'#ffffffcc');
    }else{f.vx+=dir*.16;f.vx=Math.max(-7.5,Math.min(7.5,f.vx));if(n.p||n.k){n.p=n.k=0;set(f,'atk','air');sfx('swing')}}
  }else if(f.st==='block'){f.vx*=.8;f.face=o.x>=f.x?1:-1;if(n.p||n.k){const m=n.k?'lk':'lp';n.p=n.k=0;set(f,'atk',m);sfx('swing')}else if(!n.d)set(f,'idle')}
}
function strike(f,o,m,x={}){if(G.ffa&&!x.mul&&!m.sp){let n=0;for(const e of G.f)if(e!==f&&!e.dead&&Math.abs(e.z-f.z)<=BAND)n|=strike(f,e,m,{mul:1});return n}const d=(o.x-f.x)*f.face,rh=m.reach*(f.st==='atk'&&f.mv?.[0]==='w'&&wvar(f)?.r||1)*(.5+.5*f.c.h)+24;const fy=f.y+150*f.c.h*m.y,lo=o.y-6,hi=o.y+(o.st==='block'?115:180)*o.c.h;if(d>-14&&d<rh&&fy>lo-20&&fy<hi+34)return hit(f,o,{...m,y:undefined,...x});return 0}
const pullOf=t=>t<5?0:t<16?Math.min(1,(t-4)/9):t<19?0:t<30?Math.min(1,(t-18)/9):t<34?0:t<48?Math.min(1,(t-33)/11):0; // độ căng dây cung
const shoot=(f,k,p)=>{const q=twist(f,{own:f,k,z:G.ffa?(p.rain?foe(f):f).z:0,x:f.x+f.face*44,y:GY-f.y-96*f.c.h,vx:f.face*8,vy:0,g:0,r:26,dmg:14,push:8,kd:1,life:130,rot:0,s:1,...p});q.y-=YR;G.proj.push(q)};
const SPECIAL={ // trả về true khi xong
 shot(f,o,t){if(t===16){const p=f.c.prop;shoot(f,p,{boo:{vx:f.face*9,r:34,s:1.3},ball:{vx:f.face*11,spin:.3},kiss:{vx:f.face*8,s:1.4,r:36},heart:{s:1.35,r:32,vx:f.face*7},lotus:{s:1.3,spin:.12,vx:f.face*7.5},thumb:{s:1.35,r:36,vx:f.face*7},sandal:{vx:f.face*11,spin:.45,s:1.15},star:{vx:f.face*9,spin:.2,s:2.3},plane:{vx:f.face*12,s:1.3}}[p]);sfx('swing')}return t>42},
 flurry(f,o,t){if(t>6&&t<50){f.vx=f.face*2.4;if(t%7===0){const last=t===49;strike(f,o,last?{reach:68,dmg:7,push:9,kd:1,y:.7,sp:1}:{reach:66,dmg:2.9,push:2.2,stun:16,y:.62,sp:1});sfx('swing')}}return t>62},
 roll(f,o,t){if(t===16){shoot(f,f.c.prop,{y:GY-24,vx:f.face*9.5,spin:.25,s:1.1,ground:1,dmg:15});sfx('big')}return t>42},
 chi(f,o,t){if(t===20){shoot(f,f.c.prop,{s:f.c.prop==='chi'?1:2,vx:f.face*5.5,r:46,dmg:15,push:12,life:75,spin:f.c.prop==='chi'?.1:0});f.hp=Math.min(100,f.hp+6);pop('+6',f.x,GY-208*f.c.h,'#9dff8a');sfx('big')}return t>46},
 rain(f,o,t){if(t>14&&t<55&&t%6===0)shoot(f,f.c.prop,{x:o.x+(Math.random()-.5)*150,y:-20,vx:(Math.random()-.5)*2,vy:7.5,spin:.09,s:.95,r:24,dmg:5,push:3,kd:0,rain:1});return t>62},
 dash(f,o,t){if(t>9&&t<34){f.vx=f.face*(9.5+f.c.spd*.2);if(t%3===0)puff(f.x-f.face*20,GY-10,1,'#fff');if(!f.done&&strike(f,o,{reach:34,dmg:15,push:10,kd:1,lift:8,y:.55,sp:1}))f.done=1}else f.vx*=.75;return t>50},
 rise(f,o,t){if(t===6){f.vy=13;f.y=.1;f.vx=f.face*3.4}if(t>5&&t<26&&!f.done&&strike(f,o,{reach:42,dmg:16,push:6,kd:1,lift:12,y:.65,sp:1}))f.done=1;return t>28&&f.y<=0},
 // múa ba lê lộn vòng như bánh xe: vừa lăn tới vừa bắn sao điện, kết bằng một ngôi sao lớn
 wheel(f,o,t){if(t===10)sfx('spec');if(t>10&&t<58){f.vx=f.face*4.6;const i=(t-14)/9;if(i>=0&&i%1===0&&i<5){shoot(f,f.c.prop,{y:GY-f.y-(52+i*37%80)*f.c.h,x:f.x+f.face*58*f.c.h,vx:f.face*(9+i%3),spin:.32,s:.95,r:24,dmg:2.6,push:1.6,kd:0,stun:18,life:75});strike(f,o,{reach:46,dmg:2,push:3,stun:17,y:.5,sp:1});sfx('swing')}}else f.vx*=.7;if(t===64){shoot(f,f.c.prop,{y:GY-f.y-92*f.c.h,vx:f.face*10,spin:.2,s:2.2,r:42,dmg:7,push:11,lift:7,life:75});sfx('big');if(!calm&&!quiet)G.shake=7}return t>80},
 // ném bóng rổ điện: hai quả nhanh, rồi bật cao úp một quả khổng lồ xuống đầu đối thủ, sét lan dọc sàn
 hoop(f,o,t){if(t===12||t===24){shoot(f,'ebasket',{x:f.x+f.face*46,y:GY-f.y-112*f.c.h,vx:f.face*13,spin:.3,s:1.15,r:26,dmg:4,push:2,kd:0,life:70});sfx('swing')}
  if(t===36){f.face=o.x>=f.x?1:-1;f.vy=12.5;f.y=.1;f.vx=f.face*Math.min(4,Math.max(0,Math.abs(o.x-f.x)-120)/30);sfx('jump')}
  if(t===56){f.ex=o.x;const y=GY-f.y-130*f.c.h,n=Math.max(12,Math.min(26,Math.abs(o.x-f.x)/15));shoot(f,'ebasket',{x:f.x+f.face*30,y,vx:(o.x-f.x-f.face*30)/n,vy:(GY-50-y)/n,flat:1,spin:.3,s:2.3,r:44,dmg:8,push:9,kd:1,lift:9,life:n+3|0});sfx('big')}
  if(t===76){f.done=0;sfx('big');puff(f.ex,GY-20,12,'#7fe9ff');puff(f.ex,GY-30,8,'star');if(!calm&&!quiet)G.shake=11}
  if(t>=76&&t<88&&!f.done&&Math.abs(o.x-f.ex)<60+(t-76)*9&&o.y<60&&hit(f,o,{dmg:5,push:6,kd:1,lift:7,dir:o.x>=f.x?1:-1,sp:1}))f.done=1;return t>96&&f.y<=0},
 // rồng lửa bay ra trước, rồi gồng quả cầu năng lượng và phóng chưởng dài
 kame(f,o,t){if(t===14){shoot(f,'dragon',{x:f.x+f.face*50,y:GY-f.y-100*f.c.h,vx:f.face*9,s:1.5,r:40,dmg:7,push:2,kd:0,life:95,flat:1});sfx('big')}
  if(t===34||t===44||t===54)pop(['Ka...','me...','ha...'][(t-34)/10],f.x+(t-49)*4,GY-(196+(t-34)*.6)*f.c.h,'#8fe3ff');if(t===36)sfx('spec');
  if(t===66){f.face=o.x>=f.x?1:-1;pop('ME HA!',f.x+f.face*60,GY-215*f.c.h,'#ffffff');sfx('big');if(!calm&&!quiet)G.shake=14}
  if(t>=66&&t<98){f.vx=-f.face*.8;const d=(o.x-f.x)*f.face,q=(t-66)%8;if(q===0)f.done=0;if(!f.done&&d>0&&d<Math.min(640,(t-65)*60)&&o.y<120){const last=t>=90;if(hit(f,o,{dmg:last?6:2.2,push:last?13:1,kd:last?1:0,lift:last?8:0,stun:20,sp:1,x:o.x-f.face*20,y:GY-o.y-85*o.c.h}))f.done=1}}return t>112},
 // Nhóc Sóng: dựng đền thờ sau lưng, vết chém bủa quanh đối thủ 7 giây, đỡ được. (Bản có ba đợt sóng thần: luu-truoc-den-tho; chiêu kame ở ngay trên vẫn dùng được)
 den(f,o,t){f.vx=0;if(t<DEN0)f.face=o.x>=f.x?1:-1;if(t===1)f.ex=Math.max(wall()+60,Math.min(W-wall()-60,f.x-f.face*46));if(t<DEN0+DENL+4)f.inv=Math.max(f.inv,2);
  if(t===12)sfx('spec');if(t===DENU){pop('ĐỀN THỜ, MỞ!',f.x,GY-f.y-215*f.c.h,'#ffd23f')}if(t===DENU+10){sfx('big');if(!calm&&!quiet)G.shake=9}
  const T=t-DEN0;if(T===0)pop('NGÀN VẾT CHÉM!',f.x,GY-f.y-215*f.c.h,'#ffffff');if(T>=0&&T<DENL&&T%12===0)sfx('swing');
  const last=T===DENL;if(last){sfx('big');pop('CHÉM!!!',f.x,GY-f.y-215*f.c.h,'#ff6b6b');if(!calm&&!quiet)G.shake=14}
  if(!guess()&&T>=0&&(last||T<DENL&&T%DEND===4))for(const e of G.f){if(e===f||e.dead||ally(e,f)||e.hp<=0||!denIn(f,e))continue;const s=e.x>=f.x?1:-1;
    if(hit(f,e,{dmg:last?6.5:1.7,push:last?12:.1,kd:last?1:0,lift:last?9:0,stun:24,dir:s,sp:1,fin:last?1:0,mul:1,x:e.x,y:GY-e.y-90*e.c.h}))puff(e.x,GY-e.y-80*e.c.h,last?10:4,'#ffffff')}
  return T>DENL+DENX},
 // bay vút lên trời, lộn đầu xuống rồi xoay như mũi khoan lao vào đối thủ. f.ex: 0 đang lên, 1 đang lao, 2 đã chạm đất
 drill(f,o,t){if(t===1)f.ex=0;if(t===9){f.vy=15.5;f.y=.1;sfx('jump')}
  if(t>9&&t<44&&f.ex===0){f.face=o.x>=f.x?1:-1;f.vx=Math.sign(o.x-f.x)*Math.min(5,Math.abs(o.x-f.x)/16);if(G.ffa)f.z+=(o.z-f.z)*.12;if(f.vy<0)f.vy=.62}
  if(t===44&&f.ex===0){f.ex=1;f.vx=Math.max(-17,Math.min(17,(o.x-f.x)/Math.max(6,f.y/13)));f.vy=-13;sfx('big')}
  if(f.ex===1){if(f.y>0){f.vy=-13;if(t%4===0){f.done=0;sfx('swing')}if(!f.done&&Math.abs(o.x-f.x)<58&&f.y<o.y+165*o.c.h&&f.y+90>o.y&&hit(f,o,{dmg:3.4,push:.8,stun:22,dir:f.face,sp:1}))f.done=1}
   else{f.ex=2;f.pn=t;f.vx=0;f.done=0;sfx('big');puff(f.x,GY-6,14,'#e8d2a0');puff(f.x,GY-14,8,'star');if(!calm&&!quiet)G.shake=16}}
  if(f.ex===2){f.vx=0;if(t<f.pn+10&&!f.done&&Math.abs(o.x-f.x)<62+(t-f.pn)*9&&o.y<70&&hit(f,o,{dmg:9,push:10,kd:1,lift:10,dir:o.x>=f.x?1:-1,sp:1}))f.done=1;if(t>f.pn+26){f.pn=0;return true}return false}return t>160},
 // hóa kangaroo, nhún rồi nhảy vọt lên, đá liên hoàn tám cú giữa bão tuyết, cú cuối đạp hai chân rồi lộn về
 roo(f,o,t){if(t===1)f.ex=0;if(t===10){sfx('spec');puff(f.x,GY-f.y-70*f.c.h,16,'#ffffff');puff(f.x,GY-f.y-110*f.c.h,10,'#dcefff')}
  if(t===24){f.vy=15.5;f.y=.1;sfx('jump');puff(f.x,GY-6,12,'#ffffff')}
  const near=v=>{f.face=o.x>=f.x?1:-1;const dx=o.x-f.face*74*f.c.h-f.x;f.vx=Math.max(-v,Math.min(v,dx/9));if(G.ffa)f.z+=(o.z-f.z)*.12};
  if(t>24&&t<46){near(10);if(f.vy<0&&f.y<150)f.vy=.62}
  if(t===46){f.ex=1;sfx('big')}
  if(f.ex===1){near(13);f.vy=f.y>62?-Math.min(14,(f.y-58)/4):.62;if(t%6===2){f.done=0;sfx('swing')}if(!f.done&&t%6>1&&Math.abs(o.x-f.x)<112&&Math.abs(o.y-f.y)<150&&hit(f,o,{dmg:1.8,push:.6,stun:22,dir:f.face,sp:1})){f.done=1;puff(o.x-f.face*14,GY-o.y-105*o.c.h,4,'#ffffff')}
   if(t===86){f.ex=2;f.done=0;f.vx=f.face*6;f.vy=.62}}
  if(f.ex===2){if(t<96&&!f.done&&Math.abs(o.x-f.x)<135&&Math.abs(o.y-f.y)<160&&hit(f,o,{dmg:8,push:13,kd:1,lift:10,dir:f.face,sp:1})){f.done=1;puff(o.x,GY-90,18,'#ffffff');puff(o.x,GY-110,8,'star')}
   if(t===88){sfx('big');if(!calm&&!quiet)G.shake=14}if(t===96){f.vx=-f.face*4.5;f.vy=7}return t>100&&f.y<=0}return t>190},
 // bão nước miếng. Biến thể chẵn: há mồm phun thẳng lia lịa rồi một bãi to; biến thể lẻ: phun lên trời, mưa ầm ầm và nước dâng bọc quanh đối thủ rồi vỡ òa
 spit(f,o,t){const rainy=f.sv%2;if(t===1){f.ex=o.x;sfx('swing')}if(t<14||rainy&&t<40)f.face=o.x>=f.x?1:-1;
  if(!rainy){if(t===14)pop('PHÌ PHÌ PHÌ!',f.x+f.face*60,GY-232*f.c.h,'#8fe3ff');if(t>=14&&t<72&&t%5===0)sfx('swing');if(t>=14&&t<72){f.vx=-f.face*.7;const d=(o.x-f.x)*f.face;if((t-14)%7===0)f.done=0;if(!f.done&&d>0&&d<Math.min(470,(t-12)*24)&&o.y<120&&hit(f,o,{dmg:1.9,push:1.6,stun:22,dir:f.face,sp:1,x:o.x-f.face*16,y:GY-o.y-120*o.c.h})){f.done=1;puff(o.x-f.face*14,GY-o.y-125*o.c.h,5,'#bfefff')}}
   if(t===78){shoot(f,'spit',{x:f.x+f.face*52*f.c.h,y:GY-f.y-128*f.c.h,vx:f.face*13,s:2.5,r:42,dmg:7,push:12,kd:1,lift:8,life:60,flat:1});sfx('big');if(!calm&&!quiet)G.shake=8}return t>98}
  if(t===12){pop('MƯA NƯỚC MIẾNG!',f.x,GY-245*f.c.h,'#8fe3ff');sfx('spec')}if(t<40){f.ex=o.x;if(G.ffa)f.z+=(o.z-f.z)*.12}
  if(t>=40&&t<104){if(t%8===0){f.done=0;sfx('swing');puff(f.ex+((t*37)%120-60),GY-4,3,'#bfefff')}if(!f.done&&near(f,o,f.ex,92,150)&&hit(f,o,{dmg:1.9,push:.4,stun:26,dir:o.x>=f.ex?-1:1,sp:1,x:o.x,y:GY-o.y-150*o.c.h}))f.done=1}
  if(t===106){f.done=0;sfx('big');puff(f.ex,GY-80,16,'#bfefff');puff(f.ex,GY-30,14,'#6fd0ff');if(!calm&&!quiet)G.shake=14}if(t>=106&&t<112&&!f.done&&near(f,o,f.ex,110,160)&&hit(f,o,{dmg:8,push:9,kd:1,lift:10,dir:o.x>=f.x?1:-1,sp:1}))f.done=1;return t>124},
 // Công Chúa Kẹo. Biến thể chẵn: bắn kẹo lia lịa rồi cây kẹo mút khổng lồ bổ xuống; biến thể lẻ: mưa bánh kẹo rồi chiếc bánh kem ba tầng rơi trúng đầu
 candy(f,o,t){const wet=f.sv%2,K=['candy','donut','cookie'];if(t===1){f.ex=o.x;sfx('swing')}const rv=rivals(f,o);if(t<16||t>66&&t<92||rv&&t<104)f.face=o.x>=f.x?1:-1;
  if(t===12){pop(wet?'MƯA BÁNH KẸO!':'KẸO NGỌT ĐÂY!',f.x,GY-f.y-245*f.c.h,'#ff8fd0');sfx('spec')}
  if(!wet){if(t>=16&&t<=61&&t%5===1){const i=(t-16)/5|0;shoot(f,K[i%3],{y:GY-f.y-(58+(i*43)%84)*f.c.h,vx:f.face*(11+i%3*1.5),spin:.3,s:1.15,r:26,dmg:2.3,push:1.5,kd:0,stun:22,life:70});f.vx=-f.face*.6;sfx('swing')}}
  else if(t<66){if(t<24||rv)f.ex=o.x;if(G.ffa&&(t<24||rv))f.z+=(o.z-f.z)*.12;if(t>=24&&t%7===0){f.done=0;sfx('swing');puff(f.ex+((t*37)%120-60),GY-6,3,['#ff8fd0','#ffd23f','#8fe3ff'][t%3])}if(t>=24&&!f.done&&near(f,o,f.ex,100,170)&&hit(f,o,{dmg:2.7,push:.4,stun:26,dir:o.x>=f.ex?-1:1,sp:1,x:o.x,y:GY-o.y-150*o.c.h}))f.done=1}
  if(t>66&&t<(rv?105:92)){f.ex=o.x;if(G.ffa)f.z+=(o.z-f.z)*.12}
  if(t===74)pop(wet?'BÁNH KEM KHỔNG LỒ!':'KẸO MÚT KHỔNG LỒ!',f.x,GY-f.y-245*f.c.h,'#ffd23f');
  if(t===106){f.done=0;sfx('big');puff(f.ex,GY-70,18,'#ffffff');puff(f.ex,GY-90,14,'#ff8fd0');puff(f.ex,GY-60,10,'star');if(!calm&&!quiet)G.shake=16}
  if(t>=106&&t<113&&!f.done&&near(f,o,f.ex,118,170)&&hit(f,o,{dmg:14,push:1,stun:46,dir:o.x>=f.x?1:-1,sp:1}))f.done=1;
  // nối tiếp: "con gái rượu" rút chai sau lưng, bay lên gõ tám cái vào mặt rồi bồi một cú thật mạnh
  const fly=v=>{f.face=o.x>=f.x?1:-1;const dx=o.x-f.face*66*f.c.h-f.x;f.vx=Math.max(-v,Math.min(v,dx/8));if(G.ffa)f.z+=(o.z-f.z)*.14};
  if(t===122){f.ex=o.x;f.vy=11;f.y=.1;sfx('jump');pop('CON GÁI RƯỢU ĐÂY!',f.x,GY-f.y-245*f.c.h,'#7dffae')}
  if(t>122&&t<200){fly(15);const lo=rv?14:52;f.vy=f.y>lo+6?-Math.min(9,(f.y-lo)/4):Math.max(f.vy,.62)}
  if(t>=136&&t<188){const q=(t-136)%6;if(q===0){f.done=0;sfx('swing')}if(!f.done&&q>1&&Math.abs(o.x-f.x)<112*Math.max(1,f.c.h)&&Math.abs(o.y-f.y)<150&&hit(f,o,{dmg:1.9,push:.4,stun:26,dir:f.face,sp:1,x:o.x-f.face*10,y:GY-o.y-150*o.c.h})){f.done=1;pop(['CỐC!','BONG!','KENG!'][(t/6|0)%3],o.x+((t*13)%50-25),GY-o.y-(190+(t*7)%40)*o.c.h,'#ffd23f')}}
  if(t===198){f.done=0;sfx('big')}if(t>=198&&t<208&&!f.done&&Math.abs(o.x-f.x)<125*Math.max(1,f.c.h)&&Math.abs(o.y-f.y)<160&&hit(f,o,{dmg:9,push:10,kd:1,lift:10,dir:f.face,sp:1,fin:1})){f.done=1;puff(o.x,GY-o.y-150*o.c.h,14,'star');puff(o.x,GY-o.y-140*o.c.h,10,'#ff8fd0');if(!calm&&!quiet)G.shake=14}
  if(t===206){f.vx=-f.face*3;f.vy=5}return t>212&&f.y<=0},
 // vai q, chiêu tự hại mình: cáu kỉnh quát to, miệng phồng thành khổng lồ rồi bay lên như bóng bay, nổ tung, chính vai q mất máu. Đối thủ không sao cả
 mom(f,o,t){f.vx*=.6;const S=[['Này này!','ĐỨNG LẠI ĐÓ!','CÓ NGHE KHÔNG HẢ!'],['Ơ kìa!','AI CHO ĐÁNH!','TRÁNH RA NGAY!']][f.sv%2];
  if(t===1)f.ex=f.x;const w=[12,28,44].indexOf(t);if(w>=0){pop(S[w],f.x+f.face*(50+w*14),GY-f.y-(175+w*34)*f.c.h,['#ffd23f','#ff9a3d','#ff4b3e'][w]);sfx(w===2?'big':'bell');if(!calm&&!quiet)G.shake=2+w}
  if(t===64)sfx('spec');if(t===78)pop('Ơ... ƠƠƠ?',f.x,GY-f.y-60*f.c.h,'#8fe3ff');if(t>80&&t<124&&t%14===0)sfx('swing');
  if(t===126){sfx('big');pop('BÙMMM!',f.x,GY-400,'#ff4b3e');puff(f.x,GY-335,18,'#ff5f7a');puff(f.x,GY-335,14,'#ffffff');puff(f.x,GY-335,12,'star');if(!calm&&!quiet)G.shake=12}
  if(t===130){if(!guess()&&G.phase==='fight'){const n=Math.min(15*(f.c.boss?BOSSD:1),Math.max(0,f.hp-1));f.hp-=n;if(n>=1)pop('-'+Math.round(n)+' TỰ HẠI MÌNH!',f.x,GY-f.y-215*f.c.h,'#ff9fd0')}f.flash=8;f.et=0;set(f,'down');f.y=Math.max(f.y,.1);f.vy=7;f.vx=-f.face*4;sfx('hit')}return false},
 // súng nước: xịt 6 tia, tia cuối đẩy lùi thật xa
 water(f,o,t){if(t>=16&&t<=46&&t%6===4){const last=t===46;shoot(f,'water',{x:f.x+f.face*104*f.c.h,y:GY-f.y-98*f.c.h,vx:f.face*12,s:last?1.5:1,r:last?26:20,dmg:last?6:2.6,push:last?14:3.5,stun:18,kd:last?1:0,life:48,flat:1});f.vx=-f.face*1.6;sfx('swing')}return t>62},
 // kiếm samurai: ba thanh (hai tay và một thanh bay), chém hai nhát rồi phóng tia sét tầm xa. Gắn bằng k:'katana'
 katana(f,o,t){if(t>8&&t<16||t>24&&t<30)f.vx=f.face*4;if(t===16||t===30){strike(f,o,{reach:104,dmg:4,push:3,stun:26,y:.6,sp:1});sfx('swing')}if(t===46){f.done=0;sfx('big');if(!calm&&!quiet)G.shake=8}if(t>=46&&t<60){const d=(o.x-f.x)*f.face;if(!f.done&&d>0&&d<580&&o.y<95&&hit(f,o,{dmg:9,push:11,kd:1,lift:7,sp:1,x:o.x-f.face*20,y:GY-o.y-90*o.c.h}))f.done=1}return t>72},
 // bóng bãi biển khổng lồ nảy trên sàn
 bounce(f,o,t){if(t===16){shoot(f,f.c.prop,{y:GY-60*f.c.h,vx:f.face*7.5,vy:-6,g:.55,bn:1,spin:.14,s:1.7,r:42,dmg:14,push:11,lift:9,life:110});sfx('big')}return t>44},
 // ném liên tiếp số và sách, cuốn cuối to nhất
 // cung ánh sáng: hai mũi tên nhỏ rồi một mũi lớn, đầu tên là ngôi sao tròn, trúng thì vỡ thành hạt sáng
 archery(f,o,t){if(t===16||t===30||t===48){const L=t===48;shoot(f,'arrow',{vx:f.face*(L?13:12),s:L?1.7:1,r:L?34:22,dmg:L?7.5:3.6,push:L?12:3,kd:L?1:0,stun:20,life:70,y:GY-f.y-104*f.c.h});sfx(L?'big':'swing')}return t>64},
 // bà rải bao lì xì bay như bão rồi tung một bao khổng lồ
 lixi(f,o,t){if(t>=12&&t<=47&&t%5===2){const i=(t-12)/5|0;shoot(f,'lixi',{y:GY-(48+(i*43)%78)*f.c.h,vx:f.face*(8.5+i%3),spin:.16,s:.95,r:22,dmg:2.2,push:2,kd:0,stun:15,life:75});sfx('swing')}if(t===58){shoot(f,'lixi',{y:GY-90*f.c.h,vx:f.face*9,spin:.06,s:2.3,r:42,dmg:9,push:11,life:75});sfx('big')}return t>74},
 // đồng hồ báo thức khổng lồ reo ba hồi, mỗi hồi một vòng sóng lan ra hai phía
 clock(f,o,t){const n=t<16?-1:t<30?0:t<44?1:2,q=t-16-n*14;if(n>=0&&n<3&&q<15){if(q===0){f.done=0;sfx(n===2?'big':'bell');pop('RENG!',f.x+[-95,105,-100][n],GY-[165,185,130][n]*f.c.h,'#8fd0ff')}if(!f.done&&Math.abs(o.x-f.x)<45+q*17&&o.y<130&&hit(f,o,{dmg:n===2?8:4,push:n===2?11:2.5,kd:n===2?1:0,lift:n===2?7:0,stun:22,dir:o.x>=f.x?1:-1,sp:1}))f.done=1}return t>68},
 books(f,o,t){if(t>=14&&t<=49&&t%7===0){const i=t/7-2,last=i===5,bk=i%2===1;shoot(f,bk?'book':'n'+[3,0,7,0,9][i],{y:GY-(60+(i*37)%70)*f.c.h,vx:f.face*(last?8.5:10),s:last?1.9:bk?1:1.05,r:last?40:24,dmg:last?7:2.4,push:last?12:3,stun:18,kd:last?1:0,spin:bk?.12:.05,life:75});sfx(last?'big':'swing')}return t>64},
 // cú: vỗ cánh bay lên rồi bổ nhào xuống
 swoop(f,o,t){if(t===6){f.vy=12.5;f.y=.1;f.vx=f.face*1.5;sfx('jump')}if(t===22){f.face=o.x>=f.x?1:-1;f.vx=f.face*14;f.vy=-3;sfx('swing')}if(t>22&&f.y>0){if(!quiet&&t%4===0)puff(f.x-f.face*24,GY-f.y-60,1,'#f6e3c1');if(!f.done&&strike(f,o,{reach:44,dmg:15,push:9,kd:1,lift:8,y:.4,sp:1}))f.done=1}return t>26&&f.y<=0},
 stomp(f,o,t){if(t===5){f.vy=8;f.y=.1}if(t>8&&f.y<=0&&!f.done){f.done=t;if(!calm&&!quiet)G.shake=16;sfx('big');for(const s of[1,-1])shoot(f,'quake',{x:f.x+s*36,y:GY-4,vx:s*8.5,r:30,ground:1,life:60,s:1.25,lift:10})}return f.done&&t>f.done+20},
 spin(f,o,t){if(t>8&&t<46){f.vx=f.face*4.2;if(t%9===0){const last=t===45;if(Math.abs(o.x-f.x)<78&&o.y<110)hit(f,o,{dmg:last?6:4,push:last?9:3.4,kd:last,stun:16,dir:o.x>=f.x?1:-1,sp:1});sfx('swing')}}else f.vx*=.7;return t>58},
 beam(f,o,t){if(t>=18&&t<40){if(t===18)sfx('big');const d=(o.x-f.x)*f.face;if(!f.done&&d>0&&d<430&&o.y<95&&hit(f,o,{dmg:16,push:10,kd:1,sp:1}))f.done=1}return t>54}
};
function body(f,o){
  f.t++;if(f.inv>0)f.inv--;if(f.flash>0)f.flash--;const grav=STAGES[G.stage].grav?.42:.62;
  if(f.st==='atk'){const m=MV[f.mv];if(f.y<=0&&f.mv!=='air')f.vx*=.7;if(f.t>m.s&&f.t<=m.s+m.a&&!f.done&&strike(f,o,m))f.done=1;
    const by=m.by||'p';if(f.done&&m.nx&&f.in[by]&&f.t>m.s+m.a){f.vx=f.face*5.5;swing(f,by)}else if(f.t>m.s+m.a+m.r)set(f,'idle')}
  else if(f.st==='sp'){if(special(f,o))set(f,'idle')}
  else if(f.st==='draw'){f.vx=0;if(f.t===7){f.arm=f.arm?0:1;f.wn=0;sfx('jump');puff(f.x+f.face*40,GY-110*f.c.h,5,wcol(f))}if(f.t>13)set(f,'idle')}
  else if(f.st==='hurt'){f.vx*=.86;if(f.t>f.stun){set(f,'idle');f.combo=0}}
  else if(f.st==='frozen'){f.vx=0;if(f.t>75){set(f,'idle');f.combo=0}}
  else if(f.st==='grow'){f.vx=0;if(f.t>30){f.c.h=lerp(f.c.h,1.3*(f.q||1),.09);f.hp=Math.max(f.hp,Math.min(52,f.hp+.15))}if(f.t>85)set(f,'idle')}
  else if(f.st==='flee')flee(f);else if(f.st==='climb')climbing(f);
  else if(f.st==='dizzy'){f.vx*=.8;if(f.t>95)set(f,'idle')}
  else if(f.st==='down'){if(f.y<=0&&f.t>3){f.vx*=.8;f.lie=(f.lie||0)+1;if(f.lie===1)puff(f.x,GY-6,5,'#fff');if(f.lie>34&&f.hp>0){f.lie=0;set(f,'idle');f.inv=28}}else f.lie=0}
  else if(f.st==='throw'){if(toss(f,o))set(f,'idle')}
  else if(f.st==='held'){f.vx=f.vy=0;if(o.st!=='throw'){f.y=0;set(f,'idle')}}
  else if(f.st==='fly'){if(f.y<=0&&f.t>3){if(f.done){set(f,'down');f.lie=0}else{f.done=1;f.y=.1;f.vy=5.5;f.vx*=.55;slam(o,f,15);pop('BỊCH!',f.x,GY-70,'#ff6b3d');puff(f.x,GY-8,12,'star');puff(f.x,GY-6,8,'#fff');sfx('big');if(!calm&&!quiet)G.shake=11;if(f.hp<=0&&G.phase==='fight')finish()}}}
  else if(f.st==='bub'){if(f.y<=0&&f.t>3){if(++f.done>3){set(f,'idle');f.inv=20}else{f.y=.1;f.vy=7-f.done*1.5;f.vx*=.72;sfx('jump');puff(f.x,GY-6,5,'#ffe9f2')}}}
  if(f.st!=='held'&&f.st!=='ride'&&f.st!=='climb'&&(f.y>0||f.vy>0)){f.vy-=grav;f.y+=f.vy;if(f.y<=0){f.y=0;f.vy=0;if(f.st==='atk'&&f.mv==='air')set(f,'idle');puff(f.x,GY-2,2,'#fff')}}
  if(f.c.boss&&!f.grown&&f.hp>0&&f.hp<45&&f.st==='idle'&&f.y<=0&&G.phase==='fight'){f.grown=1;set(f,'grow');pop('Hóa khổng lồ!',f.x,GY-190,'#ffd23f');sfx('spec')}
  f.x+=f.vx;f.guard=Math.min(100,f.guard+.12);if(f.up&&f.hp>0&&G.phase==='fight')f.hp=Math.min(100,f.hp+f.up.reg*.0022);if(G.phase==='fight')gain(f,f.c.boss?.1:.045);f.gh=f.gh>f.hp?Math.max(f.hp,f.gh-.6):f.hp;
}
function think(f,o){
  if(dodge(f))return;
  const D=G.D,n=f.in,d=Math.abs(o.x-f.x),dir=o.x>f.x?1:-1;
  const danger=(o.st==='atk'&&d<(o.arm?190:135))||(o.st==='sp'&&(d<230||o.et&&Math.abs(o.ex-f.x)<140))||G.proj.some(p=>p.own!==f&&Math.abs(p.x-f.x)<130);
  if(o.st==='sp'&&(o.t===1||o.et===3||o.et===40||o.et===98))f.sawD=0;
  if(danger&&!f.sawD){f.sawD=1;if(Math.random()<D.b){const j=G.proj.some(p=>p.own!==f&&p.ground&&Math.abs(p.x-f.x)<130)&&Math.random()<.7;n.l=n.r=0;if(j)n.u=8;else n.d=1;f.aiT=20;return}}
  if(!danger)f.sawD=0;
  if(--f.aiT>0)return;f.aiT=D.d*(.7+Math.random()*.6);n.l=n.r=n.d=n.n=0;const r=Math.random(),go=s=>n[s>0?'r':'l']=1;
  if(o.st==='down'||o.st==='fly'){if(r<.6)go(-dir);return}
  if(!f.arm&&f.mt<30&&d>110&&Math.random()<.05+D.a*.12){f.wk=Math.random()*4|0;n.w=8;return}
  if(f.arm&&d>150&&Math.random()<.07){n.w=8;return}
  const rch=f.arm?MV['w'+f.wk+(f.wn||0)].reach*(.5+.5*f.c.h)+8:120;
  if(d<NEAR&&f.mt>=50&&r<D.a*.22){n.g=8;return}
  if(f.mt>=50&&r<D.a*.5&&(['candy','spit','roo','books','lixi','archery','wheel','hoop','kame','den','drill','water','katana','bounce','shot','roll','chi','beam','rain','stomp'].includes(f.c.k)?d>130&&d<430:d<170)){n.s=8;return}
  if(d>rch){if(Math.random()<.35+D.a*.6){go(dir);if(d>260&&Math.random()<D.a)n.n=1;if(Math.random()<.1)n.u=8}return}
  if(Math.random()<D.a){if(r<.55){n.p=8;f.aiT=Math.min(f.aiT,9)}else if(r<.9)n.k=8;else{n.u=8;go(dir);f.jk=1}}
  else if(r<.35)go(-dir);else if(r<.35+D.b*.3)n.d=1}
function step(){
  tick++;if(G.stop>0){G.stop--;return}if(G.slow>0){G.slow--;if(tick%3)return}if(G.ffa){G.stop=Math.min(G.stop,1);return stepF()}
  G.pt++;const[a,b]=G.f;
  if(G.phase==='intro'&&G.pt===62&&!quiet){G.phase='fight';say('Đánh!',700)}
  if(G.phase==='fight'){for(const f of G.f){const o=G.f[1-f.side];onFloor(f,()=>{if(f.cpu){think(f,o);if(f.jk&&f.y>60){f.in.k=8;f.jk=0}}control(f,o)})}if(--G.time<=0&&!quiet&&!NET)finish()}
  else for(const f of G.f)if(f.st==='idle'||f.st==='block'){f.vx=0;if(f.st==='block')set(f,'idle')}
  if(G.phase==='show')ending();rival();fishRun();
  onFloor(a,()=>body(a,b));onFloor(b,()=>body(b,a));
  const dx=b.x-a.x,min=46;if(Math.abs(dx)<min&&Math.abs(tot(a)-tot(b))<100&&G.phase!=='show'&&!['down','held','throw','fly','flee'].some(s=>a.st===s||b.st===s)){const p=(min-Math.abs(dx))/2*(dx>=0?1:-1);a.x-=p;b.x+=p}
  if(G.phase!=='show')for(const f of G.f){const o=G.f[1-f.side];f.x=Math.max(wall(),Math.min(W-wall(),f.x));}
  for(const f of G.f)deck(f);
  for(const p of G.proj)flyP(p,[G.f[1-p.own.side]]);
  G.proj=G.proj.filter(p=>p.life>0&&p.x>-60&&p.x<W+60);
  if(G.phase==='ko'&&G.pt>150&&!quiet){const w=G.f.find(f=>f.wins>=2);if(G.demo)demo();else if(champ()&&!quiet)showOff();else if(w)end();else round()}
}
// một nhịp bay của đạn, os là những người có thể trúng
function flyP(p,os){p.life--;p.vy+=p.g;p.x+=p.vx;p.y+=p.vy+(p.wv?Math.cos(p.life*.28)*5:0);const fl=floorAt(p.x,p.z);if(p.bn&&p.vy>0&&p.y>GY-40-fl){p.y=GY-40-fl;p.vy=-9;puff(p.x,GY-4,3,'#fff');sfx('jump')}p.rot+=(p.spin||0)*Math.sign(p.vx||1);for(const o of os){const low=o.st==='block',cy=GY-tot(o)-(low?56:88)*o.c.h;
    if(Math.abs(p.x-o.x)<p.r+20&&Math.abs(p.y-cy)<p.r+(low?54:82)*o.c.h-(p.ground?14:0)&&(YR=o.b||0,1)&&hit(p.own,o,{dmg:p.dmg,push:p.push,kd:p.kd,lift:p.lift,stun:14,x:p.x,y:p.y+(o.b||0),dir:p.rain?(p.own.x<o.x?1:-1):Math.sign(p.vx),sp:1,pz:1})){YR=0;p.life=0;if(p.k==='water')puff(p.x,p.y,9,'#6fd0ff');if(p.k==='lixi'){puff(p.x,p.y,p.s>2?12:4,'#ffd45e');if(p.s>2)pop('+1 TUỔI!',o.x,GY-o.y-205*o.c.h,'#ffd45e')}if(p.k==='kiss'){pop('QUAY CUỒNG!',o.x,GY-o.y-205*o.c.h,'#ff8fb4');puff(p.x,p.y,9,'star');puff(p.x,p.y,9,'#c2264e')}if(p.k==='arrow'){puff(p.x,p.y,p.s>1?14:8,'#ffe58a');puff(p.x,p.y,5,'#8ff0e0')}YR=0;break}YR=0}
    if(p.rain&&p.y>GY-6-floorAt(p.x,p.z)){p.life=0;puff(p.x,GY-6,2,'#fff')}}
// ---------- Công Chúa Kẹo gặp đối thủ truyền kiếp Nhóc Sóng ----------
// Lúc Công Chúa Kẹo tung chiêu nhắm vào Nhóc Sóng: Công Chúa Kẹo hoá khổng lồ, Nhóc Sóng thu nhỏ một nửa, vừa khóc vừa chạy vòng quanh; đòn chiêu mạnh gấp đôi, chiêu của Nhóc Sóng đánh Công Chúa Kẹo cũng vậy (xem hit)
const rivals=(a,b)=>!!a&&!!b&&a.c.id==='keongot'&&b.c.id==='nhocsong',riv=f=>f.st==='sp'&&!f.c.boss&&!f.dead&&rivals(f,foe(f))&&!foe(f).dead;
const chased=f=>f.c.id==='nhocsong'&&!f.c.boss?G.f.find(e=>e!==f&&foe(e)===f&&riv(e)):null;
function rival(){if(G.phase!=='fight'&&G.phase!=='ko')return;for(const f of G.f){const L=f.c.id==='keongot';if(f.c.boss||!L&&f.c.id!=='nhocsong')continue;const by=L?null:chased(f),on=L?riv(f):!!by,H=CHARS[f.i].h*(f.q||1)*(on?L?1.75:.5:1);
  if(Math.abs(f.c.h-H)>.004)f.c.h+=(H-f.c.h)*.11;else f.c.h=H;if(G.ffa)setZ(f.z);
  if(L&&on&&!f.et&&f.t===2){pop('CÔNG CHÚA KHỔNG LỒ!',f.x,GY-f.y-330,'#ff8fd0');sfx('big');puff(f.x,GY-f.y-110,16,'star')}
  if(on&&!L&&G.phase==='fight'&&f.hp>0&&f.y<=0&&['idle','atk','block','draw','hurt','dizzy','frozen'].includes(f.st)){set(f,'flee');f.done=f.x>=by.x?1:-1}
  if(f.st==='flee'&&(!on||G.phase!=='fight')){set(f,'idle');f.combo=0}
  if(L&&soaked(f)&&f.hp>0&&tick%44===6)pop(['HUHUHU!','SỢ QUÁ ĐI MẤT!','OAAA!','MÁCH BỐ ƠI!'][(tick/44|0)%4],f.x,GY-f.y-(150+tick%30)*f.c.h,'#8fdcff');
  if(f.st==='flee'&&f.t%46===6)pop(['HUHUHU!','CHỊ ƠI THA EM!','OAAA!','MẸ ƠIIII!'][(f.t/46|0)%4],f.x,GY-f.y-150,'#8fdcff')}}
function flee(f){const o=chased(f);if(!o)return;if(o.et>0){f.vx*=.7;if(G.ffa)f.vz*=.7;return}const bot=o.c.k==='candy'&&o.t>118,v=bot?3.4:6.4;
  if(G.ffa){const a=f.t*.075,g=(d,m)=>Math.max(-m,Math.min(m,d));f.vx=g((o.x+Math.cos(a)*(bot?70:150)-f.x)*.2,v+1);f.vz=g((Math.max(8,Math.min(ZM-8,o.z+Math.sin(a)*(bot?10:46)))-f.z)*.2,3.2);f.done=f.vx>=0?1:-1}
  else{const[lo,hi]=bounds(f);if((f.x-o.x)*f.done>(bot?70:200)||f.x<lo&&f.done<0||f.x>hi&&f.done>0)f.done=-f.done;f.vx=f.done*v}
  f.face=f.done;f.walk=(f.walk||0)+.34}
// Màn kết riêng khi Công Chúa Kẹo thắng Nhóc Sóng, tất cả tính từ G.pt: Nhóc Sóng xin tha, cõng Công Chúa Kẹo đi một vòng, chạy đi mua bánh kẹo rồi về mời Công Chúa Kẹo ăn
const idol=()=>{const w=champ();return!!w&&rivals(w,G.f[1-w.side])};
const LAP=[[250,60],[285,60],[375,-290],[525,290],[610,-20],[640,-20]],IDEND=1040;
function idolShow(w,l){const p=G.pt,s=w.face0??=w.face,to=(f,st)=>{if(f.st!==st)set(f,st)},at=(f,x,v)=>{const d=480+s*x-f.x;f.x=480+s*x;f.vx=0;f.walk=(f.walk||0)+Math.abs(d)*.062;if(v&&Math.abs(d)>.2)f.face=Math.sign(d)};
  if(p<250){const tx=-54;if(p>24&&w.st==='idle'&&w.y<=0){const d=480+s*tx-w.x;if(Math.abs(d)>3){w.vx=Math.sign(d)*Math.min(2.7,Math.abs(d));w.walk=(w.walk||0)+.17}else w.vx=0}return}
  if(p<640){let i=0;while(i<LAP.length-2&&p>=LAP[i+1][0])i++;const[a,x0]=LAP[i],[b,x1]=LAP[i+1],q=(p-a)/(b-a),x=lerp(x0,x1,q);to(l,'cong');at(l,x,1);if(p<285)l.face=s;
    to(w,'ride');const u=Math.min(1,Math.max(0,(p-252)/30)),off=l.face*-27;w.vx=w.vy=0;w.x=lerp(480-s*54,l.x+off,u);w.y=52*u+Math.sin(u*Math.PI)*70+(u>=1?Math.abs(Math.sin(l.walk*1.6))*5:0);w.face=l.face;if(p===282)sfx('jump');if(p%30===0&&p>290)puff(w.x,GY-250,2,['#ff8fd0','#ffd23f'][p/30%2]);return}
  // xuống lưng, Nhóc Sóng chạy đi mua quà
  if(p<800){to(w,'idle');w.y=0;w.vy=w.vx=0;w.x=480-s*60;w.face=s;to(l,'mua');at(l,p<720?lerp(-20,620,Math.min(1,(p-640)/62)):lerp(620,62,Math.min(1,(p-734)/60)),1);if(p>=794)l.face=-s;if(p===642||p===736)sfx('jump');return}
  at(l,62);l.face=-s;to(l,'dua');w.x=480-s*60;w.face=s;w.vx=0;to(w,p>868?'an':'idle');if(p>880&&p%26===0){sfx('block');puff(w.x+s*24,GY-140,3,['#ff8fd0','#ffd23f','#8fe3ff'][p%3])}}
const TALK=[[34,138,1,'Cầu xin chị tha cho em!'],[146,246,1,'Em hâm mộ chị nhất thế giới!'],[254,370,1,'Lên lưng em cõng chị nè!'],[400,560,0,'Đi một vòng nào!'],[642,700,1,'Em đi mua bánh kẹo cho chị!'],[804,880,1,'Mời chị ăn ạ!'],[894,1200,0,'Măm măm, ngon quá!']];
const talk=f=>{if(G.phase!=='show')return'';if(drown()){const p=G.pt;if(champ()!==f)return p>145&&p<290?'Em xin tha, em thua rồi!':'';return p>300?'Đồ gà mờ!':''}if(idol()){const w=champ()===f?0:1;return TALK.find(q=>q[2]===w&&G.pt>=q[0]&&G.pt<q[1])?.[3]||''}return comfort(f)?'Cố lên, cố lên!':''};
// bánh kẹo Nhóc Sóng mua về và cây kẹo Công Chúa Kẹo đang ăn
function giftFx(f,S,I){const h=f.c.h,s=f.face,t=f.t;
  if(f.st==='an'){I('lolly',f.x+s*(40+Math.sin(t*.24)*7)*h,f.y+132*h,26,.8,-s*.5);I('donut',f.x+s*46*h,f.y+72*h,24,1,.2);for(let i=0;i<5;i++){const u=(t*.012+i*.2)%1;I('heart',f.x+Math.sin(i*2.6+u*5)*56,f.y+(130+u*110)*h,-10,.75*(1-u*.7),Math.sin(i+t*.05)*.3)}}
  else if(f.st==='dua'){I('cake',f.x+s*56*h,f.y+104*h,20,.55,0);if(G.pt<868)I('lolly',f.x+s*66*h,f.y+150*h,20,.8,-s*.25);I('candy',f.x+s*20,f.y+10,34,.8,.3);I('cookie',f.x-s*34,f.y+12,30,.9,.5)}
  else if(f.st==='mua'&&G.pt>=720){I('lolly',f.x+s*44*h,f.y+150*h,20,.8,s*.25);I('cake',f.x+s*50*h,f.y+104*h,20,.55,0);I('donut',f.x-s*30*h,f.y+(120+Math.abs(Math.sin(t*.4))*14)*h,-14,.9,t*.1)}}
// ---------- Màn kết: người thua quỳ khóc, người thắng ra xoa đầu, khán giả chạy ra vỗ tay ----------
// Mọi thứ tính từ G.pt nên hai máy đấu qua mạng thấy giống nhau.
const champ=()=>{if(G.ffa)return null;const w=G.f.filter(f=>f.wins>=2);return!G.demo&&w.length===1&&w[0].wins>G.f[1-w[0].side].wins?w[0]:null};
const cheering=()=>(G.phase==='show'||G.phase==='end')&&!!champ();
function showOff(){const w=champ(),l=G.f[1-w.side],s=l.side?1:-1;G.phase='show';G.pt=0;G.proj=[];G.slow=G.stop=0;$('say').textContent='';
  for(const f of G.f)f.c.h=f.c.boss&&f.grown?f.c.h:CHARS[f.i].h;w.face0=undefined;
  for(const f of G.f)Object.assign(f,{y:0,vx:0,vy:0,rot:0,flash:0,inv:0,run:0,in:newIn()});
  l.x=480+s*(l.c.soft?32:60);l.face=-s;set(l,l.c.soft?'sit':'kneel');w.x=480-s*210;w.face=s;set(w,'idle');if(drown())set(l,'im');w.walk=0;window.View?.front?.()}
function ending(){const w=champ();if(!w)return;const l=G.f[1-w.side],tx=l.x-w.face*(l.st==='kneel'?114:l.st==='im'?(D3?70:96):62);
  const ido=idol();if(ido)idolShow(w,l);
  else if(w.st==='idle'){const d=tx-w.x;if(Math.abs(d)<4||G.pt>200){w.vx=0;w.x=tx;set(w,'pat')}else if(G.pt>24){w.vx=Math.sign(d)*Math.min(2.7,Math.abs(d));w.walk=(w.walk||0)+.17*Math.sign(d)*w.face}}
  if(l.st==='kneel'&&l.t%44===30){puff(l.x+l.face*50,GY-4,4,'#ffffffcc');sfx('block')}
  if(quiet)return;let go=G.pt>(ido?IDEND:520);for(const f of G.f)for(const k of['p','k','s','g']){if(f.in[k]&&G.pt>45)go=true;f.in[k]=0}
  if(go&&ido){G.pt=Math.max(G.pt,900);idolShow(w,l);end()}
  else if(go){if(w.st!=='pat'){w.vx=0;w.x=tx;set(w,'pat')}G.pt=Math.max(G.pt,240);end()}}
// sáu khán giả là các võ sĩ khác, mỗi bên ba người
function crowd(){const used=G.f.map(f=>f.i),out=[];let n=G.f[0].i*7+G.f[1].i*5+G.round;while(out.length<6){n=(n+7)%N;while(used.includes(n))n=(n+1)%N;used.push(n);out.push(n)}
  return G.crew?.key===out.join()?G.crew:(G.crew=Object.assign(out.map((i,k)=>({i,c:CHARS[i],s:k%2?1:-1,row:k>>1,k})),{key:out.join()}))}
function fanAt(p){const t=G.pt-28-p.k*7,X=480+p.s*(150+p.row*54),q=Math.max(0,Math.min(1,t/62)),run=q<1,x=X+p.s*(1-q)*200,b=tick*.34+p.k*1.7,hop=!run&&(Math.floor(tick/70)+p.k)%3===0?Math.abs(Math.sin(tick*.16))*20:0;
  let ps;if(run){const s=Math.sin(t*.42);ps={l:20,aF:[30-s*40,85],aB:[10+s*40,85],lF:[s*50,-14-Math.max(0,-s)*65],lB:[-s*50,-14-Math.max(0,s)*65]}}
  else if(hop)ps={...POSE.up,aF:[160+Math.sin(b)*12,8],aB:[198-Math.sin(b)*12,-8],l:0};
  else{const s=Math.sin(b);ps={l:4+s*2,aF:[76+s*13,42],aB:[80-s*13,38],lF:[14,-10],lB:[-14,-8],oF:-14-s*13,oB:-14-s*13}}
  return{x,y:hop,run,ps,show:t>-4,face:-p.s}}
// chữ hoan hô hiện luân phiên hai bên, và lời an ủi của người thắng
function cheers(){const out=[];for(let s=0;s<2;s++){const t=G.pt-120-s*48;if(t<0||G.phase==='end')continue;const n=t/96|0,a=t%96;if(a<74)out.push({t:(n+s)%2?'Mạnh quá!':'Giỏi quá!',s:s?1:-1,z:Math.min(1,a/7)*(a>66?(74-a)/8:1),up:a*.25,c:s?'#ff9fca':'#ffd23f'})}return out}
const comfort=f=>f.st==='pat'&&f.t>12&&f.t%120>12&&f.t%120<105&&G.phase==='show';
function balloon(g,x,y,z,t){g.save();g.translate(x,y);g.scale(z,z);g.font='800 17px "Be Vietnam Pro",sans-serif';g.textAlign='center';g.lineJoin='round';const w=g.measureText(t).width/2+14;g.beginPath();g.roundRect(-w,-40,w*2,32,14);g.lineWidth=6;g.strokeStyle='#2b1630';g.stroke();g.beginPath();g.moveTo(-8,-11);g.lineTo(0,3);g.lineTo(9,-11);g.stroke();g.fillStyle='#fff';g.fill();g.beginPath();g.roundRect(-w,-40,w*2,32,14);g.fill();g.fillStyle='#2b1630';g.fillText(t,0,-18);g.restore()}
const veil=()=>G.phase==='ko'&&champ()?Math.max(0,Math.min(1,(G.pt-134)/16)):G.phase==='show'?Math.max(0,1-G.pt/18):0;
let clapT=0;function applause(){if(!AC||!cheering()||G.phase==='end'||paused||G.pt<95||AC.currentTime<clapT)return;clapT=AC.currentTime+.05+Math.random()*.07;noise(AC.currentTime,.05,.1+Math.random()*.08,1500+Math.random()*900)}
$('stage').addEventListener('click',e=>{if(G?.phase==='show'&&!e.target.closest('button'))press(0,'p',1)});
const fname=f=>f.nm||nameOf(f.i);
function end(){const[a,b]=G.f;G.phase='end';$('dlg').style.pointerEvents='none';setTimeout(()=>$('dlg').style.pointerEvents='',500);const w=a.wins===b.wins?null:a.wins>b.wins?a:b,won=w===G.f[netGuest()?1:0],L=S.lv;G.w=w;sfx('win');
  let got=0,h=`<h2>${w?esc(fname(w))+' thắng!':'Hòa!'}</h2>`,btn='<button class="big" data-a="again">Đấu lại</button>';
  if(S.mode==='level'){const first=won&&L>P.lv;got=won?(first?prize(L):again(L)):10;if(first)P.lv=L;if(won&&L===20&&!P.tr){P.coins+=got;P.earned+=got;save();return treasure()}h+=won?rewardHTML(L,first):'';
    if(won&&L===20){h=`<h2>${esc(fname(a))} vô địch!</h2><p>${esc(nameOf(LEVELS[19]))} gật đầu công nhận.</p>`;btn='<button class="big" data-a="map">Về bản đồ</button><button data-a="again">Đấu lại</button>'}else if(won){btn='<button class="big" data-a="next">Đi tiếp</button>';if(first&&L%2===0)h+=`<p>Mở đường tới ${LANDS[L>>1].n}.</p>`}else{h+=`<p>Vào cửa hàng nâng cấp rồi thử lại nhé.${L===20?' Khó quá thì mời thêm một bạn vào đánh cùng.':''}</p>`;if(L===20)btn+='<button data-coop="new">Mời bạn cùng đánh trùm</button>'}}
  else if(S.mode==='cpu')got=won?[20,30,45,60][S.diff]:5;else if(S.mode==='net')got=won?30:10;
  if(S.mode==='two'||S.mode==='net')h+=w?`<p>${esc(fname(w===a?b:a))} đi rửa chén.</p>`:'<p>Cả hai cùng rửa chén.</p>';
  if(got){P.coins+=got;P.earned+=got;save();showCoins();h+=`<p class="got">Nhận ${coin('+'+got)} Đang có ${coin(P.coins)}</p>`}
  if(netGuest())btn='<p>Chủ phòng bấm Đấu lại là vào trận tiếp.</p>';
  dlg(h+btn+(S.mode==='two'||S.mode==='net'?'':'<button data-a="shop">Vào cửa hàng</button>')+'<div class="row"><button data-a="select">Chọn võ sĩ</button><button data-a="menu">Màn hình chính</button></div>');document.querySelectorAll('[data-loot]').forEach(c=>lootIcon(c,+c.dataset.loot))}

// ---------- Vẽ ----------
// mép trên của phần sàn đấu không bị thanh máu hay nút của app che
// Khoảng ngang không bị núm và nút bấm che khi máy nằm ngang: [trái, phải] theo điểm ảnh của khung hình
let safeV=[0,0],safeK='',safeT=0;
function safe(){const land=touch&&screen==='fight'&&cw>ch&&!G.demo&&!cheering();if(!land)return[0,cw];const k=cw+'/'+ch+'/'+S.mode;if(k===safeK&&tick-safeT<40&&tick>=safeT)return safeV;safeK=k;safeT=tick;
  const o=boxOf(cv);let l=0,r=cw;for(const e of document.querySelectorAll('#pads .stick,#pads .grp')){const b=boxOf(e);if(!b.width)continue;if((b.left+b.right)/2-o.left<cw/2)l=Math.max(l,b.right-o.left);else r=Math.min(r,b.left-o.left)}
  return safeV=r-l>cw*.2?[l,r]:[0,cw]}
const topPad=()=>screen==='fight'&&cw>ch?$('hud').offsetTop+$('hud').offsetHeight:INS.t;
let cw=0,ch=0,dpr=1;
const ro=new ResizeObserver(fit);ro.observe(cv);
// Máy yếu thì hạ độ nét từng nấc; hạ mà không nhanh hơn (máy đang khóa 30 hình/giây) thì trả lại
let sharp=2,fps=0;const TN={l:[],b:0,s:0};
function fit(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;dpr=Math.min(sharp,devicePixelRatio||1);cw=w;ch=h;cv.width=cw*dpr;cv.height=ch*dpr}
function pace(dt){if(dt<4||dt>95)return;TN.l.push(dt);if(TN.l.length<60)return;const m=TN.l.sort((a,b)=>a-b)[36];TN.l=[];fps=Math.round(1000/m);if(TN.s>3||window.View)return;
  if(TN.b&&m>TN.b*.9){sharp=TN.o;TN.s=9;fit();return}if(m>21&&sharp>1.1){TN.b=m;TN.o=sharp;sharp=Math.max(1,sharp*.75);TN.s++;fit()}else TN.b=0}
const speedText=()=>'<p class="spd">Hình: '+(fps||'?')+' lần/giây'+(NET?.lag?'. Mạng trễ '+NET.lag+' ms':'')+(NET?.room.state?'. '+(NET.room.state().direct?'Hai máy nối thẳng':'Đang đi qua trạm trung chuyển'):'')+'</p>';
// Võ sĩ lúc nào cũng tươi (vui:1): đứng thẳng lưng, không cúi gằm, không cau có
function poseOf(f){const r=poseOf0(f);if(soaked(f)&&f.st!=='sp'){f.expr='hurt';return r}if(!f.c.vui||!r[0])return r;if(f.expr==='angry')f.expr=f.st==='idle'?'calm':'win';
  if(f.st==='block'||f.st==='sp'&&r[0]===POSE.duck)r[0]={l:-3,aF:[96,62],aB:[84,74],lF:[22,-22],lB:[-20,-14]};else if(['idle','atk','sp','draw'].includes(f.st)&&r[0].l>1)r[0]={...r[0],l:1};return r}
function poseOf0(f){
  const t=f.t;let p=POSE.idle,sp=.3,rot=0,e='calm';const bob=Math.sin(tick*.11+f.side*2)*3;
  if(G.phase==='ko'||G.phase==='end'||G.ffa&&G.phase==='show'){if((G.w===f)&&f.y<=0&&f.st==='idle'){f.expr='win';const s=Math.sin(tick*.2);return[{...POSE.up,aF:[160+s*14,8],aB:[200-s*14,-8],l:s*4},.3,0]}}
  switch(f.st){
   case'idle':if(f.y>0)p=POSE.jump;else if((Math.abs(f.vx)>.6||Math.abs(f.vz||0)>.6)&&f.walk){const s=Math.sin(f.walk*1.6),R=Math.abs(f.vx)>6.2;p={l:R?24*Math.sign(f.vx*f.face):9,aF:[30-s*20,85],aB:[10+s*20,90],lF:[s*(R?52:34),-14-Math.max(0,-s)*(R?70:34)],lB:[-s*(R?52:34),-14-Math.max(0,s)*(R?70:34)]};sp=.6}else p={...POSE.idle,l:5+bob*.5,aF:[38+bob,92+bob],aB:[12-bob,104]};e=G.demo||G.phase==='fight'?'angry':'calm';break;
   case'draw':p=t<7?{...POSE.wind,aB:[60,80]}:{...POSE.up,aB:[20,90]};sp=.45;break;
   case'atk':{const m=MV[f.mv];e='angry';sp=.55;p=f.mv[0]==='w'?wpose(f):f.mv[0]==='k'?(t<=m.s-3?POSE[f.mv==='k2'||f.mv==='k4'?'kwb':'kwind']:t<=m.s+m.a+4?POSE[f.mv]:POSE.idle):f.mv==='air'?POSE.air:f.mv[0]==='l'?(t<=2||t>m.s+m.a+5?POSE.duck:POSE[f.mv]):(t<=2?POSE.wind:t<=m.s+m.a+4?POSE[f.mv]:POSE.idle);break}
   case'block':p=POSE.duck;e='angry';sp=.5;break;
   case'throw':{const soft=foe(f).c.soft;e='angry';sp=.4;p=soft?(t<12?POSE.wind:t<26?POSE.cast:POSE.idle):t<10?{...POSE.cast,l:20}:t<31?{...POSE.up,l:-6,aF:[168,4],aB:[190,-4],lF:[24,-24],lB:[-22,-14]}:t<44?{...POSE.cast,l:26}:POSE.idle;break}
   case'held':if(f.c.soft){f.expr='calm';return[POSE.block,.5,0]}f.expr='hurt';if(!(f.y>0))return[POSE.hurt,.4,0];{const s=Math.sin(tick*.7)*22;return[{l:0,aF:[120+s,10],aB:[-120+s,-10],lF:[20-s,-20],lB:[-20+s,-20]},.4,-92]}
   case'fly':f.expr='hurt';return[{l:10,aF:[70,70],aB:[60,70],lF:[80,-90],lB:[60,-90]},.4,-92-t*19];
   case'bub':f.expr='win';return[{...POSE.up,l:Math.sin(tick*.3)*8},.3,Math.sin(tick*.25)*9];
   case'climb':{const s=Math.sin(t*.55);f.expr='calm';return[{l:6,aF:[150+s*24,14],aB:[150-s*24,14],lF:[52+s*34,-78],lB:[52-s*34,-78]},.6,0]}
   case'flee':case'mua':{const s=Math.sin(f.walk*1.6),m=f.st==='mua',k=m&&G.pt>=720;f.expr=m?'win':'hurt';return[{l:m?20:14,aF:m?k?[84,12]:[30-s*40,85]:[158+s*18,14],aB:m?k?[76,16]:[10+s*40,85]:[-158+s*18,-14],lF:[s*54,-14-Math.max(0,-s)*72],lB:[-s*54,-14-Math.max(0,s)*72]},.6,0]}
   case'cong':{const s=Math.sin(f.walk*1.6);f.expr='win';return[{l:24,aF:[-26,62],aB:[-40,58],lF:[s*36,-16-Math.max(0,-s)*40],lB:[-s*36,-16-Math.max(0,s)*40]},.5,0]}
   case'ride':f.expr='win';return[{l:8,aF:[G.pt%150>75?166+Math.sin(tick*.3)*16:66,G.pt%150>75?8:40],aB:[58,44],lF:[78,-62],lB:[66,-66]},.35,0];
   case'dua':f.expr='win';return[{l:8,aF:[86+Math.sin(t*.14)*4,6],aB:[74+Math.sin(t*.14)*4,14],lF:[78,-88],lB:[-6,-80]},.35,0];
   case'an':f.expr='win';return[{l:-2+Math.sin(t*.24)*3,aF:[54+Math.sin(t*.24)*8,82],aB:[44,44],lF:[12,-8],lB:[-12,-6]},.35,0];
   case'im':f.expr='ko';return[POSE.lie,.4,-84];
   case'kneel':{const k=t%44,q=k<20?k/20:k<30?1-(k-20)/10:0,w=Math.sin(t*.9)*2;f.expr='hurt';return[{l:lerp(36,18,q)+w,aF:[lerp(52,158,q),lerp(6,40,q)],aB:[lerp(62,170,q),lerp(4,34,q)],lF:[8,-90],lB:[-4,-78]},.55,0]}
   case'pat':{const o=G.f[1-f.side],hy=o.st==='kneel'?124:112,a=90+Math.atan2(hy*o.c.h-122*f.c.h,52)/D+2;f.expr='win';return[{l:14,xa:1.12,aF:[Math.max(28,Math.min(150,a))+Math.sin(t*.22)*9,-4+Math.sin(t*.22)*6],aB:[8,46],lF:[20,-18],lB:[-18,-10]},.3,0]}
   case'sit':f.expr='win';return[{l:-4,aF:[112,78+Math.sin(tick*.15)*6],aB:[40,30],lF:[88,-6],lB:[78,-4]},.2,0];
   case'grow':f.expr=t>30?'angry':'win';return[t<34?{...POSE.idle,l:-8,aF:[112,78]}:{...POSE.up,aB:[-40,-70]},.3,0];
   case'frozen':f.expr='hurt';return[f.pose,1,0];
   case'hurt':if(f.c.soft){f.expr='calm';return[POSE.block,.5,0]}p=POSE.hurt;e='hurt';sp=.6;break;
   case'dizzy':{const s=Math.sin(tick*.12);p={...POSE.dizzy,l:s*16};e='ko';break}
   case'down':if(f.rot<-264)f.rot=f.rot%360<-264?f.rot%360+360:f.rot%360;p=POSE.lie;e=f.hp<=0?'ko':'hurt';sp=.4;rot=-84;break;
   case'sp':if(f.t<=0||f.et){const a=spPose(f);f.expr=f.et&&f.sv===1?'win':'angry';return a}e='angry';sp=.45;switch(f.c.k){
     case'shot':if(f.c.pre==='kiss'){p=t<13?{l:-3,aF:[58,136],aB:[-8,40],lF:[14,-12],lB:[-14,-8]}:t<34?{l:6,xa:1.05,aF:[98,4],aB:[-24,40],lF:[24,-16],lB:[-24,-6]}:POSE.idle;if(t<30)e=t<13?'calm':'win';sp=.4;break}
     case'bounce':case'roll':case'chi':case'beam':p=t<15?(f.c.pre==='cover'?POSE.cover:f.c.pre==='kick'?POSE.kwind:POSE.wind):f.c.pre==='kick'?POSE.kick:POSE.cast;break;
     case'flurry':p=t<7?POSE.wind:t>48?POSE.p3:(t/4|0)%2?POSE.p1:POSE.p2;sp=.75;break;
     case'rain':p=POSE.up;break;case'dash':p=t<9?POSE.wind:t<36?POSE.fly:POSE.idle;if(f.c.prop==='ball'&&t>8&&t<36){const s=Math.sin(t*.9);p={l:22,aF:[-s*60,60],aB:[s*60,60],lF:[s*62,-30],lB:[-s*62,-30]};sp=.8}break;
     case'hoop':p=t<10?{l:16,aF:[30,40],aB:[-20,70],lF:[34,-40],lB:[-24,-20]}:t<36?((t-12)%12<7?{l:10,xa:1.15,aF:[112,-6],aB:[-30,60],lF:[34,-20],lB:[-32,-6]}:{l:-8,aF:[160,30],aB:[60,60],lF:[24,-22],lB:[-20,-16]}):f.y>0||t<40?(t<55?{l:-12,xa:1.15,aF:[176,16],aB:[120,40],lF:[62,-84],lB:[-10,-50]}:{l:20,xa:1.2,aF:[78,-6],aB:[-40,30],lF:[34,-50],lB:[-16,-40]}):t<92?{l:4,aF:[150,40],aB:[-40,-70],lF:[26,-16],lB:[-24,-8]}:POSE.idle;if(t>=76)e='win';sp=.55;break;
     case'kame':p=t<10?POSE.wind:t<30?{...POSE.cast,xa:1.1}:t<65?{l:-4+Math.sin(t*1.3),y:-20,aF:[-10,50],aB:[-34,18],lF:[42,-54],lB:[-26,-34]}:t<100?{l:12+Math.sin(t*1.7)*1.5,xa:1.2,aF:[90,0],aB:[82,4],lF:[48,-36],lB:[-44,-6]}:POSE.idle;sp=t<65?.4:.7;break;
     case'roo':p=t<=10?POSE.duck:POSE.idle;e=t<100?'angry':'win';sp=.5;break;
     case'spit':if(f.sv%2){p=t<12?POSE.duck:t<50?{l:-20,aF:[-40,40],aB:[-60,30],lF:[30,-26],lB:[-26,-8]}:t<106?{...POSE.up,l:-4+Math.sin(t*.4)*3}:POSE.cast;e=t<12?'angry':t<50?'spit':'win'}else{p=t<13?{l:-18,aF:[-30,50],aB:[-50,40],lF:[30,-26],lB:[-26,-8]}:t<96?{l:20+Math.sin(t*1.3)*3,aF:[-44,24],aB:[-64,16],lF:[44,-34],lB:[-40,-4]}:POSE.idle;e=t<13?'angry':t<96?'spit':'win'}sp=.5;break;
     case'den':{const q=(t-DEN0)%DEND,m=(t-DEN0)/DEND&1;p=t<DEN0-4?{l:0,aF:[20,150],aB:[10,154],lF:[14,-10],lB:[-14,-6]}:t>=DEN0+DENL?t<DEN0+DENL+26?{l:16,xa:1.1,aF:[62,4],aB:[-60,20],lF:[40,-40],lB:[-38,-8]}:POSE.idle:q<16?m?{l:8,xa:1.05,aF:[104,4],aB:[30,90],lF:[26,-26],lB:[-26,-8]}:{l:8,xa:1.05,aF:[34,90],aB:[108,4],lF:[26,-26],lB:[-26,-8]}:{l:0,aF:[48,96],aB:[30,104],lF:[20,-20],lB:[-20,-8]};sp=.4;break}
     case'candy':p=t<14?POSE.duck:t<66?f.sv%2?{...POSE.up,l:-4+Math.sin(t*.4)*3}:{l:6,xa:1.1,aF:[96+Math.sin(t*1.3)*16,-4],aB:[84-Math.sin(t*1.3)*30,8],lF:[40,-30],lB:[-34,-4]}:t<102?{...POSE.up,l:-8}:t<120?{...POSE.cast,xa:1.1}:t<212?{l:0,xa:1.1,aF:[t<136?150:t<188?((t-136)%6<3?(rivals(f,foe(f))?42:84):150):t<198?178:rivals(f,foe(f))?36:76,t<136?20:10],aB:[-30,40],lF:[34,-44],lB:[-18,-58]}:POSE.idle;e=t<14?'angry':'win';sp=t>120?.75:.5;break;
     case'mom':p=t<10?POSE.wind:t<62?{l:16+Math.sin(t*1.5)*4,aF:[70+Math.sin(t*.9)*30,40],aB:[-60,60],lF:[34,-26],lB:[-34,-6]}:t<76?{l:-10,aF:[150,60],aB:[140,70],lF:[24,-20],lB:[-22,-12]}:{l:-14,aF:[160+Math.sin(t*.8)*18,10],aB:[-160-Math.sin(t*.8)*18,-10],lF:[20,-24],lB:[-20,-16]};e=t<66?'spit':'hurt';sp=.5;break;
     case'drill':p=t<9?POSE.duck:f.ex===2?(t<f.pn+18?{...POSE.duck,aF:[60,20],aB:[-50,-20]}:POSE.idle):{l:0,xa:1.15,aF:[174,4],aB:[186,-4],lF:[4,-4],lB:[-4,4]};sp=.55;break;
     case'wheel':p=t<10?{l:4,aF:[70,50],aB:[-70,-50],lF:[34,-62],lB:[-10,-46]}:t<58?{l:0,xa:1.05,aF:[142,6],aB:[-142,-6],lF:[44,0],lB:[-44,0]}:t<63?POSE.wind:t<76?{l:6,xa:1.1,aF:[104,-8],aB:[-120,-10],lF:[4,-2],lB:[-62,-8]}:POSE.idle;if(t>=10)e='win';sp=.6;break;
     case'rise':p=t<6?POSE.wind:f.c.prop==='rainbow'?{...POSE.kick,lF:[135,-4]}:{...POSE.up,aB:[-30,-60]};break;
     case'water':p=t<8?POSE.wind:{...POSE.cast,l:3+(t>15&&t%6<3?-5:0),aF:[74,22],aB:[62,30]};break;
     case'katana':{const q=t<14?0:t<24?1:t<28?2:t<34?3:t<44?0:4;p=[{l:-10,aF:[172,14],aB:[196,-14],lF:[26,-24],lB:[-20,-16]},{l:20,xa:1.1,aF:[66,-4],aB:[-60,-20],lF:[38,-26],lB:[-36,-6]},{l:14,aF:[40,-20],aB:[30,10],lF:[34,-24],lB:[-30,-6]},{l:4,xa:1.1,aF:[128,-6],aB:[96,-8],lF:[36,-22],lB:[-34,-6]},{l:16,xa:1.2,aF:[106,0],aB:[84,0],lF:[46,-28],lB:[-42,-4]}][q];sp=.7;break}
     case'archery':p=t<56?{l:t<48&&t>36?-6:-2,xa:1.05,aF:[93,0],aB:pullOf(t)>0?[-72,164]:[-78,120],lF:[30,-14],lB:[-28,-6]}:POSE.idle;sp=.55;break;
     case'lixi':p=t<8?POSE.wind:t<52?((t/5|0)%2?{l:4,aF:[98,-6],aB:[-30,70],lF:[18,-14],lB:[-18,-6]}:{l:2,aF:[40,96],aB:[92,0],lF:[18,-14],lB:[-18,-6]}):t<58?POSE.up:t<68?POSE.cast:POSE.idle;if(t<52)e='win';sp=.5;break;
     case'clock':p=t<12?POSE.wind:t<60?{...POSE.cast,l:4+Math.sin(t*1.1)*4,aF:[80,8],aB:[72,14]}:POSE.idle;if(t<60)e='win';sp=.5;break;
     case'books':p=t<10?POSE.wind:t<54?((t/7|0)%2?POSE.p1:POSE.p2):POSE.idle;sp=.6;break;
     case'swoop':p=t<6?POSE.wind:t<22?{l:4,aF:[112,-14],aB:[-112,14],lF:[24,-50],lB:[-4,-50]}:f.y>0?{l:34,aF:[150,-20],aB:[-120,20],lF:[74,-8],lB:[52,-8]}:POSE.block;break;
     case'stomp':p=f.y>0?POSE.jump:POSE.block;break;
     case'spin':p=f.c.pre==='cover'?POSE.cover:{...POSE.idle,aF:[92,0],aB:[-92,0]}}}
  f.expr=e;return[p,sp,rot]}
// Hình 3D nằm trong view.js. Ở đây chỉ giữ khoảng cách xa nhất giữa hai võ sĩ, vì nó thuộc luật chơi.
function draw(){if(!cw)return;View.draw(ctx,cw,ch,dpr,topPad())}
let last={};
const hpv=f=>[f.hp/100,f.gh/100];
function hud(full){if(!G)return;if(G.ffa)return hudF(full);app.classList.toggle('finale',cheering());G.f.forEach((f,i)=>{const[hp,gh]=hpv(f);$('h'+i).style.transform=`scaleX(${hp})`;$('g'+i).style.transform=`scaleX(${gh})`;$('m'+i).style.transform=`scaleX(${f.mt/100})`;$('mt'+i).classList.toggle('rdy',f.mt>=(f.c.cost||50));$('h'+i).closest('.side').classList.toggle('low',f.hp<25);if(full){$('n'+i).textContent=fname(f)+(f.cpu&&!G.demo?' (máy)':S.mode==='net'&&!G.demo&&i===(netGuest()?1:0)?' (bạn)':'');$('w'+i).innerHTML=[0,1].map(k=>`<u class="${f.wins>k?'y':''}"></u>`).join('')}});const t=NET?'∞':Math.ceil(G.time/60);if(last.t!==t||full)$('clock').textContent=last.t=t}
let prev=0,acc=0;function loop(t){requestAnimationFrame(loop);const dt=Math.min(100,t-prev);prev=t;if(screen==='select'||screen==='shop'||screen==='map'||!G||!window.View)return;if(paused){draw();return}pace(dt);
  // đồng hồ của iPhone làm tròn tới 1 phần nghìn giây: nới 4 để mỗi khung hình đi đúng một nhịp, không lúc đứng lúc nhảy hai
  acc+=dt;let n=0;while(acc>=12.6&&n++<5){acc-=16.667;if(NET&&screen==='fight'&&(S.mode==='net'||G.ffa)){if(G.phase!=='end'||NET.snap)G.ffa?netStepF():netStep();else tick++}else step()}if(acc>50)acc=0;draw();if(screen==='fight'){hud();applause();if(tick%4===0)dimPads()}}
// võ sĩ đứng sau nút nào thì nút đó mờ đi; f.sb là khung của võ sĩ trên màn hình
function dimPads(){if(!touch)return;const o=boxOf(cv);for(const e of document.querySelectorAll('#pads .stick,#pads .key')){const b=boxOf(e),l=b.left-o.left,t=b.top-o.top;e.classList.toggle('dim',!!b.width&&G.f.some(f=>f.sb&&!f.dead&&f.sb[0]<l+b.width&&f.sb[1]>l&&f.sb[2]<t+b.height&&f.sb[3]>t))}}

// ---------- Màn hình ----------
function show(s){chestRun++;screen=s;app.dataset.screen=s;layout();$('dlg').hidden=true;paused=false;$('say').textContent='';ptr.clear();sticks.clear();heldLR.clear()}
function demo(){const a=Math.random()*N|0;let b;do b=Math.random()*N|0;while(b===a);start(a,b,{D:DIFF[1],cpu0:1,cpu1:1,demo:1,stage:Math.random()*STAGES.filter(s=>!s.tv).length|0})}
function title(){netLeave();show('title');demo();showCoins()}
// Ảnh chân dung chụp sẵn từ mô hình 3D: 6 ô một hàng, trên là ô mặt 256x256, dưới là ô toàn thân 260x320
const PIC=new Image(),PICS=[];PIC.onload=()=>PICS.splice(0).forEach(f=>f());PIC.src='faces.webp';
function face(c,i,big,L,D){if(big&&(D||!plainL(L))&&window.View?.snap)return View.snap(c,dress3(i,L,D));const w=big?260:256,h=big?320:256;c.width=w;c.height=h;const d=()=>c.getContext('2d').drawImage(PIC,(i%6)*w,(big?1280:0)+(i/6|0)*h,w,h,0,0,w,h);PIC.complete&&PIC.naturalWidth?d():PICS.push(d)}
const bars=c=>[['Tốc độ',c.spd],['Sức mạnh',c.pow],['Lì đòn',c.def]].map(([l,v])=>`<span class="st">${l}<i style="--v:${v*11}%"></i></span>`).join('');
function selectUI(){
  const lv=S.mode==='level',two=S.mode==='two',net=S.mode==='net',ffa=S.mode==='ffa';if(lv&&!owns(S.sel[0]))S.sel[0]=0;S.lv=Math.min(S.lv,P.lv+1,20);if(lv)S.sel[1]=LEVELS[S.lv-1];
  $('stitle').textContent=net?'Phòng '+NET.code:ffa?(NET?.coop?'Đánh trùm, phòng '+NET.code:NET?'Loạn đấu, phòng '+NET.code:'Loạn đấu'):lv?'Vượt ải':two?'Hai người chơi':'Đấu tự do';showCoins();
  $('slots').classList.toggle('ffa',ffa);$('slots').innerHTML=(net||ffa?[0]:[0,1]).map(p=>{const i=S.sel[p],c=CHARS[i],who=p?(two?'Người chơi 2':lv?'Ải '+S.lv+(S.lv===20?': Trùm cuối':''):'Đối thủ (máy)'):two?'Người chơi 1':'Bạn';return`<div class="slot ${S.act===p?'on':''}" data-slot="${p}"><canvas></canvas><div><label for="nm${p}">${who}</label><input id="nm${p}" aria-label="Tên ${who}" maxlength="14" autocomplete="off" value="${esc(nameAt(p))}">${net||ffa?lookBtn():''}${doBtn(p)}</div><div class="info"><b>${net||ffa?mvNames(i,myL(i)):c.mv}</b>${c.q?`<small>${c.q}</small>`:''}${bars(c)}</div></div>`}).join('')+(net?oppHTML():ffa?seatHTML():'');
  document.querySelectorAll('.slot canvas').forEach((c,p)=>net&&p?face(c,NET.pick.i,1,NET.pick.L,NET.pick.D):face(c,S.sel[p],1,net||ffa?myL(S.sel[p]):null,p&&!two?null:myD(S.sel[p])));
  const map=lv&&S.act===1,list=map?LEVELS:[...CHARS.keys()],free=!lv;
  $('hint').textContent=map?'Chọn ải. Chạm ô còn lại để đổi võ sĩ của bạn.':free?(net||ffa?'Chọn võ sĩ của bạn. Tất cả đều dùng được ngay.':S.act?(two?'Đang chọn cho người chơi 2.':'Đang chọn đối thủ.')+' Chạm ô còn lại để đổi bên.':(two?'Đang chọn cho người chơi 1.':'Đang chọn võ sĩ của bạn.')+' Chạm ô còn lại để đổi bên.'):'Chọn võ sĩ của bạn. Võ sĩ có giá thì mua bằng xu.';
  $('roster').innerHTML=list.map((i,n)=>{const lock=map?n>P.lv:!free&&!owns(i),tag=map?(n<P.lv?'Qua '+(n+1):'Ải '+(n+1)):lock?CHARS[i].xu+' xu':'';
    const cl=(map?n+1===S.lv:S.sel[0]===i&&!(free&&!net&&S.act&&S.sel[1]===i))?'p0':(!map&&free&&!net&&!ffa&&S.sel[1]===i)?'p1':'';return`<button class="tile ${lock?'lock':''} ${cl} ${map&&n===19?'boss':''}" data-${map?'l':'i'}="${map?n+1:i}" aria-label="${esc(nameOf(i))}${lock?', chưa mở':''}"><canvas></canvas><b>${esc(nameOf(i))}</b>${tag?`<span>${tag}</span>`:''}</button>`}).join('')+(free?'<button class="tile rnd" data-i="-1" aria-label="Ngẫu nhiên"><i>?</i><b>Ngẫu nhiên</b></button>':'');
  document.querySelectorAll('#roster canvas').forEach((c,n)=>face(c,list[n]));
  $('ostage').hidden=lv||netGuest()||!!NET?.coop;$('bgo').disabled=false;$('odiff').hidden=S.mode!=='cpu'&&!(ffa&&!netGuest()&&!NET?.coop);
  $('ostage').innerHTML=[...STAGES.keys()].filter(i=>!STAGES[i].an&&(!STAGES[i].tv||!ffa)).sort((a,b)=>!!STAGES[b].tv-!!STAGES[a].tv||(b===HUTI)-(a===HUTI)).map(i=>`<button data-v="${i}" aria-pressed="${S.stage===i}">${STAGES[i].n}</button>`).join('');{const o=$('ostage'),b=o.querySelector('[aria-pressed=true]');if(b)o.scrollLeft=b.offsetLeft-o.offsetLeft-o.clientWidth/3}
  $('odiff').innerHTML=DIFF.map((s,i)=>`<button data-v="${i}" aria-pressed="${S.diff===i}">${s.n}</button>`).join('');
  $('bgo').innerHTML=lv?`Vào ải ${S.lv} ${coin('+'+(S.lv>P.lv?prize(S.lv):again(S.lv)))}`:'Vào trận';if(net){netFoot();send({pick:myPick()})}if(ffa){footF();send({pick:myPick()});if(NET&&netHost())peersF()}}
function shopUI(){showCoins();
  $('ups').innerHTML=UPS.map(u=>{const l=P.up[u.k],c=COST[l];return`<div class="up"><b>${u.n}</b><span class="lv">${COST.map((_,i)=>`<u class="${i<l?'y':''}"></u>`).join('')}</span><small>${u.d}</small><button data-up="${u.k}" ${c===undefined?'disabled':''} class="${P.coins>=c?'ok':''}">${c===undefined?'Tối đa':'Nâng cấp '+coin(c)}</button></div>`}).join('');
  const l=[...CHARS.keys()].sort((a,b)=>(CHARS[a].xu||0)-(CHARS[b].xu||0));
  $('goods').innerHTML=l.map(i=>{const c=CHARS[i];return`<div class="good"><canvas></canvas><div><b>${esc(nameOf(i))}</b><small>${c.mv}${c.q?', '+c.q:''}</small>${bars(c)}<button data-buy="${i}" ${owns(i)?'disabled':''} class="${!owns(i)&&P.coins>=c.xu?'ok':''}">${owns(i)?'Đã có':'Mua '+coin(c.xu)}</button></div></div>`}).join('');
  document.querySelectorAll('#goods canvas').forEach((c,n)=>face(c,l[n]))}
const poor=n=>dlg(`<h2>Chưa đủ xu</h2><p>Cần thêm ${coin(n)} nữa. Thắng ải mới được nhiều xu nhất.</p><button class="big" data-mode="level">Đi vượt ải</button><button data-a="close">Đóng</button>`);
function askBuy(i){const c=CHARS[i];if(P.coins<c.xu)return poor(c.xu-P.coins);dlg(`<h2>Mua ${esc(nameOf(i))}?</h2><p>Tuyệt chiêu: ${c.mv}</p><button class="big" data-a="buy" data-n="${i}">Mua ${coin(c.xu)}</button><button data-a="close">Thôi</button>`)}
function buy(i){const c=CHARS[i];if(owns(i)||P.coins<c.xu)return;P.coins-=c.xu;P.owned.push(c.id);save();sfx('pick');S.sel[screen==='select'?S.act:0]=i;$('dlg').hidden=true;screen==='select'?selectUI():shopUI()}
function upgrade(k){const c=COST[P.up[k]];if(c===undefined)return;if(P.coins<c)return poor(c-P.coins);P.coins-=c;P.up[k]++;save();shopUI()}
function go(){if(S.mode==='net')return netGo();if(S.mode==='ffa')return goF();audio();const lv=S.mode==='level',two=S.mode==='two';if(lv)S.sel[1]=LEVELS[S.lv-1];
  pads();show('fight');start(S.sel[0],S.sel[1],{cpu1:!two,stage:lv?STAGES.findIndex(q=>q.id===LANDS[(S.lv-1)>>1].st):S.stage,D:lv?levelD(S.lv):DIFF[S.diff]})}
function dlg(h){$('dlg').innerHTML=`<div role="dialog" aria-modal="true">${h}</div>`;$('dlg').hidden=false;$('dlg').querySelector('button')?.focus({preventScroll:true})}
function togglePause(){if(G.phase==='end'||G.phase==='pick')return;if(NET){if($('dlg').hidden)dlg('<h2>Trận qua mạng</h2><p>Trận vẫn đang chạy, không tạm dừng được.</p>'+speedText()+'<button class="big" data-a="close">Chơi tiếp</button><button data-a="mute">'+(S.muted?'Bật tiếng':'Tắt tiếng')+'</button><button data-a="menu">Rời trận</button>');else $('dlg').hidden=true;return}paused=!paused;relAll();if(paused)dlg('<h2>Tạm dừng</h2>'+speedText()+'<button class="big" data-a="resume">Chơi tiếp</button><button data-a="mute">'+(S.muted?'Bật tiếng':'Tắt tiếng')+'</button><div class="row"><button data-a="select">Chọn võ sĩ</button><button data-a="menu">Màn hình chính</button></div>');else $('dlg').hidden=true}
function help(){dlg(`<h2>Cách chơi</h2><p>Hạ đối thủ 2 hiệp là thắng. Thanh năng lượng chuyển màu hồng thì tung được tuyệt chiêu. Đỡ nhiều quá sẽ bị choáng.</p><p>Trên điện thoại, giữ núm tròn rồi di lên để nhảy, xuống để ngồi đỡ, trái phải để tiến lùi. Trên sàn đấu: kéo một ngón để dời chỗ nhìn, xoắn hai ngón để xoay, trượt hai ngón lên xuống để đổi góc cao thấp, chụm hoặc mở để thu nhỏ, phóng to, chạm hai lần để về như cũ. Nháy rồi giữ một hướng để chạy nhanh. Đang ngồi mà đá thì thành quét chân. Bấm đấm hoặc đá liên tục để đổi tay, đổi chân và đổi thế. Nút Chiêu: giữ thì tung tuyệt chiêu, chạm nhanh khi đứng sát đối thủ thì vật họ bay ra xa. Cả hai đều cần đủ năng lượng.</p><p>Khi năng lượng chưa đầy, bấm nút thanh kiếm để rút vũ khí dài, chạm một trong bốn món để đổi: đao, kiếm, gậy, dây thừng. Đang cầm vũ khí thì năng lượng đứng yên. Bấm lần nữa để cất và nạp năng lượng tiếp.</p><p>Máy không tự xoay ngang được thì bấm nút Xoay ngang, rồi cầm ngang điện thoại để chơi.</p><p>Muốn nhìn từ phía khác thì kéo ngón tay trên sàn đấu, hoặc bấm hai nút mũi tên tròn. Chạm nhanh hai lần vào sàn đấu để về góc nhìn đầu.</p><p>Loạn đấu có từ 3 đến 7 võ sĩ: núm tròn chạy bốn hướng, có thêm nút Nhảy và Đỡ (bàn phím: phím cách và C), đứng gần cùng hàng là đánh trúng. Mỗi trận 3 hiệp: ai bị loại đầu tiên được 0 điểm, mỗi hạng trên thêm 1 điểm, mỗi điểm được chọn thêm một tuyệt chiêu cho hiệp sau. Ai nhiều điểm nhất thì thắng.</p><p>Trước trận loạn đấu và đấu qua mạng, bấm Chọn chiêu, đồ để mang theo tối đa 4 tuyệt chiêu, đổi kiểu tóc, màu tóc, quần áo, giáp và vũ khí đeo lưng. Trong trận, bấm hình chiêu phía trên các nút để đổi chiêu (bàn phím: Z, X, V, B; N để sang chiêu kế tiếp).</p><p>Đấu tự do, hai người, loạn đấu và qua mạng chọn được mọi võ sĩ. Trong Vượt ải, bạn có sẵn ${esc(FREE.map(id=>nameOf(byId(id))).join(', '))}, đi qua 10 vùng đất, mỗi vùng hai người canh. Thắng lần đầu thì được xu kèm một vũ khí mới hoặc học tuyệt chiêu của người vừa thua, đổi trong Túi đồ. Hạ trùm cuối là mở được kho báu. Trùm biết hóa khổng lồ: tới ải 20 thì bấm Mời bạn cùng đánh, đọc số phòng cho một người ở máy khác nhập, rồi hai người cùng phe đánh trùm. Xu chỉ dùng trong game, không phải tiền thật.</p><div style="overflow-x:auto"><table><tr><th></th><th>Người 1</th><th>Người 2</th></tr>${[['Di chuyển','A, D','← →'],['Nhảy','W','↑'],['Chạy nhanh','nháy rồi giữ A, D','nháy rồi giữ ← →'],['Ngồi đỡ','S','↓'],['Đấm','F','J'],['Đá','G','K'],['Tuyệt chiêu','H','L'],['Xoay góc nhìn','Q, E hoặc kéo chuột','']].map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</table></div><p>Đấu với máy thì dùng cụm phím nào cũng được. </p><button class="big" data-a="close">Đã hiểu</button>`)}
function mute(){S.muted=!S.muted;store.set('muted',S.muted);audio();if(master)master.gain.value=S.muted?0:.5;$('bmute').textContent=S.muted?'Bật tiếng':'Tắt tiếng'}
$('bmute').textContent=S.muted?'Bật tiếng':'Tắt tiếng';
document.addEventListener('click',e=>{const t=e.target.closest('button,.slot');if(!t)return;audio();sfx('pick');
  if(t.disabled)return;if(t.dataset.net||t.dataset.ffa||t.dataset.coop||t.dataset.do||t.dataset.dv!==undefined)return;if(t.dataset.mode==='net')return netMenu();if(t.dataset.mode==='ffa')return ffaMenu();if(t.dataset.mode){netLeave();S.mode=t.dataset.mode;S.act=0;S.lv=Math.min(20,P.lv+1);if(MODE())openMap();else{show('select');selectUI()}}
  else if(t.classList.contains('bturn'))turn();else if(t.id==='bhelp')help();else if(t.id==='bmute')mute();else if(t.id==='bback'&&(MODE()||NET?.coop&&netHost()))openMap();else if(t.id==='bback'||t.id==='bback2')title();else if(t.id==='bshop'||t.dataset.a==='shop'){netLeave();show('shop');shopUI()}else if(t.dataset.up)upgrade(t.dataset.up);else if(t.dataset.buy)askBuy(+t.dataset.buy);
  else if(t.dataset.l){if(+t.dataset.l<=P.lv+1){S.lv=+t.dataset.l;if(screen==='map')mapCard();else selectUI()}else dlg(`<h2>Ải ${t.dataset.l} còn khóa</h2><p>Thắng ải ${P.lv+1} trước đã.</p><button class="big" data-a="close">Đã hiểu</button>`)}
else if(t.id==='bgo')go();else if(t.id==='bpause')togglePause();
  else if(t.classList.contains('tile')){let i=+t.dataset.i;const free=S.mode!=='level';if(i<0)i=Math.random()*N|0;if(!free&&!owns(i))return askBuy(i);S.sel[S.act]=i;selectUI()}
  else if(t.dataset.slot){if(MODE()&&t.dataset.slot==='1'&&e.target.tagName!=='INPUT')return openMap();if(e.target.tagName!=='INPUT'&&S.act!==+t.dataset.slot){S.act=+t.dataset.slot;selectUI()}}
  else if(t.parentNode.id==='ostage'){S.stage=+t.dataset.v;selectUI()}else if(t.parentNode.id==='odiff'){S.diff=+t.dataset.v;selectUI()}
  else switch(t.dataset.a){case'resume':togglePause();break;case'close':$('dlg').hidden=true;break;case'mute':mute();t.textContent=S.muted?'Bật tiếng':'Tắt tiếng';break;case'buy':buy(+t.dataset.n);break;case'next':S.lv=Math.min(20,S.lv+1);openMap(1);break;case'map':openMap();break;case'again':go();break;case'select':show('select');selectUI();break;case'menu':title()}
});
$('slots').addEventListener('input',e=>{const p=+e.target.id.slice(2),id=CHARS[S.sel[p]].id,v=e.target.value.trim(),o=p?P.names2:names;if(v)o[id]=v;else delete o[id];TEN.luu();save();if(NET){send({pick:myPick()});return}});
$('slots').addEventListener('focusin',e=>{if(e.target.tagName==='INPUT'){const p=+e.target.id.slice(2);S.act=p;document.querySelectorAll('.slot').forEach((s,i)=>s.classList.toggle('on',i===p))}});
$('slots').addEventListener('focusout',e=>{if(e.target.tagName==='INPUT'&&!e.target.value.trim())e.target.value=nameAt(+e.target.id.slice(2))});
$('slots').addEventListener('keydown',e=>{if(e.key==='Enter')e.target.blur()});
// giữ lựa chọn khi trang được cập nhật
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S,screen,ids:S.sel.map(i=>CHARS[i].id)}));
function boot(d){if(d&&d.S&&d.S.mode!=='net'&&d.S.mode!=='ffa'){const m=S.muted;Object.assign(S,d.S);S.muted=m;S.sel=[0,1].map(p=>{const i=byId(d.ids?.[p]);return i<0?[0,byId('aodo')][p]:i});if(d.screen==='shop'){show('shop');shopUI();demo();return}if(d.screen!=='title'){show('select');selectUI();demo();return}}title()}
document.fonts?.load?.('40px Bangers','BỐP Đỡ').catch(()=>{});document.fonts?.load?.('800 19px "Be Vietnam Pro"','10').then(()=>{if(screen==='select'){selectUI()}}).catch(()=>{});
if(hot?.ready)hot.ready(boot);else boot(hot?.data);
if(refunded)save();requestAnimationFrame(loop);connect();fromHash();
