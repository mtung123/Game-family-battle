// ---------- Phòng chơi online của Sàn đấu súng bọt ----------
// Lấy từ room.js của Đại chiến cả nhà, đổi tên phòng và nâng số khách lên 12 cho trận 5v5.
// Hai máy tìm và nói chuyện với nhau theo hai đường cùng lúc:
//  1. Đường thẳng (WebRTC, thư viện PeerJS): nhanh nhất, nhưng mạng 4G/5G hay chặn.
//  2. Trạm chuyển tiếp (MQTT công cộng miễn phí): chậm hơn, gửi thưa. Dùng khi đường thẳng chưa có hoặc bị đứt.
//     Trạm công cộng không giữ bí mật: chỉ có tên võ sĩ, lựa chọn và trạng thái trận đi qua đó.
// Chủ phòng giữ tên 'sdsb-<mã>', khách gọi tới tên đó. Mỗi gói gửi cả trạng thái kèm số thứ tự, gói cũ bị bỏ.
(()=>{
const NS=window.SD_NS||'sdsb',rnd=()=>Math.random().toString(36).slice(2,12);
const STALE=4000,QUIET=450,GONE=20000,TRY=12000,SLOW=75,MAXG=12;
const BROKERS=window.SD_BROKERS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
// STUN tìm địa chỉ ngoài; TURN là trạm chuyển tiếp công cộng miễn phí (PeerJS và Open Relay, khóa công khai)
const ICE=[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'},
  {urls:['turn:staticauth.openrelay.metered.ca:443','turns:staticauth.openrelay.metered.ca:443?transport=tcp'],username:'1924992000',credential:'kLtxwbSKi3/Nk7ISUdNoDJpH10g='}];
// MQTT 3.1.1 tối giản: chỉ nối, đăng ký và gửi kiểu QoS 0
const enc=new TextEncoder(),dec=new TextDecoder(),str=t=>{const b=enc.encode(t);return[b.length>>8,b.length&255,...b]};
const pkt=(type,...parts)=>{const n=parts.reduce((a,p)=>a+p.length,0),h=[type];let x=n;do{h.push(x>127?x%128|128:x);x=x>>7}while(x);const o=new Uint8Array(h.length+n);o.set(h);let i=h.length;for(const p of parts){o.set(p,i);i+=p.length}return o};
function mqtt(url,sub,onMsg,onUp){
  let ws,on=false,end=false,retry=0,heard=0,pinged=0,buf=new Uint8Array(0);
  const put=(...a)=>{try{if(ws.readyState===1&&ws.bufferedAmount<6000)ws.send(pkt(...a))}catch{}};
  function drop(){const w=ws;ws=null;retry=Date.now()+3000;if(w){w.onopen=w.onmessage=w.onclose=w.onerror=null;try{w.close()}catch{}}if(on){on=false;onUp()}}
  function start(){buf=new Uint8Array(0);heard=Date.now();try{ws=new WebSocket(url,['mqtt'])}catch{return drop()}ws.binaryType='arraybuffer';
    ws.onopen=()=>put(0x10,str('MQTT'),[4,2,0,60],str('dc'+rnd()+rnd()));ws.onclose=ws.onerror=drop;
    ws.onmessage=e=>{heard=Date.now();const a=new Uint8Array(e.data),b=new Uint8Array(buf.length+a.length);b.set(buf);b.set(a,buf.length);buf=b;
      for(;;){let n=0,k=1,sh=0;for(;;){if(k>=buf.length||k>4)return;const c=buf[k++];n|=(c&127)<<sh;sh+=7;if(c<128)break}
        if(buf.length<k+n)return;const t=buf[0]>>4,d=buf.subarray(k,k+n);buf=buf.slice(k+n);
        if(t===2){if(d[1])return drop();put(0x82,[0,1],str(sub),[0])}
        else if(t===9){on=true;onUp()}
        else if(t===3){const L=d[0]<<8|d[1];let m;try{m=JSON.parse(dec.decode(d.subarray(2+L)))}catch{continue}onMsg(dec.decode(d.subarray(2,2+L)),m)}}}}
  start();
  return{up:()=>on,send:(topic,o)=>{if(on)put(0x30,str(topic),enc.encode(JSON.stringify(o)))},kick:drop,
    tick(now){if(end)return;if(!ws){if(now>retry)start();return}if(now-heard>(on?25000:9000))return drop();if(on&&now-pinged>10000){pinged=now;put(0xC0)}},
    stop(){end=true;drop()}}}
function open(code,role){return new Promise((ok,fail)=>{
  const host=role==='h',hid=NS+'-'+code,id=host?hid:hid+'-'+rnd(),token=rnd()+rnd();
  // P: máy bên kia; c là đường thẳng (null thì qua trạm), b trạm nghe thấy gần nhất, s số gói mới nhất, at lần cuối nghe thấy
  const P={},T=NS+'/'+code+'/',mine=host?T+'h':T+'g/'+id.slice(hid.length+1),fresh=()=>({c:null,b:0,s:0,at:0,cat:0,p:null});
  let me={},seq=0,peer,pfail=false,cur=null,curAt=0,tryAt=0,tries=0,ready=false,left=false,hs=[],dead=[],conn=[],beat=Date.now(),timer,relAt=0,relT=0,mqAt=0,sigAt=0;
  if(!host)P[hid]=fresh();
  const pup=()=>!!peer&&peer.open,mup=()=>MQ.some(q=>q.up()),up=()=>pup()||mup(),tell=()=>hs.forEach(h=>h()),upd=()=>{conn.forEach(f=>f(up()));go()};
  // chủ phòng chờ PeerJS trả lời trước để biết mã có ai dùng chưa; PeerJS hỏng thì dùng trạm
  function go(){if(ready||left)return;if(mup()&&!mqAt)mqAt=Date.now();if(pup()||mqAt&&(pfail||Date.now()-mqAt>4000)){ready=true;ok(room)}}
  const MQ=BROKERS.map((u,b)=>mqtt(u,host?T+'g/+':T+'h',(t,m)=>got(host?hid+'-'+t.slice(T.length+2):hid,m,null,b),upd));
  const direct=(c,o)=>{try{if(c.open&&!(c.dataChannel?.bufferedAmount>6000))c.send(o)}catch{}};
  // đường truyền đang nghẽn thì bỏ gói này (gói sau mới hơn), đừng xếp hàng thành trễ. Đường thẳng im quá QUIET thì gửi kèm qua trạm ngay.
  // slow: nhịp nửa giây gửi qua mọi trạm; còn lại chỉ gửi qua trạm đang nghe thấy đối thủ
  function push(slow){const o={s:++seq,p:me};let r=host&&!Object.keys(P).length;const to=new Set();for(const k in P){if(P[k].c)direct(P[k].c,o);if(!P[k].c||Date.now()-P[k].cat>QUIET){r=true;to.add(P[k].b)}}
    if(!r)return;const wait=(slow?450:SLOW)-(Date.now()-relAt);
    if(wait>0){if(!slow&&!relT)relT=setTimeout(()=>{relT=0;push()},wait);return}
    relAt=Date.now();MQ.forEach((q,b)=>{if(slow||!to.size||to.has(b))q.send(mine,o)})}
  function got(k,m,c,b){
    if(left||!m||typeof m!=='object')return;let p=P[k];
    if(m.bye){if(p){if(host)delete P[k];else Object.assign(p,fresh());tell()}return}
    if(!p){if(!host||!k.startsWith(hid+'-')||Object.keys(P).length>=MAXG)return;p=P[k]=fresh()}
    p.at=Date.now();if(c&&p.c===c)p.cat=p.at;
    if(!(m.s>p.s)||!m.p||typeof m.p!=='object')return;p.s=m.s;p.p=m.p;if(!c)p.b=b;tell()}
  function wire(c){
    c.on('open',()=>{const p=P[c.peer]||(host&&c.peer.startsWith(hid+'-')&&Object.keys(P).length<MAXG?P[c.peer]=fresh():null);
      if(left||!p)return c.close();const old=p.c;p.c=c;p.at=p.cat=Date.now();if(old&&old!==c)old.close();tries=0;direct(c,{s:++seq,p:me})});
    c.on('data',m=>got(c.peer,m,c));
    const lost=()=>{if(cur===c)cur=null;const p=P[c.peer];if(p&&p.c===c)p.c=null};
    c.on('close',lost);c.on('error',lost)}
  function make(){
    peer=new Peer(id,{...(window.SD_PEER||{}),token,config:{iceServers:ICE,sdpSemantics:'unified-plan'}});
    peer.on('open',upd);peer.on('disconnected',upd);
    peer.on('connection',c=>{if(host)wire(c);else c.close()});
    peer.on('error',e=>{
      if(e.type==='peer-unavailable'){tryAt=Date.now()+2000;const c=cur;cur=null;c?.close();return}
      if(e.type==='webrtc')return;
      if(!ready&&e.type==='unavailable-id'){stop();return fail(Object.assign(new Error('taken'),{code:'taken'}))}
      pfail=true;go()})}
  function tick(){
    const now=Date.now();
    // máy vừa ngủ (chuyển sang app khác): đừng coi đối thủ là đã im lặng, và nối lại máy chủ vì đường cũ thường đã chết
    if(now-beat>4000){for(const k in P){const p=P[k];if(p.at)p.at=now;p.cat=now}tries=0;sigAt=0;if(pup())peer.disconnect();MQ.forEach(q=>q.kick())}
    beat=now;MQ.forEach(q=>q.tick(now));go();
    if(ready&&now>sigAt){if(peer.destroyed){sigAt=now+4000;make()}else if(peer.disconnected){sigAt=now+4000;try{peer.reconnect()}catch{}}}
    // đã nói chuyện được qua trạm thì sau 3 lần chỉ thử lại đường thẳng mỗi 25 giây
    if(!host&&pup()){const h=P[hid];
      if(cur&&!cur.open&&now-curAt>TRY){const c=cur;cur=null;c.close()}
      if(!cur&&!h.c&&now>tryAt&&(!h.p||tries<3||now-curAt>25000)){tries++;curAt=now;try{cur=peer.connect(hid,{reliable:false,serialization:'json'})||null;if(cur)wire(cur)}catch{cur=null;tryAt=now+4000}}}
    let ch=false;for(const k in P){const p=P[k];if(p.c&&now-p.cat>STALE){const c=p.c;p.c=null;if(cur===c)cur=null;c.close()}
      if(p.p&&now-p.at>GONE){if(host)delete P[k];else p.p=null;ch=true}}
    if(ch)tell();push(true)}
  function stop(){left=true;clearInterval(timer);clearTimeout(relT);MQ.forEach(q=>q.stop());try{peer.destroy()}catch{}}
  const room={connected:up,
    state:()=>({server:pup(),relay:MQ.filter(q=>q.up()).length,direct:Object.values(P).some(p=>p.c)}),
    onConnection:f=>{conn.push(f);f(up())},
    onPeers:(f,d)=>{hs.push(f);if(d)dead.push(d);return()=>{hs=hs.filter(x=>x!==f);dead=dead.filter(x=>x!==d)}},
    peers:()=>[{peer:id,sameTab:true,presence:me},...Object.entries(P).filter(e=>e[1].p).map(([k,v])=>({peer:k,sameTab:false,presence:v.p}))],
    presence:async p=>{me={...me,...p};for(const k in me)if(me[k]===null)delete me[k];push()},
    leave:async()=>{if(left)return;left=true;clearInterval(timer);clearTimeout(relT);for(const k in P)if(P[k].c)direct(P[k].c,{bye:1});MQ.forEach(q=>q.send(mine,{bye:1}));setTimeout(stop,300)},
    quit:stop};
  make();timer=setInterval(tick,500);
  setTimeout(()=>{if(!ready&&!left){stop();fail(Object.assign(new Error('network'),{code:'network'}))}},11000)})}
window.SanDauRoom={join:open};
})();
