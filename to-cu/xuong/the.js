// Các kiểu game chạy trên khung chung ở choi/. Chỉ có dữ liệu và phép tính, không dùng three.js.
// Thêm kiểu mới: thêm một mục vào THE. Mỗi mục gồm
//   ten, ta, mau  tên, một câu giới thiệu, màu thẻ
//   luat(tham)    luật viết bằng dữ liệu, máy chơi (choi/tran.js) đọc:
//       san   'vuc' rơi xuống là hồi sinh, 'dat' nền đất phẳng
//       thang 'dich' tới đích, 'bat' bắt hết, 'gio' trụ hết giờ, 'dot' qua hết các đợt quái
//       chạm bẫy, rơi vực, thắng thua ra sao thì nằm ở thẻ luật (luat.js), người chơi đổi được
//       may   máy đóng vai gì: 'dua' chạy đua, 'duoi' đuổi mình, 'chay' chạy trốn mình, 'tim' đi tìm mình, 'tron' trốn cho mình tìm, 'ma' canh mê cung, 'quai' kéo tới từng đợt
//       thuTu phải qua mốc theo thứ tự, canSao đủ sao mới mở đích, dem số giây cho người trốn chạy trước, nem có nút ném bóng
//   tham          các nút chỉnh của kiểu đó: { mã: { ten, chon: [[giá trị, chữ]], mac } }
//   hoi           câu hỏi trắc nghiệm của Harry; ct: câu trả lời nào đặt phần nào của công thức
//   nen(ct)       dựng nền chơi được ngay từ công thức: { hat, kho 0..2, dai 1..3, ...} → { do, tham, luat nếu có thẻ riêng }. Cùng hat thì ra cùng map
import { DO, CANH, CHOI, sachDsChoi, vatChoi } from './mon.js';

const tr = v => Math.round(v * 100) / 100, kep = (v, a, b) => Math.max(a, Math.min(b, v));
export function ngau(h) { let s = (Math.abs(Math.floor(h)) % 2147483646) + 1; const f = () => (s = s * 16807 % 2147483647) / 2147483647; f(); f(); return f; }
// đồ trang trí hợp với từng cảnh: [đồ nhỏ], [đồ to phía xa]
const TRANG = { dongco: [['cay', 'hoa', 'nam'], ['nuituyet', 'nha']], bien: [['dua', 'da', 'hoa'], ['da', 'dua']], tuyet: [['thong', 'nguoituyet', 'da'], ['nuituyet', 'thong']], samac: [['xuongrong', 'da', 'thung'], ['chop', 'xuongrong']], dem: [['den', 'thong', 'nam'], ['lau', 'nuituyet']], hoanghon: [['cay', 'den', 'rao'], ['nha', 'nuituyet']], keo: [['keo', 'bong', 'nam'], ['lau', 'keo']], lua: [['da', 'den', 'xuongrong'], ['nuilua', 'nuilua']], vutru: [['den', 'da', 'bong'], ['cau', 'nuilua']] };
const canhCua = ct => Object.hasOwn(CANH, ct.canh) ? ct.canh : 'dongco';

