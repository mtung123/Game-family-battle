// ---------- Loạn đấu: 3 tới 7 võ sĩ, 3 hiệp, ai nhiều điểm nhất thì thắng ----------
// Hết mỗi hiệp: ai bị loại đầu tiên 0 điểm, mỗi hạng trên thêm 1. Mỗi điểm được chọn thêm một chiêu cho hiệp sau.
// Sàn có chiều sâu: f.z từ 0 (sát dây sau) tới ZM (sát người xem). Đứng gần cùng hàng (BAND) là đánh trúng.
// Dùng lại đòn đánh, tuyệt chiêu và cách vẽ của trận hai người; mỗi võ sĩ luôn có một đối thủ đang nhắm là f.tg.
const ZM=200,BAND=36,FC=['#ffd23f','#ff9fca','#7fe9ff','#9dff8a','#ffb070','#d3b3ff','#ffffff'];
const yz=z=>404+z*.62,sz=z=>.86+z/ZM*.2;
// chữ và bụi tung ra phải nằm đúng hàng ZR của võ sĩ đang xét; bản 3D có chiều sâu thật nên không phải dời y
let ZR=0;const D3=!!document.getElementById('gl'),zoff=z=>G.ffa&&!D3?yz(z)-GY:0;
// Đánh trùm hai người: G.coop, hai người chơi cùng phe, trùm đứng cuối danh sách
const ally=(a,b)=>!!G.coop&&!a.c.boss===!b.c.boss,mate=f=>!!G.coop&&!f.c.boss;
const foe=f=>G.ffa?G.f[f.tg]||G.f[f.side?0:1]:G.f[1-f.side];
const meF=()=>G.f[G.me],alive=()=>G.f.filter(f=>!f.dead),setZ=z=>{ZR=z};
const toward=(f,o)=>{f.face=o.x>=f.x?1:-1};

function startF(seats,me,opt){ZOOM.v=1;VIEW.reset();const n=seats.length,q=D3?n>4?.82:.9:n>4?.7:.8;
  G={ffa:1,coop:opt.coop,me,f:seats.map((s,k)=>fighter(s.i,k,s.cpu,s.L)),stage:opt.stage,D:opt.D||DIFF[1],round:1,proj:[],pop:[],dust:[],shake:0,stop:0,slow:0,cam:null,phase:'intro',pt:0,time:99*60,out:0,w:null};
  if(G.coop){G.f.at(-1).c.boss=1;G.f.forEach((f,k)=>f.c.boss||wearX(f,seats[k].X))}
  G.f.forEach((f,k)=>{Object.assign(f,{q,nm:seats[k].nm,mvs:[...(s0(seats[k]))],pts:0,gain:0,dn:0,ko:0})});ME=[meF().mvs];placeF();
  window.View?.start?.(false);hud(true);say('Hiệp 1');sfx('bell')}
const ROUNDS=3,s0=s=>s.L?.[0]||[s.i];
// Đứng vòng tròn quanh sàn, đầu mỗi hiệp
function placeF(){const n=G.f.length,me=G.me;G.out=0;G.w=null;G.proj=[];
  G.f.forEach((f,k)=>{const mi=f.mi||0,q=f.q;f.mt=40;reset(f);setMv(f,mi);const a=(k-me)/n*Math.PI*2+Math.PI*.75;f.c.h=CHARS[f.i].h*q;
    Object.assign(f,{x:W/2+Math.cos(a)*330,z:ZM/2+Math.sin(a)*78,vz:0,ez:0,tg:k?0:1,dead:0,dt:0,by:-1,mt:40});if(G.coop)Object.assign(f,f.c.boss?{x:680,z:ZM/2}:{x:300-k*30,z:k?150:50,tg:n-1});toward(f,{x:W/2});perch(f);if(k===me)f.wk=S.wk[0]});G.fi=null}

// Người đang nhắm: ai gần nhất, ưu tiên phía trước mặt và người đang nhắm dở
function aim(f){if(['throw','held','fly','atk'].includes(f.st)||f.st==='sp'&&!foe(f).dead)return;let b=1e9,t=-1;
  for(const e of G.f){if(e===f||e.dead||ally(e,f))continue;let v=Math.abs(e.x-f.x)+Math.abs(e.z-f.z)*1.3;if(e.side===f.tg)v-=40;if((e.x-f.x)*f.face<0)v+=60;if(e.st==='down'||e.inv>0)v+=90;
    if(f.cpu)v+=(f.side*31+e.side*17+(G.time>>9)*7)%5*70;if(v<b){b=v;t=e.side}}
  if(t>=0)f.tg=t}
