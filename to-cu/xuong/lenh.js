// Ra lệnh bằng lời. Câu nói biến thành danh sách việc, rồi lamViec() áp vào bản nháp. AI cũng trả về đúng danh sách này,
// nên AI không bao giờ viết mã hay đặt được thứ gì ngoài bộ đồ lắp.
//   { viec: 'canh', canh } { viec: 'them', d, x, z, y, t, r, m, s } { viec: 'sua', so, ...chỗ cần đổi } { viec: 'xoa', so } { viec: 'xoahet' } { viec: 'nhe', bat } { viec: 'ten', ten }
//   so là số thứ tự của món trong danh sách gửi đi, tính từ 0.
import { DO, CANH, MAU, SAN, MAX_CHANG, SUNG, dung, sachDs, sachMon } from './do.js';
import { THE, sachTham, datCho, ngau } from './the.js';
import { sachLuat, luatCua, docLuat, MAX_THE } from './luat.js';
import * as HS from '../js/ho-so.js';

// thẻ mới cần nút chỉnh nào mà nút đó đang tắt thì bật lên cho thẻ chạy được
function bat(the, tham, L) { const t = { ...tham }, T = THE[the].tham; for (const c of L) { if (T.giay && !t.giay && (c.khi === 'hetgio' || c.thi === 'gio' || c.thi === 'nhieudiem' && c.khi === 'hetgio')) t.giay = 60; if (T.mang && !t.mang && (c.khi === 'hetmang' || c.thi === 'mang' || c.neu === 'mangduoi')) t.mang = 3; } return sachTham(the, t); }
export function lamViec(b, L) {
  const ds = b.do.map(o => ({ ...o })), bo = new Set(), them = [], boThe = []; let tham = b.tham, luat = b.luat, canh = b.canh, nhe = b.nhe, ten = b.ten;
  for (const v of (Array.isArray(L) ? L : []).slice(0, 200)) {
    if (v.viec === 'canh' && Object.hasOwn(CANH, v.canh)) canh = v.canh;
    else if (v.viec === 'xoahet') { ds.forEach((_, i) => bo.add(i)); them.length = 0; }
    else if (v.viec === 'nhe') nhe = v.bat ? 1 : 0;
    else if (v.viec === 'ten' && v.ten) ten = String(v.ten).slice(0, 40);
    else if (v.viec === 'xoa' && ds[v.so]) bo.add(v.so);
    else if (v.viec === 'sua' && ds[v.so]) { const o = { ...ds[v.so] }; for (const k of ['x', 'y', 'z', 't', 'r', 'm', 's', 'q', 'v', 'k', 'g', 'n', 'noi']) if (v[k] !== undefined && v[k] !== null) o[k] = v[k]; const m = sachMon(o, b.kieu); if (m) ds[v.so] = m; }
    else if (v.viec === 'them') them.push(v);
    // kiểu choi: luat đổi một nút chỉnh, nen thay cả map bằng nền vừa dựng (the.js)
    else if (b.kieu === 'choi' && v.viec === 'luat') tham = sachTham(b.the, { ...tham, [v.ma]: /^\d+$/.test(v.gt) ? +v.gt : v.gt });
    else if (b.kieu === 'choi' && v.viec === 'nen') { ds.forEach((_, i) => bo.add(i)); them.length = 0; them.push(...v.do); canh = v.canh; tham = sachTham(b.the, v.tham); if (v.luat !== undefined) luat = v.luat; }
    // thẻ luật: the thay cả bộ (L null là về bộ có sẵn), themthe thêm thẻ (L, hoặc một thẻ ngay trong việc), xoathe bỏ thẻ thứ so
    else if (b.kieu === 'choi' && v.viec === 'the') { luat = v.L ? sachLuat(v.L) : null; if (v.moi) tham = bat(b.the, tham, [v.moi]); }
    else if (b.kieu === 'choi' && v.viec === 'themthe') { const M = sachLuat(v.L || [v]), cu = luatCua({ ...b, tham, luat }); if (M.length && cu.length + M.length <= MAX_THE) { luat = [...cu, ...M]; tham = bat(b.the, tham, M); } }
    else if (b.kieu === 'choi' && v.viec === 'xoathe') boThe.push(v.so);
  }
  if (boThe.length) { const goc = luatCua(b), bo1 = boThe.map(i => JSON.stringify(goc[i])); luat = luatCua({ ...b, tham, luat }).filter(c => { const i = bo1.indexOf(JSON.stringify(c)); if (i < 0) return true; bo1.splice(i, 1); return false; }); }
  const r = sachDs(ds.filter((_, i) => !bo.has(i)).concat(them), b.kieu); return { b: { ...b, canh, nhe, ten, ...(tham ? { tham, luat } : {}), do: r.ds }, bo: r.bo };
}