// ---- đường nhảy: nối các đoạn có sẵn, đoạn nào cũng vừa sức nhảy nên luôn tới được đích ----
// [cỡ bệ, khoảng trống, độ cao mỗi bậc, nửa bề ngang cầu hẹp, nhịp bẫy (giây)]
const KHO = [[3.2, 1.1, .45, .65, 5.2], [2.7, 1.6, .65, .45, 4], [2.2, 2.05, .85, .32, 3.1]];
export const DOAN = {
  nhay: ['Bệ nhảy', (p, K, R) => { for (let i = 0; i < 3; i++) p.be(K[0], K[1], (i % 2 ? 1 : -1) * (.3 + R() * .7), (R() - .3) * .5); p.sao(-K[0] / 2, 0); }],
  thang: ['Bậc lên cao', (p, K, R) => { for (let i = 0; i < 4; i++) p.be(K[0] * .85, K[1] * .6, (R() - .5) * .8, K[2]); p.sao(-K[0] * .4, 0); }],
  hep: ['Cầu hẹp', (p, K) => { p.dai(7, K[3] * 2, K[1] * .6); p.sao(-3.5, 0); }],
  troi: ['Bệ trôi', (p, K, R) => { for (let i = 0; i < 2; i++) p.be(2.8, K[1] * .75, 0, 0, { d: 'betroi', q: 2 + K[1], v: K[4], ngang: 1 }); p.be(K[0], K[1] * .75, 0, 0); }],
  sap: ['Bệ sập', (p, K, R) => { for (let i = 0; i < 4; i++) p.be(2.2, K[1] * .7, (R() - .5) * 1.2, 0, { d: 'beroi' }); }],
  quay: ['Thanh quay', (p, K) => { p.dai(8, 6, .9); p.them('thanhquay', -4, 0, { v: K[4] }); p.sao(-1.2, 2.2); }],
  bua: ['Búa lắc', (p, K) => { p.dai(9, 3.6, .9); p.them('bua', -6.4, 0, { v: K[4] * .75 }); p.them('bua', -2.6, 0, { v: K[4] * .75 }); p.sao(-4.5, 0); }],
  lua: ['Ô dung nham', (p, K) => { p.dai(13, 3, .9); for (const x of [-11, -6.8, -2.6]) p.them('nham', x, 0, { s: [K[1] * .8, .1, 3] }); p.sao(-3.8, 0); }],
  gai: ['Bẫy gai', (p, K) => { p.dai(12, 3.4, .9); [-10, -6.2, -2.4].forEach((x, i) => p.them('gai', x, i % 2 ? .9 : -.9, { t: 1.5, r: 90 })); p.sao(-5.5, -.9); }],
  loxo: ['Lò xo bật cao', (p, K) => { p.be(3, .8, 0, 0); p.them('loxo', -1.2, 0); p.be(3.4, 1.1, 0, 2.5); p.sao(-1.7, 0); }],
};
const THUTU = [['nhay', 'hep', 'thang', 'gai', 'loxo', 'troi', 'lua'], ['nhay', 'gai', 'thang', 'lua', 'troi', 'quay', 'loxo', 'sap', 'hep', 'bua'], ['sap', 'lua', 'troi', 'bua', 'thang', 'quay', 'hep', 'loxo', 'gai', 'nhay']];
const HUONG = [[1, 0], [0, 1], [-1, 0], [0, -1]];
function duongNhay(ct, R) {
  const kho = ct.kho, soDoan = [0, 4, 7, 9][ct.dai], L = [], c = canhCua(ct), K = KHO[kho], DAI = 17;
  const muon = (Array.isArray(ct.doan) ? ct.doan : []).filter(d => Object.hasOwn(DOAN, d)).slice(0, 9), san = THUTU[kho].slice(); for (let i = san.length - 1; i > 1; i--) { const j = 1 + Math.floor(R() * i); [san[i], san[j]] = [san[j], san[i]]; }
  const doan = muon.length ? muon : Array.from({ length: soDoan }, (_, i) => san[i % san.length]);
  let x = 0, z = 0, y = 2.5, h = 0, mau = 0, hangX = 0; const MAU = ['#3fae62', '#2b86f5', '#fb8500', '#8d4fe0', '#ff6fb0'];
  const f = () => HUONG[h], cho = (tien, ngang) => { const [a, b] = f(); return { x: x + a * tien - b * ngang, z: z + b * tien + a * ngang }; }, xoay = () => [0, 270, 180, 90][h];
  const p = { // tien, ngang tính từ mép trước của bệ vừa đặt
    be(co, trong, ngang, cao, o = {}) { const { ngang: n, d = 'be', ...k } = o; y = kep(y + cao, 1.5, 21); L.push({ d, ...cho(trong + co / 2, ngang), y: y - .5 + (d === 'beroi' ? .1 : 0), r: xoay() + (n ? 90 : 0), s: [co, d === 'beroi' ? .4 : .5, co], ...(d === 'be' ? { m: MAU[mau % 5] } : {}), ...k }); [x, z] = (({ x, z }) => [x, z])(cho(trong + co, 0)); },
    dai(dai, rong, trong) { L.push({ d: 'be', ...cho(trong + dai / 2, 0), y: y - .5, r: xoay(), s: [dai, .5, rong], m: MAU[mau % 5] }); [x, z] = (({ x, z }) => [x, z])(cho(trong + dai, 0)); },
    them(d, tien, ngang, o = {}) { L.push({ d, ...cho(tien, ngang), y, r: xoay(), ...o, ...(o.r ? { r: o.r + xoay() } : {}) }); },
    sao(tien, ngang, cao = .1) { L.push({ d: 'sao', ...cho(tien, ngang), y: y + cao }); },
  };
  const [nho, to] = TRANG[c];
  const dao = (d, co, trong) => { const q = cho(trong + co / 2, 0); L.push({ d: 'be', ...q, y: y - .8, s: [co, .8, co], m: '#f2c14e' }); L.push({ d, x: q.x, z: q.z, y, r: xoay() }); for (const s of [-1, 1]) { const g = nho[Math.floor(R() * nho.length)]; L.push({ d: g, x: q.x + s * (co / 2 - .75), z: q.z + (R() < .5 ? -1 : 1) * (co / 2 - .75), y, t: .6 }); } return q; };
  let q = dao('xuatphat', 5.4, -5.4), dem = 1, ve = 1; // ve: chiều đang chạy trên hàng (1 sang phải, -1 sang trái)
  doan.forEach((d, i) => {
    // mỗi hàng 3 đoạn rồi rẽ xuống hàng sau và chạy ngược lại
    if (h === 1) { h = ve > 0 ? 0 : 2; hangX = 0; } else if (hangX >= 3) { h = 1; ve = -ve; }
    hangX++; x = q.x + f()[0] * 2.7; z = q.z + f()[1] * 2.7; mau = i; DOAN[d][1](p, K, R); q = dao(i === doan.length - 1 ? 'cup' : 'co', 5.4, K[1] * .8); dem++;
  });
  // dời cả đường về giữa map, hạ vừa tầm
  const bx = L.map(o => o.x), bz = L.map(o => o.z), mx = (Math.min(...bx) + Math.max(...bx)) / 2, mz = (Math.min(...bz) + Math.max(...bz)) / 2; for (const o of L) { o.x -= mx; o.z -= mz; }
  const rx = (Math.max(...bx) - Math.min(...bx)) / 2, rz = (Math.max(...bz) - Math.min(...bz)) / 2;
  for (let i = 0; i < 6; i++) { const a = (i + R() * .6) * Math.PI / 3; L.push({ d: to[i % 2], x: kep(Math.cos(a) * (rx + 9), -42, 42), z: kep(Math.sin(a) * (rz + 11), -42, 42), y: 0, ...(DO[to[i % 2]].s ? { s: [5, 5, 5] } : { t: 1.6 }) }); }
  return L;
}

