// Dựng người 3D bằng mã: đầu, tóc, thân, quần áo đều nặn từ số liệu trong chars.js (CHARS, FACE), không dùng ảnh chụp.
// Hệ toạ độ của một người: đơn vị mét, y lên trên, mặt nhìn về +z, gốc nằm giữa hai bàn chân.
import * as T from './three.module.min.js';
const TAU=Math.PI*2,sst=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),L=(a,b,t)=>a+(b-a)*t;
export function rnd(s){let a=s|0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hash=s=>[...s].reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619),2166136261);
// nội suy mượt qua các mốc [[x,y],...] với x tăng dần
export function curve(k){return x=>{const n=k.length;if(x<=k[0][0])return k[0][1];if(x>=k[n-1][0])return k[n-1][1];let i=0;while(x>k[i+1][0])i++;
  const p=k[i],q=k[i+1],h=q[0]-p[0],t=(x-p[0])/h,m=j=>j<=0||j>=n-1?(k[Math.min(n-1,j+1)][1]-k[Math.max(0,j-1)][1])/(k[Math.min(n-1,j+1)][0]-k[Math.max(0,j-1)][0]):(k[j+1][1]-k[j-1][1])/(k[j+1][0]-k[j-1][0]);
  const t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*p[1]+(t3-2*t2+t)*h*m(i)+(-2*t3+3*t2)*q[1]+(t3-t2)*h*m(i+1)}}
const col=c=>new T.Color(c);
const hex=c=>'#'+col(c).getHexString();
const mul=(c,f)=>{const k=col(c);const h={};k.getHSL(h);return'#'+k.setHSL(h.h,h.s,clamp(h.l*f,0,1)).getHexString()};

// ---------- Lưới: gom nhiều mảnh vào một hình, có trọng số xương ----------
export class Mesh{
  constructor(){this.p=[];this.u=[];this.i=[];this.b=[];this.w=[]}
  v(x,y,z,u=0,v=0,b=[0,0],w=[1,0]){this.p.push(x,y,z);this.u.push(u,v);this.b.push(b[0],b[1],0,0);this.w.push(w[0],w[1],0,0);return this.p.length/3-1}
  // lưới (rows+1) x (cols+1); f(i/rows,j/cols) trả [x,y,z,u,v,bones,weights]
  grid(rows,cols,f,flip,raw){if(LOD.q<1&&!raw){if(rows>7)rows=Math.ceil(rows*LOD.q);if(cols>11)cols=Math.ceil(cols*LOD.q)}const s=this.p.length/3;for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++)this.v(...f(i/rows,j/cols));const c=cols+1;
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=s+i*c+j,b=a+1,d=a+c,e=d+1;flip?this.i.push(a,b,d,b,e,d):this.i.push(a,d,b,b,d,e)}return this}
  build(skin){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setIndex(this.i);
    if(skin){g.setAttribute('skinIndex',new T.Uint8BufferAttribute(this.b,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(this.w,4))}
    g.computeVertexNormals();weld(g);return g}
}
// loạn đấu đông người, hình nhỏ: lưới thưa hơn cho nhẹ máy
export const LOD={q:1};
// làm mượt pháp tuyến ở các đỉnh trùng vị trí (đường nối)
function weld(g){const p=g.attributes.position.array,n=g.attributes.normal.array,m=new Map();for(let i=0;i<p.length;i+=3){const k=Math.round(p[i]*2e4)+','+Math.round(p[i+1]*2e4)+','+Math.round(p[i+2]*2e4),q=m.get(k);if(q)q.push(i);else m.set(k,[i])}
  for(const q of m.values())if(q.length>1){let x=0,y=0,z=0;for(const i of q){x+=n[i];y+=n[i+1];z+=n[i+2]}const l=Math.hypot(x,y,z)||1;for(const i of q){n[i]=x/l;n[i+1]=y/l;n[i+2]=z/l}}}
export function canvas(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c}
export function tex(c,o={}){const t=new T.CanvasTexture(c);t.colorSpace=o.data?T.NoColorSpace:T.SRGBColorSpace;t.anisotropy=4;if(o.rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...o.rep)}return t}
let _weave,_hair;
const weave=()=>_weave??=tex(canvas(128,128,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){const v=110+((x+y)/2%2)*26+Math.random()*24|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x,y,2,2)}}),{data:1,rep:[7,7]});
const strands=()=>_hair??=tex(canvas(256,64,(g,w,h)=>{g.fillStyle='#8c8c8c';g.fillRect(0,0,w,h);for(let i=0;i<500;i++){const v=Math.random()*150+70|0;g.strokeStyle=`rgba(${v},${v},${v},.55)`;g.lineWidth=.6+Math.random()*1.5;const x=Math.random()*w;g.beginPath();g.moveTo(x,0);g.lineTo(x+(Math.random()-.5)*8,h);g.stroke()}}),{rep:[1,1]});

// ---------- Số đo cơ thể ----------
export function measure(c){
  const H=c.h*1.72,kid=c.kid??c.h<.9,fem=!!c.lash,b=c.w/20/c.h,s=H/1.72,fat=Math.max(0,b-1.08)*1.9+(c.belly?.35:0),wd=Math.pow(b,.6);
  const m={H,kid,fem,fat,s,b,hs:kid?L(.97,1.08,sst(.65,.9,c.h)):1.13*Math.pow(s,.4)};
  m.ank=.075*s;m.leg=H*(kid?.44:.482);m.U=m.leg*.505;m.K=m.leg*.495;m.hip=m.ank+m.leg;
  m.top=H-.236*m.hs;                       // chiều cao cằm
  m.neck=m.top-(kid?.012:.022)*s;m.sh=m.neck-.064*s;
  m.sx=.166*s*wd*(fem?.88:1)*(kid?.92:1);m.hx=.08*s*Math.pow(b,.5)*(fem?1.06:1);
  m.A=H*.168;m.F=H*.148;m.ar=.047*s*Math.pow(b,.75)*(fem?.84:1)*(kid?.95:1)*(c.arm||1);m.lr=.072*s*Math.pow(b,.7)*(fem?1.02:1);
  return m}
// xương: 0 hông,1 bụng,2 ngực,3 cổ,4 đầu,5-7 tay trước,8-10 tay sau,11-13 chân trước,14-16 chân sau
function skeleton(m){
  const B=[...Array(17)].map(()=>new T.Bone()),at=(i,p,x,y,z)=>{B[i].position.set(x,y,z);p!==null&&B[p].add(B[i])};
  const sp=m.hip+(m.sh-m.hip)*.28,ch=m.hip+(m.sh-m.hip)*.6;
  at(0,null,0,m.hip,0);at(1,0,0,sp-m.hip,0);at(2,1,0,ch-sp,0);at(3,2,0,m.neck-.03*m.s-ch,-.012*m.s);at(4,3,0,.05*m.s,.008*m.s);
  for(const[s,k]of[[1,5],[-1,8]]){at(k,2,s*m.sx*.95,m.sh-ch,-.008);at(k+1,k,0,-m.A,0);at(k+2,k+1,0,-m.F,0)}
  for(const[s,k]of[[1,11],[-1,14]]){at(k,0,s*m.hx,0,0);at(k+1,k,0,-m.U,0);at(k+2,k+1,0,-m.K,0)}
  m.sp=sp;m.ch=ch;m.hy=m.neck+.02*m.s;return B}

// ---------- Đầu ----------
const G2=(x,y,cx,cy,sx,sy)=>Math.exp(-((x-cx)**2)/(2*sx*sx)-((y-cy)**2)/(2*sy*sy));
function headShape(c,F,m){
  const wf=F.w/26*(m.kid?1.05:1),jaw=(F.j/25)*.0655*(m.kid?1.1:1),ch=.021+F.cw*.00155,cl=(F.c-33)*.0011; // cl: cằm dài ngắn
  const lo=y=>y<-.05?y-cl*sst(-.05,-.11,y):y;
  const hw=curve([[-.116,.004],[-.111,ch*.62],[-.1,ch*1.08],[-.082,L(ch*1.35,jaw*.92,.55)],[-.055,jaw],[-.025,.0715*wf],[.005,.0748*wf],[.04,.0755*wf],[.072,.0665*wf],[.097,.046],[.11,.025],[.116,.003]]);
  const zf=curve([[-.116,.062],[-.108,.076],[-.095,.083],[-.065,.0865],[-.03,.089],[0,.0885],[.035,.0925],[.065,.0855],[.09,.066],[.107,.038],[.116,.004]]);
  const zb=curve([[-.116,-.056],[-.108,-.03],[-.092,.01],[-.07,.05],[-.035,.083],[.005,.1],[.045,.101],[.075,.086],[.097,.061],[.11,.035],[.116,.004]]);
  const q=c.q,br=F.sk,ex=.0298*wf,ey=m.kid?-.010:-.005,nw=F.nw/5,nh=q&&!'Nhật BảnHàn Quốc'.includes(q)?1.25:m.kid?.72:.96,ml=-.066+(33-F.c)*.0004,chub=m.kid?1.5:1+m.fat*.9;
  const base=(a,y)=>{const s=Math.sin(a),k=Math.cos(a),W=hw(y),f=zf(y),b=zb(y),mid=(f-b)/2,r=(f+b)/2,e=.93;return[W*Math.sign(s)*Math.pow(Math.abs(s),e),lo(y),mid+r*Math.sign(k)*Math.pow(Math.abs(k),e)]};
  const feat=(x,y,sock)=>{const X=Math.abs(x);let d=0;
    if(sock)d-=.0095*G2(X,y,ex,ey-.001,.0125,.0078);
    d+=(m.fem||m.kid?.0012:.0032)*G2(X,y,ex-.003,ey+.0185,.017,.006);
    const t=sst(.012,-.034,y);d+=nh*(.0042+.0098*t)*Math.exp(-x*x/(2*(.0062+.002*t)**2))*sst(.02,.004,y)*sst(-.046,-.039,y);
    d+=nh*.0068*Math.exp(-x*x/(2*.0095**2))*Math.exp(-((y+.0365)**2)/(2*(y<-.0365?.0058:.0085)**2));
    d+=.0056*G2(X,y,.0108*nw,-.0385,.0052*nw,.0056);
    d+=.0034*chub*G2(X,y,.042,-.034,.016,.017)+(F.fold||c.lines?.0025:0)*G2(X,y,.034,-.036,.008,.01);
    d+=.0042*G2(x,y,0,ml+.0052,.0145,.0036)+.0048*G2(x,y,0,ml-.0055,.0125,.0044)-.0026*G2(x,y,0,ml,.017,.0016)-.0022*G2(x,y,0,ml-.0145,.013,.004);
    d+=.0046*G2(x,y,0,-.1,.013,.009);return d};
  const at=(a,y,sock=1)=>{const p=base(a,y),k=Math.cos(a);if(k>0){const f=sst(0,.45,k);p[2]+=feat(p[0],y,sock)*f}return p};
  // độ sâu mặt trước tại (x,y), chưa khoét hốc mắt
  const depth=(x,y)=>{let lo=0,hi=1.5;for(let i=0;i<22;i++){const q=(lo+hi)/2;base(q,y)[0]<Math.abs(x)?lo=q:hi=q}return at(lo,y,0)[2]};
  return{at,depth,ex,ey,ml,wf,jaw,hw,lo}}
const TX=.21,TY=.27; // ảnh da mặt phủ 21 x 27 cm nhìn từ trước
function headGeo(S){const M=new Mesh(),R=78,C=100;M.grid(R,C,(i,j)=>{const y=.116*Math.cos(Math.PI*(i*.94+.03*Math.sin(TAU*i)*.0+.03)),yy=i===0?.116:i===1?-.116:y;
    let a=(j*2-1)*Math.PI;a=a-.42*Math.sin(a*1)*(1-Math.abs(a)/Math.PI*.35);const p=S.at(a,yy),fr=Math.cos(a)>-.1;
    return[p[0],p[1],p[2],fr?.5+p[0]/TX:(p[0]>=0?.985:.015),.5+p[1]/TY]});return M.build()}
