// Bộ đồ lắp của Xưởng: mỗi món ghép từ các khối cơ bản nên mọi map đều chung một phong cách.
// Người chơi bấm, câu lệnh gõ tay và AI đều chỉ đặt các món này. Map lưu ra đúng dạng chung của Tổ Cú (js/map.js):
//   khoi: khối đã ghép sẵn, trò nào cũng dựng được;  luat.do: danh sách món để Xưởng mở ra sửa tiếp.
// Món: { d: mã, x, y, z (mét), t: cỡ, r: độ xoay, m: '#màu', s: [rộng, cao, dày] cho khối cơ bản và bục }
import { kiemMap } from '../js/map.js';

import { DO, CANH, CHE, khoiCua, giuNhom, dung, sachDsSung, sachMonSung, sachDsChoi, sachMonChoi } from './mon.js';
import { sachLuat } from './luat.js';
import { THE, laThe, sachTham } from './the.js';
export * from './mon.js';
export const GIOI_HAN = { do: 80, x: 14, z: 14 };
const so = (v, a, b, d) => Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d, tr = v => Math.round(v * 100) / 100;
export const SAN_X = 3.5; // nửa chiều rộng sàn đấu, mét

// Một món bất kỳ (bấm tay, câu lệnh, AI, mã bạn gửi) được kéo về giới hạn. Sai hẳn thì trả null.
export function sachMon(o, kieu) {
  if (kieu === 'sung') return sachMonSung(o); if (kieu === 'choi') return sachMonChoi(o);
  const g = o && dung(o.d) ? DO[o.d] : null; if (!g) return null;
  const r = { d: o.d, x: tr(so(o.x, -GIOI_HAN.x, GIOI_HAN.x, 0)), y: tr(so(o.y, 0, 8, g.bay || 0)), z: tr(so(o.z, -GIOI_HAN.z, GIOI_HAN.z, -3)), t: tr(so(o.t, .4, 3, 1)), r: Math.round(so(o.r, -360, 360, 0)) };
  if (/^#[0-9a-f]{6}$/i.test(o.m)) r.m = o.m.toLowerCase();
  if (g.s) { r.s = g.s.map((d, i) => tr(so(o.s?.[i], .2, 8, d))); r.t = 1; }
  if (g.san) { // đồ trên sàn luôn nằm giữa đường đấu
    r.y = 0; r.z = 0; r.r = 0; r.t = 1; if (o.d === 'buc') r.s = [so(r.s[0], .9, 4, 2), so(r.s[1], .45, 1.5, .9), 1.6];
    const h = o.d === 'buc' ? r.s[0] / 2 : .5; r.x = tr(so(r.x, -SAN_X + h, SAN_X - h, 0));
  } else if (r.y < 2.6) { // cảnh vật thì lùi ra khỏi đường đấu để võ sĩ không đi xuyên qua
    const b = (g.s ? Math.max(r.s[0], r.s[2]) / 2 : g.r * r.t), le = 1 + b;
    if (Math.abs(r.x) < SAN_X + .6 + b && Math.abs(r.z) < le) r.z = tr(r.z > 0 ? le : -le);
  }
  return giuNhom(o, r);
}
// Bục xếp trước, cách nhau một quãng để còn chỗ leo. Lò xo và bẫy gai được đẩy tới chỗ trống gần nhất trên sàn,
// tránh bục và tránh hai chỗ võ sĩ đứng đầu hiệp. Không còn chỗ thì bỏ. Thứ tự trong danh sách giữ nguyên.
const HO = .7, DAU_HIEP = 1.47;
export const MAX_BUC = 3;
export function sachDs(L, kieu) {
  if (kieu === 'sung') return sachDsSung(L); if (kieu === 'choi') return sachDsChoi(L);
  const M = (Array.isArray(L) ? L : []).map(o => sachMon(o)), dai = [], giu = new Set(); let n = 0;
  M.forEach((m, i) => { if (m?.d === 'buc' && dai.length < MAX_BUC && !dai.some(([a, b]) => m.x - m.s[0] / 2 < b + HO && m.x + m.s[0] / 2 > a - HO)) { dai.push([m.x - m.s[0] / 2, m.x + m.s[0] / 2]); giu.add(i); } });
  for (const x of [-DAU_HIEP, DAU_HIEP]) dai.push([x - .3, x + .3]);
  M.forEach((m, i) => {
    if (!m || m.d === 'buc') return; if (!DO[m.d].san) { giu.add(i); return; }
    const h = m.d === 'gai' ? .5 : .4, trong = x => Math.abs(x) <= SAN_X - h + .001 && !dai.some(([a, b]) => x - h < b + .02 && x + h > a - .02);
    for (let k = 0; k <= 70; k++) { const x = [m.x + k * .1, m.x - k * .1].find(trong); if (x !== undefined) { m.x = tr(x); dai.push([x - h, x + h]); giu.add(i); return; } }
  });
  const ds = M.filter((m, i) => giu.has(i) && n++ < GIOI_HAN.do); return { ds, bo: M.length - ds.length };
}
// bản nháp của Xưởng <-> map chung
// Kiểu 'choi' (chạy ở choi/) có thêm the: mã trong THE, tham: các nút chỉnh của kiểu đó, luat: thẻ luật (luat.js, null là bộ thẻ có sẵn;
// trong map đã lưu thì nằm ở luat.bo) và tu: biệt danh người làm bản gốc nếu đây là bản làm lại.
export const moi = (kieu, the = 'vuot') => kieu === 'choi' ? { id: '', ten: THE[the].ten, kieu, the, tham: sachTham(the), luat: null, canh: 'dongco', nhe: 0, che: '', do: [] } : ({ id: '', ten: 'Map mới', kieu: kieu === 'sung' ? 'sung' : 'dau', canh: 'dongco', nhe: 0, che: '', do: [] });
// Lưu thì chỉ giữ danh sách món cho nhẹ; dayDu() ghép lại thành khối khi cần dựng ở nơi khác (sảnh, trò khác).
const BIA = /^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/=]+$/;
export const sachBia = v => typeof v === 'string' && v.length <= 6000 && BIA.test(v) ? v : '';
export function thanhMap(b) {
  const c = CANH[b.canh] || CANH.dongco, bia = sachBia(b.bia), kieu = b.kieu === 'sung' || b.kieu === 'choi' && laThe(b.the) ? b.kieu : 'dau';
  return kiemMap({ v: 1, id: b.id, ten: b.ten, kieu, nen: { troi: c.troi, chan: c.chan, dat: c.dat, rong: 26 }, khoi: [], diem: [{ loai: 'xuatphat', p: [0, 0, 3], x: 180 }], luat: { canh: Object.hasOwn(CANH, b.canh) ? b.canh : 'dongco', nhe: b.nhe ? 1 : 0, ...(kieu === 'sung' && b.che && Object.hasOwn(CHE, b.che) ? { che: b.che } : {}), ...(kieu === 'choi' ? { the: b.the, tham: sachTham(b.the, b.tham), ...(b.luat ? { bo: sachLuat(b.luat) } : {}), ...(b.tu ? { tu: chu(b.tu, 14) } : {}) } : {}), do: sachDs(b.do, kieu).ds, ...(bia ? { bia } : {}) } });
}
export const dayDu = m => (laMapDau(m) || laMapSung(m) || laMapChoi(m)) && !m.khoi.length ? kiemMap({ ...m, khoi: sachDs(m.luat.do, m.kieu).ds.flatMap(khoiCua) }) : m;
export const laMapDau = m => m?.kieu === 'dau' && Array.isArray(m.luat?.do);
// map bắn súng: cùng dạng với map đấu, chỉ khác giới hạn sân và bộ món
export const laMapSung = m => m?.kieu === 'sung' && Array.isArray(m.luat?.do);
export const laMapChoi = m => m?.kieu === 'choi' && laThe(m.luat?.the) && Array.isArray(m.luat.do);
export const tuMap = m => ({ id: m.id, ten: m.ten, kieu: laMapSung(m) ? 'sung' : laMapChoi(m) ? 'choi' : 'dau', ...(laMapChoi(m) ? { the: m.luat.the, tham: sachTham(m.luat.the, m.luat.tham), luat: Array.isArray(m.luat.bo) ? sachLuat(m.luat.bo) : null, ...(m.luat.tu ? { tu: chu(m.luat.tu, 14) } : {}) } : {}), canh: Object.hasOwn(CANH, m.luat.canh) ? m.luat.canh : 'dongco', nhe: m.luat.nhe ? 1 : 0, che: laMapSung(m) && Object.hasOwn(CHE, m.luat.che) ? m.luat.che : '', do: sachDs(m.luat.do, m.kieu).ds, bia: sachBia(m.luat.bia) });

