// Vẽ trận đấu bằng 3D. Luật chơi nằm trong game.js, ở đây chỉ đọc trạng thái G rồi dựng hình, và giữ góc máy quay người chơi đang xoay.
import*as T from './three.module.min.js';
import{build,buildRoo,LOD,lerp,TAU}from './khoi.js';
import{buildWorld}from './world.js';
import{item}from './props3d.js';
import{setup}from './adv3.js';
import{horseM,eagleM,M2}from './canhnui.js';
import{gear,MAU3}from './song3.js';
const U=95,D2=Math.PI/180,wx=x=>(x-480)/U,wy=y=>(GY-y)/U,V=(x,y,z)=>new T.Vector3(x,y,z),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const gl=document.getElementById('gl'),R=new T.WebGLRenderer({canvas:gl,antialias:true,powerPreference:'high-performance'});
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.shadowMap.autoUpdate=false;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.12;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.1,220),hemi=new T.HemisphereLight(),sun=new T.DirectionalLight(),fill=new T.DirectionalLight('#ffffff',.9),fill2=new T.DirectionalLight();
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-4.6,right:4.6,top:4.6,bottom:-4.6,near:1,far:28});sun.shadow.bias=-.0008;sun.shadow.normalBias=.03;
scene.add(hemi,sun,sun.target,fill,fill.target,fill2);
const pm=new T.PMREMGenerator(R);let world=null,wid='',env=null;
function setWorld(id){if(id===wid)return;wid=id;if(world){scene.remove(world.g);world.dispose()}env?.dispose();world=buildWorld(id);scene.add(world.g);
  world.skyT.mapping=T.EquirectangularReflectionMapping;env=pm.fromEquirectangular(world.skyT);world.skyT.mapping=T.UVMapping;scene.environment=env.texture;scene.environmentIntensity=.35;
  const[c,i,,a,b,h]=world.light;sun.color.set(c);sun.intensity=i;hemi.color.set(a);hemi.groundColor.set(b);hemi.intensity=h;if(world.fill){fill2.visible=true;fill2.color.set(world.fill[0]);fill2.intensity=world.fill[1];fill2.position.set(...world.fill[2])}else fill2.visible=false;scene.fog=world.fog?new T.Fog(...world.fog):null}
// ---------- Người: giữ lại vài mô hình gần nhất ----------
const cast=new Map();
// vũ khí đeo lưng, gắn vào xương ngực (cú thì gắn vào thân)
function mount(P){const c=P.c;if(c.chai){const o=item('chai'),q=new T.Group();o.position.set(.05,.06,0);o.rotation.z=.5;o.scale.setScalar(.7);q.add(o);q.position.set(0,.02,-(P.zb+.14));q.traverse(a=>a.userData.chai=1);(P.B||P.tips)[2].add(q);P.chai=q}if(!c.bk)return P;const K=c.kid??c.h<.9,s=P.owl?.72:P.m.s*(K?.95:1),z=P.owl?-.3:-(P.zb+.045),g=new T.Group(),put1=(n,x,y,dz,rz,k=1,ry=0)=>{const o=item(n);o.position.set(x,y,dz);o.rotation.set(0,ry,rz);o.scale.setScalar(k);g.add(o)};
  if(c.bk==='sk')for(const q of[-1,1])put1(K?q>0?'foam':'foam2':'katana',q*.33,.4,q*.015,q>0?-2.22:-.92,.92);
  else if(c.bk==='dd')put1(K?'foam':'dao',.22,-.32,0,2.25,1.28);else if(c.bk==='bua')put1(K?'bua2':'bua',.24,-.34,0,2.25,.95);
  else if(c.bk==='khien')put1('khien',0,.02,-.02,0,.95,Math.PI);else if(c.bk==='sao')put1(K?'sao2':'sao',0,.08,-.02,.3,1);
  else{put1('bow',.12,.05,-.03,.5,.95);for(const x of[-.1,-.03,.04])put1('arrow',x-.05,.2,.0,1.9-x*2,.72)}
  g.position.set(0,P.owl?.36:.02,z);g.scale.setScalar(s);(P.owl?P.bod:P.B[2]).add(g);return P}
const make=(c,q=1)=>{LOD.q=q;try{const P=gear(mount(build(c)),c);P.root.traverse(o=>{if(o.isMesh&&o.castShadow&&!o.isSkinnedMesh){o.geometry.computeBoundingSphere();if(o.geometry.boundingSphere.radius*Math.max(o.scale.x,o.scale.y,o.scale.z)<.045)o.castShadow=false}});return P}finally{LOD.q=1}};
function person(i,side,L,D){const q=G.ffa?.62:1,k=i+'/'+side+'/'+q+'/'+(L?L.slice(1).join():'')+(D?JSON.stringify(D):'');let p=cast.get(k);if(!p){for(const[q,o]of cast)if(cast.size>=(G.ffa?G.f.length:4)&&!o.busy){o.root.removeFromParent();o.dispose();cast.delete(q)}p=make(dress3(i,L,D),q);p.top=p.owl?1.36:p.m.H*(p.c.hair==='afro'?1.13:1.05);p.hold={};scene.add(p.root)}else cast.delete(k);cast.set(k,p);return p}
// ---------- Hiệu ứng: xin lại từng khung hình, cái nào không được xin thì ẩn ----------
const pool=new Map();let frame=0;
// loạn đấu: mỗi võ sĩ đứng ở một hàng riêng. LAY là lớp của người đang vẽ, OZ là độ sâu của lớp đó
let OZ=0,OY=0,LAY=scene;const layers=[],zm=z=>(z/200-.5)*3.5;
function layer(n,z,y=0){const g=layers[n]??=scene.add(new T.Group()).children.at(-1);g.position.z=OZ=z;g.position.y=OY=y;g.updateMatrixWorld();LAY=g}
const flat=()=>{OZ=OY=0;LAY=scene};
function fx(k,make){let o=pool.get(k);if(!o){o=make();pool.set(k,o)}if(o.parent!==LAY)LAY.add(o);o.visible=true;o.f=frame;return o}
const put=(k,name,x,y,z,s=1)=>{const o=fx(k,()=>item(name));o.position.set(x,y,z);o.scale.setScalar(s);o.rotation.set(0,0,0);return o};
const basic=(c,o={})=>new T.MeshBasicMaterial({color:c,toneMapped:false,...o}),ADD={transparent:true,depthWrite:false,blending:T.AdditiveBlending};
const mesh=(geo,mat)=>()=>new T.Mesh(geo(),mat());
class Many{constructor(geo,mat,n){this.m=new T.InstancedMesh(geo,mat,n);this.m.frustumCulled=false;this.n=0;this.max=n;this.m.setColorAt(0,new T.Color());scene.add(this.m)}
  add(mt,c){if(this.n<this.max){this.m.setMatrixAt(this.n,mt);this.m.setColorAt(this.n++,c)}}
  end(){this.m.count=this.n;this.m.visible=this.n>0;if(this.n){this.m.instanceMatrix.needsUpdate=true;this.m.instanceColor.needsUpdate=true}this.n=0}}
const cyl=new T.CylinderGeometry(1,1,1,8,1),sph=new T.SphereGeometry(1,10,8),white=basic('#ffffff');
const solid=new Many(cyl,white,500),glow=new Many(cyl,basic('#ffffff',{...ADD,opacity:.4}),400),dots=new Many(sph,white,700),halos=new Many(sph,basic('#ffffff',{...ADD,opacity:.35}),500);
let sg=null;item('star').traverse(o=>o.isMesh&&(sg=o));const stars=new Many(sg.geometry,sg.material,120);
const mt=new T.Matrix4(),q0=new T.Quaternion(),up=V(0,1,0),va=V(0,0,0),vb=V(0,0,0),vc=V(0,0,0),vz=V(0,0,0),cols={};
const col=c=>cols[c]??=new T.Color(c.length>7?c.slice(0,7):c);
function stroke(M,a,b,r,c){va.set(a[0],a[1]+OY,a[2]+OZ);vb.set(b[0],b[1]+OY,b[2]+OZ);vc.copy(vb).sub(va);const l=vc.length()||.001;q0.setFromUnitVectors(up,vc.divideScalar(l));mt.compose(va.add(vb).multiplyScalar(.5),q0,vc.set(r,l,r));M.add(mt,col(c))}
const line=(p,w,c,M=solid)=>{for(let i=1;i<p.length;i++)stroke(M,p[i-1],p[i],w,c)};
function dot(M,x,y,z,s,c,rz=0){q0.setFromAxisAngle(vc.set(.3,.5,.8).normalize(),rz);mt.compose(va.set(x,y+OY,z+OZ),q0,vb.set(s,s,s));M.add(mt,col(c))}
let rayT;const rays=()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.translate(128,128);for(let i=0;i<12;i++){g.rotate(TAU/12);const q=g.createLinearGradient(0,0,0,-126);q.addColorStop(0,'#fff');q.addColorStop(1,'#fff0');g.fillStyle=q;g.beginPath();g.moveTo(0,0);g.lineTo(-17,-126);g.lineTo(17,-126);g.fill()}return new T.CanvasTexture(c)};
const RB=['#ff4b3e','#ffd23f','#5fd07a','#4aa8ff','#b070ff'];
// ---------- Võ sĩ ----------
function flash(P,v){if(P.fl===v)return;P.fl=v;for(const m of P.mats)if(m.emissive){m.userData.e??=m.emissive.clone();v?m.emissive.set('#ff9a7a').multiplyScalar(.28):m.emissive.copy(m.userData.e)}}
function holdItem(P,key,bone,name,on,set){let o=P.hold[key];if(!o){if(!on)return;o=P.hold[key]=item(name);(P.B||P.tips)[bone].add(o);set(o)}o.visible=on}
const hand0=a=>a.y*U;
// hình của tuyệt chiêu từ fx.js: vòng sáng trên sàn, cột sáng, đạo cụ bay và hạt sáng
// thế tay trước khi mở đền: hai bàn tay có ngón, chụm đầu ngón trước mũi. Gắn vào xương đầu nên luôn nằm trước mặt
// che đầu: tay khối ngắn nên nâng vai, kéo dài tay một chút rồi bắt chéo cẳng tay trên đỉnh đầu
function che(P,f){const k=P.che=lerp(P.che||0,f.hi&&f.st==='block'&&G?.adv?1:0,.4);if(!P.B||k<.02&&!P.che1)return;P.che1=k>=.02;const H=[166,-80,.16,1.45];
  for(const[i,s]of[[5,1],[8,-1]]){const u=P.B[i],e=P.B[i+1];u.userData.py??=u.position.y;u.position.y=u.userData.py+k*H[2];u.scale.y=1+k*(H[3]-1);u.quaternion.slerp(q0.setFromEuler(eu1.set(-H[0]*Math.PI/180,0,s*-.1)),k);e.quaternion.slerp(q0.setFromEuler(eu1.set(0,0,s*H[1]*Math.PI/180)),k)}}
