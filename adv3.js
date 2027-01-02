// Vượt ải bản 3D: chỉ dựng hình. Luật chơi, nút bấm, lời phim nằm trong adv.js (giống hệt bản 2D); ở đây đọc ADV.A, ADV.CUT rồi vẽ.
import*as T from'./three.module.min.js';
import{M2}from'./canhnui.js';
import{U,wx,FILMX,HAYZ,ROWS,hutM,gateM,fieldM,birdM,ratM,dogM,catM,fenceM,flagM,chestM,balloonM,sackM,babyM,poleM,lanternM,HATS}from'./canhdong.js';
import{setup2}from'./nui3.js';import{setup3}from'./song3.js';import{ZW}from'./canhsong.js';
const INK='#2b1630',D2=Math.PI/180,mixN=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),cA=new T.Color(),cB=new T.Color();
const BOOK=()=>M2.sach();
export function setup(v){
const{scene,cam,C,hemi,sun,fill,fill2,ringG,V,fx,put,mesh,basic,stroke,line,dot,solid,glow,dots,halos,stars,layer,flat}=v,FX=wx(FILMX);
let KT='vuot',over=[],on=false,HZ=0,MK={},BY=0,now=0;
// ---------- Người của ải: dựng khi cần, rời Vượt ải thì bỏ ----------
const folk=new Map();
function folkOf(c,k=c.id){let P=folk.get(k);if(!P){P=v.make(c);P.top=P.owl?1.36:P.m.H*1.05;P.hold={};P.hats={};scene.add(P.root);folk.set(k,P)}P.u=now;return P}
// tóc gọn hơn bản 2D để lộ mắt
const hero=()=>folkOf({...ADV.lib.KIEN,do:{h:KT}},'kien'),tv=new T.Vector3();
function hat(P,k){for(const q in P.hats)P.hats[q].visible=q===k;if(k&&!P.hats[k]){const o=P.hats[k]=HATS[k]();o.scale.setScalar(P.m.hs*1.02);o.position.y=.2*P.m.hs;P.B[4].add(o)}}
const hand=(P,i=7)=>{P.root.updateMatrixWorld(true);return(P.B||P.tips)[i].getWorldPosition(tv.clone())};
const grip=o=>{o.position.set(0,-.07,0);o.rotation.set(0,0,-Math.PI/2);o.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),-.3))};
// đặt một người: x mét, face 1 nhìn phải, -1 nhìn trái; turn là góc quay mặt về phía người xem
function man(P,x,ps,face=1,mood='calm',o={}){P.root.visible=true;P.root.scale.setScalar(o.s||1);P.root.position.set(x,(o.y||0)+BY,o.z||0);P.root.rotation.set(0,face*(Math.PI/2-(o.turn??.95)),0);P.pose(ps,{air:!!o.air,flap:o.flap,nod:0});P.setMood(mood);const b=(tick+x*31|0)%230<7&&mood==='calm';if(b!==!!P.bl){P.bl=b;P.blink(b)}v.flash(P,false);v.holdItem(P,'liem',7,'liem',!!o.liem,grip);if(!P.owl)hat(P,o.hat);return P}
// ---------- Cảnh, ánh sáng theo giờ ----------
let todK='';
function tod(p,night){const w=v.world(),k=(p*40|0)+'/'+!!night;if(todK===k&&w.tk)return;todK=k;w.tk=1;fill.color.set('#ffffff');w.sky2(night);const q=cl((p-.7)/1.1,0,1);w.skyM.material.color.set('#ffffff').lerp(cA.set('#ffc890'),night?0:q*.8);
  w.sunC=night?'#c2ccff':'#'+cA.set('#fff1cc').lerp(cB.set('#ffb673'),q).getHexString();sun.intensity=night?1.5:2.9-q*.4;hemi.intensity=night?1.05:1.25-q*.15;hemi.color.set(night?'#9aa4f0':'#e2f2ff').lerp(cA.set('#ffd9b0'),night?0:q*.5);hemi.groundColor.set(night?'#4a4468':'#b9a058');
  fill.intensity=night?2.3:.9;scene.environmentIntensity=night?.2:.35;scene.fog.color.set(night?'#3a3a70':'#e4f0e0').lerp(cA.set('#ffd2a0'),night?0:q*.7)}
