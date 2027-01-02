// Dữ liệu một tiệm tự làm. Tiệm chỉ là dữ liệu chọn từ các danh sách dưới đây: Xưởng sửa bằng nút bấm, Harry và AI ghép ra, choi.js đọc và chạy.
// t = { id, ten, kieu: 'tiem', loai, phong, mau, nl, mon, khach, do, ngay, nang, luat, tu, bia }
//   nl:    kho nguyên liệu [{ ten, hinh, mau }], tên không trùng nhau
//   mon:   thực đơn [{ ten, dang, mau, gia, buoc: [{ viec, ten, L, n }] }]. L là tên nguyên liệu trong kho, n là số phần khách gọi
//   khach: [{ ten, hinh, mau, tinh, loi }]
//   do:    đồ trang trí đặt trong tiệm [{ d, x, y, t, m }], x và y từ 0 tới 1 theo khung hình
//   ngay:  { so: số ngày (0 là bán mãi), khach: số khách ngày đầu, cho: số khách đứng chờ cùng lúc, kho: 0 dễ, 1 vừa, 2 khó }
//   nang:  món nâng cấp bán trong tiệm [{ ma, gia }]
//   luat:  thẻ luật của tiệm [{ khi, n, d, thi, tn, chu }]
// Mọi tiệm (bé làm, bạn gửi, AI ghép) đều qua sachTiem trước khi dùng. Chỗ sai được bỏ hoặc kéo về giới hạn.
export const TOI = { nl: 24, mon: 8, buoc: 6, L: 10, khach: 8, do: 24, luat: 12 };

