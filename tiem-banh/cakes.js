/* Hình khối, bánh và nhân vật. Mọi hình bánh vẽ trong ô từ -1 đến 1. */
const $=i=>document.getElementById(i),cv=$('c'),x=cv.getContext('2d'),TAU=Math.PI*2;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const mix=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return`rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*t))})`};

/* ---------- hình bánh, tọa độ từ -1 đến 1 ---------- */
const poly=p=>{const q=new Path2D;p.forEach(([a,b],i)=>i?q.lineTo(a,b):q.moveTo(a,b));q.closePath();return q};
const pill=(q,a,b,c,d,r)=>{const t=Math.atan2(d-b,c-a);q.moveTo(a+r*Math.cos(t+Math.PI/2),b+r*Math.sin(t+Math.PI/2));q.arc(a,b,r,t+Math.PI/2,t+Math.PI*1.5);q.arc(c,d,r,t-Math.PI/2,t+Math.PI/2);q.closePath()};
const starP=(R,r)=>Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,k=i%2?r:R;return[Math.cos(a)*k,Math.sin(a)*k+.04]});
const heartP=k=>Array.from({length:40},(_,i)=>{const t=i/40*TAU;return[k*16*Math.sin(t)**3/17,-k*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))/17-.08*k]});
const man=new Path2D;man.arc(0,-.6,.33,0,TAU);man.closePath();
pill(man,-.6,-.12,.6,-.12,.16);pill(man,0,-.08,0,.3,.31);pill(man,-.13,.35,-.32,.78,.18);pill(man,.13,.35,.32,.78,.18);
const close=p=>[...p,p[0]],wave=(a,b,y,h,n)=>Array.from({length:n*6+1},(_,i)=>[a+(b-a)*i/(n*6),y+h*Math.abs(Math.sin(i/6*Math.PI))]);
const SH={
 man:{n:'người gừng',path:man,g:[
  {candy:[[-.12,-.67],[.12,-.67]],must:1,only:'choco'},{candy:[[0,-.16],[0,.07],[0,.3]],must:1},
  {ice:[Array.from({length:9},(_,i)=>{const a=Math.PI*(.85-.7*i/8);return[.17*Math.cos(a),-.55+.14*Math.sin(a)]})],must:1},
  {ice:[[[-.55,-.25],[-.55,.01]],[[.55,-.25],[.55,.01]]]},{ice:[[[-.42,.62],[-.12,.72]],[[.42,.62],[.12,.72]]]}]},
 star:{n:'ngôi sao',path:poly(starP(.94,.46)),g:[
  {ice:[close(starP(.55,.27))],must:1},{candy:[[0,.04]],must:1},
  {candy:starP(.76,0).filter((_,i)=>i%2<1)}]},
 tree:{n:'cây thông',path:poly([[0,-.92],[.36,-.4],[.2,-.4],[.54,.08],[.32,.08],[.72,.62],[.15,.62],[.15,.88],[-.15,.88],[-.15,.62],[-.72,.62],[-.32,.08],[-.54,.08],[-.2,-.4],[-.36,-.4]]),g:[
  {candy:[[0,-.72]],must:1},{ice:[wave(-.24,.24,-.45,.09,2),wave(-.4,.4,0,.1,3),wave(-.55,.55,.48,.1,4)],must:1},
  {candy:[[-.12,-.2],[.16,-.16],[-.24,.3],[.24,.3],[0,.24]]}]},
 heart:{n:'trái tim',path:poly(heartP(.95)),g:[
  {ice:[close(heartP(.66))],must:1},{candy:[[0,-.05]],must:1},{candy:[[-.3,-.22],[.3,-.22],[0,.32]]}]},
 house:{n:'ngôi nhà',path:poly([[0,-.88],[.3,-.62],[.3,-.84],[.52,-.84],[.52,-.42],[.84,-.12],[.64,-.12],[.64,.82],[-.64,.82],[-.64,-.12],[-.84,-.12]]),g:[
  {ice:[wave(-.68,.68,-.13,.11,5)],must:1},{ice:[[[-.18,.78],[-.18,.34],[0,.24],[.18,.34],[.18,.78]]]},
  {candy:[[0,-.46]],must:1},{candy:[[-.42,.3],[.42,.3],[-.42,.62],[.42,.62]]}]}};
/* khuôn: k là mùa, p là giá trong cửa hàng, o là chỗ đặt cục bột */
const circ=(r,a=0,b=0,n=36)=>Array.from({length:n},(_,i)=>[a+r*Math.cos(i/n*TAU),b+r*Math.sin(i/n*TAU)]);
const flow=(n,r,d,a=-Math.PI/2)=>Array.from({length:90},(_,i)=>{const t=i/90*TAU,q=r+d*Math.cos(n*t);return[q*Math.cos(t+a),q*Math.sin(t+a)]});
const sqr=r=>[[-r,-r],[r,-r],[r,r],[-r,r]];
const balls=(...l)=>{const q=new Path2D;for(const[a,b,r,ry,t]of l){q.ellipse(a,b,r,ry??r,t||0,0,TAU);q.closePath()}return q};
const dots=(n,r,a=-Math.PI/2,y=0)=>Array.from({length:n},(_,i)=>[r*Math.cos(a+i*TAU/n),y+r*Math.sin(a+i*TAU/n)]);
const smile=(y,r=.15)=>({ice:[Array.from({length:9},(_,i)=>{const a=Math.PI*(.85-.7*i/8);return[r*Math.cos(a),y+r*.85*Math.sin(a)]})],must:1});
const face=(y,e=.22)=>[{candy:[[-e,y],[e,y]],must:1,only:'choco'},smile(y+.12)];
const fishP=poly([[-.86,.02],[-.6,-.34],[-.2,-.52],[.0,-.78],[.26,-.5],[.48,-.2],[.66,-.3],[.92,-.56],[.84,-.1],[.84,.14],[.92,.6],[.66,.34],[.48,.24],[.2,.5],[.0,.72],[-.14,.52],[-.58,.38]]);
const fishG=[{candy:[[-.52,-.06]],must:1,only:'choco'},{ice:[[[-.28,-.34],[-.18,0],[-.28,.34]],[[.06,-.34],[.16,0],[.06,.34]]],must:1},{candy:[[-.02,0],[.32,0]]},{ice:[[[.64,-.08],[.8,-.3]],[[.64,.1],[.8,.34]]]}];
const sqG=[{candy:[[0,0]],must:1},{ice:[close(sqr(.42))],must:1},{candy:sqr(.6)},{candy:dots(4,.24)}];
const roG=[{candy:[[0,0]],must:1},{ice:[close(circ(.5))],must:1},{candy:dots(6,.68)},{candy:dots(4,.26)}];
const heG=SH.heart.g,flG=n=>[{candy:[[0,0]],must:1},{ice:[close(circ(.32))],must:1},{candy:dots(n,.64)}];
for(const k in SH)Object.assign(SH[k],{k:'dong',p:0});SH.tree.o=[0,.3];
Object.assign(SH,{
 mit:{k:'dong',p:60,n:'găng tay',path:(()=>{const q=new Path2D;pill(q,.08,-.4,.08,.35,.42);pill(q,-.3,.2,-.55,-.12,.17);q.rect(-.38,.45,.92,.42);return q})(),g:[{ice:[wave(-.3,.46,.62,-.1,4)],must:1},{candy:[[.08,-.2]],must:1},{candy:[[-.14,-.45],[.3,-.45],[.08,.2]]}]},
 snm:{k:'dong',p:140,n:'người tuyết',path:balls([0,-.58,.31],[0,.32,.55]),g:[...face(-.64,.11),{candy:[[0,.08],[0,.32],[0,.56]],must:1},{ice:[[[-.28,-.27],[0,-.2],[.28,-.27]]]}]},
 cas:{k:'dong',p:300,n:'lâu đài',o:[0,.3],path:poly([[-.84,.84],[-.84,-.3],[-.94,-.36],[-.66,-.8],[-.38,-.36],[-.48,-.3],[-.48,-.06],[-.24,-.06],[-.24,-.5],[-.34,-.56],[0,-.98],[.34,-.56],[.24,-.5],[.24,-.06],[.48,-.06],[.48,-.3],[.38,-.36],[.66,-.8],[.94,-.36],[.84,-.3],[.84,.84]]),g:[{ice:[wave(-.72,.72,.1,-.1,5)],must:1},{ice:[[[-.17,.8],[-.17,.46],[0,.32],[.17,.46],[.17,.8]]],must:1},{candy:[[-.66,-.5],[0,-.68],[.66,-.5]],must:1},{candy:[[-.52,.45],[.52,.45]]}]},
 xsq:{k:'xuan',p:0,n:'vuông',path:poly(sqr(.8)),g:sqG},
 xro:{k:'xuan',p:0,n:'tròn',path:poly(circ(.88)),g:roG},
 xhe:{k:'xuan',p:60,n:'trái tim',path:poly(heartP(.95)),g:heG},
 xfl:{k:'xuan',p:140,n:'hoa mai',path:poly(flow(5,.74,.18)),g:flG(5)},
 xfi:{k:'xuan',p:300,n:'cá chép',path:fishP,g:fishG.map(g=>g.only?{...g,only:'den'}:g)},
 hro:{k:'ha',p:0,n:'tròn',path:poly(circ(.86)),g:[...face(-.08),{candy:[[-.48,.18],[.48,.18]]},{candy:[[0,-.6]]}]},
 hhe:{k:'ha',p:0,n:'trái tim',path:poly(heartP(.95)),g:heG},
 hbe:{k:'ha',p:80,n:'gấu',path:balls([0,.1,.76,.7],[-.55,-.55,.27],[.55,-.55,.27]),g:[...face(0),{candy:[[-.55,-.55],[.55,-.55]]},{candy:[[0,-.38]]}]},
 hra:{k:'ha',p:170,n:'thỏ',o:[0,.3],path:balls([0,.3,.68,.58],[-.3,-.5,.19,.46,-.12],[.3,-.5,.19,.46,.12]),g:[...face(.2),{ice:[[[-.33,-.72],[-.27,-.32]],[[.33,-.72],[.27,-.32]]]},{candy:[[-.44,.44],[.44,.44]]}]},
 hfl:{k:'ha',p:280,n:'hoa anh đào',path:poly(flow(5,.74,.19)),g:flG(5)},
 tro:{k:'thu',p:0,n:'tròn',path:poly(flow(18,.86,.035)),g:roG},
 tsq:{k:'thu',p:0,n:'vuông',path:poly(sqr(.8)),g:sqG},
 tfl:{k:'thu',p:90,n:'hoa cúc',path:poly(flow(10,.8,.1)),g:flG(8)},
 tfi:{k:'thu',p:190,n:'cá chép',path:fishP,g:fishG},
 tla:{k:'thu',p:320,n:'đèn lồng',path:(()=>{const q=new Path2D;q.ellipse(0,-.05,.8,.6,0,0,TAU);q.closePath();q.rect(-.34,-.86,.68,.3);q.rect(-.34,.44,.68,.22);q.rect(-.1,.6,.2,.34);return q})(),g:[{candy:[[0,-.05]],must:1},{ice:[[[-.34,-.48],[-.5,-.05],[-.34,.4]],[[.34,-.48],[.5,-.05],[.34,.4]]],must:1},{candy:[[0,-.38],[0,.28]]},{candy:[[0,-.72]]}]}});