// Khung nhìn giống bản 2D: cx, vw, below tính theo đơn vị luật chơi, rồi đổi ra khoảng cách máy quay
function camera(w,h,cx,vw,below,lift,yaw,pit){
  const asp=w/h,port=asp<1.05,vf=port?46:34,t=Math.tan(vf*D2/2),d=vw/U/2/(t*asp),vh=vw/asp;cam.fov=vf;cam.aspect=asp;cam.clearViewOffset();C.m=2*d*t;
  const ty=(1-2*below/vh)*d*t*.985+lift/U,x=wx(cx);cam.position.set(x+Math.sin(yaw)*Math.cos(pit)*d,Math.max(.4,ty+Math.sin(pit)*d),Math.cos(yaw)*Math.cos(pit)*d);const sh=v.shakeCam();cam.lookAt(x+sh,ty,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  ringG.visible=false;fill.position.copy(cam.position).add(V(0,2,0));fill.target.position.set(x,1,0);const sw=cl(vw/U*.62,4.6,7.4);if(Math.abs(sun.shadow.camera.right-sw)>.3){Object.assign(sun.shadow.camera,{left:-sw,right:sw,top:sw,bottom:-sw});sun.shadow.camera.updateProjectionMatrix()}
  const L=v.world().light[2];sun.color.set(v.world().sunC);sun.target.position.set(x,0,0);sun.position.set(x+L[0]*1.3,L[1]*1.3,L[2]*1.3);v.world().camX=x;v.world().camY=lift/U;if(lift){sun.target.position.y+=lift/U;sun.position.y+=lift/U}for(const p of v.world().props)p.visible=true;MK={x,d,half:vw/U/2+1.6,ty,top:ty+d*t}}
const vis=(x,m=1.2)=>Math.abs(x-MK.x)<MK.half+m;
// ---------- Ruộng ----------
const m4=new T.Matrix4(),qt=new T.Quaternion(),eu=new T.Euler(),p3=new T.Vector3(),s3=new T.Vector3(),ZERO=new T.Matrix4().makeScale(0,0,0);
function field(F,off=0){const x0=wx(F.x+off),W=ADV.lib.FW/U;if(x0>MK.x+MK.half+.8||x0+W<MK.x-MK.half-.8)return;const g=fx('ruong'+F.i,()=>fieldM(F)),y=F.b/U,n=F.c.length;g.position.set(x0,y,0);const f=ADV.CUT?null:G.f[0];
  ROWS.forEach((z,r)=>F.c.forEach((c,k)=>{const i=r*n+k,j=((k*7+r*13+F.i*5)%10)/10,X=(c.x-F.x)/U+(j-.5)*.13+(r%2?.07:-.04),s=(r===4?.66:.98)*(.9+j*.22),h=c.s===1?(tick-c.c)/16:c.s?1:0;
    if(h>=1)g.rice.setMatrixAt(i,ZERO);else{const sh=c.by&&c.by.tg===c&&(c.by.st==='mo'||c.by.eat)?Math.sin(tick*.9+r)*.16:0,d=f?Math.abs(f.x-c.x):99,near=d<34&&f.y<50?(c.x-f.x)*.007:0,w=Math.sin(tick*.035+(c.x+r*40)*.02)*.07;eu.set(Math.cos(tick*.03+c.x)*.04+(r===3&&d<34?-.18:0),j*6,-(w+sh+near)-h*1.3,'ZYX');p3.set(X+h*.3,.1+h*(1-h)*1.6,z);m4.compose(p3,qt.setFromEuler(eu),s3.setScalar(s*(1-h*.6)));g.rice.setMatrixAt(i,m4)}
    if(c.s){m4.compose(p3.set(X,.1,z),qt.identity(),s3.setScalar(1.1));g.stub.setMatrixAt(i,m4)}else g.stub.setMatrixAt(i,ZERO)}));
  g.rice.instanceMatrix.needsUpdate=g.stub.instanceMatrix.needsUpdate=true;
  if(g.sign){g.sign.material.color.set(F.done?'#9df07a':'#ffffff');if(F.done&&F.i<20)for(const[k,x,z,s]of[[0,-.5,-.8,1.15],[1,.45,-.75,1.15],[2,0,-.55,1.35]])put('bo'+F.i+k,'bo',x0+W/2+x,y+.1,z,s*.85).rotation.y=k}}
// ---------- Con vật ----------
const turnTo=(face,a)=>face>0?-a:Math.PI+a,spread=e=>e.zz??=(ADV.lib.hz(e.x0,3)-.5)*.7;
function foe(e,i){const x=wx(e.x)+(e.flash?(tick%2?.03:-.03):0),y=e.y/U,k=e.k,z=!ADV.CUT&&ADV.A?.zm&&e.z!==undefined?ZW(e.z):spread(e),g=fx(k+i,{chim:birdM,chuot:ratM,cho:dogM}[k]);let s=k==='chim'?1.12:1.16;if(e.st==='di')s*=cl(1.25-e.t/70,.05,1);
  g.userData.mt.emissive.set(e.flash?'#ff5a3a':'#000000');g.userData.mt.emissiveIntensity=.5;g.scale.setScalar(s);g.position.set(x,y,z);g.rotation.set(0,turnTo(e.face,.42),0,'YXZ');
  if(e.st==='bay2'||e.st==='nem'){g.rotation.z=e.st==='nem'?Math.PI:-e.t*.5;g.position.y=y+.5*s;g.position.y-=Math.cos(g.rotation.z)*.3*s;g.position.z=.2}
  if(k==='chim'){const fly=e.st==='mo'?.1:1,a=Math.sin(tick*.8+e.x0)*.8*fly;g.W[0].rotation.x=-a+(fly<1?.9:0);g.W[1].rotation.x=a-(fly<1?.9:0);g.b.rotation.z=e.st==='bo'?-.5:e.st==='mo'?-Math.max(0,Math.sin(e.t*.35))*.7:.08;g.F.visible=e.st==='mo'}
  else if(k==='chuot'){const w=Math.sin((e.walk||0)*1.6)*.6;g.F.forEach((l,j)=>l.rotation.z=j===0||j===3?w:-w);g.b.rotation.z=e.st==='ngam'?.18:0;g.t.rotation.y=Math.sin(tick*.2+i)*.5;if(e.st==='chui'){g.position.y=y-.55*(1-ADV.lib.ss(e.t/26));if(e.t<0)g.visible=false}}
  else{const run=e.st==='lao',w=(e.walk||0)*1.5,a=Math.sin(w)*(run?.85:.35);g.F.forEach((l,j)=>l.rotation.z=j===0||j===3?a:-a);g.b.position.y=.68+(run?Math.abs(Math.cos(w))*.09:0);g.b.rotation.z=run?Math.sin(w*1)*.06:e.st==='gu'?-.1:0;g.h.rotation.z=e.st==='gu'?-.28:e.st==='tho'?-.22+Math.sin(tick*.3)*.05:0;g.j.visible=e.st==='gu'||run||e.st==='tho';g.j.rotation.z=run||e.st==='gu'?-.25:-.1;g.t.rotation.x=Math.sin(tick*(run?.5:.2))*.5;g.h.rotation.y=-.3*e.face}
  if(e.st==='di'&&k!=='chim')for(let j=0;j<3;j++){const a=tick*.15+j*2.1;dot(stars,x+Math.cos(a)*.3,y+ADV.lib.foeBox(e)[1]/U*1.2+.2,z+Math.sin(a)*.3,.5,'#ffffff',a)}
  if(['ngam','gu'].includes(e.st)&&e.t<36)over.push({k:'!',x,y:y+ADV.lib.foeBox(e)[1]/U*1.18+.28,z})}
function cat(b,x,y,face,z=-.9,s=1){const g=fx('meo',catM),t=b.t,cr=b.cr||0,sl=b.st==='ngu',sad=b.st==='thua'||b.st==='chay',diz=b.st==='thoang'||b.st==='choang',air=b.st==='nhay',mad=b.hp<b.max*.6,open=b.st==='gao'&&t>16||b.st==='day'||b.st==='tat'&&t>24&&t<44||air||b.open,H=cr*.55;
  g.userData.mt.emissive.set(b.flash?'#ff6a4a':'#000000');g.userData.mt.emissiveIntensity=.45;g.scale.setScalar(s);g.position.set(x+(b.flash?(tick%2?.04:-.04):0),y,z);g.rotation.set(0,turnTo(face,.4),0,'YXZ');
  const wig=b.st==='rinh'?Math.sin(t*.9)*.05:0,br=Math.sin(tick*.06)*.02;g.b.position.y=(sl?.66:1.18-H)+br;g.b.rotation.z=air?cl((b.vy||0)*.03,-.3,.3):b.st==='rinh'?-.1:0;g.b.rotation.y=wig;
  g.h.position.y=sl?.02:.72-cr*.25+(b.st==='gao'?.12:0);g.h.position.x=sl?1.25:1.12;g.h.rotation.set(diz?Math.sin(tick*.12)*.16:0,-.42*face,sad?-.22:b.st==='gao'&&t>16?.22:0);
  for(const k in g.E)g.E[k].visible=k===(sl?'nham':sad?'buon':diz?'xoay':mad?'gian':'mo');g.M1.visible=!!open;g.M2.visible=!open&&!sl;g.cr.visible=!sad;
  g.T3.forEach((q,i)=>q.rotation.set(0,Math.sin(tick*(diz?.03:.09)+i)*.35,sl?.1:-.28-i*.25));
  const run=b.st==='chay'?Math.sin(t*.7)*.8:0;g.F.forEach((q,i)=>{q.visible=!sl;q.scale.set(1,1-Math.min(.55,cr*.55),1);q.rotation.z=air?(i%2?.9:-.7):i===0||i===3?run:-run;q.position.y=-.3+H*.25});
  if(!sl&&(b.st==='tat'||b.st==='len')){const q=g.F[3],hit=ADV.lib.ss((t-28)/7),up=b.st==='tat'?ADV.lib.ss(t/22):ADV.lib.ss(t/20)*.6,bk=ADV.lib.ss((t-48)/14);q.rotation.z=mixN(mixN(2.5*up,1.12,hit),0,bk);const r=mixN(1+.25*up+.75*hit*(b.st==='tat'?1:.4),1,bk);q.scale.set(1+.2*hit*(1-bk),r,1+.2*hit*(1-bk));
    if(b.st==='tat'&&t>=28&&t<42)for(const[yy,o]of[[1.5,0],[1.1,.15],[.72,.05]])stroke(glow,[x+face*1.3,y+yy+.45,z+1.3+o],[x+face*2.4,y+yy-.15,z+1.3+o],.05*(1-(t-28)/14),'#ffffff')}
  if(diz)for(let i=0;i<5;i++){const a=tick*.09+i*1.257;dot(stars,x+face*1+Math.cos(a)*.85,y+3.05-H,z+Math.sin(a)*.85,.9,'#ffffff',a)}
  if(sl)for(let i=0;i<3;i++){const q=(tick*.008+i/3)%1;over.push({k:'Z',x:x+face*(1.5+q*.4),y:y+1.5+q*1,z:.4,a:Math.sin(q*3.14),s:.7+q})}
  if(sad)for(let i=0;i<6;i++){const q=(tick*.03+i/6)%1,a=hyp(g,i%2?1:-1);dot(dots,a.x+face*q*.1,a.y-q*.7,a.z+.05,.07-q*.03,'#7fd4ff')}return g}
const hyp=(g,s)=>{g.updateMatrixWorld(true);return g.h.localToWorld(tv.set(.8,.1,s*.34))};
// ---------- Đồ vật ----------
const flowerAt=(P,k='hoa')=>{const a=hand(P);put(k,'flower',a.x+.05,a.y+.1,a.z+.1,1.1).rotation.set(.5,0,-.2)};
const love=(x,y,t,n=6,z=.3)=>{for(let i=0;i<n;i++){const q=(t*.45+i/n)%1,o=put('tim'+i,'heart',x+Math.sin(i*2.4+q*5)*.46,y+q*1.3,z+Math.cos(i*3)*.2,(.45+ADV.lib.hz(i)*.35)*(1-q*q*.9));o.rotation.set(0,Math.sin(i+t)*.5,Math.sin(i+t)*.3)}};
const petals=(t,n=26)=>{for(let i=0;i<n;i++){const q=(t*.11+ADV.lib.hz(i))%1,x=MK.x+(((ADV.lib.hz(i,2)+q*.2)%1)-.5)*MK.half*2;dot(dots,x+Math.sin(t*2+i)*.15,mixN(MK.top,0,q),-1+ADV.lib.hz(i,3)*2.4,.045,['#ff8fc4','#ffd23f','#ff6f6f'][i%3])}};
function fireworks(t){for(let k=0;k<6;k++){const u=t*.5+k*.31,n=Math.floor(u),q=u-n,hz=ADV.lib.hz,Z=-9,w=MK.half*2.1,X=MK.x+(.05+.9*hz(n*7+k)-.5)*w,Y=3.6+hz(n*3+k,2)*Math.max(1.5,MK.top*1.3-3.6),c=['#ffd23f','#ff6f9f','#7fe9ff','#9dff8a','#ff9a3a','#d3b3ff'][(k+n)%6];if(q<.25){dot(dots,X,mixN(1,Y,ADV.lib.ss(q*4)),Z,.06,'#ffffff');continue}
  const p=(q-.25)/.75,r=(1-(1-p)**3)*2,s=.075*(1-p*p);for(let i=0;i<30;i++){const a=i*2.4,b=Math.acos(1-2*(i+.5)/30),x=X+Math.cos(a)*Math.sin(b)*r,y=Y+Math.cos(b)*r-r*p*.35,z=Z+Math.sin(a)*Math.sin(b)*r;dot(dots,x,y,z,s,i%5?c:'#ffffff');if(i%2)dot(halos,x,y,z,s*2.6,c)}}}
// ---------- Trận trong ải ----------
function play(g,w,h,dpr){const A=ADV.A,L=ADV.lib.LV1,f=G.f[0],land=w>h,asp=w/h,vw=(land?Math.max(820,500*asp):620)/ZOOM.v;
  if(!on||A!==A0){A0=A;C.yaw=0;C.to=null;C.pit=0;C.px=C.py=C.pz=0;HZ=0;A.cx=undefined}
  // chỉ dời ngang, và chỉ khi người chơi ra khỏi khoảng giữa
  const dz=land?70:34,B=A.boss&&A.lock&&A.boss.st!=='ngu'?A.boss:0,sp=A.talk&&!land?(A.talk.l[A.talk.i][0]==='k'?0:1):.5,look=B?f.x+Math.max(-vw*(A.talk?1:.3),Math.min(vw*(A.talk?1:.3),(B.x+B.face*60-f.x)*sp)):f.x+f.face*(land?60:70);if(!paused){const d=look-A.cam;if(Math.abs(d)>dz)A.cam+=(d-Math.sign(d)*dz)*.11}
  const mg=land?240:50;let lo=-mg-60+vw/2,hi=ADV.lib.LEN+mg+60-vw/2;if(A.lock){const[a,b]=A.lock;if(b-a+mg*2<=vw)lo=hi=(a+b)/2;else{lo=a-mg+vw/2;hi=b+mg-vw/2}}const wa=Math.max(lo,Math.min(hi,A.cam));if(A.cx===undefined)A.cx=wa;A.cx+=Math.max(-44,Math.min(44,wa-A.cx))*.35;if(!A.lock&&Math.abs(wa-A.cx)<22)A.cx=wa;
  A.cy=mixN(A.cy||0,f.b*(land?.75:.5),paused?0:.05);
  // hai ngón xoay, nghiêng được trong một khoảng; đi tiếp thì hình dời về giữa
  C.to=null;C.yaw=cl(C.yaw,-.75,.75);C.pit=cl(C.pit,-.14,.6);if(Math.abs(f.vx)>1)C.px*=.92,C.py*=.92;C.px=cl(C.px,-5,5);C.py=cl(C.py,-.6,1.6);C.pz=0;
  tod(Math.min(1.99,Math.max(0,f.x/ADV.lib.LEN*2.1)),0);camera(w,h,A.cx+C.px*U,vw,(land?A.zm?114:96:A.zm?164:150)/Math.sqrt(ZOOM.v),A.cy+C.py*U,C.yaw,(land?.2:.25)+C.pit);
  for(const F of A.fields)field(F);
  for(let z=1;z<3;z++){const x=wx(L.cp[z]);if(!vis(x))continue;const o=fx('co'+z,flagM),hi=A.z>=z;o.up=mixN(o.up??(hi?1:0),hi?1:0,.08);o.position.set(x,0,-1.25);o.cloth.position.y=mixN(.75,1.6,o.up);o.cloth.material.color.set(hi?'#3fae5a':'#b9b2bd');const p=o.cloth.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*6-tick*.12)*.07*p.getX(i));p.needsUpdate=true}
  A.chest.forEach((q,i)=>{const x=wx(q.x),y=q.b/U;if(!vis(x))return;const o=fx('hom'+i,chestM);o.op=mixN(o.op||0,q.o?1:0,.15);o.l.rotation.x=-1.9*o.op;const fl=q.b===128;o.position.set(x,y+(fl?Math.sin(tick*.05)*.04:0),fl?0:-.25);if(fl){fx('bong',balloonM).position.set(x,y+1.35+Math.sin(tick*.05)*.04,0);for(const s of[-1,1])stroke(solid,[x+s*.24,y+.4,0],[x,y+.95,0],.008,INK)}});
  A.food.forEach((q,i)=>{const x=wx(q.x);if(q.got||!vis(x))return;const y=(q.b+34)/U+Math.sin(tick*.08+q.x)*.05;put('an'+i,q.k,x,y,0,1.15).rotation.set(.15,tick*.03,0);dot(halos,x,y,0,.36,'#8a7a30')});
  if(A.lock)A.lock.forEach((x,i)=>{if(x!==L.arena[1]||A.boss)fx('rao'+i,fenceM).position.set(wx(x),Math.max(0,ADV.lib.landAt(x))/U,0)});
  const b=A.boss;if(b&&vis(wx(b.x),2.5)){cat(b,wx(b.x),b.y/U,b.face,A.zm&&b.st!=='ngu'?(A.bz=mixN(A.bz??-.9,ZW(b.z)-.2,.2)):-.9);if(b.st==='rinh'){const q=Math.min(1,b.t/30);for(const[k,r0,r1]of[['a',0,1],['b',.93,1]]){const m=fx('vo'+k,mesh(()=>r0?new T.RingGeometry(r0,r1,44):new T.CircleGeometry(1,44),()=>basic('#ff4b3e',{transparent:true,depthWrite:false})));m.rotation.x=-Math.PI/2;m.position.set(wx(b.tx),.04,A.zm?ZW(b.z):0);m.scale.set(1.6*(r0?1:q),1.25*(r0?1:q),1);m.material.opacity=r0?.9:.35+.2*Math.sin(b.t*.5)}}}
  const n={};for(const e of A.foes){const i=n[e.k]=(n[e.k]||0)+1;if(vis(wx(e.x)))foe(e,i)}
  for(const s of A.shot){const i=n.len=(n.len||0)+1;put('len'+i,'len',wx(s.x),(s.y+34)/U,A.zm?ZW(s.z):0,1).rotation.z=-s.r}
  // người chơi
  const P=f.own=hero(),hayOn=L.deck.some(d=>d[3]==='rom'&&f.b===d[2]&&f.x>d[0]-14&&f.x<d[1]+14);HZ=mixN(HZ,hayOn?HAYZ:A.zm?ZW(f.z):B&&f.b<20?.35:0,hayOn||A.zm?.3:.16);P.root.visible=true;
  if(A.phase==='win'){const j=Math.abs(Math.sin(A.pt*.13))*.36;man(P,wx(f.x),{...POSE.up,aF:[160+Math.sin(tick*.2)*12,8]},1,'win',{y:f.b/U+j,liem:1,turn:1.1,z:HZ});f.X=wx(f.x);f.top=f.b/U+1.8}
  else{layer(0,HZ,f.b/U);v.drawF(f,{y:f.y});flat()}
  if(A.zm)for(const p of G.proj)p.z3=p.z??f.z;v.projs();
  for(const q of A.bits){const x=wx(q.x),y=Math.max(.03,q.y/U),z=(q.r-3)*.16+(q.z?ZW(q.z):0),u=1-q.a/(q.k==='long'?90:54);if(q.k==='rom'){const a=q.r+q.a*.2,c=Math.cos(a)*.1*q.s,s=Math.sin(a)*.1*q.s;stroke(solid,[x-c,y-s,z],[x+c,y+s,z+c],.014*Math.min(1,u*3),q.r>3?'#f2b632':'#c9a63a')}else if(q.k==='nuoc')dot(dots,x,y,z,.06*q.s*u,'#bfefff');else if(q.k==='xu'){const i=n.xu=(n.xu||0)+1;put('xu'+i,'xu',x,y,z,.8*Math.min(1,u*3)).rotation.y=q.a*.3}else{const a=q.r+Math.sin(q.a*.15);stroke(solid,[x-Math.cos(a)*.08,y-Math.sin(a)*.08,z],[x+Math.cos(a)*.08,y+Math.sin(a)*.08,z],.024*q.s*Math.min(1,u*3),'#e9d2b0')}}
  v.dusts();v.finish();
  // ---------- chữ đè lên hình ----------
  const pr=(x,y,z)=>v.proj(x,y,z,w,h),z0=HZ,[hx,hy]=pr(wx(f.x),tot(f)/U,z0),[,ht]=pr(wx(f.x),tot(f)/U+1.75,z0),r=(hy-ht)*.2;f.sb=[hx-r,hx+r,ht,hy];
  g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);g.textAlign='center';g.lineJoin='round';marks(g,w,h);
  if(A.talk&&A.talk.t>8){const[k,t]=A.talk.l[A.talk.i];if(k==='k'){const[x,y]=pr(wx(f.x),f.b/U+2,z0);bub(g,w,h,x,y,t)}else if(b){const[x,y]=pr(wx(b.x)+b.face*1,b.y/U+(b.cr>.4?2.5:3.2),0);bub(g,w,h,x,y,t)}}
  const tp=w>h&&screen==='fight'?$('hud').offsetTop+$('hud').offsetHeight:INS.t;drawPops(g,p=>pr(wx(p.x),(GY-p.y)/U,p.z3?ZW(p.z3):0),w,tp);
  if(A.phase==='play'&&!A.lock&&f.hp>0&&A.num<10&&tick%60<38&&!A.fields.some(F=>!F.done&&f.x>F.x-60&&f.x<F.x+ADV.lib.FW+30)&&!(b&&b.st!=='ngu')){const back=f.x>L.cp[2]-240&&A.num<9&&A.z<2,x=back?44+INS.l:w-44-INS.r;g.save();g.translate(x,h*.42);if(back)g.scale(-1,1);const q=new Path2D('M-20 -9L2 -9L2 -22L24 0L2 22L2 9L-20 9Z');g.lineWidth=6;g.strokeStyle=INK;g.stroke(q);g.fillStyle='#ffd23f';g.fill(q);g.restore()}}
