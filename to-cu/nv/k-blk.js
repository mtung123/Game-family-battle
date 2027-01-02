import*as T from'./three.module.min.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),TAU=Math.PI*2;
export const mat=(c,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:.66,clearcoat:.12,clearcoatRoughness:.5,...o});
const gold=()=>mat('#ffc62e',{metalness:.75,roughness:.28});
function weldN(g){g.computeVertexNormals();const p=g.attributes.position,n=g.attributes.normal,m=new Map(),k=i=>Math.round(p.getX(i)*1e4)+','+Math.round(p.getY(i)*1e4)+','+Math.round(p.getZ(i)*1e4);
 for(let i=0;i<p.count;i++){const q=k(i),v=m.get(q)||V(0,0,0);v.x+=n.getX(i);v.y+=n.getY(i);v.z+=n.getZ(i);m.set(q,v)}
 for(let i=0;i<p.count;i++){const v=m.get(k(i)).clone().normalize();n.setXYZ(i,v.x,v.y,v.z)}return g}
// khối bo góc; f(v) bóp méo; decal: uv phẳng, nửa trái = mặt trước, nửa phải = mặt sau
export function rbox(w,h,d,r=.06,f,decal){const k=4,n=2*k+(f?4:1);let g=new T.BoxGeometry(1,1,1,n,n,n);const p=g.attributes.position,N=g.attributes.normal;r=Math.min(r,w/2,h/2,d/2);
 const at=(t,s)=>{const i=Math.round((t+.5)*n);return i<=k?-s/2+r*(i/k):i>=n-k?s/2-r*((n-i)/k):-s/2+r+(s-2*r)*(i-k)/(n-2*k)};
 for(let i=0;i<p.count;i++){const v=V(at(p.getX(i),w),at(p.getY(i),h),at(p.getZ(i),d)),c=v.clone();c.x=T.MathUtils.clamp(c.x,-w/2+r,w/2-r);c.y=T.MathUtils.clamp(c.y,-h/2+r,h/2-r);c.z=T.MathUtils.clamp(c.z,-d/2+r,d/2-r);const q=v.sub(c).normalize();N.setXYZ(i,q.x,q.y,q.z);c.addScaledVector(q,r);if(f)f(c);p.setXYZ(i,c.x,c.y,c.z)}
 if(f)weldN(g);
 if(decal){g=g.toNonIndexed();const P=g.attributes.position,u=g.attributes.uv;g.computeBoundingBox();const b=g.boundingBox,W=b.max.x-b.min.x,H=b.max.y-b.min.y;for(let i=0;i<P.count;i+=3){const z=P.getZ(i)+P.getZ(i+1)+P.getZ(i+2)>=0;for(let j=i;j<i+3;j++){let x=(P.getX(j)-b.min.x)/W;if(!z)x=1-x;u.setXY(j,(z?0:.5)+T.MathUtils.clamp(x,.004,.996)*.5,(P.getY(j)-b.min.y)/H)}}}
 return g}
