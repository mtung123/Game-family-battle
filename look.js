// ---------- Trang bị trước trận: tối đa 4 tuyệt chiêu, màu tóc, quần áo, giáp, vũ khí đeo lưng ----------
// Dùng chung cho bản 2D và 3D (hai file giống hệt nhau). Ngoại hình chỉ để đẹp, không đổi sức mạnh.
// Gói gửi qua mạng: L = [[số thứ tự nhân vật có chiêu đó, ...], màu tóc, quần áo, giáp, vũ khí, kiểu tóc], 0 là như cũ.
const HAIRS=[['Như cũ'],['Đen','#17131a'],['Nâu','#7a4a28'],['Vàng','#f2c14a'],['Cam','#f07a22'],['Đỏ','#d92b34'],['Hồng','#ff6fb0'],['Tím','#8d4fe0'],['Xanh biển','#2b86f5'],['Xanh lá','#26ad62'],['Bạch kim','#e6e7ee'],['Khói','#8f939f',.12],['Khói xanh','#7391a8',.2],['Khói tím','#8f7fa6',.2]];
const STYS=[{n:'Kiểu cũ'},{n:'Tóc dài',k:'long'},{n:'Dài xoăn',k:'wavy'},{n:'Tóc xoăn',k:'curly'},{n:'Tóc xù',k:'afro'}];
const OUTS=[{n:'Như cũ'},
 {n:'Võ phục',c:{top:'#f6f1e4',pat:'gi',vc:'#c8242f',sleeve:'#c8242f',bot:'wide',bc:'#f6f1e4',shoe:'flip',sc:'#a9793f'}},
 {n:'Ninja',c:{top:'#23222f',pat:'gi',vc:'#34324a',sleeve:'#23222f',bot:'pants',bc:'#23222f',shoe:'shoe',sc:'#17161f',band:'#e8344a'}},
 {n:'Siêu nhân',c:{top:'#1f56d8',pat:'hero',sleeve:'#1f56d8',bot:'pants',bc:'#1f56d8',shoe:'shoe',sc:'#e8262f',cape:'#e8262f'}},
 {n:'Áo da',c:{top:'#f1f1f3',pat:'vest',vc:'#1f1d25',sleeve:'#1f1d25',bot:'pants',bc:'#2b3a58',shoe:'shoe',sc:'#1a181f'}},
 {n:'Rằn ri',c:{top:'#5d6b3a',pat:'army',sleeve:'#5d6b3a',bot:'pants',bc:'#4c5830',shoe:'shoe',sc:'#2a251f'}},
 {n:'Cầu thủ',c:{top:'#12a05c',pat:'jersey',num:'',sleeve:0,bot:'shorts',bc:'#ffffff',shoe:'shoe',sc:'#ffd23f'}},
 {n:'Hoàng gia',c:{top:'#5b2aa3',pat:'royal',sleeve:'#5b2aa3',bot:'pants',bc:'#f4efe2',shoe:'shoe',sc:'#2a1a20',cape:'#a3152f'}},
 {n:'Phi hành gia',c:{top:'#eef2f8',pat:'space',sleeve:'#eef2f8',bot:'pants',bc:'#dfe6f0',shoe:'shoe',sc:'#ff8a3d'}}];
const PLAIN={polo:0,num:0,vneck:0,mand:0,strap:0,strapW:0,quiver:0,puff:0,silk:0,flare:0,hem:0,gc:0,tt:0,pearls:0,lanyard:0,up:0};
// m màu giáp, t viền, g đá quý, lam: phiến xếp kiểu samurai, sp: gai, hn: sừng trên trán
const ARMS=[{n:'Không'},{n:'Giáp bạc',m:'#c9d3e0',t:'#6f7f98',g:'#38b6ff'},{n:'Giáp vàng',m:'#f6bd33',t:'#a8650f',g:'#e8262f'},{n:'Samurai',m:'#b8222e',t:'#2a1c26',g:'#ffd23f',lam:1,hn:1},{n:'Rồng đen',m:'#35323f',t:'#e8402a',g:'#ff6a2a',sp:1,hn:1},{n:'Băng giá',m:'#93dcff',t:'#2f7fd0',g:'#ffffff',sp:1}];
const BACKS=[{n:'Không'},{n:'Song kiếm',k:'sk'},{n:'Đại đao',k:'dd'},{n:'Búa chiến',k:'bua'},{n:'Khiên tròn',k:'khien'},{n:'Cung tên',k:'cung'},{n:'Phi tiêu lớn',k:'sao'}];