let A0=null,was=null;
function marks(g,w,h){for(const o of over){const[x,y]=v.proj(o.x,o.y,o.z||0,w,h);g.save();g.translate(x,y);g.globalAlpha=o.a??1;g.font=(o.f||34*(o.s||1))+'px Bangers,"Be Vietnam Pro",sans-serif';g.lineWidth=8;g.strokeStyle=INK;g.strokeText(o.t||o.k,0,0);g.fillStyle=o.c||(o.k==='!'?'#ff4b3e':'#fff');g.fillText(o.t||o.k,0,0);g.restore()}}
// bóng lời thoại, câu dài ngắt hai dòng cho vừa màn dọc
function bub(g,w,h,x,y,t){const z=w>h?1:1.02;g.font='800 17px "Be Vietnam Pro",sans-serif';const W0=Math.min(w/z-50,420),L=[''];for(const q of t.split(' ')){const n=L.length-1,s=L[n]?L[n]+' '+q:q;if(g.measureText(s).width>W0&&L[n])L.push(q);else L[n]=s}
  const m=Math.max(...L.map(l=>g.measureText(l).width))/2+15,H=L.length*23+14,X=cl(x,m*z+6,w-m*z-6),tx=cl((x-X)/z,-m+18,m-18);y=Math.max(y,(H+14)*z+(w>h?INS.t+40:0));g.save();g.translate(X,y);g.scale(z,z);g.textAlign='center';g.lineJoin='round';const P=new Path2D();P.roundRect(-m,-H-10,m*2,H,14);const q=new Path2D(`M${tx-9} -12L${tx} 4L${tx+10} -12Z`);g.lineWidth=6;g.strokeStyle=INK;g.stroke(P);g.stroke(q);g.fillStyle='#fff';g.fill(P);g.fill(q);g.fillStyle=INK;L.forEach((l,i)=>g.fillText(l,0,-H+12+i*23));g.restore()}
