// Biến thể tuyệt chiêu và vũ khí dài. Dùng chung cho bản 2D và 3D, hai bản chỉ khác cách vẽ.
// Tuyệt chiêu có ba đoạn: tụ lực (f.t từ -CH tới 0), chiêu riêng của võ sĩ (f.t > 0), rồi màn bồi (f.et > 0).
// Mọi hình đều tính từ f.t, f.et, f.sv, f.ex nên hai máy đấu qua mạng thấy giống nhau.
const CH=26,ENAME=['Vòng Xoáy!','Mưa Sao!','Nhảy Dậm!','Cột Sáng!'];
const PALS=[['#ff4f7b','#ffd23f','#ffffff'],['#38c6ff','#a6ff7a','#ffffff'],['#b070ff','#ff8fd8','#fff3b0'],['#ff8a3d','#ffe36e','#ff4b3e'],['#36e0a8','#4aa8ff','#f4ff9a'],['#ff5ad0','#7f8cff','#8ffcff'],['#ffd23f','#5fd07a','#ff7ab0'],['#6f7bff','#38e0ff','#ffd0f0']];
const palIx=f=>(f.i+(f.sv||0)*3)%8,pal=f=>PALS[palIx(f)];
const THM={water:'water',feather:'feather',bag:'lotus',silk:'lotus',quake:'quake',rainbow:'star',vsign:'star',beam:'star',arrow:'star'},theme=f=>f.c.k==='katana'?'star':THM[f.c.prop]||f.c.prop||'star';
const clamp01=v=>Math.max(0,Math.min(1,v));
// ---------- Màn bồi: trả về true khi xong ----------
const near=(f,o,x,r,h)=>Math.abs(o.x-x)<r&&o.y<h;
const bump=(f,o,x,n)=>hit(f,o,{dmg:n,push:1.5,stun:20,dir:o.x>=f.x?1:-1,sp:1});
const fin=(f,o,x,n)=>hit(f,o,{dmg:n,push:8,kd:1,lift:9,dir:o.x>=x?1:-1,sp:1,fin:1});
const boom=(f,x,y)=>{const P=pal(f);sfx('big');if(!calm&&!quiet)G.shake=10;puff(x,y,12,P[0]);puff(x,y,10,P[1]);puff(x,y,6,'star')};
const ENC=[
 (f,o,e)=>{if(e===1)sfx('spec');if(e===20&&near(f,o,f.x,118,150))bump(f,o,f.x,2.5);if(e===28)f.ex=o.x;if(e===50){boom(f,f.ex,GY-80);if(near(f,o,f.ex,92,150))fin(f,o,f.ex,6)}return e>72},
 (f,o,e)=>{if(e===1)sfx('spec');if((e===26||e===38)&&near(f,o,f.ex,112,150))bump(f,o,f.ex,1.8);if(e>8&&e<54&&e%8===0)sfx('swing');if(e===66){boom(f,f.ex,GY-40);if(near(f,o,f.ex,92,150))fin(f,o,f.ex,6)}return e>84},
 (f,o,e)=>{if(e===1){f.vy=11.5;f.y=.1;f.vx=Math.sign(f.ex-f.x)*Math.min(5.5,Math.max(0,Math.abs(f.ex-f.x)-70)/34);sfx('jump')}
  if(e>8&&e<100&&f.y<=0){f.et=e=100;f.vx=0;boom(f,f.x,GY-10)}
  if(e<100&&f.y>0&&e>8){const s=Math.sign(f.ex-f.x);f.vx=s*Math.min(Math.abs(f.vx),5.5)}
  if(e>=100&&e<124&&!f.done&&Math.abs(o.x-f.x)<(e-100)*11+34&&o.y<42&&fin(f,o,f.x,8))f.done=1;return e>138},
 (f,o,e)=>{const s=f.face,D=Math.max(130,Math.min(430,Math.abs(f.ex-f.x)));if(e===1)sfx('spec');for(let i=0;i<5;i++)if(e===12+i*11){const x=f.x+s*(56+(D-56)*i/4);if(i<4){sfx('hit');puff(x,GY-10,4,pal(f)[1]);if(i&&near(f,o,x,48,150))bump(f,o,x,2)}else{boom(f,x,GY-70);if(near(f,o,x,84,170))fin(f,o,x,6.5)}}return e>84}];
// Chạy một nhịp của tuyệt chiêu
function special(f,o){
  if(f.et){f.t=900;f.et++;f.vx*=f.y>0?1:.6;return ENC[f.sv](f,o,f.et-1)}
  if(f.t<=0){f.vx*=.6;f.face=o.x>=f.x?1:-1;if(f.t===-CH+1||f.t===-9)sfx('swing');if(f.t===0&&!calm&&!quiet)G.shake=5;return false}
  if(f.y<=0&&!['dash','spin','rise','wheel','hoop','drill','roo'].includes(f.c.k))f.vx*=.6;
  if(SPECIAL[f.c.k](f,o,f.t)){f.et=1;f.done=0;f.ex=o.x;f.face=o.x>=f.x?1:-1;if(!G.ffa)pop(ENAME[f.sv],f.x,GY-282*f.c.h,pal(f)[1])}return false}