const molds=k=>Object.keys(SH).filter(i=>SH[i].k===k);

const ICE={white:['Kem trắng','#ffffff','#d9bfae'],red:['Kem hồng','#ee3f6b','#a01840'],green:['Kem xanh lá','#46bb74','#1e7541'],blue:['Kem xanh dương','#3fa9e0','#1a6795']};
const iceC=k=>{if(ICE[k])return ICE[k];const[h,l]=k.split(',');return['Kem tự chọn màu',`hsl(${h} 85% ${l}%)`,`hsl(${h} 70% ${l*.62}%)`]};
const JIM=['#ff4466','#ffd23f','#3fc4f0','#5fd07f','#ffffff','#b77bff','#f0cc57','#fffdf2','#3a302a']; // 6 tới 8: đỗ xanh, gạo, vừng
const LAT={white:['Lạt tre','#f1e3ab','#8d7a3a'],red:['Lạt đỏ','#e02a38','#8a0e1b'],green:['Lạt xanh','#5fae4a','#245a20'],blue:['Lạt vàng','#f5bd2c','#9a6a08']};
// tên, giá, cỡ
const CANDY={choco:['Sô cô la',0],red:['Kẹo đỏ',0],blue:['Kẹo xanh',0],star:['Kẹo sao',0],heart:['Kẹo tim',0],
 mint:['Lá bạc hà',20,.12],berry:['Việt quất',25,.1],straw:['Dâu tây',35,.14],kiwi:['Kiwi',40,.14],orange:['Lát cam',40,.14],pearl:['Ngọc trai đường',50,.08],cherry:['Anh đào',60,.14],cane:['Kẹo gậy',70,.16],mai:['Hoa mai',80,.14],dao:['Hoa đào',80,.14],choc:['Bánh sô cô la',90,.14],bow:['Nơ lụa',130,.18],crown:['Vương miện',250,.2],
 // chỉ dùng cho bánh chưng
 den:['Hạt đỗ đen',0,.075,'xuan'],phuc:['Chữ Phúc',0,.17,'xuan'],xu:['Đồng tiền cổ',0,.13,'xuan'],hanh:['Dưa hành',0,.13,'xuan'],carot:['Cà rốt tỉa hoa',0,.13,'xuan'],ot:['Ớt đỏ',0,.14,'xuan'],
 lixi:['Bao lì xì',35,.17,'xuan'],nola:['Nơ lá dong',45,.17,'xuan'],phao:['Dây pháo đỏ',60,.19,'xuan'],long:['Đèn lồng',70,.17,'xuan'],chuc:['Nhãn Chúc Tết',120,.24,'xuan'],vang:['Thỏi vàng',200,.18,'xuan']};