// ---------- Phim ngắn: mỗi cảnh một hàm theo giây t, thứ tự giống FILM trong adv.js. x tính bằng đơn vị luật chơi từ giữa màn hình ----------
let FC=FX;const X=x=>FC+x/U,S=()=>ADV.lib,who={k:()=>hero(),t:()=>folkOf(S().THUAN,'thuan'),b:()=>folkOf(S().TINH,'tinh'),kc:()=>folkOf({...S().KCUOI,silk:1},'kcuoi'),tc:()=>folkOf(S().TCUOI,'tcuoi'),cu:()=>folkOf(CHARS[byId('harry')],'cu'),l:i=>folkOf(S().LANG[i],'lang'+i)};
const at=(k,x,ps,face,m,o)=>man(typeof k==='string'?who[k]():k,X(x),ps,face,m,o);
const nha=(x,z=-3.8,s=.92)=>{const o=fx('nha',hutM);o.position.set(X(x),0,z);o.scale.setScalar(s)},cong=x=>fx('cong',()=>gateM('Cẩm Cơ','#4f8fd0')).position.set(X(x),0,-1.7);
const owl=(x,y,t,face=-1,s=.7)=>{const yy=Math.min(y/U,MK.top-.42-1.36*s-BY),Y=yy+BY+Math.sin(t*2.4)*.1,px=X(x);at('cu',x,{...POSE.idle,l:8,lF:[34,-60],lB:[20,-60]},face,Math.sin(t*1.3)>.2?'win':'calm',{y:Y-BY,z:.25,air:1,flap:Math.sin(t*13)*34,s});
  const hq=fx('hao',()=>{const q=new T.Mesh(new T.PlaneGeometry(1,1),basic('#ffe9a0',{transparent:true,depthWrite:false,fog:false}));const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),G1=g.createRadialGradient(64,64,10,64,64,64);G1.addColorStop(0,'#ffffffee');G1.addColorStop(.55,'#ffe98acc');G1.addColorStop(.8,'#ffd23f55');G1.addColorStop(1,'#ffd23f00');g.fillStyle=G1;g.fillRect(0,0,128,128);q.material.map=new T.CanvasTexture(c);return q});hq.position.set(px,Y+.62*s,-.5);hq.scale.setScalar(2.9*s);
  for(let i=0;i<5;i++){const a=t*1.1+i*1.257;dot(stars,px+Math.cos(a)*1.15*s,Y+(.66+Math.sin(a)*1)*s,.1,(.34+.14*Math.sin(t*4+i))*s,'#ffffff',a)}
  const bk=fx('sach',BOOK);bk.position.set(px+face*.5*s,Y+.34*s,.62);bk.rotation.set(.75,face*.25,Math.sin(t*2)*.06);bk.scale.setScalar(1.15*s)};