function controlF(f,o){
  const n=f.in,dir=n.r-n.l,dz=n.d-n.u,air=f.y>0;for(const k of['p','k','s','g','j','w'])if(n[k]>0)n[k]--;if(n.wk!==undefined)f.wk=n.wk;wantMv(f,n);
  f.sT=(f.sT||0)+1;if(dir!==(f.pd||0)){f.run=0;if(dir){if(dir===f.ld&&f.sT<20)f.run=1;f.ld=dir}f.sT=0;f.pd=dir}const run=(dir||dz)&&(f.run||n.n);
  const near=Math.abs(o.x-f.x)<230,cost=f.c.cost||50;
  if(can(f)){
    if(air){f.vx=Math.max(-7,Math.min(7,f.vx+dir*.16));f.vz=Math.max(-3,Math.min(3,f.vz+dz*.1));if(n.p||n.k){n.p=n.k=0;if(near)toward(f,o);set(f,'atk','air');sfx('swing')}return}
    if(dir)f.face=dir;else if(near)toward(f,o);
    if(n.w){n.w=0;f.vz=0;if(f.arm||f.mt<cost){set(f,'draw');f.vx=0}else pop('CHIÊU ĐÃ ĐẦY!',f.x,GY-222*f.c.h,'#ff9fd0');return}
    if((n.s||n.g)&&f.mt>=cost&&(n.s||grab(f,o))){const th=!n.s;n.s=n.g=0;f.mt-=cost;f.vz=0;toward(f,o);if(th){set(f,'throw');set(o,'held');o.tg=f.side;o.vx=o.vy=o.vz=0;o.face=-f.face;sfx('spec');return}startSp(f);f.ez=o.z;sfx('spec');pop(f.c.mv+'!',f.x,GY-222*f.c.h,'#ffffff');return}
    if(n.b){if(near)toward(f,o);set(f,'block');return}
    if(n.p||n.k){if(near)toward(f,o);f.vz*=.4;swing(f,n.p?'p':'k');return}
    const v=(2.6+f.c.spd*.32)*(f.up?1+f.up.spd*.07:1)*(run?1.65:1)*(dir&&dz?.8:1);
    if(n.j){n.j=0;f.vy=12.4;f.y=.1;f.vx=dir*v;f.vz=dz*v*.6;sfx('jump');return}
    f.vx=dir*v;f.vz=dz*v*.72;f.walk=dir||dz?(f.walk||0)+(run?.27:.18):0;if(run&&f.t%7===0)puff(f.x-dir*16,GY-4,1,'#ffffffcc')
  }else if(f.st==='block'){f.vx*=.8;f.vz*=.8;if(near)toward(f,o);if(n.p||n.k){const m=n.k?'lk':'lp';n.p=n.k=0;set(f,'atk',m);sfx('swing')}else if(!n.b)set(f,'idle')}
}
function thinkF(f,o){
  if(dodge(f))return;
  const D=G.D,n=f.in,dx=o.x-f.x,dz=o.z-f.z,d=Math.abs(dx),dir=dx>0?1:-1;
  const danger=G.f.some(e=>e!==f&&!e.dead&&!ally(e,f)&&(e.st==='atk'&&(f.x-e.x)*e.face>-20&&Math.abs(e.x-f.x)<120||e.st==='sp'&&Math.abs(e.x-f.x)<200)&&Math.abs(e.z-f.z)<BAND+8)||G.proj.some(p=>p.own!==f&&!ally(p.own,f)&&Math.abs(p.x-f.x)<120&&Math.abs(p.z-f.z)<BAND);
  if(danger&&!f.sawD){f.sawD=1;if(Math.random()<D.b){n.l=n.r=n.u=n.d=0;if(Math.random()<.35)n.j=8;else n.b=1;f.aiT=20;return}}
  if(!danger)f.sawD=0;
  if(n.u&&dz>-12)n.u=0;if(n.d&&dz<12)n.d=0;
  if(--f.aiT>0)return;f.aiT=D.d*(.6+Math.random()*.6);n.l=n.r=n.u=n.d=n.n=n.b=0;const r=Math.random(),row=Math.abs(dz)<BAND-8,cost=f.c.cost||50;
  if(o.st==='down'||o.st==='fly'){if(r<.6)n[dir>0?'l':'r']=1;if(r>.3)n[Math.random()<.5?'u':'d']=1;return}
  if(!f.arm&&f.mt<30&&d>110&&Math.random()<.05+D.a*.12){f.wk=Math.random()*4|0;n.w=8;return}
  if(f.arm&&d>150&&Math.random()<.07){n.w=8;return}
  if(row&&d<NEAR&&f.mt>=cost&&r<D.a*.3){n.g=8;return}
  if(f.mt>=cost&&r<D.a*.35&&Math.abs(dz)<90&&d>60&&d<330){if(f.mvs?.length>1)n.mi=Math.random()*f.mvs.length|0;n.s=8;return}
  const rch=(f.arm?MV['w'+f.wk+(f.wn||0)].reach:78)*(.5+.5*f.c.h)+12;
  if(d>rch||!row){if(Math.random()<.5+D.a*.5){if(d>rch*.8)n[dir>0?'r':'l']=1;if(Math.abs(dz)>14)n[dz>0?'d':'u']=1;if(d>240&&Math.random()<D.a)n.n=1;f.aiT=Math.min(f.aiT,14)}return}
  if(Math.random()<D.a+.12){if(r<.55){n.p=8;f.aiT=Math.min(f.aiT,9)}else if(r<.9)n.k=8;else{n.j=8;n[dir>0?'r':'l']=1;f.jk=1}}
  else if(r<.4){n[dir>0?'l':'r']=1;n[r<.2?'u':'d']=1}else if(r<.4+D.b*.3)n.b=1}
// một nhịp của một võ sĩ, kể cả phần chạy theo chiều sâu của sàn
function bodyF(f,o){
    body(f,o);if(!f.vz)f.vz=0;
    // tự sang cùng hàng với người đang nhắm khi ra đòn, nên không cần ngắm
    if(f.st==='atk'&&f.y<=0){f.vz=0;const e=o.z-f.z;if(f.t<=MV[f.mv].s&&Math.abs(e)<80&&Math.abs(o.x-f.x)<200)f.z+=Math.max(-4,Math.min(4,e))}
    else if(f.st==='sp'){f.vz=0;if(f.et===1)f.ez=o.z;if(f.t<=0||f.et){if(f.t<=0)f.ez=o.z;f.z+=Math.max(-5,Math.min(5,f.ez-f.z))}}
    else if(f.st==='held'){f.vz=0;f.z=o.z}else if(f.st!=='idle'&&f.st!=='flee')f.vz*=.85;
    f.z=Math.max(0,Math.min(ZM,f.z+f.vz));const m=lerp(86,48,f.z/ZM);f.x=Math.max(m,Math.min(W-m,f.x))}