export const HINH = { dau: 'Quả dâu', qua: 'Quả tròn', lat: 'Lát tròn', vien: 'Hạt trân châu', hat: 'Hạt cốm', la: 'Lá', kem: 'Kem xoáy', vienkem: 'Viên kem', sot: 'Nước sốt', bot: 'Bột', khoi: 'Viên vuông', thanh: 'Thanh dài', banh: 'Bánh quy', sao: 'Ngôi sao', tim: 'Trái tim', trung: 'Trứng', hoa: 'Bông hoa', no: 'Nơ', mu: 'Mũ', binh: 'Chai, hộp' };
export const DANG = { ly: 'Ly nước', oc: 'Kem ốc quế', banh: 'Bánh tròn', dia: 'Đĩa, bánh phẳng', to: 'Tô', kep: 'Bánh kẹp', bo: 'Bó hoa', meo: 'Bé mèo', cho: 'Bé chó', tho: 'Bé thỏ' };
export const laThu = d => d === 'meo' || d === 'cho' || d === 'tho';
// VIEC: các kiểu thao tác khi làm món. L: cần mấy nguyên liệu trở lên trong danh sách
export const VIEC = {
  chon: { ten: 'Chọn nguyên liệu', ta: 'Khách gọi gì thì lấy đúng thứ đó', L: 1, n: 1 },
  rot: { ten: 'Rót', ta: 'Giữ nút để rót tới vạch', L: 1 },
  khuay: { ten: 'Khuấy, xoa', ta: 'Xoa tay lên món thật đều', L: 0 },
  canh: { ten: 'Canh giờ', ta: 'Bấm đúng lúc kim vào vùng xanh', L: 0 },
  cat: { ten: 'Cắt, gõ', ta: 'Gõ 3 lần khi kim vào vùng xanh', L: 0 },
  rai: { ten: 'Trang trí', ta: 'Chạm lên món để đặt, thích sao đặt vậy', L: 1 },
};
export const KHACH = { nguoi: 'Bạn nhỏ', meo: 'Mèo', cho: 'Chó', tho: 'Thỏ', gau: 'Gấu', ech: 'Ếch', cu: 'Cú', robot: 'Rô-bốt', ma: 'Bóng ma', long: 'Khủng long' };
export const TINH = { thuong: 'Bình thường', voi: 'Hay vội, chờ không lâu nhưng trả thêm', hao: 'Hào phóng, thưởng gấp đôi', kho: 'Khó tính, làm đẹp mới trả đủ', vui: 'Vui tính, chờ được lâu' };
export const PHONG = { hong: { ten: 'Hồng kẹo', tuong: ['#ffe3ec', '#ffd0df'], san: ['#f0b98a', '#e6a874'], quay: ['#c2255c', '#fff6f9'] }, xanh: { ten: 'Xanh bạc hà', tuong: ['#dcf5ea', '#c6ecdc'], san: ['#e8d3b0', '#dcc49b'], quay: ['#0b8a6a', '#f4fffb'] }, go: { ten: 'Gỗ ấm', tuong: ['#f7e6c8', '#efd8b0'], san: ['#b9814f', '#aa7342'], quay: ['#8a4b1f', '#fff3df'] }, bien: { ten: 'Bãi biển', tuong: ['#bfe9fb', '#a8dff6'], san: ['#f5dea9', '#edd193'], quay: ['#0b7fab', '#f5fcff'] }, dem: { ten: 'Đêm sao', tuong: ['#2c2f6b', '#25285c'], san: ['#5a4a86', '#4f4077'], quay: ['#5f3dc4', '#f1ecff'] }, vang: { ten: 'Nắng vàng', tuong: ['#fff1b8', '#ffe694'], san: ['#d99a5b', '#cc8c4d'], quay: ['#e8590c', '#fffaf0'] } };
// dat: 'tuong' treo tường, 'san' đứng trên sàn, 'tran' treo từ trần. y là mép trên (tran), giữa (tuong) hoặc chân đồ (san)
export const DO = { tranh: { ten: 'Tranh', dat: 'tuong' }, dongho: { ten: 'Đồng hồ', dat: 'tuong' }, ke: { ten: 'Kệ hũ kẹo', dat: 'tuong' }, bang: { ten: 'Bảng thực đơn', dat: 'tuong' }, traitim: { ten: 'Trái tim', dat: 'tuong' }, co: { ten: 'Dây cờ', dat: 'tran' }, den: { ten: 'Đèn lồng', dat: 'tran' }, bong: { ten: 'Chùm bóng bay', dat: 'san' }, cay: { ten: 'Chậu cây', dat: 'san' }, hoa: { ten: 'Lọ hoa', dat: 'san' }, beca: { ten: 'Bể cá', dat: 'san' }, gau: { ten: 'Gấu bông', dat: 'san' }, meo: { ten: 'Mèo thần tài', dat: 'san' }, ghe: { ten: 'Ghế đôn', dat: 'san' }, dan: { ten: 'Đàn piano', dat: 'san' }, tuyet: { ten: 'Người tuyết', dat: 'san' } };
export const NANG = { nhac: { ten: 'Loa nhạc vui', ta: 'Khách chờ được lâu hơn', gia: 60 }, doxin: { ten: 'Đồ nghề xịn', ta: 'Vùng xanh rộng hơn', gia: 80 }, bien: { ten: 'Biển hiệu sáng đèn', ta: 'Bán được giá hơn', gia: 100 }, phu: { ten: 'Phụ bếp nhanh tay', ta: 'Khuấy và rót nhanh hơn', gia: 90 }, quang: { ten: 'Tờ rơi quảng cáo', ta: 'Mỗi ngày thêm khách', gia: 70 } };
export const NANG_MAX = 3, KHO = ['Dễ', 'Vừa', 'Khó'];
// thẻ luật của tiệm. so: câu có số; mon: chọn một món trong thực đơn; chu: câu chữ
export const KHI = { ngay: { ten: 'mở cửa ngày mới' }, khen: { ten: 'một khách rất hài lòng' }, di: { ten: 'một khách bỏ đi' }, ban: { ten: 'cứ bán được {n} món', so: [1, 20, 3] }, mon: { ten: 'bán được {d}', mon: 1 }, lien: { ten: 'cứ {n} khách liền nhau rất hài lòng', so: [2, 10, 3] } };
export const THI = { tien: { ten: 'được thưởng {n} đồng', so: [1, 100, 10] }, cho: { ten: 'mọi khách vui lên, chờ thêm được' }, doi: { ten: 'bán giá gấp đôi trong {n} giây', so: [5, 60, 20] }, them: { ten: 'có thêm {n} khách kéo tới', so: [1, 5, 1] }, phao: { ten: 'bắn pháo giấy' }, chu: { ten: 'hiện chữ “{c}”', chu: 1 } };

