// ---------- Đấu qua mạng ----------
// Chủ phòng chạy trận thật và gửi trạng thái; khách gửi phím bấm, tự đoán trước rồi chỉnh theo trạng thái nhận được.
// Mọi thứ đi qua "presence" của phòng, nên người chỉ có quyền xem cũng chơi được.
const LINK=location.href.split('#')[0];
// Số phòng cho biết phòng thuộc bản nào: 1 tới 4 đứng đầu là 2D, 5 tới 9 là 3D. Nhập số của bản kia thì trang tự chuyển sang bản đó (OTHER là địa chỉ, để trống thì không chuyển).
const IS3D=1,OTHER='';
const newCode=()=>String(IS3D?5000+Math.floor(Math.random()*5000):1000+Math.floor(Math.random()*4000)),otherVer=c=>OTHER&&(c[0]>'4')!==!!IS3D;
let NET=null,roomP=null;
const BIT={l:1,r:2,d:4,u:8,p:16,k:32,s:64,n:128,w:256,g:2048},EDGE=2424;
const FK=['x','y','vx','vy','face','hp','gh','mt','guard','st','t','mv','inv','combo','stun','lie','done','wins','walk','flash','run','pd','ld','sT','grown','turn','pn','kn','wn','arm','wk','sv','et','ex','mi','b','fd'];
const PK=['k','x','y','vx','vy','g','r','dmg','push','kd','life','rot','s','spin','ground','rain','lift','bn','q','wv'];
const r2=v=>typeof v==='number'?Math.round(v*100)/100:v??null;
const netHost=()=>NET?.role==='h',netGuest=()=>NET?.role==='g';
const later=(p,ms)=>Promise.race([p,new Promise((_,n)=>setTimeout(()=>n(new Error('timeout')),ms))]);
function netPress(k,on){if(on)NET.edge|=BIT[k]&EDGE;if('lrdn'.includes(k))NET.held=on?NET.held|BIT[k]:NET.held&~BIT[k]}
function feed(n,m){for(const k of['l','r','d','n'])n[k]=m&BIT[k]?1:0;for(const k of['u','p','k','s','g'])if(m&BIT[k])n[k]=8;if(m&256)n.w=8;n.wk=m>>9&3;n.mi=m>>12&3}

function pack(){return{n:NET.F,id:NET.m.id,ack:NET.ack,ph:G.phase,pt:G.pt,rd:G.round,tm:G.time,sp:G.stop,sl:G.slow,
  f:G.f.map(f=>[...FK.map(k=>r2(f[k])),['l','r','d','u','p','k','s','n','w','g'].map(k=>+f.in[k]||0),r2(f.c.h)]),
  p:G.proj.slice(-10).map(p=>[p.own.side,...PK.map(k=>r2(p[k]))]),ev:NET.ev,fi:G.fi?[G.fi.t,G.fi.k,G.fi.s]:0}}
function unpack(s){
  G.phase=s.ph;G.pt=s.pt;G.round=s.rd;G.time=s.tm;G.stop=s.sp;G.slow=s.sl;G.fi=s.fi?{t:s.fi[0],k:s.fi[1],s:s.fi[2]}:null;
  s.f.forEach((a,i)=>{const f=G.f[i];FK.forEach((k,j)=>f[k]=a[j]);['l','r','d','u','p','k','s','n','w','g'].forEach((k,j)=>f.in[k]=a[FK.length][j]);f.c.h=+a[FK.length+1]||1;setMv(f,f.mi||0)});
  G.proj=s.p.map(a=>{const p={own:G.f[a[0]]};PK.forEach((k,j)=>p[k]=a[j+1]);return p});
  if(s.ph==='ko'||s.ph==='end'||s.ph==='show'){const[a,b]=G.f;G.w=s.ph!=='ko'?(a.wins===b.wins?null:a.wins>b.wins?a:b):a.hp===b.hp?null:a.hp>b.hp?a:b}}
// Hiệu ứng xảy ra bên chủ phòng được ghi số thứ tự để khách phát lại đúng một lần
function record(...e){if(netHost()&&screen==='fight'){NET.ev.push([++NET.evN,...e.map(r2)]);if(NET.ev.length>14)NET.ev.shift()}}
function replay(ev){for(const[n,t,...a]of ev){if(n<=NET.seen)continue;NET.seen=n;
  if(t==='s'){if(Object.hasOwn(SFX,a[0]))sfx(a[0]);if(!calm&&a[0]==='big')G.shake=9;if(!calm&&a[0]==='hit')G.shake=4}
  else if(t==='p')pop(String(a[0]).slice(0,40),+a[1],+a[2],String(a[3]),+a[4]||0);else if(t==='d')puff(+a[0],+a[1],Math.min(20,+a[2]),String(a[3]),+a[4]||0)}}