function startSp(f){f.sv=((f.sv??(f.i%4))+1)%4;set(f,'sp');f.t=-CH;f.et=0;f.inv=CH+(f.c.k==='rise'?16:0)}
// đạn của chiêu gốc cũng đổi đường bay theo biến thể
function twist(f,p){p.q=palIx(f);const free=!p.rain&&!p.ground&&!p.bn&&!p.flat;if(f.sv===1&&free)p.wv=1;if(f.sv===2){p.s*=1.4;p.r*=1.15;if(free)p.vx*=.88}if(f.sv===3&&free){p.vy-=3;p.g=.15}return p}
// ---------- Hình của tuyệt chiêu, đơn vị luật chơi, y tính từ sàn lên, z sâu vào trong là âm ----------
function spFx(f){if(f.st==='oc'){const L=[];springFx(f,(x,y,z,s,c)=>L.push({k:'dot',x,y,z,s,c}),(x,y,r,c,w,a)=>L.push({k:'ring',x,y,r,c,w,a}));return L}if(['an','dua','mua'].includes(f.st)){const L=[];giftFx(f,0,(n,x,y,z,s,r)=>L.push({k:'prop',n,x,y,z,s,r}));return L}if(f.st!=='sp')return null;const P=pal(f),L=[],e=f.et,t=f.t,h=f.c.h,X=f.x,Y=f.y,S=(x,y,z,s,c)=>L.push({k:'dot',x,y,z,s,c}),R=(x,y,r,c,w,a)=>L.push({k:'ring',x,y,r,c,w,a}),I=(n,x,y,z,s,r)=>L.push({k:'prop',n,x,y,z,s,r}),B=(x,w,H,c,a)=>L.push({k:'pillar',x,w,h:H,c,a}),th=theme(f);
  const burst=(x,y,q)=>{if(q<0||q>1)return;R(x,6,30+q*190,P[0],12*(1-q)+2,1-q);R(x,6,18+q*130,P[1],9*(1-q)+2,1-q);for(let i=0;i<16;i++){const a=i*.3927+.2,r=20+q*(120+i%3*34);S(x+Math.cos(a)*r,y+Math.sin(a)*r*.9-q*q*50,(i%4-1.5)*22*q,(1-q)*8+1.5,P[i%3])}};
  if(t<=0&&!e){const q=clamp01((t+CH)/CH);R(X,4,96*(1-q)+34,P[0],7,.9);R(X,4,58*(1-q)+22,P[1],5,.9);B(X,34+q*26,250*q,P[0],.22+.2*q);
    for(let i=0;i<14;i++){const a=i*.45+t*.24,r=(118-i*3)*(1-q)+26;S(X+Math.cos(a)*r,Y+14+((i*17+(t+CH)*5)%190)*h,Math.sin(a)*r,3.5+i%3,P[i%3])}return L}
  if(!e){for(let i=0;i<9;i++){const a=i*.698+t*.17,u=((i*23+t*3)%170);S(X+Math.cos(a)*42,Y+u*h,Math.sin(a)*42,3+i%3,P[i%3])}const q=t%24/24;R(X,4,30+q*60,P[f.sv%3],6*(1-q)+1,.8*(1-q));
    if(f.c.k==='mom')momFx(f,S,R,I);
    if(f.c.k==='candy')candyFx(f,S,R,I);
    if(f.c.k==='den')denFx(f,S,R);
    if(spitting(f))spitFx(f,S,R,I,L);
    if(f.c.k==='roo'&&t>24){for(let i=0;i<24;i++){const a=i*.9+t*.3,u=((i*17+t*7)%100)/100;S(X+f.face*(48+u*125)*h,Y+(75+Math.sin(a)*u*80)*h,Math.cos(a)*u*70,3+i%4,i%3?'#ffffff':'#cfe8ff')}for(let i=0;i<5;i++){const a=i*1.257+t*.16;I('snow',X+f.face*95*h+Math.cos(a)*85*h,Y+(80+Math.sin(a*2)*62)*h,Math.sin(a)*80,.5,a)}}return L}
  if(f.sv===0){ // vật quay quanh người rồi lao tới
    if(e<50){const u=clamp01((e-28)/22),r=lerp(24,100,Math.min(1,e/24))*(1-u*.8),cx=lerp(X,f.ex,u),cy=lerp(100*h,84,u)+Math.sin(u*Math.PI)*90;if(e>26)R(f.ex,4,70-(e*3%36),P[0],6,.9);
      for(let i=0;i<8;i++){const a=i*Math.PI/4+e*.24,x=cx+Math.cos(a)*r,z=Math.sin(a)*r*.75,y=cy+Math.sin(a*2)*16;I(th,x,y,z,.85,a);for(let j=1;j<4;j++){const b=a-j*.2;S(cx+Math.cos(b)*r,cy+Math.sin(b*2)*16,Math.sin(b)*r*.75,6-j*1.4,P[(i+j)%3])}}}
    burst(f.ex,84,(e-50)/22)}
  else if(f.sv===1){ // mưa rơi trong cột sáng
    if(e<68){R(f.ex,4,100-(e*2%40),P[0],6,.9);R(f.ex,4,60,P[1],4,.7);B(f.ex,150,430,P[0],.13);B(f.ex,64,430,P[1],.14)}
    for(let i=0;i<13;i++){const u=(e-6-i*3.6)/15;if(u<0||u>1.5)continue;const x=f.ex+[-96,40,-20,88,-62,10,64,-84,30,-44,100,-8,54][i],y=430*(1-u);if(u<=1){I(th,x,y+14,(i%3-1)*26,.9,e*.12+i);for(let j=1;j<4;j++)S(x,y+20+j*22,(i%3-1)*26,6-j*1.3,P[(i+j)%3])}else for(let j=0;j<3;j++)S(x+(j-1)*(u-1)*70,10+(u-1)*50,(i%3-1)*26,5*(1.5-u)*2,P[j])}
    const g=(e-50)/16;if(g>=0&&g<=1)I(th,f.ex,430*(1-g)+40,0,2.7,e*.08);burst(f.ex,50,(e-66)/18)}
  else if(f.sv===2){ // nhảy lên rồi dậm, vòng sóng lan hai phía
    if(e<100)for(let i=0;i<18;i++){const a=i*.7+e*.3;S(X+Math.cos(a)*(20+i*2.4),Math.max(4,Y-i*9+40),Math.sin(a)*(20+i*2.4),7-i*.3,P[i%3])}
    else{const q=e-100;for(let i=0;i<4;i++){const u=(q-i*5)/26;if(u>0&&u<1)R(X,5+i*3,u*290,P[i%3],15*(1-u)+2,1-u*u)}for(let i=0;i<18;i++){const s=i%2?1:-1,u=clamp01(q/30),x=X+s*(20+i*14)*Math.min(1,u*1.6);S(x,Math.sin(clamp01(u*1.4-i*.02)*Math.PI)*(70+i%4*24),(i%5-2)*18,8*(1-u)+.5,P[i%3])}if(q<22)for(const s of[-1,1])I(th,X+s*q*11,30+Math.sin(q/22*Math.PI)*60,0,1.3,q*.3*s)}}
  else{ // cột sáng bước dần tới đối thủ
    const D=Math.max(130,Math.min(430,Math.abs(f.ex-X)));for(let i=0;i<5;i++){const x=X+f.face*(56+(D-56)*i/4),u=(e-12-i*11)/24,big=i===4;if(u<0){if(u>-.5)R(x,4,big?64:40,P[i%3],4,.8);continue}if(u>1)continue;B(x,(big?96:52)*(1-u*u*.8),big?460:330,P[i%3],.62*(1-u));B(x,(big?44:22)*(1-u),big?460:330,'#ffffff',.7*(1-u));I(th,x,40+u*(big?230:170),0,big?2:1.1,u*5);for(let j=0;j<4;j++)S(x+Math.cos(j*1.6+u*4)*34,((j*60+u*260)%260),Math.sin(j*1.6+u*4)*34,6*(1-u)+1,P[(i+j)%3])}
    burst(X+f.face*D,90,(e-56)/24)}
  return L}
// ---------- Kangaroo bão tuyết ----------
// thế của kangaroo: l nghiêng thân, A và B là hai chân [đùi, cẳng, bàn], r góc lộn, arm nhịp tay đấm
function roo(f){if(f.st!=='sp'||f.c.k!=='roo'||!f.et&&f.t<=10)return null;const t=f.t,air=f.y>2,sw=Math.sin(tick*.35),q={l:8,A:[70,-112,90],B:[62,-104,90],r:0,arm:sw,ear:sw*4,air};if(f.et)return air?{...q,A:[40,-50,70],B:[14,-40,60],l:14}:q;
  if(!air&&t<25){const u=clamp01((t-13)/8);return{...q,l:8+u*20,A:[70+u*28,-112-u*34,90],B:[62+u*28,-104-u*34,90]}}
  if(f.ex===1){const k=Math.sin((t%6)/6*Math.PI)**.7,a=(t/6|0)%2,E=[lerp(118,97,k),lerp(-118,-5,k),lerp(95,172,k)],R=[112,-124,80];return{...q,l:-36,A:a?E:R,B:a?R:E,ear:-14}}
  if(f.ex===2&&t<98)return{...q,l:-52,A:[100,-4,176],B:[92,-4,170],ear:-20};
  return air?{...q,l:12,A:[36,-34,60],B:[8,-26,50],r:f.ex===2?-360*clamp01((t-98)/18):0}:q}
// bão tuyết phủ trắng sàn, tính theo tọa độ màn hình nên 2D và 3D dùng chung
const stormOf=f=>f.st!=='sp'||f.c.k!=='roo'?0:f.et?clamp01(1-f.et/45):clamp01((f.t-22)/22);
// phần 1 là màn trắng sau lưng võ sĩ, phần 2 là tuyết trước mặt; bản 3D vẽ một lượt lên trên cảnh
function snowStorm(g,w,h,part=0){let k=0,d=1;for(const f of G.f){const q=stormOf(f);if(q>k){k=q;d=f.face}}if(!k)return;g.save();g.fillStyle=`rgba(242,248,255,${([.36,.66,.1][part]*k).toFixed(3)})`;g.fillRect(0,0,w,h);if(!calm&&part!==1){g.fillStyle=`rgba(255,255,255,${(.95*k).toFixed(3)})`;g.beginPath();const n=Math.min(210,100+w/7)|0,z=Math.max(.8,Math.min(1.5,w/700));
  for(let i=0;i<n;i++){const v=6+i%5*3,x=(i*i*71.37+i*137.5+tick*v)%(w+60)-30,y=(i*i*43.71+i*89.3+tick*(3+i%4*1.7)+Math.sin(tick*.05+i)*12+40)%(h+40)-20,X=d>0?x:w-x,r=(1.4+i%4*1.1)*z;g.moveTo(X+r,y);g.arc(X,y,r,0,7)}g.fill();
  g.beginPath();for(let i=0;i<26;i++){const x=(i*211+tick*(24+i%3*7))%(w+200)-100,y=(i*67+tick*7)%(h+40)-20,X=d>0?x:w-x;g.moveTo(X,y);g.lineTo(X-d*(34+i%4*14)*z,y-(9+i%3*3)*z)}g.lineWidth=1.8*z;g.lineCap='round';g.strokeStyle=`rgba(255,255,255,${(.6*k).toFixed(3)})`;g.stroke()}g.restore()}
