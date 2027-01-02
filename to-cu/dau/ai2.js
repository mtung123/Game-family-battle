// Ải 2: Đại bàng quắp bé vai q (bản 2D). Nạp sau adv.js, gắn vào bằng ADV.LVS[2].
// Mỗi máy tự tính nhân vật của mình (G.f[0]); khi đi chung qua mạng, máy chủ phòng tính địch, trùm và cổng chắn, máy khách gửi đòn trúng về.
// Chiều cao như ải 1: tính từ GY lên. Đỉnh núi có trùm cao 520.
(()=>{
const X=window.ADV?.X;if(!X)return;
const{ss,hz,bit,tip,say1,hero,hurtHero,sweep,setView,view,bub,fence,spr,man,HAT,babe,owl,love,fireworks,petals,hut1,set0,BABY,FILM,ITEM,H,LANG,WPN,wk,stand,clap,ask,point,hug,yay,landAt,floorUnder,heroMul,drawDa,drawBird,advFighter,ruong,deep,heroZ,projZ,offZ,inZ,rowOff,rowD,clz,go1,rndZ,layers,groundZ,fenceZ,QB,BK,sauTip}=X,{VAI1,VAI2,VAI5}=window.ADV.lib;
let A=null;
Object.assign(SFX,{qua(t){for(let i=0;i<2;i++){tone(520,t+i*.2,.15,'sawtooth',.11,300);noise(t+i*.2,.1,.12,1500)}},dai(t){tone(1500,t,.7,'sawtooth',.12,700);tone(2100,t+.05,.6,'square',.05,950);noise(t,.4,.16,2600)},ut(t){tone(240,t,.12,'sawtooth',.14,170);tone(200,t+.14,.14,'sawtooth',.14,120)},
 gio(t){noise(t,.5,.34,700)},lan(t){tone(90,t,.5,'triangle',.22,60);noise(t,.5,.2,260)},ngua(t){tone(700,t,.5,'sawtooth',.1,420);tone(900,t+.1,.4,'triangle',.08,520)},day(t){noise(t,.16,.22,2400);tone(500,t,.14,'sine',.1,900)},me(t){tone(880,t,.16,'triangle',.14,1180);tone(1100,t+.2,.3,'triangle',.14,760)},ga(t){[700,930,880,620].forEach((f,i)=>tone(f,t+i*.16,i===2?.34:.15,'sawtooth',.09,f*.94))},clac(t){for(let i=0;i<2;i++){tone(300,t+i*.12,.05,'square',.1,180)}}});

// ---------- Nhân vật ----------
const K2={...VAI1,n:TEN.tr.k,jv:12.6},T2={...VAI2,n:TEN.tr.t,mv:'Nón lá bay',k:'chi',prop:'chi',spd:8,pow:5,def:5,jv:14,sh:1},
 B2={...VAI5,n:`Bà ${TEN.tr.b}`,mv:'',k:'chi',prop:'chi',spd:5,pow:6,def:6,jv:12.6},L2={...LANG[1],n:'Bác Cả',mv:'',k:'chi',prop:'chi',h:.96,spd:6,pow:6,def:6,jv:12.8};
const CREW=[K2,T2,B2,L2],VAI3={id:'vai3',n:`Bé ${TEN.tr.q}`};

// ---------- Đồ vật ----------
const P0=(g,a,w,c)=>line(g,a,w,c);
Object.assign(ITEM,{
 dep(g){for(const s of[-1,1]){g.save();g.translate(s*11,s*4);g.rotate(s*.2);dot(g,0,0,10.5,INK,20);dot(g,0,0,8,'#e2b45c',17.4);for(let i=-3;i<4;i++)line(g,[[-6,i*4.4],[6,i*4.4]],1.5,'#b07c2c');line(g,[[-7,3],[0,-9],[7,3]],3.4,'#c8423a');g.restore()}},
 mu(g){dot(g,0,8,31,INK,11);dot(g,0,8,28,'#e8bd62',8.4);blob(g,'M-17 6Q-17 -20 0 -21Q17 -20 17 6Q0 12 -17 6Z','#f0cb78',2.8);line(g,[[-17,2],[0,6],[17,2]],4,'#d8423a');for(const x of[-9,0,9])line(g,[[x,-15],[x*1.3,0]],1.6,'#c08a36')},
 quay(g){blob(g,'M-18 -8Q0 -20 18 -8Q16 8 0 22Q-16 8 -18 -8Z','#d8653a',2.8);line(g,[[-16,-3],[16,-3]],3.6,'#ffd23f');line(g,[[-11,7],[11,7]],3,'#3f86d8');line(g,[[0,-14],[0,-25]],6,INK);line(g,[[0,-14],[0,-24]],3,'#8a5a2f')},
 yem(g){blob(g,'M0 -24L22 -2L12 20Q0 27 -12 20L-22 -2Z','#e8475f',2.8);line(g,[[-8,-17],[0,-10],[8,-17]],2.6,'#ffd9de');line(g,[[-21,-2],[-30,6]],3,'#ffd9de');line(g,[[21,-2],[30,6]],3,'#ffd9de');dot(g,0,6,4.6,'#ffd23f')},
 lda(g){blob(g,'M-30 14C-24 -10 4 -26 32 -24C26 2 4 20 -18 18Z','#7a4a28',2.6);line(g,[[-34,20],[24,-18]],2.8,'#f3dfb8');for(const q of[0,10,20])line(g,[[-10+q,8-q*.9],[-2+q,14-q*.9]],2,'#4f2d16')},
 trai(g){dot(g,0,2,15,INK);dot(g,0,2,12.4,'#ff8a3d');dot(g,-4,-2,3.6,'#ffd0a0');blob(g,'M0 -10Q9 -20 15 -13Q8 -6 0 -10Z','#4fae45',2)},
 day(g){for(const[r,y]of[[20,0]]){g.beginPath();g.ellipse(0,y,r,r*.82,0,0,7);g.lineWidth=12;g.strokeStyle=INK;g.stroke();g.lineWidth=7.5;g.strokeStyle='#dba85a';g.stroke();for(let i=0;i<12;i++){const a=i*.524;line(g,[[Math.cos(a)*(r-3),Math.sin(a)*(r-3)*.82],[Math.cos(a+.16)*(r+3),Math.sin(a+.16)*(r+3)*.82]],1.8,'#9a6a2c')}}line(g,[[14,12],[28,24]],9,INK);line(g,[[14,12],[28,24]],5.4,'#dba85a')},
 ngua(g){g.scale(.34,.34);g.translate(0,66);drawHorse(g,{w:0,run:0})}});

// ---------- Bản đồ của ải ----------
const TOP=520;
// dấu vết của bé: [hình, x, độ cao, câu nói]
const CLUE=[['dep',1440,0,`Dép rơm của bé ${TEN.tr.q} đây rồi!`],['mu',3130,0,'Mũ rơm của con! Đúng hướng rồi!'],['quay',5575,16,'Con quay gỗ anh gọt cho con đây mà!'],['yem',7860,180,'Cái yếm của con! Con ơi, cố lên!'],['lda',10930,520,'Lông đại bàng! Hang của nó ở ngay trên kia!']];
const LV2={n:`Ải 2: Đại bàng quắp bé ${TEN.tr.q}`,len:13000,deadT:'Ôi, cả hai đều mệt rồi!',
 land:[[-900,900,0,'r'],[900,985,44,'r'],[985,1700,0,'r'],[1805,2480,0,'r'],[2480,2570,52,'r'],[2570,2960,0,'r'],[2960,3060,48,'r'],[3060,3420,0,'r'],[3530,4560,0,'r'],[5690,6500,0,'n'],[6500,6900,60,'n'],[6900,7500,120,'n'],[7500,8200,180,'n'],[8200,8900,110,'n'],[9020,9800,60,'n'],[9800,10190,300,'n'],[10300,10700,300,'n'],[10700,11180,TOP,'n'],[11290,14200,TOP,'n']],
 deck:[[640,790,190,'canh'],[1180,1330,112,'canh'],[1390,1540,214,'canh'],[2030,2180,196,'canh'],[3080,3230,120,'canh'],[3270,3410,218,'canh'],[4540,4900,20,'cau'],[5085,5215,150,'canh'],[5525,5625,16,'da'],[10410,10540,410,'da'],[11900,12040,TOP+112,'da'],[12520,12660,TOP+112,'da']],
 // khúc gỗ trôi: [tâm, biên độ, rộng, cao, nhịp]
 log:[[5030,70,140,14,.016],[5330,90,140,14,.013]],
 vine:[[9800,60,300],[10700,300,TOP]],
 food:[['com',2380,0],['banh',3700,0],['com',5900,0],['com',7240,120],['banh',8740,110],['com',9960,300],['banh',11420,TOP]],
 chest:[[5150,150],[10475,410],[3340,218]],
 gate:[{a:1230,b:1690,n:3,w:[['qua',3]]},{a:1900,b:2470,n:1,w:[['lon',1],['qua',2]]},{a:3560,b:4200,n:2,w:[['lon',2],['qua',3]]},{a:8250,b:8880,n:3,w:[['qua',3],['lon',1]]}],
 foe:[['soc',715,190],['soc',2105,196],['lon',2760,0,2590,2940],['soc',3160,120],['qua',4300,210],['qua',5130,300],['soc',5150,150],['qua',6300,200],['lon',6720,60,6520,6880],['qua',7150,330],['lon',7300,120,6930,7480],['qua',8040,390],['lon',9400,60,9060,9760],['qua',9300,280],['qda',10030,570],['qda',10500,600],['qda',10900,790]],
 nar:[[4550,5700],[9744,9830],[10644,10760]],
 cp:[250,4420,11380],zone:['Khu 1: Băng qua rừng','Khu 2: Vượt suối, leo núi','Khu 3: Hang Đại Bàng'],arena:[11760,12800],horse:6170,ride:[5720,9690],
 btn(){if(NET?.adv)return['w','Gọi cả nhà','<b>Gọi</b>'];return['w','Đổi người: '+CREW[1-A.who].n,'<svg viewBox="0 0 32 32"><path d="M5 13h17l-5-6 4-3 9 11H5z"/><path d="M27 19H10l5 6-4 3L2 17h25z"/></svg><b>'+CREW[1-A.who].n+'</b>']},
 more(){return[...QB(),...A.wp.length>1?[['e','Đổi chiêu, đang dùng '+WPN[A.wpn].n.toLowerCase(),'<b>Đổi chiêu</b>']]:[]]}};
window.ADV.LVS[2]=LV2;LV2.ghost=b=>!['ket','quat'].includes(b.st)&&!(b.st==='rot'&&b.y<=TOP+4);

// ---------- Chiêu ----------
const SV=(d)=>`<svg viewBox="0 0 32 32">${d}</svg>`;
const W0=WPN.length;
WPN.push({n:'Ném đá 3 viên',dmg:5,mt:14,cd:30,v:15,r:14,i:WPN[0].i,fn(f){for(let i=0;i<3;i++)throwA(f,WPN[W0],i)}},
 {n:'Nón lá bay',dmg:8,mt:14,cd:44,v:12.5,i:SV('<path d="M2 21Q16 18 16 5Q16 18 30 21Q16 28 2 21Z"/>'),fn(f){G.proj.push({k:'non',own:f,x:f.x+f.face*40,y:GY-tot(f)-100*f.c.h,vx:f.face*12.5,vy:0,ax:-f.face*.34,rot:0,r:30,life:86,dmg:WPN[W0+1].dmg*(f.ww||1)});sfx('swing')}},
 {n:'Dây thừng',dmg:6,mt:16,cd:50,i:SV('<path d="M16 4a9 7 0 1 0 .1 0zM16 8a5 3.400 0 1 1-.1 0z" fill-rule="evenodd"/><path d="M20 17q6 4 2 7t4 5" fill="none" stroke-linecap="round"/>'),fn(f){ropeThrow(f)}});
const live=e=>!['di','nem'].includes(e.st)&&!e.gone;
// nhắm địch gần nhất phía trước, kể cả đang bay
function aim(f,r=480){const b=A.boss,L=A.foes.filter(live).map(e=>({e,x:e.x,y:e.y+e.box[1]*.5}));if(b&&bHit(b))L.push({b,x:b.x,y:b.y+b.box[1]*.5});
 return L.filter(q=>(q.x-f.x)*f.face>20&&Math.abs(q.x-f.x)<r&&Math.abs(q.y-tot(f)-90)<360).sort((a,b)=>rowD({x:a.x,z:(a.e||a.b).z},f)-rowD({x:b.x,z:(b.e||b.b).z},f))[0]}
function throwA(f,w,i){const x=f.x+f.face*(34-i*16),y=GY-tot(f)-(118-i*6)*f.c.h,G1=.26,L=aim(f);let vy=-2.6-i*1.1;if(L){const T=Math.max(2,Math.abs(L.x-x)/w.v);vy=Math.max(-13,Math.min(11,(GY-L.y-y)/T-G1*T/2))-(i?.5*i:0)}
 G.proj.push({k:'da',x,y,vx:f.face*(w.v-i*.9),vy,g:G1,rot:0,spin:.3*f.face,r:w.r,life:80,dmg:w.dmg*(f.ww||1)});if(!i)sfx('swing')}
function ropeThrow(f){const L=aim(f,400),x=L?L.x:f.x+f.face*330,y=L?L.y:tot(f)+80;A.rope={x,y,t:0,ok:!!L,e:L?.e,b:L?.b};sfx('day');if(!L)return;
 if(L.e)dmgFoe(L.e,WPN[W0+2].dmg*heroMul(f)*(f.ww||1),f.face,0,{rope:[f.x+f.face*78,tot(f)]});else dmgBoss(WPN[W0+2].dmg*heroMul(f)*(f.ww||1),f.face,L.x,L.y,1)}

// ---------- Vào ải ----------
const coop=()=>!!NET?.adv,guest=()=>coop()&&NET.role==='g',host=()=>!coop()||NET.role==='h';
function dressUp(f,w){const c=CREW[w];f.c={...c};f.nm=c.n;f.jv=c.jv;f.gm=f.gd=f.gs=f.ww=1;f.rg=0;f.up=P.up;window.HT?.wear(f,w);f.pose=f.pose||POSE.idle}
function wpnOf(){A.wpn=A.wp[A.ws%A.wp.length]==='day'?W0+2:A.who===1?W0+1:W0}
LV2.start=(z,keep)=>{const o=keep?window.ADV.A:null,L=LV2,f=advFighter(),me=coop()?NET.me:0;
 A={zm:deep()?1:0,L,n:2,z,t:0,wt:0,phase:'play',pt:0,foes:[],shot:[],bits:[],lock:null,boss:null,talk:null,cam:0,tip:'',tipT:0,seen:o?o.seen:{},lost:o?o.lost:0,down:o?o.down:0,time:o?o.time:0,xu:o?o.xu:0,fields:[],num:0,
  food:L.food.map(([k,x,b])=>({k,x,b})),chest:o?o.chest:L.chest.map(([x,b])=>({x,b,o:0})),clue:o?o.clue:CLUE.map(([k,x,b,s])=>({k,x,b,s,got:0})),
  gs:L.gate.map(q=>q.b<L.cp[z]?2:0),who:coop()?NET.w?.[me]??me:o?o.who:0,ws:o?o.ws:0,wp:window.HT?.moves()||['da'],tr:[],id:1,mv:[],pup:[],horse:window.HT?.has('ngua')?1:0};
 X.setA(A);
 const d={i:0,c:{h:1,id:'x'},side:1,x:1e4,y:0,b:0,hp:100,st:'idle',in:newIn(),face:-1,inv:0,mt:0,nm:'',dead:0};
 G={adv:A,f:[f,d],stage:0,D:DIFF[1],round:1,proj:[],pop:[],dust:[],shake:0,stop:0,slow:0,phase:'fight',pt:0,time:3600,cam:null};
 f.zm=A.zm;f.slot0=me;f.z=A.zm&&coop()?[-8,-44,26,-26][me]:0;dressUp(f,A.who);f.x=L.cp[z]-(coop()?me*46:0);f.b=landAt(f.x);f.safe=f.x;f.mt=50;f.gh=100;A.cam=f.x+120;
 if(!coop()){const w=1-A.who,q=advFighter();dressUp(q,w);A.mate={f:q,hp:100,mt:40};q.z=A.zm?26:0;q.x=f.x-70;q.b=f.b}
 wpnOf();A.food=A.food.filter(q=>q.x>f.x-100);
 if(host())for(const[k,x,y,a,b]of L.foe)if(x>L.cp[z]+60)A.foes.push(mk(k,x,y,a?[a,b]:[x-420,x+420]));
 A.boss={x:12330,y:TOP+250,vx:0,vy:0,hp:BHP(),max:BHP(),gh:BHP(),st:'dau',t:0,face:-1,flash:0,n:0,fly:0,box:[110,150],roar:0};
 if(coop())window.HT.netBegin?.(A);
 ZOOM.v=1;VIEW.reset();say1(L.zone[z]);X.advHud(1)};
const BHP=()=>Math.round((window.BH||560)*(coop()?1+.55*(NET.n2-1):1));

// ---------- Đổi người ----------
LV2.sw=f=>{if(coop()){if(!(A.callT>A.t)){A.callT=A.t+90;A.say={t:0,s:'Cả nhà ơi, lại đây!'};sfx('me')}return}
 const m=A.mate;if(A.swT>A.t||!['idle','block'].includes(f.st))return;if(m.hp<=0){tip(CREW[1-A.who].n+' đang mệt. Tới lá cờ tiếp theo là khoẻ lại.');return}swap(f)};
function swap(f){const m=A.mate,hp=f.hp,mt=f.mt;A.swT=A.t+36;f.hp=m.hp;f.gh=m.hp;f.mt=m.mt;m.hp=hp;m.mt=mt;A.who=1-A.who;dressUp(f,A.who);dressUp(m.f,1-A.who);set(f,'idle');f.inv=Math.max(f.inv,40);A.seen.doi=1;
 wpnOf();X.sick();puff(f.x,GY-tot(f)-90,8,'star');sfx('pick');pop(f.nm+' ra trận!',f.x,GY-tot(f)-210*f.c.h,'#ffe36e');X.advHud(1)}
// gục: đi một mình thì người kia vào thay, đi chung thì nằm chờ bạn tới đỡ dậy
LV2.out=f=>{if(coop()){if(!f.dn2){f.dn2=1;A.down++;A.rev=0;tip('Hết máu rồi! Bạn đứng cạnh một lúc là đỡ dậy được.',5000)}return 1}
 if(A.mate.hp>0){if(!f.dn2){f.dn2=A.t;A.down++}return 1}return 0};

// ---------- Đánh trúng ----------
const KH={qua:8,qda:9,soc:7,lon:24},BX={qua:[28,38],qda:[30,40],soc:[30,52],lon:[50,64]};
const mk=(k,x,y,r)=>({id:A.id++,k,x,y,r,x0:x,y0:y,vx:0,vy:0,hp:KH[k],t:Math.random()*60|0,st:k==='lon'?'canh':k==='soc'?'ngoi':'bay',face:-1,cd:50+Math.random()*70|0,flash:0,walk:0,box:BX[k],fix:k==='soc',z:k==='soc'?0:rndZ(A.id,x)});
LV2.hurtFoe=(e,n,dir,big)=>dmgFoe(e,n,dir,big);LV2.hurtBoss=(n,dir,x,y)=>dmgBoss(n,dir,x,y);
function dmgFoe(e,n,dir,big,o){if(!live(e))return 0;e.flash=6;G.stop=big?5:3;puff(e.x,GY-e.y-e.box[1]*.6,big?8:4,'star');sfx(big?'big':'hit');if(guest()){HT.ev(['f',e.id,n,dir,big?1:0,o?.rope||0]);return 1}
 e.hp-=n;if(e.hp<=0){e.st='di';e.t=0;e.vx=dir*7;e.vy=7;e.face=dir;if(e.k!=='lon'&&e.k!=='soc')for(let i=0;i<5;i++)bit(e.x,e.y+16,'long');sfx(e.k==='lon'?'ut':e.k==='soc'?'squeak':'qua')}
 else if(o?.rope){e.st='troi';e.t=0;e.to=o.rope}
 else if(e.st!=='troi'||big){e.vx=dir*(big?8:4.5);e.vy=e.k[0]==='q'?2:3;if(e.st!=='lao'||big){e.st='dau';e.t=0}}return 1}
// trùm đánh được lúc nào
const bHit=b=>!['dau','day','thua','lay','bay2','het'].includes(b.st);
function dmgBoss(n,dir,x,y,rope){const b=A.boss;if(!b||!bHit(b))return 0;const big=n>6;b.flash=5;G.stop=big?5:3;puff(x??b.x,GY-(y??b.y+80),big?9:5,'star');sfx(big?'big':'hit');if(!calm&&big)G.shake=6;
 if(guest()){HT.ev(['b',n,dir,rope?1:0]);return 1}
 b.hp=Math.max(0,b.hp-n);if(b.st==='ket'||b.st==='rot'&&b.y<=TOP){b.tk=(b.tk||0)+n;if(b.tk>58*(coop()?NET.n2*.8:1)&&b.hp>0){b.tk=0;b.land=0;b.st='len';b.t=0;sfx('dai');if(!coop()&&Math.abs(G.f[0].x-b.x)<170){G.f[0].vx=-dir*9}return 1}}if(b.hp<=0){b.st='thua';b.t=0;b.vx=b.vy=0;A.shot=[];for(const e of A.foes)if(live(e))dmgFoe(e,99,1);sfx('ko');G.shake=calm?0:12;G.slow=calm?0:36;return 1}
 if(b.y>TOP+60&&['bay','ngam','long'].includes(b.st)&&!(b.fw>A.t)){b.fw=A.t+24;b.fly+=rope?3:1;if(b.fly>=3){b.fly=0;b.tk=0;b.fw=A.t+420;b.st='rot';b.t=0;b.vy=-1;sfx('dai');if(!A.seen.rot){A.seen.rot=1;tip('Đại bàng rơi xuống rồi! Chạy tới đánh ngay!')}}}return 1}
// trúng người chơi: của máy này thì tính luôn, của bạn thì báo sang máy bạn
function hit1(h,n,dir,kd,hi){if(h===G.f[0])return f0hit(n,dir,kd,hi);if(h.hp<=0||h.iv>0)return 0;h.iv=34;HT.ev(['u',h.slot,n,dir,kd||0,hi||0]);return 1}
const f0hit=(n,dir,kd,hi)=>G.f[0].cap||G.f[0].inv>0?0:hurtHero(n*(G.f[0].horse?.8:1)*(ADV.A&&ADV.A.boss&&ADV.A.boss.st!=='dau'?window.BD||1.9:1),dir,kd,hi);
const all=()=>[G.f[0],...A.pup.filter(p=>p.on)],alive=()=>all().filter(h=>h.hp>0);
const near=(x)=>{let m=null,d=1e9;for(const h of alive()){const q=Math.abs(h.x-x)+(A.zm&&A.ez!=null?Math.abs((h.z||0)-A.ez)*1.5:0);if(q<d){d=q;m=h}}return m||G.f[0]};
const inBox=(h,x,w,y0,y1)=>!rowOff(h)&&Math.abs(h.x-x)<w&&tot(h)<y1&&tot(h)+150*h.c.h>y0;

// ---------- Địch ----------
// bước theo hàng người gần nhất; đã lấy đà thì giữ nguyên hàng, nên bước sang bên là né được
function foeZ(e){if(!A.zm)return foe(e);return inZ(e.z,e.k==='lon'?40:34,()=>{const z=e.z||0,t=near(e.x),T=t.z||0,n=A.shot.length,ad=Math.abs(t.x-e.x),r=foe(e);let v=0;
 if(e.st==='troi')v=4;else if(e.k==='qua')v=e.st==='bay'?ad<460?1.5:0:e.st==='ngam'&&e.t<24?3.4:0;else if(e.k==='qda')v=e.st==='bay'?.8:0;else if(e.k==='lon')v=(e.st==='canh'||e.st==='gu'&&e.t<27)&&ad<460?1.9:0;
 if(v)e.z=go1(z,T,v);if(e.k!=='soc'||e.st==='troi')e.z=clz(e.z,e.x);else if(e.st!=='dau')e.z=go1(e.z,0,4);
 for(const s of A.shot.slice(n)){s.z=e.z;if(s.k==='hat'){s.tz=T;s.vz=Math.max(.6,Math.abs(T-e.z)/32)}}return r})}
function bossZ(b){if(!A.zm)return boss(b);b.z||=0;inZ(b.z,b.st==='bo'?56:44,()=>{const n=A.shot.length,t=near(b.x),T=t.z||0,s=b.st;boss(b);
 if(s==='ngam'){if(b.t<(b.hp<b.max*.5?24:36))b.z=go1(b.z,T,3)}else if(s==='cap'){if(b.t<38)b.z=go1(b.z,T,2.4)}else if(s==='bay'||s==='len')b.z=go1(b.z,T,.9);else if(s==='quat'&&b.t<40||['day','thua','lay','bay2','goi','long'].includes(s))b.z=go1(b.z,0,1.6);
 b.z=clz(b.z,b.x);for(const q of A.shot.slice(n))if(q.k==='lan'){q.z=clz(T,q.x);A.shot.push({...q,x:q.x-b.face*40,z:q.z>-8?q.z-62:q.z+62})}else{q.z=clz(hz(q.x,b.n)*92-54,q.x);A.shot.push({...q,x:q.x+66,z:clz(-16-q.z,q.x)})}})}
const shotZ=s=>{if(!A.zm)return shot(s);if(s.tz!=null)s.z=go1(s.z,s.tz,s.vz);return inZ(s.z,s.k==='lan'?40:34,()=>shot(s))};
function foe(e){e.t++;if(e.flash>0)e.flash--;if(e.cd>0)e.cd--;const f=near(e.x),dx=f.x-e.x,ad=Math.abs(dx),Y=tot(f),[a,b]=e.r,ok=A.phase==='play'&&f.hp>0,q=e.k[0]==='q',g=q?0:Math.max(0,floorUnder(e.x,e.y+6));
 const touch=(n,kd,hi)=>{let r=0;if(ok)for(const h of alive())if(inBox(h,e.x,e.box[0]+16,e.y,e.y+e.box[1]))r=hit1(h,n,Math.sign(h.x-e.x)||1,kd,hi)||r;return r};
 if(e.st==='di'){e.x+=e.vx;e.y+=e.vy;e.vy-=q?-.25:.5;if(!q&&e.y<g){e.y=g;e.vy=3.6}return e.t<80}
 if(e.st==='troi'){const s=ss(e.t/16);if(e.t<=16){e.x=lerp(e.x,e.to[0],s);e.y=lerp(e.y,Math.max(e.to[1],q?0:g),s)}else if(e.y>g&&e.t<76)e.y=Math.max(q?Math.max(0,landAt(e.x)):g,e.y-6);if(e.t>84){e.st=q?'bay':e.k==='soc'?'ngoi':'tho';e.t=0;e.cd=60;if(e.k==='soc'){e.x=e.x0;e.y=e.y0}}return true}
 if(e.st==='dau'){e.x+=e.vx;e.vx*=.86;if(!q){e.y+=e.vy;e.vy-=.6;if(e.y<=g){e.y=g;e.vy=0}}if(e.t>(e.k==='lon'?20:16)){e.st=q?'bay':e.k==='lon'?'tho':'ngoi';e.t=0;e.cd=Math.max(e.cd,40);if(e.k==='soc'){e.x=e.x0;e.y=e.y0}}if(e.k!=='soc')e.x=Math.max(a,Math.min(b,e.x));return true}
 if(ad>820&&!e.wv)return true;
 if(e.k==='qua'){
  if(e.st==='bay'){const tx=f.x-Math.sign(dx)*(140+hz(e.id)*90),ty=Math.max(0,Y)+190+hz(e.id,2)*40,d=Math.hypot(tx-e.x,ty-e.y)||1,v=Math.min(4.4,d*.07);e.x+=(tx-e.x)/d*v;e.y+=(ty-e.y)/d*v+Math.sin(e.t*.2)*.9;e.face=Math.sign(dx)||1;if(ok&&e.cd<=0&&ad<280&&e.t>40&&A.foes.filter(o=>['ngam','bo'].includes(o.st)).length<2){e.st='ngam';e.t=0;sfx('qua')}}
  else if(e.st==='ngam'){e.face=Math.sign(dx)||1;e.y=lerp(e.y,Math.max(0,Y)+220,.08);if(e.t>36){e.st='bo';e.t=0;e.vx=Math.max(-8,Math.min(8,dx/26));e.ya=e.y;e.yb=Y+70}}
  else if(e.st==='bo'){e.x+=e.vx;const u=e.t/26;e.y=u<1?lerp(e.ya,e.yb,Math.sin(u*1.571)):e.y+(e.t<62?0:5);if(e.t===27)e.vx*=.3;if(e.t<32)touch(5,0,1);if(e.t>72){e.st='bay';e.t=0;e.cd=110}}}
 else if(e.k==='qda'){// quạ quắp đá, bay ngang qua đầu rồi thả
  const v=3.1;if(e.st==='bay'){e.face=Math.sign(e.dir||=(Math.sign(dx)||1));e.x+=e.dir*v;e.y=lerp(e.y,Math.max(0,landAt(f.x)>0?landAt(f.x):Y)+265,.03)+Math.sin(e.t*.15);if(e.x<a-60)e.dir=1;if(e.x>b+60)e.dir=-1;if(ok&&e.cd<=0&&Math.abs(dx-e.dir*30)<16&&ad<60){e.cd=150;A.shot.push({k:'da',x:e.x,y:e.y-16,vx:e.dir*.8,vy:-1,g:.4,r:18,hi:1,dmg:8,t:0});sfx('qua')}}}
 else if(e.k==='soc'){e.face=Math.sign(dx)||1;if(e.st==='ngoi'){if(ok&&e.cd<=0&&ad<460&&Math.abs(Y-e.y)<330){e.st='ngam';e.t=0;sfx('squeak')}}
  else if(e.st==='ngam'&&e.t>34){e.st='nem2';e.t=0;const T=34,x=e.x+e.face*20,y=e.y+46,G1=.34;A.shot.push({k:'hat',x,y,vx:(f.x+f.vx*12-x)/T,vy:(Y+130-y)/T+G1*T/2,g:G1,r:12,hi:1,dmg:6,t:0});sfx('swing')}else if(e.st==='nem2'&&e.t>20){e.st='ngoi';e.t=0;e.cd=100}}
 else{
  if(e.st==='canh'){if(e.t%170<80){e.face=(e.t/170|0)%2?1:-1;e.x+=e.face*1.1;e.walk+=.16}e.x=Math.max(a+20,Math.min(b-20,e.x));if(ok&&ad<400&&Math.abs(Y-e.y)<150&&f.x>a-150&&f.x<b+150){e.st='gu';e.t=0;sfx('ut')}}
  else if(e.st==='gu'){e.face=Math.sign(dx)||1;if(e.t%8===0)puff(e.x-e.face*30,GY-e.y-4,2,'#d9b98a');if(e.t>40){e.st='lao';e.t=0;e.vx=e.face*8}}
  else if(e.st==='lao'){e.x+=e.vx;e.walk+=.6;if(e.t%8===0)puff(e.x-e.face*40,GY-e.y-4,2,'#e9d3a8');const r=touch(9,1,0);if(e.t>58||e.x<a+16||e.x>b-16||r){e.st='tho';e.t=0;e.x=Math.max(a+16,Math.min(b-16,e.x))}}
  else if(e.st==='tho'&&e.t>64){e.st='canh';e.t=0}e.y=g}
 return true}
// vật bay, vật lăn
function shot(s){s.t++;if(s.k==='lan'){s.vy-=.7;s.x+=s.vx;s.y+=s.vy;s.r2=(s.r2||0)+s.vx*.03;const g=landAt(s.x)+s.r;if(s.y<g&&g>0&&s.y>g-80){s.y=g;if(s.vy<-4)sfx('lan');s.vy=s.vy<-4?-s.vy*.3:0}if(s.y<-120)return false;
   for(const h of alive())if(inBox(h,s.x,s.r+14,s.y-s.r,s.y+s.r*.7)&&hit1(h,s.dmg,Math.sign(s.vx),1,0)){rockBreak(s);return false}return s.t<(s.boss?170:420)}
 s.vy-=s.g||0;s.x+=s.vx;s.y+=s.vy;for(const h of alive())if(inBox(h,s.x,s.r+22,s.y-s.r,s.y+s.r)&&hit1(h,s.dmg,Math.sign(s.vx)||1,0,1)){return false}
 const g=landAt(s.x);if(s.y<g+4&&g>0&&s.y>g-70){if(s.k==='da'){puff(s.x,GY-g-6,5,'#cfc6d8');sfx('lan')}return false}return s.t<240&&s.y>-60}
const rockBreak=s=>{puff(s.x,GY-s.y,9,'#b9a99a');sfx('big')};
// đá lăn trên đường đèo: báo trước rồi mới lăn
function roller(f){const a=near(A.camX||f.x);const on=alive().some(h=>h.x>6560&&h.x<9500)&&!A.lock;if(!on){A.rk=90;return}if(--A.rk>0){if(A.rk===40)A.warn=A.t+40;return}A.rk=170+hz(A.t)*90|0;const x=Math.min(9760,Math.max(...alive().filter(h=>h.x<9600).map(h=>h.x))+640);A.shot.push({k:'lan',x,y:landAt(x)+190,vx:-5.2,vy:0,r:30,dmg:9,t:0,z:a.z||0});sfx('lan');if(!A.seen.lan){A.seen.lan=1;tip(A.zm?'Đá lăn xuống kìa! Bước sang bên hoặc nhảy để tránh.':'Đá lăn xuống kìa! Bấm Nhảy để tránh, hoặc vuốt xuống để đỡ.')}}
// cá chép nhảy lên khỏi suối
const CA=[[4960,0],[5260,70],[5480,130],[4760,190]];
function fish(f){for(const[x,o]of CA){const t=(A.wt+o)%230,u=(t-60)/56;if(u<0||u>1)continue;const y=-40+Math.sin(u*3.14)*190;if(t===60&&Math.abs(f.x-x)<500)sfx('splash');const h=G.f[0];if(h.hp>0&&A.phase==='play'&&inBox(h,x,34,y-18,y+18))f0hit(6,Math.sign(h.x-x)||1,0,0)}}

// ---------- Trùm: Đại Bàng Núi ----------
function boss(b){b.t++;if(b.flash>0)b.flash--;b.gh=b.gh>b.hp?Math.max(b.hp,b.gh-.7):b.hp;const[a,z]=LV2.arena,f=near(b.x),dx=f.x-b.x,mad=b.hp<b.max*.5,to=s=>{b.st=s;b.t=0},F=TOP,face=()=>b.face=Math.sign(dx)||1,cl=x=>Math.max(a+110,Math.min(z-110,x));
 switch(b.st){
 case'dau':case'day':break;
 case'len':face();b.y=lerp(b.y,F+230,.07);b.x=cl(b.x+(b.x>(a+z)/2?-2:2));if(b.t>40)to('bay');break;
 case'bay':{face();const tx=cl(f.x-Math.sign(dx||1)*210);b.x+=Math.max(-4,Math.min(4,(tx-b.x)*.04));b.y=lerp(b.y,F+225+Math.sin(b.t*.08)*16,.1);if(!A.seen.cao&&b.t>20){A.seen.cao=1;tip('Nó bay cao thì bấm Chiêu. Trúng ba lần là nó rơi xuống.',5000)}
  if(b.t>(mad?34:56)){if(mad&&!b.roar){b.roar=1;to('goi');break}const p=['ngam','quat','long','cap'][b.n++%4];b.dbl=0;to(p)}break}
 case'goi':if(b.t===12){sfx('dai');say1('GRÉÉÉ!');if(!calm)G.shake=12;for(const s of[-1,1])A.foes.push(Object.assign(mk('qua',cl(f.x+s*330),F+300,[a+20,z-20]),{wv:1,cd:50}))}if(b.t>50)to('bay');break;
 // bổ nhào: bóng đen dưới đất là chỗ nó sắp lao xuống
 case'ngam':face();b.y=lerp(b.y,F+300,.1);if(b.t<(mad?26:38))b.tx=cl(f.x);if(b.t===4)sfx('dai');if(!A.seen.bo2){A.seen.bo2=1;tip('Nó sắp bổ nhào! Chạy khỏi bóng đen, hoặc vuốt lên để che đầu.')}if(b.t>(mad?36:52)){to('bo');b.sx=b.x;b.sy=b.y}break;
 case'bo':{const u=Math.min(1,b.t/15);b.x=lerp(b.sx,b.tx,u);b.y=lerp(b.sy,F,u*u);b.face=Math.sign(b.tx-b.sx)||b.face;if(b.t>=15){sfx('big');if(!calm)G.shake=12;puff(b.x,GY-F-6,12,'#e9d3a8');for(const h of alive())if(!rowOff(h)&&Math.abs(h.x-b.x)<96&&tot(h)<F+90)hit1(h,16,Math.sign(h.x-b.x)||1,1,1);if(mad&&!b.dbl){b.dbl=1;to('len2')}else{b.tk=0;to('ket')}}break}
 case'len2':b.y=lerp(b.y,F+290,.16);if(b.t>20){to('ngam');b.t=mad?10:0}break;
 case'ket':if(b.t>(mad?84:110))to('len');break; // mỏ cắm xuống đất, đánh thoải mái
 // quạt cánh: xuống một đầu sân, gió đẩy lùi và đá lăn tới
 case'quat':{if(b.t===1)b.tx=f.x>(a+z)/2?a+130:z-130;if(b.t<40){b.x=lerp(b.x,b.tx,.1);b.y=lerp(b.y,F,.1);b.face=b.tx<(a+z)/2?1:-1}else{b.y=F;if(b.t%24===0)sfx('gio');if(G.f[0].hp>0&&!G.f[0].cap)wind(b.face);if([56,92,mad?124:0].includes(b.t)){A.shot.push({k:'lan',boss:1,x:b.x+b.face*120,y:F+40,vx:b.face*6.4,vy:0,r:26,dmg:9,t:0});sfx('lan');if(!A.seen.gio){A.seen.gio=1;tip('Gió cuốn đá tới! Nhảy qua, vuốt xuống để đỡ, hoặc đứng lên mỏm đá.')}}}if(b.t>(mad?160:135))to('len');break}
 // mưa lông: rơi từ trên cao, che đầu hoặc đứng vào khe
 case'long':{b.y=lerp(b.y,F+270,.08);b.x=lerp(b.x,(a+z)/2,.05);b.face=Math.sign(dx)||1;if(b.t===24){sfx('dai');if(!A.seen.mua){A.seen.mua=1;tip('Mưa lông! Vuốt lên để che đầu.')}}if(b.t>=40&&b.t<(mad?130:100)&&b.t%30===10){const o=hz(b.t+b.n)*120;for(let x=a+40+o;x<z-20;x+=132)A.shot.push({k:'long',x,y:F+430+hz(x)*40,vx:0,vy:-5.4,g:.06,r:14,hi:1,dmg:6,t:0});sfx('gio')}if(b.t>(mad?165:140))to('bay');break}
 // quắp người: lướt ngang sát đất
 case'cap':{if(b.t===1){b.d=f.x>(a+z)/2?1:-1;b.sx=b.d>0?a+70:z-70;sfx('dai');if(!A.seen.cap){A.seen.cap=1;tip('Nó sắp lướt qua quắp người! Nhảy lên cao để tránh.')}}if(b.t<44){b.x=lerp(b.x,b.sx,.11);b.y=lerp(b.y,F+96,.11);b.face=b.d}else if(!b.got){b.x+=b.d*10.5;b.y=lerp(b.y,F+52,.2);for(const h of alive())if(!b.got&&inBox(h,b.x+b.d*20,62,b.y-26,b.y+64)&&A.phase==='play'){const me=h===G.f[0];if(me&&(h.inv>0||h.buy||h.cap))continue;b.got=me?-1:h.slot;b.t=100;if(me)grabMe();else HT.ev(['c',h.slot])}if(b.d>0?b.x>z-60:b.x<a+60)to('len')}
  else{b.y=lerp(b.y,F+250,.06);b.x=cl(b.x+b.d*1.5);if(b.x>=z-111||b.x<=a+111)b.d*=-1;b.face=b.d;if(b.t>190){b.got=0;to('len')}}if(b.st!=='cap')b.got=0;break}
 case'rot':b.vy-=.7;b.y+=b.vy;if(b.y<=F){if(b.y<F&&!b.land){b.land=1;sfx('big');if(!calm)G.shake=9;puff(b.x,GY-F-4,10,'#e9d3a8')}b.y=F;b.vy=0}if(b.t>(mad?110:135)){b.land=0;to('len')}break;
 case'thua':b.y=Math.max(F,b.y-7);if(b.t===60)talk('thua');break;
 case'lay':break;
 case'bay2':b.y+=3.4;b.x+=5;b.face=1;if(b.t%18===0)sfx('gio');if(b.t===70)talk('gap');if(b.t>140)b.st='het';break}
 // bé vai q ném quả xuống khi bố mẹ yếu
 if(!['dau','day','thua','lay','bay2','het'].includes(b.st)&&alive().some(h=>h.hp<38)&&A.t>(A.qT||0)){A.qT=A.t+760;A.food.push({k:'trai',x:12330+(hz(A.t)-.5)*260,b:F,fl:260});A.say2={t:0,s:hz(A.t,2)>.5?'Mẹ ăn đi!':'Bố ơi cố lên!'};sfx('me')}}
const wind=d=>{const f=G.f[0];if(f.y<=0&&f.b>TOP)return;if(f.st!=='block')f.x-=-d*1.7};
function grabMe(){const f=G.f[0];f.cap=1;f.capT=0;f.capN=0;f.in.p=f.in.k=0;set(f,'hurt');f.stun=200;f.horse=0;sfx('hit');tip('Bị quắp rồi! Bấm Đấm thật nhanh để thoát!')}
function held(f){const b=A.boss,n=f.in;if(A.zm)f.z=go1(f.z||0,b.z||0,4);f.capT++;f.t++;if(f.flash>0)f.flash--;if(n.p>7||n.k>7){n.p=n.k=0;f.capN++;sfx('hit');if(b)b.flash=3}for(const k of['u','p','k','s','g','w','v'])if(n[k]>0)n[k]--;
 f.x=b.x+b.face*6;const Y=Math.max(TOP,b.y-150*f.c.h);f.b=TOP;f.y=Math.max(.1,Y-TOP);f.vx=f.vy=0;const free=f.capN>=6;if(free||f.capT>92||!['cap','thua','rot'].includes(b.st)){f.cap=0;set(f,'idle');f.inv=free?50:0;if(free){dmgBoss(10,b.face,b.x,b.y+40);pop('Thoát rồi!',f.x,GY-Y-200,'#9dff8a')}else{hurtHero(12*(window.BD||1.9),b.face,1,0);f.inv=60}}}

// ---------- Hội thoại: mỗi câu [ai nói, lời] ; d đại bàng, k vai k, t vai t, q bé vai q ----------
const TALK={day:[['d','Bé này xinh quá, ta nuôi làm chim con!'],['k','Con tôi mà là chim à? Trả đây!'],['t','Động vào con tôi là tôi đánh đấy!']],
 thua:[['d','Ui da... Ta xin lỗi. Ta tưởng nó là chim non lạc mẹ.'],['k','Nó có bố có mẹ đàng hoàng nhé!'],['d','Vậy ta trả bé. Chào bé con, lần sau ta sang chơi!']],
 gap:[['q','Mẹ ơi! Con chơi trốn tìm, mẹ tìm được con rồi!'],['t','Ôi con tôi! Về nhà thôi con!']]};
const TEND={day(){const b=A.boss;A.phase='play';b.st='len';b.t=0;say1('Đại Bàng Núi');sfx('dai');X.advHud(1)},thua(){A.phase='play';A.boss.st='bay2';A.boss.t=0},gap(){A.phase='win';A.pt=0;sfx('win');say1(`Cứu được bé ${TEN.tr.q} rồi!`)}};
function talk(k){A.phase='talk';A.talk={k,i:0,t:0,l:TALK[k]}}

// ---------- Ngựa ----------
function horse(f){const L=LV2;if(f.horse){if(f.x>L.ride[1]||f.x<L.ride[0]||f.hp<=0){f.horse=0;A.hx=Math.max(L.ride[0]+30,Math.min(L.ride[1]-30,f.x));if(f.x>L.ride[1])tip('Vách đá dựng đứng, ngựa không leo được. Xuống đi bộ thôi!')}
   else{if(f.y<=0&&Math.abs(f.vx)>2&&A.t%14===0)sfx('clac');if(Math.abs(f.vx)>5)for(const e of A.foes)if(live(e)&&!(e.rm>A.t)&&!(A.zm&&Math.abs((e.z||0)-(f.z||0))>44)&&Math.abs(e.x-f.x-f.face*50)<50&&e.y<tot(f)+110&&e.y+e.box[1]>tot(f)){e.rm=A.t+40;dmgFoe(e,10,f.face,1)}}return}
  if(A.horse&&f.hp>0&&f.y<=0&&f.x>L.ride[0]+20&&f.x<L.ride[1]-20&&Math.abs(f.x-(A.hx??L.horse))<44&&f.st==='idle'&&!(A.hT>A.t)){f.horse=1;sfx('ngua');A.hx=null;if(!A.seen.ngua){A.seen.ngua=1;tip('Lên ngựa! Ngựa chạy nhanh, húc văng thú dữ và không bị ngã.')}}
  if(!A.horse&&!A.ask&&f.x>L.horse-70&&f.x<L.horse+140&&f.y<=0&&A.phase==='play'){A.ask=1;f.in=newIn();f.vx=0;window.HT?.sellHorse(()=>{A.horse=1;A.hx=null})}}

// ---------- Người đi cùng ----------
// Đi thì bước đúng vào vết chân người đi trước nên không bao giờ kẹt. Có địch ở gần thì tự lao vào đánh, sức yếu: chừng một phần năm người chơi.
function aimMate(q,f){const Y=q.yy??0,b=A.boss;let m=null,d=1e9;for(const e of A.foes)if(live(e)&&Math.abs(e.x-f.x)<330){const gr=e.k[0]!=='q'&&Math.abs(e.y-Y)<46,w=Math.abs(e.x-q.x)+(gr?0:160);if(w<d&&(gr?w<300:Math.abs(e.x-q.x)<330&&Math.abs(e.y-Y)<340)){d=w;m={e,gr,x:e.x,y:e.y+e.box[1]*.5,w:e.box[0]}}}
 if(!m&&b&&bHit(b)&&b.y<=TOP+30&&['ket','rot'].includes(b.st)&&Math.abs(Y-TOP)<30)m={b,gr:1,x:b.x,y:b.y+70,w:b.box[0]*.72};return m}
// đứng lệch hàng với mình cho khỏi che nhau, tới lúc đánh thì bước vào hàng của địch
function mateZ(m,f,on){if(!A.zm)return;const q=m.f,T=on&&m.tz!=null?m.tz:f.z+(f.z>-8?-34:34);q.z=clz(go1(q.z||0,T,2.4),q.x)}
const rowNo=(a,b,w=34)=>A.zm&&Math.abs((a.z||0)-(b.z||0))>w;
function weak(t,n,dir){const s=G.stop,k=G.shake;if(t.b)dmgBoss(n,dir,t.x,t.y);else dmgFoe(t.e,n,dir);G.stop=s;G.shake=k}
function mateFight(m,f){const q=m.f,Y=q.yy??0;if(m.cd>0)m.cd--;if(m.hp<=0||A.phase!=='play'||f.horse||f.leo)return 0;
 if(q.st==='hurt'){const x=q.x-q.face*3;if(q.t<8&&X.okAt(x,Y))q.x=x;if(q.t>20)set(q,'idle');return 1}
 for(const e of A.foes)if(live(e)&&e.k[0]!=='q'&&e.st!=='troi'&&Math.abs(e.y-Y)<60&&!rowNo(e,q,28)&&Math.abs(e.x-q.x)<e.box[0]*.72+18){const k=Math.sign(q.x-e.x)||1,x=q.x+k*6;if(X.okAt(x,Y))q.x=x;if(e.st==='lao'){q.face=-k;set(q,'hurt');m.hp=Math.max(5,m.hp-3);sfx('hit');return 1}}
 if(A.zm){const t=aimMate(q,f);m.tz=t?(t.b||t.e).z||0:null}const same=()=>m.tz==null||!rowNo(q,{z:m.tz},40);
 if(q.st==='atk'){const M=MV[q.mv],t=aimMate(q,f);if(q.t===M.s+2&&t&&t.gr&&same()&&Math.abs(t.x-q.x)<t.w+78)weak(t,q.mv[0]==='k'?3:2.2,q.face);if(q.t>M.s+M.a+M.r)set(q,'idle');return 1}
 if(q.st==='nemda'){if(q.t===9){const x=q.x+q.face*34,y=GY-Y-118*q.c.h,t=aimMate(q,f);let vy=-2.6;if(t){const T=Math.max(2,Math.abs(t.x-x)/12);vy=Math.max(-12,Math.min(9,(GY-t.y-y)/T-.13*T))}G.proj.push({k:'da',x,y,vx:q.face*12,vy,g:.26,rot:0,spin:.3*q.face,r:11,life:60,dmg:2.2,yeu:1,...(A.zm?{z:q.z||0,tz:m.tz??q.z??0}:0)})}if(q.t>20)set(q,'idle');return 1}
 if(Math.abs(q.x-f.x)>400||Math.abs(Y-tot(f))>140||Math.abs(floorUnder(q.x,Y+4)-Y)>6||landAt(q.x)<-50&&!LV2.deck.some(d=>d[2]===Y&&q.x>d[0]&&q.x<d[1]))return 0;
 const t=aimMate(q,f);if(!t)return 0;const d=t.x-q.x,s=Math.sign(d)||1,R=t.w+50;q.face=s;
 const gp=q.x-f.x;if(Math.abs(gp)<46&&Math.abs(Y-tot(f))<60){const x=q.x+(Math.sign(gp)||-f.face)*4;if(X.okAt(x,Y)){q.x=x;q.yy=Math.max(0,floorUnder(x,Y+4))}}
 if(!t.gr){if(!(m.cd>0)){m.cd=130+hz(A.t)*60|0;set(q,'nemda');return 1}return Math.abs(d)<260?1:0}
 const go=Math.abs(d)>R+14?s*3.6:Math.abs(d)<R-10?-s*2.4:0,x=q.x+go,stop=go&&(Math.abs(x-f.x)<44&&Math.abs(x-f.x)<Math.abs(q.x-f.x)||!X.okAt(x,Y)||A.lock&&(x<A.lock[0]+30||x>A.lock[1]-30));if(go&&!stop){q.x=x;q.yy=Math.max(0,floorUnder(x,Y+4))}
 if(Math.abs(d)<R+20&&same()&&!(m.cd>0)){m.cd=52+hz(A.t,2)*34|0;set(q,'atk',['p1','k1','p2'][m.n=((m.n||0)+1)%3]);sfx('swing')}return 1}
function follow(f){const m=A.mate;if(!m)return;const q=m.f,T=A.tr,l=T.at(-1),Y=tot(f),mv=!l||Math.hypot(l[0]-f.x,l[1]-Y)>3;if(mv)T.push([f.x,Y]);q.face0=q.x;q.tx??=q.x;let s=null;
 YR=A.zm?q.z||0:0;const fg=mateFight(m,f);YR=0;mateZ(m,f,fg);if(fg){q.tx=q.x;q.ox=0}else{if(q.st!=='idle')set(q,'idle');
 if(mv||T.length>24){while(T.length>20)if((s=T.shift())&&T.length>20&&T.length<60)break}else if(T.length>1){const fl=floorUnder(q.tx,q.yy??0);if(fl<-50||(q.yy??0)>fl+4&&T.length>6&&landAt(q.tx)<-50||vineAt(q.tx,q.yy??0))s=T.shift()}
 const far=s&&Math.abs(s[0]-q.tx)>18&&X.okAt(q.tx+Math.sign(s[0]-q.tx)*7,q.yy??0)&&Math.abs(s[1]-(q.yy??0))<60;if(far){T.unshift(s);q.tx+=Math.sign(s[0]-q.tx)*7;q.yy=Math.max(0,floorUnder(q.tx,(q.yy??0)+4))}
 else if(s){q.tx=s[0];q.yy=s[1]}else{const fl=floorUnder(q.tx,(q.yy??0)+2);if(fl>-50&&q.yy>fl)q.yy=Math.max(fl,q.yy-8)}
 if(Math.abs(q.tx-f.x)>900){q.tx=f.x-60;q.yy=Math.max(0,landAt(f.x-60));if(landAt(f.x-60)<-50)q.tx=f.x,q.yy=Y;T.length=0}
 // đứng sát quá thì bị xô sang bên, không chồng lên người chơi
 const gx=q.tx-f.x,sd=Math.sign(q.ox||gx)||-f.face,need=!f.horse&&Math.abs(gx)<46&&Math.abs((q.yy??0)-Y)<60?f.x+sd*46-q.tx:0,o1=(q.ox||0)+Math.max(-6,Math.min(6,need-(q.ox||0)));q.ox=o1&&Math.abs(floorUnder(q.tx+o1,(q.yy??0)+4)-(q.yy??0))<8?o1:need?q.ox||0:0;q.x=q.tx+q.ox}
 const d=q.x-q.face0;q.vx=d;if(q.st==='idle'){if(Math.abs(d)>.4&&!(m.hp>0&&A.foes.length&&Math.abs(d)<2.6))q.face=Math.sign(d);else if(Math.abs(d)<.1&&Math.abs(f.x-q.x)>20&&!aimMate(q,f))q.face=Math.sign(f.x-q.x)}q.walk=Math.abs(d)>.4?(q.walk||0)+Math.min(.25,.05+Math.abs(d)*.035):0;q.t++;const fl=Math.max(0,floorUnder(q.x,(q.yy??0)+2));q.b=fl;q.y=Math.max(0,(q.yy??0)-fl);q.horse=f.horse;q.hp=m.hp;
 if(m.hp>0){m.mt=Math.min(100,m.mt+.05);m.hp=Math.min(100,m.hp+.012)}
 if(f.dn2&&A.t-f.dn2>58){f.dn2=0;const o=f.x;f.b=Math.max(0,landAt(f.x));swap(f);f.inv=90;f.lie=0;sfx('big');pop(CREW[1-A.who].n+' mệt rồi, '+f.nm+' vào thay!',o,GY-tot(f)-250,'#ffe36e')}}
const vineAt=(x,y)=>LV2.vine.find(([w,a,b])=>x>w-56&&x<w+10&&y>=a-6&&y<b+30);

// ---------- Một nhịp ----------
LV2.tick=()=>{A=window.ADV.A;const f=G.f[0],gs=guest();A.t++;if(A.tipT>0&&--A.tipT===0){A.tip='';$('advtip').classList.remove('on')}
 if(coop())HT.netIn(A);if(!A)return;
 if(!coop()){if(G.slow>0){G.slow--;if(tick%3)return}if(G.stop>0){G.stop--;return}}else{G.slow=0;if(G.stop>0)G.stop--}
 A.wt++;if(A.phase==='play')A.time++;
 // khúc gỗ trôi: chở người đứng trên nó
 A.mv=LV2.log.map(([c,am,w,h,sp],i)=>{const x=c+Math.sin(A.wt*sp+i*2)*am,x0=c+Math.sin((A.wt-1)*sp+i*2)*am;if(f.y<=0&&f.b===h&&f.x>x0-w/2-8&&f.x<x0+w/2+8)f.x+=x-x0;return[x-w/2,x+w/2,h]});
 const v=f.hp>0&&!f.horse&&vineAt(f.x,tot(f));f.leo=!!v&&f.y>0;if(v&&f.y>0){f.coy=8;if(f.vy<-2.2)f.vy=-2.2;if(!A.seen.leo||A.tip===''&&A.t%420===0){A.seen.leo=1;tip('Dây leo! Bấm Nhảy liên tục để trèo lên.')}}
 if(f.cap)held(f);else heroZ(f);if(f.hp>0&&f.rg)f.mt=Math.min(100,f.mt+f.rg);horse(f);if(A.mate)follow(f);if(f.hp>0)f.dn2=0;
 if(coop()&&f.dn2)revive(f);
 for(const p of G.proj){projZ(p,f);p.life--;p.vx+=p.ax||0;p.x+=p.vx;p.y+=p.vy;p.vy+=p.g||0;p.rot+=p.spin||0;p.seen??=new Set();const y=GY-p.y;
  if(p.k==='non'){if(p.ax*p.vx>0&&!p.bk){p.bk=1;p.seen=new Set()}if(p.bk)p.y=lerp(p.y,GY-tot(f)-100,.12);if(p.bk&&Math.abs(p.x-f.x)<34){p.life=0;continue}sweep(f,p.x-30,p.x+30,y-34,y+30,p.dmg*heroMul(f),p.dmg>12,p.seen,Math.sign(p.vx))}
  else if(sweep(f,p.x-p.r,p.x+p.r,y-p.r-10,y+p.r+10,p.dmg*(p.yeu?1:heroMul(f)),0,p.seen,Math.sign(p.vx)))p.life=0;else if(y<landAt(p.x)+6&&landAt(p.x)>0){p.life=0;puff(p.x,p.y,3,'#fff')}
  for(const s of A.shot)if(!s.boss&&s.k!=='long'&&p.life>0&&!rowNo(s,p,50)&&Math.hypot(s.x-p.x,s.y-y)<s.r+p.r){s.t=999;s.y=-999;puff(p.x,p.y,5,'star');if(gs)HT.ev(['s',s.id])}}
 offZ();G.proj=G.proj.filter(p=>p.life>0);if(A.rope&&++A.rope.t>26)A.rope=null;
 // đòn tay chân cũng đánh vỡ được hạt dẻ, đá
 if(!gs){A.foes=A.foes.filter(foeZ);if(A.boss&&(A.phase!=='talk'||A.boss.st==='day'))bossZ(A.boss);for(const s of A.shot)s.id??=A.id++;A.shot=A.shot.filter(shotZ);if(A.phase==='play')roller(f)}else HT.guestWorld?.(A);if(A.phase==='play'){A.hz=A.zm?f.z:0;X.shove(f,!gs);A.hz=0;if(A.zm)f.z=clz(f.z,f.x)}
 fish(f);for(const h of A.pup)if(h.iv>0)h.iv--;
 if(gs&&A.boss.st==='quat'&&A.boss.t>40&&f.hp>0&&!f.cap)wind(A.boss.face);
 for(const q of A.bits){q.a++;q.x+=q.vx;q.y+=q.vy;q.vy-=q.k==='long'?.14:.34;q.vx*=.97;if(q.k==='long')q.vy=Math.max(q.vy,-1.4)}A.bits=A.bits.filter(q=>q.a<(q.k==='long'?90:54));
 for(const q of A.food){if(q.fl>0)q.fl=Math.max(0,q.fl-6);if(!q.got&&!q.fl&&f.hp>0&&Math.abs(q.x-f.x)<46&&Math.abs(q.b+26-tot(f)-60)<100){q.got=1;if(coop())HT.ev(['a',q.x]);const n=q.k==='banh'?35:q.k==='trai'?25:20;f.hp=Math.min(100,f.hp+n);if(A.mate&&A.mate.hp>0)A.mate.hp=Math.min(100,A.mate.hp+n/2);sfx('eat');pop((q.k==='banh'?'Bánh chưng! +':q.k==='trai'?`Quả của bé ${TEN.tr.q}! +`:'Bát cơm! +')+n+' máu',f.x,GY-tot(f)-215,'#9dff8a')}}
 A.chest.forEach((c,i)=>{if(!c.o&&f.hp>0&&Math.abs(c.x-f.x)<50&&Math.abs(c.b-tot(f))<76){openC(c);if(coop())HT.ev(['h',i])}});
 A.clue.forEach((c,i)=>{if(!c.got&&f.hp>0&&Math.abs(c.x-f.x)<46&&Math.abs(c.b+30-tot(f)-60)<110){getClue(c);if(coop())HT.ev(['d',i])}});
 if(A.talk){const T=A.talk;if(++T.t>44+T.l[T.i][1].length*3.1||T.t>24&&T.skip){T.skip=0;T.t=0;if(gs)T.t=T.i<T.l.length-1?(T.i++,0):999;else if(++T.i>=T.l.length){A.talk=null;TEND[T.k]()}}}
 if(A.say&&++A.say.t>110)A.say=null;if(A.say2&&++A.say2.t>120)A.say2=null;
 if(A.phase==='play')events(f,gs);else if(A.phase==='dead'){if(++A.pt===100){if(coop())HT.deadNet();else X.deadDlg()}}else if(A.phase==='win'){if(f.y<=0)f.vx=0;if(A.pt++===150)LV2.outro()}
 if(coop())HT.netOut(A);if(tick%3===0)X.advHud()};
function openC(c){c.o=tick;A.xu+=20;sfx('win');pop('Hòm xu! +20',c.x,GY-c.b-110,'#ffe36e');for(let i=0;i<10;i++)bit(c.x,c.b+40,'xu')}
function getClue(c){c.got=1;A.num++;sfx('done');A.say={t:0,s:c.s};pop('Dấu vết '+A.num+'/5',c.x,GY-c.b-150,'#ffe36e');for(let i=0;i<8;i++)bit(c.x,c.b+40,'rom');X.advHud(1)}
function revive(f){const n=A.pup.some(h=>h.on&&h.hp>0&&Math.abs(h.x-f.x)<80&&Math.abs(tot(h)-tot(f))<120);A.rev=n?(A.rev||0)+1:Math.max(0,(A.rev||0)-.5);if(A.rev>110){f.hp=40;f.gh=40;f.dn2=0;A.rev=0;f.inv=90;set(f,'idle');sfx('win');pop('Đứng dậy được rồi!',f.x,GY-tot(f)-210,'#9dff8a')}}
function wave(i){const q=LV2.gate[i],c=(q.a+q.b)/2;let j=0;for(const[k,n]of q.w)for(let m=0;m<n;m++,j++){const s=j%2?1:-1,a=q.a-180,b=q.b+180;A.foes.push(Object.assign(k==='lon'?mk('lon',s>0?q.b+120:q.a-120,landAt(c),[Math.max(a,q.a-130),q.b+130]):mk(k,c+s*(520+j*60),landAt(c)+260+j*30,[a+20,b-20]),{wv:1,st:k==='lon'?'gu':'bay',t:-j*24,cd:40+j*40}))}}
function events(f,gs){const L=LV2,S=A.seen;
 if(!S.di&&A.t===50)tip(coop()?'Cả nhà cùng đi! Ai gục thì đứng cạnh một lúc là đỡ dậy được.':'Nút '+CREW[1-A.who].n+` ở góc phải: bấm để đổi qua lại giữa ${TEN.tr.k} và ${TEN.tr.t}.`,6500);
 sauTip(f);
 if(f.x>440&&!S.soc){S.soc=1;tip('Sóc ném hạt dẻ từ trên cây! Vuốt lên để che đầu.',5200)}
 if(f.x>1560&&!S.ho){S.ho=1;tip('Coi chừng hố lá! Bấm Nhảy để qua.')}
 if(f.x>2500&&!S.lon){S.lon=1;tip('Lợn rừng con lao tới! Vuốt xuống để đỡ, hoặc nhảy qua.')}
 if(f.x>4700&&!S.ca){S.ca=1;tip('Nhảy lên khúc gỗ trôi để qua suối. Coi chừng cá chép nhảy!',5200)}
 if(f.x>8880&&f.x<9000&&!S.vuc){S.vuc=1;tip('Vực sâu! Chạy lấy đà rồi bấm Nhảy.')}
 if(f.x>9930&&!S.goi){S.goi=1;A.far={t:0};sfx('me');tip(`Nghe tiếng bé ${TEN.tr.q} gọi trên đỉnh núi kìa!`,4200)}
 if(f.x>9880&&!S.qda){S.qda=1;setTimeout(()=>S.qda&&tip('Quạ quắp đá bay ngang đầu! Vuốt lên để che.'),4300)}
 if(f.x>11000&&f.x<11300&&A.num<5&&!S.con){S.con=1;tip('Còn '+(5-A.num)+' dấu vết của bé chưa nhặt, nhưng cứ đi tiếp cứu con đã!')}
 if(gs)return;const hs=alive(),mx=Math.max(...hs.map(h=>h.x),0);
 for(let z=2;z>A.z;z--)if(mx>L.cp[z]-10){LV2.toZone(z);break}
 L.gate.forEach((q,i)=>{if(A.gs[i]===2)return;if(!A.gs[i]&&hs.some(h=>h.x>q.a&&h.x<q.b+150&&h.y<=0)&&!A.lock){A.gs[i]=1;A.lock=[q.a-190,q.b+190];wave(i);say1('Coi chừng!');if(coop())HT.pull(A.lock)}
  if(A.gs[i]===1&&!A.foes.some(e=>e.wv&&e.st!=='di')){A.gs[i]=2;A.lock=null;sfx('bell');tip('Rào đã mở, đi tiếp thôi!',2200)}});
 const b=A.boss;if(b.st==='dau'&&hs.some(h=>h.x>11960&&h.y<=0)){A.lock=L.arena;b.st='day';b.t=0;A.tipT=1;f.vx=0;set(f,'idle');f.arm=0;sfx('dai');if(coop())HT.pull(A.lock);talk('day')}
 if(coop()&&!hs.length){A.phase='dead';A.pt=0}}
LV2.toZone=z=>{const f=G.f[0];A.z=z;say1(LV2.zone[z]);sfx('bell');pop('Đã lưu!',f.x,GY-tot(f)-215,'#9dff8a');if(f.hp>0)f.hp=Math.min(100,f.hp+15);if(A.mate){if(A.mate.hp<=0)tip(CREW[1-A.who].n+' khoẻ lại rồi!');A.mate.hp=Math.max(55,A.mate.hp)}};

// ---------- Nền trời, rừng, núi ----------
const SK={r:['#5fb7e8','#a9e0ee','#e7f8dc'],s:['#4aa9ea','#9bd8f5','#eaf9ff'],n:['#5a8fd8','#a9c8ee','#ffe6c4'],d:['#4a5fb4','#d98a7a','#ffd79a']};
const rung=()=>spr('rungxa',1500,420,g=>{const R=rng(23);for(let p=0;p<2;p++){for(let i=0;i<(p?15:22);i++){const x=(i+.5)*1500/(p?15:22)+R()*30-15,w=(p?17:10)+R()*9,c=p?'#4c6b4a':'#7fae88';g.fillStyle=c;g.beginPath();g.moveTo(x-w*.5,-10);g.lineTo(x+w*.5,-10);g.lineTo(x+w*.9,420);g.lineTo(x-w*.9,420);g.fill();if(p)line(g,[[x-w*.15,40],[x-w*.2,380]],3,'#6a8d62')}
   for(let i=0;i<34;i++){const x=i*46+R()*20,y=(p?14:54)+R()*40,r=34+R()*22;for(const X of[x%1500,x%1500-1500,x%1500+1500]){dot(g,X,y,r,p?'#3f8a4a':'#86c48d');dot(g,X-6,y-8,r*.7,p?'#57a858':'#9bd49d')}}}
  for(let i=0;i<46;i++){const x=(i*33+R()*14)%1500,r=16+R()*16;for(const X of[x,x-1500,x+1500]){dot(g,X,414,r+2,'#2f6b38');dot(g,X-3,412,r,i%3?'#4f9e4a':'#68b655')}}},1.3);
const nui=()=>spr('nuixa',1800,460,g=>{const R=rng(77);const ridge=(y,a,n,c,c2,sn)=>{const pts=[];for(let i=0;i<=n;i++)pts.push([i*1800/n,y-(i%2?a*(.55+.45*hz(i%n,n)):a*.1*hz(i%n,3))]);pts[n][1]=pts[0][1];g.beginPath();g.moveTo(0,460);for(const p of pts)g.lineTo(...p);g.lineTo(1800,460);g.fillStyle=c;g.fill();for(let i=1;i<n;i+=2){const[x,Y]=pts[i],h=(y-Y);blob(g,`M${x} ${Y}L${x+h*.42} ${Y+h*.62}L${x+h*.1} ${Y+h*.5}L${x-h*.04} ${Y+h*.8}Z`,c2,0);if(sn)blob(g,`M${x} ${Y}L${x+h*.2} ${Y+h*.28}L${x+h*.07} ${Y+h*.22}L${x-h*.03} ${Y+h*.32}L${x-h*.1} ${Y+h*.2}L${x-h*.17} ${Y+h*.26}Z`,'#fff',0)}};
  ridge(330,290,10,'#9fb6dd','#8aa2cf',1);ridge(400,230,14,'#7d93b8','#6a7fa6',0);for(let i=0;i<70;i++){const x=(i*26+R()*12)%1800,y=418+R()*20,s=12+R()*14;blob(g,`M${x} ${y-s*2}L${x+s*.8} ${y}L${x-s*.8} ${y}Z`,i%2?'#4e7a68':'#5d8d74',0)}g.fillStyle='#5d8d74';g.fillRect(0,430,1800,40)},1.3);
const da=()=>spr('datda',480,210,g=>{const R=rng(19);g.fillStyle=grad(g,0,210,'#a79b92','#84786f','#655a54');g.fillRect(0,0,480,210);for(let i=0;i<26;i++){const x=R()*480,y=34+R()*160,r=12+R()*20;dot(g,x,y,r,'#00000012',r*.6);dot(g,x-3,y-3,r*.8,'#ffffff14',r*.45)}g.fillStyle='#8cb85a';g.beginPath();g.moveTo(0,0);g.lineTo(480,0);g.lineTo(480,11);for(let x=480;x>=0;x-=24)g.quadraticCurveTo(x-12,20+(x%72)/12,x-24,11);g.fill();g.fillStyle='#b9da7c';g.fillRect(0,0,480,4)});
const dr=()=>spr('datr',480,210,g=>{const R=rng(5);g.fillStyle=grad(g,0,210,'#9a6b42','#7c5232','#5d3c26');g.fillRect(0,0,480,210);for(let i=0;i<60;i++)dot(g,R()*480,36+R()*165,2+R()*5,i%2?'#00000014':'#ffffff14',2+R()*3);g.fillStyle='#4f9a3f';g.beginPath();g.moveTo(0,0);g.lineTo(480,0);g.lineTo(480,16);for(let x=480;x>=0;x-=16)g.quadraticCurveTo(x-8,26+(x%48)/8,x-16,16);g.fill();g.fillStyle='#7cc457';g.fillRect(0,0,480,5);for(let i=0;i<6;i++){const x=20+R()*440;g.beginPath();g.moveTo(x,30);g.quadraticCurveTo(x+12,60,x-8,92);g.lineWidth=5;g.strokeStyle='#6b4428';g.stroke()}});
function sky(g,cx){const{x0,y0,vw,vh}=view,k=(a,b)=>ss((cx-a)/(b-a)),c=[0,1,2].map(i=>{let h=SK.r[i],m=(x,y,t)=>t<=0?x:t>=1?y:X.hexMix(x,y,t);const t1=k(3900,4700),t2=k(6000,7000),t3=k(10300,11700);if(t3>0)return m(SK.n[i],SK.d[i],t3);if(t2>0)return m(SK.s[i],SK.n[i],t2);return m(h,SK.s[i],t1)});
 const q=g.createLinearGradient(0,y0,0,y0+vh*.8);c.forEach((v,i)=>q.addColorStop(i/2,v));g.fillStyle=q;g.fillRect(x0-20,y0-20,vw+40,vh+40);const sx=x0+vw*.74,sy=y0+vh*.24;dot(g,sx,sy,54,'#fff7c844');dot(g,sx,sy,36,cx>10900?'#ffd98a':'#fff3b0');
 const mc=spr('may',320,120,g=>cloud(g,160,64,1.25));for(let i=0;i<6;i++){const P=vw+360,x=x0-180+(((i*290+tick*.12-x0*.08)%P)+P)%P;g.drawImage(mc,x-120,y0+vh*(.1+i%3*.13),240+i%2*80,90+i%2*30)}
 const tile=(c,w,h,kx,y,a)=>{if(a<=0)return;g.globalAlpha=Math.min(1,a);let x=x0-((x0*kx)%w+w)%w;for(;x<x0+vw;x+=w)g.drawImage(c,x,y,w+.6,h);g.globalAlpha=1};
 // núi xa luôn ở chân trời, rừng mờ dần khi ra tới suối
 const lift=-(y0+vh-GY-110)*.0;const base=GY-Math.max(0,(GY+100)-(y0+vh))*.82;tile(nui(),1800,460,.12,base-400,cx<4200?.5:1);tile(rung(),1500,420,.5,base-404,1-k(4100,5000))}
function gnd(g,x0,vw,bot){for(const[a,b,h,t]of LV2.land){if(b<x0||a>x0+vw)continue;const c=t==='r'?dr():da(),l=Math.max(a,x0-20),r=Math.min(b,x0+vw+20),y=GY-h;g.fillStyle=t==='r'?'#5d3c26':'#655a54';if(bot>y+200)g.fillRect(l,y+200,r-l,bot-y-200);
  for(let x=Math.floor(l/480)*480;x<r;x+=480){const p=Math.max(l,x),q=Math.min(r,x+480);if(q>p)g.drawImage(c,(p-x)*2,0,(q-p)*2,420,p,y,q-p+.4,210)}line(g,[[l,y],[r,y]],3.6,INK);if(a>x0-10)line(g,[[a,y],[a,bot]],4,INK);if(b<x0+vw+10)line(g,[[b,y],[b,bot]],4,INK)}}
const vis=(x,m=130)=>x>view.x0-m&&x<view.x0+view.vw+m;
// cây to: thân ở sau người, tán trên cao
const bigTree=()=>spr('caylon',300,430,g=>{const R=rng(3);blob(g,'M122 428Q138 300 128 150L172 150Q164 300 182 428Q150 418 122 428Z','#7a5230',3.4);line(g,[[142,190],[146,400]],5,'#9a6e42');line(g,[[160,240],[163,390]],4,'#5f3d22');for(const[x,y,r]of[[150,70,64],[80,110,50],[220,108,52],[110,54,48],[196,52,50],[150,130,46]])dot(g,x,y,r+3.4,INK);for(const[x,y,r]of[[150,70,64],[80,110,50],[220,108,52],[110,54,48],[196,52,50],[150,130,46]])dot(g,x,y,r,'#3f8f42');for(const[x,y,r]of[[140,52,44],[76,96,32],[212,92,34],[104,42,30],[190,38,32]])dot(g,x,y,r,'#5db252');for(let i=0;i<14;i++)dot(g,50+R()*200,30+R()*110,5,'#86cf68')});
const TREES=[180,560,1040,1290,1960,2260,2700,3150,3680,3980,4330];
const PINE=()=>spr('thong',120,230,g=>{line(g,[[60,228],[60,150]],20,INK);line(g,[[60,228],[60,150]],13,'#7a5230');for(const[y,w]of[[178,54],[130,46],[84,36],[44,25]]){blob(g,`M60 ${y-66}L${60+w} ${y}Q60 ${y+12} ${60-w} ${y}Z`,'#3d7f5a',3);blob(g,`M60 ${y-58}L${60+w*.3} ${y-8}Q${60-w*.3} ${y+2} ${60-w*.75} ${y-5}Z`,'#5aa274',0)}});
const PINES=[5830,6330,6640,7050,7420,7980,8420,8800,9200,9540,10080,10640,10850,11350,11560];
function leafHole(g,a,b){const y=GY;for(let i=0;i<16;i++){const x=a-8+i*(b-a+16)/15;g.save();g.translate(x,y+4+hz(i)*7);g.rotate(hz(i,2)*3);dot(g,0,0,11,INK,7);dot(g,0,0,9,['#d98a3a','#c9642f','#e0b13f','#8fae4a'][i%4],5.2);g.restore()}}
function deck(g,[a,b,h,k]){const y=GY-h,m=(a+b)/2;if(!vis(m,260))return;
 if(k==='canh'){const t=a<4600?-40:0;g.beginPath();g.moveTo(a-44,y+30);g.quadraticCurveTo(a+10,y+8,b+10,y+4);g.lineWidth=24;g.strokeStyle=INK;g.stroke();g.lineWidth=17;g.strokeStyle='#8a5f38';g.stroke();g.beginPath();g.moveTo(a-30,y+22);g.quadraticCurveTo(a+20,y+5,b+4,y+1);g.lineWidth=4;g.strokeStyle='#b08352';g.stroke();for(const[x,r]of[[a-34,26],[b+14,20],[a-8,16]]){dot(g,x,y+14,r+3,INK);dot(g,x,y+14,r,'#4b9a46');dot(g,x-4,y+8,r*.6,'#6cbf58')}line(g,[[a,y],[b,y]],4,'#6cbf58')}
 else if(k==='cau'){for(let x=a+20;x<b;x+=110){line(g,[[x-16,y+150],[x+12,y-44]],13,INK);line(g,[[x+16,y+150],[x-12,y-44]],13,INK);line(g,[[x-16,y+150],[x+12,y-44]],8,'#b88a4a');line(g,[[x+16,y+150],[x-12,y-44]],8,'#a87a3c')}line(g,[[a-20,y+5],[b,y+5]],20,INK);line(g,[[a-20,y+5],[b,y+5]],14,'#9ccc56');for(let x=a;x<b;x+=52)line(g,[[x,y-1],[x,y+11]],2.6,'#4d7a2c');line(g,[[a,y-62],[b,y-58]],9,INK);line(g,[[a,y-62],[b,y-58]],5,'#c9dd7c')}
 else{blob(g,`M${a-10} ${y+2}Q${a-4} ${y-5} ${a+20} ${y-3}L${b-20} ${y-3}Q${b+6} ${y-5} ${b+10} ${y+2}L${b-4} ${y+34}Q${m} ${y+62} ${a+6} ${y+36}Z`,'#9a8f8a',3.4);line(g,[[a+6,y],[b-6,y]],5,'#c4e08a');line(g,[[a+22,y+18],[a+54,y+24]],3,'#7c716c')}}
function logD(g,[a,b,h]){const y=GY-h,m=(a+b)/2,z=Math.sin(tick*.06+a*.01)*2;line(g,[[a+8,y+14+z],[b-8,y+14+z]],32,INK);line(g,[[a+8,y+14+z],[b-8,y+14+z]],25,'#9a6a3c');line(g,[[a+10,y+6+z],[b-26,y+6+z]],4,'#c4935a');line(g,[[a+30,y+20+z],[b-40,y+20+z]],3,'#6f4825');dot(g,b-6,y+14+z,10,INK,15);dot(g,b-6,y+14+z,7.4,'#e2bd86',12);dot(g,b-6,y+14+z,3,'#9a6a3c',5);line(g,[[a-6,y+30],[b+6,y+30]],5,'#e9fbff')}
function water(g,a,b,bot){const y=GY+34;g.fillStyle=grad(g,y,y+160,'#4cc3e6','#1f79ad');g.fillRect(a,y,b-a,bot-y);for(let k=0;k<4;k++){g.beginPath();for(let x=a;x<=b;x+=12)g.lineTo(x,y+1+k*19+Math.sin(x*.05-tick*(.09-k*.015)+k*2)*3.4);g.lineWidth=k?3:7;g.strokeStyle=k?'#ffffff66':'#e9fbff';g.stroke()}}
function chasm(g,a,b,bot){const m=Math.max(0,Math.min(landAt(a-3),landAt(b+3))),y=GY-m+5,q=g.createLinearGradient(0,y,0,y+190);q.addColorStop(0,'#4a3d5e');q.addColorStop(1,'#171222');g.fillStyle=q;g.fillRect(a,y,b-a,bot-y+40);for(let i=0;i<3;i++)dot(g,a+(i+.5)*(b-a)/3+Math.sin(tick*.02+i)*8,y+104+i*12,46,'#ffffff1c',16)}
function vineD(g,[w,a,b]){for(const o of[-38,-22]){g.beginPath();for(let y=a-4;y<=b+14;y+=12)g.lineTo(w+o+Math.sin(y*.06+o+tick*.02)*4,GY-y);g.lineWidth=10;g.strokeStyle=INK;g.stroke();g.lineWidth=5.6;g.strokeStyle='#5f9a35';g.stroke()}for(let y=a+14;y<b+10;y+=26){const s=(y/26|0)%2?1:-1,x=w-30+s*16;g.save();g.translate(x,GY-y);g.rotate(s*.6);dot(g,0,0,11,INK,7.5);dot(g,0,0,8.6,'#8fce4f',5.4);g.restore()}}
// hang và tổ đại bàng ở cuối đường
function cave(g){if(!vis(12330,760))return;const y=GY-TOP;blob(g,`M11960 ${y+2}Q11990 ${y-250} 12110 ${y-330}Q12220 ${y-420} 12340 ${y-400}Q12480 ${y-420} 12580 ${y-320}Q12690 ${y-240} 12720 ${y+2}Z`,'#8d8279',4);blob(g,`M12060 ${y+2}Q12080 ${y-200} 12180 ${y-262}Q12330 ${y-330} 12490 ${y-262}Q12600 ${y-190} 12620 ${y+2}Z`,'#3c3044',3.4);for(const[a,b,l]of[[12010,-120,50],[12640,-150,60],[12560,-300,46],[12120,-320,40]])line(g,[[a,y+b],[a+l,y+b-16]],4,'#6f655e');
 const nx=12330,ny=y-236,w=Math.sin(tick*.05)*2;blob(g,`M${nx-112} ${ny+58}L${nx+112} ${ny+58}L${nx+86} ${ny+84}L${nx-90} ${ny+84}Z`,'#a59a90',3.4);
 const kid=A&&!['bay2','het'].includes(A.boss.st)&&A.phase!=='win'&&A.talk?.k!=='gap';if(kid)kidD(g,nx,ny+22+w*.4,1,Math.sin(tick*.1)*.1,A.boss.st!=='dau');
 for(let i=0;i<26;i++){const a=hz(i)*200-100,h=hz(i,2)*34;line(g,[[nx+a-24,ny+56-h],[nx+a+24,ny+50-h+hz(i,3)*12]],7,INK);line(g,[[nx+a-24,ny+56-h],[nx+a+24,ny+50-h+hz(i,3)*12]],3.8,i%3?'#b58a4e':'#8a6234')}}
// em bé vai q ngồi: gốc ở mông
function kidD(g,x,y,s=1,r=0,up=0,face=1){g.save();g.translate(x,y);g.scale(s*face,s);g.rotate(r);blob(g,'M-17 2Q-20 -26 0 -28Q20 -26 17 2Q0 9 -17 2Z','#ffb43a',2.8);line(g,[[-10,-6],[10,-6]],3,'#e8702f');const a=up?-.9+Math.sin(tick*.25)*.35:.5;for(const d of[-1,1]){line(g,[[d*13,-20],[d*(13+Math.cos(a)*15),-20+Math.sin(a)*15]],9.5,INK);line(g,[[d*13,-20],[d*(13+Math.cos(a)*15),-20+Math.sin(a)*15]],5.4,'#f8cfae')}
 dot(g,0,-46,23,INK,21.5);dot(g,0,-46,20.4,'#f8cfae',19);blob(g,'M-8 -66Q-2 -78 8 -74Q2 -70 6 -64Z','#3a2a28',1.6);for(const d of[-1,1]){dot(g,d*8+2,-45,3.1,INK,4);dot(g,d*8+3,-46.4,1.2,'#fff');dot(g,d*13+2,-38,4,'#f58f8f88',2.8);dot(g,d*21,-45,4.4,'#f2bf9c')}g.beginPath();g.arc(2,-39,5,.2,2.94);g.lineWidth=2.6;g.strokeStyle=INK;g.stroke();g.restore()}
// ---------- Địch ----------
function crowD(g,e){const st=e.st,f=st==='troi'?0:Math.sin(tick*(st==='bo'?.2:.6)+e.id)*(st==='bo'?10:34);g.translate(0,-19);g.rotate((st==='bo'?34:st==='ngam'?-16:0)*D);blob(g,'M-14 -3L-40 -8L-36 2L-42 9L-14 7Z','#2b2740',2.4);dot(g,0,0,24,INK,17);dot(g,0,0,21,'#3a3556',14.4);dot(g,6,7,12,'#57507c',6);dot(g,20,-10,14.4,INK);dot(g,20,-10,11.8,'#3a3556');blob(g,'M29 -14L50 -7L30 -1Z','#e8a23a',2.4);line(g,[[32,-7],[45,-7]],1.6,'#8a5514');dot(g,23,-12,5,'#ffe14d');dot(g,24.6,-11.4,2.4,INK);line(g,[[15,-20],[29,-15]],3.4,INK);blob(g,'M12 -22L8 -33L20 -24L22 -33L26 -21Z','#2b2740',1.8);
 g.save();g.translate(-2,-6);g.rotate((-f-10)*D);blob(g,'M10 3C0 -26 -22 -32 -44 -26L-34 -17L-47 -13L-33 -6L-42 2C-24 6 -8 8 10 3Z','#2b2740',2.6);line(g,[[-30,-18],[-6,-5]],2.4,'#57507c');g.restore();if(e.k==='qda'){for(const x of[-2,8])line(g,[[x,13],[x+2,22]],3,'#e8a23a')}}
function socD(g,e){const t=e.st==='ngam'?ss(e.t/20):0,b=Math.sin(tick*.15+e.id)*1.5;g.beginPath();g.moveTo(-12,-8);g.bezierCurveTo(-46,-4,-50,-50,-26,-62);g.bezierCurveTo(-12,-66,-10,-48,-22,-44);g.lineWidth=24;g.strokeStyle=INK;g.stroke();g.lineWidth=18;g.strokeStyle='#d8743a';g.stroke();g.lineWidth=6;g.strokeStyle='#f0a060';g.stroke();
 blob(g,`M-16 0Q-20 ${-32+b} 2 ${-38+b}Q20 ${-30+b} 15 0Z`,'#c9622c',2.8);dot(g,5,-15,9,'#f8dcb4',13);dot(g,8,-47+b,19,INK,16.6);dot(g,8,-47+b,16.4,'#d8743a',14);dot(g,16,-41+b,8.6,'#f8dcb4',6.6);for(const x of[-2,13]){blob(g,`M${x-5} ${-58+b}L${x-2} ${-73+b}L${x+6} ${-60+b}Z`,'#c9622c',2.4)}dot(g,13,-50+b,4.6,'#fff');dot(g,14.6,-49.6+b,2.8,INK);dot(g,24,-43+b,2.8,INK);line(g,[[7,-58+b],[18,-55+b]],2.6,INK);blob(g,`M16 ${-37+b}l6 0l-1 6l-4 0z`,'#fff',1.2);
 const hx=lerp(20,-8,t),hy=lerp(-22,-66,t);line(g,[[6,-28],[hx,hy]],9.4,INK);line(g,[[6,-28],[hx,hy]],5.4,'#c9622c');if(e.st!=='nem2')nut(g,hx+2,hy-6,1)}
const nut=(g,x,y,s,r=0)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);blob(g,'M-9 -1Q0 14 9 -1Z','#c98a4a',2.4);blob(g,'M-11 0Q-8 -10 0 -10Q8 -10 11 0Z','#7a4a24',2.4);line(g,[[0,-10],[2,-15]],3,INK);g.restore()};
function lonD(g,e){const run=e.st==='lao',w=e.walk*1.5,s=run?Math.sin(w)*17:Math.sin(w)*6,c='#8a5a3a',gr=e.st==='gu',jy=run?Math.abs(Math.cos(w))*7:0;g.translate(0,-jy);for(const[x,d,k]of[[-28,-s,'#6a4229'],[22,s,'#6a4229'],[-18,s,c],[30,-s,c]]){line(g,[[x,-22],[x+d,-5]],14,INK);line(g,[[x,-22],[x+d,-6]],8.6,k)}
 blob(g,'M-48 -30C-50 -58 -26 -64 2 -62C30 -62 44 -50 44 -32C42 -14 22 -12 -6 -14C-30 -12 -46 -16 -48 -30Z',c,3);for(const y of[-52,-43,-34])line(g,[[-38+Math.abs(y+43),y],[14,y-2]],4,'#d8a870');for(let i=0;i<6;i++)line(g,[[-32+i*11,-60],[-36+i*11,-70]],4,INK);g.beginPath();g.arc(-52,-44,7,0,5);g.lineWidth=3.6;g.strokeStyle=INK;g.stroke();
 g.save();g.translate(38,-38+(gr?9+Math.sin(e.t*.8)*3:0));blob(g,'M-16 -18Q6 -26 20 -12L34 -6Q40 4 32 10L14 14Q-10 18 -18 4Z',c,3);blob(g,'M-10 -18L-14 -34L4 -22Z','#6a4229',2.6);dot(g,33,1,7,INK,8.6);dot(g,33,1,4.8,'#f0a89a',6.4);dot(g,34,-1.6,1.2,INK);dot(g,34,3.6,1.2,INK);dot(g,10,-8,4.6,'#fff');dot(g,11.6,-7.6,2.6,INK);line(g,[[2,-17],[16,-12]],3.6,INK);blob(g,'M18 9L27 -3L26 10Z','#fff',1.8);if(gr||run)for(let i=0;i<2;i++)dot(g,46+i*9+(tick%8),-3-i*6,5-i,'#ffffffaa');g.restore()}