// ---- đường đua: một vòng khép kín, mốc ở mỗi khúc cua ----
function duongDua(ct, R) {
  const n = [0, 5, 7, 9][ct.dai], [a, b] = [0, [17, 13], [24, 18], [32, 25]][ct.dai], L = [], c = canhCua(ct), P = [], [nho, to] = TRANG[c];
  for (let i = 0; i < n; i++) { const g = i / n * Math.PI * 2 - Math.PI / 2, u = i ? .78 + R() * .36 : 1; P.push([Math.cos(g) * a * u, Math.sin(g) * b * u]); }
  const bay = [['rao', 'tangtoc'], ['rao', 'tangtoc', 'bua', 'nham'], ['bua', 'thanhquay', 'rao', 'nham', 'tangtoc']][ct.kho];
  P.forEach((p, i) => {
    const q = P[(i + 1) % n], dx = q[0] - p[0], dz = q[1] - p[1], d = Math.hypot(dx, dz), r = Math.round(Math.atan2(-dz, dx) * 180 / Math.PI), tai = (u, w = 0) => ({ x: p[0] + dx * u - dz / d * w, z: p[1] + dz * u + dx / d * w });
    L.push({ d: 'duong', ...tai(.5), y: i * .01, r, s: [d + 4, .06, 7] });
    if (i) { const t = P[i - 1]; L.push({ d: 'moc', x: p[0], z: p[1], r: Math.round(Math.atan2(-(q[1] - t[1]), q[0] - t[0]) * 180 / Math.PI) + 90 }); } else { L.push({ d: 'dich', ...tai(.12), r: r + 90 }, { d: 'xuatphat', ...tai(.02), y: .06, r }); }
    const k = bay[Math.floor(R() * bay.length)], cach = d > 15 ? [.38, .66] : [.55]; cach.forEach((u, j) => { const m = j ? bay[Math.floor(R() * bay.length)] : k; if (!i && u < .5) return; if (m === 'rao') for (const w of [-1, 1]) L.push({ d: 'rao', ...tai(u, w * 1.05), r: r + 90 }); else if (m === 'nham') L.push({ d: 'nham', ...tai(u, R() < .5 ? -1.5 : 1.5), y: .1, r, s: [1.2, .1, 3] }); else L.push({ d: m, ...tai(u, m === 'tangtoc' ? R() * 3 - 1.5 : 0), y: m === 'tangtoc' ? .1 : 0, r, ...(m === 'bua' ? { t: 1.2, v: 3 } : m === 'thanhquay' ? { v: 4.5 } : {}) }); });
    L.push({ d: 'sao', ...tai(.5, R() * 4 - 2), y: .1 }, { d: nho[i % nho.length], ...tai(.5, 6 + R() * 2), t: 1.2 }, { d: nho[(i + 1) % nho.length], ...tai(.3, -6 - R() * 2), t: 1.1 });
  });
  L.push({ d: to[0], x: 0, z: 0, ...(DO[to[0]].s ? { s: [5, 5, 5] } : { t: ct.dai > 1 ? 1.5 : 1 }) }); return L;
}

// ---- sân rộng: rải đồ khắp sân, chừa lối đi, chỗ xuất phát để trống ----
function sanRong(ct, R, rong, so, mon) {
  const L = [{ d: 'xuatphat', x: 0, z: 0 }], [nho, to] = TRANG[canhCua(ct)]; let thu = 0; const chiem = [[0, 0, 2.6]];
  const dat = (o, r, ria = 1) => { for (let i = 0; i < 40; i++) { const x = (R() * 2 - 1) * (rong - ria - r), z = (R() * 2 - 1) * (rong - ria - r); if (chiem.every(([a, b, c]) => Math.hypot(a - x, b - z) > c + r + 1.3)) { chiem.push([x, z, r]); L.push({ ...o, x: tr(x), z: tr(z) }); return true; } } return false; };
  while (L.length <= so && thu++ < so * 2) { const m = mon[Math.floor(R() * mon.length)], g = DO[m]; dat({ d: m, r: Math.floor(R() * 4) * 90, ...(g.s ? { s: g.s.map((v, i) => i === 1 ? v : v * (.9 + R() * .3)) } : {}) }, g.s ? Math.max(g.s[0], g.s[2]) / 2 : g.r); }
  for (let i = 0; i < 8; i++) dat({ d: nho[i % nho.length], t: 1.2 }, 1); for (let i = 0; i < 5; i++) dat({ d: 'sao', y: .1 }, .5);
  for (let i = 0; i < 4; i++) { const a = (i + .5) * Math.PI / 2, g = to[i % 2]; L.push({ d: g, x: kep(Math.cos(a) * (rong + 9) * 1.3, -42, 42), z: kep(Math.sin(a) * (rong + 9) * 1.3, -42, 42), ...(DO[g].s ? { s: [5, 5, 5] } : { t: 1.5 }) }); }
  return { L, dat };
}

// ---- tự chế luật: sân trống hoặc vài mẫu để trẻ xem thẻ luật chạy thế nào rồi đổi ----
function tuDo(ct, R) {
  const mau = ct.mau || 'trong', rong = [0, 12, 16, 22][ct.dai], kho = ct.kho, K = (khi, thi, o) => ({ khi, thi, ...o }), xp = L => L.filter(o => o.d !== 'sao');
  if (mau === 'dungnham') {
    const L = [{ d: 'be', x: 0, z: 0, y: 2, s: [3.6, .5, 3.6] }, { d: 'xuatphat', x: 0, z: 0, y: 2.5 }], n = ct.dai + 1; for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { if (!i && !j) continue; const u = R(), d = u < .2 + kho * .2 ? 'beroi' : 'be', y = tr(2 + R() * .6 - .3), x = i * 4.2, z = j * 4.2; L.push({ d, x, z, y, s: d === 'be' ? [2.5, .5, 2.5] : [2.4, .4, 2.4] }); if (u > .55) L.push({ d: u > .9 ? 'loxo' : 'sao', x, z, y: y + .55 }); }
    return { do: L, tham: { san: 'vuc', giay: [90, 90, 120, 180][ct.dai], mang: 3 }, luat: [K('batdau', 'chu', { chu: 'Nhặt hết sao, đừng rơi xuống!' }), K('roi', 'mang', { tn: -1 }), K('roi', 'vexp'), K('sao', 'thang', { n: 0 }), K('hetmang', 'thua'), K('hetgio', 'thua')] };
  }
  const { L, dat } = sanRong(ct, R, rong, mau === 'trong' ? 0 : [0, 5, 8, 12][ct.dai], ['baocat', 'thung', 'da', 'cay']);
  if (mau === 'nhat') { for (let i = 0; i < 8 + ct.dai * 4; i++) dat({ d: 'sao', y: .1 }, .4); for (let i = 0; i < 2 + kho * 3; i++) dat({ d: 'nham', s: [2.2, .1, 2.2] }, 1.2); dat({ d: 'loxo' }, .8); return { do: L, tham: { san: 'dat', rong, giay: 60 }, luat: [K('batdau', 'chu', { chu: 'Nhặt thật nhiều sao!' }), K('cham', 'diem', { d: 'sao', tn: 1 }), K('cham', 'diem', { d: 'nham', tn: -2 }), K('moi', 'hien', { n: 15, td: 'sao' }), K('hetgio', 'nhieudiem')] }; }
  if (mau === 'khobau') { const z = -(rong - 4), Q = [[0, z + 2.5, 0, 1], [0, z - 2.5, 0], [-2.5, z, 90], [2.5, z, 90]]; const M = L.filter(o => Math.hypot(o.x, o.z - z) > 6.5 || Math.abs(o.x) > rong + 2); for (const [x, y, r, k] of Q) M.push(k ? { d: 'cua', x, z: y, r, s: [5, 2.6, .5], k: 3 } : { d: 'tuong', x, z: y, r, s: [5.6, 2.6, .5] }); M.push({ d: 'cup', x: 0, z }); for (let i = 0; i < 1 + kho; i++) dat({ d: 'thanhquay' }, 3); return { do: M.concat(L.filter(o => o.d === 'thanhquay' && !M.includes(o) && Math.hypot(o.x, o.z - z) > 7)), tham: { san: 'dat', rong, loai: 'ma', may: kho, mang: 0 }, luat: [K('batdau', 'chu', { chu: 'Nhặt hết sao để mở kho báu!' }), K('sao', 'mo', { n: 0, td: 'cua', tk: 3 }), K('sao', 'chu', { n: 0, chu: 'Cửa vàng mở rồi!' }), K('cham', 'vexp', { d: 'bay' }), K('quai', 'vexp'), K('cham', 'thang', { d: 'cup' })] }; }
  if (mau === 'quaiden') { dat({ d: 'loxo' }, .8); for (let i = 0; i < 3 - kho; i++) dat({ d: 'tim', y: .1 }, .5); return { do: xp(L), tham: { san: 'dat', rong, mang: 5, suc: kho }, luat: [K('batdau', 'quai', { tn: 2 }), K('moi', 'quai', { n: [10, 8, 6][kho], tn: 2 }), K('quai', 'mang', { tn: -1 }), K('cham', 'bat', { d: 'nam' }), K('ha', 'thang', { n: [8, 12, 20][kho] }), K('hetmang', 'thua')] }; }
  return { do: xp(L), tham: { san: 'dat', rong }, luat: [] };
}

