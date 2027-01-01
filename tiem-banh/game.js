/* Trạng thái, các màn chơi và thao tác. Luồng mỗi mùa nằm ở SEA[mùa].flow trong cakes.js. */
const V=2;
let S={v:V,scene:'title',sea:'dong',mode:'free',day:1,idx:0,coins:0,up:[0,0,0,0,0,0],own:{},shelf:[],wins:0,mute:false,cust:[330,62],fat:false,wait:1,sum:0,sc:{},decos:[],tab:0,tb:[],me:null,daily:null,st:null};
const KEEP=['sea','day','coins','up','own','shelf','wins','mute','cust','tb','me','daily','st'];
// nhận dữ liệu đã lưu (kể cả từ các bản trước hoặc từ mã chuyển tiệm), bỏ thứ không đọc được
const num=(v,d=0,a=0,b=1e7)=>Number.isFinite(+v)?clamp(+v,a,b):d,int=(v,d,a,b)=>Math.round(num(v,d,a,b));
function okCake(q){if(!q||!SH[q.sh])return null;const ink=k=>!!ICE[k]||/^\d{1,3},\d{1,3}$/.test(k),p2=p=>Array.isArray(p)&&p.length>1&&p.every(v=>Number.isFinite(v)),m=q.m||{};
 return{k:SH[q.sh].k,sh:q.sh,b:num(q.b,.66,0,1.3),...(q.q!=null?{q:num(q.q,.8,0,1)}:{}),m:{f:FILL[m.f]?m.f:null,skin:SKIN[m.skin]?m.skin:null,egg:m.egg?1:0},d:(Array.isArray(q.d)?q.d:[]).slice(0,400).filter(d=>d&&(d.p?ink(d.c)&&d.p.length&&d.p.every(p2):d.s?d.s.every(j=>p2(j)&&JIM[j[3]]):CANDY[d.c]&&p2([d.x,d.y]))).map(d=>d.p?{p:d.p,c:d.c,w:num(d.w,.078,.02,.2)}:d.s?{s:d.s}:{x:d.x,y:d.y,c:d.c})}}
function applySave(d){if(!d||typeof d!=='object')return;if(SEA[d.sea])S.sea=d.sea;for(const k of['coins','wins'])S[k]=int(d[k],S[k]);S.day=int(d.day,S.day,1);
 if(Array.isArray(d.up))S.up=S.up.map((_,i)=>int(d.up[i],0,0,UPS[i][3]));if(d.own&&typeof d.own==='object')S.own=Object.fromEntries(Object.keys(d.own).slice(0,300).map(k=>[k,1]));
 if(Array.isArray(d.shelf))S.shelf=d.shelf.map(okCake).filter(Boolean).slice(0,24);S.mute=!!d.mute;if(Array.isArray(d.cust))S.cust=[int(d.cust[0],330,0,359),int(d.cust[1],62,25,88)];
 if(Array.isArray(d.tb))S.tb=d.tb.slice(0,6).map(t=>({s:t?.s?2:0,w:int(t?.w,0,0,WHO.length-1)}));if(d.me)S.me=okMe(d.me);
 if(d.daily&&/^\d{4}-\d\d-\d\d$/.test(d.daily.d)&&Array.isArray(d.daily.m))S.daily={d:d.daily.d,m:d.daily.m.filter(m=>m&&QUEST[m.id]).map(m=>({id:m.id,n:int(m.n,0),got:m.got?1:0}))};
 if(d.st&&/^\d{4}-\d\d-\d\d$/.test(d.st.last))S.st={last:d.st.last,n:int(d.st.n,1,1),best:int(d.st.best,1,1)}}
const save=()=>{try{localStorage.setItem('banhgung',JSON.stringify(Object.fromEntries(KEEP.map(k=>[k,S[k]]))))}catch{}};
const UPS=[['Lò và nồi mới','Vùng chín vàng rộng hơn',50],['Ghế êm và trà nóng','Khách chờ được lâu hơn',40],['Hộp bánh thắt nơ','Mỗi bánh bán thêm 4 xu',60],
 ['Thêm một bàn','Mời được nhiều khách ngồi hơn',60,4],['Bàn ghế đẹp hơn','Khách ngồi lại thưởng thêm 2 xu',80,3],['Nhân viên lau dọn','Tự dọn bàn giúp bạn',150,2]].map(u=>[u[0],u[1],u[2],u[3]||3]);
const cost=i=>UPS[i][2]*(S.up[i]+1),PER=3;
const zone=()=>{const h=clamp(.1-.006*S.day,.06,.1)+.022*S.up[0];return[.7-h,.7+h]};
const has=(k,p)=>!p||!!S.own[k];
const myMolds=()=>molds(S.sea).filter(k=>has(k,SH[k].p)),myFill=()=>Object.keys(FILL).filter(k=>FILL[k][0]===S.sea&&has(k,FILL[k][4])),myCandy=()=>Object.keys(CANDY).filter(k=>has(k,CANDY[k][1])&&fits(k,S.sea));
const shuf=a=>{a=[...a];for(let i=a.length;i>1;){const j=rnd(i--);[a[i],a[j]]=[a[j],a[i]]}return a};
const sell=()=>S.mode==='sell',comp=()=>S.mode==='comp',sea=()=>SEA[S.sea];
const curCake=()=>({k:S.sea,sh:S.sh,b:+(S.bakeT||0).toFixed(2),d:S.decos,m:{f:S.f,skin:S.skin,egg:S.egged}});

function colorize(g,cand=Object.keys(CANDY).filter(k=>fits(k,S.sea)).slice(0,6)){const ic=shuf(Object.keys(ICE)),ca=shuf(cand);return g.map(q=>({...q,c:q.ice?ic.pop():q.only||ca.pop()||'red'}))}
function recipe(hints){const r=sea(),t=Object.fromEntries(r.ing.map((k,i)=>[k,r.base[i]]));for(const h of hints)t[h[1]]=h[2];return t}
function newOrder(){
 const ids=myMolds(),last=S.o?.sh,sh=S.day===1&&S.idx===0&&S.sea==='dong'?'man':pick(ids.length>1?ids.filter(i=>i!==last):ids);
 const g=SH[sh].g.filter(q=>q.must).concat(shuf(SH[sh].g.filter(q=>!q.must)).slice(0,clamp(S.day-1,0,2)));
 const ws=WHO.map((_,i)=>i).filter(i=>i!==S.o?.who&&(!WHO[i].only||WHO[i].only===S.sea)),h=Math.random()<.7?pick(sea().hint):null;
 let dr=null;if((S.idx>0||S.day>1)&&Math.random()<.65){const add={},su=pick(['white','brown',null]),ex=pick(['marsh','ice','cream',null,null]);if(su)add[su]=1+rnd(3);if(ex)add[ex]=1;dr={base:pick(Object.keys(DRINK)),add}}
 S.o={sh,who:pick(ws),g:colorize(g,myCandy()),need:recipe(h?[h]:[]),h:h?.[0],f:S.sea==='dong'?null:pick(myFill()),skin:S.sea==='ha'?pick(Object.keys(SKIN)):null,drink:dr,here:S.idx===1||S.idx!==0&&Math.random()<.5};S.wait=1}
const drinkTxt=d=>[DRINK[d.base][0].toLowerCase(),...['white','brown'].filter(k=>d.add[k]).map(k=>`${d.add[k]} viên ${ADD[k][0].toLowerCase()}`),...['marsh','ice','cream'].filter(k=>d.add[k]).map(k=>ADD[k][0].toLowerCase())].join(', ')+(d.add.white||d.add.brown?'':', không đường');
const cakeTxt=o=>[SH[o.sh].n,o.f&&'nhân '+FILL[o.f][1],o.skin&&SKIN[o.skin][0]].filter(Boolean).join(', ');

/* ---------- âm thanh ---------- */
let ac;const snd=(f,d=.12,ty='sine',v=.12,to)=>{if(S.mute)return;try{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=ty;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch{}};
const tune=a=>a.forEach((f,i)=>setTimeout(()=>snd(f,.25,'triangle',.14),i*110));
// mùa đông: Jingle Bells (1857); ba mùa kia là nhạc tự viết trên thang năm âm
const SONG={dong:[659,659,659,0,659,659,659,0,659,784,523,587,659,0,0,0,698,698,698,698,698,659,659,659,659,587,587,659,587,0,784,0],
 xuan:[523,0,587,659,784,0,659,0,880,784,659,587,523,0,587,0,659,784,880,0,1047,880,784,0,659,587,523,587,523,0,0,0],ha:[784,0,659,784,880,0,784,0,659,587,523,0,587,659,784,0,784,0,659,784,1047,0,880,0,784,659,587,0,523,0,0,0],thu:[440,523,587,0,659,0,587,523,440,0,392,440,523,0,0,0,587,659,784,0,659,587,523,0,440,523,392,0,440,0,0,0]};let band;

/* ---------- khung hình ---------- */
let W=0,H=0,A={x:0,y:0,s:100},bg=document.createElement('canvas'),flakes=Array.from({length:46},()=>[Math.random(),Math.random(),.4+Math.random()]),bits=[],T=0;
const TOP=['mix','mold','deco','fill','layer','knead','wrap','press','egg','clean'],topDown=()=>TOP.includes(S.scene);
function setSea(k){S.sea=k;const t=SEA[k].th,st=document.documentElement.style;['wall','','deep','red','redD','pink','pinkD','','','','','ink'].forEach((n,i)=>n&&st.setProperty('--'+n,t[i]));
 const g=k==='dong'||k==='thu'?BAKE:k==='xuan'?CHUNG:[[0,'#fffdf8'],[.45,'#ffeef2'],[.7,'#ffc0d3'],[1,'#c08f80'],[1.3,'#5f4038']];st.setProperty('--gr',`linear-gradient(90deg,${g.map(([a,c])=>c+' '+a/1.3*100+'%').join()})`)}
function layout(){
 W=document.body.clientWidth;H=document.body.clientHeight;const d=Math.min(devicePixelRatio||1,2);
 if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d)}
 x.setTransform(d,0,0,d,0,0);
 const t=$('top').getBoundingClientRect(),p=$('pan').getBoundingClientRect(),side=p.left>=W/2-1&&H<=540&&S.scene!=='run';
 const y0=Math.max(62,t.height?t.bottom:0)+10,y1=side?H-10:p.top-12,w=side?W/2:Math.min(W,620);
 A={x:side?W/4:W/2,y:(y0+y1)/2,s:Math.max(40,Math.min(w/2-14,(y1-y0)/2)),y0,y1,hz:side?H*.8:Math.min(y1-6,H*.86)};
 paintBg(d)}
const clipWin=(c,l,t,w,h)=>{c.beginPath();c.roundRect(l,t,w,h,[w/4.4,w/4.4,2,2]);c.clip()};
function branch(c,l,t,w,h,f,f2){c.strokeStyle='#5b3a2a';c.lineCap='round';for(const[a,b,e,g,q]of[[1.02,.02,.5,.26,.022],[.78,.13,.62,.42,.014],[0,.06,.3,.2,.018],[.16,.13,.22,.34,.011]]){c.lineWidth=w*q;c.beginPath();c.moveTo(l+w*a,t+h*b);c.quadraticCurveTo(l+w*(a+e)/2,t+h*(b+g*.3),l+w*e,t+h*g);c.stroke()}
 for(const[a,b,r]of[[.5,.26,.042],[.66,.13,.05],[.82,.1,.045],[.62,.42,.04],[.7,.27,.034],[.3,.2,.042],[.14,.1,.048],[.22,.33,.04],[.92,.05,.05]]){c.save();c.translate(l+w*a,t+h*b);c.scale(w*r,w*r);petals(c,f,f2);c.restore()}}