function paintFace(c,F,m,S,mood){return canvas(768,768,(g,W,HH)=>{
  const sk=F.sk,k=W/TX,ky=HH/TY,R=rnd(hash(c.id));g.fillStyle=sk;g.fillRect(0,0,W,HH);
  g.setTransform(k,0,0,-ky,W/2,HH/2);
  const soft=(x,y,rx,ry,co,al)=>{g.save();g.translate(x,y);g.scale(rx,ry);const q=g.createRadialGradient(0,0,0,0,0,1),h=hex(co);q.addColorStop(0,h+Math.round(al*255).toString(16).padStart(2,'0'));q.addColorStop(1,h+'00');g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()};
  const {ex,ey,ml}=S,dk=mul(sk,.62),red=m.fem||m.kid?'#e2574e':'#cf5a48';
  for(let i=0;i<90;i++)soft((R()-.5)*.17,(R()-.5)*.24,.006+R()*.012,.006+R()*.012,R()>.5?mul(sk,1.08):mul(sk,.9),.16);
  for(const s of[-1,1]){soft(s*.041,-.031,.026,.021,red,m.kid?.3:.2);soft(s*ex,ey,.024,.016,dk,.2);soft(s*(ex-.012),ey-.006,.01,.012,dk,.2);soft(s*.07,-.04,.022,.06,dk,.16);soft(s*(ex+.002),ey-.0135,.014,.005,dk,c.lines||F.fold?.4:.2)}
  soft(0,-.04,.02,.014,red,.18);soft(0,-.049,.015,.005,dk,.22);soft(0,-.083,.02,.006,dk,.26);soft(0,-.118,.06,.02,dk,.4);soft(0,.06,.06,.03,mul(sk,1.1),.25);soft(0,-.02,.007,.03,mul(sk,1.12),.4);
  if(!m.fem&&!m.kid&&!c.beard){soft(0,-.088,.05,.03,'#5b5660',.12);soft(0,-.055,.03,.008,'#5b5660',.13)}
  g.lineCap='round';
  for(const s of[-1,1]){soft(s*.0062*F.nw/5,-.0452,.0036,.0021,'#3b1612',.95);soft(s*.0062*F.nw/5,-.0452,.0028,.0016,'#2a0e0c',1);g.strokeStyle=dk;g.globalAlpha=.45;g.lineWidth=.0008;g.beginPath();g.arc(s*.0118*F.nw/5,-.0405,.0055,s>0?-1.2:Math.PI-1,s>0?1:Math.PI+1.2);g.stroke();g.globalAlpha=1}
  // lông mày: từng sợi
  const bc=c.brow||(m.kid?'#2e211e':c.hc||'#1d1719'),bt=F.bt/3,an=mood==='angry'||mood==='spit'?1:mood==='win'?-.5:mood==='hurt'?-.9:0;
  for(const s of[-1,1])for(let i=0;i<230;i++){const t=R(),th=.0026*bt*(t<.15?.75+t:t>.6?1.25-t*.9:1.05),x=ex-.0135+t*.030,y=ey+.0195+Math.sin(t*2.3)*.0022*(F.ba/2+.6)-(t>.7?(t-.7)*.012:0)+(R()-.5)*th*2-an*.0045*(1-t*1.5);
    g.strokeStyle=bc;g.globalAlpha=.55;g.lineWidth=.00055;g.beginPath();g.moveTo(s*x,y);g.lineTo(s*(x+.0032),y+.0013*(1-t*1.8));g.stroke()}g.globalAlpha=1;
  // nếp nhăn
  g.strokeStyle=dk;const wr=(al,w,...p)=>{g.globalAlpha=c.old?Math.min(.85,al*1.9):al;g.lineWidth=c.old?w*1.35:w;g.beginPath();g.moveTo(p[0],p[1]);g.quadraticCurveTo(p[2],p[3],p[4],p[5]);g.stroke()};
  if(F.fold||c.lines)for(const s of[-1,1]){wr(.45,.0011,s*.0165,-.043,s*.027,-.052,s*.0275,-.068);if(c.lines){for(const d of[-.004,0,.004])wr(.35,.0007,s*(ex+.017),ey+d*.5,s*(ex+.022),ey+d,s*(ex+.027),ey+d*1.9);wr(.4,.0009,s*(ex-.012),ey-.012,s*ex,ey-.0185,s*(ex+.013),ey-.012)}}
  if(c.old)for(const s of[-1,1]){wr(.3,.0009,s*.03,-.075,s*.037,-.088,s*.031,-.1);wr(.26,.0008,s*.046,-.03,s*.052,-.045,s*.047,-.062);wr(.3,.0008,s*(ex-.011),ey-.017,s*ex,ey-.024,s*(ex+.014),ey-.016);for(const q of[-.006,.006])wr(.3,.0008,s*(ex+.018),ey+q,s*(ex+.025),ey+q*1.7,s*(ex+.033),ey+q*2.6);for(const x of[.004,.009])wr(.2,.0006,s*x,ml+.012,s*x*1.05,ml+.015,s*x*1.1,ml+.018)}
  if(c.lines)for(const y of[.043,.051,.059])wr(.28,.0008,-.03,y,0,y+.003,.03,y);
  if(mood==='angry')for(const s of[-1,1])wr(.4,.0009,s*.0045,ey+.013,s*.0035,ey+.018,s*.0055,ey+.024);
  // miệng
  const M=(mood==='spit'?8.8:F.mw)/8.5*.0205,lip=F.lip||(m.fem?'#c25a55':mul(sk,.76)),mo=mood==='win'?'teeth':mood==='angry'?(c.soft?'flat':'grit'):mood==='hurt'||mood==='spit'?'open':F.m;
  const up=mo==='teeth'?.0072:mo==='smile'?.0052:mo==='smirk'?.0018:mo==='flat'?.0008:mo==='soft'?.0032:0;
  const lipPath=(o,lo)=>{g.beginPath();g.moveTo(-M,ml+up);g.quadraticCurveTo(-M*.45,ml+.0062+o,-M*.14,ml+.0072+o);g.quadraticCurveTo(0,ml+.0056+o,M*.14,ml+.0072+o);g.quadraticCurveTo(M*.45,ml+.0062+o,M,ml+up);g.quadraticCurveTo(M*.5,ml-.0125-lo,0,ml-.0128-lo);g.quadraticCurveTo(-M*.5,ml-.0125-lo,-M,ml+up);g.closePath()};
  const op=mo==='teeth'?(c.tongue?.0125:.0075):mo==='open'?(mood==='spit'?.022:.013):mo==='grit'?.0065:0;
  lipPath(op*.25,op*.75);g.fillStyle=lip;g.globalAlpha=m.fem?.9:.68;g.fill();g.globalAlpha=1;soft(0,ml-.0085-op*.75,M*.55,.0026,'#ffffff',.22);
  g.strokeStyle=mul(lip,.38);
  const tong=()=>{if(!c.tongue||mo!=='teeth')return;const w=M*.46;g.beginPath();g.moveTo(-w,ml-.0085);g.quadraticCurveTo(0,ml-.0062,w,ml-.0085);g.lineTo(w*.95,ml-.0165);g.quadraticCurveTo(w*.8,ml-.0245,0,ml-.0248);g.quadraticCurveTo(-w*.8,ml-.0245,-w*.95,ml-.0165);g.closePath();g.fillStyle='#d9737a';g.fill();g.lineWidth=.0008;g.strokeStyle='#9c3f48';g.stroke();g.lineWidth=.0009;g.beginPath();g.moveTo(0,ml-.0095);g.lineTo(0,ml-.017);g.stroke();soft(w*.3,ml-.019,w*.4,.003,'#ffffff',.35)};
  if(op){const pth=()=>{g.beginPath();g.moveTo(-M*.88,ml+up*.8);g.quadraticCurveTo(0,ml+.0012+op*.25-(mo==='teeth'?.004:0),M*.88,ml+up*.8);g.quadraticCurveTo(M*.45,ml-op*1.05,0,ml-op*1.1);g.quadraticCurveTo(-M*.45,ml-op*1.05,-M*.88,ml+up*.8)};
    pth();g.fillStyle='#4a1519';g.fill();g.save();pth();g.clip();g.fillStyle='#f5efe6';if(mo==='open')g.fillRect(-M*.6,ml+.0008,M*1.2,.004);else{g.fillRect(-M,ml-(c.tongue&&mo==='teeth'?.0032:op*(mo==='grit'?1.3:.72)),M*2,op*2.2);g.globalAlpha=.28;g.lineWidth=.0004;g.strokeStyle='#8a7468';for(let x=-5;x<=5;x++){g.beginPath();g.moveTo(x*.0036,ml+.01);g.lineTo(x*.0036,ml-.02);g.stroke()}if(mo==='grit'){g.globalAlpha=.6;g.lineWidth=.0007;g.beginPath();g.moveTo(-M,ml-op*.4);g.lineTo(M,ml-op*.4);g.stroke()}g.globalAlpha=1}
      g.restore();pth();g.lineWidth=.0008;g.strokeStyle=mul(lip,.45);g.stroke();tong()}
  else{g.lineWidth=.0012;g.beginPath();g.moveTo(-M*1.02,ml+up);g.quadraticCurveTo(-M*.4,ml-.0012-up*.35,0,ml+.0002);g.quadraticCurveTo(M*.4,ml-.0012-up*.35,M*1.02,ml+up*(mo==='smirk'?2:1));g.stroke()}
  for(const s of[-1,1])soft(s*M*1.06,ml+up,.004,.004,dk,.4);
  // râu
  if(c.goat){g.strokeStyle=c.goat;g.lineWidth=.0006;for(let i=0;i<620;i++){const up=i<330,x=(R()-.5)*(up?.052:.034),ax=Math.abs(x),y=up?-.0525-R()*.0065-ax*.18:-.094-R()*.02+ax*.25;if(up&&ax<.0025)continue;g.globalAlpha=up?.5:.6;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.sign(x)*.0009,y-.0032);g.stroke()}g.globalAlpha=1}
  if(c.beard||c.mous){g.strokeStyle=c.beard||c.mous;const n=c.beard?2600:500;for(let i=0;i<n;i++){const x=(R()-.5)*(c.beard?.15:.05),y=c.beard?-.045-R()*.085:-.053-R()*.009+Math.abs(x)*-.12;const ax=Math.abs(x);if(c.beard){if(y>-.052-(.035-Math.min(.035,ax))*.25&&ax<.035)continue;if(ax>.05&&y>-.02)continue;if(ax<M*.95&&y>ml-.0135&&y<ml+.0065)continue;if(ax<.013&&y>-.05)continue}
      g.globalAlpha=.7;g.lineWidth=.0008;g.beginPath();g.moveTo(x,y);g.lineTo(x+(R()-.5)*.003+Math.sign(x)*.001,y-.0045-R()*.003);g.stroke()}g.globalAlpha=1}
})}
const _eyes={};
function eyeTex(ic){return _eyes[ic]??=tex(canvas(512,256,(g,w,h)=>{g.fillStyle='#f3ece6';g.fillRect(0,0,w,h);const x=w/4,y=h/2,r=h*.165;g.save();g.translate(x,y);
  const v=g.createRadialGradient(0,0,r*1.2,0,0,r*3);v.addColorStop(0,'#f3ece600');v.addColorStop(1,'#d3a294aa');g.fillStyle=v;g.fillRect(-x,-y,w/2,h);
  const q=g.createRadialGradient(0,0,r*.2,0,0,r);q.addColorStop(0,mul(ic,1.5));q.addColorStop(.75,ic);q.addColorStop(1,'#120a0a');g.fillStyle=q;g.beginPath();g.arc(0,0,r,0,7);g.fill();
  for(let i=0;i<70;i++){const a=i/70*TAU;g.strokeStyle=i%2?mul(ic,2.1)+'55':'#00000044';g.lineWidth=1;g.beginPath();g.moveTo(Math.cos(a)*r*.45,Math.sin(a)*r*.45);g.lineTo(Math.cos(a)*r*.92,Math.sin(a)*r*.92);g.stroke()}
  g.fillStyle='#070405';g.beginPath();g.arc(0,0,r*.44,0,7);g.fill();g.fillStyle='#ffffffee';g.beginPath();g.arc(-r*.32,-r*.38,r*.2,0,7);g.fill();g.fillStyle='#ffffff66';g.beginPath();g.arc(r*.35,r*.35,r*.12,0,7);g.fill();g.restore()}))}
const std=(o)=>new T.MeshStandardMaterial({roughness:.7,metalness:0,envMapIntensity:.6,...o});