// ---- mê cung: đào đường bằng cách đi ngẫu nhiên, rồi phá thêm vài bức tường cho có đường vòng ----
function meCung(ct, R) {
  const n = [0, 5, 7, 9][ct.dai], o = 3.6, W = n * o / 2, L = [], ngang = Array.from({ length: n + 1 }, () => Array(n).fill(1)), doc = Array.from({ length: n }, () => Array(n + 1).fill(1)), qua = Array.from({ length: n }, () => Array(n).fill(0)), T = [[0, 0]], sau = {}; qua[0][0] = 1; sau['0,0'] = 0;
  const mo = (i, j, h) => { if (h === 0) doc[i][j + 1] = 0; else if (h === 2) doc[i][j] = 0; else if (h === 1) ngang[i + 1][j] = 0; else ngang[i][j] = 0; };
  while (T.length) { const [i, j] = T[T.length - 1], q = [0, 1, 2, 3].filter(h => { const a = i + HUONG[h][1], b = j + HUONG[h][0]; return a >= 0 && b >= 0 && a < n && b < n && !qua[a][b]; }); if (!q.length) { T.pop(); continue; } const h = q[Math.floor(R() * q.length)], a = i + HUONG[h][1], b = j + HUONG[h][0]; mo(i, j, h); qua[a][b] = 1; sau[a + ',' + b] = sau[i + ',' + j] + 1; T.push([a, b]); }
  const cut = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (ngang[i][j] + ngang[i + 1][j] + doc[i][j] + doc[i][j + 1] === 3 && (i || j)) cut.push([i, j]);
  for (let k = 0; k < [n, n - 2, 2][ct.kho]; k++) { const i = Math.floor(R() * (n - 1)), j = Math.floor(R() * (n - 1)); if (R() < .5) ngang[i + 1][j] = 0; else doc[i][j + 1] = 0; }
  const mau = { keo: '#ff9fd0', lua: '#8a4a4a', tuyet: '#b9dcf2', vutru: '#7a6ad0', samac: '#d99a4f', bien: '#58b8d8' }[canhCua(ct)] || '#5fae5a', tuong = (x, z, w, r) => L.push({ d: 'tuong', x, z, r, s: [w + .5, 2.3, .5], m: mau });
  for (let i = 0; i <= n; i++) for (let j = 0, d = 0; j <= n; j++) if (j === n || !ngang[i][j]) { if (j > d) tuong((d + j) / 2 * o - W, i * o - W, (j - d) * o, 0); d = j + 1; }
  for (let j = 0; j <= n; j++) for (let i = 0, d = 0; i <= n; i++) if (i === n || !doc[i][j]) { if (i > d) tuong(j * o - W, (d + i) / 2 * o - W, (i - d) * o, 90); d = i + 1; }
  const tai = ([i, j]) => ({ x: (j + .5) * o - W, z: (i + .5) * o - W }); cut.sort((a, b) => sau[b + ''] - sau[a + '']); const dich = cut.shift() || [n - 1, n - 1];
  L.push({ d: 'xuatphat', ...tai([0, 0]) }, { d: 'cup', ...tai(dich) }); const choSao = cut.slice(); for (let k = 0; choSao.length < 3 + n && k < 200; k++) { const c = [Math.floor(R() * n), Math.floor(R() * n)]; if (c[0] + c[1] > 1 && c + '' !== dich + '' && !choSao.some(q => q + '' === c + '')) choSao.push(c); }
  choSao.slice(0, [0, 4, 6, 8][ct.dai]).forEach(c => L.push({ d: 'sao', ...tai(c), y: .1 })); return L;
}