const sacks=(x,n)=>{for(let i=0;i<n;i++){const r=i<4?0:i<7?1:i<9?2:3,k=i-[0,4,7,9][r];const o=fx('bao'+i,sackM);o.position.set(X(x+k*46+r*23),r*.42,-1);o.rotation.y=(i*.7)%.5-.25}};
const baby=(P,cry,up=0)=>{const o=fx('be',babyM),a=hand(P,7),b=hand(P,10),t=ADV.CUT.at;o.position.set((a.x+b.x)/2,(a.y+b.y)/2+.14+up*.45,(a.z+b.z)/2+.1);o.rotation.set(0,-.25,.12+Math.sin(t*5)*(cry?.06:.02));o.scale.setScalar(1.25);o.y.visible=!!cry;o.n.visible=!cry};
const RU=[...Array(5)].map((_,i)=>({i:30+i,x:-760+i*312,b:0,done:0,c:[...Array(12)].map((_,k)=>({x:-746+i*312+k*272/11,s:0}))}));
const K={T,U,wx,over:()=>over,folkOf,man,tod,camera,vis,field,turnTo,foe,hand,love:(...a)=>love(...a),petals,fireworks,at:(...a)=>at(...a),nha:(...a)=>nha(...a),owl:(...a)=>owl(...a),baby:(...a)=>baby(...a),strings:()=>strings(),X:x=>X(x),who,RU,marks:(...a)=>marks(...a),bub:(...a)=>bub(...a),mk:()=>MK,grip,hero},K2=setup2(v,K),K3=setup3(v,Object.assign(K,{h:K2.h}));
const FILM3={...K2.films,...K3.films,mo:[
 {y:.16,d(t){nha(-130);at('k',70,t%3<1.6?{...POSE.up,aB:[20,100],l:-3}:S().stand(t),1,'win',{liem:1});owl(-60+Math.min(t,2)*20,250,t,1)}},
 {y:-.1,d(t){cong(MK.half>4?-250:-40);const x=Math.min(-60,-260+t*80),P=at('k',x,x<-60?S().wk(t):S().ask(t),1,'calm',{turn:.5});if(x>=-60)flowerAt(P);at('t',120,S().hug,-1,'win');if(t>2.4)love(X(40),1.9,t,4)}},
 {y:.05,d(t){nha(150);at('t',190,S().stand(t,1),-1,'calm',{z:-.5});at('b',80,S().point(t),-1,'angry',{turn:.55});at('k',-110,S().stand(t),1,t<1?'hurt':'calm')}},
 {y:-.14,d(t){nha(150);at('t',190,S().clap(t),-1,'win',{z:-.5});at('b',90,S().stand(t),-1,'calm');const j=Math.abs(Math.sin(t*5))*.21;at('k',-100,S().yay(t),1,'win',{y:t<2.4?j:0,liem:1})}},
 {p:.9,y:.12,d(t){for(const F of RU)field(F,FILMX);const q=S().ss((t-2)/1);if(t>1.8)cat({cr:0,t:20,st:'gao',hp:1,max:1,vy:0},X(95),-3.1*(1-q),-1,-2.3,1.05);for(let i=0;i<3;i++){const e={k:'chim',x:FILMX-215+i*68+Math.sin(t*2+i)*14,y:Math.min(250+i%2*40,(MK.top-1.15)*U),x0:i*3,st:'bay',t:60,face:1,zz:.6};foe(e,i+1)}owl(-120,110,t,1,.62)}}],
ket:[
 {p:1.3,y:.1,d(t){cong(30);sacks(90,Math.min(9,2+t*3|0));const x=Math.min(-50,-280+t*90),P=at('k',x,{...(x<-50?S().wk(t):S().stand(t)),aF:[150,60],aB:[-60,-40]},1,'win',{turn:.6}),o=fx('ganh',poleM),s=x<-50?Math.sin(t*9)*.05:0;o.position.set(X(x),P.m.sh+.04+s*.3,.0);o.rotation.set(0,-.6,0);o.K.forEach((k,i)=>{k.position.y=-.06+(i?s:-s);k.rotation.z=s});at('b',110,t>2?S().yay(t):S().stand(t),-1,t>2?'win':'calm')}},
 {p:1.3,y:-.12,d(t){nha(-170);sacks(150,9);at('k',-120,S().yay(t),1,'win',{y:Math.abs(Math.sin(t*6))*.23});at('b',0,S().clap(t),-1,'win');at('t',110,S().hug,-1,'win');love(X(110),1.8,t,4)}},
 {n:1,y:.1,d(t){nha(0,-4.2,1.25);strings();fireworks(t);S().LANG.forEach((c,i)=>{const s=i%2?1:-1;at(who.l(i),s*(150+(i>>1)*75),S().clap(t,i),-s,'win',{hat:i===1||i===2?'non':0,z:-.35})});at('kc',-46,{...S().stand(t),aF:[40,30]},1,'win',{hat:'vanK'});at('tc',46,{...S().stand(t,1),aF:[40,30]},-1,'win',{hat:'vanT'});petals(t)}},
 {n:1,y:0,z:1.5,d(t){nha(0,-4.2,1.25);strings();fireworks(t+5);const k=S().ss((t-2.2)/.7),x=mixN(62,24,k),b=k*(4+Math.sin(t*8)*1.5),a=at('kc',-x,{...S().ask(t),l:4+b,...(k>.5?{aF:[60,40],aB:[50,50]}:{})},1,k>.5?'win':'calm',{hat:'vanK',turn:mixN(.6,.22,k)}),c=at('tc',x,{...S().hug,l:3+b},-1,'win',{hat:'vanT',turn:mixN(.6,.22,k)});flowerAt(k<.5?a:c);if(k>.5){love(FX,1.95,t,8);const s=t*2%2|0;over.push({t:'Chụt!',c:'#ff9fd0',f:38,x:X(s?66:-66),y:2.35})}}},
 {y:.14,d(t){nha(-90);baby(at('t',-30,S().hug,1,'win',{turn:1}),1);at('k',100,S().yay(t),-1,'win',{y:Math.abs(Math.sin(t*6))*.17});if(t%1.2<.8)over.push({bub:'Oe oe!',x:X(26),y:1.75});owl(165,250,t,-1,.62)}},
 {y:-.1,d(t){nha(-90);const up=S().ss(Math.sin(t*1.6)*1.4+.5);baby(at('k',-14,{...POSE.up,l:-4,aF:[mixN(70,150,up),mixN(50,14,up)],aB:[mixN(70,150,up),mixN(50,14,up)]},1,'win',{turn:1}),0,up);at('t',115,S().clap(t),-1,'win');love(X(50),2.1,t,6);petals(t,16);owl(-150,240,t,1,.62)}}]};