// đại bàng: gốc ở chân, mặt nhìn sang phải. w góc cánh, r nghiêng người
function eagle(g,o){const{w=0,r=0,gr=0,sad=0,diz=0,mad=0,open=0,gnd:on=0,bow=0}=o,c='#8a5426',d='#5f3718',l='#b87a3c',cr='#f6ead0';g.save();g.translate(0,-64);g.rotate(r*D);
 const wing=(k,dk)=>{const a=(w*k-8)*D;g.save();g.translate(-4,-26);g.rotate(-a);
   const F=[];for(let i=0;i<7;i++){const t=i/6,x=-58-t*92,y=-30-t*26+(1-t)*26,L=62-Math.abs(t-.45)*26;F.push([x,y,(112-t*46)*D,L])}
   for(const[x,y,q,L]of F){g.save();g.translate(x*.86,y);g.rotate(q);blob(g,`M-11 0Q-12 ${L*.7} 0 ${L}Q12 ${L*.7} 11 0Z`,dk?'#4a2a12':d,2.8);line(g,[[0,6],[0,L-12]],2,dk?'#5f3718':'#7a4a22');g.restore()}
   blob(g,'M22 14C6 -20 -50 -52 -148 -66C-140 -44 -104 -14 -66 4C-34 20 0 26 22 14Z',dk?d:c,3.6);if(!dk){for(const[x,y]of[[-28,-4],[-58,-18],[-88,-32],[-46,4],[-78,-10]]){g.beginPath();g.arc(x,y,13,.3,2.6);g.lineWidth=3.4;g.strokeStyle=l;g.stroke()}}g.restore()};
 g.save();g.scale(-.82,1);g.translate(-8,-2);wing(1,1);g.restore();
 // đuôi
 for(const q of[-16,0,16]){g.save();g.translate(-44,14);g.rotate((q+62)*D);blob(g,'M-11 0Q-12 42 0 56Q12 42 11 0Z',q?d:'#6f4520',2.8);line(g,[[-9,44],[9,44]],5,cr);g.restore()}
 // chân và móng
 for(const[x,k]of[[-10,0],[14,1]]){const lx=on?x:x+6,y2=on?62:gr?74:50,bx=on?0:gr?4:-12;line(g,[[x,26],[lx+bx,y2-8]],21,INK);line(g,[[x,26],[lx+bx,y2-12]],14.6,k?c:d);line(g,[[lx+bx,y2-16],[lx+bx,y2-4]],12,INK);line(g,[[lx+bx,y2-16],[lx+bx,y2-4]],7,'#f2b632');for(const q of[-9,2,13]){line(g,[[lx+bx,y2-3],[lx+bx+q,y2+(on?2:8)]],7.4,INK);line(g,[[lx+bx,y2-3],[lx+bx+q,y2+(on?2:8)]],3.8,'#f2b632')}}
 const B=blob(g,'M-52 12C-54 -26 -16 -56 24 -48C48 -40 50 -4 32 22C12 44 -38 42 -52 12Z',c,3.8);g.save();g.clip(B);dot(g,22,8,26,l,38);for(let i=0;i<9;i++){g.beginPath();g.arc(8+(i%3)*14,-16+(i/3|0)*17,7,.2,2.9);g.lineWidth=3;g.strokeStyle=cr;g.stroke()}g.restore();
 g.save();g.translate(30,-44);g.rotate((bow?40:0)*D);blob(g,'M-26 20L-30 2L-18 8L-16 -8L-4 6Z',cr,2.8);const hd=blob(g,'M-26 6C-32 -30 -6 -46 18 -40C40 -34 42 -6 30 8C14 24 -20 24 -26 6Z',cr,3.6);for(const[a,b]of[[-20,-34],[-28,-22],[-30,-8]])blob(g,`M${a+10} ${b+2}L${a-14} ${b-8}L${a+6} ${b+12}Z`,cr,2.6);dot(g,-4,-8,16,cr,20);
 if(open){blob(g,'M26 6Q38 22 50 18L34 -2Z','#c9781a',2.8);blob(g,'M26 2L44 12L40 2Z','#a8303a',1.6)}blob(g,'M22 -18Q46 -26 62 -6Q66 8 56 14Q54 2 42 0Q30 2 22 -2Z','#f2b632',3.2);line(g,[[34,-13],[46,-9]],3,'#ffe08a');dot(g,38,-10,1.8,INK);
 if(diz){g.beginPath();for(let i=0;i<20;i++){const a=i*.62+tick*.2;g.lineTo(12+Math.cos(a)*i*.55,-15+Math.sin(a)*i*.55)}g.lineWidth=3;g.strokeStyle=INK;g.stroke()}else{dot(g,12,-15,11,INK);dot(g,12,-15,8.6,sad?'#fff':mad?'#ff9a2e':'#ffe14d');dot(g,14.6,-14+(sad?2:0),4.4,INK);dot(g,16,-17,1.8,'#fff');line(g,sad?[[2,-24],[20,-33]]:[[0,-33],[23,-22]],7,INK);if(sad){const q=tick*.03%1;dot(g,14,-2+q*26,4.6-q*2,'#7fd4ff',6)}}
 // vương miện lông đỏ
 for(const[a,h]of[[-.5,20],[-.1,26],[.3,20]]){g.save();g.translate(0,-36);g.rotate(a);blob(g,`M-5 2Q-7 ${-h*.6} 0 ${-h}Q7 ${-h*.6} 5 2Z`,'#d8362f',2.4);g.restore()}g.restore();
 wing(1,0);g.restore();if(diz)for(let i=0;i<4;i++){const a=tick*.09+i*1.57;prop(g,'star',34+Math.cos(a)*56,-176+Math.sin(a)*13,a,1.1)}}