// ---------- Tóc ----------
// line: cao độ chân tóc trước/bên/sau; vol: độ dày trên/bên/sau; nhóm lọn: [số lọn, góc từ, góc đến, cao từ, cao đến, dài, hướng chảy, trọng lực, xoăn, bề rộng]
const HAIR={
 crew:{v:[.010,.005,.006],g:[[170,-1.5,1.5,.07,.113,.02,[.1,.55,.8],-.05,0,.0042]]},
 buzz:{v:[.010,.005,.006],g:[[520,-3.14,3.14,.066,.1155,.019,[.05,1,.35],-.05,.12,.0036],[520,1.15,5.13,-.06,.09,.013,[0,-.5,-.6],.1,.08,.0036]]},
 cut:{v:[.013,.0045,.005],g:[[620,-3.14,3.14,.07,.1155,.013,[.12,.9,.75],-.02,0,.003],[420,1.0,5.28,-.02,.085,.007,[0,-.8,-.4],.05,0,.0026]]},
 bald:{v:[.004,.006,.006],bald:1,g:[[50,1.1,5.1,-.03,.03,.02,[0,-1,-.3],.3,.1,.008]]},
 neat:{v:[.016,.006,.008],g:[[90,-1.3,1.3,.066,.112,.055,[-1,.12,-.15],.12,.05,.0095],[50,1.2,5,.03,.09,.035,[0,-1,-.3],.3,0,.009]]},
 side:{v:[.017,.006,.008],g:[[100,-1.35,1.35,.066,.112,.06,[-1,.35,-.25],.12,.08,.0095],[50,1.2,5,.03,.09,.035,[0,-1,-.3],.3,0,.009]]},
 white:{v:[.015,.007,.009],g:[[90,-1.35,1.35,.07,.112,.05,[-.5,.4,-.8],.12,.12,.009],[60,1.2,5,.0,.09,.035,[0,-1,-.3],.3,.1,.009]]},
 swept:{v:[.021,.006,.008],g:[[60,-.75,.95,.068,.095,.062,[.75,.55,.35],.05,.1,.0105],[80,-1.5,1.5,.085,.114,.06,[.75,.25,-.35],.1,.1,.0105],[60,1.2,5,.03,.09,.035,[0,-1,-.35],.3,0,.009]]},
 sweep:{v:[.025,.010,.014],g:[[70,-1.0,1.0,.072,.096,.072,[.85,.55,.5],.13,.35,.0115],[100,-1.8,1.8,.084,.114,.07,[.7,.3,-.4],.12,.35,.0115],[90,1.2,5,.0,.095,.05,[.1,-1,-.5],.3,.25,.0105]]},
 quiff:{v:[.02,.005,.007],g:[[90,-.95,.95,.07,.1,.055,[.15,1,.5],-.04,.12,.01],[60,-1.6,1.6,.09,.114,.05,[.1,.5,-.7],.05,.1,.01],[50,1.2,5,.03,.09,.03,[0,-1,-.3],.3,0,.009]]},
 spiky:{v:[.016,.008,.01],g:[[110,-1.9,1.9,.07,.114,.055,[0,1.1,.25],-.05,.1,.0105],[90,0,6.28,.05,.1,.05,[0,.35,0],0,.1,.0105]],out:.9},
 fringe:{v:[.018,.009,.012],low:.012,g:[[90,-1.05,1.05,.082,.1,.058,[.25,-.4,1],.55,.05,.0105],[80,-1.8,1.8,.085,.114,.06,[.2,.1,.4],.3,.08,.0105],[70,1.2,5,.0,.09,.045,[0,-1,-.3],.4,0,.01]]},
 bowl:{v:[.02,.014,.016],low:.018,g:[[110,-1.2,1.2,.085,.104,.072,[.05,-.4,1],.6,.02,.0115],[130,1,5.3,.03,.1,.085,[0,-1,0],.6,.02,.0115]]},
 jag:{v:[.02,.014,.016],low:.022,g:[[100,-1.2,1.2,.085,.106,.082,[.2,-.4,1],.6,.12,.0105],[130,1,5.3,.02,.1,.085,[0,-1,0],.6,.12,.0105]]},
 girl:{v:[.016,.012,.014],low:.02,part:0,g:[[110,-1.0,1.0,.088,.108,.09,[.04,-.4,1],.7,.03,.0095],[190,1.0,5.28,-.01,.1,.34,[0,-1,-.1],.8,.05,.012]]},
 long:{v:[.017,.012,.014],part:-.15,g:[[70,-1.2,1.2,.072,.112,.33,[1,-.2,.1],.8,.1,.012,1],[190,1.1,5.18,-.01,.1,.36,[0,-1,-.1],.8,.08,.013]]},
 longb:{v:[.018,.012,.014],part:.5,g:[[80,-1.25,1.25,.072,.112,.33,[1,-.2,.15],.8,.06,.012,1],[190,1.1,5.18,-.01,.1,.36,[0,-1,-.1],.8,.05,.013]]},
 lob:{v:[.018,.013,.015],part:.35,g:[[80,-1.25,1.25,.074,.112,.135,[1,-.1,.02],.8,.04,.0125,1],[230,1.05,5.23,-.01,.1,.118,[0,-1,-.05],.8,.03,.0135]]},
 half:{v:[.016,.010,.013],part:.2,g:[[130,-1.35,1.35,.073,.112,.1,[.12,.28,-1],.05,.04,.0105],[60,1.3,4.98,.03,.1,.07,[0,-.1,-1],.1,.03,.0105],[230,1.85,4.43,-.03,.085,.36,[0,-1,-.1],.8,.05,.0125]]},
 bob:{v:[.018,.014,.016],part:.45,g:[[70,-1.2,1.2,.072,.112,.17,[1,-.2,.2],.8,.05,.012,1],[180,1.0,5.28,-.01,.1,.13,[0,-1,-.05],.8,.05,.013]]},
 wavy:{v:[.022,.016,.018],part:.4,g:[[80,-1.2,1.2,.072,.112,.27,[1,-.05,.2],.6,.9,.013,1],[190,1.0,5.28,-.01,.1,.27,[0,-1,-.05],.7,.9,.0135]]},
 curly:{v:[.021,.015,.017],g:[],puff:[330,.0125,.92]},
 afro:{v:[.05,.042,.044],g:[],puff:[430,.0165,.9]},
 braid:{v:[.01,.009,.01],g:[[120,-1.3,1.3,.074,.112,.07,[0,.2,-1],.05,.05,.009],[80,1.2,5.08,.0,.09,.05,[0,-.7,-.5],.2,0,.009]],braid:1},
 wisp:{v:[.016,.011,.012],part:.3,g:[[110,-1.3,1.3,.074,.112,.085,[.15,.3,-1],.02,.06,.01],[100,1.2,5.08,-.02,.09,.06,[0,.35,-1],0,.04,.01],[38,-.6,.6,.084,.098,.05,[.04,-.4,1],.55,.05,.0034]],bun:1},
 bun:{v:[.013,.010,.011],part:.3,g:[[110,-1.3,1.3,.072,.112,.085,[.15,.25,-1],.02,.04,.01],[100,1.2,5.08,-.02,.09,.06,[0,.35,-1],0,.04,.01]],bun:1}
};
function hairGeo(c,S,m){
  const st=HAIR[c.hair];if(!st)return[];const R=rnd(hash(c.id)+7),M=new Mesh(),B=new Mesh();
  const hl=a=>{a=Math.abs(((a+Math.PI)%TAU+TAU)%TAU-Math.PI);const f=.071-(st.low||0)*.4;
    if(st.bald)return a<1.05?.2:L(.2,.028,sst(1.05,1.5,a))-(a>1.7?.07*sst(1.7,2.3,a):0);
    return a<.8?f+.004*Math.cos(a*5):a<1.22?L(f+.0,.004,sst(.8,1.22,a)):a<1.5?L(.004,-.012,sst(1.22,1.36,a)):a<1.85?L(-.012,.022,sst(1.5,1.6,a))-.0*a:L(.022,-.066,sst(1.85,2.35,a))};
  const volAt=(a,y)=>{const t=sst(.03,.1,y),b=Math.cos(a)<-.2?st.v[2]:st.v[1];return L(b,st.v[0],t)};
  // mũ tóc nền
  const capAt=(a,y,k)=>{const p=S.at(a,y,0),n=new T.Vector3(p[0]/.0058,p[1]/.0134,(p[2]+.004)/.0095).normalize(),o=volAt(a,y)*k;return[p[0]+n.x*o,p[1]+n.y*o,p[2]+n.z*o]};
  if(!st.bald)M.grid(30,84,(i,j)=>{const a=(j*2-1)*Math.PI,h=hl(a),y=.1159*Math.cos(i*Math.acos(clamp(h/.116,-1,1))),e=1-sst(.8,1,i),n=.86+.14*Math.sin(j*TAU*21+Math.sin(i*9)*1.5);const p=capAt(a,y,(e*.93+.07)*n);if(i>.995){const q=S.at(a,y,0);return[q[0]*.985,q[1],q[2]*.985,j*6,i]}return[...p,j*6,i]});
  const lock=(p,d,len,grav,curl,wd,flow,tone)=>{const seg=len>.12?9:len>.05?6:4,st0=len/seg,pts=[p.clone()],ph=R()*7,V=new T.Vector3(),side=new T.Vector3();
    for(let i=1;i<=seg;i++){const dn=len>.12?sst(.03,.072,Math.abs(pts[i-1].x))+sst(-.02,-.07,pts[i-1].z):0;d.addScaledVector(flow,.35*(1-Math.min(1,dn)));d.y-=grav*.5+Math.min(1,dn)*.9;if(curl){const a=ph+i*(curl>2?1.6:1.25);side.set(Math.cos(a),0,Math.sin(a));d.addScaledVector(side,curl*.42)}d.normalize();const q=pts[i-1].clone().addScaledVector(d,st0);
      // không xuyên qua đầu, cổ, vai
      if(q.y>-.085){V.set(q.x/(.0815*S.wf),q.y/.122,(q.z+.005)/.1015);const l=V.length(),mn0=1.045+(1-i/seg)*.05,mx=st.out||len>.12&&q.y<-.02?9:1.09+(q.y>.03?st.v[0]*9:st.v[1]*5),mn=l<mn0?mn0:l>mx?mx:0;if(mn&&l>0){q.x*=mn/l;q.z=(q.z+.005)*mn/l-.005;if(q.y>0)q.y*=mn/l}if(q.z>.055&&Math.abs(q.x)<.055&&q.y<.02&&len>.1){q.x=Math.sign(q.x||1)*.06}}
      else if(q.z<.05){const lim=-.062-sst(-.12,-.2,q.y)*(.045+m.fat*.03);if(Math.abs(q.x)<.075){if(q.z>lim)q.z=L(q.z,lim,.8)}else if(q.y<-.15)q.z=Math.min(q.z,lim*.75)}
      pts.push(q)}
    B.lk??=[];const id=B.lk.n=(B.lk.n||0)+1;const n=5,up=new T.Vector3(),t=new T.Vector3(),b=new T.Vector3(),o=B.p.length/3;
    for(let i=0;i<=seg;i++){t.copy(pts[Math.min(seg,i+1)]).sub(pts[Math.max(0,i-1)]).normalize();up.set(pts[i].x,Math.max(pts[i].y,-.02)*.7,pts[i].z+.004).normalize();b.crossVectors(t,up).normalize();up.crossVectors(b,t).normalize();const f=i/seg,r=wd*(f<.25?.72+f*1.1:Math.pow(1-(f-.25)/.75,.62))+.0004;
      for(let k=0;k<=n;k++){const a=k/n*TAU,x=Math.cos(a)*r,y=Math.sin(a)*r*.42;B.v(pts[i].x+b.x*x+up.x*y,pts[i].y+b.y*x+up.y*y,pts[i].z+b.z*x+up.z*y,tone+k*.05,f)}}
    for(let i=0;i<seg;i++)for(let k=0;k<n;k++){const a=o+i*(n+1)+k;B.i.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2);B.lk.push(id,id)}};
  for(const[n,a0,a1,y0,y1,len,fl,gr,cu,wd,part]of st.g)for(let i=0;i<n;i++){const a=L(a0,a1,(i+R())/n),y=L(y0,y1,R());if(y<hl(a)+.002)continue;const q=capAt(a,y,.62),p=new T.Vector3(...q);
    const flow=new T.Vector3(...fl);if(part){const s=Math.sign(q[0]-(st.part||0)*.05)||1;flow.x*=s}
    if(fl[0]===0&&fl[1]<-.5||fl[1]===-1){flow.x+=p.x*4;flow.z+=Math.cos(a)*.15}
    if(st.out){const o=st.out;flow.x+=p.x*13*o;flow.y+=Math.max(0,p.y)*7*o;flow.z+=p.z*10*o}
    if(st.bun&&Math.cos(a)<.2){flow.set(-p.x*6,.045-p.y,-.09-p.z).multiplyScalar(9)}
    flow.normalize();const d=new T.Vector3(p.x*9,p.y*6,p.z*8).normalize().multiplyScalar(.35).add(flow).normalize();
    lock(p,d,len*(len<.1?1.25:1)*(.78+R()*.4),gr,cu,wd*(len<.1?1.35:1.1)*(.7+R()*.5),flow,R())}
  if(st.puff){const[n,r,k]=st.puff;for(let i=0;i<n;i++){const y=L(-.075,.1155,(i+.5)/n),a=((i*2.39996)%TAU)-Math.PI;if(y<hl(a)+r*.55)continue;const q=capAt(a,y,k),z=r*(.8+R()*.45);blobInto(B,new T.Vector3(q[0]+(R()-.5)*.006,q[1]+(R()-.5)*.006,q[2]+(R()-.5)*.006),z,z*.92,z,R()*3,[0,0],[1,0],6)}B.lk=null}
  if(st.braid)for(const s of[-1,1])for(let i=0;i<12;i++)for(const k of[-1,1]){const y=-.035-i*.019,p=new T.Vector3(s*(.074+Math.min(i,3)*.006)+k*.006,y,-.035+Math.min(i,4)*.012);blobInto(B,p,.0115-i*.0003,.0145,.0115-i*.0003,k*.6)}
  if(st.bun){const p=new T.Vector3(0,.055,-.115);for(let i=0;i<26;i++){const a=i/26*TAU,r=.028;blobInto(B,new T.Vector3(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r,p.z-.006),.018,.018,.022,a)}blobInto(B,p.clone().setZ(-.135),.026,.026,.02,0)}
  return[M.p.length?M.build():null,B.p.length?B.build():null,B.lk]}
function blobInto(M,p,rx,ry,rz,rot=0,b=[0,0],w=[1,0],seg=8){const c=Math.cos(rot),s=Math.sin(rot);M.grid(seg,seg+4,(i,j)=>{const t=i*Math.PI,a=-j*TAU,x=Math.sin(t)*Math.cos(a)*rx,y=Math.cos(t)*ry,z=Math.sin(t)*Math.sin(a)*rz;return[p.x+x*c-y*s,p.y+x*s+y*c,p.z+z,j,i,b,w]})}

// ---------- Mí mắt ----------
function lidGeo(c,F,S,side,open){ // open: 1 mở bình thường, 0 nhắm
  const M=new Mesh(),D=Math.PI/180,r=.01395,U=(F.eo<2.2?9:L(12,31,clamp((F.eo-2.2)/2.8,0,1)))*open-(1-open)*9,Lw=L(8,17,clamp((F.eo-1.6)/3.4,0,1))*(open*.9+.1),ti=side*(4+(F.ba||0)*.6);
  const e=(s,k)=>[Math.sin(s*64*D)*Math.cos(k*D),Math.sin(k*D),Math.cos(s*64*D)*Math.cos(k*D)],up=s=>U*Math.pow(1-Math.abs(s)**2.3,.8)+ti*s,lo=s=>-Lw*Math.pow(1-s*s,.75)+ti*s;
  M.grid(6,16,(i,j)=>{const s=j*2-1,k=L(up(s),78,i*i),p=e(s*(1+i*.15),k),q=r*(1+.035*Math.sin(Math.min(1,i*3)*Math.PI));return[p[0]*q,p[1]*q,p[2]*q,.5,.5]},1);
  M.grid(5,16,(i,j)=>{const s=j*2-1,k=L(lo(s),-78,i*i),p=e(s*(1+i*.15),k),q=r*(.985+.012*Math.sin(Math.min(1,i*3)*Math.PI));return[p[0]*q,p[1]*q,p[2]*q,.5,.5]});
  const K=new Mesh(),f=c.lash?1:.62;K.grid(2,18,(i,j)=>{const s=j*2-1,out=s*side,k=up(s)+(i-.35)*(5.2*f+(c.lash&&out>.3?(out-.3)*5:0))*(1-Math.abs(s)**8*.5),x=s*(1.0+(c.lash&&out>.6?(out-.6)*.18*i:0)),p=e(x,k),q=r*1.022+.0007;return[p[0]*q,p[1]*q,p[2]*q]},1);
  if(!m0(c))K.grid(1,14,(i,j)=>{const s=(j*2-1)*.92,k=up(s)+11+i*1.6,p=e(s,k),q=r*1.047;return[p[0]*q,p[1]*q,p[2]*q]},1);
  return[M.build(),K.build()]}
const m0=c=>c.id==='erik'||c.id==='henry';
const tube=(pts,r,o={})=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),!!o.closed),o.seg||pts.length*4,r,o.rad||8,!!o.closed);

// ---------- Quần áo ----------
const cloth=(c,base,draw)=>canvas(512,512,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);draw&&draw(g,w,h);g.globalAlpha=.05;for(let i=0;i<500;i++){g.fillStyle=i%2?'#000':'#fff';g.fillRect(Math.random()*w,Math.random()*h,1,2+Math.random()*4)}g.globalAlpha=1});
// ảnh thân áo: u=.5 là giữa ngực, trên cùng là cổ áo. Dùng lại các hoạ tiết PAT của bản 2D
function shirtTex(c,m){return tex(cloth(c,c.top,(g,W,H)=>{
  const w=c.w,Tt=50,put=(cx,back)=>{g.save();g.translate(W*cx,H*.905);const k=H/70;g.scale(W*.25/w*.98,k);if(PAT[c.pat]&&c.pat!=='collar'&&!(back&&/office|jersey|gi|lucky|ballet|bigflower|bodice|archer|drape|aodai|denim/.test(c.pat))){g.beginPath();g.rect(-w*1.03,-70,w*2.06,90);g.clip();PAT.d3=1;PAT[c.pat](g,w,Tt,c);PAT.d3=0}g.restore()};
  if(c.pat==='vest'){g.fillStyle=c.vc;const e=[.455,.62];g.beginPath();g.moveTo(0,0);g.lineTo(W*.41,0);g.quadraticCurveTo(W*.47,H*.3,W*e[0],H);g.lineTo(0,H);g.fill();g.beginPath();g.moveTo(W,0);g.lineTo(W*.59,0);g.quadraticCurveTo(W*.56,H*.3,W*e[1],H);g.lineTo(W,H);g.fill();g.lineWidth=5;g.strokeStyle=mul(c.vc,.72);g.beginPath();g.moveTo(W*.41,0);g.quadraticCurveTo(W*.47,H*.3,W*e[0],H);g.moveTo(W*.59,0);g.quadraticCurveTo(W*.56,H*.3,W*e[1],H);g.stroke()}
  else{put(.5);put(0,1);put(1,1)}
  if(c.pat==='gi'){g.fillStyle=c.vc;g.fillRect(0,0,W*.27,H);g.fillRect(W*.73,0,W*.27,H);g.fillStyle='#e8344a';g.fillRect(0,H*.78,W,H*.09)}
  if(c.pat==='office'){g.fillStyle='#4a2f22';g.fillRect(0,H*.95,W,H*.05)}
  const num=(x,s)=>{g.save();g.translate(W*x,H*.52);g.scale(.82,1);g.font=`800 ${s}px "Be Vietnam Pro",sans-serif`;g.textAlign='center';g.fillStyle=c.nc;g.fillText(c.num,0,s*.36);g.restore()};if(c.num){num(.5,130);num(0,190);num(1,190)}
  const sk=FACE[c.id].sk,neck=(d,hw)=>{g.fillStyle=sk;g.beginPath();g.moveTo(W*(.5-hw),0);g.quadraticCurveTo(W*(.5-hw*.45),H*d*.8,W*.5,H*d);g.quadraticCurveTo(W*(.5+hw*.45),H*d*.8,W*(.5+hw),0);g.fill();g.lineWidth=7;g.strokeStyle=mul(c.top,.86);g.stroke()};
  if(c.vneck)neck(.2,.105);else if(!c.polo&&!c.mand&&c.pat!=='gi'&&c.pat!=='collar'&&c.pat!=='denim')neck(m.fem?.11:.07,.115);if(c.pat==='denim'){neck(.19,.085);g.setLineDash([6,4]);g.lineWidth=2;g.strokeStyle='#dfe6ff';for(const q of[-1,1]){g.beginPath();g.moveTo(W*(.5+q*.1),0);g.quadraticCurveTo(W*(.5+q*.055),H*.16,W*.5,H*.22);g.stroke()}g.setLineDash([])}
  if(c.polo){g.fillStyle=mul(c.polo,.92);g.fillRect(W*.485,0,W*.03,H*.3);g.fillStyle='#ffffffcc';for(const y of[.1,.18,.26]){g.beginPath();g.arc(W*.5,H*y,3.4,0,7);g.fill()}}
}))}
function skirtTex(c){return tex(cloth(c,c.bc,(g,W,H)=>{if(PAT[c.pat]&&c.pat!=='collar'&&c.pat!=='vest')for(let i=0;i<4;i++)for(let j=0;j<2;j++){g.save();g.translate(W*(i+.5)/4,H*(.5+j*.5));g.scale(W/4/64,H/2/64);PAT[c.pat](g,c.w,50,c);g.restore()}if(c.pat==='collar'){g.fillStyle='#fff';g.fillRect(0,H*.95,W,H*.025);if(c.sash){for(let i=0;i<9;i++){const x=W*(i+.5)/9,y=H*.86,z=W/62;g.beginPath();g.moveTo(x,y+z*1.3);g.bezierCurveTo(x-z*2.2,y-z*.4,x-z,y-z*1.7,x,y-z*.6);g.bezierCurveTo(x+z,y-z*1.7,x+z*2.2,y-z*.4,x,y+z*1.3);g.fill()}}}}))}

