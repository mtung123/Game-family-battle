// Người kiểu khối: một thân gốc chung (đầu tròn, thân hộp, tay chân là tấm hộp), áo quần in lên thân, tóc mũ phụ kiện là món rời.
// Dựng xong thì gộp hết vào một lưới có xương và một tấm ảnh chung, nên mỗi người chỉ tốn vài lượt vẽ.
import*as T from'./three.module.min.js';
import{posePerson,gownTex,buildRoo,LOD,Mesh,canvas,tex,mul,lerp,TAU,sst,rnd}from'./people.js';
import{rbox,mesh,lathe}from'./k-blk.js';import{tube}from'./k-rb.js';
import{blk,lk,stripe,pleat,poly,bolt,S,pl,gold,sh,bow}from'./k-rx.js';
import{base,CLOTH,ITEM,cut,drop,spike,shag,P1,row,shoe,under,ball}from'./k-do.js';
export{buildRoo,LOD,lerp,TAU,fuse};
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),HH=.36;
// ---------- Số đo, tính bằng mét ----------
function measure(c){
  const H=c.h*1.72,kid=c.kid??c.h<.9,fem=!!c.lash,b=c.w/20/c.h,s=H/1.72;
  const w=c.belly?1.3:(fem?.88:1)*cl(Math.pow(b,.55),.9,1.2)*(kid?.93:1),d=c.belly?1.6:cl(Math.pow(b,.6),.92,1.25);
  const m={H,kid,fem,s,b,w,d,hs:(kid?1.16:fem?1.06:1.03)*(c.belly?1.06:1)},LH=.615,TH=.62;
  Object.assign(m,{U:.303*s,K:.252*s,ank:.06*s,hip:LH*s,sp:(LH+.17)*s,ch:(LH+.36)*s,sh:(LH+TH-.09)*s,neck:(LH+TH-.03)*s,hy:(LH+TH-.006)*s,A:.25*s,F:.2*s,tw:.238*w,hx:(.138*(.3+.7*w)+.003)*s,LH,TH});
  m.sx=(m.tw+.147)*s;return m}
function bones(m){const B=[...Array(17)].map(()=>new T.Bone()),at=(i,p,x,y,z=0)=>{B[i].position.set(x,y,z);p!==null&&B[p].add(B[i])};
  at(0,null,0,m.hip);at(1,0,0,m.sp-m.hip);at(2,1,0,m.ch-m.sp);at(3,2,0,m.neck-m.ch);at(4,3,0,m.hy-m.neck);
  for(const[s,k]of[[1,5],[-1,8]]){at(k,2,s*m.sx,m.sh-m.ch);at(k+1,k,0,-m.A);at(k+2,k+1,0,-m.F)}
  for(const[s,k]of[[1,11],[-1,14]]){at(k,0,s*m.hx,0);at(k+1,k,0,-m.U);at(k+2,k+1,0,-m.K)}return B}
// ---------- Khuôn mặt vẽ phẳng, mỗi người một nét ----------
function paint(c,F,m,mood,bl){return canvas(512,512,g=>{
  g.scale(.5,.5);const C='#1a1413',fem=m.fem,sk=F.sk,ex=fem||m.kid?160:150,ey=c.glass?478:480,ko=mood==='hurt'||mood==='ko',old=c.old||F.fold;
  g.fillStyle=sk;g.fillRect(0,0,1024,1024);g.lineCap=g.lineJoin='round';const P=(w,co,f)=>{g.strokeStyle=co;g.lineWidth=w;g.beginPath();f();g.stroke()},E=(x,y,a,b,co,r=0)=>{g.fillStyle=co;g.beginPath();g.ellipse(x,y,a,b,r,0,TAU);g.fill()};
  const hc=c.brow||(c.dye?mul(c.hc,.55):c.hair==='white'?'#a9a5a2':c.hc?mul(c.hc,.62):'#1c1618');
  if(c.beard||c.goat)for(const[y,a]of[[930,.28],[860,.2]])P(90,mul(c.beard||c.goat,1)+(a>.25?'44':'22'),()=>{g.moveTo(330,y-60);g.quadraticCurveTo(512,y+70,694,y-60)});
  for(const s of[-1,1]){const x=512+s*ex;
    if(fem||m.kid||mood==='win')E(512+s*285,612,56,33,mood==='spit'||mood==='angry'?'#ff6a5a55':'#ff8fa366');
    if(c.lines||old&&!fem){P(7,mul(sk,.72),()=>{g.moveTo(x+s*78,ey-6);g.lineTo(x+s*112,ey-26);g.moveTo(x+s*80,ey+18);g.lineTo(x+s*114,ey+22)})}
    if(c.lines)P(8,mul(sk,.74),()=>{g.moveTo(512+s*135,600);g.quadraticCurveTo(512+s*205,650,512+s*190,725)});
    // mắt
    const nar=F.eo<2.9,h=(fem?76:58)*cl(F.eo/3.9,.66,1.12);
    if(mood==='win'||F.eo<1.9&&!ko&&mood!=='angry'||bl==='happy')P(21,C,()=>{g.moveTo(x-48,ey+18);g.quadraticCurveTo(x,ey-52,x+48,ey+18)});
    else if(ko)P(21,C,()=>{g.moveTo(x-s*46,ey-38);g.lineTo(x+s*30,ey+2);g.lineTo(x-s*46,ey+40)});
    else if(bl)P(19,C,()=>{g.moveTo(x-46,ey+4);g.quadraticCurveTo(x,ey+30,x+46,ey+4)});
    else{E(x,ey,(fem?42:nar?34:32)*(m.kid?1.1:1),h*(m.kid?1.1:1),C);if(fem||m.kid)E(x-11,ey-h*.4,fem?15:11,fem?20:15,'#fff');else E(x-9,ey-h*.42,8,11,'#fff');
      if(mood==='angry'||mood==='spit'){g.fillStyle=sk;g.beginPath();g.moveTo(x-s*70,ey-h*.1);g.lineTo(x+s*70,ey-h*1.02);g.lineTo(x+s*70,ey-h*1.5);g.lineTo(x-s*70,ey-h*1.5);g.fill();P(17,C,()=>{g.moveTo(x-s*44,ey-h*.24);g.lineTo(x+s*46,ey-h*.88)})}}
    if(fem&&!ko&&mood!=='win')P(16,C,()=>{g.moveTo(x+s*28,ey-60);g.lineTo(x+s*74,ey-92);g.moveTo(x+s*42,ey-28);g.lineTo(x+s*86,ey-46)});
    // lông mày
    const bw=fem?11+F.bt*1.5:10+F.bt*4.6,by=ey-(fem?128:112),an=mood==='angry'||mood==='spit';
    P(bw,hc,()=>{if(an){g.moveTo(x-s*58,by+46);g.lineTo(x+s*58,by-6)}else if(ko){g.moveTo(x-s*56,by-30);g.quadraticCurveTo(x+s*6,by-22,x+s*58,by+16)}else{g.moveTo(x-s*56,by+8);g.quadraticCurveTo(x+s*6,by-6-F.ba*9,x+s*60,by+10)}})}
  // râu mép
  if(c.mous)P(34,c.mous,()=>{g.moveTo(420,655);g.quadraticCurveTo(512,605,604,655)});
  // miệng
  const lip=fem?F.lip||'#c93a60':C,y=682,open=(w,h,tg=1)=>{g.beginPath();g.moveTo(512-w,y-14);g.quadraticCurveTo(512,y-2,512+w,y-14);g.bezierCurveTo(512+w*.94,y+h,512-w*.94,y+h,512-w,y-14);g.closePath();g.fillStyle='#6a1220';g.fill();g.save();g.clip();g.fillStyle='#fff';g.fillRect(300,y-20,420,h*.3+10);if(tg)E(512,y+h*.72,w*.62,h*.24,'#ef5b66');g.restore();g.strokeStyle=lip;g.lineWidth=15;g.stroke()};
  const o=c.mous||c.goat?.9:1;
  if(mood==='win')open(132*o,165);
  else if(mood==='spit'){E(512,y+28,92,112,C);E(512,y+30,76,96,'#6a1220');E(512,y+84,50,34,'#ef5b66')}
  else if(ko){g.beginPath();g.moveTo(420,y+62);g.bezierCurveTo(430,y-44,594,y-44,604,y+62);g.quadraticCurveTo(512,y+34,420,y+62);g.closePath();g.fillStyle='#6a1220';g.fill();g.strokeStyle=lip;g.lineWidth=15;g.stroke();for(const s of[-1,1]){const x=512+s*(ex+44);g.fillStyle='#7fd4ff';g.beginPath();g.moveTo(x,ey+36);g.quadraticCurveTo(x+34,ey+110,x,ey+122);g.quadraticCurveTo(x-34,ey+110,x,ey+36);g.fill()}}
  else if(mood==='angry'){g.beginPath();g.roundRect(420,y-26,184,74,30);g.fillStyle='#fff';g.fill();g.strokeStyle=lip;g.lineWidth=14;g.stroke();P(6,'#8a7f84',()=>{g.moveTo(430,y+11);g.lineTo(594,y+11);for(const x of[466,512,558]){g.moveTo(x,y-18);g.lineTo(x,y+40)}})}
  else if(F.m==='teeth')open(c.tongue||m.kid?112:118,128);
  else if(F.m==='smirk'){P(18,lip,()=>{g.moveTo(405,y+6);g.quadraticCurveTo(520,y+58,628,y-34)})}
  else if(F.m==='flat')P(18,lip,()=>{g.moveTo(448,y+4);g.quadraticCurveTo(512,y+26,576,y+4)});
  else P(fem?19:18,lip,()=>{g.moveTo(412,y-18);g.quadraticCurveTo(512,y+88,612,y-18)});
  if(c.tongue&&mood==='calm')E(540,y+84,34,40,'#ff7d8c',.1);
  if(c.goat&&mood!=='spit'){g.fillStyle=c.goat;g.beginPath();g.ellipse(512,848,46,40,0,0,TAU);g.fill()}
})}
// ---------- Tóc ----------
const longH=(H,c,o={})=>{const m=stripe(c,o.seed||8),L=o.len??-.42,w=o.wave||0;cut(H,m,.31,{back:Math.max(L,-.02),side:.08});
  for(let i=0;i<9;i++){const a=1.62+i/8*3.04,s=Math.sin(a),k=Math.cos(a),e=L+.05*(i%2),q=v=>lerp(.36,e,v),j=(v,n)=>w*Math.sin(n*2.4+i*1.7)*v;lk(H,m,[[s*.1,.45,k*.1],[s*.235,.36,k*.235],[s*.25+j(.6,1),q(.33),k*.25],[s*(.255+w*.4)+j(1,2),q(.66),k*(.235+w*.2)-.02],[s*.27+j(1,3),e,k*.2-.05]],.082*(1+w*1.6),{k:.6,tip:o.blunt?.55:.1,h:.45,n:o.wave?14:12})}
  if(o.part!==undefined){for(const s of[-1,1])for(const[a,ty,r]of[[.42,.285,.085],[.78,.2,.085],[1.1,.1,.08]])drop(H,m,s*a,ty,r,{sw:s*.34,k:.6,h:.4,R:.236})}
  else if(o.blunt||o.bangs)for(let i=0;i<9;i++){const a=(i/8-.5)*1.8;drop(H,m,a,.27-.02*Math.abs(a),.068,{sw:a*.08,k:.8})}
  else for(const[a,ty,r,sw]of[[-.95,.2,.066,-.06],[-.66,.255,.062,-.05],[-.4,.275,.06,-.04],[-.14,.285,.058,-.03],[.12,.285,.058,.03],[.38,.275,.06,.04],[.64,.255,.062,.05],[.93,.2,.066,.06]])drop(H,m,a,ty,r,{sw,k:.55});
  for(const s of[-1,1])lk(H,m,[[s*.19,.43,.1],[s*.24,.25,.1],[s*.245,lerp(.25,L,.45),.12],[s*(.2+w),L+.14,.16]],.064*(1+w),{k:.5,tip:o.blunt?.5:.06,h:.6,n:12})};