function bossD(g,b){const t=b.t,s=b.st,fl=Math.sin(tick*.17),mad=b.hp<b.max*.5,o={mad};
 if(s==='dau'||s==='day')Object.assign(o,{w:-30+Math.sin(tick*.05)*3,on:1,gnd:1,open:s==='day'});
 else if(s==='ngam')Object.assign(o,{w:42+Math.sin(tick*.5)*9,r:-12,open:1});else if(s==='bo')Object.assign(o,{w:-58,r:58,open:1});
 else if(s==='ket')Object.assign(o,{w:14+Math.sin(tick*.6)*20,r:62,diz:1,gnd:0});else if(s==='quat')Object.assign(o,{w:t<40?fl*34:Math.sin(t*.26)*52,r:-14,gnd:t>34,open:1});
 else if(s==='long')Object.assign(o,{w:30+Math.sin(tick*.4)*26,r:-8,open:1});else if(s==='cap')Object.assign(o,{w:b.t<44?24+fl*18:14+Math.sin(tick*.24)*16,r:b.got?0:16,gr:1});
 else if(s==='rot'){const on=b.y<=TOP;Object.assign(o,{w:on?-26:20,r:on?0:-34,diz:1,gnd:on})}else if(s==='thua'||s==='lay')Object.assign(o,{w:-34,gnd:1,sad:1,bow:A.talk?Math.max(0,Math.sin(tick*.05))>.4:0});else Object.assign(o,{w:16+fl*36,r:0,open:s==='goi'});
 if(s==='ket'){g.translate(-34,26)}g.scale(1.12,1.12);eagle(g,o)}

