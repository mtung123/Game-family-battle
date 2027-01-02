// Ra lệnh bằng lời. Câu nói biến thành danh sách việc, rồi lamViec() áp vào bản nháp. AI cũng trả về đúng danh sách này,
// nên AI không bao giờ viết mã hay đặt được thứ gì ngoài bộ đồ lắp.
//   { viec: 'canh', canh } { viec: 'them', d, x, z, y, t, r, m, s } { viec: 'sua', so, ...chỗ cần đổi } { viec: 'xoa', so } { viec: 'xoahet' } { viec: 'nhe', bat } { viec: 'ten', ten }
//   so là số thứ tự của món trong danh sách gửi đi, tính từ 0.
import { DO, CANH, MAU, SAN, MAX_CHANG, SUNG, dung, sachDs, sachMon } from './do.js';
import * as HS from '../js/ho-so.js';

export function lamViec(b, L) {
  const ds = b.do.map(o => ({ ...o })), bo = new Set(), them = []; let canh = b.canh, nhe = b.nhe, ten = b.ten;
  for (const v of (Array.isArray(L) ? L : []).slice(0, 200)) {
    if (v.viec === 'canh' && Object.hasOwn(CANH, v.canh)) canh = v.canh;
    else if (v.viec === 'xoahet') { ds.forEach((_, i) => bo.add(i)); them.length = 0; }
    else if (v.viec === 'nhe') nhe = v.bat ? 1 : 0;
    else if (v.viec === 'ten' && v.ten) ten = String(v.ten).slice(0, 40);
    else if (v.viec === 'xoa' && ds[v.so]) bo.add(v.so);
    else if (v.viec === 'sua' && ds[v.so]) { const o = { ...ds[v.so] }; for (const k of ['x', 'y', 'z', 't', 'r', 'm', 's']) if (v[k] !== undefined && v[k] !== null) o[k] = v[k]; const m = sachMon(o, b.kieu); if (m) ds[v.so] = m; }
    else if (v.viec === 'them') them.push(v);
  }
  const r = sachDs(ds.filter((_, i) => !bo.has(i)).concat(them), b.kieu); return { b: { ...b, canh, nhe, ten, do: r.ds }, bo: r.bo };
}