function stepF(){
  G.pt++;const F=G.f,guest=netGuest(),live=!quiet;
  if(G.phase==='intro'&&G.pt===62&&live){G.phase='fight';say('Đánh!',700)}
  if(G.phase==='fight'){for(const f of F){if(f.dead)continue;aim(f);setZ(f.z);const o=foe(f);onFloor(f,()=>{if(f.cpu&&!guest){thinkF(f,o);if(f.jk&&f.y>60){f.in.k=8;f.jk=0}}controlF(f,o)})}G.time--}
  else for(const f of F)if(f.st==='idle'||f.st==='block'){f.vx=f.vz=0;if(f.st==='block')set(f,'idle')}
  rival();fishRun();
  if(G.phase==='show'&&live&&G.w?.c.id==='tuicoi'&&!G.coop){const d=F.find(e=>e.c.id==='chemat');if(d&&(G.pt===40||G.pt===130)){setZ(d.z);pop(G.pt===40?'Cầu xin chị tha cho em!':'Em hâm mộ chị nhất thế giới!',d.x,GY-215*d.c.h,'#8fdcff')}}
  for(const f of F){
    if(f.dead){if(f.dt<999)f.dt++;if(f.dt===100&&live&&G.phase==='fight'){setZ(f.z);puff(f.x,GY-30,10,'#fff')}}
    setZ(f.z);const o=foe(f);onFloor(f,()=>bodyF(f,o));deck(f);
    // người bị quăng va trúng ai thì người đó ngã theo
    if(f.st==='fly'&&f.y<90)for(const e of F)if(e!==f&&e!==o&&!e.dead&&(e.b||0)===(f.b||0)&&Math.abs(e.x-f.x)<50&&Math.abs(e.z-f.z)<BAND)hit(o,e,{dmg:6,push:6,kd:1,mul:1,dir:Math.sign(f.vx)||1,x:e.x,y:GY-90*e.c.h})}
  for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++){const a=F[i],b=F[j];if([a,b].some(f=>f.dead||['down','held','throw','fly','flee'].includes(f.st))||Math.abs(tot(a)-tot(b))>80)continue;
    const dx=b.x-a.x,dz=b.z-a.z;if(Math.abs(dx)<36&&Math.abs(dz)<18){const p=(36-Math.abs(dx))/4*(dx>=0?1:-1);a.x-=p;b.x+=p;const s=dz>=0?.5:-.5;a.z=Math.max(0,a.z-s);b.z=Math.min(ZM,b.z+s)}}
  for(const p of G.proj){setZ(p.z);flyP(p,F.filter(e=>e!==p.own&&!e.dead&&Math.abs(e.z-p.z)<BAND+6))}
  G.proj=G.proj.filter(p=>p.life>0&&p.x>-60&&p.x<W+60);ZR=0;
  if(G.phase==='pick'){if(G.pt%15===0)pickLive();if(live&&!guest)pickStep()}
  if(!live)return;
  for(const f of F)if(f.hp<=0&&!f.dead&&G.phase==='fight'){f.dead=++G.out;f.dt=0;f.in=newIn();const k=F[f.by];if(k&&k!==f)k.ko++;if(!['down','sit','fly','held','bub'].includes(f.st)){set(f,'down');f.vy=6}outF(f);hud(true)}
  if(G.phase==='fight'&&(G.coop?!alive().some(f=>f.c.boss)||!alive().some(f=>!f.c.boss):alive().length<2))G.coop?winC():winF();
  if(G.phase==='ko'&&G.pt>130&&!guest&&G.coop)G.f.some(f=>f.pts>1)?showF():roundF();
  else if(G.phase==='ko'&&G.pt>130&&!guest)G.round<ROUNDS?pickF():(G.w=rankF()[0],showF());
  if(G.phase==='show'){let go=G.pt>330;for(const k of['p','k','s','g']){if(meF().in[k]&&G.pt>60)go=true;meF().in[k]=0}if(go)endF()}
}
const outF=f=>say(f.side===G.me?'Bạn bị loại!':f.nm+' bị loại!',1100);
function winF(){const a=alive().sort((p,q)=>q.hp-p.hp);G.w=a[0]||null;for(const f of G.f){f.gain=f.dead?f.dead-1:G.f.length-1;f.pts+=f.gain}G.phase='ko';G.pt=0;G.slow=calm?0:40;winText();sfx('ko')}
// Đánh trùm: trùm gục thì cả hai người chơi được một hiệp, kể cả người đã bị loại; phe nào thắng 2 hiệp trước thì xong. pts là số hiệp đã thắng
function winC(){const a=alive(),b=a.find(f=>f.c.boss),t=!b||a.length<2&&b.hp<=0;G.w=t?a.find(f=>!f.c.boss)||G.f[0]:b;for(const f of G.f)if(!f.c.boss===t)f.pts++;G.phase='ko';G.pt=0;G.slow=calm?0:40;winText();sfx('ko');hud(true)}
const teamWon=()=>!!G.w&&!G.w.c.boss,bossF=()=>G.f.at(-1);
const winText=()=>G.coop?say(teamWon()?bossF().nm+' thua hiệp '+G.round+'!':bossF().nm+' thắng hiệp '+G.round+'!',1700):say(G.w?(G.w.side===G.me?'Bạn':G.w.nm)+' thắng hiệp '+G.round+'!':'Hòa!',1700);
const champText=()=>G.coop?say(teamWon()?'Hạ được trùm rồi!':bossF().nm+' thắng!',1700):say((G.w===meF()?'Bạn':G.w?.nm||'')+' vô địch!',1700);
// ---------- Giữa hai hiệp: xem điểm và chọn thêm chiêu ----------
let PICK=null;const PKT=35*60,freeMv=f=>[...CHARS.keys()].filter(k=>!f.mvs.includes(k)),needMv=f=>Math.min(f.gain,freeMv(f).length);
function fillMv(f,l,n){const r=freeMv(f).filter(k=>!l.includes(k));while(l.length<n&&r.length)l.push(r.splice(Math.random()*r.length|0,1)[0]);return l}
function addMv(f,l){if(f.dn)return;l=[...new Set(Array.isArray(l)?l:[])].filter(k=>freeMv(f).includes(k)).slice(0,needMv(f));f.mvs=[...f.mvs,...l];f.dn=1}
const botPick=f=>addMv(f,fillMv(f,[],needMv(f)));
function pickF(){G.phase='pick';G.pt=0;G.slow=G.stop=0;G.proj=[];for(const f of G.f){f.dn=0;f.in=newIn();if(f.cpu||!f.gain)f.cpu?botPick(f):f.dn=1}hud(true);pickUI()}
// chủ phòng chờ mọi người chọn xong; quá giờ thì chọn giúp để không ai phải đợi mãi
function pickStep(){if(NET){if(G.pt%10===0)peersF();for(const f of G.f)if(!f.dn&&(f.cpu||Date.now()-(NET.qs[NET.m.s[f.side][0]]?.at||Date.now())>4000||G.pt>PKT+90))botPick(f)}
  if(G.f.every(f=>f.dn)&&(NET?G.pt>150:PICK?.go||!PICK))roundF()}