// ngựa: gốc ở chân, nhìn sang phải
function drawHorse(g,{w=0,run=0}){const c='#a8693a',d='#84502a',m='#3a2420',s=k=>run?Math.sin(w*1.5+k)*26:Math.sin(tick*.04)*1,jy=run?Math.abs(Math.cos(w*1.5))*8:0;g.save();g.translate(0,-jy);const leg=(x,k,co)=>{const q=s(k);line(g,[[x,-58],[x+q*.5,-32],[x+q,-6]],17,INK);line(g,[[x,-58],[x+q*.5,-32],[x+q,-8]],10.6,co);line(g,[[x+q-3,-4],[x+q+6,-4]],11,INK)};leg(-36,0,d);leg(38,2.6,d);
 g.beginPath();g.moveTo(-54,-86);g.bezierCurveTo(-82,-90,-84,-50,-74+Math.sin(tick*.12)*5,-30);g.lineWidth=17;g.strokeStyle=INK;g.stroke();g.lineWidth=11;g.strokeStyle=m;g.stroke();
 blob(g,'M-60 -72C-62 -100 -36 -102 -4 -98C26 -102 54 -100 58 -76C58 -52 30 -48 -2 -50C-34 -46 -58 -50 -60 -72Z',c,3.4);leg(-26,3.1,c);leg(48,5.4,c);
 blob(g,'M34 -84Q46 -118 62 -142L88 -128Q76 -100 62 -70Z',c,3.4);blob(g,'M56 -140Q62 -162 84 -156L116 -128Q122 -114 110 -110L84 -116Q66 -116 56 -140Z',c,3.4);blob(g,'M64 -152L62 -172L76 -158Z',d,2.6);dot(g,112,-119,2.4,INK);dot(g,84,-142,4.4,INK);dot(g,85.4,-143.4,1.5,'#fff');line(g,[[98,-114],[110,-113]],2.4,INK);blob(g,'M62 -158Q40 -140 34 -100L46 -104Q50 -134 70 -150Z',m,2.6);line(g,[[90,-150],[100,-114]],3.4,'#d8362f');line(g,[[92,-128],[30,-106]],3.4,'#d8362f');
 blob(g,'M-22 -102Q2 -92 24 -102L28 -76Q2 -68 -26 -76Z','#d8362f',2.8);line(g,[[-20,-82],[24,-82]],3,'#ffd23f');g.restore()}
