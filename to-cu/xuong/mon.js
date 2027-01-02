// Bộ đồ lắp của Xưởng, chỉ có dữ liệu và phép tính, không dùng three.js, nên trò nào cũng nạp được cho nhẹ.
// do.js (Xưởng, đánh nhau) và sung.js (bắn súng) dùng chung file này.
// Món có chi: 'sung' chỉ hiện khi dựng map bắn súng. va: khối chắn riêng [x, y, z, rộng, cao, dày], [] là đi xuyên qua.
const k = (h, x, y, z, w, c, d, m, o = {}) => ({ h, p: [x, y, z], s: [w, c, d], m, x: 0, ...o });
// màu của dây nối: nhãn k từ 1 tới 9, nút và cửa cùng nhãn thì điều khiển nhau
export const NHAN = [['#e8344a', 'Đỏ'], ['#2b86f5', 'Xanh dương'], ['#ffd23f', 'Vàng'], ['#3fae62', 'Xanh lá'], ['#8d4fe0', 'Tím'], ['#fb8500', 'Cam'], ['#ff6fb0', 'Hồng'], ['#35e0c8', 'Ngọc'], ['#ffffff', 'Trắng']];
const mauNhan = o => NHAN[o?.k - 1]?.[0] || '#8f939f';
// khối xây phủ kín bằng một chất liệu
const khoiXay = cl => (m, s) => [k('hop', 0, 0, 0, ...s, m, { cl })];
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
  // ---- Khối xây: cl là chất liệu (vân vẽ ở dung.js), đổi màu được. nen: mặt khối 'bang' trơn, 'nuoc' bơi được ----
  kdat: { ten: 'Khối đất', loai: 'vatlieu', r: 1.1, mau: '#a06a3f', tu: 'khối đất', s: [2, 1, 2], v: khoiXay('dat') },
  kco: { ten: 'Khối cỏ', loai: 'vatlieu', r: 1.1, mau: '#63b94e', tu: 'khối cỏ', s: [2, 1, 2], v: (m, s) => { const h = Math.min(.24, s[1] * .4); return [k('hop', 0, 0, 0, s[0], s[1] - h, s[2], '#a06a3f', { cl: 'dat' }), k('hop', 0, s[1] - h, 0, s[0] + .04, h, s[2] + .04, m, { cl: 'co' })]; } },
  kda: { ten: 'Khối đá', loai: 'vatlieu', r: 1.1, mau: '#a3a6ae', tu: 'khối đá|tường đá', s: [2, 1, 2], v: khoiXay('da') },
  kgach: { ten: 'Khối gạch', loai: 'vatlieu', r: 1.1, mau: '#d0694e', tu: 'khối gạch|tường gạch|gạch', s: [2, 1, 2], v: khoiXay('gach') },
  kgo: { ten: 'Khối gỗ', loai: 'vatlieu', r: 1.1, mau: '#c98f52', tu: 'khối gỗ|gỗ', s: [2, 1, 2], v: khoiXay('go') },
  kcat: { ten: 'Khối cát', loai: 'vatlieu', r: 1.1, mau: '#efd48c', tu: 'khối cát', s: [2, 1, 2], v: khoiXay('cat') },
  kkinh: { ten: 'Khối kính', loai: 'vatlieu', chi: 'choi', r: 1.1, mau: '#bfe9ff', tu: 'khối kính|tấm kính|kính', s: [2, 1, 2], trong: 1, v: khoiXay('kinh') },
  kbang: { ten: 'Khối băng', loai: 'vatlieu', chi: 'choi', r: 1.1, mau: '#9fdcf7', tu: 'khối băng|tảng băng', s: [2, 1, 2], nen: 'bang', v: khoiXay('bang') },
  knuoc: { ten: 'Khối nước', loai: 'vatlieu', chi: 'choi', r: 1.1, mau: '#3aa6ea', tu: 'khối nước|hồ nước|bể bơi|hồ bơi', s: [4, 1.2, 4], va: [], nen: 'nuoc', v: khoiXay('nuoc') },
  knham: { ten: 'Khối dung nham', loai: 'vatlieu', chi: 'choi', r: 1.1, mau: '#ff6a24', tu: 'khối dung nham|khối lửa', s: [2, .6, 2], va: [], cham: 'dau', v: (m, s) => [k('hop', 0, 0, 0, ...s, m, { cl: 'nham', sang: 1 })] },
  // ---- Đồ lắp sẵn ----
  nhao: { ten: 'Nhà vào được', loai: 'lapsan', r: 3, mau: '#e8604a', tu: 'nhà vào được|nhà gỗ|nhà to', va: [[-2.4, 0, 0, .2, 2.5, 4], [2.4, 0, 0, .2, 2.5, 4], [0, 0, -1.9, 4.6, 2.5, .2], [-1.55, 0, 1.9, 1.7, 2.5, .2], [1.55, 0, 1.9, 1.7, 2.5, .2], [0, 2.5, 0, 5.4, .3, 4.6], [0, 2.8, 0, 4, .9, 3.2]], v: m => [k('hop', 0, 0, 0, 5, .05, 4, '#c98f52', { cl: 'go' }), ...[-2.4, 2.4].flatMap(x => [k('hop', x, 0, 0, .2, .9, 4, '#fbf1dc'), k('hop', x, 1.75, 0, .2, .75, 4, '#fbf1dc'), k('hop', x, .9, -1.35, .2, .85, 1.3, '#fbf1dc'), k('hop', x, .9, 1.35, .2, .85, 1.3, '#fbf1dc'), k('hop', x, .9, 0, .08, .85, 1.4, '#bfe9ff', { cl: 'kinh' })]), k('hop', 0, 0, -1.9, 4.6, 2.5, .2, '#fbf1dc'), ...[-1.55, 1.55].map(x => k('hop', x, 0, 1.9, 1.7, 2.5, .2, '#fbf1dc')), k('hop', 0, 2, 1.9, 1.4, .5, .2, '#fbf1dc'), ...[-.72, .72].map(x => k('hop', x, 0, 1.94, .14, 2.05, .22, '#8a5a36')), ...[0, 1, 2, 3, 4].map(i => k('hop', 0, 2.5 + i * .3, 0, 5.6 - i * .5, .3, 4.8 - i * .95, m))] },
  cauvom: { ten: 'Cầu gỗ', loai: 'lapsan', r: 3.4, mau: '#c98f52', tu: 'cầu gỗ|cây cầu|chiếc cầu', va: [[-2.7, 0, 0, 1.2, .3, 2.2], [-1.6, 0, 0, 1.2, .6, 2.2], [0, 0, 0, 2.2, .85, 2.2], [1.6, 0, 0, 1.2, .6, 2.2], [2.7, 0, 0, 1.2, .3, 2.2], ...[-1.05, 1.05].map(z => [0, .8, z, 5.6, .7, .12])], v: m => [[-2.7, .3, 1.2], [-1.6, .6, 1.2], [0, .85, 2.2], [1.6, .6, 1.2], [2.7, .3, 1.2]].flatMap(([x, h, w]) => [k('hop', x, h - .2, 0, w, .2, 2.2, m, { cl: 'go' }), ...[-1.05, 1.05].flatMap(z => [k('hop', x, 0, z, .18, h + .75, .18, '#8a5a36'), k('hop', x, h + .6, z, w + .06, .12, .14, '#fff3dc')])]) },
  xehoi: { ten: 'Xe hơi', loai: 'lapsan', r: 1.7, mau: '#2b86f5', tu: 'xe hơi|ô tô|xe ô tô|chiếc xe|xe', va: [[0, 0, 0, 3.2, .95, 1.6], [-.2, .95, 0, 1.7, .6, 1.4]], v: m => [k('hop', 0, .3, 0, 3.2, .6, 1.5, m), k('hop', -.2, .9, 0, 1.7, .55, 1.3, '#bfe9ff'), k('hop', -.2, 1.45, 0, 1.8, .12, 1.4, m), ...[-1, .6].map(x => k('hop', x, .9, 0, .14, .56, 1.36, m)), ...[-1, 1].flatMap(x => [-.72, .72].map(z => k('cau', x, 0, z, .72, .72, .3, '#2b2833'))), ...[-1, 1].flatMap(x => [-.84, .84].map(z => k('cau', x, .2, z, .32, .32, .16, '#e9e4f5'))), ...[-.5, .5].flatMap(z => [k('cau', 1.55, .5, z, .18, .26, .3, '#fff3b0', { sang: 1 }), k('cau', -1.55, .5, z, .14, .22, .26, '#ff5a5f', { sang: 1 })])] },
  tauthuyen: { ten: 'Tàu buồm', loai: 'lapsan', r: 3, mau: '#fff8e6', tu: 'tàu buồm|con thuyền|thuyền buồm|thuyền|con tàu|tàu cướp biển', va: [[0, 0, 0, 4.6, 1, 2], [0, 1, 0, .25, 4.2, .25], [0, 1, -.95, 4.6, .4, .12], [0, 1, .95, 4.6, .4, .12]], v: m => [k('hop', 0, 0, 0, 3.6, .5, 1.5, '#7a4a2c', { cl: 'go' }), k('hop', 0, .5, 0, 4.6, .5, 2, '#a5693a', { cl: 'go' }), ...[-.95, .95].map(z => k('hop', 0, 1, z, 4.6, .4, .12, '#7a4a2c')), k('hop', -2.1, 1, 0, .5, .6, 2, '#7a4a2c', { cl: 'go' }), k('hop', 2.7, .75, 0, 1, .2, .3, '#7a4a2c'), k('tru', 0, 1, 0, .2, 4.3, .2, '#7a4a2c'), k('hop', .12, 2, 0, .1, 1.5, 2.6, m), k('hop', .12, 3.65, 0, .1, .95, 1.9, m), k('hop', .3, 5.1, 0, .6, .35, .05, '#e8344a')] },
  tauhoa: { ten: 'Tàu hoả', loai: 'lapsan', r: 3, mau: '#e8344a', tu: 'tàu hoả|tàu hỏa|xe lửa|đoàn tàu', va: [[1.4, 0, 0, 2.6, 1.7, 1.4], [.55, 1.7, 0, 1.1, .8, 1.4], [-1.9, 0, 0, 2.6, 1.1, 1.4]], v: m => [k('hop', 1.4, .3, 0, 2.6, .3, 1.3, '#2b2833'), k('hop', 1.9, .6, 0, 1.6, 1, 1.05, m), k('hop', .55, .6, 0, 1, 1.5, 1.35, m), k('hop', .55, 1.35, 0, .6, .5, 1.4, '#bfe9ff'), k('hop', .55, 2.1, 0, 1.3, .14, 1.6, '#ffd23f'), k('tru', 2.35, 1.6, 0, .34, .6, .34, '#2b2833'), k('tru', 2.35, 2.1, 0, .52, .16, .52, '#ffd23f'), k('cau', 2.72, .95, 0, .2, .4, .4, '#fff3b0', { sang: 1 }), k('hop', 0, .4, 0, .5, .12, .2, '#2b2833'), k('hop', -1.9, .3, 0, 2.6, .8, 1.35, '#2b86f5'), k('cau', -2.4, .9, .1, .9, .6, .9, '#ffd23f'), k('cau', -1.4, .9, -.1, 1, .7, .9, '#3fae62'), ...[2.3, 1.4, .5, -1.1, -2.7].flatMap(x => [-.66, .66].map(z => k('cau', x, 0, z, .62, .62, .22, '#5b5f6b')))] },
  tenlua: { ten: 'Tên lửa', loai: 'lapsan', r: 1.3, mau: '#e8344a', tu: 'tên lửa|tàu vũ trụ|phi thuyền', va: [[0, 0, 0, 1.6, 4.6, 1.6]], v: m => [k('chop', 0, 0, 0, 1.2, .8, 1.2, '#5b5f6b'), k('tru', 0, .6, 0, 1.5, 2.8, 1.5, '#ffffff'), k('tru', 0, 1, 0, 1.54, .25, 1.54, m), k('chop', 0, 3.4, 0, 1.5, 1.5, 1.5, m), k('cau', 0, 2.1, .62, .7, .7, .35, '#ffd23f'), k('cau', 0, 2.2, .7, .5, .5, .32, '#8fd3f4'), ...tron(4, (i, a) => k('doc', Math.cos(a) * 1.05, 0, -Math.sin(a) * 1.05, .9, 1.6, .16, m, { x: a * 180 / Math.PI + 180 }))] },
  congthanh: { ten: 'Cổng thành', loai: 'lapsan', r: 3, mau: '#a3a6ae', tu: 'cổng thành|cổng lâu đài', va: [[-2.1, 0, 0, 1.6, 4, 1.6], [2.1, 0, 0, 1.6, 4, 1.6], [0, 2.5, 0, 2.6, 1, 1.1]], v: m => [...[-2.1, 2.1].flatMap(x => [k('hop', x, 0, 0, 1.6, 3.6, 1.6, m, { cl: 'da' }), ...[-.55, .55].flatMap(u => [-.55, .55].map(z => k('hop', x + u, 3.6, z, .5, .45, .5, m, { cl: 'da' }))), k('hop', x, 1.5, .81, .4, 1, .06, '#e8344a')]), k('hop', 0, 2.5, 0, 2.6, .8, 1.1, m, { cl: 'da' }), ...[-.9, 0, .9].map(x => k('hop', x, 3.3, 0, .5, .35, 1.1, m, { cl: 'da' }))] },
  ban: { ten: 'Cái bàn', loai: 'lapsan', r: .9, mau: '#c98f52', tu: 'cái bàn|bàn ăn|bàn', va: [[0, 0, 0, 1.7, .85, 1]], v: m => [k('hop', 0, .72, 0, 1.7, .13, 1, m, { cl: 'go' }), ...[-.7, .7].flatMap(x => [-.36, .36].map(z => k('hop', x, 0, z, .13, .72, .13, '#8a5a36')))] },
  ghe: { ten: 'Cái ghế', loai: 'lapsan', r: .4, mau: '#fb8500', tu: 'cái ghế|ghế', va: [[0, 0, 0, .6, .5, .6], [0, .5, -.26, .6, .6, .1]], v: m => [k('hop', 0, .4, 0, .62, .1, .62, m), k('hop', 0, .5, -.26, .62, .62, .1, m), ...[-.24, .24].flatMap(x => [-.24, .24].map(z => k('hop', x, 0, z, .09, .4, .09, '#8a5a36')))] },
  ghedai: { ten: 'Ghế sofa', loai: 'lapsan', r: 1.1, mau: '#8d4fe0', tu: 'ghế sofa|sofa|sô pha|ghế dài', va: [[0, 0, 0, 2.1, .5, .9], [0, .5, -.36, 2.1, .55, .24]], v: m => [k('hop', 0, .1, 0, 2.1, .3, .9, m), ...[-.47, .47].map(x => k('hop', x, .4, .08, .9, .14, .72, '#fff3dc')), k('hop', 0, .4, -.36, 2.1, .65, .24, m), ...[-1, 1].map(i => k('hop', i * 1, .1, 0, .24, .65, .95, m))] },
  giuong: { ten: 'Cái giường', loai: 'lapsan', r: 1.3, mau: '#35c4b0', tu: 'cái giường|giường', va: [[0, 0, 0, 2.3, .6, 1.4], [-1.12, .6, 0, .14, .6, 1.5]], v: m => [k('hop', 0, .12, 0, 2.3, .25, 1.4, '#8a5a36'), k('hop', 0, .37, 0, 2.2, .2, 1.3, '#ffffff'), k('hop', .35, .4, 0, 1.5, .22, 1.36, m), k('hop', -.8, .55, 0, .45, .16, .9, '#fff3dc'), k('hop', -1.12, 0, 0, .14, 1.2, 1.5, '#8a5a36'), k('hop', 1.12, 0, 0, .12, .6, 1.5, '#8a5a36')] },
  tulanh: { ten: 'Tủ lạnh', loai: 'lapsan', r: .6, mau: '#e9f3f7', tu: 'tủ lạnh', va: [[0, 0, 0, .95, 1.9, .85]], v: m => [k('hop', 0, 0, 0, .95, 1.9, .8, m), k('hop', 0, 1.22, .41, .97, .04, .04, '#8f939f'), k('hop', -.34, .75, .44, .07, .4, .07, '#8f939f'), k('hop', -.34, 1.34, .44, .07, .35, .07, '#8f939f'), k('hop', .2, 1.5, .41, .16, .16, .04, '#ffd23f'), k('hop', .28, .95, .41, .14, .14, .04, '#ff6fb0')] },
  tivi: { ten: 'Ti vi', loai: 'lapsan', r: 1, mau: '#8a5a36', tu: 'ti vi|tivi', va: [[0, 0, 0, 1.8, .5, .5], [0, .5, 0, 1.7, 1.1, .16]], v: m => [k('hop', 0, 0, 0, 1.8, .45, .5, m, { cl: 'go' }), k('hop', 0, .45, 0, .5, .1, .25, '#2b2833'), k('hop', 0, .55, 0, 1.7, 1, .12, '#2b2833'), k('hop', 0, .62, .05, 1.56, .86, .06, '#4aa8ff', { sang: 1 }), k('cau', -.35, .8, .07, .4, .4, .05, '#ffd23f', { sang: 1 }), k('hop', .25, .62, .07, 1, .22, .04, '#6bd06a', { sang: 1 })] },
  cautruot: { ten: 'Cầu trượt', loai: 'lapsan', r: 2, mau: '#ffb703', tu: 'cầu trượt|cầu tuột', v: m => [k('doc', .7, 0, 0, 2.6, 1.8, 1, m, { x: 180 }), ...[0, 1, 2, 3, 4].map(i => k('hop', -2.05 + i * .31, 0, 0, .32, .36 * (i + 1), 1, '#2b86f5')), k('hop', -.72, 1.8, 0, .36, .01, 1, '#2b86f5'), ...[-.52, .52].map(z => k('hop', -.75, 0, z, .12, 3.35, .12, '#e8344a')), k('hop', -.75, 3.25, 0, .14, .14, 1.16, '#e8344a')] },
  // ---- Món cho các kiểu game chạy ở choi/ (vượt chướng ngại, đua, mê cung, sinh tồn...) ----
  // Máy chơi (choi/tran.js) chỉ đọc các trường dưới đây, nên thêm món mới chủ yếu là thêm dữ liệu:
  //   dong  'troi' trôi qua lại q mét trong v giây, 'roi' rơi khi có người đứng lên, 'quay' và 'lac' theo nhịp v giây. Khối có dg: 1 là phần chuyển động
  //   cham  'dau' làm đau, 'bat' bật lên cao, 'nhanh' chạy nhanh, 'moc' chỗ hồi sinh, 'dich', 'sao', 'tim'. tam: bán kính chạm, không có thì chạm vào cả món
  //   dac   khối chắn là nguyên cái hộp s
  //   day   nối dây được: k là nhãn 1..9, 0 là không nối; kmac: nhãn khi mới đặt. cham 'nut' phát tín hiệu, món có mo nghe tín hiệu cùng nhãn
  //   mo    'truot' cánh (khối dg) hạ xuống s[1] mét là mở, 'chay' chỉ chạy khi được bật. Không có nút cùng nhãn thì món tự chạy
  //   dong  'nang' đi lên q mét rồi xuống trong v giây. cham 'cong' đưa sang cổng kế tiếp cùng nhãn. lay: nhặt là mất. diem: số điểm khi nhặt
  cua: { ten: 'Cửa', loai: 'maymoc', chi: 'choi', r: 1.1, mau: '#8a5a36', tu: 'cánh cửa|cửa', s: [2.4, 2.6, .4], smin: [1.4, 1.9, .2], day: 1, kmac: 1, mo: 'truot', v: (m, s, o) => [...[-1, 1].map(i => k('hop', i * (s[0] / 2 - .12), 0, 0, .24, s[1], s[2] + .16, '#e9e4f5')), k('hop', 0, s[1] - .02, 0, s[0] + .1, .26, s[2] + .2, '#e9e4f5'), k('cau', 0, s[1] + .2, 0, .34, .34, .34, mauNhan(o), { sang: 1 }), k('hop', 0, 0, 0, s[0] - .48, s[1] - .02, s[2] * .6, m, { dg: 1, cl: 'go' }), ...[-1, 1].map(i => k('cau', s[0] / 2 - .5, s[1] * .42, i * s[2] * .3 - .08, .16, .16, .16, '#ffd23f', { dg: 1 }))] },
  nut: { ten: 'Nút bấm', loai: 'maymoc', chi: 'choi', r: .7, mau: '#e9e4f5', tu: 'nút bấm|công tắc|nút', va: [], day: 1, kmac: 1, cham: 'nut', tam: .8, v: (m, s, o) => [k('tru', 0, 0, 0, 1.5, .08, 1.5, m), k('tru', 0, .08, 0, 1.1, .14, 1.1, mauNhan(o), { dg: 1, sang: 1 })] },
  chia: { ten: 'Chìa khoá', loai: 'maymoc', chi: 'choi', r: .5, mau: '#ffc93c', tu: 'chìa khoá|chìa khóa|chìa', va: [], day: 1, kmac: 1, cham: 'nut', lay: 1, tam: .95, v: (m, s, o) => [k('vong', 0, .85, 0, .5, .5, .5, m), k('cau', 0, 1, 0, .2, .2, .14, mauNhan(o), { sang: 1 }), k('hop', 0, .3, 0, .11, .58, .11, m), k('hop', .13, .32, 0, .2, .1, .1, m), k('hop', .11, .5, 0, .16, .1, .1, m)] },
  thangmay: { ten: 'Thang máy', loai: 'maymoc', chi: 'choi', r: 1.3, mau: '#35b0c9', tu: 'thang máy|bục nâng', dac: 1, day: 1, kmac: 0, dong: 'nang', mo: 'chay', q: 4, qmax: 16, nhip: 6, s: [2.6, .4, 2.6], v: (m, s, o) => [k('hop', 0, 0, 0, s[0], s[1] - .1, s[2], m), k('hop', 0, s[1] - .1, 0, s[0], .1, s[2], '#fff8e6'), k('hop', 0, s[1], .1, .22, .03, .9, m), ...[-1, 1].map(i => k('hop', i * .22, s[1], -.2, .22, .03, .7, m, { x: i * 45 })), k('hop', 0, .06, s[2] / 2, s[0] * .5, s[1] * .4, .05, mauNhan(o), { sang: 1 })] },
  cong: { ten: 'Cổng dịch chuyển', loai: 'maymoc', chi: 'choi', r: 1.1, mau: '#5b4a7a', tu: 'cổng dịch chuyển|cổng thần kỳ|dịch chuyển', va: [], day: 1, kmac: 1, cham: 'cong', tam: .9, v: (m, s, o) => [k('tru', 0, 0, 0, 1.9, .1, 1.9, m), k('vong', 0, .1, 0, 2, 2.3, 1.2, m), k('cau', 0, .32, 0, 1.56, 1.84, .1, mauNhan(o), { sang: 1 }), k('cau', .1, .62, 0, 1, 1.2, .14, '#ffffff', { sang: 1, cl: 'xoay' })] },
  xu: { ten: 'Đồng xu', loai: 'maymoc', chi: 'choi', r: .5, mau: '#ffc21f', tu: 'đồng xu|xu vàng|xu|đồng vàng', va: [], cham: 'sao', diem: 1, tam: .95, v: m => [k('cau', 0, .32, 0, .74, .74, .14, m, { sang: 1 }), k('vong', 0, .3, 0, .78, .78, .5, '#e89a12'), k('hop', 0, .5, 0, .12, .38, .18, '#fff3c0', { sang: 1 })] },
  be: { ten: 'Bệ nhảy', loai: 'duong', chi: 'choi', r: 1.5, mau: '#3fae62', tu: 'bệ nhảy|bệ|tấm ván', dac: 1, s: [3, .5, 3], v: (m, s) => [k('hop', 0, 0, 0, s[0], s[1] - .12, s[2], m), k('hop', 0, s[1] - .12, 0, s[0], .12, s[2], '#fff8e6')] },
  betroi: { ten: 'Bệ trôi', loai: 'duong', chi: 'choi', r: 1.3, mau: '#2b86f5', tu: 'bệ trôi|bệ di chuyển|bệ bay', dac: 1, day: 1, kmac: 0, mo: 'chay', dong: 'troi', q: 3, nhip: 4, s: [2.6, .5, 2.6], v: (m, s) => [k('hop', 0, 0, 0, ...s, m), k('hop', 0, s[1], 0, s[0] * .6, .03, .22, '#ffffff'), ...[-1, 1].map(i => k('hop', i * s[0] * .3, s[1], 0, .36, .03, .36, '#ffffff', { x: 45 }))] },
  beroi: { ten: 'Bệ sập', loai: 'duong', chi: 'choi', r: 1.1, mau: '#e07a3f', tu: 'bệ sập|bệ rơi|ván mục', dac: 1, dong: 'roi', s: [2.2, .4, 2.2], v: (m, s) => [k('hop', 0, 0, 0, ...s, m), k('hop', -s[0] * .12, s[1], s[2] * .1, s[0] * .7, .02, .1, '#7a3a1c', { x: 35 }), k('hop', s[0] * .15, s[1], -s[2] * .12, s[0] * .5, .02, .1, '#7a3a1c', { x: -50 })] },
  duong: { ten: 'Đường chạy', loai: 'duong', chi: 'choi', r: 4, mau: '#e8b26a', tu: 'đường chạy|đường đua|con đường', va: [], s: [8, .06, 6], v: (m, s) => [k('hop', 0, 0, 0, ...s, m), ...[-1, 1].map(i => k('hop', 0, 0, i * s[2] / 2, s[0], s[1] + .03, .18, '#ffffff'))] },
  tangtoc: { ten: 'Ô tăng tốc', loai: 'duong', chi: 'choi', r: 1, mau: '#35e0c8', tu: 'ô tăng tốc|tăng tốc', va: [], cham: 'nhanh', tam: 1.3, v: m => [k('hop', 0, 0, 0, 2, .1, 2.2, '#22304a'), ...[-.55, 0, .55].flatMap(x => [-1, 1].map(i => k('hop', x, .1, i * .36, .2, .03, 1, m, { x: i * 45, sang: 1 })))] },
  nham: { ten: 'Ô dung nham', loai: 'bay', chi: 'choi', r: 1, mau: '#ff5a1f', tu: 'ô dung nham|ô lửa|dung nham', va: [], cham: 'dau', s: [1.4, .1, 3], v: (m, s) => [k('hop', 0, 0, 0, ...s, m, { sang: 1 }), k('hop', s[0] * .1, s[1], s[2] * .18, s[0] * .4, .02, s[2] * .3, '#ffc93c', { sang: 1 }), k('hop', -s[0] * .18, s[1], -s[2] * .22, s[0] * .3, .02, s[2] * .22, '#ffc93c', { sang: 1 })] },
  thanhquay: { ten: 'Thanh quay', loai: 'bay', chi: 'choi', r: 3, mau: '#e8344a', tu: 'thanh quay|chổi quay', va: [[0, 0, 0, .7, 1, .7]], dong: 'quay', nhip: 4, cham: 'dau', v: m => [k('tru', 0, 0, 0, .7, 1, .7, '#30303a'), ...Array.from({ length: 8 }, (_, i) => k('hop', -2.625 + i * .75, .38, 0, .75, .32, .32, i % 2 ? '#ffffff' : m, { dg: 1 }))] },
  bua: { ten: 'Búa lắc', loai: 'bay', chi: 'choi', r: 2.4, mau: '#8d4fe0', tu: 'búa lắc|quả lắc|búa', va: [[0, 0, -2.3, .4, 4.8, .4], [0, 0, 2.3, .4, 4.8, .4]], dong: 'lac', nhip: 2.8, cham: 'dau', v: m => [...[-2.3, 2.3].map(z => k('hop', 0, 0, z, .4, 4.8, .4, '#5b4a7a')), k('hop', 0, 4.6, 0, .5, .4, 5.2, '#5b4a7a'), k('tru', 0, 1.5, 0, .16, 3.1, .16, '#c9d3e0', { dg: 1 }), k('cau', 0, .3, 0, 1.5, 1.5, 1.5, m, { dg: 1 })] },
  xuatphat: { ten: 'Chỗ xuất phát', loai: 'luat', chi: 'choi', mot: 1, r: 1.2, mau: '#ffd23f', tu: 'chỗ xuất phát|xuất phát', va: [], v: m => [k('tru', 0, 0, 0, 2.2, .05, 2.2, m, { sang: 1 }), k('tru', 0, .03, 0, 1.6, .04, 1.6, '#fff8e6')] },
  co: { ten: 'Cờ hồi sinh', loai: 'luat', chi: 'choi', r: .8, mau: '#2b86f5', tu: 'cờ hồi sinh|điểm hồi sinh|lá cờ|cờ', va: [], cham: 'moc', tam: 2, v: m => [k('tru', 0, 0, 0, 1.3, .06, 1.3, '#ffffff'), k('tru', 0, 0, 0, .12, 2.6, .12, '#8a5a36'), k('hop', .5, 1.8, 0, .9, .65, .06, m), k('cau', 0, 2.55, 0, .24, .24, .24, '#ffd23f')] },
  cup: { ten: 'Cúp đích', loai: 'luat', chi: 'choi', mot: 1, r: 1, mau: '#ffc21f', tu: 'cúp đích|chiếc cúp|cúp', va: [], cham: 'dich', tam: 1.3, v: m => [k('tru', 0, 0, 0, 1.8, .25, 1.8, '#ffffff'), k('tru', 0, .25, 0, 1.2, .2, 1.2, '#e8344a'), k('tru', 0, .45, 0, .6, .12, .6, m), k('tru', 0, .5, 0, .18, .5, .18, m), k('cau', 0, .85, 0, 1, .9, 1, m), k('tru', 0, 1.35, 0, 1.1, .35, 1.1, m), ...[-.62, .62].map(x => k('hop', x, 1.1, 0, .14, .5, .14, m))] },
  sao: { ten: 'Ngôi sao', loai: 'luat', chi: 'choi', r: .5, mau: '#ffd23f', tu: 'ngôi sao|sao', va: [], cham: 'sao', tam: .95, v: m => [k('cau', 0, .35, 0, .5, .9, .5, m, { sang: 1 }), k('cau', 0, .55, 0, .9, .5, .9, m, { sang: 1 })] },
  tim: { ten: 'Trái tim', loai: 'luat', chi: 'choi', r: .5, mau: '#ff4f7b', tu: 'trái tim|tim', va: [], cham: 'tim', tam: .95, v: m => [k('cau', -.2, .62, 0, .52, .52, .4, m, { sang: 1 }), k('cau', .2, .62, 0, .52, .52, .4, m, { sang: 1 }), k('hop', 0, .5, 0, .42, .34, .34, m, { sang: 1 }), k('hop', 0, .36, 0, .2, .2, .28, m, { sang: 1 })] },
  oquai: { ten: 'Ổ quái', loai: 'luat', chi: 'choi', r: 1.3, mau: '#8d4fe0', tu: 'ổ quái|hang quái|quái', va: [], v: m => [k('tru', 0, 0, 0, 2.6, .1, 2.6, '#2b1a44'), k('tru', 0, .08, 0, 1.9, .06, 1.9, m, { sang: 1 }), ...tron(6, (i, a) => k('chop', Math.cos(a) * 1.2, 0, Math.sin(a) * 1.2, .4, .8, .4, '#5b4a7a'))] },
};
// nhóm món của các kiểu chơi trong choi/, đứng trước các nhóm chung
export const LOAI_CHOI = [['duong', 'Đường nhảy'], ['bay', 'Bẫy'], ['maymoc', 'Máy móc'], ['luat', 'Mốc và sao']];
// Luật của map bắn súng (trường che của map). Bỏ trống là luật bắn theo đội như các sân có sẵn.
export const CHE = {
  '': { ten: 'Bắn theo đội', ta: 'Hai đội bắn nhau, hạ hết bên kia là thắng hiệp' },
  co: { ten: 'Đoạt cờ', ta: 'Lấy cờ bên kia mang về sân mình, đủ 3 lần là thắng' },
  tron: { ten: 'Trốn tìm', ta: 'Không dùng súng, người tìm chạm vào ai là bắt được người đó' },
  dua: { ten: 'Đua về đích', ta: 'Không dùng súng, chạy qua các mốc rồi về đích' },
};
export const LOAI = [['dua', 'Đường đua'], ['vatlieu', 'Khối xây'], ['lapsan', 'Đồ lắp sẵn'], ['nap', 'Chỗ nấp'], ['san', 'Trên sàn'], ['cay', 'Cây cối'], ['canh', 'Cảnh vật'], ['khoi', 'Khối']];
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
  return g.v(o.m || g.mau, o.s, o).map(q => ({ ...q, p: [o.x + (q.p[0] * c + q.p[2] * s) * t, o.y + q.p[1] * t, o.z + (q.p[2] * c - q.p[0] * s) * t], s: q.s.map(v => v * t), x: q.x + o.r }));
}

