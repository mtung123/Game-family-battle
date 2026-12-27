// ---------- Đấu qua mạng ----------
// Chủ phòng chạy trận thật và gửi trạng thái; khách gửi phím bấm, tự đoán trước rồi chỉnh theo trạng thái nhận được.
// Mọi thứ đi qua "presence" của phòng, nên người chỉ có quyền xem cũng chơi được.
const LINK=location.href.split('#')[0];
let NET=null,roomP=null;
const BIT={l:1,r:2,d:4,u:8,p:16,k:32,s:64,n:128,w:256,g:2048},EDGE=2424;
const FK=['x','y','vx','vy','face','hp','gh','mt','guard','st','t','mv','inv','combo','stun','lie','done','wins','walk','flash','run','pd','ld','sT','grown','turn','pn','kn','wn','arm','wk','sv','et','ex'];
const PK=['k','x','y','vx','vy','g','r','dmg','push','kd','life','rot','s','spin','ground','rain','lift','bn','q','wv'];
const r2=v=>typeof v==='number'?Math.round(v*100)/100:v??null;
const netHost=()=>NET?.role==='h',netGuest=()=>NET?.role==='g';
const later=(p,ms)=>Promise.race([p,new Promise((_,n)=>setTimeout(()=>n(new Error('timeout')),ms))]);
function netPress(k,on){if(on)NET.edge|=BIT[k]&EDGE;if('lrdn'.includes(k))NET.held=on?NET.held|BIT[k]:NET.held&~BIT[k]}
function feed(n,m){for(const k of['l','r','d','n'])n[k]=m&BIT[k]?1:0;for(const k of['u','p','k','s','g'])if(m&BIT[k])n[k]=8;if(m&256)n.w=8;n.wk=m>>9&3}

function pack(){return{n:NET.F,id:NET.m.id,ack:NET.ack,ph:G.phase,pt:G.pt,rd:G.round,tm:G.time,sp:G.stop,sl:G.slow,
  f:G.f.map(f=>[...FK.map(k=>r2(f[k])),['l','r','d','u','p','k','s','n','w','g'].map(k=>+f.in[k]||0),r2(f.c.h)]),
  p:G.proj.slice(-10).map(p=>[p.own.side,...PK.map(k=>r2(p[k]))]),ev:NET.ev}}
function unpack(s){
  G.phase=s.ph;G.pt=s.pt;G.round=s.rd;G.time=s.tm;G.stop=s.sp;G.slow=s.sl;
  s.f.forEach((a,i)=>{const f=G.f[i];FK.forEach((k,j)=>f[k]=a[j]);['l','r','d','u','p','k','s','n','w','g'].forEach((k,j)=>f.in[k]=a[FK.length][j]);f.c.h=+a[FK.length+1]||1});
  G.proj=s.p.map(a=>{const p={own:G.f[a[0]]};PK.forEach((k,j)=>p[k]=a[j+1]);return p});
  if(s.ph==='ko'||s.ph==='end'||s.ph==='show'){const[a,b]=G.f;G.w=s.ph!=='ko'?(a.wins===b.wins?null:a.wins>b.wins?a:b):a.hp===b.hp?null:a.hp>b.hp?a:b}}
// Hiệu ứng xảy ra bên chủ phòng được ghi số thứ tự để khách phát lại đúng một lần
function record(...e){if(netHost()&&screen==='fight'){NET.ev.push([++NET.evN,...e.map(r2)]);if(NET.ev.length>14)NET.ev.shift()}}
function replay(ev){for(const[n,t,...a]of ev){if(n<=NET.seen)continue;NET.seen=n;
  if(t==='s'){if(Object.hasOwn(SFX,a[0]))sfx(a[0]);if(!calm&&a[0]==='big')G.shake=9;if(!calm&&a[0]==='hit')G.shake=4}
  else if(t==='p')pop(String(a[0]).slice(0,40),+a[1],+a[2],String(a[3]),+a[4]||0);else if(t==='d')puff(+a[0],+a[1],Math.min(20,+a[2]),String(a[3]),+a[4]||0)}}
