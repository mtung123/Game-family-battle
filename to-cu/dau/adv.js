// Vượt ải mới: Hành trình nhà họ Vũ. Màn cuộn ngang, mỗi ải 3 khu, có phim ngắn trước và sau.
// Tệp này giống hệt nhau ở game/ và game3d/. Bản 3D (có thẻ #gl) chỉ dùng luật chơi, nút bấm, lời phim; hình vẽ nằm ở game3d/adv3.js.
// Tệp này tự gắn vào game: chỉ cần nạp sau game.js. Nút Vượt ải ở menu mở thẳng hành trình này.
// Trận đang chạy là G như các chế độ khác, kèm G.adv = A. Chiều cao tính từ mặt đất GY lên; f.b là độ cao chỗ đứng, f.y tính từ chỗ đứng đó.
(()=>{
const D3=!!$('gl');let A=null;
// ải đang chơi: LVS[số ải]. Ải 1 nằm trong tệp này; ải khác nằm ở tệp riêng, gắn vào bằng ADV.X và ADV.LVS
const LVS={},CL=()=>A?.L||LV1;
Object.assign(SFX,{cut(t){noise(t,.08,.22,3600);noise(t+.03,.07,.14,5200)},chirp(t){for(let i=0;i<3;i++)tone(2300+i*260,t+i*.07,.06,'sine',.07,3100)},bark(t){tone(330,t,.1,'sawtooth',.14,150);tone(300,t+.16,.11,'sawtooth',.14,130)},
 squeak(t){tone(1500,t,.09,'triangle',.1,2100)},meo(t){tone(430,t,.22,'sawtooth',.12,760);tone(760,t+.2,.55,'sawtooth',.13,260)},roar(t){tone(190,t,.9,'sawtooth',.2,90);tone(720,t,.8,'sawtooth',.1,240);noise(t,.7,.3,500)},splash(t){noise(t,.35,.5,900);tone(300,t,.25,'sine',.14,90)},
 eat(t){for(let i=0;i<3;i++)noise(t+i*.1,.05,.22,1400);tone(660,t+.3,.14,'triangle',.14,990)},done(t){[659,784,1047].forEach((f,i)=>tone(f,t+i*.08,.18,'square',.1))},oe(t){for(let i=0;i<2;i++)tone(620,t+i*.42,.34,'triangle',.13,430)},chut(t){tone(900,t,.07,'sine',.16,1700);tone(900,t+.3,.07,'sine',.16,1700)},boomf(t){tone(200,t,.3,'sine',.1,900);noise(t+.32,.4,.3,1900)}});
const ss=q=>{q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)},hz=(x,n=1)=>{const v=Math.sin(x*127.1+n*311.7)*43758.5453;return v-Math.floor(v)};

// ---------- Nhân vật của ải 1 ----------
Object.assign(FACE,{vai1:{...FACE.polonau,fold:0,eo:3.9,j:26.6,bt:3.3,ba:1.6,m:'smile'},vai2:{...FACE.balixi,fold:0,eo:4.6,bt:2.1,ba:2.5,lip:'#d8505e'},vai5:{...FACE.balixi,sk:'#e3b18a',w:26,j:25.5,eo:3.2,ba:.4,m:'flat',mw:7,fold:1},
  lang1:{...FACE.baothuc,eo:3.6},lang2:{...FACE.polonau,fold:0,eo:3.2,j:27}});
const VAI1={id:'vai1',n:`Chàng ${TEN.tr.k}`,mv:'Chưởng Dưỡng Sinh',k:'chi',prop:'chi',h:.98,w:21.5,spd:6,pow:7,def:6,hair:'side',hc:'#211a20',band:'#d8362f',top:'#8b5a36',vneck:1,pat:'leg',sleeve:0,bot:'shorts',bc:'#3c3440',shoe:'flip',sc:'#6b4a2c'},
 VAI2={id:'vai2',n:`Nàng ${TEN.tr.t}`,h:.92,w:17.5,hair:'long',hc:'#1f181d',lash:1,ear:1,top:'#e8475f',pat:'flowers',sleeve:'#e8475f',bot:'wide',bc:'#2c2733',shoe:'croc',sc:'#f2d9c0'},
 VAI5={id:'vai5',n:`Bà ${TEN.tr.b}`,h:.87,w:20,hair:'bun',hc:'#c9c6c6',brow:'#8f8a8c',lines:1,lash:1,ear:1,glass:1,gs:'round',top:'#7a4a86',pat:'collar',sleeve:'#7a4a86',bot:'wide',bc:'#2c2733',shoe:'flip',sc:'#4a3028'},
 KCUOI={...VAI1,band:0,vneck:0,top:'#2f5fb8',pat:'aodai',mand:1,sleeve:'#2f5fb8',bot:'aodai',flare:.5,hem:18,gc:'#2f5fb8',bc:'#fbf6ec',shoe:'shoe',sc:'#2a2430'},
 TCUOI={...VAI2,hair:'bun',pat:'aodai',mand:1,top:'#d3202f',sleeve:'#d3202f',bot:'aodai',silk:1,flare:.66,hem:11,gc:'#d3202f',bc:'#fbf6ec',shoe:'shoe',sc:'#e9b84f'},
 LANG=[['lang1','#3f9a8c','long'],['lang2','#d98a3a','side'],['lang1','#8a6fd0','bun'],['lang2','#5a8f3f','crew']].map(([id,top,hair],i)=>({id,h:.9+i%2*.06,w:19,hair,hc:'#2a2026',lash:id==='lang1',top,pat:'collar',sleeve:top,bot:'wide',bc:'#3a3344',shoe:'flip',sc:'#4a3028'}));
WX.push({id:'liem',b:1,n:'Liềm',c:'#ffe58a',m:1,r:1,d:''}); // mục thứ 11 nên không bao giờ hiện trong Túi đồ
{const p0=prop;prop=function(g,k,x,y,r=0,s=1){const P=ITEM[k];if(!P)return p0(g,k,x,y,r,s);g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);g.lineJoin=g.lineCap='round';P(g);g.restore()}}
const ITEM={
 liem(g){line(g,[[-16,0],[24,0]],11,INK);line(g,[[-16,0],[24,0]],6,'#a8693a');blob(g,'M22 -6C52 -34 92 -32 104 6C88 -12 58 -14 34 8C28 8 22 2 22 -6Z','#eaf6fb',2.8);g.beginPath();g.moveTo(36,2);g.quadraticCurveTo(64,-20,96,-6);g.lineWidth=2;g.strokeStyle='#9fb9c8';g.stroke()},
 banh(g){blob(g,'M-22 -20L20 -22L23 19L-20 22Z','#3f9a45',3);line(g,[[-21,-8],[21,-10]],2,'#2a7434');line(g,[[-21,8],[22,7]],2,'#2a7434');for(const q of[[[-8,-21],[-7,21]],[[9,-22],[10,20]],[[-22,-1],[22,-2]]])line(g,q,3.4,'#f5e6b4')},
 com(g){dot(g,0,-6,20,INK,15);dot(g,0,-6,17,'#fff',12.4);for(const[a,b]of[[-8,-9],[3,-13],[9,-6],[-2,-5]])dot(g,a,b,2,'#e6e0d2');blob(g,'M-24 -4L24 -4Q22 18 9 20L-9 20Q-22 18 -24 -4Z','#3f86d8',2.8);line(g,[[-20,3],[20,3]],2.4,'#fff')},
 xu(g){dot(g,0,0,14,INK);dot(g,0,0,11,'#ffb81f');dot(g,0,0,7,'#ffe36e')},
 len(g){dot(g,0,0,36,INK);dot(g,0,0,32.5,'#ff5f8f');g.save();g.beginPath();g.arc(0,0,32.5,0,7);g.clip();for(const[a,c]of[[.3,'#ff9fbe'],[1.5,'#d93a70'],[2.5,'#ff9fbe']]){g.save();g.rotate(a);for(let i=-3;i<4;i++){g.beginPath();g.ellipse(0,i*9,34,9,0,0,3.14);g.lineWidth=2.6;g.strokeStyle=c;g.stroke()}g.restore()}g.restore()},
 bo(g){for(const x of[-9,0,9])line(g,[[x*.5,18],[x*1.8,-24]],7,INK);for(const x of[-9,-4,0,5,9]){line(g,[[x*.5,18],[x*1.8,-22]],3.6,x%2?'#f0b93a':'#ffd75e');dot(g,x*1.9,-25,4,'#ffcf3f',7)}line(g,[[-7,4],[7,4]],6,'#b0452f')}};

// ---------- Ải 1 ----------
const FW=300,CLUMPS=12,LEN=7700;
const LV1={n:`Ải 1: Thử thách của bà ${TEN.tr.b}`,
 // mặt đất: [từ, tới, độ cao]; chỗ trống giữa hai đoạn là mương nước
 land:[[-900,3230,0],[3350,3930,58],[4060,4560,0],[4560,4690,52],[4690,5060,106],[5060,5240,40],[5570,8800,0]],
 // chỗ đứng cao: nhảy xuyên từ dưới lên được, k là hình vẽ
 deck:[[4800,4940,222,'tre'],[5300,5505,22,'coc'],[6330,6500,118,'rom'],[6790,6960,118,'rom']],
 field:[[420],[980],[1540],[2100],[2870],[3500,58],[4160],[4726,106],[5660],[7060]],
 food:[['com',2540,0],['banh',3640,58],['com',4620,52],['banh',5385,22],['banh',6000,0]],
 chest:[[4870,222],[3290,128]],
 wave:{0:[['chim',3]],1:[['chuot',3],['chim',1]],2:[['chim',3],['chuot',2]],3:[['chim',3],['chuot',4]]},
 dog:[[3800,3370,3910,58],[4440,4075,4545,0],[5880,5690,5985,0]],rat:[[3120,2800,3215],[5930,5640,5985]],bird:[3000,3660,4300,4880,5700],
 nar:[[5235,5575]],more:()=>QB(),cp:[250,2700,6020],zone:['Khu 1: Ruộng đầu làng','Khu 2: Ruộng giữa đồng','Khu 3: Ruộng cuối đồng'],arena:[6060,7420]};

LVS[1]=LV1;
const say1=(a,b='')=>{say(a,1700);A.sub=b};
function advFighter(){const f={i:byId('polonau'),c:{...VAI1},side:0,up:P.up,in:newIn(),wins:0,pose:POSE.idle,eq:{w:['liem','liem','liem','liem'],k:null},nm:TEN.tr.k,sv:0};reset(f);return Object.assign(f,{wk:1,mt:30,x:0,face:1,b:0,coy:0})}
function advStart(z=0,keep){
  const L=LV1,f=advFighter(),old=keep&&A;
  A={zm:deep()?1:0,wpn:0,L,n:1,z,t:0,phase:'play',foes:[],food:L.food.map(([k,x,b])=>({k,x,b})),chest:old?old.chest:L.chest.map(([x,b])=>({x,b,o:0})),lock:null,shot:[],bits:[],boss:null,talk:null,cam:0,tip:'',tipT:0,seen:old?old.seen:{},lost:old?old.lost:0,time:old?old.time:0,xu:old?old.xu:0,
    fields:L.field.map(([x,b=0],i)=>{const q=old?.fields[i],c=[...Array(CLUMPS)].map((_,k)=>({x:x+14+k*(FW-28)/(CLUMPS-1),s:0,c:0}));
      // ruộng ở các khu đã qua thì giữ nguyên như lúc gặt
      return q&&(x<L.cp[z]||z===2&&i<9)?q:{i,x,b,c,done:0,w:0}})};
  const d={i:0,c:{h:1,id:'x'},side:1,x:1e4,y:0,b:0,hp:100,st:'idle',in:newIn(),face:-1,inv:0,mt:0,nm:'',dead:0};
  G={adv:A,f:[f,d],stage:0,D:DIFF[1],round:1,proj:[],pop:[],dust:[],shake:0,stop:0,slow:0,phase:'fight',pt:0,time:3600,cam:null};
  window.HT?.wear1?.(f);f.zm=A.zm;f.z=0;f.x=L.cp[z];f.safe=f.x;A.cam=f.x+120;A.num=A.fields.filter(q=>q.done).length;
  if(z)A.food=A.food.filter(q=>q.x>f.x-100);
  for(const[x,a,b,h]of L.dog)if(x>f.x)A.foes.push(mkFoe('cho',x,h,[a,b]));for(const[x,a,b]of L.rat)if(x>f.x)A.foes.push(mkFoe('chuot',x,0,[a,b]));for(const x of L.bird)if(x>f.x)A.foes.push(mkFoe('chim',x,200,[x-420,x+420]));
  A.boss={x:7120,y:0,vx:0,vy:0,hp:250,max:250,gh:250,st:'ngu',t:0,face:-1,flash:0,n:0,roar:0,cr:1,hd:0};
  ZOOM.v=1;VIEW.reset();say1(L.zone[z]);advHud(1)}
const KHP={chim:3,chuot:7,cho:24};
const mkFoe=(k,x,y,r)=>({k,x,y,r,x0:x,vx:0,vy:0,hp:KHP[k],t:Math.random()*40|0,st:k==='cho'?'canh':k==='chuot'?'chay':'bay',face:-1,cd:60+Math.random()*60,flash:0,walk:0,tg:null,z:k&&A?.zm?rndZ(x*.37+k.length,x):0});
function spawnWave(i,F){for(const[k,n]of LV1.wave[i])for(let j=0;j<n;j++){const s=(j+i)%2?1:-1,[a,b]=A.lock;
  if(k==='chim')A.foes.push(Object.assign(mkFoe('chim',F.x+FW/2+s*(520+j*70),230+j*40,[a+20,b-20]),{wv:1}));else A.foes.push(Object.assign(mkFoe('chuot',Math.max(a+50,Math.min(b-50,F.x+FW/2+s*(190+j*50))),0,[a+30,b-30]),{wv:1,st:'chui',t:-j*26}))}}

// ---------- Địa hình ----------
const landAt=x=>{for(const[a,b,h]of CL().land)if(x>=a&&x<=b)return h;return-400};
function floorUnder(x,y,thin=1){let m=Math.max(landAt(x-11),landAt(x+11));if(thin){for(const[a,b,h,k]of CL().deck)if(x>a-8&&x<b+8&&y>=h-(k==='sat'?20:3)&&h>m&&!(A?.hz&&k!=='sat'&&Math.abs(A.hz)>30))m=h;if(A?.mv)for(const[a,b,h]of A.mv)if(x>a-8&&x<b+8&&y>=h-9&&h>m)m=h}return m}
// ---------- Đánh trúng ----------
const foeBox=e=>e.box||({chim:[24,34],chuot:[32,38],cho:[56,84]})[e.k];
const heroMul=f=>(.76+f.c.pow*.04)*(1+f.up.dmg*.12)*(f.gm||1);
function hurtFoe(e,n,dir,big){if(A.L.hurtFoe)return A.L.hurtFoe(e,n,dir,big);if(e.st==='di'||e.st==='nem'||e.st==='chui'&&e.t<8)return 0;e.hp-=n;e.flash=6;G.stop=big?5:3;const[,h]=foeBox(e);puff(e.x,GY-e.y-h*.6,big?8:4,'star');sfx(big?'big':'hit');
  if(e.hp<=0){e.st='di';e.t=0;e.vx=dir*(e.k==='cho'?7:8);e.vy=e.k==='cho'?6:8;e.face=dir;if(e.k==='chim')for(let i=0;i<5;i++)bit(e.x,e.y+16,'long');sfx(e.k==='chim'?'chirp':e.k==='chuot'?'squeak':'bark')}
  else{e.vx=dir*(big?8:4.5);e.vy=e.k==='chim'?2:3;if(e.st!=='lao'||big){e.st='dau';e.t=0}}return 1}
function hurtBoss(n,dir,x,y){if(A.L.hurtBoss)return A.L.hurtBoss(n,dir,x,y);const b=A.boss;if(!b||['ngu','day','thua','chay'].includes(b.st))return 0;b.hp=Math.max(0,b.hp-n);b.flash=5;G.stop=n>6?5:3;puff(x??b.x-b.face*60,GY-(y??110),n>6?9:5,'star');sfx(n>6?'big':'hit');
  if(!calm&&n>6)G.shake=6;if(b.hp<=0){b.st='thua';b.t=0;b.vx=0;A.shot=[];for(const e of A.foes)if(e.st!=='di')hurtFoe(e,99,1);sfx('ko');G.shake=calm?0:12;G.slow=calm?0:36}
  else if(n>11&&!['nhay','gao'].includes(b.st)){b.st='choang';b.t=0}return 1}
// Chiều sâu (A.zm): z là hàng đứng, lùi vào trong là dương, ra gần người xem là âm. Gần cùng hàng mới đánh trúng.
// Bản 2D bật sẵn ở mọi ải. Bản 3D tắt, trừ khi đặt ADV.X.zOn=1 trước lúc vào ải.
const deep=()=>window.ADV?.X.zOn??!D3,ZB=40,ZF=-56,BK=50,go1=(a,b,v)=>a+Math.max(-v,Math.min(v,b-a));
// L.nar: các đoạn hẹp chỉ vừa một hàng (cầu, cọc, dây leo). Tới gần thì đường thu dần về giữa
const dpx=x=>{let m=1;for(const[a,b]of CL().nar||[])m=Math.min(m,x<a?(a-x-8)/100:x>b?(x-b-8)/100:0);return Math.max(0,m)},clz=(z,x)=>{const d=dpx(x);return Math.max(ZF*d,Math.min(ZB*d,z||0))},rndZ=(n,x)=>A.zm?clz(hz(n,7)*92-54,x):0;
// A.ez là hàng của đòn địch đang xét, A.eb là bề dày của đòn. YR của game dời chữ nổi và bụi theo hàng
const inZ=(z,b,fn)=>{if(!A.zm)return fn();const w=A;w.ez=z||0;w.eb=b;YR=w.ez;try{return fn()}finally{w.ez=null;YR=0}},rowOff=h=>!!A.zm&&A.ez!=null&&Math.abs((h.z||0)-A.ez)>A.eb;
const bossOut=['ngu','dau','day','thua','chay','het','lay','bay2'],foeOut=['di','nem','chui','moc','bay2'];
function heroZ(f){if(!A.zm)return hero(f);const w=A;f.zm=f.swim?0:1;f.z||=0;w.hz=f.z;YR=f.z;w.sz=undefined;w.sb=36;const z0=f.z;try{hero(f)}finally{w.hz=0;YR=0}
  // ra đòn thì tự bước vào đúng hàng của kẻ địch ở gần, khỏi phải canh từng chút
  if(f.st==='atk'&&!f.arm&&f.t<=MV[f.mv].s+1){let m=null,d=75;for(const e of[...A.foes.filter(e=>!foeOut.includes(e.st)),...A.boss&&!bossOut.includes(A.boss.st)?[A.boss]:[]]){const x=(e.x-f.x)*f.face,q=Math.abs((e.z||0)-f.z);if(x>-20&&x<170+(e.box?.[0]||0)*.5&&q<d&&Math.abs(e.y-tot(f))<160){d=q;m=e}}if(m)f.z=go1(f.z,m.z||0,5)}
  // trên bục gỗ, hoặc đang nhảy lên bục thì tự về giữa
  const on=f.y<=0&&f.b>landAt(f.x)+5,up=f.vy>0&&CL().deck.some(([a,b])=>f.x>a-40&&f.x<b+40);if((on||up)&&!f.in.c&&!f.in.d)f.z*=.86;f.z=clz(f.z,f.x)}