function cleanL(i,L){const n=(v,a)=>Number.isInteger(v)&&v>0&&v<a.length?v:0;if(!Array.isArray(L))L=[];
  const m=[...new Set(Array.isArray(L[0])?L[0]:[])].filter(k=>Number.isInteger(k)&&k>=0&&k<CHARS.length).slice(0,4);
  return[m.length?m:[i],n(L[1],HAIRS),n(L[2],OUTS),n(L[3],ARMS),n(L[4],BACKS),CHARS[i].bird?0:n(L[5],STYS)]}
// lưu theo tên nhân vật, để thêm bớt nhân vật sau này không bị lệch
let LOOKS=null;const looks=()=>LOOKS??=store.get('look',{});
function myL(i){const q=looks()[CHARS[i].id];return cleanL(i,q&&[(q.m||[]).map(byId),q.h,q.o,q.a,q.w,q.s])}
function setL(i,L){looks()[CHARS[i].id]={m:L[0].map(k=>CHARS[k].id),h:L[1],o:L[2],a:L[3],w:L[4],s:L[5]};store.set('look',LOOKS)}
const plainL=L=>!L||!(L[1]||L[2]||L[3]||L[4]||L[5]);
// Nhân vật sau khi thay đồ: giữ nguyên khuôn mặt, dáng người và chỉ số
function dress(c,L){if(plainL(L))return c;const o={...c,lk:L.slice(1).join()},h=HAIRS[L[1]][1],t=OUTS[L[2]].c;
  if(L[5]&&!c.bird){o.hair=STYS[L[5]].k;o.curl=o.clip=0;if(c.hair==='white')o.hc='#d9d6d2'}
  if(h){if(c.bird)o.top=h;else{o.brow=c.brow||((c.kid??c.h<.9)?'#2e211e':c.hc||'#2a2026');o.hc=h;o.dye=HAIRS[L[1]][2]||.55;o.hl=o.grey=o.salt=0}}
  if(t){if(c.bird)Object.assign(o,{scarf:t.cape||t.vc||t.top,cape:t.cape});else{const b=c.band;Object.assign(o,PLAIN,t);if(b&&!t.band)o.band=b;if(c.bot==='dress'||c.bot==='gown')o.bag=c.bag}if(!c.bird)o.sash=0}
  if(L[3])o.armor=ARMS[L[3]];if(L[4]){o.bk=BACKS[L[4]].k;o.quiver=0}return o}

// ---------- Đổi chiêu trong trận ----------
function setMv(f,k){const l=f.mvs||[f.i];k=l[k]===undefined?0:k;const m=CHARS[l[k]];f.mi=k;f.c.k=m.k;f.c.prop=m.prop;f.c.mv=m.mv;f.c.pre=m.pre}
const wantMv=(f,n)=>{if(n.mi!==undefined&&n.mi!==(f.mi||0)&&f.st!=='sp')setMv(f,n.mi)};
let ME=null; // trang bị của người đang chơi ở trận này
const mvOf=()=>S.mode==='net'||S.mode==='ffa'?ME?.[0]||[]:[];
function moveKey(k){const l=mvOf(),n=k==='mn'?((S.mi||0)+1)%l.length:+k.slice(1);if(l[n]===undefined||l.length<2)return;S.mi=n;if(!NET&&G.ffa)meF().in.mi=n;
  document.querySelectorAll('#pads .mv').forEach((b,i)=>b.classList.toggle('on',i===n));if(!app.classList.contains('touch'))say(CHARS[l[n]].mv,700)}