const fits=(k,se)=>se==='xuan'?!!CANDY[k][3]||['mai','dao','bow'].includes(k):!CANDY[k][3];
const petals=(c,f,f2,n=5)=>{for(let i=0;i<n;i++){const a=i*TAU/n-Math.PI/2;disc(c,Math.cos(a)*.58,Math.sin(a)*.58,.46,f2);disc(c,Math.cos(a)*.56,Math.sin(a)*.56-.04,.4,f)}disc(c,0,0,.28,'#c96a12');disc(c,0,-.03,.2,'#ffcf3a')};
const word=(c,t,y,h,f)=>{c.fillStyle=f;c.font='800 100px "Baloo 2",sans-serif';c.textAlign='center';c.textBaseline='middle';c.save();c.translate(0,y);c.scale(h/100,h/100);c.fillText(t,0,8);c.restore();c.textBaseline='alphabetic'};
const FRUIT={
 den(c){disc(c,0,0,1,'#14100e',.78);disc(c,-.05,-.08,.85,'#3b302a',.6);disc(c,.35,0,.14,'#fffc',.28)},
 phuc(c){c.save();c.rotate(Math.PI/4);c.fillStyle='#8f0f1c';c.fillRect(-.82,-.82,1.64,1.64);c.fillStyle='#e02233';c.fillRect(-.76,-.76,1.46,1.46);c.strokeStyle='#ffd23f';c.lineWidth=.08;c.strokeRect(-.62,-.62,1.18,1.18);c.restore();word(c,'Phúc',0,.72,'#ffd94a')},
 xu(c){disc(c,0,0,1,'#a86a00');disc(c,-.03,-.05,.9,'#ffcb2e');c.strokeStyle='#c98a10';c.lineWidth=.1;c.beginPath();c.arc(0,0,.72,0,TAU);c.stroke();c.fillStyle='#7d4b00';c.fillRect(-.27,-.27,.54,.54);c.fillStyle='#3d5a1c';c.fillRect(-.19,-.19,.38,.38)},
 hanh(c){c.strokeStyle='#4f9a3c';c.lineCap='round';c.lineWidth=.2;for(const a of[-.35,0,.35]){c.beginPath();c.moveTo(0,-.3);c.quadraticCurveTo(a*.6,-.7,a*1.5,-1);c.stroke()}disc(c,0,.28,.74,'#c9a7b6',.68);disc(c,-.03,.24,.66,'#fff4f6',.6);c.strokeStyle='#e4b9c8';c.lineWidth=.06;for(const r of[.2,.42]){c.beginPath();c.ellipse(0,.24,r,.58,0,0,TAU);c.stroke()}},
 carot(c){for(let i=0;i<6;i++){const a=i*TAU/6;disc(c,Math.cos(a)*.58,Math.sin(a)*.58+.05,.42,'#b84e08');disc(c,Math.cos(a)*.56,Math.sin(a)*.56,.37,'#ff8a24')}disc(c,0,0,.42,'#ff8a24');disc(c,0,0,.24,'#ffc36b')},
 ot(c){c.lineCap='round';for(const[w,f]of[[.62,'#8f0f1c'],[.46,'#e8252f']]){c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(-.5,-.4);c.quadraticCurveTo(.2,-.35,.45,.3);c.stroke();c.lineWidth=w*.55;c.beginPath();c.moveTo(.42,.2);c.quadraticCurveTo(.6,.6,.5,.9);c.stroke()}c.strokeStyle='#3c8a34';c.lineWidth=.22;c.beginPath();c.moveTo(-.62,-.45);c.lineTo(-.95,-.75);c.stroke();c.strokeStyle='#fff9';c.lineWidth=.1;c.beginPath();c.moveTo(-.4,-.5);c.quadraticCurveTo(.1,-.45,.3,-.1);c.stroke()},
 lixi(c){c.fillStyle='#8f0f1c';c.beginPath();c.roundRect(-.68,-.95,1.4,1.98,.1);c.fill();c.fillStyle='#e02233';c.beginPath();c.roundRect(-.68,-.98,1.34,1.9,.1);c.fill();c.fillStyle='#b8142a';c.beginPath();c.moveTo(-.68,-.9);c.lineTo(.66,-.9);c.lineTo(0,-.3);c.fill();disc(c,0,.2,.4,'#ffcb2e');c.fillStyle='#b8142a';c.fillRect(-.13,.07,.26,.26);disc(c,0,-.36,.12,'#ffcb2e')},
 nola(c){for(const s of[-1,1]){c.save();c.scale(s,1);c.fillStyle='#1f5a22';c.beginPath();c.moveTo(0,0);c.bezierCurveTo(.3,-.8,1,-.8,1,-.1);c.bezierCurveTo(.9,.4,.3,.4,0,0);c.fill();c.fillStyle='#4f9a3c';c.beginPath();c.moveTo(.05,-.02);c.bezierCurveTo(.35,-.66,.9,-.66,.9,-.12);c.bezierCurveTo(.8,.26,.3,.26,.05,-.02);c.fill();c.strokeStyle='#1f5a22';c.lineWidth=.14;c.beginPath();c.moveTo(.1,.05);c.lineTo(.5,.95);c.stroke();c.restore()}disc(c,0,0,.22,'#efe0a6')},
 phao(c){c.strokeStyle='#ffd23f';c.lineWidth=.1;c.beginPath();c.moveTo(0,-1);c.lineTo(0,.9);c.stroke();for(let i=0;i<4;i++)for(const s of[-1,1]){c.save();c.translate(s*.36,-.62+i*.44);c.rotate(s*.5);c.fillStyle='#8f0f1c';c.fillRect(-.33,-.15,.7,.34);c.fillStyle='#e8252f';c.fillRect(-.33,-.17,.66,.3);c.fillStyle='#ffd23f';c.fillRect(s>0?.2:-.33,-.17,.12,.3);c.restore()}disc(c,0,.98,.13,'#ffd23f')},
 long(c){c.fillStyle='#ffcb2e';c.fillRect(-.34,-.92,.68,.2);c.fillRect(-.34,.52,.68,.2);c.fillRect(-.05,.7,.1,.4);disc(c,0,-.1,.86,'#8f0f1c',.72);disc(c,0,-.12,.8,'#e8252f',.66);c.strokeStyle='#ffb52e';c.lineWidth=.06;for(const r of[.25,.56]){c.beginPath();c.ellipse(0,-.12,r,.65,0,0,TAU);c.stroke()}},
 chuc(c){c.fillStyle='#8f0f1c';c.beginPath();c.roundRect(-1.02,-.5,2.08,1.1,.12);c.fill();c.fillStyle='#e02233';c.beginPath();c.roundRect(-1.02,-.54,2.02,1.04,.12);c.fill();c.strokeStyle='#ffd23f';c.lineWidth=.05;c.strokeRect(-.92,-.44,1.82,.84);word(c,'Chúc mừng',-.2,.34,'#ffe27a');word(c,'năm mới',.17,.34,'#ffe27a')},
 vang(c){c.fillStyle='#a86a00';c.beginPath();c.moveTo(-1.05,-.35);c.quadraticCurveTo(-.7,.8,0,.8);c.quadraticCurveTo(.7,.8,1.05,-.35);c.quadraticCurveTo(0,.35,-1.05,-.35);c.fill();disc(c,0,-.1,.55,'#a86a00',.48);c.fillStyle='#ffcb2e';c.beginPath();c.moveTo(-.98,-.3);c.quadraticCurveTo(-.65,.7,0,.7);c.quadraticCurveTo(.65,.7,.98,-.3);c.quadraticCurveTo(0,.4,-.98,-.3);c.fill();disc(c,0,-.14,.48,'#ffe27a',.4);disc(c,-.15,-.26,.12,'#fffc')},
 mint(c){for(const s of[-1,1]){c.save();c.rotate(s*.7);disc(c,0,-.5,.36,'#1f7a3c',.62);disc(c,-.04,-.53,.28,'#4fbf6a',.53);c.strokeStyle='#1f7a3c';c.lineWidth=.07;c.beginPath();c.moveTo(0,0);c.lineTo(0,-.9);c.stroke();c.restore()}},
 berry(c){disc(c,0,0,1,'#20275e');disc(c,-.06,-.08,.85,'#4a5bb5');c.fillStyle='#20275e';c.fill(poly(starP(.45,.2)))},
 straw(c){c.fillStyle='#a80d25';c.beginPath();c.moveTo(0,1.1);c.bezierCurveTo(-1.3,.2,-1,-.8,0,-.6);c.bezierCurveTo(1,-.8,1.3,.2,0,1.1);c.fill();c.fillStyle='#ff3b4e';c.beginPath();c.moveTo(0,.98);c.bezierCurveTo(-1.1,.15,-.9,-.72,0,-.55);c.bezierCurveTo(.9,-.72,1.05,.15,0,.98);c.fill();for(const[a,b]of[[-.4,-.1],[0,.05],[.4,-.1],[-.2,.4],[.22,.42],[0,-.3]])disc(c,a,b,.05,'#ffe58a',.08);c.fillStyle='#3fa84f';for(const a of[-1,-.5,0,.5,1]){c.save();c.translate(0,-.62);c.rotate(a);c.beginPath();c.ellipse(0,-.22,.13,.3,0,0,TAU);c.fill();c.restore()}},
 kiwi(c){disc(c,0,0,1,'#7a5a2c');disc(c,0,0,.88,'#8ccf3f');disc(c,0,0,.3,'#eaf7c0');for(let i=0;i<12;i++)disc(c,Math.cos(i*TAU/12)*.46,Math.sin(i*TAU/12)*.46,.055,'#22270f')},
 orange(c){disc(c,0,0,1,'#e8780c');disc(c,0,0,.86,'#ffe3ad');c.fillStyle='#ffa02e';for(let i=0;i<8;i++){c.beginPath();c.moveTo(0,0);c.arc(0,0,.78,i*TAU/8+.08,(i+1)*TAU/8-.08);c.fill()}},
 pearl(c){disc(c,0,0,1,'#b9a9b8');disc(c,-.05,-.08,.88,'#fff6fb')},
 cherry(c){c.strokeStyle='#3c7a2c';c.lineWidth=.12;c.lineCap='round';c.beginPath();c.moveTo(-.5,.3);c.quadraticCurveTo(-.3,-.6,.3,-1);c.quadraticCurveTo(.5,-.4,.5,.3);c.stroke();for(const s of[-.5,.5]){disc(c,s,.45,.5,'#8d0a22');disc(c,s-.04,.41,.42,'#e01f3f');disc(c,s-.18,.26,.1,'#fffc')}},
 cane(c){c.lineCap='round';const p=()=>{c.beginPath();c.moveTo(.3,1);c.lineTo(.3,-.4);c.arc(-.12,-.4,.42,0,Math.PI,true)};c.strokeStyle='#b9a0a4';c.lineWidth=.42;p();c.stroke();c.strokeStyle='#fff';c.lineWidth=.34;p();c.stroke();c.lineCap='butt';c.setLineDash([.24,.24]);c.strokeStyle='#e01f3f';p();c.stroke();c.setLineDash([])},
 mai(c){petals(c,'#ffd83f','#dd9a10')},dao(c){petals(c,'#ffa3c0','#d95c86')},
 choc(c){disc(c,0,0,1,'#1f100c');disc(c,-.03,-.05,.9,'#4a2a20');c.strokeStyle='#8a5d4c';c.lineWidth=.07;c.setLineDash([.12,.1]);c.beginPath();c.arc(0,0,.7,0,TAU);c.stroke();c.setLineDash([]);disc(c,0,0,.3,'#fff3e2')},
 bow(c){for(const[f,w]of[['#9c123c',.16],['#f0527f',0]]){c.fillStyle=c.strokeStyle=f;c.lineWidth=w||.01;c.beginPath();c.moveTo(0,0);c.lineTo(-.95,-.55);c.lineTo(-.95,.45);c.closePath();c.moveTo(0,0);c.lineTo(.95,-.55);c.lineTo(.95,.45);c.closePath();c.moveTo(0,0);c.lineTo(-.45,.95);c.lineTo(-.1,.85);c.closePath();c.moveTo(0,0);c.lineTo(.45,.95);c.lineTo(.1,.85);c.closePath();c.stroke();c.fill()}disc(c,0,0,.25,'#c92257')},
 crown(c){const p=poly([[-.9,.55],[-1,-.45],[-.45,.02],[0,-.8],[.45,.02],[1,-.45],[.9,.55]]);c.strokeStyle='#a86a00';c.lineWidth=.2;c.stroke(p);c.fillStyle='#ffcb2e';c.fill(p);disc(c,0,.28,.15,'#e01f3f');disc(c,-.5,.28,.11,'#38b2f0');disc(c,.5,.28,.11,'#38b2f0');for(const[a,b]of[[-1,-.5],[0,-.86],[1,-.5]])disc(c,a,b,.13,'#fff1b0')}};