// vật mình ném: bay dần về hàng của mục tiêu. Gọi trước khi quét trúng, xong hết thì gọi offZ
function projZ(p,f){if(!A.zm)return;if(p.z===undefined){p.z=f.z||0;const d=Math.sign(p.vx)||f.face,L=[...A.foes.filter(e=>!foeOut.includes(e.st)),...A.boss&&!bossOut.includes(A.boss.st)?[A.boss]:[],...A.shot.filter(s=>s.k==='len'&&!s.back)].filter(e=>(e.x-f.x)*d>16&&Math.abs(e.x-f.x)<520&&Math.abs(e.y-tot(f)-60)<340).sort((a,b)=>rowD(a,f)-rowD(b,f))[0];p.tz=L?L.z||0:p.z}p.z=go1(p.z,p.tz??p.z,8);A.sz=p.z;A.sb=50;YR=p.z}
const rowD=(e,f)=>Math.abs(e.x-f.x)+(A.zm?Math.abs((e.z||0)-(f.z||0))*1.5:0),offZ=()=>{A.sz=undefined;A.sb=36;YR=0};
// vẽ theo hàng: xa vẽ trước, gần vẽ sau, xa nhỏ hơn một chút. b là độ cao mặt đất dưới chân
const layers=(g,zm)=>{const Q=[];return{at(z,x,fn,b=0){zm?Q.push([z||0,x,b,fn]):fn()},flush(){Q.sort((a,b)=>b[0]-a[0]);for(const[z,x,b,fn]of Q){const s=1-z*.0014,y=GY-b;g.save();g.translate(x,y-z);g.scale(s,s);g.translate(-x,-y);fn();g.restore()}Q.length=0}}};
// mặt đất có bề rộng: vệt cỏ ở mép trong, lối đi, rồi bờ đất phía trước. tx(t) trả về ảnh nền, màu lối đi, màu bờ
function groundZ(g,x0,vw,bottom,land,tx){const W=BK-ZF+8;for(const[a,b,h,t]of land){if(b<x0||a>x0+vw)continue;const l=Math.max(a,x0-20),r=Math.min(b,x0+vw+20),y=GY-h-BK,y1=y+W,[c,c1,c2]=tx(t),q=grad(g,y,y1,...c1);g.fillStyle=q;g.fillRect(l,y,r-l,W);g.fillStyle=c2;g.fillRect(l,y1,r-l,Math.max(0,bottom-y1));
    g.save();g.beginPath();g.rect(l,y,r-l,bottom-y+9);g.clip();for(let x=Math.floor(l/480)*480;x<r;x+=480){g.globalAlpha=1;g.drawImage(c,0,0,960,64,x,y,480.6,32);g.drawImage(c,0,0,960,420,x,y1,480.6,210);for(let i=0;i<9;i++){const X=x+hz(x+i*7)*480,Y=y+34+hz(x+i,3)*(W-44);g.globalAlpha=.5;dot(g,X,Y,7+hz(x+i,5)*15,i%2?'#00000018':'#ffffff26',2.6)}}g.restore();g.globalAlpha=1;
    line(g,[[l,y],[r,y]],3.4,INK);line(g,[[l,y1],[r,y1]],2.6,INK);if(a>x0-10)line(g,[[a,y],[a,bottom]],4,INK);if(b<x0+vw+10)line(g,[[b,y],[b,bottom]],4,INK)}}
// hàng rào: bốn cọc tre đứng dọc theo bề rộng đường
function fenceZ(g,x,at,b=0){const Z=[42,10,-22,-54];Z.forEach((z,i)=>at(z,x,()=>{const Y=GY-b,h=128+i%2*10,X=x+(1.5-i)*15,n=i<3?32:0;if(n)for(const y of[36,92]){line(g,[[X,Y-y],[X-15,Y-y+n]],12,INK);line(g,[[X,Y-y],[X-15,Y-y+n]],7,'#c9a35a')}line(g,[[X,Y+6],[X,Y-h]],14,INK);line(g,[[X,Y+6],[X,Y-h]],8.6,'#9ccc56');for(const k of[.25,.5,.75])line(g,[[X-4,Y-h*k],[X+4,Y-h*k]],2.4,'#4d7a2c')},b))}
const QB=()=>A.zm?[['q','Đỡ: giữ để đỡ đòn cao và đòn thấp','<b>Giữ để đỡ</b>']]:[];
// A.sz là hàng của đòn đang bay, để trống thì lấy hàng của người đánh
const zok=(e,f,k=0)=>!A.zm||Math.abs((e.z||0)-(A.sz??f.z??0))<(A.sb||36)+k;
// quét một đòn qua mọi kẻ địch; seen giữ những ai đã trúng trong cùng một đòn
function sweep(f,x0,x1,y0,y1,n,big,seen,dir=f.face){let c=0;for(const e of A.foes){if(seen.has(e)||!zok(e,f))continue;const[w,h]=foeBox(e);if(e.x+w>x0&&e.x-w<x1&&e.y+h>y0&&e.y<y1&&hurtFoe(e,n,dir,big)){seen.add(e);c++}}
  const b=A.boss,[bw,bh]=b?.box||[125,200];if(b&&!seen.has(b)&&zok(b,f,26)&&b.x+bw>x0&&b.x-bw<x1&&b.y+bh>y0&&b.y<y1&&hurtBoss(n,dir,Math.max(x0,Math.min(x1,b.x)),(y0+y1)/2)){seen.add(b);c++}
  for(const s of A.shot)if(s.k==='len'&&!s.back&&zok(s,f)&&s.x+34>x0&&s.x-34<x1&&s.y+60>y0&&s.y<y1){s.back=1;s.vx=dir*11;s.vy=4;c++;sfx('big');G.stop=4;puff(s.x,GY-s.y-30,8,'star')}
  return c}
const{hit:_h,strike:_s}={hit,strike};
// chiêu của game gọi hit() với đối thủ; ở đây đối thủ là bóng đứng ngay chỗ kẻ địch gần nhất
hit=function(a,d,o){if(!G.adv)return _h(a,d,o);const x=o.x??d.x,s=new Set();return sweep(a,x-90,x+90,-20,240,o.dmg*heroMul(a),o.kd,s,o.dir??a.face)};
strike=function(f,o,m,x){if(!G.adv)return _s(f,o,m,x);const r=m.reach*(.5+.5*f.c.h)+24,y=tot(f)+150*f.c.h*m.y;return sweep(f,f.face>0?f.x-16:f.x-r,f.face>0?f.x+r:f.x+16,y-110,y+48,m.dmg*heroMul(f),m.kd,f.seen??=new Set())};
function reap(x0,x1,y0,y1,f){let n=0;for(const F of A.fields){if(F.done||F.x>x1||F.x+FW<x0||F.b+90<y0||F.b>y1)continue;if(F.i===9&&A.boss){if(!A.seen.canh||tick-A.seen.canh>150){A.seen.canh=tick;tip('Mèo Hoang đang canh ruộng 10. Đuổi nó đi đã!')}continue}
    for(const c of F.c)if(!c.s&&c.x>x0&&c.x<x1){c.s=1;c.c=tick;n++;for(let i=0;i<3;i++)bit(c.x,F.b+30+i*16,'rom',f.face)}
    if(n){F.cut=1;if(F.c.every(c=>c.s))finishField(F)}}
  if(n){sfx('cut');A.seen.gat=1}return n}
function finishField(F){F.done=tick||1;A.num++;sfx('done');const ate=F.c.filter(c=>c.s===2).length;pop(ate>=CLUMPS/2?'Được nửa gánh!':'Được 1 gánh thóc!',F.x+FW/2,GY-F.b-150,'#ffe36e');for(let i=0;i<16;i++)bit(F.x+Math.random()*FW,F.b+40,'rom');advHud(1)}
function bit(x,y,k,d=0){A.bits.push({x,y:y+(A.zm&&!D3?YR:0),z:A.zm?YR:0,k,vx:(Math.random()-.5)*5+d*2.4,vy:3+Math.random()*4.5,r:Math.random()*6,a:0,s:.7+Math.random()*.6})}
const tipZ=t=>t.replace(/hoặc vuốt (lên|xuống)( để)?( giơ tay)? (che đầu|đỡ|che)/g,'hoặc giữ nút Đỡ').replace(/[Vv]uốt (lên|xuống)( để)?( giơ tay)? (che đầu|đỡ|che)/g,(m)=>(m[0]==='V'?'G':'g')+'iữ nút Đỡ').replace(/bấm Nhảy để tránh(?=,)/g,'bước sang bên hoặc nhảy để tránh').replace(/Bấm Nhảy để tránh(?=,)/g,'Bước sang bên hoặc nhảy để tránh').replace('để tránh, giữ','để tránh, hoặc giữ');
function tip(t,ms=3600){if(A.zm)t=tipZ(t);if(A.tip===t)return;A.tip=t;A.tipT=ms/16.7|0;const e=$('advtip');e.lastChild.textContent=t;cumunFace(e.firstChild);e.classList.add('on')}
// hi: đòn từ trên cao xuống. Che đầu (f.hi) chặn đòn cao ở mọi phía, đỡ thấp chặn đòn trước mặt; đỡ sai tầm thì vẫn trúng
function hurtHero(n,dir,kd,hi=0){const f=G.f[0];if(rowOff(f)||f.buy||A.phase!=='play'||f.inv>0||f.hp<=0||f.st==='sp'||f.st==='down'||f.st==='throw')return 0;n*=f.gd||1;if(f.horse)kd=0;
  if(f.st==='block'&&!f.ba&&!hi!==!f.hi&&!(A.seen.sai>2)){A.seen.sai=(A.seen.sai||0)+1;tip(hi?'Đòn từ trên cao! Vuốt lên để giơ tay che đầu.':'Đòn thấp trước mặt! Vuốt xuống để đỡ.')}
  if(f.st==='block'&&(f.ba?hi||dir===-f.face:hi?f.hi:!f.hi&&dir===-f.face)){f.hp=Math.max(1,f.hp-n*.15);f.vx=dir*4;f.inv=14;sfx('block');puff(f.x+(hi?0:f.face*26),GY-tot(f)-(hi?190*f.c.h:90),5,'#bfe6ff');return 2}
  f.hp=Math.max(0,f.hp-n);f.flash=5;f.arm=0;G.stop=4;if(!calm)G.shake=kd?9:5;sfx(kd?'big':'hit');gainA(f,n*.9);puff(f.x,GY-tot(f)-95,6,'star');
  if(f.hp<=0||kd){set(f,'down');f.lie=0;f.vy=6;f.y=Math.max(f.y,.1);f.vx=dir*6}else{set(f,'hurt');f.stun=15;f.vx=dir*5;f.face=-dir}f.inv=f.hp>0?62:0;return 1}

// ---------- Chiêu theo ải ----------
// Nút Chiêu của mỗi ải: ải 1 là ném đá, ải sau thêm dòng vào đây. A.wpn là null thì nút Chiêu trở lại tuyệt chiêu và vật như các chế độ khác
// mt là năng lượng tốn mỗi lần
const WPN=[{n:'Ném đá',dmg:8,mt:12,cd:26,v:14,r:16,i:'<svg viewBox="0 0 32 32"><path d="M7 22L5 14L11 6L21 5L28 13L26 23L17 28Z"/><path d="M12 12L17 10" fill="none"/></svg>'}];
function throwW(f){if(WPN[A.wpn].fn)return WPN[A.wpn].fn(f);const w=WPN[A.wpn],x=f.x+f.face*34,y=GY-tot(f)-118*f.c.h;let vy=-2.6;const G1=.26;
  // nhắm vào địch gần nhất phía trước, để ném trúng cả chim đang bay
  const L=[...A.foes.filter(e=>!['di','nem'].includes(e.st)&&!(e.st==='chui'&&e.t<8)).map(e=>[e.x,e.y+foeBox(e)[1]*.5,e.z]),...(A.boss&&!['ngu','day','thua','chay'].includes(A.boss.st)?[[A.boss.x,A.boss.y+95,A.boss.z]]:[]),...A.shot.filter(s=>!s.back).map(s=>[s.x,s.y+34,s.z])].filter(q=>(q[0]-f.x)*f.face>30&&Math.abs(q[0]-f.x)<470).sort((a,b)=>rowD({x:a[0],z:a[2]},f)-rowD({x:b[0],z:b[2]},f))[0];
  if(L){const T=Math.max(2,Math.abs(L[0]-x)/w.v);vy=Math.max(-10,Math.min(9,(GY-L[1]-y)/T-G1*T/2))}
  G.proj.push({k:'da',x,y,vx:f.face*w.v,vy,g:G1,rot:0,spin:.3*f.face,r:w.r,life:70,dmg:w.dmg*(f.ww||1)});sfx('swing')}
const drawDa=(g,p)=>{g.save();g.translate(p.x,p.y);g.rotate(p.rot);g.scale(p.r/13,p.r/13);g.lineJoin='round';blob(g,'M-12 4L-13 -5L-6 -13L6 -13L13 -4L11 7L1 13Z','#b9b4c4',3);line(g,[[-6,-5],[0,-8]],2.4,'#f1eef6');g.restore()};
const HIGH={l:2,xa:1.85,aF:[130,88],aB:[212,-78],lF:[30,-40],lB:[-24,-30]};
{const p0=poseOf;poseOf=function(f){if(f.st==='block'&&f.hi&&G?.adv){f.expr='angry';return[HIGH,.5,0]}if(f.st!=='nemda')return p0(f);f.expr='angry';return[f.t<8?{...POSE.wind,aF:[196,40],aB:[70,30],l:-10}:f.t<18?{...POSE.cast,aF:[74,-6],l:20}:POSE.idle,.55,0]}}

// ---------- Người chơi ----------
// đang chạy thì mất sức: năng lượng đứng yên, giống lúc dùng vũ khí
const gainA=(f,n)=>{if(!f.tired)gain(f,n)};
function setRun(v){if(!A)return;A.run=v;const k=document.querySelector('#pads [data-k=b]');if(k){k.classList.toggle('on',!!v);k.setAttribute('aria-pressed',!!v)}}
// đấm lúc đang nhảy: cùng tầm và sức với cú đá trên không, chỉ khác thế tay
const JA=['air','pj'];MV.pj={...MV.air};POSE.pj={...POSE.jump,l:16,xa:1.36,aF:[18,112],aB:[100,2]};
const near1=(f,r)=>A.foes.filter(e=>!['di','nem'].includes(e.st)&&Math.abs(e.x-f.x)<r&&e.y<tot(f)+150&&e.y>tot(f)-50).sort((a,b)=>Math.abs(a.x-f.x)-Math.abs(b.x-f.x))[0];
function hero(f){
  const n=f.in,Z=A.phase==='play',zm=A.zm&&f.zm,up=zm?0:n.c,dn=zm?0:n.d,ud=zm?(n.c?1:0)-(n.d?1:0):0;if(!Z)Object.assign(n,newIn(),{c:0});const dir=n.r-n.l,sw=f.swim,air=f.y>0&&!sw;for(const k of['u','p','k','s','g','w','v'])if(n[k]>0)n[k]--;if(f.wcd>0)f.wcd--;if(A.wpn!=null&&(n.s||n.g)){n.s=n.g=0;n.v=8}
  const run=!!dir&&(A.run||!!n.n),V=(2.3+f.c.spd*.3)*(1+f.up.spd*.07)*(f.gs||1)*(f.horse?1.45:1)*(run?1.6:1)*(sw?sw:1);if(n.w&&A.L.sw){n.w=0;A.L.sw(f)}
  f.tired=run&&f.st==='idle';if(f.tired&&!A.seen.run&&A.tip===''){A.seen.run=1;tip('Đang chạy thì năng lượng không tăng. Bấm Chạy lần nữa để đi bộ.')}
  f.t++;if(f.inv>0)f.inv--;if(f.flash>0)f.flash--;f.coy=air?f.coy-1:7;if(f.arm&&f.st==='idle'&&f.t>34)f.arm=0;
  const go=(b,arm)=>{if(dir)f.face=dir;f.arm=arm;f.seen=new Set();f.cutN=0;f.hitN=0;if(air){n.p=n.k=0;set(f,'atk',b==='p'?'pj':'air');sfx('swing')}else{swing(f,b);n.w=0}},
   jump=()=>{n.u=0;f.vy=f.jv||12.6;f.y=Math.max(f.y,.1);f.coy=0;sfx('jump');puff(f.x,GY-f.b-4,3,'#fff')};
  if(f.st==='idle'){
    if(n.w&&!air)go('p',1);else if(n.p)go('p',0);else if(n.k)go('k',0);
    else if(n.v&&!(f.wcd>0)&&f.mt<WPN[A.wpn].mt){n.v=0;tip('Chưa đủ năng lượng. Đấm đá trúng địch để nạp thêm.')}
    else if(n.v&&!(f.wcd>0)){n.v=0;f.mt-=WPN[A.wpn].mt;A.seen.ch=1;if(dir)f.face=dir;f.arm=0;f.wcd=WPN[A.wpn].cd;set(f,'nemda')}
    else if(n.u&&f.coy>0&&!sw)jump();
    else if(!air&&(n.s||n.g)){const e=near1(f,105),c=50;if(f.mt<c){n.s=n.g=0;tip('Chưa đủ năng lượng. Đấm đá trúng địch để nạp thêm.')}
      else if(n.s){n.s=0;f.mt-=c;f.arm=0;if(dir)f.face=dir;startSp(f);A.seen.ch=1;if(A.tipT>0)A.tipT=1;sfx('spec')}
      else if(e){n.g=0;f.mt-=c;f.arm=0;f.face=e.x>=f.x?1:-1;set(f,'throw');e.st='nem';e.t=0;f.held=e;sfx('spec')}else{n.g=0;tip('Giữ nút Chiêu để tung chiêu. Chạm nhanh khi sát địch thì vật nó đi.')}}
    else if(zm&&!air&&n.q){f.hi=0;f.ba=1;set(f,'block')}
    else if(!air&&up&&!sw){f.hi=1;f.ba=0;set(f,'block')}
    else if(!air&&dn&&!sw){f.hi=0;f.ba=0;if(CL().deck.some(([a,b,h])=>f.b===h&&f.x>a-8&&f.x<b+8&&landAt(f.x)<h&&landAt(f.x)>-50)&&f.dn){f.drop=f.b;f.y=.1;f.dn=0}else set(f,'block')}
    if(f.st==='idle'){if(dir)f.face=dir;if(air)f.vx=lerp(f.vx,dir*V,.14);else{f.vx=lerp(f.vx,dir*V,.45);if(!dir&&Math.abs(f.vx)<.5)f.vx=0;f.walk=dir||ud?(f.walk||0)+(run?.25:.18):0;if(run&&!sw&&f.t%8===0)puff(f.x-dir*16,GY-f.b-4,1,'#ffffffcc')}}
    f.dn=!n.d&&f.b>0?1:f.dn;if(ud)f.z+=ud*Math.min(V,5.4)*(dir?.5:.66)}
  else if(f.st==='atk'){const m=MV[f.mv],w=f.arm;f.vx=air?lerp(f.vx,dir*V,.08):w?lerp(f.vx,run?0:dir*V*.62,run?.5:.3):f.vx*.7;
    if(f.t>m.s&&f.t<=m.s+m.a){// liềm chỉ gặt lúa; tay chân chỉ đánh đối thủ
      if(w){const r=96*f.c.h,Y=tot(f);f.cutN+=reap(f.face>0?f.x-22:f.x-r,f.face>0?f.x+r:f.x+22,Y-30,Y+100,f)}else if(strike(f,null,m))f.hitN=1,gainA(f,m.dmg*1.5)}
    const nx=f.t>m.s+m.a+(w?2:0);if(nx&&!air&&!JA.includes(f.mv)){if(n.w)go('p',1);else if(n.p)go('p',0);else if(n.k)go('k',0);else if(n.u)set(f,'idle'),jump()}if(f.st==='atk'&&f.t>m.s+m.a+m.r)set(f,'idle')}
  else if(f.st==='sp'){const d=G.f[1],L=[...A.foes.filter(e=>e.st!=='di'),...(A.boss&&A.boss.st!=='ngu'?[A.boss]:[])].filter(e=>(e.x-f.x)*f.face>0&&Math.abs(e.x-f.x)<560).sort((a,b)=>Math.abs(a.x-f.x)-Math.abs(b.x-f.x))[0];d.x=L?L.x:f.x+f.face*330;d.y=0;d.b=f.b;YR=f.b;try{if(special(f,d))set(f,'idle')}finally{YR=0}f.vx*=.6}
  else if(f.st==='nemda'){f.vx=air?lerp(f.vx,dir*V,.08):lerp(f.vx,dir*V*.62,.3);if(f.t===9)throwW(f);if(f.t>20)set(f,'idle')}
  else if(f.st==='throw'){const e=f.held;f.vx=0;if(e){const q=ss((f.t-8)/14);if(f.t<32){e.x=lerp(e.x,f.x+f.face*lerp(46,0,q),.45);e.y=f.b+lerp(0,188*f.c.h,q)}if(f.t===10)sfx('jump');if(f.t===32){e.st='bay2';e.t=0;e.vx=f.face*12;e.vy=5;f.held=null;sfx('big');pop('VẬT!',f.x,GY-f.b-250*f.c.h,'#ff6b3d')}}if(f.t>50)set(f,'idle')}
  else if(f.st==='hurt'){f.vx*=.88;if(f.t>f.stun)set(f,'idle')}
  else if(f.st==='block'){f.vx*=.7;if(dir&&!dn)f.face=dir;if(up||dn)f.hi=up?1:0;if(f.hi&&(n.p||n.k||n.u||n.v))set(f,'idle');else if(n.p||n.k){f.arm=0;f.seen=new Set();const m=n.k?'lk':'lp';n.p=n.k=0;set(f,'atk',m);sfx('swing')}else if(f.ba?!n.q:!dn&&!up)set(f,'idle')}
  else if(f.st==='down'){if(f.y<=0&&f.t>3){f.vx*=.8;f.lie=(f.lie||0)+1;if(f.lie===1)puff(f.x,GY-f.b-6,5,'#fff');if(f.lie>28&&f.hp>0){set(f,'idle');f.inv=46}}}
  // đi ngang rồi rơi xuống
  let Y=tot(f),x=f.x+f.vx;const s=Math.sign(f.vx),w=landAt(x+s*16);if(s&&w>Y+10)x=f.x,f.vx=0;
  const[a,b]=A.lock||[40,(A.L.len||LEN)-60];f.x=Math.max(a+24,Math.min(b-24,x));
  // bơi: giữ Nhảy hoặc vuốt lên để ngoi lên, vuốt xuống để lặn. ceil là trần nước, trần đá của ải
  if(sw){const uy=f.st==='down'?-.6:(n.c||n.uh?1:0)-(n.d?1:0);f.vy=lerp(f.vy,uy?uy*V*.9:-.35,.13);const fl=Math.max(0,floorUnder(f.x,Y+12)),top=q=>A.L.ceil(q)-112,tx=top(f.x+Math.sign(f.vx)*26);if(f.vx&&Y>tx+14&&f.st!=='down'){f.x-=f.vx;f.vx=0}Y=Math.min(Math.max(fl,Y+f.vy),Math.max(fl,top(f.x)));f.b=fl;f.y=Y-fl;if(f.y<=0&&f.vy<0)f.vy=0}
  else{if(f.y>0||f.vy>0){f.vy-=n.uh||f.vy<5||f.st!=='idle'?.62:1;f.vy=Math.max(f.vy,-15)}const thin=h=>f.drop!==h;let fl=floorUnder(f.x,Y);if(f.drop!==undefined&&!thin(fl)){fl=floorUnder(f.x,Y,0);if(Y<f.drop-20)f.drop=undefined}
  Y+=f.y>0||f.vy>0?f.vy:0;if(Y<=fl&&f.vy<=0){if(f.y>0&&f.vy<-3){puff(f.x,GY-fl-2,2,'#fff');if(f.st==='atk'&&JA.includes(f.mv))set(f,'idle')}f.b=fl;f.y=0;f.vy=0}else{f.b=fl;f.y=Math.max(.01,Y-fl)}}
  if(f.y<=0&&landAt(f.x-46)===f.b&&landAt(f.x+46)===f.b)f.safe=f.x;
  if(!sw&&tot(f)<-46&&f.hp>0){sfx('splash');for(let i=0;i<14;i++)bit(f.x,-30,'nuoc');f.hp=Math.max(0,f.hp-8);f.flash=5;f.x=f.safe;f.b=landAt(f.x);f.y=.1;f.drop=undefined;f.vx=f.vy=0;f.inv=80;if(f.hp<=0){set(f,'down');f.lie=0}else{set(f,'idle');pop('Ùm! Ướt hết rồi!',f.x,GY-f.b-210,'#8fe3ff')}}
  gainA(f,.05);if(f.hp>0)f.hp=Math.min(100,f.hp+f.up.reg*.0022);f.gh=f.gh>f.hp?Math.max(f.hp,f.gh-.6):f.hp;
  if(f.hp<=0&&A.phase==='play'&&!A.L.out?.(f)){A.phase='dead';A.pt=0}}