const movesHTML=()=>{const l=mvOf();return l.length<2?'':`<div class="mvs${l.length>4?' many':''}">${l.map((i,k)=>`<div class="key mv${k===(S.mi||0)?' on':''}" role="button" aria-label="Chiêu ${CHARS[i].mv}" data-p="0" data-k="m${k}"><canvas data-mi="${i}"></canvas></div>`).join('')}</div>`};
// hình nhỏ của chiêu: đạo cụ của chiêu đó trên nền màu
const MCOL=['#ff8fb4','#7fe9ff','#ffd23f','#9dff8a','#d3b3ff','#ffb070'];
function moveIcon(c,i){const s=c.width=c.height=88,g=c.getContext('2d'),m=CHARS[i],k=m.prop||'katana',z={kiss:.72,katana:.62,arrow:.95,ebasket:1.1,feather:1.25,thumb:.8,drill:1.15,lixi:1.45,arrow2:1,ball:1.4,dragon:.8,quake:.95,water:1.1}[k]||1.05;
  const q=g.createRadialGradient(s/2,s/2,4,s/2,s/2,s*.62);q.addColorStop(0,'#fff');q.addColorStop(1,MCOL[i%MCOL.length]);g.fillStyle=q;g.fillRect(0,0,s,s);g.translate(s/2,s/2);
  if(m.k==='katana'){for(const a of[-.55,-.95,-1.35]){g.save();g.rotate(a);prop(g,k,-26,0,0,z);g.restore()}return}
  if(m.k==='beam'){for(const y of[-9,9])for(const[w,t]of[[13,'#ff8a3d'],[6,'#fff6d0']])line(g,[[-34,y*.5],[36,y*1.6]],w,t);return}
  if(m.k==='roo'){g.save();g.beginPath();g.rect(-44,-44,88,88);g.clip();g.translate(-19,116);g.scale(.84,.84);drawRoo(g,m,{l:0,A:[70,-112,90],B:[62,-104,90],r:0,arm:0,ear:0});g.restore();prop(g,'snow',-29,27,.2,.55);prop(g,'snow',30,-29,.5,.42);return}
  if(m.k==='spit'){prop(g,k,-10,-20,.5,.8);prop(g,k,14,2,.5,1.15);prop(g,k,-16,22,.5,.65);return}
  if(m.k==='tsun'){for(const[x,y,z]of[[-15,6,.8],[0,0,1],[17,8,.8]]){g.save();g.translate(x,y);g.scale(z,z);blob(g,'M-22 22C-20 -4 -8 -24 10 -22C22 -20 24 -8 15 -5C14 -12 5 -12 4 -2C3 10 12 18 22 22Z','#2f9fe8',2.4);line(g,[[-8,14],[-1,-6]],3,'#bfefff');dot(g,12,-20,5,'#fff');dot(g,19,-14,4,'#fff');g.restore()}return}
  if(m.k==='candy'){prop(g,'lolly',-9,-2,-.3,1);prop(g,'donut',20,-17,.2,.62);prop(g,'candy',18,20,-.3,.85);return}
  if(m.k==='chi'||m.k==='rain'&&0)g.scale(.8,.8);
  if(k==='rainbow'){['#ff4b3e','#ffd23f','#5fd07a','#4aa8ff'].forEach((t,j)=>{g.beginPath();g.arc(0,16,34-j*7,Math.PI,0);g.lineWidth=7;g.strokeStyle=t;g.stroke()});return}
  if(k==='silk'){for(const[y,t]of[[-12,'#ff6fa0'],[2,'#ffd45e'],[16,'#ff6fa0']]){g.beginPath();g.ellipse(0,y,30-Math.abs(y)*.4,9,0,.4,5.6);g.lineWidth=7;g.strokeStyle=t;g.stroke()}return}
  if(k==='vsign'){line(g,[[-19,-24],[0,24],[19,-24]],18,INK);line(g,[[-19,-24],[0,24],[19,-24]],11,'#ffd23f');return}
  prop(g,k,0,k==='quake'?16:0,k==='katana'||k==='arrow'?-.6:0,z)}