const eu1=new T.Euler();
function signHands3(P,q){if(!P.B)return;let g=P.sgn;if(!g){if(!q)return;const m=P.m,k=m.hs,sk=FACE[P.c.id].sk,mt=new T.MeshStandardMaterial({color:sk,roughness:.7}),dk=new T.MeshStandardMaterial({color:mul3(sk,.42),roughness:.8});P.mats.push(mt,dk);g=P.sgn=new T.Group();
    for(const s of[-1,1]){const h=new T.Group();h.userData.s=s;const a=(w,l,d,x,y,z,mt2=mt)=>{const o=new T.Mesh(new T.CapsuleGeometry(w,l,4,10),mt2);o.position.set(s*x,y,z);o.scale.z=d;o.castShadow=true;h.add(o);return o};
      a(.021,.2,1,.006,.1,.012);a(.021,.15,1,.05,.066,.006);a(.009,.17,.8,.028,.07,.018,dk);a(.046,.09,.8,.05,-.085,0);for(let i=0;i<3;i++){const f=a(.024,.05,1,.02+i*.03,-.045-i*.022,.045);f.rotation.z=s*.9}
      h.rotation.z=s*.3;g.add(h)}
    g.scale.setScalar(k*.84);P.B[4].add(g)}
  g.visible=q>0;if(q){const m=P.m;g.position.set(0,.004*m.hs+(q-1)*.12,(.235+(1-q)*.1)*m.hs);for(const h of g.children)h.position.set(h.userData.s*(.052+(1-q)*.1),0,0)}}
const mul3=(c,k)=>'#'+new T.Color(c).multiplyScalar(k).getHexString();
// đền thờ của Nhóc Sóng: đùn khối từ các mảnh DENP, gộp thành hai lưới (mảng thường và mảng phát sáng)
function denMake(){const g=new T.Group(),P=[[],[]],C=[[],[]];for(const[p,c,d,l]of DENP){const e=new T.ExtrudeGeometry(new T.Shape(p.map(a=>new T.Vector2(a[0]/U,a[1]/U))),{depth:d/U,bevelEnabled:false}).translate(0,0,-d/U/2),q=e.index?e.toNonIndexed():e,k=new T.Color(c),i=l?1:0;P[i].push(...q.attributes.position.array);for(let n=0;n<q.attributes.position.count;n++)C[i].push(k.r,k.g,k.b);e.dispose()}
  P.forEach((p,i)=>{const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('color',new T.Float32BufferAttribute(C[i],3));q.computeVertexNormals();const m=new T.Mesh(q,i?basic('#ffffff',{vertexColors:true}):new T.MeshStandardMaterial({vertexColors:true,roughness:.7,side:T.DoubleSide}));m.castShadow=!i;m.receiveShadow=true;g.add(m)});return g}
function drawDen(f,b){const o=den(f);if(!o)return;const s=o.s,m=fx(b+'den',denMake);m.scale.setScalar(s);m.position.set(wx(o.x),-(1-o.q)*3.5*s,G.ffa?-.9:-1.75);
  // vòm tối đỏ quanh sàn, chỉ thấy vách phía xa
  const d=fx(b+'dom',mesh(()=>new T.CylinderGeometry(8.5,8.5,16,40,1,true),()=>basic('#1c0210',{transparent:true,depthWrite:false,side:T.BackSide,toneMapped:false})));d.material.opacity=.62*o.a;d.position.set(0,2,0);sun.color.lerp(col('#ff8a7a'),.45*o.a);
  const fl=fx(b+'dfl',mesh(()=>new T.CircleGeometry(8.4,48),()=>basic('#3a0414',{transparent:true,depthWrite:false})));fl.material.opacity=.42*o.a;fl.rotation.x=-Math.PI/2;fl.position.set(0,.018,0);
  const C2=denCuts(f);C2.forEach((c,i)=>{const u=Math.min(1,c.q*3.2),l=c.l*u/U,w=c.w*(1-c.q*c.q)/U,x=wx(c.x)-Math.cos(c.r)*(c.l/U-l)/2,y=c.y/U+Math.sin(c.r)*(c.l/U-l)/2;
    for(const[k,kw,cc]of[['r',1.7,'#d31f38'],['w',.75,'#ffffff']]){const q=fx(b+'ct'+k+i,mesh(()=>new T.OctahedronGeometry(1),()=>basic(cc,k==='r'?{transparent:true,opacity:.7,depthWrite:false}:{transparent:true,depthWrite:false})));q.renderOrder=k==='w'?3:2;q.position.set(x,Math.max(.03,y),c.z/U);q.rotation.set(0,0,-c.r);q.scale.set(l/2+.01,Math.max(.002,w*kw),Math.max(.002,w*kw))}})}
function drawFx(L,b){let i=0;for(const o of L){const n=b+'E'+o.k+(o.n||'')+i++;
  if(o.k==='dot'){const s=o.s/U;dot(dots,wx(o.x),Math.max(.02,o.y/U),o.z/U,s*.62,o.c);dot(halos,wx(o.x),Math.max(.02,o.y/U),o.z/U,s*1.5,o.c)}
  else if(o.k==='prop'){const m=put(n,o.n,wx(o.x),Math.max(.05,o.y/U),o.z/U,o.s*(o.n==='star'?1.6:1));o.s>2.8?m.rotation.set(0,0,-o.r):m.rotation.set(o.r*.6,o.r,o.r*.4)}
  else if(o.k==='ring'){const m=fx(b+'Er'+i,mesh(()=>new T.TorusGeometry(1,.03,6,56),()=>basic('#ffffff',{transparent:true,depthWrite:false})));m.material.color.set(o.c);m.material.opacity=clamp01(o.a);const r=Math.max(.05,o.r/U);m.position.set(wx(o.x),Math.max(.025,o.y/U),0);m.rotation.set(Math.PI/2,0,0);m.scale.set(r,r,Math.max(.6,o.w*.25))}
  // cột nước bọt bọc quanh đối thủ: thành nước trong, mặt nước sủi bọt
  else if(o.k==='flood'){const x=wx(o.x),r=o.w/U,H=Math.max(.02,o.h/U),m=fx(b+'Efl',mesh(()=>new T.CylinderGeometry(1,1.08,1,40,1),()=>new T.MeshStandardMaterial({color:'#8fdcff',emissive:'#3fa8e0',emissiveIntensity:.25,roughness:.08,transparent:true,depthWrite:false,side:T.DoubleSide})));m.material.opacity=.46*o.a;m.position.set(x,H/2,0);m.scale.set(r,H,r);
    for(let j=0;j<22;j++){const a=j*.2856+tick*.01;dot(dots,x+Math.cos(a)*r,H+Math.sin(j*1.7+tick*.28)*.03,Math.sin(a)*r,.05+j%3*.016,'#ffffff')}for(let j=0;j<14;j++){const u=((j*31+tick*2)%100)/100,a=j*2.4;dot(dots,x+Math.cos(a)*r*.85,u*H,Math.sin(a)*r*.85,.016+j%3*.008,'#eafaff')}}
  else{const m=fx(b+'Ep'+i,mesh(()=>new T.CylinderGeometry(1,1,1,28,1,true),()=>basic('#ffffff',{map:glowT??=fade(),transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending})));m.material.color.set(o.c);m.material.opacity=clamp01(o.a)*.5;const r=Math.max(.02,o.w/U/2);m.position.set(wx(o.x),o.h/U/2,0);m.scale.set(r,o.h/U,r)}}}