// ---------- Xô đẩy ----------
// Luật chung mọi ải: mỗi người, mỗi con quái là một khối riêng. Chạm nhau trên mặt đất thì xô nhau ra, không chồng lên nhau. Con đang bay thì không tính.
const FLY=['chim','qua','qda'],NOSH=['di','nem','bay2','troi','chui'],okAt=(x,Y)=>{const h=floorUnder(x,Y+4);return h>=Y-26&&h<=Y+10};
function shove(f,own=1){const S=A.foes.filter(e=>!FLY.includes(e.k)&&!NOSH.includes(e.st)&&!e.free);
  if(own)for(let i=0;i<S.length;i++)for(let j=i+1;j<S.length;j++){const a=S[i],b=S[j];if(a.fix&&b.fix||Math.abs(a.y-b.y)>50||A.zm&&Math.abs((a.z||0)-(b.z||0))>22)continue;const w=(foeBox(a)[0]+foeBox(b)[0])*.8,d=b.x-a.x;if(Math.abs(d)>=w)continue;const s=Math.sign(d)||1,p=Math.min(3,(w-Math.abs(d))/2);for(const[o,k]of[[a,-s],[b,s]])if(!o.fix){const x=o.x+k*p;if(x>o.r[0]&&x<o.r[1]&&okAt(x,Math.max(0,o.y)))o.x=x}}
  if(f.hp<=0||f.st==='down'||f.cap||f.leo||f.horse)return;const Y=tot(f),H=150*f.c.h,[la,lb]=A.lock||[40,(A.L.len||LEN)-60],mv=d=>{const x=Math.max(la+24,Math.min(lb-24,f.x+d)),w=landAt(x+Math.sign(d)*16);if(w>Y+10||f.y<=0&&!okAt(x,Y))return 0;const m=Math.abs(x-f.x);f.x=x;return m};
  const one=(o,w,h,heavy)=>{if(A.zm&&Math.abs((o.z||0)-(f.z||0))>(heavy?30:24)||o.y>=Y+H*.7||o.y+h<=Y+8)return;const d=f.x-o.x,q=w*.72+20;if(Math.abs(d)>=q)return;const s=Math.sign(d)||-f.face,p=Math.min(12,q-Math.abs(d)),me=p*(heavy?1:o.st==='lao'?.9:.45),got=mv(s*me);if(own&&!o.fix&&p-got>.1){const x=o.x-s*(p-got);if(!o.r||x>o.r[0]&&x<o.r[1])o.x=x}};
  for(const e of S)one(e,...foeBox(e),e.fix);const b=A.boss;if(b&&!(A.L.ghost?A.L.ghost(b):['ngu','thua','chay','nhay'].includes(b.st)))one(b,...(b.box||[125,200]),1);
  for(const h of A.pup||[])if(h.on&&h.hp>0&&!h.horse&&Math.abs(tot(h)-Y)<70){const d=f.x-h.x;if(A.zm&&f.zm){const q=(f.z||0)-(h.z||0);if(Math.abs(d)<40&&Math.abs(q)<24)f.z+=(Math.sign(q)||(f.slot0>h.slot?1:-1))*1.5;continue}if(Math.abs(d)<44)mv((Math.sign(d)||(h.slot%2?1:-1))*Math.min(4,(44-Math.abs(d))*.5))}}

// ---------- Kẻ địch ----------
const ripe=(e)=>{let m=null,d=1e9;for(const F of A.fields)if(!F.done&&F.i<9&&!(F.c.filter(c=>c.s===2).length>4)&&F.x>e.r[0]-60&&F.x<e.r[1])for(const c of F.c)if(!c.s&&!(c.by&&c.by!==e&&A.foes.includes(c.by)&&c.by.tg===c)){const q=Math.abs(c.x-e.x)+hz(c.x,e.x0)*160;if(q<d){d=q;m=c;m.F=F}}if(m)m.by=e;return m};
function nibble(e,max){const c=e.tg;if(!c||c.s){e.tg=null;return 0}e.eat=(e.eat||0)+1;if(e.eat%24===0){sfx(e.k==='chim'?'chirp':'squeak');bit(c.x,c.F.b+50,'rom')}if(e.eat>max){e.eat=0;c.s=2;c.c=tick;e.tg=null;if(c.F.c.every(q=>q.s))finishField(c.F);return 1}return 0}
function foeStep(e,f){e.t++;if(e.flash>0)e.flash--;if(e.cd>0)e.cd--;const dx=f.x-e.x,ad=Math.abs(dx),Y=tot(f),[a,b]=e.r,ok=A.phase==='play'&&f.hp>0;
  const g=e.k==='chim'?0:Math.max(0,landAt(e.x));
  if(e.st==='di'){e.x+=e.vx;e.y+=e.vy;e.vy-=e.k==='chim'?-.25:.5;if(e.k!=='chim'&&e.y<g){e.y=g;e.vy=e.k==='cho'?4:3.4}return e.t<80}
  if(e.st==='nem')return true;
  if(e.st==='bay2'){e.x+=e.vx;e.y+=e.vy;e.vy-=.4;sweepThrown(e);if(e.y<g&&e.t>4||e.t>70){e.st='idle';e.y=Math.max(e.y,g);hurtFoe(e,99,Math.sign(e.vx),1)}return true}
  if(e.st==='dau'){e.x+=e.vx;e.vx*=.86;if(e.k!=='chim'){e.y+=e.vy;e.vy-=.6;if(e.y<=g){e.y=g;e.vy=0}}if(e.t>(e.k==='cho'?20:16)){e.st=e.k==='chim'?'bay':e.k==='cho'?'tho':'chay';e.t=0;e.cd=50}e.x=Math.max(a,Math.min(b,e.x));return true}
  const touch=(n,kd,hi)=>ok&&ad<foeBox(e)[0]+16&&Y<e.y+foeBox(e)[1]&&Y+150>e.y&&hurtHero(n,Math.sign(dx)||1,kd,hi);
  if(e.k==='chim'){
    if(e.st==='bay'){if(!e.tg||e.tg.s)e.tg=ripe(e);const c=e.tg,tx=c?c.x:f.x-Math.sign(dx)*150,ty=c?c.F.b+84:Math.max(0,f.b)+185,near=ad>760&&!e.wv;if(near)return true;const d=Math.hypot(tx-e.x,ty-e.y)||1,v=Math.min(4.2,d*.07);e.x+=(tx-e.x)/d*v;e.y+=(ty-e.y)/d*v+Math.sin(e.t*.2)*.9;if(Math.abs(tx-e.x)>8)e.face=Math.sign(tx-e.x);
      if(c&&d<9){e.st='mo';e.t=0;e.y=ty}else if(ok&&e.cd<=0&&ad<260&&e.t>50&&(!c||hz(e.t,e.x0)<.02)){e.st='ngam';e.t=0}}
    else if(e.st==='mo'){if(!e.tg||e.tg.s||nibble(e,170)){e.st='bay';e.t=0}else if(ok&&ad<150&&e.cd<=0&&e.t>40&&hz(tick,e.x0)<.02){e.st='ngam';e.t=0}}
    else if(e.st==='ngam'){e.face=Math.sign(dx)||1;e.y=lerp(e.y,Math.max(0,f.b)+215,.08);if(e.t===6)sfx('chirp');if(!A.seen.bo&&e.t===2&&A.tip===''){A.seen.bo=1;tip('Chim sắp bổ xuống! Vuốt lên để giơ tay che đầu.')}if(e.t>34){e.st='bo';e.t=0;e.vx=dx/26;e.vx=Math.max(-8,Math.min(8,e.vx));e.y0=e.y;e.y1=Y+70}}
    else if(e.st==='bo'){e.x+=e.vx;const q=e.t/26;e.y=q<1?lerp(e.y0,e.y1,Math.sin(q*1.571)):e.y+(e.t<62?0:5);if(e.t===27)e.vx*=.3;if(e.t<32)touch(4,0,1);if(e.t>74){e.st='bay';e.t=0;e.cd=130}}}
  else if(e.k==='chuot'){
    if(e.st==='chui'){if(e.t===1){puff(e.x,GY-g-4,7,'#b98a52');sfx('squeak')}e.y=g;if(e.t>30){e.st='chay';e.t=0}}
    else if(e.st==='chay'){if(ad>760&&!e.wv)return true;if(!e.tg||e.tg.s)e.tg=ripe(e);const c=e.tg,hunt=ok&&ad<250&&e.cd<=0,tx=hunt||!c?f.x:c.x,d=tx-e.x;if(Math.abs(d)>6)e.face=Math.sign(d);
      if(hunt&&ad<105){e.st='ngam';e.t=0}else if(Math.abs(d)>6){e.x+=e.face*2.7;e.walk+=.5}else if(c&&!hunt)nibble(e,210);e.y=g}
    else if(e.st==='ngam'){e.face=Math.sign(dx)||1;if(e.t>24){e.st='bo';e.t=0;e.vx=e.face*6;e.vy=5.4;sfx('squeak')}}
    else if(e.st==='bo'){e.x+=e.vx;e.y+=e.vy;e.vy-=.5;touch(5);if(e.y<=g){e.y=g;e.st='chay';e.t=0;e.cd=100}}e.x=Math.max(a,Math.min(b,e.x))}
  else{
    if(e.st==='canh'){if(e.t%170<80){e.face=(e.t/170|0)%2?1:-1;e.x+=e.face*1.1;e.walk+=.16}if(e.x<a+20||e.x>b-20)e.x=Math.max(a+20,Math.min(b-20,e.x));if(ok&&ad<400&&Math.abs(Y-e.y)<150&&f.x>a-150&&f.x<b+150){e.st='gu';e.t=0;sfx('bark');if(!A.seen.cho){A.seen.cho=1;tip('Chó hoang sắp lao tới! Bấm Nhảy để tránh, vuốt xuống để đỡ.')}}}
    else if(e.st==='gu'){e.face=Math.sign(dx)||1;if(e.t>42){e.st='lao';e.t=0;e.vx=e.face*7.4}}
    else if(e.st==='lao'){e.x+=e.vx;e.walk+=.55;if(e.t%9===0)puff(e.x-e.face*40,GY-e.y-4,2,'#e9d3a8');const r=touch(9,1);if(r===2){e.st='tho';e.t=0}if(e.t>62||e.x<a+16||e.x>b-16||r){e.st='tho';e.t=0;e.x=Math.max(a+16,Math.min(b-16,e.x))}}
    else if(e.st==='tho'){if(e.t>66){e.st='canh';e.t=0}}e.y=g}
  return true}
// bước theo hàng của người chơi; đã lấy đà thì giữ nguyên hàng, nên bước sang bên là né được
function foeZ1(e,f){if(!A.zm)return foeStep(e,f);return inZ(e.z,e.k==='cho'?38:34,()=>{const z=e.z||0,T=f.z||0,near=Math.abs(f.x-e.x)<460,far=Math.abs(T-z)>28;if(e.k==='chuot'&&e.st==='chay'&&far&&e.cd<2)e.cd=e.cd>0?2:0;if(e.k==='chuot'&&e.st==='ngam'&&far&&e.t>20)e.t=20;const r=foeStep(e,f);let v=0,t=T;
    if(e.k==='chim'){if(e.st==='bay')v=near&&!e.tg?1.4:0;else if(e.st==='ngam')v=e.t<22?3.4:0}
    else if(e.k==='chuot'){if(e.st==='chay')v=near&&e.cd<=0?1.7:0;else if(e.st==='ngam')v=1.7}
    else if(e.st==='canh'||e.st==='gu'&&e.t<28)v=near?1.9:0;
    if(v)e.z=go1(z,t,v);e.z=clz(e.z,e.x);return r})}
function bossZ1(b,f){if(!A.zm)return bossStep(b,f);b.z||=0;inZ(b.z,b.st==='nhay'?66:b.st==='tat'?56:40,()=>{const n=A.shot.length,T=f.z||0;bossStep(b,f);const s=b.st;
    if(s==='rinh'&&b.t<24)b.z=go1(b.z,T,2.6);else if(s==='nghi')b.z=go1(b.z,T,1);else if(s==='tat'&&b.t<18)b.z=go1(b.z,T,1.8);else if(s==='len'&&(b.t<24||b.t>34&&b.t<56))b.z=go1(b.z,T,2.2);else if(['gao','thua','day','chay'].includes(s))b.z=go1(b.z,0,1.4);
    b.z=clz(b.z,b.x);for(const q of A.shot.slice(n))q.z=b.z})}
function sweepThrown(e){for(const q of A.foes)if(q!==e&&!['di','nem','bay2'].includes(q.st)&&Math.abs(q.x-e.x)<60&&Math.abs(q.y-e.y)<80)hurtFoe(q,20,Math.sign(e.vx),1);const b=A.boss;if(b&&Math.abs(b.x-e.x)<120&&e.y<200&&hurtBoss(15,Math.sign(e.vx)))e.t=99}

// ---------- Trùm: Mèo Hoang Khổng Lồ ----------
const MEO0='Meooo! Ruộng này của ta, không ai được gặt!';
function bossStep(b,f){b.t++;if(b.flash>0)b.flash--;b.gh=b.gh>b.hp?Math.max(b.hp,b.gh-.7):b.hp;const[a,z]=LV1.arena,dx=f.x-b.x,ad=Math.abs(dx),Y=tot(f),mad=b.hp<b.max*.6,to=s=>{b.st=s;b.t=0},face=()=>b.face=Math.sign(dx)||1,cr=v=>b.cr=lerp(b.cr,v,.2),hurt=(n,r,y,kd,hi)=>Math.abs(f.x-b.x)<r&&Y<y&&hurtHero(n,Math.sign(dx)||1,kd,hi);
  if(b.y>0||b.vy>0){b.vy-=.55;b.y+=b.vy;if(b.y<=0){b.y=0;b.vy=0}}
  switch(b.st){
   case'ngu':b.cr=1;break;
   case'day':cr(0);b.cr=Math.max(0,b.cr);break;
   case'nghi':cr(0);face();b.vx=0;if(b.t>(mad?18:34)){if(mad&&b.roar<1||b.hp<b.max*.25&&b.roar<2){b.roar++;to('gao');break}const p=b.n++%4;to(ad<215&&p!==3?'tat':p===3?'len':p===1&&ad>340?'len':'rinh')}break;
   case'gao':cr(0);if(b.t===22){sfx('roar');if(!calm)G.shake=16;say1('MEOOO!');for(let i=0;i<4;i++){const s=i%2?1:-1;A.foes.push(i<2?Object.assign(mkFoe('chim',b.x+s*(420+i*60),260,[a+20,z-20]),{cd:20}):Object.assign(mkFoe('chuot',Math.max(a+60,Math.min(z-60,f.x+s*240)),0,[a+30,z-30]),{st:'chui',t:0,cd:30}))}}if(b.t===60)A.food.push({k:'com',x:b.x>6740?6300:7180,b:0});if(b.t>70)to('nghi');break;
   // rình: cúi thấp, lắc mông rồi vồ tới chỗ người chơi đang đứng
   case'rinh':cr(.75);face();if(!A.seen.vo){A.seen.vo=1;tip('Mèo Hoang sắp vồ từ trên cao! Chạy ra xa hoặc vuốt lên để che đầu.')}b.tx=Math.max(a+150,Math.min(z-150,f.x));if(b.t>(mad?28:42)){to('nhay');const T=2*11.5/.55;b.vy=11.5;b.y=.1;b.vx=(b.tx-b.x)/T;sfx('meo')}break;
   case'nhay':cr(0);b.x+=b.vx;if(b.y<=0&&b.t>4){b.vx=0;sfx('big');if(!calm)G.shake=13;for(const s of[-1,1])puff(b.x+s*90,GY-4,8,'#e9d3a8');hurt(16,155,46,1,1);if(mad&&!b.dbl){b.dbl=1;to('rinh')}else{b.dbl=0;to('thoang')}}break;
   case'thoang':cr(.35);if(b.t>(mad?46:64))to('nghi');break;
   case'tat':cr(.15);if(b.t<(mad?20:28))face();if(b.t===(mad?20:28))sfx('swing');if(b.t>(mad?22:30)&&b.t<(mad?30:38)&&(f.x-b.x)*b.face>-40)hurt(13,240,105,0);if(b.t>(mad?50:66))to('nghi');break;
   case'len':cr(0);if(b.t<20)face();if(b.t===30||mad&&b.t===62){sfx('swing');A.shot.push({k:'len',x:b.x+b.face*130,y:0,vx:b.face*(mad?8.2:6.8),vy:0,r:0,t:0});if(!A.seen.len){A.seen.len=1;tip('Nhảy qua cuộn len, hoặc đánh trúng để hất trả lại Mèo Hoang!')}}if(b.t>(mad?100:78))to('nghi');break;
   case'choang':cr(.3);if(b.t>34)to('nghi');break;
   case'thua':cr(.5);if(b.t===40){A.phase='talk';A.talk={i:0,t:0,l:[['m','Meo meo... Ta thua rồi! Lúa của chàng đó!'],['k','Lần sau đói thì sang nhà tôi ăn cơm nhé!']],end(){A.phase='play';b.st='chay';b.t=0;b.face=1;sfx('meo')}}}break;
   case'chay':cr(0);if(b.y<=0){b.vy=7;b.y=.1}b.x+=9;if(b.t>90){A.boss=null;A.lock=null;tip('Ruộng cuối cùng rồi, gặt thôi!',5000);advHud(1)}break}
  if(!['nhay','chay','ngu'].includes(b.st)&&b.st!=='thua'&&f.y<=0&&f.b<60&&ad<95&&f.st!=='down'&&!(A.zm&&Math.abs((f.z||0)-(b.z||0))>34)){const s=Math.sign(dx)||-1;f.x=Math.max(a+26,Math.min(z-26,f.x+s*3.4))}}