function announce(){const k=G.phase+G.round;if(k===NET.lastPh)return;NET.lastPh=k;
  if(G.phase==='intro'){say('Hiệp '+G.round);hud(true)}else if(G.phase==='fight')say('Đánh!',700);else if(G.phase==='ko')koText();else if(G.phase==='end'){hud(true);end()}}

function netStep(){
  const m=NET.held|NET.edge|S.wk[0]<<9;NET.edge=0;
  if(netHost()){feed(G.f[0].in,m);const q=NET.q;let g=NET.gHeld;
    if(q.length){g=0;for(let i=q.length>6?2:1;i--;){const e=q.shift();g=(g&EDGE)|e[1];NET.ack=e[0]}NET.gHeld=g&1671}
    feed(G.f[1].in,g);step();NET.F++;if(NET.F%2===0||G.phase==='end')send({g:pack()});return}
  const h=NET.hist;h.push([++NET.n,m]);if(h.length>90)h.shift();
  const s=NET.snap;NET.snap=null;quiet=true;
  try{if(s){const old=G.f.map(f=>f.x+(f.ox||0)),t0=tick;unpack(s);for(const[n,b]of h)if(n>s.ack&&n>NET.n-45){feed(G.f[1].in,b);step()}tick=t0+1;
      G.f.forEach((f,i)=>{const d=old[i]-f.x;f.ox=Math.abs(d)<140?d:0})}
    else{feed(G.f[1].in,m);step()}}finally{quiet=false}
  for(const f of G.f)f.ox=(f.ox||0)*.8;
  if(s){replay(s.ev);announce()}
  if(NET.n%2===0)send({i:{n:NET.n,id:NET.m.id,h:h.slice(-32).map(e=>e[1])}})}

const send=p=>NET&&NET.room.presence(p).catch(()=>{});
const cleanPick=p=>p&&Number.isInteger(p.i)&&p.i>=0&&p.i<=N?{i:p.i,nm:String(p.nm??'').slice(0,14)||CHARS[p.i].n}:null;
const myPick=()=>({i:S.sel[0],nm:nameOf(S.sel[0])});
function netPeers(){
  if(!NET)return;if(NET.ffa)return peersF();const role=netHost()?'g':'h',all=NET.room.peers().filter(p=>!p.sameTab&&p.presence.c===NET.code&&p.presence.r===role);
  let o=all.find(p=>p.peer===NET.opp?.peer)||(NET.opp&&NET.m?null:all[0]);const had=NET.opp?.peer,now=Date.now();
  if(!o){if(NET.opp&&!NET.gone)NET.gone=now;return}
  NET.gone=0;const q=o.presence;if(netGuest()&&q.t){NET.ffa=1;S.mode='ffa';selectUI();return peersF()}const pick=cleanPick(q.pick);
  if(netGuest()){const me=NET.room.peers().find(p=>p.sameTab)?.peer;if(q.w&&me&&q.w!==me){netLeave();return netMsg('Phòng đã đủ người','Tạo phòng khác để chơi nhé.')}}
  const changed=had!==o.peer||JSON.stringify(pick)!==JSON.stringify(NET.pick);NET.opp={peer:o.peer};NET.pick=pick;
  if(netHost()){if(had!==o.peer)send({w:o.peer});const i=q.i;
    if(NET.m&&i&&i.id===NET.m.id&&Array.isArray(i.h)&&Number.isInteger(i.n)){i.h.forEach((b,j)=>{const n=i.n-i.h.length+1+j;if(n>NET.got&&Number.isInteger(b)){NET.got=n;NET.q.push([n,b&4095])}})}}
  else{const m=q.m;if(m&&m.id!==NET.m?.id&&cleanPick(m.a)&&cleanPick(m.b)&&STAGES[m.st])netStart(m);
    const g=q.g;if(NET.m&&g&&g.id===NET.m.id&&g.n>NET.F){NET.F=g.n;NET.snap=g;NET.at=now}}
  if(netHost()&&q.i)NET.at=now;
  if(changed&&screen==='select'&&S.mode==='net')oppSlot()}
