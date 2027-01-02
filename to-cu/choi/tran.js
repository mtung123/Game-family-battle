// Máy chơi chung cho mọi kiểu game trong xuong/the.js. Không dùng three.js, không đụng tới trang, nên chạy thử được bằng node.
// taoTran(b) nhận bản nháp map { the, tham, do, nhe }, mỗi khung hình gọi buoc(T, dt, vao) rồi đọc T để vẽ.
//   vao: { x, z } hướng chạy trên mặt đất (dài tối đa 1), nhay, nem. T.su: các việc vừa xảy ra để phát tiếng và hiện chữ.
import { DO, vatChoi } from '../xuong/mon.js';
import { THE, ngau } from '../xuong/the.js';
import { luatCua, coHai } from '../xuong/luat.js';
import { cam, nhanThu, noiChuyen, nhipTay, datKhoi, TOC } from './do-tay.js';

const TAU = Math.PI * 2, R = .32, CAO = 1.4, BUOC = .42, NHANH = 5, NHAY = 7.3, NANG = 18;
export const goc = a => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI;

// ---- khối chắn ----
const trong = (v, x, z, le) => { const dx = x - v.x, dz = z - v.z, u = dx * v.c - dz * v.s, w = dx * v.s + dz * v.c; return v.tron ? Math.hypot(u, w) <= v.tron + le : Math.abs(u) <= v.hw + le && Math.abs(w) <= v.hd + le; };
function mat(T, x, z, y) { // mặt đứng được cao nhất dưới chân
  let cao = T.luat.san === 'dat' ? 0 : -50, tren = null;
  for (const v of T.vat) { if (v.an || !trong(v, x, z, .14)) continue; const t = v.doc ? v.y0 + (v.y1 - v.y0) * Math.max(0, Math.min(1, (((x - v.x) * v.c - (z - v.z) * v.s) / v.hw + 1) / 2)) : v.y1; if (t <= y + BUOC && t > cao) { cao = t; tren = v; } }
  return [cao, tren];
}
function chan(T, o) { // đẩy ra khỏi tường
  for (const v of T.vat) {
    if (v.an || v.doc || v.y1 <= o.y + BUOC || v.y0 >= o.y + CAO) continue;
    const dx = o.x - v.x, dz = o.z - v.z, u = dx * v.c - dz * v.s, w = dx * v.s + dz * v.c; let nu = u, nw = w;
    if (v.tron) { const r = Math.hypot(u, w) || .001, q = v.tron + R; if (r >= q) continue; nu = u / r * q; nw = w / r * q; }
    else { const a = v.hw + R - Math.abs(u), b = v.hd + R - Math.abs(w); if (a <= 0 || b <= 0) continue; if (a < b) nu += Math.sign(u || 1) * a; else nw += Math.sign(w || 1) * b; }
    o.x = v.x + nu * v.c + nw * v.s; o.z = v.z - nu * v.s + nw * v.c; o.cham = v;
  }
}
// từ a nhìn thấy b không, chỉ tính vật cao quá đầu
export function thay(T, a, b) {
  const dx = b.x - a.x, dz = b.z - a.z, n = Math.ceil(Math.hypot(dx, dz) / .4); if (n > 200) return false;
  for (let i = 1; i < n; i++) { const x = a.x + dx * i / n, z = a.z + dz * i / n; for (const v of T.cao) if (!v.an && trong(v, x, z, 0)) return false; } return true;
}

// ---- lưới đường đi cho máy: ô vuông .8 mét ----
const O = .8;
function taoLuoi(T) {
  const n = Math.ceil(T.bien * 2 / O), L = new Uint8Array(n * n), o = T.bien;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = (j + .5) * O - o, z = (i + .5) * O - o; for (const v of T.vat) if (!v.doc && !v.an && !v.cua && v.y0 < 1.2 && v.y1 > BUOC && trong(v, x, z, .36)) { if (v.y1 > 1.15) { L[i * n + j] = 1; break; } L[i * n + j] = 2; } }
  return { n, L, o };
}
const oCua = (G, x, z) => { const k = v => Math.max(0, Math.min(G.n - 1, Math.floor((v + G.o) / O))); return k(z) * G.n + k(x); }, tamO = (G, i) => ({ x: (i % G.n + .5) * O - G.o, z: (Math.floor(i / G.n) + .5) * O - G.o });
const KE = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
function gan(G, i) { if (G.L[i] !== 1) return i; for (let r = 1; r < 5; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const x = i % G.n + a, y = Math.floor(i / G.n) + b; if (x >= 0 && y >= 0 && x < G.n && y < G.n && G.L[y * G.n + x] !== 1) return y * G.n + x; } return i; }
function loang(G, x, z) { // khoảng cách tới (x, z) từ mọi ô
  const D = new Int16Array(G.n * G.n).fill(-1), Q = new Int32Array(G.n * G.n), s = gan(G, oCua(G, x, z)); let d = 0, c = 1; Q[0] = s; D[s] = 0;
  while (d < c) { const i = Q[d++], x0 = i % G.n, y0 = Math.floor(i / G.n); for (let k = 0; k < 4; k++) { const a = x0 + KE[k][0], b = y0 + KE[k][1]; if (a < 0 || b < 0 || a >= G.n || b >= G.n) continue; const j = b * G.n + a; if (D[j] < 0 && G.L[j] !== 1) { D[j] = D[i] + 1; Q[c++] = j; } } } return D;
}
function xuong(G, D, o) { // bước kế tiếp để tới gần hơn
  const i = gan(G, oCua(G, o.x, o.z)), x0 = i % G.n, y0 = Math.floor(i / G.n); let t = i, m = D[i] < 0 ? 1e9 : D[i];
  const mo = (a, b) => a >= 0 && b >= 0 && a < G.n && b < G.n && G.L[b * G.n + a] !== 1;
  for (const [a, b] of KE) { if (!mo(x0 + a, y0 + b) || a && b && (!mo(x0 + a, y0) || !mo(x0, y0 + b))) continue; const j = (y0 + b) * G.n + x0 + a, v = D[j] < 0 ? 1e9 : D[j] + (a && b ? -.4 : 0); if (v < m) { m = v; t = j; } } return tamO(G, t);
}