const BAKE=[[0,'#f3dcae'],[.45,'#dfa960'],[.7,'#c98540'],[1,'#7d4220'],[1.3,'#33201a']];
const ramp=(R,t)=>{for(let i=1;i<R.length;i++)if(t<=R[i][0])return mix(R[i-1][1],R[i][1],clamp((t-R[i-1][0])/(R[i][0]-R[i-1][0]),0,1));return R[R.length-1][1]},bakeCol=t=>ramp(BAKE,t);

const hash=i=>{const v=Math.sin(i*12.9898+4.1)*43758.5453;return v-Math.floor(v)};
const disc=(c,a,b,r,f,ry)=>{c.fillStyle=f;c.beginPath();c.ellipse(a,b,r,ry??r,0,0,TAU);c.fill()};
function candy(c,k,a,b,r=CANDY[k][2]||.085){
 c.save();c.translate(a,b);c.scale(r,r);c.lineJoin='round';
 if(FRUIT[k]){disc(c,.08,.2,.95,'#0002');FRUIT[k](c);c.restore();return}
 disc(c,.12,.28,1.08,'#0003');
 if(k==='star'||k==='heart'){const p=poly(k==='star'?starP(1.25,.62):heartP(1.25));c.lineWidth=.45;c.strokeStyle=k==='star'?'#cf8a00':'#b01c5a';c.stroke(p);c.fillStyle=k==='star'?'#ffd23f':'#ff7bb0';c.fill(p)}
 else{const[a1,b1]={choco:['#5a2d1c','#331409'],red:['#ff3b4e','#a80d25'],blue:['#38b2f0','#13629a']}[k];disc(c,0,0,1.05,b1);disc(c,-.06,-.1,.88,a1)}
 disc(c,-.32,-.38,.22,'#fffc');c.restore()}
function icing(c,pts,k,lw=.078,lat){
 const go=(dx,dy,w,s)=>{c.lineWidth=w;c.strokeStyle=s;c.beginPath();c.moveTo(pts[0][0]+dx,pts[0][1]+dy);if(pts.length<2)c.lineTo(pts[0][0]+dx+.001,pts[0][1]+dy);for(const p of pts)c.lineTo(p[0]+dx,p[1]+dy);c.stroke()};
 c.lineCap=c.lineJoin='round';const[,a,b]=lat&&LAT[k]||iceC(k);if(lat){c.lineCap='butt';go(.01,.02,lw*1.15,b);go(0,0,lw,a);c.globalAlpha=.45;go(0,-lw*.2,lw*.1,b);go(0,lw*.2,lw*.1,b);c.globalAlpha=1;return}go(.012,.024,lw*1.12,b);go(0,0,lw,a);if(k!=='white')go(-.012,-.016,lw*.22,'#fff8')}
function jimmies(c,l){c.lineCap='round';for(const[a,b,t,k]of l){const u=Math.cos(t)*.03,v=Math.sin(t)*.03;for(const[o,w,f]of[[.009,.034,'#0004'],[0,.03,JIM[k]]]){c.lineWidth=w;c.strokeStyle=f;c.beginPath();c.moveTo(a-u,b-v+o);c.lineTo(a+u,b+v+o);c.stroke()}}}
function tube(c,k){const[,a,b]=iceC(k);c.lineJoin='round';c.save();c.rotate(.6);c.fillStyle=c.strokeStyle=b;c.lineWidth=.16;c.beginPath();c.moveTo(-.55,-.7);c.lineTo(.55,-.7);c.lineTo(.13,.5);c.lineTo(-.13,.5);c.closePath();c.fill();c.stroke();c.fillStyle=a;c.beginPath();c.moveTo(-.5,-.68);c.lineTo(.5,-.68);c.lineTo(.1,.45);c.lineTo(-.1,.45);c.fill();c.fillStyle='#fff';c.fillRect(-.6,-.92,1.2,.24);c.fillStyle='#17477f';c.beginPath();c.moveTo(-.15,.45);c.lineTo(.15,.45);c.lineTo(.06,.9);c.lineTo(-.06,.9);c.fill();c.restore()}
// cuộn lạt
function roll(c,k){const[,a,b]=LAT[k]||iceC(k);c.lineCap='round';for(const[w,f]of[[.3,b],[.2,a]]){c.strokeStyle=f;c.lineWidth=w;for(const r of[.75,.42]){c.beginPath();c.ellipse(-.1,-.1,r,r*.9,0,0,TAU);c.stroke()}c.beginPath();c.moveTo(.5,.45);c.quadraticCurveTo(.7,.9,1,.8);c.stroke()}}
function cookie(c,sh,bake,decos,o={}){
 const p=SH[sh].path,col=bakeCol(bake),edge=mix('#5b2c12','#170c08',clamp(bake-.7,0,.6)/.6);
 c.save();c.lineJoin='round';
 if(!o.flat){c.save();c.translate(.03,.08);c.fillStyle=c.strokeStyle='#0003';c.lineWidth=.12;c.fill(p);c.stroke(p);c.restore()}
 c.fillStyle=c.strokeStyle=bake<.35?mix('#d5ae72','#a8672f',bake/.35):mix('#a8672f','#5b2c12',clamp((bake-.35)/.5,0,1));if(bake>1)c.fillStyle=c.strokeStyle=edge;
 c.lineWidth=.13;c.fill(p);c.stroke(p);
 c.save();c.translate(0,-.016);c.fillStyle=c.strokeStyle=col;c.lineWidth=.06;c.fill(p);c.stroke(p);c.restore();
 c.save();c.clip(p,'nonzero');for(let i=0;i<34;i++){const a=hash(i)*2-1,b=hash(i+50)*2-1;disc(c,a,b,.012+.008*(i%3),i%2?'#fff3':'#4a1f0a30')}c.restore();
 topping(c,decos,o);c.restore()}
