// ---------- Phòng đấu qua mạng cho bản GitHub Pages ----------
// Thay cho "room" của Claude: hai máy nối thẳng với nhau bằng WebRTC (thư viện PeerJS).
// Máy chủ PeerJS miễn phí chỉ giúp hai máy tìm thấy nhau; trạng thái trận đấu đi thẳng giữa hai máy.
// Chủ phòng giữ tên 'dccn3d-<mã>', khách gọi tới tên đó. Mỗi gói gửi cả trạng thái kèm số thứ tự, gói cũ bị bỏ.
(()=>{
const NS='dccn3d',rnd=()=>Math.random().toString(36).slice(2,12);
const SILENT=8000,GRACE=12000,TRY=12000;
function open(code,role){return new Promise((ok,fail)=>{
  const host=role==='h',hid=NS+'-'+code,id=host?hid:hid+'-'+rnd(),token=rnd()+rnd();
  const P={};let me={},seq=0,peer,cur=null,curAt=0,tryAt=0,why='absent',ready=false,left=false,hs=[],dead=[],conn=[],beat=Date.now(),timer;
  const up=()=>!!peer&&peer.open,tell=()=>hs.forEach(h=>h()),upd=()=>conn.forEach(f=>f(up()));
  const post=(c,o)=>{try{if(c.open&&!(c.dataChannel?.bufferedAmount>32768))c.send(o)}catch{}};
  const push=()=>{const o={s:++seq,p:me};for(const k in P)if(P[k].c)post(P[k].c,o)};
  function wire(c){
    c.on('open',()=>{if(left)return c.close();const old=P[c.peer];if(!old&&Object.keys(P).length>5)return c.close();
      P[c.peer]={c,s:0,at:Date.now(),gone:0,p:old?.p||null};if(old?.c&&old.c!==c)old.c.close();why='';post(c,{s:++seq,p:me})});
    c.on('data',m=>{const p=P[c.peer];if(!p||p.c!==c||!m||typeof m!=='object')return;p.at=Date.now();
      if(m.bye){delete P[c.peer];return tell()}
      if(!(m.s>p.s)||!m.p||typeof m.p!=='object')return;p.s=m.s;p.p=m.p;tell()});
    const lost=()=>{if(cur===c)cur=null;const p=P[c.peer];if(p&&p.c===c){p.c=null;p.gone=Date.now()}};
    c.on('close',lost);c.on('error',lost)}
  function make(){
    peer=new Peer(id,{token});
    peer.on('open',()=>{upd();if(!ready){ready=true;ok(room)}});
    peer.on('disconnected',upd);
    peer.on('connection',c=>{if(host)wire(c);else c.close()});
    peer.on('error',e=>{
      if(e.type==='peer-unavailable'){why='absent';cur?.close();cur=null;tryAt=Date.now()+2000;return}
      if(!ready){stop();fail(Object.assign(new Error(e.type),{code:e.type==='unavailable-id'?'taken':e.type}));return}
      if(e.type==='browser-incompatible'){stop();dead.forEach(f=>f(e))}})}
  function tick(){
    const now=Date.now();
    // máy vừa ngủ (chuyển sang app khác): đừng coi đối thủ là đã im lặng, và nối lại máy chủ vì đường cũ thường đã chết
    if(now-beat>4000){for(const k in P)P[k].at=now;if(ready&&peer.open)peer.disconnect()}
    beat=now;
    if(ready){if(peer.destroyed)make();else if(peer.disconnected)try{peer.reconnect()}catch{}}
    if(!host&&up()){
      if(cur&&!cur.open&&now-curAt>TRY){why='blocked';cur.close();cur=null}
      if(!cur&&now>tryAt){curAt=now;cur=peer.connect(hid,{reliable:false,serialization:'json'});if(cur)wire(cur)}}
    let ch=false;for(const k in P){const p=P[k];if(p.c&&now-p.at>SILENT){const c=p.c;p.c=null;p.gone=now;if(cur===c)cur=null;c.close()}
      if(!p.c&&now-p.gone>GRACE){delete P[k];ch=true}}
    if(ch)tell();push()}
  function stop(){left=true;clearInterval(timer);try{peer.destroy()}catch{}}
  const room={connected:up,why:()=>why,
    onConnection:f=>{conn.push(f);f(up())},
    onPeers:(f,d)=>{hs.push(f);if(d)dead.push(d);return()=>{hs=hs.filter(x=>x!==f);dead=dead.filter(x=>x!==d)}},
    peers:()=>[{peer:id,sameTab:true,presence:me},...Object.entries(P).filter(e=>e[1].p).map(([k,v])=>({peer:k,sameTab:false,presence:v.p}))],
    presence:async p=>{me={...me,...p};for(const k in me)if(me[k]===null)delete me[k];push()},
    leave:async()=>{if(left)return;left=true;clearInterval(timer);for(const k in P)if(P[k].c)post(P[k].c,{bye:1});setTimeout(stop,300)}};
  make();timer=setInterval(tick,500)})}
window.claude={use:async n=>n==='room'?{join:open}:null};
})();