const VIEWS={
 dong(c,l,t,w,h){sky(c,l,t,w,h,'#0f2f63','#4d86bd');disc(c,l+w*.78,t+h*.2,w*.07,'#fff4cf');disc(c,l+w*.2,t+h*1.12,w*.55,'#8fb9dd',h*.42);
  for(const[a,s]of[[.1,.8],[.25,1.1],[.8,1.2],[.94,.8]]){c.fillStyle='#1c4a74';for(let i=0;i<3;i++){const bx=l+w*a,by=t+h*(.62+i*.1*s),q=w*(.05+i*.022)*s;c.beginPath();c.moveTo(bx,by-q*1.7);c.lineTo(bx+q,by+q*.4);c.lineTo(bx-q,by+q*.4);c.fill()}}
  disc(c,l+w*.8,t+h*1.1,w*.6,'#e6f1fb',h*.32);disc(c,l+w*.1,t+h*1.12,w*.4,'#fff',h*.28)},
 xuan(c,l,t,w,h){sky(c,l,t,w,h,'#8fd3ee','#fdf0cf');disc(c,l+w*.3,t+h*.5,w*.08,'#fff3b8');disc(c,l+w*.25,t+h*1.05,w*.6,'#9fd08a',h*.4);disc(c,l+w*.85,t+h*1.1,w*.55,'#74b866',h*.42);
  for(const[a,b,q]of[[.18,.78,1],[.84,.8,1.15]]){const X=l+w*a,Y=t+h*b,u=w*.075*q;c.fillStyle='#fff0d2';c.fillRect(X-u,Y-u*.5,u*2,u*1.5);c.fillStyle='#b6402a';c.beginPath();c.moveTo(X-u*1.5,Y-u*.4);c.quadraticCurveTo(X-u*.7,Y-u*.7,X-u*.5,Y-u*1.5);c.lineTo(X+u*.5,Y-u*1.5);c.quadraticCurveTo(X+u*.7,Y-u*.7,X+u*1.5,Y-u*.4);c.fill();c.fillStyle='#6b2d1c';c.fillRect(X-u*.28,Y+u*.1,u*.56,u*.9)}
  branch(c,l,t,w,h,'#ffa9c4','#dd6a90')},
 ha(c,l,t,w,h){sky(c,l,t,w,h,'#3fb8ec','#d4f3f5');disc(c,l+w*.76,t+h*.22,w*.1,'#fff2a6');disc(c,l+w*.76,t+h*.22,w*.075,'#ffdc4a');for(const[a,b,q]of[[.25,.2,.07],[.33,.17,.09],[.42,.21,.06],[.1,.4,.05],[.17,.38,.06]])disc(c,l+w*a,t+h*b,w*q,'#fff',w*q*.6);
  c.fillStyle='#1793b8';c.fillRect(l,t+h*.56,w,h*.3);c.fillStyle='#53c5d6';c.fillRect(l,t+h*.7,w,h*.2);c.fillStyle='#fff';c.beginPath();c.moveTo(l+w*.2,t+h*.6);c.lineTo(l+w*.2,t+h*.42);c.lineTo(l+w*.3,t+h*.6);c.fill();c.fillStyle='#e8492a';c.beginPath();c.moveTo(l+w*.13,t+h*.615);c.lineTo(l+w*.32,t+h*.615);c.lineTo(l+w*.28,t+h*.66);c.lineTo(l+w*.17,t+h*.66);c.fill();
  disc(c,l+w*.5,t+h*1.08,w*.8,'#ffe2a0',h*.28);c.strokeStyle='#8a5a30';c.lineWidth=w*.03;c.beginPath();c.moveTo(l+w*.95,t+h);c.quadraticCurveTo(l+w*.84,t+h*.7,l+w*.9,t+h*.45);c.stroke();c.fillStyle='#2f9a55';for(const a of[-2.9,-2.3,-1.5,-.7,-.1]){c.save();c.translate(l+w*.9,t+h*.45);c.rotate(a);c.beginPath();c.ellipse(w*.1,0,w*.11,w*.028,.2,0,TAU);c.fill();c.restore()}},
 thu(c,l,t,w,h){sky(c,l,t,w,h,'#2a1a4e','#a0507a');disc(c,l+w*.5,t+h*.34,w*.27,'#ffe9a820');disc(c,l+w*.5,t+h*.34,w*.21,'#ffeeb5');disc(c,l+w*.44,t+h*.3,w*.035,'#f2d68a');disc(c,l+w*.56,t+h*.38,w*.05,'#f2d68a');disc(c,l+w*.53,t+h*.25,w*.022,'#f2d68a');
  disc(c,l+w*.15,t+h*1.05,w*.5,'#5a2a5e',h*.34);disc(c,l+w*.85,t+h*1.08,w*.55,'#47204f',h*.36);
  for(const[a,b,q,f]of[[.12,.22,.055,'#e8492a'],[.27,.13,.04,'#ffb52e'],[.74,.13,.045,'#ffb52e'],[.89,.24,.055,'#e8492a']]){const X=l+w*a,Y=t+h*b,u=w*q;c.strokeStyle='#f2d68a';c.lineWidth=2;c.beginPath();c.moveTo(X,t);c.lineTo(X,Y+u*2);c.stroke();disc(c,X,Y,u*1.15,f,u);disc(c,X,Y,u*.5,'#fff3',u);c.fillStyle='#8a2a1a';c.fillRect(X-u*.5,Y-u*1.1,u,u*.24);c.fillRect(X-u*.5,Y+u*.86,u,u*.24)}}};
function sky(c,l,t,w,h,a,b){const g=c.createLinearGradient(0,t,0,t+h);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(l,t,w,h+9)}
const FALL={dong:(c,a,b,r)=>disc(c,a,b,1.2+r*1.7,'#fffd'),xuan:(c,a,b,r)=>disc(c,a,b,2+r*2.4,'#ff9dbd',1.4+r*1.5),thu:(c,a,b,r)=>{c.save();c.translate(a,b);c.rotate(b*.03*r);disc(c,0,0,3+r*3,r>.9?'#ff9a2e':'#e8602a',1.5+r*1.6);c.restore()},ha:(c,a,b,r)=>{if(r>1)disc(c,a,b,1.3,'#fffa')}};
function paintBg(d){
 const th=sea().th;bg=document.createElement('canvas');bg.width=cv.width;bg.height=cv.height;const c=bg.getContext('2d');c.scale(d,d);
 if(S.scene==='run')runBg(c);else if(S.scene==='hall')hallBg(c);
 else if(topDown()){
  c.fillStyle=th[7];c.fillRect(0,0,W,H);c.strokeStyle=th[8];c.lineWidth=3;
  for(let i=-H;i<W;i+=64){c.beginPath();c.moveTo(i,0);c.lineTo(i+H,H);c.moveTo(i+H,0);c.lineTo(i,H);c.stroke()}
  c.fillStyle=th[0];c.fillRect(0,0,W,120);c.fillStyle=th[2];c.fillRect(0,120,W,7);
 }else{
  c.fillStyle=th[0];c.fillRect(0,0,W,H);c.fillStyle=th[1];for(let i=W/2%80-80;i<W+40;i+=80)c.fillRect(i,0,40,H);
  const w=Math.min(W*.86,470),h=Math.max(120,A.hz-A.y0-4),l=A.x-Math.min(w,A.x*2-24)/2,ww=(A.x-l)*2,t=A.y0-2;
  c.fillStyle=th[2];c.beginPath();c.roundRect(l-12,t-6,ww+24,h+20,[ww/4,ww/4,6,6]);c.fill();
  c.save();clipWin(c,l,t+4,ww,h);VIEWS[S.sea](c,l,t,ww,h);c.restore();bg.win=[l,t+4,ww,h];
  c.fillStyle=th[2];c.fillRect(0,A.hz-4,W,8);c.fillStyle=th[9];c.fillRect(0,A.hz,W,26);c.fillStyle=th[10];c.fillRect(0,A.hz+26,W,H);
  c.fillStyle='#fffafa';for(let i=(W/2)%56-56;i<W+30;i+=56){c.beginPath();c.arc(i+28,A.hz+26,28,0,Math.PI);c.fill()}
  for(let i=(W/2)%56-56;i<W+30;i+=56)disc(c,i+28,A.hz+38,5,th[3])}
 c.fillStyle=th[6]+'99';drip(c,5);c.fillStyle='#fffafa';drip(c,0)}
function drip(c,o){c.beginPath();c.moveTo(0,0);c.lineTo(0,46+o);for(let i=0,k=0;i<W;i+=34,k++){const h=[10,24,14,32,8,20][k%6];c.lineTo(i,46+o);c.bezierCurveTo(i+3,46+h*1.35+o,i+31,46+h*1.35+o,i+34,46+o)}c.lineTo(W,0);c.fill()}
const at=(f,a=A.x,b=A.y,s=A.s,r=0)=>{x.save();x.translate(a,b);x.rotate(r);x.scale(s,s);f(x);x.restore()};
const puff=(a,b,col,n=8,v=90)=>{for(let i=0;i<n;i++){const t=Math.random()*TAU;bits.push({x:a,y:b,vx:Math.cos(t)*v*Math.random(),vy:Math.sin(t)*v*Math.random()-40,r:3+Math.random()*5,l:1,c:col})}};
const above=f=>{x.save();x.beginPath();x.rect(0,0,W,A.hz);x.clip();f();x.restore()};

function frame(t){
 const dt=Math.min(.05,(t-T)/1000||0);T=t;const b=calm?0:Math.sin(t/420);
 x.drawImage(bg,0,0,W,H);
 if(bg.win){const[l,q,w,h]=bg.win;x.save();clipWin(x,l,q,w,h);for(const f of flakes){if(!calm)f[1]=(f[1]+dt*.05*f[2])%1;FALL[S.sea](x,l+w*((f[0]+Math.sin(f[1]*7+f[2]*9)*.02+1)%1),q+h*f[1],f[2])}x.restore();if(S.sea==='dong'){x.fillStyle='#fffafa';x.fillRect(l,A.hz-15,w,12)}}
 if(sell()&&STEP[S.scene]&&!S.busy){const n=sea().flow.length+(S.o.drink?1:0);S.wait=Math.max(0,S.wait-dt/(clamp(n*36-S.day*5,n*22,n*36)*(1+.25*S.up[1])));const e=$('wt');if(e)e.style.width=S.wait*100+'%'}
 DRAW[S.scene]?.(dt,b,t);
 bits=bits.filter(p=>(p.l-=dt*1.4)>0);for(const p of bits){p.vy+=220*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;x.globalAlpha=p.l;disc(x,p.x,p.y,p.r,p.c)}x.globalAlpha=1;
 requestAnimationFrame(frame)}

/* ---------- bột và bánh nhảy múa ---------- */
const DOUGH={dong:['#b98a4c','#f0cf98','#fbe3b6'],thu:['#a8712f','#e5b06a','#f6cf97'],xuan:['#b7bd8c','#f3f2dc','#ffffff']};
const doughC=()=>S.sea==='ha'?[SKIN[S.skin||'white'][2],SKIN[S.skin||'white'][1],'#ffffffb0']:DOUGH[S.sea];
function dough(c,d,path,C=doughC()){
 const m=dough.c??=document.createElement('canvas');m.width=m.height=520;const k=m.getContext('2d');k.translate(260,260);k.scale(225,225);
 for(const[o,f]of[[.035,C[0]],[0,C[1]]])for(const[a,b,q]of d)disc(k,a,b+o,q+.02,f);disc(k,d[0][0]-.05,d[0][1]-.07,.13,C[2]);
 const z=dough.m??=document.createElement('canvas');z.width=z.height=520;const y=z.getContext('2d');y.translate(260,260);y.scale(225,225);y.lineJoin='round';y.lineWidth=.1;y.fill(path);y.stroke(path);
 k.globalCompositeOperation='destination-in';k.setTransform(1,0,0,1,0,0);k.drawImage(z,0,0);c.drawImage(m,-260/225,-260/225,520/225,520/225)}
const lump=(c,a,b,rx,ry=rx,C=doughC())=>{disc(c,a+.04,b+.1,rx,'#0003',ry);disc(c,a,b+.05,rx,C[0],ry);disc(c,a,b,rx,C[1],ry);disc(c,a-rx*.3,b-ry*.35,rx*.35,C[2],ry*.28)};
const cellC={};function cells(sh){if(cellC[sh])return cellC[sh];const o=[];for(let a=-1;a<=1;a+=.07)for(let b=-1;b<=1;b+=.07)if(probe.isPointInPath(SH[sh].path,a,b))o.push([a,b]);return cellC[sh]=o}
function tex(q){const m=document.createElement('canvas');m.width=m.height=736;const c=m.getContext('2d');c.translate(368,368);c.scale(320,320);cake(c,q,{flat:1});return m}
function dance(c,m,sh,t,e=1){
 const k=t/1000*TAU,q=calm?0:e,s=Math.sin(k),N=1.15,P=320;c.save();
 disc(c,0,.98,.5,'#0003',.05);c.translate(0,.97-Math.abs(s)*.09*q);const z=1+.035*Math.cos(k*2)*q;c.scale(2-z,z);c.translate(0,-.97);
 if(sh==='man'){const part=(x0,y0,x1,y1,a,b,rot)=>{c.save();c.translate(a,b);c.rotate(rot*q);c.translate(-a,-b);c.drawImage(m,(x0+N)*P,(y0+N)*P,(x1-x0)*P,(y1-y0)*P,x0,y0,x1-x0,y1-y0);c.restore()};
  part(-N,.4,0,N,-.13,.42,.13*s);part(0,.4,N,N,.13,.42,.13*s);
  part(-N,-.36,-.24,.12,-.3,-.12,.2+.38*s);part(.24,-.36,N,.12,.3,-.12,-.2+.38*s);
  part(-.3,-.36,.3,.12,0,.1,0);part(-.39,.11,.39,.5,0,.1,0);part(-.5,-N,.5,-.29,0,-.3,.16*s)}
 else for(let i=0;i<46;i++){const y=-N+i*.05,d=.13*Math.sin(k+y*1.6)*(1-y)/2*q;c.drawImage(m,0,(y+N)*P,736,18,-N+d,y,2*N,18/P)}
 c.restore()}