// ---------- Ghép thành người ----------
// Váy dạ hội: mỗi khung hình tính lại để gấu váy chạm đất và phủ theo chân đang đá
function drapeGown(P,ps,hipY){const{o,n:[R,C],y0,wx,zf,zb}=P.gown,{m}=P,h=P.B[0].position.y,pos=o.geometry.attributes.position,yb=-(h-.018-(P.c.hem?.0131*P.c.hem*P.m.s:0)),sq=clamp(1-h/m.hip,0,1),s=m.s,hh=.75*hipY,hx=Math.sin(hh),hz=Math.cos(hh);
  const legs=[ps.lF,ps.lB].map(a=>{const t=a[0]*D,u=t+a[1]*D,K=[Math.sin(t)*m.U,-Math.cos(t)*m.U];return[K,[K[0]+Math.sin(u)*m.K,K[1]-Math.cos(u)*m.K]]}),at=([K,A],t)=>t<.5?[K[0]*t*2,K[1]*t*2]:[L(K[0],A[0],t*2-1),L(K[1],A[1],t*2-1)];
  let k=0;for(let i=0;i<=R;i++){const t=i/R,e=Math.pow(t,.72),y=L(y0,yb,t),fl=(.30*(P.c.flare||1)+.22*sq)*s*e;let F=[0,0],K=[0,0];
    for(const g of legs){const q=at(g,t*.97),dy=.1-.2*t*t*t,cl=P.c.hem?.075+.06*t:.075,f=q[0]+cl-(zf+fl),b=-q[0]+cl-(zb+fl);if(f>F[0])F=[f,Math.max(0,q[1]+dy-y)];if(b>K[0])K=[b,Math.max(0,q[1]+dy-y)]}
    for(let j=0;j<=C;j++){const a=(j/C*2-1)*Math.PI,sn=Math.sin(a),cs=Math.cos(a),r=fl+.016*s*t*Math.sin(a*12),c1=Math.cos(a-hh),w=c1>0?c1**1.5:(-c1)**1.5,q=c1>0?F:K,d=q[0]*w*(c1>0?1:-1);
      pos.setXYZ(k++,sn*(wx+r)+hx*d,y+q[1]*w,cs*((cs>0?zf:zb)+r)+hz*d)}}
  pos.needsUpdate=true;o.geometry.computeVertexNormals()}
export function gownTex(c){return tex(canvas(1024,512,(g,W,H)=>{
  if(c.pat==='denim'){g.fillStyle=c.bc;g.fillRect(0,0,W,H);for(let i=0;i<1500;i++){g.fillStyle=i%2?'#ffffff10':'#00000014';g.fillRect(Math.random()*W,Math.random()*H,1.5,6)}g.strokeStyle='#dfe6ff';g.lineWidth=2.2;g.setLineDash([9,5]);for(const x of[.485,.515,.33,.34,.66,.67,.12,.88]){g.beginPath();g.moveTo(W*x,0);g.lineTo(W*x,H);g.stroke()}for(const y of[.93,.955]){g.beginPath();g.moveTo(0,H*y);g.lineTo(W,H*y);g.stroke()}g.fillStyle='#ffd45e';for(const y of[.14,.36,.58,.8]){g.beginPath();g.ellipse(W/2,H*y,7,11,0,0,7);g.fill()}return}
  if(c.silk){const gc=c.gc||c.bc;g.fillStyle=gc;g.fillRect(0,0,W,H);for(let i=0;i<72;i++){const x=i*W/72;g.fillStyle=i%3?mul(gc,1.16)+'66':mul(gc,.7)+'88';g.fillRect(x,0,W/72*(.5+(i*7%5)*.12),H)}const R=rnd(6);if(c.gc)for(let i=0;i<16;i++)for(let j=0;j<4;j++){g.save();g.translate((i+(j%2)/2+.3)*W/16,H*(.14+j*.23));g.scale(1.9,3);mai(g,0,0,1.5);g.restore()}else for(let i=0;i<420;i++){const y=R()**.6;g.fillStyle=i%3?'#ffe9b0cc':'#ffffffcc';g.beginPath();g.arc(R()*W,H*y,.8+R()*1.6,0,7);g.fill()}g.fillStyle='#f0dc9a';g.fillRect(0,H*.965,W,H*.035);return}
  const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'#f9d5df');q.addColorStop(1,c.bc);g.fillStyle=q;g.fillRect(0,0,W,H);
  for(const[n,y,co,o]of[[16,.93,'#f6b9cc',.5],[16,.68,'#fbd3de',0],[16,.42,'#fff1f1',.5]])for(let i=-1;i<=n;i++){const x=(i+o)*W/n+W/n/2,w=W/n*.72;g.beginPath();g.moveTo(x-w*.8,0);g.bezierCurveTo(x-w,H*y*.65,x-w*.5,H*y*.9,x,H*y);g.bezierCurveTo(x+w*.5,H*y*.9,x+w,H*y*.65,x+w*.8,0);g.fillStyle=co;g.fill();g.lineWidth=2.5;g.strokeStyle='#dfa548';g.stroke()}
  g.fillStyle='#e9b84f';g.fillRect(0,H*.955,W,H*.045);const R=rnd(4);for(let i=0;i<170;i++){g.fillStyle=i%3?'#ffffffdd':'#ffe08add';g.beginPath();g.arc(R()*W,H*(.1+R()*.84),1+R()*1.8,0,7);g.fill()}}))}
