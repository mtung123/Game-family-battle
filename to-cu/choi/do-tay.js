// Đồ cầm tay, thú cưng và nhân vật giao việc. Không dùng three.js; tran.js truyền vào các hàm nó cần (H).
//   T.tay   { m, d, g } món đang cầm, null là tay không     T.xay  các khối búa xây đã đặt     T.thu  thú đang đi theo
import { DO } from '../xuong/mon.js';

const KHOI = 16; // số khối búa xây đặt được cùng lúc, quá thì khối cũ nhất biến mất
export const TOC = { vantruot: 1.45, xechay: 1.9 };

// ---- cầm lên, đặt xuống ----
export function cam(T, m) {
  if (T.tay) bo(T, 1); T.tay = { m, d: m.o.d, g: m.g, bat: m.o.d === 'denpin' ? 1 : 0, cho: .35, vung: 0, dung: 0 }; m.lay = 1; T.su.push({ loai: 'cam', m });
}
function bo(T, veCho) { // đổi món thì món cũ về chỗ ban đầu; xuống xe thì xe đứng lại đó
  const { m } = T.tay, o = T.toi; T.tay = null; m.lay = 0; m.dang = 1; if (veCho) m.dx = m.dz = m.dy = 0; else { m.dx = o.x - m.o.x; m.dz = o.z - m.o.z; m.dy = Math.max(0, o.san ?? o.y) - m.o.y; m.a = o.yaw; }
}

// ---- dùng món ----
const MUC = T => [...T.may.filter(m => !m.het && !m.ve), ...T.mon.filter(m => m.g.dong === 'tuan' && !m.an).map(m => ({ m, x: m.o.x + m.dx, y: m.o.y, z: m.o.z + m.dz, tuan: 1 }))];
function truoc(T, H, xa, goc) { // những ai đang ở trước mặt, gần nhất đứng đầu
  const o = T.toi; return MUC(T).map(q => ({ q, d: Math.hypot(q.x - o.x, q.z - o.z), l: Math.abs(H.goc(Math.atan2(q.x - o.x, q.z - o.z) - o.yaw)) })).filter(v => v.d < xa && (v.l < goc || v.d < .9) && Math.abs(v.q.y - o.y) < 2.2 && H.thay(T, o, v.q)).sort((a, b) => a.d - b.d).map(v => v.q);
}
function danh(T, H, q, n) { // trúng đòn: quái mất máu, máy khác thì đứng hình một lát
  if (q.tuan) { q.m.mat = (q.m.mat || 0) + n; if (q.m.mat >= 2) { const L = [q.m.i]; H.lamMon(T, 'an', L); T.su.push({ loai: 'doi', hanh: 'an', L }); H.ha(T, q); } else T.su.push({ loai: 'trung', m: q }); } else if (q.la === 'quai') H.trungQuai(T, q, n); else { if (q.mien > 0) return; H.dau(T, q); T.su.push({ loai: 'trung', m: q }); }
}
export function datKhoi(T, H, x, y, z) { // cũng dùng cho khối của bạn trong phòng
  const v = { x, z, y0: y, y1: y + 1, c: 1, s: 0, hw: .5, hd: .5, tron: 0, doc: 0, an: 0, id: T.soXay = (T.soXay || 0) + 1, m: { o: {}, g: {}, i: -1 } }; T.xay.push(v); T.vat.push(v);
  if (T.xay.length > KHOI) { const cu = T.xay.shift(); T.vat.splice(T.vat.indexOf(cu), 1); } H.doiLuoi(T);
}
function xay(T, H) {
  const o = T.toi, dx = Math.sin(o.yaw), dz = Math.cos(o.yaw); let i = Math.round(o.x + dx * 1.15), j = Math.round(o.z + dz * 1.15); if (Math.abs(i - o.x) < .84 && Math.abs(j - o.z) < .84) { if (Math.abs(dx) > Math.abs(dz)) i += Math.sign(dx); else j += Math.sign(dz); }
  const [bi, bj] = Math.abs(dx) > Math.abs(dz) ? [Math.sign(dx), 0] : [0, Math.sign(dz)], so = (x, z) => H.mat(T, x, z, o.y + 2.6)[0];
  if (T.luat.san === 'vuc') for (let n = 0; n < 4; n++) if (so(i + bi * n, j + bj * n) < o.y - 2.5) { i += bi * n; j += bj * n; break; } else if (Math.abs(so(i + bi * n, j + bj * n) - o.y) > .3) break; // đã có lối đi thì nối dài ra xa
  const san = so(i, j), y = san < o.y - 2.5 ? Math.round(o.y * 20) / 20 - 1 : san; // trước mặt là vực thì khối nằm ngang chân, làm thành cầu
  if (y > o.y + 2 || T.luat.san === 'dat' && Math.max(Math.abs(i), Math.abs(j)) > T.rong - .4 || MUC(T).some(q => Math.abs(q.x - i) < .8 && Math.abs(q.z - j) < .8 && Math.abs(q.y - y) < 1)) return; datKhoi(T, H, i, y, j); T.su.push({ loai: 'xay', x: i, y, z: j });
}
export function nhipTay(T, dt, vao, H) {
  const o = T.toi, t = T.tay; nhipThu(T, dt, H); if (!t) { vao.nem0 = vao.nem; return; } t.cho -= dt; t.vung = Math.max(0, t.vung - dt); t.dung = 0; const bam = vao.nem && !vao.nem0; vao.nem0 = vao.nem;
  if (t.d === 'denpin') { if (bam && t.cho <= 0) { t.bat = t.bat ? 0 : 1; t.cho = .2; T.su.push({ loai: 'bam' }); } if (t.bat) for (const q of truoc(T, H, 8, .45)) if (q.la === 'ma') q.lau = .3; return; } // ma chói mắt nên đi chậm
  if (!vao.nem || o.choang > 0) return;
  if (TOC[t.d]) { if (bam && t.cho <= 0) { bo(T, 0); T.su.push({ loai: 'bam' }); } return; }
  if (t.d === 'sungnuoc') { t.dung = 1; const L = truoc(T, H, 7.5, .5); if (L[0]) o.yaw += H.goc(Math.atan2(L[0].x - o.x, L[0].z - o.z) - o.yaw) * Math.min(1, dt * 12); if (t.cho <= 0) { t.cho = .28; T.su.push({ loai: 'phun' }); for (const q of L.slice(0, 3)) { const d = Math.hypot(q.x - o.x, q.z - o.z) || 1; if (!q.tuan) { q.x += (q.x - o.x) / d * .25; q.z += (q.z - o.z) / d * .25; q.lau = .6; } danh(T, H, q, .5); } } return; }
  if (t.cho > 0) return; t.vung = .28;
  if (t.d === 'kiem') { t.cho = .38; const L = truoc(T, H, 2.5, 1.5); if (L[0]) o.yaw = Math.atan2(L[0].x - o.x, L[0].z - o.z); T.su.push({ loai: 'chem' }); for (const q of L) danh(T, H, q, 2); } else if (t.d === 'buaxay') { t.cho = .3; xay(T, H); }
}