const GIAY = (L, mac, khong) => ({ ten: 'Thời gian', mac, chon: [...(khong ? [[0, 'Không giới hạn']] : []), ...L.map(s => [s, s < 60 ? s + ' giây' : s % 60 ? `${s / 60 | 0} phút ${s % 60}` : s / 60 + ' phút'])] });
const MANG = (mac, khong = 1) => ({ ten: 'Số mạng', mac, chon: [...(khong ? [[0, 'Chơi mãi']] : []), [3, '3 mạng'], [5, '5 mạng'], [8, '8 mạng']] });
const MAY = (ten, L, mac, dv = 'bạn') => ({ ten, mac, chon: L.map(n => [n, n ? `${n} ${dv}` : 'Không có']) });
const SUC = { ten: 'Máy giỏi cỡ nào', mac: 0, chon: [[0, 'Hiền'], [1, 'Vừa'], [2, 'Giỏi']] };
const HKHO = { hoi: 'Khó cỡ nào?', goi: ['Dễ thôi', 'Vừa vừa', 'Thật khó'], dau: 'Độ khó', ct: { 'Dễ thôi': { kho: 0 }, 'Vừa vừa': { kho: 1 }, 'Thật khó': { kho: 2 } } };
const HDAI = (hoi, goi, dau) => ({ hoi, goi, dau, ct: Object.fromEntries(goi.map((g, i) => [g, { dai: i + 1 }])) });
const HODAU = { hoi: 'Chuyện xảy ra ở đâu?', goi: ['Đồng cỏ', 'Xứ kẹo', 'Núi lửa', 'Vũ trụ', 'Xứ tuyết', 'Bãi biển'], dau: 'Ở', ct: { 'Đồng cỏ': { canh: 'dongco' }, 'Xứ kẹo': { canh: 'keo' }, 'Núi lửa': { canh: 'lua' }, 'Vũ trụ': { canh: 'vutru' }, 'Xứ tuyết': { canh: 'tuyet' }, 'Bãi biển': { canh: 'bien' } } };

