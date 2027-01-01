/* Nhân vật của người chơi: kiểu dáng, cách vẽ và màn chỉnh sửa. */
const PAL=['#ffffff','#2b2b33','#d3222f','#f0527f','#ff8a24','#ffcb2e','#46a85a','#2f9fb5','#2f5fb0','#7a4fb5','#8a5a34','#f3c9d4'],HAIRC=['#1f1614','#4a2418','#7a4424','#b5692c','#e8b64c','#d9d5dc','#c2352b','#f07fa8','#4a7fd0','#7a4fb5','#3f9a72'],SKC=['#ffe3cc','#ffd9b8','#f3c9a4','#dca377','#b3754a','#7d4b30'];
// mỗi mục: tên, giá
const WEAR={
 eye:[['Mắt tròn'],['Mắt cười'],['Mắt to'],['Mắt mơ màng'],['Mắt lém lỉnh'],['Mắt sao',60]],
 mouth:[['Cười mỉm'],['Cười tươi'],['Miệng chúm'],['Miệng mèo'],['Lè lưỡi']],
 ex:[['Má hồng'],['Tàn nhang'],['Kính tròn'],['Ria mép'],['Kính râm',50],['Nốt ruồi']],
 hair:[['Húi cua'],['Tóc ngắn'],['Tóc bob'],['Tóc dài'],['Đuôi ngựa'],['Hai bím'],['Búi cao'],['Tóc xoăn'],['Mái lệch']],
 top:[['Áo bếp'],['Áo thun'],['Áo kẻ sọc'],['Áo hoodie'],['Áo và tạp dề'],['Áo sơ mi nơ',60],['Áo dài',120]],
 bot:[['Quần dài'],['Quần đùi'],['Chân váy'],['Váy xòe dài'],['Váy tầng',80],['Đầm công chúa',150]],
 hat:[['Không mũ'],['Mũ bếp'],['Mũ lưỡi trai'],['Mũ len'],['Nơ cài'],['Nón lá',40],['Mũ rơm',40],['Tai mèo',80],['Vương miện',200]],
 shoe:[['Giày thể thao'],['Giày búp bê'],['Dép quai'],['Bốt',50],['Giày có cánh',150]]};
