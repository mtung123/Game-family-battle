/* Thi online bằng mã phòng. Bản web nối thẳng máy với máy (PeerJS) và chạy song song một đường dự phòng qua máy chủ trung chuyển MQTT công cộng.
   Khung claude.ai chặn cả hai, nên ở đó chỉ có đường dẫn sang bản web. */
const WEB='https://mtung123.github.io/Game-family-battle/tiem-banh/',ONWEB=/(^|\.)github\.io$|^localhost$|^127\./.test(location.hostname),NPRIZE=[80,40,20];
const BROKERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://mqtt.eclipseprojects.io:443/mqtt'];
const enc=new TextEncoder(),dec=new TextDecoder();
function mqLink(url,topic,got,live){ // MQTT 3.1.1, chỉ QoS 0
 let ws,ping,dead=false,ok=false,tries=0;const str=s=>{const b=enc.encode(s);return[b.length>>8,b.length&255,...b]};
 const pkt=(h,body)=>{let n=body.length;const l=[];do{let b=n%128;n=n>>7;if(n)b|=128;l.push(b)}while(n);ws.send(new Uint8Array([h,...l,...body]))};
 const open=()=>{if(dead)return;try{ws=new WebSocket(url,'mqtt')}catch{return}ws.binaryType='arraybuffer';let buf=new Uint8Array(0);
  ws.onopen=()=>pkt(0x10,[...str('MQTT'),4,2,0,30,...str('tb'+Math.random().toString(36).slice(2,14))]);
  ws.onmessage=e=>{const a=new Uint8Array(e.data),j=new Uint8Array(buf.length+a.length);j.set(buf);j.set(a,buf.length);buf=j;
   for(;;){if(buf.length<2)return;let n=0,m=1,i=1,b;do{if(i>=buf.length)return;b=buf[i++];n+=(b&127)*m;m*=128}while(b&128&&i<5);if(buf.length<i+n)return;const t=buf[0]>>4,p=buf.slice(i,i+n);buf=buf.slice(i+n);
    if(t===2&&p[1]===0){pkt(0x82,[0,1,...str(topic+'/+'),0])}
    if(t===9){ok=true;tries=0;clearInterval(ping);ping=setInterval(()=>{try{pkt(0xC0,[])}catch{}},20000);live()}
    if(t===3){const q=p[0]<<8|p[1];if(p.length<16000)try{got(JSON.parse(dec.decode(p.slice(2+q))))}catch{}}}};
  ws.onclose=()=>{ok=false;clearInterval(ping);if(!dead)setTimeout(open,Math.min(8000,1000*2**tries++))}};open();
 return{send(id,o){if(ok&&ws.readyState===1)pkt(0x30,[...str(topic+'/'+id),...enc.encode(JSON.stringify(o))])},get ok(){return ok},close(){dead=true;clearInterval(ping);try{ws.close()}catch{}}}}
