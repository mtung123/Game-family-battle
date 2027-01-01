/* Khởi động: giữ lại ván đang chơi khi trang được cập nhật. */
const ro=new ResizeObserver(()=>layout());
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S,A}));
try{applySave(JSON.parse(localStorage.getItem('banhgung')||'{}'))}catch{}
let invite='';if(location.hash){const h=location.hash;const m=/^#phong=(\d{5})$/.exec(h);if(m)invite=m[1];if(h.startsWith('#tiem=')&&!localStorage.getItem('banhgung')){const d=unpack(decodeURIComponent(h.slice(6)));if(d)applySave(d)}if(ONWEB)history.replaceState(null,'',location.pathname)}
S.me??=okMe({});dayTick();save();
const start=d=>{const o=d?.S;if(o?.v===V&&VIEW[o.scene]){S={...S,...o};if(S.scene==='run')S.scene='path';if(['clean','lobby','wait','net'].includes(S.scene)||S.net){S.net=0;S.scene='title'}}if(invite){S.inv=invite;S.scene='net'}setSea(S.sea);if(S.busy&&STEP[S.scene]&&S.scene!=='deco')next();else go(S.scene);ro.observe(document.body);document.fonts?.ready.then(layout);requestAnimationFrame(frame)};
hot?.ready?hot.ready(start):start(hot?.data);
