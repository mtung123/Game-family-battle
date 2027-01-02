// Hành trình vượt ải: bản đồ 10 vùng, phần thưởng từng ải, túi đồ và kho báu cuối đường. Dùng chung cho bản 2D và 3D.
// ---------- Các vùng: mỗi vùng hai ải, ải lẻ thưởng vũ khí, ải chẵn học được tuyệt chiêu của người canh ----------
const LANDS=[
 {st:'sen',n:'Hồ sen',t:[`${TEN.cua('balixi')} giữ kho báu của cả nhà trên Lâu đài Mây, thắng hết các ải thì bà trao cho. Lên đường thôi!`,'Qua cây cầu gỗ là ra khỏi hồ.']},
 {st:'tre',n:'Rừng tre',t:['Tre mọc dày, chỉ có một lối mòn.','Có tiếng sột soạt sau bụi tre.']},
 {st:'suoi',n:'Suối khoáng nóng',t:['Ngâm chân một lát rồi đánh tiếp.','Hơi nước mù mịt, coi chừng bị úp.']},
 {st:'bien',n:'Bãi biển',t:['Thuyền đậu sẵn, nhưng có người giữ chèo.','Thắng trận này là được ra khơi.']},
 {st:'samac',n:'Sa mạc',t:['Nắng cháy đầu, cát lún tới mắt cá.','Sau kim tự tháp có bóng người.']},
 {st:'dem',n:'Biển đêm',t:['Đi nhờ ánh đèn dọc bờ biển.','Sóng yên, đối thủ thì không.']},
 {st:'tuyet',n:'Núi tuyết',t:['Lạnh quá, đánh cho ấm người.','Người tuyết cũng đứng lại xem.']},
 {st:'lua',n:'Núi lửa',t:['Dung nham sôi hai bên đường.','Đi nhanh kẻo cháy đế dép.']},
 {st:'vutru',n:'Vũ trụ',t:['Mượn tên lửa bay lên tận mặt trăng.','Nhảy ở đây cao gấp đôi.']},
 {st:'laudai',n:'Lâu đài Mây',t:['Cổng lâu đài đây rồi, còn một người gác.',`${TEN.cua('balixi')} ngồi trên rương kho báu. Gần thua thì hóa khổng lồ đấy!`]}];
// b: loại vũ khí gốc (0 đao, 1 kiếm, 2 gậy, 3 dây), m: sức đánh, r: tầm với
const WX=[
 {id:'gaysen',b:2,n:'Gậy Sen Hồng',c:'#ff8fc4',m:1.12,r:1.04,d:'Đánh đau hơn gậy thường 12%'},
 {id:'kiemtruc',b:1,n:'Kiếm Trúc Xanh',c:'#8fe05a',m:1.12,r:1.05,d:'Đánh đau hơn kiếm thường 12%'},
 {id:'roinuoc',b:3,n:'Dây Suối Nguồn',c:'#7ff0e0',m:1.15,r:1.05,heal:1.2,d:'Mỗi lần trúng hồi một chút máu'},
 {id:'daoca',b:0,n:'Đao Vây Cá',c:'#5fc8ff',m:1.18,r:1.05,d:'Đánh đau hơn đao thường 18%'},
 {id:'daotrang',b:0,n:'Đao Trăng Khuyết',c:'#ffd23f',m:1.3,r:1.1,d:'Đánh đau hơn đao thường 30%, tầm xa hơn'},
 {id:'dinhba',b:2,n:'Đinh Ba Dạ Quang',c:'#4dfff0',m:1.28,r:1.12,d:'Đánh đau hơn gậy thường 28%, tầm xa hơn'},
 {id:'kiembang',b:1,n:'Kiếm Băng',c:'#a8ecff',m:1.25,r:1.06,ice:1,d:'Nhát thứ ba làm đối thủ đóng băng'},
 {id:'roilua',b:3,n:'Roi Dung Nham',c:'#ff7a2a',m:1.4,r:1.1,d:'Đánh đau hơn dây thường 40%, tầm xa hơn'},
 {id:'kiemsao',b:1,n:'Kiếm Ánh Sao',c:'#c9a0ff',m:1.42,r:1.12,d:'Đánh đau hơn kiếm thường 42%, tầm xa hơn'},
 {id:'gaykeo',b:2,n:'Búa Kẹo Mút',c:'#ff6fae',m:1.5,r:1.08,d:'Đánh đau hơn gậy thường 50%'}];