let NET=null,netMsg='';const GONE=25000;
const rid=()=>Math.random().toString(36).slice(2,12);
const script=u=>new Promise((r,j)=>{if(window.Peer)return r();const e=document.createElement('script');e.src=u;e.onload=r;e.onerror=j;document.head.append(e)});
// mỗi máy phát trạng thái đầy đủ của mình; chủ phòng chuyển tiếp cho các máy khác
function openRoom(code,host){const N=NET={code,host,id:rid(),q:1,r:0,go:null,peers:{},conns:[],links:[],st:'lobby',step:0,v:0,cake:null,t0:Date.now(),seen:{}};
 const got=(m,from)=>{if(NET!==N||!m||typeof m!=='object')return;if(Array.isArray(m.all)){if(!host)m.all.slice(0,4).forEach(q=>got(q));return}const id=String(m.id||'');if(!/^[a-z0-9]{6,12}$/.test(id)||id===N.id)return;const q=int(m.q,0,0,1e9);if(q<=(N.seen[id]??-1))return;if(!(id in N.seen)&&Object.keys(N.seen).length>30)return;N.seen[id]=q;
  if(m.bye){const p=N.peers[id];if(p){p.bye=1;if(!p.inGame)delete N.peers[id];if(p.host&&!host)N.lost=1}return netDraw()}
  const old=N.peers[id];if(!old&&Object.keys(N.peers).length>5)return;const st=['lobby','play','done'].includes(m.st)?m.st:'lobby';
  const p=N.peers[id]={id,host:!!m.host,me:okMe(m.me),st,r:int(m.r,0,0,1e6),step:int(m.step,0,0,20),v:clamp(+m.v||0,0,1),cake:st==='done'?(old?.cakeR===m.r&&old.cake||okCake(m.cake)):null,cakeR:m.r,seen:Date.now(),raw:m,t:old?.t||Date.now()};
  if(st==='done'&&old&&old.st!=='done'&&S.net&&p.r===N.r&&S.scene!=='wait')toast(nm(p)+' đã làm xong bánh!');
  if(p.host&&!host){N.lost=0;const g=m.go;N.ids=Array.isArray(m.ids)?m.ids.slice(0,3).map(String):[];if(SEA[m.sea]&&S.scene==='lobby'&&m.sea!==S.sea)setSea(m.sea);
   if(g&&g.r>N.r&&SEA[g.sea]&&Array.isArray(g.ids)&&g.ids.includes(N.id)&&S.scene==='lobby'&&okHint(g))netBegin({r:int(g.r,1,1,1e6),sea:g.sea,h:g.h,ids:g.ids.slice(0,3).map(String)})}
  if(host&&from)netSend();netDraw()};
 const join=c=>{c.on('open',()=>{N.conns.push(c);netSend()});c.on('data',m=>got(m,c));const off=()=>{N.conns=N.conns.filter(q=>q!==c)};c.on('close',off);c.on('error',off)};
 script('peerjs.min.js').then(()=>{const mk=()=>{if(NET!==N)return;const p=N.peer=host?new Peer('tb4m-'+code):new Peer();let c=null;const dial=()=>{if(NET!==N||N.peer!==p)return;if(!c?.open){c?.close();c=p.connect('tb4m-'+code,{reliable:true});join(c)}setTimeout(dial,7000)};
   p.on('open',()=>{N.up=1;if(!host)dial();netDraw()});p.on('connection',c=>{if(host&&N.conns.length<4)join(c);else c.close()});p.on('disconnected',()=>setTimeout(()=>{if(NET===N&&!p.destroyed)try{p.reconnect()}catch{}},2000));
   p.on('error',e=>{if(NET!==N)return;if(host&&e.type==='unavailable-id'&&!Object.keys(N.peers).length&&!N.up){netLeave();openRoom(newCode(),true);return go('lobby')}if(['network','server-error','socket-error'].includes(e.type)&&p.destroyed)setTimeout(mk,4000)})};mk()}).catch(()=>{});
 N.links=BROKERS.map(u=>mqLink(u,'tiembanh4mua/'+code,got,()=>{N.up=1;netSend();netDraw()}));
 N.tick=setInterval(()=>{if(NET!==N)return;netSend();const t=Date.now();for(const p of Object.values(N.peers))if(t-p.seen>GONE&&!p.inGame)delete N.peers[p.id];netDraw()},2000)}
const newCode=()=>String(10000+rnd(90000));
const okHint=g=>g.h?.length===2&&g.h.every(i=>Number.isInteger(i)&&SEA[g.sea].hint[i]);
const nm=p=>p.me.n||'Bạn chơi cùng';
const gone=p=>!p||p.bye||Date.now()-p.seen>GONE;
function netSend(x){const N=NET;if(!N)return;const m={id:N.id,q:N.q++,me:S.me,st:N.st,r:N.r,step:N.step,...x};if(N.st==='done'){m.v=N.v;m.cake=N.cake}if(N.host){m.host=1;m.sea=S.sea;m.go=N.go;m.ids=[N.id,...Object.keys(N.peers).slice(0,2)]}
 for(const l of N.links)l.send(N.id,m);const all=N.host?{all:[m,...Object.values(N.peers).map(p=>p.raw)]}:m;for(const c of N.conns)if(c.open)try{c.send(all)}catch{}}
function netLeave(){const N=NET;if(!N)return;netSend({bye:1});NET=null;S.net=0;clearInterval(N.tick);setTimeout(()=>{N.links.forEach(l=>l.close());try{N.peer?.destroy()}catch{}},400)}
function netStep(s){const N=NET;if(!N)return;if(['title','net','shop','hall','quest','me','shelf','comp'].includes(s))return netLeave();const i=sea().flow.indexOf(s);if(S.net&&i>=0){N.step=i+1;netSend()}}
function netBegin(g){const N=NET;N.r=g.r;N.st='play';N.step=0;N.cake=null;N.ids2=g.ids;for(const p of Object.values(N.peers))p.inGame=g.ids.includes(p.id);N.names=Object.fromEntries(Object.values(N.peers).map(p=>[p.id,p]));setSea(g.sea);S.net=1;S.mode='comp';S.o=quiz(g.h.map(i=>sea().hint[i]));netSend();tune([523,659,784]);go('brief')}
function netDone(v){const N=NET;N.st='done';N.v=clamp(v,0,1);N.cake=slim(S.cake,350);netSend();go('wait')}
const rivals=()=>NET.ids2.filter(i=>i!==NET.id).map(i=>NET.peers[i]||{...NET.names[i],bye:1,seen:0}).filter(p=>p.me);
const isDone=p=>p.st==='done'&&p.r===NET.r&&p.cake;
function netEnd(){const ok=rivals().filter(isDone);S.net=1;if(!ok.length){S.coins+=NPRIZE[2];save();netMsg=`Các bạn khác đã rời phòng nên không xếp hạng được. Bạn vẫn nhận ${NPRIZE[2]} xu.`;return back2lobby()}
 S.pod=[{me:1,look:S.me,v:NET.v,cake:S.cake},...ok.map(p=>({name:nm(p),look:p.me,v:p.v,cake:p.cake}))].sort((a,b)=>b.v-a.v);const r=S.pod.findIndex(p=>p.me);bump('comp');S.coins+=NPRIZE[r];if(!r)S.wins++;S.shelf=[S.cake,...S.shelf].slice(0,24);save();tune(r?[440,523]:[523,659,784,1047]);go('podium');puff(A.x,A.y,'#ffd23f',30,280)}