let alive=null,titleT={},hopT=-9e9,podT=null;
const fx=(sh,cs,m)=>({k:SH[sh].k,sh,b:.66,d:orderDecos({g:SH[sh].g.slice(0,cs.length).map((g,i)=>({...g,c:cs[i]}))}),m});
const HERO={dong:[fx('man',['choco','red','white','white','white']),fx('star',['white','red']),fx('heart',['white'])],
 xuan:[{k:'xuan',sh:'xsq',b:.68,d:orderDecos({g:[{...face(0,.26)[0],c:'den'},{...smile(.16,.2),c:'red'},{candy:[[-.58,-.58],[.58,-.58]],c:'mai'},{candy:[[0,-.55]],c:'phuc'},{candy:[[-.58,.56],[.58,.56]],c:'xu'}]})},fx('xfl',['phuc','red']),fx('xro',['xu','red'])],
 ha:[fx('hbe',['choco','white','dao'],{skin:'pink'}),fx('hfl',['pearl','white'],{skin:'yellow'}),fx('hhe',['white'],{skin:'green'})],
 thu:[{k:'thu',sh:'tro',b:.66,m:{egg:1},d:orderDecos({g:[{...face(-.05,.26)[0],c:'choco'},{...smile(.12,.2),c:'white'},{candy:[[0,-.55]],c:'crown'}]})},fx('tfl',['choco','white'],{egg:1}),fx('tsq',['red','white'],{egg:1})]};
const board=c=>{c.fillStyle='#0002';c.beginPath();c.roundRect(-.98,-.93,2.02,2.02,.2);c.fill();c.fillStyle='#a8662d';c.beginPath();c.roundRect(-1,-1,2,2,.2);c.fill();c.fillStyle='#cf8d50';c.beginPath();c.roundRect(-1,-1,2,1.93,.2);c.fill();
 c.strokeStyle='#b97638';c.lineWidth=.02;for(let i=-.72;i<.9;i+=.29){c.beginPath();c.moveTo(-.94,i);c.bezierCurveTo(-.3,i+.05,.3,i-.05,.94,i);c.stroke()}for(let i=0;i<40;i++)disc(c,hash(i)*1.8-.9,hash(i+90)*1.8-.9,.012,'#fff8')};
const pile=(c,r)=>{const[,,f,fd]=FILL[S.f];disc(c,0,.05,r,fd);disc(c,0,0,r,f);for(let i=0;i<22;i++){const a=hash(i)*TAU,q=Math.sqrt(hash(i+40))*r*.85;disc(c,Math.cos(a)*q,Math.sin(a)*q,r*.09,i%3?fd+'88':'#fff6')}};
const steamP=(a,b,w)=>{if(!calm&&Math.random()<.22)bits.push({x:a+(Math.random()-.5)*w,y:b,vx:0,vy:-120,r:7+Math.random()*8,l:.8,c:'#ffffffa0'})};
const DK=.86,MIXC={dong:['#fff3dc','#dba765'],xuan:['#efe9d2','#9ed3ea'],ha:['#ffffff','#fdf3e8'],thu:['#fff0d2','#dca058']};