function netStart(m){Object.assign(NET,{m,F:0,n:0,ack:0,got:0,q:[],gHeld:0,held:0,edge:0,hist:[],snap:null,ev:[],evN:0,seen:0,lastPh:'intro1',at:Date.now()});
  const a=cleanPick(m.a),b=cleanPick(m.b);audio();show('fight');pads();start(a.i,b.i,{stage:m.st});G.f[0].nm=a.nm;G.f[1].nm=b.nm;hud(true)}
function netGo(){if(!netHost()||!NET.pick)return;const m={id:(NET.m?.id||0)+1,a:myPick(),b:NET.pick,st:S.stage};netStart(m);send({m,g:null})}
setInterval(()=>{if(!NET)return;const now=Date.now();if(NET.gone&&now-NET.gone>4000){const m=NET.m;NET.opp=NET.pick=null;NET.gone=0;
    if(m&&screen==='fight'&&G.phase!=='end'){netLeave();netMsg(m.s?'Chủ phòng đã rời trận':'Đối thủ đã rời trận','Tạo phòng mới để đấu tiếp nhé.')}
    else if(netHost()){send({w:null});if(screen==='select')oppSlot()}else{netLeave();netMsg('Chủ phòng đã rời đi','Tạo phòng mới để đấu tiếp nhé.')}}
  if(!NET)return;if(screen==='fight'&&G.phase!=='end'){const slow=now-NET.at>1200;if(slow!==!!NET.slow){NET.slow=slow;say(slow?'Đang chờ đối thủ':'',slow?0:1)}}},500);

const ROOMHELP='Cả hai máy cần có mạng. Nếu chưa được, đổi giữa Wi-Fi và 4G, hoặc cho hai máy dùng chung một Wi-Fi rồi thử lại.';
function netMsg(t,p){show('title');demo();dlg(`<h2>${esc(t)}</h2><p>${esc(p)}</p><button class="big" data-net="menu">Đấu qua mạng</button><button data-mode="two">Hai người chung một máy</button><button data-a="close">Đóng</button>`)}
function netMenu(){dlg(`<h2>Đấu qua mạng</h2><p>Một người tạo phòng, người kia nhập mã để vào.</p><button class="big" data-net="new">Tạo phòng</button><div class="row join"><input id="code" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="Mã 4 số" aria-label="Mã phòng"><button data-net="join">Vào phòng</button></div><p class="note">${ROOMHELP}</p><button data-a="close">Đóng</button>`)}
let joinN=0;const newCode=()=>String(1000+Math.floor(Math.random()*9000));
async function netJoin(code,role){
  const k=++joinN;netLeave();audio();dlg('<h2>Đang kết nối</h2><p>Chờ vài giây nhé.</p><button data-net="cancel">Hủy</button>');let room;
  try{roomP=roomP||window.claude?.use?.('room');const lobby=await later(Promise.resolve(roomP),20000);if(!lobby)throw 0;
    try{room=await later(lobby.join(code,role),12000)}catch(e){if(e?.code!=='not_permitted')throw e;room=lobby} // không cho phòng riêng thì dùng phòng chung, lọc theo mã
    if(!room.connected())await later(new Promise((y,n)=>{room.onConnection(c=>c&&y(),n)}),10000)
  }catch(e){if(k===joinN&&e?.code==='taken'&&role==='h')return netJoin(newCode(),'h');if(k===joinN){room?.leave?.();return netMsg('Chưa tới được máy chủ ghép phòng','Kiểm tra mạng của máy này, đổi giữa Wi-Fi và 4G rồi thử lại. Mã lỗi: '+(e?.code||e?.message||'?'))}if(room?.leave)room.leave().catch(()=>{});if(k===joinN)netMsg('Chưa kết nối được',ROOMHELP);return}
  if(k!==joinN){room.leave?.().catch(()=>{});return}
  S.mode='net';S.act=0;NET={room,code,role,opp:null,pick:null,m:null,gone:0,held:0,edge:0};
  send({c:code,r:role,pick:myPick()});if(role==='h'&&wantF)openF();
  NET.off=room.onPeers(()=>netPeers(),()=>{if(NET?.room===room){netLeave();netMsg('Mất kết nối',ROOMHELP)}});
  const me=NET;
  if(role==='g')setTimeout(()=>{if(NET===me&&!NET.opp){const s=room.state();netLeave();netMsg('Không thấy phòng '+code,'Máy này đã có mạng nhưng chưa thấy chủ phòng. Kiểm tra lại mã, và nhờ chủ phòng mở lại game rồi giữ nguyên màn hình. Mã lỗi: G'+(+s.server)+' T'+s.relay)}},60000);
  show('select');selectUI();netPeers()}