let glowT;const fade=()=>{const c=document.createElement('canvas');c.width=4;c.height=128;const g=c.getContext('2d'),q=g.createLinearGradient(0,0,0,128);q.addColorStop(0,'#000');q.addColorStop(.35,'#999');q.addColorStop(1,'#fff');g.fillStyle=q;g.fillRect(0,0,4,128);return new T.CanvasTexture(c)};
// vệt quét theo thế đòn: vòng ngang cho đòn móc, vòng đứng cho móc lên, bổ xuống và đá cao
function swipe(f,x,y,h,b){const m=MV[f.mv],q=(f.t-m.s+1)/(m.a+5),a={ph:[1,.62,1.12,-1.3],pg:[1,.62,1.12,1.3],pu:[0,.7,1.08,1],pa:[0,.72,1.15,-1],k3:[0,1.0,.86,1],k4:[0,1.04,.84,1]}[f.mv]||(f.wk!==3&&{C:[0,1.2,1.05,-1],S:[1,1.25,.95,1.3],R:[0,1.2,1,1],P:[1,1.35,.85,1.3]}[wtype(f)]);if(wtype(f)==='T'&&q>0&&q<1)for(const k of[-.12,0,.12])stroke(glow,[x+f.face*.7,y+1.08*h+k,0],[x+f.face*(1.1+q*.8),y+1.08*h+k,0],.022*(1-q),wcol(f));if(!a||q<=0||q>=1)return;
  const g=fx(b+'sw'+a[0],mesh(()=>new T.RingGeometry(.9,1,40,1,0,2.1),()=>basic('#fff3c4',{transparent:true,depthWrite:false,side:T.DoubleSide})));g.material.color.set(f.mv[0]==='w'?wcol(f):'#fff3c4');g.position.set(x+f.face*.12,y+a[2]*h,0);g.scale.setScalar(a[1]*h);g.material.opacity=.75*(1-q*q);
  const n=Math.max(1,Math.min(1,q*2)*40|0)*6;if(a[0]){g.rotation.set(-Math.PI/2,0,(f.face>0?0:Math.PI)-1.05);g.scale.y*=a[3]*f.face>0?1:1}else{g.rotation.set(0,f.face>0?0:Math.PI,a[3]>0?-1.05:-.6)}
  const up=a[0]?a[3]*f.face>0:a[3]>0;g.geometry.setDrawRange(up?0:240-n,n)}
// Khán giả ở màn kết: dựng dần từ lúc biết trận sắp xong để không khựng hình
const fans=new Map();
// ---------- Sàn chòi cá: cái chòi, đội quân người cá, vòng báo và vết bẩn ----------
function drawHut(){world.tv?.();const h=world.hut,D=DK();if(!h||!D)return;const back=hutBack();h.scale.set((D.x1-D.x0)/420,D.h/112,1);h.position.z=back?-2.5:0;h.roof.visible=back||cam.position.y<3.5&&Math.cos(C.yaw)>.2;
  const F=G.fi;if(!F)return;const t=F.t,ez=q=>{q=clamp01(q);return q*q*(3-2*q)},r=ez((t-18)/42)*(1-ez((t-(FISHT-56))/46)),L=drops(),ZF=-3.95,Y0=.42;
  for(let i=0;i<FISHES;i++){const X=wx(fishX(i));if(r<=.01){for(let k=0;k<6;k++){const u=(t*.035+k*.17+i*.3)%1;dot(dots,X+Math.sin(k*2.3)*.3,-.4+u*.12,ZF+Math.cos(k*1.7)*.2,.03+k%3*.02,'#ffffff')}continue}
    const n=L.find(d=>d.i===i&&d.t0>=t-7),q=n?n.t0-t:99,arm=q<20&&q>0?1-q/20*.5:q<=0?.1+(q+7)/7*.2:.45+Math.sin(t*.1+i)*.06,y=lerp(-2.1,Y0,r)+Math.sin(t*.09+i)*.03,face=F.k===0?-.35:F.k===1?.35:Math.sin(i*2)*.2,b=put('fm'+i,'fishman',X,y,ZF,1.18);b.rotation.y=face;
    const a=put('fa'+i,'fisharm',X+Math.cos(face)*.43,y+.74,ZF-Math.sin(face)*.43,1.18);a.rotation.order='YXZ';a.rotation.set(lerp(1.9,-.45,arm),face,-.28);
    if(n&&q>0){const v=V(.06,.92,.1).applyEuler(a.rotation).multiplyScalar(1.18);put('fp'+i,'poop',a.position.x+v.x,a.position.y+v.y,a.position.z+v.z,1.1)}
    const m=fx('fw'+i,mesh(()=>new T.RingGeometry(.5,.62,40),()=>basic('#ffffff',{transparent:true,opacity:.7,depthWrite:false})));m.rotation.x=-Math.PI/2;m.position.set(X,-.4,ZF);m.scale.setScalar(1+Math.sin(t*.12+i)*.08)}
  let k=0;for(const d of L){const j=k++,q=t-d.t0-FLY,Z=G.ffa?zm(d.z):0,H=floorAt(d.x,d.z)/U,X=wx(d.x);
    if(q>=-44&&q<0){const u=1+q/44,m=fx('dm'+j,mesh(()=>new T.RingGeometry(.36,.46,36),()=>basic('#ff4b3e',{transparent:true,opacity:.95,depthWrite:false}))),s=fx('ds'+j,mesh(()=>new T.CircleGeometry(.36,28),()=>basic('#ff4b3e',{transparent:true,opacity:.3,depthWrite:false})));m.material.color.set(tick%10<5?'#ff4b3e':'#ffd23f');for(const o of[m,s]){o.rotation.x=-Math.PI/2;o.position.set(X,H+.025,Z)}s.scale.setScalar(Math.max(.05,u))}
    else if(q>=0&&q<80)for(const[a,b,s]of[[0,0,.24],[.24,.05,.09],[-.22,-.08,.08],[.08,.2,.07]]){va.set(1,1,1);const m=fx('dp'+j+a,mesh(()=>new T.SphereGeometry(1,14,8),()=>new T.MeshStandardMaterial({color:'#7a4c22',roughness:.6})));m.position.set(X+a,H+.01,Z+b);m.scale.set(s,.03*Math.min(1,(80-q)/25)+.002,s)}
    const p=dropAt(d,t,F.k);if(p){const u=(t-d.t0)/FLY,o=put('dq'+j,'poop',wx(p.x),p.y/U,F.k===2?u<.42?ZF:Z:lerp(ZF,Z,u),1.25);o.rotation.set(p.r*.6,p.r*.4,p.r)}}}
function drawFans(){const on=cheering(),soon=on||G.phase==='ko'&&champ();if(!soon){if(fans.size&&G.phase!=='ko'){for(const p of fans.values()){scene.remove(p.root);p.dispose()}fans.clear()}return}
  const list=crowd();if(!on){if(frame%14===0){const p=list.find(p=>!fans.has(p.i));if(p)addFan(p.i)}return}
  for(const p of list){const a=fanAt(p),P=fans.get(p.i)||addFan(p.i);P.root.visible=a.show;if(!a.show)continue;const k=p.c.h/CHARS[p.i].h;P.root.scale.setScalar(k);P.root.position.set(wx(a.x),a.y/U,[-.3,-.95,-.45][p.row]);P.root.rotation.set(0,a.run?a.face*Math.PI/2:a.face*(.75-p.row*.12),0);P.pose(a.ps,{air:a.y>0,flap:p.c.bird&&a.y>0?Math.sin(tick*.75)*30:undefined,nod:0});P.setMood('win')}}