// ---- hiểu câu đơn giản ngay trên máy, không cần AI ----
const SO = { 'một': 1, 'hai': 2, 'ba': 3, 'bốn': 4, 'năm': 5, 'sáu': 6, 'bảy': 7, 'tám': 8, 'chín': 9, 'mười': 10, 'vài': 3, 'mấy': 3, 'nhiều': 8 };
const thoat = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), R = s => new RegExp('(?<![\\p{L}])(?:' + s + ')(?![\\p{L}])', 'u');
const TEN_DO = Object.entries(DO).flatMap(([d, g]) => g.tu.split('|').map(t => [t, d])).sort((a, b) => b[0].length - a[0].length);
const TEN_MAU = Object.keys(MAU).sort((a, b) => b.length - a.length);
export function hieu(cau, b) {
  const s = ' ' + String(cau).normalize('NFC').toLowerCase().replace(/\s+/g, ' ') + ' ', ra = []; let ds = b.do;
  if (R('xo[áa]|xóa|bỏ|dọn').test(s) && R('hết|tất cả|sạch').test(s) && !TEN_DO.some(([t, k]) => dung(k, b.kieu, b.che || '') && R(thoat(t)).test(s))) return [{ viec: 'xoahet' }];
  // tách từng vế; vế không có động từ thì theo động từ của vế trước
  let xoa = false;
  for (let v of s.split(/,|;|\.|(?<![\p{L}])(?:và|rồi|với|thêm)(?![\p{L}])/u)) {
    if (!v.trim()) continue; if (R('xoá|xóa|bỏ|dọn').test(v)) xoa = true; else if (R('đặt|cho|có|trồng|xây|làm|tạo').test(v)) xoa = false;
    if (R('nhảy cao|trọng lực thấp|nhẹ bẫng|bay bổng').test(v)) { ra.push({ viec: 'nhe', bat: 1 }); continue; }
    if (R('nhảy bình thường|trọng lực bình thường|nhảy thường').test(v)) { ra.push({ viec: 'nhe', bat: 0 }); continue; }
    let d = null; for (const [t, k] of TEN_DO) if (dung(k, b.kieu, b.che || '') && R(thoat(t)).test(v)) { d = k; v = v.replace(R(thoat(t)), ' '); break; }
    const c = Object.entries(CANH).find(([, g]) => R(g.tu).test(v));
    if (c && !xoa) ra.push({ viec: 'canh', canh: c[0] });
    if (!d) continue;
    if (xoa) { ds.forEach((o, i) => o.d === d && ra.push({ viec: 'xoa', so: i })); continue; }
    const mn = v.match(/\d+/), mc = Object.keys(SO).find(k => R(k).test(v)), n = Math.max(1, Math.min(20, mn ? +mn[0] : mc ? SO[mc] : 1));
    const mau = TEN_MAU.find(k => R((k === 'vàng' || k === 'xanh' ? '' : '(?:màu )?') + k).test(v)), t = R('khổng lồ|rất to').test(v) ? 2.2 : R('to|lớn|cao').test(v) ? 1.5 : R('nhỏ|bé|xíu').test(v) ? .6 : 1;
    const trai = R('bên trái|trái').test(v), phai = R('bên phải|phải').test(v), truoc = R('phía trước|đằng trước').test(v), giua = R('ở giữa|chính giữa|giữa').test(v), g = DO[d];
    for (let i = 0; i < n; i++) {
      const u = n === 1 ? .5 : i / (n - 1), lech = ((i * 7 + ds.length * 3 + ra.length) % 5) / 5; let x, z;
      if (b.kieu === 'sung') { [x, z] = choSung(ds.length + ra.length, n === 1 ? -1 : i, n, trai ? -1 : phai ? 1 : 0, giua); ra.push({ viec: 'them', d, x, z, t, r: (i >> 1) % 2 * 90 + i % 2 * 180, ...(mau ? { m: MAU[mau] } : {}) }); continue; }
      if (g.san) { const w = giua ? .5 : 3; x = trai ? -2.3 + u * (n > 1 ? 1.5 : 0) : phai ? 2.3 - u * (n > 1 ? 1.5 : 0) : n === 1 ? 0 : -w + u * 2 * w; z = 0; }
      else { x = trai ? -8 + u * 4 : phai ? 4 + u * 4 : giua ? (u - .5) * 3 : n === 1 ? (lech - .5) * 7 : -8 + u * 16; z = (truoc ? 1 : -1) * (2.6 + g.r + lech * 2.4); }
      ra.push({ viec: 'them', d, x, z, t, ...(mau ? { m: MAU[mau] } : {}), ...(d === 'buc' && n > 2 ? { s: [1.3, .9, 1.6] } : {}) });
    }
  }
  return ra;
}

// Rải món khắp sân bắn súng: từng cặp đối xứng qua giữa sân cho hai đội công bằng
function choSung(hat, i, n, ben, giua) {
  if (giua) return n === 1 || i < 0 ? [0, 0] : [Math.cos(i / n * 6.283) * 3.5, Math.sin(i / n * 6.283) * 3.5];
  const k = hat - Math.max(0, i) % 2, u = (k * .618 + .17) % 1, v = (k * .414 + .31) % 1, d = i % 2 === 1 ? -1 : 1;
  return ben ? [ben * (3 + u * 13), (v - .5) * 2 * (SUNG.z - 2)] : [d * (2.5 + u * 13.5), d * (v - .5) * 2 * (SUNG.z - 2)];
}