// ---------- Cơn bão bánh kẹo ----------
const KEO=['candy','donut','cookie','lolly'];
function candyFx(f,S,R,I){const t=f.t,C=['#ff8fd0','#ffd23f','#8fe3ff','#b8f59a','#ffffff'],s=f.face;
  // vòng kẹo quay quanh người
  if(t<104||t>=122)for(let i=0;i<7;i++){const a=i*.898+t*.13;I(KEO[i%4],f.x+Math.cos(a)*62,f.y+(70+Math.sin(a*2+i)*44)*f.c.h,Math.sin(a)*58,.6,a)}
  // mưa bánh kẹo
  if(f.sv%2&&t>14&&t<82)for(let i=0;i<46;i++){const v=9+rnd01(i+50)*7,y=440-((rnd01(i)*460+(t-14)*v)%460),x=f.ex+rnd01(i+200)*270-135;if((t-14)*v<440-y||y<6||t>66&&y>440-(t-66)*22)continue;I(KEO[i%4],x,y,(i%5-2)*28,.6+i%3*.2,t*.12+i)}
  // món khổng lồ: bóng đổ báo trước chỗ rơi
  if(t>74&&t<106){R(f.ex,4,124-(t*3%44),'#ff8fd0',7,.9);R(f.ex,4,60,'#ffd23f',5,.8)}
  if(t>78&&t<118){const u=clamp01((t-84)/22),k=u*u;if(f.sv%2)I('cake',f.ex,460-k*408,0,3.6,0);else{const a=-s*(1-k)*1.9+s*k*.5;I('lolly',f.ex-s*150*Math.cos(k*1.2)+s*52*k,200-k*92,0,4.6,a+s*k*1.1)}
    for(let i=0;i<10;i++)S(f.ex+Math.cos(i*2.4+t*.3)*70,460-k*400+30+i*13,Math.sin(i*2.4+t*.3)*40,7-i*.5,C[i%5])}
  // chai rượu trong tay lúc gõ
  if(t>=122&&t<212){const rv=rivals(f,foe(f)),w=t<136?-.9:t<188?(((t-136)%6)<3?(rv?2:.95):-.75):t<198?-1.5:rv?2.1:1.35,k=Math.max(1,f.c.h/.92),hx=f.x+s*(34+Math.max(0,Math.min(1.3,w))*16)*f.c.h,hy=f.y+(150-Math.max(0,w)*(rv?36:26))*f.c.h;I('chai',hx+s*Math.sin(w)*24*k,hy+Math.cos(w)*30*k,8,1.25*k,s*w);}
  // kem và kẹo vỡ tung ra
  if(t>=106&&t<126){const q=(t-106)/20;R(f.ex,6,40+q*220,'#ffffff',16*(1-q)+2,1-q);R(f.ex,6,20+q*150,'#ff8fd0',11*(1-q)+2,1-q);for(let i=0;i<30;i++){const a=i*.2094,r=30+q*(150+i%4*42),y=60+Math.sin(a)*r*.95-q*q*130;if(y<4)continue;if(i%3===0)I(KEO[i%4],f.ex+Math.cos(a)*r,y,(i%5-2)*26*q,.9*(1-q*.5),q*8+i);else S(f.ex+Math.cos(a)*r,y,(i%5-2)*26*q,(1-q)*11+2,C[i%5])}}}
// ---------- Cái miệng bóng bay của Quyết ----------
function momFx(f,S,R,I){const t=f.t,h=f.c.h,s=f.face,mx=f.x+s*16*h,my=f.y+150*h;
  // sóng âm lúc quát
  if(t>10&&t<62)for(let i=0;i<4;i++){const u=((t*.045+i*.25)%1),r=40+u*210;for(let j=-3;j<4;j++)S(mx+s*Math.cos(j*.2)*r,my+Math.sin(j*.2)*r,0,7*(1-u)+1.5,['#ffd23f','#ff9a3d','#ff4b3e'][i%3])}
  if(t<126){const g=clamp01((t-10)/56),u=clamp01((t-74)/50),k=.35+g*g*2.5+u*1.1+Math.sin(t*1.1)*(.06+u*.1),up=u*u*(3-2*u);
    const x=lerp(mx+s*g*34,f.x,up)+Math.sin(t*.13)*16*up,y=lerp(my+g*16,335,up);if(t>66)for(let i=1;i<9;i++)S(lerp(x,mx,i/9)+Math.sin(i+t*.2)*5*up,lerp(y-k*20,my,i/9),0,2.6,'#ffffff');I('mieng',x,y,30,k,Math.sin(t*.5)*.1*(g+u))}
  if(t>=126)for(let i=0;i<26;i++){const q=(t-126)/5,a=i*.2417,r=40+q*110+i%4*22;S(f.x+Math.cos(a)*r,335+Math.sin(a)*r*.8,(i%5-2)*20,11-q*4,['#ff5f7a','#ffffff','#ffd23f'][i%3])}}
// ---------- Bão nước miếng ----------
// miệng của người phun và cột nước bọc quanh đối thủ (w nửa bề rộng, h mực nước, q độ vỡ khi òa ra)
const spitting=f=>f.st==='sp'&&f.c.k==='spit'&&!f.et&&f.t>0;
const rnd01=i=>{const v=Math.sin(i*12.9898+4.1)*43758.5453;return v-Math.floor(v)};
const mouthOf=f=>f.sv%2?[f.x-f.face*4*f.c.h,f.y+168*f.c.h]:[f.x+f.face*38*f.c.h,f.y+134*f.c.h];
function spitFx(f,S,R,I,L){const t=f.t,[mx,my]=mouthOf(f),C=['#ffffff','#bfefff','#7fd4ff'],s=f.face;
  if(!(f.sv%2)){if(t<14)return;const D=Math.min(470,(t-12)*24);
    // luồng nước bọt xòe hình nón, mỗi giọt một tốc độ
    for(let i=0;i<64;i++){const v=10+rnd01(i+90)*7,b=(rnd01(i)*470+t*v)%470;if(t>74&&b<(t-74)*17||b>D)continue;const u=b/470,a=i*2.399;if(i%5===0)I('spit',mx+s*b,my+Math.sin(a)*58*u-u*u*26,Math.cos(a)*46*u,.42+i%4*.12,s>0?0:Math.PI);else S(mx+s*b,my+Math.sin(a)*64*u-u*u*26,Math.cos(a)*50*u,2.4+i%4*1.1,C[i%3])}
    if(t<76)for(let i=0;i<3;i++){const u=(t*.05+i/3)%1;R(mx+s*(14+u*60),my-u*4,6+u*26,C[2],3*(1-u)+1,.7*(1-u))}return}
  if(t>12&&t<50)for(let i=0;i<22;i++){const u=((i*17+t*5)%100)/100;S(mx+(f.ex-mx)*u*u*.35+Math.sin(i*2.4)*26*u,my+u*330,Math.cos(i*2.4)*26*u,2.6+i%4,C[i%3])}
  if(t>30&&t<108){for(let i=0;i<84;i++){const v=14+rnd01(i+50)*12,y=430-((rnd01(i)*440+(t-30)*v)%440),x=f.ex+rnd01(i+200)*250-125;if((t-30)*v<430-y)continue;if(y>6){if(i%4===0)I('spit',x,y,(i%5-2)*26,.45+i%3*.14,Math.PI/2);else S(x,y,(i%5-2)*28,2.4+i%4,C[i%3])}}
    for(let i=0;i<4;i++){const u=(t*.045+i/4)%1;R(f.ex+(i*67%150)-75,4,8+u*44,C[1],4*(1-u)+1,.8*(1-u))}}
  // nước dâng
  const q=clamp01((t-44)/50),e=clamp01((t-106)/16);if(q>0&&e<1)L.push({k:'flood',x:f.ex,y:0,z:1,w:(64+q*22)*(1+e*1.5),h:(14+q*158)*(1-e),a:1-e*.7});
  if(e>0)for(let i=0;i<30;i++){const a=i*.2094,r=60+e*(120+i%5*26);S(f.ex+Math.cos(a)*r,Math.max(4,30+Math.sin(e*3.1)*(60+i%4*34)),Math.sin(a)*r*.6,7*(1-e)+1,C[i%3])}}