function strings(){for(let i=-6;i<7;i++){const x=i*85,y=2.72-Math.abs(i%2)*.14;stroke(solid,[X(x-42),2.9,-1.6],[X(x),y,-1.6],.01,'#3a2418');stroke(solid,[X(x),y,-1.6],[X(x+42),2.9,-1.6],.01,'#3a2418');const o=fx('den'+(i+6),lanternM);o.position.set(X(x),y-.28,-1.6);o.rotation.z=Math.sin(tick*.04+i)*.06;dot(halos,X(x),y-.28,-1.6,.34,'#a83010')}}
function movie(g,w,h,dpr){const U1=ADV.CUT,c=FILM3[U1.k][U1.i],t=U1.at,land=w>h;G.shake=0;const q0=t/12,vw=(land?Math.max(640,360*w/h):470)*(1-Math.min(.06,t*.007))/(c.zm||1);
  if(!c.w)tod(c.p||0,c.n);else(c.w===3?K3:K2).tod(c.cx);FC=c.w?wx(c.cx):FX;BY=(c.by||0)/U;camera(w,h,c.w?c.cx:FILMX,vw,land?104:330,c.by||0,c.y*(1-q0*1.6),land?.13:.1);c.d(t,BY);v.finish();BY=0;
  g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);g.textAlign='center';g.lineJoin='round';for(const o of over)if(o.bub){const[x,y]=v.proj(o.x,o.y,0,w,h);bub(g,w,h,x,y,o.bub)}over=over.filter(o=>!o.bub);marks(g,w,h);
  const q=Math.max(0,1-U1.t/14);if(q){g.fillStyle=`rgba(43,22,48,${q})`;g.fillRect(0,0,w,h)}
  // dựng sẵn người của cảnh sau trong lúc đang chiếu, để sang cảnh không khựng
  if(U1.t>20&&U1.t%12===0){const need={mo:['t','b'],ket:['b','t','kc','tc',0,1,2,3],mo2:['k','t','cu'],ket2:['t','b',0,1,2,3],mo3:['q3','o3','cu','k3','t3',1,3],ket3:['q3','o3','k3','t3','lv','cu']}[U1.k];for(const k of need){const key=typeof k==='number'?'lang'+k:{k:'kien',t:'thuan',b:'tinh',kc:'kcuoi',tc:'tcuoi',cu:'cu'}[k]||k;if(!folk.has(key)){(typeof k==='number'?who.l(k):who[k]()).root.visible=false;break}}}}