// Ải: "5 chặng ở núi lửa và sa mạc, cuối cùng có 2 trùm siêu khó"
const TEN_SAN = { choica: 'chòi cá|ven sông|bờ sông', suoi: 'suối khoáng|suối', dem: 'biển đêm|ban đêm', bien: 'bãi biển|biển', vutru: 'vũ trụ|mặt trăng', sen: 'hồ sen|sen', tre: 'rừng tre|tre', samac: 'sa mạc', tuyet: 'núi tuyết|tuyết', lua: 'núi lửa|dung nham', laudai: 'lâu đài' };
const dem = (s, tu) => { const m = s.match(new RegExp('(\\d+|' + Object.keys(SO).join('|') + ')\\s+(?:con |tên |người |ông )?(?:' + tu + ')(?![\\p{L}])', 'u')); return m ? SO[m[1]] || +m[1] : 0; };
export function hieuAi(cau, a, ids) {
  let s = ' ' + String(cau).normalize('NFC').toLowerCase().replace(/\s+/g, ' ') + ' '; const san = [];
  for (const [id, tu] of Object.entries(TEN_SAN)) for (const t of tu.split('|')) { const m = R(t).exec(s); if (m) { san.push([m.index, id]); s = s.replace(R(t), x => '_'.repeat(x.length)); break; } }
  san.sort((x, y) => x[0] - y[0]); const tr = R('trùm|khổng lồ').test(s) ? dem(s, 'trùm|khổng lồ') || 1 : 0;
  const n = Math.min(MAX_CHANG, Math.max(dem(s, 'chặng|ải|màn|đối thủ|võ sĩ|trận'), tr, san.length)), muc = R('siêu khó|cực khó').test(s) ? 3 : R('khó').test(s) ? 2 : R('dễ').test(s) ? 0 : -1;
  if (!n && muc < 0) return null; if (!n || R('thành|đổi|hết').test(s) && !san.length && !tr && muc >= 0) return { ...a, chang: a.chang.map(c => ({ ...c, muc })) };
  const con = ids.slice(); let k = [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7); const bat = () => con.splice((k = (k * 16807 + 11) % 2147483647) % con.length, 1)[0];
  return { ...a, chang: Array.from({ length: n }, (_, i) => { const t = i >= n - tr; return { san: (san.length ? san[Math.floor(i * san.length / n)] : [0, SAN[i % SAN.length][0]])[1], doi: bat(), muc: muc >= 0 ? muc : Math.min(3, Math.floor(i * 4 / Math.max(4, n))), trum: t ? 1 : 0, loi: t ? 'Ta là trùm ở đây!' : '' }; }) };
}

// ---- hỏi AI qua máy chủ của Tổ Cú (may-chu/src/ai.js). Khoá API chỉ nằm ở máy chủ, không bao giờ ở trang này ----
// BAT = true khi máy chủ đã có khoá. Phải đăng nhập mới hỏi được.
const BAT = true, MAY_CHU = window.TOCU_MAYCHU ?? 'https://to-cu.to-cu.workers.dev';
const the = () => { try { return JSON.parse(localStorage.getItem('tocu-mc') || 'null')?.[HS.toi()?.id]?.the || ''; } catch { return ''; } };
export const coAI = () => !!(window.TOCU_AI ?? BAT);
const LOI = { 'chua-dang-nhap': 'Cần đăng nhập Tổ Cú mới nhờ AI được. Về sảnh, bấm Tài khoản để đặt mật khẩu nhé.', 'chua-moi': 'Tài khoản này chưa được mở phần AI. Nhờ người lớn trong nhà mở giúp nhé.', 'het-luot': 'Hôm nay bạn đã nhờ AI hết lượt. Mai lại nhờ tiếp, còn dựng tay thì cứ dựng thoải mái.', 'het-tien': 'AI của cả nhà hết lượt trong tháng này. Bạn dựng tay nhé.', 'chua-bat': 'AI chưa bật.', 'ai-tu-choi': 'AI không làm được câu này. Bạn thử nói kiểu khác nhé.' };
// không được dùng AI (chưa đăng nhập, chưa mở, hết lượt) thì vẫn hiểu câu ngắn ngay trên máy
const loiTay = k => Object.assign(new Error(LOI[k]), { tay: 1 });
export async function aiHoacTay(ai, tay) {
  let loi; if (coAI()) try { return await ai(); } catch (e) { if (!e.tay) throw e; loi = e; }
  try { return tay(); } catch (e) { throw loi || e; }
}
export async function hoiAI(cau, viec, du) {
  const t = the(); if (!t) throw loiTay('chua-dang-nhap'); let r, o;
  try { r = await fetch(MAY_CHU + '/ai', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + t }, body: JSON.stringify({ viec, cau: String(cau).slice(0, 400), du }), signal: AbortSignal.timeout?.(90000) }); o = await r.json(); } catch { throw new Error('Chưa nối được tới AI. Bạn thử lại nhé.'); }
  if (!r.ok) throw ['ai-tu-choi', undefined].includes(o.loi) || !LOI[o.loi] ? new Error(LOI[o.loi] || 'AI đang bận. Bạn thử lại sau nhé.') : loiTay(o.loi); return o;
}
export const tomTat = b => ({ canh: b.canh, nhe: b.nhe, mon: b.do });