function announce(){const k=G.phase+G.round;if(k===NET.lastPh)return;NET.lastPh=k;
  if(G.phase==='intro'){say('Hiệp '+G.round);hud(true)}else if(G.phase==='fight')say('Đánh!',700);else if(G.phase==='ko')koText();else if(G.phase==='end'){hud(true);end()}}

// Mạng lúc nhanh lúc chậm làm phím của khách dồn lại ở chủ phòng và trễ mãi: nếu suốt 45 nhịp luôn thừa phím thì ăn bớt cho kịp
function drain(o,q){o.lo=Math.min(o.lo??99,q.length);if((o.ln=(o.ln||0)+1)>=45){o.ex=Math.max(0,o.lo-1);o.ln=0;o.lo=99}if(q.length>8)return 2;if(o.ex>0&&q.length>1){o.ex--;return 2}return 1}
// khách đoán lệch thì trượt dần về chỗ đúng thay vì nhảy phắt
const glide=(d,m)=>Math.abs(d)<m?d:0;
function netStep(){
  const m=NET.held|NET.edge|S.wk[0]<<9|(S.mi||0)<<12;NET.edge=0;
  if(netHost()){feed(G.f[0].in,m);const q=NET.q;let g=NET.gHeld;
    if(q.length){g=0;for(let i=drain(NET,q);i--;){const e=q.shift();g=(g&EDGE)|e[1];NET.ack=e[0]}NET.gHeld=g&13959}
    feed(G.f[1].in,g);step();NET.F++;if(NET.F%2===0||G.phase==='end')send({g:pack()});return}
  const h=NET.hist;h.push([++NET.n,m]);if(h.length>90)h.shift();
  const s=NET.snap;NET.snap=null;quiet=true;
  try{if(s){const old=G.f.map(f=>[f.x+(f.ox||0),tot(f)+(f.oy||0)]);unpack(s);replaySelf(G.f[1],h.filter(([n])=>n>s.ack&&n>NET.n-45).map(e=>e[1]),feed);tick++;NET.dry=0;NET.lag=Math.round((NET.n-s.ack)*16.7);
      G.f.forEach((f,i)=>{f.ox=glide(old[i][0]-f.x,420);f.oy=glide(old[i][1]-tot(f),300)})}
    else if((NET.dry=(NET.dry||0)+1)<14||G.phase!=='fight'){feed(G.f[1].in,m);step()}else{tick++;replaySelf(G.f[1],[m],feed)}}finally{quiet=false}
  for(const f of G.f){f.ox=(f.ox||0)*.85;f.oy=(f.oy||0)*.8}ease();
  if(s){replay(s.ev);announce()}
  if(NET.n%2===0)send({i:{n:NET.n,id:NET.m.id,h:h.slice(-32).map(e=>e[1])}})}

const send=p=>NET&&NET.room.presence(p).catch(()=>{});
// máy kia còn mở bản cũ, chọn võ sĩ không còn trong bản này: cho đứng tạm bằng võ sĩ đầu danh sách để trận vẫn vào được
const mkPick=(i,p)=>({i,nm:String(p.nm??'').slice(0,14)||CHARS[i].n,L:cleanL(i,p.L),X:cleanX(p.X),D:cleanD(p.D)});
const cleanPick=p=>p&&Number.isInteger(p.i)&&p.i>=0?mkPick(p.i<N?p.i:0,p):null;
const myPick=()=>({i:S.sel[0],nm:nameOf(S.sel[0]),L:myL(S.sel[0]),X:myX(),D:myD(S.sel[0])});
function netPeers(){
  if(!NET)return;if(NET.ffa)return peersF();const role=netHost()?'g':'h',all=NET.room.peers().filter(p=>!p.sameTab&&p.presence.c===NET.code&&p.presence.r===role);
  let o=all.find(p=>p.peer===NET.opp?.peer)||(NET.opp&&NET.m?null:all[0]);const had=NET.opp?.peer,now=Date.now();
  if(!o){if(NET.opp&&!NET.gone)NET.gone=now;return}
  NET.gone=0;const q=o.presence;window.TV?.mang(q);if(netGuest()&&q.t){NET.ffa=1;NET.coop=q.t===2;S.mode='ffa';selectUI();return peersF()}const pick=cleanPick(q.pick);
  if(netGuest()){const me=NET.room.peers().find(p=>p.sameTab)?.peer;if(q.w&&me&&q.w!==me){netLeave();return netMsg('Phòng đã đủ người','Tạo phòng khác để chơi nhé.')}}
  const changed=had!==o.peer||JSON.stringify(pick)!==JSON.stringify(NET.pick);NET.opp={peer:o.peer};NET.pick=pick;
  if(netHost()){if(had!==o.peer)send({w:o.peer});const i=q.i;
    if(NET.m&&i&&i.id===NET.m.id&&Array.isArray(i.h)&&Number.isInteger(i.n)){i.h.forEach((b,j)=>{const n=i.n-i.h.length+1+j;if(n>NET.got&&Number.isInteger(b)){NET.got=n;NET.q.push([n,b&16383])}})}}
  else{const m=q.m;if(m&&m.id!==NET.m?.id&&cleanPick(m.a)&&cleanPick(m.b)&&STAGES[window.TV?.st(m)??m.st])netStart(m);
    const g=q.g;if(NET.m&&g&&g.id===NET.m.id&&g.n>NET.F){NET.F=g.n;NET.snap=g;NET.at=now}}
  if(netHost()&&q.i)NET.at=now;
  if(changed&&screen==='select'&&S.mode==='net')oppSlot()}
