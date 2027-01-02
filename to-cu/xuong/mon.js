// Bộ đồ lắp của Xưởng, chỉ có dữ liệu và phép tính, không dùng three.js, nên trò nào cũng nạp được cho nhẹ.
// do.js (Xưởng, đánh nhau) và sung.js (bắn súng) dùng chung file này.
// Món có chi: 'sung' chỉ hiện khi dựng map bắn súng. va: khối chắn riêng [x, y, z, rộng, cao, dày], [] là đi xuyên qua.
const k = (h, x, y, z, w, c, d, m, o = {}) => ({ h, p: [x, y, z], s: [w, c, d], m, x: 0, ...o });
const tron = (n, f) => Array.from({ length: n }, (_, i) => f(i, i / n * Math.PI * 2));
// loai: nhóm trong bảng chọn. r: bán kính chiếm chỗ. tu: các tên gọi để câu lệnh nhận ra
export const DO = {
  cay: { ten: 'Cây', loai: 'cay', r: .9, mau: '#4f9a4a', tu: 'cây xanh|cây cối|cây', v: m => [k('tru', 0, 0, 0, .4, 1.3, .4, '#8a5a36'), k('cau', 0, .9, 0, 2, 1.8, 2, m), k('cau', .5, 1.5, .2, 1.3, 1.2, 1.3, m), k('cau', -.45, 1.6, -.2, 1.2, 1.1, 1.2, m)] },
  thong: { ten: 'Cây thông', loai: 'cay', r: .9, mau: '#2f7a68', tu: 'cây thông|thông', v: m => [k('tru', 0, 0, 0, .35, .8, .35, '#7a4a2c'), k('chop', 0, .6, 0, 2, 1.5, 2, m), k('chop', 0, 1.4, 0, 1.6, 1.3, 1.6, m), k('chop', 0, 2.1, 0, 1.1, 1.1, 1.1, m)] },
  dua: { ten: 'Cây dừa', loai: 'cay', r: 1.1, mau: '#3f9a4c', tu: 'cây dừa|dừa', va: [[0, 0, 0, .35, 2.7, .35]], v: m => [k('tru', 0, 0, 0, .3, 1.5, .3, '#a5784e'), k('tru', .12, 1.4, 0, .26, 1.4, .26, '#a5784e'), ...tron(6, (i, a) => k('hop', .12 + Math.cos(a) * .7, 2.65, -Math.sin(a) * .7, 1.3, .12, .4, m, { x: a * 180 / Math.PI })), k('cau', .3, 2.4, .2, .3, .3, .3, '#7a4a2c')] },
  hoa: { ten: 'Khóm hoa', loai: 'cay', r: .5, mau: '#ff6fb0', tu: 'khóm hoa|bông hoa|vườn hoa|hoa', va: [], v: m => tron(5, (i, a) => i ? [k('tru', Math.cos(a) * .35, 0, Math.sin(a) * .35, .06, .4, .06, '#5a9c3a'), k('cau', Math.cos(a) * .35, .35, Math.sin(a) * .35, .28, .24, .28, m)] : [k('tru', 0, 0, 0, .06, .55, .06, '#5a9c3a'), k('cau', 0, .5, 0, .34, .3, .34, '#ffd23f')]).flat() },
  nam: { ten: 'Nấm to', loai: 'cay', r: .7, mau: '#e6392f', tu: 'cây nấm|nấm', v: m => [k('tru', 0, 0, 0, .5, .9, .5, '#fff3dc'), k('cau', 0, .6, 0, 1.6, 1, 1.6, m), k('cau', .4, 1.3, .3, .3, .2, .3, '#ffffff'), k('cau', -.35, 1.35, .25, .3, .2, .3, '#ffffff')] },
  xuongrong: { ten: 'Xương rồng', loai: 'cay', r: .6, mau: '#4c9a52', tu: 'xương rồng', v: m => [k('tru', 0, 0, 0, .5, 2, .5, m), k('tru', .5, .9, 0, .28, .9, .28, m), k('hop', .28, .85, 0, .5, .26, .26, m), k('tru', -.5, .6, 0, .28, .8, .28, m), k('hop', -.28, .55, 0, .5, .26, .26, m)] },
  da: { ten: 'Tảng đá', loai: 'canh', r: .8, mau: '#9a958a', tu: 'tảng đá|hòn đá|đá', v: m => [k('cau', 0, -.25, 0, 1.6, 1.2, 1.3, m), k('cau', .6, -.15, .35, .8, .6, .7, m)] },
  nha: { ten: 'Nhà', loai: 'canh', r: 1.9, mau: '#e8604a', tu: 'ngôi nhà|căn nhà|nhà', v: m => [k('hop', 0, 0, 0, 2.6, 1.8, 2, '#fbf1dc'), k('chop', 0, 1.8, 0, 4, 1.4, 3.2, m), k('hop', 0, 0, 1.02, .6, 1.1, .08, '#7a5a3e'), k('hop', .85, .8, 1.02, .5, .5, .08, '#8fd3f4'), k('hop', -.85, .8, 1.02, .5, .5, .08, '#8fd3f4')] },
  lau: { ten: 'Lâu đài', loai: 'canh', r: 2.6, mau: '#b79be8', tu: 'lâu đài|tòa tháp|toà tháp|tháp', v: m => [k('hop', 0, 0, 0, 3, 2.4, 1.6, '#f4ecff'), k('hop', 0, 0, .82, .9, 1.4, .08, '#6a4a8c'), ...[-1.7, 1.7].flatMap(x => [k('tru', x, 0, 0, 1.2, 3.4, 1.2, '#f4ecff'), k('chop', x, 3.4, 0, 1.6, 1.5, 1.6, m)]), ...[-1, 0, 1].map(x => k('hop', x, 2.4, .5, .5, .4, .4, m))] },
  nuituyet: { ten: 'Ngọn núi', loai: 'canh', r: 3, mau: '#7d8fb0', tu: 'ngọn núi|núi', v: m => [k('chop', 0, 0, 0, 6, 4.5, 6, m), k('chop', 0, 3, 0, 2.05, 1.55, 2.05, '#ffffff'), k('chop', 2, 0, .6, 3.4, 2.4, 3.4, m)] },
  nuilua: { ten: 'Núi lửa', loai: 'canh', r: 3, mau: '#5a3a44', tu: 'núi lửa', v: m => [k('chop', 0, 0, 0, 6, 4, 6, m), k('cau', 0, 3.4, 0, 1.1, .9, 1.1, '#ff6a1f', { sang: 1 }), k('cau', .5, 4.4, 0, .5, .5, .5, '#ffb03a', { sang: 1 }), k('hop', .55, 2, 1.25, .3, 1.3, .3, '#ff7a2a', { sang: 1 })] },
  nguoituyet: { ten: 'Người tuyết', loai: 'canh', r: .7, mau: '#e8344a', tu: 'người tuyết', va: [[0, 0, 0, 1.05, 2, 1.05]], v: m => [k('cau', 0, 0, 0, 1.3, 1.1, 1.3, '#ffffff'), k('cau', 0, .9, 0, .9, .8, .9, '#ffffff'), k('tru', 0, .92, 0, .75, .14, .75, m), k('chop', 0, 1.25, .48, .12, .16, .12, '#ff8a3d'), k('cau', .16, 1.38, .38, .1, .1, .1, '#2b1630'), k('cau', -.16, 1.38, .38, .1, .1, .1, '#2b1630'), k('tru', 0, 1.62, 0, .6, .4, .6, '#2b1630')] },
  den: { ten: 'Cột đèn', loai: 'canh', r: .3, mau: '#ffe08a', tu: 'cột đèn|bóng đèn|đèn', v: m => [k('tru', 0, 0, 0, .14, 2.6, .14, '#30303a'), k('cau', 0, 2.5, 0, .55, .55, .55, m, { sang: 1 })] },
  rao: { ten: 'Hàng rào', loai: 'canh', r: 1, mau: '#fff3dc', tu: 'hàng rào|rào', va: [[0, 0, 0, 2, .9, .2]], v: m => [-.8, -.27, .27, .8].map(x => k('hop', x, 0, 0, .18, .9, .1, m)).concat([.3, .62].map(y => k('hop', 0, y, 0, 2, .12, .08, m))) },
  thung: { ten: 'Thùng gỗ', loai: 'canh', r: .7, mau: '#c48d54', tu: 'thùng gỗ|thùng|hộp gỗ', v: m => [k('hop', 0, 0, 0, 1, 1, 1, m), k('hop', 0, .44, 0, 1.06, .12, 1.06, '#8a5a36'), k('hop', .15, 1, 0, .7, .7, .7, m, { x: 20 })] },
  keo: { ten: 'Kẹo mút', loai: 'canh', r: .6, mau: '#ff6fae', tu: 'kẹo mút|cây kẹo|kẹo', v: m => [k('tru', 0, 0, 0, .14, 1.8, .14, '#ffffff'), k('cau', 0, 1.5, 0, 1.2, 1.2, .4, m), k('cau', 0, 1.8, .08, .6, .6, .36, '#ffffff')] },
  bong: { ten: 'Bóng bay', loai: 'canh', r: .6, mau: '#4aa8ff', tu: 'bóng bay|bong bóng', va: [], v: m => [[-.35, 2, '#ff5f6d'], [.35, 2.2, '#ffd23f'], [0, 2.6, m]].flatMap(([x, y, c]) => [k('cau', x, y, 0, .6, .7, .6, c), k('tru', x / 2, 0, 0, .03, y, .03, '#ffffff')]) },
  may: { ten: 'Đám mây', loai: 'canh', r: 1.4, mau: '#ffffff', tu: 'đám mây|mây', bay: 4, v: m => [k('cau', 0, 0, 0, 1.8, 1.1, 1.2, m), k('cau', .9, 0, 0, 1.3, .8, 1, m), k('cau', -.9, 0, .1, 1.2, .75, 1, m)] },
  buc: { ten: 'Bục đứng', loai: 'san', r: 1, mau: '#c48d54', tu: 'bục đứng|bục|bệ đứng|sàn cao', san: 1, s: [2, .9, 1.6], v: (m, s) => [k('hop', 0, 0, 0, s[0], s[1] - .12, s[2], m), k('hop', 0, s[1] - .12, 0, s[0] + .08, .12, s[2] + .08, '#fff3dc')] },
  loxo: { ten: 'Lò xo', loai: 'san', r: .4, mau: '#35c4b0', tu: 'lò xo|bệ nhảy|đệm nhảy', san: 1, v: m => [k('tru', 0, 0, 0, .8, .08, .8, '#30303a'), k('tru', 0, .08, 0, .55, .1, .55, '#ffffff'), k('tru', 0, .18, 0, .8, .1, .8, m, { sang: 1 })] },
  gai: { ten: 'Bẫy gai', loai: 'san', r: .5, mau: '#8f939f', tu: 'bẫy gai|gai nhọn|gai|bẫy', san: 1, v: m => [k('hop', 0, 0, 0, 1, .05, .8, '#3b3350'), ...[-.3, 0, .3].flatMap(x => [-.2, .2].map(z => k('chop', x, .05, z, .24, .38, .24, m)))] },
  tuong: { ten: 'Tường chắn', loai: 'nap', chi: 'sung', r: 2, mau: '#e9e4f5', tu: 'tường chắn|bức tường|tường', s: [4, 2.2, .6], v: (m, s) => [k('hop', 0, 0, 0, s[0], s[1] - .15, s[2], m), k('hop', 0, s[1] - .15, 0, s[0] + .1, .15, s[2] + .1, '#ffffff')] },
  baocat: { ten: 'Ụ chắn thấp', loai: 'nap', chi: 'sung', r: 1.3, mau: '#d9b877', tu: 'bao cát|ụ chắn thấp|ụ chắn|vật chắn|chỗ nấp', s: [2.6, 1.1, .8], v: (m, s) => [k('hop', 0, 0, 0, s[0], s[1] * .5, s[2], m), k('hop', 0, s[1] * .5, 0, s[0] * .88, s[1] * .5, s[2] * .8, m), k('hop', 0, s[1] * .46, 0, s[0] + .04, s[1] * .08, s[2] + .04, '#8a6a3a')] },
  cont: { ten: 'Thùng hàng', loai: 'nap', chi: 'sung', r: 3, mau: '#3a6ee8', tu: 'thùng hàng|công-ten-nơ|công ten nơ|container', s: [6, 2.6, 2.4], v: (m, s) => [k('hop', 0, 0, 0, ...s, m), ...[-.5, -.25, 0, .25, .5].map(x => k('hop', x * (s[0] - .1), .1, 0, .16, s[1] - .2, s[2] + .08, '#ffffff')), k('hop', 0, s[1] - .1, 0, s[0] + .08, .12, s[2] + .1, '#30303a')] },
  thang: { ten: 'Bậc thang', loai: 'nap', chi: 'sung', r: 1.6, mau: '#c4b5fd', tu: 'bậc thang|cầu thang', s: [3.2, 2.4, 2.4], v: (m, s) => { const n = Math.ceil(s[1] / .6); return Array.from({ length: n }, (_, i) => k('hop', s[0] * ((i + .5) / n - .5), 0, 0, s[0] / n, s[1] * (i + 1) / n, s[2], m)); } },
  choi: { ten: 'Chòi cao', loai: 'nap', chi: 'sung', r: 1.7, mau: '#f4a13c', tu: 'chòi cao|chòi canh|chòi', v: m => [...[-1.3, 1.3].flatMap(x => [-1.3, 1.3].map(z => k('hop', x, 0, z, .3, 2.4, .3, '#8a5a36'))), k('hop', 0, 2.4, 0, 3.2, .25, 3.2, m), k('hop', 0, 2.65, -1.5, 3.2, .8, .16, '#fff3dc'), ...[0, 1, 2, 3].map(i => k('hop', 1.95 + (3 - i) * .6, 0, 0, .6, .6 * (i + 1), 1.2, '#c48d54'))] },
  moc: { ten: 'Cổng mốc', loai: 'dua', chi: 'sung', che: 'dua', r: 1.5, mau: '#ffd23f', tu: 'cổng mốc|mốc', va: [], v: m => [...[-1.35, 1.35].map(x => k('hop', x, 0, 0, .22, 2.8, .22, '#fff3dc')), k('hop', 0, 2.5, 0, 3, .45, .26, m), k('hop', 0, 0, 0, 2.5, .04, .5, m, { sang: 1 })] },
  dich: { ten: 'Vạch đích', loai: 'dua', chi: 'sung', che: 'dua', r: 2, mau: '#e8344a', tu: 'vạch đích|đích', va: [], v: m => [...[-1.85, 1.85].map(x => k('hop', x, 0, 0, .3, 3.1, .3, m)), ...Array.from({ length: 16 }, (_, i) => k('hop', -1.75 + (i % 8) * .5, 2.5 + (i >> 3) * .4, 0, .5, .4, .3, (i % 8 + (i >> 3)) % 2 ? '#2b2833' : '#ffffff')), ...Array.from({ length: 14 }, (_, i) => k('hop', -1.5 + (i % 7) * .5, 0, (i > 6 ? .25 : -.25), .5, .04, .5, (i % 7 + (i > 6)) % 2 ? '#2b2833' : '#ffffff'))] },
  hop: { ten: 'Khối hộp', loai: 'khoi', r: .7, mau: '#ffb703', tu: 'khối hộp|khối vuông|hình hộp', s: [1, 1, 1], v: (m, s) => [k('hop', 0, 0, 0, ...s, m)] },
  tru: { ten: 'Khối trụ', loai: 'khoi', r: .6, mau: '#4aa8ff', tu: 'khối trụ|cột tròn|cột', s: [1, 2, 1], v: (m, s) => [k('tru', 0, 0, 0, ...s, m)] },
  cau: { ten: 'Khối cầu', loai: 'khoi', r: .6, mau: '#ff6fb0', tu: 'khối cầu|quả cầu|quả bóng|hình cầu', s: [1, 1, 1], v: (m, s) => [k('cau', 0, 0, 0, ...s, m)] },
  chop: { ten: 'Khối chóp', loai: 'khoi', r: .8, mau: '#b070ff', tu: 'khối chóp|kim tự tháp|hình chóp', s: [1.5, 1.5, 1.5], v: (m, s) => [k('chop', 0, 0, 0, ...s, m)] },
  doc: { ten: 'Dốc', loai: 'khoi', r: .9, mau: '#fb8500', tu: 'con dốc|dốc', s: [2, 1, 1.2], v: (m, s) => [k('doc', 0, 0, 0, ...s, m)] },
};
// Luật của map bắn súng (trường che của map). Bỏ trống là luật bắn theo đội như các sân có sẵn.
export const CHE = {
  '': { ten: 'Bắn theo đội', ta: 'Hai đội bắn nhau, hạ hết bên kia là thắng hiệp' },
  co: { ten: 'Đoạt cờ', ta: 'Lấy cờ bên kia mang về sân mình, đủ 3 lần là thắng' },
  tron: { ten: 'Trốn tìm', ta: 'Không dùng súng, người tìm chạm vào ai là bắt được người đó' },
  dua: { ten: 'Đua về đích', ta: 'Không dùng súng, chạy qua các mốc rồi về đích' },
};
export const LOAI = [['dua', 'Đường đua'], ['nap', 'Chỗ nấp'], ['san', 'Trên sàn'], ['cay', 'Cây cối'], ['canh', 'Cảnh vật'], ['khoi', 'Khối']];
// sao: trời sao, may: có mây, nang: [màu, độ sáng]
export const CANH = {
  dongco: { ten: 'Đồng cỏ', troi: '#5fb8f0', chan: '#e6f6ff', dat: '#7cc46a', may: 1, nang: ['#fff3d2', 2.9], tu: 'đồng cỏ|cánh đồng|bãi cỏ|công viên' },
  bien: { ten: 'Bãi biển', troi: '#2b9fe6', chan: '#c9f1fb', dat: '#f5dca0', may: 1, nang: ['#fff3d2', 3], tu: 'bãi biển|bờ biển|biển' },
  tuyet: { ten: 'Xứ tuyết', troi: '#8fc4ea', chan: '#f4fbff', dat: '#eef6fc', may: 1, nang: ['#f4f8ff', 2.6], tu: 'xứ tuyết|có tuyết|tuyết|mùa đông|nam cực' },
  samac: { ten: 'Sa mạc', troi: '#f2a95c', chan: '#ffe9b8', dat: '#e9b45f', nang: ['#ffe0a8', 3.1], tu: 'sa mạc' },
  dem: { ten: 'Đêm sao', troi: '#0f1440', chan: '#3b3a86', dat: '#3f6a5a', sao: 1, nang: ['#b9c6ff', 1.7], tu: 'ban đêm|đêm sao|trời tối|buổi tối|đêm' },
  hoanghon: { ten: 'Hoàng hôn', troi: '#6a3f8f', chan: '#ffb27a', dat: '#a98a5a', may: 1, nang: ['#ffc08a', 2.5], tu: 'hoàng hôn|chiều tà|mặt trời lặn' },
  keo: { ten: 'Xứ kẹo', troi: '#ff9fd0', chan: '#fff0f8', dat: '#ffc9e2', may: 1, nang: ['#fff0f4', 2.7], tu: 'xứ kẹo|thế giới kẹo' },
  lua: { ten: 'Đất lửa', troi: '#3a1220', chan: '#d8522a', dat: '#5a3038', nang: ['#ffb08a', 2.3], tu: 'đất lửa|dung nham|địa ngục' },
  vutru: { ten: 'Vũ trụ', troi: '#0a0820', chan: '#3a2a72', dat: '#8a84b8', sao: 1, nang: ['#dfe0ff', 2.4], tu: 'vũ trụ|không gian|mặt trăng' },
};
export const MAU = { 'đỏ': '#e8344a', 'cam': '#fb8500', 'vàng': '#ffd23f', 'xanh lá': '#3fae62', 'xanh dương': '#2b86f5', 'xanh biển': '#2b86f5', 'tím': '#8d4fe0', 'hồng': '#ff6fb0', 'trắng': '#ffffff', 'đen': '#2b2833', 'nâu': '#8a5a36', 'xám': '#8f939f', 'xanh': '#35b46a' };
export function khoiCua(o) {
  const g = DO[o.d], a = o.r * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), t = o.t;
  return g.v(o.m || g.mau, o.s).map(q => ({ ...q, p: [o.x + (q.p[0] * c + q.p[2] * s) * t, o.y + q.p[1] * t, o.z + (q.p[2] * c - q.p[0] * s) * t], s: q.s.map(v => v * t), x: q.x + o.r }));
}