// người cưỡi ngựa ngồi: chân dạng ra
{const p0=poseOf;poseOf=function(f){const r=p0(f);if(f.leo&&G?.adv&&f.st==='idle'){const s=Math.sin(tick*.25)*14;return[{l:4,xa:1.1,aF:[150+s,16],aB:[160-s,10],lF:[40+s,-60],lB:[20-s,-60]},.4,0]}if(!f.horse||!G?.adv||!r[0]||f.st==='down')return r;return[{...r[0],lF:[62,-66],lB:[44,-58]},r[1],r[2]]}}
function one(g,f,hat){const up=f.horse?58:0;g.save();g.translate(0,-f.b);if(f.horse){const s=Math.max(.35,1-f.y/300);dot(g,f.x,GY+4,70*s,'#1a0a2045',10*s);g.save();g.translate(f.x,GY-f.y);g.scale(f.face,1);drawHorse(g,{w:f.walk,run:Math.abs(f.vx)>.6});g.restore();g.translate(0,-up)}drawF(g,f);g.restore()}
const nameTag=(g,x,y,t,hp,c='#ffe36e')=>{g.font='800 15px "Be Vietnam Pro",sans-serif';g.textAlign='center';g.lineWidth=5;g.lineJoin='round';g.strokeStyle=INK;g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y);if(hp!=null){g.fillStyle=INK;g.fillRect(x-25,y+5,50,9);g.fillStyle=hp>30?'#5fd07a':'#ff5a4a';g.fillRect(x-23,y+7,46*Math.max(0,hp)/100,5)}};
function flag(g,z){const x=LV2.cp[z],Y=GY-landAt(x),on=A.z>=z;if(!vis(x))return;line(g,[[x,Y],[x,Y-170]],11,INK);line(g,[[x,Y],[x,Y-170]],6,'#c9a35a');const w=Math.sin(tick*.1)*5,y=on?0:84;blob(g,`M${x+3} ${Y-168+y}Q${x+34} ${Y-176+w+y} ${x+66} ${Y-164+w+y}L${x+52} ${Y-145+w+y}L${x+66} ${Y-126+w+y}Q${x+34} ${Y-134-w+y} ${x+3} ${Y-122+y}Z`,on?'#3fae5a':'#b9b2bd',3);if(on)prop(g,'bo',x+29,Y-145+w*.5+y,0,.62)}
function shotD(g,s){const x=s.x,y=GY-s.y;if(s.k==='lan'){dot(g,x,GY-landAt(x)+4,s.r,'#1a0a2040',6);g.save();g.translate(x,y);g.rotate(s.r2??(s.x*.03));const r=s.r;blob(g,`M${-r} ${r*.2}L${-r*.8} ${-r*.6}L${-r*.1} ${-r}L${r*.7} ${-r*.75}L${r} ${r*.05}L${r*.6} ${r*.8}L${-r*.35} ${r*.95}Z`,'#a1958c',3.4);line(g,[[-r*.4,-r*.5],[r*.1,-r*.2],[-r*.1,r*.3]],3,'#7a6e66');dot(g,r*.35,-r*.35,r*.18,'#c9beb4');g.restore()}
 else if(s.k==='hat')nut(g,x,y,1.15,s.t*.3);else if(s.k==='da'){g.save();g.translate(x,y);g.rotate(s.t*.1);blob(g,'M-16 4L-15 -8L-5 -16L9 -14L17 -3L12 11L-3 16Z','#9a8f8a',3.2);g.restore()}else{g.save();g.translate(x,y);g.rotate(.9+Math.sin(s.t*.2)*.15);prop(g,'lda',0,0,0,.82);g.restore()}}