function roundF(){G.round++;G.phase='intro';G.pt=0;placeF();newRound()}
// chạy trên mọi máy khi vào hiệp mới: đóng bảng chọn, vẽ lại hàng chiêu
function newRound(){PICK=null;$('dlg').hidden=true;$('dlg').innerHTML='';G.proj=[];relAll();sticks.clear();ptr.clear();ME=[meF().mvs];if(!ME[0][S.mi])S.mi=0;pads();window.View?.start?.(false);hud(true);say('Hiệp '+G.round);sfx('bell')}
function pickUI(){const me=meF(),n=needMv(me),L=freeMv(me);PICK={l:[],n,go:0,rd:G.round};relAll();
  const r=rankF();dlg(`<div class="lkp pkr"><b>Hết hiệp ${G.round}/${ROUNDS}</b><ol class="rank">${r.map(f=>`<li class="${f===me?'me':''}" data-pk-f="${f.side}"><i style="background:${FC[f.side]}"></i><b>${f===me?'Bạn':esc(f.nm)}</b><span>+${f.gain}<u>${f.pts} điểm</u></span></li>`).join('')}</ol></div><div class="lkr"><p id="pkn"></p>${n?`<div class="lkg m">${L.map(k=>`<button data-pkm="${k}" aria-pressed="false"><canvas></canvas><span>${CHARS[k].mv}<small>${esc(nameOf(k))}</small></span><i></i></button>`).join('')}</div>`:'<div class="pk0">Bị loại đầu tiên nên hiệp này được 0 điểm.<br>Hiệp sau gỡ lại nhé!</div>'}<button class="big" data-pk="ok"></button></div>`);
  const d=$('dlg').firstElementChild;d.classList.add('look','pick3');d.querySelectorAll('.lkg canvas').forEach((c,k)=>moveIcon(c,L[k]));pickLive()}
function pickLive(){if(!PICK||!$('pkn'))return;const me=meF(),q=PICK.n-PICK.l.length,b=document.querySelector('[data-pk=ok]'),t=Math.max(0,Math.ceil((PKT-G.pt)/60)),wait=G.f.filter(f=>!f.dn&&f!==me).length;
  $('pkn').textContent=PICK.go||me.dn&&PICK.n?'Đã chọn xong.':PICK.n?`Được ${me.gain} điểm, chọn thêm ${PICK.n} tuyệt chiêu mới${q&&q<PICK.n?', còn '+q:''}.`:'Hiệp này bạn chưa có điểm.';
  const lock=PICK.go||NET&&!PICK.n;b.disabled=!!lock;b.textContent=lock?wait?`Chờ ${wait} người chọn chiêu`:'Sắp vào hiệp '+(G.round+1):q>0?'Chọn giúp '+q+' chiêu':'Vào hiệp '+(G.round+1)+(NET&&PICK.n?` (${t})`:'');
  if(NET&&PICK.n&&!PICK.go&&t<=1)pickDone();
  G.f.forEach(f=>document.querySelector(`[data-pk-f="${f.side}"]`)?.classList.toggle('dn',!!f.dn))}
function pickDone(){if(!PICK||PICK.go)return;const me=meF();fillMv(me,PICK.l,PICK.n);pickMark();PICK.go=1;if(netGuest())send({pk:{id:NET.m.id,rd:G.round,m:PICK.l}});else addMv(me,PICK.l);pickLive()}
const pickMark=()=>document.querySelectorAll('[data-pkm]').forEach(b=>{const n=PICK.l.indexOf(+b.dataset.pkm);b.setAttribute('aria-pressed',n>=0);b.querySelector('i').textContent=n>=0?n+1:''});
document.addEventListener('click',e=>{const b=e.target.closest('[data-pkm],[data-pk]');if(!b||!PICK||PICK.go)return;if(b.dataset.pk){if(PICK.l.length<PICK.n){fillMv(meF(),PICK.l,PICK.n);pickMark();return pickLive()}return pickDone()}
  const k=+b.dataset.pkm,n=PICK.l.indexOf(k);if(n>=0)PICK.l.splice(n,1);else{if(PICK.l.length>=PICK.n)PICK.l.shift();PICK.l.push(k)}pickMark();pickLive()});