function shotStep(s,f){s.t++;s.x+=s.vx;s.r+=s.vx*.03;if(s.vy||s.y>0){s.vy-=.5;s.y=Math.max(0,s.y+s.vy)}const b=A.boss;
  if(s.back){if(b&&Math.abs(b.x-s.x)<120&&hurtBoss(16,Math.sign(s.vx)))return false}else if(Math.abs(f.x-s.x)<46&&tot(f)<s.y+52&&hurtHero(10,Math.sign(s.vx),0))return false;return s.t<220&&s.x>LV1.arena[0]-60&&s.x<LV1.arena[1]+60}

// ---------- Một nhịp của màn chơi ----------
function advStep(){tick++;if(CUT){cutStep();return}if(!A)return;if(A.L.tick)return A.L.tick();A.t++;const f=G.f[0];if(A.tipT>0&&--A.tipT===0){A.tip='';$('advtip').classList.remove('on')}
  if(G.slow>0){G.slow--;if(tick%3)return}if(G.stop>0){G.stop--;return}if(A.phase==='play')A.time++;
  heroZ(f);if(f.rg&&f.hp>0)f.mt=Math.min(100,f.mt+f.rg);
  for(const p of G.proj){projZ(p,f);p.life--;p.x+=p.vx;p.y+=p.vy;p.vy+=p.g||0;if(p.wv)p.y+=Math.sin(p.life*.25)*3;p.rot+=p.spin||0;p.seen??=new Set();const y=GY-p.y;if(p.k==='da'){if(sweep(f,p.x-p.r,p.x+p.r,y-p.r-8,y+p.r+8,p.dmg*heroMul(f),1,p.seen,Math.sign(p.vx)))p.life=0;else if(y<floorUnder(p.x,y+20)+8){p.life=0;puff(p.x,p.y,3,'#fff')}continue}sweep(f,p.x-p.r,p.x+p.r,y-p.r-40,y+p.r+20,p.dmg*heroMul(f),1,p.seen,Math.sign(p.vx))}offZ();G.proj=G.proj.filter(p=>p.life>0);
  if(A.phase!=='talk')A.foes=A.foes.filter(e=>foeZ1(e,f));if(A.boss&&(A.phase!=='talk'||['ngu','day'].includes(A.boss.st)))bossZ1(A.boss,f);if(A.phase==='play'){A.hz=A.zm?f.z:0;shove(f);A.hz=0}A.shot=A.shot.filter(s=>inZ(s.z,34,()=>shotStep(s,f)));
  for(const q of A.bits){q.a++;q.x+=q.vx;q.y+=q.vy;q.vy-=q.k==='long'?.14:.34;q.vx*=.97;if(q.k==='long')q.vy=Math.max(q.vy,-1.4)}A.bits=A.bits.filter(q=>q.a<(q.k==='long'?90:54));
  for(const q of A.food)if(!q.got&&Math.abs(q.x-f.x)<44&&Math.abs(q.b+26-tot(f)-60)<100){q.got=1;const n=q.k==='banh'?35:20;f.hp=Math.min(100,f.hp+n);sfx('eat');pop((q.k==='banh'?'Bánh chưng! +':'Bát cơm! +')+n+' máu',f.x,GY-f.b-215,'#9dff8a')}
  for(const c of A.chest)if(!c.o&&Math.abs(c.x-f.x)<50&&Math.abs(c.b-tot(f))<76){c.o=tick;A.xu+=15;sfx('win');pop('Hòm xu! +15',c.x,GY-c.b-110,'#ffe36e');for(let i=0;i<10;i++)bit(c.x,c.b+40,'xu')}
  if(A.talk){const T=A.talk;if(++T.t>40+T.l[T.i][1].length*3.1||T.t>24&&T.skip){T.skip=0;T.t=0;if(++T.i>=T.l.length){A.talk=null;T.end()}}}
  if(A.phase==='play'&&!A.seen.di&&A.t===50)tip(touch?'Chạm giữ nửa trái màn hình: kéo sang hai bên để đi, bấm Nhảy để nhảy.':'Phím A, D để đi, W nhảy, R gặt, C chạy.',6000);
  if(A.phase==='play')events(f);else if(A.phase==='dead'){if(++A.pt===100)deadDlg()}else if(A.phase==='win'){if(f.y<=0)f.vx=0;if(A.pt++===130)outro()}
  if(tick%3===0)advHud()}
// nhắc một lần cho mỗi ải: đường có bề rộng
function sauTip(f,t0=520){if(f.hp>0&&f.hp<32&&!A.seen.mua&&A.tip===''&&window.HT?.canBuy?.()){A.seen.mua=1;tip('Quái mạnh quá à? Bấm Tạm dừng, vào Cửa hàng mua đồ, mặc vào là mạnh lên ngay!',5500);return}
  if(A.zm&&!A.seen.sau&&A.t>t0&&A.tip===''&&!A.lock){A.seen.sau=1;tip(touch?'Đường rộng ra rồi! Kéo ngón tay lên, xuống để bước vào trong, ra ngoài mà lách đòn. Giữ nút Đỡ để đỡ.':'Đường rộng ra rồi! Phím Q, S để bước vào trong, ra ngoài mà lách đòn. Giữ E để đỡ.',6000)}}
function events(f){const L=LV1;
  for(let z=2;z>A.z;z--)if(f.x>L.cp[z]-10&&f.y<=0){if(z===2&&A.num<9){if(f.x>L.cp[2]-5){f.x=L.cp[2]-6;f.vx=0;const m=A.fields.filter(q=>!q.done&&q.i<9).map(q=>q.i+1);if(A.tip==='')tip('Còn ruộng '+m.join(', ')+' chưa gặt. Quay lại gặt nốt nhé!')}break}A.z=z;say1(L.zone[z]);sfx('bell');pop('Đã lưu!',f.x,GY-f.b-215,'#9dff8a');f.hp=Math.min(100,f.hp+15);break}
  // khu 1: tới ruộng nào thì rào tre dựng lên ở hai đầu, gặt xong và đuổi hết chim chuột thì rào hạ
  for(const i in L.wave){const F=A.fields[i];if(F.w===2)continue;if(!F.w&&f.x>F.x+10){F.w=1;A.lock=[F.x-250,F.x+FW+240]}
    if(F.w===1){const n=F.c.filter(c=>c.s).length;if(!F.sp&&(n>=4||F.wt>260)){F.sp=1;spawnWave(i,F);if(i==0)tip('Chim sẻ tới mổ lúa! Đấm, đá để đuổi chúng đi!');if(i==1)tip('Chuột đồng chui lên phá lúa!')}F.wt=(F.wt||0)+1;
      if(F.sp&&F.done&&!A.foes.some(e=>e.wv&&e.st!=='di')){F.w=2;A.lock=null;sfx('bell');tip('Rào đã mở, đi tiếp thôi!',2200);if(f.hp<50)A.food.push({k:'com',x:F.x+FW+120,b:0})}
      else if(F.sp&&!F.done&&A.tip===''&&F.wt%400===0)tip('Còn lúa chưa gặt ở ruộng '+(+i+1)+'.')}}
  sauTip(f);
  if(f.st!=='sp'&&!A.seen.gat&&f.x>380&&A.tip==='')tip('Bấm nút Gặt để gặt lúa. Đang chạy thì nhân vật dừng lại mới gặt.',6000);
  if(f.x>3080&&!A.seen.m){A.seen.m=1;tip('Mương nước! Bấm Nhảy để qua.')}
  if(A.seen.gat&&f.mt>=50&&!A.seen.ch&&A.foes.length&&A.tip===''){A.seen.ch=1;tip('Thanh năng lượng chuyển hồng rồi: bấm Chiêu để ném đá từ xa!')}
  const b=A.boss;if(b&&b.st==='ngu'&&f.x>6560&&f.y<=0){A.lock=L.arena;A.phase='talk';A.tipT=1;b.st='day';b.t=0;b.face=-1;f.vx=0;f.face=1;set(f,'idle');f.arm=0;sfx('meo');A.talk={i:0,t:0,l:[['m',MEO0],['k','Thóc này để cưới vợ, tránh ra cho tôi gặt!']],end(){A.phase='play';b.st='nghi';b.t=0;say1('Mèo Hoang Khổng Lồ');sfx('bell');advHud(1)}}}
  if(A.num>=10){A.phase='win';A.pt=0;set(f,'idle');f.arm=0;f.face=1;sfx('win');say1('Đủ 10 gánh thóc!');for(let i=0;i<30;i++)bit(f.x+(Math.random()-.5)*300,150+Math.random()*160,'rom')}}

// ---------- Vẽ cảnh ----------
const SPR={};function spr(k,w,h,fn,q=2){if(!SPR[k]){const c=document.createElement('canvas');c.width=w*q;c.height=h*q;const g=c.getContext('2d');g.scale(q,q);g.lineCap=g.lineJoin='round';fn(g);SPR[k]=c}return SPR[k]}
const SKY=[['#2f9be8','#7cc8f4','#e9f7ff'],['#3a8fd8','#9fd0ee','#fff0c9'],['#5a6fc4','#f5a56a','#ffe2a0']],NIGHT=['#131a4a','#33357e','#7a5aa0'];
const hexMix=(a,b,t)=>{const A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16),c=s=>Math.round(lerp(A>>s&255,B>>s&255,t));return`rgb(${c(16)},${c(8)},${c(0)})`};
function hut1(g,x,y,s,roof){g.save();g.translate(x,y);g.scale(s,s);blob(g,'M-40 0L-40 -42L40 -42L40 0Z','#f6e3bb',2.4);g.fillStyle='#6b4326';g.fillRect(-9,-30,18,30);g.fillRect(-32,-30,14,13);g.fillRect(18,-30,14,13);blob(g,'M-54 -36Q-30 -52 -24 -78L24 -78Q30 -52 54 -36Q0 -44 -54 -36Z',roof,2.6);for(let i=-3;i<4;i++)line(g,[[i*7,-76],[i*14,-42]],1.6,'#0002');g.restore()}
// lớp xa: đồi, ruộng chín, xóm làng. Mép trái và mép phải khớp nhau để nối liền mãi
const farL=()=>spr('xa',1600,330,g=>{const R=rng(41),W1=1600;g.fillStyle='#a9d3c0';g.beginPath();g.moveTo(0,330);for(let x=0;x<=W1;x+=20)g.lineTo(x,110-Math.sin(x/W1*6.283*2)*26-Math.sin(x/W1*6.283*5+1)*14);g.lineTo(W1,330);g.fill();
  g.fillStyle='#8cc69a';g.beginPath();g.moveTo(0,330);for(let x=0;x<=W1;x+=20)g.lineTo(x,150-Math.sin(x/W1*6.283*3+2)*18);g.lineTo(W1,330);g.fill();
  for(let i=0;i<34;i++)tree(g,20+i*47,176-R()*8,15+R()*12,'#5fa868','#84c47a');
  for(const[x,s,c]of[[150,.72,'#d98a3a'],[262,.62,'#c9733a'],[640,.7,'#d98a3a'],[1010,.66,'#c96a3a'],[1120,.76,'#d98a3a'],[1420,.64,'#c9733a']])hut1(g,x,192,s,c);
  g.fillStyle=grad(g,186,330,'#f3d978','#ecc04e');g.fillRect(0,186,W1,150);for(let r=0;r<5;r++){const y=196+r*r*4+r*9;g.fillStyle=r%2?'#8fb85299':'#e0a83aaa';g.fillRect(0,y,W1,2.5+r*.6)}for(let i=0;i<22;i++){const x=i*73+R()*30;line(g,[[x,188],[x+(x%90-45)*.8,330]],2.2,'#9dbb5599')}
  for(let i=0;i<5;i++){const x=90+i*330,y=218+i%2*22;dot(g,x,y-13,5,'#f3c49b');blob(g,`M${x-12} ${y-15}L${x} ${y-25}L${x+12} ${y-15}Z`,'#f4e2ae',1.2);blob(g,`M${x-6} ${y-10}L${x+6} ${y-10}L${x+8} ${y+5}L${x-8} ${y+5}Z`,['#7a5a9a','#a85a3a','#3f7a9a'][i%3],1.2)}},1.5);
const midL=()=>spr('gan',1500,330,g=>{const R=rng(57);
  for(const X of[120,560,1010,1330])for(let i=0;i<9;i++){const x=X+i*13-50,t=x+(i-4)*9+R()*16,y=18+R()*70;g.beginPath();g.moveTo(x,322);g.quadraticCurveTo(x,140,t,y);g.lineWidth=7.5;g.strokeStyle='#4d7a2c';g.stroke();g.lineWidth=3;g.strokeStyle='#9cc658';g.stroke();
    for(let k=0;k<13;k++){const q=.3+R()*.7,px=lerp(x,t,q*q),py=lerp(310,y,q);g.save();g.translate(px,py);g.rotate((R()*220-110)*D);dot(g,0,13,3.6,R()>.5?'#5f9a35':'#8fc04c',14);g.restore()}}
  for(const[x,s]of[[330,1],[830,.85],[1210,1.05]]){g.save();g.translate(x,322);g.scale(s,s);blob(g,'M-58 0C-66 -40 -40 -96 0 -112C40 -96 66 -40 58 0Z','#e9b84a',3);for(let i=-4;i<5;i++){g.beginPath();g.moveTo(i*3,-106);g.quadraticCurveTo(i*12,-60,i*13,-4);g.lineWidth=2;g.strokeStyle=i%2?'#c48f2c':'#ffe08a';g.stroke()}line(g,[[0,-108],[0,-130]],6,INK);line(g,[[0,-108],[0,-129]],3,'#a8693a');g.restore()}
  for(let i=0;i<46;i++){const x=(i*33+R()*14)%1500,r=11+R()*9;dot(g,x,326,r+2,'#3f7a34');dot(g,x,327,r,i%3?'#62ad4a':'#7cc257')}},1.5);
const gndL=()=>spr('dat',480,210,g=>{const R=rng(9);g.fillStyle=grad(g,0,210,'#d9a866','#b47c45','#8a5a35');g.fillRect(0,0,480,210);for(let i=0;i<60;i++)dot(g,R()*480,40+R()*165,2+R()*5,i%2?'#0000000f':'#ffffff18',1.5+R()*3);
  g.fillStyle='#79c04a';g.beginPath();g.moveTo(0,0);g.lineTo(480,0);g.lineTo(480,15);for(let x=480;x>=0;x-=16)g.quadraticCurveTo(x-8,24+(x%48)/8,x-16,15);g.fill();g.fillStyle='#a5dc68';g.fillRect(0,0,480,5);
  for(let i=0;i<9;i++){const x=20+R()*440,y=60+R()*100;dot(g,x,y,9+R()*7,'#a3713f',5+R()*3);dot(g,x-2,y-2,7+R()*5,'#c99a62',3+R()*2)}},2);
const riceB=v=>spr('lua'+v,70,120,g=>{const R=rng(70+v);g.translate(35,118);for(const[lw,pass]of[[6,0],[3,1]])for(let i=0;i<7;i++){const a=(i-3)*.085+(hz(i,v)-.5)*.05,L=78+hz(i+9,v)*18,x=Math.sin(a)*L,y=-Math.cos(a)*L,s=i<3?-1:1;g.beginPath();g.moveTo((i-3)*2.4,0);g.quadraticCurveTo(x*.4,y*.6,x,y);g.quadraticCurveTo(x+s*7,y-7,x+s*13,y+12);g.lineWidth=lw;g.strokeStyle=pass?(i%2?'#c9a63a':'#9fb63f'):INK;g.stroke();
    for(let k=0;k<5;k++){const q=k/4,px=x+s*(4+q*9),py=y-4+q*17;dot(g,px,py,pass?3.3:5.4,pass?(k%2?'#ffd95a':'#f2ae2b'):INK,pass?4.6:6.6)}}});
const stub=()=>spr('ra',40,26,g=>{g.translate(20,24);for(let i=0;i<5;i++){const x=(i-2)*5;line(g,[[x,0],[x+(i-2),-11-i%2*4]],5,INK);line(g,[[x,0],[x+(i-2),-11-i%2*4]],2.6,'#dcae4c')}});
const sheaf=()=>spr('bo',130,86,g=>{for(const x of[38,92])prop(g,'bo',x,50,0,1.25);prop(g,'bo',65,42,.05,1.4)});
// chim, chuột, chó, mèo: gốc ở chân, mặt nhìn sang phải
function drawBird(g,e){const fl=e.st==='mo'?0:Math.sin(tick*.8+e.x0)*30,peck=e.st==='mo'?Math.max(0,Math.sin(e.t*.35))*26:0;g.translate(0,-17);g.rotate((e.st==='bo'?22:peck)*D);
  blob(g,'M-14 -2L-34 -9L-31 2L-36 8L-14 7Z','#7a4f2c',2.4);dot(g,0,0,21,INK,16.5);dot(g,0,0,18.4,'#a8713f',14);dot(g,3,6,13,'#f3dfb8',7);dot(g,16,-9,13,INK,12);dot(g,16,-9,10.4,'#8a5630',9.6);dot(g,19,-4,6.4,'#f3dfb8',4.6);blob(g,'M26 -11L40 -6L26 -2Z','#ffb42e',2.2);
  dot(g,19,-11,4.4,'#fff');dot(g,20.5,-10.6,2.3,INK);line(g,[[13,-18],[24,-14.5]],3,INK);g.save();g.translate(-3,-5);g.rotate((-fl-12)*D);blob(g,'M8 2C-2 -20 -22 -24 -34 -18C-28 -12 -30 -8 -36 -4C-24 2 -10 8 8 2Z','#6f4525',2.4);line(g,[[-26,-13],[-8,-4]],2,'#c99a62');g.restore();if(e.st==='mo')for(const x of[-3,5])line(g,[[x,13],[x,19]],2.6,'#e08b1d')}