function topping(c,decos,o){c.lineJoin='round';
 if(o.guide)for(const g of o.guide){
  if(g.ice){c.setLineDash([.03,.075]);c.lineCap='round';for(const l of g.ice){c.beginPath();l.forEach(q=>c.lineTo(...q));c.lineWidth=.05;c.strokeStyle='#4a1f0a';c.stroke();c.lineWidth=.034;c.strokeStyle=(o.lat?LAT:ICE)[g.c][1];c.stroke()}c.setLineDash([])}
  else{c.globalAlpha=.45;for(const q of g.candy)candy(c,g.c,...q);c.globalAlpha=1}}
 for(const d of decos||[])d.p?icing(c,d.p,d.c,d.w,o.lat):d.s?jimmies(c,d.s):CANDY[d.c]&&candy(c,d.c,d.x,d.y);}
const CHUNG=[[0,'#d3dcae'],[.45,'#a5bf68'],[.7,'#7fa33d'],[1,'#626f2f'],[1.3,'#45471f']];
const SKIN={pink:['vỏ hồng','#ffc0d3','#e283a4'],green:['vỏ trà xanh','#c3dc97','#86aa52'],white:['vỏ trắng','#fff8f0','#d8c4b6'],yellow:['vỏ xoài','#ffdf8c','#dba63c']};
// nhân: mùa, tên, màu, màu đậm, giá
const FILL={thit:['xuan','thịt mỡ','#d98a78','#a8503f',0],dau:['xuan','đậu xanh','#f0cc57','#c4962a',0],ga:['xuan','gà nấm','#d9a86a','#8f6230',45],gac:['xuan','gấc đỏ','#ee5a2e','#a8300f',90],
 dodo:['ha','đậu đỏ','#8e3040','#5c1522',0],dautay:['ha','dâu tây','#ff5a70','#b81f3a',0],xoai:['ha','xoài','#ffb52e','#d07c0a',45],kem:['ha','kem lạnh','#fff3dd','#d9bf98',90],
 tcam:['thu','thập cẩm','#b0743a','#6e3f18',0],dxanh:['thu','đậu xanh','#eac75a','#b8892a',0],sen:['thu','hạt sen','#f3e0ab','#c4a860',45],mon:['thu','khoai môn','#a98bd0','#6c4c98',70],lava:['thu','trứng chảy','#ffa51f','#c96a00',120]};
function block(c,p,edge,col,o){ // đổ bóng, viền, mặt bánh
 c.lineJoin='round';if(!o.flat){c.save();c.translate(.03,.08);c.fillStyle=c.strokeStyle='#0003';c.lineWidth=.12;c.fill(p);c.stroke(p);c.restore()}
 c.fillStyle=c.strokeStyle=edge;c.lineWidth=.13;c.fill(p);c.stroke(p);
 c.save();c.translate(0,-.016);c.fillStyle=c.strokeStyle=col;c.lineWidth=.06;c.fill(p);c.stroke(p);c.restore()}
// bánh bất kỳ: {k mùa, sh khuôn, b độ chín, d trang trí, m:{f nhân, skin, egg}}
function cake(c,q,o={}){
 const k=q.k||'dong',p=SH[q.sh].path,b=q.b,m=q.m||{};if(k==='dong')return cookie(c,q.sh,b,q.d,o);
 c.save();
 if(k==='xuan'){const col=ramp(CHUNG,b);block(c,p,b>1?'#2c2c12':'#2f6327',col,o);
  c.save();c.clip(p);for(let i=0;i<110;i++){c.save();c.translate(hash(i)*2-1,hash(i+200)*2-1);c.rotate(hash(i+7)*3);disc(c,0,0,.045,i%3?'#ffffff30':'#23471833',.02);c.restore()}
  c.lineCap='butt';for(const a of[-.3,.3])for(const v of[0,1]){c.beginPath();if(v){c.moveTo(a,-1);c.lineTo(a,1)}else{c.moveTo(-1,a);c.lineTo(1,a)}c.lineWidth=.075;c.strokeStyle='#4d6b2290';c.stroke();c.lineWidth=.05;c.strokeStyle='#efe0a6';c.stroke()}c.restore()}
 if(k==='ha'){const[,a,e]=SKIN[m.skin||'pink'];block(c,p,b>1?mix(e,'#7a5038',.5):e,b>1?mix(a,'#b08050',.45):a,o);
  c.save();c.clip(p);c.globalAlpha=.5;disc(c,.35,.75,1,e+'55',.5);c.globalAlpha=1;c.lineWidth=.1;c.lineCap='round';c.strokeStyle='#fffc';c.beginPath();c.arc(0,.08,.7,Math.PI*1.1,Math.PI*1.32);c.stroke();disc(c,-.22,-.58,.05,'#fffc');for(let i=0;i<26;i++)disc(c,hash(i)*2-1,hash(i+80)*2-1,.014,'#fff9');c.restore()}
 if(k==='thu'){const col=m.egg?mix(bhex(b),'#f09a1c',b>1?.1:.32):bakeCol(b),e=b<.35?'#c99a5c':b>1?'#2a150c':'#8a4716';block(c,p,e,col,o);
  c.save();c.scale(.8,.8);for(const[d,s,w]of[[.02,e,.05],[-.008,'#ffe0a080',.022]]){c.save();c.translate(0,d);c.strokeStyle=s;c.lineWidth=w;c.stroke(p);c.restore()}c.restore();
  c.save();c.clip(p);c.translate(...(SH[q.sh].o||[0,0]));for(const[d,s,w]of[[.015,e,.04],[-.008,'#ffe0a070',.016]]){c.strokeStyle=s;c.lineWidth=w;for(let i=0;i<8;i++){c.save();c.translate(0,d);c.rotate(i*TAU/8);c.beginPath();c.ellipse(0,-.25,.1,.19,0,0,TAU);c.stroke();c.restore()}}
  if(m.egg){c.strokeStyle='#fff6';c.lineWidth=.06;c.lineCap='round';c.beginPath();c.arc(0,0,.66,Math.PI*1.1,Math.PI*1.35);c.stroke()}c.restore()}
 topping(c,q.d,k==='xuan'?{...o,lat:1}:o);c.restore()}