function addFan(i){const P=build(CHARS[i]);P.root.visible=false;P.root.traverse(o=>{if(o.isMesh)o.castShadow=false});scene.add(P.root);fans.set(i,P);return P}
function drawF(f,o){
  const[p,sp,rot]=poseOf(f),P=f.own||person(f.i,f.side,f.L,dOf(f)),c=f.c,h=c.h,b=G.ffa?'f'+f.side:f.side?'b':'a',k=f.own?1:h/CHARS[f.i].h,t=f.t,on=f.st==='sp',S1=1/U;P.busy=frame;if(P.ck!==c.k){P.ck=c.k;for(const q of['k1','k2','gun'])if(P.hold[q])P.hold[q].visible=false}if(P.cape)P.cape.rotation.x=lerp(P.cape.rotation.x,clamp(.05+Math.abs(f.vx||0)*.06+(f.st==='sp'?.2:0),0,.75)+Math.sin(tick*.09)*.03,.15);
  f.pose=mix(f.pose,p,sp);f.rot=lerp(f.rot,rot,.25);
  const x=wx(f.x)+(f.flash?(tick%2?.03:-.03):0),y=f.y/U,face=f.face,spin=on&&c.k==='spin'&&t>8&&t<46,H=P.top*k,lay=Math.min(1,Math.abs(f.rot)/84);
  // đứng yên thì hơi quay mặt về phía máy quay cho thấy mặt
  const sg=denSign(f);signHands3(P,sg);const to=sg?face*.34+C.yaw:face*(Math.PI/2-(G.ffa||!['idle','walk','block','dizzy'].includes(f.st)?0:.42*Math.cos(C.yaw)));if(P.root.parent!==LAY)LAY.add(P.root);if(G.ffa){const go=f.st==='idle'&&f.y<=0&&Math.abs(f.vx)+Math.abs(f.vz)>.6,ta=go?Math.atan2(f.vx,f.vz*1.6):to;f.yaw=f.yaw===undefined?ta:f.yaw+norm(ta-f.yaw)*.28}else f.yaw=f.yaw===undefined||Math.abs(f.yaw)>4?to:lerp(f.yaw,to,.28);
  P.root.visible=true;if(f.inv>0&&!c.boss&&!on){const m=fx('inv'+f.side,mesh(()=>new T.RingGeometry(.3,.5,40),()=>basic('#8ff0ff',{transparent:true,opacity:.75,depthWrite:false})));m.rotation.x=-Math.PI/2;m.position.set(wx(f.x),.025,0)}P.root.scale.setScalar(k);P.root.position.set(x,y+lay*.13*k,0);P.root.rotation.set(0,0,0);P.root.rotation.order='YXZ';P.root.rotation.y=f.yaw+(spin?t*.75:0)-wspin(f)*face;P.root.rotation.x=f.rot*D2;
  // bị nhấc hay đang bay thì lộn quanh giữa người chứ không quanh bàn chân
  if(f.st==='fly'||f.st==='held'&&f.y>0){const r=f.rot*D2,q=H*.5;P.root.position.set(x-Math.sin(f.yaw)*Math.sin(r)*q,y+.26*k-Math.cos(r)*q,-Math.cos(f.yaw)*Math.sin(r)*q)}
  // bóng rổ điện, chưởng, mũi khoan
  const bolt=L=>L.forEach(b=>{for(let j=1;j<b.p.length;j++){const A=[wx(b.p[j-1][0]),b.p[j-1][1]/U,0],B=[wx(b.p[j][0]),b.p[j][1]/U,0];stroke(glow,A,B,b.w*.006,'#38c6ff');stroke(solid,A,B,b.w*.0024,'#c8f6ff')}});bolt(sparks(f));
  const km=kame(f);if(km){const X=wx(km.x),Y=km.y/U,R=km.r/U;if(km.L){const E=[X+face*km.L/U,Y,0];stroke(glow,[X,Y,0],E,R*1.25,'#1f6fff');stroke(glow,[X,Y,0],E,R*.85,'#2f9fff');stroke(solid,[X,Y,0],E,R*.42,'#8fdcff');dot(halos,...E,R*1.2,'#2f8fff');dot(dots,...E,R*.55,'#dff6ff');
      for(let i=0;i<6;i++){const m=fx(b+'kr'+i,mesh(()=>new T.TorusGeometry(1,.06,8,36),()=>basic('#bfeeff',{transparent:true,opacity:.8,depthWrite:false})));m.position.set(X+face*((tick*17+i*110)%km.L)/U,Y,0);m.rotation.set(0,Math.PI/2,0);m.scale.setScalar(R*(.85+.12*Math.sin(tick+i)))}}
    dot(halos,X,Y,0,R*1.5,'#1f6fff');dot(halos,X,Y,0,R*1.05,'#49b8ff');dot(dots,X,Y,0,R*.6,'#e8faff');for(let i=0;i<9;i++){const a=i*.7+tick*.13,r=R*(3.6-(tick*.07+i*.37)%2.3);dot(dots,X+Math.cos(a)*r,Y+Math.sin(a)*r,Math.sin(a*2)*r*.5,.022,'#bff0ff')}}
  const dr=drill(f);if(dr){const q=H*.5,Q=new T.Quaternion().setFromAxisAngle(V(0,1,0),f.yaw).multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),dr.a)).multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),dr.s)),d=V(0,-q,0).applyQuaternion(Q);P.root.quaternion.copy(Q);P.root.position.set(x+d.x,y+88*h/U+d.y,d.z);
    dr.L.forEach((p,k)=>{for(let j=1;j<p.length;j++){const A=[wx(p[j-1][0]),p[j-1][1]/U,p[j-1][2]/U],B=[wx(p[j][0]),p[j][1]/U,p[j][2]/U],w=.034*(1-j/p.length*.6);stroke(solid,A,B,w,['#ffd23f','#ffffff','#ff8a3d'][k]);stroke(glow,A,B,w*2,'#ffb020')}})}
  // hóa kangaroo: ẩn người, hiện con thú dựng sẵn trong cùng gốc
  const kr=roo(f);if(c.k==='roo'&&!P.roo){P.roo=buildRoo(c);P.roo.root.traverse(o=>{if(o.isMesh)o.layers.mask=P.fig.layers.mask});P.root.add(P.roo.root);P.mats.push(...P.roo.mats)}if(P.roo){P.roo.root.visible=!!kr;P.fig.visible=!kr;if(kr)P.roo.pose(kr)}
  const wa=wheelA(f);if(wa){const q=H*.52;P.root.rotation.x=wa;P.root.position.set(x-Math.sin(f.yaw)*Math.sin(wa)*q,y+98*h/U-Math.cos(wa)*q,-Math.cos(f.yaw)*Math.sin(wa)*q);bolts(f).forEach((b,i)=>{for(let j=1;j<b.p.length;j++){const A=[wx(b.p[j-1][0]),b.p[j-1][1]/U,0],B=[wx(b.p[j][0]),b.p[j][1]/U,0];stroke(glow,A,B,b.w*.0055,i%2?'#38c6ff':'#7a6cff');stroke(solid,A,B,b.w*.0019,'#8fe9ff')}})}
  P.pose(f.pose,{air:f.y>0,flap:c.bird&&f.y>0&&f.st!=='down'?Math.sin(tick*.75)*30:undefined,nod:clamp((f.y-o.y)/400,-.3,.3)*(lay?0:1)});che(P,f);P.setMood(f.expr);const bl=(tick+f.side*70)%210<7&&(f.expr==='calm'||f.expr==='angry');if(bl!==!!P.bl){P.bl=bl;P.blink(bl)}flash(P,f.flash>0);
  const hand=i=>(P.root.updateMatrixWorld(true),(P.B||P.tips)[i].getWorldPosition(V(0,0,0)).sub(vz.set(0,OY,OZ)));
  if(c.boss){if(f.st!=='sit'){const m=fx(b+'ray',mesh(()=>new T.PlaneGeometry(3.1,3.1),()=>basic('#ffd23f',{map:rayT??=rays(),transparent:true,opacity:.32,depthWrite:false})));m.material.color.set(f.grown?'#ff5a8a':'#ffd23f');m.scale.setScalar(h);m.position.set(x,y+H*.55,0);va.copy(cam.position).sub(m.position).setY(0).normalize();m.position.addScaledVector(va,-.55);m.quaternion.copy(cam.quaternion);m.rotateZ(tick*.008)}}
  // chiêu xoay, chạy, bay, kiếm, súng nước, ánh nhìn
  if(P.chai)P.chai.visible=!(on&&c.k==='candy'&&t>121&&!f.et);
  if(spin){const a=t*.75;if(c.prop==='bag'){P.root.traverse(o=>o.userData.bag&&(o.visible=false));P.nobag=1;const m=put(b+'bag','bag',x+Math.cos(a)*.8,y+.75*H/1.6,Math.sin(a)*.8,1.15);m.rotation.set(0,-a,.9)}
    else if(c.prop==='silk'){const band=(r,h)=>{const g=new T.CylinderGeometry(r,r,h,60,1,true,0,4.7),q=g.attributes.position;for(let i=0;i<q.count;i++)q.setY(i,q.getY(i)*Math.sin((i%61)/60*Math.PI)**.5+.07*Math.sin((i%61)*.32));return g};
      for(const[k2,r,h,q,o]of[['silk1',.92,.1,'#ff8fb4',0],['silk2',1.02,.07,'#ffd45e',2.6]]){const m=fx(b+k2,mesh(()=>band(r,h),()=>{const t=basic(q);t.side=T.DoubleSide;return t}));m.position.set(x,y+H*(o?.36:.6),0);m.rotation.set(.1*Math.sin(a*.5),-a-o,0)}
      for(let i=0;i<7;i++){const m=fx(b+'sp'+i,mesh(()=>new T.OctahedronGeometry(.035),()=>basic(i%2?'#ffffff':'#ffe58a'))),q=i*2.4+a*.6;m.position.set(x+Math.cos(q)*1.02,y+.2+i*.2,Math.sin(q)*1.02);m.scale.set(1,1.7,1).multiplyScalar(.6+.6*Math.abs(Math.sin(a+i)));m.rotation.y=a}}
    else for(let i=0;i<3;i++){const m=fx(b+'wind'+i,mesh(()=>new T.TorusGeometry(1,.022,6,48,4),()=>basic('#ffffff',{transparent:true,opacity:.75,depthWrite:false})));m.position.set(x,y+.3+i*.5*h,0);m.scale.setScalar((.5+i*.16)*h);m.rotation.set(Math.PI/2,0,a*1.4+i*2)}}
  else if(P.nobag){P.nobag=0;P.root.traverse(o=>o.userData.bag&&(o.visible=true))}
  if(on&&c.k==='dash'&&t>8&&t<36){if(c.prop==='ball'){const m=put(b+'ball','ball',x+face*.48,.17,0);m.rotation.z=-t*.45*face}else for(let i=0;i<9;i++){const a=i*2.4,r=.1+.045*i,l=.6+Math.random()*.6;stroke(i%2?solid:glow,[x-face*.75,y+.75*h+Math.sin(a)*r,Math.cos(a)*r],[x-face*(.8+l),y+.75*h+Math.sin(a)*r,Math.cos(a)*r],.035,i%3?'#ff8a3d':'#ffd23f')}}
  if(on&&c.prop==='rainbow'&&t>6)RB.forEach((cc,i)=>{const m=fx(b+'rb'+i,mesh(()=>new T.TorusGeometry(1,.052,8,40,2.8),()=>basic(cc)));m.position.set(x-face*.1,y+.5*h,0);m.scale.set(face*(1.12-i*.1)*h,(1.12-i*.1)*h,1.2*h);m.rotation.z=face*-.12*0;m.material.side=T.DoubleSide});
  if(on&&c.prop==='vsign'&&t>5&&f.y>10)for(const s of[-1,1]){const a=[x,y+H+.12,0],e=[x+s*.26,y+H+.66,0];stroke(solid,a,e,.07,'#ffd23f');stroke(glow,a,e,.13,'#ffb020');dot(dots,...a,.07,'#ffd23f');dot(dots,...e,.07,'#ffd23f')}
  if(on&&c.k==='beam'&&t>=18&&t<40){const y0=y+H*.86,q=.075+Math.sin(tick*1.1)*.02,A=[x+face*.12,y0,0],B=[x+face*4.6,y0-.12,0];stroke(glow,A,B,q*2.3,pal(f)[0]);stroke(glow,A,B,q*1.6,pal(f)[1]);stroke(solid,A,B,q*.6,'#fff6d0');for(let i=0;i<6;i++){const u=((t*.09+i/6)%1);dot(halos,x+face*4.6*u,y0-.12*u+Math.sin(i*9+t)*.14,Math.cos(i*7+t)*.14,.07,'#ffd23f')}}
  if(c.k==='water'){holdItem(P,'gun',7,'blaster',on&&t>6,o=>{o.visible=false});if(on&&t>6){P.hold.gun.visible=false;const a=hand(7),z=hand(10),m=put(b+'gun','blaster',(a.x+z.x)/2+face*.1-(t>15&&t<50&&t%6<3?face*.05:0),(a.y+z.y)/2+.06,(a.z+z.z)/2,1.15);m.rotation.y=face>0?0:Math.PI}}
  if(on&&c.k==='archery'&&t<58){const a=hand(7),z=hand(10),q=pullOf(t),big=t>33,m=put(b+'bow','bow',a.x+face*.03,a.y,a.z,1);m.rotation.y=face>0?0:Math.PI;const n=q>0?[lerp(a.x-face*.07,z.x+face*.06,q),lerp(a.y,z.y,q*.5),lerp(a.z,z.z,q)]:[a.x-face*.05,a.y,a.z];
    for(const s of[-1,1])stroke(solid,[a.x-face*.07,a.y+s*.56,a.z],n,.006,'#fff7d0');
    if(q>0){const w=put(b+'nock','arrow',n[0]+face*.36,lerp(n[1],a.y,.5),lerp(n[2],a.z,.5),big?1.15:.85);w.rotation.order='YXZ';w.rotation.y=(face>0?0:Math.PI)+Math.atan2(n[2]-a.z,.8)*face;dot(halos,n[0]+face*.68,a.y,a.z,.07+q*(big?.13:.06),'#ffd23f')}}
  if(on&&c.k==='clock'&&t>4&&t<64){const ring=t>=16&&t<58,m=put(b+'clk','clock',x+face*.62+(ring?Math.sin(t*2.3)*.03:0),y+H*.76,0,Math.min(1,(t-4)/8)*1.1);m.rotation.set(0,C.yaw*.8,ring?Math.sin(t*2)*.2:0);
    for(let n=0;n<3;n++){const q=(t-16-n*14)/15;if(q<=0||q>1)continue;for(const[i,k,cc]of[[0,1,'#8fd0ff'],[1,.86,'#ffffff'],[2,.72,'#ffd45e']]){const o=fx(b+'wv'+n+i,mesh(()=>new T.TorusGeometry(1,.02,8,72),()=>basic(cc,{transparent:true,depthWrite:false})));o.position.set(x,y+H*.5,0);o.rotation.set(Math.PI/2,0,0);o.scale.set((.45+q*2.55)*k,(.45+q*2.55)*k,2.4);o.material.opacity=1-q*q}}}
  if(c.k==='katana'){const g=o=>{o.position.set(0,-.07,0);o.rotation.set(0,0,-Math.PI/2);const w=new T.Quaternion().setFromAxisAngle(V(1,0,0),-.45);o.quaternion.premultiply(w)};holdItem(P,'k1',7,'katana',on,g);holdItem(P,'k2',10,'katana',on,g);
    if(on){const fire=t>=46&&t<62,aim=t<36?0:Math.min(1,(t-36)/8),kk=t>0,m=put(b+'k3','katana',x+face*lerp(-.35,.25,aim),y+H+lerp(.42,.2,aim)+Math.sin(t*.3)*.04,0,Math.max(.01,Math.min(1,t/10)));m.visible=kk;m.rotation.order='YXZ';m.rotation.y=face>0?0:Math.PI;m.rotation.z=t<36?-t*.42:lerp(-(t*.42%TAU)+TAU,-.12,aim);
      for(const[a0,dn]of[[14,1],[28,0]]){const q=(t-a0)/9;if(q<=0||q>1)continue;for(const[i,r0,r1,cc,op]of[[0,1.0,1.5,'#4fd8ff',.45],[1,1.18,1.42,'#ffffff',.95]]){const m=fx(b+'cut'+i,mesh(()=>new T.RingGeometry(r0,r1,40,1,-.75,2.3),()=>basic(cc,{transparent:true,depthWrite:false,side:T.DoubleSide})));m.position.set(x+face*.15,y+1.05*h,0);m.scale.set(face*h,h,1);m.rotation.set(dn?.35:-.35,0,0);if(!i)m.material.color.set(pal(f)[dn]);m.material.opacity=op*(1-q*q);const n=Math.max(1,Math.min(1,q*1.8)*40|0)*6;m.geometry.setDrawRange(dn?240-n:0,n)}}
      P.root.updateMatrixWorld(true);m.updateMatrixWorld(true);const tips=[m,P.hold.k1,P.hold.k2].map(o=>o.localToWorld(V(1.0,.055,0)).sub(vz.set(0,OY,OZ)));if(t>36&&t<62)for(const v of tips){dot(halos,v.x,v.y,v.z,(fire?.11:.03+(t-36)*.006)+Math.random()*.03,'#ffd23f');dot(dots,v.x,v.y,v.z,fire?.035:.02,'#fffbe0')}
      if(fire){const w=t>56?.55:1;for(let n=0;n<3;n++){const pts=[];for(let i=0;i<=11;i++){const q=i/11,j=i&&i<11?.42:0;const v=tips[(n+2)%3];pts.push([lerp(v.x,x+face*6.1,q),lerp(v.y,.95+(n-1)*.28,q)+(Math.random()-.5)*j,v.z*(1-q)+(Math.random()-.5)*j])}if(n===1){line(pts,.15*w,pal(f)[0],glow);line(pts,.075*w,pal(f)[0],glow);line(pts,.036*w,'#fffbe0')}else{line(pts,.07*w,pal(f)[1],glow);line(pts,.02*w,'#e8fdff')}}sun.color.set('#fff0b0')}}}
  const grip=o=>{o.position.set(0,-.07,0);o.rotation.set(0,0,-Math.PI/2);o.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),-.3))},wn=wname(f),rp=f.st==='atk'&&f.arm&&f.wk===3&&f.mv[0]==='w';
  if(P.wn&&P.wn!==wn&&P.hold[P.wn])P.hold[P.wn].visible=false;P.wn=null;
  if(wn&&P.B){holdItem(P,wn,7,wn,!rp,grip);P.wn=wn}else if(wn){const m=put(b+wn,wn,x+face*.42,y+H*.55,.12,1);m.rotation.set(0,face>0?0:Math.PI,.5)}
  if(rp){const a=P.B?hand(7):V(x+face*.35,y+H*.6,0),q=rope(f,a.x*U+480,a.y*U),c=wvar(f)?.c||(f.c.kid?'#ff7ab0':'#d9a055'),p=q.p.map(([X,Y],i)=>[wx(X),Y/U,a.z*(1-i/q.p.length)]);line(p,.016,c);if(q.o){const O=q.o,s=[];for(let i=0;i<=16;i++){const k=i/16*TAU;s.push([wx(O.x)+Math.cos(k)*O.r/U,O.y/U+Math.sin(k)*.02,(O.y>hand0(a)?a.z:0)+Math.sin(k)*O.r/U])}line(s,.017,c)}}
  const E=spFx(f);if(E)drawFx(E,b);drawDen(f,b);
  if(f.st==='atk')swipe(f,x,y,h,b);
  if(f.st==='kneel'||f.st==='flee'||soaked(f)&&f.st!=='down'&&f.st!=='sp'){P.root.updateMatrixWorld(true);const o=P.B?P.B[4].getWorldPosition(V(0,0,0)).sub(vz.set(0,OY,OZ)):V(x+face*.35,y+H*.55,0);for(let i=0;i<8;i++){const q=(tick*.03+i/8)%1,s=i%2?1:-1;dot(dots,o.x+face*(.14+q*.12),o.y+.1+q*.25-q*q*.95,o.z+s*(.05+q*.2),.026-.01*q,'#8fdcff')}}
  if(c.soft&&f.hp>0&&(f.flash||f.st==='hurt'||f.st==='bub'||f.st==='held')){const m=fx(b+'shield',mesh(()=>new T.SphereGeometry(1,32,24),()=>new T.MeshStandardMaterial({color:'#fff3e6',transparent:true,opacity:.36,roughness:.05,emissive:'#ffcfae',emissiveIntensity:.35,depthWrite:false})));m.position.set(x,y+H*.5,0);m.scale.set(H*.56,H*.62,H*.56);dot(dots,x+va.set(...cam.position).sub(m.position).normalize().x*H*.35,y+H*.86,va.z*H*.35,.05,'#ffffff')}
  if(f.st==='frozen'){const m=fx(b+'ice',mesh(()=>new T.BoxGeometry(1,1,1,1,1,1),()=>new T.MeshStandardMaterial({color:'#8fe3ff',transparent:true,opacity:.45,roughness:.05,metalness:.1,emissive:'#3fb8e8',emissiveIntensity:.25,depthWrite:false})));m.position.set(x,y+H*.55,0);m.scale.set(1.05*h,H*1.12,.95*h);const E=(sx,sz)=>stroke(solid,[x+sx*.52*h,y,sz*.47*h],[x+sx*.52*h,y+H*1.1,sz*.47*h],.012,'#ffffff');E(1,1);E(-1,1);E(1,-1);E(-1,-1)}
  if(f.st==='dizzy')for(let i=0;i<4;i++){const a=tick*.1+i*1.57;const m=put(b+'dz'+i,'star',x+Math.cos(a)*.34,y+H+.12+Math.sin(a*2)*.04,Math.sin(a)*.34,.75);m.rotation.y=a*2}
  f.top=f.y>0&&(f.st==='held'||f.st==='fly')?y+.6:y+(f.st==='down'&&f.y<30?.55:f.st==='sit'?H*.68:f.st==='block'?H*.84:H*.97)+.1;f.top+=OY;f.X=x;f.Z=OZ}