export const THE = {
  vuot: {
    ten: 'Vượt chướng ngại', ta: 'Nhảy qua bệ, né bẫy, chạm cờ để hồi sinh và lấy cúp', mau: '#e8590c',
    luat: () => ({ san: 'vuc', thang: 'dich', dau: 'hoisinh' }), tham: { mang: MANG(0), giay: GIAY([120, 180, 300], 0, 1) },
    hoi: [HODAU, { hoi: 'Bạn thích vượt qua cái gì nhất?', goi: ['Bệ trôi và lò xo', 'Búa lắc và thanh quay', 'Dung nham và gai', 'Mỗi thứ một ít'], dau: 'Chướng ngại', ct: { 'Bệ trôi và lò xo': { doan: ['nhay', 'troi', 'loxo', 'sap', 'troi', 'loxo'] }, 'Búa lắc và thanh quay': { doan: ['nhay', 'bua', 'thang', 'quay', 'hep', 'bua'] }, 'Dung nham và gai': { doan: ['nhay', 'lua', 'gai', 'thang', 'lua', 'gai'] }, 'Mỗi thứ một ít': { doan: [] } } }, HDAI('Đường dài cỡ nào?', ['Ngắn, chơi nhanh', 'Vừa', 'Dài thật dài'], 'Độ dài'), HKHO],
    nen: (ct, R) => ({ do: duongNhay(ct, R), tham: {} }),
  },
  dua: {
    ten: 'Chạy đua', ta: 'Chạy qua các mốc, né chướng ngại, ai về đích trước thì thắng', mau: '#0b7fab',
    luat: () => ({ san: 'dat', thang: 'dich', thuTu: 1, dau: 'choang', may: 'dua' }), tham: { may: MAY('Số máy chạy cùng', [0, 1, 3, 5], 3), suc: SUC, vong: { ten: 'Số vòng', mac: 1, chon: [[1, '1 vòng'], [2, '2 vòng'], [3, '3 vòng']] } },
    hoi: [HODAU, HDAI('Đường đua dài cỡ nào?', ['Ngắn', 'Vừa', 'Dài'], 'Độ dài'), { hoi: 'Đua mấy vòng?', goi: ['1 vòng', '2 vòng', '3 vòng'], dau: 'Số vòng', ct: { '1 vòng': { vong: 1 }, '2 vòng': { vong: 2 }, '3 vòng': { vong: 3 } } }, HKHO],
    nen: (ct, R) => ({ do: duongDua(ct, R), tham: { suc: ct.kho, vong: ct.vong } }),
  },
  duoi: {
    ten: 'Đuổi bắt', ta: 'Đuổi cho kịp mọi người, hoặc chạy thật nhanh để không bị bắt', mau: '#c2255c',
    luat: t => t.vai === 'chay' ? { san: 'dat', thang: 'gio', may: 'duoi', dau: 'choang', dem: 3 } : { san: 'dat', thang: 'bat', may: 'chay', dau: 'choang', dem: 2 },
    tham: { vai: { ten: 'Mình là', mac: 'bat', chon: [['bat', 'Người đuổi'], ['chay', 'Người chạy']] }, may: MAY('Số máy', [1, 2, 3, 5], 3), suc: SUC, giay: GIAY([45, 60, 90, 120], 60), rong: { ten: 'Sân', mac: 16, chon: [[12, 'Nhỏ'], [16, 'Vừa'], [22, 'Rộng']] } },
    hoi: [HODAU, { hoi: 'Bạn muốn đuổi hay chạy?', goi: ['Mình đuổi bắt', 'Mình chạy trốn'], dau: 'Vai', ct: { 'Mình đuổi bắt': { vai: 'bat' }, 'Mình chạy trốn': { vai: 'chay' } } }, HDAI('Sân rộng cỡ nào?', ['Nhỏ', 'Vừa', 'Rộng'], 'Sân'), HKHO],
    nen(ct, R) { const rong = [0, 12, 16, 22][ct.dai], { L, dat } = sanRong(ct, R, rong, [0, 9, 14, 22][ct.dai], ['baocat', 'cont', 'tuong', 'thung', 'da', 'rao']); dat({ d: 'tangtoc' }, 1.2); dat({ d: 'loxo' }, .8); dat({ d: 'tangtoc', r: 90 }, 1.2); return { do: L, tham: { rong, suc: ct.kho, vai: ct.vai, may: ct.vai === 'chay' ? [1, 2, 3][ct.kho] : 3 } }; },
  },
  tron: {
    ten: 'Trốn tìm', ta: 'Nấp sau tường cho khéo, hoặc đi tìm những bạn đang trốn', mau: '#5f3dc4',
    luat: t => t.vai === 'tim' ? { san: 'dat', thang: 'bat', may: 'tron', dau: 'choang', dem: 5 } : { san: 'dat', thang: 'gio', may: 'tim', dau: 'choang', dem: 12 },
    tham: { vai: { ten: 'Mình là', mac: 'tron', chon: [['tron', 'Người trốn'], ['tim', 'Người tìm']] }, may: MAY('Số máy', [1, 2, 3, 5], 1), suc: SUC, giay: GIAY([45, 60, 90, 120], 60), rong: { ten: 'Sân', mac: 16, chon: [[12, 'Nhỏ'], [16, 'Vừa'], [22, 'Rộng']] } },
    hoi: [HODAU, { hoi: 'Bạn muốn trốn hay đi tìm?', goi: ['Mình đi trốn', 'Mình đi tìm'], dau: 'Vai', ct: { 'Mình đi trốn': { vai: 'tron' }, 'Mình đi tìm': { vai: 'tim' } } }, HDAI('Sân rộng cỡ nào?', ['Nhỏ', 'Vừa', 'Rộng'], 'Sân'), HKHO],
    nen(ct, R) { const rong = [0, 12, 16, 22][ct.dai], { L } = sanRong(ct, R, rong, [0, 15, 24, 38][ct.dai], ['tuong', 'tuong', 'cont', 'nha', 'thung', 'lau', 'cay']); return { do: L, tham: { rong, suc: ct.kho, vai: ct.vai, may: ct.vai === 'tim' ? 3 : [1, 2, 3][ct.kho] } }; },
  },
  mecung: {
    ten: 'Mê cung', ta: 'Tìm đủ sao để mở đích, coi chừng bạn ma canh đường', mau: '#2b8a3e',
    luat: () => ({ san: 'dat', thang: 'dich', canSao: 1, dau: 'hoisinh', may: 'ma', tren: 1 }), tham: { may: MAY('Số bạn ma', [0, 1, 2, 4], 1, 'ma'), suc: SUC, mang: MANG(0), giay: GIAY([120, 180, 300], 0, 1) },
    hoi: [HODAU, HDAI('Mê cung to cỡ nào?', ['Nhỏ', 'Vừa', 'Khổng lồ'], 'Cỡ'), { hoi: 'Có ma canh đường không?', goi: ['Không có ma', '1 bạn ma', '2 bạn ma', '4 bạn ma'], dau: 'Ma', ct: { 'Không có ma': { may: 0 }, '1 bạn ma': { may: 1 }, '2 bạn ma': { may: 2 }, '4 bạn ma': { may: 4 } } }, HKHO],
    nen: (ct, R) => ({ do: meCung(ct, R), tham: { suc: ct.kho, may: ct.may ?? [0, 1, 2][ct.kho] } }),
  },
  song: {
    ten: 'Sinh tồn', ta: 'Quái kéo tới từng đợt, ném bóng hoặc nhảy lên đầu để hạ', mau: '#9c36b5',
    luat: () => ({ san: 'dat', thang: 'dot', may: 'quai', dau: 'tim', nem: 1 }), tham: { dot: { ten: 'Số đợt quái', mac: 3, chon: [[3, '3 đợt'], [5, '5 đợt'], [8, '8 đợt']] }, suc: SUC, mang: MANG(5, 0), rong: { ten: 'Sân', mac: 16, chon: [[12, 'Nhỏ'], [16, 'Vừa'], [22, 'Rộng']] } },
    hoi: [HODAU, { hoi: 'Có mấy đợt quái?', goi: ['3 đợt', '5 đợt', '8 đợt'], dau: 'Quái', ct: { '3 đợt': { dot: 3 }, '5 đợt': { dot: 5 }, '8 đợt': { dot: 8 } } }, HDAI('Sân rộng cỡ nào?', ['Nhỏ', 'Vừa', 'Rộng'], 'Sân'), HKHO],
    nen(ct, R) { const rong = [0, 12, 16, 22][ct.dai], { L, dat } = sanRong(ct, R, rong, [0, 6, 10, 16][ct.dai], ['baocat', 'thung', 'da', 'tuong', 'cay']); for (let i = 0; i < 4; i++) { const a = (i + .5) * Math.PI / 2, u = rong * .82; L.push({ d: 'oquai', x: Math.cos(a) * u * 1.2, z: Math.sin(a) * u * 1.2 }); } for (let i = 0; i < 3 - ct.kho; i++) dat({ d: 'tim', y: .1 }, .6); dat({ d: 'loxo' }, .8); return { do: L, tham: { rong, suc: ct.kho, dot: ct.dot, mang: [8, 5, 3][ct.kho] } }; },
  },
  tudo: {
    ten: 'Tự chế luật', ta: 'Ghép thẻ “Khi… thì…” để ra luật của riêng bạn', mau: '#0f4c3a',
    luat: t => ({ san: t.san || 'dat', thang: 'the', ...(t.san !== 'vuc' && t.may && t.loai ? { may: t.loai } : {}) }),
    tham: { san: { ten: 'Mặt đất', mac: 'dat', chon: [['dat', 'Sân phẳng'], ['vuc', 'Vực sâu, rơi được']] }, rong: { ten: 'Sân', mac: 16, chon: [[12, 'Nhỏ'], [16, 'Vừa'], [22, 'Rộng'], [0, 'Theo đồ đã đặt']] }, loai: { ten: 'Máy đóng vai', mac: '', chon: [['', 'Không có'], ['ma', 'Ma đi canh'], ['duoi', 'Người đuổi bắt']] }, may: MAY('Mấy máy', [0, 1, 2, 3, 5], 1), suc: SUC, giay: GIAY([30, 60, 90, 120, 180], 0, 1), mang: MANG(0) },
    hoi: [{ hoi: 'Bạn muốn bắt đầu từ đâu?', goi: ['Nhặt sao lấy điểm', 'Sàn nhà là dung nham', 'Mở cửa kho báu', 'Quái kéo tới', 'Sân trống, mình tự nghĩ'], dau: 'Mẫu', ct: { 'Nhặt sao lấy điểm': { mau: 'nhat' }, 'Sàn nhà là dung nham': { mau: 'dungnham' }, 'Mở cửa kho báu': { mau: 'khobau' }, 'Quái kéo tới': { mau: 'quaiden' }, 'Sân trống, mình tự nghĩ': { mau: 'trong' } } }, HODAU, HDAI('Sân rộng cỡ nào?', ['Nhỏ', 'Vừa', 'Rộng'], 'Sân'), HKHO],
    nen: tuDo,
  },
};
export const laThe = v => typeof v === 'string' && Object.hasOwn(THE, v);
export function sachTham(the, t) { const r = {}; for (const [k, g] of Object.entries(THE[the].tham)) r[k] = g.chon.some(c => c[0] === t?.[k]) ? t[k] : g.mac; return r; }
export function sachCt(ct) { const so = (v, a, b, d) => Number.isInteger(v) ? kep(v, a, b) : d; ct = ct && typeof ct === 'object' ? ct : {}; return { ...ct, hat: so(ct.hat, 0, 1e9, 1), kho: so(ct.kho, 0, 2, 0), dai: so(ct.dai, 1, 3, 2), canh: canhCua(ct) }; }
// Dựng nền từ công thức. Trả về phần của bản nháp cần thay: { the, canh, do, tham, luat }
export function dungNen(the, ct) { const c = sachCt(ct), r = THE[the].nen(c, ngau(c.hat)); return { the, canh: c.canh, do: sachDsChoi(r.do).ds, tham: sachTham(the, r.tham), luat: r.luat || null }; } // luat null: dùng bộ thẻ có sẵn của kiểu đó (boSan trong luat.js)