// Màn kết: người thắng đứng giữa, những người còn lại quỳ khóc hai bên
function showF(){window.View?.front?.();champText();if(G.coop)for(const f of G.f)f.dead=0;G.phase='show';G.pt=0;G.proj=[];G.slow=G.stop=0;let k=0;for(const f of G.f){Object.assign(f,{y:0,vx:0,vy:0,vz:0,rot:0,flash:0,inv:0,run:0,arm:0,dt:0,in:newIn()});
  if(G.coop&&!f.c.boss===teamWon()){f.x=f.c.boss?W/2:W/2-(f.side?190:80);f.z=120;f.face=1;f.c.h=CHARS[f.i].h*f.q*1.1;set(f,'idle')}
  else if(G.coop&&f.c.boss){f.x=W/2+110;f.z=120;f.face=-1;f.c.h=CHARS[f.i].h*f.q;set(f,'kneel')}
  else if(f===G.w){f.x=W/2;f.z=120;f.face=1;f.c.h=CHARS[f.i].h*f.q*1.15;set(f,'idle')}else{const s=k%2?1:-1,r=k>>1;f.x=W/2+s*(135+r*105);f.z=r%2?150:80;f.face=-s;set(f,f.c.soft?'sit':'kneel');k++}}}
// bằng điểm thì ai trụ lâu hơn ở hiệp cuối xếp trên
const rankF=()=>[...G.f].sort((a,b)=>b.pts-a.pts||b.gain-a.gain);
// Thưởng đánh trùm: ai tự đi tới ải 20 rồi thì tính là qua ải và được mở kho báu, người được mời mà chưa tới ải 20 thì nhận xu
function endC(){const won=teamWon(),mine=won&&P.lv>=19,first=mine&&P.lv<20;if(first)P.lv=20;const got=won?first?prize(20):again(20):10;P.coins+=got;P.earned+=got;save();showCoins();if(mine&&!P.tr)return treasure();
  dlg(`<h2>${won?'Hạ được '+esc(bossF().nm)+'!':esc(bossF().nm)+' thắng!'}</h2><p>${won?G.f.filter(f=>!f.c.boss).map(f=>esc(f.nm)).join(' và ')+' phối hợp quá đỉnh.':'Đứng hai bên để trùm không đỡ kịp, rồi thử lại nhé.'}</p><p class="got">Nhận ${coin('+'+got)} Đang có ${coin(P.coins)}</p>${won&&!mine?'<p>Tự đi tới ải 20 rồi hạ trùm thì mở được kho báu.</p>':''}${netGuest()?'<p class="waith">Chủ phòng bấm Đấu lại là vào trận tiếp.</p>':'<button class="big" data-a="again">Đấu lại</button>'}<div class="row"><button data-a="map">Về bản đồ</button><button data-a="menu">Màn hình chính</button></div>`)}
function endF(){G.phase='end';if(G.coop){$('dlg').style.pointerEvents='none';setTimeout(()=>$('dlg').style.pointerEvents='',500);sfx('win');return endC()}$('dlg').style.pointerEvents='none';setTimeout(()=>$('dlg').style.pointerEvents='',500);sfx('win');const won=G.w===meF(),got=won?30:10;P.coins+=got;P.earned+=got;save();showCoins();
  dlg(`<h2>${G.w?esc(G.w.nm)+' vô địch!':'Hòa!'}</h2><ol class="rank">${rankF().map(f=>`<li${f===meF()?' class="me"':''}><i style="background:${FC[f.side]}"></i><b>${esc(f.nm)}</b><span>${f.ko?'hạ '+f.ko+', ':''}${f.pts} điểm</span></li>`).join('')}</ol><p class="got">Nhận ${coin('+'+got)} Đang có ${coin(P.coins)}</p>${netGuest()?'<p>Chủ phòng bấm Đấu lại là vào trận tiếp.</p>':'<button class="big" data-a="again">Đấu lại</button>'}<div class="row"><button data-a="select">${NET?'Về phòng':'Chọn võ sĩ'}</button><button data-a="menu">Màn hình chính</button></div>`)}

// ---------- Thanh máu nhỏ của từng người ----------
function hudF(full){let r=$('ros');if(!r){r=document.createElement('div');r.id='ros';$('hud').append(r)}app.classList.remove('finale');
  if(full||r.childElementCount!==G.f.length)r.innerHTML=G.f.map((f,i)=>`<div class="${i===G.me?'me':''}${f.c.boss?'bs':''}" style="--c:${FC[i]}"><b>${i===G.me?'Bạn':esc(f.nm)}<u></u></b><s><i></i></s><s class="e"><i></i></s></div>`).join('');
  G.f.forEach((f,i)=>{const e=r.children[i],b=e.querySelectorAll('i');if(full)e.querySelector('u').textContent=f.pts?G.coop?' '+'★'.repeat(f.pts):' '+f.pts+'đ':'';b[0].style.transform=`scaleX(${hpv(f)[0]})`;b[1].style.transform=`scaleX(${f.mt/100})`;e.classList.toggle('out',!!f.dead);e.classList.toggle('rdy',f.mt>=(f.c.cost||50))});
  const t=G.round+'/'+ROUNDS;if(last.t!==t||full)$('clock').textContent=last.t=t}

