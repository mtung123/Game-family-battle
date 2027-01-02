// Ai đang ở trong tổ, ai ở phòng nào. Mỗi máy phát trạng thái của mình; không có máy chủ giữ hộ.
import { vaoTo } from './mang.js';
import { sach } from '../nv/doi.js';
import { tenSach } from './ho-so.js';
import { TRO } from './kho.js';
const IM = 9000, NHIP = 2500, DONG = 24;
export const CAU = ['Chào!', 'Chơi cùng nhé!', 'Theo mình nè', 'Đợi mình xíu', 'Hay quá!', 'Hihi', 'Cảm ơn nha', 'Tạm biệt!', 'Cho mình chơi với!', 'Ai rảnh không?', 'Vào phòng mình nhé', 'Chờ mình với', 'Giỏi ghê!', 'Chúc mừng nha!', 'Chơi lại nhé?', 'Mình thua rồi, hu hu', 'Không sao đâu', 'Xin lỗi nha', 'Mình đi ăn cơm đây', 'Mai chơi tiếp nhé'];
export const CHI = [['vay', 'Vẫy tay'], ['mung', 'Mừng'], ['nhay', 'Nhảy múa'], ['dap', 'Đập tay']];
const rid = () => [...crypto.getRandomValues(new Uint8Array(8))].map(b => (b % 36).toString(36)).join('');
export const nhom = { ban: new Map(), tram: 0, ma: '', doi: () => {}, coTin: () => {} };
const ta = { i: rid(), k: '', a: null, p: [0, 0, 0, 0, 0], s: '', r: '', h: null, o: [0, 0], c: 0, vao: Date.now() };
export { ta };
let day = null, n = 0, tDay = 0, tVi = 0, luot = 0, hen = 0;

const pos = p => Array.isArray(p) && p.length === 5 && p.every(Number.isFinite) ? [Math.max(-60, Math.min(60, p[0])), Math.max(-20, Math.min(60, p[1])), Math.max(-60, Math.min(60, p[2])), p[3] % 6.2832, p[4] ? 1 : 0] : null;
const phong = v => /^\d{4}$/.test(v) ? v : '';
function chuPhong(h) {
  if (!h || typeof h !== 'object') return null; const t = Object.hasOwn(TRO, String(h.g)) ? TRO[h.g] : null;
  return { g: t ? t.id : '', m: t?.map.some(m => m.id === h.m) ? h.m : '', go: Number.isSafeInteger(h.go) ? h.go : 0, c: /^\d{4,5}$/.test(h.c) ? h.c : '', v: Number.isFinite(h.v) ? h.v : 0 };
}
function nhan(m) {
  const i = m.i; if (typeof i !== 'string' || !/^[a-z0-9]{8}$/.test(i) || i === ta.i || !Number.isSafeInteger(m.n)) return;
  let b = nhom.ban.get(i); if (b && m.n <= b.n) return;
  if (m.t === 'b') { if (b) { nhom.ban.delete(i); nhom.doi(); } return; }
  if (!b) { if (m.t !== 'f' || nhom.ban.size >= DONG) return; b = { i, n: 0, p: [0, 0, 0, 0, 0], k: '', s: '', r: '', h: null, o: [0, 0] }; }
  b.n = m.n; b.at = Date.now(); const p = pos(m.p); if (p) b.p = p; if (m.t !== 'f') return;
  const k = tenSach(m.k); if (!k) return; const nv = sach(m.a), key = JSON.stringify(nv), r = phong(m.r), h = chuPhong(m.h), s = ['nha', 'map', 'xuong'].includes(m.s) || Object.hasOwn(TRO, String(m.s)) ? m.s : '';
  if (Number.isSafeInteger(m.c) && m.c !== b.c) { if (b.c !== undefined) nhom.coTin(); b.c = m.c; } // bạn vừa nhắn tin: chỉ là lời nhắc, tin thật lấy từ máy chủ
  const o = Array.isArray(m.o) && m.o.every(Number.isSafeInteger) && m.o[0] >= 0 && m.o[0] < CAU.length + CHI.length ? m.o : b.o;
  const moi = !nhom.ban.has(i), sau = JSON.stringify([k, key, r, h, s]), khac = moi || sau !== b.sau; if (!moi && o[1] !== b.o[1]) b.noi = { c: o[0], at: Date.now() };
  Object.assign(b, { k, a: nv, ak: key, r, h, s, o, sau }); if (moi) { nhom.ban.set(i, b); phat(); } if (khac) nhom.doi();
}
const gui = o => day?.gui({ i: ta.i, n: ++n, ...o });
// gửi cả trạng thái; gọi dồn dập thì gộp lại
export function phat() { clearTimeout(hen); hen = setTimeout(() => { tDay = Date.now(); gui({ t: 'f', k: ta.k, a: ta.a, p: ta.p, s: ta.s, r: ta.r, h: ta.h, o: ta.o, c: ta.c }); }, 60); }
export async function vao(ma) {
  const l = ++luot; ra(); luot = l; nhom.ma = ma; if (!ma) return nhom.doi();
  const d = await vaoTo(ma, nhan, so => { nhom.tram = so; if (so) phat(); nhom.doi(); }); if (l !== luot) return d.dong(); day = d; nhom.doi();
}
export function ra() { luot++; if (day) { const d = day; gui({ t: 'b' }); day = null; setTimeout(() => d.dong(), 300); } ta.r = ''; ta.h = null; nhom.ma = ''; nhom.tram = 0; nhom.ban.clear(); }
addEventListener('pagehide', () => gui({ t: 'b' })); addEventListener('pageshow', e => { if (e.persisted) phat(); });
let cu = ''; setInterval(() => {
  if (!day) return; const t = Date.now(); let mat = 0;
  for (const [i, b] of nhom.ban) if (t - b.at > IM) { nhom.ban.delete(i); mat = 1; } if (mat) nhom.doi();
  const q = ta.p.map(v => +v.toFixed(2)).join(); if (t - tDay > NHIP) phat(); else if (q !== cu && t - tVi > 150) { tVi = t; cu = q; gui({ t: 'p', p: ta.p.map(v => +v.toFixed(2)) }); }
}, 80);