// ---------- Dây võ đài ----------
// Võ sĩ dừng ở x = ±4.58 m; dây ở ±5 m, sâu ±2.9 m. Mặt dây nằm giữa máy quay và võ sĩ thì ẩn đi.
// Đấu hai người sàn hẹp hơn: cả vòng dây co lại theo wall()
let RX=5;const RZ=2.9,RC=['#e8313a','#f6f6f6','#2f6fe0'],ringG=new T.Group(),sides=[],posts=[],bows=[0,0];scene.add(ringG);
for(const[ax,s]of[[0,1],[0,-1],[1,1],[1,-1]]){const g=new T.Group(),ms=[];RC.forEach((c,i)=>{const mk=b=>new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:9},(_,k)=>{const q=k/4-1,sag=.42+i*.36-.03*(1-q*q),o=b*(1-q*q);return ax?V(s*(5+o),sag,q*RZ):V(q*5,sag,s*RZ)})),24,.026,7),geo=mk(0);if(ax)geo.morphAttributes.position=[mk(.38).attributes.position];
    const m=new T.MeshStandardMaterial({color:c,roughness:.55,transparent:true}),q=new T.Mesh(geo,m);q.castShadow=true;q.frustumCulled=false;g.add(q);ms.push(q)});ringG.add(g);sides.push({ax,s,ms,o:1})}