function netStart(m){Object.assign(NET,{m,F:0,n:0,ack:0,got:0,q:[],gHeld:0,held:0,edge:0,hist:[],snap:null,ev:[],evN:0,seen:0,lastPh:'intro1',at:Date.now()});
  const a=cleanPick(m.a),b=cleanPick(m.b);ME=(netHost()?a:b).L;S.mi=0;audio();show('fight');pads();start(a.i,b.i,{stage:window.TV?.st(m)??m.st,L:[a.L,b.L]});G.f[0].nm=a.nm;G.f[1].nm=b.nm;hud(true)}
function netGo(){if(!netHost()||!NET.pick||window.TV?.cho())return;const m={id:(NET.m?.id||0)+1,a:myPick(),b:NET.pick,st:S.stage,...window.TV?.kem()};netStart(m);send({m,g:null})}
setInterval(()=>{if(!NET)return;const now=Date.now();
  // đánh trùm xong, chủ phòng đi rồi: cứ để yên bảng thưởng, không báo gì
  if(NET.coop&&NET.gone&&now-NET.gone>4000&&screen==='fight'&&G.phase==='end'){netLeave();const w=document.querySelector('#dlg .waith');if(w)w.textContent='Chủ phòng đã rời đi.';return}if(NET.gone&&now-NET.gone>4000){const m=NET.m;NET.opp=NET.pick=null;NET.gone=0;
    if(m&&screen==='fight'&&G.phase!=='end'){netLeave();netMsg(m.s?'Chủ phòng đã rời trận':'Đối thủ đã rời trận','Tạo phòng mới để đấu tiếp nhé.')}
    else if(netHost()){send({w:null});if(screen==='select')oppSlot()}else{netLeave();netMsg('Chủ phòng đã rời đi','Tạo phòng mới để đấu tiếp nhé.')}}
  if(!NET)return;if(screen==='fight'&&G.phase!=='end'){const slow=now-NET.at>1200;if(slow!==!!NET.slow){NET.slow=slow;say(slow?'Đang chờ đối thủ':'',slow?0:1)}}},500);

