/* Giao bánh: chạy tự động trên mái nhà, nhảy, nhảy kép và trượt. Đơn vị dài tính theo thế giới cao 360. */
const LV=[
 {n:'Dễ',d:'Mái nhà thấp, ít vật cản',v:160,len:2300,mul:1,gap:[.3,.5],ob:.35,w:[2.2,3.2]},
 {n:'Vừa',d:'Khe rộng hơn, có dây phơi',v:200,len:3400,mul:1.6,gap:[.45,.75],ob:.65,w:[1.9,2.9]},
 {n:'Khó',d:'Cần nhảy kép nhiều lần',v:245,len:4800,mul:2.4,gap:[.55,.9],ob:.75,w:[1.9,2.8]},
 {n:'Siêu khó',d:'Cực nhanh, mái hẹp, có chim bay',v:345,len:8600,mul:4,gap:[.95,1.32],ob:1,w:[1.5,2.3],bird:.35,near:.9}];
const G=1700,J=600,AIR=2*J/G,between=(a,b)=>a+(b-a)*Math.random();
let R=null;
function runInit(lv){const L=LV[lv],P=[],O=[],C=[];let X=-200,y=250;P.push({x:X,w:L.v*2.2+200,y});X=L.v*2.2;
 while(X<L.len){const g=L.v*AIR*between(...L.gap),ny=clamp(y+between(-45,45),190,285);
  if(Math.random()<.6)for(let i=0;i<3;i++)C.push({x:X+g*(i+1)/4,y:Math.min(y,ny)-75-(i===1?16:0)});
  X+=g;y=ny;const w=L.v*between(...L.w);P.push({x:X,w,y});
  for(let a=X+L.v*(lv>2?.6:.65+lv*.1);a<X+w-L.v*(lv>2?.64:.5);a+=L.v*(L.near||1.05))if(L.bird&&Math.random()<L.bird)O.push({x:a,w:26,y:y-64,h:30,bird:1,g:y});else if(Math.random()<L.ob){const bar=lv>0&&Math.random()<.4;O.push(bar?{x:a,w:26,y:y-130,h:94,bar:1,g:y}:{x:a,w:28,y:y-32,h:32,k:rnd(2),g:y})}else if(Math.random()<.4)for(let i=0;i<2;i++)C.push({x:a+i*26,y:y-30});
  X+=w}
 P[P.length-1].w+=600;const goal=X-L.v*.2+120;P[P.length-1].goal=1;
 R={lv,v:L.v,P,O:O.filter(o=>o.x<goal-260),C,goal,x:0,y:250,vy:0,n:0,sl:0,hp:3,inv:0,got:0,end:0,t:0}}
function jump(){if(!R||R.end||R.n>1)return;R.vy=-(R.n?520:J);R.n++;R.sl=0;R.air=1;snd(R.n>1?620:480,.16,'triangle',.1,R.n>1?980:760)}
function slide(){if(!R||R.end)return;if(R.air)R.vy=Math.max(R.vy,620);R.sl=.62;snd(300,.2,'sawtooth',.03,160)}
function hurt(back){if(R.inv>0&&!back)return;R.hp--;R.inv=1.5;snd(200,.3,'square',.07,90);const s=(A.y1-62)/360;puff(R.px,62+(R.y-20)*s,'#ffd23f',10,160);
 if(back){const p=R.P.find(p=>p.x+p.w>R.x+60)||R.P[R.P.length-1];R.x=Math.max(R.x,p.x+24);R.y=p.y-90;R.vy=0;R.n=0;R.sl=0}
 if(R.hp<=0){R.hp=0;R.end=.01}}