// ---- hiểu câu đơn giản ngay trên máy, không cần AI ----
const SO = { 'một': 1, 'hai': 2, 'ba': 3, 'bốn': 4, 'năm': 5, 'sáu': 6, 'bảy': 7, 'tám': 8, 'chín': 9, 'mười': 10, 'vài': 3, 'mấy': 3, 'nhiều': 8 };
const thoat = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), R = s => new RegExp('(?<![\\p{L}])(?:' + s + ')(?![\\p{L}])', 'u');
const TEN_DO = Object.entries(DO).flatMap(([d, g]) => g.tu.split('|').map(t => [t, d])).sort((a, b) => b[0].length - a[0].length);
const TEN_MAU = Object.keys(MAU).sort((a, b) => b.length - a.length);
export function hieu(cau, b) {
  if (b.kieu === 'choi') { const M = String(cau).split(/(?<=[.;])\s+|\n/).flatMap(c => docLuat(c.replace(/^[^:]{1,20}:\s*/, '')) || []); if (M.length) { const con = String(cau).split(/(?<=[.;])\s+|\n/).filter(c => !docLuat(c.replace(/^[^:]{1,20}:\s*/, ''))).join(' '); return [{ viec: 'themthe', L: M }, ...(con.trim() ? hieu(con, b) : [])]; } }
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
      if (b.kieu === 'choi') { const q = datCho({ ...b, do: ds.concat(ra.filter(v => v.viec === 'them').map(v => ({ r: 0, t: 1, ...v, ...(g.s ? { s: g.s } : {}) }))) }, d, ngau(ds.length * 31 + ra.length * 7 + i)); ra.push({ viec: 'them', d, ...q, t: (q.t || 1) * t, ...(mau ? { m: MAU[mau] } : {}) }); continue; }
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

// ---- câu nối tiếp hiểu ngay trên máy, khỏi tốn lượt AI: "bỏ cái vừa rồi", "to hơn nữa" ----
// dich: số thứ tự các món vừa đụng tới. Trả { lui: 1 }, { viec, noi } hoặc null nếu không phải câu kiểu này.
const DEM = '(?:(?:thôi|harry|ơi|à|ừ|ok|cho|làm|nó|cái này|cái đó|cái kia|mấy cái đó|món này|món đó|tất cả)\\s+)*', DUOI = '(?:\\s+(?:hơn|lên|ra|lại|đi|nữa|thêm|chút|tí|một|xíu|nhé|nha|nào|đi mà))+';
const cauGon = s => String(s).normalize('NFC').toLowerCase().replace(/[.,!?…]/g, ' ').replace(/\s+/g, ' ').trim();
export function hieuNhanh(cau, b, dich, toiDa = 6) {
  const s = cauGon(cau), la = r => new RegExp('^' + DEM + '(?:' + r + ')$', 'u').test(s);
  if (la('(?:bỏ|xoá|xóa|huỷ|hủy|quay lại|lùi lại|trả lại)(?: (?:cái|món|đồ|cái đồ|mấy cái))? (?:vừa rồi|vừa nãy|vừa xong|vừa làm|lúc nãy|mới rồi|mới làm)(?: (?:đi|nhé|nha))?|lùi lại|hoàn tác|làm lại như cũ|như cũ đi|trả lại như cũ')) return { lui: 1 };
  const to = la('(?:to|lớn|bự)' + DUOI), nho = la('(?:nhỏ|bé)' + DUOI); if (!to && !nho || !dich.length || dich.length > toiDa) return null;
  const v = to ? 1.35 : .74, viec = dich.flatMap(i => { const o = b.do[i]; return !o || o.d === 'loxo' || o.d === 'gai' ? [] : [{ viec: 'sua', so: i, ...(o.s ? { s: o.d === 'buc' && b.kieu !== 'sung' ? [o.s[0] * v, o.s[1], o.s[2]] : o.s.map(x => x * v) } : { t: o.t * v }) }]; });
  return viec.length ? { viec, noi: to ? 'To hơn rồi nè! Vừa ý bạn chưa?' : 'Nhỏ lại rồi nè! Vừa ý bạn chưa?', goi: to ? ['To hơn nữa', 'Nhỏ lại một chút'] : ['Nhỏ hơn nữa', 'To lên một chút'] } : null;
}
// chuyện trò cơ bản, viết sẵn
export function dapChao(cau) {
  const s = cauGon(cau), co = r => R(r).test(s);
  if (/(?:mình|em|con|tớ|cháu)\s+(?:đang |rất |hơi |cảm thấy |thấy )*(?:buồn|sợ|đau|bị (?:đau|đánh|bắt nạt|mắng|doạ|dọa))/u.test(s)) return 'Mình thương bạn lắm. Bạn kể ngay với bố mẹ hoặc người lớn mà bạn tin nhé. Khi nào bạn muốn thì mình cùng dựng game.';
  if (s.length > 40) return null;
  if (co('cảm ơn|cám ơn')) return 'Không có gì đâu! Mình dựng tiếp nhé?';
  if (co('bạn là ai|tên gì|cậu là ai')) return 'Mình là Harry, chú cú của Tổ Cú. Mình giúp bạn làm game đó!';
  if (co('chào|hello|hi|alo') || /^harry( ơi)?$/.test(s)) return 'Chào bạn! Hôm nay mình cùng dựng gì nào?';
  if (co('đẹp quá|đẹp ghê|tuyệt vời|giỏi quá|thích quá')) return 'Hi hi, tại bạn nghĩ ra ý hay đó! Thêm gì nữa không?';
  return null;
}

// Câu đơn giản là câu máy hiểu gần trọn vẹn. Còn chữ lạ ("hình con rồng") hay ý phức tạp ("đổi lâu đài thành màu hồng") thì để dành cho đơn nhờ AI.
const QUEN = 'thêm|đặt|cho|có|trồng|xây|làm|tạo|dựng|xoá|xóa|bỏ|dọn|hết|tất cả|sạch|và|rồi|với|ở|trên|trong|một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười|vài|mấy|nhiều|cái|con|cây|chiếc|quả|ngôi|toà|tòa|màu|to|lớn|cao|nhỏ|bé|xíu|khổng lồ|rất|bên|trái|phải|phía|đằng|trước|sau|giữa|chính|nữa|đi|nhé|nha|nào|giúp|mình|bạn|harry|ơi|ạ|cảnh|trời|bầu|khu|sang|đổi|chuyển|thành|nhảy|bình thường|trọng lực|thấp|như|mặt trăng|chặng|ải|màn|trận|đối thủ|trùm|cuối|cuối cùng|cùng|đấu|siêu|cực|khó|dễ|vừa|toàn|là|thì|các|những';
export function donGian(cau, L) {
  let s = ' ' + cauGon(cau).replace(/[;:]/g, ' ') + ' '; if (s.split(' ').length > 26 || R('không|đừng|thay|dời|xoay|quanh|xếp|chồng|nối|hình|giống').test(s)) return false;
  if (L && R('đổi|chuyển|thành|sang').test(s) && L.some(v => v.viec !== 'canh' && v.viec !== 'nhe')) return false;
  const bo = t => { s = s.replace(new RegExp(R(t).source, 'gu'), ' '); };
  for (const [t] of TEN_DO) bo(thoat(t)); for (const t of TEN_MAU) bo(thoat(t)); for (const c of Object.values(CANH)) bo(c.tu); for (const t of Object.values(TEN_SAN)) bo(t);
  bo(QUEN.split('|').sort((a, b) => b.length - a.length).join('|')); bo('\\d+'); return new Set(s.split(/[\s\d]+/).filter(Boolean)).size <= 1;
}

// Ải: "5 chặng ở núi lửa và sa mạc, cuối cùng có 2 trùm siêu khó"
const TEN_SAN = { choica: 'chòi cá|ven sông|bờ sông', suoi: 'suối khoáng|suối', dem: 'biển đêm|ban đêm', bien: 'bãi biển|biển', vutru: 'vũ trụ|mặt trăng', sen: 'hồ sen|sen', tre: 'rừng tre|tre', samac: 'sa mạc', tuyet: 'núi tuyết|tuyết', lua: 'núi lửa|dung nham', laudai: 'lâu đài' };
const dem = (s, tu) => { const m = s.match(new RegExp('(\\d+|' + Object.keys(SO).join('|') + ')\\s+(?:con |tên |người |ông )?(?:' + tu + ')(?![\\p{L}])', 'u')); return m ? SO[m[1]] || +m[1] : 0; };
export function hieuAi(cau, a, ids) {
  let s = ' ' + String(cau).normalize('NFC').toLowerCase().replace(/\s+/g, ' ') + ' '; const san = [];
  for (const [id, tu] of Object.entries(TEN_SAN)) for (const t of tu.split('|')) { const m = R(t).exec(s); if (m) { san.push([m.index, id]); s = s.replace(R(t), x => '_'.repeat(x.length)); break; } }
  san.sort((x, y) => x[0] - y[0]); const tr = R('trùm|khổng lồ').test(s) ? dem(s, 'trùm|khổng lồ') || 1 : 0;
  const n = Math.min(MAX_CHANG, Math.max(dem(s, 'chặng|ải|màn|đối thủ|võ sĩ|trận'), tr, san.length)), muc = R('khó dần').test(s) ? -1 : R('siêu khó|cực khó').test(s) ? 3 : R('khó').test(s) ? 2 : R('dễ').test(s) ? 0 : -1;
  if (!n && muc < 0) return null; if (!n || R('thành|đổi|hết').test(s) && !san.length && !tr && muc >= 0) return { ...a, chang: a.chang.map(c => ({ ...c, muc })) };
  const con = ids.slice(); let k = [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7); const bat = () => con.splice((k = (k * 16807 + 11) % 2147483647) % con.length, 1)[0];
  return { ...a, chang: Array.from({ length: n }, (_, i) => { const t = i >= n - tr; return { san: (san.length ? san[Math.floor(i * san.length / n)] : [0, SAN[i % SAN.length][0]])[1], doi: bat(), muc: muc >= 0 ? muc : Math.min(3, Math.floor(i * 4 / Math.max(4, n))), trum: t ? 1 : 0, loi: t ? 'Ta là trùm ở đây!' : '' }; }) };
}

// ---- hỏi AI qua máy chủ của Tổ Cú (may-chu/src/ai.js). Khoá API chỉ nằm ở máy chủ, không bao giờ ở trang này ----
// BAT = true khi máy chủ đã có khoá. Phải đăng nhập mới hỏi được.
const BAT = true, MAY_CHU = window.TOCU_MAYCHU ?? 'https://to-cu.to-cu.workers.dev';
const the = () => { try { return JSON.parse(localStorage.getItem('tocu-mc') || 'null')?.[HS.toi()?.id]?.the || ''; } catch { return ''; } };
export const coAI = () => !!(window.TOCU_AI ?? BAT);
const LOI = { 'chua-dang-nhap': 'Bạn chưa đăng nhập nên mình dựng theo từ khoá thôi. Về sảnh, bấm Tài khoản để đăng nhập nhé.', 'chua-moi': 'Tài khoản này chưa mở phần AI nên mình dựng theo từ khoá thôi.', 'het-luot': 'Hôm nay hết lượt AI rồi, mai lại có nhé. Giờ mình dựng theo từ khoá thôi.', 'het-tien': 'Tháng này phần AI của cả nhà hết lượt rồi. Giờ mình dựng theo từ khoá thôi.', 'chua-bat': 'Phần AI chưa bật nên mình dựng theo từ khoá thôi.', 'ai-tu-choi': 'Đơn này mình không làm được. Bạn sửa lại ý khác nhé.' };
const loiTay = k => Object.assign(new Error(LOI[k]), { tay: 1 }); // tay: không dùng được AI, Harry tự làm theo từ khoá trong đơn
const goiMay = (o, t) => fetch(MAY_CHU + '/ai', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + the() }, body: JSON.stringify(o), signal: AbortSignal.timeout?.(t) });
// xem trước còn bao nhiêu lượt, không tốn lượt: { con } hoặc { tay: lý do không dùng được AI } hoặc {} nếu chưa biết
export async function xemLuot() {
  if (!coAI()) return { tay: LOI['chua-bat'] }; if (!the()) return { tay: LOI['chua-dang-nhap'] };
  try { const r = await goiMay({ viec: 'con' }, 15000), o = await r.json(); return r.ok ? (o.con > 0 ? { con: o.con, choi: o.choi, tiem: o.tiem } : { con: 0, tay: LOI['het-luot'] }) : o.loi !== 'ai-tu-choi' && LOI[o.loi] ? { tay: LOI[o.loi] } : {}; } catch { return {}; }
}
export async function hoiAI(cau, viec, du) {
  if (!the()) throw loiTay('chua-dang-nhap'); let r, o;
  try { r = await goiMay({ viec, cau: String(cau).slice(0, 800), du }, 90000); o = await r.json(); } catch { throw new Error('Mạng chập chờn nên mình nghe không rõ. Đơn vẫn còn đây, bạn bấm Làm lại nhé.'); }
  if (!r.ok) throw o.loi === 'ai-tu-choi' || !LOI[o.loi] ? new Error(LOI[o.loi] || 'Ôi, mình nghĩ mãi chưa ra. Đơn vẫn còn đây, bạn bấm Làm lại nhé.') : loiTay(o.loi); return o;
}
export const tomTat = b => ({ ...(b.kieu === 'choi' ? { the: b.the, tham: b.tham, luat: luatCua(b) } : {}), canh: b.canh, nhe: b.nhe, mon: b.do });