for(const x of[-1,1])for(const z of[-1,1]){const g=new T.Group(),a=(geo,c,y)=>{const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:.5}));m.position.y=y;m.castShadow=m.receiveShadow=true;g.add(m)};a(new T.CylinderGeometry(.075,.085,1.36,16),x*z>0?'#e8313a':'#2f6fe0',.68);a(new T.SphereGeometry(.1,16,12),'#ffd23f',1.4);a(new T.CylinderGeometry(.17,.2,.07,20),'#2b1630',.035);g.position.set(x*5,0,z*RZ);ringG.add(g);posts.push(g)}
function ropes(){const p=cam.position;RX=(W/2-(G.ffa?45:wall()))/U+.42;ringG.scale.x=RX/5;for(const q of sides){const out=q.ax?q.s*p.x-RX:q.s*p.z-RZ;q.o=lerp(q.o,out>-.3?0:1,.18);
    if(q.ax){const i=q.s>0?1:0;bows[i]=lerp(bows[i],G.f.some(f=>f.y<130&&(q.s>0?f.x>W-wall()-5:f.x<wall()+5))?1:0,.2)}
    for(const m of q.ms){m.visible=q.o>.04&&!(DK()&&!hutBack()&&!q.ax&&q.s<0);m.material.opacity=q.o;m.material.depthWrite=q.o>.9;m.castShadow=q.o>.5;if(q.ax)m.morphTargetInfluences[0]=bows[q.s>0?1:0]}}
  // cột che ngay trước mặt thì ẩn
  const cx=p.x-C.x-C.px,cz=p.z-C.pz-C.cz,l=Math.hypot(cx,cz)||1;for(const g of posts){const x=g.position.x*RX/5-C.x-C.px,z=g.position.z-C.pz-C.cz,al=(x*cx+z*cz)/l,off=Math.abs(x*cz-z*cx)/l;g.visible=!(al>.6&&al<l+.4&&off<1.1)}}
// ---------- Máy quay ----------
const C={cz:0,yaw:0,pit:0,dist:0,x:0,y:1.1,lift:0,z:1,px:0,py:0,pz:0,to:null,used:store.get('cam4',0)};
const norm=a=>((a+Math.PI)%TAU+TAU)%TAU-Math.PI;
// Máy quay đứng yên, luôn thấy trọn sàn đấu; người chơi tự xoay, thu phóng và kéo. Loạn đấu thì đứng cao hơn để thấy chiều sâu.
const still=()=>{if(C.to!==null){C.yaw=lerp(C.yaw,C.to,.16);if(Math.abs(C.yaw-C.to)<.01)C.yaw=C.to,C.to=null}C.x=C.cz=0;C.z=lerp(C.z,G.demo||cheering()?1:ZOOM.v,.35);
  const L=Math.max(0,RX-1.2);C.px=clamp(C.px,-L,L);C.pz=clamp(C.pz,-RZ,RZ);C.py=clamp(C.py,-1,1.6);if(cheering())C.px=C.pz=C.py=0};
const shakeCam=()=>{const sh=G.shake>.5?(G.shake=Math.min(4,G.shake)*.8,(Math.random()-.5)*G.shake*.008):0;cam.position.x+=sh;cam.position.y+=sh*.7;return sh};
function cameraF(asp){
  const port=asp<1.05,vf=port?52:asp>2?34:38;cam.fov=vf;cam.aspect=asp;still();
  const yaw=C.yaw,s=Math.sin(yaw),c=Math.cos(yaw),tv=Math.tan(vf*D2/2),th=tv*asp,pit=clamp((port?.62:.46)+C.pit,.04,1.38);
  let need=5;for(const X of[-4.55,4.55])for(const Z of[zm(0),zm(ZM)]){const w=Math.abs(X*c-Z*s),t=X*s+Z*c;need=Math.max(need,(w+.35)/th+t*Math.cos(pit),(Math.abs(t)*Math.sin(pit)+1.15)/tv+t*Math.cos(pit))}
  C.dist=need;const hut=DK()&&!cheering(),d=C.dist/C.z*(hut?1.12:1),ty=hut?1.35:.85;C.m=2*d*tv;
  cam.position.set(C.px+s*Math.cos(pit)*d,Math.max(.35,ty+C.py+Math.sin(pit)*d),C.pz+c*Math.cos(pit)*d);const sh=shakeCam();cam.lookAt(C.px+sh,ty+C.py,C.pz);cam.updateProjectionMatrix();cam.updateMatrixWorld();aim2()}
const seen1=f=>!(f.dead&&f.dt>100);
function camera(asp,sf){
  if(G.ffa)return cameraF(asp);
  const demo=G.demo,port=asp<1.05,vf=port?54:asp>2?34:38;cam.fov=vf;cam.aspect=asp;if(demo)C.yaw+=calm?0:.0028;still();
  const yaw=C.yaw,sn=Math.abs(Math.sin(yaw)),cs=Math.abs(Math.cos(yaw)),end=cheering(),span=end?(port?4.2:3.6):demo?5:(W-2*wall())/U,tv=Math.tan(vf*D2/2),th=tv*asp;
  // vừa đủ rộng để thấy hai dây đài, đủ cao để thấy người đang nhảy
  const hut=DK()&&!end,need=Math.max((span*cs+(port?.9:1.5))/2/th,(hut?5:end||demo?2.7:4)/2/tv)+span*sn*.5+.3;C.dist=end&&C.dist?lerp(C.dist,need,.09):need;
  const d=C.dist/C.z,pit=clamp(.1+.3*sn*sn+C.pit,-.02,1.38),ty=hut?port?1.8:2:port?1.25:Math.max(.8,Math.min(1.35,d*tv-.72));
  C.m=2*d*tv;cam.position.set(C.px+Math.sin(yaw)*Math.cos(pit)*d,Math.max(.35,ty+C.py+Math.sin(pit)*d),C.pz+Math.cos(yaw)*Math.cos(pit)*d);
  const sh=shakeCam();cam.lookAt(C.px+sh,ty+C.py,C.pz);cam.updateProjectionMatrix();cam.updateMatrixWorld();aim2()}
function aim2(){
  ropes();
  // vật lớn nằm giữa máy quay và võ sĩ thì ẩn đi
  const cx=cam.position.x-C.x,cz=cam.position.z-C.cz,l=Math.hypot(cx,cz)||1;for(const p of world.props){const px=p.position.x-C.x,pz=p.position.z-C.cz,al=(px*cx+pz*cz)/l,off=Math.abs(px*cz-pz*cx)/l,r=p.userData.r;p.visible=!(al>0&&al<l+r*.6&&off<r+(G.ffa?2:.5)||Math.hypot(px-cx,pz-cz)<r+.8)}
  fill.position.copy(cam.position).add(va.set(0,2,0));fill.target.position.set(C.x,1,0);const sw=G.ffa?6.2:4.6;if(sun.shadow.camera.right!==sw){Object.assign(sun.shadow.camera,{left:-sw,right:sw,top:sw,bottom:-sw});sun.shadow.camera.updateProjectionMatrix()}
  const s=world.light[2];sun.target.position.set(C.x,0,0);sun.position.set(C.x+s[0]*1.3,s[1]*1.3,s[2]*1.3)}