export const mesh=(g,m,x=0,y=0,z=0,par)=>{const o=new T.Mesh(g,typeof m==='string'?mat(m):m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;par&&par.add(o);return o};
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
// lọn tóc dày, nhọn dần
export function lock(pts,r,o={}){const c=new T.CatmullRomCurve3(pts.map(p=>V(...p))),n=16,m=14,pos=[],idx=[],fl=o.flat||.62,tip=o.tip??.04;let ref=V(...(o.ref||[0,0,1]));
 for(let i=0;i<=n;i++){const t=i/n,q=c.getPoint(t),d=c.getTangent(t),s=V(0,0,0).crossVectors(d,ref);if(s.length()<1e-3)s.set(1,0,0);s.normalize();const u=V(0,0,0).crossVectors(s,d).normalize();let k=o.round?1:Math.pow(1-t,.55)*(1-tip)+tip;k*=Math.min(1,Math.sqrt(t*5+.02));if(o.round)k*=Math.min(1,Math.sqrt((1-t)*6+.005));
  for(let j=0;j<=m;j++){const a=j/m*TAU,x=Math.cos(a),y=Math.sin(a),e=.75,X=Math.sign(x)*Math.pow(Math.abs(x),e)*r*k,Y=Math.sign(y)*Math.pow(Math.abs(y),e)*r*k*fl;pos.push(q.x+s.x*X+u.x*Y,q.y+s.y*X+u.y*Y,q.z+s.z*X+u.z*Y)}}
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;idx.push(a,b,a+1,b,b+1,a+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);return weldN(g)}
export const lathe=(pts,seg=40,f)=>{const g=new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),seg);if(f){const p=g.attributes.position;for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i),p.getZ(i));f(v);p.setXYZ(i,v.x,v.y,v.z)}weldN(g)}return g};
const ds=m=>{m.side=T.DoubleSide;return m};
function star(g,x,y,r,n=5,q=.45){g.beginPath();for(let i=0;i<n*2;i++){const a=i/n*Math.PI-Math.PI/2,k=i%2?r*q:r;g.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k)}g.closePath();g.fill()}
export const heartShape=(s=1)=>{const h=new T.Shape();h.moveTo(0,-.5*s);h.bezierCurveTo(-.75*s,0,-.5*s,.55*s,0,.22*s);h.bezierCurveTo(.5*s,.55*s,.75*s,0,0,-.5*s);return h};
export const extr=(s,d,b=.03)=>{const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:4,curveSegments:20});g.translate(0,0,-d/2);return g};