const TREASURE=5000;
const loot=l=>l>=20?{k:'t',n:'Kho báu to đùng'}:l%2?{k:'w',w:WX[l>>1],n:WX[l>>1].n}:{k:'m',c:CHARS[LEVELS[l-1]],n:CHARS[LEVELS[l-1]].mv};
// Đồ đã có suy ra từ số ải đã qua, nên người chơi cũ cũng được nhận đủ
const hasW=i=>P.lv>=i*2+1,movesGot=()=>[2,4,6,8,10,12,14,16,18,20].filter(l=>P.lv>=l).map(l=>CHARS[LEVELS[l-1]]);
const wvar=f=>f.eq&&!f.c.boss?WX.find(w=>w.id===f.eq.w[f.wk||0])||null:null;
const wcol=f=>wvar(f)?.c||WCOL[f.wk||0];
function gear(f){if(!f.up)return f;P.eq??={w:[null,null,null,null],k:null};f.eq={w:P.eq.w.slice()};const m=P.eq.k&&movesGot().find(c=>c.id===P.eq.k);
  if(m&&m.id!==f.c.id){f.c.k=m.k;f.c.prop=m.prop;f.c.mv=m.mv;f.c.pre=m.pre}return f}
const MODE=()=>S.mode==='level';
// ---------- Bản đồ ----------
const MW=400,BH=200,MH=BH*10+90,NODE=l=>[MW/2+[-96,64,112,-28,-108,-10,104,40,-84,-70][(l*3+(l>>2))%10]*(l===20?0:1),MH-52-(l-.5)*(BH/2)];
function chest(g,x,y,s,o=0){g.save();g.translate(x,y);g.scale(s,s);
  if(o>0){const q=g.createRadialGradient(0,-30,4,0,-30,150);q.addColorStop(0,`rgba(255,240,170,${.9*o})`);q.addColorStop(1,'rgba(255,220,90,0)');g.fillStyle=q;g.fillRect(-150,-180,300,240)}
  // nắp mở ra phía sau
  const lid=k=>{g.save();g.translate(0,-38);g.scale(1,k);blob(g,'M-52 0L-52 -14Q-50 -38 0 -38Q50 -38 52 -14L52 0Z','#b5642c',3);for(const a of[-34,34])line(g,[[a,-1],[a,-33]],8,'#ffd23f');line(g,[[-50,-2],[50,-2]],5,'#ffd23f');g.restore()};
  if(o>0){g.save();g.translate(0,-6*o);blob(g,'M-52 -34L-46 '+(-34-46*o)+'Q0 '+(-34-66*o)+' 46 '+(-34-46*o)+'L52 -34Z','#7a3d18',3);g.restore();
    const R=rngQ(3);for(let i=0;i<46;i++){const a=R()*88-44,h=Math.sqrt(1-(a/48)**2)*26*o;dot(g,a,-36-R()*h,8,INK,6.4);dot(g,a,-36-R()*h,6.4,i%4?'#ffd23f':'#fff0a0',5)}
    for(const[a,b,c]of[[-24,-54,'#ff5a8a'],[14,-60,'#4aa8ff'],[32,-46,'#5fd07a']])blob(g,`M${a} ${b-9*o}l9 7l-9 11l-9 -11z`,c,2)}
  blob(g,'M-54 -38L54 -38L48 0L-48 0Z','#c9753a',3);for(const a of[-34,34])line(g,[[a,-36],[a*.92,-3]],8,'#ffd23f');line(g,[[-52,-36],[52,-36]],6,'#ffd23f');
  if(o<=0)lid(1);dot(g,0,-30,11,INK,12);dot(g,0,-30,8.4,'#ffe36e',9.4);dot(g,0,-32,3,INK);line(g,[[0,-31],[0,-25]],3.4,INK);g.restore()}