// ---- map bắn súng: sân chữ nhật, hai đội ở hai đầu ----
// số nhóm của món ghép (mon-ghep.js): các món cùng g được chọn và dời cùng nhau
export const giuNhom = (o, r) => { if (Number.isInteger(o.g) && o.g > 0 && o.g < 100) r.g = o.g; return r; };
const so = (v, a, b, d) => Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d, tr = v => Math.round(v * 100) / 100;
export const SUNG = { x: 24, z: 16, do: 80, dau: 20, rx: 2.4, rz: 6.6 }; // nửa chiều dài, nửa chiều rộng, số món, và chỗ hai đội đứng đầu hiệp (tâm, nửa cỡ)
// món này dùng được cho kiểu map đó không. Kiểu 'choi' dùng được mọi món
export const dung = (d, kieu, che) => Object.hasOwn(DO, d) && (kieu === 'choi' || (che === undefined || !DO[d].che || DO[d].che === che) && (kieu === 'sung' ? d !== 'gai' && DO[d].chi !== 'choi' : !DO[d].chi));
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
  r.x = tr(x); r.z = tr(z); return giuNhom(o, r);
}
export function sachDsSung(L) { const M = (Array.isArray(L) ? L : []).slice(0, 400).map(sachMonSung).filter(Boolean), ds = M.slice(0, SUNG.do); return { ds, bo: (Array.isArray(L) ? L.length : 0) - ds.length }; }