// ---- soát map: có chỗ xuất phát và đích chưa, nhảy tới được không ----
// Tầm nhảy (mét) khi sang chỗ cao hơn dy; tính dư so với sức nhảy thật ở choi/tran.js để bé nhảy thoải mái
const tam = dy => dy > 1.1 ? -1 : dy > .5 ? 2.1 : dy > -.5 ? 2.6 : 3, tamLoxo = dy => dy > 3 ? -1 : 2.4;
const gocVat = v => [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => { const u = a * v.hw, w = b * v.hd; return [v.x + u * v.c + w * v.s, v.z - u * v.s + w * v.c]; });
function cach(a, b) { // khoảng trống gần đúng giữa hai mặt bệ
  const toi = (v, [x, z]) => { const dx = x - v.x, dz = z - v.z, u = dx * v.c - dz * v.s, w = dx * v.s + dz * v.c; return Math.hypot(Math.max(0, Math.abs(u) - v.hw), Math.max(0, Math.abs(w) - v.hd)); }; let m = 99;
  for (const [p, q] of [[a, b], [b, a]]) { const G = gocVat(p), E = [[0, 1], [0, 2], [3, 1], [3, 2]]; for (const [i, j] of E) for (let k = 0; k <= 8; k++) m = Math.min(m, toi(q, [G[i][0] + (G[j][0] - G[i][0]) * k / 8, G[i][1] + (G[j][1] - G[i][1]) * k / 8])); } return m;
}
// { ok, thieu: ['xuatphat' | 'dich' | 'oquai'...], dut: [món cuối tới được, món kế tiếp] }
export function soat(b) {
  const L = b.do, luat = THE[b.the].luat(b.tham || {}), thieu = [], co = d => L.findIndex(o => o.d === d), xp = co('xuatphat'), dich = co('cup') >= 0 ? co('cup') : co('dich');
  if (xp < 0) thieu.push('xuatphat'); if (luat.thang === 'dich' && dich < 0) thieu.push('dich'); if (thieu.length) return { ok: false, thieu }; if (luat.san !== 'vuc' || luat.thang !== 'dich') return { ok: true, thieu };
  const B = []; L.forEach((o, i) => { const g = DO[o.d]; if (g.cham && g.cham !== 'bat' || o.d === 'duong') return; vatChoi(o).forEach(v => { if (g.dong === 'troi') v = { ...v, hw: v.hw + o.q / 2 }; B.push({ ...v, i }); }); });
  const tren = o => { let k = -1; B.forEach((v, j) => { const dx = o.x - v.x, dz = o.z - v.z; if (v.y1 <= o.y + .5 && v.y1 > o.y - 2.5 && Math.abs(dx * v.c - dz * v.s) <= v.hw + .3 && Math.abs(dx * v.s + dz * v.c) <= v.hd + .3 && (k < 0 || v.y1 > B[k].y1)) k = j; }); return k; };
  const a = tren(L[xp]), z = tren(L[dich]); if (a < 0) return { ok: false, thieu: [], treo: xp }; if (z < 0) return { ok: false, thieu: [], treo: dich };
  const lx = new Set(L.filter(o => DO[o.d].cham === 'bat').map(tren)), toi = new Set([a]), Q = [a]; while (Q.length) { const i = Q.shift(); for (let j = 0; j < B.length; j++) if (!toi.has(j)) { const dy = B[j].y1 - B[i].y1, k = dy > 4 ? 99 : cach(B[i], B[j]); if (k <= tam(dy) || lx.has(i) && k <= tamLoxo(dy)) { toi.add(j); Q.push(j); } } }
  if (toi.has(z)) return { ok: true, thieu }; let gan = null; for (const i of toi) for (let j = 0; j < B.length; j++) if (!toi.has(j)) { const k = cach(B[i], B[j]) + Math.abs(B[j].y1 - B[i].y1) + Math.hypot(B[j].x - B[z].x, B[j].z - B[z].z) * .05; if (!gan || k < gan.k) gan = { k, i, j }; }
  return { ok: false, thieu, dut: [B[gan.i].i, B[gan.j].i], tu: B[gan.i], den: B[gan.j] };
}
// nối giúp chỗ đứt, thêm món còn thiếu. Trả về danh sách món mới
export function noiDuong(b) {
  let L = b.do.map(o => ({ ...o }));
  for (let lan = 0; lan < 30; lan++) {
    const k = soat({ ...b, do: L }); if (k.ok) break;
    if (k.thieu.length) { const be = L.filter(o => ['be', 'duong'].includes(o.d)), o = k.thieu[0] === 'xuatphat' ? be[0] : be[be.length - 1], d = k.thieu[0] === 'dich' ? 'cup' : 'xuatphat'; L.push({ d, x: o?.x || 0, z: o?.z || 0, y: o ? o.y + o.s[1] : 0 }); if (!o && THE[b.the].luat({}).san === 'vuc') { const m = L[L.length - 1]; m.y = 2.5; L.unshift({ d: 'be', x: 0, z: 0, y: 2, s: [5, .5, 5] }); } }
    else if (k.treo !== undefined) { const o = L[k.treo], y = Math.max(1, o.y); o.y = y; L.push({ d: 'be', x: o.x, z: o.z, y: y - .5, s: [3.4, .5, 3.4] }); }
    else { // rải bệ từ mép bên này sang mép bên kia
      const A = k.tu, C = k.den, dx = C.x - A.x, dz = C.z - A.z, d = Math.hypot(dx, dz) || 1, ra = v => Math.min(d / 2, (Math.abs(dx * v.c - dz * v.s) * v.hw + Math.abs(dx * v.s + dz * v.c) * v.hd) / d), a = ra(A), z = d - ra(C), dy = C.y1 - A.y1, n = Math.max(1, Math.ceil((z - a) / 3.6), Math.ceil(Math.abs(dy) / .9) - 1);
      for (let i = 1; i <= n; i++) { const u = (a + (z - a) * i / (n + 1)) / d; L.push({ d: 'be', x: A.x + dx * u, z: A.z + dz * u, y: Math.max(0, A.y1 + dy * i / (n + 1) - .5), s: [2.4, .5, 2.4], m: '#ffd23f' }); }
    }
    L = sachDsChoi(L).ds;
  }
  return L;
}