const bunH=(H,c,o={})=>{const m=stripe(c,3);cut(H,m,.34,{back:.1,side:.2});if(o.low){mesh(new T.IcosahedronGeometry(.12,1),m,0,.2,-.26,H)}else mesh(new T.IcosahedronGeometry(.13,1),m,0,.56,-.1,H);for(const[a,ty,sw]of[[-1,.2,-.12],[-.72,.27,-.2],[-.42,.31,-.25],[-.1,.335,-.3],[.3,.31,.2],[.62,.27,.18],[.95,.2,.12]])drop(H,m,a,ty,.07,{sw,k:.55});if(o.tail)for(const s of[-1,1])drop(H,m,s*1.16,.02,.045,{sw:s*.05,k:.4})};
// tóc nam ngắn: mái tới my, hai bên trên tai, gáy gọn; d: mái hất sang bên, v: phồng đỉnh, n: lọn màu xen
const shortH=(H,c,o={})=>{const m=stripe(c,o.seed||2),n=o.n?stripe(o.n,5):m,y=o.my??.3,d=o.d??.2,R=rnd((o.seed||2)*7);m.flatShading=n.flatShading=false;cut(H,m,Math.min(.33,y+.02),{back:.13,side:.2});
  for(let i=0;i<9;i++){const a=(i/8-.5)*2.1;drop(H,i%2?n:m,a,y-.02*Math.abs(a)+(R()-.5)*.03,.082,{sw:d*(1-Math.abs(a)*.3),k:.6,h:.4,out:.012})}
  for(const s of[-1,1])for(const[a,t]of[[1.3,.2],[1.62,.175]])drop(H,m,s*a,t,.07,{sw:-s*.06,k:.65,h:.3,out:.008});
  for(let i=0;i<7;i++){const a=1.95+i/6*2.38;drop(H,i%3===1?n:m,a,.12+.03*(i%2),.085,{sw:.06*(i%2?1:-1),k:.6,h:.35,out:.012})}
  for(let i=0;i<(o.v??5);i++){const a=(i/4-.5)*2+d,q=.1+.03*(i%2);lk(H,i%2?n:m,[[0,.44,-.08],[Math.sin(a)*q,.515+(o.up||0)*.5,Math.cos(a)*q-.02],[Math.sin(a)*.2,.475+(o.up||0),Math.cos(a)*.2]],.085,{k:.5,tip:.08,h:.5})}};
const quiffH=(H,c,hl)=>{shortH(H,c,{my:.345,d:.1,v:0});const m=stripe(c,5),n=hl?stripe(hl,6):m;for(const[x,tx,ty,tz,r,q]of[[-.14,-.19,.56,.2,.085,0],[-.05,-.07,.61,.24,.095,1],[.05,.06,.63,.23,.095,0],[.14,.18,.58,.2,.085,1],[-.1,-.13,.57,.06,.09,0],[.09,.12,.59,.06,.09,0]])lk(H,q?n:m,[[x,.38,.14],[lerp(x,tx,.5),.5,.22],[tx,ty,tz]],r,{k:.3,tip:.05,h:.65})};
const capH=(H,c,o={})=>{const m=stripe(c,7);m.flatShading=false;cut(H,m,o.y??.315,{back:o.back??.12,side:o.side??.19});if(o.salt){const n=stripe(o.salt,9);for(let i=0;i<16;i++){const a=i/16*TAU;lk(H,i%3?n:m,[[Math.sin(a)*.05,.475,Math.cos(a)*.05],[Math.sin(a)*.17,.455,Math.cos(a)*.17],[Math.sin(a)*.235,.36,Math.cos(a)*.235]],.05,{k:.6,tip:.3,h:.25})}}};
const ballH=(H,c,o)=>{const m=stripe(c,4),R=rnd(7);cut(H,m,.3,{back:.05,side:.1});const N=o.n,g=new T.IcosahedronGeometry(1,1);for(let i=0;i<N;i++){const y=1-i/(N-1)*1.15,a=i*2.4,r=Math.sqrt(Math.max(0,1-y*y)),z=Math.cos(a)*r;if(y<.25&&z>.35)continue;const k=o.r*(.9+R()*.25),q=mesh(g,m,Math.sin(a)*r*o.R,.3+y*o.R*.86,z*o.R-.02,H);q.scale.setScalar(k);q.rotation.set(i,i*2,0)}};
export const HAIR={
  gai:['Tóc gai',spike],mai:['Tóc mái',(H,c)=>shag(H,c)],gon:['Ngắn gọn',(H,c)=>shortH(H,c)],vuot:['Vuốt ngược',(H,c,h)=>quiffH(H,c,h)],cua:['Húi cua',(H,c)=>capH(H,c)],dai:['Tóc dài',(H,c)=>longH(H,c)],xoan:['Dài xoăn',(H,c)=>longH(H,c,{wave:.035,len:-.34,part:0})],
  lo:['Ngang vai',(H,c)=>longH(H,c,{len:-.08,blunt:1,part:0})],bup:['Búp bê',(H,c)=>longH(H,c,{len:.0,blunt:1})],bui:['Tóc búi',(H,c)=>bunH(H,c)],qua:['Tóc xoăn',(H,c)=>ballH(H,c,{n:46,r:.075,R:.25})],xu:['Tóc xù',(H,c)=>ballH(H,c,{n:70,r:.1,R:.34})]};
