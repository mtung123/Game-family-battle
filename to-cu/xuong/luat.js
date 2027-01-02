// Thẻ luật "Khi… thì…" của các game chạy ở choi/. Thẻ chỉ là dữ liệu chọn từ các danh sách dưới đây, không có mã của người chơi
// hay của AI chạy trong máy ai cả, nên nhận game của bạn gửi vẫn an toàn. choi/tran.js là nơi làm theo thẻ.
//   thẻ: { khi, d, k, n, neu, nn, thi, td, tk, tn, chu }, trường nào không dùng thì bỏ
//     khi: mã trong KHI, d: loại món ('' là món nào cũng được, 'bay' là mọi bẫy), k: số nhãn của món, n: số
//     neu: mã trong NEU, nn: số      thi: mã trong THI, td, tk: món bị tác động, tn: số, chu: câu hiện lên
// Thêm sự kiện hay hành động: thêm một dòng ở đây rồi cho choi/tran.js biết cách chạy.
import { DO, NHAN } from './mon.js';

export const MAX_THE = 30;
const S = (dv, chon, mac, am) => ({ dv, chon, mac, am });
export const KHI = {
  batdau: { ten: 'bắt đầu chơi', tu: 'bắt đầu|vào game|vào chơi' },
  cham: { ten: 'chạm vào', mon: 1, tu: 'chạm|đụng|dẫm|giẫm|đạp|nhặt|ăn|lấy|bấm' },
  sao: { ten: 'nhặt đủ', so: S('sao', [0, 3, 5, 10, 15, 20], 0), het: 'hết sao' },
  diem: { ten: 'được', so: S('điểm', [5, 10, 15, 20, 30, 50, 100], 10) },
  roi: { ten: 'rơi xuống vực', tu: 'rơi|ngã|té|rớt' },
  quai: { ten: 'bị quái hay ma chạm vào', tu: 'quái chạm|ma chạm|gặp quái|gặp ma|bị quái|bị ma|đụng quái|đụng ma|chạm quái|chạm ma|chạm vào quái|chạm vào ma' },
  bibat: { ten: 'bị bắt', tu: 'bị bắt|bị tìm thấy' },
  ha: { ten: 'hạ đủ', so: S('quái', [1, 3, 5, 10, 20, 30], 10) },
  bathet: { ten: 'bắt được hết mọi người', tu: 'bắt hết|bắt được hết|tìm được hết|tìm hết' },
  hetdot: { ten: 'hết các đợt quái', tu: 'hết đợt|hết quái|hạ hết quái' },
  sau: { ten: 'chơi được', so: S('giây', [5, 10, 20, 30, 60, 90], 30) },
  moi: { ten: 'cứ mỗi', so: S('giây', [3, 5, 10, 15, 20, 30], 10) },
  hetmang: { ten: 'hết mạng', tu: 'hết mạng|hết tim' },
  hetgio: { ten: 'hết giờ', tu: 'hết giờ|hết thời gian' },
};
export const NEU = {
  saodu: { ten: 'đã nhặt hết sao' },
  diemtu: { ten: 'có từ', so: S('điểm trở lên', [1, 5, 10, 20, 50], 10) },
  diemduoi: { ten: 'có dưới', so: S('điểm', [1, 5, 10, 20, 50], 10) },
  mangduoi: { ten: 'còn dưới', so: S('mạng', [2, 3, 4], 2) },
  henxui: { ten: 'hên, 1 trong', so: S('lần', [2, 3, 5, 10], 2) },
};
export const THI = {
  diem: { ten: 'cộng', so: S('điểm', [1, 2, 5, 10, -1, -2, -5], 1, 'trừ'), nhom: 'Điểm và mạng' },
  mang: { ten: 'thêm', so: S('mạng', [1, 2, -1, -2], -1, 'mất'), nhom: 'Điểm và mạng' },
  gio: { ten: 'thêm', so: S('giây', [5, 10, 20, -5, -10], 5, 'bớt'), nhom: 'Điểm và mạng' },
  vexp: { ten: 'về chỗ xuất phát', tu: 'về chỗ xuất phát|về xuất phát|về điểm xuất phát|quay lại từ đầu|về đầu|chơi lại từ đầu', nhom: 'Người chơi' },
  vemoc: { ten: 'về cờ gần nhất', tu: 'về cờ|hồi sinh|về chỗ hồi sinh', nhom: 'Người chơi' },
  toi: { ten: 'bay tới chỗ', mon: 1, nhom: 'Người chơi', tu: 'bay tới|dịch chuyển tới|đi tới|nhảy tới' },
  bat: { ten: 'bật thật cao', tu: 'bật cao|bật lên|bật thật cao|nảy lên|bay lên', nhom: 'Người chơi' },
  nhanh: { ten: 'chạy nhanh', so: S('giây', [2, 5, 10], 5), tu: 'chạy nhanh|tăng tốc|nhanh hơn|siêu tốc', nhom: 'Người chơi' },
  cham: { ten: 'chạy chậm', so: S('giây', [2, 5, 10], 5), tu: 'chạy chậm|đi chậm|chậm lại', nhom: 'Người chơi' },
  dung: { ten: 'đứng hình', so: S('giây', [1, 2, 3], 1), tu: 'đứng hình|đứng yên|choáng|đóng băng', nhom: 'Người chơi' },
  nhe: { ten: 'nhảy cao hơn', so: S('giây', [5, 10, 20], 10), tu: 'nhảy cao', nhom: 'Người chơi' },
  baove: { ten: 'không sợ bẫy', so: S('giây', [3, 5, 10], 5), tu: 'bất tử|không sợ bẫy|không sợ|được bảo vệ', nhom: 'Người chơi' },
  an: { ten: 'biến mất', mon: 1, tu: 'biến mất|mất', nhom: 'Đồ trong map' },
  hien: { ten: 'hiện ra', mon: 1, tu: 'hiện ra|xuất hiện|mọc lại', nhom: 'Đồ trong map' },
  mo: { ten: 'mở', mon: 1, tu: 'mở', nhom: 'Đồ trong map' },
  dong: { ten: 'đóng', mon: 1, tu: 'đóng', nhom: 'Đồ trong map' },
  quai: { ten: 'gọi ra', so: S('quái', [1, 2, 3, 5], 2), nhom: 'Đồ trong map' },
  chu: { ten: 'hiện chữ', chu: 1, nhom: 'Lời nhắn' },
  thang: { ten: 'thắng', tu: 'thắng|chiến thắng', nhom: 'Kết thúc' },
  nhieudiem: { ten: 'ai nhiều điểm nhất thì thắng', tu: 'nhiều điểm nhất', nhom: 'Kết thúc' },
  thua: { ten: 'thua', tu: 'thua', nhom: 'Kết thúc' },
};
const HAI = { mang: 1, diem: 1, gio: 1 };
// thẻ này có hại cho người chơi không, để biết lúc nào kêu đau
export const coHai = c => HAI[c.thi] ? c.tn < 0 : ['vexp', 'vemoc', 'cham', 'dung', 'thua'].includes(c.thi);