// ---- dựng trận ----
export function taoTran(b, { online = 0, hat = Date.now() } = {}) {
  const the = THE[b.the], tham = b.tham, luat = { ...the.luat(tham) }, L = b.do, T = { the: b.the, tham, luat, t: 0, gio: 0, pha: 'cho', kq: null, su: [], vat: [], mon: [], mon0: [], may: [], bong: [], sao: 0, tongSao: 0, diem: 0, xu: 0, dot: 0, bo: luatCua(b), xongThe: new Set(), rnd: ngau(hat), online, tay: null, xay: [], thu: [], nang: b.nhe ? NANG * .55 : NANG };
  if (online) luat.may = ''; if (T.bo.some(c => c.thi === 'quai') && luat.san === 'dat') luat.nem = luat.goi = 1; if (luat.nem && (!online || luat.goi)) T.nem = 0;
  luat.canSao = T.bo.some(c => c.neu === 'saodu' || c.khi === 'sao' && !c.n); T.coDiem = T.bo.some(c => ['diem', 'nhieudiem'].includes(c.thi) || c.khi === 'diem' || c.neu?.startsWith('diem')) || L.some(o => DO[o.d].diem);
  T.bien = Math.min(46, Math.max(tham.rong || 0, ...(tham.rong ? [] : L.map(o => Math.max(Math.abs(o.x), Math.abs(o.z)) + 4)), 8)); T.rong = tham.rong || T.bien;
  L.forEach((o, i) => {
    const g = DO[o.d], a = o.r * Math.PI / 180, m = { o, g, i, c: Math.cos(a), s: Math.sin(a), dx: 0, dz: 0, dy: 0, a: 0, lech: (o.x * .37 + o.z * .23) % 1, an: 0, lay: 0 };
    T.mon0.push(m); if (o.d === 'xuatphat') T.xpMon = m; if (g.cham === 'sao' && !g.diem) T.tongSao++; if (g.mo) { m.tu = !dieuKhien(T, L, o); m.mo = m.tu && g.mo === 'chay' ? 1 : 0; m.moT = 0; } m.tt = 0; if (!(tham.rong && Math.max(Math.abs(o.x), Math.abs(o.z)) > tham.rong + 3)) for (const v of vatChoi(o)) { v.m = m; v.gx = v.x; v.gz = v.z; v.gy0 = v.y0; v.gy1 = v.y1; v.cua = g.mo === 'truot' && v.dg && m.tu; T.vat.push(v); } m.rieng = T.bo.some(c => ['an', 'hien', 'mo', 'dong'].includes(c.thi) && trungMon(c.td, c.tk, o)); m.nghe = !g.cham && T.bo.some(c => c.khi === 'cham' && trungMon(c.d, c.k, o)); if (g.dong || g.cham || g.mo || m.rieng || m.nghe) T.mon.push(m);
  });
  T.cao = T.vat.filter(v => v.y1 > 1.3 && v.y0 < 1.1 && !v.m.g.dong && !v.m.g.trong && !v.cua); T.nuoc = L.filter(o => DO[o.d].nen === 'nuoc').map(o => ({ o, c: Math.cos(o.r * Math.PI / 180), s: Math.sin(o.r * Math.PI / 180) }));
  const xp = L.find(o => o.d === 'xuatphat') || { x: 0, z: 0, y: luat.san === 'vuc' ? 3 : 0, r: 0 }; T.xp = { x: xp.x, z: xp.z, y: xp.y + .05, yaw: xp.r * Math.PI / 180 + Math.PI / 2 };
  // mốc xếp theo thứ tự đặt; cúp đứng trước vạch đích nếu có cả hai
  T.moc = T.mon.filter(m => m.g.cham === 'moc'); T.dich = T.mon.find(m => m.o.d === 'cup') || T.mon.find(m => m.g.cham === 'dich') || null; if (!T.moc.length && !luat.canSao) luat.thuTu = 0;
  T.toi = nguoi(T, T.xp, 0); T.toi.la = 'toi'; T.mang = T.coMang = tham.mang || 0; T.con = tham.giay || 0; if (luat.dem) T.dem = luat.dem;
  if (luat.may || luat.goi) { T.luoi = taoLuoi(T); T.caiMay = 1; if (luat.may) datMay(T); }
  if (luat.thang === 'dot') { T.o = L.filter(o => o.d === 'oquai'); T.choDot = 2.5; } else T.o = L.filter(o => o.d === 'oquai');
  return T;
}
const nguoi = (T, p, k) => ({ x: p.x, y: p.y || 0, z: p.z, vx: 0, vz: 0, vy: 0, yaw: p.yaw || 0, dat: true, di: 0, nhanh: 0, choang: 0, mien: 0, moc: 0, vong: 1, hs: { ...p }, cho: 0, dem: 0, k });
const su = (T, loai, o = {}) => T.su.push({ loai, ...o });
const SUC = [[3.5, 4.2, 4.8], [3.6, 4.2, 4.7], [3.1, 3.9, 4.6], [3.2, 3.9, 4.5]]; // tốc độ máy theo sức: đua, đuổi, chạy trốn, tìm
function datMay(T) {
  const { may } = T.luat, n = may === 'quai' ? 0 : T.tham.may || 0, G = T.luoi, suc = T.tham.suc || 0;
  for (let i = 0; i < n; i++) {
    const m = nguoi(T, T.xp, i); m.la = may; m.i = i; m.suc = suc;
    if (may === 'dua') { const w = (i % 2 ? 1 : -1) * (1 + Math.floor(i / 2) * 1.1); m.x += -Math.sin(T.xp.yaw + Math.PI / 2) * w; m.z += -Math.cos(T.xp.yaw + Math.PI / 2) * w; m.v = SUC[0][suc] * (.93 + T.rnd() * .14); }
    else {
      const D = T.D0 ??= loang(G, T.xp.x, T.xp.z), xa = []; let max = 0; for (let j = 0; j < D.length; j++) if (D[j] > max) max = D[j]; for (let j = 0; j < D.length; j++) if (D[j] > (may === 'chay' ? .3 : .6) * max && G.L[j] === 0) xa.push(j);
      const c = may === 'tim' ? T.xp : may === 'tron' ? choNap(T, T.xp, m) : tamO(G, xa[Math.floor(T.rnd() * xa.length)] ?? 0); m.x = c.x + (may === 'tim' ? 1.4 * (i + 1) * (i % 2 ? 1 : -1) : 0); m.z = c.z; m.v = SUC[may === 'chay' ? 2 : may === 'duoi' ? 1 : 3][suc]; if (may === 'ma') m.v = [2, 2.5, 3.1][suc];
    }
    m.hs = { x: m.x, y: 0, z: m.z, yaw: m.yaw }; T.may.push(m);
  }
}
function choNap(T, mat0, m) { // chỗ khuất mắt, sát vật chắn, chưa ai nấp
  const G = T.luoi, D = T.D0 ??= loang(G, T.xp.x, T.xp.z); let t = null, d0 = -1;
  for (let k = 0; k < 90; k++) { const i = Math.floor(T.rnd() * G.L.length); if (G.L[i] || D[i] < 8) continue; const c = tamO(G, i), sat = KE.some(([a, b]) => G.L[i + a + b * G.n] === 1); if (!sat || thay(T, mat0, c) || T.may.some(q => q !== m && Math.hypot((q.nap || q).x - c.x, (q.nap || q).z - c.z) < 3)) continue; const d = D[i] + T.rnd() * 14; if (d > d0) { d0 = d; t = c; } }
  for (let k = 0; !t && k < 200; k++) { const i = Math.floor(T.rnd() * G.L.length); if (!G.L[i] && D[i] > 4) t = tamO(G, i); } return t || { x: T.rong - 2, z: T.rong - 2 };
}