const wKey=(p,i)=>'w-'+p+i,wHas=(p,i)=>has(wKey(p,i),WEAR[p][i][1]);
function okMe(d){const g=(k,v,n)=>int(d?.[k],v,0,n-1),o={n:String(d?.n??'').replace(/[\p{C}<>]/gu,'').slice(0,12),skin:g('skin',1,SKC.length),hc:g('hc',1,HAIRC.length)};for(const k in WEAR)o[k]=g(k,{hair:1,hat:1}[k]||0,WEAR[k].length);for(const[k,v]of[['tc',0],['bc',8],['ac',2],['sc',2]])o[k]=g(k,v,PAL.length);return o}
const shade=(f,k=.25)=>mix(f,'#2a1020',k);
// đầu: tâm mặt ở gốc, bán kính 1
function avBack(c,m){c.fillStyle=shade(HAIRC[m.hc],.3);c.beginPath();if(m.hair===3)c.roundRect(-1.28,-1,2.56,3.1,1);if(m.hair===2)c.roundRect(-1.22,-1.08,2.44,2.1,[1.1,1.1,.5,.5]);c.fill()}
function avHead(c,m,mood=1,blink){
 const h=HAIRC[m.hc],hd=shade(h,.3),sk=SKC[m.skin],cap=[1,2,3,5,6].includes(m.hat);c.save();c.lineCap=c.lineJoin='round';
 if(m.hair===4){disc(c,1.15,.1,.42,hd,1);disc(c,1.02,-.7,.2,PAL[m.ac])}
 if(m.hair===5)for(const s of[-1,1]){for(let i=0;i<3;i++)disc(c,s*(1.12+i*.04),.35+i*.42,.3-i*.03,i%2?h:hd,.3);disc(c,s*1.2,1.48,.13,PAL[m.ac])}
 if(m.hair===6&&!cap){disc(c,0,-1.25,.5,hd);disc(c,-.05,-1.3,.42,h)}
 if(m.hair===7)for(let i=0;i<11;i++){const a=Math.PI*(.92+i*.116);disc(c,Math.cos(a)*1.02,Math.sin(a)*1.02+.02,.4,i%2?h:hd)}
 disc(c,-1,.1,.2,sk);disc(c,1,.1,.2,sk);disc(c,0,0,1.02,sk);
 c.save();c.beginPath();c.arc(0,0,1.03,0,TAU);c.clip();disc(c,1.5,.5,1.05,'#7a2a3a1c',1.5);c.fillStyle=h;c.beginPath();
 if(m.hair===0){c.arc(0,-.28,1.12,Math.PI*1.06,Math.PI*1.94);c.quadraticCurveTo(0,-.75,-1.05,-.48)}
 else if(m.hair===8){c.moveTo(-1.2,-1.2);c.lineTo(1.2,-1.2);c.lineTo(1.2,.2);c.quadraticCurveTo(.9,-.35,.75,-.5);c.quadraticCurveTo(-.2,-.2,-1.2,.25)}
 else if(m.hair===2||m.hair===5){c.moveTo(-1.2,-1.2);c.lineTo(1.2,-1.2);c.lineTo(1.2,.1);c.lineTo(.85,-.32);c.quadraticCurveTo(0,-.5,-.85,-.32);c.lineTo(-1.2,.1)}
 else if(m.hair===7){for(let i=0;i<6;i++){c.moveTo(-.95+i*.38+.34,-.72);c.arc(-.95+i*.38,-.72,.34,0,TAU)}c.rect(-1.2,-1.3,2.4,.5)}
 else{c.moveTo(-1.2,.05);c.quadraticCurveTo(-.75,-.4,.15,-.72);c.quadraticCurveTo(.7,-.4,1.2,.05);c.lineTo(1.2,-1.3);c.lineTo(-1.2,-1.3)}
 c.fill();c.restore();
 // mặt
 const ey=mood>1||blink?1:m.eye;c.strokeStyle='#2b1418';for(const s of[-.38,.38]){
  if(ey===1||ey===4&&s>0){c.lineWidth=.1;c.beginPath();c.arc(s,.14,.15,Math.PI*1.1,Math.PI*1.9);c.stroke()}
  else if(ey===5){c.fillStyle='#2b1418';c.save();c.translate(s,.03);c.fill(poly(starP(.22,.1)));c.restore();disc(c,s,.04,.05,'#ffcb2e')}
  else{const r=ey===2?.19:.12;disc(c,s,.03,r,'#2b1418',r*1.25);disc(c,s-r*.35,-.03-r*.2,r*.36,'#fff');if(ey===2)disc(c,s+r*.3,.12,r*.2,'#fff');if(ey===3){c.lineWidth=.09;c.beginPath();c.moveTo(s-.18,-.08);c.lineTo(s+.18,-.08);c.stroke();c.lineWidth=.05;const q=Math.sign(s);c.beginPath();c.moveTo(s+q*.17,-.07);c.lineTo(s+q*.28,-.15);c.stroke()}}}
 if(m.ex===0||mood>1){disc(c,-.62,.36,.17,'#f0506066',.12);disc(c,.62,.36,.17,'#f0506066',.12)}
 if(m.ex===1)for(const[a,b]of[[-.66,.3],[-.52,.38],[-.72,.42],[.66,.3],[.52,.38],[.72,.42]])disc(c,a,b,.035,shade(sk,.4));
 if(m.ex===5)disc(c,.4,.56,.045,'#3a1c14');
 if(m.ex===2||m.ex===4){c.strokeStyle=m.ex===4?'#16161c':'#7a2140';c.lineWidth=.08;for(const s of[-.38,.38]){c.beginPath();if(m.ex===4)c.roundRect(s-.3,-.16,.6,.4,[.06,.06,.2,.2]);else c.arc(s,.03,.29,0,TAU);if(m.ex===4){c.fillStyle='#16161c';c.fill();c.fillStyle='#fff5';c.fillRect(s-.18,-.1,.1,.2)}else c.stroke()}c.beginPath();c.moveTo(-.09,.0);c.lineTo(.09,.0);c.stroke()}
 c.strokeStyle='#5b1a24';c.lineWidth=.09;c.beginPath();
 if(mood>1||m.mouth===1){c.fillStyle='#7d1730';c.arc(0,.44,.26,0,Math.PI);c.closePath();c.fill();c.stroke()}
 else if(mood===0){c.arc(0,.74,.2,1.2*Math.PI,1.8*Math.PI);c.stroke()}
 else if(m.mouth===2)disc(c,0,.52,.09,'#c2304a',.11);
 else if(m.mouth===3){c.arc(-.11,.44,.12,.1*Math.PI,.9*Math.PI);c.moveTo(.22,.48);c.arc(.11,.44,.12,.1*Math.PI,.9*Math.PI);c.stroke()}
 else{c.arc(0,.36,.25,.2*Math.PI,.8*Math.PI);c.stroke();if(m.mouth===4){disc(c,.08,.66,.1,'#f0527f',.14)}}
 if(m.ex===3){c.fillStyle=h;c.beginPath();c.moveTo(0,.3);c.quadraticCurveTo(.45,.18,.56,.46);c.quadraticCurveTo(.3,.5,0,.4);c.quadraticCurveTo(-.3,.5,-.56,.46);c.quadraticCurveTo(-.45,.18,0,.3);c.fill()}
 // mũ
 const a=PAL[m.ac],ad=shade(a);
 if(m.hat===1){c.fillStyle='#d9d3dc';c.beginPath();c.roundRect(-.86,-1.3,1.72,.62,.1);c.fill();for(const[u,v,q]of[[-.6,-1.6,.5],[.6,-1.6,.5],[0,-1.8,.62]])disc(c,u,v,q,'#fff');c.fillStyle='#fff';c.fillRect(-.8,-1.55,1.6,.72);c.fillStyle=a;c.fillRect(-.86,-.94,1.72,.16)}
 if(m.hat===2){c.fillStyle=a;c.beginPath();c.arc(0,-.4,1.06,Math.PI,0);c.fill();c.fillStyle=ad;c.beginPath();c.roundRect(-.2,-.56,1.75,.24,.12);c.fill();disc(c,0,-1.46,.1,ad)}
 if(m.hat===3){c.fillStyle=a;c.beginPath();c.arc(0,-.42,1.06,Math.PI,0);c.fill();c.fillStyle=ad;c.beginPath();c.roundRect(-1.14,-.58,2.28,.32,.15);c.fill();disc(c,0,-1.54,.26,'#fff')}
 if(m.hat===4){c.save();c.translate(.62,-.86);c.rotate(.5);c.scale(.5,.5);c.fillStyle=ad;c.beginPath();c.moveTo(0,0);c.lineTo(-.95,-.6);c.lineTo(-.95,.55);c.moveTo(0,0);c.lineTo(.95,-.6);c.lineTo(.95,.55);c.fill();c.fillStyle=a;c.beginPath();c.moveTo(0,0);c.lineTo(-.85,-.48);c.lineTo(-.85,.4);c.moveTo(0,0);c.lineTo(.85,-.48);c.lineTo(.85,.4);c.fill();disc(c,0,0,.26,ad);c.restore()}
 if(m.hat===5){c.fillStyle='#b98a3c';c.beginPath();c.moveTo(-1.65,-.42);c.lineTo(0,-1.75);c.lineTo(1.65,-.42);c.quadraticCurveTo(0,-.1,-1.65,-.42);c.fill();c.fillStyle='#f0d592';c.beginPath();c.moveTo(-1.6,-.46);c.lineTo(0,-1.72);c.lineTo(1.6,-.46);c.quadraticCurveTo(0,-.22,-1.6,-.46);c.fill();c.strokeStyle='#d0a85a';c.lineWidth=.04;for(const q of[.35,.6,.82]){c.beginPath();c.moveTo(-1.6*q,-1.72+1.26*q);c.quadraticCurveTo(0,-1.72+1.48*q,1.6*q,-1.72+1.26*q);c.stroke()}}
 if(m.hat===6){disc(c,0,-.55,1.55,'#d9a13d',.36);c.fillStyle='#f2c766';c.beginPath();c.arc(0,-.6,.85,Math.PI,0);c.fill();c.fillStyle=a;c.fillRect(-.85,-.82,1.7,.22)}
 if(m.hat===7)for(const s of[-1,1]){c.fillStyle=a;c.beginPath();c.moveTo(s*.95,-.45);c.lineTo(s*.88,-1.5);c.lineTo(s*.2,-.98);c.fill();c.fillStyle='#ffc0cc';c.beginPath();c.moveTo(s*.8,-.75);c.lineTo(s*.78,-1.22);c.lineTo(s*.42,-.96);c.fill()}
 if(m.hat===8){c.save();c.translate(0,-1.16);c.scale(.72,.55);FRUIT.crown(c);c.restore()}
 c.restore()}