// góc lộn của chiêu bánh xe (4 vòng) và các tia điện xẹt quanh vành, mỗi tia là một đường gấp khúc [x,y] tính từ sàn lên
const wheelA=f=>f.st==='sp'&&f.c.k==='wheel'&&!f.et&&f.t>10&&f.t<58?(f.t-10)/48*Math.PI*8:0;
function bolts(f){const w=wheelA(f);if(!w)return[];const h=f.c.h,cy=f.y+98*h,L=[],at=(a,r)=>[f.x+f.face*Math.sin(a)*r*h,cy+Math.cos(a)*r*h],J=(i,j)=>Math.sin(i*7.3+j*4.1+(f.t>>1)*2.7);
  for(let i=0;i<4;i++){const a=w+i*Math.PI/2;L.push({w:5,p:[0,1,2,3,4].map(j=>at(a-j*.06+J(i,j)*.13,92+j*17))});L.push({w:7,p:[0,1,2,3,4,5].map(j=>at(a-.15-j*.17,104+J(i+5,j)*7))})}return L}
// ---------- Bóng rổ điện, rồng lửa, chưởng và mũi khoan ----------
// Các hàm này chỉ tính tọa độ (x, y từ sàn lên, z vào trong là âm); 2D và 3D tự vẽ.
const zig=(a,b,k,s)=>[0,1,2,3,4,5].map(i=>{const u=i/5,j=i&&i<5?k:0;return[lerp(a[0],b[0],u)+Math.sin(i*5.1+s)*j,lerp(a[1],b[1],u)+Math.cos(i*7.7+s*1.7)*j]});
function sparks(f){if(f.st!=='sp'||f.et||f.c.k!=='hoop')return[];const t=f.t,s=(tick>>1)*2.3,h=f.c.h,L=[];
  if(t>36&&t<56)for(let i=0;i<3;i++){const x=f.x-f.face*4+Math.sin(i*2.1+s)*70*h,y=f.y+175*h+Math.cos(i*2.1+s)*60*h;L.push({w:4,p:zig([f.x,f.y+170*h],[x,y],9,s+i)})}
  if(t>=76&&t<92){const q=(t-76)/16;L.push({w:9*(1-q)+2,p:zig([f.ex,420],[f.ex,4],26,s)},{w:6*(1-q)+2,p:zig([f.ex-30,380],[f.ex,30],22,s+3)});for(const d of[-1,1])for(let i=0;i<2;i++)L.push({w:6*(1-q)+1.5,p:zig([f.ex,8],[f.ex+d*(60+q*170),6+i*34],12,s+d+i)})}return L}
// đuôi sét của quả bóng rổ đang bay
const ballBolts=(p,y)=>[0,1].map(i=>({w:4,p:zig([p.x,y],[p.x-p.vx*(8+i*3),y+p.vy*(8+i*3)+(i?18:-14)],10,(tick>>1)*2.3+i*4+p.x*.01)}));
// thân rồng: các đốt lượn sóng sau đầu
const wave=(p,i)=>Math.sin(p.life*.22+i*.5)*(6+i*1.1)*p.s;
const dragonAt=p=>Array.from({length:17},(_,i)=>({x:p.x-Math.sign(p.vx)*i*11*p.s,y:wave(p,i),z:Math.cos(p.life*.22+i*.5)*(3+i*.6)*p.s,r:(i<2?11:14-i*.68)*p.s}));
// chưởng: quả cầu gồng ở hông rồi luồng sáng; c là tâm cầu, L chiều dài luồng
function kame(f){if(f.st!=='sp'||f.et||f.c.k!=='kame'||f.t<34)return null;const h=f.c.h,t=f.t;if(t<66)return{x:f.x-f.face*24*h,y:f.y+78*h,r:(6+(t-34)*.62+Math.sin(t*1.4)*2)*h,L:0};if(t>=98)return null;const e=t>90?(98-t)/8:1;return{x:f.x+f.face*66*h,y:f.y+116*h,r:(32+Math.sin(t*1.3)*4)*e,L:Math.min(640,(t-65)*60),e}}
// mũi khoan: góc thân (0 là đứng thẳng), góc xoay quanh thân, và ba vòng xoắn hình nón phía mũi
function drill(f){if(f.st!=='sp'||f.et||f.c.k!=='drill'||f.t<=9||f.ex===2)return null;const t=f.t,h=f.c.h,dive=f.ex===1,u=dive?1:clamp01((t-30)/13),end=dive?Math.atan2(f.vx*f.face,f.vy):Math.PI-.12,a=(end<0?end+2*Math.PI:end)*u*u,s=t*(dive?1.5:.7),cx=f.x,cy=f.y+88*h,H=[Math.sin(a)*f.face,Math.cos(a)],N=[H[1],-H[0]],L=[];
  if(dive||t>34){const g=dive?1:(t-34)/10;for(let k=0;k<3;k++){const p=[];for(let i=0;i<=22;i++){const v=i/22,r=(62*(1-v)+3)*g*h,b=s*1.4+k*2.094+v*9,l=(-30+v*175)*h;p.push([cx+H[0]*l+N[0]*Math.cos(b)*r,cy+H[1]*l+N[1]*Math.cos(b)*r,Math.sin(b)*r])}L.push(p)}}return{a,s,L,dive}}
function spPose(f){const e=f.et,t=f.t,s=Math.sin(tick*.5)*4;
  if(!e)return[[{...POSE.up,aF:[150+s,24],aB:[206-s,-24],l:-4,lF:[26,-30],lB:[-26,-22]},POSE.cover,{l:22,aF:[-30,96],aB:[-44,92],lF:[40,-56],lB:[-20,-40]},{l:-8,aF:[104+s,0],aB:[-104-s,0],lF:[28,-22],lB:[-28,-16]}][f.sv],.35,0];
  if(f.sv===0)return[e<28?{...POSE.up,aF:[120+Math.sin(e*.3)*40,10],aB:[-120+Math.sin(e*.3)*40,-10]}:e<56?POSE.cast:POSE.idle,.4,0];
  if(f.sv===1)return[e<64?{...POSE.up,l:-10,aF:[170+s,2],aB:[188-s,-2]}:e<74?{l:18,aF:[60,-4],aB:[50,0],lF:[34,-30],lB:[-30,-10]}:POSE.idle,.4,0];
  if(f.sv===2)return[e<100?(f.vy>0?{...POSE.up,lF:[40,-80],lB:[10,-70]}:{l:26,aF:[150,20],aB:[170,10],lF:[70,-90],lB:[50,-100]}):e<126?{...POSE.duck,aF:[40,10],aB:[30,14]}:POSE.idle,.5,0];
  return[e<62?((e/11|0)%2?POSE.p1:POSE.p2):POSE.idle,.4,0]}
// ---------- Vũ khí ----------
const WEP=[['Đao','dao','foam'],['Kiếm','kiem','foam2'],['Gậy','gay','balloon'],['Dây thừng','coil','coil2']],WCOL=['#ffb347','#7fe9ff','#9dff8a','#ff9fd0'];
// kiểu động tác: C bổ xuống, S quét ngang, R hất lên, T đâm tới, P xoay người, L tung thòng lọng
const WT=['CSR','SRT','CSP','CSL'];
const WMV={w00:{s:9,a:4,r:14,dmg:5.6,reach:100,push:4,stun:22,y:.7},w01:{s:9,a:4,r:14,dmg:5.6,reach:100,push:4,stun:22,y:.55},w02:{s:10,a:4,r:20,dmg:9,reach:100,push:9,kd:1,lift:8,y:.75},
 w10:{s:6,a:3,r:12,dmg:4,reach:104,push:3.2,stun:20,y:.6},w11:{s:6,a:3,r:12,dmg:4,reach:104,push:3.2,stun:20,y:.75},w12:{s:8,a:4,r:18,dmg:7.5,reach:118,push:9,kd:1,lift:6,y:.6},
 w20:{s:8,a:4,r:13,dmg:4.6,reach:116,push:4,stun:21,y:.75},w21:{s:8,a:4,r:13,dmg:4.6,reach:116,push:4,stun:21,y:.4},w22:{s:12,a:6,r:18,dmg:8,reach:112,push:10,kd:1,lift:7,y:.6},
 w30:{s:10,a:4,r:16,dmg:4,reach:148,push:2.5,stun:22,y:.7},w31:{s:10,a:4,r:16,dmg:4,reach:148,push:2.5,stun:22,y:.35},w32:{s:13,a:5,r:16,dmg:4.5,reach:160,push:-9,stun:36,y:.55}};
