// Món tự ghép: nhiều món gom lại thành một món có tên, cất trong "Đồ của mình", gửi bạn bằng mã hay link, hoặc đưa vào kho của tổ.
//   { id, ten, tac: biệt danh người làm, do: [món, toạ độ tính từ tâm đáy] }
// Đặt vào map thì bung ra thành các món thường mang chung số nhóm g, nên trò chơi không cần biết gì về món ghép, và sửa bản của mình không đụng tới món gốc.
import * as HS from '../js/ho-so.js';
import { DO, dung, sachMonChoi, sachMonGhep, MON_GHEP } from './mon.js';
import { sachMon } from './do.js';

const tr = v => Math.round(v * 100) / 100, rid = () => 'g' + [...crypto.getRandomValues(new Uint8Array(10))].map(b => (b % 36).toString(36)).join('');
export const TOI_DA = MON_GHEP.kho;
// ---- nhóm trong map ----
export const nhom = (b, i) => { const g = b.do[i]?.g; return g ? b.do.flatMap((o, j) => o.g === g ? [j] : []) : b.do[i] ? [i] : []; };
export function soMoi(b) { const co = new Set(b.do.map(o => o.g)); for (let g = 1; g < 100; g++) if (!co.has(g)) return g; return 0; }
// xoay (độ), phóng (lần), dời (x, y, z) cả nhóm quanh tâm đáy. Trả về danh sách món đã đổi
export const tam = L => { const k = (a, f) => f(...L.map(o => o[a])), x = (k('x', Math.min) + k('x', Math.max)) / 2, z = (k('z', Math.min) + k('z', Math.max)) / 2; return { x, z, y: k('y', Math.min) }; };
export function bien(L, { xoay = 0, phong = 1, x = 0, y = 0, z = 0 }, T = tam(L)) {
  const a = xoay * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  return L.map(o => { const u = (o.x - T.x) * phong, w = (o.z - T.z) * phong, r = { ...o, x: tr(T.x + u * c + w * s + x), z: tr(T.z + w * c - u * s + z), y: tr(T.y + (o.y - T.y) * phong + y), r: ((o.r || 0) + xoay + 360) % 360 }; if (phong !== 1) { if (o.s) r.s = o.s.map(v => tr(v * phong)); else r.t = tr(o.t * phong); } return r; });
}
// Đổi nhiều món cùng lúc: chỉ nhận khi món nào cũng nằm đúng chỗ muốn đặt, để hình không bị méo lúc chạm rìa sân
export function vua(L, kieu) {
  return L.every(o => { const m = sachMon(o, kieu), g = (a, b) => Math.abs((a || 0) - (b || 0)) < .03; return m && g(m.x, o.x) && g(m.y, o.y) && g(m.z, o.z) && g(m.t, o.s ? 1 : o.t ?? 1) && g((m.r - o.r) % 360, 0) && (!o.s || !m.s || m.s.every((v, i) => g(v, o.s[i]))); });
}
// ---- gom và đặt ----
export function gom(L, ten) {
  const M = L.filter(o => !DO[o.d].mot).slice(0, MON_GHEP.do); if (!M.length) return null; const t = tam(M);
  return sachMonGhep({ id: rid(), ten, tac: HS.toi()?.ten || '', do: M.map(o => { const { g, ...m } = o; return { ...m, x: o.x - t.x, y: o.y - t.y, z: o.z - t.z }; }) });
}
export const hop = (m, b) => m.do.every(o => dung(o.d, b.kieu, b.che || ''));
// các món để thêm vào map tại (x, y, z). Món có nút và cửa đi kèm thì đổi sang màu dây còn trống để không lẫn với món khác
export function rai(m, b, p) {
  const g = soMoi(b), co = new Set(b.do.map(o => o.k).filter(Boolean)), doi = {}, dem = {}; for (const o of m.do) if (o.k) dem[o.k] = (dem[o.k] || 0) + 1;
  for (const k in dem) { doi[k] = +k; if (dem[k] > 1 && co.has(+k)) for (let n = 1; n < 10; n++) if (!co.has(n) && !dem[n]) { doi[k] = n; co.add(n); break; } }
  return m.do.map(o => ({ ...o, x: tr(o.x + p.x), y: tr(o.y + (p.y || 0)), z: tr(o.z + p.z), ...(o.k ? { k: doi[o.k] } : {}), ...(g && m.do.length > 1 ? { g } : {}) }));
}
export const rong = m => Math.max(.5, ...m.do.map(o => Math.hypot(o.x, o.z) + (o.s ? Math.max(o.s[0], o.s[2]) / 2 : DO[o.d].r * o.t)));
// ---- kho của mình: theo tài khoản, chưa có người chơi thì cất tạm trên máy ----
const TAM = 'tocu-xuong-mon', docTam = () => { try { return (JSON.parse(localStorage.getItem(TAM) || '[]') || []).map(sachMonGhep).filter(Boolean); } catch { return []; } };
const ghi = f => { if (HS.toi()) return HS.sua(h => { h.mon = f(h.mon || []); return true; }); try { localStorage.setItem(TAM, JSON.stringify(f(docTam()))); return true; } catch { return false; } };
export const tatCa = () => HS.toi()?.mon || docTam();
export function cat(m) { // ghi đè nếu đã có, thêm vào đầu nếu chưa. false: kho đầy
  const s = sachMonGhep(m), L = tatCa(); if (!s || !L.some(x => x.id === s.id) && L.length >= TOI_DA) return false;
  ghi(K => K.some(x => x.id === s.id) ? K.map(x => x.id === s.id ? s : x) : [s, ...K]); return tatCa().some(x => x.id === s.id);
}
export const lay = m => cat({ ...m, id: rid() }); // lấy món của người khác thành bản riêng của mình
export const bo = id => ghi(K => K.filter(x => x.id !== id));
// ---- mã và link gửi bạn: nén lại cho ngắn ----
const nen = async (u, K) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(K)).arrayBuffer());
export async function maMon(m) {
  const g = [m.ten, m.tac, m.do.map(o => { const { d, x, y, z, ...k } = o; if (k.t === 1) delete k.t; if (!k.r) delete k.r; return [d, x, y, z, ...(Object.keys(k).length ? [k] : [])]; })];
  const u = await nen(new TextEncoder().encode(JSON.stringify(g)), new CompressionStream('deflate-raw')); return 'TCM1.' + btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export async function docMa(v) { // nhận cả mã lẫn link; mã hỏng thì báo lỗi
  const s = /TCM1\.[\w-]+/.exec(String(v).replace(/\s+/g, ''))?.[0]; if (!s || s.length > 20000) throw new Error('mã');
  const u = Uint8Array.from(atob(s.slice(5).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), D = new DecompressionStream('deflate-raw'), w = D.writable.getWriter(); w.write(u).catch(() => {}); w.close().catch(() => {});
  let t = '', n = 0; const giai = new TextDecoder(), r = D.readable.getReader(); for (;;) { const { done, value } = await r.read(); if (done) break; if ((n += value.length) > 60000) { r.cancel(); throw new Error('mã'); } t += giai.decode(value, { stream: true }); }
  const [ten, tac, L] = JSON.parse(t), m = sachMonGhep({ id: rid(), ten, tac, do: (Array.isArray(L) ? L : []).map(([d, x, y, z, k]) => ({ t: 1, r: 0, ...k, d, x, y, z })) }); if (!m) throw new Error('mã'); return m;
}
// ---- kho của tổ, trên máy chủ (may-chu/src/kho-do.js). Chỉ người đăng nhập và đang ở trong tổ mới thấy ----
const MAY = window.TOCU_MAYCHU ?? 'https://to-cu.to-cu.workers.dev';
const CHU = { 'chua-dang-nhap': 'Bạn cần đăng nhập tài khoản ở sảnh để dùng kho của tổ.', 'chua-co-to': 'Bạn chưa vào tổ nào. Về sảnh, bấm Tổ để tạo hoặc vào tổ nhé.', day: 'Kho của tổ đầy rồi. Bỏ bớt món cũ của bạn nhé.', 'nhieu-qua': 'Hôm nay bạn đưa nhiều món rồi, mai đưa tiếp nhé.', 'khong-co': 'Kho của tổ sắp mở. Giờ bạn gửi mã hoặc link cho bạn nhé.' };
async function goi(o) {
  let t = ''; try { t = JSON.parse(localStorage.getItem('tocu-mc') || 'null')?.[HS.toi()?.id]?.the || ''; } catch { /* bỏ qua */ } if (!t) throw new Error(CHU['chua-dang-nhap']); let r, j;
  try { r = await fetch(MAY + '/kho-do', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + t }, body: JSON.stringify(o), signal: AbortSignal.timeout?.(15000) }); j = await r.json(); } catch { throw new Error('Mạng chập chờn, bạn thử lại nhé.'); }
  if (!r.ok) throw new Error(CHU[j.loi] || 'Chưa làm được, bạn thử lại sau nhé.'); return j;
}
// [{ ...món, cua: 1 nếu do mình đưa lên }]
export const xemTo = async () => (await goi({ viec: 'xem' })).mon.flatMap(x => { const m = sachMonGhep(x); return m ? [{ ...m, cua: x.cua ? 1 : 0 }] : []; });
export const duaTo = m => goi({ viec: 'dua', mon: m });
export const boTo = id => goi({ viec: 'bo', id });