return{
 draw(g,w,h,dpr){const cut=ADV.CUT;if(!cut&&!(G?.adv&&ADV.A))return;over=[];if(!cut)G.adv===ADV.A||(G.adv=ADV.A);now++;const nz=cut?FILM3[cut.k][cut.i].w||0:ADV.A.n===3?3:ADV.A.n===2?1:0;v.begin(['dong','nui',0,'song'][nz],w,h);if(nz!==was){was=nz;todK=''}v.hideCast();for(const P of v.fans?.()||[])P.root.visible=false;for(const P of folk.values())P.root.visible=false;cut?movie(g,w,h,dpr):ADV.A.n===3?K3.play(g,w,h,dpr):ADV.A.n===2?K2.play(g,w,h,dpr):play(g,w,h,dpr);if(!cut)for(const[k,P]of folk)if(k!=='kien'&&P.u<now-90){P.root.removeFromParent();P.dispose();folk.delete(k)}on=true},
 leave(){if(!on)return;on=false;fill.intensity=.9;A0=null;todK='';K2.leave();K3.leave();was=null;ringG.visible=true;for(const P of folk.values()){P.root.removeFromParent();P.dispose()}folk.clear();C.yaw=0;C.pit=0;C.px=C.py=C.pz=0;C.dist=0}}}