for(const k in WMV)if(k[2]<2)WMV[k].nx=1;
const wtype=f=>f.mv?.[0]==='w'?WT[+f.mv[1]][+f.mv[2]]:'';
const wname=f=>f.arm&&!(f.st==='down'||f.st==='held'||f.st==='fly'||f.st==='sit'||f.st==='kneel'||f.st==='pat'||['flee','cong','ride','mua','dua','an','oc'].includes(f.st))?(!f.c.kid&&wvar(f)?.id)||WEP[f.wk||0][f.c.kid?2:1]:null;
const gain=(f,n)=>{if(!f.arm)f.mt=Math.min(100,f.mt+n)};
const WPOSE={C:[{l:-14,aF:[172,24],aB:[150,50],lF:[24,-26],lB:[-20,-16]},{l:26,xa:1.1,aF:[78,-10],aB:[60,30],lF:[42,-34],lB:[-36,-4]}],
 S:[{l:-4,y:-34,aF:[-56,16],aB:[60,90],lF:[22,-22],lB:[-22,-14]},{l:14,y:22,xa:1.1,aF:[98,-4],aB:[-30,60],lF:[38,-28],lB:[-34,-4]}],
 R:[{l:20,aF:[4,26],aB:[-20,70],lF:[34,-50],lB:[-20,-40]},{l:-12,xa:1.1,aF:[148,0],aB:[-40,40],lF:[28,-10],lB:[-26,-6]}],
 T:[{l:-8,aF:[-24,110],aB:[80,20],lF:[20,-26],lB:[-24,-18]},{l:28,xa:1.25,aF:[92,-2],aB:[-60,-10],lF:[52,-44],lB:[-42,-2]}],
 P:[{l:0,aF:[92,0],aB:[-92,0],lF:[20,-20],lB:[-20,-16]},{l:10,xa:1.1,aF:[98,-6],aB:[-70,0],lF:[32,-26],lB:[-32,-6]}],
 L:[{l:-6,aF:[166,10],aB:[30,80],lF:[22,-22],lB:[-22,-12]},{l:16,xa:1.15,aF:[100,-4],aB:[70,30],lF:[36,-26],lB:[-34,-6]}]};
function wpose(f){const m=MV[f.mv],T=wtype(f),t=f.t;if(T==='L'&&t>m.s+4&&f.done)return{l:-18,aF:[64,64],aB:[54,74],lF:[34,-36],lB:[-12,-40]};return t<=m.s-3?WPOSE[T][0]:t<=m.s+m.a+5?WPOSE[T][1]:POSE.idle}
const wspin=f=>wtype(f)==='P'?Math.PI*2*clamp01((f.t-2)/13):0;
// dây thừng: trả về đường dây từ tay và vòng thòng lọng (quanh eo, không bao giờ quanh cổ)
function rope(f,hx,hy){const o=foe(f),m=MV[f.mv],T=wtype(f),t=f.t,q=clamp01((t-m.s+4)/6),r=clamp01((t-m.s-m.a-2)/9),len=(m.reach*(.5+.5*f.c.h)+14)*q*(1-r),pts=[];
  if(T==='L'){if(t<m.s-3)return{p:[[hx,hy],[hx,hy+34]],o:{x:hx+Math.cos(t*.7)*10,y:hy+44,r:34}};
    const got=f.done&&o.st==='hurt',tx=got?o.x:hx+f.face*len,ty=got?o.y+82*o.c.h:hy-10*q;for(let i=0;i<=8;i++){const u=i/8;pts.push([lerp(hx,tx,u),lerp(hy,ty,u)-Math.sin(u*Math.PI)*(got?4:16)])}return{p:pts,o:len>6||got?{x:tx,y:ty,r:got?30*(o.c.belly?1.4:1):26}:null}}
  const a=T==='C'?lerp(1.7,-.18,q):lerp(-1.0,-.34,q);for(let i=0;i<=11;i++){const u=i/11;pts.push([hx+f.face*Math.cos(a)*len*u,Math.max(5,hy+Math.sin(a)*len*u+Math.sin(u*9-t*.9)*13*u*(1-q*.55))])}return{p:pts,o:null}}
const weaponBtn='<svg viewBox="0 0 24 24"><path d="M20.500 2.500l-1 5L10 17l-3-3L16.500 4.500zM5.200 13.400l5.400 5.400-1.400 1.400-1.700-1.700-3 3-2-2 3-3-1.700-1.700z"/></svg>';
const WICO=['<path d="M4 20l3-3M6 14l4 4M8 16L17 3c4 2 5 6 3 9l-9 6z"/>','<path d="M3 21l4-4M5.500 13.500l5 5M8 16L20 4l1-1-1.500 4L10 17"/>','<path d="M3 21L21 3"/>','<path d="M12 8a5 4 0 1 0 .1 0M12 16c-2 3 3 3 1 6"/>'];
// Bấm nút vũ khí: rút món đang chọn và hiện bốn món để đổi; bấm lần nữa để cất
const pickT=[0,0];
function weaponKey(pl,k){const me=G.ffa?meF():S.mode==='net'?G.f[netGuest()?1:0]:G.f[pl];if(!me)return;const tog=()=>{if(S.mode==='net'||NET){if(NET)NET.edge|=BIT.w}else me.in.w=8};
  if(k==='w'){if(!me.arm&&me.mt<(me.c.cost||50))openPick(pl);else openPick(pl,1);tog()}else{S.wk[pl]=+k[1];store.set('wk',S.wk);if(!me.arm&&me.st!=='draw')tog();openPick(pl,0,280)}
  if(!NET)me.wk=S.wk[pl]}
function openPick(pl,shut,ms=2200){const el=document.querySelectorAll('#pads .grp')[pl];if(!el)return;clearTimeout(pickT[pl]);el.classList.toggle('pick',!shut);el.querySelectorAll('.wp').forEach((b,i)=>b.classList.toggle('on',i===S.wk[pl]));if(!shut)pickT[pl]=setTimeout(()=>el.classList.remove('pick'),ms)}
// ---------- Sàn chòi cá ven sông ----------
// Mặt chòi là một bậc cao h. f.b là độ cao của sàn mà võ sĩ đang đứng (0 hoặc h), f.y vẫn tính từ sàn đó lên nên mọi luật cũ giữ nguyên.
const DK=()=>{const s=STAGES[G.stage];return(G.ffa?s.dkf:s.dk)||null},tot=f=>f.y+(f.b||0);
const hutBack=()=>G.phase==='show'||cheering()||!!G.ffa&&G.phase==='end';
let YR=0; // chữ nổi và bụi tính theo sàn của người đang xử lý
// xử lý một võ sĩ: tạm đổi chiều cao của những người khác sang so với sàn của người đó
function onFloor(f,fn){if(!DK())return fn();const b=f.b||0,L=[];for(const e of G.f)if(e!==f){e.rd=(e.b||0)-b;e.y+=e.rd;L.push(e)}YR=b;try{return fn()}finally{YR=0;for(const e of L){e.y-=e.rd;e.rd=0}}}
const inDeck=(D,f,m)=>f.x>D.x0-m&&f.x<D.x1+m&&(!G.ffa||f.z<D.z+m);
const floorAt=(x,z)=>{const D=DK();return D&&!hutBack()&&inDeck(D,{x,z:z||0},0)?D.h:0};
function perch(f){const D=DK();f.b=D&&inDeck(D,f,0)?D.h:0;f.fd=0}
const bounds=f=>{const D=DK();return D&&f.b?[D.x0+4,D.x1-4]:[wall()+6,W-wall()-6]};
const KNOCK=['hurt','down','fly','bub','frozen','dizzy'];
function deck(f){const D=DK();if(!D||hutBack()){f.b=f.fd=0;return}
  if(f.st==='held'){const a=G.f.find(e=>e.st==='throw'&&foe(e)===f);if(a)f.b=a.b;return}
  if(f.st==='climb')return;
  if(f.b){if(inDeck(D,f,0))return;
    // tự đi, tự ra đòn thì dừng ở mép; bị đánh văng hay tự nhảy ra mới rơi
    if(f.y<=0&&(!KNOCK.includes(f.st)||f.st==='down'&&f.lie>3)){f.x=Math.max(D.x0+1,Math.min(D.x1-1,f.x));if(G.ffa)f.z=Math.min(f.z,D.z-1);return}
    f.y+=f.b;f.b=0;if(f.st!=='sp')f.fd=1}
  const m=12;
  if(inDeck(D,f,m)){if(!f.fd&&f.y>=D.h-34){f.b=D.h;f.y=Math.max(.1,f.y-D.h);f.x=Math.max(D.x0+2,Math.min(D.x1-2,f.x));if(G.ffa)f.z=Math.min(f.z,D.z-2);return}
    const l=f.x-(D.x0-m),r=D.x1+m-f.x,z=G.ffa?D.z+m-f.z:1e9,k=z<=l&&z<=r?3:l<r?1:2,go=k===1?f.vx>.5:k===2?f.vx<-.5:f.vz<-.3;
    if(k===3)f.z=D.z+m;else f.x=k===1?D.x0-m:D.x1+m;
    if(go&&f.y<=0&&f.st==='idle'&&G.phase==='fight'){set(f,'climb');f.done=k;f.vx=f.vy=0;f.vz=0;sfx('jump')}else if(k===3)f.vz=0}
  if(f.fd&&f.y<=0){f.fd=0;fell(f)}}