const ROOMHELP='Cả hai máy cần có mạng. Nếu chưa được, đổi giữa Wi-Fi và 4G, hoặc cho hai máy dùng chung một Wi-Fi rồi thử lại.';
function netMsg(t,p){show('title');demo();dlg(`<h2>${esc(t)}</h2><p>${esc(p)}</p><button class="big" data-net="enter">Nhập số phòng</button><button data-net="menu">Tạo phòng mới</button><button data-mode="two">Hai người chung một máy</button><button data-a="close">Đóng</button>`)}
// Tạo phòng hoặc nhập số phòng. Bàn phím số nằm ngay trong khung nên không phải bật bàn phím của máy; đủ 4 số là tự vào.
let codeIn='';
const padHTML=()=>`<div class="kp"><p>Nhập số phòng của bạn bè</p><div class="cells" aria-live="polite">${[0,1,2,3].map(i=>`<i${i===codeIn.length?' class="on"':''}>${codeIn[i]||''}</i>`).join('')}</div><div class="keys">${[1,2,3,4,5,6,7,8,9,0].map(n=>`<button data-num="${n}">${n}</button>`).join('')}<button data-num="x">Xóa</button></div></div>`;
function roomMenu(t,p,btns){codeIn='';dlg(`<h2>${t}</h2><div class="rooms">${btns?`<div class="mk"><p>${p}</p>${btns}</div>`:''}${padHTML()}</div><button data-a="close">Đóng</button>`);$('dlg').firstElementChild.classList.toggle('wide',!!btns)}
const netMenu=()=>roomMenu('Đấu qua mạng','Một người tạo phòng rồi đọc số phòng cho người kia.','<button class="big" data-net="new">Tạo phòng</button>');
const enterMenu=()=>roomMenu('Vào phòng');
function typeNum(n){if(codeIn.length>3)return;codeIn=n==='x'?codeIn.slice(0,-1):codeIn+n;document.querySelectorAll('#dlg .cells i').forEach((e,i)=>{e.textContent=codeIn[i]||'';e.className=i===codeIn.length?'on':''});if(codeIn.length===4){const c=codeIn;setTimeout(()=>{if(codeIn===c&&!$('dlg').hidden&&document.querySelector('#dlg .kp'))netJoin(c,'g')},180)}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-num]');if(b)typeNum(b.dataset.num)});
addEventListener('keydown',e=>{if($('dlg').hidden||!document.querySelector('#dlg .kp'))return;const n=/^\d$/.test(e.key)?e.key:e.key==='Backspace'?'x':'';if(n){e.preventDefault();e.stopImmediatePropagation();typeNum(n)}},true);
// Bảng số phòng ở máy người tạo: số thật to, ai vào thì hiện tên ngay
const roomWho=()=>(NET.ffa?(NET.seats||[]).map(s=>s.nm):NET.pick?[NET.pick.nm]:[]);
const whoHTML=()=>{const w=roomWho();return w.length?`<b>Đã vào:</b> ${w.map(esc).join(', ')}`:NET.coop?'Đang chờ bạn vào...':'Đang chờ mọi người vào...'};
function roomUI(){if(!netHost())return;dlg(`<div class="myroom"><p>${NET.coop?'Phòng đánh trùm':NET.ffa?'Phòng loạn đấu':'Phòng đấu đôi'}. Số phòng của bạn là</p><b class="num">${NET.code}</b><p>Bảo ${NET.coop?'một bạn':'mọi người'} mở game, bấm <b>Nhập số phòng</b> rồi bấm số này.</p><p class="who">${whoHTML()}</p>${NET.coop?`<p>Hai người cùng phe đánh ${esc(nameOf(LEVELS[19]))}.</p>`:''}</div><button class="big" data-net="go" ${roomWho().length?'':'hidden'}>Vào trận</button><div class="row"><button data-net="copy">Gửi link mời</button><button data-a="close">Chọn võ sĩ</button></div>`)}
function roomLive(){const e=document.querySelector('#dlg .myroom .who');if(!e||$('dlg').hidden||!NET)return;e.innerHTML=whoHTML();document.querySelector('#dlg [data-net=go]').hidden=!roomWho().length}
// Máy người vào: chờ thấy chủ phòng; lâu quá thì nhắc xem lại số nhưng vẫn tìm tiếp
function findUI(late){dlg(`<div class="finding"><h2>Đang vào phòng ${NET.code}</h2><p>${late?'Chưa thấy phòng này. Xem lại số phòng, và nhờ người tạo phòng giữ game đang mở.':'Chờ vài giây nhé.'}</p></div>${late?'<button class="big" data-net="enter">Nhập lại số</button>':''}<button data-net="cancel">Hủy</button>`)}
const found=()=>{if(NET?.opp&&netGuest()&&document.querySelector('#dlg .finding'))$('dlg').hidden=true};
let joinN=0;
async function netJoin(code,role){
  if(role==='g'&&otherVer(code)){location.href=OTHER+'#phong-'+code;return}
  const k=++joinN;netLeave();audio();dlg('<h2>Đang kết nối</h2><p>Chờ vài giây nhé.</p><button data-net="cancel">Hủy</button>');let room;
  try{roomP=roomP||window.claude?.use?.('room');const lobby=await later(Promise.resolve(roomP),20000);if(!lobby)throw 0;
    try{room=await later(lobby.join(code,role),12000)}catch(e){if(e?.code!=='not_permitted')throw e;room=lobby} // không cho phòng riêng thì dùng phòng chung, lọc theo mã
    if(!room.connected())await later(new Promise((y,n)=>{room.onConnection(c=>c&&y(),n)}),10000)
  }catch(e){if(k===joinN&&e?.code==='taken'&&role==='h')return netJoin(newCode(),'h');if(k===joinN){room?.leave?.();return netMsg('Chưa tới được máy chủ ghép phòng','Kiểm tra mạng của máy này, đổi giữa Wi-Fi và 4G rồi thử lại. Mã lỗi: '+(e?.code||e?.message||'?'))}if(room?.leave)room.leave().catch(()=>{});if(k===joinN)netMsg('Chưa kết nối được',ROOMHELP);return}
  if(k!==joinN){room.leave?.().catch(()=>{});return}
  S.mode='net';S.act=0;NET={room,code,role,opp:null,pick:null,m:null,gone:0,held:0,edge:0};
  send({c:code,r:role,pick:myPick()});if(role==='h'&&wantF)openF();
  NET.off=room.onPeers(()=>{netPeers();found()},()=>{if(NET?.room===room){netLeave();netMsg('Mất kết nối',ROOMHELP)}});
  const me=NET;
  if(role==='g')setTimeout(()=>{if(NET===me&&!NET.opp){const s=room.state();netLeave();netMsg('Không thấy phòng '+code,'Máy này đã có mạng nhưng chưa thấy chủ phòng. Kiểm tra lại mã, và nhờ chủ phòng mở lại game rồi giữ nguyên màn hình. Mã lỗi: G'+(+s.server)+' T'+s.relay)}},60000);
  if(role==='g')setTimeout(()=>{if(NET===me&&!NET.opp&&document.querySelector('#dlg .finding'))findUI(1)},9000);
  show('select');selectUI();if(role==='h')roomUI();else findUI();netPeers();found()}