const natural={swept:'gai',spiky:(H,c)=>shortH(H,c,{my:.315,d:.12,up:.05,seed:3}),long:'dai',jag:(H,c)=>{shortH(H,c,{my:.325,d:.14,up:.06,v:7,seed:4});H.scale.x*=.95;H.scale.z*=.96},bun:'bui',wisp:(H,c)=>bunH(H,c,{low:1,tail:1}),girl:'bup',fringe:(H,c)=>shortH(H,c,{my:.275,d:.16,seed:6}),side:(H,c)=>shortH(H,c,{my:.34,d:.42,seed:5}),longb:(H,c)=>longH(H,c,{blunt:1,len:-.4}),lob:'lo',white:(H,c)=>shortH(H,c,{my:.35,d:.4,seed:8,n:'#bdb9b6'}),neat:'gon',buzz:(H,c,h,o)=>shortH(H,c,{my:.345,d:.12,v:3,seed:9,n:o.salt&&'#9b989e'}),wavy:'xoan',quiff:'vuot',sweep:(H,c)=>shortH(H,c,{my:.295,d:.36,seed:10}),half:(H,c)=>longH(H,c,{part:0,len:-.36}),cut:(H,c)=>shortH(H,c,{my:.3,d:.02,v:3,seed:11}),curly:'qua',afro:'xu'};
const hairCol=c=>c.hc||(c.hair==='white'?'#d9d6d2':'#1f1a1e');
// ---------- Áo quần in lên thân, lấy màu và hoạ tiết riêng của từng người ----------
const dotF=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x*S,y*S,r,0,TAU);g.fill()},flower=(g,x,y,k,c,d='#ffd23f',n=5)=>{g.fillStyle=c;for(let i=0;i<n;i++){const a=i/n*TAU;g.beginPath();g.arc(x*S+Math.cos(a)*k*.6,y*S+Math.sin(a)*k*.6,k*.46,0,TAU);g.fill()}g.fillStyle=d;g.beginPath();g.arc(x*S,y*S,k*.28,0,TAU);g.fill()};
const scat=(n,seed,f)=>{const R=rnd(seed);for(let i=0;i<n;i++)f(((i*.618)%1)*.9+.05,(i+.5)/n,R,i)};
function wear(c,sk,m){
  const t=c.top,dk=sh(t,-.25),lt=sh(t,.25),p=c.pat,fem=m.fem,gown=c.bot==='gown',dress=c.bot==='dress',tut=c.bot==='tutu',aod=c.bot==='aodai',wide=c.bot==='wide',shorts=c.bot==='shorts',gi=p==='gi',body=gi||p==='vest'?c.vc:t;
  const all={flowers:g=>f=>scat(22,f*7+3,(x,y,R,i)=>flower(g,x,y,15,i%2?'#7d8fd0':'#c79bc9')),leaves:g=>f=>scat(20,f*5+2,(x,y,R,i)=>{g.fillStyle=i%2?'#6f86d6':'#e6ecff';g.beginPath();g.ellipse(x*S,y*S,26,10,i*1.3,0,TAU);g.fill()}),smoke:g=>f=>scat(7,f+4,(x,y)=>dotF(g,x,y,26,'#d9dbe0')),army:g=>f=>scat(16,f*3+1,(x,y,R,i)=>{g.fillStyle=['#3a4425','#8a8a55','#2a2f1c'][i%3];g.beginPath();g.ellipse(x*S,y*S,52+R()*34,26+R()*18,i,0,TAU);g.fill()}),
    crochet:g=>()=>{g.fillStyle=dk+'99';for(let y=8;y<S;y+=26)for(let x=8;x<S;x+=34)g.fillRect(x+(y/26&1)*17,y,15,12)},knit:g=>()=>{g.fillStyle=dk+'66';for(let x=6;x<S;x+=22)g.fillRect(x,0,7,S)},drape:g=>f=>{for(let i=0;i<5;i++){g.strokeStyle=i%2?dk:lt+'aa';g.lineWidth=i%2?9:15;g.beginPath();g.moveTo(0,S*(.12+i*.14));g.quadraticCurveTo(S*.5,S*(.3+i*.15),S,S*(.02+i*.12));g.stroke()}scat(10,f+2,(x,y)=>dotF(g,x,y*.7,5,'#ffe9b0'))},
    aodai:g=>f=>{if(!(f&1)){flower(g,.3,.3,44,'#ffc62e','#fff');flower(g,.68,.52,52,'#ffc62e','#fff');flower(g,.34,.78,40,'#ffc62e','#fff')}}}[p];
  const belt=(g,f,col,a,b,k)=>{row(g,col,a,b);row(g,sh(col,-.3),b-.02,b);if(k&&f===0){g.fillStyle=k;g.fillRect(S*.43,S*a-4,S*.14,S*(b-a)+6)}};
  const front={
    gi(g){poly(g,t,[.33,0],[.67,0],[.52,.7],[.48,.7]);const y=c.band||sh(c.vc,-.35);poly(g,y,[.25,0],[.34,0],[.53,.72],[.45,.72]);poly(g,y,[.66,0],[.75,0],[.57,.72],[.5,.72])},
    vest(g){poly(g,t,[.34,0],[.66,0],[.7,1],[.3,1]);g.strokeStyle=sh(c.vc,-.35);g.lineWidth=10;for(const s of[-1,1]){g.beginPath();g.moveTo(S*(.5+s*.16),0);g.lineTo(S*(.5+s*.2),S);g.stroke()}dotF(g,.3,.62,8,sh(c.vc,-.35));dotF(g,.3,.8,8,sh(c.vc,-.35))},
    bodice(g){poly(g,'#fff1f1',[.22,0],[.78,0],[.56,.62],[.44,.62]);g.strokeStyle='#e2a64a';g.lineWidth=10;for(const s of[-1,1]){g.beginPath();g.moveTo(S*(.5+s*.28),0);g.lineTo(S*(.5+s*.06),S*.62);g.stroke()}for(const y of[.2,.34,.48])dotF(g,.5,y,9,'#f48fb1')},
    denim(g){g.strokeStyle='#dfe6ff';g.lineWidth=5;g.setLineDash([16,10]);for(const x of[.46,.54]){g.beginPath();g.moveTo(S*x,S*.2);g.lineTo(S*x,S);g.stroke()}for(const x of[.14,.66])g.strokeRect(S*x,S*.34,S*.2,S*.2);g.setLineDash([]);for(const y of[.3,.5,.68])dotF(g,.5,y,11,'#ffd45e');poly(g,sk,[.38,0],[.62,0],[.5,.2]);poly(g,lt,[.28,0],[.38,0],[.5,.2],[.36,.18]);poly(g,lt,[.72,0],[.62,0],[.5,.2],[.64,.18])},
    office(g){g.fillStyle=dk;g.fillRect(S*.485,0,S*.03,S*.86);for(const y of[.2,.34,.48,.62,.76])dotF(g,.5,y,9,'#fff');g.fillStyle=sh(t,-.12);g.fillRect(S*.64,S*.27,S*.18,S*.17);for(const[x,q]of[[.69,'#e8344a'],[.74,'#2a2430']]){g.fillStyle=q;g.fillRect(S*x,S*.19,10,S*.12)}},
    collar(g){poly(g,'#fff',[.2,0],[.8,0],[.74,.13],[.5,.2],[.26,.13]);for(const y of[.3,.42,.54])dotF(g,.5,y,12,'#fff')},
    bigflower(g){g.fillStyle='#fff';for(let i=0;i<8;i++){g.save();g.translate(S*.5,S*.42);g.rotate(i/8*TAU);g.beginPath();g.ellipse(0,-62,26,48,0,0,TAU);g.fill();g.restore()}dotF(g,.5,.42,34,'#ffd23f')},
    ballet(g){poly(g,'#ffe23f',...Array.from({length:10},(_,i)=>{const a=i/10*TAU-Math.PI/2,r=i%2?.065:.15;return[.5+Math.cos(a)*r,.42+Math.sin(a)*r]}));poly(g,sk,[.3,0],[.7,0],[.5,.12])},
    jersey(g){poly(g,'#ffd23f',[.6,.3],[.74,.3],[.74,.4],[.67,.48],[.6,.4]);g.strokeStyle='#fff';g.lineWidth=14;g.beginPath();g.moveTo(S*.25,S*.74);g.quadraticCurveTo(S*.5,S*.86,S*.75,S*.66);g.stroke()},
    archer(g){poly(g,dk,[0,0],[.34,0],[.5,1],[0,1]);g.strokeStyle='#ffd23f';g.lineWidth=10;g.beginPath();g.moveTo(S*.34,0);g.lineTo(S*.5,S);g.stroke()},
    smoke(g){g.fillStyle='#33313a';g.fillRect(S*.6,S*.3,S*.18,S*.18)},
    crochet(g){g.fillStyle=lt;g.fillRect(S*.44,0,S*.12,S);for(const y of[.2,.4,.6,.8])dotF(g,.5,y,10,'#6b5138')},
    hero(g){dotF(g,.5,.4,86,'#ffd23f');bolt(g,'#e8262f',.4,.24,.75)},royal(g){for(const y of[.16,.32,.48,.64]){g.fillStyle='#ffd45e';g.fillRect(S*.3,S*y,S*.4,12);for(const x of[.28,.72])dotF(g,x,y+.01,14,'#fff1c2')}},
    space(g){g.fillStyle='#2f6fe0';g.fillRect(S*.27,S*.28,S*.46,S*.3);for(const[x,q]of[[.37,'#ff4b3e'],[.5,'#ffd23f'],[.63,'#5fe07a']])dotF(g,x,.37,18,q);g.fillStyle='#bfe3ff';g.fillRect(S*.33,S*.48,S*.34,14)}}[p];
  const num=(g,y,k)=>{g.save();g.fillStyle=c.nc||'#fff';g.font=`900 ${k}px "Be Vietnam Pro",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(c.num,S*.5,S*y);g.restore()};
  const torso=P1(body,(g,f)=>{all&&all(g)(f);if(p==='bball'){g.fillStyle=c.nc&&'#ff7a1f';if(f&1)g.fillRect(S*.3,0,S*.4,S)}if(f===0)front&&front(g);else if(f===2&&gi){if(c.id==='vosiset')bolt(g,c.band||'#f6c52e',.4,.1,1.3)}
    if(c.num){if(f===0)num(g,.5,190);if(f===2)num(g,.45,270)}
    if(f===0&&c.polo){poly(g,mul(c.polo,.9),[.46,.1],[.54,.1],[.54,.42],[.46,.42]);for(const y of[.2,.3,.39])dotF(g,.5,y,8,'#ffffffdd');poly(g,sk,[.42,0],[.58,0],[.5,.11]);poly(g,c.polo,[.22,0],[.42,0],[.5,.11],[.36,.17]);poly(g,c.polo,[.78,0],[.58,0],[.5,.11],[.64,.17]);g.strokeStyle=sh(c.polo,-.35);g.lineWidth=5;for(const s of[-1,1]){g.beginPath();g.moveTo(S*(.5+s*.28),0);g.lineTo(S*(.5+s*.14),S*.17);g.lineTo(S*.5,S*.11);g.stroke()}}
    else if(f!==0&&c.polo)row(g,c.polo,0,.07);
    else if(f===0&&!gi&&!c.mand&&!['denim','ballet','collar','royal','space','hero','office','vest','bodice'].includes(p)){const v=c.vneck||p==='drape';g.fillStyle=sh(body,-.28);if(v){poly(g,sh(body,-.3),[.28,0],[.72,0],[.5,.26]);poly(g,sk,[.32,0],[.68,0],[.5,.2])}else{g.beginPath();g.ellipse(S*.5,0,S*.215,S*(fem?.13:.105),0,0,TAU);g.fill();g.fillStyle=sk;g.beginPath();g.ellipse(S*.5,0,S*.175,S*(fem?.1:.075),0,0,TAU);g.fill()}}
    else if(f===0&&p==='vest')poly(g,sk,[.4,0],[.6,0],[.5,.09]);else if(f===0&&p==='office'){poly(g,sk,[.43,0],[.57,0],[.5,.06]);poly(g,lt,[.28,0],[.43,0],[.5,.07],[.37,.17]);poly(g,lt,[.72,0],[.57,0],[.5,.07],[.63,.17])}
    if(c.mand)row(g,'#ffc62e',0,.03);
    if(gi){belt(g,f,'#c9303a',.7,.84);if(f===0){poly(g,'#e2444e',[.55,.69],[.68,.69],[.68,.85],[.55,.85]);poly(g,'#c9303a',[.57,.85],[.62,.85],[.6,1],[.54,1]);poly(g,'#c9303a',[.62,.85],[.67,.85],[.71,1],[.65,1])}}
    else if(p==='office')belt(g,f,'#4a2f22',.87,1,'#f2b632');else if(p==='archer')belt(g,f,'#7a4a2a',.78,.9,'#ffd23f');else if(p==='army')belt(g,f,'#2a251f',.88,1,'#8a8a55');else if(p==='hero')belt(g,f,'#ffd23f',.86,.97);else if(p==='royal')belt(g,f,'#ffd45e',.88,.97);else if(p==='space')belt(g,f,'#ff8a3d',.88,.97);
    else if(p==='drape'||p==='bodice')belt(g,f,p==='drape'?'#f0dc9a':'#e9b84f',.68,.8,p==='drape'?'#fff':'#ff6f9f');else if(p==='ballet'||c.sash)belt(g,f,c.sash||'#ffd9e8',.7,.8);else if(['crew','knit','crochet'].includes(p))row(g,sh(t,-.16),.91,1)},2,p==='space'||c.silk?.9:.5);
  const lg=!!c.sleeve,sl=c.sleeve||(p==='vest'?c.vc:t),cuffC=gi?c.band||sh(sl,-.3):sh(sl,-.28);
  const arm=P1(sl,(g,f)=>{all&&p!=='aodai'&&p!=='smoke'&&all(g)(f+9);if(c.id==='vosiset'&&gi)bolt(g,c.band||'#f6c52e',.4,.16,1);if(p==='bball')row(g,sk,0,1);
    if(c.puff)row(g,sk,.2,1);else if(lg){row(g,p==='aodai'?'#ffc62e':p==='space'?'#ff8a3d':cuffC,.82,.86);row(g,p==='space'?'#f6f8fc':sk,.88,1)}else if(p!=='bball'){row(g,c.polo&&p!=='office'?mul(c.polo,.85):cuffC,.36,.4);row(g,sk,.4,1)}
    if(c.watch&&0)row(g,'#fff',.7,.76)},3,.45);
  const leg0=gown||dress||tut,tights=tut?'#ffeaf1':sk,pc=aod?c.bc:c.bc;
  const sole=sh(c.sc,-.45),foot=(g,f)=>{const q=c.shoe;if(q==='flip'){row(g,sk,.86,.95);row(g,sole,.95,1);if(!shorts)return;g.strokeStyle=c.sc;g.lineWidth=24;g.beginPath();g.moveTo(0,S*.95);g.lineTo(S*.5,S*.865);g.lineTo(S,S*.95);g.stroke()}
    else if(q==='ballet'){row(g,c.sc,.86,1);g.strokeStyle=c.sc;g.lineWidth=12;for(const y of[.5,.64,.78]){g.beginPath();g.moveTo(0,S*y);g.lineTo(S,S*(y+(f&1?-.1:.1)));g.stroke()}}
    else if(q==='croc'){row(g,c.sc,.84,1);row(g,sh(c.sc,-.18),.96,1);if(f===0)for(const x of[.3,.5,.7])dotF(g,x,.9,9,sh(c.sc,-.45))}
    else{row(g,c.sc,.82,1);row(g,new T.Color(c.sc).getHSL({}).l>.72?sh(c.sc,-.22):'#f3f1ee',.945,1);if(f===0){g.fillStyle='#ffffffcc';for(const y of[.845,.885])g.fillRect(S*.34,S*y,S*.32,9)}}};
  const legU=P1(leg0?tights:pc,(g,f)=>{if(!leg0&&p==='army')all(g)(f+5);if(shorts&&p==='bball'&&f&1){g.fillStyle='#17181f';g.fillRect(S*.4,0,S*.2,S)}if(shorts&&p==='jersey'&&f&1){g.fillStyle=t;g.fillRect(S*.42,0,S*.16,S)}},4,leg0?.1:.5);
  const legL=P1(leg0?tights:shorts?sk:pc,(g,f)=>{if(shorts){row(g,pc,0,.16);row(g,sh(pc,-.22),.13,.16);if(c.shoe==='shoe'){row(g,'#f6f6f8',.68,.84)}}else if((dress||p==='flowers')&&c.shoe!=='flip')row(g,'#ffffff',.7,.84);else if(!leg0&&p==='army')all(g)(f+3);foot(g,f)},5,leg0||shorts?.12:.5);
  return{torso,arm,legU,legL,wide}}
// món riêng của từng người, gắn lên thân gốc
function own(P,c,m){const H=P.H,b=P.body,z0=.138*m.d,tw=P.tw,M=P=>P;
  if(c.puff)for(const a of P.arms){const q=mesh(rbox(.33,.2,.33,.09),pl(c.puff),0,0,0,a);q.userData.up=1}
  if(c.pat==='gi'||c.bot==='wide'&&0);
  if(c.polo)mesh(tube([[-.13,.615,z0-.01],[-.17,.64,.03],[-.13,.635,-.12],[0,.63,-.15],[.13,.635,-.12],[.17,.64,.03],[.13,.615,z0-.01]],()=>.022,{n:24,m:8,h:1.3}),pl(c.polo),0,0,0,b);
  if(c.mand)mesh(new T.CylinderGeometry(.15,.17,.05,30),pl(c.top),0,.63,0,b);
  if(c.pearls)for(let i=0;i<15;i++){const a=(i/14-.5)*2.7;ball(.0165,'#fffaf2',Math.sin(a)*.165,.6-Math.cos(a)*.1+.02,z0+.012-.07*Math.pow(Math.abs(Math.sin(a)),5),b,1,1,1,.3)}
  if(c.pat==='denim'){mesh(tube([[-.13,.61,z0],[0,.47,z0+.012],[.13,.61,z0]],()=>.006,{n:16,m:6}),pl('#eef2f7',.3),0,0,0,b);ball(.018,'#eef2f7',0,.46,z0+.014,b,1,1,.6,.3)}
  if(c.sash){const w=bow(c.sash,.55);w.position.set(0,.16,z0+.03);b.add(w)}
  if(c.strap){const k=c.strapW?.03:.017,q=pl(c.strap);mesh(tube([[tw*.75,.625,0],[tw*.66,.6,z0+.01],[0,.32,z0+.018],[-tw*.9,.06,z0+.01],[-tw-.012,.02,0]],()=>k,{h:.35,n:26,m:8,up:[0,0,1]}),q,0,0,0,b);mesh(tube([[tw*.75,.625,0],[tw*.6,.58,-z0-.01],[-tw*.5,.18,-z0-.018],[-tw-.012,.02,0]],()=>k,{h:.35,n:20,m:8,up:[0,0,1]}),q,0,0,0,b);if(c.strapW){mesh(rbox(.2,.15,.08,.03),pl('#2a2831'),-tw*.55,.1,-z0-.06,b)}}
  if(c.quiver){const q=new T.Group();q.position.set(-.04,.36,-z0-.07);q.rotation.z=-.35;b.add(q);mesh(new T.CylinderGeometry(.06,.05,.4,16),pl('#8a5a36'),0,0,0,q);mesh(new T.CylinderGeometry(.064,.064,.04,16),gold(),0,.19,0,q);for(const[x,z,h]of[[-.025,.01,.3],[.025,-.01,.34],[.0,.025,.27]]){mesh(new T.CylinderGeometry(.006,.006,.2,6),gold(),x,h-.06,z,q);mesh(rbox(.01,.07,.05,.004),pl('#e8344a'),x,h+.02,z,q)}}
  if(c.watch){const a=P.arms[1];mesh(rbox(.31,.045,.305,.02),pl('#ffffff'),0,-.38,0,a);const d=mesh(new T.CylinderGeometry(.045,.045,.02,20),gold(),0,-.38,.155,a);d.rotation.x=1.57}
  if(c.bot==='dress'){const k=m.w,q=pleat(.16,-.2,.25*k+.02,.45*k,10,c.bc,{hem:c.sash?'#fff':'#dfe3f4'}),r=c.sash?pleat(.18,-.12,.255*k+.02,.46*k,10,sh(c.bc,-.08),{hem:sh(c.sash,.3)}):null;for(const o of[q,r])if(o){o.scale.z=.82*m.d;o.userData.skirt=1;b.add(o)}}
  if(c.bot==='tutu')for(let i=0;i<4;i++){const q=pleat(.14-i*.02,.08-i*.05,.23*m.w,.52-i*.05,22,i%2?sh(c.bc,-.06):'#ffdcea',{a:.03});q.userData.skirt=.5;b.add(q)}
  // trên đầu
  if(c.glass||c.shades||c.up){const up=c.up,gs=c.gs,co=c.shades?'#121016':{round:'#c98f86',gold:'#c9a04a',dark:'#1e1a22',sport:'#121015'}[gs]||'#dca67a',q=pl(co,.35),th=gs==='dark'||gs==='sport'||c.shades?.0115:.007,G=new T.Group(),y=up?0:.192,x=m.fem||m.kid?.0625:.0586;
    for(const s of[-1,1]){const pts=[],rw=.05,rh=gs==='round'?.05:gs==='sport'?.032:.038,e=gs==='round'?1:.62;for(let i=0;i<=20;i++){const a=i/20*TAU,cx=Math.cos(a),sy=Math.sin(a);pts.push([s*x+Math.sign(cx)*Math.pow(Math.abs(cx),e)*rw,y+Math.sign(sy)*Math.pow(Math.abs(sy),e)*rh,.212-Math.pow(Math.abs(s*x+cx*rw),2)*1.4])}mesh(tube(pts,()=>th,{n:30,m:6}),q,0,0,0,G);if(c.shades||up)mesh(new T.CircleGeometry(rw*.95,18),pl('#15131b',.15),s*x,y,.206,G).scale.y=rh/rw;
      mesh(tube([[s*(x+rw),y+.006,.198],[s*.178,y+.006,.13],[s*.212,y+.006,.02],[s*.208,y,-.05]],()=>th*.9,{n:12,m:6}),gs==='sport'?pl('#f2f2f4'):q,0,0,0,G)}
    mesh(rbox(.028,.011,.011,.004),q,0,y+.006,.213,G);if(up){G.position.set(0,.36,.03);G.rotation.x=-.42;G.scale.setScalar(1.12)}H.add(G)}
  if(c.ear)for(const s of[-1,1])ball(.019,'#ffcf5a',s*.2,.11,.05,H,1,1.3,1,.3);
  if(c.beard)for(let i=0;i<9;i++){const a=(i/8-.5)*2.2;ball(.05,c.beard,Math.sin(a)*.17,.02+.03*Math.abs(Math.sin(a)),Math.cos(a)*.17,H)}
  if(!P.hat){
    if(c.band)ITEM.bang[0]({H:bandG(H,c.band)});
    if(c.bow){const one=c.bow===1,w=bow(one?'#ffffff':c.bow,one?.95:1.05);if(one){w.position.set(0,.4,-.25);w.rotation.y=0;w.scale.multiplyScalar(1.15)}else{w.position.set(.12,.42,.03);w.rotation.set(-.05,.1,-.26)}H.add(w)}
    if(c.tiara){mesh(tube(Array.from({length:13},(_,i)=>{const a=(i/12-.5)*2.5;return[Math.sin(a)*.225,.375-.02*Math.abs(Math.sin(a)),Math.cos(a)*.215]}),()=>.012,{n:26,m:6}),gold(),0,0,0,H);for(const[a,h]of[[-.8,.05],[-.4,.075],[0,.12],[.4,.075],[.8,.05]]){mesh(new T.ConeGeometry(.03,h*1.6,4),gold(),Math.sin(a)*.222,.38+h*.6,Math.cos(a)*.212,H);ball(a?.013:.021,a?'#fff':'#ff5f95',Math.sin(a)*.235,.395,Math.cos(a)*.226,H,1,1,1,.2)}}
    if(c.star){const q=new T.Shape();for(let i=0;i<10;i++){const a=i/10*TAU+Math.PI/2,r=i%2?.032:.07;q[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}const o=mesh(new T.ExtrudeGeometry(q,{depth:.02,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:2}),pl('#ffe23f',.35),.17,.34,.15,H);o.rotation.set(-.2,.75,.2)}
    if(c.clip){const q=c.clip===1?'#7cc8ea':c.clip;for(const s of[-1,1])mesh(rbox(.09,.035,.03,.012),pl(q),s*.2,.3,.1,H).rotation.set(0,s*1.1,s*.3)}}
  if(c.armor)armor(P,c,m)}
const bandG=(H,c)=>{const g=new T.Group();H.add(g);g.userData.tint=c;return g};
function armor(P,c,m){const A=c.armor,mt=(c,e=1)=>{const q=new T.MeshStandardMaterial({color:c,roughness:.32,metalness:.55});q.userData.metal=1;return q},M1=mt(A.m),M2=mt(A.t),G=pl(A.g,.2),b=P.body,tw=P.tw,d=.138*m.d,sheet=(y,h,k,q)=>mesh(blk(h,()=>[tw+k,d+k],.014,14),q,0,y,0,b);
  sheet(.6,.38,.016,M1);sheet(.625,.05,.024,M2);sheet(.235,.06,.026,M2);if(A.lam)for(const y of[.5,.4,.31])sheet(y,.022,.022,M2);
  if(c.bot!=='gown'&&c.bot!=='aodai'&&c.bot!=='dress'&&c.bot!=='tutu')for(const s of[-1,0,1])mesh(rbox(tw*.6,.16,.03,.012),M1,s*tw*.64,.1,d+.022,b);
  const g=mesh(new T.OctahedronGeometry(.05),G,0,.46,d+.03,b);g.scale.set(1,1.35,.5);
  for(const a of P.arms){const s=Math.sign(a.position.x);mesh(rbox(.35,.13,.35,.05),M1,s*.02,.06,0,a).userData.up=1;mesh(rbox(.37,.045,.37,.02),M2,s*.02,-.015,0,a).userData.up=1;if(A.sp)for(const z of[-.1,0,.1]){const k=mesh(new T.ConeGeometry(.03,.12,6),M2,s*.08,.17,z,a);k.rotation.z=-s*.4;k.userData.up=1}for(const[y,h,k,q]of[[-.31,.13,.018,M1],[-.3,.03,.024,M2],[-.43,.03,.024,M2]])mesh(blk(h,()=>[.143+k,.14+k],.012,14),q,0,y,0,a).userData.lo=1}
  if(c.bot!=='gown'&&c.bot!=='aodai')for(const l of P.legs){const w=.138*(.3+.7*m.w);for(const[y,h,k,q]of[[-.37,.15,.018,M1],[-.36,.028,.024,M2],[-.5,.028,.024,M2]])mesh(blk(h,()=>[w+k,.138+k],.012,14),q,0,y,0,l).userData.lo=1}
  if(A.hn&&!P.hat){const hm=A.lam?mt('#ffd23f'):M2;for(const s of[-1,1])mesh(tube([[s*.06,.36,.2],[s*.13,.42,.24],[s*.19,.52,.24],[s*.17,.63,.22]],t=>.032*(1-.9*t),{n:14,m:8}),hm,0,0,0,P.H);ball(.03,A.g,0,.36,.222,P.H,1,1.3,.6,.2);mesh(lathe([[.21,.3],[.228,.3],[.228,.35],[.21,.35]],40),M2,0,0,0,P.H)}}
// ---------- Gộp: mọi mảnh vào một lưới có xương, ảnh in xếp chung một tấm, màu trơn dùng màu đỉnh ----------
const AW=1024,RH=256;
function bake(P,m,c){const B=bones(m),s=m.s;P.root.scale.setScalar(s);P.root.updateMatrixWorld(true);
  const list=[],rows=[],small=[],seen=new Map();let faceM=null;
  P.root.traverse(o=>{if(!o.isMesh||o.visible===false)return;let r=null,up=0,lo=0,skirt=0,rig=-1;for(let a=o;a;a=a.parent){if(a.userData.up)up=1;if(a.userData.lo)lo=1;if(a.userData.skirt)skirt=a.userData.skirt;if(a.userData.rig!==undefined)rig=a.userData.rig;if(a===P.H){r='H';break}const i=P.arms.indexOf(a),j=P.legs.indexOf(a);if(i>=0){r='A'+i;break}if(j>=0){r='L'+j;break}if(a===P.body){r='B';break}}
    const mt=o.material;if(mt.map&&mt.map===P.face){faceM=o;return}list.push({o,r,up,lo,skirt,rig,mt});const im=mt.map?.image;if(im&&!seen.has(im)){seen.set(im,null);(im.width>=1024?rows:small).push(im)}});
  // bảng ảnh: hàng đầu là ô trắng và ảnh nhỏ
  const per=AW/256,sm=Math.ceil((small.length+1)/per),n=rows.length+sm,AH=n<=2?512:n<=4?1024:2048,cv=document.createElement('canvas');cv.width=AW;cv.height=AH;const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,AW,AH);g.imageSmoothingQuality='high';
  small.forEach((im,i)=>{const k=i+1,x=k%per*256,y=(k/per|0)*RH;g.drawImage(im,x,y,256,RH);seen.set(im,[x+12,y+12,232,RH-24])});rows.forEach((im,i)=>{const y=(sm+i)*RH;g.drawImage(im,0,y,AW,RH);seen.set(im,[0,y+3,AW,RH-6])});
  const at=new T.CanvasTexture(cv);at.colorSpace=T.SRGBColorSpace;at.anisotropy=4;const white=[120/AW,1-120/AH];
  const sum=q=>q.reduce((a,x)=>a+x.g.attributes.position.count,0),v=new T.Vector3(),N=new T.Matrix3(),col=new T.Color(),grp={plain:[],metal:[]};
  const sk1=m.hip+.0*s,w=(a,b,x)=>sst(a,b,x),hx=m.hx,shY=m.sh;
  for(const q of list){let g=q.o.geometry;if(q.mt.flatShading&&g.index)g=g.toNonIndexed();else if(q.mt.flatShading)g=g.clone();else g=g.clone();if(q.mt.flatShading){g.computeVertexNormals()}if(!g.attributes.normal)g.computeVertexNormals();q.g=g;(q.mt.userData.metal?grp.metal:grp.plain).push(q)}
  const skel=new T.Skeleton(B),out=[];
  for(const k in grp){const L=grp[k];if(!L.length)continue;const V=sum(L),pos=new Float32Array(V*3),nor=new Float32Array(V*3),uv=new Float32Array(V*2),cr=new Uint8Array(V*3),si=new Uint8Array(V*4),sw=new Uint8Array(V*4);let I=0;for(const q of L)I+=q.g.index?q.g.index.count:q.g.attributes.position.count;const ix=V>65535?new Uint32Array(I):new Uint16Array(I);let p=0,e=0;
    for(const q of L){const a=q.g.attributes,M=q.o.matrixWorld,n=a.position.count,cell=q.mt.map&&seen.get(q.mt.map.image),flip=M.determinant()<0;N.getNormalMatrix(M);const r=q.r;let cy=0;if(r==='B'&&q.rig<0&&!q.skirt){}
      for(let i=0;i<n;i++){const j=p+i;v.fromBufferAttribute(a.position,i).applyMatrix4(M);const x=v.x,y=v.y;pos[j*3]=x;pos[j*3+1]=y;pos[j*3+2]=v.z;v.fromBufferAttribute(a.normal,i).applyMatrix3(N).normalize();nor[j*3]=v.x;nor[j*3+1]=v.y;nor[j*3+2]=v.z;
        if(cell&&a.uv){const U=cl(a.uv.getX(i),0,1),W=cl(a.uv.getY(i),0,1);uv[j*2]=(cell[0]+U*cell[2])/AW;uv[j*2+1]=1-(cell[1]+(1-W)*cell[3])/AH}else{uv[j*2]=white[0];uv[j*2+1]=white[1]}
        if(a.color&&q.mt.vertexColors)col.fromBufferAttribute(a.color,i);else col.copy(q.mt.color);cr[j*3]=Math.round(Math.pow(cl(col.r,0,1),1/2)*255);cr[j*3+1]=Math.round(Math.pow(cl(col.g,0,1),1/2)*255);cr[j*3+2]=Math.round(Math.pow(cl(col.b,0,1),1/2)*255);
        let b0=0,b1=0,t=0;
        if(q.rig>=0)b0=q.rig;else if(r==='H')b0=4;
        else if(r[0]==='A'){const k=r==='A1'?5:8,d=shY-y;b0=k;b1=k+1;t=q.up?0:q.lo?1:w(m.A-.085*s,m.A+.085*s,d);if(!q.up&&!q.lo&&d>m.A+m.F-.02*s){b0=k+1;b1=k+1;t=0}}
        else if(r[0]==='L'){const k=r==='L1'?11:14,d=m.hip-y;if(d>m.U+m.K-.05*s){b0=k+1;b1=k+2;t=w(m.U+m.K-.05*s,m.U+m.K+.02*s,d)}else if(d<.13*s){b0=0;b1=k;t=w(-.03*s,.13*s,d)}else{b0=k;b1=k+1;t=q.lo?1:w(m.U-.085*s,m.U+.085*s,d)}}
        else if(q.skirt){const d=(m.hip+.16*s-y)/(.36*s);b0=0;b1=x>0?11:14;t=cl(d,0,1)*.62*q.skirt*Math.min(1,Math.abs(x)/(.05*s))}
        else{const d=(y-m.hip)/s;if(d<.27){b0=0;b1=1;t=w(.03,.27,d)}else{b0=1;b1=2;t=w(.27,.48,d)}}
        si[j*4]=b0;si[j*4+1]=b1;const T1=Math.round(t*255);sw[j*4]=255-T1;sw[j*4+1]=T1}
      const id=q.g.index;if(id)for(let i=0;i<id.count;i+=3){const A=id.getX(i),Bb=id.getX(i+1),Cc=id.getX(i+2);ix[e++]=p+A;ix[e++]=p+(flip?Cc:Bb);ix[e++]=p+(flip?Bb:Cc)}else for(let i=0;i<n;i+=3){ix[e++]=p+i;ix[e++]=p+i+(flip?2:1);ix[e++]=p+i+(flip?1:2)}p+=n}
    const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(pos,3));G.setAttribute('normal',new T.BufferAttribute(nor,3));G.setAttribute('uv',new T.BufferAttribute(uv,2));G.setAttribute('color',new T.BufferAttribute(cr,3,true));G.setAttribute('skinIndex',new T.BufferAttribute(si,4));G.setAttribute('skinWeight',new T.BufferAttribute(sw,4,true));G.setIndex(new T.BufferAttribute(ix,1));
    const mt=new T.MeshStandardMaterial({map:k==='plain'?at:null,vertexColors:true,side:T.DoubleSide,roughness:k==='plain'?.72:.34,metalness:k==='plain'?0:.55,envMapIntensity:k==='plain'?.6:1.5});
    // màu đỉnh lưu dạng căn bậc hai cho đủ nét ở vùng tối
    mt.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <color_vertex>','vColor=color*color;')};mt.customProgramCacheKey=()=>'khoi';
    out.push(new T.SkinnedMesh(G,mt))}
  // mặt: cứng theo xương đầu
  const fg=faceM.geometry.clone();fg.applyMatrix4(faceM.matrixWorld);fg.translate(0,-m.hy,0);
  P.root.traverse(o=>{if(o.isMesh){o.geometry.dispose();const q=o.material;q.map?.dispose();q.dispose()}});list.forEach(q=>q.g.dispose());
  return{B,skel,out,fg,at}}
// ---------- Ghép ----------
const RIG={kiemvang:0,kiemeo:0,bong:2,rong:2,cu:2,kiemlung:2,ruou:2},DEF={};
export function buildPerson(c){
  const m=measure(c),F=FACE[c.id],sk=F.sk,D=c.do||{},O=D.o&&CLOTH[D.o],song=c.pat==='smoke'&&!O,q=O?{...c,bot:0,puff:0,polo:0,mand:0,strap:0,quiver:0,sash:0,pearls:0,pat:D.o,cape:0}:{...c};if(D.x?.includes('kinh'))q.glass=0;
  const it=[D.m,...(D.x||[])].filter(k=>ITEM[k]),hat=D.m&&ITEM[D.m]?.[3]==='Mũ';
  const C=O?O(sk):song?CLOTH.song(sk):c.sash&&c.pat==='collar'?{...CLOTH.hong(sk),extra:null,...hongOf(c,sk)}:wear(c,sk,m);
  const P0=base({sk,C:{...C,extra:null},k:{w:m.w,d:m.d}});P0.hat=hat;P0.items=it;P0.H.scale.setScalar(m.hs);if(c.id==='nhocsong')P0.H.scale.set(m.hs*.98,m.hs*1.15,m.hs); // đầu Nhóc Sóng cao hơn cho khỏi xẹp
  P0.legs.forEach(l=>l.rotation.set(0,0,0));P0.arms.forEach(a=>a.rotation.set(0,0,0));
  C.extra&&C.extra(P0);P0.H.traverse(o=>{if(o.isMesh&&!P0.face)P0.face=o.material.map});
  if(O)for(const o of P0.body.children)if(o.isMesh&&o.geometry.type==='BufferGeometry'&&(D.o==='hong'||D.o==='aodai')&&![...P0.arms,...P0.legs].includes(o)&&o!==P0.body.children[0])o.userData.skirt=1;
  const hk=D.h||c.hair,hf=HAIR[hk]?.[1]||(typeof natural[hk]==='function'?natural[hk]:HAIR[natural[hk]||'gon'][1]),hc=D.c||hairCol(c);hf(P0.hair,hc,!D.c&&c.hl||0,c);if(hk==='buzz')P0.hair.scale.multiplyScalar(.95);
  if(c.grey&&!D.c){const g=stripe('#8d878a',3);for(const s of[-1,1])for(const a of[1.2,1.5])drop(P0.hair,g,s*a,.1,.07,{k:.6})}
  own(P0,q,m);P0.H.traverse(o=>{if(o.userData.tint)o.traverse(a=>a.isMesh&&a.material.color.set(o.userData.tint))});
  for(const k of it){const n=new Set(P0.body.children);ITEM[k][0](P0);if(RIG[k]!==undefined)for(const o of P0.body.children)if(!n.has(o))o.userData.rig=RIG[k];if(k==='kiemtay'||k==='keo'||k==='sach')for(const a of P0.arms)for(const o of a.children)if(!o.isMesh)o.userData.rig=a===P0.arms[0]?10:7}
  if(hat&&!['no','notrang','bang','khan'].includes(D.m))under(P0.hair);
  const cape=q.cape&&c.cape,{B,skel,out,fg,at}=bake(P0,m,c),root=new T.Group(),fig=new T.Group();root.add(fig);fig.add(B[0]);root.updateMatrixWorld(true);skel.calculateInverses();
  const mats=[];for(const o of out){o.bind(skel,new T.Matrix4());o.frustumCulled=false;o.castShadow=o.receiveShadow=true;fig.add(o);mats.push(o.material)}
  const faces={},mood=(k,b)=>faces[k+(b||'')]??=tex(paint(c,F,m,k,b)),fm=new T.MeshStandardMaterial({map:mood('calm'),roughness:.66,envMapIntensity:.5});mats.push(fm);const fo=new T.Mesh(fg,fm);fo.castShadow=fo.receiveShadow=true;B[4].add(fo);
  const P={c,m,B,root,fig,hd:fo,mats,zb:.138*m.d*m.s,mood:'',blk:1};
  const gown=!O&&(c.bot==='gown'||c.bot==='aodai'),s=m.s;
  if(gown){const aod=c.bot==='aodai',g=new Mesh(),n=LOD.q<1?[12,40]:[18,56],y0=m.hip+.2*s;g.grid(...n,(i,j)=>[0,0,0,j,1-i],0,1);const gg=g.build();if(aod){const ix=[...gg.index.array],kp=[],w=n[1]+1;for(let i=0;i<ix.length;i+=3){const t=[ix[i],ix[i+1],ix[i+2]],a=((Math.min(...t.map(v=>v%w))+.5)/n[1]*2-1)*Math.PI,row=Math.min(...t)/w|0;if(row<3||Math.abs(Math.sin(a))<.93)kp.push(...t)}gg.setIndex(kp)}
    const mt=new T.MeshStandardMaterial({map:gownTex(c),side:T.DoubleSide,roughness:.8,envMapIntensity:.6});mats.push(mt);const o=new T.Mesh(gg,mt);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;B[0].add(o);P.gown={o,n,q:(n[0]+1)*(n[1]+1),y0:y0-m.hip,wx:(m.tw*1.2)*s,zf:.138*m.d*1.38*s,zb:.138*m.d*1.38*s}}
  if(cape){const M=new Mesh(),n=new T.Group(),h=(m.sh-m.hip)+m.U*1.5,w0=(m.tw+.06)*s;n.position.set(0,m.sh-m.ch+.07*s,-P.zb-.012*s);M.grid(10,18,(i,j)=>{const u=j*2-1;return[u*w0*(1+i*.5),-i*h,-.07*s*i-.1*s*i*i+Math.sin(u*9+1)*.018*s*i,j,i]});const mt=new T.MeshStandardMaterial({color:c.cape,roughness:.75,side:T.DoubleSide});mats.push(mt);const o=new T.Mesh(M.build(),mt);o.castShadow=o.receiveShadow=true;n.add(o);B[2].add(n);P.cape=n}
  P.setMood=k=>{if(P.mood===k)return;P.mood=k;fm.map=mood(k)};P.blink=on=>{const k=P.mood||'calm';fm.map=mood(k,on&&(k==='calm'||k==='angry')?'b':'')};
  P.dispose=()=>{root.traverse(o=>o.geometry&&o.geometry.dispose());for(const k in faces)faces[k].dispose();at.dispose();for(const k of mats){k.map?.dispose();k.dispose()}skel.dispose()};
  P.pose=(ps,o)=>{posePerson(P,ps,o);
    // thân hộp vặn nhiều trông như khăn vắt, nên vai và hông cùng xoay
    B[1].rotation.y*=.55;B[2].rotation.y*=.55};
  P.setMood('calm');return P}
const hongOf=(c,sk)=>{const p=c.top,d=sh(c.sash,-.08);return{torso:P1(p,(g,f)=>{if(f===0){poly(g,'#fff',[.2,0],[.8,0],[.74,.13],[.5,.2],[.26,.13]);for(const y of[.3,.42,.54])dotF(g,.5,y,12,'#fff')}row(g,d,.68,.8)},2,.45),arm:P1(sk,null,3,.1),legL:P1('#ffffff',g=>{row(g,sk,0,.16);row(g,c.sash,.2,.24);shoe(g,c.sc,.8,'#fff')},5,.15)}};
// gộp các mảnh màu trơn nằm cùng một khớp thành một lưới
function fuse(G,mt){G.updateMatrixWorld(true);const inv=G.matrixWorld.clone().invert(),P=[],N=[],C=[],v=new T.Vector3(),n3=new T.Matrix3(),M=new T.Matrix4(),go=o=>{for(const q of[...o.children]){if(q.userData.joint)continue;if(q.isMesh){M.copy(inv).multiply(q.matrixWorld);n3.getNormalMatrix(M);const g=q.geometry.index?q.geometry.toNonIndexed():q.geometry,f=M.determinant()<0,c=q.material.color,k=g.attributes.position.count;for(let i=0;i<k;i++){const j=f?i-i%3+[0,2,1][i%3]:i;v.fromBufferAttribute(g.attributes.position,j).applyMatrix4(M);P.push(v.x,v.y,v.z);v.fromBufferAttribute(g.attributes.normal,j).applyMatrix3(n3).normalize();N.push(v.x,v.y,v.z);C.push(c.r,c.g,c.b)}}go(q)}};go(G);
  for(const q of[...G.children])if(!q.userData.joint&&!q.userData.keep)G.remove(q);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));const o=new T.Mesh(g,mt);o.castShadow=o.receiveShadow=true;G.add(o);return o}
// ---------- Cú cú bằng khối, cùng khớp và cách cử động với bản cũ ----------
function buildBird(c){const root=new T.Group(),fig=new T.Group();root.add(fig);fig.scale.setScalar(.88);const mt=new T.MeshStandardMaterial({vertexColors:true,roughness:.75,envMapIntensity:.6,side:T.DoubleSide}),mats=[mt],J=(p,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);g.userData.joint=1;p.add(g);return g},bx=(w,h,d,r,co,x,y,z,p)=>mesh(rbox(w,h,d,r),pl(co),x,y,z,p);
  const br=c.top,dk=mul(br,.72),cr='#f7e6c4',or='#ff9d1f',hip=J(fig,0,0,0),bod=J(hip,0,0,0),hd=J(bod,0,.66,0);
  bx(.5,.6,.4,.1,br,0,.34,0,bod);bx(.34,.4,.04,.02,cr,0,.3,.19,bod);for(let r=0;r<3;r++)for(let i=0;i<3-(r&1);i++)bx(.055,.035,.02,.01,'#c98f4a',(i-(2-(r&1))/2)*.1,.42-r*.11,.212,bod);
  for(const x of[-.1,0,.1])bx(.1,.3,.05,.02,x?dk:cr,x,.1,-.22,bod).rotation.x=.6;
  const sc=c.scarf||'#d8263c';bx(.46,.11,.4,.05,sc,0,.635,0,bod);bx(.12,.26,.06,.025,sc,.13,.5,.21,bod).rotation.z=.12;
  bx(.58,.44,.46,.12,br,0,.24,0,hd);for(const s of[-1,1]){const e=mesh(new T.ConeGeometry(.085,.2,4),pl(dk),s*.2,.5,0,hd);e.rotation.z=-s*.3;const d=mesh(new T.CylinderGeometry(.135,.135,.03,32),pl(cr),s*.13,.25,.225,hd);d.rotation.x=Math.PI/2;bx(.17,.035,.03,.012,dk,s*.13,.4,.245,hd).rotation.z=s*.28}
  const bk=mesh(new T.ConeGeometry(.045,.1,4),pl(or),0,.15,.265,hd);bk.rotation.x=2.3;
  const em=pl('#ffc21f',.3),ik=pl('#17101a',.25),wh=pl('#ffffff',.3);mats.push(em,ik,wh);const eyes=[],shut=[];for(const s of[-1,1]){const g=new T.Group();g.userData.keep=g.userData.joint=1;g.position.set(s*.125,.25,.243);hd.add(g);for(const[r,m,z,x,y]of[[.1,em,0,0,0],[.06,ik,.008,0,0],[.018,wh,.016,-.02,.024]]){const e=mesh(new T.CylinderGeometry(r,r,.02,26),m,x,y,z,g);e.rotation.x=Math.PI/2;e.castShadow=false}eyes.push(g);const q=mesh(new T.TorusGeometry(.065,.014,6,18,Math.PI),ik,s*.125,.235,.25,hd);q.userData.keep=q.userData.joint=1;q.visible=false;shut.push(q)}
  if(c.armor){const A=c.armor;bx(.54,.34,.44,.08,A.m,0,.38,0,bod);bx(.55,.05,.45,.02,A.t,0,.22,0,bod);bx(.1,.12,.03,.01,A.g,0,.4,.23,bod)}
  let cape=null;if(c.cape){cape=J(bod,0,.62,-.2);const g=new T.PlaneGeometry(.62,.62,8,8);g.translate(0,-.31,0);{const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=-p.getY(i);p.setX(i,p.getX(i)*(.8+y*.6));p.setZ(i,-.16*y+Math.sin(p.getX(i)*20)*.02*y)}g.computeVertexNormals()}mesh(g,pl(c.cape),0,0,0,cape)}
  const wings=[],legs=[],tips={};for(const s of[1,-1]){const w=J(bod,s*.28,.56,0),e=J(w,0,-.24,0);bx(.1,.3,.28,.045,dk,0,-.11,0,w);bx(.11,.07,.29,.03,cr,0,-.24,0,w);bx(.09,.28,.24,.04,br,0,-.12,0,e);for(let i=-1;i<2;i++)bx(.07,.12,.07,.025,i?dk:cr,0,-.27,i*.08,e);wings.push([w,e]);const t=J(e,0,-.27,0);tips[s>0?7:10]=t;
    const l=J(hip,s*.12,.06,0),k=J(l,0,-.2,0),a=J(k,0,-.2,0);bx(.15,.2,.17,.05,br,0,-.07,0,l);bx(.06,.22,.06,.02,or,0,-.1,0,k);bx(.15,.05,.2,.02,or,0,-.02,.04,a);legs.push([l,k,a]);}
  root.updateMatrixWorld(true);for(const g of[bod,hd,cape,...wings.flat(),...legs.flat()])if(g)fuse(g,mt);
  const D=Math.PI/180,P={tips,bod,cape,c,m:{H:1.25,hs:1,s:.8,hy:1},root,fig,hd,mats,owl:1,mood:''},sh3=m=>m==='hurt'||m==='ko'||m==='win',show=k=>{eyes.forEach(e=>e.visible=!k);shut.forEach(e=>{e.visible=k;e.rotation.z=P.mood==='win'?0:Math.PI})};
  P.setMood=q=>{if(P.mood===q)return;P.mood=q;show(sh3(q))};P.blink=on=>show(on||sh3(P.mood));
  P.pose=(ps,o={})=>{const fl=(o.flap||0)*D;bod.rotation.set(ps.l*D,-.2,0,'YXZ');hd.rotation.set(-ps.l*D*.7,.2,o.tilt||0,'YXZ');[[ps.aF,1],[ps.aB,-1]].forEach(([a,s],i)=>{const[w,e]=wings[i],sp=o.flap!==undefined&&o.air?1:0,win=P.mood==='win'?1:0;w.rotation.set(-a[0]*D*(1-sp)*(1-win),0,s*(.1+(1.35+fl)*sp+2.2*win),'ZXY');e.rotation.set(-a[1]*D*.75*(1-sp)*(1-win),0,s*fl*.6)});
    const d=[ps.lF,ps.lB].map(a=>.2*Math.cos(a[0]*D)+.2*Math.cos((a[0]+a[1])*D)),low=Math.max(...d);[ps.lF,ps.lB].forEach((a,i)=>{const[l,k,f]=legs[i];l.rotation.x=-a[0]*D;k.rotation.x=-a[1]*D;f.rotation.x=(a[0]+a[1])*D*(d[i]>low-.05?1:.3)});hip.position.y=Math.max(low+.04-.06,.02)};
  P.dispose=()=>{root.traverse(o=>o.geometry&&o.geometry.dispose());mats.forEach(k=>k.dispose())};P.setMood('calm');return P}
export const build=c=>c.bird?buildBird(c):buildPerson(c);