function netLeave(){if(!NET)return;const n=NET;NET=null;n.off?.();n.room.presence({c:null,r:null,w:null,t:null,list:null,pick:null,m:null,g:null,i:null}).catch(()=>{});if(n.room.leave)n.room.leave().catch(()=>{});if(S.mode==='net'||n.ffa)S.mode='level'}
function netState(){const s=NET?.room.state?.();return s?'Máy chủ ghép phòng: '+(s.server?'đã nối':'chưa nối')+'. Trạm chuyển tiếp: '+(s.relay?'đã nối':'chưa nối')+'.':''}
setInterval(()=>{const e=$('netst');if(e)e.textContent=netState()},1000);
function oppHTML(){const p=NET?.pick;if(p){const c=CHARS[p.i];return`<div class="slot opp" data-opp="1"><canvas></canvas><div><label>Đối thủ</label><b class="big2">${esc(p.nm)}</b></div><div class="info"><b>${c.boss?'3 tuyệt chiêu, hóa khổng lồ':c.mv}</b>${c.q?`<small>${c.q}</small>`:''}${bars(c)}</div></div>`}
  return`<div class="slot opp wait" data-opp="1"><label>${netHost()?'Gửi mã này cho đối thủ':'Đang tìm chủ phòng, nhờ chủ phòng giữ game đang mở'}</label><b class="code">${NET?.code||''}</b>${netHost()?'<button data-net="copy">Gửi link mời</button>':''}<small id="netst">${netState()}</small></div>`}
function oppSlot(){const o=document.querySelector('.slot.opp');if(!o)return;o.outerHTML=oppHTML();const c=document.querySelector('.slot.opp canvas');if(c)face(c,NET.pick.i,1);netFoot()}
function netFoot(){$('bgo').disabled=!netHost()||!NET?.pick;$('bgo').textContent=netGuest()?'Chờ chủ phòng bắt đầu':NET?.pick?'Vào trận':'Đang chờ đối thủ'}
document.addEventListener('click',e=>{const a=e.target.closest('[data-net]')?.dataset.net;if(!a)return;
  if(a==='menu')netMenu();else if(a==='new'){wantF=0;netJoin(newCode(),'h')}
  else if(a==='join'){const v=$('code').value.replace(/\D/g,'');if(v.length===4)netJoin(v,'g');else $('code').focus()}
  else if(a==='cancel'){joinN++;$('dlg').hidden=true}
  else if(a==='copy'){const b=e.target,t=LINK+'#phong-'+NET.code;if(navigator.share&&matchMedia('(pointer:coarse)').matches){navigator.share({title:document.title,text:'Vào đấu với mình nhé, mã phòng '+NET.code,url:t}).catch(()=>{});return}(navigator.clipboard?.writeText(t)||Promise.reject()).then(()=>b.textContent='Đã chép',()=>{b.outerHTML=`<input readonly value="${t}" aria-label="Link mời">`})}});
const fromHash=()=>{const m=/^#phong-(\d{4})$/.exec(location.hash);if(m&&!(NET&&NET.code===m[1]))netJoin(m[1],'g')};
addEventListener('hashchange',fromHash);addEventListener('pagehide',netLeave);