// ---------- Hình 2D của giáp, áo choàng, vũ khí sau lưng ----------
Object.assign(PAT,{
 hero(g,w,T){const d=PAT.d3,x=d?0:4,y=d?-34:-31;dot(g,x,y+1,14,INK);dot(g,x,y+1,12,'#ffd23f');blob(g,`M${x+4} ${y-7}L${x-7} ${y+2}L${x-1} ${y+2}L${x-3} ${y+10}L${x+8} ${y-1}L${x+1} ${y-1}Z`,'#e8262f',.8);line(g,[[-60,-6],[60,-6]],8,'#ffd23f')},
 army(g){for(let i=0;i<20;i++){const x=(i*23)%84-42,y=-54+(i*17)%62;dot(g,x,y,7+i%3*2,['#3a4425','#8a8a55','#2a2f1c'][i%3],4+i%2*2)}line(g,[[-60,-5],[60,-5]],7,'#2a251f')},
 royal(g,w,T){const x=PAT.d3?0:4;for(const y of[-40,-31,-22,-13]){line(g,[[x-11,y],[x+11,y]],3,'#ffd45e');dot(g,x-12,y,2.4,'#fff1c2');dot(g,x+12,y,2.4,'#fff1c2')}line(g,[[-60,-5],[60,-5]],6,'#ffd45e')},
 space(g,w,T){const x=PAT.d3?0:4;g.fillStyle='#2f6fe0';g.fillRect(x-13,-36,26,17);dot(g,x-7,-31,2.6,'#ff4b3e');dot(g,x,-31,2.6,'#ffd23f');dot(g,x+7,-31,2.6,'#5fe07a');line(g,[[x-9,-24],[x+9,-24]],2.6,'#bfe3ff');line(g,[[-60,-5],[60,-5]],6,'#ff8a3d')}});
const wavT=()=>Math.sin(tickOf()*.09);
function capeBack(g,c,w,T){const v=wavT()*4;blob(g,`M${w*.7} ${-T+1}L${-w*.7} ${-T-1}C${-w*1.9} ${-T+14} ${-w*2} ${-6+v} ${-w*2.7-v} ${26+v}Q${-w*2} ${24-v} ${-w*1.6} ${34}Q${-w*1.1} ${27+v} ${-w*.6} 34Q0 27 ${w*.5} 30Z`,c.cape);
  line(g,[[-w*.95,-T+12],[-w*1.5,-4+v],[-w*1.9,22+v]],2.4,shade(c.cape,.72));line(g,[[-w*.6,-T+16],[-w*.9,4],[-w*1,26]],2.4,shade(c.cape,.72))}
// trẻ con đeo đồ chơi: cùng hình nhưng bằng xốp màu tươi
function backW(g,c,w,T){const K=c.kid??c.h<.9,z=K?.86:1;g.save();g.lineCap=g.lineJoin='round';
  if(c.bk==='sk')for(const s of[-1,1]){g.save();g.translate(s*41*z,-T-20);g.scale(-s,1);g.rotate(.98);prop(g,K?s>0?'foam':'foam2':'katana',0,0,0,.98*z);g.restore()}
  else if(c.bk==='dd'){g.save();g.translate(24,2);g.scale(-1,1);g.rotate(-.88);prop(g,K?'foam':'dao',0,0,0,1.32*z);g.restore()}
  else if(c.bk==='bua'){g.save();g.translate(26,6);g.rotate(-2.26);line(g,[[0,0],[104*z,0]],12,INK);line(g,[[0,0],[104*z,0]],7,K?'#4aa8ff':'#7a4a2a');for(const x of[10,20,30])line(g,[[x,-3],[x+3,3]],3,'#ffd23f');g.translate(102*z,0);blob(g,'M-15 -30L15 -30L19 -18L15 -8L15 8L19 18L15 30L-15 30L-19 18L-15 8L-15 -8L-19 -18Z',K?'#ff8a4c':'#aab6c6',3);line(g,[[-15,0],[15,0]],10,K?'#ffd23f':'#6f7f98');dot(g,0,0,5,'#ffd23f');g.restore()}
  else if(c.bk==='khien'){g.translate(-w*1.05,-T+28);const R=32*z;dot(g,0,0,R+3,INK);dot(g,0,0,R,K?'#4aa8ff':'#c8242f');dot(g,0,0,R*.8,K?'#bfe3ff':'#8a5a36');for(let i=0;i<4;i++){const a=i*45*D+.4,X=Math.sin(a)*R*.8,Y=Math.cos(a)*R*.8;line(g,[[-X,-Y],[X,Y]],3.4,K?'#4aa8ff':'#5f3b22')}for(let i=0;i<8;i++)dot(g,Math.sin(i*45*D)*R*.9,Math.cos(i*45*D)*R*.9,2,'#ffe58a');dot(g,0,0,R*.36,INK);dot(g,0,0,R*.27,'#ffd23f');dot(g,-R*.08,-R*.08,R*.09,'#fff')}
  else if(c.bk==='cung'){for(const[x,a]of[[-6,-.5],[2,-.32],[10,-.15]]){g.save();g.translate(-w*.5+x,-10);g.rotate(a-Math.PI/2);prop(g,'arrow',44*z,0,0,.92*z);g.restore()}g.translate(-w*1.15,-26);g.rotate(Math.PI-.3);prop(g,'bow',0,0,0,1.16*z);line(g,[[-7,-57*z],[-7,57*z]],1.8,'#fff7d0')}
  else if(c.bk==='sao'){g.translate(-w*1.05,-T+18);g.rotate(.35+tickOf()*.004);const R=42*z;let d='';for(let i=0;i<8;i++){const a=i*45*D,r=i%2?R*.34:R;d+=(i?'L':'M')+Math.sin(a)*r+' '+-Math.cos(a)*r}blob(g,d+'Z',K?'#9d7bff':'#8f9db2',3);for(let i=0;i<4;i++){const a=i*90*D;line(g,[[Math.sin(a)*R*.3,-Math.cos(a)*R*.3],[Math.sin(a)*R*.8,-Math.cos(a)*R*.8]],2,'#ffffffaa')}dot(g,0,0,R*.22,INK);dot(g,0,0,R*.13,'#ffd23f')}
  g.restore()}