const DRAW={
 title(dt,b,t){const[h,l,r]=HERO[S.sea],s=Math.min(A.s*1.02,(A.hz-A.y0)/1.95),y=A.hz-s*.9,sx=Math.min(s*.98,Math.min(W,620)/2-s*.36);
  at(c=>avBody(c,S.me,0,3,null,t),A.x-sx*.98,A.hz+s*.02,s/56);at(c=>cake(c,r),A.x+sx,A.hz-s*.28,s*.32,.18);
  titleT[S.sea]??=tex(h);at(c=>dance(c,titleT[S.sea],h.sh,t*.6,.6),A.x+s*.12,y+s*.1,s*(h.sh==='man'?.9:.78))},
 order(dt,b,t){const w=WHO[S.o.who],s=Math.min(A.s*.62,(A.hz-A.y0)/3.6);above(()=>at(c=>person(c,w,1,t%3600<130),A.x,A.hz-s*1.75+b*2,s));x.fillStyle=sea().th[9];x.fillRect(0,A.hz,W,4)},
 comp(dt,b,t){const s=Math.min(A.s*.42,(A.hz-A.y0)/3.9);above(()=>{at(c=>person(c,JUDGE,1,t%3600<130),A.x,A.hz-s*1.7+b*2,s*1.05);at(c=>avBust(c,S.me,1),A.x-s*2.2,A.hz-s*1.1-b*2,s*.7);at(c=>person(c,WHO[4],1),A.x+s*2.2,A.hz-s*1.1-b*2,s*.7)})},
 brief(dt,b,t){const s=Math.min(A.s*.62,(A.hz-A.y0)/4.1);above(()=>at(c=>person(c,JUDGE,1,t%3600<130),A.x,A.hz-s*1.75+b*2,s))},
 mix(){const m=S.mix,p=m.stir,C=MIXC[S.sea];
  at(c=>{disc(c,.05,.1,.97,'#0002');disc(c,0,0,.95,'#2f7fb8');disc(c,-.02,-.03,.9,'#8fd0f0');disc(c,0,0,.8,'#4a9fd0');
   c.save();c.beginPath();c.arc(0,0,.78,0,TAU);c.clip();
   if(m.log.length)disc(c,0,0,.3+.48*Math.min(1,m.log.length/8),mix(C[0],C[1],p));
   const keep=S.sea==='xuan';c.save();c.rotate(m.ang*.5);m.log.forEach((k,i)=>{const a=i*2.4,r=(.14+.06*(i%6))*1.4,q=keep?1:1-p*.95;if(q<.08)return;c.globalAlpha=keep?1:1-p*.8;const X=Math.cos(a)*r,Y=Math.sin(a)*r;
    if(k==='egg'){disc(c,X,Y,.2*q,'#fffc');disc(c,X,Y,.1*q,'#ffab1f')}
    else if(ING[k][2]==='pile')for(let j=0;j<16;j++)disc(c,X+(hash(i*17+j)-.5)*.5,Y+(hash(i*31+j)-.5)*.5,.035,j%4?ING[k][1]:mix(ING[k][1],'#806030',.2),k==='rice'?.02:.032);
    else disc(c,X,Y,.17*q,k==='ginger'?'#b97a2c':ING[k][1])});c.globalAlpha=1;c.restore();
   if(p>.02){c.strokeStyle=keep?'#ffffff90':'#b97f3d88';c.lineWidth=.04;c.lineCap='round';for(let i=0;i<3;i++){c.beginPath();c.arc(0,0,.2+i*.16,m.ang+i,m.ang+i+2.2);c.stroke()}}
   c.restore();
   if(m.ready&&!keep){const a=m.ang,q=.42;c.save();c.translate(Math.cos(a)*q,Math.sin(a)*q);c.rotate(.6);c.fillStyle='#8a4f22';c.beginPath();c.roundRect(-.055,-1.05,.11,1,.05);c.fill();disc(c,0,0,.14,'#8a4f22',.2);disc(c,-.02,-.02,.1,'#c98549',.15);c.restore()}})},
 mold(dt,b,t){const r=S.mold;
  at(c=>{board(c);c.scale(DK,DK);c.lineJoin='round';
   if(r.done){const k=1+.05*Math.sin(Math.min(1,r.done)*Math.PI);c.scale(k,k);cake(c,{...curCake(),b:0,d:[]});return}
   if(!r.sh){lump(c,0,.05,.42);return}
   const q=SH[r.sh].path;c.fillStyle=c.strokeStyle='#8f5526';c.lineWidth=.11;c.fill(q);c.stroke(q);dough(c,r.d,q);
   if(!cur){const u=cells(r.sh).filter(g=>!r.d.some(d=>Math.hypot(d[0]-g[0],d[1]-g[1])<d[2]));if(u.length){const o=r.d[0],m=u.reduce((a,g)=>Math.hypot(g[0]-o[0],g[1]-o[1])>Math.hypot(a[0]-o[0],a[1]-o[1])?g:a),k=calm?.6:(t/1300)%1;disc(c,o[0]+(m[0]-o[0])*k,o[1]+(m[1]-o[1])*k,.09,'#fffc');disc(c,o[0]+(m[0]-o[0])*k,o[1]+(m[1]-o[1])*k,.055,'#d81e4a')}}});
  if(r.done)r.done+=dt*2.5},
 fill(){at(c=>{board(c);
   if(S.sea==='xuan'){c.scale(.84,.84);const p=SH[S.sh].path;c.lineJoin='round';c.fillStyle=c.strokeStyle='#6b3a18';c.lineWidth=.22;c.fill(p);c.stroke(p);c.fillStyle=c.strokeStyle='#4f8f3a';c.lineWidth=.06;c.fill(p);c.stroke(p);c.save();c.clip(p);c.strokeStyle='#76b45a';c.lineWidth=.025;for(let i=-1;i<1;i+=.14){c.beginPath();c.moveTo(i,-1);c.lineTo(i+.2,1);c.stroke()}c.restore();pile(c,.42)}
   else{const C=doughC();disc(c,.03,.1,.8,'#0003');disc(c,0,.04,.78,C[0]);disc(c,0,0,.77,C[1]);pile(c,.42)}})},
 layer(dt){const l=S.ly;if(l.on&&!S.busy){l.h[l.i]=Math.min(.36,(l.h[l.i]||0)+dt*.2);if(l.h[l.i]>=.36)pourEnd()}
  at(c=>{c.fillStyle='#0002';c.fillRect(-.86,.84,1.8,.12);c.fillStyle='#8a5226';c.beginPath();c.roundRect(-.92,-.72,1.84,1.6,.08);c.fill();c.fillStyle='#b97638';c.beginPath();c.roundRect(-.92,-.72,1.84,1.52,.08);c.fill();c.fillStyle='#2f6327';c.fillRect(-.8,-.86,1.6,1.58);c.fillStyle='#4f8f3a';c.fillRect(-.76,-.86,1.52,1.54);
   c.save();c.beginPath();c.rect(-.72,-.86,1.44,1.5);c.clip();let y=.64;const K=1.36;LAY().forEach(([f,fd],i)=>{const h=(l.h[i]||0)*K;if(!h)return;c.fillStyle=f;c.fillRect(-.72,y-h,1.44,h);for(let j=0;j<h*150;j++)disc(c,hash(i*99+j)*1.44-.72,y-hash(i*55+j)*h,.022,fd,.014);y-=h});
   if(l.i<5&&!S.busy){const ty=y+(l.h[l.i]||0)*K-.2*K;c.strokeStyle='#fff';c.lineWidth=.028;c.setLineDash([.07,.05]);c.beginPath();c.moveTo(-.72,ty);c.lineTo(.72,ty);c.stroke();c.setLineDash([])}
   if(l.on){const[f]=LAY()[l.i]||['#fff'];for(let j=0;j<16;j++)disc(c,(Math.random()-.5)*.9,-.86+Math.random()*(y+.86),.025,f)}c.restore()},A.x,A.y,A.s*.98)},
 bake(dt,b,t){const k=S.heat,s=Math.min(A.s,(A.hz-A.y0)/2.05),y=A.hz-s*.98,hot=k.on;heat(dt);
  if(k.on&&k.t>.9&&Math.random()<.3&&!calm)bits.push({x:A.x+(Math.random()-.5)*s,y:y-s*.6,vx:0,vy:-120,r:7+Math.random()*8,l:.8,c:'#4a3030'});
  at(c=>{c.fillStyle='#0f3563';c.beginPath();c.roundRect(-1.02,-1,2.04,1.98,.14);c.fill();c.fillStyle='#2d74b0';c.beginPath();c.roundRect(-.98,-1,1.92,1.9,.12);c.fill();
   for(const a of[-.7,-.45,.45,.7]){disc(c,a,-.82,.085,'#fffafa');c.strokeStyle='#d81e4a';c.lineWidth=.035;c.beginPath();c.moveTo(a,-.82);c.lineTo(a+.05*Math.cos(k.t*4+a),-.82+.05*Math.sin(k.t*4+a));c.stroke()}
   c.fillStyle='#0c2a50';c.beginPath();c.roundRect(-.2,-.9,.4,.16,.05);c.fill();disc(c,-.09,-.82,.03,hot?'#ff5a3c':'#5c7ea6');disc(c,.09,-.82,.03,'#ffc93c');
   c.fillStyle='#fffafa';c.beginPath();c.roundRect(-.62,-.68,1.24,.08,.04);c.fill();c.fillStyle='#0c2a50';c.beginPath();c.roundRect(-.86,-.53,1.72,1.3,.12);c.fill();
   const g=c.createLinearGradient(0,-.5,0,.75);g.addColorStop(0,hot?'#a8321c':'#3a1c22');g.addColorStop(1,hot?'#ffa13a':'#6a3028');c.fillStyle=g;c.beginPath();c.roundRect(-.79,-.46,1.58,1.16,.08);c.fill();
   c.strokeStyle='#5b1a1888';c.lineWidth=.025;for(let i=-.6;i<.7;i+=.2){c.beginPath();c.moveTo(i,-.46);c.lineTo(i,.7);c.stroke()}
   c.save();c.translate(0,.12);c.scale(.5,.5);cake(c,{...curCake(),b:k.t,d:[]});c.restore();
   c.fillStyle='#ffffff1c';c.beginPath();c.moveTo(-.6,-.46);c.lineTo(-.3,-.46);c.lineTo(-.62,.7);c.lineTo(-.79,.7);c.lineTo(-.79,.2);c.fill()},A.x,y,s)},
 boil(dt,b,t){const k=S.heat,s=Math.min(A.s,(A.hz-A.y0)/2.05),y=A.hz-s*.98;heat(dt);if(k.on){k.w=Math.max(0,k.w-dt*.13);if(k.w<.42)k.dry+=dt;steamP(A.x,y-s*.75,s*1.3);const e=$('wat');e.disabled=false;$('tip').textContent=k.w<.42?'Nước cạn rồi, châm thêm ngay!':'Giữ nước ngập bánh, vớt khi kim vào khung xanh.'}
  at(c=>{const wy=.62-k.w*1.2;c.fillStyle='#4a5563';for(const a of[-1,1]){c.beginPath();c.roundRect(a*.98-.13,-.25,.26,.16,.06);c.fill()}c.fillStyle='#5c6a7b';c.beginPath();c.roundRect(-.92,-.72,1.84,1.5,[.06,.06,.22,.22]);c.fill();c.fillStyle='#8797a8';c.beginPath();c.roundRect(-.96,-.78,1.92,.13,.06);c.fill();
   c.save();c.beginPath();c.roundRect(-.8,-.62,1.6,1.26,.12);c.clip();c.fillStyle='#26303c';c.fillRect(-1,-1,2,2);
   for(const a of[-.38,.38]){c.save();c.translate(a,.24+(k.on&&!calm?Math.sin(t/160+a*9)*.012:0));c.scale(.34,.34);cake(c,{...curCake(),b:k.t,d:[]},{flat:1});c.restore()}
   c.fillStyle='#63b7dc80';c.beginPath();c.moveTo(-1,1);c.lineTo(-1,wy);for(let i=-1;i<=1.01;i+=.1)c.lineTo(i,wy+(k.on?Math.sin(i*9+t/130)*.02:0));c.lineTo(1,1);c.fill();
   if(k.on)for(let i=0;i<14;i++){const q=(hash(i)+t/900*(.5+hash(i+5)))%1;disc(c,hash(i+20)*1.5-.75,.62-q*(.62-wy),.025,'#ffffffb0')}c.restore();
   if(k.on)for(let i=0;i<7;i++){const a=-.6+i*.2,f=.16+.05*Math.sin(t/90+i*2);c.fillStyle='#ff8a1f';c.beginPath();c.moveTo(a-.08,.98);c.quadraticCurveTo(a,.98-f*2,a+.08,.98);c.fill();c.fillStyle='#ffe07a';c.beginPath();c.moveTo(a-.04,.98);c.quadraticCurveTo(a,.98-f,a+.04,.98);c.fill()}},A.x,y,s)},
 steam(dt,b,t){const k=S.heat,s=Math.min(A.s,(A.hz-A.y0)/2.05),y=A.hz-s*.98;heat(dt);const lumpC=ramp([[0,'#fffdf6'],[.7,'#fbe9e4'],[1,'#d9b79c'],[1.3,'#8a6448']],k.t).match(/\d+/g).map(v=>hx(+v)).join('');
  if(k.how==='hap'){if(k.on)steamP(A.x,y-s*.6,s*1.2);at(c=>{c.fillStyle='#5c6a7b';c.beginPath();c.roundRect(-.86,.3,1.72,.66,[.05,.05,.25,.25]);c.fill();for(const[q,f,g]of[[-.2,'#c98a45','#e0aa66'],[.1,'#b97a38','#d69a55']]){c.fillStyle=f;c.beginPath();c.roundRect(-.92,q-.02,1.84,.3,.06);c.fill();c.fillStyle=g;c.beginPath();c.roundRect(-.92,q-.02,1.84,.2,.06);c.fill();c.strokeStyle=f;c.lineWidth=.02;for(let i=-.8;i<.9;i+=.16){c.beginPath();c.moveTo(i,q);c.lineTo(i,q+.17);c.stroke()}}
    disc(c,0,-.2,.9,'#a86c30',.22);disc(c,0,-.22,.82,'#f0d7ac',.18);const w=k.on&&!calm?Math.sin(t/200)*.02:0;lump(c,0,-.36-w,.5,.26+w+k.t*.06,['#d9bfae','#'+lumpC,'#ffffffc0'])},A.x,y,s)}
  else at(c=>{c.fillStyle='#39424e';c.beginPath();c.roundRect(-1.02,-.6,2.04,1.56,.1);c.fill();c.fillStyle='#eef2f6';c.beginPath();c.roundRect(-1,-.6,2,1.48,.1);c.fill();c.fillStyle='#1d2530';c.beginPath();c.roundRect(-.9,-.46,1.36,1.2,.08);c.fill();c.fillStyle=k.on?'#ffd98a':'#56616f';c.beginPath();c.roundRect(-.82,-.38,1.2,1.04,.05);c.fill();
    disc(c,-.22,.5,.5,'#ffffff90',.1);const w=k.on&&!calm?Math.sin(t/120)*.03:0;c.save();c.translate(-.22,0);lump(c,w,.3,.36,.24+k.t*.06,['#d9bfae','#'+lumpC,'#ffffffc0']);c.restore();c.fillStyle='#17477f';c.fillRect(.56,-.42,.34,.2);c.fillStyle='#7dffb0';for(let i=0;i<4;i++)if((t/300|0)%4>=i||!k.on)c.fillRect(.6+i*.07,-.36,.04,.08);for(let i=0;i<9;i++)disc(c,.62+(i%3)*.11,-.06+Math.floor(i/3)*.14,.04,'#9aa8b8');c.fillStyle='#e8492a';c.beginPath();c.roundRect(.56,.5,.34,.18,.05);c.fill()},A.x,y,s)},
 knead(dt,b){const k=S.kn;k.q*=.9;at(c=>{board(c);const q=clamp(k.q,0,.45);c.save();c.translate(k.x*.25,k.y*.25);c.rotate(k.a);lump(c,0,0,.5+q,.5-q*.55);c.restore();
   c.strokeStyle=SKIN.white[2];c.lineWidth=.025;c.lineCap='round';for(let i=0;i<Math.round((1-k.p)*9);i++){const a=i*2.3;c.beginPath();c.arc(k.x*.25+Math.cos(a)*.24,k.y*.25+Math.sin(a)*.24,.07,a,a+2);c.stroke()}})},
 wrap(dt,b,t){const w=S.wr,C=doughC();w.n.forEach((v,i)=>{if(v&&v<1)w.n[i]=Math.min(1,v+dt*4)});
  at(c=>{board(c);const pet=(i,o)=>{const a=i*TAU/6-Math.PI/2,v=w.n[i],r=.52-.34*v;c.save();c.rotate(a);disc(c,r,o,.34,o?C[0]:C[1],.3);if(v){c.strokeStyle=C[0];c.lineWidth=.02;c.beginPath();c.arc(r,0,.3,Math.PI*.7,Math.PI*1.3);c.stroke()}c.restore()};
   for(let i=0;i<6;i++)if(!w.n[i])pet(i,.04);disc(c,0,.04,.5,C[0]);for(let i=0;i<6;i++)if(!w.n[i])pet(i,0);disc(c,0,0,.48,C[1]);if(w.n.some(v=>v<1))pile(c,.3);for(let i=0;i<6;i++)if(w.n[i])pet(i,0);
   if(w.n.every(v=>v>=1))lump(c,0,0,.52);else if(!cur){const i=w.n.indexOf(0);if(i>=0){const a=i*TAU/6-Math.PI/2,r=.72-.5*(calm?0:(t/900)%1);disc(c,Math.cos(a)*r,Math.sin(a)*r,.08,'#fffc');disc(c,Math.cos(a)*r,Math.sin(a)*r,.05,'#d81e4a')}}})},
 press(dt){const p=S.pr;if(p.on){p.t+=dt;p.f=Math.abs(((p.t/1.1)%2+2)%2-1);p.f=1-p.f;const e=$('nd');if(e)e.style.left=p.f*100+'%'}
  at(c=>{board(c);c.scale(DK,DK);if(p.done){cake(c,{...curCake(),b:0,d:[]});return}
   if(!S.sh){lump(c,0,.05,.5);return}const q=SH[S.sh].path,k=1.12-.12*p.f;lump(c,0,.05,.5+.2*p.f);c.save();c.globalAlpha=p.on?.96:.86;c.scale(k,k);c.translate(0,-.1+.1*p.f);c.lineJoin='round';c.fillStyle=c.strokeStyle='#6b3a18';c.lineWidth=.34;c.fill(q);c.stroke(q);c.fillStyle=c.strokeStyle='#a8662d';c.lineWidth=.24;c.fill(q);c.stroke(q);c.fillStyle='#8a5226';c.fill(q);c.strokeStyle='#c98b4d';c.lineWidth=.03;for(let i=0;i<8;i++){c.save();c.translate(...(SH[S.sh].o||[0,0]));c.rotate(i*TAU/8);c.beginPath();c.ellipse(0,-.25,.1,.19,0,0,TAU);c.stroke();c.restore()}c.restore()})},
 egg(){at(c=>{board(c);c.scale(DK,DK);const q=curCake(),p=SH[S.sh].path;cake(c,{...q,b:0,d:[],m:{}});c.save();c.clip(p);c.globalAlpha=.55;c.fillStyle='#ffb000';c.beginPath();for(const[a,b]of S.eg.d){c.moveTo(a+.2,b);c.arc(a,b,.2,0,TAU)}c.fill();c.restore();
   if(cur){const[a,b]=cur.p.map(v=>v/DK);c.save();c.translate(a,b);c.rotate(.6);c.fillStyle='#ffc93c';c.beginPath();c.roundRect(-.13,-.1,.26,.24,.06);c.fill();c.fillStyle='#8797a8';c.fillRect(-.14,-.2,.28,.12);c.fillStyle='#a8662d';c.beginPath();c.roundRect(-.06,-.8,.12,.62,.05);c.fill();c.restore()}})},
 deco(){at(c=>{c.fillStyle='#0002';c.beginPath();c.roundRect(-.98,-.93,2.02,2.02,.2);c.fill();c.fillStyle='#2d74b0';c.beginPath();c.roundRect(-1,-1,2,2,.2);c.fill();c.fillStyle='#8cc7ea';c.beginPath();c.roundRect(-.94,-.94,1.88,1.88,.16);c.fill();c.scale(DK,DK);cake(c,curCake(),{guide:S.hint&&sell()&&S.sh===S.o.sh?S.o.g:null})})},
 drink(dt,b,t){const s=Math.min(A.s*.8,(A.hz-A.y0)/2);at(c=>cup(c,S.dr),A.x,A.hz-s*.8,s);if(S.dr.base&&S.dr.base!=='milk')steamP(A.x,A.hz-s*1.5,s*.7)},
 done(dt,b,t){const q=S.cake,s=Math.min(A.s*.95,(A.hz-A.y0)/1.95),jump=A.s*.35*Math.sin(clamp((t-hopT)/450,0,1)*Math.PI);alive??=tex(q);const cut=q.k&&q.k!=='dong';
  at(c=>dance(c,alive,q.sh,t),A.x-(cut?s*.3:0),A.hz-s*.8-jump,s*(cut?.76:.84));if(cut)at(c=>slice(c,q),A.x+s*.8,A.hz-s*.24,s*.34)},
 path(dt,b,t){alive??=tex(S.cake);const s=Math.min(A.s*.8,(A.hz-A.y0)/2.4);if(s>24)at(c=>avBody(c,S.me,t/1000*1.4,0,alive,t),A.x,A.hz,s/46)},
 run(dt,b,t){runFrame(dt,t)},
 paid(dt,b,t){alive??=tex(S.cake);const w=WHO[S.who],s=Math.min(A.s*.95,(A.hz-A.y0)/1.95),p=s*.52;above(()=>at(c=>person(c,w,S.pay.hp?2:1),A.x-s*.45,A.hz-p*1.7+b*3,p));at(c=>dance(c,alive,S.cake.sh,t,S.pay.hp?1:.3),A.x+s*.5,A.hz-s*.46,s*.5,S.pay.hp?0:.1);
  if(S.dr&&sell()&&S.o.drink)at(c=>cup(c,S.dr),A.x+s*1.05,A.hz-s*.16,s*.2)},
 podium(dt,b,t){const P=S.pod;podT??=P.map(p=>tex(p.cake));const s=Math.min(A.s*.34,Math.min(W,620)/7.2);above(()=>{[1,0,2].forEach((r,i)=>{if(!P[r])return;const X=A.x+(i-1)*s*2.25,top=A.hz-s*[1.5,.95,.55][r],q=P[r];
   at(c=>q.look?avBust(c,q.look,r?1:2,t%3600<130):person(c,WHO[q.who],r?1:2,t%3600<130),X,top-s*1.55+(r?0:b*3),s*.78);x.fillStyle=sea().th[2];x.fillRect(X-s*1.06,top,s*2.12,A.hz);x.fillStyle=r?sea().th[3]:'#ffc93c';x.fillRect(X-s*1,top+4,s*2,A.hz);
   at(c=>dance(c,podT[r],q.cake.sh,t,r?.3:1),X+s*.35,top-s*.42,s*.5);x.fillStyle=r?'#fff':'#43101f';x.font=`800 ${Math.max(16,s*.5)}px "Baloo 2",sans-serif`;x.textAlign='center';x.fillText(r+1,X,A.hz-7)})})},
 day(dt,b){const s=Math.min(A.s*.5,(A.hz-A.y0)/3.3);if(s<16)return;const l=WHO.filter(w=>!w.only||w.only===S.sea).slice(-3);above(()=>l.forEach((w,k)=>at(c=>person(c,w,2),A.x+(k-1)*s*2.3,A.hz-s*1.6+(k%2?b:-b)*3,s*.85)))}};