function ropeD(g,f){const r=A.rope;if(!r)return;const q=ss(r.t/8),x0=f.x+f.face*30,y0=GY-tot(f)-96*f.c.h-(f.horse?58:0);let tx=r.x,ty=r.y;if(r.e&&r.t>8){tx=r.e.x;ty=r.e.y+r.e.box[1]*.5}if(r.b&&r.t>8){tx=r.b.x;ty=r.b.y+60}const back=r.ok?1:1-ss((r.t-12)/14),x1=lerp(x0,tx,q*back),y1=lerp(y0,GY-ty,q*back);for(const[w,c]of[[8,INK],[4.4,'#dba85a']]){g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo((x0+x1)/2,(y0+y1)/2+(1-q)*60-20,x1,y1);g.lineWidth=w;g.strokeStyle=c;g.stroke();g.beginPath();g.ellipse(x1,y1,24,13,0,0,7);g.stroke()}}

// ---------- Vẽ cả cảnh ----------
LV2.draw=g=>{A=window.ADV.A;const f=G.f[0],land=cw>ch,asp=cw/ch,B=A.boss,bossOn=A.lock===LV2.arena||A.lock&&A.lock[0]===LV2.arena[0],vw0=land?Math.max(bossOn?900:820,(bossOn?560:500)*asp):bossOn?690:620,vw=(A.vw=lerp(A.vw||vw0,vw0,.06))/ZOOM.v;if(Math.abs(f.vx)>1)PAN.x*=.92,PAN.y*=.9;
 const dz=land?70:34,look=bossOn&&B&&B.st!=='dau'&&!land?f.x+Math.max(-vw*.3,Math.min(vw*.3,(B.x-f.x)*.5)):f.x+f.face*(land?60:70);if(!paused){const d=look-A.cam;if(Math.abs(d)>dz)A.cam+=(d-Math.sign(d)*dz)*.11}
 const mg=land?240:50;let lo=-mg-60+vw/2,hi=LV2.len+mg-vw/2;if(A.lock){const[a,b]=A.lock;if(b-a+mg*2<=vw)lo=hi=(a+b)/2;else{lo=a-mg+vw/2;hi=b+mg-vw/2}}const want=Math.max(lo,Math.min(hi,A.cam));A.cx??=want;if(Math.abs(want-A.cx)>1400)A.cx=want;A.cx+=Math.max(-44,Math.min(44,want-A.cx))*.35;if(!A.lock&&Math.abs(want-A.cx)<22)A.cx=want;
 const Yc=f.leo||f.y>170?tot(f)-60:Math.max(0,f.b),cyT=bossOn?TOP:Yc*(land?.9:.86);A.cy=lerp(A.cy??cyT,cyT,paused?0:.07);PAN.x=Math.max(-500,Math.min(500,PAN.x));PAN.y=Math.max(-60,Math.min(160,PAN.y));setView(g,A.cx-PAN.x,vw,(land?A.zm?112:96:150)/Math.sqrt(ZOOM.v)-PAN.y-A.cy);const{x0,y0,vh}=view,bot=y0+vh+10;
 const zm=A.zm,{at,flush}=layers(g,zm),Lh=x=>Math.max(0,landAt(x)),back=fn=>{g.save();if(zm)g.translate(0,-BK);fn();g.restore()};
 back(()=>{sky(g,A.cx);if(zm){const w=A.cx<4550,y=GY-Math.max(0,GY+100-y0-vh)*.82+(w?14:38);g.fillStyle=w?'#4f9e4a':'#5d8d74';g.fillRect(x0-10,y,vw+20,Math.max(60,bot+BK-y))}})
 ;if(zm)groundZ(g,x0,vw,bot,LV2.land,t=>t==='r'?[dr(),['#b98a5c','#a87748','#96683d'],'#5d3c26']:[da(),['#c2b6aa','#b0a398','#9d9086'],'#655a54']);back(()=>{
 // rừng gần: cây to sau lưng
 for(const x of TREES)if(vis(x,190))g.drawImage(bigTree(),x-150,GY-landAt(x)-424,300,430);for(const x of PINES)if(vis(x,90))g.drawImage(PINE(),x-60,GY-landAt(x)-224,120,230);
 cave(g);});const gap=()=>{for(let i=1;i<LV2.land.length;i++){const a=LV2.land[i-1][1],b=LV2.land[i][0];if(b-a<4||b<x0||a>x0+vw)continue;if(a===4560)water(g,a,b,bot+(zm?BK:0));else chasm(g,a,b,bot+(zm?BK:0))}};back(gap);
 for(const d of LV2.deck)if(vis((d[0]+d[1])/2,260))at(0,(d[0]+d[1])/2,()=>deck(g,d),d[2]);if(!zm)gnd(g,x0,vw,bot);
 for(const[a,b]of[[1700,1805],[3420,3530]])if(vis((a+b)/2)){if(zm)for(const z of[38,8,-22,-50])at(z,(a+b)/2,()=>leafHole(g,a,b));else leafHole(g,a,b)}for(const v of LV2.vine)if(vis(v[0]))at(3,v[0],()=>vineD(g,v),v[1]);
 for(const q of CA)at(-1,q[0],()=>{const t=(A.wt+q[1])%230,x=q[0];if(!vis(x))return;if(t>24&&t<62)for(let i=0;i<2;i++){g.beginPath();g.ellipse(x,GY+36,14+(t-24+i*12)*.7,5,0,0,7);g.lineWidth=3;g.strokeStyle='#fff';g.stroke()}const u=(t-60)/56;if(u>=0&&u<=1){g.save();g.translate(x,GY+40-Math.sin(u*3.14)*190);g.rotate((u<.5?-1:1)*(1-Math.sin(u*3.14))*1.2);blob(g,'M26 0Q8 -18 -14 -4L-32 -15L-28 0L-32 15L-14 4Q8 18 26 0Z','#ff8a4a',3);blob(g,'M-2 -9Q4 -20 12 -10Z','#ffb06a',2);dot(g,16,-3,3,'#fff');dot(g,17,-3,1.7,INK);line(g,[[-6,-6],[-6,6]],2.4,'#ffd0a0');line(g,[[2,-8],[2,8]],2.4,'#ffd0a0');g.restore()}});
 if(A.mv)for(const m of A.mv)if(vis((m[0]+m[1])/2))at(0,(m[0]+m[1])/2,()=>logD(g,m));
 const hx=LV2.horse;back(()=>{if(vis(140,200))X.gate(g,140,'Bìa rừng','#4f9a45');if(vis(5760,150)){const Y=GY;line(g,[[5760,Y],[5760,Y-96]],11,INK);line(g,[[5760,Y],[5760,Y-96]],6,'#a8693a');blob(g,`M5700 ${Y-132}L5806 ${Y-132}L5834 ${Y-110}L5806 ${Y-88}L5700 ${Y-88}Z`,'#f2dcae',3);g.font='800 17px "Be Vietnam Pro",sans-serif';g.textAlign='center';g.fillStyle=INK;g.fillText('Lên núi',5758,Y-104)}
 flag(g,1);flag(g,2);
 // quán ngựa
 if(vis(hx,260)){const Y=GY;for(const x of[hx+30,hx+190]){line(g,[[x,Y],[x,Y-150]],11,INK);line(g,[[x,Y],[x,Y-150]],6,'#a8693a')}blob(g,`M${hx+4} ${Y-142}L${hx+110} ${Y-196}L${hx+216} ${Y-142}Z`,'#e2b45c',3.2);g.beginPath();g.roundRect(hx+56,Y-140,108,28,6);g.lineWidth=5;g.strokeStyle=INK;g.stroke();g.fillStyle='#fff6e6';g.fill();g.font='800 15px "Be Vietnam Pro",sans-serif';g.textAlign='center';g.fillStyle=INK;g.fillText('Quán ngựa',hx+110,Y-121);man(g,LANG[3],hx+150,stand(tick/60),-1,'win',{hat:'non'})}});
 const hs=f.horse?null:A.horse||f.x<9800?(A.hx??hx):null;if(hs!=null&&vis(hs))at(16,hs,()=>{g.save();g.translate(hs,GY-landAt(hs));dot(g,0,3,62,'#1a0a2045',9);g.scale(A.horse?1:1,1);drawHorse(g,{});g.restore();},Lh(hs));
 for(const q of A.chest)if(vis(q.x))at(-1,q.x,()=>chest(g,q.x,GY-q.b,.62,q.o?1:0),q.b);
 for(const q of A.food)if(!q.got&&vis(q.x))at(-2,q.x,()=>{const y=GY-q.b-(q.fl||0)-32+Math.sin(tick*.08+q.x)*5;dot(g,q.x,y,35,'#fff6a855');prop(g,q.k,q.x,y,0,1.05)},q.b);
 for(const q of A.clue)if(!q.got&&vis(q.x))at(-2,q.x,()=>{const y=GY-q.b-40+Math.sin(tick*.07+q.x)*5;for(let i=0;i<8;i++){const a=i*.785+tick*.02;line(g,[[q.x+Math.cos(a)*36,y+Math.sin(a)*36],[q.x+Math.cos(a)*46,y+Math.sin(a)*46]],4,'#ffe36e')}dot(g,q.x,y,33,'#fff6a888');prop(g,q.k,q.x,y,Math.sin(tick*.05)*.12,1)},q.b);
 const foe1=(x,y,face,fl,fn)=>{g.save();g.translate(x+(fl?(tick%2?3:-3):0),GY-y);g.scale(face,1);fn();g.restore()};
 if(B&&B.st!=='het'&&vis(B.x,360))at(B.z,B.x,()=>{if(B.st==='ngam'){const q=Math.min(1,B.t/24);g.globalAlpha=.35+.25*Math.sin(tick*.5);dot(g,B.tx,GY-TOP+8,100*q,'#ff4b3e',13*q);g.globalAlpha=.6;dot(g,B.tx,GY-TOP+8,80*q,'#1a0a20',10*q);g.globalAlpha=1}else if(B.st!=='dau'&&B.st!=='day'){const s=Math.max(.4,1-(B.y-TOP)/420);dot(g,B.x,GY-TOP+6,105*s,'#1a0a2050',12*s)}
  const Y=B.st==='dau'||B.st==='day'?TOP+(B.st==='day'?Math.max(0,250-B.t*7):250):B.y;foe1(B.x+(B.st==='dau'?150:0),Y,B.face,B.flash,()=>{if(B.flash>3)g.globalAlpha=.7;bossD(g,B)})},TOP);
 for(const e of A.foes)if(vis(e.x))at(e.z,e.x,()=>{const gr=Math.max(0,floorUnder(e.x,e.y+6));if(e.st!=='di')dot(g,e.x,GY-gr+5,e.box[0]*.9,'#1a0a2040',6);if(['ngam','gu'].includes(e.st)&&e.t<40){const y=GY-e.y-e.box[1]-26;g.font='34px Bangers,sans-serif';g.textAlign='center';g.lineWidth=8;g.strokeStyle=INK;g.strokeText('!',e.x,y);g.fillStyle='#ff4b3e';g.fillText('!',e.x,y)}
  foe1(e.x,e.y,e.face,e.flash,()=>{g.scale(1.14,1.14);if(e.st==='di')g.globalAlpha=Math.max(0,1-e.t/80);if(e.st==='troi'&&e.t>8){g.rotate(Math.sin(tick*.6)*.1)}(e.k==='soc'?socD:e.k==='lon'?lonD:crowD)(g,e);if(e.st==='troi')for(const y of[-14,-26]){g.beginPath();g.ellipse(0,y,e.box[0]*.7,7,0,0,7);g.lineWidth=7;g.strokeStyle=INK;g.stroke();g.lineWidth=4;g.strokeStyle='#dba85a';g.stroke()}});
  if(e.k==='qda'&&e.st==='bay'&&e.cd<40){g.save();g.translate(e.x+4,GY-e.y+16);blob(g,'M-14 4L-13 -7L-4 -13L8 -12L14 -2L10 9L-3 13Z','#9a8f8a',3);g.restore()}},Math.max(0,floorUnder(e.x,e.y+6)));
 if(A.mate&&A.mate.hp>0&&A.phase!=='win'){const q=A.mate.f;at(q.z,q.x,()=>{one(g,q);nameTag(g,q.x,GY-tot(q)-205*q.c.h-(q.horse?58:0),q.nm,A.mate.hp,'#fff')},q.b)}
 for(const h of A.pup)if(h.on&&vis(h.x,200)){if(h.hp<=0&&h.st!=='down')h.st='down';at(h.z,h.x,()=>{one(g,h);nameTag(g,h.x,GY-tot(h)-(h.hp>0?208*h.c.h+(h.horse?58:0):80),h.nm,h.hp,'#8fe3ff')},h.b);for(const p of h.pj||[])at(p[3],p[1],()=>projD(g,{k:p[0]?'non':'da',x:p[1],y:p[2],rot:tick*.3,r:14}),GY-p[2])}
 const kx=vw/cw,hh=f.c.h/kx,XX=(f.x-x0)/kx,YY=(GY-tot(f)-(zm?f.z:0)-y0)/kx;f.sb=[XX-34*hh,XX+34*hh,YY-190*hh,YY-10*hh];
 if(!(f.inv>0&&f.st!=='down'&&tick%8<3))at(f.z,f.x,()=>{const iv=f.inv;f.inv=0;if(A.phase==='win'){const j=Math.abs(Math.sin(A.pt*.13))*26;g.save();g.translate(0,-f.b);man(g,f.c,f.x,yay(tick/60),1,'win',{y:j});g.restore();if(A.mate){g.save();g.translate(0,-TOP);man(g,A.mate.f.c,f.x-86,yay(tick/60,2),1,'win',{y:26-j});g.restore()}}else one(g,f);f.inv=iv},Math.max(0,f.b));
 if(A.talk?.k==='gap'||A.phase==='win')at(f.z-1,f.x,()=>{const q=ss((A.boss.t-60)/40),x=lerp(12330,f.x+66,A.phase==='win'||A.boss.t>100?1:q),y=lerp(GY-TOP-214,GY-TOP,q)-Math.abs(Math.sin(tick*.14))*12;kidD(g,x,y-4,1.1,0,1,-1);if(A.phase==='win')love(g,f.x+30,GY-TOP-200,tick/60,6)},TOP);
 if(f.dn2&&coop()&&A.rev>0)at(f.z-1,f.x,()=>{g.beginPath();g.arc(f.x,GY-tot(f)-110,24,-1.57,-1.57+6.28*A.rev/110);g.lineWidth=9;g.strokeStyle='#5fd07a';g.stroke()},Math.max(0,f.b));
 for(const p of G.proj)at(p.z??f.z,p.x,()=>projD(g,p),GY-p.y);if(A.rope)at(f.z-1,f.x,()=>ropeD(g,f),Math.max(0,f.b));for(const s of A.shot)if(vis(s.x))at(s.z,s.x,()=>shotD(g,s),s.k==='lan'?Lh(s.x):s.y);
 if(A.lock)for(const x of A.lock){if(zm){fenceZ(g,x,at,Lh(x));continue}const b=landAt(x);g.save();g.translate(0,-Math.max(0,b));fence(g,x);g.restore()}
 flush();
 if(A.warn>A.t){const X1=x0+vw-60,Y1=y0+vh*.36;g.font='64px Bangers,sans-serif';g.textAlign='center';g.lineWidth=12;g.strokeStyle=INK;if(tick%14<9){g.strokeText('!',X1,Y1);g.fillStyle='#ff4b3e';g.fillText('!',X1,Y1)}}
 if(B&&B.st==='quat'&&B.t>40)for(let i=0;i<9;i++){const u=(tick*.03+hz(i))%1,x=B.x+B.face*(60+u*760),y=GY-TOP+(zm?36:-20)-hz(i,2)*(zm?250:190);g.globalAlpha=.7*(1-u);line(g,[[x,y],[x+B.face*70,y]],5,'#fff');g.globalAlpha=1}
 for(const q of A.bits){const y=GY-q.y,a=q.a;g.globalAlpha=Math.max(0,Math.min(1,(q.k==='long'?90:54)/12-a/12));if(q.k==='rom'){g.save();g.translate(q.x,y);g.rotate(q.r+a*.2);line(g,[[-9*q.s,0],[9*q.s,0]],4,'#f2b632');g.restore()}else if(q.k==='nuoc')dot(g,q.x,y,6*q.s,'#bfefff');else if(q.k==='xu')prop(g,'xu',q.x,y,0,.7);else prop(g,'feather',q.x,y,q.r+Math.sin(a*.15),.4*q.s)}g.globalAlpha=1;
 for(const d of G.dust){d.a++;d.x+=d.vx;d.y+=d.vy;d.vy+=.4;d.c==='star'?prop(g,'star',d.x,d.y,d.a*.2+d.r,.8*(1-d.a/26)):dot(g,d.x,d.y,Math.max(.1,7*(1-d.a/26)),d.c)}G.dust=G.dust.filter(d=>d.a<26);
 const hy=GY-tot(f)-(zm?f.z:0)-205*f.c.h-(f.horse?58:0);
 if(A.talk&&A.talk.t>8&&A.talk.i<A.talk.l.length){const[w,t]=A.talk.l[A.talk.i],wi=w==='k'?0:1,q=A.mate?.f;if(w==='d')bub(g,B.x+B.face*40,GY-(B.st==='day'?TOP:B.y)-(B.z||0)-205,t);else if(w==='q')bub(g,f.x+66,GY-TOP-90,t);else{const h=coop()?all().find(h=>h.nm===CREW[wi].n)||f:wi===A.who||!(A.mate.hp>0)?f:q;bub(g,h.x,GY-tot(h)-(zm?h.z||0:0)-205*h.c.h,t)}}
 else if(A.say)bub(g,f.x+f.face*10,hy,A.say.s);if(A.say2)bub(g,12330,GY-TOP-300,A.say2.s);if(A.far&&A.far.t<200&&!A.boss&&A.phase==='play'){A.far.t++;bub(g,x0+vw-130,y0+vh*.3,'Mẹ ơi! Bố ơi!')}
 g.setTransform(dpr,0,0,dpr,0,0);drawPops(g,p=>[(p.x-x0)/kx,(p.y-y0)/kx],cw,topPad());
 if(A.phase==='play'&&!A.lock&&f.hp>0&&tick%60<38){g.save();g.translate(cw-44-INS.r,ch*.42);g.lineJoin='round';blob(g,'M-20 -9L2 -9L2 -22L24 0L2 22L2 9L-20 9Z','#ffd23f',3);g.restore()}};