// ---------- Chọn số võ sĩ, phòng chờ ----------
let wantF=0,evDead=0;
const nF=()=>Math.max(3,Math.min(7,S.nf||4));
const humans=()=>NET?1+(NET.seats||[]).length:1;
const totalF=()=>NET?.coop?3:Math.max(humans(),nF());
const ffaMenu=()=>roomMenu('Loạn đấu','Từ 3 đến 7 võ sĩ, đánh 3 hiệp tính điểm. Mỗi điểm được chọn thêm một chiêu. Chỗ trống có máy đánh thay.','<button class="big" data-ffa="new">Tạo phòng</button><button class="big" data-ffa="solo">Đánh với máy</button>');
const coopL=()=>[...uniq([nameOf(S.sel[0]),...NET.seats.map(q=>q.nm)]),...(NET.seats.length?[]:['Chỗ trống'])].map(t=>[t]);
function seatHTML(){if(NET?.coop)return seatC();const g=netGuest(),list=g?(NET.list||[]):[['Bạn'],...uniq([nameOf(S.sel[0]),...(NET?.seats||[]).map(s=>s.nm)]).slice(1).map(t=>[t]),...Array(Math.max(0,totalF()-humans())).fill(0)],bots=list.filter(s=>!s).length;
  return`<div class="seats">${NET?`<div class="rm"><span${g?'':' data-net="room"'}>Số phòng <b class="code">${NET.code}</b></span>${g?'':'<button data-net="copy">Chép link mời</button>'}</div>`:''}<div class="chips">${list.map((s,k)=>s?`<b style="--c:${FC[k]}">${esc(s[0])}</b>`:'').join('')}${bots?`<b class="bot">${bots} máy</b>`:''}</div>${g?`<p>${NET.busy?'Đang có trận, chờ xong sẽ vào trận sau.':'Chờ chủ phòng bắt đầu.'}</p>`:`<div class="stp"><span>Số võ sĩ</span><button data-ffa="-" aria-label="Bớt" ${totalF()<=Math.max(3,humans())?'disabled':''}>−</button><b>${totalF()}</b><button data-ffa="+" aria-label="Thêm" ${totalF()>6?'disabled':''}>+</button></div>`}</div>`}
function seatC(){const g=netGuest(),l=g?(NET.list||[]):coopL();return`<div class="seats"><div class="rm"><span${g?'':' data-net="room"'}>Số phòng <b class="code">${NET.code}</b></span>${g?'':'<button data-net="copy">Chép link mời</button>'}</div><div class="chips">${l.filter(Boolean).map((s,k)=>`<b style="--c:${FC[k]}">${esc(s[0])}</b>`).join('')}</div><p>Cùng phe đánh trùm ${esc(nameOf(LEVELS[19]))}.${g?NET.busy?' Đang có trận, chờ xong sẽ vào trận sau.':' Chờ chủ phòng bắt đầu.':''}</p></div>`}
function seatUI(){roomLive();if(screen!=='select'||S.mode!=='ffa')return;const e=document.querySelector('.seats');if(e)e.outerHTML=seatHTML();footF()}
function footF(){const g=netGuest();const w=!g&&NET?.coop&&!NET.seats.length;$('bgo').disabled=g||!!w;$('bgo').textContent=g?'Chờ chủ phòng bắt đầu':w?'Chờ bạn vào phòng':'Vào trận'}
document.addEventListener('click',e=>{if(e.target.closest('[data-coop]')){wantF=2;netJoin(newCode(),'h')}});
document.addEventListener('click',e=>{const a=e.target.closest('[data-ffa]')?.dataset.ffa;if(!a)return;
  if(a==='solo'){netLeave();S.mode='ffa';S.act=0;show('select');selectUI()}
  else if(a==='new'){wantF=1;S.nf=3;netJoin(newCode(),'h')}
  else{S.nf=Math.max(3,Math.min(7,totalF()+(a==='+'?1:-1)));seatUI()}});
// trùng tên thì thêm số, để biết ai là ai
const uniq=l=>{const n={};return l.map(t=>{const k=n[t]=(n[t]||0)+1;return k>1?t+' '+k:t})};
function goF(){if(netGuest())return;audio();const used=[S.sel[0]],s=[{i:S.sel[0],nm:nameOf(S.sel[0]),L:myL(S.sel[0]),X:myX(),peer:0}],C=!!NET?.coop;if(C&&!NET.seats.length)return seatUI();
  if(NET)for(const p of NET.seats){s.push({i:p.i,nm:p.nm,L:p.L,X:p.X,peer:p.peer});used.push(p.i)}
  if(C)s.push({i:LEVELS[19],nm:nameOf(LEVELS[19]),cpu:1});
  for(let k=totalF()-s.length;k-->0;){let i;do i=Math.random()*N|0;while(used.includes(i));used.push(i);s.push({i,nm:nameOf(i),cpu:1})}
  uniq(s.map(p=>p.nm)).forEach((t,k)=>s[k].nm=t);
  if(NET){const m={id:(NET.m?.id||0)+1,st:C?coopSt():S.stage,b:C?1:0,s:s.map(p=>[p.cpu?null:p.peer,p.i,p.nm,p.L,C?p.X:0])};netStartF(m,0);send({m,g:null,list:null})}
  else{ME=s[0].L;S.mi=0;pads();show('fight');startF(s,0,{stage:S.stage,D:DIFF[S.diff]})}}