const LAY=()=>{const r=['#fbf8e6','#d8d3b0'],d=['#f0cc57','#c4962a'],[,,f,g]=FILL[S.f];return[r,d,[f,g],d,r]};
function heat(dt){const k=S.heat;if(!k.on||S.busy)return;k.t+=dt/(clamp(8.6-S.day*.3,5.6,8.6)*(k.how==='vi'?.62:S.scene==='boil'?1.25:1));const e=$('nd');if(e)e.style.left=clamp(k.t/1.3,0,1)*100+'%';if(k.t>=1.28)takeOut()}

/* ---------- giao diện từng màn ---------- */
const btn=(id,t,c='')=>`<button class="btn ${c}" id="${id}">${t}</button>`;
const jar=(id,t,p)=>`<button class="jar" id="${id}"${p==null?'':` aria-pressed="${p}"`}><canvas></canvas>${t}</button>`;
function on(id,f){$(id)?.addEventListener('click',f)}
const press1=(ids,k)=>{for(const i of ids)$(i).setAttribute('aria-pressed',i===k)};
function hold(id,dn,up){const e=$(id);let h=0;const d=()=>{if(!h){h=1;dn()}},u=()=>{if(h){h=0;up()}};e.addEventListener('pointerdown',v=>{try{e.setPointerCapture(v.pointerId)}catch{}d()});for(const n of['pointerup','pointercancel','blur'])e.addEventListener(n,u);e.addEventListener('keydown',v=>{if((v.key===' '||v.key==='Enter')&&!v.repeat)d()});e.addEventListener('keyup',u);e.addEventListener('contextmenu',v=>v.preventDefault())}
const tabs=()=>`<div class="tabs">${Object.keys(SEA).map(k=>`<button id="se-${k}" aria-pressed="${S.sea===k}"><b>${SEA[k].n}</b>${SEA[k].short}</button>`).join('')}</div>`;
const tabsOn=()=>{for(const k in SEA)on('se-'+k,()=>{setSea(k);save();snd(520,.08);go(S.scene)})};
function ticket(){
 if(S.mode==='free'){$('top').innerHTML='';return}
 $('top').innerHTML=`<div class="ticket"><canvas id="tk" role="img" aria-label="${comp()?'Giám khảo':'Mẫu bánh khách đặt'}"></canvas><div><b></b><span></span>${sell()?`<div class="bar"><i id="wt" style="width:${S.wait*100}%"></i></div>`:''}</div></div>`;
 const q=$('top').querySelector('b'),e=$('top').querySelector('span'),o=S.o;
 if(comp()){q.textContent='Giám khảo nói';e.textContent='“'+o.say+'”';mini($('tk'),84,c=>{c.translate(0,.25);c.scale(.5,.5);person(c,JUDGE)});return}
 if(S.scene==='drink'){q.textContent=WHO[o.who].n+' gọi';{const q=drinkTxt(o.drink);e.textContent=q[0].toUpperCase()+q.slice(1)};mini($('tk'),84,c=>{c.scale(.8,.8);cup(c,o.drink)})}
 else{q.textContent=WHO[o.who].n+' đang chờ';e.textContent='Bánh '+cakeTxt(o);mini($('tk'),84,c=>cake(c,sample(o)))}}
const sample=o=>({k:S.sea,sh:o.sh,b:.66,d:orderDecos(o),m:{f:o.f,skin:o.skin,egg:1}});
const moldRow=()=>`<div class="strip">${myMolds().map(k=>jar('s-'+k,SH[k].n,S.sh===k)).join('')}</div>`;
function moldOn(f){const l=myMolds();for(const k of l){mini($('s-'+k).querySelector('canvas'),46,c=>cake(c,{k:S.sea,sh:k,b:.6,d:[],m:{skin:S.skin,egg:1}},{flat:1}),.44);on('s-'+k,()=>{if(f(k)===false)return;press1(l.map(i=>'s-'+i),'s-'+k);snd(440,.08)})}}
const gauge=()=>{const[a,b]=zone(),k=S.heat;return`<div id="g"><u style="left:${a/1.3*100}%;width:${(b-a)/1.3*100}%"></u><i id="nd" style="left:${k.t/1.3*100}%"></i></div>`};
function heatView(say,start,stop,extra=''){ticket();const k=S.heat;
 $('pan').innerHTML=`<p id="tip">${say}</p>${gauge()}<div class="row eq">${extra}${btn('ov',k.on?stop:start)}</div>`;
 on('ov',()=>{if(S.busy)return;if(!k.on){k.on=true;snd(180,.4,'sawtooth',.05,260);$('ov').textContent=stop;for(const i of['hw-hap','hw-vi'])if($(i))$(i).disabled=true;if(S.scene!=='boil')$('tip').textContent=stop+' khi kim vào khung xanh.'}else takeOut()})}