function drawRat(g,e){const s=Math.sin(e.walk*1.6)*7,up=e.st==='ngam'?-5:0;if(e.st==='chui'){g.beginPath();g.rect(-60,-90,120,90);g.clip();g.translate(0,lerp(46,0,ss(e.t/26)))}
  g.beginPath();g.moveTo(-26,-12);g.bezierCurveTo(-46,-6,-50,-30,-64,-24+Math.sin(tick*.2)*5);g.lineWidth=7;g.strokeStyle=INK;g.stroke();g.lineWidth=3.2;g.strokeStyle='#e9a6a0';g.stroke();
  for(const[x,d]of[[-18,s],[-8,-s],[14,-s],[22,s]]){line(g,[[x,-9],[x+d,-2]],9,INK);line(g,[[x,-9],[x+d,-3]],4.6,'#e9a6a0')}
  blob(g,`M-32 -12C-32 -38 0 -44 20 -32C34 ${-30+up} 46 ${-20+up} 47 ${-14+up}C40 -6 20 -5 0 -5C-18 -4 -30 -4 -32 -12Z`,'#8b7d78',2.8);dot(g,0,-10,18,'#b8aca4',5);for(const[x,y]of[[10,-38],[22,-36]]){dot(g,x,y+up,9.4,INK);dot(g,x,y+up,6.6,'#e9a6a0')}
  dot(g,29,-25+up,4.4,'#fff');dot(g,30.5,-24.6+up,2.4,INK);line(g,[[22,-32+up],[33,-29+up]],2.8,INK);dot(g,47,-15+up,4,INK);dot(g,47,-15+up,2.4,'#ff8f9c');blob(g,`M35 ${-10+up}l7 0l-1 8l-5 0z`,'#fff',1.4)}
function drawDog(g,e){const run=e.st==='lao',w=e.walk*1.5,s=run?Math.sin(w)*24:Math.sin(w)*9,c='#d9a05a',dk='#a86c34',gr=e.st==='gu',hy=gr?16:e.st==='tho'?6:0,leg=(x,d,co)=>{line(g,[[x,-38],[x+d*.5,-20],[x+d,-5]],15,INK);line(g,[[x,-38],[x+d*.5,-20],[x+d,-6]],9.6,co)};
  const jy=run?Math.abs(Math.cos(w))*9:0;g.translate(0,-jy);leg(-34,-s,dk);leg(28,s,dk);
  g.beginPath();g.moveTo(-44,-52);g.quadraticCurveTo(-66,-60,-66,-82+Math.sin(tick*(run?.5:.2))*7);g.lineWidth=15;g.strokeStyle=INK;g.stroke();g.lineWidth=9.4;g.strokeStyle=c;g.stroke();
  blob(g,'M-50 -44C-52 -66 -30 -68 0 -66C26 -70 44 -64 44 -46C42 -28 20 -28 -4 -32C-24 -26 -48 -26 -50 -44Z',c,3);dot(g,-4,-34,26,'#f2d9ab',5);for(const[x,y]of[[-26,-54],[-8,-58]])dot(g,x,y,8,dk,5);leg(-24,s,c);leg(36,-s,c);
  g.save();g.translate(50,-72+hy);blob(g,'M-18 -14L-22 -38L-4 -22Z',dk,2.8);blob(g,'M-20 -2C-22 -24 2 -30 14 -18L36 -8C40 0 36 8 26 9L2 12C-12 14 -20 8 -20 -2Z',c,2.8);blob(g,'M2 -20L6 -42L16 -18Z',dk,2.8);dot(g,35,-6,5.6,INK,4.6);dot(g,10,-9,4.8,'#fff');dot(g,11.6,-8.6,2.6,INK);line(g,[[2,-19],[15,-14]],3.4,INK);
  if(gr||run){blob(g,'M12 6L32 4L28 16L16 15Z','#8a2f38',2);for(const x of[16,22,28])blob(g,`M${x-2} 5l4 0l-2 5z`,'#fff',.6)}else{line(g,[[12,7],[30,5]],2.6,INK);if(e.st==='tho')blob(g,'M18 6C17 18 27 20 27 6Z','#ff7f8f',2)}g.restore();
  if(gr)for(let i=0;i<3;i++)line(g,[[86+i*4,-96+i*14],[100+i*3,-102+i*17]],4,'#fff')}
const CAT={f:'#8d8fa6',d:'#5d5f78',l:'#dcdce8'};
function drawCat(g,b){const c=CAT.f,d=CAT.d,cr=b.cr,t=b.t,air=b.st==='nhay',sl=b.st==='ngu',sad=b.st==='thua'||b.st==='chay',diz=b.st==='thoang'||b.st==='choang',mad=b.hp<b.max*.5,open=b.st==='gao'&&t>16||b.st==='day'||b.st==='tat'&&t>24&&t<44||air,wig=b.st==='rinh'?Math.sin(t*.9)*5:0,br=Math.sin(tick*.06)*3;
  const H=cr*52,leg=(x,dx,co,f)=>{const y=-84+H;line(g,[[x,y],[x+dx*.5,(y-14)/2],[x+dx,-14]],49,INK);line(g,[[x,y],[x+dx*.5,(y-14)/2],[x+dx,-14]],41,co);dot(g,x+dx+9,-13,30,INK,16);dot(g,x+dx+9,-13,26,f||co,12.4);for(const q of[-2,8,18])line(g,[[x+dx+q+6,-16],[x+dx+q+6,-8]],2.4,INK)};
  const ldx=air?34:0;
  g.beginPath();const tw=Math.sin(tick*(diz?.03:.09))*16;g.moveTo(-104+wig,-96+H);g.bezierCurveTo(-170,-90+H,-206+tw,-130+H*.6,-176+tw,-206+H);g.lineWidth=43;g.strokeStyle=INK;g.stroke();g.lineWidth=34;g.strokeStyle=c;g.stroke();g.beginPath();g.moveTo(-181+tw,-182+H);g.lineTo(-176+tw,-206+H);g.lineWidth=34;g.strokeStyle=d;g.stroke();
  if(!sl){leg(-84+wig,-ldx,d);leg(70,ldx,d)}
  g.save();g.translate(wig,H);const B=blob(g,`M-134 -78C-148 -160 -84 -192 -10 ${-184-br}C64 -196 118 -170 116 -104C112 -46 60 -34 -12 -38C-80 -30 -126 -36 -134 -78Z`,c,4);g.save();g.clip(B);dot(g,0,-34,106,CAT.l,30);for(const[x,l]of[[-96,58],[-62,70],[-28,74],[8,66]])blob(g,`M${x} -214L${x+22} -214Q${x+20} ${-214+l} ${x+4} ${-200+l}Q${x-2} ${-214+l} ${x} -214Z`,d,0);g.fillStyle='#2b163018';g.fillRect(-160,-220,60,220);g.restore();g.restore();
  if(!sl)leg(-52+wig,-ldx,c,CAT.l);else{for(const x of[-70,64]){dot(g,x,-15,38,INK,17);dot(g,x,-15,34,CAT.l,13)}}
  // chân trước: giơ lên rồi tát xuống
  const P0=b.st==='tat'?(t<28?ss(t/22):1-ss((t-28)/8)):b.st==='len'?(t<30?ss(t/20)*.5:.5-ss((t-30)/8)*.5):0;if(!sl){if(b.st==='tat'||b.st==='len'){const hit=t>=28&&t<46,px=hit?lerp(70,186,ss((t-28)/6)):lerp(96,40,P0),py=hit?lerp(-210,-34,ss((t-28)/8)):lerp(-14,-230,P0);line(g,[[84,-96+H],[lerp(84,px,.55)+14,lerp(-96,py,.5)],[px,py]],49,INK);line(g,[[84,-96+H],[lerp(84,px,.55)+14,lerp(-96,py,.5)],[px,py]],41,c);dot(g,px+8,py,30,INK,26);dot(g,px+8,py,26,CAT.l,22);for(const a of[-.7,0,.7])blob(g,`M${px+28} ${py+a*18-4}L${px+50} ${py+a*26+4}L${px+27} ${py+a*18+6}Z`,'#fff',2);
      if(hit&&t<42)for(const y of[-120,-86,-52]){g.globalAlpha=.8*(1-(t-28)/14);line(g,[[120,y-40],[216,y]],9,'#fff');g.globalAlpha=1}}else leg(94,ldx,c,CAT.l)}
  // đầu
  g.save();g.translate(112,sl?-66+br:-184+H*1.15+br);if(diz)g.rotate(Math.sin(tick*.12)*.14);if(sad)g.rotate(.1);
  for(const s of[-1,1]){blob(g,`M${s*18} -46L${s*52} -96L${s*68} -26Z`,c,4);blob(g,`M${s*30} -50L${s*50} -80L${s*58} -36Z`,'#f2a7b4',0)}
  const hd=blob(g,'M-76 -4C-78 -52 -36 -66 0 -64C36 -66 78 -52 76 -4C76 40 34 56 0 56C-34 56 -76 40 -76 -4Z',c,4);g.save();g.clip(hd);for(const x of[-16,0,16])blob(g,`M${x-5} -70L${x+5} -70L${x} ${x?-36:-28}Z`,d,0);for(const s of[-1,1])for(const y of[2,18])blob(g,`M${s*80} ${y-5}L${s*80} ${y+5}L${s*52} ${y+1}Z`,d,0);dot(g,0,34,40,CAT.l,25);g.restore();
  // vương miện bông lúa của chúa tể cánh đồng
  if(!sad){for(let i=-3;i<4;i++){const a=i*.2,x=Math.sin(a)*58,y=-Math.cos(a)*62;line(g,[[x,y+4],[x+i*5,y-22-(3-Math.abs(i))*5]],9,INK);line(g,[[x,y+4],[x+i*5,y-22-(3-Math.abs(i))*5]],4.6,'#e0a52e');dot(g,x+i*5.4,y-26-(3-Math.abs(i))*5,7.4,INK,10);dot(g,x+i*5.4,y-26-(3-Math.abs(i))*5,5,'#ffd75e',7.6)}g.beginPath();g.ellipse(0,-50,40,11,0,Math.PI*1.05,Math.PI*1.95);g.lineWidth=12;g.strokeStyle=INK;g.stroke();g.lineWidth=7;g.strokeStyle='#d8362f';g.stroke()}
  for(const s of[-1,1]){const x=s*31+4,y=-8;if(sl){g.beginPath();g.arc(x,y-4,14,.3,2.84);g.lineWidth=5;g.strokeStyle=INK;g.stroke()}else if(diz){g.beginPath();for(let i=0;i<22;i++){const a=i*.62+tick*.2*s;g.lineTo(x+Math.cos(a)*i*.75,y+Math.sin(a)*i*.75)}g.lineWidth=3.4;g.strokeStyle=INK;g.stroke()}
    else{dot(g,x,y,18.6,INK,20);dot(g,x,y,15,mad&&!sad?'#ffb02e':'#ffe14d',16.4);dot(g,x+3,y+(sad?4:0),sad?9:4,INK,sad?11:13);dot(g,x+5,y-6,3.2,'#fff');line(g,sad?[[x-s*17,y-16],[x+s*13,y-28]]:[[x-s*17,y-15],[x+s*19,y-29]].map(([a,b],i)=>[a,b+(i?0:5)]),8,INK)}
    if(sad)for(let i=0;i<2;i++){const q=(tick*.03+i*.5)%1;dot(g,x+s*(6+q*12),y+16+q*44,7-q*2,INK,8);dot(g,x+s*(6+q*12),y+16+q*44,4.6-q*1.6,'#7fd4ff',5.6)}}
  for(const s of[-1,1])for(const y of[20,28,36])line(g,[[s*34,y-4],[s*92,y-10+(y-28)*1.3]],2.6,INK);blob(g,'M-9 13L9 13L0 23Z','#ff8fa3',2.4);
  if(open){blob(g,'M-26 28Q0 22 26 28Q22 54 0 54Q-22 54 -26 28Z','#7a1f2e',3);dot(g,0,47,13,'#ff8fa0',6);for(const s of[-1,1])blob(g,`M${s*12} 28l${s*8} 0l${-s*3} 12z`,'#fff',1.2)}else{g.beginPath();g.moveTo(-16,sad?36:30);g.quadraticCurveTo(-8,sad?28:38,0,24);g.quadraticCurveTo(8,sad?28:38,16,sad?36:30);g.lineWidth=4;g.strokeStyle=INK;g.stroke();if(!sl&&!sad)for(const s of[-1,1])blob(g,`M${s*9} 33l${s*7} -1l${-s*3} 9z`,'#fff',1.2)}
  g.restore();
  if(sl)for(let i=0;i<3;i++){const q=(tick*.008+i/3)%1;g.save();g.globalAlpha=Math.sin(q*3.14);g.scale(b.face,1);g.font=`${20+q*26}px Bangers,sans-serif`;g.textAlign='center';g.lineWidth=6;g.strokeStyle=INK;const x=b.face*(150+q*40),y=-130-q*90;g.strokeText('Z',x,y);g.fillStyle='#fff';g.fillText('Z',x,y);g.restore()}
  if(diz)for(let i=0;i<4;i++){const a=tick*.09+i*1.57;prop(g,'star',112+Math.cos(a)*74,-284+H+Math.sin(a)*16,a,1.3)}}
function gate(g,x,name,col){const y=GY;for(const s of[-1,1]){blob(g,`M${x+s*72-13} ${y}L${x+s*72-13} ${y-176}L${x+s*72+13} ${y-176}L${x+s*72+13} ${y}Z`,'#e9d2a4',3);line(g,[[x+s*72-6,y-4],[x+s*72-6,y-170]],4,'#fff6')}blob(g,`M${x-116} ${y-172}Q${x-96} ${y-186} ${x-90} ${y-214}L${x+90} ${y-214}Q${x+96} ${y-186} ${x+116} ${y-172}Z`,col,3.4);for(let i=-7;i<8;i++)line(g,[[x+i*11,y-211],[x+i*13,y-176]],2,'#0002');g.beginPath();g.roundRect(x-70,y-170,140,34,6);g.lineWidth=5;g.strokeStyle=INK;g.stroke();g.fillStyle='#a8362a';g.fill();g.font='800 19px "Be Vietnam Pro",sans-serif';g.textAlign='center';g.fillStyle='#ffe9a8';g.fillText(name,x,y-146)}
function fence(g,x){for(let i=-1;i<2;i++){const X=x+i*17,h=128+i%2*10;line(g,[[X,GY+18+i*6],[X,GY-h]],13,INK);line(g,[[X,GY+18+i*6],[X,GY-h]],8,'#9ccc56');for(const k of[.25,.5,.75])line(g,[[X-4,GY+18-h*k],[X+4,GY+18-h*k]],2.4,'#4d7a2c')}for(const y of[36,92]){line(g,[[x-27,GY-y+6],[x+27,GY-y-6]],12,INK);line(g,[[x-27,GY-y+6],[x+27,GY-y-6]],7,'#c9a35a')}}
function backdrop(g,x0,y0,vw,vh,p,night){const a=night?NIGHT:SKY[Math.min(2,p|0)],b=night?NIGHT:SKY[Math.min(2,(p|0)+1)],q=p%1,G1=g.createLinearGradient(0,y0,0,GY-90);a.forEach((c,i)=>G1.addColorStop(i/2,hexMix(c,b[i],q)));g.fillStyle=G1;g.fillRect(x0-20,y0-20,vw+40,vh+40);
  const sx=x0+vw*.76,sy=Math.max(y0+70,GY-370+p*60);if(night){for(let i=0;i<70;i++)dot(g,x0+hz(i)*vw,y0+hz(i,2)*(GY-150-y0),.8+hz(i,3)*1.6,'#ffffffcc');}else{g.drawImage(spr('nang',920,920,q=>{q.translate(460,460);for(let i=0;i<12;i++){q.rotate(.5236);q.beginPath();q.moveTo(0,0);q.lineTo(-30,-460);q.lineTo(30,-460);q.fillStyle='#ffffff18';q.fill()}},.5),sx-460,sy-460,920,920);dot(g,sx,sy,54,'#fff7c855');dot(g,sx,sy,38,p>1?'#ffd98a':'#fff3a8')}
  if(!night){const c=spr('may',320,120,g=>cloud(g,160,64,1.25));for(let i=0;i<6;i++){const P=(vw+360),x=x0-180+(((i*290+tick*.12-x0*.08)%P)+P)%P;g.globalAlpha=.94;g.drawImage(c,x-120,Math.max(y0+20,GY-460)+i%3*62,240+i%2*80,90+i%2*30)}g.globalAlpha=1}
  const tile=(c,w,h,k,y)=>{let x=x0-((x0*k)%w+w)%w;for(;x<x0+vw;x+=w)g.drawImage(c,x,y,w+.6,h)};if(night)g.filter='none';tile(farL(),1600,330,.22,GY-236);tile(midL(),1500,330,.55,GY-318);
  if(night){g.fillStyle='#1b1f5a88';g.fillRect(x0-20,y0-20,vw+40,GY-y0+40);dot(g,sx,sy,48,'#fff3c433');dot(g,sx,sy,32,'#fff3c4')}}
function ground(g,x0,vw,bottom,land){const t=gndL();for(const[a,b,h]of land){if(b<x0||a>x0+vw)continue;const l=Math.max(a,x0-20),r=Math.min(b,x0+vw+20),y=GY-h;if(bottom>y+205){g.fillStyle='#8a5a35';g.fillRect(l,y+200,r-l,bottom-y-200)}
    for(let x=Math.floor(l/480)*480;x<r;x+=480){const p=Math.max(l,x),q=Math.min(r,x+480);g.drawImage(t,(p-x)*2,0,(q-p)*2,420,p,y,q-p+.4,210)}line(g,[[l,y],[r,y]],3.6,INK);if(a>x0-10)line(g,[[a,y],[a,bottom]],4,INK);if(b<x0+vw+10)line(g,[[b,y],[b,bottom]],4,INK)}}
function ricePatch(g,F,x0,vw,front){if(F.x>x0+vw+40||F.x+FW<x0-40)return;const y=GY-F.b;if(!front){g.beginPath();g.roundRect(F.x-8,y-3,FW+16,26,9);g.fillStyle='#7a4c2b';g.fill();g.lineWidth=3;g.strokeStyle=INK;g.stroke();for(let i=0;i<7;i++)dot(g,F.x+24+i*42,y+10,15,'#8f5c36',3)}
  F.c.forEach((c,k)=>{const v=(k*7+F.i)%3,X=c.x+(front?11:0),Y=y+(front?19:4);if(c.s){const q=c.s===1?(tick-c.c)/16:1;g.drawImage(stub(),X-20,Y-24,40,26);if(q<1&&!front){g.save();g.globalAlpha=1-q;g.translate(X+q*26,Y-q*46);g.rotate(q*1.4);g.drawImage(riceB(v),-35,-118,70,120);g.restore()}return}
    const sh=c.by&&c.by.tg===c&&(c.by.st==='mo'||c.by.eat)?Math.sin(tick*.9)*.1:0,f=G.f[0],d=CUT?99:Math.abs(f.x-c.x),near=d<34?(c.x-f.x)*.004:0,z=front?.7:1;g.save();g.translate(X,Y);g.transform(1,0,-(Math.sin(tick*.035+X*.02)*.06+sh+near),1,0,0);g.drawImage(riceB(v),-35*z,-118*z,70*z,120*z);g.restore()});
  if(!front&&F.i<20){const X=F.x-26;line(g,[[X,y+6],[X,y-62]],10,INK);line(g,[[X,y+6],[X,y-62]],5.4,'#a8693a');g.beginPath();g.roundRect(X-21,y-92,42,36,7);g.lineWidth=6;g.strokeStyle=INK;g.stroke();g.fillStyle=F.done?'#8be06a':'#fff6e6';g.fill();g.font='800 22px "Be Vietnam Pro",sans-serif';g.textAlign='center';g.fillStyle=INK;g.fillText(F.i+1,X,y-66);if(F.done)g.drawImage(sheaf(),F.x+FW/2-65,y-80,130,86)}}