const hx=v=>Math.round(v).toString(16).padStart(2,'0'),bhex=t=>'#'+bakeCol(t).match(/\d+/g).slice(0,3).map(v=>hx(+v)).join('');
// miếng bánh cắt ra thấy nhân
function slice(c,q){const k=q.k,m=q.m||{},[, ,f,fd]=FILL[m.f]||FILL.dau;disc(c,.05,.72,1,'#0002',.14);
 if(k==='xuan'){c.fillStyle='#2f6327';c.beginPath();c.roundRect(-.9,-.6,1.8,1.3,.12);c.fill();for(const[y,h,s]of[[-.5,1.1,'#dfe6b4'],[-.24,.58,'#f0cc57'],[-.1,.3,f]]){c.fillStyle=s;c.beginPath();c.roundRect(s==='#dfe6b4'?-.8:-.66,y,s==='#dfe6b4'?1.6:1.32,h,.1);c.fill()}for(let i=0;i<9;i++)disc(c,-.55+i*.14,.05+.05*(i%2),.035,fd)}
 if(k==='ha'){const[,a,e]=SKIN[m.skin||'pink'];for(const[r,s]of[[.92,e],[.86,a],[.64,fd],[.6,f]]){c.fillStyle=s;c.beginPath();c.arc(0,.6,r,Math.PI,0);c.closePath();c.fill()}disc(c,-.2,.3,.08,'#fff6');disc(c,.18,.42,.06,'#fff5')}
 if(k==='thu'){c.fillStyle='#8a4716';c.beginPath();c.roundRect(-.95,-.45,1.9,1.15,.2);c.fill();c.fillStyle='#d08a3c';c.beginPath();c.roundRect(-.9,-.42,1.8,1.06,.17);c.fill();c.fillStyle=f;c.beginPath();c.roundRect(-.76,-.28,1.52,.8,.12);c.fill();for(let i=0;i<14;i++)disc(c,hash(i)*1.3-.65,hash(i+30)*.6-.18,.05,fd+'aa');disc(c,0,.12,.3,'#d9700c');disc(c,-.02,.1,.25,'#ff9e2c')}}
const orderDecos=o=>o.g.flatMap(g=>g.ice?g.ice.map(p=>({p,c:g.c})):[]).concat(o.g.flatMap(g=>g.candy?g.candy.map(([a,b])=>({x:a,y:b,c:g.c})):[]));
function mini(el,sz,fn,k=.42){el.width=el.height=sz*2;const c=el.getContext('2d');c.translate(sz,sz);c.scale(sz*2*k,sz*2*k);fn(c)}

/* ---------- khách ---------- */
const WHO=[
 {n:'Bà Lan',me:'bà',skin:'#f3c9a4',hair:'#d9d5dc',top:'#3b6ea8',bun:1,glass:1},
 {n:'Bé Bông',me:'bé',skin:'#ffd9b8',hair:'#3a2018',top:'#ffb52e',tails:1},
 {n:'Chú Tư',me:'chú',skin:'#dca377',hair:'#241613',top:'#2f7d74',tache:1,cap:'#ffd23f'},
 {n:'Người Tuyết',me:'tớ',snow:1,only:'dong',top:'#f2f7fd'},
 {n:'Mèo Mướp',me:'mèo',cat:1,top:'#f2a04a'},
 {n:'Chị Mai',me:'chị',skin:'#f6cda8',hair:'#6b2f1c',top:'#6a4aa5',long:1},
 {n:'Ông Đồ',me:'ông',skin:'#f0c49c',top:'#1f4e8c',khan:1,only:'xuan'},
 {n:'Cô Biển',me:'cô',skin:'#e2a878',hair:'#4a2418',top:'#ff7b5a',long:1,straw:1,only:'ha'},
 {n:'Thỏ Ngọc',me:'thỏ',rab:1,top:'#ffd98a',only:'thu'}];
const JUDGE={n:'Giám khảo',skin:'#f3c9a4',hair:'#5b3a2a',top:'#fff',tache:1,chef:1};
function person(c,w,mood=1,blink){
 c.save();c.lineCap=c.lineJoin='round';
 if(w.long){c.fillStyle=w.hair;c.beginPath();c.roundRect(-1.16,-1,2.32,2.7,1);c.fill()}
 if(w.tails){disc(c,-1.3,.15,.42,w.hair,.6);disc(c,1.3,.15,.42,w.hair,.6);disc(c,-1.08,-.25,.17,'#ee3f6b');disc(c,1.08,-.25,.17,'#ee3f6b')}
 if(w.bun)disc(c,0,-1.25,.5,w.hair);
 c.fillStyle=w.top;c.beginPath();c.moveTo(-1.5,3.2);c.bezierCurveTo(-1.55,1.1,-.7,1.05,0,1.05);c.bezierCurveTo(.7,1.05,1.55,1.1,1.5,3.2);c.fill();
 if(w.cat){c.fillStyle='#f2a04a';for(const s of[-1,1]){c.beginPath();c.moveTo(s*.98,-.3);c.lineTo(s*.9,-1.45);c.lineTo(s*.18,-.92);c.fill()}c.fillStyle='#ffc9c0';for(const s of[-1,1]){c.beginPath();c.moveTo(s*.82,-.7);c.lineTo(s*.8,-1.15);c.lineTo(s*.45,-.9);c.fill()}}
 if(w.rab)for(const s of[-1,1]){c.save();c.translate(s*.45,-.8);c.rotate(s*.16);disc(c,0,-.75,.3,'#fff',.95);disc(c,0,-.72,.15,'#ffc0cc',.7);c.restore()}
 if(!w.snow&&!w.cat&&!w.rab){disc(c,-1,.08,.2,w.skin);disc(c,1,.08,.2,w.skin)}
 const face=w.snow||w.rab?'#fff':w.cat?'#f2a04a':w.skin;disc(c,0,0,1.02,face);
 c.save();c.beginPath();c.arc(0,0,1.02,0,TAU);c.clip();disc(c,1.5,.5,1.05,'#7a2a3a1c',1.5);
 if(w.hair){c.fillStyle=w.hair;c.beginPath();c.moveTo(-1.2,-.05);c.quadraticCurveTo(-.7,-.42,.1,-.72);c.quadraticCurveTo(.6,-.4,1.2,-.05);c.lineTo(1.2,-1.3);c.lineTo(-1.2,-1.3);c.fill()}
 if(w.cat){c.strokeStyle='#b8621b';c.lineWidth=.13;for(const s of[-.32,0,.32]){c.beginPath();c.moveTo(s,-1);c.lineTo(s*.85,-.6);c.stroke()}disc(c,0,.5,.52,'#ffe9cf',.38)}
 c.restore();
 if(w.chef){c.fillStyle='#d9d3dc';c.beginPath();c.roundRect(-.86,-1.3,1.72,.62,.1);c.fill();for(const[a,b,q]of[[-.6,-1.6,.5],[.6,-1.6,.5],[0,-1.8,.62]])disc(c,a,b,q,'#fff');c.fillStyle='#fff';c.fillRect(-.8,-1.55,1.6,.72)}
 if(w.khan){c.fillStyle='#14264a';c.beginPath();c.arc(0,-.3,1.06,Math.PI*1.03,-.03*Math.PI);c.fill();c.strokeStyle='#33508c';c.lineWidth=.09;for(const q of[.3,.52,.74]){c.beginPath();c.ellipse(0,-.3,1,q,0,Math.PI*1.1,Math.PI*1.9);c.stroke()}c.fillStyle='#e8e4ea';c.beginPath();c.moveTo(-.3,.72);c.quadraticCurveTo(0,2,.3,.72);c.fill()}
 if(w.straw){disc(c,0,-.55,1.55,'#d9a13d',.36);c.fillStyle='#f2c766';c.beginPath();c.arc(0,-.6,.85,Math.PI,0);c.fill();c.fillStyle='#f0552d';c.fillRect(-.85,-.82,1.7,.22)}
 if(w.cap){c.fillStyle=w.cap;c.beginPath();c.arc(0,-.42,1.04,Math.PI,0);c.fill();c.fillStyle='#e89a12';c.beginPath();c.roundRect(-1.14,-.56,2.28,.3,.15);c.fill();disc(c,0,-1.5,.24,'#fff')}
 if(w.snow){c.fillStyle='#22335a';c.fillRect(-.66,-1.95,1.32,1.1);c.fillStyle='#ee3f6b';c.fillRect(-.66,-1.2,1.32,.24);c.fillStyle='#22335a';c.beginPath();c.roundRect(-1.1,-.98,2.2,.2,.1);c.fill()}
 c.fillStyle='#2b1418';for(const s of[-.38,.38]){if(blink||mood>1){c.strokeStyle='#2b1418';c.lineWidth=.1;c.beginPath();c.arc(s,.12,.14,Math.PI*1.1,Math.PI*1.9);c.stroke()}else{disc(c,s,.02,.12,'#2b1418',.15);disc(c,s-.04,-.04,.04,'#fff')}}
 if(!w.snow){disc(c,-.62,.36,.17,'#f0506066',.12);disc(c,.62,.36,.17,'#f0506066',.12)}
 if(w.glass){c.strokeStyle='#7a2140';c.lineWidth=.08;for(const s of[-.38,.38]){c.beginPath();c.arc(s,.03,.29,0,TAU);c.stroke()}c.beginPath();c.moveTo(-.09,.03);c.lineTo(.09,.03);c.stroke()}
 if(w.snow){c.fillStyle='#ff8a24';c.beginPath();c.moveTo(-.08,.12);c.lineTo(.72,.32);c.lineTo(-.06,.36);c.fill()}
 if(w.cat){disc(c,0,.32,.1,'#7a2140',.07);c.strokeStyle='#8a4a14';c.lineWidth=.04;for(const s of[-1,1])for(const d of[-.06,.1]){c.beginPath();c.moveTo(s*.55,.42+d);c.lineTo(s*1.2,.36+d*2);c.stroke()}}
 c.strokeStyle='#5b1a24';c.lineWidth=.09;c.beginPath();
 if(mood>1){c.fillStyle='#7d1730';c.arc(0,.46,.27,0,Math.PI);c.closePath();c.fill()}else if(mood===1)c.arc(0,.36,.25,.2*Math.PI,.8*Math.PI);else c.arc(0,.74,.2,1.2*Math.PI,1.8*Math.PI);c.stroke();
 if(w.tache){c.fillStyle=w.hair;c.beginPath();c.moveTo(0,.32);c.quadraticCurveTo(.5,.2,.62,.52);c.quadraticCurveTo(.3,.56,0,.44);c.quadraticCurveTo(-.3,.56,-.62,.52);c.quadraticCurveTo(-.5,.2,0,.32);c.fill()}
 if(w.snow||w.bun){c.strokeStyle='#ee3f6b';c.lineWidth=.32;c.beginPath();c.moveTo(-.72,1.02);c.quadraticCurveTo(0,1.4,.72,1.02);c.stroke()}
 c.restore()}


