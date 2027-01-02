// Chơi chung qua mạng: mỗi máy tự chạy nhân vật của mình và phát vị trí; chủ phòng gửi map và bấm bắt đầu.
// Dùng lại kênh đã khoá của Tổ Cú (js/mang.js). Chỉ gửi biệt danh, ngoại hình và vị trí, không có chat.
import { vaoTo } from '../js/mang.js';
import { sach } from '../nv/doi.js';
import { tenSach } from '../js/ho-so.js';
import { DO } from '../xuong/mon.js';
import { thanhMap, tuMap } from '../xuong/do.js';

const IM = 7000, DONG = 11, rid = () => [...crypto.getRandomValues(new Uint8Array(8))].map(b => (b % 36).toString(36)).join('');
export const maPhong = () => String(10000 + crypto.getRandomValues(new Uint32Array(1))[0] % 90000);
// on: { doi() danh sách đổi, map(b), batDau({ bat }), bat(i) ai bị bắt, ve(i, gio) }
export async function moPhong(ma, { ten, nv, chu, b }, on) {
  const P = { ma, toi: rid(), chu, ban: new Map(), noi: 0, b, khoa: '', luot: 0, dong: false }; let n = 0, manh = [], xin = 0;
  const goiMap = () => JSON.stringify(thanhMap({ ...P.b, bia: '' })), bam = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h.toString(36); };
  let chuoi = chu ? goiMap() : ''; if (chu) P.khoa = bam(chuoi);
  const gui = o => kenh?.gui({ i: P.toi, n: ++n, ...o }), chao = () => gui({ t: 'c', k: ten, a: nv, h: P.chu ? 1 : 0, b: P.khoa });
  const guiMap = () => { const L = Math.ceil(chuoi.length / 4000); for (let j = 0; j < L; j++) setTimeout(() => gui({ t: 'm', b: P.khoa, j, L, s: chuoi.slice(j * 4000, j * 4000 + 4000) }), j * 90); };
  const nhan = m => {
    const i = m.i; if (typeof i !== 'string' || !/^[a-z0-9]{8}$/.test(i) || i === P.toi || !Number.isSafeInteger(m.n)) return; let q = P.ban.get(i); if (q && m.n <= q.n) return;
    if (m.t === 'x') { if (q) { P.ban.delete(i); on.doi(); } return; }
    if (!q) { if (m.t !== 'c' || P.ban.size >= DONG) return; q = { i, ten: '', nv: sach({}), x: 0, y: 0, z: 0, yaw: 0, tx: 0, ty: 0, tz: 0, tyaw: 0, di: 0, dat: true, co: 0 }; }
    q.n = m.n; q.at = Date.now(); const so = v => Number.isFinite(v) ? Math.max(-90, Math.min(90, v)) : 0;
    if (m.t === 'c') { const k = tenSach(m.k); if (!k) return; const moi = !P.ban.has(i); Object.assign(q, { ten: k, nv: sach(m.a), chu: m.h ? 1 : 0, b: String(m.b || '').slice(0, 20) }); P.ban.set(i, q); if (moi) chao(); if (P.chu && q.b !== P.khoa && Date.now() - xin > 1500) { xin = Date.now(); guiMap(); } on.doi(); }
    else if (m.t === 'p' && Array.isArray(m.p) && m.p.length > 5 && m.p.length < 9) { [q.tx, q.ty, q.tz] = m.p.map(so); q.tyaw = so(m.p[3]) % 6.2832; q.di = m.p[4] ? 1 : 0; q.dat = !(m.p[5] & 1); q.vai = m.p[5] & 2 ? 'bat' : ''; q.trongTran = 1; q.diem = Number.isFinite(m.p[6]) ? m.p[6] : 0; q.tayD = Object.hasOwn(DO, m.p[7]) && DO[m.p[7]].cham === 'tay' ? m.p[7] : ''; if (!q.co) { q.x = q.tx; q.y = q.ty; q.z = q.tz; q.co = 1; } }
    else if (m.t === 'm' && !P.chu && q.chu && m.b !== P.khoa && Number.isInteger(m.j) && Number.isInteger(m.L) && m.L > 0 && m.L < 12 && m.j >= 0 && m.j < m.L && typeof m.s === 'string') {
      if (manh.k !== m.b) { manh = []; manh.k = m.b; } manh[m.j] = m.s.slice(0, 4000); if (Array.from({ length: m.L }, (_, j) => manh[j]).every(Boolean)) { try { P.b = tuMap(JSON.parse(manh.join(''))); if (P.b.kieu !== 'choi') throw 0; P.khoa = m.b; manh = []; chao(); on.map(P.b); } catch { manh = []; } }
    } else if (m.t === 's' && q.chu && Number.isSafeInteger(m.l) && m.l !== P.luot) { P.luot = m.l; on.batDau({ bat: (Array.isArray(m.bat) ? m.bat : []).filter(x => typeof x === 'string').slice(0, 6) }); }
    else if (m.t === 'o' && ['mo', 'dong', 'doi', 'an', 'hien'].includes(m.h) && Array.isArray(m.L)) on.doiMon?.(m.h, m.L.filter(Number.isInteger).slice(0, 130));
    else if (m.t === 'y' && [m.x, m.y, m.z].every(Number.isFinite)) on.xay?.(Math.round(so(m.x)), so(m.y), Math.round(so(m.z)));
    else if (m.t === 'b' && typeof m.ai === 'string') on.bat(m.ai, i); else if (m.t === 'd' && Number.isFinite(m.g)) { q.ve = Math.max(0, m.g); on.ve(i, q.ve); }
  };
  const kenh = await vaoTo('choi' + ma, nhan, s => { P.noi = s; if (s) chao(); on.doi(); });
  const nhip = setInterval(() => { let mat = 0; for (const [i, q] of P.ban) if (Date.now() - q.at > IM) { P.ban.delete(i); mat = 1; } if (mat) on.doi(); chao(); }, 2200);
  const roi = () => gui({ t: 'x' }); addEventListener('pagehide', roi);
  return Object.assign(P, {
    viTri: (o, vai, diem, tay) => gui({ t: 'p', p: [+o.x.toFixed(2), +o.y.toFixed(2), +o.z.toFixed(2), +o.yaw.toFixed(2), o.di, (o.dat ? 0 : 1) + (vai === 'bat' ? 2 : 0), diem | 0, ...(tay ? [tay] : [])] }), xay: (x, y, z) => gui({ t: 'y', x, y: +y.toFixed(2), z }), doiMon: (h, L) => gui({ t: 'o', h, L: L.slice(0, 130) }),
    batDau(bat) { P.luot = Date.now(); const l = P.luot; for (const k of [0, 250]) setTimeout(() => gui({ t: 's', l, bat }), k); }, bat: ai => gui({ t: 'b', ai }), ve: g => gui({ t: 'd', g }),
    dongLai() { if (P.dong) return; P.dong = true; clearInterval(nhip); removeEventListener('pagehide', roi); roi(); setTimeout(() => kenh.dong(), 400); },
  });
}