function rngQ(s){return()=>(s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0,((s^s>>>13)>>>0)/4294967296)}
// cây cối và cảnh nhỏ của từng vùng, gốc tọa độ ở chân vật
const DECO={
 sen(g,x,y,s,i){if(i%3){dot(g,x,y,22*s,'#2f7d5a',8*s);dot(g,x,y-1,18*s,'#58a848',6*s)}else{for(const[a,b]of[[-9,4],[9,4],[0,0]])blob(g,`M${x+a*s} ${y-b*s}q${-9*s} ${-9*s} 0 ${-22*s}q${9*s} ${13*s} 0 ${22*s}z`,'#ff8fc4',2)}},
 tre(g,x,y,s,i){for(let k=-1;k<2;k++){const a=x+k*9*s,t=a+(i%2?8:-6)*s;line(g,[[a,y],[t,y-62*s]],6*s,'#3f6f2a');line(g,[[a,y],[t,y-62*s]],3*s,'#9ccc56');for(let j=1;j<5;j++)blob(g,`M${lerp(a,t,j/5)} ${y-j*13*s}q${10*s} ${-7*s} ${17*s} ${2*s}q${-9*s} ${5*s} ${-17*s} ${-2*s}z`,'#7ab83f',1)}},
 suoi(g,x,y,s,i){if(i%3===2){for(let k=0;k<3;k++){g.beginPath();g.moveTo(x-12+k*12,y);g.bezierCurveTo(x-20+k*12,y-14*s,x-4+k*12,y-22*s,x-12+k*12,y-38*s);g.lineWidth=4;g.strokeStyle='#ffffffc0';g.stroke()}}else{dot(g,x,y-8*s,20*s,INK,14*s);dot(g,x,y-8*s,17.6*s,i%2?'#a18c7e':'#8d7a70',11.6*s);dot(g,x-5*s,y-13*s,6*s,'#ffffff44',3*s)}},
 bien(g,x,y,s,i){if(i%3===1){line(g,[[x,y],[x+4*s,y-38*s]],3,'#fff');g.beginPath();g.moveTo(x-24*s,y-30*s);g.quadraticCurveTo(x+4*s,y-62*s,x+32*s,y-30*s);g.closePath();g.fillStyle='#ff5f9a';g.fill();g.lineWidth=2.4;g.strokeStyle=INK;g.stroke()}else{line(g,[[x,y],[x+7*s,y-44*s]],6*s,'#8d6b4b');for(const a of[-2.8,-2.2,-1.1,-.5,.1])line(g,[[x+7*s,y-44*s],[x+7*s+Math.cos(a)*24*s,y-44*s+Math.sin(a)*12*s+5*s]],6*s,'#3f9a4c')}},
 samac(g,x,y,s,i){if(i%3===2){blob(g,`M${x-34*s} ${y}L${x} ${y-46*s}L${x+34*s} ${y}Z`,'#e0a850',2.4);blob(g,`M${x} ${y-46*s}L${x+34*s} ${y}L${x+8*s} ${y}Z`,'#b98038',1)}else{for(const[w,c]of[[13,INK],[9,'#4c9a52']]){line(g,[[x,y],[x,y-40*s]],w*s,c);line(g,[[x,y-14*s],[x-14*s,y-16*s],[x-14*s,y-28*s]],w*.75*s,c);line(g,[[x,y-20*s],[x+13*s,y-22*s],[x+13*s,y-33*s]],w*.75*s,c)}}},
 dem(g,x,y,s,i){if(i%2){line(g,[[x,y],[x,y-46*s]],4,'#c9cbe0');dot(g,x,y-50*s,22*s,'#fff0b033');dot(g,x,y-50*s,8*s,'#fff0b0')}else{line(g,[[x,y],[x-7*s,y-42*s]],6*s,'#2a2350');for(const a of[-2.8,-2.1,-1.1,-.5,.1])line(g,[[x-7*s,y-42*s],[x-7*s+Math.cos(a)*24*s,y-42*s+Math.sin(a)*12*s+5*s]],6*s,'#2f6a6a')}},
 tuyet(g,x,y,s,i){if(i%4===3){dot(g,x,y-10*s,14*s,INK);dot(g,x,y-10*s,12*s,'#fff');dot(g,x,y-30*s,10.5*s,INK);dot(g,x,y-30*s,8.6*s,'#fff');line(g,[[x,y-30*s],[x+10*s,y-28*s]],4*s,'#ff8a3d');dot(g,x-3*s,y-33*s,1.6*s,INK);dot(g,x+4*s,y-33*s,1.6*s,INK)}else for(let k=0;k<3;k++){const w=(24-k*6)*s,b=y-4*s-k*15*s;blob(g,`M${x-w} ${b}L${x} ${b-25*s}L${x+w} ${b}Z`,'#2f7a68',2);blob(g,`M${x-w*.5} ${b-12*s}L${x} ${b-25*s}L${x+w*.5} ${b-12*s}Q${x} ${b-6*s} ${x-w*.5} ${b-12*s}Z`,'#fff',0)}},
 lua(g,x,y,s,i){if(i%3===0){blob(g,`M${x-40*s} ${y}L${x-12*s} ${y-44*s}L${x+12*s} ${y-44*s}L${x+40*s} ${y}Z`,'#4a2a34',2.4);blob(g,`M${x-12*s} ${y-44*s}L${x+12*s} ${y-44*s}L${x+6*s} ${y-22*s}L${x+1*s} ${y-30*s}L${x-5*s} ${y-14*s}Z`,'#ff7a2a',1);dot(g,x,y-52*s,12*s,'#ffb03a88',9*s)}else{dot(g,x,y,24*s,'#ff5a1f',7*s);dot(g,x,y,17*s,'#ffd23f',4*s)}},
 vutru(g,x,y,s,i){if(i%3===0){dot(g,x,y-24*s,17*s,'#f0a04b');g.save();g.translate(x,y-24*s);g.rotate(-.35);g.beginPath();g.ellipse(0,0,29*s,7*s,0,0,7);g.lineWidth=4*s;g.strokeStyle='#f7d9a0';g.stroke();g.restore()}else if(i%3===1){dot(g,x,y,20*s,'#6a62a0',6*s);dot(g,x,y+1,16*s,'#4c4584',4*s)}else for(let k=0;k<4;k++)dot(g,x+k*13-20,y-20+(k*17)%30,1.8,'#fff')},
 laudai(g,x,y,s,i){for(const[a,b,r]of[[0,0,17],[17,5,12],[-17,5,12]])dot(g,x+a*s,y-(8-b)*s,r*s,'#fff');if(i%2){line(g,[[x,y-10*s],[x,y-44*s]],4,'#fff');dot(g,x,y-50*s,12*s,INK);dot(g,x,y-50*s,10*s,'#ff8fc4');g.beginPath();g.arc(x,y-50*s,5*s,0,5);g.lineWidth=3;g.strokeStyle='#fff';g.stroke()}}};