function netLeave(){if(!NET)return;const n=NET;NET=null;n.off?.();n.room.presence({c:null,r:null,w:null,t:null,list:null,pick:null,m:null,g:null,i:null}).catch(()=>{});if(n.room.leave)n.room.leave().catch(()=>{});if(S.mode==='net'||n.ffa)S.mode='level'}
function netState(){const s=NET?.room.state?.();return s?'Máy chủ ghép phòng: '+(s.server?'đã nối':'chưa nối')+'. Trạm chuyển tiếp: '+(s.relay?'đã nối':'chưa nối')+'.':''}
setInterval(()=>{const e=$('netst');if(e)e.textContent=netState()},1000);
function oppHTML(){const p=NET?.pick;if(p){const c=CHARS[p.i];return`<div class="slot opp" data-opp="1"><canvas></canvas><div><label>Đối thủ</label><b class="big2">${esc(p.nm)}</b></div><div class="info"><b>${mvNames(p.i,p.L)}</b>${c.q?`<small>${c.q}</small>`:''}${bars(c)}</div></div>`}
  return`<div class="slot opp wait" data-opp="1"><label>${netHost()?'Số phòng, đọc cho đối thủ nhập':'Đang tìm chủ phòng, nhờ chủ phòng giữ game đang mở'}</label><b class="code" data-net="room">${NET?.code||''}</b>${netHost()?'<button data-net="copy">Gửi link mời</button>':''}<small id="netst">${netState()}</small></div>`}
function oppSlot(){roomLive();const o=document.querySelector('.slot.opp');if(!o)return;o.outerHTML=oppHTML();const c=document.querySelector('.slot.opp canvas');if(c)face(c,NET.pick.i,1,NET.pick.L,NET.pick.D);netFoot()}
function netFoot(){$('bgo').disabled=!netHost()||!NET?.pick;$('bgo').textContent=netGuest()?'Chờ chủ phòng bắt đầu':NET?.pick?'Vào trận':'Đang chờ đối thủ'}
document.addEventListener('click',e=>{const a=e.target.closest('[data-net]')?.dataset.net;if(!a)return;
  if(a==='menu')netMenu();else if(a==='new'){wantF=0;netJoin(newCode(),'h')}
  else if(a==='enter'){joinN++;if(NET){netLeave();show('title');demo()}enterMenu()}
  else if(a==='room')roomUI();else if(a==='go'){$('dlg').hidden=true;go()}
  else if(a==='cancel'){joinN++;$('dlg').hidden=true;if(NET){netLeave();show('title');demo()}}
  else if(a==='copy'){const b=e.target,t=LINK+'#phong-'+NET.code;if(navigator.share&&matchMedia('(pointer:coarse)').matches){navigator.share({title:document.title,text:'Vào đấu với mình nhé, số phòng '+NET.code,url:t}).catch(()=>{});return}(navigator.clipboard?.writeText(t)||Promise.reject()).then(()=>b.textContent='Đã chép',()=>{b.outerHTML=`<input readonly value="${t}" aria-label="Link mời">`})}});
const fromHash=()=>{const m=/^#phong-(\d{4})$/.exec(location.hash);if(m&&!(NET&&NET.code===m[1]))netJoin(m[1],'g')};
addEventListener('hashchange',fromHash);addEventListener('pagehide',netLeave);