// ---- thân người: chạy, nhảy, rơi, đứng trên bệ trôi ----
function dong(T, o, vx, vz, nhay, dt) {
  const nc = o.la === 'toi' && T.nuoc.find(({ o: q, c, s }) => { const dx = o.x - q.x, dz = o.z - q.z; return Math.abs(dx * c - dz * s) < q.s[0] / 2 && Math.abs(dx * s + dz * c) < q.s[2] / 2 && o.y + .55 > q.y && o.y + .55 < q.y + q.s[1]; }); o.boi = nc ? 1 : 0;
  if (o.lau > 0) { o.lau -= dt; vx *= .45; vz *= .45; } if (o.nhe > 0) o.nhe -= dt; if (nc) { vx *= .6; vz *= .6; }
  if (o.choang > 0) { o.choang -= dt; vx = vz = 0; nhay = 0; } if (o.nhanh > 0) { o.nhanh -= dt; vx *= 1.65; vz *= 1.65; } if (o.mien > 0) o.mien -= dt;
  const k = Math.min(1, dt * (o.dat ? o.tren?.m.g.nen === 'bang' ? 1.7 : o.la === 'toi' && TOC[T.tay?.d] ? 4 : 14 : 7)); o.vx += (vx - o.vx) * k; o.vz += (vz - o.vz) * k; const l = Math.hypot(vx, vz); o.di = l > .3 ? 1 : 0; if (o.di) o.yaw += goc(Math.atan2(vx, vz) - o.yaw) * Math.min(1, dt * 14);
  o.x += o.vx * dt; o.z += o.vz * dt; if (o.tren?.m.g.dong === 'troi' && o.dat) { o.x += o.tren.m.vx * dt; o.z += o.tren.m.vz * dt; }
  o.cham = null; chan(T, o); const B = T.rong - R; if (T.luat.san === 'dat') { o.x = Math.max(-B, Math.min(B, o.x)); o.z = Math.max(-B, Math.min(B, o.z)); }
  // bấm nhảy sớm một chút hay vừa bước hụt vẫn nhảy được
  o.cho = nhay ? .13 : o.cho - dt; o.hut = o.dat ? .12 : o.hut - dt; if (nc) { if (nhay) { o.vy = o.y + 1.1 > nc.o.y + nc.o.s[1] ? NHAY * .95 : 3.6; o.dat = false; o.cho = 0; if (o.la === 'toi') su(T, 'nhay'); } } else if (o.cho > 0 && o.hut > 0) { o.vy = NHAY; o.dat = false; o.giam = 1; o.cho = o.hut = 0; if (o.la === 'toi') su(T, 'nhay'); }
  if (nc && o.vy < 4) o.vy += (-1.2 - o.vy) * Math.min(1, dt * 2.5); else o.vy = Math.max(-22, o.vy - T.nang * (o.nhe > 0 ? .5 : 1) * dt); let y = o.y + o.vy * dt;
  if (o.vy > 0) for (const v of T.vat) if (!v.an && !v.doc && v.y0 >= o.y + CAO - .05 && v.y0 < y + CAO && trong(v, o.x, o.z, .1)) { o.vy = 0; y = v.y0 - CAO; }
  const [d, v] = mat(T, o.x, o.z, o.y); if (y <= d || o.dat && o.vy <= 0 && o.y - d < BUOC + .03) { y = d; o.vy = 0; o.dat = true; o.giam = 0; o.tren = v; } else { o.dat = false; if (o.vy < 0) o.tren = null; } o.y = y;
}
const hoiSinh = (T, o) => { Object.assign(o, { x: o.hs.x, y: o.hs.y, z: o.hs.z, yaw: o.hs.yaw ?? o.yaw, vx: 0, vy: 0, vz: 0, dat: true, tren: null, mien: 1.5, nhanh: 0, choang: 0, lau: 0 }); };
function dau(T, o, roi) { if (o.mien > 0 && !roi) return; if (roi) hoiSinh(T, o); else { o.choang = 1.1; o.mien = 2.4; } } // máy bị đau thì đứng hình một lát
// ---- thẻ luật (xuong/luat.js): có việc gì xảy ra với người chơi thì gọi no(), thẻ nào khớp thì làm theo ----
const trungMon = (d, k, o) => (!d || d === o.d || d === 'bay' && DO[o.d].cham === 'dau') && (!k || k === o.k);
// món có mo (cửa, thang máy, bệ trôi) đang có nút, chìa khoá hay thẻ nào điều khiển không; không có thì nó tự chạy
const dieuKhien = (T, L, o) => o.k && L.some(q => q.k === o.k && ['nut', 'noi'].includes(DO[q.d].cham)) || T.bo.some(c => (c.thi === 'mo' || c.thi === 'dong') && trungMon(c.td, c.tk, o));
const du = (T, c) => { switch (c.neu) { case undefined: return true; case 'saodu': return T.sao >= T.tongSao; case 'diemtu': return T.diem >= c.nn; case 'diemduoi': return T.diem < c.nn; case 'mangduoi': return T.mang > 0 && T.mang < c.nn; case 'henxui': return T.rnd() * c.nn < 1; } return false; };
function no(T, khi, e = {}) { // trả về 0 nếu không thẻ nào chạy, 2 nếu có thẻ gây hại
  let r = 0; for (const c of T.bo) {
    if (c.khi !== khi || khi === 'cham' && !trungMon(c.d, c.k, e.m.o) || khi === 'sao' && T.sao !== (c.n || T.tongSao) || khi === 'ha' && T.ha !== c.n) continue;
    if (!du(T, c)) { if (c.neu === 'saodu' && T.t - (T.nhacSao ?? -9) > 4) { T.nhacSao = T.t; su(T, 'thieusao', { con: T.tongSao - T.sao }); } continue; }
    r = Math.max(r, coHai(c) ? 2 : 1); lam(T, c, khi, e); if (T.pha === 'xong') break;
  } return r;
}
function lam(T, c, khi, e) {
  const o = T.toi; switch (c.thi) {
    case 'diem': T.diem = Math.max(0, T.diem + c.tn); su(T, 'diem', { so: c.tn }); break;
    case 'mang': if (T.coMang) { T.mang = Math.min(99, T.mang + c.tn); if (c.tn > 0) su(T, 'tim0'); if (T.mang <= 0) { T.mang = 0; no(T, 'hetmang'); if (T.pha !== 'xong') T.mang = T.coMang; } } break;
    case 'gio': if (T.con) T.con = Math.max(.1, T.con + c.tn); break;
    case 'vexp': o.hs = { ...T.xp }; hoiSinh(T, o); o.daVe = 1; su(T, 'hoisinh'); break; case 'vemoc': hoiSinh(T, o); o.daVe = 1; su(T, 'hoisinh'); break;
    case 'toi': { const L = T.mon0.filter(m => m !== e.m && !m.an && trungMon(c.td, c.tk, m.o)); if (L.length) { const m = L[Math.floor(T.rnd() * L.length)]; quaCong(T, o, m); o.daVe = 1; } break; }
    case 'bat': o.vy = 11.2 * Math.sqrt(T.nang / NANG); o.dat = false; o.giam = 1; o.hut = 0; o.daVe = 1; su(T, 'bat'); break;
    case 'nhanh': o.nhanh = c.tn; su(T, 'nhanh'); break; case 'cham': o.lau = c.tn; break; case 'nhe': o.nhe = c.tn; su(T, 'nhanh'); break; case 'baove': o.mien = Math.max(o.mien, c.tn); su(T, 'tim0'); break;
    case 'dung': o.choang = c.tn; o.mien = Math.max(o.mien, c.tn + 1.2); break;
    case 'an': case 'hien': case 'mo': case 'dong': { const L = T.mon0.filter(m => m !== T.xpMon && trungMon(c.td, c.tk, m.o)).map(m => m.i); lamMon(T, c.thi, L); su(T, 'doi', { hanh: c.thi, L }); break; }
    case 'quai': if (T.luoi) (T.hang1 ??= []).push(...Array.from({ length: Math.min(c.tn, 24 - T.may.length) }, (_, i) => ({ sau: i * .5, to: 0 }))); break;
    case 'chu': su(T, 'chu', { chu: c.chu }); break;
    case 'nhieudiem': ket(T, T.hangDiem ? T.hangDiem() === 1 : T.diem > 0, 'nhieudiem'); break;
    case 'thang': case 'thua': { const dich = c.thi === 'thang' && khi === 'cham' && e.m.g.cham === 'dich'; if (dich) { T.hangVe = (T.hangVe || 0) + 1; T.hang = T.hangVe; } ket(T, c.thi === 'thang' && !(dich && T.luat.may === 'dua' && T.hang > 1), dich ? 'dich' : khi === 'bibat' && T.the === 'tron' ? 'bithay' : khi); }
  }
}
// đổi trạng thái món: mở, đóng, ẩn, hiện. Cũng dùng khi máy bạn trong phòng báo sang
export function lamMon(T, hanh, L) {
  const S = new Set(L); let nang = 0; for (const m of T.mon0) { if (!S.has(m.i)) continue; const cua = !!m.g.mo; if (hanh === 'doi') { if (cua) m.mo = m.mo ? 0 : 1; continue; } const bat = hanh === 'mo' || hanh === 'hien'; if (cua && (hanh === 'mo' || hanh === 'dong')) { m.mo = bat ? 1 : 0; continue; } m.an = (hanh === 'an' || hanh === 'mo') ? 1 : 0; if (!m.an) m.lay = 0; for (const v of T.vat) if (v.m === m) { v.an = m.an; nang = 1; } }
  if (nang) doiLuoi(T);
}
function doiLuoi(T) { if (!T.luoi) return; T.luoi = taoLuoi(T); T.D = T.D0 = null; for (const m of T.may) m.D = null; for (const m of T.mon) m.D = null; }
// phát tín hiệu dây: mọi món có mo cùng nhãn đổi trạng thái, ô tiếng động cùng nhãn kêu
function phat(T, m, hanh) { if (!m.o.k) return; for (const q of T.mon) if (q.g.cham === 'tieng' && q.o.k === m.o.k && !q.an) su(T, 'tieng', { m: q }); const L = T.mon0.filter(q => q.g.mo && q.o.k === m.o.k).map(q => q.i); if (L.length) { lamMon(T, hanh, L); su(T, 'doi', { hanh, L }); } }
const H = { goc, mat, doiLuoi, phat, lamMon, thay: (...a) => thay(...a), dau: (...a) => dau(...a), trungQuai: (...a) => trungQuai(...a), ha(T, q) { T.ha = (T.ha || 0) + 1; su(T, 'ha', { m: q }); no(T, 'ha'); } };
export const xayHo = (T, x, y, z) => datKhoi(T, H, x, y, z); // khối do bạn trong phòng đặt
function quaCong(T, o, m) { o.x = m.o.x + m.dx; o.z = m.o.z + m.dz; o.y = m.o.y + (m.o.s && m.g.dac ? m.o.s[1] : 0) + .1; o.vx = o.vz = o.vy = 0; o.tren = null; m.dang = 1; T.khoaCong = T.t + 1; su(T, 'cong'); }
function trungDon(T, o, khi, m) { // bẫy, quái, vực chạm vào người chơi
  if (o.mien > 0 && khi !== 'roi') return; o.daVe = 0; const r = no(T, khi === 'bay' ? 'cham' : khi, { m }); if (khi === 'roi' && !o.daVe && T.pha === 'chay') { hoiSinh(T, o); su(T, 'hoisinh'); } if (!r && khi !== 'roi') return;
  if (r === 2 || khi === 'roi') { T.ngaLan = (T.ngaLan || 0) + 1; su(T, 'dau', { roi: khi === 'roi' }); } if (T.pha === 'xong' || khi === 'roi') return;
  o.mien = Math.max(o.mien, r === 2 ? 1.8 : .8); if (r === 2 && !o.daVe) { o.vy = o.choang > 0 ? 4 : 5; o.dat = false; }
}
function nhipThe(T) { // thẻ theo giờ và theo điểm
  for (const c of T.bo) {
    if (c.khi === 'moi') { const k = Math.floor(T.gio / c.n); if (k > (T.luotThe?.get(c) || 0)) { (T.luotThe ??= new Map()).set(c, k); if (du(T, c)) lam(T, c, 'moi', {}); } }
    else if ((c.khi === 'sau' && T.gio >= c.n || c.khi === 'diem' && T.diem >= c.n) && !T.xongThe.has(c)) { T.xongThe.add(c); if (du(T, c)) lam(T, c, c.khi, {}); } if (T.pha === 'xong') return;
  }
}
function ket(T, thang, vi) { if (T.pha === 'xong') return; T.pha = 'xong'; T.kq = { thang, vi, gio: T.gio, sao: T.sao, hang: T.hang || 0 }; su(T, thang ? 'thang' : 'thua'); }