export function buildPerson(c){
  const P0={};
  const m=measure(c),F=FACE[c.id],B=skeleton(m),root=new T.Group(),fig=new T.Group();root.add(fig);fig.add(B[0]);root.updateMatrixWorld(true);
  const sk=new T.Skeleton(B),skin=std({color:F.sk,roughness:.56}),mats=[skin],R=rnd(hash(c.id)+3),s=m.s;
  const add=(g,mat,bone)=>{const o=bone===undefined?new T.SkinnedMesh(g,mat):new T.Mesh(g,mat);if(bone===undefined){o.bind(sk,new T.Matrix4());o.frustumCulled=false;fig.add(o)}else B[bone].add(o);o.castShadow=true;o.receiveShadow=true;return o};
  const mk=o=>{const k=std(o);mats.push(k);return k};
  const cl=(o)=>mk({roughness:.86,bumpMap:weave(),bumpScale:.6,...o});
  const wt=(y,j,r)=>sst(j+r,j-r,y); // trọng số xương dưới khớp j
  // thân: các mặt cắt từ gấu áo tới cổ
  const f=m.fat,fe=m.fem&&!m.kid,W=m.sx,k=s*Math.pow(m.b,.62),aod=c.bot==='aodai',dress=c.bot==='dress'||c.bot==='gown',gown=c.bot==='gown'||aod,tut=c.bot==='tutu';
  const yl=m.hip-.042*s,yt=m.neck+.004*s,Y=t=>L(yl,yt,t);
  const wx=curve([[0,(fe?.162:.152)*k+f*.03],[.14,(fe?.156:.15)*k+f*.052],[.36,(fe?.124:.134)*k+f*.066],[.6,(fe?.137:.15)*k+f*.034],[.8,(fe?.146:.163)*k+f*.02],[.885,W*1.1],[.945,W*.86],[.975,W*.6],[1,.062*s*Math.pow(m.b,.3)]]);
  const zfr=curve([[0,.098*k+f*.045],[.14,.098*k+f*.1],[.33,(fe?.09:.096)*k+f*.125],[.55,(fe?.108:.104)*k+f*.07],[.7,(fe?.134:.116)*k+f*.045],[.85,(fe?.098:.098)*k+f*.02],[.95,.066*k],[1,.056*s]]);
  const zbk=curve([[0,.112*k+f*.03],[.15,.108*k+f*.03],[.36,.084*k+f*.03],[.62,.1*k+f*.035],[.8,.106*k+f*.03],[.92,.08*k],[1,.062*s]]);
  const torso=(t0,t1,off,rows,uv)=>(i,j)=>{const t=L(t0,t1,i),a=(j*2-1)*Math.PI,S1=Math.sin(a),C1=Math.cos(a),e=.86,o=typeof off==='function'?off(t):off,wr=.0022*Math.sin(a*5+t*17)*sst(.6,.2,t)+.0014*Math.sin(a*3-t*31);
      const x=(wx(t)+o+wr)*Math.sign(S1)*Math.abs(S1)**e;let z=(C1>0?zfr(t):zbk(t))+o+wr;if(fe&&C1>0)z+=.012*k*Math.exp(-((t-.69)**2)/.006)*(Math.exp(-((Math.abs(x)-.062*k)**2)/.0014)-.25);
      z*=Math.sign(C1)*Math.abs(C1)**e;const y=Y(t)+(t>.8?Math.abs(S1)*-.012*s*sst(.8,.95,t):0),w1=wt(-y,-m.sp,.05*s),w2=wt(-y,-m.ch,.05*s);
      const wl=.6*sst(.17,.0,t)*sst(0,.05,Math.abs(x));if(wl>.01)return[x,y,z-.004,j,uv?i:t,[0,x>0?11:14],[1-wl,wl]];return[x,y,z-.004,j,uv?i:t,w2>0?[1,2]:[0,1],w2>0?[1-w2,w2]:[1-w1,w1]]};
  const shirt=new Mesh();shirt.grid(30,44,torso(dress||aod?.02:-.02+(c.pat==='office'?.09:0),1,t=>.007+(dress||aod||tut?0:.017*s*sst(.2,.0,t))-(t>.97?.004:0),30,1),1);
  add(shirt.build(1),cl({map:shirtTex(c,m)}));
  // cổ
  {const n=new Mesh();n.grid(8,24,(i,j)=>{const a=(j*2-1)*Math.PI,y=L(m.neck-.045*s,m.hy+.045*m.hs,i),r=(m.fem||m.kid?.047:.058)*Math.pow(s,.6)*Math.pow(m.b,.4)*(1+.22*(1-i)**2),w=sst(.35,.9,i);return[Math.sin(a)*r,y,Math.cos(a)*r*1.02-.014*s+i*.006,.5,.5,[3,4],[1-w,w]]},1);add(n.build(1),skin)}
  if(c.polo||c.pat==='collar'||c.pat==='denim'){const n=new Mesh(),co=c.polo||(c.pat==='denim'?mul(c.top,1.15):'#ffffff');const pr=curve([[0,.000],[.3,.003],[.42,.009],[.55,.017],[1,.034]]),py=curve([[0,-.012],[.3,.026],[.42,.031],[.55,.024],[1,-.016]]);n.grid(9,44,(i,j)=>{const a=(j*2-1)*Math.PI,fr=1-sst(.05,.55,Math.abs(a)),g=.3*fr,A=a+Math.sign(a||1e-6)*g,r=(.0585*Math.pow(m.b,.4)*(fe||m.kid?.86:1)+pr(i))*Math.pow(s,.6)+.004;return[Math.sin(A)*r*1.05,m.neck+(py(i)-.016*fr-.012*fr*i+(Math.cos(a)<0?.006:0))*s,Math.cos(A)*(r+.004)-.008,.5,.5,[2,3],[.65,.35]]},1);const mt=cl({color:mul(co,c.pat==='collar'?1:.93),side:T.DoubleSide});add(n.build(1),mt)}
  // tay chân
  const limb=(M,x,y0,len1,len2,r,t0,t1,rows,off,bone,z0=0,cols=18)=>M.grid(rows,cols,(i,j)=>{const t=L(t0,t1,i),d=t*(len1+len2),a=(j*2-1)*Math.PI,q=r(t)+off(t,a),w=sst(-.055*s,.055*s,d-len1),y=y0-d,pb=bone<11?2:0,u=d<.09*s?(1-sst(-.05*s,.09*s,d))*(pb?.75:.85):0;return[x+Math.sin(a)*q,y,z0+Math.cos(a)*q*1.04,j,i,u>0?[pb,bone]:[bone,bone+1],u>0?[u,1-u]:[1-w,w]]});
  const ar=m.ar,arm=curve([[-.075,ar*.12],[-.055,ar*.5],[-.02,ar*.9],[.05,ar*1.12],[.22,ar*1.02],[.42,ar*.86],[.52,ar*.84],[.64,ar*.9],[.82,ar*.68],[1,ar*.55]]);
  const lr=m.lr,leg=curve([[-.05,lr*.5],[0,lr*.82],[.09,lr*1.02],[.25,lr*.92],[.45,lr*.68],[.52,lr*.64],[.66,lr*.68],[.8,lr*.52],[1,lr*.4]]);
  const slv=c.sleeve||(c.pat==='half'?'#efe9dc':c.top),long=!!c.sleeve,wide=c.bot==='wide'||aod;
  const SA=new Mesh(),SL=new Mesh(),SK=new Mesh(),PT=new Mesh();
  for(const[sd,b]of[[1,5],[-1,8]]){const x=sd*m.sx*.95;limb(SK,x,m.sh,m.A,m.F,arm,long?.8:.2,1.01,long?6:20,()=>0,b,-.008);
    const te=long?.94:.36,wr=(t,a)=>.0065*s+(long?.002:.004*sst(.2,.36,t))+.0028*Math.sin(t*46+a*2)*sst(.0,.2,t)*s;limb(SL,x,m.sh,m.A,m.F,arm,-.075,c.puff?.3:te,long?28:14,c.puff?(t,a)=>.004*s+(.036+.004*Math.sin(a*9))*s*Math.sin(clamp((t+.075)/.375,0,1)*Math.PI)**.7:wr,b,-.008,c.puff?40:20)}
  for(const[sd,b]of[[1,11],[-1,14]]){const x=sd*m.hx,y=m.hip;const pants=c.bot==='pants'||wide,sh=c.bot==='shorts';
    limb(SK,x,y,m.U,m.K,leg,pants||tut?.86:.18,1.0,pants||tut?5:24,()=>0,b);
    if(tut)limb(PT,x,y,m.U,m.K,leg,-.05,1,30,()=>.0035*s,b,0,22);else if(!dress){const te=pants?(wide?1.02:.985):.46,o=wide?t=>.008+.035*s*sst(.3,1,t):sh?t=>.011*s+.017*s*sst(.1,.46,t):t=>.009*s+lr*.26*sst(.45,1,t);limb(PT,x,y,m.U,m.K,leg,-.05,te,pants?30:14,(t,a)=>o(t)+(.0034*Math.sin(t*52+a*2)*sst(.7,1,t)+.0025*Math.sin(t*30-a*3)*G2(t,0,.5,0,.09,1))*s,b,0,22)}}
  add(SK.build(1),skin);
  add(SL.build(1),cl({color:c.puff||slv}));
  if(!dress){PT.grid(9,36,torso(-.08,.22,.002,9,1),1);add(PT.build(1),cl({color:tut?c.tt:c.bc,...(c.bot==='shorts'||c.pat==='gi'?{}:{roughness:.9})}))}
  if(tut){ // quần liền áo, rồi bốn lớp voan xếp nếp gắn vào hông
    const u=new Mesh();u.grid(8,36,torso(-.08,.24,.009,8,1),1);add(u.build(1),cl({color:c.top}));const y0=Y(.2);
    for(let q=0;q<4;q++){const M=new Mesh(),R1=(.235-q*.022)*s;M.grid(9,96,(i,j)=>{const a=(j*2-1)*Math.PI,t=L(.2,.12,i),r=R1*i+.006+.004*(3-q)*(1-i),w=Math.sin(a*20+q*1.7)*.011*s*i;return[(wx(t)+r)*Math.sin(a),y0-m.hip+(.012-.026*q)*i*s-(.07+.022*q)*s*Math.pow(i,1.7)+w,((Math.cos(a)>0?zfr(t):zbk(t))+r)*Math.cos(a),j,i]});add(M.build(1),cl({color:q%2?mul(c.bc,.92):'#ffdcea',side:T.DoubleSide,emissive:c.bc,emissiveIntensity:.12}),0)}
    const sm=[mk({color:'#ffd23f',emissive:'#ffb400',emissiveIntensity:.6}),mk({color:'#7fe9ff',emissive:'#38c6ff',emissiveIntensity:.6})];for(let i=0;i<18;i++){const a=i/18*TAU,k1=i%2?.62:.88,r=.235*s*k1+.012;const o=add(new T.OctahedronGeometry(.008),sm[i%2],0);o.position.set((wx(.15)+r)*Math.sin(a),y0-m.hip+.012*s*k1-.07*s*Math.pow(k1,1.7)+.013*s,((Math.cos(a)>0?zfr(.15):zbk(.15))+r)*Math.cos(a))}}
  if(gown){const g=new Mesh(),n=LOD.q<1?[14,48]:[22,72],y0=Y(.3);g.grid(...n,(i,j)=>[0,0,0,j,1-i],0,1);const gg=g.build();if(aod){const ix=[...gg.index.array],kp=[],w=n[1]+1;for(let i=0;i<ix.length;i+=3){const t=[ix[i],ix[i+1],ix[i+2]],a=((Math.min(...t.map(v=>v%w))+.5)/n[1]*2-1)*Math.PI,row=Math.min(...t)/w|0;if(row<4||Math.abs(Math.sin(a))<.97)kp.push(...t)}gg.setIndex(kp)}const o=new T.Mesh(gg,cl({map:gownTex(c),side:T.DoubleSide}));o.castShadow=o.receiveShadow=true;o.frustumCulled=false;B[0].add(o);const q=(n[0]+1)*(n[1]+1);P0.gown={o,n,q,y0:y0-m.hip,wx:wx(.3)+.004,zf:zfr(.3)+.004,zb:zbk(.3)+.004};
    if(!aod){const u=new Mesh();u.grid(6,28,torso(-.06,.2,0,6,1),1);add(u.build(1),cl({color:mul(c.bc,.8)}));const sa=new Mesh();sa.grid(5,44,torso(.27,.37,t=>.012+.006*Math.sin((t-.27)/.1*Math.PI),5,1),1);add(sa.build(1),mk({color:c.pat==='denim'?mul(c.top,.8):c.silk?'#f0dc9a':'#e9b84f',metalness:c.pat==='denim'?0:.45,roughness:.4}))}}
  else if(dress){const g=new Mesh(),y0=Y(.26),y1=m.hip-m.U*(m.kid?1.0:1.06);g.grid(18,48,(i,j)=>{const a=(j*2-1)*Math.PI,t=L(.26,-.02,Math.min(1,i*2.2)),q=sst(.1,1,i),fl=(.052+f*.02)*s*q+(m.kid?.03*q:0)+(c.sash?.022*s*sst(0,.3,i)+.02*s*q:0)+.010*s*q*Math.sin(a*11),x=(wx(t)+.006+fl)*Math.sin(a),z=((Math.cos(a)>0?zfr(t):zbk(t))+.006+fl)*Math.cos(a),y=L(y0,y1,i),w=q*.62;return[x,y,z,j*1,1-i,[0,x>0?11:14],[1-w*Math.min(1,Math.abs(x)/.05),w*Math.min(1,Math.abs(x)/.05)]]});
    const mt=cl({map:skirtTex(c),side:T.DoubleSide});add(g.build(1),mt);if(c.sash){const sm=mk({color:c.sash,roughness:.45}),q=new Mesh();q.grid(5,44,torso(.24,.34,t=>.012+.005*Math.sin((t-.24)/.1*Math.PI),5,1),1);add(q.build(1),sm);const y=Y(.29)-m.hip,z=zfr(.29)+.022;for(const e of[-1,1]){const o=add(new T.SphereGeometry(.03*s,18,12),sm,0);o.scale.set(1.35,.85,.45);o.rotation.z=e*.35;o.position.set(e*.036*s,y+.004,z)}const k=add(new T.SphereGeometry(.013*s,14,10),mk({color:'#ffffff',roughness:.25}),0);k.position.set(0,y,z+.012)}const u=new Mesh();u.grid(6,28,torso(-.06,.2,0,6,1),1);add(u.build(1),cl({color:mul(c.bc,.8)}))}
  // bàn tay nắm
  const hs=(m.kid?.92:1)*Math.pow(s,.75)*(m.fem?.9:1)*Math.pow(m.b,.25);
  for(const[sd,b]of[[1,7],[-1,10]]){const H=new Mesh(),V=(x,y,z)=>new T.Vector3(x*hs,y*hs,z*hs);blobInto(H,V(0,-.038,0),.021*hs,.046*hs,.037*hs);blobInto(H,V(-sd*.006,-.012,0),.02*hs,.03*hs,.026*hs);
    for(let q=0;q<4;q++){const z=.0285-q*.0185,r=.0106-(q===3?.0014:0),y=-.074+(q===0||q===3?.004:0);blobInto(H,V(-sd*.006,y,z),r*1.75*hs,r*1.08*hs,r*.98*hs);blobInto(H,V(-sd*.0265,y+.012,z),r*.98*hs,r*1.75*hs,r*.94*hs);blobInto(H,V(-sd*.021,y+.026,z),r*1.2*hs,r*.95*hs,r*.9*hs)}
    blobInto(H,V(-sd*.012,-.03,.036),.0115*hs,.024*hs,.0125*hs,sd*.5);blobInto(H,V(-sd*.029,-.047,.026),.0105*hs,.012*hs,.021*hs);add(H.build(),skin,b)}
  // giày dép
  const fl=.152*H1(m),fw=.043*Math.pow(s,.7)*(m.kid?.98:1)*(m.fem?.92:1);
  function H1(m){return Math.pow(m.s,.8)*1.02*(m.fem?.93:1)}
  for(const[sd,b]of[[1,13],[-1,16]]){const open=c.shoe==='flip',S1=new Mesh(),a0=m.ank;
    const ht=curve([[-.3,.03],[-.24,.066],[0,.076],[.2,.066],[.5,.043],[.85,.034],[.96,.024],[1,.012]]),wd=curve([[-.3,.012],[-.22,.03],[0,.033],[.4,.041],[.75,.044],[.93,.034],[1,.01]]);
    const foot=(M,g,lift,flat)=>M.grid(22,18,(i,j)=>{const t=L(-.3,1,i),a=(j*2-1)*Math.PI,h=ht(t)*s+g,w=(wd(t)/.044)*fw+g,x=Math.sin(a)*w,cy=Math.cos(a);return[x+sd*.004*t,-a0+lift+(cy>0?h*Math.pow(cy,.7)*(1-.18*Math.abs(Math.sin(a))):-(flat?.002:0)),t*fl*(1+g*3),j,i]});
    if(open){foot(S1,0,.014);add(S1.build(),skin,b);const so=new Mesh();const sole=(M,y0,y1,g)=>M.grid(4,34,(i,j)=>{const a=j*TAU,z=Math.cos(a),t=.36+z*.67,w=wd(clamp(t,-.29,.97))/.044*fw+g;return i<.3?[0,-a0+y1,t*fl,.5,.5]:i>.95?[0,-a0+y0,t*fl,.5,.5]:[Math.sin(a)*w*1.0+0,-a0+(i<.6?y1:y0),(.36+z*.69)*fl+z*g,.5,.5]});sole(so,0,.016,.007);add(so.build(),mk({color:c.sc,roughness:.8}),b);
      const st=mk({color:mul(c.sc,.8),roughness:.6});for(const q of[-1,1])add(tube([[0,-a0+.04*s,fl*.72],[q*fw*.6,-a0+.055*s,fl*.45],[q*fw*.98,-a0+.02,fl*.14]],.0045),st,b)}
    else{foot(S1,.007,.012,1);const cr=c.shoe==='croc',bl=c.shoe==='ballet';if(bl){const rm=mk({color:mul(c.sc,.95),roughness:.35});for(const q of[-1,1]){const A=[];for(let i=0;i<=30;i++){const t=i/30,a=q*(t*TAU*1.25)+.2,r=leg(L(.99,.8,t))+.0075*s;A.push([Math.sin(a)*r,-m.K*1+(t*.2*(m.U+m.K)),Math.cos(a)*r*1.04])}add(tube(A,.0036*s,{seg:60,rad:6}),rm,b-1)}}add(S1.build(),mk({color:c.sc,roughness:cr?.55:.6}),b);const so=new Mesh();so.grid(3,34,(i,j)=>{const a=j*TAU,z=Math.cos(a),t=.36+z*.66,w=wd(clamp(t,-.29,.97))/.044*fw+.011;return i<.3?[0,-a0+.024,t*fl,0,0]:i>.95?[0,-a0,t*fl,0,0]:[Math.sin(a)*w,-a0+(i<.6?.024:0),(.36+z*.665)*fl+z*.007,0,0]});add(so.build(),mk({color:cr||bl?mul(c.sc,.9):col(c.sc).getHSL({}).l>.75?'#c9c6c2':'#f1efec',roughness:.85}),b);
      if(bl);else if(!cr)for(let q=0;q<4;q++)add(tube([[-.017*s,-a0+(.072-q*.009)*s,fl*(.2+q*.105)],[0,-a0+(.081-q*.0095)*s,fl*(.21+q*.105)],[.017*s,-a0+(.072-q*.009)*s,fl*(.2+q*.105)]],.0026,{rad:5}),mk({color:'#ffffff',roughness:.8}),b);
      else{const dk=mk({color:mul(c.sc,.55)});for(let q=0;q<5;q++){const d=new T.Mesh(new T.SphereGeometry(.0042,6,5),dk);d.position.set((q%2?.012:-.012)*(q===4?0:1),-a0+(.047-q*.004)*s+.012,fl*(.5+q*.07));B[b].add(d)}}}}
  // đầu
  const S=headShape(c,F,m),hd=new T.Group();hd.scale.setScalar(m.hs);hd.position.set(0,(m.top-m.hy)+.116*m.hs-0*s,.022*s);B[4].add(hd);
  const faces={},moodTex=q=>faces[q]??=tex(paintFace(c,F,m,S,q)),fm=mk({map:moodTex('calm'),roughness:.52});const put=(g,mt,p)=>{const o=new T.Mesh(g,mt);if(p)o.position.set(...p);o.castShadow=o.receiveShadow=true;hd.add(o);return o};
  put(headGeo(S),fm);
  for(const q of[-1,1]){const e=new Mesh(),eo=F.ears?1.1:.98;e.grid(12,20,(i,j)=>{const a=-j*TAU,r=i,yy=Math.sin(a),zz=Math.cos(a),rim=Math.sin(Math.min(1,r*1.0)*Math.PI*.98),dep=.0085*Math.pow(rim,.6)*(1)-(r<.62?.006*sst(.62,.2,r):0);const ry=.031*eo*r*(yy<0?.92:1.04),rz=.0185*eo*r*(zz<0?1.1:.8)*(yy<-.3?.8:1);return[q*(dep+.001),yy*ry-zz*.004*r,zz*rz,.5,.5]},q<0);
    const o=put(e.build(),skin);o.material=skin;const sp=S.at(1.62,-.012,0);o.position.set(q*(sp[0]-.0015),-.012,sp[2]-.012);o.rotation.y=-q*.42;skin.side=T.DoubleSide;if(c.ear){const r=put(new T.TorusGeometry(.006,.0014,8,18),mk({color:'#ffcf5a',metalness:.9,roughness:.25}),[q*(sp[0]+.008),-.047,sp[2]-.006]);r.rotation.y=.5}}
  const lids=[],eyes=[],lm=mk({color:mul(F.sk,.95),roughness:.55}),lk=mk({color:c.lash?'#1a1012':'#2a1c1a',roughness:.8,side:T.DoubleSide});
  for(const q of[-1,1]){const z=S.depth(S.ex,S.ey)-(m.kid?.0208:.0182),g=new T.Group();g.scale.setScalar(m.kid?1.42:m.fem?1.3:1.2);g.position.set(q*S.ex,S.ey,z);g.rotation.y=q*.2;hd.add(g);const e=new T.Mesh(new T.SphereGeometry(.0129,24,18),mk({map:eyeTex(c.ic||'#4a2c1e'),roughness:.12,envMapIntensity:1}));e.rotation.y=-q*.2;g.add(e);eyes.push(e);
    const st={};for(const[n,o]of[['calm',1],['angry',.78],['shut',0]]){const[a,b]=lidGeo(c,F,S,q,o);st[n]=[a,b]}const a=new T.Mesh(st.calm[0],lm),b=new T.Mesh(st.calm[1],lk);g.add(a,b);lids.push([a,b,st])}
  const hc=c.hc||(c.hair==='white'?'#d9d6d2':'#1b1517'),hcol=c.hair==='white'&&!c.hc?'#d6d3cf':hc,[h1,h2,hl]=hairGeo(c,S,m),hm=mk({color:mul(hcol,c.salt?1.9:1.35),map:strands(),roughness:.5,envMapIntensity:.75,...(c.old?{emissive:'#ffffff',emissiveIntensity:.2,emissiveMap:strands()}:c.dye?{emissive:hc,emissiveIntensity:c.dye}:{})}),hb=c.hl||c.grey||c.salt?mk({color:c.salt?'#c4c1c5':c.grey?'#7d777a':mul(c.hl.slice(0,7),.9),map:strands(),roughness:.5}):hm;
  if(h1)put(h1,hm);if(h2)put(h2,hm);if(hb!==hm&&h2){const q=h2.clone(),ix=h2.index.array,keep=[],pp=h2.attributes.position.array;for(let i=0;i<ix.length;i+=3){const x=pp[ix[i]*3],lockN=(hl?.[i/3]||1)%4;if(c.salt?lockN<(Math.abs(x)>.045||pp[ix[i]*3+1]<.05?2:1):c.grey?Math.abs(x)>.058&&pp[ix[i]*3+1]<.055:lockN===0)keep.push(ix[i],ix[i+1],ix[i+2])}q.setIndex(keep);const o=put(q,hb);o.scale.setScalar(1.004)}
  if(c.beard){const M=new Mesh(),rr=rnd(5);for(let i=0;i<240;i++){const a=(rr()*2-1)*1.25,y=-.06-rr()*.05-(Math.abs(a)<.35?.02:0),q=S.at(a,Math.max(-.112,y),0);if(Math.abs(a)>1&&y<-.09)continue;blobInto(M,new T.Vector3(q[0]*1.0,q[1]-.004,q[2]+.0005),.0052,.0125,.0052,(rr()-.5)*.6,[0,0],[1,0],4)}put(M.build(),mk({color:c.beard,roughness:.85}))}
  if(c.goat){const M=new Mesh(),rr=rnd(9);for(let i=0;i<46;i++){const a=(rr()*2-1)*.17,y=-.098-rr()*.012,q=S.at(a,y,0);blobInto(M,new T.Vector3(q[0],q[1]-.003,q[2]+.0006),.0011,.0062,.0011,(rr()-.5)*.5,[0,0],[1,0],4)}put(M.build(),mk({color:c.goat,roughness:.9}))}
  if(c.mous){const M=new Mesh();for(const q of[-1,1])for(let i=0;i<9;i++){const t=i/8,x=q*(.002+t*.024),y=-.0555-t*t*.008;blobInto(M,new T.Vector3(x,y,S.depth(x,y)+.0015),.0042,.0048*(1-t*.5),.003,q*-.5,[0,0],[1,0],4)}put(M.build(),mk({color:c.mous,roughness:.9}))}
  if(c.glass||c.shades){const thick=c.shades||c.gs==='dark'||c.gs==='sport',gz=S.depth(S.ex,S.ey)+.0085,w=.0215,co=c.shades?'#121016':{round:'#c98f86',gold:'#c9a04a',rim:'#8b919c',dark:'#1e1a22',sport:'#121015'}[c.gs],fmt=mk({color:co,metalness:thick?.1:.8,roughness:.3}),h=c.gs==='round'?.0205:c.shades?.019:.0155;
    for(const q of[-1,1]){const pts=[];for(let i=0;i<20;i++){const a=i/20*TAU,e=c.gs==='round'?1:.6,x=Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**e*w,y=Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**e*h*(c.shades&&Math.sin(a)<0?1.12:1);pts.push([q*(S.ex+.001)+x,S.ey-.002+y,gz-Math.abs(q*(S.ex)+x)**2*1.6+.0028])}
      put(tube(pts,c.gs==='sport'?.0021:thick?.0017:.00105,{closed:1,seg:44,rad:6}),fmt);const gl=new T.Shape();pts.forEach((p,i)=>i?gl.lineTo(p[0],p[1]):gl.moveTo(p[0],p[1]));const o=put(new T.ShapeGeometry(gl),mk(c.shades?{color:'#0d0c12',roughness:.08,side:T.DoubleSide}:{color:'#cfe6ff',transparent:true,opacity:.13,roughness:.05,side:T.DoubleSide,depthWrite:false}),[0,0,gz-.0008]);o.castShadow=false;
      put(tube([[q*(S.ex+w),S.ey+.002,gz-.0035],[q*.0765*S.wf,S.ey+.004,gz-.03],[q*.079*S.wf,S.ey-.002,-.012]],c.gs==='sport'?.0021:.0014,{rad:6}),fmt);
      if(c.gs==='sport')put(tube([[q*.0785*S.wf,S.ey+.0025,-.002],[q*.0835*S.wf,S.ey+.004,-.02],[q*.086*S.wf,S.ey-.004,-.036],[q*.084*S.wf,S.ey-.016,-.043]],.0023,{rad:6}),mk({color:'#ffffff',roughness:.5}))}
    put(tube([[-S.ex+w-.001,S.ey+.002,gz],[0,S.ey+.005,gz+.004],[S.ex-w+.001,S.ey+.002,gz]],.0012,{rad:6}),fmt)}
  if(c.band){const M=new Mesh();M.grid(4,60,(i,j)=>{const a=(j*2-1)*Math.PI,y=.052+Math.cos(a)*.012+(i-.5)*.022,p=S.at(a,y,0),q=1.085+.03*Math.sin(i*Math.PI)+(Math.cos(a)<.6?.09:.03);return[p[0]*q,y,(p[2]+.004)*q-.004,0,0]},1);const mt=mk({color:c.band,roughness:.7,side:T.DoubleSide});put(M.build(),mt);for(const q of[-1,1])put(tube([[0,.04,-.118],[q*.02,.02,-.15],[q*.035,-.03,-.17],[q*.05,-.075,-.165]],.006,{rad:5}),mt)}
  if(c.bow){const bm=mk({color:c.bow===1?'#ffffff':c.bow,transparent:true,opacity:c.bow===1?.86:1,side:T.DoubleSide,roughness:.5,emissive:c.bow===1?'#8890a8':c.bow,emissiveIntensity:.18}),O=[0,.088,-.098];
    for(const[an,len,wd,lp]of[[.3,.155,.05,1],[Math.PI-.3,.155,.05,1],[-.95,.13,.026,0],[Math.PI+.95,.13,.026,0]]){const M=new Mesh();for(const f of[-1,1])M.grid(12,14,(i,j)=>{const u=Math.sin(i*Math.PI/2),v=j*2-1,w=wd*(lp?Math.sin(Math.min(1,.06+i*.86)*Math.PI)**.6*(.7+.5*i):.35+.65*i),x=u*len,y=v*w,z=f*(lp?.03:.004)*Math.sin(i*Math.PI)*(1-v*v)+.006*Math.sin(v*9)*i;return[O[0]+Math.cos(an)*x-Math.sin(an)*y,O[1]+Math.sin(an)*x+Math.cos(an)*y,O[2]+z,j,i]});put(M.build(),bm)}
    put(new T.SphereGeometry(.018,14,10),mk({color:'#ffffff',roughness:.5}),[O[0],O[1],O[2]])}
  if(c.tiara){const gd=mk({color:'#ffcf5a',metalness:.75,roughness:.25}),M=new Mesh(),A=[],ti=(a,y,k)=>{const p=S.at(a,y,0);return[p[0]*k,y+.012,p[2]*k+.002]};for(let i=0;i<=16;i++)A.push(ti((i/8-1)*1.25,.079-.02*Math.abs(i/8-1)**2,1.17));put(tube(A,.0026,{rad:6}),gd);
    for(const[a,h]of[[-.8,.013],[-.4,.019],[0,.03],[.4,.019],[.8,.013]]){const p=ti(a,.079-.02*(a/1.25)**2,1.17);blobInto(M,new T.Vector3(p[0],p[1]+h*.75,p[2]),.0088,h,.0035,-a*.35);const j=put(new T.SphereGeometry(a?.0032:.0052,10,8),mk({color:a?'#ffffff':'#ff5f95',roughness:.12}),[p[0],p[1]+h*.55,p[2]+.004]);if(!a)j.scale.y=1.4}put(M.build(),gd)}
  if(c.curl)for(const q of[-1,1]){const A=[];for(let i=0;i<=22;i++){const t=i/22;A.push([q*(.072+.006*t+.006*Math.sin(i*1.15)*t),.03-t*.135,.034+.008*Math.cos(i*1.15)*t+.006*t])}put(tube(A,.0042,{seg:60,rad:6}),hm)}
  if(c.pat==='denim'){const sv=mk({color:'#eef2f7',metalness:.8,roughness:.2}),A=[];for(let i=0;i<=18;i++){const t=i/9-1,a=t*1.5,r=.06*Math.pow(s,.6),d=1-t*t;A.push([Math.sin(a)*r,m.neck-m.ch+(.004-.066*d)*s,Math.cos(a)*r*(1.1+.52*d)-.004])}add(tube(A,.0015,{rad:5}),sv,2);const p=A[9],o=add(new T.SphereGeometry(.0065,12,10),sv,2);o.position.set(p[0],p[1]-.006,p[2]+.002)}
  if(c.pearls){const M=new Mesh(),n=17;for(let i=0;i<n;i++){const t=i/(n-1)*2-1,a=t*1.7,r=.062*Math.pow(s,.6);blobInto(M,new T.Vector3(Math.sin(a)*r*1.05,m.neck-m.ch+(.012-.034*(1-t*t))*s,Math.cos(a)*r*(1.05+.35*(1-t*t))-.008),.0052,.0052,.0052,0,[0,0],[1,0],6)}add(M.build(),mk({color:'#fffaf2',roughness:.18}),2)}
  if(c.up===2){const fm2=mk({color:'#dca67a',roughness:.2,transparent:true,opacity:.9}),lm2=mk({color:'#fff6ea',transparent:true,opacity:.32,roughness:.05,side:T.DoubleSide,depthWrite:false}),G=new T.Group();G.position.set(0,.114,.074);G.rotation.x=-.62;hd.add(G);const pg=(g,mt)=>{const o=new T.Mesh(g,mt);o.castShadow=mt===fm2;G.add(o)};
    for(const q of[-1,1]){const A=[];for(let i=0;i<20;i++){const a=i/20*TAU,x=Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.6*.0225,y=Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.6*.0165;A.push([q*.0285+x,y,-.006*Math.abs(q*.0285+x)/.05])}pg(tube(A,.0018,{closed:1,seg:44,rad:6}),fm2);const sh=new T.Shape();A.forEach((p,i)=>i?sh.lineTo(p[0],p[1]):sh.moveTo(p[0],p[1]));pg(new T.ShapeGeometry(sh),lm2);put(tube([[q*.051,.118,.068],[q*.078,.085,.03],[q*.092,.045,-.01]],.0016,{rad:6}),fm2)}
    pg(tube([[-.007,.003,.001],[0,.006,.003],[.007,.003,.001]],.0016,{rad:6}),fm2)}
  else if(c.star){const h=new T.Shape();for(let i=0;i<10;i++){const a=i/10*TAU+Math.PI/2,r=i%2?.0115:.025;h[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}for(const q of[1]){const p=S.at(q*.72,.062,0),o=put(new T.ExtrudeGeometry(h,{depth:.006,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:2}),mk({color:'#ffe23f',emissive:'#ffb400',emissiveIntensity:.5,roughness:.25}),[p[0]*1.22,.078,p[2]*1.2+.004]);o.rotation.set(-.35,q*.72,.2)}}
  else if(c.up){const gm=mk({color:'#3a2230',roughness:.15}),q=put(tube([[-.075,.07,.03],[-.05,.098,.055],[0,.108,.066],[.05,.098,.055],[.075,.07,.03]],.0028),gm);for(const s of[-1,1]){const o=put(new T.SphereGeometry(.021,16,10),gm,[s*.027,.105,.066]);o.scale.set(1,.82,.25);o.rotation.x=-.6}}
  if(c.clip){const cm=mk({color:c.clip===1?'#7cc8ea':c.clip,roughness:.4});for(const s of[-1,1]){const o=put(new T.SphereGeometry(.014,12,8),cm,[s*.013,.078,-.112]);o.scale.set(1,.7,.5)}}
  if(c.strap&&c.strapW){const M=new Mesh(),sf=torso(0,1,.0125,1),hw=.021*s;M.grid(3,80,(i,j)=>{const a=j*TAU,nt=.143,nu=.24*Math.sin(a-.75),l=Math.hypot(nt,nu),d=(i*2-1)*hw/l,t=.5+.44*Math.cos(a-.75)+nt*d/(.55*s),u=.5+(a>Math.PI?a-TAU:a)/TAU+nu*d/.9;return sf(clamp(t,0,.985),u)},1);add(M.build(1),mk({color:c.strap,roughness:.8,side:T.DoubleSide}))}
  else if(c.strap){const pts=[];for(let i=0;i<26;i++){const a=i/26*TAU,t=.5+.44*Math.cos(a-.75),q=torso(0,1,c.strapW?.006:.0125,1)(t,.5+(a>Math.PI?a-TAU:a)/TAU);pts.push([q[0],q[1],q[2]])}const g=tube(pts,(c.strapW?.02:.011)*s,{closed:1,seg:70,rad:6}),n=g.attributes.position.count,ix=new Uint8Array(n*4),wg=new Float32Array(n*4);for(let i=0;i<n;i++){const w=sst(m.sp,m.ch+.08*s,g.attributes.position.getY(i));ix[i*4]=1;ix[i*4+1]=2;wg[i*4]=1-w;wg[i*4+1]=w}g.setAttribute('skinIndex',new T.BufferAttribute(ix,4));g.setAttribute('skinWeight',new T.BufferAttribute(wg,4));add(g,mk({color:c.strap,roughness:.8}))}
  if(c.mand){const n=new Mesh();n.grid(6,36,(i,j)=>{const a=(j*2-1)*Math.PI,r=(.0545*Math.pow(m.b,.4)+.004-.003*i)*Math.pow(s,.6);return[Math.sin(a)*r*1.05,m.neck+(-.018+.048*i)*s,Math.cos(a)*(r+.004)-.008,.5,.5,[2,3],[.6,.4]]},1);add(n.build(1),cl({color:c.top,side:T.DoubleSide}));const A=[];for(let i=0;i<=36;i++){const a=i/36*TAU,r=(.0545*Math.pow(m.b,.4)+.002)*Math.pow(s,.6);A.push([Math.sin(a)*r*1.05,m.neck+.03*s-m.neck-.0*s+(m.neck-m.ch),Math.cos(a)*(r+.004)-.008])}add(tube(A,.002,{rad:5}),mk({color:'#ffd45e',roughness:.4}),2)}
  if(c.watch){const wm=mk({color:'#ffffff',roughness:.5}),gd=mk({color:'#e8b84a',metalness:.7,roughness:.25}),w=add(new T.CylinderGeometry(m.ar*.72,m.ar*.7,.024,24,1,true),wm,6);w.material.side=T.DoubleSide;w.position.set(0,-m.F*.84,0);const d=add(new T.CylinderGeometry(.019,.019,.012,20),gd,6);d.position.set(m.ar*.74,-m.F*.84,0);d.rotation.z=Math.PI/2}
  if(c.quiver){const qm=mk({color:'#8a5a36'}),gd=mk({color:'#ffd23f',roughness:.3,emissive:'#8a5a00',emissiveIntensity:.5}),q=new T.Group();q.position.set(-.03*s,.12*s,-(zbk(.7)+.075));q.rotation.z=-.3;B[2].add(q);const ad=(g,mt,...p)=>{const o=new T.Mesh(g,mt);o.position.set(...p);o.castShadow=true;q.add(o);return o};ad(new T.CylinderGeometry(.052,.044,.36,16,1),qm,0,0,0);ad(new T.CylinderGeometry(.055,.055,.035,16,1),gd,0,.17,0);for(const[x,z,h]of[[-.022,.01,.27],[.02,-.01,.31],[.004,.022,.24]]){ad(new T.CylinderGeometry(.005,.005,.16,6),gd,x,h-.06,z);ad(new T.SphereGeometry(.024,12,10),gd,x,h+.03,z)}}
  if(c.lanyard){const rd=mk({color:'#e0242f'}),y=m.neck,z=zfr(.62)+.034;add(tube([[-.06*s,y,.0],[-.045*s,y-.08*s,zfr(.88)+.03],[0,Y(.55),z],[.045*s,y-.08*s,zfr(.88)+.012],[.06*s,y,.0]],.0032),rd,2).position.set(0,-m.ch,0);const cd=add(new T.BoxGeometry(.055,.075,.004),mk({color:'#ffffff'}),2);cd.position.set(0,Y(.49)-m.ch,z+.012)}
  if(c.bag){const bm=mk({color:'#c9a873',map:strands(),roughness:.95}),o=add(new T.CylinderGeometry(.1,.125,.2,18,1),bm,1);o.scale.set(1,1,.45);o.position.set(-W*1.2,-.06*s,-.04);add(tube([[-W*1.15,.04,-.04],[-W*.95,m.sh-m.sp+.01,-.03],[-W*1.05,.03,-.09]],.006),bm,1);o.userData.bag=1}
  if(c.cape){const M=new Mesh(),n=new T.Group(),h=m.sh-m.hip+m.U*1.2,w0=m.sx*1.02;n.position.set(0,m.sh-m.ch+.035*s,-.03*s);M.grid(16,36,(i,j)=>{const u=j*2-1,w=w0*(1+i*.75);return[u*w,-i*h+Math.abs(u)*.02*s,-(zbk(.8)+f*.03)*Math.sqrt(Math.max(0,1-u*u*.8))*sst(0,.12,i+.03)-.05*s*i-.1*s*i*i+Math.sin(u*9+1)*.016*s*i,j,i]});const o=new T.Mesh(M.build(),mk({color:c.cape,roughness:.75,side:T.DoubleSide}));o.castShadow=o.receiveShadow=true;n.add(o);B[2].add(n);P0.cape=n;add(tube([[-w0*.95,m.sh-m.ch+.03*s,.0],[-.05*s,m.neck-m.ch-.03*s,zfr(.93)+.012],[0,m.neck-m.ch-.045*s,zfr(.9)+.02],[.05*s,m.neck-m.ch-.03*s,zfr(.93)+.012],[w0*.95,m.sh-m.ch+.03*s,.0]],.008*s),mk({color:'#ffd45e',metalness:.6,roughness:.3}),2)}
  if(c.armor)armor3(c.armor,{c,m,s,add,mk,torso,zfr,Y,B,put,S,F,aod:dress||aod||tut,long:pantsW(c)});
  P0.zb=zbk(.7)+f*.03;
  const P={...P0,c,m,B,root,fig,hd,mats,lids,eyes,mood:'',moodTex,fm,faces,skin};
  P.setMood=q=>{if(P.mood===q)return;P.mood=q;fm.map=moodTex(q==='ko'?'hurt':q);const st=q==='win'?(F.eo<3.2?'shut':'calm'):q==='angry'||q==='spit'?'angry':q==='hurt'||q==='ko'?'shut':'calm';for(const[a,b,s]of lids){a.geometry=s[st][0];b.geometry=s[st][1]}P.lid=st};
  P.blink=on=>{const q=on?'shut':P.lid;for(const[a,b,s]of lids){a.geometry=s[q][0];b.geometry=s[q][1]}};
  P.dispose=()=>{root.traverse(o=>o.geometry&&o.geometry.dispose());for(const[,,s]of lids)for(const q in s)s[q].forEach(g=>g.dispose());for(const q in faces)faces[q].dispose();for(const k of mats){if(k.map&&k.map!==_hair&&!Object.values(_eyes).includes(k.map))k.map.dispose();k.dispose()}sk.dispose()};
  P.pose=(ps,o)=>posePerson(P,ps,o);P.setMood('calm');return P}

// ---------- Tư thế: dùng chung các góc của bản 2D ----------
const qx=new T.Quaternion(),qy=new T.Quaternion(),qz=new T.Quaternion(),X=new T.Vector3(1,0,0),YY=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,1),D=Math.PI/180;
export function posePerson(P,ps,o={}){
  const{B,m}=P,s=v=>Math.sin(v*D),aF=ps.aF,aB=ps.aB,ext=(a)=>s(a[0])*.6+s(a[0]+a[1])*.4;
  const tw=clamp((ext(aB)-ext(aF))*.42,-.6,.6)+(ps.y||0)*D,stance=.3,hipY=stance+clamp((s(ps.lB[0])-s(ps.lF[0]))*.3,-.55,.2),ch=stance+tw,spin=ch-hipY;
  B[0].rotation.set(0,-hipY,0);const lean=ps.l*D;B[1].rotation.set(lean*.55,-spin*.45,(ps.s||0)*D,'YXZ');B[2].rotation.set(lean*.45,-spin*.55,0,'YXZ');
  B[3].rotation.set(-lean*.28,ch*.45,0,'YXZ');B[4].rotation.set(-lean*.3+(o.nod||0),ch*.45,o.tilt||0,'YXZ');
  for(const[k,a,sd]of[[5,aF,1],[8,aB,-1]]){const up=s(a[0]),c=Math.cos(a[0]*D),bent=clamp(a[1]/100,0,1),hi=clamp((a[0]-120)/60,0,1),out=(sd>0?ps.oF:ps.oB)||0,rl=(sd>0?ps.rF:ps.rB)||0;
    qy.setFromAxisAngle(YY,ch*.85+(-sd*(.12+.3*bent)*Math.max(0,up))+sd*out*D);qz.setFromAxisAngle(Z,sd*(.16+.18*bent)*(P.blk?.4:1)*(c>0?1:.0)*(1-hi)+sd*hi*.12);qx.setFromAxisAngle(X,-a[0]*D);B[k].quaternion.copy(qy).multiply(qz).multiply(qx);if(rl)B[k].quaternion.multiply(qz.setFromAxisAngle(YY,sd*rl*D));
    B[k+1].rotation.set(-a[1]*D*(P.blk?.82:1),-sd*.25*bent,0);B[k+2].rotation.set(0,-sd*(o.palm??.9)*(1-bent*.3),0)}
  let low=-9;const reach=[];for(const[k,a,sd]of[[11,ps.lF,1],[14,ps.lB,-1]]){const t=a[0]*D,t2=(a[0]+a[1])*D,d=m.U*Math.cos(t)+m.K*Math.cos(t2);reach.push(d);low=Math.max(low,d)}
  [[11,ps.lF,1],[14,ps.lB,-1]].forEach(([k,a,sd],i)=>{qy.setFromAxisAngle(YY,hipY*.75+sd*.12);qz.setFromAxisAngle(Z,sd*.05);qx.setFromAxisAngle(X,-a[0]*D);B[k].quaternion.copy(qy).multiply(qz).multiply(qx);B[k+1].rotation.set(-a[1]*D,0,0);const g=sst(.3,.0,(low-reach[i])/m.s),t2=(a[0]+a[1])*D;B[k+2].rotation.set(L(clamp(t2*.25,-.4,.5),t2,g),0,0)});
  const lift=o.air?0:0;B[0].position.y=Math.max(low+m.ank,.115*m.s)+lift;
  if(P.gown)drapeGown(P,ps,hipY);
}