function back2lobby(){if(!NET)return go('net');NET.st='lobby';S.net=0;for(const p of Object.values(NET.peers))p.inGame=false;netSend();go('lobby')}
const saveLink=()=>{const o=S.shelf;S.shelf=o.slice(0,3);const v=packSave();S.shelf=o;return WEB+'#tiem='+encodeURIComponent(v)};
const plist=l=>`<div class="pls">${l.map(()=>'<div><canvas></canvas><span></span><b></b></div>').join('')}</div>`;
const plistOn=l=>document.querySelectorAll('.pls>div').forEach((e,i)=>{mini(e.children[0],48,c=>{c.scale(.62,.62);c.translate(0,.3);avBack(c,l[i].me);avHead(c,l[i].me)});e.children[1].textContent=l[i].t;e.children[2].textContent=l[i].b});
// chỉ vẽ lại khi có gì đổi, để không nuốt mất cú chạm đang bấm dở
let sig='';function netDraw(){if(NET&&['lobby','wait'].includes(S.scene)&&!S.busy){const w=Date.now()-NET.t0,g=JSON.stringify([S.scene,NET.code,S.sea,netMsg,NET.up,NET.lost,NET.ids,w>12000,w>15000,...Object.values(NET.peers).map(p=>[p.id,p.me,p.st,p.step,p.host,gone(p),!!p.cake])]);if(g===sig)return;sig=g;VIEW[S.scene]();layout()}}
Object.assign(VIEW,{
 net(){$('top').innerHTML='';
  if(!ONWEB){$('pan').innerHTML=`<h2>Thi online</h2><p>Phòng thi có mã số nằm ở bản web của game, ai có link cũng vào được, không cần đăng nhập.</p><p class="nt">Nếu đây là lần đầu bạn mở bản web, tiệm và xu của bạn sẽ được mang theo.</p><p><a id="wb" target="_blank" rel="noopener" class="btn big" style="display:grid;place-items:center;text-decoration:none">Mở bản web</a></p>${btn('hm','Quay lại','big alt')}`;$('wb').href=saveLink();return on('hm',()=>go('comp'))}
  $('pan').innerHTML=`<h2>Thi online</h2><label class="lb" for="nick">Biệt danh của bạn</label><input type="text" id="nick" maxlength="12" autocomplete="off" placeholder="Ví dụ: Bếp Tí">${btn('mk','Tạo phòng mới','big')}<label class="lb" for="num" style="margin-top:14px">Hoặc nhập mã phòng của bạn bè</label><input type="text" id="num" inputmode="numeric" maxlength="5" autocomplete="off" placeholder="12345"><p id="say" class="nt"></p><div class="row eq">${btn('jn','Vào phòng')}${btn('hm','Quay lại','alt')}</div>`;
  $('nick').value=S.me.n;$('nick').oninput=e=>{S.me.n=okMe({n:e.target.value}).n;save()};$('num').value=S.inv||'';S.inv='';const c=()=>{$('num').value=$('num').value.replace(/\D/g,'').slice(0,5);$('jn').disabled=$('num').value.length!==5};$('num').oninput=c;c();$('say').textContent=netMsg;netMsg='';
  on('mk',()=>{openRoom(newCode(),true);go('lobby')});on('jn',()=>{openRoom($('num').value,false);go('lobby')});on('hm',()=>go('comp'))},
 lobby(){const N=NET;if(!N)return go('net');const P=Object.values(N.peers),h=P.find(p=>p.host);$('top').innerHTML=N.host?tabs():'';
  if(!N.host&&h&&N.ids?.length===3&&!N.ids.includes(N.id)){netMsg='Phòng này đã đủ 3 người.';netLeave();return go('net')}
  if(!N.host&&N.lost){netMsg='Chủ phòng đã rời đi.';netLeave();return go('net')}
  const l=[{me:S.me,t:(S.me.n||'Bạn')+' (bạn)',b:N.host?'Chủ phòng':''},...P.filter(p=>N.host?1:h).slice(0,2).map(p=>({me:p.me,t:nm(p),b:p.host?'Chủ phòng':p.st==='lobby'?'':'Đang thi'}))],ready=P.slice(0,2).filter(p=>p.st==='lobby'&&!gone(p)),w=Date.now()-N.t0;
  const tip=N.host?ready.length?'Chọn mùa bánh ở trên rồi bắt đầu nhé. Phòng chứa được 3 người.':w>12000&&!N.up?'Chưa nối được mạng của phòng thi. Bạn kiểm tra wifi rồi thử lại nhé.':'Đọc mã này cho bạn bè, hoặc gửi link mời. Giữ màn hình mở nhé.':h?h.st==='lobby'?`Chờ ${nm(h)} bắt đầu. Mùa đang chọn: ${sea().n}.`:'Phòng đang thi dở, bạn chờ ván sau nhé.':w>15000?'Chưa thấy phòng này. Bạn xem lại mã số, hoặc nhờ chủ phòng mở game lên nhé.':'Đang tìm phòng...';
  $('pan').innerHTML=`<p class="nt" style="margin:0">Mã phòng</p><p class="code">${N.code}</p>${plist(l)}<p id="tip" class="nt"></p>${N.host?btn('ok','Bắt đầu thi','big')+`<div class="row eq sm" style="margin-top:10px">${btn('iv','Gửi link mời','alt')}${btn('lv','Rời phòng','alt')}</div>`:btn('lv','Rời phòng','big alt')}`;plistOn(l);$('tip').textContent=netMsg||tip;
  if(N.host){tabsOn();$('ok').disabled=!ready.length;on('ok',()=>{netMsg='';const a=shuf(sea().hint.map((_,i)=>i)),H=sea().hint,g={r:N.r+1,sea:S.sea,h:[a[0],a.find(i=>H[i][1]!==H[a[0]][1])],ids:[N.id,...ready.map(p=>p.id)]};N.go=g;netBegin(g)});
   on('iv',()=>{const u=location.href.split('#')[0]+'#phong='+N.code,d=()=>{netMsg='Đã chép link mời. Dán gửi cho bạn bè nhé.';netDraw();setTimeout(()=>netMsg='',5000)};if(navigator.share)navigator.share({title:'Thi làm bánh với mình',url:u}).catch(()=>{});else navigator.clipboard?.writeText(u).then(d,()=>{netMsg=u;netDraw()})})}
  on('lv',()=>{netMsg='';netLeave();go('net')})},
 wait(){const N=NET;if(!N)return go('net');$('top').innerHTML='';const P=rivals(),open=P.filter(p=>!isDone(p)&&!gone(p));if(!open.length){S.busy=true;setTimeout(()=>{if(S.scene==='wait'&&NET)netEnd()},600)}
  const f=sea().flow.length,l=P.map(p=>({me:p.me,t:nm(p),b:isDone(p)?'Xong':gone(p)?'Đã rời':Math.round(p.step/f*100)+'%'}));$('pan').innerHTML=`<h2>Bánh đã lên bàn giám khảo!</h2><p>${open.length?'Chờ các bạn khác làm xong nhé.':'Giám khảo đang chấm điểm...'}</p>${plist(l)}${open.length&&P.some(isDone)?btn('ok','Xem kết quả luôn','big alt'):''}`;plistOn(l);on('ok',netEnd)}});
DRAW.wait=(dt,b,t)=>{const s=Math.min(A.s*.5,(A.hz-A.y0)/4.1);alive??=tex(S.cake);above(()=>at(c=>person(c,JUDGE,1,t%3600<130),A.x-s*1.1,A.hz-s*1.75+b*2,s));at(c=>c.drawImage(alive,-1,-1,2,2),A.x+s*1.2,A.hz-s*.9,s*.9)};
DRAW.net=DRAW.comp;DRAW.lobby=(dt,b,t)=>{const N=NET;if(!N||A.hz-A.y0<50)return;const P=[{me:S.me},...Object.values(N.peers).slice(0,2)],s=Math.min(1.7,(A.hz-A.y0)/74),w=Math.min(110*s/1.6,W/3.4);P.forEach((p,i)=>at(c=>avBody(c,p.me,0,3,null,t+i*500),A.x+(i-(P.length-1)/2)*w,A.hz+4,s))};
addEventListener('pagehide',()=>{if(NET)netSend({bye:1})});addEventListener('pageshow',()=>{if(NET)netSend()});