// ---- món chuyển động và món chạm vào ----
function dongMon(T, dt) {
  for (const m of T.mon) {
    if (m.nhan > 0) m.nhan -= dt;
    if (m.g.mo === 'truot') { const mo = m.tu ? [T.toi, ...T.may, ...(T.banBe || [])].some(q => Math.hypot(q.x - m.o.x, q.z - m.o.z) < 2.5 && Math.abs(q.y - m.o.y) < 3) : m.mo; if (!mo === !!m.moT || m.moT % 1) { m.moT = Math.max(0, Math.min(1, m.moT + (mo ? 1 : -1) * dt * 1.6)); for (const v of T.vat) if (v.m === m && v.dg) { const h = m.moT * m.o.s[1]; v.y0 = v.gy0 - h; v.y1 = v.gy1 - h; if (!m.an) v.an = m.moT > .9 ? 1 : 0; } } continue; }
    const k = m.g.dong; if (!k) continue; if (m.g.mo === 'chay' && !m.mo) { m.vx = m.vz = 0; continue; } m.tt += dt; const p = m.tt / (m.o.v || 4) + (m.tu === false ? 0 : m.lech);
    if (k === 'nang') { const u = p % 1, w = u < .5 ? u * 2 : 2 - u * 2, e = Math.max(0, Math.min(1, w * 1.4 - .2)), dy = (m.o.q || 0) * e * e * (3 - 2 * e); m.dy = dy; for (const v of T.vat) if (v.m === m) { v.y0 = v.gy0 + dy; v.y1 = v.gy1 + dy; } continue; }
    if (k === 'troi' || k === 'tuan') { const u = Math.sin(p * TAU) * m.o.q / 2, dx = u * m.c, dz = -u * m.s; m.vx = (dx - m.dx) / dt; m.vz = (dz - m.dz) / dt; m.dx = dx; m.dz = dz; if (k === 'tuan') m.a = Math.atan2(m.vx, m.vz); for (const v of T.vat) if (v.m === m) { v.x = v.gx + dx; v.z = v.gz + dz; } }
    else if (k === 'quay') m.a = p * TAU; else if (k === 'lac') m.a = Math.sin(p * TAU) * 1.05;
    else if (k === 'roi' && m.dem !== undefined) { m.dem += dt; const r = m.dem - .55; m.dy = r > 0 ? -r * r * 9 : 0; m.an = r > .25; if (r > 3) { m.dem = undefined; m.dy = 0; m.an = 0; } for (const v of T.vat) if (v.m === m) { v.an = m.an; } }
  }
}
function trung(m, o, T0 = 0) { // người o có chạm món m không
  const { o: q, g } = m, t = q.t, dx = o.x - q.x - m.dx, dz = o.z - q.z - m.dz, dy = o.y - q.y - (g.dong === 'nang' || g.cham === 'tay' ? m.dy : 0);
  if (g.dong === 'tuan') return Math.hypot(dx, dz) < .46 * t + R && dy < .9 * t && dy > -CAO;
  if (g.dong === 'quay') { const a = q.r * Math.PI / 180 + m.a, c = Math.cos(a), s = Math.sin(a), u = dx * c - dz * s, w = dx * s + dz * c; return Math.abs(u) < 3 * t + .1 && Math.abs(w) < .16 * t + R * .8 && dy < .68 * t && dy > -CAO + .3; }
  if (g.dong === 'lac') { const u = dx * m.c - dz * m.s, w = dx * m.s + dz * m.c, L = 3.55 * t, by = 4.6 * t - Math.cos(m.a) * L, bz = -Math.sin(m.a) * L, r = .72 * t; return Math.hypot(u, w - bz, Math.max(0, by - (dy + CAO - .3), dy + .3 - by)) < r + R * .7; }
  if (g.tam) return Math.hypot(dx, dz) < g.tam * (T0 && (g.cham === 'sao' || g.cham === 'tim') ? 2.4 : 1) * (g.cham === 'moc' || g.cham === 'dich' ? Math.max(1, t) : t) && dy > -1.2 && dy < (g.cham === 'bat' || g.cham === 'nhanh' ? .5 : 2.6);
  if (!g.cham && !q.s) return Math.hypot(dx, dz) < g.r * t + R + .1 && dy > -CAO && dy < 3 * t; // món thường mà có thẻ luật
  const s = q.s || [1, .45, .8], u = dx * m.c - dz * m.s, w = dx * m.s + dz * m.c, k = q.s ? 1 : t; return Math.abs(u) < s[0] * k / 2 + (g.dac ? R + .06 : .08) && Math.abs(w) < s[2] * k / 2 + (g.dac ? R + .06 : .08) && dy < s[1] * k + .06 && dy > -CAO;
}
function chamMon(T, o) {
  const toi = o.la === 'toi';
  if (o.dat && o.tren?.m.g.dong === 'roi' && o.tren.m.dem === undefined) { o.tren.m.dem = 0; if (toi) su(T, 'sap'); }
  for (const m of T.mon) {
    const k = m.g.cham; if (!k && !m.nghe || m.lay || m.an) continue; if (!trung(m, o, toi && T.thu.length)) { if (toi) m.dang = 0; continue; } const moi = toi && !m.dang; if (toi) m.dang = 1;
    if (m.g.dong === 'tuan' && toi && o.giam && o.vy < -1 && o.y > m.o.y + .4 * m.o.t) { o.vy = 7; o.dat = false; lamMon(T, 'an', [m.i]); su(T, 'doi', { hanh: 'an', L: [m.i] }); H.ha(T, { m, x: m.o.x + m.dx, y: m.o.y, z: m.o.z + m.dz }); continue; } // nhảy lên đầu quái đi tuần
    if (k === 'dau') { if (toi) trungDon(T, o, 'bay', m); else dau(T, o); if (T.pha === 'xong') return; continue; }
    if (k === 'bat') { if (o.vy <= .1) { o.vy = 11.2 * Math.sqrt(T.nang / NANG); o.dat = false; o.giam = 1; o.hut = 0; o.y += .05; if (toi) su(T, 'bat'); } }
    else if (k === 'nhanh') { if (toi && o.nhanh < .6) su(T, 'nhanh'); o.nhanh = Math.max(o.nhanh, 1.1); }
    else if (k === 'moc' && T.luat.may !== 'quai') {
      const i = T.moc.indexOf(m); if (T.luat.thuTu) { if (i !== o.moc) continue; o.moc++; } else { if (o.hsm === m) continue; o.hsm = m; if (o.da?.has(m)) { o.hs = { x: m.o.x, y: m.o.y + .1, z: m.o.z, yaw: o.yaw }; continue; } (o.da ??= new Set()).add(m); }
      o.hs = { x: m.o.x, y: m.o.y + .1, z: m.o.z, yaw: o.yaw }; if (toi) su(T, 'moc', { m, so: T.luat.thuTu ? o.moc : o.da.size });
    } else if (k === 'dich' && T.luat.thuTu && m === T.dich) { // đường đua: qua đủ mốc, đủ vòng mới tính là tới đích
      if (o.moc < T.moc.length || o.ve) { if (toi) m.dang = 0; continue; } if (T.tham.vong && o.vong < T.tham.vong) { o.vong++; o.moc = 0; if (toi) { m.dang = 0; su(T, 'vong', { so: o.vong }); } continue; }
      if (!toi) { o.ve = T.gio; T.hangVe = (T.hangVe || 0) + 1; su(T, 'mayve', { m: o }); }
    } else if (toi && (k === 'sao' || k === 'tim')) { m.lay = 1; if (m.g.diem) { T.xu++; T.diem += m.g.diem; su(T, 'sao', { m }); } else if (k === 'sao') { T.sao++; su(T, 'sao', { m }); no(T, 'sao'); } else { if (T.mang) T.mang = Math.min(9, T.mang + 1); su(T, 'tim', { m }); } }
    else if (k === 'nut' && moi) { m.nhan = .5; if (m.g.lay) m.lay = 1; su(T, 'nut', { m }); if (m.o.k && !T.bo.some(c => c.khi === 'cham' && c.d === m.o.d && (!c.k || c.k === m.o.k))) phat(T, m, m.g.lay ? 'mo' : 'doi'); }
    else if (toi && k === 'tay' && moi) cam(T, m); else if (toi && k === 'thu') nhanThu(T, m); else if (toi && k === 'noi') noiChuyen(T, m, H); else if (k === 'tieng' && moi) su(T, 'tieng', { m });
    else if (k === 'cong' && moi && T.t > (T.khoaCong || 0)) { const L = T.mon.filter(q => q.g.cham === 'cong' && !q.an && q.o.k === m.o.k), q = L[(L.indexOf(m) + 1) % L.length]; if (q && q !== m) quaCong(T, o, q); }
    if (T.pha === 'xong') return; if (moi) { no(T, 'cham', { m }); if (T.pha === 'xong') return; }
  }
}