// ---- mặt: vẽ phẳng, mắt to bóng
function face(c){return cv(2048,1024,(g,W,H)=>{const S=H;g.fillStyle=c.sk;g.fillRect(0,0,W,H);const f=c.f,cx=S/2,ey=S*(f.ey||.55);
 const soft=(x,y,r,co,a)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,co+a);q.addColorStop(1,co+'00');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)};
 for(const s of[-1,1]){const x=cx+s*S*.15,ew=S*(f.ew||.034),eh=S*(f.eh||.066);soft(cx+s*S*.27,ey+S*.13,S*.09,f.bl||'#ff6b5e',f.ba||'66');
  if(f.mood==='hurt'){g.strokeStyle='#1d1418';g.lineWidth=S*.03;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(x+s*S*.05,ey-S*.05);g.lineTo(x-s*S*.045,ey);g.lineTo(x+s*S*.05,ey+S*.05);g.stroke()}
  else{g.fillStyle='#1d1418';g.beginPath();g.ellipse(x,ey,ew,eh,0,0,TAU);g.fill();if(f.ic){g.save();g.clip();const q=g.createLinearGradient(0,ey,0,ey+eh);q.addColorStop(0,f.ic+'00');q.addColorStop(1,f.ic);g.fillStyle=q;g.fillRect(x-ew,ey,ew*2,eh);g.restore()}g.fillStyle='#fff';g.beginPath();g.ellipse(x-ew*.25,ey-eh*.45,ew*(f.ic?.4:.3),eh*(f.ic?.26:.2),0,0,TAU);g.fill();if(f.ic){g.globalAlpha=.8;g.beginPath();g.arc(x+ew*.3,ey+eh*.4,ew*.2,0,TAU);g.fill();g.globalAlpha=1}
   if(f.lash){g.strokeStyle='#1d1418';g.lineCap='round';g.lineWidth=S*.016;for(const[a,l]of[[.95,.05],[.5,.055],[.1,.045]]){const A=s>0?-a:Math.PI+a,px=x+Math.cos(A)*ew*.95,py=ey+Math.sin(A)*eh*.95;g.beginPath();g.moveTo(px,py);g.quadraticCurveTo(px+s*S*l*.6,py-S*.002,px+s*S*l,py-S*l*.55);g.stroke()}}}
  g.strokeStyle=f.bc||'#2b1a18';g.lineCap='round';g.lineWidth=S*(f.bt||.026);const by=ey-eh-S*(f.bg||.06),an=(f.an||0)*S;g.beginPath();g.moveTo(x-s*S*.05,by+an);g.quadraticCurveTo(x,by-S*.022,x+s*S*.07,by+S*.01-an*.35);g.stroke();
  if(f.old){g.strokeStyle='#b9805c';g.lineWidth=S*.011;for(const d of[-1,0,1]){g.beginPath();g.moveTo(x+s*S*.085,ey+d*S*.02);g.lineTo(x+s*S*.125,ey+d*S*.036);g.stroke()}g.beginPath();g.arc(x,ey+S*.045,S*.05,.5,Math.PI-.5);g.stroke();g.beginPath();g.moveTo(cx+s*S*.1,ey+S*.15);g.quadraticCurveTo(cx+s*S*.155,ey+S*.19,cx+s*S*.15,ey+S*.25);g.stroke()}}
 
 const my=ey+S*(f.my||.155),mw=S*(f.mw||.08);g.strokeStyle='#5a2023';g.lineWidth=S*.018;
 if(f.m==='open'){g.fillStyle='#7c1f2c';g.beginPath();g.moveTo(cx-mw,my);g.quadraticCurveTo(cx,my+S*.012,cx+mw,my);g.bezierCurveTo(cx+mw*.95,my+S*.135,cx-mw*.95,my+S*.135,cx-mw,my);g.closePath();g.fill();g.save();g.clip();g.fillStyle='#fff';g.fillRect(cx-mw,my-S*.01,mw*2,S*.036);g.fillStyle='#ff7c86';g.beginPath();g.ellipse(cx,my+S*.1,mw*.6,S*.035,0,0,TAU);g.fill();g.restore();g.lineJoin='round';g.lineWidth=S*.013;if(f.lip){g.strokeStyle=f.lip;g.lineWidth=S*.02}g.stroke()}
 else if(f.m==='wail'){g.fillStyle='#7c1f2c';g.beginPath();g.ellipse(cx,my+S*.03,mw*.8,S*.075,0,0,TAU);g.fill();g.fillStyle='#ff7c86';g.beginPath();g.ellipse(cx,my+S*.075,mw*.5,S*.03,0,0,TAU);g.fill()}
 else if(f.m==='lips'){g.fillStyle=f.lip;g.beginPath();g.moveTo(cx-mw*.8,my);g.quadraticCurveTo(cx-mw*.3,my-S*.035,cx,my-S*.016);g.quadraticCurveTo(cx+mw*.3,my-S*.035,cx+mw*.8,my);g.quadraticCurveTo(cx,my+S*.065,cx-mw*.8,my);g.fill();g.strokeStyle='#00000055';g.lineWidth=S*.008;g.beginPath();g.moveTo(cx-mw*.7,my);g.quadraticCurveTo(cx,my+S*.014,cx+mw*.7,my);g.stroke()}
 else if(f.m==='smirk'){g.beginPath();g.moveTo(cx-mw*.8,my+S*.008);g.quadraticCurveTo(cx+mw*.2,my+S*.045,cx+mw,my-S*.02);g.stroke()}
 else{g.beginPath();g.moveTo(cx-mw,my);g.quadraticCurveTo(cx,my+S*.07,cx+mw,my);g.stroke()}
})}
const shirt=(base,fr,bk)=>cv(2048,1024,(g)=>{g.fillStyle=base;g.fillRect(0,0,2048,1024);g.save();fr&&fr(g,1024);g.restore();if(bk){g.translate(1024,0);bk(g,1024)}});