function climbing(f){const D=DK();f.vx=f.vy=0;if(G.ffa)f.vz=0;if(!D){f.y=0;set(f,'idle');return}if(f.done<3)f.face=f.done===1?1:-1;f.y=Math.min(D.h,f.t*4.6);if(f.t%8===4)sfx('swing');
  if(f.y>=D.h){f.b=D.h;f.y=0;if(f.done===3)f.z=D.z-12;else f.x=f.done===1?D.x0+18:D.x1-18;set(f,'idle')}}
const FALLHP=8,POOPHP=5;
const lose=(f,n)=>{const v=Math.min(n*(f.c.boss?BOSSD:1),Math.max(0,f.hp-1));f.hp-=v;return Math.round(v)};
function fell(f){if(guess()||G.phase!=='fight'||f.hp<=0||f.dead)return;const n=lose(f,FALLHP);f.flash=6;pop('RƠI RỒI! -'+n,f.x,GY-150*f.c.h,'#6fd0ff');puff(f.x,GY-6,14,'#8fe3ff');puff(f.x,GY-4,8,'#ffffff');sfx('big');if(f.st==='idle'){set(f,'hurt');f.stun=16;f.vx=0}}
// Đội quân người cá: mỗi trận tối đa hai lần (hiệp 1 và hiệp 2). G.fi={t,k,s}: k 0 ném bên trái, 1 ném bên phải, 2 tung lên cao rơi khắp sàn.
// Chỗ rơi tính từ s nên máy nào cũng thấy giống nhau, và luôn hiện vòng báo trước để kịp né
const FISHES=5,FISHT=440,FLY=54,fishX=i=>W/2+(i-2)*(G.ffa?195:165);
let DC=[-1];
function drops(){const F=G.fi;if(!F)return[];if(DC[0]===F.s&&DC[2]===F.k)return DC[1];const n=F.k===2?20:16,L=[],e=wall()+14,lo=F.k===1?W/2+16:e,hi=F.k===0?W/2-16:W-e;
  for(let i=0;i<n;i++){const u=((i*.618+F.s*.137)%1+rnd01(i+F.s)*.12)%1,x=lo+(hi-lo)*u,z=G.ffa?12+rnd01(i*3+F.s+7)*(ZM-24):0;L.push({i:i%FISHES,t0:78+i*(F.k===2?11:13),x,z})}DC=[F.s,L,F.k];return L}
// vị trí một cục đang bay, y là độ cao tính từ mặt đất
function dropAt(d,t,k){const u=(t-d.t0)/FLY,X=fishX(d.i),H=floorAt(d.x,d.z);if(u<0||u>1)return null;
  if(k===2)return u<.42?{x:X,y:190+Math.sin(u/.42*Math.PI/2)*560,z:-34,r:u*20}:{x:d.x,y:H+Math.pow(1-(u-.42)/.58,.8)*620,z:d.z,r:u*20};
  return{x:lerp(X,d.x,u),y:lerp(190,H,u)+Math.sin(u*Math.PI)*190,z:lerp(-34,d.z,u),r:u*14}}
function fishRun(){const D=DK();if(!D)return;let F=G.fi;
  if(!F){if(G.phase==='fight'&&!quiet&&!netGuest()&&G.round<3&&G.pt===520)G.fi={t:0,k:Math.random()*3|0,s:1+(Math.random()*9000|0)};return}
  F.t++;const t=F.t;if(t>FISHT){G.fi=null;return}
  if(quiet||G.phase!=='fight')return;ZR=0;
  if(t===2){pop('NGƯỜI CÁ TỚI KÌA!',W/2,150,'#8fe3ff');sfx('spec')}
  if(t===52){pop(['NÉM BÊN TRÁI!','NÉM BÊN PHẢI!','TUNG LÊN TRỜI!'][F.k],F.k===0?W*.28:F.k===1?W*.72:W/2,170,'#ffd23f');sfx('bell')}
  for(const d of drops()){if(t===d.t0)sfx('swing');if(t!==d.t0+FLY)continue;const H=floorAt(d.x,d.z);setZ(d.z);puff(d.x,GY-H-6,6,'#8a5a2b');puff(d.x,GY-H-8,3,'#b98046');sfx('block');
    for(const f of G.f)if(!f.dead&&f.hp>0&&f.inv<=0&&Math.abs(f.x-d.x)<44&&(!G.ffa||Math.abs(f.z-d.z)<32)&&Math.abs((f.b||0)-H)<10&&f.y<150){setZ(f.z);const g=f.st==='block',n=lose(f,g?1.5:POOPHP);f.flash=6;pop(g?'ĐỠ ĐƯỢC! -'+n:'DÍNH RỒI! -'+n,f.x,GY-tot(f)-205*f.c.h,g?'#bfe6ff':'#c98a4a');puff(f.x,GY-tot(f)-150*f.c.h,10,'#8a5a2b');sfx('hit');if(f.st==='idle'&&f.y<=0){set(f,'hurt');f.stun=14;f.vx=0}}}ZR=0}