// ruộng trải hết bề rộng đường, ba hàng lúa: người đi giữa các hàng. Gặt thì liềm quét hết cả ba hàng
function riceZ(g,F,x0,vw,at){if(F.x>x0+vw+40||F.x+FW<x0-40)return;const y=GY-F.b,f=G.f[0];g.beginPath();g.roundRect(F.x-10,y-BK+10,FW+20,BK-ZF-10,10);g.fillStyle='#7a4c2b';g.fill();g.lineWidth=3;g.strokeStyle=INK;g.stroke();for(let r=0;r<3;r++)for(let i=0;i<7;i++)dot(g,F.x+24+i*42,y-22+r*31,16,'#8f5c36',4);
  [[30,1],[-9,.86],[-48,.72]].forEach(([z,k0],r)=>at(z,F.x+FW/2,()=>{F.c.forEach((c,k)=>{const v=(k*7+F.i+r)%3,X=c.x+(r-1)*8;if(X<x0-60||X>x0+vw+60)return;if(c.s){const q=c.s===1?(tick-c.c)/16:1;g.drawImage(stub(),X-20,y-24,40,26);if(q<1){g.save();g.globalAlpha=1-q;g.translate(X+q*26,y-q*46);g.rotate(q*1.4);g.scale(k0,k0);g.drawImage(riceB(v),-35,-118,70,120);g.restore()}return}
    const sh=c.by&&c.by.tg===c&&(c.by.st==='mo'||c.by.eat)?Math.sin(tick*.9)*.1:0,d=Math.abs(f.x-c.x),near=d<34&&Math.abs((f.z||0)-z)<34?(c.x-f.x)*.005:0;g.save();g.translate(X,y);g.transform(1,0,-(Math.sin(tick*.035+X*.02)*.06+sh+near),1,0,0);g.drawImage(riceB(v),-35*k0,-118*k0,70*k0,120*k0);g.restore()})},F.b));
  at(39,F.x-26,()=>{const X=F.x-26;line(g,[[X,y+6],[X,y-62]],10,INK);line(g,[[X,y+6],[X,y-62]],5.4,'#a8693a');g.beginPath();g.roundRect(X-21,y-92,42,36,7);g.lineWidth=6;g.strokeStyle=INK;g.stroke();g.fillStyle=F.done?'#8be06a':'#fff6e6';g.fill();g.font='800 22px "Be Vietnam Pro",sans-serif';g.textAlign='center';g.fillStyle=INK;g.fillText(F.i+1,X,y-66);if(F.done)g.drawImage(sheaf(),F.x+FW/2-65,y-80,130,86)},F.b)}

const view={x0:0,y0:0,vw:1,vh:1};
function setView(g,cx,vw,below){const asp=cw/ch,vh=vw/asp,s=cw/vw*dpr,y0=GY+below-vh,k=G.shake>.5?(G.shake=Math.min(G.shake,5)*.82,(Math.random()-.5)*G.shake):0,x0=cx-vw/2;Object.assign(view,{x0,y0,vw,vh});g.setTransform(s,0,0,s,(-x0+k)*s,(-y0+k*.7)*s);g.lineCap=g.lineJoin='round'}
function bub(g,x,y,t){const z=Math.max(1,Math.min(1.9,view.vw/cw*1.06));g.font='800 17px "Be Vietnam Pro",sans-serif';
  // câu dài thì ngắt thành hai dòng cho vừa màn dọc
  const W0=Math.min(view.vw/z-50,420),L=[''];for(const w of t.split(' ')){const n=L.length-1,q=L[n]?L[n]+' '+w:w;if(g.measureText(q).width>W0&&L[n])L.push(w);else L[n]=q}const w=Math.max(...L.map(l=>g.measureText(l).width))/2+15,h=L.length*23+14,m=w*z+6,X=Math.max(view.x0+m,Math.min(view.x0+view.vw-m,x)),tx=Math.max(-w+18,Math.min(w-18,(x-X)/z));
  y=Math.max(y,view.y0+(h+14)*z+(cw>ch?(INS.t+40):0)*view.vw/cw);g.save();g.translate(X,y);g.scale(z,z);g.textAlign='center';g.lineJoin='round';const P=new Path2D();P.roundRect(-w,-h-10,w*2,h,14);const T=new Path2D(`M${tx-9} -12L${tx} 4L${tx+10} -12Z`);g.lineWidth=6;g.strokeStyle=INK;g.stroke(P);g.stroke(T);g.fillStyle='#fff';g.fill(P);g.fill(T);g.fillStyle=INK;L.forEach((l,i)=>g.fillText(l,0,-h+12+i*23));g.restore()}
function advDraw(){if(!cw||!G)return;const g=ctx;if(CUT)return cutDraw(g);if(!A)return;if(A.L.draw)return A.L.draw(g);const f=G.f[0],land=cw>ch,asp=cw/ch,vw0=land?Math.max(820,500*asp):620,vw=vw0/ZOOM.v;
  // khung nhìn chỉ dời ngang, và chỉ khi người chơi đi khỏi khoảng giữa; không nhấp nhô theo cú nhảy
  if(Math.abs(f.vx)>1)PAN.x*=.92,PAN.y*=.9;const dz=land?70:34,B=A.boss&&A.lock&&A.boss.st!=='ngu'?A.boss:0,sp=A.talk&&!land?(A.talk.l[A.talk.i][0]==='k'?0:1):.5,look=B?f.x+Math.max(-vw*(A.talk?1:.3),Math.min(vw*(A.talk?1:.3),(B.x+B.face*60-f.x)*sp)):f.x+f.face*(land?60:70);if(!paused){const d=look-A.cam;if(Math.abs(d)>dz)A.cam+=(d-Math.sign(d)*dz)*.11}
  const mg=land?240:50;let lo=-mg-60+vw/2,hi=LEN+mg+60-vw/2;if(A.lock){const[a,b]=A.lock;if(b-a+mg*2<=vw)lo=hi=(a+b)/2;else{lo=a-mg+vw/2;hi=b+mg-vw/2}}const want=Math.max(lo,Math.min(hi,A.cam));if(A.cx===undefined)A.cx=want;A.cx+=Math.max(-44,Math.min(44,want-A.cx))*.35;if(!A.lock&&Math.abs(want-A.cx)<22)A.cx=want;
  A.cy=lerp(A.cy||0,f.b*(land?.75:.5),paused?0:.05);PAN.x=Math.max(-500,Math.min(500,PAN.x));PAN.y=Math.max(-60,Math.min(160,PAN.y));setView(g,A.cx-PAN.x,vw,(land?A.zm?112:96:150)/Math.sqrt(ZOOM.v)-PAN.y-A.cy);const{x0,y0,vh}=view,bot=y0+vh+10,vis=(x,m=120)=>x>x0-m&&x<x0+vw+m;
  const zm=A.zm,{at,flush}=layers(g,zm),back=fn=>{g.save();if(zm)g.translate(0,-BK);fn();g.restore()};
  back(()=>{backdrop(g,x0,y0,vw,vh,Math.min(1.99,Math.max(0,f.x/LEN*2.1)));
  // nước mương
  for(let i=1;i<LV1.land.length;i++){const a=LV1.land[i-1][1],b=LV1.land[i][0];if(b-a<4||b<x0||a>x0+vw)continue;g.fillStyle=grad(g,GY,GY+150,'#3fb6d8','#1b6d9a');g.fillRect(a,GY+26,b-a,bot-GY+(zm?BK:0));for(let k=0;k<3;k++){g.beginPath();for(let x=a;x<=b;x+=10)g.lineTo(x,GY+27+k*17+Math.sin(x*.07+tick*.07+k*2)*3);g.lineWidth=k?3:6;g.strokeStyle=k?'#ffffff55':'#d8f6ff';g.stroke()}}
  });
  const dk=([a,b,h,k])=>{const y=GY-h;if(k==='rom'){blob(g,`M${a-22} ${GY+2}C${a-30} ${GY-60} ${a-12} ${y+6} ${a+14} ${y-4}L${b-14} ${y-4}C${b+12} ${y+6} ${b+30} ${GY-60} ${b+22} ${GY+2}Z`,'#efbf4f',3.6);for(let i=0;i<11;i++){const x=a+i*(b-a)/10;g.beginPath();g.moveTo(x,y+4+i%3*5);g.quadraticCurveTo(x+(i-5)*2,GY-60,x+(i-5)*4.4,GY-8);g.lineWidth=2.6;g.strokeStyle=i%2?'#c48f2c':'#ffe08a';g.stroke()}line(g,[[a+4,y],[b-4,y]],9,INK);line(g,[[a+4,y],[b-4,y]],4.6,'#ffe08a')}
    else{const foot=k==='coc'?bot:GY-landAt((a+b)/2);for(const x of[a+14,b-14]){line(g,[[x,y],[x,foot]],13,INK);line(g,[[x,y],[x,foot]],8,'#8a5f34')}line(g,[[a,y+5],[b,y+5]],18,INK);line(g,[[a,y+5],[b,y+5]],12,'#c9a35a');for(let x=a+16;x<b;x+=24)line(g,[[x,y+1],[x,y+9]],2.4,'#7a5226')}},dks=()=>{for(const q of LV1.deck)if(vis((q[0]+q[1])/2,200))at(0,(q[0]+q[1])/2,()=>dk(q))};
  if(zm)groundZ(g,x0,vw,bot,LV1.land,()=>[gndL(),['#e3bd80','#d6a767','#c9975a'],'#8a5a35']);dks();if(!zm)ground(g,x0,vw,bot,LV1.land);
  back(()=>{
  if(vis(60,200))gate(g,130,TEN.tr.l1,'#d8653a');if(vis(7560,200))gate(g,7560,TEN.tr.l2,'#4f8fd0');
  for(let z=1;z<3;z++){const x=LV1.cp[z],on=A.z>=z;if(!vis(x))continue;line(g,[[x,GY],[x,GY-170]],11,INK);line(g,[[x,GY],[x,GY-170]],6,'#c9a35a');const w=Math.sin(tick*.1)*5,y=on?0:84;blob(g,`M${x+3} ${GY-168+y}Q${x+34} ${GY-176+w+y} ${x+66} ${GY-164+w+y}L${x+52} ${GY-145+w+y}L${x+66} ${GY-126+w+y}Q${x+34} ${GY-134-w+y} ${x+3} ${GY-122+y}Z`,on?'#3fae5a':'#b9b2bd',3);if(on)prop(g,'bo',x+29,GY-145+w*.5+y,0,.62)}
  });
  for(const F of A.fields)zm?riceZ(g,F,x0,vw,at):ricePatch(g,F,x0,vw,0);
  for(const q of A.chest)if(vis(q.x))at(-1,q.x,()=>{if(q.b===128)for(const s of[-1,1])line(g,[[q.x+s*18,GY-q.b-2],[q.x+s*8,GY-q.b-60]],2.5,INK);if(q.b===128){const y=GY-q.b-78+Math.sin(tick*.05)*4;dot(g,q.x,y,31,INK,35);dot(g,q.x,y,28,'#ff6f9f',32);dot(g,q.x-9,y-10,7,'#fff8',10)}chest(g,q.x,GY-q.b,.62,q.o?1:0)});
  for(const q of A.food)if(!q.got&&vis(q.x))at(-2,q.x,()=>{const y=GY-q.b-32+Math.sin(tick*.08+q.x)*5;dot(g,q.x,y,35,'#fff6a855');prop(g,q.k,q.x,y,0,1.05)});
  const b=A.boss,foe1=(x,y,face,fl,fn)=>{g.save();g.translate(x+(fl?(tick%2?3:-3):0),GY-y);g.scale(face,1);fn();g.restore()};
  if(b&&vis(b.x,320))at(b.z,b.x,()=>{const s=Math.max(.5,1-b.y/300);if(b.st==='rinh'){const q=Math.min(1,b.t/30);g.globalAlpha=.3+.25*Math.sin(tick*.5);dot(g,b.tx,GY+8,150*q,'#ff4b3e',15*q);g.globalAlpha=1}dot(g,b.x,GY+6,150*s,'#1a0a2050',15*s);foe1(b.x,b.y,b.face,b.flash,()=>{if(b.flash>3)g.globalAlpha=.7;if(b.st==='nhay')g.rotate(-Math.max(-.3,Math.min(.3,b.vy*.03)));drawCat(g,b)})});
  for(const e of A.foes)if(vis(e.x))at(e.z,e.x,()=>{const gr=Math.max(0,landAt(e.x));if(e.st!=='di')dot(g,e.x,GY-gr+5,foeBox(e)[0]*.9,'#1a0a2040',6);if(['ngam','gu'].includes(e.st)&&e.t<36){const y=GY-e.y-foeBox(e)[1]-26;g.font='34px Bangers,sans-serif';g.textAlign='center';g.lineWidth=8;g.strokeStyle=INK;g.strokeText('!',e.x,y);g.fillStyle='#ff4b3e';g.fillText('!',e.x,y)}
    foe1(e.x,e.y,e.face,e.flash,()=>{g.scale(1.18,1.18);if(e.st==='bay2'||e.st==='nem'){g.translate(0,-24);g.rotate(e.st==='nem'?Math.PI:e.t*.5);g.translate(0,24)}if(e.st==='di')g.globalAlpha=Math.max(0,1-e.t/80);(e.k==='chim'?drawBird:e.k==='chuot'?drawRat:drawDog)(g,e);if(e.st==='di'&&e.k!=='chim')for(let i=0;i<3;i++)prop(g,'star',Math.cos(tick*.15+i*2.1)*26,-foeBox(e)[1]-10+Math.sin(tick*.15+i*2.1)*7,0,.8)})},Math.max(0,landAt(e.x)));
  const kx=vw/cw,hh=f.c.h/kx,X=(f.x-x0)/kx,Y=(GY-tot(f)-(zm?f.z:0)-y0)/kx;f.sb=[X-34*hh,X+34*hh,Y-190*hh,Y-10*hh];
  if(!(f.inv>0&&f.st!=='sp'&&f.st!=='down'&&tick%8<3))at(f.z,f.x,()=>{const iv=f.inv;f.inv=0;g.save();g.translate(0,-f.b);if(A.phase==='win')winPose(g,f);else drawF(g,f);g.restore();f.inv=iv},Math.max(0,f.b));
  for(const p of G.proj)at(p.z??f.z,p.x,()=>p.k==='da'?drawDa(g,p):drawP(g,p),GY-p.y);for(const s of A.shot)at(s.z,s.x,()=>{dot(g,s.x,GY+4,32,'#1a0a2040',6);prop(g,'len',s.x,GY-s.y-34,s.r,1)});
  if(!zm)for(const F of A.fields)ricePatch(g,F,x0,vw,1);
  if(A.lock)for(const x of A.lock)if(x!==LV1.arena[1]||A.boss)zm?fenceZ(g,x,at,Math.max(0,landAt(x))):fence(g,x);flush();
  for(const q of A.bits){const y=GY-q.y,a=q.a;g.globalAlpha=Math.max(0,Math.min(1,(q.k==='long'?90:54)/12-a/12));if(q.k==='rom'){g.save();g.translate(q.x,y);g.rotate(q.r+a*.2);line(g,[[-9*q.s,0],[9*q.s,0]],4,'#f2b632');dot(g,9*q.s,0,3.4,'#ffe07a',2.6);g.restore()}else if(q.k==='nuoc')dot(g,q.x,y,6*q.s,'#bfefff');else if(q.k==='xu')prop(g,'xu',q.x,y,0,.7);else prop(g,'feather',q.x,y,q.r+Math.sin(a*.15),.4*q.s)}g.globalAlpha=1;
  for(const d of G.dust){d.a++;d.x+=d.vx;d.y+=d.vy;d.vy+=.4;d.c==='star'?prop(g,'star',d.x,d.y,d.a*.2+d.r,.8*(1-d.a/26)):dot(g,d.x,d.y,Math.max(.1,7*(1-d.a/26)),d.c)}G.dust=G.dust.filter(d=>d.a<26);
  if(A.talk&&A.talk.t>8){const[w,t]=A.talk.l[A.talk.i];if(w==='k')bub(g,f.x+f.face*10,GY-f.b-(zm?f.z:0)-205*f.c.h,t);else if(b)bub(g,b.x+b.face*110,GY-b.y-(b.z||0)-(b.cr>.4?225:300),t)}
  g.setTransform(dpr,0,0,dpr,0,0);const tp=topPad();drawPops(g,p=>[(p.x-x0)/kx,(p.y-y0)/kx],cw,tp);
  // mũi tên chỉ đường khi không còn gì giữ chân
  if(A.phase==='play'&&!A.lock&&!A.boss?.t0&&f.hp>0&&A.num<10&&tick%60<38&&!A.fields.some(F=>!F.done&&f.x>F.x-60&&f.x<F.x+FW+30)&&!(A.boss&&A.boss.st!=='ngu')){const back=f.x>LV1.cp[2]-240&&A.num<9&&A.z<2,x=back?44+INS.l:cw-44-INS.r,y=ch*.42;g.save();g.translate(x,y);if(back)g.scale(-1,1);g.lineJoin='round';blob(g,'M-20 -9L2 -9L2 -22L24 0L2 22L2 9L-20 9Z','#ffd23f',3);g.restore()}}
function winPose(g,f){const j=Math.abs(Math.sin(A.pt*.13))*34;dot(g,f.x,GY+3,38,'#1a0a2050',9);g.save();g.translate(f.x,GY-j);g.scale(f.c.h,f.c.h);drawFighter(g,f.c,{...POSE.up,aF:[160+Math.sin(tick*.2)*12,8]},{f:'win',face:1,hold:'liem'});g.restore()}

// ---------- Thanh máu, hộp thoại ----------
let hudK='';
function advHud(full){if(!A||!G?.adv)return;if(A.L.hud)return A.L.hud(full);const f=G.f[0],b=A.boss&&!['ngu','day'].includes(A.boss.st)?A.boss:null;$('h0').style.transform=`scaleX(${f.hp/100})`;$('g0').style.transform=`scaleX(${f.gh/100})`;$('m0').style.transform=`scaleX(${f.mt/100})`;$('mt0').classList.toggle('rdy',f.mt>=(A.wpn==null?50:WPN[A.wpn].mt));$('mt0').classList.toggle('tired',!!f.tired);$('h0').closest('.side').classList.toggle('low',f.hp<25);
  if(b){$('h1').style.transform=`scaleX(${b.hp/b.max})`;$('g1').style.transform=`scaleX(${b.gh/b.max})`}const k=A.num+'|'+!!b;if(full||k!==hudK){hudK=k;$('n0').textContent=f.nm;$('n1').textContent=b?'Mèo Hoang':'';$('w0').innerHTML=$('w1').innerHTML='';app.classList.toggle('boss1',!!b);$('clock').innerHTML='<i></i>'+A.num+'/10';$('clock').setAttribute('aria-label','Đã gặt '+A.num+' trên 10 ruộng')}}
