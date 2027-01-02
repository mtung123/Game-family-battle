// Giữ cả game trong máy để mở được khi không có mạng. build.mjs điền danh sách file và mã bản vào đây.
// Mỗi bản chỉ dùng khi đã tải đủ và đúng từng file, nên không bao giờ lẫn file cũ với file mới.
const BAN='a8a1faf105fb',FILES={"2d.html":"bd40ce9af4df","3d.html":"c1c32efbaefb","adv.js":"5e496e062822","adv3.js":"16eb28083e24","ai2.js":"306dc39d3dff","ai3.js":"65c61f345a88","bangers-400-latin-ext.woff2":"690a0565fe53","bangers-400-latin.woff2":"2bc90bd84c56","bangers-400-vietnamese.woff2":"8868c8aa4712","bevn-500-latin-ext.woff2":"e3798f6b4a2f","bevn-500-latin.woff2":"4994cf94b1c9","bevn-500-vietnamese.woff2":"3a44caf1cb8e","bevn-700-latin-ext.woff2":"0320066c173f","bevn-700-latin.woff2":"a60e689cb445","bevn-700-vietnamese.woff2":"d2679bb511c4","bevn-800-latin-ext.woff2":"2fa54f70cce6","bevn-800-latin.woff2":"81428cb1ce57","bevn-800-vietnamese.woff2":"add4c64279f8","canhdong.js":"eef50fce6ab8","canhnui.js":"6cec2b2d7556","canhsong.js":"7845580d9e68","chars.js":"3ad3a90e44cf","faces.webp":"5c0e0b6369f2","fx.js":"395789850257","game.js":"4b84916b5423","hanhtrinh.js":"2eb451df2adb","index.html":"2eb7323fe893","k-blk.js":"3da36d6de5c2","k-do.js":"203c23c0f521","k-rb.js":"58ab98374c29","k-rx.js":"e878dca625a7","khoi.js":"ed9e2e9aa329","look.js":"d2245bf29c4a","net.js":"968702418ef8","nui3.js":"7f3419eac5f2","peerjs.min.js":"4762aa733b17","people.js":"7173ae86654f","phong.css":"5aff6ada4924","props3d.js":"61ae13c27e6d","quest.js":"b677f56e18f9","room.js":"77c163f7f19b","royale.js":"897fee85643b","song3.js":"22fc841f985e","stage.js":"ecb2227f871b","style.css":"bb4aa412718b","three.module.min.js":"512c8b83df15","tudo.js":"11f103acec56","turn.js":"dd0e029cb96a","view.js":"a5e7217c6d3e","world.js":"28ef930b49af"},KHO='dccn-kho';
const key=f=>new URL(f+'?h='+FILES[f],registration.scope).href;
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
let filling;
function fill(){return filling||=(async()=>{const c=await caches.open(KHO),q=Object.keys(FILES);
  const one=async()=>{for(let f;f=q.shift();){const k=key(f);if(await c.match(k))continue;
    const r=await fetch(k,{cache:'no-store'});if(!r.ok)throw new Error(f+' '+r.status);const b=await r.arrayBuffer();
    if(hex(await crypto.subtle.digest('SHA-1',b)).slice(0,12)!==FILES[f])throw new Error(f+' chưa đúng bản');
    await c.put(k,new Response(b,{headers:{'Content-Type':r.headers.get('Content-Type')||''}}))}};
  await Promise.all([1,2,3,4].map(one))})().finally(()=>filling=null)}
addEventListener('install',e=>e.waitUntil(fill()));
addEventListener('activate',e=>e.waitUntil((async()=>{const c=await caches.open(KHO),ok=new Set(Object.keys(FILES).map(key));
  for(const r of await c.keys())if(!ok.has(r.url))await c.delete(r);await clients.claim()})()));
addEventListener('message',e=>{if(e.data==='len')return e.waitUntil(skipWaiting());
  if(e.data==='ban')e.waitUntil(fill().then(()=>1,()=>0).then(du=>e.source.postMessage({ban:BAN,du})))});
addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url),s=new URL(registration.scope);
  if(r.method!=='GET'||u.origin!==s.origin||!u.pathname.startsWith(s.pathname))return;
  const f=u.pathname.slice(s.pathname.length)||'index.html';if(!Object.hasOwn(FILES,f))return;
  e.respondWith(caches.open(KHO).then(c=>c.match(key(f))).then(m=>m||fetch(r)))});