// máy điều khiển thấy vòng báo dưới chân thì tránh ra, máy càng giỏi càng né nhanh
function dodge(f){if(!G.fi)return 0;const t=G.fi.t,d=drops().find(d=>{const k=d.t0+FLY-t;return k>0&&k<40&&Math.abs(d.x-f.x)<62&&(!G.ffa||Math.abs(d.z-f.z)<40)});if(!d||f.st!=='idle'||Math.random()>.05+G.D.b*.12)return 0;const n=f.in,s=f.x>=d.x?1:-1;n.l=n.r=n.d=n.u=0;n[s>0?'r':'l']=1;f.aiT=14;return 1}
// ---------- Đền thờ ngàn vết chém của Thành Đô ----------
// Thành Đô dựng hai bàn tay chụm đầu ngón trước sống mũi (denSign), đền trồi lên sau lưng từ nhịp DENU, hết DEN0 nhịp thì vết chém bủa quanh đối thủ suốt DENL nhịp (cộng nhịp khựng khi trúng là tròn 7 giây), cứ DEND nhịp trúng một lần, nhát cuối hất ngã.
// Ngôi đền tự vẽ: DENP là các mảnh [điểm, màu, dày, sáng], y tính từ sàn lên, bản 2D tô phẳng còn bản 3D đùn khối.
const DEN0=92,DENL=396,DEND=36,DENX=44,DENU=44;
// thế tay: 0 là chưa có, 1 là hai bàn tay đã chụm trước mặt
const denSign=f=>f.st!=='sp'||f.c.k!=='den'||f.et||f.t<=0?0:clamp01((f.t-3)/9)*(1-clamp01((f.t-DEN0+6)/7));
const denRoof=(w,y,tw,h)=>{const L=[],n=12;for(let i=0;i<=n;i++){const u=i/n;L.push([-lerp(w,tw,u),y+24+(h-24)*Math.pow(u,1.7)-Math.sin(Math.PI*Math.min(1,u*2.2))*13])}const M=L.map(([a,b])=>[-a,b]).reverse();return[...L,...M,[w*.84,y],[-w*.84,y]]};
const box4=(x,y,w,h)=>[[x-w,y],[x+w,y],[x+w,y+h],[x-w,y+h]];
const DENP=(()=>{const L=[[box4(0,0,150,16),'#3b2433',200],[box4(0,16,128,14),'#553245',172],[box4(0,30,104,102),'#1c0e18',90]];
  for(const x of[-112,112])L.push([box4(x,30,9,100),'#b01c31',116]);
  const oval=(a,b,c)=>[...Array(20)].map((_,i)=>{const q=i/20*Math.PI*2;return[Math.cos(q)*a,c+Math.sin(q)*b]});
  L.push([oval(84,46,80),'#d31f38',98,1],[oval(72,36,80),'#2b000c',102]);
  for(let i=0;i<7;i++){const x=(i-3)*19,e=36*Math.sqrt(1-(x/76)**2);L.push([[[x-9,80+e+3],[x+9,80+e+3],[x,80+e-22]],'#fff3dc',106]);L.push([[[x-9,80-e-3],[x,80-e+18],[x+9,80-e-3]],'#fff3dc',106])}
  L.push([box4(0,124,150,8),'#e0a63a',150],[denRoof(182,130,78,62),'#33203f',156],[box4(0,188,68,40),'#6b1a2c',84]);
  for(const s of[-1,1])L.push([[[s*12,204],[s*52,220],[s*46,200],[s*24,196]],'#ffd23f',90,1]);
  L.push([box4(0,226,92,6),'#e0a63a',104],[denRoof(120,230,26,56),'#33203f',108]);
  for(const s of[-1,1])L.push([[[s*18,276],[s*52,282],[s*84,306],[s*92,344],[s*72,318],[s*44,304],[s*16,300]],'#fff3dc',20]);
  L.push([[[0,344],[13,312],[0,284],[-13,312]],'#ffd23f',26,1]);return L})();
// đền đang hiện của võ sĩ f: q là độ trồi (0 tới 1), a là độ tối của nền
function den(f){if(f.st!=='sp'||f.c.k!=='den'||f.et||f.t<=0)return null;const t=f.t,o=clamp01((t-DEN0-DENL-8)/(DENX-14)),u=clamp01((t-DENU)/(DEN0-DENU-6)),q=(1-Math.pow(1-u,3))*(1-o*o);return{x:f.ex||f.x,q,a:clamp01((t-DENU+16)/26)*(1-o),s:G.ffa?.72:1,t}}
// các vết chém đang hiện: x, y, z, góc r, dài l, dày w, tuổi q từ 0 tới 1
function denCuts(f){const T=f.t-DEN0,L=[];if(f.st!=='sp'||f.c.k!=='den'||f.et||T<0)return L;const k=G.ffa?.8:1;
  const add=(age,life,n,x,y,z,r,l,w)=>{const q=age/life;if(q>=0&&q<1)L.push({n,x,y,z,r,l,w,q})};
  for(const e of G.f){if(e===f||e.dead||ally(e,f)||!denIn(f,e))continue;const h=e.c.h,big=rivals(e,f)?1.3:1,Y=e.y,d=G.ffa?((e.z||0)-(f.z||0)):0;
    for(let j=Math.max(0,Math.floor((T-12)/5));j<=T/5&&j*5<DENL;j++){const a=rnd01(j*3.1+e.side*17),b=rnd01(j*5.3+2),c=rnd01(j*7.7+5);add(T-j*5,12,j%8,e.x+(a-.5)*130*k,Y+(26+b*140)*h,(c-.5)*70+d,(a*7+j*1.1)%Math.PI,(120+c*130)*big*k,5+b*4)}
    const n=Math.floor(T/DEND);if(n<DENL/DEND)for(const s of[-1,1])add(T-n*DEND-(s>0?3:0),16,s>0?20:21,e.x,Y+90*h,30+d,s*(.6+(n%3)*.22)+Math.PI,300*big*k,13);
    if(T>=DENL)for(let i=0;i<6;i++)add(T-DENL-i*2,26,30+i,e.x+(i-2.5)*16,Y+88*h,36+d,i*.53+.2,430*big*k,16)}
  if(!G.ffa)for(let j=Math.max(0,Math.floor((T-14)/9));j<=T/9&&j*9<DENL;j++)add(T-j*9,14,40+j%3,f.ex+(rnd01(j*2.3+9)-.5)*760,20+rnd01(j*4.9+1)*250,-60,(rnd01(j*6.1)-.5)*1.5,170+rnd01(j)*150,4);return L}
const denIn=(f,e)=>!G.ffa||Math.abs(e.x-f.x)<300&&Math.abs(e.z-f.z)<110;
function denFx(f,S,R){const d=den(f);if(!d)return;const t=f.t;if(t>DENU&&t<DEN0)for(let i=0;i<22;i++){const s=i%2?1:-1,u=(t*.06+i*.13)%1;S(d.x+s*(70+i*5+u*40)*d.s,Math.sin(u*Math.PI)*(30+i%5*12),(i%5-2)*16,6*(1-u)+1,i%3?'#7a5a66':'#d31f38')}
  const p=t%DEND/DEND;R(f.x,4,40+p*260,'#d31f38',7*(1-p)+1.5,(1-p)*.9*d.a);for(let i=0;i<14;i++){const u=(rnd01(i)+t*.008)%1;S(d.x+(rnd01(i+40)-.5)*340*d.s,u*300,(i%5-2)*20,(1-u)*4+1,i%3?'#ff5a3c':'#ffd23f')}}
// Linh khóc suốt lúc bị Đô ra chiêu
const soaked=f=>f.c.id==='tuicoi'&&(G.phase==='fight'||G.phase==='ko')&&G.f.some(e=>e!==f&&e.c.id==='chemat'&&e.st==='sp'&&foe(e)===f);
// Đô thắng Linh: Linh uống no nước, nằm ọc ọc rồi phun lên như đài phun nước
const drown=()=>{const w=champ();return!!w&&rivals(G.f[1-w.side],w)};
function springFx(f,S,R){const t=f.t,h=f.c.h,mx=f.x-f.face*(D3?132:74)*h,my=(D3?26:46)*h,C=['#ffffff','#8fe3ff','#4fb8f0'];
  if(t<46){for(let i=0;i<5;i++){const u=(t*.045+i*.2)%1;S(mx+Math.sin(i*2.6+t*.2)*9,my+u*34,0,(4+i%3*2)*(1-u*.5),C[i%2])}return}
  const p=Math.min(1,(t-46)/30)*(.8+.2*Math.sin(t*.13)),H=125*p,q=(t-46)%50/50;R(mx,4,30+q*110,'#8fe3ff',7*(1-q)+1.5,(1-q)*.9);
  for(let i=0;i<14;i++){const u=(i/14+t*.05)%1;S(mx+Math.sin(i*3+t*.3)*4*u,my+u*H,0,9-u*3,C[i%3])}
  for(let i=0;i<54;i++){const u=(rnd01(i)+t*.017)%1,a=i*2.399,r=(34+rnd01(i+90)*82)*p*u,y=my+H+30*p*Math.sin(u*Math.PI)*1.3-u*u*(H+my);S(mx+Math.cos(a)*r,Math.max(3,y),Math.sin(a)*r*.8,(6.5-u*3.2),C[i%3])}}