export const noi = c => { ta.o = [c, ta.o[1] + 1]; phat(); };
export const baoTin = () => { ta.c++; phat(); };
// ---- phòng ----
export const trongPhong = r => [...nhom.ban.values()].filter(b => b.r === r);
// hai người cùng giữ một mã (hiếm): ai mở trước là chủ
export function chu() { if (!ta.r) return null; const L = [...trongPhong(ta.r).filter(b => b.h), ...(ta.h ? [{ ...ta, toi: 1 }] : [])]; return L.sort((a, b) => a.h.v - b.h.v || (a.i < b.i ? -1 : 1))[0] || null; }
export const phongMo = () => [...nhom.ban.values()].filter(b => b.h && b.r);
export function moPhong(g = '', m = '') { const co = new Set([...nhom.ban.values()].map(b => b.r)); let c; do c = String(1000 + crypto.getRandomValues(new Uint16Array(1))[0] % 9000); while (co.has(c)); ta.r = c; ta.h = { g, m, go: 0, c: '', v: Date.now() }; phat(); nhom.doi(); return c; }
export function vaoPhong(c) { if (!phong(c)) return false; ta.r = c; ta.h = null; phat(); nhom.doi(); return true; }
export function roiPhong() { ta.r = ''; ta.h = null; phat(); nhom.doi(); }
export function suaPhong(o) { if (ta.h) { Object.assign(ta.h, o); phat(); nhom.doi(); } }
// chủ phòng rời đi thì người ở lại có mã nhỏ nhất lên thay
export function kePhong() { if (!ta.r || ta.h || chu()) return false; const L = trongPhong(ta.r); if (!L.length || L.some(b => b.i < ta.i)) return false; ta.h = { g: '', m: '', go: 0, c: '', v: Date.now() }; phat(); nhom.doi(); return true; }
