// Hành trình Vượt ải (dùng chung cho bản 2D và 3D): bản đồ 7 ải, cửa hàng mở dần, mua ngựa, và đi chung ải qua mạng. Nạp sau ai2.js.
(()=>{
const X=window.ADV?.X,L2=window.ADV?.LVS?.[2],I=window.AI2;if(!X||!L2||!I)return;
const{CREW,W0}=I,ss=X.ss,hz=X.hz;
const won=()=>Object.keys(P.adv||{}).filter(k=>P.adv[k]>0).length,open2=l=>l===1||l<=2&&!!P.adv?.[l-1];

// Bản 3D: ảnh người, ngựa, đại bàng chụp thẳng từ mô hình 3D (View.mini trong view.js); bản 2D không có View nên vẽ như cũ. Chụp lần lượt từng ô cho máy khỏi khựng.
const D3=!!$('gl'),c3=c=>({...c,...(c.glass?{gs:'dark'}:0),...(c.id===CREW[0].id&&c.hair===CREW[0].hair?{do:{h:'vuot'}}:0)}),Q3=[];let q3=0;
const pic3=(c,...a)=>{if(!D3||!window.View?.mini)return 0;Q3.push([c,a]);if(!q3)q3=setTimeout(run3,16);return 1};
function run3(){q3=0;let e;while((e=Q3.shift())&&!e[0].isConnected);if(!e)return;try{View.mini(e[0],...e[1])}catch(x){console.error(x)}if(Q3.length)q3=setTimeout(run3,16)}
// ---------- Cửa hàng ----------
// ai: số ải phải qua; kt: tổng xu đã kiếm được từ trước tới nay (P.earned)
const O=(id,t,n,px,ai,d,o={})=>({id,t,n,px,ai,d,...o});
const GOODS=[
 O('day','c','Dây thừng',100,1,'Quăng dây trói địch rồi kéo lại gần. Kéo được cả Đại Bàng đang bay xuống.'),
 O('ch1','c','Chiêu cấp 2',120,1,'Mọi chiêu mạnh hơn 25%.'),
 O('ch2','c','Chiêu cấp 3',240,2,'Mọi chiêu mạnh thêm 25% nữa.',{nd:'ch1'}),
 O('ngua','c','Ngựa cưỡi',120,1,'Đợi sẵn ở quán ngựa giữa ải 2. Chạy nhanh, húc văng thú dữ, không bị ngã.'),
 O('a1','a','Giáp bạc',150,1,'Bớt 12% sát thương',{i:1,gd:.88}),O('a5','a','Giáp băng giá',260,2,'Bớt 18% sát thương',{i:5,gd:.82}),O('a3','a','Giáp samurai',380,2,'Bớt 22% sát thương',{i:3,gd:.78,kt:600}),O('a2','a','Giáp vàng',550,3,'Bớt 26% sát thương',{i:2,gd:.74,kt:900}),O('a4','a','Giáp rồng đen',800,4,'Bớt 30% sát thương',{i:4,gd:.7,kt:1400}),
 O('w4','w','Khiên tròn',90,1,'Bớt 6% sát thương',{i:4,gd:.94}),O('w5','w','Cung tên',130,1,'Chiêu mạnh hơn 15%',{i:5,ww:1.15}),O('w1','w','Song kiếm',160,1,'Đánh mạnh hơn 10%',{i:1,gm:1.1}),O('w6','w','Phi tiêu lớn',240,2,'Đánh mạnh hơn 13%',{i:6,gm:1.13}),O('w2','w','Đại đao',340,2,'Đánh mạnh hơn 16%',{i:2,gm:1.16,kt:500}),O('w3','w','Búa chiến',480,3,'Đánh mạnh hơn 20%',{i:3,gm:1.2,kt:900}),
 O('g5','p','Băng đô đỏ',30,0,'Để đẹp'),O('g4','p','Kính tròn',40,0,'Để đẹp'),O('g1','p','Găng tay da',90,1,'Đánh mạnh hơn 8%',{gm:1.08}),O('g2','p','Giày vải',90,1,'Chạy nhanh hơn 8%',{gs:1.08}),O('g3','p','Vòng bạc',120,1,'Năng lượng hồi nhanh hơn',{rg:.045}),O('g6','p','Áo choàng',110,2,'Để đẹp, bay phấp phới'),
 ...[[1,60,1],[5,90,1],[4,120,1,300],[6,120,2],[2,200,2,450],[7,300,3],[3,350,3],[8,420,4]].map(([i,px,ai,kt])=>O('o'+i,'o',OUTS[i].n,px,ai,'',{i,kt})),
 ...[1,2,3,4].map((i,k)=>O('s'+i,'h',STYS[i].n,30,k>1?1:0,'',{i})),...HAIRS.slice(1).map((q,k)=>O('h'+(k+1),'h',q[0],20,k>5?1:0,'',{i:k+1}))];
const GD=Object.fromEntries(GOODS.map(q=>[q.id,q])),TAB=[['c','Chiêu, ngựa'],['w','Vũ khí'],['a','Giáp'],['p','Đồ đeo'],['o','Quần áo'],['h','Tóc']];
const V=()=>{const v=P.vq||={};v.own||={};v.on||=[{},{}];return v},has=id=>!!V().own[id];
const lock=q=>q.ai>won()?'Mở khi qua '+(q.ai===1?'ải 1':q.ai+'\u00a0ải'):q.kt&&P.earned<q.kt?'Mở khi kiếm đủ '+q.kt+' xu (đã '+P.earned+')':q.nd&&!has(q.nd)?'Mua '+GD[q.nd].n.toLowerCase()+' trước':'';
// gói ngoại hình của nhân vật w: [tóc, quần áo, giáp, vũ khí, kiểu tóc, mã đồ đeo]
const PK=['g1','g2','g3','g4','g5','g6'];
const pack=w=>{const o=V().on[w]||{},n=t=>GD[o[t]]?.i||0;return[n('hc'),n('o'),n('a'),n('w'),n('hs'),PK.reduce((a,k,i)=>a|(o[k]?1<<i:0),0)]};
function look(c,l){const n=(v,a)=>Number.isInteger(v)&&v>0&&v<a.length?v:0,o={...dress(c,[[0],n(l[0],HAIRS),n(l[1],OUTS),n(l[2],ARMS),n(l[3],BACKS),n(l[4],STYS)])},b=l[5]|0;if(b&16)o.band='#d8362f';if(b&8){o.glass=1;o.gs='round'}if(b&32)o.cape='#c8323a';o.h=c.h;return o}
function wear(f,w){if(w>1||NET?.adv&&f!==G?.f?.[0]&&f!==I.A?.mate?.f&&0){return}const k=w>1?0:w,o=V().on[k]||{};f.c=look(f.c,pack(k));for(const t of['a','w',...PK]){const q=t[0]==='g'?o[t]&&GD[t]:GD[o[t]];if(!q)continue;f.gm*=q.gm||1;f.gd*=q.gd||1;f.gs*=q.gs||1;f.ww*=q.ww||1;f.rg+=q.rg||0}f.ww*=(has('ch1')?1.25:1)*(has('ch2')?1.25:1)}
const moves=()=>has('day')?['da','day']:['da'];

let tab='c',who=0,back='map';
function shopUI2(){const v=V(),c=CREW[who];
 $('vshop').innerHTML=`<header><button data-hn="back">Quay lại</button><h2>Cửa hàng Vượt ải</h2><span class="wallet"></span></header>
 <div class="vsb"><div class="vsl"><div class="vsw">${[0,1].map(i=>`<button data-hn="who${i}" aria-pressed="${i===who}">${CREW[i].n}</button>`).join('')}</div><canvas id="vsc"></canvas><p>${stat()}</p></div>
 <div class="vsr"><div class="lkt" role="tablist">${TAB.map(([k,n])=>`<button role="tab" data-hn="tab${k}" aria-selected="${tab===k}">${n}</button>`).join('')}</div><div class="vsg ${tab}">${GOODS.filter(q=>q.t===tab).map(card).join('')}</div></div></div>`;
 showCoins();drawBig();document.querySelectorAll('.vsg canvas').forEach(k=>icon(k,GD[k.dataset.q]));void c;void v}
const slotOf=q=>q.t==='h'?'h'+(q.id[0]==='s'?'s':'c'):q.t==='p'?q.id:q.t;
const isOn=q=>V().on[who][slotOf(q)]===(q.t==='p'?1:q.id);
function card(q){const l=lock(q),h=has(q.id),on=q.t!=='c'&&h&&isOn(q);return`<div class="vsi ${l&&!h?'lk':''} ${on?'on':''}"><canvas data-q="${q.id}"></canvas><div><b>${q.n}</b>${q.d?`<small>${q.d}</small>`:''}</div>${h?q.t==='c'?'<span class="ok">Đã có</span>':`<button data-hn="wear" data-q="${q.id}">${on?'Cởi ra':'Mặc'}</button>`:l?`<span class="lo">${l}</span>`:`<button class="${P.coins>=q.px?'buy':'no'}" data-hn="buy" data-q="${q.id}">Mua ${coin(q.px)}</button>`}</div>`}
function stat(){const f={c:CREW[who],gm:1,gd:1,gs:1,ww:1,rg:0},p=v=>Math.round((v-1)*100);wear(f,who);const L=[];if(f.gm>1)L.push('Đánh +'+p(f.gm)+'%');if(f.ww>1)L.push('Chiêu +'+p(f.ww)+'%');if(f.gd<1)L.push('Bớt '+-p(f.gd)+'% sát thương');if(f.gs>1)L.push('Nhanh +'+p(f.gs)+'%');return L.join(' · ')||'Chưa mặc đồ gì thêm'}
function drawBig(){const c=$('vsc');if(pic3(c,c3(look(CREW[who],pack(who))),'f',{w:390,h:480,bg:'#f0a04a',ps:STAND(),z:1.02}))return;c.width=520;c.height=640;const g=c.getContext('2d');g.scale(2,2);g.lineCap=g.lineJoin='round';const q=g.createRadialGradient(130,150,10,130,150,190);q.addColorStop(0,'#ffe9a0');q.addColorStop(1,'#e88a3a');g.fillStyle=q;g.fillRect(0,0,260,320);dot(g,130,300,74,'#0002',10);g.translate(126,300);g.scale(1.32,1.32);drawFighter(g,look(CREW[who],pack(who)),STAND(),{face:1})}
const STAND=()=>({...POSE.idle,l:0,aF:[26,18],aB:[-22,-14]});
function icon(c,q){if(D3&&(q.id==='day'||q.id==='ngua')&&pic3(c,q.id,'',{bg:'#d8ecff',z:q.id==='day'?1.3:1.1}))return;
 if(D3&&q.t!=='c'&&!['g1','g2','g3'].includes(q.id)){const l=pack(who).map(()=>0),t=q.t,hd=t==='h'||t==='p'&&q.id!=='g6';if(t==='p')l[5]|=1<<PK.indexOf(q.id);else l[t==='h'?q.id[0]==='s'?4:0:t==='o'?1:t==='a'?2:3]=q.i;if(pic3(c,c3(look(CREW[who],l)),hd?'h':'f',{bg:'#d8ecff',z:hd?1:.84,yaw:t==='w'||q.id==='g6'?2.6:.45}))return}
 c.width=c.height=176;const g=c.getContext('2d');g.scale(2,2);g.lineCap=g.lineJoin='round';const t=q.t,p=pack(who).map(()=>0);
 if(t==='c'){g.translate(44,46);if(q.id==='day')prop(g,'day',0,-2,0,1.35);else if(q.id==='ngua')prop(g,'ngua',-4,8,0,1.06);else{prop(g,'star',-14,10,0,1.5);prop(g,'star',12,-8,.3,q.id==='ch2'?2.2:1.7);if(q.id==='ch2')prop(g,'star',20,20,0,1.2)}return}
 const l=p.slice();if(t==='p')l[5]|=1<<PK.indexOf(q.id);else l[t==='h'?q.id[0]==='s'?4:0:t==='o'?1:t==='a'?2:3]=q.i;
 if(['g1','g2','g3'].includes(q.id)){g.translate(44,44);if(q.id==='g1')for(const s of[-1,1]){g.save();g.translate(s*16,0);g.scale(s,1);blob(g,'M-12 20L-12 -4Q-14 -22 0 -22Q14 -22 13 -2L12 20Z','#a8602f',3);blob(g,'M-12 2Q-22 -4 -18 8L-10 14Z','#a8602f',2.6);line(g,[[-11,14],[11,14]],5,'#ffd23f');g.restore()}else if(q.id==='g2')for(const s of[0,1]){g.save();g.translate(s*16-12,s*18-10);blob(g,'M-20 -14L-4 -14Q0 0 20 2Q24 14 16 14L-20 14Z',s?'#4a7ac8':'#3a66b0',3);line(g,[[-20,13],[18,13]],5,'#fff');g.restore()}else{g.beginPath();g.ellipse(0,0,25,20,0,0,7);g.lineWidth=15;g.strokeStyle=INK;g.stroke();g.lineWidth=9;g.strokeStyle='#d6dfe8';g.stroke();for(let i=0;i<8;i++)dot(g,Math.cos(i*.785)*25,Math.sin(i*.785)*20,2.4,'#8fa2b4')}return}
const hd=t==='h'||t==='p'&&q.id!=='g6',z=hd?1.02:.5;g.translate(t==='w'?47:42,hd?194:90);g.scale(z,z);drawFighter(g,look(CREW[who],l),{...POSE.idle,l:0},{face:1,noarm:hd})}
function buyIt(id){const q=GD[id];if(!q||has(id)||lock(q))return 0;if(P.coins<q.px){dlg(`<h2>Chưa đủ xu</h2><p>${q.n} giá ${coin(q.px)}, còn thiếu ${coin(q.px-P.coins)}. Chơi lại các ải và mở hòm xu để kiếm thêm nhé.</p><button class="big" data-a="close">Đã hiểu</button>`);return 0}
 P.coins-=q.px;V().own[id]=1;if(q.t!=='c')V().on[who][slotOf(q)]=q.t==='p'?1:id;save();sfx('win');return 1}
function openShop(b='map'){back=b;show('vshop');shopUI2()}

// ---------- Mua ngựa giữa đường ----------
let hcb=null;
function sellHorse(cb){hcb=cb;const px=GD.ngua.px,ok=P.coins>=px;if(!NET?.adv)paused=true;relAll();
 dlg(`<h2>Quán ngựa</h2><canvas id="hsc" width="360" height="270" style="width:${app.classList.contains('is-por')?180:112}px;margin:0 auto"></canvas><p>Đường lên núi còn xa, đá lăn nhiều lắm. Cưỡi ngựa cho đỡ mỏi chân! Mua một lần, lần sau vẫn có ngựa đợi sẵn.</p><p>Bạn có ${coin(P.coins)}</p>${ok?`<button class="big" data-hn="horse">Mua ngựa ${coin(px)}</button>`:`<p class="note">Chưa đủ ${px} xu. Lần sau ghé lại nhé.</p>`}<button ${ok?'':'class="big" '}data-hn="walk">Đi bộ thôi</button>`);
 const g=$('hsc').getContext('2d');if(pic3($('hsc'),'ngua','',{w:360,h:270,bg:'#fff6e6'}))return;g.scale(2,2);g.lineCap=g.lineJoin='round';g.translate(78,128);g.scale(.74,.74);I.drawHorse(g,{})}

// ---------- Bản đồ 7 ải ----------
const MW1=400,STEP=138,MH1=7*STEP+110,ND=l=>[[,104,292,112,288,108,286,200][l],MH1-96-(l-1)*STEP];
const LV=[null,{n:'Đồng lúa Bằng Sở',t:'Thử thách của bà Tịnh',h:'Giúp chàng Kiên gặt đủ 10 ruộng lúa và đuổi Mèo Hoang Khổng Lồ nhé!',g:'tre'},
 {n:'Núi Đại Bàng',t:'Đại bàng quắp bé Quyết',h:'Băng rừng, vượt suối, leo núi để cứu bé Quyết. Harry bay theo mách đường!',g:'tuyet'},...['sen','bien','dem','samac','laudai'].map(g=>({n:'Chưa khám phá',t:'',h:'Vùng đất này còn trong sương mù. Harry sẽ kể tiếp khi tới nơi!',g}))];
// tính năng mới của từng ải: ghi chú cạnh hình, bấm vào xem chi tiết
const NEW={1:[['Gặt lúa','Nút Gặt chỉ để gặt lúa. Đánh địch thì dùng Đấm, Đá, Chiêu.'],['Che đầu, đỡ thấp','Chạm giữ nửa trái màn hình để đi. Vuốt lên là giơ tay che đầu, vuốt xuống là đỡ đòn thấp.'],['Ném đá','Bấm Chiêu là ném đá ngay, trúng được cả chim đang bay. Mỗi lần tốn một ít năng lượng.']],
 2:[['Đổi Kiên, Thuần','Bấm nút ở góc phải để đổi qua lại. Kiên đánh mạnh, ném 3 viên đá. Thuần chạy nhanh, nhảy cao, phóng nón lá bay vòng về. Người này gục thì người kia vào thay. Người đi cùng cũng tự đánh giúp, nhưng sức yếu thôi.'],['Đi cùng bạn','Bấm Đi cùng bạn rồi đọc số phòng. Tối đa 4 người cùng đi một ải, ai gục thì đứng cạnh để đỡ dậy.'],['Chiêu dây thừng','Mua ở cửa hàng. Quăng dây trói địch, kéo lại gần, kéo được cả Đại Bàng xuống. Trong ải bấm Đổi chiêu để đổi.'],['Ngựa cưỡi','Mua ở cửa hàng hoặc ở quán ngựa giữa ải. Chạy nhanh, húc văng thú dữ, rất hợp đoạn đèo dài có đá lăn.'],['Cửa hàng mở dần','Giáp, vũ khí, đồ đeo, quần áo, kiểu tóc. Qua thêm ải và kiếm thêm xu thì có thêm đồ mới.'],['5 dấu vết của bé','Nhặt dép rơm, mũ rơm, con quay, cái yếm và lông đại bàng. Đủ 5 dấu vết và 3 hòm xu thì được thêm một sao.']]};
let cur=1;
function paint(c){c.width=MW1*2;c.height=MH1*2;const g=c.getContext('2d');g.scale(2,2);g.lineCap=g.lineJoin='round';const pts=[1,2,3,4,5,6,7].map(ND),top=Math.min(7,won()+1);
 for(let l=7;l>=1;l--){const y1=l===1?MH1:MH1-28-(l-1)*STEP,y0=MH1-28-l*STEP,[a,b]=l===1?['#a6dc78','#e8c862']:l===2?['#9cc99a','#7fae88']:GROUND[LV[l].g],q=g.createLinearGradient(0,y0-20,0,y1);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.beginPath();g.moveTo(0,y1+30);g.lineTo(0,l===7?0:y0);if(l===7)g.lineTo(MW1,0);else for(let x=0;x<=MW1;x+=8)g.lineTo(x,y0+Math.sin(x*.021+l*2)*11+Math.sin(x*.05+l)*4);g.lineTo(MW1,y1+30);g.fill()}
 // cảnh trang trí
 {const y=MH1-36;for(let i=0;i<9;i++){const x=180+i*26;if(i%2)for(let k=0;k<5;k++)line(g,[[x+k*5-10,y-6],[x+k*5-13,y-26]],3,'#e0a82e')}X.hut1(g,360,y-64,.62,'#d8653a');for(let i=0;i<4;i++)tree(g,18+i*16,y-6-i%2*8,13,'#3f8f42','#6cbf58')}
 {const y=MH1-28-STEP;for(const[x,h]of[[34,86],[92,64],[150,46],[372,60]]){blob(g,`M${x} ${y-h-30}L${x+h*.72} ${y-14}L${x-h*.72} ${y-14}Z`,'#8d9ab4',2.4);blob(g,`M${x} ${y-h-30}L${x+h*.24} ${y-h*.66-20}L${x+4} ${y-h*.72-16}L${x-h*.24} ${y-h*.64-20}Z`,'#fff',0)}for(let i=0;i<7;i++){const x=20+i*28,Y=y-6-i%2*7;blob(g,`M${x} ${Y-32}L${x+11} ${Y}L${x-11} ${Y}Z`,'#3d7f5a',1.8)}}
 for(let l=3;l<8;l++){const R=rng(l*77+13),y1=MH1-28-(l-1)*STEP,[nx,ny]=pts[l-1];for(let i=0,n=0;i<40&&n<4;i++){const x=24+R()*(MW1-48),y=y1-10-R()*(STEP-60);if(Math.hypot(x-nx,y-ny)>74){g.beginPath();DECO[LV[l].g](g,x,y,.9,n++)}}}
 const path=n=>{g.beginPath();g.moveTo(pts[0][0]-60,MH1-14);let p=[pts[0][0]-60,MH1-14];for(let i=0;i<n;i++){const q=pts[i];g.bezierCurveTo(p[0],p[1]-54,q[0],q[1]+54,q[0],q[1]);p=q}};for(const[w,k]of[[25,'#2b163055'],[20,'#fff6e6'],[13,'#e9cf9f']]){path(7);g.lineWidth=w;g.strokeStyle=k;g.stroke()}path(Math.min(2,top));g.lineWidth=13;g.strokeStyle='#ffb81f';g.stroke();path(7);g.setLineDash([2,13]);g.lineWidth=4;g.strokeStyle='#2b163088';g.stroke();g.setLineDash([]);
 // ải chưa tới chìm trong sương
 const fy=MH1-28-Math.max(2,Math.min(7,top))*STEP+20,q=g.createLinearGradient(0,fy+10,0,fy-90);q.addColorStop(0,'#eef4ff00');q.addColorStop(1,'#eef4ffb8');g.fillStyle=q;g.fillRect(0,0,MW1,fy+10);for(let i=0;i<22;i++)dot(g,hz(i)*MW1,hz(i,2)*(fy-50),50+hz(i,3)*40,'#ffffff4a',15+hz(i,4)*9)}
// hình tròn của từng ải
function nodePic(c,l){if(l===1&&pic3(c,c3(CREW[0]),'h',{bg:'#8fd4ff',mood:'win',z:1.15})||l===2&&pic3(c,'dai','',{bg:'#ffcf8a',z:1}))return;c.width=c.height=184;const g=c.getContext('2d');g.scale(2,2);g.lineCap=g.lineJoin='round';const q=g.createLinearGradient(0,0,0,92);q.addColorStop(0,l===2?'#ffcf8a':'#8fd4ff');q.addColorStop(1,'#fff3c4');g.fillStyle=q;g.fillRect(0,0,92,92);
 if(l===1){g.fillStyle='#efc14c';g.fillRect(0,62,92,30);for(let i=0;i<14;i++)line(g,[[i*7,92],[i*7+(i%3-1)*3,58]],3.4,i%2?'#c98f28':'#ffdf7a');g.save();g.translate(34,160);g.scale(.98,.98);drawFighter(g,CREW[0],{...POSE.idle,l:0},{face:1,f:'win',noarm:1});g.restore();prop(g,'liem',56,66,-.7,.5)}
 else if(l===2){blob(g,'M46 20L96 92L-4 92Z','#8d9ab4',2);blob(g,'M46 20L58 40L48 36L36 41Z','#fff',0);g.save();g.translate(38,66);g.scale(.36,.36);I.eagle(g,{w:34,open:1});g.restore();g.save();g.beginPath();g.restore();I.kidD(g,68,86,.52,0,1,-1)}
 else{g.fillStyle=GROUND[LV[l].g][1];g.fillRect(0,56,92,36);for(let i=0;i<3;i++){g.beginPath();DECO[LV[l].g](g,18+i*28,72+i%2*8,.8,i)}g.font='52px Bangers';g.textAlign='center';g.lineWidth=9;g.strokeStyle=INK;g.strokeText('?',46,64);g.fillStyle='#fff';g.fillText('?',46,64)}}
const sao=n=>[0,1,2].map(i=>`<i class="${i<n?'y':''}">★</i>`).join('');
function mapUI2(){const at=l=>{const[x,y]=ND(l);return`left:${x/MW1*100}%;top:${y/MH1*100}%`},top=Math.min(2,won()+1);
 $('vmap').innerHTML=`<header><button data-hn="home">Quay lại</button><h2>Bản đồ Vượt ải</h2><span class="wallet"></span></header><div id="vbox"><div id="vroad"><canvas id="vcv" aria-hidden="true"></canvas>${[1,2,3,4,5,6,7].map(l=>{const d=!!P.adv?.[l],o=open2(l);return`<button class="vn ${d?'done':o?'now':'far'}" style="${at(l)}" data-vn="${l}" aria-label="Ải ${l}, ${LV[l].n}${d?', đã qua':o?'':', chưa tới'}"><canvas></canvas><b>${l}</b>${d?`<span class="sao">${sao(P.adv[l])}</span>`:''}</button>${NEW[l]?`<button class="vnew ${ND(l)[0]>200?'l':'r'} ${o?'':'far'}" style="top:${ND(l)[1]/MH1*100}%" data-nw="${l}"><b>Mới ở ải ${l}</b>${NEW[l].slice(0,4).map(q=>`<span>${q[0]}</span>`).join('')}<u>${NEW[l].length>4?'Còn '+(NEW[l].length-4)+' điều nữa, bấm xem':'Bấm để xem'}</u></button>`:''}`}).join('')}<div id="vpin" style="${at(cur)}"><canvas></canvas></div></div></div><div id="vcard"></div>`;
 showCoins();paint($('vcv'));document.querySelectorAll('.vn canvas').forEach((c,i)=>nodePic(c,i+1));{const c=document.querySelector('#vpin canvas');c.width=c.height=150;if(pic3(c,c3(look(CREW[0],pack(0))),'h',{bg:'#ffe9a0',mood:'win',w:150,h:150}));else{const g=c.getContext('2d');g.fillStyle='#ffe9a0';g.fillRect(0,0,150,150);g.translate(70,228);g.scale(1.42,1.42);drawFighter(g,look(CREW[0],pack(0)),STAND(),{face:1,noarm:1,f:'win'})}}
 card2();const b=$('vbox');b.scrollTop=ND(cur)[1]/MH1*$('vroad').offsetHeight-b.clientHeight*.6}
const roomN=()=>NET?.adv?1+(NET.seats||[]).length:0;
function card2(){const l=cur,o=open2(l),d=P.adv?.[l],q=LV[l],R=NET?.adv,g=R&&NET.role==='g';document.querySelectorAll('.vn').forEach(n=>n.classList.toggle('on',+n.dataset.vn===l));const pin=$('vpin');if(pin){const[x,y]=ND(l);pin.style.cssText=`left:${x/MW1*100}%;top:${y/MH1*100}%`}
 $('vcard').innerHTML=`<div class="vh"><canvas></canvas><div><small>Ải ${l}${d?' · đã qua':o?'':' · chưa tới'}</small><b>${q.t||q.n}</b><p><em>Cú Harry kể:</em> ${o||l>2?q.h:'Qua ải '+(l-1)+' rồi Harry sẽ kể tiếp chuyện này nhé!'}</p></div></div>
 ${R?`<p class="vr">Phòng <b class="code">${NET.code}</b> ${g?'Chờ chủ phòng bấm vào ải.':'Đã có '+roomN()+' người.'}</p>`:''}
 <div class="vb"><button class="big" data-hn="go" ${o&&!g?'':'disabled'}>${g?'Chờ chủ phòng':o?'Vào ải '+l+(R&&l===2?' ('+roomN()+' người)':''):l>2?'Chưa mở':'Qua ải '+(l-1)+' trước'}</button>${l===2?`<button data-hn="${R?'room':'coop'}">${R?'Xem số phòng':'Đi cùng bạn'}</button>`:''}<button data-hn="shop">Cửa hàng</button>${d?'<button data-hn="film">Xem lại phim</button>':''}</div>`;
 X.harryFace($('vcard').querySelector('canvas'))}
function openMap2(l){const c=NET?.adv;if(NET&&!c)netLeave();S.mode='cpu';cur=l||(c?2:Math.min(2,won()+1));show('vmap');mapUI2()}
window.ADV.map=openMap2;
function noteUI(l){dlg(`<div class="vnote"><canvas></canvas><h2>Mới ở ải ${l}</h2></div><p class="note">Cú Harry, người kể chuyện, giới thiệu:</p><dl class="vdl">${NEW[l].map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl><button class="big" data-a="close">Đã hiểu</button>`);X.harryFace($('dlg').querySelector('canvas'))}
function goLevel(l){audio();if(NET?.adv&&l===2)return startCoop(0,1);if(NET)netLeave();S.mode='cpu';if(l===1){app.classList.add('adv');X.intro()}else L2.intro()}

// ---------- Đi chung ải qua mạng ----------
// Mỗi máy tính nhân vật của mình. Chủ phòng tính địch và trùm rồi gửi cho mọi người; khách gửi vị trí và các đòn đánh trúng.
const MAXP=4,KN=['qua','qda','soc','lon'],SN=['lan','hat','da','long'];
const seatN=()=>(NET.seats||[]).length;
function lobby(){const w=[CREW[0].n+(NET.role==='h'?' (bạn)':''),...(NET.role==='h'?NET.seats.map((_,i)=>CREW[i+1].n):[])];
 if(NET.role==='h')dlg(`<div class="myroom"><p>Đi chung ải 2. Số phòng của bạn là</p><b class="num">${NET.code}</b><p>Bảo bạn bè mở game bản ${D3?'3D':'2D'}, bấm <b>Nhập số phòng</b> rồi bấm số này. Tối đa ${MAXP} người.</p><p><b>Đã vào:</b> ${w.join(', ')}</p></div><button class="big" data-hn="start" ${seatN()?'':'hidden'}>Vào ải (${1+seatN()} người)</button><div class="row"><button data-net="copy">Gửi link mời</button><button data-hn="leave">Hủy phòng</button></div>`);
 else dlg(`<h2>Đã vào phòng ${NET.code}</h2><p>Bạn sẽ cùng đi ải 2 với chủ phòng. ${NET.busy?'Cả nhà đang chơi dở, chờ lượt sau sẽ vào cùng.':'Chờ chủ phòng bấm vào ải nhé.'}</p><div class="row"><button data-hn="shop">Cửa hàng</button><button data-hn="leave">Rời phòng</button></div>`)}
const inLobby=()=>screen==='vmap'||screen==='select'||screen==='vshop';
{const o0=openF;openF=function(){if(wantF!==3)return o0();wantF=0;NET.adv=1;NET.seats=[];S.mode='cpu';send({t:3})};
 const s0=selectUI;selectUI=function(){if(!NET?.adv)return s0();cur=2;show('vmap');mapUI2()};const r0=roomUI;roomUI=function(){if(!NET?.adv)return r0();lobby()};
 const n0=netPeers;netPeers=function(){if(!NET)return;if(!NET.adv){if(NET.role==='g'){const h=NET.room.peers().find(p=>!p.sameTab&&p.presence.c===NET.code&&p.presence.r==='h');if(h?.presence.t===3){NET.adv=1;NET.opp={peer:h.peer};S.mode='cpu';cur=2;show('vmap');mapUI2();lobby();return peers()}}return n0()}return peers()};
 const t0=togglePause;togglePause=function(){if(!(NET?.adv&&G?.adv)||X.cut?.())return t0();if(!$('dlg').hidden)return void($('dlg').hidden=true);if(I.A?.phase==='xong')return;dlg('<h2>Đang đi chung</h2><p>Ải vẫn đang chạy, không tạm dừng được.</p>'+speedText()+'<button class="big" data-a="close">Chơi tiếp</button><button data-a="mute">'+(S.muted?'Bật tiếng':'Tắt tiếng')+'</button><button data-adv="quit">Rời ải</button>')}}
function peers(){const now=Date.now(),L=NET.room.peers().filter(p=>!p.sameTab&&p.presence.c===NET.code);
 if(NET.role==='h'){NET.at=now;const g=L.filter(p=>p.presence.r==='g'),was=NET.seats.map(s=>s.peer).join();const s=NET.seats.filter(q=>g.some(p=>p.peer===q.peer));for(const p of g)if(!s.some(q=>q.peer===p.peer)&&s.length<MAXP-1)s.push({peer:p.peer});NET.seats=s;
  if(s.map(q=>q.peer).join()!==was){send({list:s.map(q=>q.peer)});if(screen==='vmap'){card2();if($('dlg').hidden||$('dlg').querySelector('.myroom'))lobby()}}
  for(const p of g){const i=p.presence.i,k=NET.m?.s.indexOf(p.peer);if(!(k>=0)||!i||i.id!==NET.m.id)continue;const r=NET.rx[k+1];if(i.n>r.n){r.n=i.n;r.s=i.s;r.at=now}for(const e of i.e||[])if(e[0]>r.e){r.e=e[0];r.q.push(e)}}return}
 const h=L.find(p=>p.presence.r==='h');if(!h){if(NET.opp&&!NET.gone)NET.gone=now;return}NET.gone=0;NET.opp={peer:h.peer};NET.at=now;const q=h.presence,m=q.m,me=NET.room.peers().find(p=>p.sameTab)?.peer;
 if(Array.isArray(q.list)&&q.list.length>=MAXP-1&&!q.list.includes(me)){netLeave();return netMsg('Phòng đã đủ người','Mỗi ải đi chung được tối đa '+MAXP+' người.')}
 if(m&&m.id!==NET.m?.id&&Array.isArray(m.s)){const k=m.s.indexOf(me);if(k<0){if(!NET.busy){NET.busy=1;if(inLobby())lobby()}}else{NET.busy=0;begin(m,k+1)}}
 const g=q.g;if(NET.m&&g&&g.id===NET.m.id&&g.n>NET.gn){NET.gn=g.n;NET.snap=g;for(const e of g.e||[])if(e[0]>NET.ge){NET.ge=e[0];NET.gq.push(e)}}}
function begin(m,me){Object.assign(NET,{m,me,n2:m.s.length+1,tx:0,eq:[],en:0,ev:[],evN:0,seen:0,gn:0,ge:0,gq:[],snap:null,rx:Array.from({length:MAXP},()=>({n:0,e:0,q:[],s:null,at:0}))});$('dlg').hidden=true;if(m.film)L2.intro(()=>{if(NET?.adv)X.advLevel(m.z,0,2);else title()});else X.advLevel(m.z,1,2)}
function startCoop(z,film){if(!NET?.adv||NET.role!=='h')return;const m={id:(NET.m?.id||0)+1,z,film:film?1:0,s:NET.seats.map(s=>s.peer)};send({m,g:null});begin(m,0)}
function netBegin(A){A.pup=[];for(let k=0;k<NET.n2;k++)if(k!==NET.me){const f=X.advFighter();Object.assign(f,{slot:k,nm:CREW[k].n,c:{...CREW[k]},on:0,iv:0,x:A.L.cp[A.z]-k*46});A.pup.push(f)}}
const ev=e=>{if(!NET?.adv||!NET.eq)return;NET.eq.push([++NET.en,...e.map(v=>typeof v==='number'?r2(v):v)]);if(NET.eq.length>26)NET.eq.shift()};
const HK=['x','b','y','vx','face','st','t','mv','walk','hi','hp','horse','arm','lie','hitN'];
const mine=()=>{const f=G.f[0];return[...HK.map(k=>r2(f[k])),f.inv>0?1:0,G.proj.slice(0,4).map(p=>[p.k==='non'?1:0,Math.round(p.x),Math.round(p.y)]),pack(NET.me>1?0:NET.me),f.leo?1:0]};
function put(h,s){if(!s)return;const x=h.x,y=h.y,b=h.b,far=!h.on||Math.abs(s[0]-x)>260||s[1]!==b;HK.forEach((k,i)=>h[k]=s[i]);h.tx=s[0];h.ty=s[2];if(!far){h.x=x;h.y=y}h.inv=s[HK.length]?9:0;h.pj=s[HK.length+1];h.leo=s[HK.length+3];const l=JSON.stringify(s[HK.length+2]);if(l!==h.lk){h.lk=l;h.c=look(CREW[h.slot],s[HK.length+2]||[])}h.on=1;h.hp=+h.hp||0;h.flash=0;if(h.st==='atk'&&!MV[h.mv])h.st='idle'}
function pull(l){ev(['p',l[0],l[1]]);pullMe(l)}
function pullMe([a,b]){const f=G.f[0];if(f.hp<=0&&!NET)return;if(f.x<a+30||f.x>b-30){f.x=f.x<a+30?a+60+NET.me*30:b-60-NET.me*30;f.b=Math.max(0,X.landAt(f.x));f.y=.1;f.vx=0;f.horse=0;puff(f.x,GY-f.b-90,8,'star')}}
function netIn(A){if(NET.role==='h'){NET.at=Date.now();for(const h of A.pup){const r=NET.rx[h.slot];if(r.s&&r.sn!==r.n){r.sn=r.n;put(h,r.s)}if(Date.now()-r.at>4000)h.on=0;for(const[,k,...a]of r.q.splice(0)){
    if(k==='f'){const e=A.foes.find(e=>e.id===a[0]);if(e)I.dmgFoe(e,Math.min(60,+a[1]||0),a[2],a[3],a[4]?{rope:a[4]}:0)}else if(k==='b')I.dmgBoss(Math.min(40,+a[0]||0),a[1],undefined,undefined,a[2]);
    else if(k==='s')A.shot=A.shot.filter(s=>s.id!==a[0]);else{if(k==='a')eat(A,a[0]);else if(k==='h'){const c=A.chest[a[0]];if(c&&!c.o)I.openC(c)}else if(k==='d'){const c=A.clue[a[0]];if(c&&!c.got)I.getClue(c)}ev([k,...a])}}}}
 else{for(const[,k,...a]of NET.gq.splice(0)){if(k==='u'&&a[0]===NET.me){const f=G.f[0];if(!f.cap&&f.inv<=0)X.hurtHero(a[1]*(f.horse?.8:1),a[2],a[3],a[4])}else if(k==='c'&&a[0]===NET.me)I.grabMe();else if(k==='a')eat(A,a[0]);else if(k==='h'){const c=A.chest[a[0]];if(c&&!c.o)I.openC(c)}else if(k==='d'){const c=A.clue[a[0]];if(c&&!c.got)I.getClue(c)}else if(k==='p')pullMe(a)}
  const g=NET.snap;NET.snap=null;if(g)world(A,g)}
 for(const h of A.pup)if(h.on){h.x=lerp(h.x,h.tx,.34);h.y=Math.max(0,lerp(h.y,h.ty,.4));h.t++}}
const eat=(A,x)=>{const q=A.food.find(q=>!q.got&&Math.abs(q.x-x)<2);if(q)q.got=1};
function world(A,g){const b=A.boss,o=b.st;if(Math.abs(g.w-A.wt)>5)A.wt=g.w;for(const h of A.pup){const s=g.hs[h.slot];if(s)put(h,s);else h.on=0}
 const M=new Map(A.foes.map(e=>[e.id,e]));A.foes=g.fo.map(a=>{let e=M.get(a[0]);const k=KN[a[1]];if(!e){e=I.mk(k,a[2],a[3],[0,0]);e.id=a[0]}e.tx=a[2];e.ty=a[3];if(e.st!==a[4])e.st=a[4];e.t=a[5];e.face=a[6];e.flash=Math.max(e.flash,a[7]);e.cd=a[8];e.vx=a[9];return e});
 ['tx','hp','st','t','face','d','got','max'].forEach((k,i)=>b[k]=g.b[i+2]);b.gx=g.b[0];b.gy=g.b[1];if(o!=='ngam'&&b.st==='ngam'||o==='dau'){b.x=b.gx;b.y=b.gy}if(o==='day'&&b.st==='len')say1b();
 const N=new Map(A.shot.map(s=>[s.id,s]));A.shot=g.sh.map(a=>{const s=N.get(a[0])||{id:a[0]};Object.assign(s,{k:SN[a[1]],x:a[2],y:a[3],vx:a[4],vy:a[5],r:a[6],t:a[7],boss:a[8]});return s});
 const got=new Set(A.food.filter(q=>q.got).map(q=>q.x));A.food=g.fd.map(a=>({k:a[0],x:a[1],b:a[2],fl:a[3],got:a[4]||got.has(a[1])?1:0}));
 A.lock=g.lk?g.lk[0]===A.L.arena[0]?A.L.arena:g.lk:null;if(g.wn)A.warn=A.t+4;if(g.z>A.z)A.L.toZone(g.z);if(g.s2&&!A.say2)A.say2={t:0,s:g.s2};
 if(g.tk){if(A.talk?.k!==g.tk[0])A.talk={k:g.tk[0],i:0,t:0,l:I.TALK[g.tk[0]]};if(A.talk.i!==g.tk[1]){A.talk.i=g.tk[1];A.talk.t=0}}else A.talk=null;
 if(g.ph!==A.phase&&A.phase!=='win'&&A.phase!=='xong'){A.phase=g.ph;A.pt=0;if(g.ph==='win'){sfx('win');X.say1('Cứu được bé Quyết rồi!')}X.advHud(1)}replay(g.ev||[])}
const say1b=()=>X.say1('Đại Bàng Núi');
function guestWorld(A){for(const e of A.foes){e.t++;if(e.flash>0)e.flash--;if(e.cd>0)e.cd--;e.x=lerp(e.x,e.tx??e.x,.38);e.y=lerp(e.y,e.ty??e.y,.38);e.walk+=Math.abs((e.tx??e.x)-e.x)>.6||e.st==='lao'?.4:0}const b=A.boss;b.t++;if(b.flash>0)b.flash--;if(b.gx!=null){b.x=lerp(b.x,b.gx,.36);b.y=lerp(b.y,b.gy,.36)}b.gh=b.gh>b.hp?Math.max(b.hp,b.gh-.7):b.hp;for(const s of A.shot){s.t++;s.x+=s.vx;s.y+=s.k==='lan'?0:s.vy}}
function netOut(A){if(++NET.tx%2)return;if(NET.role==='g')return send({i:{id:NET.m.id,n:NET.tx,s:mine(),e:NET.eq}});const b=A.boss,hs={};hs[NET.me]=mine();for(const h of A.pup)if(h.on)hs[h.slot]=NET.rx[h.slot].s;const R=Math.round;
 send({g:{id:NET.m.id,n:NET.tx,w:A.wt,ph:A.phase,z:A.z,lk:A.lock,hs,fo:A.foes.filter(e=>A.pup.some(h=>h.on&&Math.abs(h.x-e.x)<1100)).map(e=>[e.id,KN.indexOf(e.k),R(e.x),R(e.y),e.st,R(e.t),e.face,e.flash,e.cd,r2(e.vx)]),b:[R(b.x),R(b.y),R(b.tx||0),r2(b.hp),b.st,b.t,b.face,b.d||0,b.got||0,b.max],sh:A.shot.filter(s=>s.y>-90).map(s=>[s.id,SN.indexOf(s.k),R(s.x),R(s.y),r2(s.vx),r2(s.vy),s.r,s.t,s.boss||0]),
  fd:A.food.map(q=>[q.k,r2(q.x),q.b,q.fl||0,q.got?1:0]),tk:A.talk?[A.talk.k,Math.min(A.talk.i,A.talk.l.length-1)]:0,wn:A.warn>A.t?1:0,s2:A.say2&&A.say2.t<20?A.say2.s:0,e:NET.eq,ev:NET.ev}})}
function deadNet(){I.A.lost++;dlg(NET.role==='h'?'<h2>Cả đội mệt rồi!</h2><p>Nghỉ một chút rồi cùng đi tiếp từ lá cờ gần nhất.</p><button class="big" data-hn="retry">Cùng chơi tiếp</button><button data-adv="quit">Rời ải</button>':'<h2>Cả đội mệt rồi!</h2><p>Chờ chủ phòng bấm chơi tiếp nhé.</p><button data-adv="quit">Rời ải</button>')}
window.HT={wear,has,moves,sellHorse,ev,pull,netIn,netOut,netBegin,guestWorld,deadNet,look,pack,openShop,openMap2,GOODS};

// ---------- Bấm nút ----------
document.addEventListener('click',e=>{const n=e.target.closest('[data-vn]');if(n){cur=+n.dataset.vn;sfx('pick');return card2()}const w=e.target.closest('[data-nw]');if(w)return noteUI(+w.dataset.nw);
 const s=e.target.closest('[data-adv=shop]');if(s)return openShop(screen==='shop'?'title':'map');if(e.target.closest('[data-adv=again2]')){if(NET?.adv)return NET.role==='h'?startCoop(0,0):lobby();return X.advLevel(0,0,2)}
 const b=e.target.closest('[data-hn]');if(!b||b.disabled)return;const a=b.dataset.hn;
 if(a==='home'){title()}else if(a==='back')back==='title'?title():openMap2(cur);else if(a==='shop')openShop('map');else if(a==='go')goLevel(cur);else if(a==='start')startCoop(0,1);else if(a==='room')lobby();
 else if(a==='film'){const k=cur,f=k===1?['mo','ket']:['mo2','ket2'];X.film(f[0],()=>X.film(f[1],()=>openMap2(k)))}
 else if(a==='coop'){roomMenu('Đi cùng bạn','Một người tạo phòng rồi đọc số phòng cho mọi người. Tối đa '+MAXP+' người cùng đi ải 2.','<button class="big" data-hn="new">Tạo phòng</button>')}
 else if(a==='new'){wantF=3;netJoin(newCode(),'h')}else if(a==='leave'){netLeave();S.mode='cpu';openMap2(2)}else if(a==='retry')startCoop(I.A?.z||0,0);
 else if(a==='horse'||a==='walk'){$('dlg').hidden=true;if(a==='horse'&&buyIt('ngua'))hcb?.();paused=false}
 else if(a.startsWith('who')){who=+a[3];shopUI2()}else if(a.startsWith('tab')){tab=a[3];shopUI2()}
 else if(a==='buy'){if(buyIt(b.dataset.q))keepUI()}
 else if(a==='wear'){const q=GD[b.dataset.q],o=V().on[who],k=slotOf(q);if(isOn(q))delete o[k];else o[k]=q.t==='p'?1:q.id;save();keepUI()}});
function keepUI(){const y=document.querySelector('.vsg').scrollTop;shopUI2();document.querySelector('.vsg').scrollTop=y}
$('title').insertAdjacentHTML('afterend','<section id="vmap"></section><section id="vshop"></section>');
document.querySelector('#shop .in').insertAdjacentHTML('afterbegin','<button class="big" data-adv="shop">Đồ cho Vượt ải: chiêu, ngựa, giáp, quần áo</button>');
{const st=document.createElement('style');st.textContent=`
#vmap,#vshop{display:none;flex:1;height:100%;min-height:0;background:var(--sky)}[data-screen=vmap] #stage,[data-screen=vshop] #stage{display:none}
[data-screen=vmap] #vmap{display:grid;grid-template:auto minmax(0,1fr) auto/minmax(0,1fr)}[data-screen=vshop] #vshop{display:grid;grid-template:auto minmax(0,1fr)/minmax(0,1fr)}
#vmap header,#vshop header{display:flex;align-items:center;gap:10px;padding:8px 14px;background:var(--tile);color:#fff;border-bottom:4px solid var(--ink)}#vmap h2,#vshop h2{margin:0;font:400 25px/1.1 Bangers,"Be Vietnam Pro",sans-serif;flex:1}.is-por #vshop h2,.is-por #vmap h2{font-size:21px}#vmap header .wallet,#vshop header .wallet{color:var(--ink)}
#vbox{overflow:auto;touch-action:pan-y;-webkit-overflow-scrolling:touch;background:#dcebf7}#vroad{position:relative;width:100%;max-width:560px;margin:0 auto;aspect-ratio:${MW1}/${MH1}}#vcv{position:absolute;inset:0;width:100%;height:100%}
.vn{position:absolute;width:88px;height:88px;margin:-44px 0 0 -44px;padding:0;border-radius:50%;border:5px solid var(--ink);background:#fff;overflow:visible;min-height:0;box-shadow:0 5px 0 #2b163066}.vn canvas{width:100%;height:100%;border-radius:50%;display:block}.vn>b{position:absolute;right:-8px;bottom:-4px;min-width:30px;height:30px;border-radius:15px;background:var(--paper);border:3px solid var(--ink);font-size:16px;line-height:23px}
.vn.done{border-color:#f0a800;box-shadow:0 0 0 5px #fff3a8,0 0 26px 12px #ffd23f}.vn.done>b{background:#ffd23f}.vn.now{animation:vp 1.5s infinite alternate}.vn.now canvas{filter:saturate(.75) brightness(.96);opacity:.86}@keyframes vp{to{box-shadow:0 0 0 9px #ffffffb0,0 5px 0 #2b163066}}
.vn.far{opacity:.5}.vn.far canvas{filter:grayscale(.9) brightness(1.05) blur(1.2px)}.vn.on{outline:5px solid #ff6b3d;outline-offset:4px}
.sao{position:absolute;left:50%;top:-22px;translate:-50% 0;white-space:nowrap;font-size:20px;line-height:1;-webkit-text-stroke:3px var(--ink);paint-order:stroke fill}.sao i{font-style:normal;color:#b9b2bd}.sao i{font-style:normal;color:#fff8}.sao i.y{color:#ffc21a}
.vnew{position:absolute;width:150px;translate:0 -50%;display:grid;gap:1px;text-align:left;padding:7px 10px;font-size:12.5px;line-height:1.25;border-radius:12px;min-height:0;border-color:#b8860b;background:#fffbe6}.vnew.l{right:calc(27% + 62px)}.vnew.r{left:calc(26% + 62px)}.vnew b{font:400 17px/1.1 Bangers,"Be Vietnam Pro",sans-serif;color:#b0451a}.vnew span{font-weight:600}.vnew span::before{content:"• "}.vnew u{font-size:12px;color:#1d62b0}.vnew.far{opacity:.6}
#vpin{position:absolute;width:44px;height:44px;margin:-98px 0 0 -62px;border-radius:50% 50% 8px 50%;rotate:45deg;background:var(--sun);border:3px solid var(--ink);overflow:hidden;pointer-events:none;transition:left .6s,top .6s;z-index:2}#vpin canvas{width:100%;height:100%;rotate:-45deg;border-radius:50%}
#vcard{background:var(--paper);border-top:4px solid var(--ink);padding:10px 14px calc(var(--ib) + 12px);display:grid;gap:9px}.vh{display:grid;grid-template-columns:62px 1fr;gap:10px;align-items:center}.vh canvas,.vnote canvas{width:62px;height:62px;border-radius:50%;border:4px solid #b8860b;background:#ffe9a0}.vh b{display:block;font:400 22px/1.12 Bangers,"Be Vietnam Pro",sans-serif}.vh small{font-weight:700;opacity:.8}.vh p{margin:2px 0 0;font-size:13.5px;line-height:1.35}.vh em{font-style:normal;font-weight:800;color:#8a5a00}.vr{margin:0;font-weight:700;font-size:14px}.vr .code{font:400 24px/1 Bangers;letter-spacing:2px}
.vb{display:flex;flex-wrap:wrap;gap:8px}.vb button{flex:1 1 auto;padding:7px 12px;font-size:15px}.vb .big{flex:1 1 100%;font-size:22px}
.is-wide #vmap{grid-template:auto minmax(0,1fr)/minmax(0,1fr) min(340px,42%)!important}.is-wide #vmap header{grid-column:1/3}.is-wide #vcard{border-top:0;border-left:4px solid var(--ink);align-content:center;overflow:auto;padding-right:calc(var(--ir) + 14px)}
.vnote{display:flex;align-items:center;gap:12px}.vnote h2{margin:0}.vdl{margin:0;text-align:left;overflow:auto;max-height:46vh;display:grid;gap:3px}.vdl dt{font:400 19px/1.2 Bangers,"Be Vietnam Pro",sans-serif;color:#b0451a;margin-top:5px}.vdl dd{margin:0;font-size:14.5px;line-height:1.4}
.vsb{display:grid;grid-template-columns:minmax(150px,26%) minmax(0,1fr);gap:12px;padding:10px calc(var(--ir) + 12px) 0 calc(var(--il) + 12px);min-height:0}.vsl{display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:8px;min-height:0;padding-bottom:calc(var(--ib) + 10px)}.vsl canvas{width:100%;height:100%;min-height:0;object-fit:contain;background:#e88a3a;border:4px solid var(--ink);border-radius:16px}.vsl p{margin:0;font-weight:700;font-size:13px;line-height:1.3;color:#fff;text-align:center}.vsw{display:flex;gap:6px}.vsw button{flex:1;padding:5px}.vsw [aria-pressed=true]{background:var(--sun)}
.vsr{display:grid;grid-template-rows:auto minmax(0,1fr);gap:8px;min-height:0}.vsg{overflow:auto;touch-action:pan-y;-webkit-overflow-scrolling:touch;display:grid;gap:9px;grid-template-columns:repeat(auto-fill,minmax(138px,1fr));align-content:start;padding:2px 2px calc(var(--ib) + 22px)}.vsg.c{grid-template-columns:repeat(auto-fill,minmax(220px,1fr))}
.vsi{background:var(--paper);border:3px solid var(--ink);border-radius:14px;padding:8px;display:grid;grid-template-rows:auto 1fr auto;gap:5px;justify-items:center;text-align:center}.vsi>div{width:100%}.vsi canvas{width:84px;height:84px;border-radius:12px;background:#d8ecff}.vsi b{display:block;font:400 18px/1.15 Bangers,"Be Vietnam Pro",sans-serif}.vsi small{display:block;font-size:12.5px;line-height:1.3}.vsi button{width:100%;min-height:38px;padding:5px;font-size:14.5px}.vsi .buy{background:var(--sun)}.vsi .no{opacity:.7}.vsi.on{background:#fff0a8;box-shadow:0 0 0 3px #f0a800}.vsi.lk canvas{filter:grayscale(1) brightness(.85);opacity:.6}.vsi .lo{font-size:12.5px;font-weight:700;line-height:1.25;color:#7a4a00}.vsi .ok{font-weight:800;color:#1f8a4c}
.is-por .vsb{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr)}.is-por .vsl{grid-template:auto 1fr/112px 1fr;padding-bottom:0;align-items:center}.is-por .vsl canvas{grid-row:1/3;height:132px;width:112px}.is-por .vsl p{color:#fff;text-align:left;font-size:14px}.is-por .vsg{grid-template-columns:repeat(3,1fr)}.is-por .vsg.c{grid-template-columns:repeat(2,1fr)}.is-por .vsi canvas{width:74px;height:74px}.is-low .lkt button{min-height:36px}`;document.head.append(st)}
})();