const VIEW={
 title(){const q=sea();$('top').innerHTML=tabs()+'<h1>Tiệm bánh bốn mùa</h1>';$('pan').className='bare';
  $('pan').innerHTML=btn('fr','Làm '+q.cake,'big')+`<div class="row eq">${btn('go','Bán cho khách','alt')}${btn('hl','Tiệm của tôi','alt')}</div><div class="row eq">${btn('ct','Cuộc thi','alt')}${btn('sp','Cửa hàng','alt')}</div><div class="row eq tri">${btn('sf',S.sea==='ha'?'Tủ lạnh':'Tủ bánh','alt')}${btn('av','Nhân vật','alt')}${btn('qu','Nhiệm vụ'+(claimable()?`<sup>${claimable()}</sup>`:''),'alt')}</div>`;tabsOn();
  on('hl',()=>{S.back=null;go('hall')});on('av',()=>go('me'));on('qu',()=>go('quest'));
  on('go',()=>{S.mode='sell';S.idx=0;S.sum=0;newOrder();go('order')});on('fr',freeRun);on('sf',()=>go('shelf'));on('sp',()=>go('shop'));on('ct',()=>go('comp'))},
 order(){$('top').innerHTML='';const o=S.o,w=WHO[o.who];
  $('pan').innerHTML=`<h2></h2><p></p><div class="row"><canvas id="big" class="pic" role="img" aria-label="Mẫu bánh khách đặt"></canvas>${o.drink?'<canvas id="bd" class="pic" role="img" aria-label="Đồ uống khách gọi"></canvas>':''}</div>${o.here&&!freeTable()?'<p class="nt">Hết bàn sạch rồi. Dọn bàn để mời khách ngồi nhé.</p>'+btn('cl','Ra dọn bàn','big'):btn('ok','Nhận đơn','big')}`;on('cl',()=>{S.back='order';go('hall')});
  $('pan').querySelector('h2').textContent=w.n;$('pan').querySelector('p').textContent=`“Cho ${w.me} một ${sea().cake} ${cakeTxt(o)}${o.h?', '+o.h:''}.${o.drink?' Thêm '+drinkTxt(o.drink)+' nữa nhé.':''} ${o.here?w.me[0].toUpperCase()+w.me.slice(1)+' ăn tại tiệm.':'Giao tận nhà giúp '+w.me+'.'}”`;
  mini($('big'),130,c=>cake(c,sample(o)));if(o.drink)mini($('bd'),130,c=>{c.scale(.8,.8);cup(c,o.drink)});on('ok',begin)},
 mix(){ticket();const m=S.mix,n=S.o.need,q=sea(),seen=!comp();
  $('pan').innerHTML=`<p id="tip"></p><div class="row nw">${q.ing.map(k=>`<button class="jar" id="j-${k}"><canvas></canvas>${ING[k][0]}<b></b></button>`).join('')}</div>`+btn('re','Đổ đi làm lại','alt big');
  const wash=S.sea==='xuan',stir=wash?'Ngâm nước rồi xoay tay trong chậu để đãi gạo, đỗ cho sạch.':'Xoay ngón tay trong tô để trộn.';
  const upd=()=>{let tot=0;for(const k of q.ing){const g=m.got[k]||0,e=$('j-'+k);tot+=g;e.querySelector('b').textContent=seen?g+'/'+n[k]:g;if(seen)e.className='jar'+(g===n[k]?' ok':g>n[k]?' over':'')}
   m.ready=seen?q.ing.every(k=>(m.got[k]||0)>=n[k]):tot>=6;$('tip').textContent=m.ready?(seen?'Đủ rồi! '+stir:'Thấy vừa vị thì '+stir[0].toLowerCase()+stir.slice(1)):seen?'Chạm nguyên liệu để cho vào, đúng số lượng nhé.':'Tự cân theo ý giám khảo. Không có công thức đâu.'};
  for(const k of q.ing){mini($('j-'+k).querySelector('canvas'),46,c=>ing(c,k));on('j-'+k,()=>{if(m.stir>.1||(m.got[k]||0)>=(seen?n[k]+2:7))return snd(150,.15,'square',.05);m.got[k]=(m.got[k]||0)+1;m.log.push(k);snd(320+m.log.length*25,.12,'triangle');puff(A.x,A.y,ING[k][1]);upd()})}
  on('re',()=>{if(S.busy)return;INIT.mix();go('mix')});upd()},
 fill(){ticket();const sk=S.sea==='ha',mo=S.sea==='xuan',F=myFill();
  $('pan').innerHTML=`<p>${mo?'Chọn khuôn và nhân bánh.':sk?'Chọn nhân và màu vỏ bánh.':'Chọn nhân bánh.'}</p>${mo?moldRow():''}<div class="strip">${F.map(k=>jar('f-'+k,FILL[k][1],S.f===k)).join('')}</div>${sk?`<div class="strip">${Object.keys(SKIN).map(k=>jar('k-'+k,SKIN[k][0],S.skin===k)).join('')}</div>`:''}${btn('nx',mo?'Xếp lớp':sk?'Nặn bánh':'Bọc nhân','big')}`;
  if(mo)moldOn(k=>{S.sh=k});for(const k of F){mini($('f-'+k).querySelector('canvas'),46,c=>{const o=S.f;S.f=k;pile(c,.95);S.f=o});on('f-'+k,()=>{S.f=k;press1(F.map(i=>'f-'+i),'f-'+k);snd(480,.08)})}
  if(sk)for(const k in SKIN){mini($('k-'+k).querySelector('canvas'),46,c=>lump(c,0,0,.9,.8,[SKIN[k][2],SKIN[k][1],'#ffffffc0']));on('k-'+k,()=>{S.skin=k;press1(Object.keys(SKIN).map(i=>'k-'+i),'k-'+k);snd(500,.08)})}
  on('nx',()=>{if(S.busy)return;const o=S.o,l=[S.f===o.f];if(mo)l.push(S.sh===o.sh);if(sk)l.push(S.skin===o.skin);S.sc.fill=sell()?l.filter(Boolean).length/l.length:1;next()})},
 layer(){ticket();$('pan').innerHTML=`<p id="tip"></p>${btn('po','Giữ để đổ','big')}`;layTip();hold('po',()=>{if(!S.busy&&S.ly.i<5){S.ly.on=true;snd(300,.3,'sawtooth',.02)}},pourEnd)},
 boil(){heatView('Đổ nước ngập bánh rồi bật bếp luộc.','Bật bếp','Vớt bánh',btn('wat','Châm nước','alt'));$('wat').disabled=!S.heat.on;on('wat',()=>{S.heat.w=Math.min(1,S.heat.w+.38);snd(500,.3,'sine',.1,240)})},
 bake(){heatView('Bánh ngon nhất khi vàng nâu, trong khung xanh.','Bật lò','Lấy bánh ra')},
 steam(){heatView('Hấp thì chậm mà dễ canh, lò vi sóng thì nhanh.','Bắt đầu','Lấy bột ra');const k=S.heat;
  $('tip').insertAdjacentHTML('afterend',`<div class="seg">${[['hap','Nồi hấp'],['vi','Lò vi sóng']].map(([i,n])=>`<button id="hw-${i}" aria-pressed="${k.how===i}"${k.on?' disabled':''}>${n}</button>`).join('')}</div>`);for(const i of['hap','vi'])on('hw-'+i,()=>{k.how=i;press1(['hw-hap','hw-vi'],'hw-'+i);snd(480,.08)})},
 knead(){ticket();$('pan').innerHTML='<p id="tip">Kéo, ấn bột qua lại cho thật dẻo.</p><div class="bar big"><i id="rp" style="width:'+S.kn.p*100+'%"></i></div>'},
 wrap(){ticket();$('pan').innerHTML='<p id="tip">Vuốt từng mép bột vào giữa để bọc kín nhân.</p><div class="bar big"><i id="rp" style="width:0"></i></div>'},
 egg(){ticket();$('pan').innerHTML='<p id="tip">Quét lòng đỏ trứng lên khắp mặt bánh cho bóng.</p><div class="bar big"><i id="rp" style="width:0"></i></div>'},
 press(){ticket();$('pan').innerHTML=`<p id="tip">Chọn khuôn, giữ nút rồi thả khi kim vào khung xanh.</p>${moldRow()}<div id="g" class="pl"><u style="left:62%;width:${22+S.up[0]*3}%"></u><i id="nd" style="left:0"></i></div>${btn('pr','Giữ để ép khuôn','big')}`;
  const p=S.pr;$('pr').disabled=!S.sh;moldOn(k=>{if(p.on||p.done)return false;S.sh=k;$('pr').disabled=false});
  hold('pr',()=>{if(S.busy||!S.sh||p.done)return;p.on=true;p.t=0;snd(140,.5,'sawtooth',.04,220)},()=>{if(!p.on)return;p.on=false;const a=.62,b=.84+S.up[0]*.03,off=Math.max(0,a-p.f,p.f-b);if(p.f<.2){p.f=0;$('nd').style.left=0;return}p.done=1;
   S.sc.press=clamp(1-off*1.6,0,1)*(sell()&&S.sh!==S.o.sh?.3:1);$('tip').textContent=off?p.f<a?'Ép hơi nhẹ, hoa văn mờ.':'Ép hơi mạnh tay rồi.':'Hoa văn nét căng!';off?snd(220,.2):tune([523,659]);puff(A.x,A.y,'#fff',14,160);later(800)})},
 mold(){ticket();const r=S.mold;
  $('pan').innerHTML=`<p id="tip"></p>${moldRow()}<div class="bar big"><i id="rp" style="width:0"></i></div>`;
  const upd=()=>{$('tip').textContent=r.sh?'Kéo bột từ giữa ra cho đầy hình bánh.':'Chọn hình giống mẫu của khách để nặn.';$('rp').style.width=filled()*100+'%'};
  moldOn(k=>{if(r.done||r.sh===k)return false;setMold(k);upd()});upd()},
 deco(){ticket();const tb=(k,l)=>`<button id="t-${k}" aria-label="${l}" title="${l}" aria-pressed="${S.tool===k}"><canvas></canvas></button>`,LN=sea().line;
  const IK=[...Object.keys(ICE),'custom'],CK=myCandy(),guess=sell();
  $('pan').innerHTML=`<p>${{Kem:'Tô kem',Lạt:'Buộc lạt màu',Sốt:'Vẽ sốt'}[LN]}, gắn đồ trang trí ${guess?'cho giống mẫu.':'tùy thích.'}</p><div class="tools">${IK.map(k=>tb('i-'+k,S.sea==='xuan'&&LAT[k]?LAT[k][0]:(ICE[k]?.[0]||'Kem tự chọn màu').replace('Kem',LN))).join('')}<button id="fat"></button></div><div class="tools sl">${CK.map(k=>tb('c-'+k,CANDY[k][0])).join('')}${tb('s-mix',S.sea==='xuan'?'Đỗ, gạo, vừng':'Hạt màu')}</div><div id="mixc"><label for="hue">Màu sắc</label><input type="range" id="hue" min="0" max="359" value="${S.cust[0]}"><label for="lum">Đậm nhạt</label><input type="range" id="lum" min="25" max="88" value="${S.cust[1]}"></div><div class="row eq sm">${btn('un','Hoàn tác','alt')}${guess?btn('hi',S.hint?'Ẩn nét mờ':'Hiện nét mờ','alt'):btn('cl','Xóa hết','alt')}${btn('fin','Xong')}</div>`;
  const icon=k=>mini($('t-'+k).querySelector('canvas'),44,c=>k[0]==='i'?(S.sea==='xuan'?roll:tube)(c,k==='i-custom'?S.cust.join():k.slice(2)):k[0]==='s'?(c.scale(5,5),jimmies(c,Array.from({length:11},(_,i)=>[(i%4-1.5)*.09,(Math.floor(i/4)-1)*.1,i*2.1,S.sea==='xuan'?6+i%3:i%6]))):candy(c,k.slice(2),0,0,FRUIT[k.slice(2)]?.78:.62));
  const paint=()=>{const[h,l]=S.cust,e=$('mixc');e.style.setProperty('--now',`hsl(${h} 85% ${l}%)`);$('hue').style.setProperty('--tr','linear-gradient(90deg,red,#ff0,#0f0,#0ff,#00f,#f0f,red)');$('lum').style.setProperty('--tr',`linear-gradient(90deg,hsl(${h} 85% 25%),hsl(${h} 85% 55%),hsl(${h} 85% 88%))`);icon('i-custom')};
  for(const i of['hue','lum'])$(i).addEventListener('input',()=>{S.cust=[+$('hue').value,+$('lum').value];paint()});
  $('mixc').hidden=S.tool!=='i-custom';const fat=()=>$('fat').textContent=S.fat?'Nét to':'Nét nhỏ';fat();on('fat',()=>{S.fat=!S.fat;fat()});
  const all=[...IK.map(k=>'i-'+k),...CK.map(k=>'c-'+k),'s-mix'];
  for(const k of all){icon(k);on('t-'+k,()=>{S.tool=k;snd(520,.06);press1(all.map(i=>'t-'+i),'t-'+k);if($('mixc').hidden===(k==='i-custom')){$('mixc').hidden=k!=='i-custom';layout()}})}
  paint();
  on('un',()=>{S.decos.pop();snd(260,.08)});on('cl',()=>{S.decos=[]});on('hi',()=>{S.hint=!S.hint;$('hi').textContent=S.hint?'Ẩn nét mờ':'Hiện nét mờ'});on('fin',decoEnd)},
 drink(){ticket();const d=S.dr;
  $('pan').innerHTML=`<p>Pha đúng món khách gọi.</p><div class="row nw">${Object.keys(DRINK).map(k=>jar('d-'+k,DRINK[k][0],d.base===k)).join('')}</div><div class="row nw" style="margin:10px 0 12px">${Object.keys(ADD).map(k=>`<button class="jar" id="a-${k}"><canvas></canvas>${ADD[k][0]}<b></b></button>`).join('')}</div><div class="row eq">${btn('re','Pha lại','alt')}${btn('nx','Xong')}</div>`;
  const upd=()=>{for(const k in ADD)$('a-'+k).querySelector('b').textContent=d.add[k]||0;$('nx').disabled=!d.base};
  for(const k in DRINK){mini($('d-'+k).querySelector('canvas'),46,c=>{c.scale(.85,.85);cup(c,{base:k,add:{}})});on('d-'+k,()=>{d.base=k;press1(Object.keys(DRINK).map(i=>'d-'+i),'d-'+k);snd(360,.25,'sine',.1,520);upd()})}
  for(const k in ADD){mini($('a-'+k).querySelector('canvas'),46,c=>addIcon(c,k));on('a-'+k,()=>{const mx=k==='white'||k==='brown'?4:1;if((d.add[k]||0)>=mx)return;d.add[k]=(d.add[k]||0)+1;snd(620,.08,'triangle');upd()})}
  on('re',()=>{S.dr={base:null,add:{}};go('drink')});
  on('nx',()=>{const o=S.o.drink;let v=d.base===o.base?.5:0;const ks=Object.keys(ADD),bad=ks.reduce((a,k)=>a+Math.abs((d.add[k]||0)-(o.add[k]||0)),0);S.sc.drink=clamp(v+.5-bad*.17,0,1);result()});upd()},
 done(){$('top').innerHTML='';
  if(!sell()){$('pan').innerHTML=`<h2>Bánh sống dậy rồi!</h2><p>Chạm vào bánh để bánh nhảy lên.</p><div class="row eq">${btn('se','Đem đi bán')}${btn('kp',S.from!=null?'Cất lại':S.sea==='ha'?'Để tủ lạnh':'Cất vào tủ','alt')}</div>`;
   on('se',()=>go('path'));on('kp',()=>{if(S.from==null){S.shelf=[S.cake,...S.shelf].slice(0,24);save()}go('shelf')});return}
  const r=S.res,st=r.stars,ks=Object.keys(STEP).filter(k=>S.sc[k]!=null).sort((a,b)=>ORDER(a)-ORDER(b));$('pan').innerHTML=`<h2>${['Hơi tiếc một chút','Tạm được rồi','Ngon lắm!','Tuyệt vời!'][st]}</h2><canvas id="st" role="img" aria-label="${st} trên 3 sao"></canvas><div class="sc">${ks.map(k=>`<span>${STEP[k]}</span><div class="bar"><i style="width:${S.sc[k]*100}%"></i></div><span>${Math.round(S.sc[k]*100)}</span>`).join('')}</div>${btn('nx',S.o.here?'Mang ra bàn cho khách':'Đi giao cho khách','big')}`;
  const e=$('st');e.width=300;e.height=92;const c=e.getContext('2d');for(let i=0;i<3;i++){c.save();c.translate(50+i*100,46);c.scale(38,38);c.lineJoin='round';c.lineWidth=.2;const p=poly(starP(1,.5));c.fillStyle=i<st?'#ffc93c':sea().th[5];c.strokeStyle=i<st?'#dd9311':sea().th[6];c.stroke(p);c.fill(p);c.restore()}
  on('nx',()=>S.o.here?serve():go('path'))},
 path(){$('top').innerHTML='';$('pan').innerHTML=`<h2>Chọn đường giao bánh</h2>${LV.map((l,i)=>`<div class="up"><div>${l.n}<small>${l.d}</small></div>${btn('l'+i,`${Math.round(S.res.pay*l.mul)} xu`)}</div>`).join('')}`;LV.forEach((l,i)=>on('l'+i,()=>{runInit(i);go('run')}))},
 run(){$('top').innerHTML='';$('pan').className='bare';$('pan').innerHTML=`<p id="tip" class="chip">Nhảy hai lần liền để bay xa hơn.</p><div class="row eq">${btn('sl','Trượt','alt')}${btn('ju','Nhảy')}</div>`;
  for(const[i,f]of[['sl',slide],['ju',jump]]){$(i).addEventListener('pointerdown',e=>{e.preventDefault();f()});$(i).addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();e.stopPropagation();f()}})}},
 paid(){$('top').innerHTML='';const p=S.pay,w=WHO[S.who];
  $('pan').innerHTML=`<h2>${['Bánh bị móp mất rồi','Giao tới nơi rồi!','Giao bánh ngon lành!','Giao bánh hoàn hảo!'][p.hp]}</h2><p></p><div class="sum"><span>Tiền bánh</span><b>${p.base} xu</b><span>Đường ${LV[p.lv].n.toLowerCase()}</span><b>${p.hp?'nhân '+String(LV[p.lv].mul).replace('.',','):'mất thưởng'}</b><span>Xu nhặt trên đường</span><b>${p.got} xu</b><span>Tổng cộng</span><b>${p.total} xu</b></div>${sell()?btn('nx',S.idx+1<PER?'Khách tiếp theo':'Đóng cửa ngày '+S.day,'big'):`<div class="row eq">${btn('ag','Làm chiếc nữa')}${btn('hm','Trang đầu','alt')}</div>`}`;
  $('pan').querySelector('p').textContent=`${w.n}: “${p.hp>1?'Bánh còn nguyên và đẹp quá, cảm ơn nhé!':p.hp?'Bánh tới rồi, cảm ơn nhé!':'Thôi không sao, lần sau cẩn thận nhé.'}”`;
  on('ag',freeRun);on('hm',()=>go('title'));on('nx',nextGuest)},
 day(){$('top').innerHTML='';$('pan').innerHTML=`<h2>Hết ngày ${S.day-1}</h2><p>Hôm nay tiệm kiếm được ${S.sum} xu. Ghé cửa hàng mua khuôn mới, hoặc bán tiếp nhé?</p><div class="row eq">${btn('sp','Cửa hàng','alt')}${btn('nd2','Sang ngày '+S.day)}</div>${btn('hm','Trang đầu','alt big')}`;
  on('sp',()=>go('shop'));on('hm',()=>go('title'));on('nd2',()=>{S.mode='sell';S.idx=0;S.sum=0;newOrder();go('order')})},
 shop(){$('pan').className='full';$('top').innerHTML='';const L=['Khuôn','Trang trí','Nhân','Tiệm'];if(S.sea==='dong'&&S.tab===2)S.tab=0;
  const it=S.tab===0?molds(S.sea).map(k=>[k,'Bánh '+SH[k].n,SH[k].p,c=>cake(c,{k:S.sea,sh:k,b:.64,d:[],m:{skin:'pink',egg:1}},{flat:1})]):S.tab===1?Object.keys(CANDY).filter(k=>fits(k,S.sea)).map(k=>[k,CANDY[k][0],CANDY[k][1],c=>candy(c,k,0,0,.7)]):S.tab===2?Object.keys(FILL).filter(k=>FILL[k][0]===S.sea).map(k=>[k,'Nhân '+FILL[k][1],FILL[k][4],c=>{const o=S.f;S.f=k;pile(c,.85);S.f=o}]):[];
  $('pan').innerHTML=`<h2>Cửa hàng</h2><div class="seg">${L.map((n,i)=>i===2&&S.sea==='dong'?'':`<button id="tb${i}" aria-pressed="${S.tab===i}">${n}</button>`).join('')}</div>${S.tab<3?tabs():''}<div class="shop">${it.sort((a,b)=>a[2]-b[2]).map(([k,n,p])=>`<div><canvas id="v-${k}"></canvas><span>${n}</span>${has(k,p)?'<em>Đã có</em>':btn('b-'+k,p+' xu')}</div>`).join('')}</div>${S.tab===3?UPS.map((u,i)=>`<div class="up"><div>${u[0]}<small>${u[1]}${S.up[i]?', đang ở cấp '+S.up[i]:''}</small></div>${S.up[i]>=UPS[i][3]?'<span>Đã đủ</span>':btn('u'+i,cost(i)+' xu')}</div>`).join(''):''}${S.tab===3?'<h2 style="margin-top:14px">Trang trí tiệm</h2><p class="nt">Mỗi món làm khách ngồi lại thưởng thêm 1 xu.</p>'+roomCards():''}${btn('hm',S.back2?'Về tiệm':'Trang đầu','big alt')}`;
  tabsOn();L.forEach((_,i)=>on('tb'+i,()=>{S.tab=i;go('shop')}));on('hm',()=>{const b=S.back2;S.back2=null;go(b||'title')});
  const back=()=>{const y=$('pan').scrollTop;save();tune([523,784]);go('shop');$('pan').scrollTop=y};
  for(const[k,,p,f]of it){mini($('v-'+k),80,f);const e=$('b-'+k);if(e){e.disabled=S.coins<p;on('b-'+k,()=>{if(S.coins<p)return;S.coins-=p;S.own[k]=1;back()})}}
  if(S.tab===3)roomCardsOn(back);
  UPS.forEach((u,i)=>{const e=$('u'+i);if(!e)return;e.disabled=S.coins<cost(i);on('u'+i,()=>{S.coins-=cost(i);S.up[i]++;back()})})},
 shelf(){$('pan').className='full';$('top').innerHTML='';$('pan').innerHTML=`<h2>${S.sea==='ha'?'Tủ lạnh':'Tủ bánh'}</h2><p>${S.shelf.length?'Chạm vào một chiếc bánh để xem bánh nhảy múa hoặc đem đi bán.':'Tủ còn trống. Làm chiếc bánh đầu tiên thôi!'}</p><div id="shelf"></div>`+btn('hm','Trang đầu','big');
  S.shelf.forEach((k,i)=>{const b=document.createElement('button'),e=document.createElement('canvas');b.setAttribute('aria-label','Bánh '+SH[k.sh].n);b.append(e);$('shelf').append(b);mini(e,100,c=>cake(c,k));b.onclick=()=>{S.mode='free';S.from=i;S.cake={k:'dong',...k};setSea(S.cake.k);S.res={pay:freePay(S.cake)};go('done')}});on('hm',()=>go('title'))},
 comp(){$('top').innerHTML=tabs();$('pan').innerHTML=`<h2>Cuộc thi ${sea().cake}</h2><p>Ba đầu bếp cùng thi. Giám khảo chỉ nói khẩu vị, bạn tự cân nguyên liệu.</p><div class="sum"><span>Giải nhất</span><b>${PRIZE[0]} xu</b><span>Giải nhì</span><b>${PRIZE[1]} xu</b><span>Giải ba</span><b>${PRIZE[2]} xu</b></div><div class="row eq">${btn('ok','Thi với máy')}${btn('on','Thi online')}</div>`;tabsOn();on('on',()=>go('net'));
  on('ok',()=>{S.mode='comp';const a=shuf(sea().hint),h=[a[0],a.find(q=>q[1]!==a[0][1])];S.net=0;S.o=quiz(h);go('brief')})},
 brief(){$('top').innerHTML='';$('pan').innerHTML=`<h2>Giám khảo</h2><p class="say"></p><p>Cân cho khéo, nấu cho chuẩn, trang trí cho đẹp nhé.</p>${btn('ok','Bắt đầu làm','big')}`;$('pan').querySelector('.say').textContent='“'+S.o.say+'”';on('ok',begin)},
 podium(){$('top').innerHTML='';const P=S.pod,r=P.findIndex(p=>p.me),pz=S.net?NPRIZE:PRIZE;
  $('pan').innerHTML=`<h2>${['Bạn đoạt giải nhất!','Bạn được giải nhì!','Bạn được giải ba'][r]}</h2><div class="sum">${P.map((p,i)=>`<span class="pn"></span><b>${Math.round(p.v*100)} điểm</b>`).join('')}</div><p id="say" class="nt"></p><div class="row eq">${btn('ag',S.net?'Về phòng':'Thi lại')}${btn('hm','Trang đầu','alt')}</div>`;
  $('say').textContent=`Giám khảo: “${S.note}” Bạn nhận ${pz[r]} xu.`;document.querySelectorAll('.pn').forEach((e,i)=>e.textContent=`${i+1}. ${P[i].me?'Bạn':P[i].name??WHO[P[i].who].n}`);on('ag',()=>S.net?back2lobby():go('comp'));on('hm',()=>go('title'))}};