const GROUND={sen:['#8fd6b4','#5fae8c'],tre:['#bfe08a','#8cba55'],suoi:['#f3c79a','#cf9464'],bien:['#ffe9b4','#f0c878'],samac:['#ffd98c','#e8a94c'],dem:['#4b4a96','#2a2868'],tuyet:['#f4fbff','#bcdcf0'],lua:['#7a3a3c','#46222c'],vutru:['#3a2a72','#150f38'],laudai:['#ffe3f0','#ffc3dd']};
function paintMap(c){c.width=MW*2;c.height=MH*2;const g=c.getContext('2d');g.scale(2,2);g.lineCap=g.lineJoin='round';
  const pts=[...Array(20)].map((_,i)=>NODE(i+1)),clear=(x,y)=>pts.every(p=>Math.hypot(p[0]-x,(p[1]-y)*1.1)>46);
  for(let r=9;r>=0;r--){const L=LANDS[r],y1=MH-10-r*BH,y0=y1-BH,[a,b]=GROUND[L.st],q=g.createLinearGradient(0,y0-20,0,y1);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.beginPath();g.moveTo(0,MH);g.lineTo(0,r===9?0:y0);if(r===9)g.lineTo(MW,0);else for(let x=0;x<=MW;x+=8)g.lineTo(x,y0+Math.sin(x*.021+r*2)*11+Math.sin(x*.05+r)*4);g.lineTo(MW,MH);g.fill();
    const R=rngQ(r*31+5);for(let i=0;i<26;i++)dot(g,R()*MW,y0+22+R()*(BH-26),5+R()*16,'#ffffff16',2+R()*3)}
  // đường đi
  const path=n=>{g.beginPath();g.moveTo(MW/2,MH-4);let p=[MW/2,MH-4];for(let i=0;i<n;i++){const q=pts[i];g.bezierCurveTo(p[0],p[1]-44,q[0],q[1]+44,q[0],q[1]);p=q}};
  for(const[w,k]of[[25,'#2b163055'],[20,'#fff6e6'],[13,'#e9cf9f']]){path(20);g.lineWidth=w;g.strokeStyle=k;g.stroke()}
  if(P.lv){path(Math.min(20,P.lv+1));g.lineWidth=13;g.strokeStyle='#ffb81f';g.stroke()}path(20);g.setLineDash([2,13]);g.lineWidth=4;g.strokeStyle='#2b163088';g.stroke();g.setLineDash([]);
  for(let r=9;r>=0;r--){const L=LANDS[r],y1=MH-10-r*BH,R=rngQ(r*77+13),D=[];for(let i=0;i<60&&D.length<9;i++){const x=16+R()*(MW-32),y=y1-14-R()*(BH-50),d=Math.min(...pts.map(p=>Math.hypot(p[0]-x,p[1]-y+18)));if(d>58&&D.every(q=>Math.hypot(q[0]-x,q[1]-y)>44)&&!(y<y1-BH+62&&x<190))D.push([x,y])}
    D.sort((a,b)=>a[1]-b[1]).forEach(([x,y],i)=>{g.beginPath();DECO[L.st](g,x,y,1,i)});
    // biển tên vùng
    g.font='400 21px Bangers,"Be Vietnam Pro",sans-serif';g.textAlign='left';const w=g.measureText(L.n).width+22,ty=y1-BH+(r===9?140:22);g.fillStyle=INK;g.beginPath();g.roundRect(8,ty-3,w+6,33,10);g.fill();g.fillStyle='#fff6e6';g.beginPath();g.roundRect(11,ty,w,27,8);g.fill();g.fillStyle=INK;g.fillText(L.n,22,ty+21)}
  // lâu đài và kho báu ở cuối đường
  const[bx,by]=pts[19];chest(g,bx+96,by+20,.8,P.lv>=20?1:0)}