// ---------- Khung hình ----------
let pw=0,ph=0,pr=0,want=0,top=0,ft=[],last=0,tuned=0,base=0;const P3=V(0,0,0);
const proj=(x,y,z,w,h)=>{P3.set(x,y,z).project(cam);return[(P3.x+1)/2*w,(1-P3.y)/2*h]};
// máy yếu: hạ độ nét từng nấc, chỉ giữ nấc mới nếu thật sự nhanh hơn (máy khóa 30 hình/giây thì không hạ)
function tune(now){const d=now-last;last=now;if(d>4&&d<120)ft.push(d);if(ft.length<50||tuned>3)return;ft.sort((a,b)=>a-b);const m=ft[25];ft=[];
  if(base&&m>base*.9){want=Math.min(top,want/.78);tuned=9;return}if(m>21){if(want>1.05){base=m;want=Math.max(1,want*.78);tuned++}else{sun.shadow.mapSize.set(512,512);sun.shadow.map?.dispose();sun.shadow.map=null;tuned=9}}else base=0}
// tp: dải trên cùng để dành cho thanh máu. Máy quay canh võ sĩ trong phần còn lại, cảnh vẫn vẽ kín cả trang.
function projs(){
  const n={};for(const p of G.proj){const i=n[p.k]=(n[p.k]||0)+1,Z=G.ffa?zm(p.z):p.z3?-p.z3/U*1.9:0,m=put('p'+p.k+i,p.k,wx(p.x),wy(p.y),Z,(p.s||(p.r||13)/13)*(p.ground&&p.k==='quake'?1.2:1));if(p.k==='quake')m.position.y=0;
    if(p.k==='ebasket')for(const b of ballBolts(p,GY-p.y))for(let j=1;j<b.p.length;j++){const A=[wx(b.p[j-1][0]),b.p[j-1][1]/U,Z],B=[wx(b.p[j][0]),b.p[j][1]/U,Z];stroke(glow,A,B,.028,'#38c6ff');stroke(solid,A,B,.011,'#c8f6ff')}
    if(p.k==='dragon'){m.position.y=wy(p.y-wave(p,0));dragonAt(p).forEach((s,i)=>{if(!i)return;const X=wx(s.x),Y=wy(p.y-s.y),R=s.r/U;dot(dots,X,Y,Z+s.z/U,R,i%2?'#ff3d14':'#ff7a1f');dot(halos,X,Y,Z+s.z/U,R*1.9,'#ff6a1f');if(i%2)for(const q of[-.5,.5])dot(dots,X-Math.sign(p.vx)*.03,Y+R*1.05,Z+s.z/U+q*R,R*.4,'#ffd23f');dot(dots,X-Math.sign(p.vx)*.05,Y+R*(1.5+(tick+i*3)%6*.22),Z+s.z/U,R*.22,'#ffe07a')})}
    const dir=Math.sign(p.vx||1);if(/^n\d/.test(p.k)){m.rotation.y=clamp(C.yaw,-9,9);m.rotation.z=Math.sin(p.rot)*.3}else{m.rotation.order='YXZ';if(p.rain)m.rotation.set(p.rot*2,p.rot*3,p.rot);else{m.rotation.y=dir<0?Math.PI:0;m.rotation.z=-Math.abs(p.rot);if(p.k==='kiss')m.rotation.set(0,dir*-.35,Math.sin(p.life*.35)*.12);if(p.k==='lixi')m.rotation.set(p.rot*.6,p.rot*1.4,p.rot*.5);if(p.k==='lotus')m.rotation.set(-.5,p.rot*3,0);if(p.k==='book')m.rotation.set(p.rot*.5,p.rot*2,p.rot)}}
    if(p.q!=null)for(let i=1;i<6;i++)dot(i%2?dots:halos,wx(p.x-p.vx*i*1.5),Math.max(.03,wy(p.y-p.vy*i*1.5)+Math.sin(tick*.5+i*2)*.06),Z+Math.cos(tick*.4+i*2)*.07,(.085-i*.012)*Math.min(1.7,p.s),PALS[p.q][i%3]);
    if(p.k==='chi')dot(halos,wx(p.x),wy(p.y),Z,.55*p.s,'#4fc8ff')}}
function dusts(){
  for(const d of G.dust){d.a++;d.x+=d.vx;d.y+=d.vy;d.vy+=.4;const q=1-d.a/26,z=(d.r-3)*.03*d.a**.7+(G.ffa?zm(d.z):d.z3?-d.z3/U*1.9:0);if(d.c==='star')dot(stars,wx(d.x),Math.max(.03,wy(d.y)),z,Math.max(.01,.75*q),'#ffffff',d.a*.25+d.r);else dot(dots,wx(d.x),Math.max(.03,wy(d.y)),z,Math.max(.004,.05*q),d.c)}G.dust=G.dust.filter(d=>d.a<26);}
function finish(){
  for(const M of[solid,glow,dots,halos,stars])M.end();for(const o of pool.values())if(o.f!==frame)o.visible=false;
  R.render(scene,cam);}
function begin(id,w,h){
  frame++;setWorld(id);const cap=Math.min(dpr,touch?G.ffa?1.45:1.7:2);if(cap!==top){top=cap;want=cap;tuned=base=0;ft=[]}
  // bóng đổ tính lại cách một khung hình
  R.shadowMap.needsUpdate=!!(frame&1);if(!quietTune)tune(performance.now());
  if(w!==pw||h!==ph||want!==pr){pw=w;ph=h;pr=want;R.setPixelRatio(want);R.setSize(w,h,false)}
  sun.color.set(world.light[0]);if(!calm)for(const f of world.ticks)f(tick)}
function draw(g,w,h,dpr,tp=0){
  adv3.leave();begin(STAGES[G.stage].id,w,h);
  const[a,b]=G.f;for(const f of G.f){f.x+=f.ox||0;f.y+=f.oy||0}const[sl,sr]=safe(),sx=C.sx=lerp(C.sx||0,(sl+sr-w)/2,.12);tp||Math.abs(sx)>.5?cam.setViewOffset(w,h-tp,-sx,-tp,w,h):cam.clearViewOffset();camera(w/(h-tp),(sr-sl)/w);for(const p of cast.values())p.root.visible=false;if(G.ffa)for(const f of G.f){if(!seen1(f))continue;layer(f.side,zm(f.z+(f.oz||0)),(f.b||0)/U);drawF(f,foe(f));if(f.side===G.me&&!f.dead){const m=fx('me',mesh(()=>new T.RingGeometry(.4,.47,40),()=>basic('#ff4b3e',{transparent:true,opacity:.9,depthWrite:false})));m.rotation.x=-Math.PI/2;m.position.set(wx(f.x),.02,0)}flat()}else if(DK()){layer(0,0,(a.b||0)/U);drawF(a,b);layer(1,0,(b.b||0)/U);drawF(b,a);flat()}else{drawF(a,b);drawF(b,a)}drawHut();drawFans();for(const f of G.f){f.x-=f.ox||0;f.y-=f.oy||0}
  projs();dusts();finish();
  for(const f of G.f)if(f.top){const z=G.ffa?f.Z:0,[x,y]=proj(f.X,f.top,z,w,h),[,q]=proj(f.X,tot(f)/U,z,w,h),r=Math.abs(q-y)*.2;f.sb=[x-r,x+r,Math.min(y,q),Math.max(y,q)]}
  // chữ nổi và tên, vẽ phẳng đè lên hình 3D
  g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);snowStorm(g,w,h);g.textAlign='center';g.lineJoin='round';const land=w>h,INK='#2b1630';
  if(G.ffa){if(G.phase!=='show'&&G.phase!=='end')tagsF(g,w,h,tp)}else if(!G.demo&&!cheering()){const T2=G.f.map(f=>{const[x,y]=proj(f.X,f.top,0,w,h),Y=Math.max(tp+(land?24:124),!land&&BN.rows.length?BN.mb+20:0,y-8);f.ty=f.ty===undefined||Math.abs(f.ty-Y)>220?Y:lerp(f.ty,Y,.4);return[clamp(x,46,w-46),f.ty,f]});
    if(Math.abs(T2[0][0]-T2[1][0])<90&&Math.abs(T2[0][1]-T2[1][1])<24){const far=cam.position.distanceTo(va.set(T2[0][2].X,1,0))>cam.position.distanceTo(vb.set(T2[1][2].X,1,0))?0:1;T2[far][1]=T2[1-far][1]-26}
    for(const[x,y,f]of T2){g.save();g.translate(x,y);const z=w<520?1:1.15;g.scale(z,z);g.font='800 15px "Be Vietnam Pro",sans-serif';g.lineWidth=5;g.strokeStyle=INK;g.strokeText(f.nm,0,-7);g.fillStyle=f.side?'#ff9fca':'#ffd23f';g.fillText(f.nm,0,-7);g.beginPath();g.moveTo(-6,-2);g.lineTo(6,-2);g.lineTo(0,6);g.closePath();g.lineWidth=3;g.stroke();g.fill();g.restore()}}
  drawPops(g,p=>proj(wx(p.x),wy(p.y),G.ffa?zm(p.z):0,w,h),w,tp);
  if(cheering()){const z=clamp(w/640,.7,1.25),top=tp+(land?44:150);for(const c of cheers()){const[x,y]=proj(c.s*2.3,2.35+c.up*.008,-.5,w,h);g.save();g.translate(clamp(x,84*z,w-84*z),Math.max(top,y));g.rotate(c.s*.07);g.scale(c.z*z,c.z*z);g.font='36px Bangers,"Be Vietnam Pro",sans-serif';g.lineWidth=9;g.strokeStyle=INK;g.strokeText(c.t,0,0);g.fillStyle=c.c;g.fillText(c.t,0,0);g.restore()}
    for(const f of G.f)if(talk(f)){const u=talk(f),m=(u.length*4.8+18)*z,[x,y]=proj(f.X,f.top+.05+(f.st==='cong'?.75:0),0,w,h);balloon(g,clamp(x,m,w-m),Math.max(top,y),z,u)}}
  const v=veil();if(v){g.fillStyle=`rgba(43,22,48,${v})`;g.fillRect(0,0,w,h)}}