const projD=(g,p)=>{if(p.k==='non'){g.save();g.translate(p.x,p.y);g.scale(1,.62+.2*Math.sin(tick*.9));g.rotate(tick*.5);dot(g,0,0,33,INK);dot(g,0,0,29,'#f4e2ae');for(const r of[22,14,6]){g.beginPath();g.arc(0,0,r,0,7);g.lineWidth=2;g.strokeStyle='#c9a35a';g.stroke()}line(g,[[0,0],[28,0]],3,'#d8a24a');g.restore()}else drawDa(g,p)};

// ---------- Thanh máu ----------
let hk='';
LV2.hud=full=>{A=window.ADV.A;const f=G.f[0],b=A.boss&&!['dau','day','bay2','het'].includes(A.boss.st)?A.boss:null;$('h0').style.transform=`scaleX(${Math.max(0,f.hp)/100})`;$('g0').style.transform=`scaleX(${Math.max(0,f.gh)/100})`;$('m0').style.transform=`scaleX(${f.mt/100})`;$('mt0').classList.toggle('rdy',f.mt>=WPN[A.wpn].mt);$('mt0').classList.toggle('tired',!!f.tired);$('h0').closest('.side').classList.toggle('low',f.hp<25);
 if(b){$('h1').style.transform=`scaleX(${b.hp/b.max})`;$('g1').style.transform=`scaleX(${b.gh/b.max})`}const k=A.num+'|'+!!b+f.nm;if(full||k!==hk){hk=k;$('n0').textContent=f.nm;$('n1').textContent=b?'Đại Bàng Núi':'';$('w0').innerHTML=$('w1').innerHTML='';app.classList.toggle('boss1',!!b);$('clock').innerHTML='<u class="ic2"></u>'+A.num+'/5';$('clock').setAttribute('aria-label','Đã nhặt '+A.num+' trên 5 dấu vết')}};