function deadDlg(){if(!G?.adv)return;A.lost++;dlg(`<h2>${A.L.deadT||`Ôi, chàng ${TEN.tr.k} mệt rồi!`}</h2><p>Nghỉ một chút rồi chơi tiếp từ ${A.L.zone[A.z].toLowerCase()}.</p><button class="big" data-adv="retry">Chơi tiếp</button>${window.HT?.playShop?'<button data-hn="buyin">Cửa hàng: mua đồ cho mạnh hơn</button>':''}<button data-adv="quit">Màn hình chính</button>`)}
function advOpen(){netLeave();audio();S.mode='cpu';app.classList.add('adv');window.ADV.map?window.ADV.map():intro()}
function advLevel(z,keep,n=keep&&A?.n||1){pads();const a=A;show('fight');if(keep)A=a;app.classList.add('adv');mvEnd();n===1?advStart(z,keep):LVS[n].start(z,keep);sick()}
// nút bên phải: gặt, chiêu, nhảy; hàng dưới đấm, đá, chạy. Đi, đỡ thấp, che đầu bằng ngón trái.
const KA=()=>[...(A.L.more?.()||[]),A.L.btn?.()||['w','Gặt lúa','<svg viewBox="0 0 32 32"><path d="M15 15C17 7 25 3 29 6C23 7 20 11 20 17z"/><path d="M16 17L6 27" fill="none" stroke="#2b1630" stroke-width="5" stroke-linecap="round"/></svg><b>Gặt</b>'],A.wpn==null?['s','Giữ: tuyệt chiêu. Chạm nhanh: vật','Chiêu']:['s','Chiêu: '+WPN[A.wpn].n.toLowerCase(),WPN[A.wpn].i+'<b>Chiêu</b>'],['j','Nhảy','Nhảy'],['p','Đấm','Đấm'],['k','Đá','Đá'],['b','Chạy: bấm để bật, bấm lần nữa để tắt','Chạy']];
function sick(){const g=document.querySelector('#pads .grp');if(g)g.innerHTML=KA().map(([k,l,h])=>`<div class="key" role="button" aria-label="${l}" data-p="0" data-k="${k}">${h}</div>`).join('');setRun(A?.run)}
// Di chuyển: chạm giữ bất kỳ đâu ở nửa trái màn hình rồi kéo. Chỗ chạm là tâm; kéo xa thì tâm đi theo ngón tay để đổi hướng được ngay
let MV1=null,synth=0;const mvOn=()=>G?.adv&&!CUT&&A&&screen==='fight'&&!paused&&$('dlg').hidden&&touch;
function mvSet(w){for(const q of['l','r','d','c'])if(!!w[q]!==!!MV1.h[q]){MV1.h[q]=w[q];press(0,q,w[q]?1:0)}}
function mvEnd(){if(!MV1)return;mvSet({});MV1=null}
addEventListener('pointerdown',e=>{if(synth||!mvOn()||e.target.closest?.('button,.key,#dlg')||!e.target.closest?.('#stage,#pads,#app'))return;
  // hai ngón cùng chạm lúc chưa kéo đi đâu là muốn phóng to thu nhỏ: trả cả hai ngón cho phần xem cảnh
  if(MV1){if(e.timeStamp-MV1.t<350&&!MV1.go&&e.target.closest('#stage')){const{id,x,y}=MV1;mvEnd();synth=1;$('stage').dispatchEvent(new PointerEvent('pointerdown',{pointerId:id,clientX:x,clientY:y,bubbles:true,pointerType:'touch'}));synth=0}return}
  if(ptX(e)>app.offsetWidth/2)return;e.preventDefault();e.stopPropagation();audio();MV1={id:e.pointerId,cx:ptX(e),cy:ptY(e),x:e.clientX,y:e.clientY,t:e.timeStamp,h:{}}},true);
addEventListener('pointermove',e=>{if(!MV1||e.pointerId!==MV1.id)return;const s=MV1;s.x=e.clientX;s.y=e.clientY;let x=ptX(e)-s.cx,y=ptY(e)-s.cy;const d=Math.hypot(x,y),R=52;if(d>10)s.go=1;if(d>R){const q=1-R/d;s.cx+=x*q;s.cy+=y*q;x-=x*q;y-=y*q}
  // vuốt ngược lại nhanh thì quay đầu ngay, không phải kéo hết quãng cũ
  const o=s.h.r?1:s.h.l?-1:0,t=e.timeStamp,X=ptX(e);if(!o||(X-(s.ex??X))*o>=0){s.et=t;s.ex=X}else if(t-s.et>220){s.et=t;s.ex=s.px}if(o&&(s.ex-X)*o>30){s.cx=X+o*14;x=-o*14;s.ex=X;s.et=t}s.px=X;
  // kéo xuống thì đỡ thấp, kéo lên thì che đầu
  const sw=G?.f?.[0].swim||A.zm&&G.f[0].zm,v=Math.abs(y)>(sw?15:24)&&Math.abs(y)>Math.abs(x)*(sw?.42:.95),h=!v||sw&&Math.abs(x)>Math.abs(y)*.42;mvSet({l:x<-9&&h,r:x>9&&h,d:v&&y>0,c:v&&y<0});if(s.h.l||s.h.r)A.seen.di=1;});
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(MV1&&e.pointerId===MV1.id)mvEnd()});
KEYS.KeyQ=[0,'c'];
{const p0=press;press=function(pl,k,on){if(G?.adv&&!CUT){if(k==='b'){if(on&&!paused)setRun(A.run?0:1);return}if(k==='j')k='u';else if(k==='c'){G.f[0].in.c=on&&!paused?1:0;return}else if(k==='s'&&A.wpn!=null){if(on&&!paused)G.f[0].in.v=8;return}}if(k!=='c')p0(pl,k,on)};const f0=TURN.fresh;TURN.fresh=()=>{mvEnd();f0()}}
function advResult(){const all=A.fields.flatMap(F=>F.c),sv=Math.round(all.filter(c=>c.s===1).length/all.length*100),st=1+(sv>=90)+(A.lost===0),first=!P.adv?.[1],got=(first?120:40)+A.xu;P.adv={...P.adv,1:Math.max(st,P.adv?.[1]||0)};P.coins+=got;P.earned+=got;save();showCoins();const s=Math.round(A.time/60);sfx('win');
  dlg(`<h2>Xong ải 1!</h2><canvas id="advst" width="330" height="96" style="width:165px;margin:0 auto" aria-label="${st} sao"></canvas><p>Giữ được ${sv}% lúa, chơi hết ${Math.floor(s/60)} phút ${s%60} giây${A.lost?', gục '+A.lost+' lần':', không gục lần nào'}.</p><p class="note">Sao thứ hai: giữ được từ 90% lúa. Sao thứ ba: không gục lần nào.</p><p class="got">Nhận ${coin('+'+got)} Đang có ${coin(P.coins)}</p><p>Nàng ${TEN.tr.t} đã vào đội!${LVS[2]?'':' Ải 2 sẽ có sau.'}</p>${LVS[2]?'<button class="big" data-adv="map2">Đi tiếp: ải 2</button><button data-adv="again">Chơi lại ải 1</button>':'<button class="big" data-adv="again">Chơi lại ải 1</button>'}<div class="row"><button data-adv="film">Xem lại phim</button><button data-adv="quit">Màn hình chính</button></div>`);
  starsIn(st)}
function starsIn(st){const g=$('advst').getContext('2d');g.lineJoin='round';for(let i=0;i<3;i++){g.save();g.translate(60+i*105,i===1?46:54);g.scale(3.2,3.2);blob(g,'M0 -12L3.5 -4L12 -3.5L5.5 2L8 11L0 6L-8 11L-5.5 2L-12 -3.5L-3.5 -4Z',i<st?'#ffd23f':'#d9d2c4',1.3);g.restore()}}

// ---------- Phim ngắn ----------
let CUT=null;
// một người trong phim: a là các đồ thêm (mũ, em bé, đòn gánh)
function man(g,c,x,ps,face=1,f='calm',a={}){const h=c.h*(a.z||1),y=GY-(a.y||0);dot(g,x,GY+3,38*h,'#1a0a2040',8);g.save();g.translate(x,y);g.scale(face*h,h);if(a.back)a.back(g);drawFighter(g,c,ps,{f,face,hold:a.hold});
  if(a.hat){const leg=q=>34*Math.cos(q[0]*D)+33*Math.cos((q[0]+q[1])*D),r=ps.l*D;g.save();g.translate(0,-Math.max(leg(ps.lF),leg(ps.lB))-7);g.rotate(r);g.translate(3,-80);g.rotate(-r*.45);g.scale(1.14,1.14);HAT[a.hat](g);g.restore()}if(a.front)a.front(g);g.restore()}
const HAT={vanT(g){for(const[r,w,c]of[[0,13,'#ffd23f'],[-7,9,'#d3202f']]){g.beginPath();g.ellipse(0,-20+r,33+r*.4,17,0,Math.PI*1.02,Math.PI*1.98);g.lineWidth=w+5;g.strokeStyle=INK;g.stroke();g.lineWidth=w;g.strokeStyle=c;g.stroke()}mai(g,0,-41,1.7)},
 vanK(g){g.beginPath();g.ellipse(0,-20,32,16,0,Math.PI*1.02,Math.PI*1.98);g.lineWidth=18;g.strokeStyle=INK;g.stroke();g.lineWidth=13;g.strokeStyle='#26407e';g.stroke();for(const q of[-3,2]){g.beginPath();g.ellipse(0,-20+q,32,16,0,Math.PI*1.06,Math.PI*1.94);g.lineWidth=1.8;g.strokeStyle='#ffd23f';g.stroke()}},
 non(g){blob(g,'M-52 -16Q0 -24 0 -62Q0 -24 52 -16Q0 -2 -52 -16Z','#f4e2ae',2.6);blob(g,'M-52 -16L0 -62L52 -16Q0 -4 -52 -16Z','#f4e2ae',2.6);for(const q of[.35,.6,.82])line(g,[[-52*q,-62+46*q+2],[0,-62+46*q+8*q],[52*q,-62+46*q+2]],1.6,'#c9a35a')}};
const wk=t=>{const s=Math.sin(t*9);return{l:9,aF:[30-s*20,85],aB:[10+s*20,90],lF:[s*34,-14-Math.max(0,-s)*34],lB:[-s*34,-14-Math.max(0,s)*34]}},
 stand=(t,i=0)=>({l:2+Math.sin(t*2+i)*1.5,aF:[18,24],aB:[-14,20],lF:[10,-6],lB:[-10,-6]}),clap=(t,i=0)=>{const s=Math.sin(t*11+i);return{l:3,aF:[76+s*13,42],aB:[80-s*13,38],lF:[12,-8],lB:[-12,-6],oF:-14-s*13,oB:-14-s*13}},ask=t=>({l:10,xa:1,aF:[74+Math.sin(t*3)*5,14],aB:[66,20],lF:[14,-10],lB:[-14,-8]}),point=t=>({l:2,xa:1.1,aF:[96+Math.sin(t*4)*6,-4],aB:[-34,96],lF:[12,-8],lB:[-12,-6]}),hug={l:4,aF:[46,70],aB:[38,82],lF:[12,-8],lB:[-12,-6]},yay=(t,i=0)=>({...POSE.up,aF:[158+Math.sin(t*10+i)*13,8],aB:[200-Math.sin(t*10+i)*13,-8],l:0});
function babe(g,x,y,s,cry,t){g.save();g.translate(x,y);g.scale(s,s);g.rotate(-.16+Math.sin(t*5)*(cry?.05:.02));blob(g,'M-34 4C-34 -14 -8 -20 12 -16C32 -14 34 14 12 18C-10 22 -34 20 -34 4Z','#fff1d8',3);for(const x of[-20,-8,4])line(g,[[x,-13],[x-5,17]],2.4,'#f2b8c6');dot(g,20,-6,18,INK,17);dot(g,20,-6,15.4,'#f8cfae',14.4);g.beginPath();g.arc(22,-20,5,.4,4.6);g.lineWidth=3;g.strokeStyle='#3a2a28';g.stroke();
  for(const q of[-1,1]){const X=22+q*6;if(cry)line(g,[[X+q*3.5,-10],[X-q*2,-7],[X+q*3.5,-5]],2,INK);else{g.beginPath();g.arc(X,-7,3,3.4,6);g.lineWidth=2;g.strokeStyle=INK;g.stroke()}dot(g,X+q*3,-1,3,'#f58f8f88',2)}if(cry)dot(g,22,1.5,4.6,'#8a2f38',4+Math.sin(t*16));else{g.beginPath();g.arc(22,-2,3.4,.3,2.8);g.stroke()}g.restore()}
// cú là người kể chuyện: luôn có quầng sáng vàng, sao nhỏ và cuốn sách mở trước ngực, để không lẫn với chim chóc là quái
const owl=(g,x,y,t,s=.62,face=-1)=>{const fl=Math.sin(t*13)*34;y=Math.max(y,view.y0+Math.max(view.vh<470?150:190,230*s));const hy=y+Math.sin(t*2.4)*10-92*s;for(const[r,a]of[[128,'30'],[104,'3c'],[80,'50']])dot(g,x,hy,r*s,'#ffe36e'+a);for(let i=0;i<5;i++){const a=t*.9+i*1.257;prop(g,'star',x+Math.cos(a)*118*s,hy+Math.sin(a)*104*s,a,.55*s+.12)}g.save();g.translate(x,y+Math.sin(t*2.4)*10);g.scale(face*s,s);drawFighter(g,CHARS[byId('cumun')],{...POSE.idle,l:8,lF:[34,-60],lB:[20,-60]},{f:Math.sin(t*1.3)>.2?'win':'calm',face,flap:fl});book(g);g.restore()};
function book(g){g.save();g.translate(20,-46);for(const q of[-1,1]){blob(g,`M0 2Q${q*18} -12 ${q*36} -3L${q*36} 27Q${q*18} 18 0 31Z`,'#c8323a',3);blob(g,`M0 0Q${q*17} -12 ${q*32} -5L${q*32} 21Q${q*17} 13 0 26Z`,'#fff6e0',1.4);for(const y of[2,8,14])line(g,[[q*7,y],[q*26,y-5]],2,'#b9a27e')}g.restore()}
function cumunFace(c){if(c)try{face(c,byId('cumun'))}catch{}}
const pole=(g,t)=>{const s=Math.sin(t*9)*5;for(const q of[-1,1]){const x=q*92,y=-122+s*q*.4;line(g,[[x,y],[x-13,y+44]],2.6,INK);line(g,[[x,y],[x+13,y+44]],2.6,INK);blob(g,`M${x-28} ${y+42}L${x+28} ${y+42}Q${x+24} ${y+76} ${x} ${y+76}Q${x-24} ${y+76} ${x-28} ${y+42}Z`,'#c98a4a',3);blob(g,`M${x-27} ${y+42}Q${x} ${y+12} ${x+27} ${y+42}Z`,'#ffd257',3);for(let i=0;i<6;i++)dot(g,x-15+i*6,y+36-i%2*6,1.8,'#d99a22')}g.beginPath();g.moveTo(-100,-121+s*-.4);g.quadraticCurveTo(0,-136,100,-121+s*.4);g.lineWidth=12;g.strokeStyle=INK;g.stroke();g.lineWidth=7;g.strokeStyle='#a8693a';g.stroke()};
function love(g,x,y,t,n=6){for(let i=0;i<n;i++){const q=(t*.45+i/n)%1;g.globalAlpha=1-q;prop(g,'heart',x+Math.sin(i*2.4+q*5)*44,y-q*130,Math.sin(i+t)*.3,.45+hz(i)*.35)}g.globalAlpha=1}
function fireworks(g,t){for(let k=0;k<6;k++){const u=t*.5+k*.31,n=Math.floor(u),q=u-n,X=view.x0+view.vw*(.1+.8*hz(n*7+k)),Y=lerp(view.y0+60,GY-300,hz(n*3+k,2)*.8),c=['#ffd23f','#ff6f9f','#7fe9ff','#9dff8a','#ff9a3a','#d3b3ff'][(k+n)%6];if(q<.25){dot(g,X,lerp(GY-200,Y,ss(q*4)),4,'#fff');continue}const r=(1-(1-(q-.25)/.75)**3)*120;g.globalAlpha=1-(q-.25)/.75;for(let i=0;i<18;i++){const a=i*.349;dot(g,X+Math.cos(a)*r,Y+Math.sin(a)*r+r*r*.0015,4.4,c);dot(g,X+Math.cos(a)*r*.6,Y+Math.sin(a)*r*.6,2.8,'#fff')}g.globalAlpha=1}}
const petals=(g,t,n=26)=>{for(let i=0;i<n;i++){const q=(t*.11+hz(i))%1,x=view.x0+((hz(i,2)+q*.2)%1)*view.vw;g.save();g.translate(x+Math.sin(t*2+i)*14,lerp(view.y0,GY+20,q));g.rotate(t*2+i);dot(g,0,0,6,['#ff8fc4','#ffd23f','#ff6f6f'][i%3],3.4);g.restore()}};
const sacks=(g,x,n)=>{for(let i=0;i<n;i++){const r=i<4?0:i<7?1:i<9?2:3,k=i-[0,4,7,9][r],X=x+k*42+r*21,Y=GY-r*38;blob(g,`M${X-19} ${Y}Q${X-25} ${Y-24} ${X-9} ${Y-36}L${X+9} ${Y-36}Q${X+25} ${Y-24} ${X+19} ${Y}Z`,'#e2ba6a',2.8);line(g,[[X-9,Y-34],[X+9,Y-34]],6,'#a8452f')}};
const BABY=(cry,z=1)=>({front(g){babe(g,38,-96,1.02*z,cry,CUT.at)}});
// phông phim: [giờ trong ngày 0 tới 2, đêm], có cổng, nhà, hay ruộng
const set0=(g,o)=>{backdrop(g,view.x0,view.y0,view.vw,view.vh,o.p||0,o.n);ground(g,view.x0,view.vw,view.y0+view.vh+10,[[-9e3,9e3,0]]);if(o.n){g.fillStyle='#1b1f5a55';g.fillRect(view.x0-20,GY,view.vw+40,view.vh)}if(o.nha)hut1(g,o.nha,GY+2,o.z||3.1,'#d98a3a');if(o.cong)gate(g,o.cong[0],o.cong[1],'#4f8fd0')};
const RUONG=[...Array(5)].map((_,i)=>({i:30+i,x:-760+i*312,b:0,c:[...Array(CLUMPS)].map((_,k)=>({x:-746+i*312+k*(FW-28)/(CLUMPS-1),s:0}))}));
const ruong=(g,front)=>{for(const F of RUONG)ricePatch(g,F,view.x0,view.vw,front)};
// mỗi cảnh: w người nói, s lời, d vẽ theo giây t, a tiếng lúc vào cảnh. x tính từ giữa màn hình
const H=`Cú ${TEN.tr.h}`,FILM={
 mo:[{w:H,s:`Xin chào! Tôi là cú ${TEN.tr.h}, người kể chuyện. Ngày xửa ngày xưa, ở làng ${TEN.tr.l1} có chàng ${TEN.tr.k} khoẻ mạnh, chăm chỉ nhất làng.`,d(g,t){set0(g,{nha:-130});man(g,VAI1,70,t%3<1.6?{...POSE.up,aB:[20,100],l:-3}:stand(t),1,'win',{hold:'liem'});owl(g,-60+Math.min(t,2)*20,GY-265,t,.62,1)}},
  {w:H,s:`Chàng thương nàng ${TEN.tr.t} ở làng ${TEN.tr.l2} bên cạnh, bèn sang hỏi cưới.`,d(g,t){set0(g,{cong:[view.vw>600?-250:-40,TEN.tr.l2]});const x=Math.min(-60,-260+t*80);man(g,VAI1,x,x<-60?wk(t):ask(t),1,'calm',{front:g2=>{if(x>=-60)prop(g2,'flower',64,-116,0,.9)}});man(g,VAI2,130,hug,-1,'win');if(t>2.4)love(g,40,GY-210,t,4)},a:'jump'},
  {w:`Bà ${TEN.tr.b}`,s:'Muốn cưới con gái tôi à? Anh phải gặt cho tôi 10 ruộng lúa và gánh thóc về đây!',d(g,t){set0(g,{nha:150});man(g,VAI2,185,stand(t,1),-1,'calm');man(g,VAI5,80,point(t),-1,'angry');man(g,VAI1,-120,stand(t),1,t<1?'hurt':'calm')},a:'big'},
  {w:`Chàng ${TEN.tr.k}`,s:'Dạ, con xin nhận lời! Bà chờ con nhé, con ra đồng ngay!',d(g,t){set0(g,{nha:150});man(g,VAI2,185,clap(t),-1,'win');man(g,VAI5,90,stand(t),-1,'calm');const j=Math.abs(Math.sin(t*5))*20;man(g,VAI1,-110,yay(t),1,'win',{y:t<2.4?j:0,hold:'liem'})},a:'win'},
  {w:H,s:'Nhưng trên đồng có chim, chuột, chó hoang, và cả chúa tể cánh đồng: Mèo Hoang Khổng Lồ!',d(g,t){set0(g,{p:.9});ruong(g,0);const q=ss((t-2.2)/1);if(t>1.8){g.save();g.translate(110,GY+lerp(300,0,q));g.scale(-.92,.92);g.beginPath();g.rect(-400,-500,800,500-lerp(300,0,q)*1.08+18);g.clip();drawCat(g,{cr:0,t:20,st:'gao',hp:1,max:1,face:-1});g.restore();ruong(g,1)}else ruong(g,1);for(let i=0;i<3;i++){g.save();g.translate(-215+i*68+Math.sin(t*2+i)*14,Math.max(GY-250-i%2*40,view.y0+66+i%2*34));g.scale(1.2,1.2);drawBird(g,{st:'bay',x0:i*3,t:0});g.restore()}owl(g,-130,GY-120,t,.55,1)},a:'roar'}],
 ket:[{w:`Chàng ${TEN.tr.k}`,s:'Bà ơi, con gánh đủ 10 gánh thóc về rồi ạ!',d(g,t){set0(g,{p:1.3,cong:[20,TEN.tr.l2]});sacks(g,90,Math.min(9,2+t*3|0));const x=Math.min(-40,-280+t*90);man(g,VAI1,x,{...(x<-40?wk(t):stand(t)),aF:[150,60],aB:[-60,-40]},1,'win',{front:g2=>pole(g2,x<-40?t:0)});man(g,VAI5,90,t>2?yay(t):stand(t),-1,t>2?'win':'calm')},a:'done'},
  {w:`Bà ${TEN.tr.b}`,s:`Giỏi lắm! Được, ta cho con cưới nàng ${TEN.tr.t}.`,d(g,t){set0(g,{p:1.3,nha:-170});sacks(g,150,9);man(g,VAI1,-120,yay(t),1,'win',{y:Math.abs(Math.sin(t*6))*22});man(g,VAI5,0,clap(t),-1,'win');man(g,VAI2,110,hug,-1,'win');love(g,110,GY-190,t,4)},a:'win'},
  {w:H,s:'Đám cưới lung linh! Cô dâu chú rể mặc đồ cưới thật đẹp, cả làng ra chúc mừng, pháo hoa rực trời.',d(g,t){set0(g,{n:1,nha:0,z:3.6});for(let i=-5;i<6;i++){const x=i*80,y=GY-250+Math.abs(i%2)*14;line(g,[[x-40,GY-262],[x,y],[x+40,GY-262]],2,INK);dot(g,x,y+14,13,INK,16);dot(g,x,y+14,10.5,'#ff4b3e',13.4);dot(g,x,y+14,4,'#ffd98a',8)}fireworks(g,t);LANG.forEach((c,i)=>{const s=i%2?1:-1;man(g,c,s*(150+(i>>1)*70),clap(t,i),-s,'win',{hat:i===1||i===2?'non':0})});man(g,KCUOI,-46,{...stand(t),aF:[40,30]},1,'win',{hat:'vanK'});man(g,TCUOI,46,{...stand(t,1),aF:[40,30]},-1,'win',{hat:'vanT'});petals(g,t)},a:'boomf',loop:['boomf',1.1]},
  {w:H,s:'Chàng tặng hoa cho nàng, rồi hai người hôn nhau chụt chụt!',d(g,t){set0(g,{n:1,nha:0,z:3.6});fireworks(g,t+5);const k=ss((t-2.2)/.7),x=lerp(62,33,k),b=k*(4+Math.sin(t*8)*1.5);man(g,KCUOI,-x,{...ask(t),l:4+b,...(k>.5?{aF:[60,40],aB:[50,50]}:{})},1,k>.5?'win':'calm',{hat:'vanK',front:g2=>{if(k<.5)prop(g2,'flower',62,-112,0,1.05)}});man(g,TCUOI,x,{...hug,l:3+b},-1,'win',{hat:'vanT',front:g2=>{if(k>=.5)prop(g2,'flower',34,-96,0,.95)}});if(k>.5){love(g,0,GY-205,t,8);g.font='38px Bangers,"Be Vietnam Pro",sans-serif';g.textAlign='center';g.lineWidth=9;g.strokeStyle=INK;const s=t*2%2|0,X=s?66:-66;g.strokeText('Chụt!',X,GY-262);g.fillStyle='#ff9fd0';g.fillText('Chụt!',X,GY-262)}},loop:['chut',1.6,2.8]},
  {w:H,s:`Oe oe oe! Bà ${TEN.tr.t} bế em bé đầu lòng trên tay. Cả nhà vui như Tết!`,d(g,t){set0(g,{nha:-90,z:3.4});man(g,VAI2,-30,hug,1,'win',BABY(1));man(g,{...VAI1,band:0},100,yay(t),-1,'win',{y:Math.abs(Math.sin(t*6))*16});if(t%1.2<.8)bub(g,26,GY-172,'Oe oe!');owl(g,170,GY-250,t,.55)},a:'oe',loop:['oe',2.2]},
  {w:H,s:`Ông ${TEN.tr.k} đỡ lấy con, bế lên cười rạng rỡ. Chào mừng em bé ${TEN.tr.q}!`,d(g,t){set0(g,{nha:-90,z:3.4});const up=ss(Math.sin(t*1.6)*1.4+.5);man(g,{...VAI1,band:0},-14,{...POSE.up,l:-4,aF:[lerp(70,158,up),lerp(50,14,up)],aB:[lerp(70,168,up),lerp(50,8,up)]},1,'win',{front:g2=>babe(g2,lerp(40,22,up),lerp(-100,-212,up),1.02,0,t)});man(g,VAI2,110,clap(t),-1,'win');love(g,40,GY-230,t,6);petals(g,t,16);owl(g,-150,GY-240,t,.55,1)},a:'win'}]};