function runBg(c){const t={dong:['#16376e','#7fb0d8'],xuan:['#7fcbec','#ffeccb'],ha:['#33b1ea','#d9f6f3'],thu:['#3a2160','#f09a6a']}[S.sea];sky(c,0,0,W,H,...t);disc(c,W*.8,H*.24,26,S.sea==='ha'?'#ffdc4a':'#fff4cf')}
function runFrame(dt,t){const r=R;if(!r)return go('path');const L=LV[r.lv],s=(A.y1+46-62)/360,Y=v=>62+v*s,vw=W/s,cam=r.x-vw*.26,X=v=>(v-cam)*s;r.px=X(r.x);
 // vật lý
 if(!r.end){r.t+=dt;r.inv-=dt;r.sl-=dt;const py=r.y,px=r.x;r.x+=r.v*dt;r.vy+=G*dt;r.y+=r.vy*dt;
  const p=r.P.find(p=>r.x+9>p.x&&r.x-9<p.x+p.w);r.air=1;
  if(p&&r.vy>=0&&py<=p.y+12&&r.y>=p.y){r.y=p.y;r.vy=0;r.n=0;r.air=0}
  else if(p&&r.y>p.y+12&&px+9<=p.x+r.v*.06)r.vy=Math.max(r.vy,200);
  if(r.air&&r.n===0&&r.vy>220)r.n=1;
  if(r.y>430)hurt(1);
  for(const o of r.O)if(o.bird&&o.x-r.x<700)o.x-=70*dt;
  const h=r.sl>0?24:50;for(const o of r.O)if(!o.hit&&r.x+8>o.x-o.w/2&&r.x-8<o.x+o.w/2&&r.y>o.y&&r.y-h<o.y+o.h){o.hit=1;hurt();break}
  for(const c of r.C)if(!c.t&&Math.abs(c.x-r.x)<20&&Math.abs(c.y-(r.y-26))<36){c.t=1;r.got++;snd(1050,.09,'triangle',.08,1500)}
  if(r.x>=r.goal-46&&!r.air){r.end=.01;r.win=1}
 }else{r.end+=dt;if(!r.win){r.vy+=G*dt*.5;r.y+=r.vy*dt*.2}if(r.end>(r.win?.7:1)){const q=R;R=null;return runEnd(q.win?q.hp:0,q.got,q.lv)}}
 // cảnh xa
 const far={dong:['#5f8fbd','#3f6c9c'],xuan:['#b9dca0','#8cc27c'],ha:['#8fdce0','#4fb9c8'],thu:['#8c4a78','#6a3566']}[S.sea];
 for(const[i,k,b,f]of[[0,.12,150,far[0]],[1,.3,210,far[1]]]){x.fillStyle=f;const q=120*s,o=(cam*k*s)%q;x.beginPath();x.moveTo(0,H);for(let a=-1;a*q-o<W+q;a++){const n=Math.floor(cam*k*s/q)+a,h=hash(n+i*40)*60*s;x.quadraticCurveTo(a*q-o-q*.25,Y(b)+12*s,a*q-o,Y(b)-h);x.quadraticCurveTo(a*q-o+q*.25,Y(b)-h-30*s,a*q-o+q*.5,Y(b)+6*s)}x.lineTo(W,H);x.fill()}
 // mái nhà
 const roof={dong:['#c23a50','#fffafa'],xuan:['#b6402a','#e0705a'],ha:['#e8783a','#ffc08a'],thu:['#8a3a22','#d98a3c']}[S.sea];
 for(const p of r.P){const a=X(p.x),w=p.w*s;if(a>W||a+w<0)continue;x.fillStyle='#f6e2c4';x.fillRect(a+8*s,Y(p.y+10),w-16*s,H);x.fillStyle='#e2c49a';x.fillRect(a+8*s,Y(p.y+18),w-16*s,7*s);
  for(let q=p.x+34;q<p.x+p.w-46;q+=64){if(X(q)>W||X(q+30)<0)continue;x.fillStyle='#8a5226';x.fillRect(X(q)-2*s,Y(p.y+40)-2*s,30*s,36*s);x.fillStyle=S.sea==='thu'||S.sea==='dong'?'#ffd778':'#a9dff0';x.fillRect(X(q),Y(p.y+40),26*s,32*s);x.fillStyle='#8a5226';x.fillRect(X(q+12),Y(p.y+40),2*s,32*s)}
  x.fillStyle=roof[0];x.beginPath();x.roundRect(a,Y(p.y),w,18*s,5*s);x.fill();x.fillStyle=roof[1];x.beginPath();x.roundRect(a,Y(p.y),w,6*s,3*s);x.fill()}
 // nhà khách
 {const g=X(r.goal);if(g<W+200){const gy=Y(r.P[r.P.length-1].y);x.fillStyle=sea().th[0];x.fillRect(g,gy-96*s,110*s,96*s);x.fillStyle=sea().th[2];x.beginPath();x.moveTo(g-14*s,gy-94*s);x.lineTo(g+55*s,gy-142*s);x.lineTo(g+124*s,gy-94*s);x.fill();x.fillStyle='#ffe2a0';x.beginPath();x.roundRect(g+14*s,gy-76*s,46*s,76*s,[20*s,20*s,0,0]);x.fill();
  const w=WHO[sell()?S.o.who:0];x.save();x.beginPath();x.roundRect(g+14*s,gy-76*s,46*s,76*s,[20*s,20*s,0,0]);x.clip();at(c=>person(c,w,2),g+37*s,gy-38*s,15*s);x.restore()}}
 for(const c of r.C)if(!c.t){const a=X(c.x);if(a>-20&&a<W+20){const q=calm?1:Math.abs(Math.cos(t/260+c.x));disc(x,a,Y(c.y),9*s*Math.max(.25,q),'#dd9311',9*s);disc(x,a,Y(c.y),6.5*s*Math.max(.2,q),'#ffd23f',6.5*s)}}
 for(const o of r.O){const a=X(o.x);if(a<-60||a>W+60)continue;if(o.bird){at(c=>{const f=Math.sin(t/70+o.g);c.fillStyle='#2b3a63';for(const q of[-1,1]){c.beginPath();c.moveTo(-4,0);c.quadraticCurveTo(4,-16*f*(q>0?1:.8),14,-13*f);c.quadraticCurveTo(10,-2,6,3);c.fill()}disc(c,0,0,13,'#4a6bb5',8);disc(c,-11,-4,7,'#4a6bb5');disc(c,-13,-5,1.7,'#fff');disc(c,-13.5,-5,.9,'#111');c.fillStyle='#ffb52e';c.beginPath();c.moveTo(-17,-5);c.lineTo(-25,-2);c.lineTo(-17,0);c.fill();c.fillStyle='#2b3a63';c.beginPath();c.moveTo(11,-2);c.lineTo(22,-6);c.lineTo(21,4);c.fill()},a,Y(o.y+15),s);continue}const l=a-o.w*s/2,w=o.w*s;if(o.bar){x.strokeStyle='#5b3a2a';x.lineWidth=3*s;x.beginPath();x.moveTo(a-34*s,Y(o.g));x.lineTo(a-34*s,Y(o.y+18));x.moveTo(a+34*s,Y(o.g));x.lineTo(a+34*s,Y(o.y+18));x.stroke();x.lineWidth=2*s;x.beginPath();x.moveTo(a-34*s,Y(o.y+24));x.lineTo(a+34*s,Y(o.y+24));x.stroke();
   for(const[q,f]of[[-28,'#3fa9e0'],[-8,'#ffd23f'],[12,'#ee3f6b']]){x.fillStyle=f;x.beginPath();x.roundRect(a+q*s,Y(o.y+22),17*s,(o.h-22)*s,3*s);x.fill()}}
  else if(o.k){x.fillStyle='#b5582c';x.beginPath();x.moveTo(l,Y(o.y+12));x.lineTo(l+w,Y(o.y+12));x.lineTo(l+w*.84,Y(o.g));x.lineTo(l+w*.16,Y(o.g));x.fill();disc(x,a,Y(o.y+8),12*s,'#3c9a4e',10*s);disc(x,a-4*s,Y(o.y+4),4*s,'#ffd23f');disc(x,a+5*s,Y(o.y+8),3.5*s,'#ff7bb0')}
  else{x.fillStyle='#8a5226';x.fillRect(l,Y(o.y),w,o.h*s);x.fillStyle='#c98b4d';x.fillRect(l+2*s,Y(o.y)+2*s,w-4*s,(o.h-4)*s);x.strokeStyle='#8a5226';x.lineWidth=3*s;x.beginPath();x.moveTo(l+3*s,Y(o.y+3));x.lineTo(l+w-3*s,Y(o.g-3));x.stroke()}}
 alive??=tex(S.cake);if(r.inv<=0||r.end||(t/90|0)%2)at(c=>avBody(c,S.me,r.win?0:r.t*r.v/95,r.sl>0?2:r.air?1:0,alive,t),r.px,Y(r.y),s);
 // tim và quãng đường
 const hp=poly(heartP(1)),hy=Math.min(108,Y(40));for(let i=0;i<3;i++)at(c=>{c.lineJoin='round';c.lineWidth=.3;c.strokeStyle='#fff';c.stroke(hp);c.fillStyle=i<r.hp?'#e01f3f':'#c9b7bb';c.fill(hp)},A.x-Math.min(W,560)/2+30+i*30,hy,11);
 const bx=A.x-Math.min(W,560)/2+124,bw=Math.min(W,560)-150;x.fillStyle='#fffc';x.beginPath();x.roundRect(bx,hy-6,bw,12,6);x.fill();x.fillStyle=sea().th[3];x.beginPath();x.roundRect(bx,hy-6,Math.max(12,bw*clamp(r.x/r.goal,0,1)),12,6);x.fill()}
