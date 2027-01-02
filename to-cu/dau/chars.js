// Nhân vật hoạt hình. Đổi tên mặc định: sửa "n". xu = giá mua, k = kiểu tuyệt chiêu (xem SPECIAL trong game.js)
const INK='#2b1630', SK='#f3c49b';
const CHARS=[
// Nhân vật nguyên bản: miễn phí, có đấm, đá và đấm liên hoàn
{id:'vosiset',n:'Võ Sĩ Sét',mv:'Tam Kiếm Lôi Phong',k:'katana',h:1.06,w:22,spd:6,pow:7,def:6,hair:'swept',band:'#ffd23f',top:'#f4ead6',pat:'gi',vc:'#23407a',sleeve:'#23407a',bot:'wide',bc:'#3b3350',shoe:'flip',sc:'#a9793f'},
{id:'hoahong',n:'Quý Cô Hồng',mv:'Nụ Hôn Thần Chết',k:'shot',prop:'kiss',pre:'kiss',h:.9,w:20,spd:4,pow:7,def:7,hair:'wisp',hc:'#6e4a36',bow:1,curl:1,ear:1,lash:1,top:'#9c2145',pat:'drape',sleeve:'#9c2145',bot:'gown',silk:1,flare:.74,bc:'#9c2145',shoe:'shoe',sc:'#f0dc9a'},
{id:'keongot',n:'Công Chúa Kẹo',mv:'Bão Kẹo & Chai Rượu',vui:1,k:'candy',prop:'lolly',h:.92,w:19,spd:5,pow:6,def:6,hair:'long',hc:'#4a2c22',hl:'#7d4c3a',curl:1,bow:'#ff6fb0',pearls:1,ear:1,lash:1,chai:1,sash:'#ff6fb0',top:'#ffb3d9',pat:'collar',puff:'#fff0f8',bot:'dress',bc:'#ffb3d9',shoe:'shoe',sc:'#ff6fb0'},
{id:'nhocsong',n:'Nhóc Sóng',mv:'Đền Thờ Ngàn Vết Chém',k:'den',prop:'dragon',h:.79,w:16,spd:8,pow:5,def:5,hair:'jag',top:'#f3f3f3',pat:'smoke',bot:'shorts',bc:'#8d9096',shoe:'shoe',sc:'#dfe5dc'},
{id:'cumun',bird:1,n:'Cú Mun',mv:'Cú Vồ Đêm Trăng',k:'swoop',prop:'feather',h:.86,w:23,spd:9,pow:6,def:4,top:'#9a6a40'},
{id:'daydo',xu:350,n:'Tiên Sen',mv:'Vũ Khúc Lụa Sen',k:'spin',prop:'silk',h:.94,w:18,spd:6,pow:5,def:6,hair:'bun',hc:'#35221f',curl:1,tiara:1,pearls:1,ear:1,glass:1,gs:'round',lash:1,top:'#f4c3d2',pat:'bodice',puff:'#fdeef0',bot:'gown',bc:'#f4b3c8',shoe:'shoe',sc:'#e9c56a'},
{id:'vayhoa',xu:600,soft:1,n:'Bé Ú Òa',mv:'Ú Òa!',k:'shot',prop:'boo',h:.68,w:16,spd:9,pow:6,def:5,hair:'girl',lash:1,top:'#fbfbff',pat:'flowers',bot:'dress',bc:'#fbfbff',shoe:'croc',sc:'#f4eee6',pre:'cover'},
{id:'bongtrang',xu:750,n:'Chàng Cúc',mv:'Dậm Rung Đất',k:'stomp',prop:'quake',h:1.03,w:27,spd:3,pow:8,def:8,hair:'fringe',top:'#35323a',pat:'bigflower',bot:'shorts',bc:'#6e6a55',shoe:'flip',sc:'#4a3028'},
{id:'aovang',xu:550,n:'Số Mười',mv:'Bão Nước Miếng',k:'spit',prop:'spit',h:1,w:20,spd:7,pow:6,def:5,hair:'spiky',top:'#ffd91f',polo:'#1f9150',num:'10',nc:'#1f9150',bot:'shorts',bc:'#d9cdb8',shoe:'flip',sc:'#3a2a26',strap:'#26242c'},
{id:'somila',xu:450,n:'Bác Loa',mv:'To Mồm Nổ Bóng',k:'mom',prop:'mieng',h:1,w:22,spd:5,pow:6,def:6,hair:'side',grey:1,top:'#a9bdf0',pat:'leaves',polo:'#c3d2f7',bot:'pants',bc:'#33456b',shoe:'shoe',sc:'#3a2c2a'},
{id:'ngoncai',xu:500,n:'Anh Like',mv:'Like Khổng Lồ',k:'shot',prop:'thumb',h:1.02,w:21,spd:5,pow:7,def:6,hair:'fringe',top:'#7b7a4a',bot:'pants',bc:'#6f94bd',shoe:'shoe',sc:'#26242c'},
{id:'khankem',xu:300,n:'Nàng Sen',mv:'Sen Hồng Nở Rộ',k:'shot',prop:'lotus',h:.86,w:16,spd:7,pow:5,def:5,hair:'longb',lash:1,top:'#2d2b36',pat:'vest',vc:'#ddd3c0',bot:'wide',bc:'#2d2b36',shoe:'croc',sc:'#f3a9c4'},
{id:'khoacman',xu:450,n:'Cô Cầu Vồng',mv:'Đá Vòng Cầu Vồng',k:'rise',prop:'rainbow',h:1,w:18,spd:7,pow:6,def:5,hair:'lob',hc:'#7d432d',hl:'#a8623f',up:2,lash:1,top:'#2b3f7a',pat:'denim',bot:'gown',silk:1,flare:.66,hem:22,bc:'#2b3f7a',shoe:'shoe',sc:'#fafafa'},
{id:'polonau',xu:650,n:'Ông Khí Công',mv:'Chưởng Dưỡng Sinh',k:'chi',prop:'chi',h:.98,w:23,spd:3,pow:7,def:8,hair:'white',brow:'#cfcbc6',lines:1,top:'#b98a55',polo:'#a37545',bot:'pants',bc:'#7c6a55',shoe:'flip',sc:'#4a3028'},
{id:'aodo',xu:650,n:'Thầy Giáo',mv:'Sách Vở Tới Tấp',k:'books',prop:'book',h:1.13,w:32,belly:1,spd:3,pow:8,def:9,hair:'neat',hc:'#26202a',glass:1,gs:'dark',top:'#8cc4ee',polo:'#8cc4ee',pat:'office',bot:'pants',bc:'#2f3a5c',shoe:'shoe',sc:'#6b4226'},
{id:'kinhram',xu:700,n:'Kính Ngầu',mv:'Tia Sáng Cực Ngầu',k:'beam',prop:'beam',h:1.08,w:22,spd:5,pow:7,def:6,hair:'buzz',hc:'#454247',salt:1,brow:'#2b2529',glass:1,gs:'sport',goat:'#3a3136',arm:1.18,top:'#8b8f97',pat:'knit',polo:'#7f838b',strap:'#1d1b21',strapW:9,bot:'pants',bc:'#2b2930',shoe:'flip',sc:'#4a3028'},
{id:'sominang',xu:400,n:'Chị Chữ V',mv:'Chữ V Lên Trời',k:'rise',prop:'vsign',h:.95,w:17,spd:8,pow:5,def:5,hair:'wavy',glass:1,gs:'gold',hc:'#6b452c',hl:'#d9a05e88',lash:1,top:'#26242c',pat:'vest',vc:'#f1efa2',sleeve:'#f1efa2',bot:'wide',bc:'#26242c',shoe:'croc',sc:'#eceff3'},
{id:'mayman',xu:200,n:'Nàng Ba Lê',mv:'Bánh Xe Sao Điện',k:'wheel',prop:'boltstar',h:.97,w:19,spd:6,pow:6,def:5,hair:'wavy',hc:'#5a3024',lash:1,star:1,top:'#ff8fbe',pat:'ballet',sleeve:'#ffd9e8',bot:'tutu',bc:'#ffc4dd',tt:'#ffeaf1',shoe:'ballet',sc:'#ff8fbe'},
{id:'kinhcuoi',xu:800,n:'Vua Bóng Rổ',mv:'Bóng Rổ Sấm Sét',k:'hoop',prop:'ebasket',h:.98,w:20,spd:7,pow:9,def:6,hair:'quiff',hc:'#1d1a24',hl:'#38c6ff',band:'#ff7a1f',top:'#17181f',pat:'bball',num:'1',nc:'#ffffff',sleeve:0,bot:'shorts',bc:'#ff7a1f',shoe:'shoe',sc:'#f4f4f6'},
// Nhân vật mới (hư cấu). mk = không nằm trong 20 ải, q = quốc gia
{id:'nhockhoan',mk:1,xu:450,n:'Nhóc Khoan',mv:'Mũi Khoan Trời Giáng',k:'drill',prop:'drill',h:.84,w:19,spd:7,pow:6,def:6,hair:'sweep',top:'#cf1830',pat:'jersey',bot:'shorts',bc:'#f4f4f6',shoe:'shoe',sc:'#2b2d38'},
// Võ Sĩ Sét: cùng khuôn mặt và kiểu tóc với nhân vật nguyên bản, mặc đồ kiếm sĩ
// cú là cú: bird = vẽ bằng drawOwl thay cho dáng người
// Cung Thủ: dáng vẽ tự nghĩ ra
{id:'cungthu',mk:1,xu:550,n:'Cung Thủ',mv:'Mưa Tên Ánh Sao',k:'archery',prop:'arrow',h:1,w:19,spd:7,pow:6,def:5,hair:'quiff',hc:'#2b2126',hl:'#35c4b0',top:'#2a9d8f',pat:'archer',vneck:1,strap:'#7a4a2a',quiver:1,bot:'pants',bc:'#39405a',shoe:'shoe',sc:'#8a5a36'},
// Bà Lì Xì: khuôn mặt tự nghĩ ra
{id:'balixi',mk:1,xu:500,n:'Bà Lì Xì',mv:'Bão Lì Xì',k:'lixi',prop:'lixi',old:1,h:.9,w:19,spd:4,pow:7,def:8,hair:'bun',hc:'#d9d6d2',brow:'#a9a3a0',clip:'#ffd23f',lines:1,lash:1,ear:1,top:'#cc1f2f',pat:'aodai',mand:1,sleeve:'#cc1f2f',bot:'aodai',silk:1,flare:.6,hem:13,gc:'#cc1f2f',bc:'#fbf6ec',shoe:'shoe',sc:'#e9b84f'},
{id:'baothuc',mk:1,xu:500,n:'Cô Báo Thức',mv:'Đồng Hồ Báo Thức',k:'clock',prop:'clock',h:.97,w:19,spd:6,pow:6,def:6,hair:'half',hc:'#2a1f22',lash:1,ear:1,watch:1,top:'#bcd6f5',pat:'crew',bot:'wide',bc:'#2a3357',shoe:'shoe',sc:'#f2f2f4'},
// Nhóc Kangaroo: áo len móc cộc tay xanh nhạt; tung chiêu thì hóa thành kangaroo (drawRoo)
{id:'nhocroo',mk:1,xu:500,n:'Nhóc Kangaroo',mv:'Kangaroo Bão Tuyết',k:'roo',prop:'snow',h:.86,w:18.5,spd:8,pow:6,def:5,hair:'cut',hc:'#1b161a',tongue:1,top:'#a8bcec',pat:'crochet',polo:'#b9caf3',bot:'shorts',bc:'#39435f',shoe:'shoe',sc:'#f4f4f6'}
];
const POSE={
idle:{l:5,aF:[38,92],aB:[12,104],lF:[20,-18],lB:[-16,-12]},
p1:{l:14,xa:1.3,aF:[102,2],aB:[-12,112],lF:[34,-22],lB:[-34,-6]},
p2:{l:20,xa:1.36,aF:[18,115],aB:[108,3],lF:[34,-24],lB:[-36,-4]},
p3:{l:-6,xa:1.15,aF:[150,8],aB:[-20,60],lF:[26,-10],lB:[-20,-6]},
pa:{l:24,xa:1.32,s:16,y:14,aF:[132,-36],aB:[-20,110],lF:[42,-32],lB:[-36,-2]},
ph:{l:12,xa:1.25,y:-10,s:-8,aF:[16,114],aB:[72,38],oB:30,rB:80,lF:[32,-24],lB:[-36,-4]},
pg:{l:12,xa:1.25,y:10,s:8,aF:[74,36],oF:30,rF:80,aB:[4,112],lF:[34,-22],lB:[-34,-6]},
pu:{l:-10,xa:1.2,y:-8,aF:[14,104],aB:[152,8],lF:[24,-8],lB:[-26,-4]},
wind:{l:-10,aF:[-22,95],aB:[-30,85],lF:[26,-24],lB:[-14,-24]},
k1:{l:-18,xl:1.2,aF:[34,80],aB:[-42,30],lF:[84,-4],lB:[-6,-8]},
k2:{l:-20,xb:1.24,aF:[-34,40],aB:[44,80],lF:[-4,-8],lB:[92,-4]},
k3:{l:-34,xl:1.24,aF:[20,70],aB:[-60,20],lF:[122,-2],lB:[-10,-4]},
k4:{l:-38,xb:1.28,aF:[-58,20],aB:[24,70],lF:[-10,-4],lB:[128,-2]},
kick:{l:-20,xl:1.2,aF:[34,80],aB:[-42,30],lF:[94,-4],lB:[-6,-8]},
kick2:{l:-32,xl:1.22,aF:[20,70],aB:[-60,20],lF:[116,-2],lB:[-10,-4]},
duck:{l:12,aF:[66,100],aB:[54,106],lF:[74,-104],lB:[22,-102]},
lp:{l:22,xa:1.3,aF:[104,0],aB:[20,110],lF:[74,-104],lB:[22,-102]},
lk:{l:-18,xl:1.15,aF:[40,70],aB:[-50,20],lF:[84,2],lB:[34,-112]},
run:{l:24,aF:[40,90],aB:[-40,80],lF:[0,0],lB:[0,0]},
kwb:{l:-6,aF:[-20,60],aB:[30,90],lF:[-6,-10],lB:[58,-95]},
kwind:{l:-6,aF:[30,90],aB:[-20,60],lF:[58,-95],lB:[-8,-10]},
jump:{l:6,aF:[70,50],aB:[-40,40],lF:[56,-86],lB:[16,-66]},
air:{l:-8,xl:1.15,aF:[60,40],aB:[-50,30],lF:[72,-8],lB:[34,-100]},
block:{l:-6,aF:[72,98],aB:[60,106],lF:[28,-40],lB:[-18,-30]},
hurt:{l:-24,aF:[60,20],aB:[20,40],lF:[26,-8],lB:[-12,-28]},
cast:{l:12,xa:1.1,aF:[104,-2],aB:[94,4],lF:[36,-24],lB:[-34,-6]},
up:{l:-4,aF:[166,6],aB:[195,-6],lF:[18,-10],lB:[-18,-8]},
cover:{l:-4,aF:[96,98],aB:[104,94],lF:[12,-10],lB:[-10,-8]},
fly:{l:72,aF:[-10,-10],aB:[-20,-10],lF:[-50,-10],lB:[-70,-6]},
lie:{l:0,aF:[120,10],aB:[-120,-10],lF:[14,-6],lB:[-14,-4]},
dizzy:{l:0,aF:[20,10],aB:[-14,14],lF:[14,-14],lB:[-14,-14]}
};
const kidOf=c=>c.kid??c.h<.9, lerp=(a,b,t)=>a+(b-a)*t, D=Math.PI/180;
function mix(a,b,t){const o={l:lerp(a.l,b.l,t),xa:lerp(a.xa||1,b.xa||1,t),xl:lerp(a.xl||1,b.xl||1,t),xb:lerp(a.xb||1,b.xb||1,t)};for(const k of['y','s','oF','oB','rF','rB'])o[k]=lerp(a[k]||0,b[k]||0,t);for(const k of['aF','aB','lF','lB'])o[k]=[lerp(a[k][0],b[k][0],t),lerp(a[k][1],b[k][1],t)];return o}
function shade(h,f){const n=parseInt(h.slice(1),16),c=v=>Math.max(0,Math.min(255,Math.round(v*f)));return`rgb(${c(n>>16)},${c(n>>8&255)},${c(n&255)})`}
function line(g,p,w,c){g.beginPath();g.moveTo(...p[0]);for(let i=1;i<p.length;i++)g.lineTo(...p[i]);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
function dot(g,x,y,r,c,r2){g.beginPath();g.ellipse(x,y,r,r2||r,0,0,7);g.fillStyle=c;g.fill()}
function blob(g,d,fill,lw=3){const p=new Path2D(d);if(lw){g.lineWidth=lw*2;g.strokeStyle=INK;g.stroke(p)}g.fillStyle=fill;g.fill(p);return p}
const tickOf=()=>{try{return tick}catch{return 0}};
const pt=(o,a,L)=>[o[0]+Math.sin(a*D)*L,o[1]+Math.cos(a*D)*L];
const on=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];