// áo: hình thân trên, dùng cho cả chân dung lẫn toàn thân; khung x -1..1, y 0..1
function avTop(c,m){const a=PAL[m.tc],d=shade(a,.3),b=PAL[m.ac];
 if(m.top===0){c.strokeStyle=b;c.lineWidth=.08;c.beginPath();c.moveTo(0,.05);c.lineTo(0,1);c.stroke();for(const y of[.3,.55,.8])for(const s of[-.22,.22])disc(c,s,y,.05,b);c.fillStyle=b;c.beginPath();c.moveTo(-.4,0);c.lineTo(.4,0);c.lineTo(0,.28);c.fill()}
 if(m.top===1){c.fillStyle=b;c.fill(poly(heartP(.24).map(([u,v])=>[u,v*.8+.5])))}
 if(m.top===2){c.fillStyle=b;for(const y of[.2,.46,.72])c.fillRect(-1.6,y,3.2,.12)}
 if(m.top===3){c.strokeStyle=d;c.lineWidth=.07;c.beginPath();c.arc(0,-.05,.42,.1*Math.PI,.9*Math.PI);c.stroke();for(const s of[-.14,.14]){c.beginPath();c.moveTo(s,.32);c.lineTo(s,.6);c.stroke()}c.fillStyle=d;c.beginPath();c.roundRect(-.42,.68,.84,.26,.08);c.fill()}
 if(m.top===4){c.fillStyle=b;c.beginPath();c.roundRect(-.52,.24,1.04,.9,.08);c.fill();c.lineWidth=.09;c.strokeStyle=b;for(const s of[-1,1]){c.beginPath();c.moveTo(s*.44,.28);c.lineTo(s*.34,-.02);c.stroke()}c.fillStyle='#fff9';c.beginPath();c.roundRect(-.26,.6,.52,.3,.06);c.fill()}
 if(m.top===5){c.strokeStyle=d;c.lineWidth=.05;c.beginPath();c.moveTo(0,.2);c.lineTo(0,1);c.stroke();c.fillStyle=b;c.beginPath();c.moveTo(0,.14);c.lineTo(-.34,-.02);c.lineTo(-.34,.34);c.moveTo(0,.14);c.lineTo(.34,-.02);c.lineTo(.34,.34);c.fill()}
 if(m.top===6){c.strokeStyle=b;c.lineWidth=.07;c.beginPath();c.moveTo(0,.06);c.quadraticCurveTo(.4,.2,.62,.5);c.stroke();c.fillStyle=b;c.fillRect(-.3,-.04,.6,.12);for(const[u,v]of[[-.3,.45],[-.15,.72],[.1,.6]])disc(c,u,v,.07,b)}}