export function person(c){
 const k=c.kid?.8:1,fat=c.fat||1,LH=(c.kid?.46:.66),TH=c.kid?.5:.62,TW=(c.fem?.52:.62)*k*fat,TD=.34*k*(c.fat?1.55:1),HW=.6*(c.kid?.98:1),HH=.55*(c.kid?.98:1),HD=.56,AW=.215*k*(c.fat?1.15:1),AL=TH*.98;
 const P={root:new T.Group(),c},R=P.root;const sk=()=>mat(c.sk,{roughness:.62,clearcoat:.12}),hm=()=>mat(c.hc,{roughness:.42,clearcoat:.5});P.hm=hm;
 const hip=P.hip=new T.Group();hip.position.y=LH;R.add(hip);const body=P.body=new T.Group();hip.add(body);
 const bulge=c.fat?v=>{const t=(v.y/TH+.5),b=Math.sin(Math.min(1,t*1.15)*Math.PI);v.z*=1+.34*b*(v.z>0?1:.3);v.x*=1+.13*b}:v=>{const t=v.y/TH+.5;v.x*=c.fem?.84+.16*Math.abs(t*1.6-.6):.92+.1*t};
 P.torso=mesh(rbox(TW,TH,TD,.085,bulge,1),c.tex?mat('#fff',{map:c.tex}):c.top,0,TH/2,0,body);
 mesh(new T.CylinderGeometry(.1*k,.11*k,.1,20),sk(),0,TH+.03,0,body);
 const head=P.head=new T.Group();head.position.y=TH+.055;body.add(head);const H=P.H=new T.Group();H.position.y=HH/2;head.add(H);
 mesh(rbox(HW,HH,HD,.2,v=>{if(v.y<0)v.x*=1-.07*(-v.y/(HH/2))},1),mat('#fff',{map:face(c),roughness:.6,clearcoat:.12}),0,0,0,H);
 for(const s of[-1,1])mesh(rbox(.07,.14,.1,.034),sk(),s*(HW/2+.012),-.03,0,H);
 P.dim={HW,HH,HD,TW,TH,TD,LH,AW,k};
 P.arms=[-1,1].map(s=>{const a=new T.Group();a.position.set(s*(TW/2+AW/2+.012+(c.fat?-.01:0)),TH-AW*.55,0);body.add(a);const sl=c.sleeve||c.top,long=c.long;
  mesh(rbox(AW,AL*.52,AW*1.04,.07),long||c.sl!==0?sl:sk(),0,-AL*.52/2+AW*.5,0,a);if(!long)mesh(rbox(AW*.86,AL*.5,AW*.9,.06),sk(),0,-AL*.3,0,a);
  const e=new T.Group();e.position.y=-AL*.46+AW*.18;a.add(e);mesh(rbox(AW*(long?.98:.86),AL*.44,AW*(long?1.02:.9),.06),long?sl:sk(),0,-AL*.17,0,e);if(long)mesh(rbox(AW*1.1,.075,AW*1.14,.032),c.cuff||sl,0,-AL*.33,0,e);else if(!c.puff)mesh(rbox(AW*1.1,.07,AW*1.14,.03),c.cuff||sl,0,-AL*.52+AW*.5+.03,0,a);
  const h=new T.Group();h.position.y=-AL*.46;e.add(h);mesh(rbox(AW*.92,AW*.95,AW*.98,.065),sk(),0,0,0,h);mesh(rbox(.06*k,.1*k,.07*k,.028),sk(),-s*AW*.42,.02,AW*.42,h).rotation.x=.5;a.e=e;a.h=h;a.s=s;return a});
 const LW=(c.fem?.2:.27)*k*(c.fat?1.18:1);P.legs=[-1,1].map(s=>{const l=new T.Group();l.position.set(s*(c.fem?.125*k:TW/4+.005),.03,0);hip.add(l);const bt=c.bot,hl=LH*.5;
  mesh(rbox(LW,hl+.1,LW*1.06,.07),bt||sk(),0,-hl/2+.02,0,l);const n=new T.Group();n.position.y=-hl+.02;l.add(n);mesh(rbox(LW*(c.short?.8:.97),hl,LW*(c.short?.84:1.02),.065),c.short||!bt?(c.sock||sk()):bt,0,-hl*.42,0,n);if(c.short&&bt)mesh(rbox(LW*1.07,.1,LW*1.13,.04),bt,0,.03,0,n);
  const f=new T.Group();f.position.set(0,-hl+.005+.04,0);n.add(f);if(bt&&!c.short)mesh(rbox(LW*1.12,.1,LW*1.18,.045),bt,0,-hl*.72,0,n);mesh(rbox(LW*1.08,.15,LW*1.6,.07,v=>{if(v.z>0)v.y-=Math.max(0,v.y)*v.z/LW*.3}),c.shoe,0,.035,LW*.26,f);mesh(rbox(LW*1.14,.06,LW*1.7,.028),c.sole||'#ffffff',0,-.035,LW*.26,f);mesh(rbox(LW*.9,.05,.07,.02),c.toe||c.sole||'#fff',0,.005,LW*1.07,f);if(c.lace)for(let i=0;i<3;i++){const q=mesh(rbox(LW*.62,.022,.03,.01),c.lace,0,.108-i*.02,LW*(.28+i*.19),f);q.rotation.x=.35}l.n=n;l.f=f;l.s=s;return l});
 c.dress&&c.dress(P);c.hair(P,H,HW,HH,HD);c.extra&&c.extra(P);
 P.pose=o=>{const A=(a,q=[0,0,0,0])=>{a.rotation.set(-q[0],q[2]||0,a.s*(q[1]||0));a.e.rotation.set(-(q[3]||0),0,a.s*(q[4]||0))};A(P.arms[0],o.aR);A(P.arms[1],o.aL);const L=(l,q=[0,0,0])=>{l.rotation.set(-q[0],q[3]||0,l.s*(q[1]||0));l.n.rotation.x=q[2]||0;l.f.rotation.x=q[4]||0};L(P.legs[0],o.lR);L(P.legs[1],o.lL);body.rotation.set(...(o.b||[0,0,0]));head.rotation.set(...(o.h||[0,0,0]));hip.position.y=LH;R.updateMatrixWorld(true);let m=1e9;for(const l of P.legs){const b=new T.Box3().setFromObject(l.f);m=Math.min(m,b.min.y)}hip.position.y=LH-(m-R.position.y)/R.scale.y;return P};
 return P}