const quiz=h=>({need:recipe(h),h,say:h.map(q=>q[0][0].toUpperCase()+q[0].slice(1)).join('. ')+'.',g:[],sh:null});
const PRIZE=[120,60,30],ORDER=k=>[...sea().flow,'drink'].indexOf(k);

/* ---------- luồng chơi ---------- */
const INIT={
 mix(){S.mix={got:{},log:[],stir:0,ang:0,ready:false}},
 fill(){S.f=myFill()[0];if(S.sea==='ha')S.skin='pink';if(S.sea==='xuan')S.sh=myMolds()[0]},
 layer(){S.ly={i:0,h:[],on:false}},
 bake(){S.heat={t:0,on:false}},boil(){S.heat={t:0,on:false,w:.95,dry:0}},steam(){S.heat={t:0,on:false,how:S.heat?.how||'hap'}},
 knead(){S.kn={p:0,x:0,y:0,a:0,q:0}},wrap(){S.wr={n:[0,0,0,0,0,0]}},press(){S.sh=sell()?null:myMolds()[0];S.pr={f:0,t:0,on:false}},egg(){S.eg={d:[]}},
 mold(){S.mold={sh:null,d:[],done:0};if(!sell())setMold(myMolds()[0])},
 deco(){S.decos=[];S.tool=sell()?'i-white':'i-custom';S.hint=S.day===1}};
function begin(){S.sc={};S.sh=S.f=S.skin=null;S.egged=false;S.decos=[];S.bakeT=0;S.from=null;S.dr={base:null,add:{}};INIT.mix();go('mix')}
function freeRun(){S.mode='free';S.o={sh:null,g:[],need:recipe([])};begin()}
function next(){const f=sea().flow,n=f[f.indexOf(S.scene)+1];INIT[n]?.();go(n)}
const later=ms=>{S.busy=true;const f=S.scene;setTimeout(()=>{if(S.scene===f&&S.busy)next()},ms)};
function go(s){const was=S.scene;S.scene=s;S.busy=false;if(was==='hall'&&s!=='hall')leaveHall();netStep(s);cur=null;alive=null;podT=null;clearInterval(band);if(s==='done'||s==='podium'){let i=0;const g=SONG[s==='done'?S.cake.k:S.sea];band=setInterval(()=>{const n=g[i++%g.length];if(n&&!document.hidden)snd(n,.22,'triangle',.07)},250)}
 $('pan').className='';VIEW[s]();$('pan').scrollTop=0;
 const mk=STEP[s]||s==='order'||s==='done'||s==='path'||s==='run'||s==='paid';
 $('day').textContent=s==='title'?`Chuỗi ${S.st?.n||1} ngày`:!mk?'Ngày '+S.day:comp()?'Cuộc thi':sell()?`Khách ${S.idx+1}/${PER}`:'Làm bánh';$('coin').textContent=S.coins;$('mute').textContent=S.mute?'Bật tiếng':'Tắt tiếng';$('home').hidden=s==='title';layout()}
const setMold=k=>{S.mold.sh=S.sh=k;S.mold.d=[[...(SH[k].o||[0,.05]),.24]]};
const filled=()=>{const r=S.mold;if(!r.sh)return 0;const c=cells(r.sh);return c.filter(g=>r.d.some(d=>Math.hypot(d[0]-g[0],d[1]-g[1])<d[2])).length/c.length};
function pull(a,b){const r=S.mold,n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.06)||1;let add=0;
 for(let i=1;i<=n;i++){const q=[0,1].map(j=>r3((a[j]+(b[j]-a[j])*i/n)/DK));if(!inside(q))continue;const m=Math.min(...r.d.map(d=>Math.hypot(d[0]-q[0],d[1]-q[1])-d[2]));if(m<.12&&m>-.13){r.d.push([...q,.17]);add=1}}
 if(!add)return;const f=filled();$('rp').style.width=Math.min(1,f/.95)*100+'%';if(r.d.length%3===0)snd(150+f*220,.07,'sine',.09);
 if(f>=.95){r.done=.01;tune([523,659]);puff(A.x,A.y,'#fff',14,160);$('tip').textContent='Nặn khéo quá!';S.sc.mold=!sell()||r.sh===S.o.sh?1:0;if(S.sea==='ha')S.bakeT=S.steamT;later(850)}}
const layTip=()=>{const l=S.ly,n=['gạo nếp','đậu xanh','nhân '+FILL[S.f][1],'đậu xanh','gạo nếp'][l.i];if($('tip'))$('tip').textContent=n?`Lớp ${l.i+1}/5: ${n}. Giữ nút, thả tay khi tới vạch trắng.`:'Gói lá, buộc lạt xong rồi!'};
function pourEnd(){const l=S.ly;if(!l.on)return;l.on=false;if((l.h[l.i]||0)<.05)return;const o=Math.abs(l.h[l.i]-.2);o<.03?tune([659,880]):snd(260,.15);l.i++;layTip();
 if(l.i>4){S.sc.layer=l.h.reduce((a,h)=>a+clamp(1-Math.max(0,Math.abs(h-.2)-.02)/.14,0,1),0)/5;$('po').disabled=true;later(900)}}
function takeOut(){if(S.busy)return;const k=S.heat,[a,b]=zone(),off=Math.max(0,a-k.t,k.t-b);k.on=false;let v=clamp(1-off/.36,0,1);const dong=S.sea==='dong'||S.sea==='thu';
 if(S.scene==='boil')v=clamp(v-k.dry*.12,0,1);S.sc[S.scene]=v;if(S.scene==='steam')S.steamT=k.t;else S.bakeT=k.t;
 $('tip').textContent=off===0?(k.dry>1?'Chín đều, nhưng có lúc cạn nước.':dong?'Vàng ruộm, thơm lừng!':'Chín dẻo, thơm lừng!'):k.t<a?'Hơi non rồi.':k.t>1.1?'Ôi, quá lửa mất rồi!':'Hơi quá lửa.';off?snd(220,.3,'triangle',.12,150):tune([659,880]);$('ov').disabled=true;later(1100)}