function avBust(c,m,mood,blink){c.save();avBack(c,m);c.beginPath();c.moveTo(-1.5,3.2);c.bezierCurveTo(-1.55,1.1,-.7,1.05,0,1.05);c.bezierCurveTo(.7,1.05,1.55,1.1,1.5,3.2);c.fillStyle=PAL[m.tc];c.fill();c.save();c.clip();c.translate(0,1.1);c.scale(1.15,1.15);avTop(c,m);c.restore();if(m.tc===0){c.strokeStyle='#0002';c.lineWidth=.05;c.stroke()}avHead(c,m,mood,blink);c.restore()}
// toàn thân: gốc ở bàn chân, cao khoảng 62; mode 0 chạy, 1 nhảy, 2 trượt, 3 đứng chào
function avBody(c,m,ph,mode,box,t=0){
 const s=Math.sin(ph*TAU),sk=SKC[m.skin],skd=shade(sk,.14),B=PAL[m.bc],Bd=shade(B,.25),Tc=PAL[m.tc],Td=shade(Tc,.16),sh=PAL[m.sc];c.save();c.lineCap='round';c.lineJoin='round';if(mode===2){c.translate(-4,-3);c.rotate(-1.05);c.translate(0,3)}
 if(mode===3&&!calm)c.scale(1,1+Math.sin(t/420)*.012);
 c.save();c.translate(1,-44);c.scale(10.5,10.5);avBack(c,m);c.restore();
 for(const k of[-1,1]){const a=mode===1?k*.7:mode===2?.3:mode===3?0:s*k*.75,hx=mode===3?k*4:0,fx=hx+Math.sin(a)*12,f=m.bot===0;
  c.strokeStyle=f?(k<0?Bd:B):k<0?skd:sk;c.lineWidth=f?7:5.5;c.beginPath();c.moveTo(hx,-19);c.lineTo(fx,-4);c.stroke();
  if(m.bot===1){c.strokeStyle=k<0?Bd:B;c.lineWidth=8;c.beginPath();c.moveTo(hx,-19);c.lineTo((hx+fx)/2,-13);c.stroke()}
  // giày
  const d=shade(sh,.3);c.fillStyle=k<0?d:sh;
  if(m.shoe===3){c.beginPath();c.roundRect(fx-3.6,-11,7.4,9,2);c.fill()}
  c.beginPath();c.ellipse(fx+(mode===3?k*1:1.6),-2.6,5,3,0,0,TAU);c.fill();
  if(m.shoe===0){c.fillStyle='#fff';c.fillRect(fx-3+(mode===3?k:1.6),-1.2,7,1.6)}if(m.shoe===1){c.strokeStyle=d;c.lineWidth=1.4;c.beginPath();c.moveTo(fx-2.4,-6);c.lineTo(fx+3,-6);c.stroke()}
  if(m.shoe===2){c.fillStyle=sk;c.beginPath();c.ellipse(fx+1.4,-3.4,3.2,1.6,0,0,TAU);c.fill();c.strokeStyle=sh;c.lineWidth=1.5;c.beginPath();c.moveTo(fx-.5,-5);c.lineTo(fx+2.8,-2);c.stroke()}
  if(m.shoe===4){c.fillStyle='#fff';for(const q of[0,1,2]){c.beginPath();c.ellipse(fx-5-q*1.5,-6-q*2.1,4-q*.8,1.3,.5,0,TAU);c.fill()}}}
 if(m.bot>1){const L=[0,0,-11,-5,-10,-3][m.bot],w=[0,0,9,12,11,15][m.bot],q=mode===3?0:s*1.5;c.fillStyle=B;c.beginPath();c.moveTo(-6,-24);c.lineTo(6,-24);c.quadraticCurveTo(w*.8,(L-20)/2,w+q,L);c.quadraticCurveTo(0,L+3,-w+q,L);c.quadraticCurveTo(-w*.8,(L-20)/2,-6,-24);c.fill();c.strokeStyle=Bd;c.lineWidth=1;if(m.bot===4)for(const k of[.45,.75]){c.beginPath();c.moveTo(-w*k-3,-22+(L+22)*k);c.quadraticCurveTo(0,-19+(L+22)*k,w*k+3,-22+(L+22)*k);c.stroke()}else for(const k of[-.4,.1,.5]){c.beginPath();c.moveTo(k*6,-20);c.lineTo(k*w+q,L);c.stroke()}
  if(m.bot===5){for(let i=-3;i<4;i++)disc(c,i*w/3.4+q,L,2.4,'#fff');disc(c,0,-22,1.6,'#ffcb2e')}}
 // thân và tay
 const armB=mode===3?[[-7,-30],[-11,-21]]:null;if(armB){c.strokeStyle=Td;c.lineWidth=5;c.beginPath();c.moveTo(...armB[0]);c.lineTo(...armB[1]);c.stroke();disc(c,-11.4,-19.5,2.6,sk)}
 c.fillStyle=Tc;if(m.top===6){c.beginPath();c.moveTo(-7,-26);c.lineTo(7,-26);c.lineTo(8+(mode===3?0:s*3),-7);c.lineTo(-6+(mode===3?0:s*3),-7);c.fill()}
 c.beginPath();c.roundRect(-8.5,-35,17,16,[6,6,3,3]);c.fill();c.save();c.clip();c.translate(0,-35);c.scale(8.5,15);avTop(c,m);c.restore();if(m.tc===0){c.strokeStyle='#0003';c.lineWidth=.7;c.stroke()}
 c.strokeStyle=Td;c.lineWidth=5;if(mode===3){const w=calm?-.6:-.6+Math.sin(t/180)*.25,ex=15,ey=-36;c.beginPath();c.moveTo(7,-31);c.lineTo(ex-1,ey+4);c.stroke();disc(c,ex+Math.sin(w)*-2,ey,2.7,sk)}
 else{c.beginPath();c.moveTo(4,-29);c.lineTo(13,-27);c.stroke();disc(c,15.5,-27,2.6,sk);c.fillStyle='#e9c9a0';c.fillRect(11,-25.5,23,3);if(box)c.drawImage(box,13,-46,20.5,20.5)}
 c.translate(1,-44);c.scale(10.5,10.5);avHead(c,m,mode===3?1:1,calm?false:t%3900<130);c.restore()}