/* ---------- nguyên liệu theo mùa ---------- */
// kiểu hình: bag túi, pile đống hạt, bottle chai, hoặc vẽ riêng
const ING={flour:['Bột mì','#fffaf0'],sugar:['Đường','#ffffff'],butter:['Bơ','#ffd95e'],egg:['Trứng','#ffb52e'],ginger:['Gừng','#d99b45'],
 rice:['Gạo nếp','#fffdf2','pile'],bean:['Đậu xanh','#f0cc57','pile'],meat:['Thịt','#e59a88'],pepper:['Tiêu','#4a4038','pile'],salt:['Muối','#f2f7fb','jar'],
 nep:['Bột nếp','#fff','bag','#2f9fb5'],starch:['Bột bắp','#ffefb0','bag','#e8a21c'],milk:['Sữa','#fff','bottle'],oil:['Dầu ăn','#f5c93a','bottle'],
 syrup:['Nước đường','#c9701c','bottle'],pomelo:['Hoa bưởi','#f4fff0']};
function ing(c,k){c.lineJoin='round';const[,f,ty,f2]=ING[k];
 if(k==='flour'||ty==='bag'){c.fillStyle='#d9c8bd';c.beginPath();c.moveTo(-.64,-.7);c.lineTo(.64,-.7);c.quadraticCurveTo(.9,.2,.74,.93);c.lineTo(-.74,.93);c.quadraticCurveTo(-.9,.2,-.64,-.7);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(-.6,-.7);c.lineTo(.56,-.7);c.quadraticCurveTo(.8,.2,.66,.88);c.lineTo(-.7,.88);c.quadraticCurveTo(-.85,.2,-.6,-.7);c.fill();c.fillStyle=f2||'#d81e4a';c.fillRect(-.74,-.08,1.44,.5);c.fillStyle='#e3c9c4';c.fillRect(-.6,-.9,1.2,.24)}
 if(k==='sugar')for(const[a,b,g]of[[-.45,.35,'#fff'],[.45,.35,'#f4f8ff'],[0,-.4,'#fff']]){c.fillStyle='#b9cde6';c.fillRect(a-.4,b-.36,.86,.86);c.fillStyle=g;c.fillRect(a-.4,b-.36,.74,.72)}
 if(k==='butter'){c.fillStyle='#e0a51f';c.beginPath();c.roundRect(-.85,-.3,1.7,.95,.12);c.fill();c.fillStyle='#ffe27a';c.beginPath();c.roundRect(-.85,-.45,1.7,.7,.12);c.fill();c.strokeStyle='#e0a51f';c.lineWidth=.07;for(const a of[-.3,.25]){c.beginPath();c.moveTo(a,-.42);c.lineTo(a,.6);c.stroke()}}
 if(k==='egg'){disc(c,0,.1,.68,'#d59a6c',.85);disc(c,-.06,.04,.6,'#f5c69a',.77);disc(c,-.25,-.3,.13,'#fff9',.2)}
 if(k==='ginger'){c.lineCap='round';for(const[w,s]of[[.62,'#96601f'],[.48,'#dba454']]){c.strokeStyle=s;c.lineWidth=w;c.beginPath();c.moveTo(-.6,.4);c.lineTo(.5,-.05);c.moveTo(-.1,.2);c.lineTo(-.25,-.45);c.moveTo(.3,.05);c.lineTo(.55,.55);c.stroke()}}
 if(ty==='pile'){disc(c,0,.5,.95,'#0002',.4);c.fillStyle=mix(f,'#5b4020',.3);c.beginPath();c.moveTo(-.95,.55);c.quadraticCurveTo(0,-1.5,.95,.55);c.quadraticCurveTo(0,.95,-.95,.55);c.fill();for(let i=0;i<46;i++){const b=hash(i)*1.1-.5,a=(hash(i+60)*2-1)*(.18+.62*(b+.5)/1.1);c.save();c.translate(a,b);c.rotate(hash(i+9)*3);disc(c,0,0,.13,i%4?f:mix(f,'#806030',.15),k==='rice'?.07:.11);c.restore()}}
 if(k==='meat'){c.fillStyle='#a8503f';c.beginPath();c.roundRect(-.85,-.5,1.7,1.15,.25);c.fill();c.fillStyle='#e8907c';c.beginPath();c.roundRect(-.85,-.58,1.7,1.1,.25);c.fill();c.fillStyle='#ffe6da';c.fillRect(-.85,-.28,1.7,.2);c.fillRect(-.85,.12,1.7,.14)}
 if(ty==='jar'){c.fillStyle='#8fb4cf';c.beginPath();c.roundRect(-.55,-.5,1.1,1.4,.18);c.fill();c.fillStyle=f;c.beginPath();c.roundRect(-.45,-.2,.9,1,.12);c.fill();c.fillStyle='#17477f';c.beginPath();c.roundRect(-.5,-.85,1,.38,.1);c.fill();for(const a of[-.22,0,.22])disc(c,a,-.68,.05,'#fff')}
 if(ty==='bottle'){c.fillStyle='#7d98a8';c.beginPath();c.roundRect(-.5,-.3,1,1.22,.2);c.roundRect(-.22,-.8,.44,.6,.06);c.fill();c.fillStyle=f;c.beginPath();c.roundRect(-.42,-.22,.84,1.06,.15);c.fill();c.fillStyle='#d81e4a';c.fillRect(-.26,-.95,.52,.24);c.fillStyle='#ffffffb0';c.fillRect(-.3,-.1,.12,.7)}
 if(k==='pomelo')petals(c,'#ffffff','#b6cfae')}