// ---- máy điều khiển ----
function toiCho(T, m, D, v, dt, thang) { // đi theo đường đã loang; thang: nhìn thấy rồi thì đi thẳng tới
  const c = thang || xuong(T.luoi, D, m), dx = c.x - m.x, dz = c.z - m.z, l = Math.hypot(dx, dz); if (l < .15) return dong(T, m, 0, 0, 0, dt);
  let nhay = 0; const nx = dx / l, nz = dz / l; if (m.dat) { const [a] = mat(T, m.x + nx * .8, m.z + nz * .8, m.y + 1.15); if (a > m.y + BUOC) nhay = 1; for (const q of T.mon) if (!nhay && q.g.cham === 'dau' && q.g.dong !== 'lac' && !q.nhay && trung(q, { x: m.x + nx * 1.1, z: m.z + nz * 1.1, y: m.y })) nhay = m.suc > 0 || T.rnd() < .7 ? 1 : 0; }
  dong(T, m, nx * v, nz * v, nhay, dt);
  // kẹt một chỗ thì nhảy rồi né sang bên
  m.ket = Math.hypot(m.x - (m.ox ?? 1e9), m.z - (m.oz ?? 0)) < v * dt * .25 && m.choang <= 0 ? (m.ket || 0) + dt : 0; m.ox = m.x; m.oz = m.z; if (m.ket > .5) { m.ket = 0; m.ne = .35; m.neH = T.rnd() < .5 ? 1 : -1; } if (m.ne > 0) { m.ne -= dt; dong(T, m, -nz * m.neH * v, nx * m.neH * v, 1, dt * .5); }
}
function dieuMay(T, dt) {
  const G = T.luoi, toi = T.toi; if (!G) return; if (T.gio > (T.hanD || 0)) { T.hanD = T.gio + .3; T.D = loang(G, toi.x, toi.z); } T.D ??= loang(G, toi.x, toi.z);
  for (const m of T.may) {
    if (m.het || m.la === 'quai') continue; const d = Math.hypot(toi.x - m.x, toi.z - m.z), cham = d < .85 && Math.abs(toi.y - m.y) < 1.1;
    if (m.la === 'dua') {
      if (m.ve) { dong(T, m, 0, 0, 0, dt); continue; } const dich = m.moc < T.moc.length ? T.moc[m.moc] : T.dich; if (!dich) continue; dich.D ??= loang(G, dich.o.x, dich.o.z);
      const q = { x: dich.o.x, z: dich.o.z }, w = Math.sin(m.i * 2.1) * 1.4; q.x += w * dich.c; q.z -= w * dich.s; toiCho(T, m, dich.D, m.v, dt, thay(T, m, q) ? q : null); chamMon(T, m);
    } else if (m.la === 'duoi') { if (T.dem > 0) continue; toiCho(T, m, T.D, m.v * (1 + Math.min(.12, T.gio * .002)), dt, d < 6 && thay(T, m, toi) ? toi : null); chamMon(T, m); if (cham && m.choang <= 0 && toi.mien <= 0) { trungDon(T, toi, 'bibat'); if (T.pha === 'xong') return; toi.mien = Math.max(toi.mien, 2.5); } }
    else if (m.la === 'chay') {
      // chọn chỗ xa người đuổi, tính lại khi bị áp sát hoặc đã tới nơi
      if (!m.D || d < 5 && T.gio > m.han || T.gio > m.han + 3 || Math.hypot(m.dx - m.x, m.dz - m.z) < 1) { let t = null, s = -1e9; const nay = loang(G, m.x, m.z); for (let k = 0; k < 24; k++) { const i = Math.floor(T.rnd() * G.L.length); if (G.L[i] || nay[i] < 0) continue; const q = T.D[i] * (1 + m.suc * .2) - nay[i] * .6 + T.rnd() * 5; if (q > s) { s = q; t = i; } } const c = tamO(G, t ?? 0); m.dx = c.x; m.dz = c.z; m.D = loang(G, c.x, c.z); m.han = T.gio + .7; }
      const so = d < 9 || T.gio < 1; if (so) toiCho(T, m, m.D, m.v, dt); else dong(T, m, 0, 0, 0, dt); if (!so && m.dat) m.yaw += goc(Math.atan2(toi.x - m.x, toi.z - m.z) - m.yaw) * dt * 4; chamMon(T, m); if (cham && !(T.dem > 0)) bat(T, m);
    } else if (m.la === 'tron') {
      const xem = d < 4.5 && thay(T, m, toi); if (m.suc > 0 && xem && !m.D && T.gio > (m.nghi || 0) && !(T.dem > 0)) { m.nap = choNap(T, toi, m); m.D = loang(G, m.nap.x, m.nap.z); }
      if (m.D) { toiCho(T, m, m.D, m.v, dt); if (Math.hypot(m.nap.x - m.x, m.nap.z - m.z) < 1) { m.D = null; m.nghi = T.gio + 6 - m.suc * 2; } } else dong(T, m, 0, 0, 0, dt); if (d < 1.15 && !(T.dem > 0)) bat(T, m);
    } else if (m.la === 'tim' || m.la === 'ma') {
      if (T.dem > 0) { m.dem = 1; continue; } m.dem = 0; const xa = m.la === 'ma' ? 8 : 10 + m.suc * 3, lech = Math.abs(goc(Math.atan2(toi.x - m.x, toi.z - m.z) - m.yaw));
      const thayToi = toi.mien <= 0 && (d < 2.2 || d < xa && lech < 1) && thay(T, m, toi); if (thayToi) { if (!(m.nho > 0)) su(T, 'thay', { m }); m.nho = m.la === 'ma' ? 1.4 : 1.8 + m.suc * .7; } else m.nho -= dt; m.thay = m.nho > 0;
      if (m.nho > 0) { m.D = null; toiCho(T, m, T.D, m.v * (m.la === 'ma' ? 1.35 : 1.08), dt, thayToi ? toi : null); }
      else { // đi tuần: lần lượt ghé những chỗ hay nấp, thỉnh thoảng lại gần người trốn
        if (!m.D || Math.hypot(m.dx - m.x, m.dz - m.z) < 1.2 || T.gio > m.han) { let i, k = 0; const nay = loang(G, m.x, m.z); do i = Math.floor(T.rnd() * G.L.length); while (k++ < 60 && (G.L[i] || nay[i] < 6 || m.la === 'tim' && T.rnd() < .25 + m.suc * .15 && T.D[i] > 14)); const c = tamO(G, i); m.dx = c.x; m.dz = c.z; m.D = loang(G, c.x, c.z); m.han = T.gio + 14; }
        toiCho(T, m, m.D, m.v * .8, dt);
      }
      if (cham && toi.mien <= 0 && !(m.choang > 0)) { trungDon(T, toi, m.la === 'tim' ? 'bibat' : 'quai'); m.nho = 0; m.D = null; if (T.pha === 'xong') return; }
    }
  }
  if (T.luat.thang === 'bat' && T.may.length && !T.batXong && T.may.every(m => m.het || m.la === 'quai')) { T.batXong = 1; no(T, 'bathet'); }
}
function bat(T, m) { m.het = 1; T.batDuoc = (T.batDuoc || 0) + 1; su(T, 'bat1', { m, con: T.may.filter(q => !q.het).length }); }