// ---------- Giáp: vỏ ngực, vai, tay, ống chân, gắn vào xương nên cử động theo người ----------
const pantsW=c=>c.bot==='wide'||c.bot==='aodai';
const horn=(q,r,l)=>{const M=new Mesh();M.grid(12,10,(i,j)=>{const a=-j*TAU*q,t=i,k=r*(1-t*.96),x=.03+.05*Math.sin(t*2.2),y=t*l;return[q*x+Math.cos(a)*k,y+Math.sin(a)*k*.5,Math.sin(a)*k-.012*t,j,i]});return M.build()};
function armor3(A,{c,m,s,add,mk,torso,zfr,Y,B,put,S,F,aod,long}){
  const o=(c,e=0)=>mk({color:c,metalness:.55,roughness:.32,envMapIntensity:1.5,side:T.DoubleSide,...(e?{emissive:c,emissiveIntensity:e}:{})}),M1=o(A.m,.1),M2=o(A.t,.1),G=mk({color:A.g,roughness:.1,emissive:A.g,emissiveIntensity:.7});
  const sh=(t0,t1,off,mt,n=12)=>{const q=new Mesh();q.grid(n,48,torso(t0,t1,off,n,1),1);return add(q.build(1),mt)},rg=A.lam?t=>.02*s+.008*s*Math.abs(Math.sin((t-.3)*22)):t=>.02*s+.004*s*sst(.62,.7,t);
  sh(.32,.95,rg,M1,A.lam?36:16);sh(.925,.96,()=>.027*s,M2,4);sh(.29,.35,()=>.03*s,M2,4);if(A.lam)for(const t of[.44,.585,.73])sh(t-.012,t+.012,()=>.024*s,M2,3);
  if(!aod)sh(-.1,.3,t=>.022*s+.05*s*(.3-t)/.4+.004*s*Math.sin(t*40),M1,10);
  const g=add(new T.OctahedronGeometry(.026*s),G,2);g.position.set(0,Y(.76)-m.ch,zfr(.76)+.026*s);g.scale.set(1,1.35,.6);
  for(const[q,b]of[[1,5],[-1,8]]){const r=Math.max(m.ar*2,.075*s);for(const[k,y,mt]of[[1,.012,M1],[.9,-.03,M2]]){const p=add(new T.SphereGeometry(r*k,22,12,0,TAU,0,Math.PI*.52),mt,b);p.position.set(q*.014*s,y*s,0);p.scale.set(1.02,.92,1.12);p.rotation.z=-q*.28}
    if(A.sp)for(const[x,z]of[[.35,0],[.85,.35],[.85,-.35]]){const p=add(new T.ConeGeometry(.016*s,.075*s,8),M2,b);p.position.set(q*(.014*s+Math.sin(x)*r*.98),.012*s+Math.cos(x)*r*.95,Math.sin(z)*r);p.rotation.set(z*.8,0,-q*x)}
    const l=m.F*.62,d=add(new T.CylinderGeometry(m.ar*1.28+.006*s,m.ar*.95+.006*s,l,18,1,true),M1,b+1);d.position.y=-m.F*.5;for(const u of[-.5,.5]){const e=add(new T.TorusGeometry(m.ar*(1.12-u*-.34)+.007*s,.006*s,8,22),M2,b+1);e.position.y=-m.F*.5+u*l;e.rotation.x=Math.PI/2}}
  if(c.bot!=='gown'&&!(c.bot==='aodai'))for(const b of[12,15]){const x=long?.034*s:c.bot==='pants'?.012*s:.007*s,r0=m.lr*(c.bot==='pants'?.88:.8)+x,r1=m.lr*(c.bot==='pants'?.78:.56)+x*1.3,l=m.K*.66,d=add(new T.CylinderGeometry(r0,r1,l,20,1,true),M1,b);d.position.set(0,-m.K*.5,-.002);const e=add(new T.TorusGeometry(r1,.007*s,8,22),M2,b);e.position.y=-m.K*.5-l/2;e.rotation.x=Math.PI/2;const k=add(new T.SphereGeometry(m.lr*.62,16,12),M2,b);k.position.set(0,-.005*s,m.lr*.42+x*.7);k.scale.set(1,1.1,.7)}
  if(A.hn){const hm=o(A.lam?'#ffd23f':A.t,.25);if(!c.band&&!c.tiara){const M=new Mesh();M.grid(4,60,(i,j)=>{const a=(j*2-1)*Math.PI,y=.056+Math.cos(a)*.012+(i-.5)*.02,p=S.at(a,y,0),q=1.09+(Math.cos(a)<.6?.07:.03);return[p[0]*q,y,(p[2]+.004)*q-.004,0,0]},1);put(M.build(),M2)}
    for(const q of[-1,1])put(horn(q,.0135,.12),hm,[0,.072,S.at(0,.066,0)[2]*1.1-.004]);const p=put(new T.OctahedronGeometry(.013),G,[0,.072,S.at(0,.066,0)[2]*1.12+.006]);p.scale.set(1,1.3,.6)}}