// ---- phụ kiện
const capHair=(H,m,W,HH,D,o={})=>{mesh(rbox(W+.08,HH*.5,D+.07,.17),m,0,HH*.34,-.015,H);mesh(rbox(W+.075,HH*(o.back||.9),.2,.09),m,0,HH*(.5-(o.back||.9)/2),-D/2+.03,H);if(o.side!==0)for(const s of[-1,1])mesh(rbox(.09,HH*(o.side||.42),D*.55,.04),m,s*(W/2+.012),HH*.18,-D*.18,H)};
export const mop=(H,m,o)=>{const R=(()=>{let a=o.seed||11;return()=>(a=(a*16807)%2147483647)/2147483647})(),n=o.n||15;for(let i=0;i<n;i++){const a=i/n*TAU+(R()-.5)*.15,f=Math.max(0,Math.sin(a)),sw=(o.sweep||0)*(.5+f*.8),k=1.0+R()*.06,l=o.len(a)+(R()-.5)*(o.jit??.07);mesh(lock([[Math.cos(a)*.03+(o.px||0),.3,Math.sin(a)*.03-.06],[Math.cos(a+sw*.4)*.19+(o.px||0)*.5,.375+(o.lift||0)*(.6+R()*.8),Math.sin(a+sw*.4)*.19-.02],[Math.cos(a+sw)*.345*k,.25+(o.lift||0)*.5,Math.sin(a+sw)*.325*k],[Math.cos(a+sw*1.25)*.365*k,l,Math.sin(a+sw*1.25)*.335*k]],(o.r||.115)*(.9+R()*.25),{ref:[Math.cos(a),.6,Math.sin(a)],flat:.62,tip:.1}),m,0,0,0,H)}};
const glasses=(H,W,D,col)=>{const m=()=>mat(col,{roughness:.25});for(const s of[-1,1]){const g=mesh(new T.TorusGeometry(.093,.0135,12,36),m(),s*.118,-.03,D/2+.03,H);g.scale.set(1,.88,1);mesh(new T.CircleGeometry(.088,32),new T.MeshPhysicalMaterial({color:'#dff3ff',transparent:true,opacity:.16,roughness:.05}),s*.118,-.03,D/2+.031,H).castShadow=false;mesh(rbox(.014,.016,.3,.006),m(),s*(W/2+.022),-.01,D/2-.13,H)}mesh(rbox(.05,.016,.016,.006),m(),0,-.02,D/2+.034,H)};
export function bow(col,s=1){const g=new T.Group();for(const d of[-1,1]){const w=mesh(rbox(.3,.24,.13,.06,v=>{const t=(v.x*d/.3+.5);v.y*=.35+.85*t;v.z*=.6+.6*t}),col,d*.16,.02,0,g);w.rotation.z=d*.25;const t=mesh(rbox(.1,.24,.05,.022,v=>{v.x*=1-.4*(v.y/.24)}),col,d*.07,-.15,-.02,g);t.rotation.z=d*.35}mesh(rbox(.1,.12,.15,.04),col,0,0,0,g);g.scale.setScalar(s);return g}
export function katana(col='#23407a',L=1.15){const g=new T.Group();mesh(rbox(.05,.3,.06,.02),col,0,0,0,g);for(let i=0;i<4;i++)mesh(rbox(.054,.02,.064,.005),'#fff4d2',0,-.1+i*.065,0,g);mesh(rbox(.14,.028,.15,.012),gold(),0,.165,0,g);const b=mesh(rbox(.08,L,.026,.01,v=>{const t=v.y/L+.5;v.x+=.1*t*t;if(t>.93)v.x*=1-(t-.93)*4}),mat('#f4f9ff',{metalness:.35,roughness:.2,clearcoat:1}),0,.18+L/2,0,g);b;return g}
export function lolly(s=1){const g=new T.Group();mesh(new T.CylinderGeometry(.018,.018,.75,14),'#fff',0,.1,0,g);const t=cv(512,512,(q)=>{const C=['#ff4f9a','#ffffff','#ffd23f','#ffffff','#5fd4ff','#ffffff'];for(let i=0;i<6;i++){q.fillStyle=C[i];q.beginPath();for(let r=0;r<=40;r++){const a=i/6*TAU+r*.07;q.lineTo(256+Math.cos(a)*r*7,256+Math.sin(a)*r*7)}for(let r=40;r>=0;r--){const a=(i+1)/6*TAU+r*.07;q.lineTo(256+Math.cos(a)*r*7,256+Math.sin(a)*r*7)}q.fill()}});
 const d=mesh(lathe([[0,-.05],[.2,-.05],[.245,-.035],[.26,0],[.245,.035],[.2,.05],[0,.05]],48),mat('#fff',{map:t,roughness:.15,clearcoat:1,clearcoatRoughness:.08}),0,.66,0,g);const p=d.geometry.attributes.position,u=d.geometry.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/.56+.5,p.getZ(i)/.56+.5);d.material.side=T.DoubleSide;d.rotation.x=Math.PI/2;g.scale.setScalar(s);return g}