/* màn tạo nhân vật */
const MET=[['Mặt',['eye','mouth','ex'],'skin',SKC],['Tóc',['hair'],'hc',HAIRC],['Áo',['top'],'tc',PAL],['Quần, váy',['bot'],'bc',PAL],['Mũ',['hat'],'ac',PAL],['Giày',['shoe'],'sc',PAL],['Khác',[]]];
let meTab=0,tryOn=null;
VIEW.me=()=>{$('top').innerHTML='';const T=MET[meTab],m=tryOn?{...S.me,...tryOn}:S.me,tr=tryOn&&Object.keys(tryOn)[0];
 $('pan').innerHTML=`<div class="seg sc6">${MET.map((q,i)=>`<button id="mt${i}" aria-pressed="${i===meTab}">${q[0]}</button>`).join('')}</div>`+(T[1].length?T[1].map(p=>`<div class="strip${meTab?'':' cmp'}">${WEAR[p].map((w,i)=>`<button class="jar${wHas(p,i)?'':' lk'}" id="w-${p}${i}" aria-pressed="${m[p]===i}"><canvas></canvas>${w[0]}${wHas(p,i)?'':`<i>${w[1]} xu</i>`}</button>`).join('')}</div>`).join('')+`<div class="sw">${T[3].map((f,i)=>`<button id="cl${i}" style="--c:${f}" aria-label="Màu ${i+1}" aria-pressed="${m[T[2]]===i}"></button>`).join('')}</div>${meTab===4||meTab===2?'<p class="nt">Màu ở mục Mũ cũng là màu nơ, viền và họa tiết áo.</p>':''}`
  :`<label class="lb" for="nick">Tên đầu bếp</label><input type="text" id="nick" maxlength="12" autocomplete="off" placeholder="Ví dụ: Bếp Tí"><label class="lb" for="mv">Mã chuyển tiệm sang máy hoặc link khác</label><textarea id="mv" spellcheck="false" placeholder="Dán mã ở đây để lấy tiệm cũ về"></textarea><div class="row eq sm">${btn('cp','Lấy mã của tôi','alt')}${btn('im','Nhận tiệm','alt')}</div><p id="say" class="nt" style="margin-top:12px"></p>`)+(tr&&!wHas(tr,m[tr])?btn('by',S.coins<WEAR[tr][m[tr]][1]?`Cần ${WEAR[tr][m[tr]][1]} xu`:`Mua ${WEAR[tr][m[tr]][0].toLowerCase()}, ${WEAR[tr][m[tr]][1]} xu`,'big'):btn('hm','Xong','big'));
 MET.forEach((_,i)=>on('mt'+i,()=>{tryOn=null;meTab=i;const x0=document.querySelector('.sc6').scrollLeft;go('me');document.querySelector('.sc6').scrollLeft=x0}));
 const keep=()=>{const q=[...document.querySelectorAll('.strip,.sc6')].map(e=>e.scrollLeft);go('me');document.querySelectorAll('.strip,.sc6').forEach((e,i)=>e.scrollLeft=q[i])};
 for(const p of T[1])WEAR[p].forEach((_,i)=>{const q={...m,[p]:i};mini($('w-'+p+i).querySelector('canvas'),46,c=>{if(['top','bot','shoe'].includes(p)){const z=p==='shoe'?1/11:1/18;c.scale(z,z);c.translate(0,{top:28,bot:14,shoe:7}[p]);avBody(c,{...q,hat:0,...(p==='shoe'&&{bot:1})},0,3)}else{c.scale(.62,.62);c.translate(0,p==='hat'?.5:p==='hair'?-.05:0);const z=p==='hat'?q:{...q,hat:0};avBack(c,z);avHead(c,z)}},.44);
  on('w-'+p+i,()=>{if(wHas(p,i)){S.me[p]=i;tryOn=null;save()}else tryOn={[p]:i};snd(500,.08);keep()})});
 T[3]?.forEach((_,i)=>on('cl'+i,()=>{S.me[T[2]]=i;save();snd(560,.07);keep()}));
 if(tr&&$('by')){$('by').disabled=S.coins<WEAR[tr][m[tr]][1];on('by',()=>{const c=WEAR[tr][m[tr]][1];if(S.coins<c)return;S.coins-=c;S.own[wKey(tr,m[tr])]=1;S.me[tr]=m[tr];tryOn=null;save();tune([523,784]);keep()})}
 on('hm',()=>{const b=S.back2;S.back2=null;go(b||'title')});
 if($('nick')){$('nick').value=S.me.n;$('nick').oninput=e=>{S.me.n=okMe({n:e.target.value}).n;save()};
  on('cp',()=>{const v=packSave();$('mv').value=v;$('mv').select();const ok=()=>$('say').textContent='Đã chép mã. Mở game ở máy hoặc link kia, vào đúng mục này rồi dán vào.',no=()=>$('say').textContent='Giữ vào ô mã để chép toàn bộ.';try{navigator.clipboard.writeText(v).then(ok,no)}catch{no()}});
  on('im',()=>{const d=unpack($('mv').value);if(!d)return $('say').textContent='Mã chưa đúng. Bạn kiểm tra xem đã chép đủ chưa nhé.';if($('im').dataset.y!=='1'){$('im').dataset.y=1;$('im').textContent='Bấm lần nữa để nhận';$('say').textContent=`Mã này có ${int(d.coins,0)} xu. Nhận về thì tiệm ở máy này bị thay thế.`;return}applySave(d);save();setSea(S.sea);tune([523,659,784]);go('title')})}};