// gạo, đậu, thịt...: công thức gốc và lời tả vị; bán hàng dạy người chơi nghĩa của từng lời, cuộc thi thì không nhắc
const SEA={
 xuan:{n:'Xuân',cake:'bánh chưng',short:'bánh chưng',flow:['mix','fill','layer','boil','deco'],ing:['rice','bean','meat','pepper','salt'],base:[4,2,2,2,2],
  hint:[['ít tiêu','pepper',1],['nhiều tiêu','pepper',4],['bánh ngậy','meat',4],['ít ngậy','meat',1],['đậm vị','salt',3],['nhạt thôi','salt',1],['nhiều đậu','bean',4]],line:'Lạt',
  th:['#1d6b45','#237a50','#0f4a2d','#d3222f','#8a0e1b','#dcefcf','#a9cf98','#f2d596','#f8e4b6','#ffe4ad','#efc26a','#17341f']},
 ha:{n:'Hè',cake:'bánh mochi',short:'mochi',flow:['mix','steam','knead','fill','mold','deco'],ing:['nep','starch','sugar','milk','oil'],base:[4,1,2,2,1],
  hint:[['thật ngọt','sugar',4],['ít ngọt','sugar',1],['béo sữa','milk',4],['ít ngậy','milk',1],['thật dẻo','nep',5]],line:'Sốt',
  th:['#0e7c93','#158ba3','#075366','#e8492a','#9c2a10','#cdeef1','#90d0d8','#ffe7b3','#fff2d0','#fff0c6','#f5cb72','#0c3540']},
 thu:{n:'Thu',cake:'bánh trung thu',short:'trung thu',flow:['mix','fill','wrap','press','egg','bake','deco'],ing:['flour','syrup','oil','egg','pomelo'],base:[4,2,2,1,2],
  hint:[['thật ngọt','syrup',4],['ít ngọt','syrup',1],['bánh ngậy','oil',4],['ít ngậy','oil',1],['thơm hoa bưởi','pomelo',4],['ít hoa bưởi','pomelo',1]],line:'Kem',
  th:['#b4491a','#c15523','#7a2b0a','#8a2a5b','#561336','#ffe1ba','#ecb674','#f1c286','#f7d4a3','#ffdda8','#eba84e','#401a0a']},
 dong:{n:'Đông',cake:'bánh quy gừng',short:'quy gừng',flow:['mix','mold','bake','deco'],ing:['flour','sugar','butter','egg','ginger'],base:[3,2,2,1,2],
  hint:[['ít gừng','ginger',1],['nhiều gừng','ginger',4],['bánh ngậy','butter',4],['ít ngậy','butter',1],['thật ngọt','sugar',4],['ít ngọt','sugar',1]],line:'Kem',
  th:['#a3173f','#b01d48','#6d0c29','#d81e4a','#8d0d2b','#ffd3d8','#e5a3ae','#f6b9bf','#fbd0d3','#ffd3d8','#f3a5b0','#43101f']}};
const STEP={mix:'Nguyên liệu',mold:'Nặn hình',bake:'Nướng',deco:'Trang trí',fill:'Chọn nhân',layer:'Xếp lớp',boil:'Luộc',steam:'Làm chín',knead:'Nhồi bột',wrap:'Bọc nhân',press:'Ép khuôn',egg:'Phết trứng',drink:'Đồ uống'};

/* ---------- đồ uống ---------- */
const DRINK={cacao:['Cacao nóng','#6b3a22','#8a5233'],coffee:['Cà phê','#2e1a12','#a5713f'],milk:['Sữa tươi','#fffaf0','#ffffff'],tea:['Trà đào','#e8903a','#f5b25e']};
const ADD={white:['Đường trắng'],brown:['Đường nâu'],marsh:['Kẹo dẻo'],ice:['Đá viên'],cream:['Kem tươi']};
function addIcon(c,k){if(k==='white'||k==='brown')for(const[a,b]of[[-.42,.35],[.42,.35],[0,-.4]]){c.fillStyle=k==='white'?'#b9cde6':'#6e3c14';c.fillRect(a-.38,b-.36,.82,.82);c.fillStyle=k==='white'?'#fff':'#b0702e';c.fillRect(a-.38,b-.36,.7,.68)}
 if(k==='marsh')for(const[a,b,f]of[[-.4,.2,'#ffc6d6'],[.4,.1,'#fff'],[0,-.35,'#ffe9b0']]){c.fillStyle='#c9a5a5';c.beginPath();c.roundRect(a-.36,b-.3,.76,.74,.2);c.fill();c.fillStyle=f;c.beginPath();c.roundRect(a-.36,b-.34,.7,.68,.2);c.fill()}
 if(k==='ice')for(const[a,b]of[[-.35,.25],[.35,-.15]]){c.fillStyle='#5fa9cf';c.beginPath();c.roundRect(a-.42,b-.42,.88,.88,.14);c.fill();c.fillStyle='#d6f1fc';c.beginPath();c.roundRect(a-.42,b-.42,.78,.78,.14);c.fill();c.fillStyle='#fff';c.fillRect(a-.28,b-.28,.2,.3)}
 if(k==='cream'){for(const[y,r]of[[.45,.8],[0,.6],[-.38,.38]]){disc(c,0,y+.05,r,'#d9c6b4',r*.45);disc(c,0,y,r*.96,'#fffaf2',r*.42)}disc(c,0,-.66,.2,'#e01f3f')}}
function cup(c,d){const B=DRINK[d.base],n=k=>d.add[k]||0;disc(c,0,.84,.85,'#0003',.12);
 c.strokeStyle='#cfd9e6';c.lineWidth=.16;c.beginPath();c.arc(.68,.12,.3,-1.3,1.3);c.stroke();
 c.fillStyle='#cfd9e6';c.beginPath();c.moveTo(-.72,-.5);c.lineTo(.72,-.5);c.quadraticCurveTo(.72,.85,.3,.85);c.lineTo(-.3,.85);c.quadraticCurveTo(-.72,.85,-.72,-.5);c.fill();
 c.fillStyle='#fff';c.beginPath();c.moveTo(-.72,-.5);c.lineTo(.6,-.5);c.quadraticCurveTo(.58,.8,.2,.8);c.lineTo(-.3,.8);c.quadraticCurveTo(-.72,.8,-.72,-.5);c.fill();
 c.fillStyle='#d3222f';c.fill(poly(heartP(.24).map(([a,b])=>[a-.08,b+.16])));
 disc(c,0,-.5,.72,'#dfe6ef',.2);if(B){disc(c,0,-.48,.64,B[1],.16);disc(c,-.08,-.5,.44,B[2],.09)}else disc(c,0,-.48,.64,'#b7c2d1',.16);
 const fl=(k,m)=>{for(let i=0;i<m;i++){c.save();c.translate(-.32+i*.32,-.56-(i%2)*.05);c.scale(.17,.17);addIcon(c,k);c.restore()}};
 if(n('ice'))fl('ice',3);if(n('marsh'))fl('marsh',3);if(n('cream')){c.save();c.translate(0,-.78);c.scale(.42,.42);addIcon(c,'cream');c.restore()}
 let i=0;for(const k of['white','brown'])for(let j=0;j<n(k);j++,i++){c.fillStyle=k==='white'?'#b9cde6':'#6e3c14';c.fillRect(-1.16+i%2*.2,.7-Math.floor(i/2)*.2,.18,.18);c.fillStyle=k==='white'?'#fff':'#b0702e';c.fillRect(-1.16+i%2*.2,.7-Math.floor(i/2)*.2,.15,.15)}}