const cuff=(g,a,b,w,c)=>{g.lineCap='butt';line(g,[a,b],w,c);g.lineCap='round'};
function armLeg(g,k,a,lw,A,back){const f=back?.8:1,p=on(k,a,.16),q=on(k,a,.8);line(g,[p,q],lw+10,INK);line(g,[p,q],lw+5,shade(A.m,f));line(g,[on(k,a,.24),on(k,a,.74)],2.4,back?shade(A.m,.95):'#ffffff99');cuff(g,on(k,a,.78),on(k,a,.92),lw+5,shade(A.t,f));dot(g,k[0],k[1]+2,lw*.5+3.4,INK);dot(g,k[0],k[1]+2,lw*.5+.8,shade(A.t,f))}
function armArm(g,s,e,h,aw,A,back,a){const f=back?.8:1,p=on(e,h,.16),q=on(e,h,.74);line(g,[p,q],aw+11,INK);line(g,[p,q],aw+6,shade(A.m,f));for(const u of[.08,.7])cuff(g,on(e,h,u),on(e,h,u+.12),aw+6,shade(A.t,f));
  const r=aw*.5+8.5;g.save();g.translate(s[0],s[1]);g.rotate(-Math.max(-50,Math.min(50,a[0]*.4))*D);if(A.sp)for(const x of back?[-.9,-.3]:[-1,-.45,.1]){g.save();g.rotate(x);blob(g,`M-4 ${-r+4}L0 ${-r-7}L4 ${-r+4}Z`,shade(A.t,f),1.8);g.restore()}
  if(A.lam){for(let i=2;i>=0;i--){blob(g,`M${-r-i*1.6} ${-r*.5+i*7}Q0 ${-r*1.35+i*7} ${r+i*1.6} ${-r*.5+i*7}L${r+1+i*1.6} ${i*7+3}Q0 ${i*7-1} ${-r-1-i*1.6} ${i*7+3}Z`,shade(i%2?A.t:A.m,f),1.8)}}
  else{blob(g,`M${-r-2} 5C${-r-4} ${-r*1.35} ${r+4} ${-r*1.35} ${r+2} 5Q0 ${-1} ${-r-2} 5Z`,shade(A.m,f),2.4);g.beginPath();g.moveTo(-r-1,3.5);g.quadraticCurveTo(0,-2.5,r+1,3.5);g.lineWidth=3.6;g.strokeStyle=shade(A.t,f);g.stroke();if(!back)line(g,[[-r*.5,-r*.55],[r*.15,-r*.78]],2.6,'#ffffffb0')}g.restore()}