let mapAt=0;
function lootIcon(c,l){const k=typeof l==='number'?loot(l):l;c.width=c.height=132;const g=c.getContext('2d');g.lineCap=g.lineJoin='round';g.translate(66,66);if(k.k==='t'){chest(g,0,40,.95,1);return}
  if(k.k==='w'){g.rotate(-.75);if(k.w.b===3){g.scale(2,2);prop(g,k.w.id,-4,-12,0,1)}else{g.scale(.98,.98);prop(g,k.w.id,k.w.b===2?-22:-44,0,0,1)}return}
  const q=k.c,n={katana:'katana',water:'water',archery:'arrow',books:'book',beam:'star'}[q.k]||({rainbow:'star',vsign:'star',ebasket:'ebasket',silk:'lotus',quake:'quake'}[q.prop]||q.prop);
  for(let i=0;i<10;i++){const a=i*.628;line(g,[[Math.cos(a)*42,Math.sin(a)*42],[Math.cos(a)*56,Math.sin(a)*56]],6,i%2?'#ff8fc4':'#ffd23f')}prop(g,n,0,0,0,n==='star'?2.6:n==='quake'?1:1.35)}
function mapUI(walk){showCoins();const cur=Math.min(20,P.lv+1);S.lv=Math.max(1,Math.min(S.lv,cur));if(!owns(S.sel[0]))S.sel[0]=0;
  const from=walk?Math.max(1,S.lv-1):S.lv,at=l=>{const[x,y]=NODE(l);return`left:${x/MW*100}%;top:${y/MH*100}%`};
  $('road').innerHTML=`<canvas id="mapcv" aria-hidden="true"></canvas>`+LEVELS.map((i,k)=>{const l=k+1,ok=l<=cur,done=l<=P.lv;return`<button class="node ${ok?'':'lock'} ${done?'done':''} ${l===S.lv?'on':''} ${l===20?'boss':''}" style="${at(l)}" data-l="${l}" aria-label="Ải ${l}, ${esc(nameOf(i))}${ok?'':', còn khóa'}"><canvas></canvas><b>${l}</b></button>`}).join('')+`<div id="hero" style="${at(from)}"><canvas></canvas></div>`;
  paintMap($('mapcv'));document.querySelectorAll('.node canvas').forEach((c,k)=>face(c,LEVELS[k]));face(document.querySelector('#hero canvas'),S.sel[0]);
  mapCard();const box=$('mapbox'),go=l=>NODE(l)[1]/MH*$('road').offsetHeight-box.clientHeight*.55;box.scrollTop=go(from);
  if(walk)setTimeout(()=>{if(screen!=='map')return;const h=$('hero');h.classList.add('walk');h.style.cssText=at(S.lv);sfx('jump');box.scrollTo({top:go(S.lv),behavior:calm?'auto':'smooth'});setTimeout(()=>h.classList.remove('walk'),1300)},350)}