// ---- map bắn súng: sân chữ nhật, hai đội ở hai đầu ----
const so = (v, a, b, d) => Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d, tr = v => Math.round(v * 100) / 100;
export const SUNG = { x: 24, z: 16, do: 80, dau: 20, rx: 2.4, rz: 6.6 }; // nửa chiều dài, nửa chiều rộng, số món, và chỗ hai đội đứng đầu hiệp (tâm, nửa cỡ)
export const dung = (d, kieu, che) => Object.hasOwn(DO, d) && (che === undefined || !DO[d].che || DO[d].che === che) && (kieu === 'sung' ? d !== 'gai' : DO[d].chi !== 'sung'); // món này dùng được cho kiểu map đó không
// Các khối chắn người và đạn: { x0, x1, y0, y1, z0, z1 }. Món bắn súng chỉ xoay từng góc vuông nên khối chắn khớp với hình.
export function vatCan(o) {
  const g = DO[o.d], a = o.r * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), ra = [];
  const them = (x, y, z, w, h, d) => ra.push({ x0: x - w / 2, x1: x + w / 2, y0: y, y1: y + h, z0: z - d / 2, z1: z + d / 2 });
  if (g.va) { for (const [x, y, z, w, h, d] of g.va) { const t = o.t, W = Math.abs(c) * w + Math.abs(s) * d, D = Math.abs(s) * w + Math.abs(c) * d; them(o.x + (x * c + z * s) * t, o.y + y * t, o.z + (z * c - x * s) * t, W * t, h * t, D * t); } return ra; }
  for (const q of khoiCua(o)) {
    const b = q.x * Math.PI / 180, e = Math.abs(Math.cos(b)), f = Math.abs(Math.sin(b)), [w, h, d] = q.s, W = e * w + f * d, D = f * w + e * d, [x, y, z] = q.p;
    if (h < .1) continue;
    if (q.h === 'hop') them(x, y, z, W, h, D); else if (q.h === 'tru') them(x, y, z, W * .88, h, D * .88); else if (q.h === 'cau') them(x, y, z, W * .74, h * .97, D * .74);
    else { const n = Math.max(1, Math.min(10, Math.ceil(h / .6))); for (let i = 0; i < n; i++) {
      if (q.h === 'chop') { const u = .82 * (1 - (i + .35) / n); them(x, y + h * i / n, z, W * u, h / n, D * u); }
      else { const m = w * ((i + .5) / n - .5); them(x + m * Math.cos(b), y, z - m * Math.sin(b), e * w / n + f * d, h * (i + 1) / n, f * w / n + e * d); } } }
  }
  return ra;
}
const bao = o => { const L = khoiCua(o).map(q => { const b = q.x * Math.PI / 180, e = Math.abs(Math.cos(b)), f = Math.abs(Math.sin(b)), W = (e * q.s[0] + f * q.s[2]) / 2, D = (f * q.s[0] + e * q.s[2]) / 2; return [q.p[0] - W, q.p[0] + W, q.p[2] - D, q.p[2] + D, q.p[1]]; }); return [0, 1, 2, 3, 4].map(i => (i === 1 || i === 3 ? Math.max : Math.min)(...L.map(x => x[i]))); };
// kéo một món về giới hạn của sân; món thấp thì đẩy ra khỏi chỗ hai đội đứng đầu hiệp để không ai bị kẹt
export function sachMonSung(o) {
  const g = o && dung(o.d, 'sung') ? DO[o.d] : null; if (!g) return null;
  const r = { d: o.d, x: so(o.x, -SUNG.x, SUNG.x, 0), y: tr(so(o.y, 0, 8, g.bay || 0)), z: so(o.z, -SUNG.z, SUNG.z, 0), t: tr(so(o.t, .4, 3, 1)), r: (Math.round(so(o.r, -360, 360, 0) / 90) * 90 + 360) % 360 };
  if (/^#[0-9a-f]{6}$/i.test(o.m)) r.m = o.m.toLowerCase();
  if (g.s) { r.s = g.s.map((d, i) => tr(so(o.s?.[i], .2, i === 1 ? 8 : 12, d))); r.t = 1; }
  if (o.d === 'loxo') { r.y = 0; r.t = 1; }
  const [x0, x1, z0, z1, y0] = bao(r), kep = (v, a, b) => a > b ? 0 : Math.max(a, Math.min(b, v)), X = v => kep(v, r.x - x0 - SUNG.x, r.x - x1 + SUNG.x), Z = v => kep(v, r.z - z0 - SUNG.z, r.z - z1 + SUNG.z);
  const a0 = x0 - r.x, a1 = x1 - r.x, b0 = z0 - r.z, b1 = z1 - r.z; let x = X(r.x), z = Z(r.z);
  if (y0 < 2.2) for (const s of [-1, 1]) {
    const c = s * SUNG.dau, L = c - SUNG.rx, R = c + SUNG.rx; if (x + a1 <= L || x + a0 >= R || z + b1 <= -SUNG.rz || z + b0 >= SUNG.rz) continue;
    const ung = [[s < 0 ? R - a0 : L - a1, z], [x, -SUNG.rz - b1], [x, SUNG.rz - b0]].filter(([u, v], i) => !i || Math.abs(Z(v) - v) < .001).sort((p, q) => Math.hypot(p[0] - x, p[1] - z) - Math.hypot(q[0] - x, q[1] - z));
    [x, z] = ung[0]; break;
  }
  r.x = tr(x); r.z = tr(z); return r;
}
export function sachDsSung(L) { const M = (Array.isArray(L) ? L : []).slice(0, 400).map(sachMonSung).filter(Boolean), ds = M.slice(0, SUNG.do); return { ds, bo: (Array.isArray(L) ? L.length : 0) - ds.length }; }