function drawFighter(g,c,ps,o={}){ // gốc toạ độ: giữa hai bàn chân, mặt nhìn sang phải
  if(c.bird)return drawOwl(g,c,ps,o);
  const U=34,L=33,A=31,xa=ps.xa||1,xl=ps.xl||1,w=c.w,lw=c.w*.62+(c.bot==='wide'||c.bot==='aodai'?3:0),skin=FACE[c.id].sk;
  const hF=[w*.3,0],hB=[-w*.3,0];
  const leg=(h,a,x=1)=>{const k=pt(h,a[0],U*x);return[h,k,pt(k,a[0]+a[1],L*x)]};
  const LF=leg(hF,ps.lF,xl),LB=leg(hB,ps.lB,ps.xb),hy=Math.max(LF[2][1],LB[2][1])+7;
  g.save();g.lineCap=g.lineJoin='round';g.translate(0,-hy);
  const drawLeg=(p,back)=>{
    const f=back?.84:1,[h,k,a]=p,foot=[a[0]+8,a[1]+1];
    line(g,p,lw+6,INK);line(g,p,lw*.86,shade(c.tt||skin,back?.9:1));
    if(c.shoe==='flip'){line(g,[[a[0]-3,a[1]+4],[foot[0]+3,a[1]+4]],11,INK);line(g,[[a[0]-2,a[1]+1],[foot[0]+1,a[1]+2]],7,shade(skin,back?.9:1));line(g,[[a[0]-4,a[1]+6],[foot[0]+5,a[1]+6]],3.5,c.sc)}
    else{line(g,[[a[0]-1,a[1]+1],foot],16,INK);line(g,[[a[0]-1,a[1]+1],foot],10.5,shade(c.sc,f));if(c.shoe==='ballet'){const e=Math.hypot(a[0]-k[0],a[1]-k[1])||1,q=[-(a[1]-k[1])/e*lw*.42,(a[0]-k[0])/e*lw*.42];for(const[u,v]of[[.66,.8],[.8,.66],[.8,.93],[.93,.8]]){const m=on(k,a,u),n=on(k,a,v);line(g,[[m[0]-q[0],m[1]-q[1]],[n[0]+q[0],n[1]+q[1]]],1.9,shade(c.sc,f))}}if(c.shoe==='croc'){dot(g,foot[0]-1,a[1]-1,1.3,'#0005');dot(g,foot[0]+3,a[1],1.3,'#0005')}}
    if(c.bot==='shorts'){line(g,[h,on(h,k,.88)],lw+9,INK);line(g,[h,on(h,k,.88)],lw+4,shade(c.bc,f))}
    if(c.bot==='pants'){const e=on(k,a,.82);line(g,[h,k,e],lw+7,INK);line(g,[h,k,e],lw+2,shade(c.bc,f))}
    if(c.bot==='wide'||c.bot==='aodai'){const e=on(k,a,.8);line(g,[h,k,e],lw+7,INK);line(g,[h,k,e],lw+2,shade(c.bc,f))}
    if(c.armor)armLeg(g,k,a,lw,c.armor,back);
  };
  const T=50,sy=-T+7,rot=ps.l*D;
  const arm=(back)=>{
    const a=back?ps.aB:ps.aF,s=[back?-w*.62:w*.5,sy+2],e=pt(s,a[0],A*xa),h=pt(e,a[0]+a[1],A*xa),aw=(c.w*.5+1)*(c.arm||1),f=back?.86:1;
    const slv=c.sleeve||(c.pat==='half'?'#efe9dc':c.top);
    line(g,[s,e,h],aw+6,INK);line(g,[s,e,h],aw,shade(skin,back?.92:1));
    if(c.sleeve){const q=on(e,h,.72);line(g,[s,e,q],aw+8,INK);line(g,[s,e,q],aw+3,shade(slv,f))}
    else if(c.puff){const q=on(s,e,.3);dot(g,q[0],q[1],aw*.5+8.5,INK);dot(g,q[0],q[1],aw*.5+5.6,shade(c.puff,f));const u=on(s,e,.72);line(g,[on(s,e,.68),u],aw+5,'#e9b84f')}
    else{const q=on(s,e,.62);line(g,[s,q],aw+9,INK);line(g,[s,q],aw+4,shade(slv,f));if(c.pat==='knit')line(g,[on(s,e,.6),q],aw+4,shade(slv,f*.82))}
    if(c.armor)armArm(g,s,e,h,aw,c.armor,back,a);
    if(c.watch&&!back){const q=on(e,h,.74),r=pt([0,0],a[0]+a[1],1);line(g,[on(e,h,.66),on(e,h,.82)],aw+5,INK);line(g,[on(e,h,.68),on(e,h,.8)],aw+1.5,'#ffffff');dot(g,q[0],q[1],4.6,INK);dot(g,q[0],q[1],3.3,'#ffd45e')}
    dot(g,h[0],h[1],aw*.62+4.4,INK);dot(g,h[0],h[1],aw*.62+1.6,shade(skin,back?.92:1));
    const q=pt(h,a[0]+a[1]+70,4);dot(g,q[0],q[1],2.6,shade(skin,.82));if(o.hold==='bow'){if(!back){const P=o.pull||0;g.save();g.translate(h[0],h[1]);g.rotate((90-a[0]-a[1])*D);if(o.nock)prop(g,'arrow',26-P,0,0,.8);line(g,[[-6,-50],[-6-P,0],[-6,50]],2.2,'#fff7d0');prop(g,'bow',0,0);dot(g,0,0,aw*.62+3.6,INK);dot(g,0,0,aw*.62+.8,skin);g.restore()}}else if(o.hold&&(!back||o.hold==='katana')){g.save();g.translate(h[0],h[1]);g.rotate((90-a[0]-a[1]-14)*D);prop(g,o.hold,0,0,0,1);dot(g,0,0,aw*.62+3.6,INK);dot(g,0,0,aw*.62+.8,shade(skin,f));g.restore()}
    return h};
  g.save();g.rotate(rot);
  if(c.cape)capeBack(g,c,w,T);if(c.bk)backW(g,c,w,T);if(c.chai&&!o.nochai){g.save();g.translate(-w-19,-T*.52);g.rotate(-.3);prop(g,'chai',0,0,0,.95);g.restore()}
  // tóc dài sau lưng
  const hc=c.hc||'#241d24',HX=3,HY=-T-(kidOf(c)?33:30);
  const kid=(kidOf(c)?1.3:1.14);
  g.save();g.translate(HX,HY);g.scale(kid,kid);
  if(c.band)for(const[x,y]of[[-46,2],[-50,-10]]){line(g,[[-25,-13],[x,y]],8,INK);line(g,[[-25,-13],[x,y]],4,shade(c.band,.85))}
  if(c.hair==='long'||c.hair==='longb'||c.hair==='half')blob(g,'M-30 -6C-36 24-34 48-30 60Q-14 66 0 60L24 54L30 0Z',shade(hc,1));
  if(c.hair==='girl')blob(g,'M-31 -4C-36 20-34 38-28 46Q-12 50 4 44L25 40L30 0Z',hc);
  if(c.hair==='bob'||c.hair==='lob')blob(g,'M-31 -6C-39 14-37 26-29 32C-12 36 14 34 26 26L28 -4Z',hc);
  if(c.hair==='wavy')blob(g,'M-31 -6C-42 8-32 18-40 30C-34 42-20 36-12 42C4 38 18 40 30 28C24 18 32 10 28 -4Z',hc);
  if(c.hair==='braid')for(const s of[-1,1])for(let i=0;i<5;i++){dot(g,s*(27+i*.8),6+i*10,8-i*.5,INK);dot(g,s*(27+i*.8),6+i*10,5.8-i*.5,i===4?'#ffd23f':hc)}
  if(c.curl)for(const[lw,co]of[[7,INK],[3.4,hc]])for(const s of[-1,1]){g.beginPath();g.moveTo(s*25,-8);g.bezierCurveTo(s*36,4,s*22,12,s*30,20);g.bezierCurveTo(s*36,26,s*27,31,s*31,37);g.lineWidth=lw;g.strokeStyle=co;g.stroke()}
  if(c.hair==='bun'||c.hair==='wisp'){dot(g,-24,-30,13,INK);dot(g,-24,-30,10,hc);if(c.clip){dot(g,-18,-40,8,INK);dot(g,-18,-40,5.5,c.clip===1?'#7cc8ea':c.clip)}}
  if(c.bow){g.save();g.translate(-27,-24);g.rotate(-50*D);
    for(const s of[-1,1]){g.save();g.scale(s,1);blob(g,'M2 4L15 27L22 21L27 24L10 0Z',c.bow===1?'#eef1fa':shade(c.bow,.85),1.7);blob(g,'M0 0C8 -14 20 -21 31 -19Q35 -14 32 -9Q37 -4 33 2Q36 8 29 11C20 13 8 8 0 0Z',c.bow===1?'#fff':c.bow,1.9);for(const[x,y]of[[24,-13],[27,-4],[24,5]])line(g,[[6,y*.25],[x,y]],1.5,'#c9d0e6');g.restore()}
    blob(g,'M-5 -5Q0 -8 5 -5Q7 0 5 5Q0 8 -5 5Q-7 0 -5 -5Z','#fff',1.9);g.restore()}
  g.restore();
  if(!o.noarm)arm(true);
  if(c.quiver){const q=[-w*1.02,-16],u=[-w*1.02-9,-T-3];for(const[x,y]of[[-7,-9],[1,-13],[8,-8]]){line(g,[u,[u[0]+x,u[1]+y]],3,'#fff2b8');prop(g,'star',u[0]+x,u[1]+y,0,.42)}line(g,[q,u],20,INK);line(g,[q,u],14,'#8a5a36');line(g,[on(q,u,.8),u],14,'#e9b84f')}
  g.restore();
  drawLeg(LB,true);drawLeg(LF,false);
  if(c.bot==='gown'||c.bot==='aodai'){const gc=c.gc||c.bc,yb=Math.max(22,hy-9-(c.hem||0)),sq=1+Math.max(0,60-yb)/90,ft=[LF[2],LB[2],LF[1],LB[1]],
      fr=ft.reduce((a,p)=>p[0]>a[0]?p:a),bk=ft.reduce((a,p)=>p[0]<a[0]?p:a),W0=w*1.75*sq*(c.flare||1),up=q=>q[1]<yb-16&&Math.abs(q[0])>W0-8,xf=Math.max(W0,fr[0]+6),xb=Math.min(-W0,bk[0]-8),
      yf=up(fr)?fr[1]+9:yb,yk=up(bk)?bk[1]+7:yb,cf=up(fr)?`Q${fr[0]*.55} ${fr[1]-w*.95} ${xf-6} ${fr[1]-9}L${xf-4} ${yf}Q${W0*.75} ${lerp(yf,yb,.55)} ${W0*.62} ${yb}`:`C${w*1.05} 6 ${xf-3} ${yb*.45} ${xf} ${yb}`,
      cb=up(bk)?`L${-W0*.6} ${yb}Q${-W0*.75} ${lerp(yk,yb,.5)} ${xb+4} ${yk}L${xb+6} ${yk-15}Q${bk[0]*.5} ${bk[1]*.25-6} ${-w*.8} -13`:`L${xb} ${yb}C${xb+3} ${yb*.45} ${-w*1.05} 6 ${-w*.8} -13`;
    const sk=blob(g,`M${-w*.8} -13L${w*.8} -13${cf}Q0 ${yb+8} ${up(bk)?-W0*.6:xb} ${yb}${cb}Z`,gc);
    g.save();g.clip(sk);const A=Math.max(xf,-xb);
    if(c.silk)for(let i=0;i<7;i++){const u=i/6*2-1;g.beginPath();g.moveTo(u*w*.6,-16);g.quadraticCurveTo(u*w*.7,yb*.4,u*W0*.95,yb+8);g.lineWidth=i%2?5:2.4;g.strokeStyle=shade(gc,i%2?1.22:.76);g.stroke()}
    else for(let r=2;r>=0;r--){const n=4+r,y=yb*(.38+r*.27);for(let i=0;i<=n;i++){const x=lerp(-W0*(.55+r*.24),W0*(.55+r*.24),i/n);g.beginPath();g.moveTo(x*.35,-16);g.quadraticCurveTo(x-13-r*2,y*.55,x,y+9);g.quadraticCurveTo(x+13+r*2,y*.55,x*.35,-16);g.fillStyle=['#fff1f1','#fbd3de','#f7bfd0'][r];g.fill();g.lineWidth=1.3;g.strokeStyle='#e2a64a';g.stroke()}}
    g.beginPath();g.moveTo(-A,yb-2);g.quadraticCurveTo(0,yb+5,A,yb-2);g.lineWidth=c.pat==='denim'?1.3:5;g.strokeStyle=c.pat==='denim'?'#dfe6ff':'#e9b84f';g.stroke();
    if(c.bot==='aodai')for(const[x,y]of[[-12,.3],[9,.45],[-7,.68],[13,.78],[-19,.86]])mai(g,x,yb*y,1.1);
    else if(c.pat==='denim'){for(const x of[1,8])line(g,[[x,-16],[x*1.4,yb]],1,'#dfe6ff');for(const y of[.18,.5,.82])dot(g,5,yb*y,2.3,'#ffd45e')}
    else for(let i=0;i<9;i++)dot(g,(i*41%70)-35,yb*(.25+(i*29%65)/100),1.3,'#fff');
    g.fillStyle='#2b163018';g.fillRect(-160,-20,160-w*.7,150);g.restore()}
  if(c.bot==='tutu'){g.save();g.rotate(rot*.5);for(const[y,a,b,co]of[[13,2.3,14,shade(c.bc,.86)],[7,2.6,13,c.bc],[0,2.4,11,'#fff3f8']]){const W=w*a,n=9;let d=`M${-w*.75} -9Q${-W*.8} ${y-10} ${-W} ${y}`;for(let i=0;i<n;i++){const x=-W+(i+.5)*2*W/n,u=(i+1)/n*2-1;d+=`Q${x} ${y+b*(1.5-Math.abs(x/W)*.7)} ${u*W} ${y+(1-u*u)*b*.55}`}blob(g,d+`Q${W*.8} ${y-10} ${w*.75} -9Z`,co,2.2)}for(let i=0;i<7;i++)dot(g,(i-3)*w*.55,3+(i*5%7),1.7,i%2?'#ffd23f':'#7fe9ff');g.restore()}
  // thân
  g.save();g.rotate(rot);
  const dress=c.bot==='dress',hw=dress?w*1.35:w*.92,by=dress?26:5;
  const body=blob(g,c.belly?`M${-w*.8} ${sy+4}Q${-w*.8} ${-T} ${-w*.5} ${-T-1}L${w*.5} ${-T-1}Q${w*.86} ${-T} ${w*.9} ${sy+6}C${w*1.75} -28 ${w*1.6} 6 ${w*.8} 8Q0 12 ${-w*.8} 7C${-w*1.3} 2 ${-w*1.2} -24 ${-w*.8} ${sy+4}Z`:`M${-w} ${sy+4}Q${-w} ${-T}${-w*.55} ${-T-1}L${w*.55} ${-T-1}Q${w} ${-T} ${w} ${sy+4}L${w*.9} -14L${hw} ${by}Q0 ${by+6} ${-hw} ${by}L${-w*.9} -14Z`,c.top);
  g.save();g.clip(body);PAT[c.pat]&&PAT[c.pat](g,w,T,c);
  if(c.num){g.font='800 19px "Be Vietnam Pro",sans-serif';g.textAlign='center';g.fillStyle=c.nc;g.save();if(o.face<0)g.scale(-1,1);g.fillText(c.num,o.face<0?-4:4,-20);g.restore()}
  if(c.polo){line(g,[[-8,-T-2],[4,-T+9],[14,-T-2]],7,shade(c.polo,.85));line(g,[[4,-T+8],[4,-T+20]],2,shade(c.polo,.6))}
  if(c.vneck){g.fillStyle=skin;g.beginPath();g.moveTo(-7,-T-3);g.lineTo(5,-T+13);g.lineTo(15,-T-3);g.fill();line(g,[[-7,-T-3],[5,-T+13],[15,-T-3]],3,shade(c.top,.8))}
  if(c.strap)line(g,[[-w,-T],[w,0]],c.strapW||5,c.strap);
  if(c.lanyard){line(g,[[-7,-T],[5,-22],[13,-T]],3.5,'#e0242f');g.fillStyle='#fff';g.fillRect(-1,-23,12,14)}
  g.fillStyle='#2b163026';g.fillRect(-60,-T-5,60-w*.45,T+40);
  g.restore();
  if(c.armor)armChest(g,c,w,T,c.armor);
  if(c.mand){line(g,[[-9,-T+1],[4,-T+4],[17,-T+1]],11,INK);line(g,[[-9,-T+1],[4,-T+4],[17,-T+1]],6.5,c.top);line(g,[[-9,-T-1],[4,-T+2],[17,-T-1]],1.6,'#ffd45e')}
  // đầu
  g.translate(HX,HY);g.rotate(-rot*.45);g.scale(kid,kid);headAt(g,c,o,skin,hc);if(c.armor?.hn)armHorn(g,c.armor);g.scale(1/kid,1/kid);g.rotate(rot*.45);g.translate(-HX,-HY);
  let hand;if(!o.noarm)hand=arm(false);if(o.sign>0){g.save();g.translate(HX,HY);g.rotate(-rot*.45);g.scale(kid,kid);signHands(g,skin,o.sign);g.restore()}
  if(c.bag&&!o.nobag){const s=[-w*.2,-6];line(g,[[w*.2,-T+6],s],4,'#a98a5c');g.save();g.translate(-w*.5,2);prop(g,'bag',0,0,0,.55);g.restore()}
  g.restore();g.restore();
}
// Kangaroo: q là thế đứng do roo() trong fx.js tính, góc đo từ phương thẳng đứng xuống, dương là về phía trước
function drawRoo(g,c,q){const fur='#c98a4e',dk='#a56a36',cr='#f5dfbd',U=40,S=46,leg=([a,b,f])=>{const k=pt([0,0],a,U),n=pt(k,a+b,S);return[k,n,pt(n,f,40)]},LA=leg(q.A),LB=leg(q.B),hy=Math.max(LA[1][1],LB[1][1],LA[2][1],LB[2][1])+7;
  g.save();g.scale(.92,.92);if(q.r){g.translate(0,-95);g.rotate(q.r*D);g.translate(0,95)}g.translate(-4,-hy);g.lineCap=g.lineJoin='round';
  // đuôi
  const T=[];for(let i=0;i<=8;i++){const u=i/8;T.push([-14-u*84,2+(q.air?Math.sin(u*2.6)*34:u*u*0+Math.sin(u*Math.PI/2)*(hy-10))+(u>.8?(u-.8)*-30:0)])}
  for(let i=1;i<9;i++)line(g,[T[i-1],T[i]],36-i*2.6,INK);for(let i=1;i<9;i++)line(g,[T[i-1],T[i]],29-i*2.6,dk);
  const L=([k,n,f],co)=>{line(g,[n,f],20,INK);line(g,[k,n],19,INK);line(g,[[0,0],k],40,INK);line(g,[n,f],13.5,co);line(g,[k,n],12.5,co);line(g,[[0,0],k],33,co)};L(LB,dk);
  g.save();g.rotate(q.l*D);
  const ear=(a,co)=>{g.save();g.translate(13,-134);g.rotate(a*D);blob(g,'M-7 4C-12 -20 -6 -38 0 -42C7 -38 11 -20 7 4Z',co,2.6);blob(g,'M-3 0C-6 -16 -3 -28 0 -32C4 -28 6 -16 3 0Z','#f0a99a',0);g.restore()};
  const arm=(x,y,co)=>{line(g,[[10,-66],[20,-52],[x,y]],15,INK);line(g,[[10,-66],[20,-52],[x,y]],9,co);dot(g,x+4,y,13,INK);dot(g,x+4,y,10,'#e8344a');dot(g,x+7,y-4,3,'#ffffff99')};
  arm(44+q.arm*5,-62-q.arm*4,dk);
  const b=blob(g,'M-26 8C-42 -26 -24 -76 0 -88C20 -92 28 -70 24 -48C36 -18 28 16 0 18C-16 19 -24 16 -26 8Z',fur);
  g.save();g.clip(b);dot(g,18,-22,20,cr,34);
  // áo len của võ sĩ vẫn mặc trên mình
  g.fillStyle=c.top;g.fillRect(-60,-100,120,58);g.fillStyle=shade(c.top,.8);for(let x=-36;x<36;x+=7)for(let y=-86;y<-46;y+=5)g.fillRect(x,y,2.6,2.2);g.fillRect(-60,-46,120,5);g.restore();
  line(g,[[4,-72],[12,-112]],33,INK);line(g,[[4,-74],[12,-112]],26,fur);line(g,[[-12,-80],[6,-74],[22,-82]],11,INK);line(g,[[-12,-80],[6,-74],[22,-82]],6.5,shade(c.polo||c.top,1.06));
  ear(-24+q.ear,dk);
  g.save();g.translate(14,-122);const hd=blob(g,'M-18 -4C-18 -26 6 -32 20 -21C34 -14 52 -8 50 4C48 14 24 17 9 16C-8 16 -18 8 -18 -4Z',fur);g.save();g.clip(hd);dot(g,34,11,24,cr,12);dot(g,4,9,5,'#f0705a55',4);g.restore();
  dot(g,48,-2,5.6,INK,4.8);dot(g,14,-8,6.6,INK,7.4);dot(g,14.6,-8,5.2,'#fff',6);dot(g,16.6,-7.6,3.2,'#1a0f14',3.8);dot(g,17.8,-9.4,1.2,'#fff');line(g,[[4,-19],[22,-14]],4,INK);g.beginPath();g.moveTo(44,8);g.quadraticCurveTo(32,13,22,8);g.lineWidth=2.6;g.strokeStyle=INK;g.stroke();
  line(g,[[-10,-23],[0,-29],[10,-26]],8,c.hc||'#241d24');g.restore();
  ear(4+q.ear,fur);arm(40-q.arm*5,-50+q.arm*4,fur);g.restore();L(LA,fur);g.restore()}