// ---- thú cưng: chạm thì đi theo, tối đa 3 bé. Có bé đi cùng thì nhặt xu và sao từ xa hơn ----
export function nhanThu(T, m) { if (T.thu.includes(m) || T.thu.length >= 3) return; m.lay = 1; m.tx = m.o.x; m.ty = m.o.y; m.tz = m.o.z; m.yaw = 0; T.thu.push(m); T.su.push({ loai: 'thu', m }); }
function nhipThu(T, dt, H) {
  const o = T.toi; T.thu.forEach((m, i) => {
    const a = o.yaw + Math.PI + (i - (T.thu.length - 1) / 2) * .9, gx = o.x + Math.sin(a) * 1.15, gz = o.z + Math.cos(a) * 1.15, d = Math.hypot(gx - m.tx, gz - m.tz), k = Math.min(1, dt * (d > 3 ? 7 : 4.5)), nh = Math.hypot(o.x - m.tx, o.z - m.tz);
    if (d > 14) { m.tx = gx; m.tz = gz; m.ty = o.y; } const vx = (gx - m.tx) * k, vz = (gz - m.tz) * k; m.chay = d > .35 ? 1 : 0; if (m.chay || nh < .7) { m.tx += vx; m.tz += vz; } m.yaw += H.goc((m.chay ? Math.atan2(vx, vz) : Math.atan2(o.x - m.tx, o.z - m.tz)) - m.yaw) * Math.min(1, dt * 9);
    const s = H.mat(T, m.tx, m.tz, Math.max(o.y, m.ty) + .5)[0], y = s > o.y - 2 ? s : o.y; m.ty += (y - m.ty) * Math.min(1, dt * 10); // qua vực thì bay ngang tầm chân mình
  });
}

// ---- nhân vật giao việc ----
export function noiChuyen(T, m, H) { // đang đứng cạnh m
  if (m.xongViec) return; const n = m.o.n || 0, co = T.xu - (T.xuDung || 0); if (n && co < n) { if (!m.daNoi) { m.daNoi = 1; T.su.push({ loai: 'noi', m }); } return; }
  m.xongViec = 1; if (n) { T.xuDung = (T.xuDung || 0) + n; T.su.push({ loai: 'viec', m }); } else T.su.push({ loai: 'noi', m }); H.phat(T, m, 'mo');
}
export const cauNoi = (T, m) => { const n = m.o.n || 0, co = Math.max(0, T.xu - (T.xuDung || 0)); return !n ? m.o.noi : m.xongViec ? 'Cảm ơn bạn nhiều nhé!' : `${m.o.noi} Mang cho mình ${n} đồng xu, bạn có ${Math.min(co, n)} rồi.`; };
export const tenNut = T => T.tay ? T.tay.d === 'denpin' && T.tay.bat ? 'Tắt đèn' : T.tay.g.tay : '';