function mapCard(){const l=S.lv,L=LANDS[(l-1)>>1],k=loot(l),i=LEVELS[l-1],got=P.lv>=l&&!(l===20&&!P.tr);
  document.querySelectorAll('.node').forEach(n=>n.classList.toggle('on',+n.dataset.l===l));
  $('mapcard').innerHTML=`<div class="foe"><canvas></canvas><div><small>Ải ${l}, ${L.n}</small><b>${esc(nameOf(i))}${l===20?', trùm cuối':''}</b><p>${L.t[(l-1)%2]}</p></div></div>
  <div class="prize ${got?'got':''}"><canvas></canvas><div><small>${got?'Đã lấy được':'Thắng sẽ được'}</small><b>${k.k==='m'?'Tuyệt chiêu ':''}${k.n}</b>${coin('+'+(P.lv>=l?again(l):prize(l)+(l===20&&!P.tr?TREASURE:0)))}</div></div>
  <div class="mapbtn"><button class="big" id="bmapgo">Vào ải ${l}</button>${l===20?'<button class="coopb" data-coop="new">Mời bạn cùng đánh</button>':''}<div class="row"><button id="bhero">Đổi võ sĩ</button><button id="bbag">Túi đồ</button></div></div>`;
  face($('mapcard').querySelector('.foe canvas'),i);lootIcon($('mapcard').querySelector('.prize canvas'),l)}
function openMap(walk){netLeave();S.mode='level';show('map');mapUI(walk)}
// ---------- Túi đồ ----------
function bagUI(){P.eq??={w:[null,null,null,null],k:null};const me=CHARS[S.sel[0]],mv=[me,...movesGot().filter(c=>c.id!==me.id)];
  const cur=mv.some(c=>c.id===P.eq.k)?P.eq.k:me.id;
  dlg(`<h2>Túi đồ</h2><p>Đồ lấy được trên đường, dùng trong Vượt ải và Đấu tự do.</p>${WEP.map((w,b)=>{const L=WX.map((v,i)=>[v,i]).filter(([v,i])=>v.b===b&&hasW(i));return`<div class="bagrow"><b>${w[0]}</b><div><button data-eqw="${b}:" aria-pressed="${!P.eq.w[b]}">${w[0]} thường</button>${L.map(([v])=>`<button data-eqw="${b}:${v.id}" aria-pressed="${P.eq.w[b]===v.id}">${v.n}<small>${v.d}</small></button>`).join('')}</div></div>`}).join('')}
  <div class="bagrow"><b>Tuyệt chiêu</b><div>${mv.map(c=>`<button data-eqk="${c.id}" aria-pressed="${cur===c.id}">${c.mv}<small>${c===me?'Chiêu gốc của '+esc(nameOf(S.sel[0])):'Học từ '+esc(nameOf(byId(c.id)))}</small></button>`).join('')}</div></div><button class="big" data-a="close">Xong</button>`);$('dlg').firstChild.classList.add('bag')}
// ---------- Màn nhận thưởng sau trận ----------
function rewardHTML(l,first){if(!first)return'';const k=loot(l);if(k.k==='t')return'';P.eq??={w:[null,null,null,null],k:null};if(k.k==='w')P.eq.w[k.w.b]=k.w.id;
  return`<div class="newloot"><canvas data-loot="${l}"></canvas><div><small>${k.k==='w'?'Vũ khí mới, đã trang bị':'Tuyệt chiêu mới'}</small><b>${k.n}</b><p>${k.k==='w'?k.w.d:'Học từ '+esc(nameOf(LEVELS[l-1]))}</p>${k.k==='m'?`<button data-eqk="${k.c.id}" data-keep="1">Dùng chiêu này</button>`:''}</div></div>`}