function armChest(g,c,w,T,A){const b=c.belly?1.5:1,x=4,lo=-14,W=w+2.5,P=`M${-W} ${-T+11}Q${-W} ${-T-1} ${-w*.55} ${-T-2}L-7 ${-T-2}Q${x} ${-T+10} 15 ${-T-2}L${w*.55} ${-T-2}Q${W} ${-T-1} ${W} ${-T+11}L${W*.95*b} ${lo-3}Q${x} ${lo+7} ${-W*.95*(c.belly?1.2:1)} ${lo-3}Z`,p=blob(g,P,A.m,2.6);
  g.save();g.clip(p);if(A.lam)for(let y=-T+12;y<lo+6;y+=7){line(g,[[-60,y],[60,y]],2.6,shade(A.t,1));for(let i=-6;i<7;i++)dot(g,x+i*8+(y&1)*4,y+3.5,1.2,'#ffd45e')}
  else{g.beginPath();g.moveTo(x-16*b,-T+16);g.quadraticCurveTo(x-13*b,-T+30,x,-T+29);g.quadraticCurveTo(x+13*b,-T+30,x+15*b,-T+16);g.lineWidth=2.4;g.strokeStyle=shade(A.m,.68);g.stroke();line(g,[[x,-T+29],[x,lo+8]],2.4,shade(A.m,.68));line(g,[[x+w*.62,-T+8],[x+w*.66,lo-6]],3.4,'#ffffff9c')}
  line(g,[[-7,-T-3],[x,-T+9],[15,-T-3]],3.4,A.t);g.fillStyle='#2b163030';g.fillRect(-90,-T-8,90-w*.45,T+40);g.restore();
  g.save();g.translate(x,-T+17);g.scale(.62,.62);blob(g,'M0 -11L9 0L0 11L-9 0Z',A.g,2.4);dot(g,-2.5,-3,2.4,'#ffffffcc');g.restore();
  const bw=w*b;line(g,[[-bw*.95,-9],[bw*.95,-9]],10,INK);line(g,[[-bw*.93,-9],[bw*.93,-9]],5.5,A.t);if(c.bot!=='gown'&&c.bot!=='aodai'&&c.bot!=='tutu'&&!c.bird)for(const u of[-.72,.02,.72]){const X=bw*u;blob(g,`M${X-bw*.33} -5L${X+bw*.33} -5L${X+bw*.36} 7Q${X} 14 ${X-bw*.36} 7Z`,u?A.m:shade(A.m,1.12),2);line(g,[[X-bw*.27,5],[X,9],[X+bw*.27,5]],2,A.t)}}
// vương miện sừng: nằm trên tóc, không che mặt
function armHorn(g,A){const co=A.lam?'#ffd23f':A.t;for(const s of[-1,1]){g.save();g.translate(2.5,-33);g.scale(s,1);blob(g,'M5 4C16 3 25 -8 22 -27C33 -12 29 9 8 11Z',co,2);line(g,[[13,3],[22,-4],[25,-13]],1.8,'#ffffff88');g.restore()}
  blob(g,'M-13 -29Q2.5 -39 18 -29L13 -20Q2.5 -25 -8 -20Z',A.lam?A.t:A.m,2);dot(g,2.5,-28,4,INK);dot(g,2.5,-28,2.6,A.g)}

// ---------- Phòng thay đồ ----------
let lkTab='m',lkT=0;
const LKT=[['m','Chiêu'],['h','Tóc'],['o','Quần áo'],['a','Giáp'],['w','Vũ khí']],LKI={h:1,o:2,a:3,w:4,s:5},LKA={h:HAIRS,o:OUTS,a:ARMS,w:BACKS};
function lookUI(){const i=S.sel[0],c=CHARS[i],L=myL(i);
  dlg(`<div class="lkp"><canvas id="lkc"></canvas><b>${esc(nameOf(i))}</b><button data-lk="rnd">Ngẫu nhiên</button><button data-lk="old">Như cũ</button></div><div class="lkr"><div class="lkt" role="tablist">${LKT.map(([k,n])=>`<button role="tab" data-lk="t${k}" aria-selected="${lkTab===k}">${c.bird&&k==='h'?'Lông':n}</button>`).join('')}</div><p id="lkn"></p><div class="lkg ${lkTab}"></div><button class="big" data-lk="ok">Xong</button></div>`);
  $('dlg').firstElementChild.classList.add('look');const g=document.querySelector('.lkg');
  if(lkTab==='m')g.innerHTML=[i,...CHARS.keys()].filter((k,n)=>n===0||k!==i).map(k=>`<button data-lkm="${k}"><canvas></canvas><span>${CHARS[k].mv}<small>${esc(nameOf(k))}</small></span><i></i></button>`).join('');
  else g.innerHTML=(lkTab==='h'&&!c.bird?`<h3>Kiểu tóc</h3>${STYS.map((o,n)=>`<button data-lkv="${n}" data-lkf="s"><canvas></canvas><b>${o.n}</b></button>`).join('')}<h3>Màu tóc</h3>`:'')+LKA[lkTab].map((o,n)=>`<button data-lkv="${n}">${lkTab==='h'?`<i class="sw" style="background:${o[1]||(c.bird?c.top:c.hc||(c.hair==='white'?'#dcd9d6':'#241d24'))}"></i>`:'<canvas></canvas>'}<b>${lkTab==='h'?o[0]:o.n}</b></button>`).join('');
  g.querySelectorAll('canvas').forEach((q,n)=>{if(lkTab==='m')return moveIcon(q,+q.parentNode.dataset.lkm);const l=L.slice();l[lkTab==='h'?5:LKI[lkTab]]=n;mini(q,i,l,lkTab)});lookMark()}