// ---- map của các kiểu chơi trong choi/: không gian rộng và cao, món đặt tự do ----
export const CHOI = { x: 42, z: 42, y: 24, do: 120 };
// các món cũ cũng có tác dụng khi chơi ở choi/
Object.assign(DO.loxo, { cham: 'bat', tam: .7 }); Object.assign(DO.gai, { cham: 'dau' }); Object.assign(DO.moc, { cham: 'moc', tam: 3.3 }); Object.assign(DO.dich, { cham: 'dich', tam: 3.3, mot: 1 });
for (const d of ['tuong', 'baocat', 'cont', 'buc', 'hop', 'kdat', 'kco', 'kda', 'kgach', 'kgo', 'kcat', 'kkinh', 'kbang']) DO[d].dac = 1;
export function sachMonChoi(o) {
  const g = o && dung(o.d, 'choi') ? DO[o.d] : null; if (!g) return null;
  const r = { d: o.d, x: tr(so(o.x, -CHOI.x, CHOI.x, 0)), y: tr(so(o.y, 0, CHOI.y, g.bay || 0)), z: tr(so(o.z, -CHOI.z, CHOI.z, 0)), t: tr(so(o.t, .4, 3, 1)), r: Math.round(so(o.r, -360, 360, 0)) };
  if (/^#[0-9a-f]{6}$/i.test(o.m)) r.m = o.m.toLowerCase();
  if (g.s) { r.s = g.s.map((d, i) => tr(so(o.s?.[i], d < .2 && i === 1 ? .04 : .2, i === 1 ? g.loai === 'vatlieu' ? 16 : 8 : 40, d))); if (g.smin) r.s = r.s.map((v, i) => Math.max(v, g.smin[i])); r.t = 1; }
  if (g.q) r.q = tr(so(o.q, 0, g.qmax || 10, g.q)); if (g.day) { const n = Number.isInteger(o.k) && o.k >= 0 && o.k <= 9 ? o.k : g.kmac; if (n || g.kmac) r.k = n; } else if (Number.isInteger(o.k) && o.k > 0 && o.k < 10) r.k = o.k; // món khác cũng đeo nhãn được, để thẻ luật gọi đúng món
  if (g.nhip) r.v = tr(so(o.v, 1, 12, g.nhip));
  return giuNhom(o, r);
}
// Món tự ghép (mon-ghep.js): vài món gom lại, toạ độ tính từ tâm đáy. Đặt ở đây vì hồ sơ người chơi cũng cần làm sạch nó
export const MON_GHEP = { do: 40, kho: 40, x: 12 };
export function sachMonGhep(m) {
  if (!m || typeof m !== 'object' || !Array.isArray(m.do)) return null; const chu = (v, n) => String(v ?? '').normalize('NFC').replace(/[\u0000-\u001f\u007f<>&"\u200b-\u200f\u2028-\u202e]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
  const L = m.do.slice(0, MON_GHEP.do).filter(o => o && !DO[o.d]?.mot).map(sachMonChoi).filter(Boolean); for (const o of L) { delete o.g; o.x = Math.max(-MON_GHEP.x, Math.min(MON_GHEP.x, o.x)); o.z = Math.max(-MON_GHEP.x, Math.min(MON_GHEP.x, o.z)); }
  return L.length ? { id: /^[a-z0-9]{6,20}$/.test(m.id) ? m.id : 'g' + Math.random().toString(36).slice(2, 12), ten: chu(m.ten, 24) || 'Món tự ghép', tac: chu(m.tac, 14), do: L } : null;
}
// Xuất phát, cúp và vạch đích chỉ giữ cái đặt sau cùng. Hết chỗ thì bớt từ cuối, nhưng không bớt các món đó.
export function sachDsChoi(L) {
  const M = (Array.isArray(L) ? L : []).slice(0, 600).map(sachMonChoi).filter(Boolean), cuoi = {}; M.forEach((m, i) => { if (DO[m.d].mot) cuoi[m.d] = i; });
  let du = M.filter((m, i) => !DO[m.d].mot || cuoi[m.d] === i), con = CHOI.do - du.filter(m => DO[m.d].mot).length; du = du.filter(m => DO[m.d].mot || con-- > 0);
  return { ds: du, bo: (Array.isArray(L) ? L.length : 0) - du.length };
}
// khối chắn có xoay, cùng dạng với js/map.js: { x, z, y0, y1, c, s, hw, hd, tron, doc }
export function vatChoi(o) {
  const g = DO[o.d], a = o.r * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), t = o.t;
  const hop = (x, y, z, w, h, d) => ({ x: o.x + (x * c + z * s) * t, z: o.z + (z * c - x * s) * t, y0: o.y + y * t, y1: o.y + (y + h) * t, c, s, hw: w * t / 2, hd: d * t / 2, tron: 0, doc: 0 });
  if (g.mo === 'truot') { const [w, h, d] = o.s; return [hop(.12 - w / 2, 0, 0, .24, h, d), hop(w / 2 - .12, 0, 0, .24, h, d), { ...hop(0, 0, 0, w - .48, h, d * .6), dg: 1 }]; } // hai cột đứng yên, cánh cửa (dg) trượt xuống
  if (g.dac) return [hop(0, 0, 0, ...o.s)]; if (g.va) return g.va.map(v => hop(...v));
  return khoiCua(o).filter(q => q.s[1] >= .1 && !q.dg).map(q => { const b = q.x * Math.PI / 180, [w, h, d] = q.s; return { x: q.p[0], z: q.p[2], y0: q.p[1], y1: q.p[1] + h, c: Math.cos(b), s: Math.sin(b), hw: w / 2, hd: d / 2, tron: q.h === 'hop' || q.h === 'doc' ? 0 : Math.min(w, d) / 2 * (q.h === 'tru' ? 1 : .7), doc: q.h === 'doc' ? 1 : 0 }; });
}