export function candy(col){const g=new T.Group(),m=()=>mat(col,{roughness:.15,clearcoat:1,clearcoatRoughness:.1});mesh(new T.SphereGeometry(.11,24,18),m(),0,0,0,g);mesh(new T.TorusGeometry(.1,.018,10,30),'#fff',0,0,0,g).rotation.y=.5;for(const s of[-1,1]){const c=mesh(new T.ConeGeometry(.09,.13,10,1,true),ds(m()),s*.155,0,0,g);c.rotation.z=s*Math.PI/2}return g}
function bottle(){const g=new T.Group();mesh(lathe([[0,0],[.085,0],[.095,.02],[.095,.3],[.08,.36],[.036,.42],[.034,.54],[0,.54]],28),mat('#1f5a38',{roughness:.12,clearcoat:1}),0,0,0,g);mesh(new T.CylinderGeometry(.099,.099,.15,28,1,true),'#fff0c9',0,.17,0,g);mesh(new T.CylinderGeometry(.04,.04,.09,18),'#b3203a',0,.53,0,g);return g}
const frill=(r,y,col,n=18,a=.02,t=.028)=>{const pts=[];for(let i=0;i<n*6;i++){const q=i/(n*6)*TAU;pts.push(V(Math.cos(q)*(r+Math.cos(q*n)*a),y+Math.sin(q*n)*a*.5,Math.sin(q)*(r+Math.cos(q*n)*a)*.88))}return new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),n*8,t,8,true),mat(col))};
const skirt=(P,pts,col,o={})=>{const n=o.n||12,a=o.a??.035,y0=pts[0][1],y1=pts[pts.length-1][1];const fine=[];const cu=new T.CatmullRomCurve3(pts.map(p=>V(p[0],p[1],0)));for(let i=0;i<=24;i++){const q=cu.getPoint(i/24);fine.unshift([q.x,q.y])}const g=lathe(fine,96,v=>{const t=(y0-v.y)/(y0-y1),q=Math.atan2(v.z,v.x),s=1+a*t*Math.cos(q*n);v.x*=s;v.z*=s*.88});const m=mesh(g,ds(mat(o.map?'#fff':col,{map:o.map||null,...o.mat})),0,0,0,P.hip);return m};