// Cú: cùng bộ tư thế với người, tay là cánh, chân có vuốt
function drawOwl(g,c,ps,o){
  const w=c.w,T=48,xa=ps.xa||1,xl=ps.xl||1,rot=ps.l*D,br=c.top,dk=shade(br,.72),cr='#f6e3c1',or='#f5a52a',F=o.f||'calm',flap=o.flap||0;
  const leg=(x,a,m)=>{const h=[x,-2],k=pt(h,a[0],25*m);return[h,k,pt(k,a[0]+a[1],28*m)]};
  const LF=leg(w*.36,ps.lF,xl),LB=leg(-w*.36,ps.lB,1),hy=Math.max(LF[2][1],LB[2][1])+7;
  g.save();g.lineCap=g.lineJoin='round';g.translate(0,-hy);
  for(const[p,f]of[[LB,.82],[LF,1]]){const[h,k,a]=p,q=on(h,k,.8),col=shade(or,f);
    const toes=[[13,5],[8,-3],[-7,4]].map(([x,y])=>[a,[a[0]+x,a[1]+y]]);
    line(g,p,12,INK);for(const t of toes)line(g,t,11,INK);line(g,p,6.5,col);for(const t of toes)line(g,t,5.5,col);
    line(g,[h,q],24,INK);line(g,[h,q],18,shade(br,f*.92))}
  const wing=back=>{const A0=back?ps.aB:ps.aF,a=F==='win'?[back?232:128,A0[1]]:A0,d=flap*(back?-1:1),s=[back?-w*.72:w*.62,-T+10],e=pt(s,a[0]+d,29*xa),h=pt(e,a[0]+a[1]*.8+d,31*xa),f=back?.76:.92,ang=a[0]+a[1]*.8+d;
    const fe=[];for(let i=0;i<5;i++)fe.push([on(e,h,.1+i*.225),(back&&a[0]<0||a[0]>180?ang+52-i*13:ang-52+i*13),27-i*2.4]);
    for(const[b,q,l]of fe)line(g,[b,pt(b,q,l)],15,INK);line(g,[s,e,h],21,INK);
    fe.forEach(([b,q,l],i)=>line(g,[b,pt(b,q,l)],9.5,i%2?shade(br,f*.72):cr));line(g,[s,e,h],15,shade(br,f));
    line(g,[on(s,e,.4),on(s,e,.75)],3,shade(br,f*1.25))};
  g.save();g.rotate(rot);
  if(c.cape)capeBack(g,c,w,T);if(c.bk)backW(g,c,w,T);
  // đuôi rồi cánh sau
  for(const a of[-62,-46,-30]){line(g,[[-w*.5,-8],pt([-w*.5,-8],a,25)],14,INK);line(g,[[-w*.5,-8],pt([-w*.5,-8],a,25)],8.5,a===-46?cr:dk)}
  wing(true);
  const bw=w*1.12,b=blob(g,`M0 ${-T-8}C${bw*1.05} ${-T-6} ${bw*1.2} 8 0 10C${-bw*1.2} 8 ${-bw*1.05} ${-T-6} 0 ${-T-8}Z`,br);
  g.save();g.clip(b);dot(g,5,-16,w*.82,cr,31);
  for(let r=0;r<4;r++)for(let i=-2;i<3;i++){g.beginPath();g.arc(5+i*9+(r%2)*4.5,-36+r*10,4,.35,2.8);g.lineWidth=2.4;g.strokeStyle='#c08a55';g.stroke()}
  g.fillStyle='#2b163024';g.fillRect(-60,-T-10,60-w*.5,T+40);g.restore();
  if(c.armor)armChest(g,c,w,T,c.armor);
  // khăn đỏ
  line(g,[[-15,-T+3],[-27,-T+13+flap*.15]],14,INK);line(g,[[-15,-T+3],[-27,-T+13+flap*.15]],8.5,c.scarf?shade(c.scarf,.86):'#c81f35');
  line(g,[[-15,-T+1],[4,-T+6],[21,-T+1]],14,INK);line(g,[[-15,-T+1],[4,-T+6],[21,-T+1]],8.5,c.scarf||'#e8344a');
  // đầu
  g.translate(3,-T-30);g.rotate(-rot*.45);g.scale(1.14,1.14);
  const hd=blob(g,'M-24 -20L-31 -43Q-17 -37 -9 -31Q0 -33 9 -31Q17 -37 31 -43L24 -20C38 -4 32 26 0 27C-32 26 -38 -4 -24 -20Z',br);
  g.save();g.clip(hd);line(g,[[-27,-36],[-17,-26]],6,dk);line(g,[[27,-36],[17,-26]],6,dk);
  for(const[x,y]of[[-5,-27],[4,-25],[12,-28],[0,-20]])dot(g,x,y,1.7,cr,3);
  dot(g,-10,1,15.5,cr,17);dot(g,14,1,15.5,cr,17);g.fillStyle='#2b163022';g.fillRect(-40,-45,17,80);g.restore();
  for(const s of[-1,1]){const x=2+s*11.5,y=-1;
    if(F==='ko'){line(g,[[x-6,y-6],[x+6,y+6]],3.4,INK);line(g,[[x+6,y-6],[x-6,y+6]],3.4,INK);continue}
    if(F==='hurt'){line(g,[[x+s*6,y-6],[x-s*5,y],[x+s*6,y+6]],3.4,INK);continue}
    if(F==='win'){g.beginPath();g.arc(x,y+4,8,3.5,5.9);g.lineWidth=3.6;g.strokeStyle=INK;g.stroke();continue}
    dot(g,x,y,11,INK);dot(g,x,y,8.8,'#ffc52e');dot(g,x+1.4,y+.6,5.2,'#1a0f14');dot(g,x+3.4,y-2,1.9,'#fff');
    if(F==='angry'||F==='spit')line(g,[[x-s*9,y-6],[x+s*11,y-14]],7,dk)}
  if(F==='hurt'||F==='ko')blob(g,'M-3 12L8 12L3 22Z','#8a2f38',2);
  blob(g,'M-4 6Q2.5 1 9 6Q8 13 2.5 18Q-3 13 -4 6Z',or,2);
  g.scale(1/1.14,1/1.14);g.rotate(rot*.45);g.translate(-3,T+30);
  wing(false);g.restore();g.restore();
}
// Khuôn mặt: w nửa bề ngang, j độ đầy của má/hàm, c vị trí cằm, cw bề ngang cằm, eo độ mở mắt, bt độ dày mày, ba độ xếch mày, nw cánh mũi, m kiểu miệng, mw bề rộng miệng
const FACE={
nhockhoan:{sk:'#f0be9c',w:27.5,j:26.5,c:31.5,cw:10,eo:4.4,bt:3.4,ba:.7,nw:5,m:'flat',mw:6.5,lip:'#d5736c',ears:1},
kenji:{sk:'#f0c39b',w:25,j:22,c:32,cw:7.5,eo:3.6,bt:2.6,ba:1.6,nw:4.4,m:'soft',mw:7,ears:1},
amara:{sk:'#8a5636',w:25,j:23,c:33,cw:8,eo:4.4,bt:2.6,ba:3,nw:5.8,m:'teeth',mw:9.5,lip:'#8f3f46'},
lucia:{sk:'#d79a6c',w:26,j:24.5,c:32.5,cw:8.5,eo:4.2,bt:2.6,ba:2.8,nw:4.8,m:'teeth',mw:9,lip:'#c8413f'},
erik:{sk:'#f6d0b4',w:27,j:27,c:36,cw:12.5,eo:3.6,bt:3.4,ba:1,nw:5,m:'soft',mw:9},
priya:{sk:'#b87c50',w:25,j:22.5,c:32.5,cw:7.5,eo:4.8,bt:2.8,ba:2.2,nw:4.8,m:'soft',mw:8.5,lip:'#a8434d'},
omar:{sk:'#c68d5f',w:29,j:29,c:34.5,cw:13.5,eo:3.6,bt:3.8,ba:1.6,nw:6.2,m:'teeth',mw:9},
rosa:{sk:'#f1c6a4',w:27,j:26.5,c:32,cw:10.5,eo:3,bt:1.8,ba:1.8,nw:5,m:'teeth',mw:9,lip:'#c4525e',fold:1},
mateo:{sk:'#a96d43',w:26,j:25,c:34,cw:10,eo:3.8,bt:3.4,ba:2.2,nw:5.6,m:'teeth',mw:10,ears:1},
aroha:{sk:'#b57a4e',w:28.5,j:28,c:33.5,cw:12,eo:3.8,bt:2.8,ba:2.2,nw:6,m:'teeth',mw:9.5,lip:'#a34a48'},
jisoo:{sk:'#f8d6bd',w:24.5,j:22,c:31.5,cw:6.5,eo:4.2,bt:2,ba:.8,nw:3.8,m:'smirk',mw:7,lip:'#dd5a78'},
henry:{sk:'#f3cbb2',w:25,j:23.5,c:36,cw:9.5,eo:3,bt:3.2,ba:1.4,nw:5.4,m:'soft',mw:8.5,fold:1},
nia:{sk:'#754628',w:25,j:23,c:31.5,cw:8,eo:4.6,bt:2.4,ba:2,nw:5.4,m:'teeth',mw:9,lip:'#7f3a40'},
goc:{sk:'#e6a981',w:26,j:25.5,c:35,cw:10.5,eo:3.3,bt:3.2,ba:2.6,nw:5.2,m:'soft',mw:9,lip:'#c4776c',ears:1},
cungthu:{sk:'#eeba92',w:25.5,j:23.5,c:33,cw:8.5,eo:4.3,bt:3,ba:1.8,nw:4.6,m:'smirk',mw:7.5,lip:'#c9766c'},
balixi:{sk:'#edbe9b',w:25.5,j:24.5,c:33,cw:9.5,eo:3,bt:2,ba:1.6,nw:4.6,m:'smile',mw:8.6,lip:'#c0505a',fold:1},
baothuc:{sk:'#efbb95',w:25.5,j:24.3,c:33.5,cw:9,eo:4,bt:2.5,ba:2.4,nw:4.7,m:'smile',mw:8.8,lip:'#cb5f6b'},
nhocroo:{sk:'#e3ab82',w:26,j:26,c:31,cw:11.5,eo:3.3,bt:3,ba:1.7,nw:5.4,m:'teeth',mw:10.2,lip:'#c26f64',ears:1},
timthep:{sk:'#f2c19a',w:28.5,j:28,c:33,cw:13,eo:2.6,bt:3,ba:2.5,nw:5.6,m:'teeth',mw:10},
daydo:{sk:'#f4c5a2',w:25.5,j:22.5,c:32,cw:7.5,eo:4.6,bt:2,ba:2,nw:4,m:'teeth',mw:7.6,lip:'#d4506a'},
vayhoa:{sk:'#f5c9a6',w:26,j:24,c:29,cw:7,eo:5,bt:1.8,ba:.5,nw:3.6,m:'soft',mw:6,lip:'#d9706a'},
bongtrang:{sk:'#ecb58f',w:30,j:30,c:34,cw:15,eo:2.3,bt:3.2,ba:2,nw:6,m:'flat',mw:7.5,lip:'#cf8272'},
aovang:{sk:'#eeb587',w:27,j:24.5,c:33,cw:8.5,eo:2.8,bt:2.8,ba:2.6,nw:5,m:'teeth',mw:9.5,ears:1},
keongot:{sk:'#f3c6a2',w:25,j:23.5,c:33,cw:9,eo:4.3,bt:1.7,ba:2.6,nw:5,m:'teeth',mw:8.5,lip:'#bf5a50'},
somila:{sk:'#eeb48a',w:26,j:26,c:36,cw:11,eo:2.7,bt:3.4,ba:4,nw:5.4,m:'teeth',mw:9.5,fold:1},
so10:{sk:'#e3a67a',w:25.5,j:23,c:31,cw:8,eo:3.8,bt:2.4,ba:1,nw:4.6,m:'soft',mw:6.5,ears:1},
ngoncai:{sk:'#eab088',w:26,j:26,c:34,cw:11.5,eo:2.6,bt:4,ba:.4,nw:5.2,m:'soft',mw:8.5,lip:'#cc7468',ears:1},
khankem:{sk:'#efbb93',w:25,j:22.5,c:31.5,cw:7,eo:1.6,bt:2,ba:1.4,nw:4.4,m:'teeth',mw:8,lip:'#c9605a'},
khoacman:{sk:'#f3c3a2',w:27.5,j:27,c:33,cw:10.5,eo:3.6,bt:2.6,ba:2.8,nw:4.8,m:'smile',mw:9,lip:'#d06c6b'},
polonau:{sk:'#e6ac82',w:28.5,j:28,c:35,cw:12,eo:2.6,bt:2.6,ba:.6,nw:6,m:'soft',mw:9,lip:'#bd766a',fold:1},
aodo:{sk:'#efbf98',w:31,j:32,c:35.5,cw:17,eo:3.4,bt:3.2,ba:1.4,nw:5.8,m:'teeth',mw:10.5},
nhocsong:{sk:'#efbd98',w:25,j:22.5,c:30.5,cw:7.5,eo:3.8,bt:2,ba:.5,nw:4.2,m:'flat',mw:6},
kinhram:{sk:'#dfa47a',w:25,j:23.5,c:36.5,cw:9.5,eo:2.9,bt:3.4,ba:1.6,nw:5.4,m:'soft',mw:8.5,lip:'#b9695f',ears:1},
sominang:{sk:'#f3c4a3',w:25,j:22.5,c:32,cw:7,eo:3.8,bt:2.2,ba:2,nw:4.4,m:'teeth',mw:9,lip:'#d4474a'},
hoahong:{sk:'#f0c09b',w:25.5,j:24.5,c:33,cw:8.5,eo:4.3,bt:2.2,ba:1.7,nw:4.2,m:'smile',mw:8.6,lip:'#cf5f63'},
mayman:{sk:'#f0b795',w:25,j:23.5,c:33,cw:9,eo:3.4,bt:2.2,ba:3.4,nw:4.8,m:'smirk',mw:8,lip:'#c9544f'},
kinhcuoi:{sk:'#e9b08a',w:26,j:24,c:33,cw:9.5,eo:3.4,bt:3.8,ba:2.6,nw:5.2,m:'smirk',mw:8,ears:1}
};
FACE.vosiset=FACE.goc;
// Đầu chiếm nửa công vẽ mà chỉ đổi theo nét mặt: trong trận thì vẽ một lần ra ảnh rồi dán lại
const HEADS=new WeakMap(),HB=[-62,-72,124,124];let headQ=0;
// hai bàn tay dựng đứng, đầu ngón chụm vào nhau ở sống mũi, mắt vẫn lộ ra hai bên; q từ 0 tới 1 là độ khép
function signHands(g,sk,q){const ln=shade(sk,.72);g.save();g.translate(4,lerp(20,0,q));g.globalAlpha=Math.min(1,q*2);g.lineCap=g.lineJoin='round';
  for(const s of[-1,1]){const o=s*lerp(14,0,q),P=[[[s*19+o,44],[s*11+o,24],[s*2.9+o,3]],[[s*13+o,44],[s*6.5+o,27],[s*2.3+o,8]]];
    line(g,[[s*19+o,47],[s*13+o,34]],21,INK);for(const p of P)line(g,p,8.6,INK);line(g,[[s*19+o,47],[s*13+o,34]],16,sk);for(const p of P){line(g,p,4.8,sk)}
    line(g,[[s*15+o,38],[s*8.6+o,24],[s*3+o,9]],1.1,ln);for(let i=0;i<3;i++){dot(g,s*(8+i*4.2)+o,38+i*4,4.6,INK);dot(g,s*(8+i*4.2)+o,38+i*4,3.1,shade(sk,.94))}}
  g.restore()}
