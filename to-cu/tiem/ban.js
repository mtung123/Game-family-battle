// Một ngày bán hàng: khách tới, chờ, gọi món, chấm điểm, trả tiền, thẻ luật. Không dính hình nên chạy thử được bằng Node.
import { KHI, NANG } from './du-lieu.js';
const GIAY = [[46, 11], [32, 8.5], [24, 6.5]], TINH = { thuong: 1, voi: 0.72, hao: 1, kho: 1, vui: 1.5 }; // giây chờ cơ bản và cho mỗi bước, theo độ khó
export const capNang = (S, ma) => S.nang[ma] || 0;
export const giaNang = (n, cap) => Math.round(n.gia * (1 + cap * 0.8) / 5) * 5;
export const giaMon = (m, S) => Math.round(m.gia * (1 + 0.1 * capNang(S, 'bien')));
// vùng xanh của bước canh giờ và cắt: [giữa, nửa bề rộng]
export const vung = (t, S) => [0.68, [0.15, 0.115, 0.085][t.ngay.kho] * (1 + 0.22 * capNang(S, 'doxin'))];
export const soKhach = (t, S) => Math.min(24, t.ngay.khach + Math.floor((S.ngay - 1) * 0.8) + capNang(S, 'quang'));
export const canDat = (t, S) => {
  const tb = t.mon.reduce((a, m) => a + m.gia, 0) / t.mon.length;
  return Math.round(tb * soKhach(t, S) * [0.45, 0.6, 0.72][t.ngay.kho] / 5) * 5;
};
// S: { ngay, tien, nang: { ma: cấp } } là phần để dành giữa các ngày
export function moNgay(t, S, ngauNhien = Math.random) {
  const r = n => Math.floor(ngauNhien() * n), tong = soKhach(t, S);
  const N = { t, S, hang: [], con: tong, sap: 0.6, tien: 0, xong: 0, mat: 0, sao: 0, lien: 0, doi: 0, tong, dat: canDat(t, S), het: 0, viec: [], so: 0 };
  const bao = (loai, o = {}) => N.viec.push({ loai, ...o });
  const lam = k => {
    const n = k.tn;
    switch (k.thi) {
      case 'tien': N.tien += n; bao('thuong', { n }); break;
      case 'cho': for (const q of N.hang) q.kien = 1; break;
      case 'doi': N.doi = Math.max(N.doi, n); bao('chu', { chu: 'Giá gấp đôi!' }); break;
      case 'them': { const d = Math.max(0, Math.min(n, 30 - N.tong)); N.con += d; N.tong += d; break; }
      case 'phao': bao('phao'); break;
      case 'chu': bao('chu', { chu: k.chu });
    }
  };
  const hop = (k, o) => (!KHI[k.khi].so || (o.n && o.n % k.n === 0)) && (!KHI[k.khi].mon || k.d === o.d);
  const no = (khi, o = {}) => { for (const k of t.luat) if (k.khi === khi && hop(k, o)) lam(k); };
  function khach() {
    let k = r(t.khach.length);
    if (t.khach.length > 1 && N.hang.some(q => q.k === k)) k = (k + 1) % t.khach.length;
    const m = r(t.mon.length), M = t.mon[m];
    const goi = M.buoc.map(b => { if (b.viec !== 'chon') return null; const L = b.L.slice(), g = []; while (g.length < b.n) g.push(L.splice(r(L.length), 1)[0]); return g; });
    const [a, c] = GIAY[t.ngay.kho], tinh = t.khach[k].tinh, giay = (a + c * M.buoc.length) * TINH[tinh] * (1 + 0.15 * capNang(S, 'nhac'));
    N.so++; N.con--; N.hang.push({ id: N.so, k, m, goi, tinh, kien: 1, giay }); bao('toi', { id: N.so });
  }
  N.nhip = dt => { // dt tính bằng giây
    if (N.het) return;
    N.doi = Math.max(0, N.doi - dt); N.sap -= dt;
    if (N.con > 0 && N.hang.length < t.ngay.cho && (N.sap <= 0 || (!N.hang.length && N.sap < 1.2))) { khach(); N.sap = [9, 7, 5][t.ngay.kho]; }
    N.hang.forEach(q => { q.kien -= dt / q.giay * (q.id === N.dang ? 1 : 0.55); if (t.ngay.kho === 0) q.kien = Math.max(q.kien, 0.06); }); // mức dễ thì khách không bao giờ bỏ đi
    for (const q of N.hang.filter(x => x.kien <= 0)) { N.hang = N.hang.filter(x => x !== q); N.mat++; N.lien = 0; bao('di', { id: q.id, k: q.k }); no('di'); }
    if (!N.con && !N.hang.length) { N.het = 1; bao('het'); }
  };
  // diem 0..1 là trung bình các bước; trả về { sao, tien, thuong, k }
  N.giao = (id, diem) => {
    const q = N.hang.find(x => x.id === id); if (!q) return null;
    const m = t.mon[q.m], g = giaMon(m, S), sao = diem >= 0.86 ? 3 : diem >= 0.6 ? 2 : 1;
    let tien = Math.round(g * (q.tinh === 'kho' ? [0, 0.35, 0.8, 1.15][sao] : 0.5 + 0.5 * diem));
    const thuong = Math.round(g * 0.3 * Math.max(0, q.kien) * diem * (q.tinh === 'hao' ? 2 : 1) * (1 + Math.min(0.4, t.do.length * 0.03)));
    if (q.tinh === 'voi') tien = Math.round(tien * 1.25);
    if (N.doi > 0) tien *= 2;
    N.hang = N.hang.filter(x => x !== q); N.xong++; N.sao += sao; N.tien += tien + thuong;
    no('ban', { n: N.xong }); no('mon', { d: m.ten });
    if (sao === 3) { N.lien++; no('khen'); no('lien', { n: N.lien }); } else N.lien = 0;
    return { sao, tien, thuong, k: q.k };
  };
  no('ngay'); return N;
}
export const sachLuu = (o, t) => {
  const n = v => Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
  return { ngay: Math.max(1, n(o?.ngay)), tien: n(o?.tien), nang: Object.fromEntries(t.nang.map(x => [x.ma, Math.min(3, n(o?.nang?.[x.ma]))]).filter(x => NANG[x[0]] && x[1])) };
};