// ---------- Tên chưởng và chữ nổi ----------
// Tên chưởng nằm ở bảng #mv ngay dưới thanh máu, đọc thẳng từ trạng thái võ sĩ nên hai máy thấy như nhau. MVMS: thời gian hiện ít nhất.
const MVMS=3000,MVN=2,BN={rows:[],on:[],sub:[],key:'',g:null,n:0,hb:0,mb:0,mw:0,at:0};
// lời phụ của chưởng: hiện thành dòng nhỏ dưới tên chưởng, không bay giữa sàn
const SUBT=new Set([...ENAME,'ĐỀN THỜ, MỞ!','NGÀN VẾT CHÉM!','CHÉM!!!','PHÌ PHÌ PHÌ!','MƯA NƯỚC MIẾNG!','MƯA BÁNH KẸO!','KẸO NGỌT ĐÂY!','BÁNH KEM KHỔNG LỒ!','KẸO MÚT KHỔNG LỒ!','CON GÁI RƯỢU ĐÂY!','LINH KHỔNG LỒ!','Ka...','me...','ha...','ME HA!','Này này!','ĐỨNG LẠI ĐÓ!','CÓ NGHE KHÔNG HẢ!','Ơ kìa!','AI CHO ĐÁNH!','TRÁNH RA NGAY!','Ơ... ƠƠƠ?','BÙMMM!']);
// tiếng đánh và tiếng khóc: chỉ cho hiện thưa, mỗi lúc một chữ
const NOISE=new Set(['BỤP!','PÓC!','BOING!','BỐP!','BINH!','CHÁT!','BỘP!','HỰ!','ÁI!','CỐC!','BONG!','KENG!','RENG!','BỊCH!','HUHUHU!','SỢ QUÁ ĐI MẤT!','OAAA!','MÁCH BỐ TÙNG!','CHỊ ƠI THA EM!','MẸ ƠIIII!']);
let noiseT=-1e9;
function addPop(p){
  if(SUBT.has(p.t)){let c=null,m=1e9;for(const f of G.f)if(f.st==='sp'){const d=Math.abs(f.x-p.x)+Math.abs((f.z||0)-(p.z||0));if(d<m){m=d;c=f}}if(c)BN.sub[c.side]={t:p.t,at:performance.now()};return}
  if(NOISE.has(p.t)){const kd=p.c==='#ff6b3d',gap=Math.abs(tick-noiseT);if(gap<(kd?24:80)||G.pop.some(q=>q.n)||!kd&&G.f.some(f=>f.st==='sp'))return;noiseT=tick;p.n=1}
  G.pop.push(p)}
function moveBar(){const el=$('mv'),now=performance.now(),on=!G.demo&&G.phase==='fight';if(!on||BN.g!==G){BN.g=G;BN.rows=[];BN.on=[];BN.sub=[]}
  else{for(const f of G.f){const s=f.st==='sp',i=f.side;if(s&&!BN.on[i]){const r={i,n:f.nm||f.c.n,m:f.c.mv,t:now},k=BN.rows.findIndex(e=>e.i===i);
        if(k>=0){if(BN.rows[k].m!==r.m||now-BN.rows[k].t>1200)BN.rows[k]=r}else if(BN.rows.length<MVN)BN.rows.push(r);else{const o=BN.rows.filter(e=>!G.ffa||e.i!==G.me).sort((a,b)=>a.t-b.t)[0];if(o&&(i===G.me||now-o.t>1500))BN.rows[BN.rows.indexOf(o)]=r}}BN.on[i]=s}
    BN.rows=BN.rows.filter(r=>now-r.t<MVMS||BN.on[r.i]&&now-r.t<6000)}
  const L=BN.rows.map(r=>{const s=BN.sub[r.i];return[r.i,r.n,r.m,s&&s.at>r.t-300&&now-s.at<1600?s.t:'',r.t]}),key=JSON.stringify(L);if(key===BN.key){if(BN.n++%30===0)barSize(el);return}BN.key=key;
  const old=new Map([...el.children].map(e=>[e.dataset.k,e]));el.replaceChildren(...L.map(([i,n,m,s,t])=>{const k=i+'_'+t;let e=old.get(k);if(!e){e=document.createElement('div');e.dataset.k=k;e.append(...['small','b','i'].map(x=>document.createElement(x)));e.children[0].textContent=n;e.children[0].style.color=G.ffa?FC[i]:i?'#ff9fca':'#ffd23f';e.children[1].textContent=m+'!'}e.children[2].textContent=s;return e}));
  el.classList.toggle('two',L.length>1);barSize(el)}
// đo chỗ cho bảng, chỉ đo khi đổi chữ hoặc nửa giây một lần cho nhẹ máy; màn dọc thì nằm dưới hàng nút Tạm dừng
function barSize(el){const h=$('hud'),c=$('cv').offsetTop,b=h.offsetTop+h.offsetHeight,p=document.documentElement.classList.contains('is-por')?$('bpause'):null,t=(p?Math.max(b,p.offsetTop+p.offsetHeight):b)+4;if(BN.t!==t)el.style.top=(BN.t=t)+'px';BN.hb=b-c;BN.mt=t-c;BN.mb=t-c+el.offsetHeight;BN.mw=el.offsetWidth}
// có người cao tới bảng (Linh khổng lồ, trùm) thì bảng dạt sang bên cho khỏi che mặt
function barSide(w,O){const m=BN.mw/2,L=[w/2,w-m-(D3?124:66),m+66].filter(x=>x-m>4&&x+m<w-4),bad=x=>O.reduce((s,o)=>s+(o[2]<BN.mb&&o[3]>BN.mt?Math.max(0,Math.min(o[1],x+m)-Math.max(o[0],x-m)):0),0);if(!L.length)L.push(w/2);
  const c=L[BN.at]??L[0];if(bad(c)>0){const b=L.map(bad),i=b.indexOf(Math.min(...b));if(b[i]<bad(c)-20)BN.at=i}else if(BN.at&&!bad(L[0]-0)&&BN.n%60===0)BN.at=0;const x=Math.round(L[BN.at]??L[0]);if(x!==BN.x)$('mv').style.left=(BN.x=x)+'px'}
// Chữ nổi luôn né lên trên đầu các võ sĩ, không đè lên người, không đè lên nhau. pos đổi vị trí trong sàn ra vị trí trên màn hình; f.sb là khung người
function drawPops(g,pos,w,tp){moveBar();const top=Math.max(tp,(BN.rows.length?BN.mb:BN.hb)+4),z0=Math.max(.72,Math.min(1.05,w/760))*(G.ffa?.8:1);
  const O=G.f.filter(f=>f.sb&&!f.dead).map(f=>[f.sb[0]-6,f.sb[1]+6,f.sb[2]-(G.demo?6:44),f.sb[3]]);
  if(BN.rows.length)barSide(w,O);g.textAlign='center';g.lineJoin='round';
  for(const p of G.pop){p.a++;const s=(p.n?25:30)*z0;g.font=`${s}px Bangers,"Be Vietnam Pro",sans-serif`;const tw=g.measureText(p.t).width+10,k=Math.min(1,(w-16)/tw),hw=tw*k/2,hh=s*.62,[px,py]=pos(p);
    const cx=x=>Math.max(hw+6,Math.min(w-hw-6,x)),hits=(x,y)=>O.find(o=>x+hw>o[0]&&x-hw<o[1]&&y+hh>o[2]&&y-hh<o[3]);let x=cx(px),y=Math.max(top+hh,py),o;
    for(let i=0;i<9&&(o=hits(x,y));i++)y=o[2]-hh-1;
    if(y<top+hh){y=top+hh;if(hits(x,y)){let b=null;for(let d=20;d<w&&b===null;d+=20)for(const q of[x-d,x+d])if(b===null&&q>hw+6&&q<w-hw-6&&!hits(q,y))b=q;if(b!==null)x=b;else if(p.n){p.a=99;continue}}}
    p.X=p.X===undefined?x:p.X+(x-p.X)*.25;p.Y=p.Y===undefined?y:p.Y+(y-p.Y)*.25;O.push([x-hw,x+hw,y-hh,y+hh]);
    const z=Math.min(1,p.a/5)*k;g.save();g.translate(p.X,p.Y);g.scale(z,z);g.textBaseline='middle';g.lineWidth=7*z0;g.strokeStyle='#2b1630';g.strokeText(p.t,0,0);g.fillStyle=p.c;g.fillText(p.t,0,0);g.restore()}
  G.pop=G.pop.filter(p=>p.a<(p.n?36:p.t.length>9?84:54))}