// ---------- Cú Harry ----------
export function buildOwl(c){
  const root=new T.Group(),fig=new T.Group(),mats=[],mk=o=>{const k=std({roughness:.85,...o});mats.push(k);return k};root.add(fig);
  const br=c.top,cr='#f3dfba',R=rnd(3),plum=tex(canvas(512,512,(g,W,H)=>{g.fillStyle=br;g.fillRect(0,0,W,H);for(let y=0;y<16;y++)for(let x=0;x<16;x++){const u=(x+(y%2)/2)/16,fr=Math.abs(u-.5)<.19&&y>3;const X=W*u,Y=H*(y+.5)/16;g.fillStyle=fr?(y+x)%2?cr:'#ead0a0':mul(br,.8+R()*.45);g.beginPath();g.ellipse(X,Y,W/28,H/19,0,0,7);g.fill();g.strokeStyle=fr?'#b98a55':mul(br,.6);g.lineWidth=2.5;g.beginPath();g.arc(X,Y,W/30,.4,2.7);g.stroke()}}));
  const pm=mk({map:plum}),dm=mk({color:mul(br,.72)}),lm=mk({color:cr}),bm=mk({color:br}),or=mk({color:'#f0982a',roughness:.5}),red=mk({color:c.scarf||'#d8263c',roughness:.8});
  const mesh=(g,k,p)=>{const o=new T.Mesh(g,k);o.castShadow=o.receiveShadow=true;p.add(o);return o};
  const hip=new T.Group();fig.add(hip);const bod=new T.Group();hip.add(bod);
  const M=new Mesh();M.grid(26,36,(i,j)=>{const t=i*Math.PI,a=(j*2-1)*Math.PI,r=Math.pow(Math.sin(t),.8)*(.235-.05*Math.cos(t));return[Math.sin(a)*r,.33+Math.cos(t)*.37,Math.cos(a)*r*.92+(Math.cos(a)>0?.02*Math.sin(t):0),j,i]});mesh(M.build(),pm,bod);
  const feather=(l,w)=>{const F=new Mesh();F.grid(6,8,(i,j)=>{const a=j*TAU,q=w*Math.pow(Math.sin(Math.min(1,i*.92+.06)*Math.PI),.5);return[Math.sin(a)*q,-i*l,Math.cos(a)*q*.22,j,i]});return F.build()};
  for(let i=-2;i<3;i++){const o=mesh(feather(.36,.05),i%2?lm:dm,bod);o.position.set(i*.035,.12,-.17);o.rotation.set(.75,i*.12,i*.12)}
  const hd=new T.Group();hd.position.set(0,.80,.02);bod.add(hd);const HM=new Mesh();HM.grid(24,36,(i,j)=>{const t=i*Math.PI,a=(j*2-1)*Math.PI,r=Math.pow(Math.sin(t),.75)*.235;return[Math.sin(a)*r*1.05,Math.cos(t)*.2,Math.cos(a)*r*.88,.15*Math.sign(a)*Math.abs(j*2-1),i*.9]});mesh(HM.build(),pm,hd);
  for(const s of[-1,1]){const f=mesh(new T.SphereGeometry(.118,24,16),lm,hd);f.scale.set(1,1.12,.4);f.position.set(s*.088,-.012,.158);f.rotation.y=s*.3;const t=mesh(new T.ConeGeometry(.058,.17,10),dm,hd);t.position.set(s*.15,.2,.03);t.rotation.set(.1,0,-s*.42);t.scale.z=.5;
    const b=mesh(new T.CapsuleGeometry(.016,.12,4,8),dm,hd);b.position.set(s*.085,.085,.225);b.rotation.set(0,s*.25,Math.PI/2+s*.42)}
  const eyes=[],shut=[];const et=tex(canvas(256,128,(g,w,h)=>{g.fillStyle='#ffc02a';g.fillRect(0,0,w,h);const x=w/4,y=h/2;g.strokeStyle='#d98a10';for(let i=0;i<40;i++){const a=i/40*TAU;g.beginPath();g.moveTo(x+Math.cos(a)*18,y+Math.sin(a)*18);g.lineTo(x+Math.cos(a)*30,y+Math.sin(a)*30);g.stroke()}g.fillStyle='#0d0709';g.beginPath();g.arc(x,y,19,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x-8,y-9,5,0,7);g.fill()})),em=mk({map:et,roughness:.08});
  for(const s of[-1,1]){const r=mesh(new T.TorusGeometry(.056,.009,8,28),dm,hd);r.position.set(s*.084,.0,.212);r.rotation.y=s*.25;const e=mesh(new T.SphereGeometry(.06,24,18),em,hd);e.position.set(s*.082,.0,.18);eyes.push(e);const q=mesh(new T.TorusGeometry(.036,.008,6,16,Math.PI),dm,hd);q.position.set(s*.086,-.01,.235);q.visible=false;shut.push(q)}
  const bk=mesh(new T.ConeGeometry(.036,.1,12),or,hd);bk.position.set(0,-.07,.245);bk.rotation.x=Math.PI-.35;bk.scale.z=.8;
  const sc=mesh(new T.TorusGeometry(.17,.045,12,30),red,bod);sc.rotation.x=Math.PI/2;sc.position.set(0,.6,.01);sc.scale.set(1.05,1,.9);const tl=mesh(new T.CapsuleGeometry(.036,.2,4,10),red,bod);tl.position.set(.12,.48,.18);tl.rotation.set(-.25,0,.2);tl.scale.z=.5;
  if(c.armor){const A=c.armor,a1=mk({color:A.m,metalness:.55,roughness:.32,envMapIntensity:1.5,side:T.DoubleSide}),a2=mk({color:A.t,metalness:.55,roughness:.35,side:T.DoubleSide}),shell=(t0,t1,o,k)=>{const M=new Mesh();M.grid(14,40,(i,j)=>{const t=(t0+(t1-t0)*i)*Math.PI,a=(j*2-1)*Math.PI,r=Math.pow(Math.sin(t),.8)*(.235-.05*Math.cos(t))+o+(A.lam?.006*Math.abs(Math.sin(i*20)):0);return[Math.sin(a)*r,.33+Math.cos(t)*.37,Math.cos(a)*r*.92+(Math.cos(a)>0?.02*Math.sin(t):0),j,i]});mesh(M.build(),k,bod)};shell(.3,.66,.022,a1);shell(.64,.7,.032,a2);const j=mesh(new T.OctahedronGeometry(.03),mk({color:A.g,emissive:A.g,emissiveIntensity:.7}),bod);j.position.set(0,.4,.275);j.scale.set(1,1.3,.6)}
  let cape=null;if(c.cape){const M=new Mesh();M.grid(12,30,(i,j)=>{const u=j*2-1;return[u*(.2+.14*i),-i*.62,-.12*Math.sqrt(1-u*u*.8)*sst(0,.15,i+.03)-.16*i+Math.sin(u*9)*.014*i,j,i]});cape=new T.Group();cape.position.set(0,.62,-.1);bod.add(cape);mesh(M.build(),mk({color:c.cape,side:T.DoubleSide}),cape)}
  const wings=[],legs=[];
  for(const s of[1,-1]){const w=new T.Group(),e=new T.Group();w.position.set(s*.2,.56,0);bod.add(w);const u=mesh(new T.CapsuleGeometry(.058,.2,6,14),bm,w);u.position.y=-.13;u.scale.x=.75;e.position.y=-.27;w.add(e);const f=mesh(new T.CapsuleGeometry(.047,.2,6,14),bm,e);f.position.y=-.12;f.scale.x=.7;
    for(let i=0;i<7;i++){const p=i<3?w:e,o=mesh(feather(.27-i*.012,.04),i%2?lm:dm,p);o.position.set(0,i<3?-.09-i*.07:-.02-(i-3)*.08,-.03);o.rotation.set(1.05-i*.13,0,0)}
    wings.push([w,e]);const l=new T.Group(),k=new T.Group(),a=new T.Group();l.position.set(s*.1,.06,0);hip.add(l);const th=mesh(new T.CapsuleGeometry(.075,.1,6,14),bm,l);th.position.y=-.07;k.position.y=-.2;l.add(k);const sh=mesh(new T.CylinderGeometry(.021,.024,.2,10),or,k);sh.position.y=-.1;a.position.y=-.2;k.add(a);
    for(const[x,z,ry]of[[0,.06,0],[.04,.05,.5],[-.04,.05,-.5],[0,-.04,Math.PI]]){const t=mesh(new T.CapsuleGeometry(.018,.08,4,8),or,a);t.position.set(x,-.02,z);t.rotation.set(Math.PI/2,0,-ry)}legs.push([l,k,a])}
  const tips={};wings.forEach(([,e],i)=>{const t=new T.Group();t.position.y=-.27;e.add(t);tips[i?10:7]=t});const P={tips,bod,cape,c,m:{H:1.25,hs:1,s:.8,hy:1.0},root,fig,hd,mats,owl:1,mood:''};
  P.setMood=q=>{const k=q==='hurt'||q==='ko'||q==='win';if(P.mood===q)return;P.mood=q;eyes.forEach(e=>e.visible=!k);shut.forEach(e=>{e.visible=k;e.rotation.z=q==='win'?0:Math.PI})};P.blink=on=>{const k=on||['hurt','ko','win'].includes(P.mood);eyes.forEach(e=>e.visible=!k);shut.forEach(e=>e.visible=k)};
  P.pose=(ps,o={})=>{const fl=(o.flap||0)*D;bod.rotation.set(ps.l*D,-.2,0,'YXZ');hd.rotation.set(-ps.l*D*.7,.2,o.tilt||0,'YXZ');[[ps.aF,1],[ps.aB,-1]].forEach(([a,s],i)=>{const[w,e]=wings[i],spread=o.flap!==undefined&&o.air?1:0,win=P.mood==='win'?1:0;
      w.rotation.set(-a[0]*D*(1-spread)*(1-win),0,s*(.15+(1.35+fl)*spread+2.2*win),'ZXY');e.rotation.set(-a[1]*D*.75*(1-spread)*(1-win),0,s*fl*.6)});
    let low=-9;const d=[ps.lF,ps.lB].map(a=>.2*Math.cos(a[0]*D)+.2*Math.cos((a[0]+a[1])*D));low=Math.max(...d);[ps.lF,ps.lB].forEach((a,i)=>{const[l,k,f]=legs[i];l.rotation.x=-a[0]*D;k.rotation.x=-a[1]*D;f.rotation.x=(a[0]+a[1])*D*(d[i]>low-.05?1:.3)});hip.position.y=Math.max(low+.04-.06,.02)};
  P.dispose=()=>{root.traverse(o=>o.geometry&&o.geometry.dispose());mats.forEach(k=>{k.map?.dispose();k.dispose()})};P.setMood('calm');return P}