// ô nhỏ: chính nhân vật đang mặc thử, vẽ phẳng cho nhẹ
function mini(q,i,L,t){q.width=q.height=190;const g=q.getContext('2d'),c=dress(CHARS[i],L),z=t==='h'?1.5:1.06;g.translate(t==='w'?102:t==='h'?92:90,t==='h'?(kidOf(c)?298:304):183);g.scale(z,z);drawFighter(g,c,{...POSE.idle,l:t==='h'?0:2},{face:1,noarm:t==='h'})}
function lookMark(){const i=S.sel[0],L=myL(i);document.querySelectorAll('[data-lkm]').forEach(b=>{const n=L[0].indexOf(+b.dataset.lkm);b.setAttribute('aria-pressed',n>=0);b.querySelector('i').textContent=n>=0?n+1:''});
  document.querySelectorAll('[data-lkv]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.lkv===L[LKI[b.dataset.lkf||lkTab]]));
  $('lkn').textContent=lkTab==='m'?`Đã chọn ${L[0].length} trong tối đa 4 chiêu. Vào trận bấm hình chiêu để đổi.`:'Chỉ để cho đẹp, không đổi sức mạnh.';
  const q=$('lkc');clearTimeout(lkT);if(q)lkT=setTimeout(()=>face(q,i,1,L),window.View&&!plainL(L)?60:0)}
function lookSet(i,L){setL(i,cleanL(i,L));if(NET)send({pick:myPick()});lookMark()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-lk],[data-lkm],[data-lkv]');if(!b)return;const i=S.sel[0],L=myL(i),d=b.dataset;
  if(d.lkm!==undefined){const k=+d.lkm,n=L[0].indexOf(k);if(n>=0){if(L[0].length<2){$('lkn').textContent='Phải giữ ít nhất một chiêu. Chọn thêm chiêu khác rồi bỏ chiêu này.';return}L[0].splice(n,1)}else if(L[0].length>3){$('lkn').textContent='Đủ 4 chiêu rồi. Bấm vào một chiêu đang chọn để bỏ bớt.';return}else L[0].push(k);return lookSet(i,L)}
  if(d.lkv!==undefined){L[LKI[d.lkf||lkTab]]=+d.lkv;lookSet(i,L);if(lkTab==='h'&&!d.lkf)document.querySelectorAll('.lkg canvas').forEach((q,n)=>{const l=L.slice();l[5]=n;mini(q,i,l,'h')});return}
  if(d.lk==='open')return lookUI();if(d.lk==='ok'){$('dlg').hidden=true;return selectUI()}
  if(d.lk==='old'){lookSet(i,[[i],0,0,0,0,0]);return lookUI()}
  if(d.lk==='rnd'){const r=a=>Math.random()*a.length|0,p=[...CHARS.keys()].filter(k=>k!==i).sort(()=>Math.random()-.5);lookSet(i,[[i,...p.slice(0,3)],r(HAIRS),r(OUTS),1+Math.random()*(ARMS.length-1)|0,1+Math.random()*(BACKS.length-1)|0,r(STYS)]);return lookUI()}
  lkTab=d.lk[1];lookUI()});
const lookBtn=()=>'<button class="lkb" data-lk="open">Chọn chiêu, đồ</button>';
const mvNames=(i,L)=>L[0].length<2?CHARS[L[0][0]].mv:'Mang '+L[0].length+' tuyệt chiêu';