// ---- quái tới từng đợt ----
function dieuQuai(T, dt, vao) {
  const toi = T.toi, suc = T.tham.suc || 0;
  if (T.luat.thang === 'dot' && !T.hetDot && !T.may.length && !T.hang1?.length) {
    if (T.dot && !T.nghiDot) { T.nghiDot = 1; su(T, 'hetdot', { so: T.dot }); if (T.dot >= T.tham.dot) { T.hetDot = 1; return no(T, 'hetdot'); } T.choDot = 3; }
    if ((T.choDot -= dt) <= 0) { T.dot++; T.nghiDot = 0; const n = Math.min(14, 2 + T.dot * 2 + suc), cuoi = T.dot === T.tham.dot; T.hang1 = Array.from({ length: n }, (_, i) => ({ sau: i * .7, to: 0 })); if (cuoi) T.hang1.push({ sau: n * .7, to: 1 }); su(T, 'dot', { so: T.dot, cuoi }); }
  }
  T.hang1 = (T.hang1 || []).filter(h => { if ((h.sau -= dt) > 0) return true; const O1 = T.o.filter(o => Math.hypot(o.x - toi.x, o.z - toi.z) > 5), g = T.rnd() * TAU, o = O1.length ? O1[Math.floor(T.rnd() * O1.length)] : { x: Math.cos(g) * (T.rong - 1.5), z: Math.sin(g) * (T.rong - 1.5) }, m = nguoi(T, o, 0); Object.assign(m, { la: 'quai', i: T.soQuai = (T.soQuai || 0) + 1, to: h.to, mau: h.to ? 6 + suc * 2 : T.dot > 3 && T.rnd() < .35 ? 2 : 1, v: h.to ? 2.1 + suc * .35 : 2 + suc * .45 + T.dot * .1 + T.rnd() * .6, suc }); m.mauDau = m.mau; T.may.push(m); return false; });
  for (const m of T.may) {
    if (m.la !== 'quai') continue; const d = Math.hypot(toi.x - m.x, toi.z - m.z), r = m.to ? 1.1 : .55, cao = m.to ? 1.9 : .9; toiCho(T, m, T.D ?? (T.D = loang(T.luoi, toi.x, toi.z)), m.v, dt, d < 7 && thay(T, m, toi) ? toi : null);
    if (d < r + R && toi.y < m.y + cao + .15) { if (toi.giam && toi.vy < -1 && toi.y > m.y + cao * .45) { toi.vy = 7; toi.dat = false; trungQuai(T, m, 2); } else if (toi.y < m.y + cao * .8) { trungDon(T, toi, 'quai'); if (T.pha === 'xong') return; } }
  }
  for (let i = 0; i < T.may.length; i++) for (let j = i + 1; j < T.may.length; j++) { const a = T.may[i], b = T.may[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || .01, k = (a.to || b.to ? 1.5 : .95) - d; if (k > 0) { a.x -= dx / d * k / 2; a.z -= dz / d * k / 2; b.x += dx / d * k / 2; b.z += dz / d * k / 2; } }
  // ném bóng: tự ngắm con gần nhất phía trước mặt, không có thì ném thẳng
  T.nem -= dt; if (vao.nem && !T.tay && T.nem <= 0) { T.nem = .42; let t = null, m0 = 13; for (const m of T.may) { if (m.la !== 'quai') continue; const d = Math.hypot(m.x - toi.x, m.z - toi.z), l = Math.abs(goc(Math.atan2(m.x - toi.x, m.z - toi.z) - toi.yaw)), q = d + l * 2; if (q < m0 && thay(T, toi, m)) { m0 = q; t = m; } } const a = t ? Math.atan2(t.x - toi.x, t.z - toi.z) : toi.yaw; toi.yaw = a; const d = t ? Math.hypot(t.x - toi.x, t.z - toi.z) : 8; T.bong.push({ x: toi.x, y: toi.y + 1, z: toi.z, vx: Math.sin(a) * 15, vz: Math.cos(a) * 15, vy: 3.2 + (t ? (t.y + .5 - toi.y - 1) / (d / 15) * .3 : 0), t: 0 }); su(T, 'nem'); }
  T.bong = T.bong.filter(b => { b.t += dt; b.x += b.vx * dt; b.z += b.vz * dt; b.vy -= 9 * dt; b.y += b.vy * dt; if (b.y < .1 || b.t > 2 || T.cao.some(v => b.y < v.y1 && trong(v, b.x, b.z, 0))) return false; for (const m of T.may) if (m.la === 'quai' && Math.hypot(m.x - b.x, m.z - b.z) < (m.to ? 1.2 : .75) && b.y < m.y + (m.to ? 2.4 : 1.5)) { trungQuai(T, m, 1); m.x += b.vx * .03; m.z += b.vz * .03; return false; } return true; });
  T.may = T.may.filter(m => !(m.mau <= 0));
}
function trungQuai(T, m, n) { m.mau -= n; m.nhay = .2; if (m.mau <= 0) { T.ha = (T.ha || 0) + 1; su(T, 'ha', { m, to: m.to }); no(T, 'ha'); } else su(T, 'trung', { m }); }

// ---- một nhịp ----
export function buoc(T, dt, vao) {
  T.su.length = 0; if (T.pha !== 'chay') { if (T.pha === 'cho') { T.t += dt; dongMon(T, dt); } return; }
  for (let n = Math.max(1, Math.ceil(dt / .018)), h = dt / n; n-- && T.pha === 'chay';) {
    T.t += h; dongMon(T, h); const o = T.toi, cho = T.dem > 0;
    if (cho) { T.dem -= h; if (T.dem <= 0) su(T, 'batdau'); } else { T.gio += h; if (T.con) { T.con -= h; if (T.con <= 0) { T.con = 0; no(T, 'hetgio'); if (T.pha !== 'xong' && !T.con) ket(T, T.luat.thang === 'gio', 'hetgio'); if (T.pha === 'xong') break; } } }
    const l = Math.hypot(vao.x, vao.z), k = l > 1 ? 1 / l : 1, dung = cho && T.khoa; // khoa: người đi tìm phải đứng đếm
    const v = NHANH * (TOC[T.tay?.d] || 1); dong(T, o, dung ? 0 : vao.x * k * v, dung ? 0 : vao.z * k * v, !dung && vao.nhay, h); vao.nhay = 0; if (!dung) nhipTay(T, h, vao, H); chamMon(T, o); if (T.pha !== 'chay') break;
    if (o.y < (T.luat.san === 'vuc' ? .25 : -5)) { trungDon(T, o, 'roi'); if (T.pha !== 'chay') break; }
    if (!cho) { if (!T.daMo) { T.daMo = 1; no(T, 'batdau'); } nhipThe(T); if (T.pha !== 'chay') break; }
    if (T.luat.may && T.luat.may !== 'quai') dieuMay(T, h); if (T.pha !== 'chay') break;
    if (T.luat.may === 'quai' || T.luat.goi) { if (!T.D || T.gio > (T.hanD || 0)) { T.hanD = T.gio + .3; T.D = loang(T.luoi, o.x, o.z); } dieuQuai(T, h, vao); }
  }
  if (T.luat.may === 'dua') { const xa = m => m.ve ? 1e6 - m.ve : m.vong * 1000 + m.moc * 50 - Math.hypot((T.moc[m.moc] || T.dich).o.x - m.x, (T.moc[m.moc] || T.dich).o.z - m.z), t = xa(T.toi); T.thuHang = 1 + T.may.filter(m => xa(m) > t).length; }
}
export const duoiChan = (T, o) => mat(T, o.x, o.z, o.y)[0];
export const batDau = T => { T.pha = 'chay'; T.khoa = T.tham.vai === 'bat' || T.tham.vai === 'tim'; };