// ---- Ải tự làm: vài chặng nối nhau, mỗi chặng một map, một đối thủ ----
// chang: { san: mã sàn có sẵn hoặc mã map của mình, doi: mã võ sĩ, muc: 0 dễ..3 siêu khó, trum: 1 nếu là trùm khổng lồ, loi: lời đối thủ nói }
export const MAX_CHANG = 10;
export const SAN = [['choica', 'Chòi cá ven sông'], ['suoi', 'Suối khoáng nóng'], ['bien', 'Bãi biển'], ['vutru', 'Vũ trụ'], ['sen', 'Hồ sen'], ['dem', 'Biển đêm'], ['tre', 'Rừng tre'], ['samac', 'Sa mạc'], ['tuyet', 'Núi tuyết'], ['lua', 'Núi lửa'], ['laudai', 'Lâu đài Mây']];
export const MUC = ['Dễ', 'Vừa', 'Khó', 'Siêu khó'];
const chu = (v, n) => String(v ?? '').replace(/[<>&"]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
export const aiMoi = () => ({ id: '', ten: 'Ải mới', chang: [{ san: 'sen', doi: 'mayman', muc: 0, trum: 0, loi: '' }] });
export function sachAi(a) {
  return { id: chu(a?.id, 40), ten: chu(a?.ten, 40) || 'Ải mới', chang: (Array.isArray(a?.chang) ? a.chang : []).slice(0, MAX_CHANG).filter(c => c && typeof c === 'object').map(c => ({ san: /^[a-z0-9]{1,40}$/.test(c.san) ? c.san : 'sen', doi: /^[a-z0-9]{1,20}$/.test(c.doi) ? c.doi : 'mayman', muc: Math.round(so(c.muc, 0, 3, 0)), trum: c.trum ? 1 : 0, loi: chu(c.loi, 120) })), bia: sachBia(a?.bia) };
}
export const aiThanhMap = a => { const s = sachAi(a); return kiemMap({ v: 1, id: s.id, ten: s.ten, kieu: 'ai-dau', nen: {}, khoi: [], luat: { chang: s.chang, ...(s.bia ? { bia: s.bia } : {}) } }); };
export const laAi = m => m?.kieu === 'ai-dau' && Array.isArray(m.luat?.chang);
export const tuMapAi = m => sachAi({ id: m.id, ten: m.ten, chang: m.luat.chang, bia: m.luat.bia });