function headAt(g,c,o,skin,hc){if(typeof ctx==='undefined'||g!==ctx||window.View)return head(g,c,o,skin,hc);
  const m=g.getTransform(),s=Math.hypot(m.a,m.b);if(s>headQ&&headQ<4||s<headQ*.55)headQ=Math.min(4,s*1.25);
  let H=HEADS.get(c);if(!H||H.q!==headQ)HEADS.set(c,H={q:headQ});const F=o.f||'calm';let k=H[F];
  if(!k){k=H[F]=document.createElement('canvas');k.width=Math.ceil(HB[2]*headQ);k.height=Math.ceil(HB[3]*headQ);const q=k.getContext('2d');q.scale(headQ,headQ);q.translate(-HB[0],-HB[1]);q.lineCap=q.lineJoin='round';head(q,c,o,skin,hc)}
  g.drawImage(k,...HB)}
function head(g,c,o,skin,hc){
  const F=o.f||'calm',q=FACE[c.id],w=q.w,X=2.5,k=w/27;
  const dk=shade(q.sk,.82),mid=shade(q.sk,.9);
  // tai
  for(const s of[-1,1]){const x=s*(w+(q.ears?2.5:.5))+(s>0?-1:0);dot(g,x,3,6.6,INK,9);dot(g,x,3,4.3,mid,6.7)}
  const fp=blob(g,`M${-w} -6C${-w} -40 ${w} -40 ${w} -6C${w} 8 ${q.j} 19 ${q.cw} ${q.c-3}Q0 ${q.c+3} ${-q.cw} ${q.c-3}C${-q.j} 19 ${-w} 8 ${-w} -6Z`,q.sk,2.8);
  g.save();g.clip(fp);g.fillStyle=dk+'';g.globalAlpha=.55;g.beginPath();g.moveTo(-40,-40);g.lineTo(-w+5,-10);g.quadraticCurveTo(-w+4,20,2,q.c+6);g.lineTo(-40,40);g.fill();g.globalAlpha=1;
  dot(g,X-15*k,13,6.5,'#f0705a38',4.4);dot(g,X+15*k,13,6.5,'#f0705a38',4.4);g.restore();
  if(c.ear)for(const s of[-1,1]){dot(g,s*w,13,3,INK);dot(g,s*w,13,1.8,'#ffd97a')}
  g.lineCap=g.lineJoin='round';
  const ex=11.4*k,ey=1,bc=c.brow||c.hc||'#2a2026',ln=shade(q.sk,.62);
  // lông mày
  const ang=F==='angry'||F==='spit'?3.2:F==='win'?-1.6:F==='hurt'||F==='ko'?-3:0;
  for(const s of[-1,1]){const x=X+s*ex;g.beginPath();g.moveTo(x-s*6.4,ey-9+ang*.8);g.quadraticCurveTo(x+s*1,ey-10.6-q.ba-ang*.3,x+s*7.6,ey-8.6-q.ba*.25-ang*.2);g.lineWidth=q.bt;g.strokeStyle=bc;g.stroke()}
  // mắt
  if(!c.shades)for(const s of[-1,1]){
    const x=X+s*ex,ew=6.3;
    if(F==='ko'){line(g,[[x-4,ey-3.5],[x+4,ey+4]],2.8,INK);line(g,[[x+4,ey-3.5],[x-4,ey+4]],2.8,INK);continue}
    if(F==='hurt'){line(g,[[x+s*4.5,ey-3.5],[x-s*4,ey+.5],[x+s*4.5,ey+4]],2.8,INK);continue}
    const op=F==='win'?0:F==='angry'||F==='spit'?Math.max(2.4,q.eo*.85):q.eo;
    if(op<2){g.beginPath();g.moveTo(x-ew,ey+2);g.quadraticCurveTo(x,ey-4.4,x+ew,ey+2);g.lineWidth=2.6;g.strokeStyle=INK;g.stroke()}
    else{const p=new Path2D(`M${x-ew} ${ey+1}Q${x} ${ey-op*1.75} ${x+ew} ${ey+.2}Q${x} ${ey+op*1.45} ${x-ew} ${ey+1}Z`);
      g.fillStyle='#fffdf8';g.fill(p);g.save();g.clip(p);dot(g,x+1,ey+.1,3.7,c.ic||'#3a221c',4.1);dot(g,x+1,ey,2,'#120a0e');dot(g,x+2.3,ey-1.4,1.2,'#fff');g.restore();
      g.beginPath();g.moveTo(x-ew-.4,ey+1.2);g.quadraticCurveTo(x,ey-op*1.85,x+ew+.4,ey+.2);g.lineWidth=2.3;g.strokeStyle=INK;g.stroke();
      g.beginPath();g.moveTo(x-ew+1.5,ey+1.6);g.quadraticCurveTo(x,ey+op*1.5,x+ew-1.5,ey+1.4);g.lineWidth=1;g.strokeStyle=ln;g.stroke()}
    if(c.lash)line(g,[[x+s*ew,ey],[x+s*(ew+2.8),ey-2.2]],1.8,INK);
    if(c.lines){line(g,[[x+s*8.6,ey+1],[x+s*11,ey]],1.2,ln);line(g,[[x+s*8.6,ey+3],[x+s*11,ey+4]],1.2,ln);g.beginPath();g.arc(x,ey+3,6,.5,2.4);g.lineWidth=1.1;g.strokeStyle=ln;g.stroke()}
  }
  // kính
  if(c.shades){for(const s of[-1,1]){const x=X+s*ex;blob(g,`M${x-9.5} ${ey-6.5}L${x+9.5} ${ey-6.5}L${x+8} ${ey+5}Q${x} ${ey+9} ${x-8} ${ey+5}Z`,'#1a1620',1);line(g,[[x-5,ey-2.5],[x-1,ey-2.5]],2.2,'#ffffff88')}line(g,[[X-4,ey-4],[X+4,ey-4]],3,'#1a1620');line(g,[[X-ex-9,ey-4],[-w-1,ey]],2.6,'#1a1620');line(g,[[X+ex+9,ey-4],[w,ey]],2.6,'#1a1620')}
  if(c.glass){const G={round:['#c98f86',2],gold:['#b98a3c',1.7],rim:['#7c8492',1.7],dark:['#2a2430',2.6],sport:['#17151b',3]}[c.gs];for(const s of[-1,1]){const x=X+s*ex;g.beginPath();if(c.gs==='round')g.ellipse(x,ey+1.5,9.6,9.4,0,0,7);else g.roundRect(x-9.6,ey-6,19.2,c.gs==='gold'?15.5:13,c.gs==='gold'?7:4);g.fillStyle='#ffffff30';g.fill();g.lineWidth=G[1];g.strokeStyle=G[0];g.stroke();line(g,[[x-5,ey-2],[x-2,ey-4]],1.4,'#ffffffcc');line(g,[[x+s*9.6,ey-1],[s*w,ey]],G[1],G[0]);if(c.gs==='sport')line(g,[[s*(w-.5),ey],[s*(w+4),ey+1.5]],2.6,'#fff')}line(g,[[X-2,ey],[X+2,ey]],G[1],G[0])}
  // mũi
  const nx=X+1,ny=12;line(g,[[nx+1.6,4],[nx+2.2,8.5]],1.4,dk);
  g.beginPath();g.arc(nx-q.nw+1,ny-.4,2.3,1.2,4.2);g.moveTo(nx+q.nw+.9,ny-1.9);g.arc(nx+q.nw-1,ny-.4,2.3,-1,1.9);g.moveTo(nx-2.6,ny+1.6);g.quadraticCurveTo(nx,ny+3.2,nx+2.6,ny+1.6);g.lineWidth=1.7;g.strokeStyle=ln;g.stroke();
  if(q.fold||c.lines)for(const s of[-1,1]){g.beginPath();g.moveTo(X+s*8,13);g.quadraticCurveTo(X+s*13,17,X+s*12.5,22);g.lineWidth=1.3;g.strokeStyle=dk;g.stroke()}
  if(c.lines){line(g,[[X-8,-17],[X+8,-17]],1.2,dk);line(g,[[X-6,-20.5],[X+6,-20.5]],1.2,dk)}
  // râu
  if(c.beard){g.save();g.clip(fp);g.beginPath();g.moveTo(-40,4);g.lineTo(-w+4,6);g.quadraticCurveTo(-w+8,15,X-13,15.5);g.quadraticCurveTo(X,12.5,X+13,15.5);g.quadraticCurveTo(w-8,15,w-4,6);g.lineTo(40,4);g.lineTo(40,50);g.lineTo(-40,50);g.fillStyle=c.beard;g.fill();g.restore()}
  if(c.mous){g.beginPath();g.moveTo(X,14.5);g.quadraticCurveTo(X+8,13.5,X+12,19);g.quadraticCurveTo(X+5,18.5,X,17.5);g.quadraticCurveTo(X-5,18.5,X-12,19);g.quadraticCurveTo(X-8,13.5,X,14.5);g.fillStyle=c.mous;g.fill()}
  const my=20.5+(q.c-33)*.45;
  // ria mỏng và chòm râu nhỏ ở cằm
  if(c.goat){for(const s of[-1,1])for(let i=0;i<8;i++){const x=X+s*(1.5+i*1.25),y=my-4.2+i*i*.045;line(g,[[x,y],[x+s*1.1,y+1.9]],1,c.goat)}
    for(let i=-5;i<6;i++){const x=X+i*1.05,y=q.c-4.2-Math.abs(i)*.25;line(g,[[x,y],[x+i*.05,y+4.4-Math.abs(i)*.45]],1.2,c.goat)}}
  // miệng
  const lip=q.lip||'#b8655a',M=q.mw;let m=q.m;if(F==='win')m='teeth';if(F==='angry')m=c.soft?'flat':'grit';if(F==='hurt'||F==='ko')m='open';if(F==='spit')m='spit';
  g.beginPath();
  if(m==='teeth'){const p=new Path2D(`M${X-M} ${my-2}Q${X} ${my+1.4} ${X+M} ${my-2}Q${X+M*.6} ${my+7} ${X} ${my+7}Q${X-M*.6} ${my+7} ${X-M} ${my-2}Z`);g.fillStyle='#8a2f38';g.fill(p);g.save();g.clip(p);g.fillStyle='#fff';g.fillRect(X-14,my-4,28,7.4);g.restore();g.lineWidth=1.9;g.strokeStyle=c.lash?lip:shade(q.sk,.45);g.stroke(p)}
  if(c.tongue&&m==='teeth'){blob(g,`M${X-4.6} ${my+2.6}Q${X} ${my+1.4} ${X+4.6} ${my+2.6}L${X+4.4} ${my+8}Q${X} ${my+13} ${X-4.4} ${my+8}Z`,'#ee7f8a',1.6);line(g,[[X,my+4],[X,my+8.5]],1.1,'#c9566a')}
  if(m==='teeth');else if(m==='grit'){g.roundRect(X-6.5,my-2.5,13,6.5,2.5);g.fillStyle='#fff';g.fill();g.lineWidth=2;g.strokeStyle=INK;g.stroke();line(g,[[X-6,my+.8],[X+6,my+.8]],1,INK);line(g,[[X,my-2],[X,my+4]],1,INK)}
  else if(m==='spit'){g.ellipse(X+1,my+2.4,7.6,8.4,0,0,7);g.fillStyle='#7a222e';g.fill();g.save();g.clip();g.fillStyle='#fff';g.fillRect(X-9,my-7,20,4.6);dot(g,X+1,my+10,6,'#ee7f8a',4.6);g.restore();g.lineWidth=2.4;g.strokeStyle=INK;g.stroke()}
  else if(m==='open'){g.ellipse(X,my+2,4.6,5.4,0,0,7);g.fillStyle='#8a2f38';g.fill();g.lineWidth=2;g.strokeStyle=INK;g.stroke()}
  else{const up=m==='smile'?4.2:m==='flat'?.4:m==='smirk'?1.6:2.6,r=m==='smirk'?3.6:up;
    g.moveTo(X-M,my+.6-up*.6);g.quadraticCurveTo(X-M*.4,my-2.2,X,my-1);g.quadraticCurveTo(X+M*.4,my-2.2,X+M,my+.6-r*.6);g.quadraticCurveTo(X,my+6.6,X-M,my+.6-up*.6);g.fillStyle=lip;g.globalAlpha=.85;g.fill();g.globalAlpha=1;
    g.beginPath();g.moveTo(X-M-.6,my+.4-up*.6);g.quadraticCurveTo(X,my+up*1.1,X+M+.6,my+.4-r*.6);g.lineWidth=1.8;g.strokeStyle=m==='smile'?shade(lip,.55):shade(q.sk,.42);g.stroke()}
  // tóc
  g.save();g.scale(k,1);
  const H={
   crew:'M-28 0C-34 -30 -20 -43 0 -43C20 -43 34 -30 28 0L26 -8L24 -19C14 -24 6 -21 -2 -24C-10 -21 -18 -23 -23 -18L-25 -8Z',
   sweep:'M-28 2C-37 -24 -32 -40 -17 -45C-10 -53 10 -52 16 -46C30 -46 38 -28 28 2L26 -6L24 -15C24 -20 22 -23 19 -25C15 -17 10 -16 6 -17C9 -20 10 -22 10 -24C2 -18 -8 -19 -14 -21C-19 -19 -22 -15 -23 -9L-25 -4Z',
   neat:'M-28 0C-34 -26 -28 -41 -12 -43C6 -48 30 -44 30 -24C31 -14 30 -8 28 0L26 -8L24 -18C18 -22 12 -27 -4 -27C-12 -26 -19 -22 -23 -16L-25 -8Z',
   afro:'M-28 6C-40 4 -46 -8 -42 -18C-50 -32 -38 -46 -28 -48C-22 -62 -4 -62 2 -57C16 -64 32 -56 34 -45C46 -40 48 -24 42 -16C46 -4 38 6 28 6L26 -6C24 -17 14 -22 0 -22C-14 -22 -24 -17 -26 -6Z',
   curly:'M-28 4C-40 0 -40 -14 -34 -19C-40 -32 -28 -41 -20 -39C-16 -51 2 -51 6 -43C18 -51 32 -42 30 -33C41 -28 40 -14 34 -11C38 -2 34 4 28 4L25 -7C24 -13 18 -13 16 -17C10 -12 4 -14 1 -19C-4 -13 -10 -13 -14 -18C-18 -12 -23 -12 -25 -6Z',
   braid:'M-28 6C-35 -28 -20 -42 0 -42C22 -42 35 -28 28 6L26 -6C23 -18 12 -24 0 -29C-12 -24 -23 -18 -26 -6Z',
   cut:'M-27 -5C-31 -14 -30 -24 -26 -29L-23 -33L-20 -34L-17 -37L-13 -37L-10 -40L-6 -39L-3 -41L1 -39L5 -41L8 -38L12 -39L15 -36L19 -36L21 -32L25 -30C30 -24 30 -14 27 -5L25.5 -12L24.5 -19L20 -24L15 -26L11 -25L7 -27L3 -25.5L-1 -27.5L-5 -26L-9 -27L-13 -25L-18 -24L-22 -20L-24.5 -14Z',
   buzz:'M-28 -1C-32 -14 -31 -23 -27 -28L-26 -32L-22 -32L-20 -37L-16 -35L-13 -40L-9 -37L-6 -42L-2 -38L2 -43L5 -38L10 -41L12 -37L17 -39L18 -34L23 -34L23 -30L28 -27C31 -22 31 -12 28 -1L26 -8L25 -15L22 -20L19 -19L16 -23L12 -21L8 -24L4 -21L0 -25L-4 -22L-8 -24L-12 -21L-16 -22L-20 -18L-23 -18L-25 -8Z',
   bald:'M-27 5C-34 2 -34 -14 -28 -18C-25 -14 -25 -4 -24 4ZM27 5C34 2 34 -14 28 -18C25 -14 25 -4 24 4Z',
   swept:'M-28 0C-35 -26 -26 -42 -4 -42C8 -47 30 -44 31 -26C32 -14 30 -8 28 0L26 -8L24 -17C20 -20 18 -22 19 -26C10 -21 -4 -21 -15 -23C-20 -20 -22 -14 -23 -10L-25 -4Z',
   side:'M-28 0C-34 -28 -22 -42 -2 -42C22 -44 35 -28 28 0L26 -8L23 -18C16 -25 6 -26 -6 -24C-14 -24 -20 -20 -23 -16L-25 -8Z',
   quiff:'M-28 0C-35 -28 -24 -42 -6 -42C2 -50 32 -46 28 0L26 -8L24 -17L17 -21L15 -16L6 -22L2 -17L-6 -23L-14 -18L-23 -16L-25 -8Z',
   spiky:'M-28 0C-36 -28 -24 -42 -16 -41L-12 -46L-4 -42L4 -47L10 -42L19 -43L21 -37C32 -30 31 -14 28 0L26 -8L24 -17L18 -20L14 -12L7 -19L2 -11L-5 -18L-10 -11L-16 -18L-23 -13L-25 -7Z',
   fringe:'M-28 1C-36 -30 -20 -44 0 -44C22 -44 36 -30 28 1L26 -7L24 -13L18 -11L13 -14L6 -10L0 -14L-7 -10L-13 -13L-19 -10L-24 -12L-25 -6Z',
   bowl:'M-29 4C-39 -30 -22 -45 0 -45C24 -45 38 -30 29 4L26 -4L24 -10Q12 -6 0 -8Q-12 -6 -23 -9L-26 -3Z',
   jag:'M-29 7C-39 -30 -22 -45 0 -45C24 -45 38 -30 29 7L26 0L25 -8L19 -6L14 -11L8 -5L2 -11L-5 -5L-10 -10L-17 -5L-22 -9L-26 2Z',
   girl:'M-29 12C-38 -28 -22 -43 0 -43C24 -43 37 -28 29 12L26 0L24 -12L19 -5L15 -16L9 -7L4 -17L-1 -7L-6 -16L-13 -5L-17 -13L-22 -5L-26 12Z',
   longb:'M-29 24C-39 -28 -20 -43 2 -43C24 -43 38 -28 29 24L25 6C25 -10 20 -20 12 -27C10 -18 8 -12 5 -8C6 -16 5 -22 4 -28C-4 -20 -16 -14 -22 0L-25 24Z',
   long:'M-29 22C-39 -28 -20 -43 0 -43C22 -43 38 -28 29 22L26 4C25 -12 14 -22 2 -29C-10 -23 -23 -14 -25 4Z',
   bob:'M-30 26C-40 -28 -20 -44 0 -44C24 -44 40 -28 30 26L26 14C28 -8 18 -20 -4 -30C-12 -22 -24 -12 -25 14Z',
   wavy:'M-29 26C-42 -26 -20 -43 0 -43C24 -43 40 -26 29 26C24 14 28 2 25 -6C22 -16 10 -22 0 -29C-8 -20 -22 -16 -24 -4C-27 6 -22 14 -29 26Z',
   bun:'M-28 6C-36 -28 -20 -42 0 -42C22 -42 36 -28 28 6L26 -6C22 -18 10 -24 -2 -28C-12 -23 -22 -16 -25 -4Z',
   white:'M-28 0C-34 -26 -22 -40 -2 -40C22 -42 33 -26 28 0L26 -8L24 -20C16 -26 4 -23 -8 -27C-14 -25 -21 -22 -24 -17L-25 -8Z'
  }[{wisp:'bun',half:'bun',lob:'bob'}[c.hair]||c.hair],col=c.hair==='white'&&!c.hc?'#dcd9d6':hc,p=blob(g,H,col,2.4);
  g.save();g.clip(p);
  if(c.grey){g.fillStyle='#8d868a';g.fillRect(-40,-20,16,30);g.fillRect(24,-20,16,30)}
  // tóc muối tiêu: hai bên bạc nhiều, đỉnh đầu bạc ít
  if(c.salt)for(let i=0;i<130;i++){const x=(i*37%61)-30,y=-40+(i*23%41),sd=Math.abs(x)>19;if(!sd&&i%3===0)continue;g.globalAlpha=sd?.9:.6;line(g,[[x,y],[x*1.07,y-4]],1,sd?'#cfccd0':'#a5a1a8');g.globalAlpha=1}
  if(!c.salt)for(const[a,b,d]of[[-16,-14,-26],[-6,-6,-30],[8,10,-31],[18,21,-26]]){g.beginPath();g.moveTo(a*.7,-41);g.quadraticCurveTo(b*1.1,-36,b*1.25,d);g.lineWidth=1.8;g.strokeStyle=c.hair==='white'&&!c.hc?'#fff':c.hl||'#ffffff2b';g.stroke()}
  if(c.hair==='curly'||c.hair==='afro'){g.lineWidth=1.7;g.strokeStyle='#0000003a';for(let i=0;i<60;i++){const x=(i*37%97)-48,y=-60+(i*23%67);g.beginPath();g.arc(x,y,3.6,i,i+4.3);g.stroke()}g.strokeStyle='#ffffff38';for(let i=0;i<26;i++){const x=(i*41%89)-44,y=-58+(i*29%52);g.beginPath();g.arc(x,y,2.6,i,i+3);g.stroke()}}
  g.restore();g.restore();
  if(c.band){g.save();g.clip(fp);line(g,[[-34,-14],[2,-17],[36,-14]],9.5,INK);line(g,[[-34,-14],[2,-17],[36,-14]],5.5,c.band);g.restore();dot(g,X,-16.6,4.6,INK);dot(g,X,-16.6,2.6,'#e8344a')}
  if(c.hair==='wisp')for(const[a,b,q,y]of[[-4,-11,-17,-15],[-3,-8,-12,-12],[-2,-3,-7,-13],[1,2,0,-11],[2,7,5,-14],[4,12,12,-12],[5,16,18,-16]]){g.beginPath();g.moveTo(a,-29);g.quadraticCurveTo(b,-22,q,y);g.lineWidth=1.5;g.strokeStyle=hc;g.stroke()}
  if(c.tiara){line(g,[[-22,-31],[X,-37],[25,-31]],6.5,INK);for(const[x,y,h,a]of[[-15,-33,9,-24],[-7,-36,13,-12],[11,-36,13,12],[19,-33,9,24],[2,-37,19,0]]){g.save();g.translate(x,y);g.rotate(a*D);blob(g,`M0 3C-6 -2 -4.5 ${-h*.7} 0 ${-h}C4.5 ${-h*.7} 6 -2 0 3Z`,'#ffd866',1.6);dot(g,0,-h*.35,1.5,a?'#fff':'#ff6f9f',a?1.5:3);g.restore()}line(g,[[-22,-31],[X,-37],[25,-31]],3.2,'#ffd866')}
  if(c.up===2){for(const s of[-1,1])line(g,[[X+s*21,-38],[X+s*27,-24]],2.4,'#9a6a48');for(const s of[-1,1]){g.beginPath();g.roundRect(X+s*11.5-9.5,-45,19,13,5);g.fillStyle='#fff3e077';g.fill();g.lineWidth=4.2;g.strokeStyle=INK;g.stroke();g.lineWidth=2.2;g.strokeStyle='#e3b58c';g.stroke();line(g,[[X+s*11.5-5,-37],[X+s*11.5-1,-42]],1.6,'#ffffffcc')}line(g,[[X-2.5,-40],[X+2.5,-40]],2.6,'#e3b58c')}
  else if(c.star){g.save();g.translate(X-21,-27);g.rotate(-.3);blob(g,'M0 -12L3.5 -4L12 -3.5L5.5 2L8 11L0 6L-8 11L-5.5 2L-12 -3.5L-3.5 -4Z','#ffe23f',2);g.restore()}
  else if(c.up){line(g,[[-24,-30],[26,-30]],2.6,INK);for(const s of[-1,1]){blob(g,`M${X+s*10-8} -38h16l-1.5 9q-6.5 4 -13 0z`,'#4a2b3b',1.4);line(g,[[X+s*10-4,-34.5],[X+s*10,-34.5]],1.8,'#ffffff99')}}
}
function mai(g,x,y,k=1){for(let i=0;i<5;i++)dot(g,x+Math.sin(i*72*D)*3.4*k,y+Math.cos(i*72*D)*3.4*k,2.5*k,'#ffd45e');dot(g,x,y,1.6*k,'#fff1c2')}
const PAT={
 crew(g,w,T,c){if(!PAT.d3){line(g,[[-9,-T-2],[4,-T+7],[17,-T-2]],7,FACE[c.id].sk);line(g,[[-11,-T],[4,-T+10],[19,-T]],2.4,shade(c.top,.84))}line(g,[[-40,-15],[40,-15]],1.8,shade(c.top,.78));for(let x=-28;x<30;x+=6)line(g,[[x,-14],[x*1.12,8]],1.6,shade(c.top,.84))},
 denim(g,w,T,c){const k=FACE[c.id].sk,st='#dfe6ff',d=shade(c.top,.8);if(!PAT.d3){g.fillStyle=k;g.beginPath();g.moveTo(-7,-T-4);g.lineTo(4,-T+17);g.lineTo(15,-T-4);g.fill();
  for(const s of[-1,1]){g.fillStyle=shade(c.top,1.18);g.beginPath();g.moveTo(4+s*11,-T-4);g.lineTo(4+s*2,-T+13);g.lineTo(4+s*11,-T+15);g.lineTo(4+s*17,-T+3);g.lineTo(4+s*17,-T-4);g.fill();line(g,[[4+s*3,-T+12],[4+s*10.5,-T+13.5],[4+s*15.5,-T+3]],1,st)}
  line(g,[[-5,-T-2],[4,-T+9],[13,-T-2]],1.2,'#e8ecf2');dot(g,4,-T+10,2.2,'#f4f7fb');dot(g,4,-T+10,1,'#3a4560')}
  for(const x of[1,8])line(g,[[x,-T+18],[x,8]],1,st);const u=PAT.d3?-13:0;for(const y of[-27,-17])dot(g,4.5,y+u,2.2,'#ffd45e');
  for(const s of[-1,1]){const x=4.5+s*12.5;g.lineWidth=1;g.strokeStyle=st;g.strokeRect(x-5,-31+u,10,13);line(g,[[x-5,-28+u],[x+5,-28+u]],1,st)}
  line(g,[[-40,-8],[40,-8]],5,d);line(g,[[-40,-10.5],[40,-10.5]],.9,st);line(g,[[-40,-5.5],[40,-5.5]],.9,st)},
 aodai(g,w,T,c){line(g,[[4,-T+6],[w*.7,-T+17],[w*.85,-4]],1.8,'#ffd45e');for(const[x,y]of[[6,-T+8],[w*.62,-T+16]])dot(g,x,y,2,'#ffe9b0');for(const[x,y]of[[-8,-33],[5,-20],[-11,-12],[12,-9]])mai(g,x,y)},
 office(g,w,T,c){line(g,[[4,-T+14],[8,-22],[6,8]],1.6,shade(c.top,.7));for(const y of[-28,-16,-4])dot(g,8,y,1.7,'#fff');g.fillStyle=shade(c.top,.86);g.fillRect(14,-33,12,12);line(g,[[17,-32],[17,-38]],2.6,'#e8344a');line(g,[[22,-32],[22,-38]],2.6,'#2a2430');line(g,[[-50,5],[50,5]],7,'#5a3a28')},
 jersey(g,w,T,c){line(g,[[-9,-T-2],[4,-T+7],[16,-T-2]],6,shade(c.top,.72));line(g,[[-w*.7,-T+2],[-w*.45,-T+16]],1.6,shade(c.top,.7));blob(g,'M7 -36L16 -36L16 -29Q15 -24 11.5 -22Q8 -24 7 -29Z','#ffd23f',1.2);dot(g,11.5,-31,2.2,shade(c.top,.9));line(g,[[-9,-17],[-7,-7],[12,-7],[14,-17],[2,-15],[-9,-17]],2,'#fff')},
 gi(g,w,T,c){g.fillStyle=c.vc;g.fillRect(-40,-T-4,40-w*.3,80);g.fillRect(w*.72,-T-4,30,80);line(g,[[-9,-T-3],[7,-T+22]],5,shade(c.vc,.7));line(g,[[17,-T-3],[3,-T+22]],5,shade(c.vc,.7));line(g,[[-40,-6],[40,-6]],12,INK);line(g,[[-40,-6],[40,-6]],7.5,'#e8344a')},
 rib(g){g.fillStyle='#e3cabd';for(let x=-30;x<30;x+=4)g.fillRect(x,-60,1,90);for(const[x,y]of[[-12,-40],[5,-32],[13,-46],[-6,-20],[9,-12],[-16,-6],[2,-2]]){for(let k=0;k<5;k++)dot(g,x+Math.sin(k*72*D)*2.6,y+Math.cos(k*72*D)*2.6,1.9,'#e0567c');dot(g,x,y,1.3,'#ffd23f');dot(g,x+5,y+3,1.6,'#3d3a45')}},
 half(g,w,T){g.fillStyle='#d8cfbd';for(let x=-30;x<30;x+=6)g.fillRect(x,-T-2,1.6,24);g.fillStyle='#45434d';g.fillRect(-40,-T+22,80,50)},
 flowers(g){for(let i=0;i<34;i++){const x=(i*29)%70-35+(i%3)*2,y=-52+((i*13)%35)*2.4;dot(g,x,y,2.1,i%2?'#7d8fd0':'#c79bc9')}},
 bigflower(g){for(let i=0;i<9;i++){g.save();g.translate(3,-25);g.rotate(i*40*D);dot(g,0,-10,4.4,'#fff',8.5);g.restore()}dot(g,3,-25,5.4,'#26242c')},
 collar(g,w,T,c){if(c?.sash){line(g,[[-50,-9],[50,-9]],8,c.sash);line(g,[[-50,-11],[50,-11]],1.6,'#ffffff88');for(let i=-3;i<4;i++)blob(g,`M${i*11} 9C${i*11-7} 4 ${i*11-4} -1 ${i*11} 2C${i*11+4} -1 ${i*11+7} 4 ${i*11} 9Z`,'#ffffffcc',0);for(const s of[-1,1])blob(g,`M6 -9Q${6+s*7} -17 ${6+s*13} -13Q${6+s*11} -9 ${6+s*13} -4Q${6+s*7} -2 6 -9Z`,shade(c.sash,.9),1.6);dot(g,6,-9,3,'#fff')}line(g,[[-9,-T],[3,-T+9],[15,-T]],5,'#fff');line(g,[[-40,14],[40,14]],3,'#fff')},
 leaves(g){for(let i=0;i<16;i++){g.save();g.translate((i*19)%58-28,-50+(i*13)%58);g.rotate(i*50*D);dot(g,0,0,2.6,i%2?'#6f86d6':'#e6ecff',7.5);g.restore()}},
 camo(g){for(let i=0;i<9;i++)line(g,[[(i*21)%50-26,-50+(i*17)%50],[(i*21)%50-12,-44+(i*17)%50]],5,i%2?'#1561b5':'#5cc0ff')},
 crochet(g,w,T,c){const d3=PAT.d3,lo=shade(c.top,.72);for(let x=-34;x<35;x+=4.6)for(let y=-T-2;y<14;y+=3.4)g.fillStyle=lo,g.fillRect(x,y,1.7,1.5);g.fillStyle=shade(c.top,1.1);g.fillRect(d3?-3:1,-T,6,T+24);g.fillStyle=shade(c.top,.86);g.fillRect(-40,1,80,3);if(!d3){for(const y of[-T+17,-T+31])dot(g,4,y,1.9,'#6b5138')}else for(const y of[-34,-20,-6])dot(g,0,y,1.6,'#6b5138');
  const x=d3?9:w*.42;g.fillStyle=shade(c.top,1.06);g.fillRect(x,-26,11,14);g.strokeStyle=shade(c.top,.68);g.lineWidth=1.3;g.strokeRect(x,-26,11,14);line(g,[[x,-23],[x+11,-23]],1.3,shade(c.top,.68))},
 knit(g,w,T,c){g.fillStyle=shade(c.top,.92);for(let x=-34;x<34;x+=3)g.fillRect(x,-T-4,1,80);g.fillStyle=shade(c.top,.82);g.fillRect(-40,1,80,12)},
 bodice(g,w,T,c){g.fillStyle='#fff1f1';g.beginPath();g.moveTo(-w*.35,-T-4);g.quadraticCurveTo(-w*.3,-20,-2,-6);g.lineTo(8,-6);g.quadraticCurveTo(w*.75,-20,w*.75,-T-4);g.fill();line(g,[[-w*.35,-T-4],[-w*.2,-24],[-2,-8]],1.8,'#e2a64a');line(g,[[w*.75,-T-4],[w*.6,-24],[8,-8]],1.8,'#e2a64a');line(g,[[-40,-7],[40,-7]],8,'#e9b84f');dot(g,4,-7,4.6,'#fff');dot(g,4,-7,3,'#ff6f9f');if(c.pearls)for(let i=-4;i<5;i++)dot(g,3+i*3.1,-T+9-i*i*.42,1.9,'#fff')},
 archer(g,w,T,c){g.fillStyle=shade(c.top,.78);g.fillRect(-40,-T-4,40-w*.42,80);line(g,[[-40,-4],[40,-4]],7.5,'#7a4a2a');g.fillStyle='#ffd23f';g.fillRect(0,-8,9,8);line(g,[[-w*.42,-T],[-w*.42,-8]],1.8,'#ffd23f')},
 drape(g,w,T,c){for(let i=0;i<5;i++){g.beginPath();g.moveTo(-w*1.1,-T+8+i*7);g.quadraticCurveTo(0,-T+16+i*8,w*1.1,-20+i*4);g.lineWidth=i%2?2:3.4;g.strokeStyle=shade(c.top,i%2?.78:1.2);g.stroke()}for(let i=0;i<9;i++)dot(g,(i*17%36)-16,-T+6+(i*13%34),1.2,'#ffe9b0');line(g,[[-40,-7],[40,-7]],7.5,'#f0dc9a');dot(g,4,-7,4.2,'#fff')},
 vest(g,w,T,c){g.fillStyle=c.vc;g.fillRect(-40,-T-4,40-w*.15,70);g.fillRect(w*.62,-T-4,30,70);line(g,[[-w*.15,-T-4],[-w*.15,20]],1.8,INK);line(g,[[w*.62,-T-4],[w*.62,20]],1.8,INK)},
 smoke(g){for(let i=0;i<8;i++)dot(g,(i*23)%48-24,-48+(i*15)%50,5,'#d9dbe0',3);g.fillStyle='#33313a';g.fillRect(0,-38,9,9)},
 blossom(g){for(let i=0;i<13;i++){const x=(i*23)%56-28,y=-50+(i*19)%58;for(let k=0;k<5;k++)dot(g,x+Math.sin(k*72*D)*3.4,y+Math.cos(k*72*D)*3.4,2.6,'#f4fbf6');dot(g,x,y,1.6,'#e8b65c')}},
 bball(g,w,T,c){for(const s of[-1,1])g.fillStyle='#ff7a1f',g.fillRect(s>0?w*.72:-w*1.1,-T,w*.38,T+20);if(!PAT.d3)line(g,[[-9,-T-1],[4,-T+7],[17,-T-1]],3.4,'#ff7a1f')},
 ballet(g,w,T,c){const d3=PAT.d3;if(!d3)line(g,[[-9,-T+1],[4,-T+5],[17,-T+1]],3,'#ffd9e8');const x=d3?0:5,Y=d3?-31:-29;if(!d3){line(g,[[-60,-9],[60,-9]],7,'#ffd9e8');for(const s of[-1,1])blob(g,`M${x} -9L${x+s*9} -14L${x+s*9} -4Z`,'#fff',1);dot(g,x,-9,2.2,'#ffd23f')}g.save();g.translate(x,Y);g.scale(.62,.62);blob(g,'M0 -12L3.5 -4L12 -3.5L5.5 2L8 11L0 6L-8 11L-5.5 2L-12 -3.5L-3.5 -4Z','#ffe23f',1.6);g.restore()},
 lucky(g){line(g,[[-9,-36],[17,-36]],3.5,'#c23a3a');dot(g,4,-22,8,'#2b1630');dot(g,4,-20,5,'#fff');}
};
function prop(g,k,x,y,r=0,s=1){
  g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);g.lineJoin=g.lineCap='round';
  const P={
   heart(){blob(g,'M0 24C-40 -4 -24 -30 0 -12C24 -30 40 -4 0 24Z','#ff3d6e');dot(g,-11,-8,5,'#fff9',3.5)},
   kiss(){for(const s of[-1,1]){g.save();g.scale(s,1);blob(g,'M18 -6C28 -28 46 -30 54 -24C50 -18 51 -14 47 -11C46 -6 42 -4 38 -3C34 3 24 4 18 4Z','#fff',2.6);line(g,[[27,-9],[44,-18]],1.8,'#d9c3d4');line(g,[[28,-3],[39,-8]],1.8,'#d9c3d4');g.restore()}
    blob(g,'M0 28C-46 -4 -28 -35 0 -14C28 -35 46 -4 0 28Z','#8e1230');dot(g,-16,-13,4.6,'#ffffff66',3.2);
    dot(g,0,-3,11,INK,10);g.fillStyle=INK;g.fillRect(-7.5,2,15,9.5);dot(g,0,-3,9,'#fff',8);g.fillStyle='#fff';g.fillRect(-5.5,2,11,7.4);dot(g,-3.8,-2.5,2.7,INK,3);dot(g,3.8,-2.5,2.7,INK,3);dot(g,-3,-3.6,.9,'#fff');dot(g,4.6,-3.6,.9,'#fff');blob(g,'M0 3.4C-2.6 1.4 -1.4 .2 0 1.3C1.4 .2 2.6 1.4 0 3.4Z','#ff7a9c',0);for(const x of[-2,2])line(g,[[x,6],[x,9]],1.2,INK)},
   spit(){blob(g,'M20 0C20 11 8 14 -2 10C-12 7 -20 2 -32 0C-20 -2 -12 -7 -2 -10C8 -14 20 -11 20 0Z','#c4efff',2.2);dot(g,7,-4,5.4,'#ffffff',2.8);dot(g,3,5,2.2,'#ffffffcc');dot(g,-26,9,3,'#e6f9ff');dot(g,-21,-10,2.4,'#e6f9ff')},
   // bánh kẹo: kẹo gói, bánh vòng, bánh quy, kẹo mút, bánh kem ba tầng
   candy(){for(const s of[-1,1])blob(g,`M${s*12} 0L${s*30} -13Q${s*25} 0 ${s*30} 13Z`,'#ffd23f',2.4);dot(g,0,0,18,INK,15.5);dot(g,0,0,15,'#ff5fae',12.6);g.save();g.beginPath();g.ellipse(0,0,15,12.6,0,0,7);g.clip();for(const x of[-9,1,11])line(g,[[x-4,14],[x+4,-14]],4,'#fff');g.restore();dot(g,-5,-6,3.4,'#ffffffcc',2.2)},
   donut(){dot(g,0,0,24,INK);dot(g,0,0,21,'#d99a52');g.beginPath();for(let i=0;i<=40;i++){const a=i*Math.PI/20,r=18+Math.sin(a*7)*1.8;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.fillStyle='#ff8fc8';g.fill();dot(g,0,0,9,INK);dot(g,0,0,6.4,'#fff1df');for(let i=0;i<11;i++){const a=i*.571,r=11.5+i%2*3;g.save();g.translate(Math.cos(a)*r,Math.sin(a)*r);g.rotate(i*1.7);line(g,[[-2,0],[2,0]],2.6,['#fff','#ffd23f','#4fc3ff','#7ddc6a'][i%4]);g.restore()}},
   cookie(){dot(g,0,0,22,INK);dot(g,0,0,19,'#d9a05a');dot(g,-3,-4,14,'#e8b873');for(const[x,y,r]of[[-9,-7,3.6],[5,-10,3],[10,2,3.8],[-3,3,3.4],[-10,8,2.8],[4,11,3.4]]){dot(g,x,y,r,'#5a3220');dot(g,x-1,y-1,r*.35,'#a56a48')}},
   lolly(){line(g,[[0,14],[0,52]],8,INK);line(g,[[0,14],[0,51]],4.4,'#fff');dot(g,0,-6,25,INK);for(let i=0;i<8;i++){g.beginPath();g.moveTo(0,-6);for(let k=0;k<=8;k++){const r=k/8*22,a=i*Math.PI/4+r*.05;g.lineTo(Math.cos(a)*r,-6+Math.sin(a)*r)}for(let k=8;k>=0;k--){const r=k/8*22,a=(i+1)*Math.PI/4+r*.05;g.lineTo(Math.cos(a)*r,-6+Math.sin(a)*r)}g.closePath();g.fillStyle=['#ff5fae','#fff','#ffd23f','#fff'][i%4];g.fill()}dot(g,-8,-15,5,'#ffffffaa',3)},
   cake(){for(const[y,w,h,c]of[[22,42,22,'#ffb3d6'],[2,31,20,'#fff4d6'],[-16,20,17,'#ffb3d6']]){g.beginPath();g.roundRect(-w,y-h+4,w*2,h,5);g.fillStyle=c;g.lineWidth=5;g.strokeStyle=INK;g.stroke();g.fill();g.beginPath();g.moveTo(-w,y-h+4);for(let i=0;i<6;i++){const a=-w+w/3*i;g.quadraticCurveTo(a+w/6,y-h+17+i%2*5,a+w/3,y-h+6)}g.lineTo(w,y-h+2);g.lineTo(-w,y-h+2);g.closePath();g.fillStyle='#fff';g.fill();for(let i=0;i<5;i++)dot(g,-w+w*.2+i*w*.4,y-2,2.4,['#ff5fae','#4fc3ff','#ffd23f'][i%3])}
     for(const x of[-9,0,9]){line(g,[[x,-29],[x,-40]],4,['#4fc3ff','#ff5fae','#7ddc6a'][x/9+1]);dot(g,x,-44,3.4,'#ffd23f',4.6);dot(g,x,-43,1.6,'#ff6b3d',2.6)}},
   // cái miệng khổng lồ biết bay
   mieng(){blob(g,'M-40 -6Q-30 -30 -12 -24Q0 -18 12 -24Q30 -30 40 -6Q36 32 0 34Q-36 32 -40 -6Z','#ff5f7a',1.8);blob(g,'M-31 -6Q-22 -17 0 -14Q22 -17 31 -6Q28 23 0 24Q-28 23 -31 -6Z','#6e1526',1.2);g.save();g.clip(new Path2D('M-31 -6Q-22 -17 0 -14Q22 -17 31 -6Q28 23 0 24Q-28 23 -31 -6Z'));dot(g,0,24,19,'#ff8fa0',13);line(g,[[0,14],[0,24]],1.6,'#c94a63');for(let i=-3;i<4;i++){g.beginPath();g.roundRect(i*8.6-3.9,-16,7.8,11,2.4);g.fillStyle='#fff';g.fill()}dot(g,0,1,3.2,'#ff8fa0',4.6);g.restore();dot(g,-21,-19,5,'#ffffff99',2.6);dot(g,-22,22,4,'#ffffff55',2)},
   // chai rượu thắt nơ hồng, luôn đeo sau lưng Công Chúa Kẹo
   chai(){blob(g,'M-6 -40L6 -40L6 -25Q17 -18 17 -6L17 28Q17 34 11 34L-11 34Q-17 34 -17 28L-17 -6Q-17 -18 -6 -25Z','#2f8f56',2.6);blob(g,'M-7 -48L7 -48L6 -38L-6 -38Z','#d8a25c',2.4);g.beginPath();g.roundRect(-14.5,-3,29,24,3);g.fillStyle='#fff4d8';g.fill();g.fillStyle='#e0304a';g.font='800 9.5px "Be Vietnam Pro",sans-serif';g.textAlign='center';g.fillText('RƯỢU',0,8);blob(g,'M0 18.5C-6 14 -3.5 10 0 12.5C3.5 10 6 14 0 18.5Z','#ff4f7b',0);line(g,[[-11,-9],[-11,-3]],3.4,'#ffffff88');for(const s of[-1,1])blob(g,`M0 -27Q${s*7} -37 ${s*15} -32Q${s*13} -26 ${s*15} -20Q${s*7} -18 0 -27Z`,'#ff7ab8',1.8);dot(g,0,-27,3.6,INK);dot(g,0,-27,2.4,'#ffd0e6')},
   snow(){for(const[w,c]of[[7.5,'#5b8fd0'],[4,'#ffffff']])for(let i=0;i<6;i++){g.save();g.rotate(i*60*D);line(g,[[0,0],[0,-21]],w,c);line(g,[[-6,-19],[0,-12],[6,-19]],w*.85,c);g.restore()}dot(g,0,0,4,'#fff')},
   lixi(){g.beginPath();g.roundRect(-13,-19,26,38,3);g.fillStyle='#e0202f';g.lineWidth=5;g.strokeStyle=INK;g.stroke();g.fill();g.beginPath();g.moveTo(-13,-17);g.lineTo(0,-6);g.lineTo(13,-17);g.lineWidth=2;g.strokeStyle='#ffd45e';g.stroke();dot(g,0,4,7.4,'#ffd45e');dot(g,0,4,5,'#e0202f');mai(g,0,4,.75);line(g,[[-9,15],[9,15]],1.8,'#ffd45e')},
   clock(){for(const s of[-1,1]){line(g,[[s*13,18],[s*20,27]],8,INK);line(g,[[s*13,18],[s*20,27]],4,'#ffd45e');blob(g,`M${s*4} -24Q${s*10} -38 ${s*22} -30Q${s*28} -22 ${s*22} -14Z`,'#ffd45e',2.4)}
    line(g,[[0,-24],[0,-34]],7,INK);line(g,[[0,-24],[0,-34]],3,'#ffd45e');dot(g,0,0,26,INK);dot(g,0,0,23,'#8fc1f5');dot(g,0,0,17.5,'#fff');
    for(let i=0;i<12;i++)dot(g,Math.sin(i*30*D)*14.5,Math.cos(i*30*D)*14.5,i%3?.9:1.7,INK);line(g,[[0,0],[-6,-7]],3,INK);line(g,[[0,0],[7,-9]],2.4,INK);dot(g,0,0,2.4,'#e8344a')},
   ball(){dot(g,0,0,18,INK);dot(g,0,0,15,'#fff');dot(g,0,0,5.5,INK);for(let i=0;i<5;i++){const a=i*72*D;line(g,[[Math.sin(a)*5,Math.cos(a)*5],[Math.sin(a)*13,Math.cos(a)*13]],2,INK);dot(g,Math.sin(a)*13,Math.cos(a)*13,3,INK)}},
   lotus(){for(const a of[-75,75,-48,48,-22,22,0]){g.save();g.rotate(a*D);blob(g,'M0 12C-13 -2 -8 -20 0 -30C8 -20 13 -2 0 12Z',Math.abs(a)>40?'#e8509a':'#ff8fc4',2);g.restore()}dot(g,0,8,6,'#ffd23f')},
   sandal(){blob(g,'M-26 0C-28 -14 -4 -11 6 -12C26 -14 30 14 8 12C-4 11 -24 14 -26 0Z','#3f7fe0');line(g,[[-6,-8],[14,0],[-6,8]],4.5,'#ffd23f')},
   coconut(){dot(g,0,0,22,INK);dot(g,0,0,19,'#6da33a');dot(g,-6,-7,6,'#a5cf5f',4);for(const[a,b]of[[6,-4],[12,3],[4,5]])dot(g,a,b,2.4,INK)},
   leaf(){blob(g,'M0 -26C16 -12 14 12 0 26C-14 12 -16 -12 0 -26Z','#3f9e4d');line(g,[[0,-20],[0,24]],2,'#bfe39a')},
   clover(){for(let i=0;i<4;i++){g.save();g.rotate((i*90+45)*D);blob(g,'M0 0C-14 -8 -8 -22 0 -15C8 -22 14 -8 0 0Z','#3fae52',2);g.restore()}},
   thumb(){blob(g,'M-26 -4L-10 -6C2 -16 0 -30 6 -36C16 -36 16 -20 12 -10L30 -10C38 -8 36 2 32 4C36 8 32 14 29 15C32 20 28 25 24 25C24 32 18 33 12 33L-10 30L-26 32Z',SK);blob(g,'M-36 -8L-22 -8L-22 34L-36 34Z','#7b7a4a');for(const y of[4,15,25])line(g,[[14,y],[28,y]],2,'#c98a5c')},
   boo(){for(let i=0;i<3;i++){g.beginPath();g.arc(-16+i*13,0,14+i*8,-.9,.9);g.lineWidth=11;g.strokeStyle=INK;g.stroke();g.lineWidth=6;g.strokeStyle=['#ffd23f','#ff8fc4','#fff'][i];g.stroke()}},
   quake(){blob(g,'M-26 6L-18 -22L-8 -6L2 -40L12 -8L22 -24L28 6Z','#c99a62');blob(g,'M-14 6L-6 -10L4 6Z','#e8c48e',0)},
   chi(){for(const[r,c]of[[46,'#fff5'],[36,'#ffe48a99'],[24,'#fff']])dot(g,0,0,r,c);g.beginPath();g.arc(0,0,24,0,7);g.lineWidth=4;g.strokeStyle='#e08b1d';g.stroke();g.beginPath();g.arc(0,-12,12,-Math.PI/2,Math.PI/2);g.arc(0,12,12,-Math.PI/2,Math.PI/2,true);g.stroke()},
   bag(){blob(g,'M-26 -8C-30 34 30 34 26 -8Z','#e9d9b4');for(let i=0;i<3;i++)line(g,[[-22,2+i*8],[22,2+i*8]],2,'#c4a970');g.beginPath();g.arc(0,-8,17,Math.PI,0);g.lineWidth=4;g.strokeStyle='#b0935c';g.stroke()},
   flower(){for(let k=0;k<5;k++){const a=k*72*D;dot(g,Math.sin(a)*13,Math.cos(a)*13,11,INK)}for(let k=0;k<5;k++){const a=k*72*D;dot(g,Math.sin(a)*13,Math.cos(a)*13,8.5,'#ff6f9c')}dot(g,0,0,7,'#ffd23f')},
   melon(){dot(g,0,0,25,INK);dot(g,0,0,22,'#2f9d4d');for(const a of[-14,-5,5,14])line(g,[[a,-Math.sqrt(400-a*a)],[a*1.25,0],[a,Math.sqrt(400-a*a)]],3,'#1c6b34');dot(g,-8,-10,5,'#ffffff66',3)},
   plane(){blob(g,'M30 0L-26 -16L-16 0L-26 14Z','#ffffff',2);blob(g,'M30 0L-16 0L-22 9Z','#cfd8e6',1)},
   water(){blob(g,'M22 0C20 12 6 14 -4 10C-14 8 -20 3 -34 0C-20 -3 -14 -8 -4 -10C6 -14 20 -12 22 0Z','#4fc3ff',2.4);dot(g,7,-4,6,'#ffffffcc',3);dot(g,-26,9,3.4,'#a9e6ff');dot(g,-20,-10,2.6,'#a9e6ff')},
   // súng nước đồ chơi: nhựa màu, bình nước trong, đầu vòi tròn
   blaster(){blob(g,'M-24 4L-10 4L-13 25Q-20 28 -27 24Z','#ffd23f',2.6);blob(g,'M14 6L26 6L25 19Q20 22 15 19Z','#ff5fa2',2.6);
    dot(g,-6,-22,20,INK,14);dot(g,-6,-22,17,'#d9f5ff',11);g.save();g.beginPath();g.ellipse(-6,-22,17,11,0,0,7);g.clip();g.fillStyle='#4fc3ff';g.fillRect(-30,-23,50,20);dot(g,-12,-16,2.4,'#fff');dot(g,0,-18,1.8,'#fff');g.restore();dot(g,-13,-28,4,'#fff',2);
    blob(g,'M-32 -8Q-32 -14 -24 -14L30 -11Q36 -10 36 -3Q36 5 30 6L-24 8Q-32 8 -32 2Z','#37d67a',2.8);line(g,[[-22,-3],[22,-3]],4.5,'#ffd23f');
    blob(g,'M35 -9L46 -9L46 4L35 4Z','#ff8a3d',2.4);dot(g,49,-2.5,8.6,INK,10.6);dot(g,49,-2.5,6,'#ff5fa2',8);dot(g,50,-2.5,2.6,'#4fc3ff',3.8)},
   // kiếm samurai hoạt hình: lưỡi phát sáng, cán quấn đỏ
   bow(){g.beginPath();g.moveTo(-6,-50);g.quadraticCurveTo(6,-40,7,-22);g.quadraticCurveTo(2,-8,0,0);g.quadraticCurveTo(2,8,7,22);g.quadraticCurveTo(6,40,-6,50);for(const[w,c]of[[17,'#ffe58a55'],[10,INK],[5.5,'#ffd23f']]){g.lineWidth=w;g.strokeStyle=c;g.stroke()}for(const s of[-1,1])dot(g,-6,s*50,3.6,'#ff8fb4')},
   arrow(){line(g,[[-34,0],[16,0]],15,'#ffe58a66');line(g,[[-34,0],[16,0]],7,'#ffd23f');line(g,[[-34,0],[16,0]],3,'#fffbe0');for(const x of[-34,-26])line(g,[[x-7,-7],[x,0],[x-7,7]],4,'#8ff0e0');dot(g,22,0,15,'#ffe58a66');prop(g,'star',22,0,0,.95)},
   katana(){g.beginPath();g.moveTo(12,0);g.quadraticCurveTo(60,-2,98,-16);g.lineWidth=17;g.strokeStyle='#7fe9ff66';g.stroke();blob(g,'M10 -5Q58 -7 101 -20Q92 -4 58 3Q34 7 10 6Z','#eafcff',2.6);g.beginPath();g.moveTo(14,1);g.quadraticCurveTo(58,0,92,-13);g.lineWidth=2;g.strokeStyle='#6fd3ea';g.stroke();line(g,[[-20,2],[8,0]],12,INK);line(g,[[-20,2],[8,0]],7,'#e8344a');for(const x of[-15,-8,-1])line(g,[[x-2,-1],[x+2,4]],2,'#ffe9b8');dot(g,10,0,5,INK,11);dot(g,10,0,2.6,'#ffd23f',8.4)},
   beachball(){dot(g,0,0,27,INK);['#ff4b5c','#fff','#ffd23f','#fff','#3aa8ff','#fff'].forEach((c,i)=>{g.beginPath();g.moveTo(0,0);g.arc(0,0,24,i*60*D,(i+1)*60*D);g.closePath();g.fillStyle=c;g.fill()});dot(g,0,0,5.5,INK);dot(g,0,0,3.6,'#fff');dot(g,-9,-13,6,'#ffffffbb',3.6)},
   // sách mở và các con số n0..n9
   book(){blob(g,'M-27 -17Q-13 -24 0 -16Q13 -24 27 -17L27 17Q13 10 0 18Q-13 10 -27 17Z','#e8344a',2.6);blob(g,'M-23 -17Q-12 -22 0 -14Q12 -22 23 -17L23 12Q12 6 0 14Q-12 6 -23 12Z','#fffaf0',1.2);line(g,[[0,-14],[0,14]],2,INK);for(const y of[-10,-4,2]){line(g,[[-18,y-1],[-6,y+2]],1.8,'#8a93a8');line(g,[[6,y+2],[18,y-1]],1.8,'#8a93a8')}},
   feather(){blob(g,'M0 -26C14 -14 12 10 0 22C-12 10 -14 -14 0 -26Z','#9a6a40',2.5);line(g,[[0,-18],[0,30]],2.4,'#f6e3c1')},
   dao(){line(g,[[-22,0],[10,0]],11,INK);line(g,[[-22,0],[10,0]],6,'#8a3b22');blob(g,'M12 -6L60 -13Q92 -20 104 -34Q104 -4 84 8Q50 14 12 7Z','#dfeaf2',3);line(g,[[18,4],[82,4]],2.5,'#9fb6c6');dot(g,12,0,6,INK,12);dot(g,12,0,3.4,'#ffd23f',9);dot(g,-23,0,6,INK);dot(g,-23,0,3.6,'#e8344a')},
   kiem(){line(g,[[-20,0],[8,0]],10,INK);line(g,[[-20,0],[8,0]],5.5,'#2f6fd0');blob(g,'M12 -5L104 -4L116 0L104 4L12 5Z','#f2fbff',2.8);line(g,[[18,0],[102,0]],1.8,'#7fc4e6');line(g,[[11,-11],[11,11]],9,INK);line(g,[[11,-11],[11,11]],4.5,'#ffd23f')},
   gay(){line(g,[[-58,0],[104,0]],13,INK);line(g,[[-58,0],[104,0]],8,'#c98a4a');for(const x of[-54,96])line(g,[[x,0],[x+8,0]],8.5,'#ffd23f');line(g,[[-10,0],[14,0]],8.5,'#e8344a')},
   foam(){line(g,[[-18,0],[8,0]],11,INK);line(g,[[-18,0],[8,0]],6.5,'#4aa8ff');line(g,[[18,0],[88,0]],25,INK);line(g,[[18,0],[88,0]],19,'#ff8a4c');line(g,[[22,-4],[84,-4]],4,'#ffc59a');line(g,[[12,-10],[12,10]],10,INK);line(g,[[12,-10],[12,10]],5.5,'#ffd23f')},
   foam2(){line(g,[[-18,0],[8,0]],11,INK);line(g,[[-18,0],[8,0]],6.5,'#ff7ab0');line(g,[[18,0],[94,0]],20,INK);line(g,[[18,0],[94,0]],14,'#5fd0ff');line(g,[[22,-3],[90,-3]],3.5,'#c6f0ff');line(g,[[12,-10],[12,10]],10,INK);line(g,[[12,-10],[12,10]],5.5,'#ffd23f')},
   balloon(){for(const[w,q]of[[21,1],[15,0]])for(let i=0;i<5;i++){const x=-48+i*32;line(g,[[x,0],[x+22,0]],w,q?INK:['#ff5a8a','#ffd23f','#5fd07a','#4aa8ff','#b070ff'][i])}},
   coil(){for(const r of[17,13,9]){g.beginPath();g.ellipse(6,12,r,r*1.15,0,0,7);g.lineWidth=7;g.strokeStyle=INK;g.stroke();g.lineWidth=3.6;g.strokeStyle='#d9a55c';g.stroke()}},
   coil2(){g.beginPath();g.ellipse(4,16,13,20,0,0,7);g.lineWidth=7;g.strokeStyle=INK;g.stroke();g.lineWidth=3.6;g.strokeStyle='#ff7ab0';g.stroke();line(g,[[-10,0],[12,0]],12,INK);line(g,[[-10,0],[12,0]],7.5,'#4aa8ff')},
   // vũ khí lấy được trên hành trình
   gaysen(){line(g,[[-58,0],[88,0]],12,INK);line(g,[[-58,0],[88,0]],7,'#4c9a5a');for(const a of[-1.15,1.15,-.6,.6,0])blob(g,`M84 0Q${92+Math.cos(a)*10} ${Math.sin(a)*24-6} ${90+Math.cos(a)*32} ${Math.sin(a)*30}Q${92+Math.cos(a)*10} ${Math.sin(a)*24+6} 84 0Z`,a?'#ff8fc4':'#ffc2de',2.2);dot(g,86,0,6,INK);dot(g,86,0,4,'#ffd23f')},
   kiemtruc(){line(g,[[-20,0],[6,0]],11,INK);line(g,[[-20,0],[6,0]],6,'#7a4a2a');blob(g,'M10 -6L104 -5L118 0L102 6L10 6Z','#9ddc4e',2.8);for(const x of[32,56,80])line(g,[[x,-5],[x,5]],3,'#3f7a2a');line(g,[[14,-2],[100,-2]],2,'#d8ffa0');blob(g,'M8 -5Q2 -22 22 -26Q22 -10 8 -5Z','#5fae3f',2);blob(g,'M8 5Q2 22 22 26Q22 10 8 5Z','#5fae3f',2)},
   roinuoc(){for(const r of[17,13,9]){g.beginPath();g.ellipse(6,12,r,r*1.15,0,0,7);g.lineWidth=7;g.strokeStyle=INK;g.stroke();g.lineWidth=4;g.strokeStyle='#5fe8dc';g.stroke()}for(const[x,y]of[[24,0],[-10,24],[18,30]]){dot(g,x,y,4.6,INK);dot(g,x,y,3,'#d8fffa')}},
   daoca(){line(g,[[-22,0],[10,0]],11,INK);line(g,[[-22,0],[10,0]],6,'#1f5f9a');blob(g,'M12 -8L38 -10L46 -26L58 -12L72 -32L82 -14L108 -26Q106 0 84 10Q50 16 12 8Z','#5fc8ff',3);blob(g,'M14 4L26 11L34 5L44 13L52 5L62 13L70 4L80 10L88 1Q60 5 14 -1Z','#eafaff',1.2);dot(g,30,-2,4,INK);dot(g,31,-3,1.5,'#fff');dot(g,-23,0,6,INK);dot(g,-23,0,3.6,'#ff8a3d')},
   daotrang(){line(g,[[-24,0],[14,0]],11,INK);line(g,[[-24,0],[14,0]],6,'#6a2f8a');g.save();g.shadowColor='#ffd23f';g.shadowBlur=12;blob(g,'M14 -4Q56 6 74 -18Q82 -34 72 -52Q116 -34 108 2Q92 38 44 26Q22 20 14 8Z','#ffd84a',3);g.restore();blob(g,'M24 7Q66 20 90 -8Q80 24 46 19Q30 15 24 7Z','#fff3b0',0);dot(g,12,2,8,INK);dot(g,12,2,5,'#ff5a8a')},
   dinhba(){line(g,[[-58,0],[78,0]],12,INK);line(g,[[-58,0],[78,0]],7,'#1f8f95');g.save();g.shadowColor='#4dfff0';g.shadowBlur=14;blob(g,'M70 -5L76 -26L112 -24L90 -18L86 -5L122 0L86 5L90 18L112 24L76 26L70 5Z','#7ffff2',2.8);g.restore();for(const x of[-54,-20,30])line(g,[[x,0],[x+7,0]],8,'#c8fffa')},
   kiembang(){line(g,[[-20,0],[6,0]],11,INK);line(g,[[-20,0],[6,0]],6,'#2f6fb0');g.save();g.shadowColor='#a8ecff';g.shadowBlur=12;blob(g,'M10 -8L30 -14L36 -8L58 -13L66 -6L90 -9L120 0L88 8L64 6L54 13L36 8L26 13L10 8Z','#c9f4ff',2.8);g.restore();blob(g,'M16 -2L112 0L16 4Z','#ffffff',0);blob(g,'M8 -16L18 0L8 16L-1 0Z','#7fd4ff',2.4)},
   roilua(){g.save();g.shadowColor='#ff6a1f';g.shadowBlur=12;for(const r of[17,13,9]){g.beginPath();g.ellipse(6,12,r,r*1.15,0,0,7);g.lineWidth=7.5;g.strokeStyle='#5a1a12';g.stroke();g.lineWidth=4.4;g.strokeStyle=r===13?'#ffd23f':'#ff6a1f';g.stroke()}g.restore();line(g,[[-10,0],[12,0]],11,INK);line(g,[[-10,0],[12,0]],6,'#7a2a1f')},
   kiemsao(){line(g,[[-20,0],[6,0]],11,INK);line(g,[[-20,0],[6,0]],6,'#3a2a8a');g.save();g.shadowColor='#c9a0ff';g.shadowBlur=16;blob(g,'M12 -7L108 -6L124 0L108 6L12 7Z','#d9c2ff',2.6);g.restore();line(g,[[18,0],[110,0]],3,'#fff');prop(g,'star',10,0,0,1.5);for(const x of[44,72,98])prop(g,'star',x,0,x,.55)},
   gaykeo(){line(g,[[-56,0],[74,0]],13,INK);line(g,[[-56,0],[74,0]],8,'#fff');for(let x=-50;x<70;x+=16)line(g,[[x,3],[x+7,-3]],6,'#ff5a8a');dot(g,92,0,31,INK);dot(g,92,0,28,'#ff8fc4');g.beginPath();for(let i=0;i<60;i++){const a=i*.3,r=i*.44;g.lineTo(92+Math.cos(a)*r,Math.sin(a)*r)}g.lineWidth=5.5;g.strokeStyle='#fff';g.stroke();dot(g,82,-14,5,'#ffffffcc',3)},
   ebasket(){for(let i=0;i<6;i++){g.save();g.rotate((i*60+(tickOf()>>1)*47)*D);for(const[w,c]of[[6,'#2f8fff'],[2.6,'#d8fbff']])line(g,[[0,-15],[6,-21],[-3,-26],[4,-34]],w,c);g.restore()}dot(g,0,0,24,'#7fe9ff55');dot(g,0,0,18.5,INK);dot(g,0,0,16,'#f57c1f');g.save();g.beginPath();g.arc(0,0,16,0,7);g.clip();line(g,[[-18,0],[18,0]],2,INK);line(g,[[0,-18],[0,18]],2,INK);for(const s of[-1,1]){g.beginPath();g.arc(s*19,0,13,0,7);g.lineWidth=2;g.strokeStyle=INK;g.stroke()}dot(g,-6,-7,4,'#ffffff55');g.restore()},
   drill(){blob(g,'M-16 -16L16 -16L0 26Z','#c9d3e0',2.4);for(const[y,w]of[[-8,12],[1,8],[10,4.5]])line(g,[[-w,y-2],[w,y+3]],3,'#7a8aa0');blob(g,'M-18 -22L18 -22L18 -14L-18 -14Z','#ffb42e',2.2)},
   dragon(){ // đầu rồng nhìn sang phải, thân do dragonAt vẽ
    for(const[x,y]of[[-16,-18],[-24,-10],[-26,2]])blob(g,`M-6 ${y+8}L${x-8} ${y-8}L-2 ${y-4}Z`,'#ffd23f',1.8);
    blob(g,'M-16 -8C-14 -22 4 -24 12 -14L30 -10Q36 -6 32 0L14 2L30 8Q28 15 18 14C4 18 -14 14 -16 2Z','#ff4b1f',2.6);
    blob(g,'M12 1L30 0L26 5L30 9L14 5Z','#fff3b0',1.2);for(const x of[18,24])blob(g,`M${x} 0l3 0l-1.500 5z`,'#fff',.8);
    line(g,[[-2,-17],[-12,-32]],7,INK);line(g,[[-2,-17],[-12,-32]],3.6,'#ffe9b0');line(g,[[5,-17],[0,-31]],6,INK);line(g,[[5,-17],[0,-31]],3,'#ffe9b0');
    dot(g,6,-9,4.6,'#fff36b');dot(g,7.5,-9,2.2,'#5a0a0a');line(g,[[0,-15],[11,-12]],2.6,INK);dot(g,29,-7,1.6,'#5a0a0a');line(g,[[24,-10],[34,-18],[42,-14]],2.2,'#ffd23f')},
   boltstar(){for(const[w,c]of[[7,'#2f8fff'],[3,'#d8fbff']])for(let i=0;i<5;i++){g.save();g.rotate((i*72+36)*D);line(g,[[0,-8],[5,-15],[-3,-20],[3,-29]],w,c);g.restore()}dot(g,0,0,17,'#7fe9ff66');g.save();g.scale(1.55,1.55);blob(g,'M0 -12L3.5 -4L12 -3.5L5.5 2L8 11L0 6L-8 11L-5.5 2L-12 -3.5L-3.5 -4Z','#ffe23f',1.8);line(g,[[2,-6],[-2,0],[2.5,.5],[-1.5,6]],1.8,'#fff');g.restore()},
   poop(){blob(g,'M-19 15C-27 14 -27 3 -17 2C-23 -5 -14 -11 -8 -10C-11 -17 -2 -19 1 -27C8 -21 11 -16 7 -10C16 -11 21 -4 16 2C27 3 27 14 19 15Z','#8a5a2b',2.6);line(g,[[-13,8],[9,8]],3,'#b98046');line(g,[[-8,-3],[6,-3]],3,'#b98046');dot(g,-6,2,3.6,'#fff');dot(g,6,2,3.6,'#fff');dot(g,-5,2.5,1.7,INK);dot(g,7,2.5,1.7,INK)},
   star(){blob(g,'M0 -12L3.5 -4L12 -3.5L5.5 2L8 11L0 6L-8 11L-5.5 2L-12 -3.5L-3.5 -4Z','#ffd23f',2)}
  }[k];if(/^n\d$/.test(k)){g.font='800 46px "Be Vietnam Pro",sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=9;g.strokeStyle=INK;g.strokeText(k[1],0,2);g.fillStyle=['#ffd23f','#5fd07a','#4aa8ff','#ff7ab0'][k[1]%4];g.fillText(k[1],0,2)}P&&P();g.restore()}