export const chu = (v, n) => String(v ?? '').normalize('NFC').replace(/[<>&"]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
const co = (O, k) => typeof k === 'string' && Object.hasOwn(O, k), so = (v, a, b, d) => Number.isFinite(v) ? Math.max(a, Math.min(b, Math.round(v))) : d, mau = (v, d) => /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : d, ds = (v, n) => (Array.isArray(v) ? v : []).filter(x => x && typeof x === 'object').slice(0, n);
export const giong = (a, b) => a.toLocaleLowerCase('vi') === b.toLocaleLowerCase('vi');
const bia = v => typeof v === 'string' && v.length <= 6000 && /^data:image\/(?:webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(v) ? v : '';
export function sachTiem(t) {
  const loai = co(MAU, t?.loai) ? t.loai : 'banh', nl = [];
  for (const x of ds(t?.nl, 60)) { const ten = chu(x.ten, 20); if (ten && nl.length < TOI.nl && !nl.some(y => giong(y.ten, ten))) nl.push({ ten, hinh: co(HINH, x.hinh) ? x.hinh : 'qua', mau: mau(x.mau, '#ff8fab') }); }
  const mon = []; for (const m of ds(t?.mon, TOI.mon)) {
    const buoc = []; for (const s of ds(m.buoc, TOI.buoc)) { if (!co(VIEC, s.viec)) continue; const V = VIEC[s.viec]; let L = (Array.isArray(s.L) ? s.L : []).map(k => nl.find(x => giong(x.ten, chu(k, 20)))?.ten).filter((k, i, A) => k && A.indexOf(k) === i).slice(0, s.viec === 'rot' ? 1 : TOI.L); if (!V.L) L = []; if (L.length < V.L) continue; buoc.push({ viec: s.viec, ten: chu(s.ten, 24) || V.ten, L, n: s.viec === 'chon' ? so(s.n, 1, Math.min(4, L.length), 1) : 1 }); }
    if (buoc.length) mon.push({ ten: chu(m.ten, 24) || 'Món mới', dang: co(DANG, m.dang) ? m.dang : 'dia', mau: mau(m.mau, '#f0c987'), gia: so(m.gia, 1, 200, 20), buoc });
  }
  const khach = ds(t?.khach, TOI.khach).filter(k => co(KHACH, k.hinh)).map(k => ({ ten: chu(k.ten, 16) || KHACH[k.hinh], hinh: k.hinh, mau: mau(k.mau, '#ffb36b'), tinh: co(TINH, k.tinh) ? k.tinh : 'thuong', loi: chu(k.loi, 60) })), n = t?.ngay || {};
  const luat = ds(t?.luat, TOI.luat).map(sachThe).filter(r => r && (r.khi !== 'mon' || mon.some(m => m.ten === r.d)));
  return { id: chu(t?.id, 40), ten: chu(t?.ten, 30) || 'Tiệm mới', kieu: 'tiem', loai, phong: co(PHONG, t?.phong) ? t.phong : 'hong', mau: mau(t?.mau, '#c2255c'), nl, mon, khach,
    do: ds(t?.do, TOI.do).filter(o => co(DO, o.d)).map(o => ({ d: o.d, x: Math.max(0, Math.min(1, +o.x || 0)), y: Math.max(0, Math.min(1, +o.y || 0)), t: Math.max(.5, Math.min(2.5, +o.t || 1)), m: mau(o.m, '') })),
    ngay: { so: so(n.so, 0, 30, 5), khach: so(n.khach, 2, 12, 4), cho: so(n.cho, 1, 3, 2), kho: so(n.kho, 0, 2, 0) },
    nang: ds(t?.nang, 9).filter((x, i, A) => co(NANG, x.ma) && A.findIndex(y => y.ma === x.ma) === i).map(x => ({ ma: x.ma, gia: so(x.gia, 5, 999, NANG[x.ma].gia) })), luat, ...(t?.tu ? { tu: chu(t.tu, 14) } : {}), bia: bia(t?.bia) };
}
export function sachThe(r) {
  if (!r || !co(KHI, r.khi) || !co(THI, r.thi)) return null; const a = KHI[r.khi], b = THI[r.thi], c = chu(r.chu, 40); if (b.chu && !c) return null;
  return { khi: r.khi, n: a.so ? so(r.n, ...a.so) : 0, d: a.mon ? chu(r.d, 24) : '', thi: r.thi, tn: b.so ? so(r.tn, ...b.so) : 0, chu: b.chu ? c : '' };
}
export const cauKhi = r => `Khi ${KHI[r.khi].ten.replace('{n}', r.n).replace('{d}', r.d)}`.replace(/^Khi cứ/, 'Cứ'), cauThi = r => THI[r.thi].ten.replace('{n}', r.tn).replace('{c}', r.chu), cauThe = r => `${cauKhi(r)} thì ${cauThi(r)}`;
// lỗi khiến tiệm chưa mở được, '' là mở được
export const thieu = t => !t.mon.length ? 'Tiệm chưa có món nào. Thêm một món trong mục Món nhé.' : !t.khach.length ? 'Tiệm chưa có khách. Thêm một khách trong mục Khách nhé.' : '';

// ---- cất trong kho map ----
export const laTiem = m => m?.kieu === 'tiem' && m.luat?.tiem && typeof m.luat.tiem === 'object';
export const tiemThanhMap = t => { const { id, ten, kieu, bia, ...r } = sachTiem(t); return { v: 1, id, ten, kieu, nen: {}, khoi: [], diem: [], luat: { tiem: r, ...(bia ? { bia } : {}) } }; };
export const tuMapTiem = m => sachTiem({ ...m.luat.tiem, bia: m.luat.bia, id: m.id, ten: m.ten });

// ---- mẫu tiệm: nền có sẵn để bé bấm là bán được ngay ----
const N = s => s.split(';').map(x => { const [ten, hinh, m] = x.trim().split('|'); return { ten, hinh, mau: '#' + m }; });
const C = (ten, L, n = 1) => ({ viec: 'chon', ten, L: L.split(','), n }), R = (ten, L) => ({ viec: 'rot', ten, L: [L] }), X = (viec, ten) => ({ viec, ten, L: [] }), TT = (ten, L) => ({ viec: 'rai', ten, L: L.split(',') });
const M = (ten, dang, m, gia, ...buoc) => ({ ten, dang, mau: '#' + m, gia, buoc });
export const MAU = {
  banh: { ten: 'Tiệm bánh', ta: 'Nhào bột, nướng bánh, phết kem rồi trang trí.', phong: 'hong', mau: '#c2255c', goi: 'bánh',
    nl: N('Bột mì|bot|fff3dc;Trứng|trung|ffd166;Sô-cô-la|sot|6b3a1f;Kem dâu|kem|ff8fb1;Kem vani|kem|fff3cf;Kem bạc hà|kem|a8e6cf;Dâu tây|dau|e63950;Việt quất|qua|4a5fc1;Cốm màu|hat|ff7ac0;Sao đường|sao|ffd43b;Nến|thanh|ff6b6b'),
    mon: [M('Bánh kem', 'banh', 'f0c987', 30, C('Cho vào bột', 'Bột mì,Trứng,Sô-cô-la', 2), X('khuay', 'Nhào bột'), X('canh', 'Nướng bánh'), C('Phết kem', 'Kem dâu,Kem vani,Kem bạc hà'), TT('Trang trí', 'Dâu tây,Việt quất,Cốm màu,Sao đường,Nến')),
      M('Bánh quy sô-cô-la', 'dia', 'd99a5b', 16, X('khuay', 'Trộn bột'), C('Rắc lên mặt', 'Sô-cô-la,Cốm màu,Sao đường'), X('canh', 'Nướng bánh')),
      M('Bánh kẹp dâu', 'kep', 'e8b06a', 22, X('canh', 'Nướng vỏ bánh'), C('Kẹp nhân', 'Kem vani,Kem dâu,Dâu tây,Việt quất', 3))] },
  trasua: { ten: 'Tiệm trà sữa', ta: 'Pha trà, thêm trân châu, lắc đều và canh đúng vạch.', phong: 'go', mau: '#8a4b1f', goi: 'ly',
    nl: N('Trà sữa|sot|c98d5a;Trà đào|sot|ff9d5c;Sữa dâu|sot|ff9ebb;Trà xanh|sot|9ccc65;Trân châu đen|vien|3b2417;Trân châu trắng|vien|f5efe0;Thạch dừa|khoi|dff5f0;Pudding|khoi|ffd166;Đào miếng|lat|ffab6b;Kem sữa|kem|fffaf0;Lá bạc hà|la|43a047;Dâu tây|dau|e63950'),
    mon: [M('Trà sữa trân châu', 'ly', 'c98d5a', 20, C('Cho trân châu', 'Trân châu đen,Trân châu trắng,Thạch dừa,Pudding', 2), R('Rót trà sữa', 'Trà sữa'), X('khuay', 'Lắc đều')),
      M('Trà đào', 'ly', 'ff9d5c', 18, R('Rót trà đào', 'Trà đào'), C('Thêm vào ly', 'Đào miếng,Thạch dừa,Lá bạc hà', 2)),
      M('Sữa dâu kem', 'ly', 'ff9ebb', 24, X('cat', 'Cắt dâu'), R('Rót sữa dâu', 'Sữa dâu'), X('khuay', 'Khuấy đều'), C('Phủ lên trên', 'Kem sữa,Dâu tây,Lá bạc hà', 2))] },
  kem: { ten: 'Tiệm kem', ta: 'Múc viên kem, rưới sốt và rắc cốm.', phong: 'xanh', mau: '#0b8a6a', goi: 'kem',
    nl: N('Kem vani|vienkem|fff3cf;Kem dâu|vienkem|ff9ebb;Kem sô-cô-la|vienkem|7b4a2b;Kem bạc hà|vienkem|a8e6cf;Kem xoài|vienkem|ffc145;Sốt sô-cô-la|sot|5a2e17;Sốt dâu|sot|e63950;Cốm màu|hat|ff7ac0;Bánh quế|thanh|d99a5b;Quả anh đào|qua|d6223a;Hạt dẻ|khoi|b9814f'),
    mon: [M('Kem ốc quế', 'oc', 'd99a5b', 16, C('Múc kem', 'Kem vani,Kem dâu,Kem sô-cô-la,Kem bạc hà,Kem xoài', 2), C('Rưới sốt', 'Sốt sô-cô-la,Sốt dâu')),
      M('Kem ly trái cây', 'ly', 'ffe0b2', 24, C('Múc kem', 'Kem vani,Kem dâu,Kem xoài', 2), C('Rưới sốt', 'Sốt sô-cô-la,Sốt dâu'), TT('Trang trí', 'Cốm màu,Bánh quế,Quả anh đào,Hạt dẻ')),
      M('Sữa lắc', 'ly', 'ffd6e3', 20, C('Cho kem vào', 'Kem vani,Kem dâu,Kem sô-cô-la'), X('khuay', 'Lắc thật mạnh'), C('Cắm lên trên', 'Bánh quế,Quả anh đào'))] },
  pizza: { ten: 'Tiệm pizza', ta: 'Cán bột, phết sốt, rải nhân rồi canh lò nướng.', phong: 'vang', mau: '#e8590c', goi: 'bánh',
    nl: N('Sốt cà chua|sot|d6382b;Sốt kem|sot|fff3cf;Phô mai|khoi|ffd43b;Xúc xích|lat|c94f4f;Nấm|lat|d7c4a3;Ớt chuông|thanh|43a047;Dứa|khoi|ffe066;Tôm|lat|ff9f7a;Ô liu|qua|3d4a2a;Lá húng|la|2f9e44'),
    mon: [M('Pizza thập cẩm', 'dia', 'eec07a', 32, X('khuay', 'Cán bột'), C('Phết sốt', 'Sốt cà chua,Sốt kem'), C('Rải nhân', 'Phô mai,Xúc xích,Nấm,Ớt chuông,Dứa,Tôm', 3), X('canh', 'Nướng pizza'), X('cat', 'Cắt miếng')),
      M('Pizza tự trang trí', 'dia', 'eec07a', 26, X('khuay', 'Cán bột'), C('Phết sốt', 'Sốt cà chua,Sốt kem'), TT('Rải nhân', 'Phô mai,Xúc xích,Nấm,Ô liu,Lá húng'), X('canh', 'Nướng pizza')),
      M('Bánh mì nướng phô mai', 'kep', 'd99a5b', 18, C('Kẹp nhân', 'Phô mai,Xúc xích,Nấm', 2), X('canh', 'Nướng giòn'))] },
  quan: { ten: 'Quán phở, bánh mì', ta: 'Chan nước phở, kẹp bánh mì, thêm rau thơm.', phong: 'go', mau: '#a61e4d', goi: 'món',
    nl: N('Bánh phở|thanh|fff8e7;Nước phở|sot|d9a05b;Thịt bò|lat|a8503c;Viên bò|qua|8d5a44;Trứng|trung|ffd166;Hành lá|la|43a047;Rau thơm|la|2f9e44;Chanh|lat|c0e04a;Ớt|thanh|e03131;Chả lụa|lat|ffd8c2;Pa-tê|sot|8d5a44;Dưa leo|lat|8fd16a;Cà rốt|thanh|ff922b'),
    mon: [M('Phở bò', 'to', 'fff8e7', 30, C('Cho vào tô', 'Bánh phở,Thịt bò,Viên bò,Trứng', 2), R('Chan nước phở', 'Nước phở'), C('Thêm rau', 'Hành lá,Rau thơm,Chanh,Ớt', 2)),
      M('Bánh mì', 'kep', 'e0a458', 20, X('canh', 'Nướng bánh mì'), C('Phết', 'Pa-tê,Trứng'), C('Kẹp nhân', 'Chả lụa,Thịt bò,Dưa leo,Cà rốt,Rau thơm', 3)),
      M('Gỏi trộn', 'to', 'eef7d8', 18, X('cat', 'Thái rau'), C('Cho vào tô', 'Dưa leo,Cà rốt,Rau thơm,Ớt', 2), X('khuay', 'Trộn đều'))] },
  hoa: { ten: 'Tiệm hoa', ta: 'Chọn hoa, cắt cành, bó lại và thắt nơ.', phong: 'xanh', mau: '#9c36b5', goi: 'bó',
    nl: N('Hoa hồng|hoa|e63950;Hoa cúc|hoa|ffd43b;Hoa oải hương|hoa|9775fa;Hoa cẩm chướng|hoa|ff8fb1;Hoa xanh|hoa|4dabf7;Lá xanh|la|2f9e44;Nơ đỏ|no|e03131;Nơ tím|no|9c36b5;Nơ vàng|no|ffc300;Trái tim giấy|tim|ff7ac0;Kim tuyến|sao|ffe066'),
    mon: [M('Bó hoa nhỏ', 'bo', 'ffd6e3', 24, C('Chọn hoa', 'Hoa hồng,Hoa cúc,Hoa oải hương,Hoa xanh', 2), X('cat', 'Cắt cành'), C('Thắt nơ', 'Nơ đỏ,Nơ tím,Nơ vàng')),
      M('Bó hoa to', 'bo', 'd0bfff', 38, C('Chọn hoa', 'Hoa hồng,Hoa cúc,Hoa oải hương,Hoa cẩm chướng,Hoa xanh,Lá xanh', 4), X('cat', 'Cắt cành'), C('Thắt nơ', 'Nơ đỏ,Nơ tím,Nơ vàng'), TT('Trang trí', 'Trái tim giấy,Kim tuyến,Lá xanh'))] },
  thucung: { ten: 'Spa thú cưng', ta: 'Tắm, sấy, chải lông và thắt nơ cho thú cưng.', phong: 'bien', mau: '#0b7fab', goi: 'bé',
    nl: N('Dầu tắm dâu|binh|ff8fb1;Dầu tắm bạc hà|binh|8ce0c0;Dầu tắm cam|binh|ffa94d;Nơ hồng|no|f06595;Nơ xanh|no|339af0;Mũ tiệc|mu|ffc300;Mũ len|mu|e03131;Bông hoa|hoa|ffd43b;Trái tim|tim|ff6b9d;Ngôi sao|sao|ffe066'),
    mon: [M('Tắm cho mèo', 'meo', 'ffb36b', 26, C('Lấy dầu tắm', 'Dầu tắm dâu,Dầu tắm bạc hà,Dầu tắm cam'), X('khuay', 'Xoa bọt'), X('canh', 'Sấy lông'), C('Đeo đồ', 'Nơ hồng,Nơ xanh,Mũ tiệc,Mũ len')),
      M('Làm đẹp cho cún', 'cho', 'd9a066', 30, X('cat', 'Tỉa lông'), X('khuay', 'Chải lông'), C('Đeo đồ', 'Nơ hồng,Nơ xanh,Mũ tiệc,Mũ len'), TT('Dán hình', 'Bông hoa,Trái tim,Ngôi sao')),
      M('Chăm bé thỏ', 'tho', 'f3f0ff', 28, C('Lấy dầu tắm', 'Dầu tắm dâu,Dầu tắm bạc hà,Dầu tắm cam'), X('khuay', 'Xoa bọt'), C('Đeo đồ', 'Nơ hồng,Nơ xanh,Mũ len'))] },
};
export const KHACH_MAU = {
  thu: [['Mèo Mun', 'meo', '#5c5470', 'thuong', 'Meo! Cho mình một phần nhé!'], ['Gấu Bự', 'gau', '#b9814f', 'vui', 'Mình chờ được, cứ từ từ.'], ['Thỏ Bông', 'tho', '#f8d7e8', 'voi', 'Nhanh nhanh giúp mình với!'], ['Ếch Xanh', 'ech', '#69c36b', 'hao', 'Ngon là mình thưởng thêm!'], ['Cún Vàng', 'cho', '#f2b45c', 'thuong', 'Gâu! Thơm quá!']],
  nguoi: [['Bi', 'nguoi', '#4dabf7', 'thuong', 'Cho mình món này nhé!'], ['Na', 'nguoi', '#ff8fb1', 'hao', 'Trông thích ghê!'], ['Cô Mây', 'nguoi', '#9775fa', 'kho', 'Làm thật đẹp giúp cô nhé.'], ['Bác Tư', 'nguoi', '#ffa94d', 'vui', 'Bác không vội đâu.'], ['Tí', 'nguoi', '#69db7c', 'voi', 'Mình sắp vào học rồi!']],
  la: [['Rô-bốt Bíp', 'robot', '#74c0fc', 'voi', 'Bíp! Bíp! Một phần!'], ['Ma Trắng', 'ma', '#eef2ff', 'vui', 'Hù! Mình đùa thôi.'], ['Khủng long Gừ', 'long', '#8ce99a', 'hao', 'Gừ! Đói quá!'], ['Cú Đêm', 'cu', '#b08968', 'kho', 'Cú cú, làm đẹp nhé.'], ['Ếch Xanh', 'ech', '#69c36b', 'thuong', 'Ộp! Cho mình một phần!']],
};
export const KHACH_BO = { thu: 'Các bạn thú', nguoi: 'Bạn bè, hàng xóm', la: 'Rô-bốt, ma, khủng long' };
const DO_MAU = [['co', .5, 0, 1.1], ['bang', .19, .25, 1], ['ke', .82, .26, 1], ['cay', .07, .66, 1], ['hoa', .93, .66, .9]];
// ct: { loai, phong, khach, kho, dai }
export function dungNen(ct = {}) {
  const loai = co(MAU, ct.loai) ? ct.loai : 'banh', g = structuredClone(MAU[loai]), kho = so(ct.kho, 0, 2, 0);
  return sachTiem({ ten: ct.ten || g.ten + ' của mình', loai, phong: ct.phong || g.phong, mau: g.mau, nl: g.nl, mon: g.mon, khach: KHACH_MAU[co(KHACH_MAU, ct.khach) ? ct.khach : 'thu'].map(([ten, hinh, m, tinh, loi]) => ({ ten, hinh, mau: m, tinh, loi })), do: DO_MAU.map(([d, x, y, t]) => ({ d, x, y, t })), ngay: { so: so(ct.ngay, 0, 30, 5), khach: 3 + kho, cho: kho ? 2 : 1, kho }, nang: Object.keys(NANG).map(ma => ({ ma, gia: NANG[ma].gia })), luat: [{ khi: 'lien', n: 3, thi: 'phao' }] });
}
// tiệm trống khi bé chưa dựng nền: giữ loại đã chọn ở phần trắc nghiệm
export const moiTiem = loai => ({ ...sachTiem({ loai, ten: MAU[loai]?.ten ? MAU[loai].ten + ' của mình' : 'Tiệm mới', phong: MAU[loai]?.phong, mau: MAU[loai]?.mau }) });