// ---------- Nút ----------
{const p0=press;press=function(pl,k,on){if(k==='e'){if(on&&G?.adv&&!paused&&window.ADV.A?.n===2){A=window.ADV.A;A.ws++;wpnOf();X.sick();tip('Chiêu: '+WPN[A.wpn].n,1600)}return}p0(pl,k,on)}}
KEYS.KeyE=[0,'e'];
{const st=document.createElement('style');st.textContent=`.adv .key[data-k=e]{grid-column:3;height:40px;min-height:0;align-self:end;border-radius:14px;background:#ffd98a;font-size:12px;line-height:1}.adv .key[data-k=e] b{font:400 13px/1 Bangers,"Be Vietnam Pro",sans-serif}
.adv .key[data-k=s] svg,.adv .key[data-k=w] svg{display:block;margin:0 auto}.adv #clock .ic2{width:20px;height:26px;display:inline-block;background:#ffd23f;border:2px solid var(--ink);border-radius:50% 50% 45% 45%/60% 60% 40% 40%;rotate:14deg}`;document.head.append(st)}

// ---------- Phim ----------
Object.assign(FACE,{});
const C2=()=>({...K2,band:0}),doc={};
const thung=(g,x,y,kid,t)=>{if(kid)kidD(g,x,y-22,.8,Math.sin(t*3)*.08,kid>1);blob(g,`M${x-34} ${y-32}L${x+34} ${y-32}Q${x+30} ${y+2} ${x} ${y+2}Q${x-30} ${y+2} ${x-34} ${y-32}Z`,'#c98a4a',3);for(const q of[-22,-12])line(g,[[x-30,y+q],[x+30,y+q]],2.2,'#9a642c')};
const rungS=(g,cx=2000,l=0)=>{const A0=A;sky(g,cx);};
// phông: làng như ải 1, hoặc rừng núi của ải 2
const bgn=(g,cx)=>{const{x0,y0,vw,vh}=view;sky(g,cx);const c=cx<4500?dr():da();for(let x=Math.floor(x0/480)*480;x<x0+vw;x+=480)g.drawImage(c,x,GY,480.4,210);g.fillStyle=cx<4500?'#5d3c26':'#655a54';g.fillRect(x0-10,GY+205,vw+20,vh);line(g,[[x0-10,GY],[x0+vw+10,GY]],3.6,INK)};
const eagleAt=(g,x,y,s,o,f=1)=>{g.save();g.translate(x,y);g.scale(s*f,s);eagle(g,o);g.restore()};
const cay=(g,x)=>{const z=Math.min(1.1,(GY-view.y0-16)/424);g.drawImage(bigTree(),x-150*z,GY-424*z,300*z,430*z)};
const flap=(t,a=36)=>16+Math.sin(t*9)*a;
FILM.mo2=[{w:H,s:`Cú ${TEN.tr.h} lại kể tiếp đây! Cưới nhau rồi, ông ${TEN.tr.k} bà ${TEN.tr.t} sinh được em bé ${TEN.tr.q} kháu khỉnh.`,d(g,t){set0(g,{nha:-130});man(g,C2(),-40,stand(t),1,'win');man(g,T2,60,hug,-1,'win',BABY(0));owl(g,150,GY-250,t,.66);love(g,20,GY-210,t,5)}},
 {w:H,s:`Ngày mùa, mẹ ${TEN.tr.t} đặt bé vào thúng rồi gánh ra đồng cùng đi cấy.`,d(g,t){set0(g,{p:.3});ruong(g,0);const x=-190+Math.min(t,5)*52,ps={...wk(t),aF:[150,60],aB:[-60,-40]};man(g,T2,x,ps,1,'win',{hat:'non',front(g2){const s=Math.sin(t*9)*4;line(g2,[[-96,-128],[96,-128]],11,INK);line(g2,[[-96,-128],[96,-128]],6.4,'#a8693a');for(const q of[-1,1]){line(g2,[[q*90,-126],[q*90-22,-60+s]],2.6,INK);line(g2,[[q*90,-126],[q*90+22,-60+s]],2.6,INK)}thung(g2,-90,-30+s,0,t);thung(g2,90,-30+s,2,t)}});ruong(g,1);owl(g,150,GY-260,t,.55)}},
 {w:H,s:`Mẹ cấy lúa dưới ruộng, bé ${TEN.tr.q} ngồi chơi con quay gỗ ở gốc đa mát rượi.`,d(g,t){set0(g,{p:.6});cay(g,150);thung(g,40,GY,0,t);kidD(g,120,GY-4,1,Math.sin(t*3)*.07,0);g.save();g.translate(70,GY-22);g.rotate(Math.sin(t*20)*.1);g.scale(Math.cos(t*16)>.0?1:-1,1);prop(g,'quay',0,0,0,.8);g.restore();man(g,T2,-120,{...ask(t),l:46+Math.sin(t*3)*8,aF:[30,20],aB:[20,20]},-1,'calm',{hat:'non'});for(let i=0;i<9;i++){const x=-230+i*22;for(const q of[-4,0,4])line(g,[[x,GY+4],[x+q*1.6,GY-20]],3,'#6cc04a')}}},
 {w:H,s:'Bỗng có bóng đen sà xuống! Đại Bàng Núi tưởng bé là chim non lạc mẹ.',d(g,t){set0(g,{p:.9});cay(g,150);const q=ss((t-.8)/1.6),up=ss((t-3)/2),x=lerp(-300,110,q)+up*130,y=lerp(GY-380,GY-52,q)-up*260;dot(g,lerp(-200,110,q)+up*130,GY+5,90*(1-up*.5),'#1a0a2055',12);if(t<3)kidD(g,112,GY-4,1,0,1);eagleAt(g,x,y,1.05,{w:flap(t),gr:1,open:t<3});if(t>=3)kidD(g,x+22,y+62,1,Math.sin(t*5)*.14,1);if(t>3.3)bub(g,Math.min(x,view.x0+view.vw-150)-(view.vh<470?190:0),y-150<view.y0+90?view.y0+(view.vh<470?170:110):y-150,'Mẹ ơi, con bay này!')},a:'dai'},
 {w:`Bà ${TEN.tr.t}`,s:`Trời ơi, con tôi! Ông ${TEN.tr.k} ơi, chim bắt mất con rồi!`,d(g,t){set0(g,{p:1});const x=lerp(40,260,ss(t/5));const ey=Math.max(view.y0+120,GY-310-t*6);eagleAt(g,x,ey,.5,{w:flap(t),gr:1});kidD(g,x+12,ey+36,.5,Math.sin(t*5)*.14,1);man(g,T2,-60,{...POSE.up,aF:[128+Math.sin(t*12)*8,4],l:-4},1,'hurt',{hat:'non'});const X1=Math.min(-130,-360+t*120);man(g,C2(),X1,X1<-130?wk(t*1.3):point(t),1,'angry')},a:'big'},
 {w:H,s:`Đường lên hang xa lắm: băng qua rừng, vượt suối, leo núi. Đi thôi, ${TEN.tr.h} bay theo kể chuyện và mách đường!`,d(g,t){bgn(g,6800);const s=ss(t/4);g.save();g.translate(0,0);man(g,K2,-90+s*40,wk(t),1,'angry');man(g,T2,-180+s*40,wk(t+.5),1,'angry');g.restore();eagleAt(g,-190-t*3,Math.max(view.y0+90,GY-330),.34,{w:flap(t)});owl(g,40,GY-250,t,.7,1)},a:'win'}];
FILM.ket2=[{w:`Bà ${TEN.tr.t}`,s:'Con ơi! Mẹ đây rồi, mẹ đây rồi!',d(g,t){bgn(g,11900);man(g,T2,-10,hug,1,'win',{front(g2){kidD(g2,40,-84,.95,Math.sin(t*4)*.06,1,-1)}});man(g,K2,-110,yay(t),1,'win',{y:Math.abs(Math.sin(t*6))*18});eagleAt(g,170+t*8,Math.max(view.y0+90,GY-250-t*10),.5,{w:flap(t)});love(g,20,GY-215,t,7)},a:'win'},
 {w:H,s:`Trời tối, cả làng đốt đuốc ra đón. Bé ${TEN.tr.q} về rồi, bà con ơi!`,d(g,t){set0(g,{n:1,nha:-170,z:3});LANG.forEach((c,i)=>man(g,c,90+i*52,clap(t,i),-1,'win',{front(g2){const f=Math.sin(t*14+i)*3;line(g2,[[46,-60],[54,-140]],9,INK);line(g2,[[46,-60],[54,-140]],5,'#8a5a2f');dot(g2,55,-156,22,'#ffb02e55');dot(g2,55,-154,11,'#ff8a2e',17+f);dot(g2,55,-150,6,'#ffe36e',10+f)}}));const x=Math.min(-20,-250+t*80),w=x<-20?wk(t):stand(t);man(g,K2,x-76,w,1,'win');man(g,T2,x,x<-20?{...wk(t),...{aF:hug.aF,aB:hug.aB}}:hug,1,'win',{front(g2){kidD(g2,38,-84,.92,0,2,-1)}})},a:'done'},
 {w:`Bà ${TEN.tr.b}`,s:'Con rể ta giỏi thật! Mổ gà, nấu xôi, cả làng ăn cỗ!',d(g,t){set0(g,{n:1,nha:0,z:3.6});for(let i=-5;i<6;i++){const x=i*80,y=GY-250+Math.abs(i%2)*14;line(g,[[x-40,GY-262],[x,y],[x+40,GY-262]],2,INK);dot(g,x,y+14,13,INK,16);dot(g,x,y+14,10.5,'#ffb02e',13.4);dot(g,x,y+14,4,'#fff3b0',8)}man(g,LANG[0],-200,clap(t),1,'win');man(g,LANG[1],200,clap(t,2),-1,'win');man(g,K2,-96,stand(t),1,'win');man(g,VAI5,96,yay(t),-1,'win');const y=GY;line(g,[[-120,y-46],[120,y-46]],17,INK);line(g,[[-120,y-46],[120,y-46]],11,'#a8452f');for(const x of[-96,96]){line(g,[[x,y-42],[x,y]],11,INK);line(g,[[x,y-42],[x,y]],6,'#a8693a')}for(const[x,c]of[[-80,'#f2b632'],[-30,'#fff'],[24,'#c9642f'],[78,'#8fce4f']]){dot(g,x,y-56,24,INK,8);dot(g,x,y-57,21.5,'#fff',6);dot(g,x,y-64,13,c,8)}prop(g,'banh',0,y-74,0,.7);kidD(g,-22,y-2,.0,0)},a:'win',loop:['win',3]},
 {w:`Ông ${TEN.tr.k}`,s:'Hức... Hôm nay vui quá! Bà nó ơi, tôi yêu bà nhất làng!',d(g,t){set0(g,{n:1,nha:0,z:3.6});const s=Math.sin(t*2.4)*9;man(g,K2,-26,{...ask(t),l:8+s,aF:[62,46],aB:[70,20]},1,'win',{back(g2){dot(g2,-6,-4,0,'#0000')}});dot(g,-26+14+s*1.3,GY-132,0,'#0000');man(g,T2,58,{...hug,l:-s*.4},-1,'win');love(g,20,GY-210,t,8);for(let i=0;i<3;i++){const q=(t*.5+i/3)%1;g.globalAlpha=1-q;dot(g,-44+Math.sin(t*3+i)*12,GY-215-q*50,5+q*5,'#fff8');g.globalAlpha=1}if(t%2<.9)bub(g,-40,GY-200,'Hức!')}},
 {w:H,s:`Khuya rồi, tắt đèn đi ngủ thôi. ${TEN.tr.h} nhắm mắt, không nhìn gì đâu nhé!`,d(g,t){set0(g,{n:1,nha:-70,z:4});const on=t<1.4;if(!on){g.fillStyle='#10123a99';g.fillRect(view.x0-20,view.y0-20,view.vw+40,view.vh+40)}else dot(g,-10,GY-80,24,'#ffe36e88');const c=CHARS[byId('cumun')];g.save();g.translate(150,GY-120);g.scale(-1,1);drawFighter(g,c,{...POSE.idle,lF:[34,-60],lB:[20,-60]},{f:'win',face:-1,flap:on?0:-70});g.restore();if(!on){for(const x of[136,158]){g.save();g.translate(x,GY-198);g.rotate(x>150?-.4:.4);dot(g,0,0,15,INK,20);dot(g,0,0,12.4,'#b98a5a',17.4);g.restore()}for(let i=0;i<3;i++){const q=(t*.35+i/3)%1;g.globalAlpha=Math.sin(q*3.14);g.font=`${18+q*22}px Bangers`;g.lineWidth=6;g.strokeStyle=INK;g.strokeText('Z',-40+q*40,GY-170-q*90);g.fillStyle='#fff';g.fillText('Z',-40+q*40,GY-170-q*90);g.globalAlpha=1}}}},
 {w:H,s:'Ò ó o! Sáng sau gà gáy, cả nhà nghe tiếng khóc: oe oe oe!',d(g,t){set0(g,{p:.1,nha:-60,z:3.8});const j=Math.max(0,Math.sin(t*3))*5;g.save();g.translate(130,GY-j);g.scale(-1.5,1.5);line(g,[[-4,-12],[-4,0]],4,'#e08b1d');line(g,[[6,-12],[6,0]],4,'#e08b1d');for(const[a,c]of[[-34,'#2f7a4a'],[-24,'#2f5fb8'],[-14,'#d8362f']])blob(g,`M-14 -24Q${a-14} -60 ${a} -22Q-22 -14 -14 -24Z`,c,2.2);blob(g,'M-20 -24Q-14 -8 6 -10Q24 -14 22 -46L8 -44Q0 -28 -20 -24Z','#c9642f',2.6);dot(g,15,-50,11,INK);dot(g,15,-50,8.6,'#e89a3a');blob(g,'M8 -58L10 -70L15 -62L20 -70L22 -58Z','#d8362f',2);blob(g,'M24 -52L36 -47L24 -44Z','#f2b632',2);dot(g,18,-52,2,INK);g.restore();if(t<2.6)bub(g,130,GY-120,'Ò ó o!');else if(t%1.3<.9)bub(g,-60,GY-190,'Oe oe oe!')},a:'ga',loop:['oe',2.2,2.6]},
 {w:`Ông ${TEN.tr.k}`,s:`Nhanh thế nhỉ! Nhà mình có thêm con gái rồi. Chào mừng em bé ${TEN.tr.o}!`,d(g,t){set0(g,{p:.2,nha:-90,z:3.4});man(g,T2,-20,hug,1,'win',BABY(t<1.6));man(g,C2(),92,yay(t),-1,'win',{y:Math.abs(Math.sin(t*6))*16});kidD(g,170,GY-3,1,0,2,-1);love(g,30,GY-220,t,7);petals(g,t,18);owl(g,-150,GY-245,t,.6,1);if(t>2.4)bub(g,168,GY-92,'Em ơi!')},a:'win'},
 {w:H,s:`Nhà bốn người, vui gấp bốn. Chuyện sau thế nào, hẹn gặp lại ở ải 3! ${TEN.tr.h} chào cả nhà.`,d(g,t){set0(g,{p:.5,nha:-150});owl(g,40,GY-170,t,1.15);petals(g,t,20)},a:'done'}];
LV2.outro=()=>X.film('ket2',()=>{show('fight');app.classList.add('adv');X.sick();A.phase='xong';LV2.result()});
LV2.intro=(end)=>X.film('mo2',end||(()=>X.advLevel(0,0,2)));
LV2.result=()=>{A=window.ADV.A;const two=A.chest.every(c=>c.o),cl=A.num>=5,clean=!A.down&&!A.lost,st=1+(two&&cl)+clean,first=!P.adv?.[2],got=(first?150:50)+A.xu;P.adv={...P.adv,2:Math.max(st,P.adv?.[2]||0)};P.coins+=got;P.earned+=got;save();showCoins();const s=Math.round(A.time/60);sfx('win');
 dlg(`<h2>Xong ải 2!</h2><canvas id="advst" width="330" height="96" style="width:165px;margin:0 auto" aria-label="${st} sao"></canvas><p>Cứu được bé ${TEN.tr.q}, nhặt ${A.num}/5 dấu vết, mở ${A.chest.filter(c=>c.o).length}/3 hòm xu, hết ${Math.floor(s/60)} phút ${s%60} giây.</p><p class="note">Sao thứ hai: đủ 5 dấu vết và 3 hòm xu. Sao thứ ba: không ai gục lần nào.</p><p class="got">Nhận ${coin('+'+got)} Đang có ${coin(P.coins)}</p><button class="big" data-adv="map2">Về bản đồ</button><div class="row"><button data-adv="shop">Cửa hàng</button><button data-adv="again2">Chơi lại ải 2</button></div>`);
 X.stars(st)};
window.AI2={get A(){return A},CREW,drawHorse,kidD,eagle,dressUp,wpnOf,openC,getClue,dmgFoe,dmgBoss,grabMe,mk,TALK,BX,W0,one,talk,bgn,nameTag,nut,projD};
})();