function tagsF(g,w,h,tp){const z=w<520?.95:1.08;for(const f of G.f){if(f.dead)continue;const me=f.side===G.me,[x,y]=proj(f.X,f.top,f.Z,w,h),Y=Math.max(tp+24,y-4);f.ty=f.ty===undefined||Math.abs(f.ty-Y)>220?Y:lerp(f.ty,Y,.4);
  g.save();g.translate(clamp(x,30,w-30),f.ty);g.scale(z,z);g.font='800 13px "Be Vietnam Pro",sans-serif';g.lineWidth=4.5;g.strokeStyle='#2b1630';const t=me?'Bạn':f.nm;g.strokeText(t,0,-9);g.fillStyle=FC[f.side];g.fillText(t,0,-9);g.fillStyle='#2b1630';g.fillRect(-23,-6,46,7);g.fillStyle='#fff3';g.fillRect(-21,-4,42,3);g.fillStyle=f.hp<25?'#ff4b3e':me?'#5fe07a':'#ffb84d';g.fillRect(-21,-4,42*f.hp/100,3);g.restore()}}
let quietTune=false;
// ---------- Xoay máy quay: cử chỉ trên sàn đấu (turn.js), hai nút xoay, phím Q E ----------
// bốn góc: trước, chéo phải, sau, chéo trái (góc ngang lệch một chút để hai võ sĩ không che nhau)
const quarter=s=>{const n=Math.round((C.to??C.yaw)/(Math.PI/2))+s,m=((n%4)+4)%4;C.to=n*Math.PI/2+(m===1?-.36:m===3?.36:0);seen()};
function seen(){if(!C.used){C.used=1;store.set('cam4',1)}document.getElementById('tip').hidden=true}
VIEW.rot=a=>{if(screen!=='fight')return;C.to=null;C.yaw+=a;seen()};
VIEW.tilt=dy=>{if(screen!=='fight')return;C.pit=clamp(C.pit+dy*.0065,-.16,1.25);seen()};
VIEW.pan=(dx,dy)=>{if(screen!=='fight')return;const m=(C.m||5)/(ph||400);C.px-=dx*m*Math.cos(C.yaw);C.pz+=dx*m*Math.sin(C.yaw);C.py+=dy*m;seen()};
// chuột chỉ có một con trỏ nên kéo là xoay
VIEW.drag=(dx,dy)=>{C.to=null;C.yaw-=dx*.007;C.pit=clamp(C.pit+dy*.004,-.16,1.25);if(screen==='fight')seen()};
VIEW.reset=()=>{C.to=Math.round(C.yaw/TAU)*TAU;C.pit=0;C.px=C.py=C.pz=0};
document.getElementById('cl').addEventListener('click',()=>quarter(-1));document.getElementById('cr').addEventListener('click',()=>quarter(1));
addEventListener('keydown',e=>{if(screen!=='fight'||G?.adv||e.repeat||!document.getElementById('dlg').hidden)return;if(e.code==='KeyQ')quarter(-1);if(e.code==='KeyE')quarter(1)});
// ảnh chân dung của người đã thay đồ, cho màn hình chọn: vẽ nhờ bằng máy vẽ chính rồi chép ra
let sn=null;const kept=new Map(),SB=new T.Color('#4a2a72');
function light(){
  if(!sn){sn=new T.Scene();sn.background=SB;sn.add(new T.HemisphereLight('#eef5ff','#a08672',1.7));for(const[cc,i,x,y,z]of[['#fff3e0',2.6,1.5,3,3.5],['#bcd8ff',2.2,-2,3,-2]]){const d=new T.DirectionalLight(cc,i);d.position.set(x,y,z);sn.add(d)}}
  if(!sn.environment&&env){sn.environment=env.texture;sn.environmentIntensity=.6}}
// c là nhân vật, hoặc tên một mẫu vật của ải 2 (ngựa, đại bàng, dây thừng). o: bg màu nền, w h cỡ ảnh, ps tư thế, mood nét mặt, yaw góc xoay, z độ rộng khung
function mini(q,c,f,o={}){light();const mau=typeof c==='string',w=o.w||200,h=o.h||200,cm=new T.PerspectiveCamera(20,w/h,.05,40),t=Math.tan(10*D2);let P,g;
  if(mau){g=MAU[c]();g.rotation.y=o.yaw??-.5;sn.add(g);g.updateMatrixWorld(true);const b=new T.Box3().setFromObject(g),s=b.getSize(V(0,0,0)),m=b.getCenter(V(0,0,0)),k=Math.max(s.y,s.x/(w/h))*(o.z||1.12);cm.position.set(m.x,m.y+k*.12,m.z+k/2/t+s.z/2);cm.lookAt(m)}
  else{const hi=c.ph?.some(k=>['non','sanho','say'].includes(k));P=make(c);P.pose(o.ps||{...POSE.idle,l:0},{air:!!c.bird});if(o.mood)P.setMood(o.mood);g=P.root;g.rotation.y=o.yaw??(f==='x'?-.5:.45);g.updateMatrixWorld(true);sn.add(g);const H=P.owl?1.36:P.m.H,k=(f==='h'||f==='m'?H*.56:f==='x'?H*1.12:H*1.3)*(o.z||1)*(hi?f==='h'?1.3:1.1:1),y=(f==='h'?H*.83:f==='m'?H*.9:H*.55)+(hi?H*.06:0);cm.position.set(0,y+k*.1,k/2/t+.2);cm.lookAt(0,y,0)}
  if(o.bg)sn.background=new T.Color(o.bg);R.setPixelRatio(1);R.setSize(w,h,false);R.render(sn,cm);q.width=w;q.height=h;q.getContext('2d').drawImage(gl,0,0);sn.background=SB;sn.remove(g);if(P)P.dispose();else g.traverse(a=>{if(a.isMesh){a.geometry.dispose();a.material.dispose()}});pw=ph=0;sn.environment=null}
const MAU={...MAU3,ngua:horseM,day:()=>M2.day(),dai(){const g=eagleM();for(const k in g.E)g.E[k].visible=k==='mo';g.W.forEach((q,i)=>{q.a.rotation.x=(i?1:-1)*.7;q.o.rotation.x=(i?1:-1)*.5});return g}};
function snap(q,c){const big=q.id==='lkc',w=big?Math.max(120,q.clientWidth)*2:260,h=big?Math.max(120,q.clientHeight)*2:320,k=c.id+c.lk;
light();
  let P=kept.get(k);if(!P){while(kept.size>1){const[a,o]=kept.entries().next().value;o.dispose();kept.delete(a)}P=make(c);kept.set(k,P);P.setMood('calm');P.pose(POSE.idle)}
  P.root.rotation.y=.72;sn.add(P.root);const H=P.owl?1.36:P.m.H,FH=Math.max(1.5,H*1.24,w<h?H*.98*h/w:0),cm=new T.PerspectiveCamera(20,w/h,.05,30);cm.position.set(0,H*.5+.15,FH/2/Math.tan(10*D2)+.2);cm.lookAt(0,H*.52,0);
  R.setPixelRatio(1);R.setSize(w,h,false);R.render(sn,cm);q.width=w;q.height=h;q.getContext('2d').drawImage(gl,0,0);sn.remove(P.root);pw=ph=0;sn.environment=null}
const adv3=setup({scene,cam,C,R,hemi,sun,fill,fill2,ringG,V,fx,put,mesh,basic,stroke,line,dot,solid,glow,dots,halos,stars,layer,flat,drawF,projs,dusts,finish,begin,shakeCam,proj,make,flash,holdItem,ADD,world:()=>world,frame:()=>frame,hideCast(){for(const p of cast.values())p.root.visible=false},fans:()=>fans.values()});
window.View={adv:adv3.draw,snap,mini,draw,fans,front(){C.to=null;C.yaw=0;C.pit=0;C.dist=0;C.x=0;C.px=C.py=C.pz=0},C,R,scene,cam,tuneOff(){quietTune=true},
  // đứng phía đối diện thì trái phải trên màn hình đảo lại, nên nút bấm cũng đảo theo
  back(was){const c=Math.cos(C.to??C.yaw);return was?c<.12:c<-.12},
  start(demo){C.dist=0;C.x=0;C.lift=0;if(demo)C.pit=0;else{C.yaw=0;C.to=null;C.pit=0}document.getElementById('tip').hidden=demo||!!C.used;if(!demo&&!C.used)setTimeout(()=>document.getElementById('tip').hidden=true,7000)}};
if(window.ADV)ADV.X.zOn=1; // bật đường có chiều sâu ở Vượt ải
document.getElementById('load').hidden=true;if(screen==='select')selectUI();