// ---------- Loạn đấu qua mạng: chủ phòng chạy trận, mỗi khách gửi phím bấm của mình ----------
const BF={l:1,r:2,d:4,u:8,p:16,k:32,s:64,n:128,w:256,g:2048,j:4096,b:8192},EDGEF=6512,HELDF=517775;
const FF=['x','y','z','vx','vy','vz','face','hp','mt','guard','st','t','mv','inv','combo','stun','lie','done','walk','flash','run','pd','ld','sT','grown','turn','pn','kn','wn','arm','wk','sv','et','ex','ez','tg','dead','dt','ko','mi','b','fd'],PF=[...PK,'z'];
const r1=v=>typeof v==='number'?Math.round(v*10)/10:v??0;
function pressF(k,on){if(BF[k]&EDGEF){if(on)NET.edge|=BF[k]}else NET.held=on?NET.held|BF[k]:NET.held&~BF[k]}
function feedF(n,m){for(const k of['l','r','d','u','n','b'])n[k]=m&BF[k]?1:0;for(const k of['p','k','s','g','j','w'])if(m&BF[k])n[k]=8;n.wk=m>>9&3;n.mi=m>>14&31}
// điểm và chiêu đang có của từng người, mỗi chiêu một ký tự
const packR=()=>[G.round,...G.f.map(f=>[f.pts,f.gain,f.dn,f.mvs.map(k=>k.toString(36)).join('')])];
function unpackR(r){if(!Array.isArray(r)||r.length!==G.f.length+1)return;G.round=+r[0]||1;G.f.forEach((f,i)=>{const[p,g,d,m]=r[i+1];f.pts=+p||0;f.gain=+g||0;f.dn=+d||0;const l=[...String(m)].map(c=>parseInt(c,36)).filter(k=>CHARS[k]);if(l.length)f.mvs=l})}
function packF(){return{r:packR(),n:NET.F,id:NET.m.id,ak:G.f.map(f=>NET.qs[NET.m.s[f.side][0]]?.ack||0),ph:G.phase,pt:G.pt,tm:G.time,sp:G.stop,sl:G.slow,w:G.w?G.w.side:-1,
  f:G.f.map(f=>[...FF.map(k=>r1(f[k])),['l','r','d','u','n','b'].reduce((m,k)=>m|(f.in[k]?BF[k]:0),0),r2(f.c.h)]),
  p:G.proj.slice(-9).map(p=>[p.own.side,...PF.map(k=>r2(p[k])??0)]),ev:NET.ev.slice(-12),fi:G.fi?[G.fi.t,G.fi.k,G.fi.s]:0}}
function unpackF(s){unpackR(s.r);G.phase=s.ph;G.pt=s.pt;G.time=s.tm;G.stop=s.sp;G.slow=s.sl;G.w=G.f[s.w]||null;G.fi=s.fi?{t:s.fi[0],k:s.fi[1],s:s.fi[2]}:null;
  s.f.forEach((a,i)=>{const f=G.f[i];if(!f)return;FF.forEach((k,j)=>f[k]=a[j]);feedF(f.in,a[FF.length]);f.wk=a[FF.indexOf('wk')];delete f.in.wk;delete f.in.mi;setMv(f,f.mi||0);f.c.h=+a[FF.length+1]||1});
  G.proj=s.p.filter(a=>G.f[a[0]]).map(a=>{const p={own:G.f[a[0]]};PF.forEach((k,j)=>p[k]=a[j+1]);if(!p.q&&p.q!==0)p.q=null;return p})}
function openF(){NET.ffa=1;NET.coop=wantF===2;NET.seats=[];S.mode='ffa';send({t:NET.coop?2:1})}
const coopSt=()=>STAGES.findIndex(q=>q.id===LANDS[9].st);
// Nâng cấp và vũ khí lấy được trong Vượt ải, mang theo khi đánh trùm hai người: [sức đánh, hồi máu, tốc độ, bốn món vũ khí]
const myX=()=>[P.up.dmg,P.up.reg,P.up.spd,...[0,1,2,3].map(b=>{const k=WX.findIndex(w=>w.id===P.eq?.w?.[b]);return k<0||!hasW(k)?0:k+1})];
function cleanX(x){x=Array.isArray(x)?x:[];return[0,1,2].map(k=>Number.isInteger(x[k])?Math.max(0,Math.min(5,x[k])):0).concat([0,1,2,3].map(b=>WX[x[3+b]-1]?.b===b?x[3+b]:0))}
function wearX(f,X){const x=cleanX(X);f.up={dmg:x[0],reg:x[1],spd:x[2]};f.eq={w:x.slice(3).map(k=>WX[k-1]?.id||null)}}
function netStartF(m,me){Object.assign(NET,{m,F:0,n:0,held:0,edge:0,hist:[],snap:null,ev:[],evN:0,seen:0,lastPh:'intro',outs:0,busy:0,at:Date.now(),qs:{}});
  for(const s of m.s)if(s[0])NET.qs[s[0]]={got:0,ack:0,held:0,q:[],at:Date.now()};
  audio();S.mode='ffa';ME=m.s[me][3];S.mi=0;pads();show('fight');startF(m.s.map(s=>({i:s[1],nm:s[2],L:s[3],X:s[4],cpu:s[0]===null})),me,{stage:m.st,coop:!!m.b,D:m.b?levelD(20):DIFF[S.diff]})}