function judge(){const D=S.decos,ca=D.filter(d=>d.c&&!d.p),ic=D.filter(d=>d.p),out=[];let hit=new Set,nC=0;
 const near=(p,q,r)=>(p[0]-q[0])**2+(p[1]-q[1])**2<r*r;
 for(const g of S.o.g)if(g.candy)for(const q of g.candy){nC++;let i=ca.findIndex((d,j)=>!hit.has(j)&&d.c===g.c&&near([d.x,d.y],q,.17)),v=1;if(i<0){i=ca.findIndex((d,j)=>!hit.has(j)&&near([d.x,d.y],q,.17));v=.4}if(i>=0)hit.add(i);out.push(i<0?0:v)}
 const cs=clamp((out.reduce((a,b)=>a+b,0)-.4*(ca.length-hit.size))/nC,0,1);
 const ink=ic.map(d=>({c:d.c,p:dens(d.p)}));let tot=0,ok=0;const tg=[];
 for(const g of S.o.g)if(g.ice)for(const l of g.ice)for(const q of dens(l)){tg.push(q);tot++;let v=0;for(const s of ink)if(v<1&&s.p.some(p=>near(p,q,.12)))v=Math.max(v,s.c===g.c?1:.4);ok+=v}
 if(!tot)return cs;const stray=ink.flatMap(s=>s.p).filter(p=>!tg.some(q=>near(p,q,.2))).length;return(cs+clamp((ok-.4*stray)/tot,0,1))/2}
// nét vẽ: lấy mẫu đều
const dens=l=>{const o=[l[0]];for(let i=1;i<l.length;i++){const n=Math.ceil(Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1])/.05);for(let k=1;k<=n;k++)o.push([0,1].map(j=>l[i-1][j]+(l[i][j]-l[i-1][j])*k/n))}return o};
// bánh tự trang trí: càng nhiều loại, càng đủ nét càng cao điểm
const rich=D=>{const kinds=new Set(D.map(d=>d.s?'hạt':d.p?'kem'+d.c:d.c)).size,n=D.filter(d=>d.c&&!d.p).length,ink=D.filter(d=>d.p).reduce((a,d)=>a+dens(d.p).length,0),sp=D.reduce((a,d)=>a+(d.s?.length||0),0);return clamp(kinds*.12+Math.min(n,10)*.035+Math.min(ink,70)*.004+Math.min(sp,60)*.002,0,1)};
const avgSc=()=>{const v=Object.values(S.sc);return v.length?v.reduce((a,b)=>a+b,0)/v.length:.8},fancy=k=>Math.round(SH[k].p/30);
const freePay=q=>Math.round(12*(q.q??.8)+8*rich(q.d)+fancy(q.sh))+4*S.up[2];
function decoEnd(){if(S.busy)return;cur=null;
 if(comp())return podium();S.sc.deco=sell()?judge():undefined;if(!sell())delete S.sc.deco;
 if(sell()&&S.o.drink)return go('drink');result()}
function result(){const avg=avgSc();S.cake={...curCake(),q:+avg.toFixed(2)};
 if(sell()){const tip=Math.round(8*S.wait*avg);S.res={avg,pay:Math.round(18*avg)+tip+4*S.up[2]+fancy(S.sh)+(S.o.drink?Math.round(10*S.sc.drink):0),stars:avg>=.88?3:avg>=.68?2:avg>=.45?1:0};tune(S.res.stars>1?[523,659,784,1047]:[440,392]);if(S.res.stars===3)bump('star3');if(S.o.drink)bump('drink')}
 else{S.res={pay:freePay(S.cake)};tune([523,659,784])}
 go('done');puff(A.x,A.y,'#ffd23f',22,240)}
function podium(){const o=S.o,q=sea(),hk=o.h.map(h=>h[1]);let w=0,v=0;for(const k of q.ing){const m=hk.includes(k)?2.5:1;w+=m;v+=m*clamp(1-Math.abs((S.mix.got[k]||0)-o.need[k])/3,0,1)}
 const taste=v/w,pr=avgSc(),me=.5*taste+.25*pr+.25*rich(S.decos);
 S.note=hk.map(k=>{const d=(S.mix.got[k]||0)-o.need[k],n=ING[k][0];return d?`${n} ${Math.abs(d)>1?'quá':'hơi'} ${d>0?'nhiều':'ít'}.`:`${n} vừa chuẩn.`}).join(' ');
 if(S.net&&NET){S.cake={...curCake(),q:+pr.toFixed(2)};return netDone(me)}S.net=0;
 const ws=shuf(WHO.map((_,i)=>i).filter(i=>!WHO[i].only||WHO[i].only===S.sea)).slice(0,2);
 const bots=ws.map((who,i)=>{const sh=pick(molds(S.sea)),g=colorize(SH[sh].g,Object.keys(CANDY));return{who,v:clamp(.5+.34*Math.random()+Math.min(.1,S.wins*.02)+i*.03,0,.96),cake:{k:S.sea,sh,b:.55+Math.random()*.25,d:orderDecos({g}),m:{f:pick(myFill())||null,skin:pick(Object.keys(SKIN)),egg:1}}}});
 S.cake={...curCake(),q:+pr.toFixed(2)};S.pod=[{me:1,look:S.me,v:me,cake:S.cake},...bots].sort((a,b)=>b.v-a.v);const r=S.pod.findIndex(p=>p.me);
  bump('comp');S.coins+=PRIZE[r];if(!r)S.wins++;S.shelf=[S.cake,...S.shelf].slice(0,24);save();tune(r?[440,523]:[523,659,784,1047]);go('podium');puff(A.x,A.y,'#ffd23f',30,280)}
function nextGuest(){staffClean();if(++S.idx<PER){newOrder();go('order')}else{S.day++;save();go('day')}}
// gọi khi chạy tới nhà khách hoặc làm rơi bánh
function runEnd(hp,got,lv){const base=S.res.pay,l=LV[lv],total=Math.round(hp?base*l.mul*[0,.8,.9,1][hp]:base*.5)+got;S.pay={hp,got,lv,base,total};bump('ship');bump('coin',got);if(hp===3)bump('perfect');if(hp&&lv>1)bump('hard');S.coins+=total;if(sell()){S.sum+=total;S.who=S.o.who}else{S.who=pick(WHO.map((_,i)=>i).filter(i=>!WHO[i].only||WHO[i].only===S.sea));if(S.from!=null){S.shelf.splice(S.from,1);S.from=null}}save();tune(hp?[523,659,784,1047]:[330,262]);go('paid')}

/* ---------- chạm và kéo ---------- */
let cur=null;const pos=e=>[(e.clientX-A.x)/A.s,(e.clientY-A.y)/A.s];
const probe=document.createElement('canvas').getContext('2d');probe.lineWidth=.1;probe.lineJoin='round';
const inside=p=>probe.isPointInPath(SH[S.sh].path,...p)||probe.isPointInStroke(SH[S.sh].path,...p);
const inkOf=()=>S.tool==='i-custom'?S.cust.join():S.tool.slice(2);
function sprinkle(q){const l=cur.d.s;for(let i=0;i<4&&l.length<260;i++){const a=Math.random()*TAU,k=Math.sqrt(Math.random())*.14,g=[r3(q[0]+Math.cos(a)*k),r3(q[1]+Math.sin(a)*k)];if(inside(g))l.push([...g,r3(Math.random()*3.14),S.sea==='xuan'?6+rnd(3):rnd(6)])}snd(900+rnd(700),.04,'triangle',.05)}
const r3=v=>Math.round(v*1000)/1000;
function fold(p){const r=Math.hypot(...p);if(r<.3||r>1)return;const i=Math.round((Math.atan2(p[1],p[0])+Math.PI/2)/(TAU/6)+6)%6,w=S.wr;if(w.n[i])return;w.n[i]=.05;snd(300+w.n.filter(Boolean).length*50,.12,'triangle');const n=w.n.filter(Boolean).length;$('rp').style.width=n/6*100+'%';if(n===6){S.sc.wrap=1;$('tip').textContent='Bọc kín rồi!';later(900)}}
function brush(p){const q=p.map(v=>r3(v/DK)),d=S.eg.d;if(!inside(q)||d.some(e=>Math.hypot(e[0]-q[0],e[1]-q[1])<.07))return;d.push(q);const c=cells(S.sh),f=c.filter(g=>d.some(e=>Math.hypot(e[0]-g[0],e[1]-g[1])<.22)).length/c.length;$('rp').style.width=Math.min(1,f/.93)*100+'%';if(f>=.93){S.egged=true;S.sc.egg=1;$('tip').textContent='Bóng đẹp rồi!';tune([523,659]);later(700)}}
const UP={},DOWN={
 mix(){if(!S.mix.ready)$('tip').textContent=comp()?'Cho thêm nguyên liệu rồi hãy trộn.':'Cho đủ nguyên liệu rồi mới trộn nhé.'},
 mold(p){if(S.mold.sh)pull(p,p)},wrap:fold,egg:brush,done(){hopT=T;snd(400,.25,'triangle',.12,900)},run(){jump()},
 knead(){S.kn.q+=.15},
 title(p,e){snd(600+rnd(300),.15,'triangle');puff(e.clientX,e.clientY,'#ffd23f')},
 deco(p){const q=p.map(v=>r3(v/DK)),k=inkOf();if(S.tool[0]==='s'){cur.d={s:[]};S.decos.push(cur.d);sprinkle(q);return}if(!inside(q))return;if(S.tool[0]==='c'){cur.d={x:q[0],y:q[1],c:k};snd(700,.08,'triangle')}else cur.d={p:[q],c:k,w:S.fat?.13:.078};S.decos.push(cur.d)}};
const MOVE={
 mix(p,o){if(!S.mix.ready||Math.hypot(...p)>=1.15)return;const m=S.mix;let d=Math.atan2(p[1],p[0])-Math.atan2(o[1],o[0]);d=Math.atan2(Math.sin(d),Math.cos(d));m.ang=Math.atan2(p[1],p[0]);const z=m.stir;m.stir=Math.min(1,m.stir+Math.min(.5,Math.abs(d))/(TAU*4));
  if(Math.floor(z*12)<Math.floor(m.stir*12))snd(180+m.stir*160,.09,'sine',.1);
  if(m.stir>=1){if(sell()){const n=S.o.need;let over=0;for(const k in n)over+=m.got[k]-n[k];S.sc.mix=clamp(1-over*.2,0,1)}$('tip').textContent=S.sea==='xuan'?'Gạo trắng, đỗ sạch rồi!':'Bột mịn rồi!';tune([523,659]);later(700)}},
 mold(p,o){if(S.mold.sh)pull(o,p)},wrap:fold,egg(p,o){for(let i=1;i<=4&&!S.busy;i++)brush([0,1].map(j=>o[j]+(p[j]-o[j])*i/4))},
 knead(p,o){const k=S.kn,d=Math.hypot(p[0]-o[0],p[1]-o[1]);if(Math.hypot(...p)>1.05)return;k.x=p[0];k.y=p[1];if(d>.01)k.a=Math.atan2(p[1]-o[1],p[0]-o[0]);k.q=Math.min(.45,k.q+d*.7);const z=k.p;k.p=Math.min(1,k.p+d/11);$('rp').style.width=k.p*100+'%';if(Math.floor(z*14)<Math.floor(k.p*14))snd(160+k.p*200,.1,'sine',.1);if(k.p>=1){S.sc.knead=1;$('tip').textContent='Bột dẻo mịn rồi!';tune([523,659]);later(700)}},
 deco(p,o){if(!cur.d&&S.tool[0]!=='i')return;const q=p.map(v=>r3(v/DK)),d=cur.d;if(d?.s){if(Math.hypot(p[0]-(cur.q||o)[0],p[1]-(cur.q||o)[1])>.04){cur.q=p;sprinkle(q)}return}if(!cur.q)cur.q=p;
  if(!inside(q)){if(d?.p)cur.d=null;return}
  if(!d){cur.d={p:[q],c:inkOf(),w:S.fat?.13:.078};S.decos.push(cur.d)}else if(d.p){const l=d.p[d.p.length-1];if(Math.hypot(l[0]-q[0],l[1]-q[1])>.02)d.p.push(q)}else{d.x=q[0];d.y=q[1]}}};
cv.addEventListener('pointerdown',e=>{if(cur||S.busy)return;try{cv.setPointerCapture(e.pointerId)}catch{}const p=pos(e);cur={id:e.pointerId,p,y:e.clientY};DOWN[S.scene]?.(p,e)});
cv.addEventListener('pointermove',e=>{if(!cur||cur.id!==e.pointerId||S.busy)return;const p=pos(e),o=cur.p;cur.p=p;MOVE[S.scene]?.(p,o)});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(cur?.id!==e.pointerId)return;if(cur.d?.s&&!cur.d.s.length)S.decos=S.decos.filter(d=>d!==cur.d);const u=cur;cur=null;UP[S.scene]?.(u)});
addEventListener('keydown',e=>{if(S.scene!=='run'||e.repeat)return;if([' ','ArrowUp','w'].includes(e.key)){e.preventDefault();jump()}if(['ArrowDown','s'].includes(e.key)){e.preventDefault();slide()}});
on('mute',()=>{S.mute=!S.mute;$('mute').textContent=S.mute?'Bật tiếng':'Tắt tiếng';save()});
on('home',()=>{save();netLeave();S.back=S.back2=null;go('title')});