// ---------- Kangaroo ----------
// dựng theo đúng số đo của drawRoo bên 2D (đơn vị điểm ảnh), rồi thu về mét; pose nhận kết quả của roo() trong fx.js
export function buildRoo(c){
  const root=new T.Group(),fig=new T.Group(),mats=[],mk=o=>{const k=std({roughness:.88,...o});mats.push(k);return k};root.add(fig);fig.scale.setScalar(.92/95);
  const fur='#c98a4e',dk='#a56a36',cr='#f5dfbd',fm=mk({color:fur}),dm=mk({color:dk}),cm=mk({color:cr}),bl=mk({color:'#1a1216',roughness:.3}),wh=mk({color:'#ffffff',roughness:.2}),red=mk({color:'#e8344a',roughness:.35}),pk=mk({color:'#f0a99a'}),kn=mk({color:mul(c.polo||c.top,1.04)}),hr=mk({color:c.hc||'#241d24'});
  const mesh=(g,k,p,x=0,y=0,z=0,s)=>{const o=new T.Mesh(g,k);o.castShadow=o.receiveShadow=true;o.position.set(x,y,z);if(s)o.scale.set(...s);p.add(o);return o},ball=(r,k,p,x,y,z,s)=>mesh(new T.SphereGeometry(r,20,14),k,p,x,y,z,s),cap=(r,l,k,p,x,y,z,s)=>mesh(new T.CapsuleGeometry(r,l,6,14),k,p,x,y,z,s);
  // đoạn hình trụ bo tròn nối hai điểm trong mặt phẳng bên hông
  const bone=(r,k,p,x,a,b)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]),o=cap(r,d,k,p,x,(a[1]+b[1])/2,(a[0]+b[0])/2);o.rotation.x=Math.atan2(b[0]-a[0],b[1]-a[1]);return o};
  const pel=tex(canvas(512,512,(g,W,H)=>{g.fillStyle=fur;g.fillRect(0,0,W,H);g.fillStyle=cr;g.beginPath();g.ellipse(W/2,H*.74,W*.13,H*.34,0,0,7);g.fill();const y=H*.42;g.fillStyle=c.top;g.fillRect(0,0,W,y);g.fillStyle=mul(c.top,.72);for(let i=0;i<64;i++)for(let j=0;j<17;j++)g.fillRect(i*8+2,j*13+3,3.4,6);g.fillStyle=mul(c.top,1.06);g.fillRect(W*.485,0,W*.03,y);g.fillStyle='#6b5138';for(const q of[.16,.27,.38]){g.beginPath();g.arc(W/2,H*q,4,0,7);g.fill()}g.fillStyle=mul(c.top,.84);g.fillRect(0,y-16,W,16)}));
  const bod=new T.Group();fig.add(bod);const M=new Mesh();M.grid(22,32,(i,j)=>{const t=(.04+i*.92)*Math.PI,a=(j*2-1)*Math.PI,r=33*Math.pow(Math.sin(t),.62)*(1.02-.3*i);return[Math.sin(a)*r*.92,-20+i*112,-2+i*8+Math.cos(a)*r,j,i]});mesh(M.build(),mk({map:pel}),bod);
  bone(13,fm,bod,0,[6,76],[13,112]);const co=mesh(new T.TorusGeometry(14.5,5.5,10,26),kn,bod,0,85,8);co.rotation.x=Math.PI/2-.2;
  const hd=new T.Group();hd.position.set(0,122,14);bod.add(hd);
  const HM=new Mesh(),K=[[-20,3,2],[-14,14,5],[-4,20,5],[8,20.5,4],[17,17.5,1],[27,14.5,-1.5],[35,12.5,-3],[41,8.5,-3],[44,1,-3]];HM.grid(24,26,(i,j)=>{const q=i*8,n=Math.min(7,q|0),u=q-n,A=K[n],B=K[n+1],z=L(A[0],B[0],u),r=L(A[1],B[1],u),y=L(A[2],B[2],u),a=(j*2-1)*Math.PI;return[Math.sin(a)*r*.86,y+Math.cos(a)*r,z,j,i]},1);
  mesh(HM.build(),mk({map:tex(canvas(256,256,(g,W,H)=>{g.fillStyle=fur;g.fillRect(0,0,W,H);g.fillStyle=cr;for(const x of[0,W]){g.beginPath();g.ellipse(x,H*.12,W*.27,H*.42,0,0,7);g.fill()}})),side:T.DoubleSide}),hd);
  ball(6,bl,hd,0,3,41,[1.15,.85,.9]);const sm=mesh(new T.TorusGeometry(9,.9,6,20,Math.PI*.9),bl,hd,0,-3,30);sm.rotation.set(Math.PI/2+.5,0,.16);
  for(const s of[-1,1]){ball(6.2,wh,hd,s*13.5,10,13,[.75,1.15,1]);ball(3.7,bl,hd,s*16.6,10,15.6,[.6,1.15,1]);ball(1.2,wh,hd,s*18.4,12,17.2);const b=cap(1.9,11,bl,hd,s*14,19.5,13);b.rotation.set(Math.PI/2+.45,0,0);
    const e=new T.Group();e.name='ear';e.position.set(s*9,20,-2);e.rotation.z=-s*.34;hd.add(e);mesh(new T.CapsuleGeometry(8.5,24,8,18),fm,e,0,20,0,[1,1,.5]);mesh(new T.CapsuleGeometry(5.2,20,8,14),pk,e,0,20,2.6,[1,1,.45])}
  for(let i=0;i<7;i++){const h=mesh(new T.ConeGeometry(4,13,8),hr,hd,(i%3-1)*5,25-(i/3|0)*1.5,3-(i/3|0)*6);h.rotation.set(-.5,0,-(i%3-1)*.35)}
  const arms=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*23,66,10);bod.add(g);ball(9,fm,g,0,0,0);bone(6,fm,g,0,[0,0],[10,-15]);bone(5.4,fm,g,0,[10,-15],[28,-8]);ball(12,red,g,-s*3,-6,37);mesh(new T.CylinderGeometry(7.5,8.5,7,16),wh,g,-s*1,-7,26).rotation.x=Math.PI/2;return g});
  const legs=[1,-1].map((s,i)=>{const l=new T.Group(),k=new T.Group(),a=new T.Group(),m=i?dm:fm;l.position.x=s*17;fig.add(l);ball(19,m,l,0,-6,0,[.8,1.1,1.05]);cap(15,26,m,l,0,-22,0,[.82,1,1]);k.position.y=-40;l.add(k);ball(10,m,k,0,0,0);cap(7,40,m,k,0,-23,0);a.position.y=-46;k.add(a);ball(7.4,m,a,0,0,0);cap(7.2,34,m,a,0,-20,0,[1.15,1,.8]);return[l,k,a]});
  const tail=[...Array(9)].map((_,i)=>cap(17-i*1.45,12,i<2?fm:dm,fig,0,0,0));
  const P={root,mats};P.pose=q=>{const D=Math.PI/180,low=[q.A,q.B].map(([a,b])=>40*Math.cos(a*D)+46*Math.cos((a+b)*D)),hy=Math.max(40*Math.cos(q.A[0]*D),40*Math.cos(q.B[0]*D),...low)+7,s=.92/95,r=(q.r||0)*D,C=95*s,y=hy*s-C;
    // lộn quanh giữa thân
    fig.rotation.x=r;fig.position.set(0,C+y*Math.cos(r),y*Math.sin(r));bod.rotation.x=q.l*D;hd.rotation.x=-q.l*D*.55;hd.children.forEach(e=>{if(e.name==='ear')e.rotation.x=(q.ear||0)*D-.1});
    [q.A,q.B].forEach(([a,b,f],i)=>{const[l,k,n]=legs[i];l.rotation.x=-a*D;k.rotation.x=-b*D;n.rotation.x=(a+b-f)*D});arms.forEach((g,i)=>g.rotation.x=(i?-1:1)*(q.arm||0)*.35);
    const at=i=>{const u=i/9;return[-12-u*88,-(2+(q.air?Math.sin(u*2.6)*34:Math.sin(u*Math.PI/2)*(hy-9)))]};tail.forEach((o,i)=>{const a=at(i),b=at(i+1);o.position.set(0,(a[1]+b[1])/2,(a[0]+b[0])/2);o.rotation.x=Math.atan2(b[0]-a[0],b[1]-a[1])})};return P}
export const build=c=>c.bird?buildOwl(c):buildPerson(c);
export{std,sst,tube,mul,TAU,L as lerp};