function peersF(){
  const now=Date.now(),all=NET.room.peers().filter(p=>!p.sameTab&&p.presence.c===NET.code);
  if(netHost()){const g=all.filter(p=>p.presence.r==='g'&&cleanPick(p.presence.pick)),was=JSON.stringify(NET.seats);
    const s=NET.seats.filter(q=>g.some(p=>p.peer===q.peer));for(const p of g)if(!s.some(q=>q.peer===p.peer)&&s.length<(NET.coop?1:6))s.push({peer:p.peer});
    NET.seats=s.map(q=>({peer:q.peer,...cleanPick(g.find(p=>p.peer===q.peer).presence.pick)}));
    if(JSON.stringify(NET.seats)!==was)seatUI();if(NET.coop){const w=NET.seats[0]?.peer||null;if(w!==NET.wp)send({w:NET.wp=w})}
    const list=NET.m&&screen==='fight'&&G.phase!=='end'?null:NET.coop?coopL():[...uniq([nameOf(S.sel[0]),...NET.seats.map(q=>q.nm)]).map(t=>[t]),...Array(Math.max(0,totalF()-humans())).fill(0)],j=JSON.stringify(list);if(j!==NET.lj){NET.lj=j;send({list})}
    for(const p of g){const i=p.presence.i,q=NET.qs?.[p.peer],c=p.presence.pk;if(c&&G.phase==='pick'&&NET.m&&c.id===NET.m.id&&c.rd===G.round){const f=G.f[NET.m.s.findIndex(s=>s[0]===p.peer)];if(f)addMv(f,c.m)}if(q&&i&&i.id===NET.m.id&&Array.isArray(i.h)&&Number.isInteger(i.n)){i.h.forEach((b,k)=>{const n=i.n-i.h.length+1+k;if(n>q.got&&Number.isInteger(b)){q.got=n;q.q.push([n,b&524287]);q.at=now}})}}
    return}
  const h=all.find(p=>p.presence.r==='h');if(!h){if(NET.opp&&!NET.gone)NET.gone=now;return}
  NET.gone=0;NET.opp={peer:h.peer};const q=h.presence,m=q.m,me=NET.room.peers().find(p=>p.sameTab)?.peer;
  if(NET.coop&&q.w&&me&&q.w!==me){netLeave();return netMsg('Phòng đã đủ người','Phòng đánh trùm chỉ mời thêm được một bạn.')}
  if(Array.isArray(q.list)){const l=q.list.slice(0,7).map(s=>Array.isArray(s)?[String(s[0]).slice(0,18)]:0);if(JSON.stringify(l)!==JSON.stringify(NET.list)||NET.busy){NET.list=l;NET.busy=0;seatUI()}}
  if(m&&m.id!==NET.m?.id&&Array.isArray(m.s)&&m.s.length>1&&m.s.length<8&&STAGES[m.st]&&m.s.every(s=>Array.isArray(s)&&cleanPick({i:s[1]}))){
    const k=m.s.findIndex(s=>s[0]===me);if(k<0){if(!q.list&&!NET.busy){NET.busy=1;seatUI()}}else netStartF({id:m.id,st:m.st,b:m.b===1&&m.s.length===3,s:m.s.map(s=>[s[0],s[1]<N?s[1]:0,String(s[2]).slice(0,18),s[0]===null?null:cleanL(s[1]<N?s[1]:0,s[3]),s[4]])},k)}
  const g=q.g;if(NET.m&&g&&g.id===NET.m.id&&g.n>NET.F&&g.f?.length===G.f.length){NET.F=g.n;NET.snap=g;NET.at=now}}
function netStepF(){
  const m=NET.held|NET.edge|S.wk[0]<<9|(S.mi||0)<<14;NET.edge=0;const me=meF(),now=Date.now();
  if(netHost()){NET.at=now;feedF(me.in,m);
    for(const f of G.f){const q=NET.qs[NET.m.s[f.side][0]];if(!q)continue;
      // ai rớt mạng thì máy đánh thay, nối lại được thì trả quyền điều khiển
      if(now-q.at>4000){if(!f.cpu){f.cpu=1;f.in=newIn();q.q=[];if(!f.dead&&G.phase==='fight')say(f.nm+' mất mạng, máy đánh thay',1500)}continue}
      if(f.cpu){f.cpu=0;f.in=newIn()}
      let g=q.held;if(q.q.length){g=0;for(let i=drain(q,q.q);i--;){const e=q.q.shift();g=(g&EDGEF)|e[1];q.ack=e[0]}q.held=g&HELDF}feedF(f.in,g)}
    step();NET.F++;if(NET.F%(G.f.length>4?4:3)===0||G.phase==='end')send({g:packF()});if(G.phase==='end')peersF();return}
  const h=NET.hist;h.push([++NET.n,m]);if(h.length>90)h.shift();const s=NET.snap;NET.snap=null;quiet=true;
  try{if(s){const old=G.f.map(f=>[f.x+(f.ox||0),f.z+(f.oz||0),tot(f)+(f.oy||0)]),ack=s.ak?.[G.me]||0;unpackF(s);replaySelf(me,h.filter(([n])=>n>ack&&n>NET.n-45).map(e=>e[1]),feedF);tick++;NET.dry=0;NET.lag=Math.round((NET.n-ack)*16.7);
      G.f.forEach((f,i)=>{f.ox=glide(old[i][0]-f.x,420);f.oz=glide(old[i][1]-f.z,150);f.oy=glide(old[i][2]-tot(f),300)})}
    else if((NET.dry=(NET.dry||0)+1)<14||G.phase!=='fight'){feedF(me.in,m);step()}else{tick++;replaySelf(me,[m],feedF)}}finally{quiet=false;ZR=0}
  for(const f of G.f){f.ox=(f.ox||0)*.85;f.oz=(f.oz||0)*.85;f.oy=(f.oy||0)*.8}ease();
  if(s){replay(s.ev);const o=G.f.filter(f=>f.dead).sort((a,b)=>b.dead-a.dead);if(o.length<NET.outs)NET.outs=0;if(o.length>NET.outs){NET.outs=o.length;outF(o[0])}
    if(G.phase!==NET.lastPh){NET.lastPh=G.phase;if(G.phase==='fight')say('Đánh!',700);else if(G.phase==='ko'){hud(true);winText()}else if(G.phase==='pick'){hud(true);pickUI()}else if(G.phase==='intro')newRound();else if(G.phase==='show')champText();else if(G.phase==='end'){hud(true);endF()}}}
  if(NET.n%2===0)send({i:{n:NET.n,id:NET.m.id,h:h.slice(-24).map(e=>e[1])}})}