const packSave=()=>{const o=Object.fromEntries(KEEP.map(k=>[k,S[k]]));o.shelf=S.shelf.slice(0,8).map(q=>slim(q,500));return btoa(unescape(encodeURIComponent(JSON.stringify(o))))};
const unpack=v=>{try{const d=JSON.parse(decodeURIComponent(escape(atob(v.replace(/\s+/g,'')))));return d&&d.coins!=null&&d.me?d:null}catch{return null}};
// rút gọn bánh: bớt điểm trên nét vẽ cho tới khi còn tối đa n điểm
function slim(q,n){let d=JSON.parse(JSON.stringify(q.d||[]));const cnt=()=>d.reduce((a,e)=>a+(e.p?.length||e.s?.length||1),0);for(let i=0;i<7&&cnt()>n;i++)d=d.map(e=>e.p&&e.p.length>3?{...e,p:e.p.filter((_,j)=>j%2===0||j===e.p.length-1)}:e.s&&e.s.length>4?{...e,s:e.s.filter((_,j)=>j%2===0)}:e);while(cnt()>n)d.pop();const r=v=>Math.round(v*100)/100;return{...q,d:d.map(e=>e.p?{...e,p:e.p.map(p=>p.map(r))}:e.s?{s:e.s.map(j=>j.map(r))}:{...e,x:r(e.x),y:r(e.y)})}}
DRAW.me=(dt,b,t)=>{const m=tryOn?{...S.me,...tryOn}:S.me;if(meTab===0){const s=Math.min((A.hz-A.y0)/([1,5].includes(m.hat)?3.6:2.9),90);return above(()=>at(c=>avBust(c,m,1,t%3900<130),A.x,A.hz-s*1.25,s))}const s=Math.min((A.hz-A.y0)/76,A.s/26);at(c=>{disc(c,0,0,15,'#0003',2.4);avBody(c,m,0,3,null,t)},A.x,A.hz+6,s)};