// ---- làm sạch: thẻ từ bạn gửi, từ AI, từ bản cũ đều qua đây ----
const so = (v, g) => { v = Math.round(Number(v)); return Number.isFinite(v) ? Math.max(g.am ? -999 : g.chon[0] ? 1 : 0, Math.min(999, v)) : g.mac; };
const mon = (v, bay) => v === '' || v === undefined || v === null ? '' : bay && v === 'bay' ? 'bay' : Object.hasOwn(DO, v) ? v : null;
const nhan = v => Number.isInteger(v) && v > 0 && v < 10 ? v : 0;
export function sachThe(c) {
  if (!c || typeof c !== 'object' || !Object.hasOwn(KHI, c.khi) || !Object.hasOwn(THI, c.thi)) return null; const K = KHI[c.khi], T = THI[c.thi], r = { khi: c.khi };
  if (K.mon) { const d = mon(c.d, 1), k = nhan(c.k); if (d === null || !d && !k) return null; if (d) r.d = d; if (k) r.k = k; } if (K.so) r.n = so(c.n, K.so);
  if (c.neu && Object.hasOwn(NEU, c.neu)) { r.neu = c.neu; if (NEU[c.neu].so) r.nn = so(c.nn, NEU[c.neu].so); }
  r.thi = c.thi; if (T.mon) { const d = mon(c.td), k = nhan(c.tk); if (d === null || !d && !k) return null; if (d) r.td = d; if (k) r.tk = k; } if (T.so) { r.tn = so(c.tn, T.so); if (!r.tn) r.tn = T.so.mac; }
  if (T.chu) { r.chu = String(c.chu ?? '').replace(/[<>&"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40); if (!r.chu) return null; } return r;
}
export const sachLuat = L => (Array.isArray(L) ? L : []).slice(0, 200).map(sachThe).filter(Boolean).slice(0, MAX_THE);

// ---- đọc thẻ thành câu tiếng Việt ----
const thuong = s => s.charAt(0).toLowerCase() + s.slice(1);
export const tenMon = (d, k) => (d === 'bay' ? 'bẫy' : d ? thuong(DO[d].ten) : 'món') + (k ? ' ' + NHAN[k - 1][1].toLowerCase() : '');
const demSo = (g, v) => `${g.so.am && v < 0 ? g.so.am : g.ten} ${Math.abs(v)} ${g.so.dv}`;
export const cauKhi = c => { const K = KHI[c.khi]; return K.mon ? `${K.ten} ${tenMon(c.d, c.k)}` : K.so ? (K.het && !c.n ? 'nhặt ' + K.het : demSo(K, c.n)) : K.ten; };
export const cauNeu = c => c.neu ? (NEU[c.neu].so ? demSo(NEU[c.neu], c.nn) : NEU[c.neu].ten) : '';
export const cauThi = c => { const T = THI[c.thi]; return T.chu ? `${T.ten} “${c.chu}”` : T.mon ? (['toi', 'mo', 'dong'].includes(c.thi) ? `${T.ten} ${tenMon(c.td, c.tk)}` : `${tenMon(c.td, c.tk)} ${T.ten}`) : T.so ? demSo(T, c.tn) : T.ten; };
export const cauThe = c => `${c.khi === 'moi' ? 'Cứ' + cauKhi(c).slice(2) : 'Khi ' + cauKhi(c)}${c.neu ? ` mà ${cauNeu(c)}` : ''} thì ${cauThi(c)}`;

// ---- bộ thẻ có sẵn của từng kiểu game: chọn kiểu là có ngay, rồi thêm bớt tuỳ ý ----
const c = (khi, thi, o) => ({ khi, thi, ...o }), B = (thi, o) => c('cham', thi, { d: 'bay', ...o }), MAT = { tn: -1 };
const BO = {
  vuot: () => [c('roi', 'mang', MAT), c('roi', 'vemoc'), B('mang', MAT), B('vemoc'), c('cham', 'thang', { d: 'cup' }), c('hetmang', 'thua'), c('hetgio', 'thua')],
  dua: () => [B('dung', { tn: 1 }), c('cham', 'thang', { d: 'dich' })],
  duoi: t => t.vai === 'chay' ? [B('dung', { tn: 1 }), c('bibat', 'thua'), c('hetgio', 'thang')] : [B('dung', { tn: 1 }), c('bathet', 'thang'), c('hetgio', 'thua')],
  tron: t => t.vai === 'tim' ? [B('dung', { tn: 1 }), c('bathet', 'thang'), c('hetgio', 'thua')] : [B('dung', { tn: 1 }), c('bibat', 'thua'), c('hetgio', 'thang')],
  mecung: () => [B('mang', MAT), B('vemoc'), c('quai', 'mang', MAT), c('quai', 'vemoc'), c('cham', 'thang', { d: 'cup', neu: 'saodu' }), c('hetmang', 'thua'), c('hetgio', 'thua')],
  song: () => [B('mang', MAT), c('quai', 'mang', MAT), c('hetdot', 'thang'), c('hetmang', 'thua')],
};
export const boSan = (the, tham) => sachLuat(BO[the]?.(tham || {}) || [c('roi', 'vexp'), c('hetgio', 'nhieudiem')]);
export const luatCua = b => b.luat ? sachLuat(b.luat) : boSan(b.the, b.tham);

// ---- hiểu câu "khi … thì …" ngay trên máy, không cần AI ----
const R = s => new RegExp('(?<![\\p{L}])(?:' + s + ')(?![\\p{L}])', 'u'), SO = { một: 1, hai: 2, ba: 3, bốn: 4, năm: 5, mười: 10 };
const TEN = [...Object.entries(DO).flatMap(([d, g]) => g.tu.split('|').map(t => [t, d])), ['bẫy', 'bay'], ['cửa', 'cua'], ['đích', 'cup']].filter(([, d]) => d === 'bay' || DO[d]).sort((a, b) => b[0].length - a[0].length);
const timMon = s => { for (const [t, d] of TEN) if (R(t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(s)) { const sau = s.slice(s.indexOf(t) + t.length), so = +(/số (\d)/.exec(s)?.[1] || 0), m = NHAN.map(([, n], i) => [n.toLowerCase(), i + 1]).sort((a, b) => b[0].length - a[0].length).find(([n]) => R('^ (?:màu )?' + n).test(sau) || sau.trimStart().replace(/^màu /, '').startsWith(n)); return { d, k: so || m?.[1] || 0 }; } return null; };
const timSo = s => { const m = /\d+/.exec(s.replace(/số \d/, '')); if (m) return +m[0]; for (const w of s.split(' ')) if (SO[w]) return SO[w]; return null; };
function docKhi(s) {
  const n = timSo(s); for (const k of ['batdau', 'quai', 'bibat', 'bathet', 'hetdot', 'hetmang', 'hetgio', 'roi']) if (R(KHI[k].tu).test(s)) return { khi: k };
  if (R('mỗi|cứ').test(s) && R('giây').test(s)) return { khi: 'moi', n: n ?? 10 }; if (R('giây|phút').test(s)) return { khi: 'sau', n: (n ?? 1) * (R('phút').test(s) ? 60 : 1) }; if (R('điểm').test(s) && n) return { khi: 'diem', n };
  if (R('hạ|diệt').test(s) && R('quái').test(s)) return { khi: 'ha', n: n ?? 1 }; if (R('sao').test(s) && (n || R('hết|đủ').test(s))) return { khi: 'sao', n: n ?? 0 }; const m = timMon(s); return m && { khi: 'cham', ...m };
}
function docThi(s, v) {
  const n = timSo(s), am = R('trừ|mất|bớt').test(s) ? -1 : 1, m = timMon(s);
  if (R('nhiều điểm nhất').test(s)) return { thi: 'nhieudiem' }; if (R('điểm').test(s) && !R('xuất phát').test(s)) return { thi: 'diem', tn: am * (n ?? 1) }; if (R('mạng|tim').test(s) && (n || am < 0 || R('thêm|cộng').test(s))) return { thi: 'mang', tn: am * (n ?? 1) };
  if (R('thêm|cộng|trừ|bớt').test(s) && R('giây').test(s)) return { thi: 'gio', tn: am * (n ?? 5) }; if (R('quái').test(s)) return { thi: 'quai', tn: n ?? 2 };
  const ch = /(?:hiện chữ|nói|hiện câu)\s*[:“"]?\s*(.+?)[”"]?$/u.exec(v); if (ch) return { thi: 'chu', chu: ch[1] };
  for (const k of ['vexp', 'vemoc', 'bat', 'nhanh', 'cham', 'dung', 'nhe', 'baove', 'thang', 'thua']) if (R(THI[k].tu).test(s)) return { thi: k, tn: n ?? undefined };
  for (const k of ['hien', 'an', 'mo', 'dong', 'toi']) if (m && m.d !== 'bay' && R(THI[k].tu).test(s)) return { thi: k, td: m.d, tk: m.k }; return null;
}
// Trả về danh sách thẻ, hoặc null nếu không phải câu luật. Một chữ "khi" có thể kèm nhiều chữ "thì", nối bằng "và".
export function docLuat(cau) {
  const v = String(cau).normalize('NFC').replace(/\s+/g, ' ').trim(), m = /^(?:harry ơi[, ]*)?(?:thêm luật[:, ]*)?(?:khi|hễ|nếu|cứ|lúc)\s+(.+?)[, ]+(?:thì|là)\s+(.+?)[.!]*$/iu.exec(v); if (!m) return null;
  const s = m[1].toLowerCase(), k = docKhi(/^cứ/iu.test(v) ? 'cứ ' + s : s); if (!k) return []; if (k.khi === 'cham' && k.d === 'xuatphat') return [];
  return sachLuat(m[2].split(/(?<![\p{L}])và(?![\p{L}])|,/u).map(x => docThi(x.trim().toLowerCase(), x.trim())).filter(Boolean).map(t => ({ ...k, ...t })));
}