// ---- đọc đơn của Harry thành công thức: câu bấm sẵn thì tra bảng ct, câu tự gõ thì bắt vài từ quen ----
export function docDon(the, don) {
  const ct = {}, s = String(don).normalize('NFC'), th = s.toLowerCase(), co = r => new RegExp('(?<![\\p{L}])(?:' + r + ')(?![\\p{L}])', 'u').test(th);
  for (const [k, c] of Object.entries(CANH)) if (co(c.tu)) { ct.canh = k; break; } if (co('núi lửa|đất lửa')) ct.canh = 'lua';
  if (co('khó|thử thách')) ct.kho = co('siêu khó|thật khó|cực khó|rất khó') ? 2 : 1; else if (co('dễ|dễ thôi')) ct.kho = 0; if (co('ngắn|nhỏ')) ct.dai = 1; else if (co('dài|khổng lồ|rộng|to')) ct.dai = 3;
  for (const h of THE[the].hoi) { const d = new RegExp(h.dau + ':\\s*([^.]+)', 'i').exec(s)?.[1].trim().toLowerCase(), g = d && h.goi.find(g => g.toLowerCase() === d); if (g && h.ct?.[g]) Object.assign(ct, h.ct[g]); } return ct;
}
// ---- tìm chỗ cho món mới: trên bệ nếu bên dưới là vực, chỗ trống nếu là sân phẳng ----
export function datCho(b, d, R = Math.random) {
  const g = DO[d], L = b.do, co = o => o.s ? Math.max(o.s[0], o.s[2]) / 2 : DO[o.d].r * o.t, ca = g.s ? Math.max(g.s[0], g.s[2]) / 2 : g.r;
  if (THE[b.the].luat(b.tham || {}).san === 'dat') {
    const W = (b.tham?.rong || Math.max(10, ...L.filter(o => DO[o.d].loai !== 'canh').map(o => Math.max(Math.abs(o.x), Math.abs(o.z))))) - ca; let p = { x: 0, z: 0 }, m = -99;
    for (let i = 0; i < 70; i++) { const x = (R() * 2 - 1) * W, z = (R() * 2 - 1) * W, q = Math.min(4, ...L.filter(o => o.d !== 'duong').map(o => Math.hypot(o.x - x, o.z - z) - co(o) * .9 - ca)); if (q > m) { m = q; p = { x, z }; } if (q > .6) break; } return { x: tr(p.x), z: tr(p.z), y: g.cham === 'sao' || g.cham === 'tim' ? .1 : 0 };
  }
  const B = L.filter(o => o.d === 'be' || o.d === 'hop' || o.d === 'buc' || DO[o.d].loai === 'vatlieu' && DO[o.d].dac), tai = (o, u, w) => { const a = o.r * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return { x: tr(o.x + u * c + w * s), z: tr(o.z + w * c - u * s), y: tr(o.y + o.s[1]), r: o.r }; };
  if (!B.length) return { x: 0, z: 0, y: 2 }; if (g.loai === 'duong' && d !== 'tangtoc' || g.loai === 'khoi' || g.loai === 'vatlieu' || d === 'thangmay') { const o = B[Math.floor(R() * B.length)], q = tai(o, 0, o.s[2] / 2 + 1.5 + ca); return { ...q, y: tr(Math.max(0, q.y - (g.s?.[1] || 0))) }; }
  const nho = g.loai === 'cay' || g.loai === 'canh' || g.loai === 'nap', xa = L.filter(o => o.d === 'xuatphat' || o.d === 'cup' || DO[o.d].cham === 'dau'), ung = B.filter(o => Math.min(o.s[0], o.s[2]) >= (nho ? 3 : 2) && (g.loai !== 'bay' || o.s[0] >= 3 && !xa.some(q => Math.hypot(q.x - o.x, q.z - o.z) < 3))), o = (ung.length ? ung : B)[Math.floor(R() * (ung.length || B.length))];
  if (nho) return { ...tai(o, (R() < .5 ? -1 : 1) * (o.s[0] / 2 - .6), (R() < .5 ? -1 : 1) * (o.s[2] / 2 - .6)), t: .6 }; return tai(o, (R() - .5) * Math.max(0, o.s[0] - 2.2), g.loai === 'bay' ? 0 : (R() - .5) * Math.max(0, o.s[2] - 1.6));
}