// Kho báu: chạm vào rương để mở
let chestRun=0;
function treasure(){const w=$('dlg');w.innerHTML='<div role="dialog" aria-modal="true" class="hoard"><canvas></canvas><h2>Kho báu to đùng!</h2><p id="hoardt">Chạm vào rương để mở.</p></div>';w.hidden=false;const c=w.querySelector('canvas'),run=++chestRun;c.width=720;c.height=640;const g=c.getContext('2d');g.lineCap=g.lineJoin='round';
  let t0=0,k=0;const B=[],open=()=>{if(t0)return;t0=k;sfx('big');setTimeout(()=>sfx('win'),250);P.tr=1;P.coins+=TREASURE;P.earned+=TREASURE;save();showCoins();
    setTimeout(()=>{if(run!==chestRun)return;$('hoardt').outerHTML=`<p class="got">Nhận ${coin('+'+TREASURE)} Đang có ${coin(P.coins)}</p><p>Học được tuyệt chiêu ${CHARS[LEVELS[19]].mv} của ${esc(nameOf(LEVELS[19]))}. Cả nhà ăn mừng to!</p><button data-eqk="${LADDER[19]}" data-keep="1">Dùng chiêu này</button><button class="big" data-a="map">Về bản đồ</button><button data-a="shop">Vào cửa hàng</button>`},calm?0:1500)};
  c.onclick=open;const fr=()=>{if(run!==chestRun||!c.isConnected)return;k++;const o=t0?Math.min(1,(k-t0)/22):0;g.setTransform(1,0,0,1,0,0);g.fillStyle='#3a1452';g.fillRect(0,0,720,640);g.save();g.translate(360,400);
    g.rotate(k*.004);for(let i=0;i<16;i++){g.rotate(Math.PI/8);g.beginPath();g.moveTo(0,0);g.lineTo(-52,-760);g.lineTo(52,-760);g.fillStyle=i%2?`rgba(255,210,63,${.1+.25*o})`:`rgba(255,143,196,${.08+.18*o})`;g.fill()}g.restore();
    const sh=!t0&&k%70>50?Math.sin(k*1.4)*5:0;dot(g,360+sh,556,250,'#1a062855',26);g.save();chest(g,360+sh,560,4.1+(t0?Math.max(0,.35-(k-t0)*.02):0),o);g.restore();
    if(t0&&!calm){if(k-t0<150)for(let i=0;i<3;i++)B.push({x:360+(Math.random()-.5)*200,y:390,vx:(Math.random()-.5)*13,vy:-10-Math.random()*13,s:9+Math.random()*9,c:Math.random()});for(const b of B){b.vy+=.42;b.x+=b.vx;b.y+=b.vy;const z=Math.abs(Math.cos(k*.2+b.c*9))*.8+.2;if(b.c>.86)blob(g,`M${b.x} ${b.y-b.s}l${b.s} ${b.s}l${-b.s} ${b.s*1.2}l${-b.s} ${-b.s*1.2}z`,['#ff5a8a','#4aa8ff','#5fd07a'][b.c*99%3|0],2);else{g.save();g.translate(b.x,b.y);g.scale(z,1);dot(g,0,0,b.s+2.4,INK);dot(g,0,0,b.s,'#ffd23f');dot(g,-b.s*.2,-b.s*.2,b.s*.5,'#fff0a0');g.restore()}}for(let i=B.length;i--;)if(B[i].y>680)B.splice(i,1)}
    if(!t0){g.font='400 44px Bangers,"Be Vietnam Pro",sans-serif';g.textAlign='center';g.fillStyle='#ffd23f';g.globalAlpha=.6+.4*Math.sin(k*.1);g.fillText('Chạm để mở',360,140);g.globalAlpha=1}
    if(!(calm&&o===1))requestAnimationFrame(fr)};fr()}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
  if(t.dataset.eqw!==undefined){const[b,id]=t.dataset.eqw.split(':');P.eq.w[+b]=id||null;save();const y=$('dlg').scrollTop;bagUI();$('dlg').scrollTop=y}
  else if(t.dataset.eqk){P.eq??={w:[null,null,null,null],k:null};P.eq.k=t.dataset.eqk===CHARS[S.sel[0]].id?null:t.dataset.eqk;save();if(t.dataset.keep){t.textContent='Đã chọn chiêu này';t.disabled=true}else{const y=$('dlg').scrollTop;bagUI();$('dlg').scrollTop=y}}
  else if(t.id==='bmapgo')go();else if(t.id==='bhero'){S.act=0;show('select');selectUI()}else if(t.id==='bbag')bagUI();else if(t.id==='bback3')title()});