function film(k,end){CUT={k,i:-1,L:FILM[k],t:0,at:0,end};if(!G)demo();pads();show('fight');app.classList.add('adv','film');$('advskip').hidden=false;cutNext()}
function cutNext(){CUT.i++;if(CUT.i>=CUT.L.length)return cutEnd();const c=CUT.L[CUT.i];CUT.t=CUT.at=0;CUT.lp=0;$('advwho').textContent=c.w===H?`Cú ${TEN.tr.h}, người kể chuyện`:c.w;{const k=c.w===H;$('advbox').classList.toggle('ke',k);if(k)cumunFace($('advface'))}$('advtxt').textContent='';$('advno').textContent=(CUT.i+1)+'/'+CUT.L.length;if(c.a)sfx(c.a)}
function cutEnd(){const e=CUT.end;CUT=null;app.classList.remove('film');e()}
function cutStep(){const c=CUT.L[CUT.i];CUT.t++;CUT.at=CUT.t/60;const n=Math.min(c.s.length,CUT.t*.62|0);if(CUT.sh!==CUT.i+'_'+n){CUT.sh=CUT.i+'_'+n;$('advtxt').textContent=c.s.slice(0,n)}
  if(c.loop){const[a,every,from=every]=c.loop;if(CUT.at>=from+CUT.lp*every){CUT.lp++;sfx(a)}}
  // đủ lâu để đọc rồi tự sang cảnh sau
  if(CUT.t>c.s.length*3.9+170)cutNext()}
function cutTap(){if(!CUT||CUT.t<12)return;const c=CUT.L[CUT.i];if(CUT.t*.62<c.s.length)CUT.t=Math.ceil(c.s.length/.62);else cutNext()}
function cutDraw(g){const land=cw>ch,c=CUT.L[CUT.i],vw=(land?Math.max(760,430*cw/ch):470)*(1-Math.min(.05,CUT.at*.006));G.shake=0;setView(g,0,vw,land?118:330);c.d(g,CUT.at);const q=Math.max(0,1-CUT.t/14);if(q){g.setTransform(1,0,0,1,0,0);g.fillStyle=`rgba(43,22,48,${q})`;g.fillRect(0,0,cv.width,cv.height)}}
const intro=()=>film('mo',()=>advLevel(0));
const outro=()=>film('ket',()=>{show('fight');app.classList.add('adv');sick();A.phase='xong';advResult()});

// ---------- Gắn vào game ----------
{const w=(o,n)=>function(...a){return G?.adv||CUT?n(...a):o(...a)};
 step=w(step,advStep);draw=w(draw,D3?()=>window.View?.adv(ctx,cw,ch,dpr):advDraw);hud=w(hud,()=>{});weaponKey=w(weaponKey,()=>{G.f[0].in.w=8});
 const tp0=togglePause;togglePause=function(){if(CUT){cutTap();return}if(!G?.adv)return tp0();if(!paused&&(!$('dlg').hidden||A.phase==='dead'||A.phase==='xong'))return;mvEnd();paused=!paused;relAll();if(paused)dlg('<h2>Tạm dừng</h2>'+speedText()+'<button class="big" data-a="resume">Chơi tiếp</button>'+(window.HT?.playShop?'<button data-hn="buyin">Cửa hàng: mua đồ cho mạnh hơn</button>':'')+'<div class="row"><button data-a="mute">'+(S.muted?'Bật tiếng':'Tắt tiếng')+'</button><button data-adv="retry">Chơi lại khu này</button><button data-adv="quit">Màn hình chính</button></div>');else $('dlg').hidden=true};
 const sh0=show;show=function(s){if(s!=='fight'&&!window.ADV.X.keep){CUT=null;A=null}app.classList.remove('adv','film','boss1');$('advtip').classList.remove('on');sh0(s)}}
{const st=document.createElement('style');st.textContent=`
#advtip{position:absolute;z-index:3;left:50%;top:calc(var(--hb,calc(var(--it) + 92px)) + 54px);transform:translate(-50%,-8px);width:max-content;max-width:min(88%,560px);padding:7px 16px;border-radius:14px;border:3px solid var(--ink);background:var(--paper);font-weight:700;font-size:16px;line-height:1.3;text-align:center;opacity:0;transition:.2s;pointer-events:none}
#advtip.on{opacity:1;transform:translate(-50%,0)}.is-low #advtip{top:calc(var(--hb) + 6px);font-size:14px;padding:4px 14px;max-width:46%}.is-por #advtip{top:calc(var(--it) + 142px);font-size:15px}
.adv #clock{display:flex;align-items:center;gap:5px}.adv #clock i{width:.62em;height:.86em;margin-top:-.16em;background:#ffd23f;border:2px solid var(--ink);clip-path:polygon(0 0,100% 0,68% 48%,100% 100%,0 100%,32% 48%)}
.adv #say{font-size:clamp(26px,7vw,46px)}.is-por.adv #say,.is-por .adv #say{top:calc(var(--it) + 215px)}
.adv #hud .b{visibility:hidden}.adv.boss1 #hud .b{visibility:visible}.adv #mt1{visibility:hidden!important}
.adv .key[data-k=w]{background:#9be36a;align-content:center;gap:0}.adv .key[data-k=w] svg{width:27px;fill:#fff;stroke:var(--ink);stroke-width:2.4;stroke-linejoin:round}.adv .key[data-k=w] b{font:400 15px/1 Bangers,"Be Vietnam Pro",sans-serif}
#advbox,#advskip{display:none}
#advtip{display:flex;align-items:center;gap:9px;text-align:left!important;padding-left:8px!important;border-color:#b8860b!important}#advtip canvas{width:38px;height:38px;flex:0 0 auto;border-radius:50%;border:3px solid #b8860b;background:#ffe9a0}.is-low #advtip canvas{width:30px;height:30px}
#advface{display:none}.film #advbox.ke{border-color:#b8860b;padding-left:94px;box-shadow:0 0 0 4px #ffe36e}.ke #advface{display:block;position:absolute;left:12px;top:50%;translate:0 -46%;width:70px;height:70px;border-radius:50%;border:4px solid #b8860b;background:#ffe9a0}.is-low .ke #advface{width:54px;height:54px}.is-low .film #advbox.ke,.is-low.film #advbox.ke{padding-left:78px}.ke #advwho{left:84px;background:#ffe36e}
.adv .stick{visibility:hidden;pointer-events:none}
.adv #pads .grp{grid-template-columns:repeat(3,58px)}.is-por .adv #pads .grp,.is-por.adv #pads .grp{grid-template-columns:repeat(3,62px)}.adv .key{font-size:17px}.adv .key[data-k=b].on{background:#ffef9a;box-shadow:0 0 0 4px #ff6b3d;opacity:1}
.adv .key[data-k=s]:has(svg){align-content:center;gap:1px}.adv .key[data-k=s] svg{width:27px;fill:#b9b4c4;stroke:var(--ink);stroke-width:2.4;stroke-linejoin:round}.adv .key[data-k=s] b{font:400 15px/1 Bangers,"Be Vietnam Pro",sans-serif}
#mt0.tired{opacity:.45}
.touch.adv[data-screen=fight] #pads{touch-action:none;pointer-events:auto}.touch.adv[data-screen=fight] #pads .pad{pointer-events:none}
.film #hud,.film #bpause,.film #mv,.film #say,.film #advtip,.film #pads#pads{display:none}.is-wide .film #stage.adv0::before{display:none}
.film #advbox{display:block;position:absolute;z-index:4;left:50%;transform:translateX(-50%);bottom:calc(var(--ib) + 14px);width:min(calc(100% - 24px - var(--il) - var(--ir)),780px);min-height:92px;padding:18px 18px 14px;border:4px solid var(--ink);border-radius:18px;background:var(--paper);pointer-events:none}
#advwho{position:absolute;left:16px;top:-18px;padding:4px 14px 2px;border:3px solid var(--ink);border-radius:12px;background:var(--sun);font:400 19px/1.15 Bangers,"Be Vietnam Pro",sans-serif}#advtxt{margin:0;font-weight:700;font-size:18px;line-height:1.4}#advno{position:absolute;right:14px;top:-15px;padding:1px 9px;border-radius:9px;background:var(--ink);color:#fff;font-size:13px;font-weight:700}
.is-low #advbox{min-height:70px;padding:14px 16px 8px}.is-low #advtxt{font-size:16px}.is-por #advbox{min-height:124px;bottom:calc(var(--ib) + 26px)}
.film #advskip{display:block;position:absolute;z-index:5;right:calc(var(--ir) + 12px);top:calc(var(--it) + 12px);font-size:15px}.is-app .film #advskip{top:calc(var(--it) + 4px)}
.film #stage .bturn{z-index:5;left:calc(var(--il) + 12px)!important;top:calc(var(--it) + 12px)!important}
`;document.head.append(st);
 $('stage').insertAdjacentHTML('beforeend','<div id="advtip" role="status"><canvas aria-hidden="true"></canvas><span></span></div><div id="advbox" aria-live="polite"><canvas id="advface" aria-hidden="true"></canvas><b id="advwho"></b><span id="advno"></span><p id="advtxt"></p></div><button id="advskip">Bỏ qua phim</button>');
 
 // Vượt ải giờ là hành trình mới. Mã 20 ải cũ vẫn còn, mở lại bằng địa chỉ có #vuotaicu
 const old=location.hash==='#vuotaicu',lv=document.querySelector('#title [data-mode=level]');if(!old){lv.removeAttribute('data-mode');lv.id='badv';
  const t=document.querySelector('#title p')?.firstChild;if(t?.nodeType===3)t.textContent='Vượt ải theo chuyện nhà mình, kiếm xu, rồi đấu cùng cả nhà. ';
  // vũ khí, tuyệt chiêu đã lấy được ở các ải cũ vẫn dùng trong Đấu tự do
  if(P.lv>0)$('bhelp').insertAdjacentHTML('afterend','<button id="badvbag">Túi đồ</button>');
  help=()=>dlg('<h2>Cách chơi</h2><p><b>Vượt ải:</b> chạm giữ nửa trái màn hình rồi kéo sang trái, phải để đi, '+(deep()?'kéo lên, xuống để bước vào trong, ra ngoài mà lách đòn. Đứng gần cùng hàng mới đánh trúng nhau. Giữ nút Đỡ để đỡ cả đòn cao lẫn đòn thấp.':'vuốt xuống để đỡ đòn thấp trước mặt. Vuốt lên để giơ tay che đầu, chặn đòn từ trên cao xuống.')+' Bấm Nhảy để nhảy. Bấm Chạy để chạy nhanh, bấm lần nữa để đi bộ. Đang chạy thì năng lượng không tăng. Nút Gặt chỉ để gặt lúa, đang chạy thì nhân vật dừng lại mới gặt; gặp đối thủ thì dùng Đấm, Đá và Chiêu. Ở ải 1, Chiêu là ném đá: đánh được từ xa, mỗi lần tốn một ít năng lượng. Bàn phím: A, D để đi, W nhảy, '+(deep()?'Q, S để bước vào trong, ra ngoài, E đỡ':'S đỡ thấp, Q che đầu')+', F đấm, G đá, H chiêu, R gặt, C chạy.</p><p><b>Nút Chiêu ở các chế độ khác:</b> giữ thì tung tuyệt chiêu, chạm nhanh khi đứng sát thì vật đối thủ bay ra xa. Cả hai cần thanh năng lượng chuyển màu hồng.</p><p><b>Đấu đối kháng:</b> hạ đối thủ 2 hiệp là thắng. Giữ núm tròn rồi di lên để nhảy, xuống để ngồi đỡ, trái phải để tiến lùi, nháy rồi giữ để chạy. Nút thanh kiếm để rút hoặc cất vũ khí; đang cầm vũ khí thì năng lượng đứng yên. Trong trận, kéo một ngón để dời chỗ nhìn, hai ngón để '+(D3?'xoay, nghiêng, phóng to thu nhỏ. Chạm nhanh hai lần để về góc nhìn cũ':'phóng to thu nhỏ')+'.</p><p><b>Loạn đấu:</b> từ 3 đến 7 võ sĩ, núm tròn chạy bốn hướng. Mỗi trận 3 hiệp, trụ càng lâu càng nhiều điểm; mỗi điểm được chọn thêm một tuyệt chiêu cho hiệp sau. Trước trận loạn đấu và qua mạng, bấm Chọn chiêu, đồ để mang theo tối đa 4 tuyệt chiêu và đổi trang phục.</p><button class="big" data-a="close">Đã hiểu</button>')}}$('stage').addEventListener('click',e=>{if(e.target.closest('button'))return;if(CUT)cutTap();else if(A?.talk)A.talk.skip=1});
addEventListener('keydown',e=>{if(CUT&&['Enter','Space'].includes(e.code)&&!e.repeat){e.preventDefault();cutTap()}});
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;if(t.id==='badv')advOpen();else if(t.id==='badvbag')bagUI();else if(t.id==='advskip')cutEnd();
  else switch(t.dataset.adv){case'retry':paused=false;$('dlg').hidden=true;advLevel(A.z,1);break;case'quit':title();break;case'again':A=null;advLevel(0);break;case'map2':window.ADV.map(2);break;case'film':{const q=A;$('dlg').hidden=true;film('mo',()=>film('ket',()=>{A=q;show('fight');app.classList.add('adv');title()}));break}}});
window.ADV={LVS,X:{deep,heroZ,projZ,offZ,inZ,rowOff,rowD,clz,go1,rndZ,layers,groundZ,fenceZ,QB,BK,sauTip,tipZ,shove,okAt,stars:starsIn,film,advHud,advLevel,advOpen,cumunFace,bit,tip,say1,hero,hurtHero,sweep,throwW,spr,setView,view,bub,fence,ricePatch,backdrop:(...a)=>backdrop(...a),ground:(...a)=>ground(...a),gndL,hut1,man,HAT,babe,owl,love,fireworks,petals,sacks,set0,BABY,FILM,ITEM,H,LANG,near1,heroMul,hurtFoe,hurtBoss,drawDa,drawBird:(...a)=>drawBird(...a),drawDog,winPose,advFighter,floorUnder,gate,KA,sick,mvEnd,setRun,deadDlg,advResult,setA:v=>A=v,setCut:v=>CUT=v,hexMix,SKY,JA,ruong,WPN,wk,stand,clap,ask,point,hug,yay,ss,hz,foeBox,landAt,intro},lib:{LV1,FW,CLUMPS,LEN,VAI1,VAI2,VAI5,KCUOI,TCUOI,LANG,WPN,ss,hz,foeBox,landAt,wk,stand,clap,ask,point,hug,yay},PF:{backdrop:f=>backdrop=f(backdrop),ground:f=>ground=f(ground),ricePatch:f=>ricePatch=f(ricePatch),drawBird:f=>drawBird=f(drawBird),fence:f=>fence=f(fence)},get A(){return A},get CUT(){return CUT},cutNext,cutEnd,spawnWave,mkFoe,advLevel,advStart,film,finishField};
})();
