// Kho game: Kiểu game, rồi trò, rồi map. Thêm trò mới là thêm một mục ở đây.
// xu(ls): các con số chỉ tăng khi chơi, đọc từ bản lưu của chính trò đó; nhân với hệ số ra xu Tổ Cú.
//   Chỉ đọc được khi trò chạy cùng địa chỉ web với Tổ Cú (mtung123.github.io).
export const MAY = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
export const CUNG_NHA = location.hostname === 'mtung123.github.io' || MAY;
const GOC = (CUNG_NHA ? location.origin : 'https://mtung123.github.io') + '/Game-family-battle/';
const doc = k => { try { return JSON.parse(localStorage.getItem(k) || 'null') || {}; } catch { return {}; } };
const n = v => Number.isFinite(v) && v > 0 ? v : 0;
const ghi = (k, v) => { try { localStorage.setItem(k, v); } catch { /* máy không cho lưu */ } };
// đặt biệt danh vào trò, trừ khi người chơi đã tự đặt tên khác trong đó
function datTen(khoa, ten) {
  try { const cu = localStorage.getItem(khoa), ta = localStorage.getItem('tocu-ten'); if (!cu || cu === ta) ghi(khoa, ten); ghi('tocu-ten', ten); } catch { /* bỏ qua */ }
}

export const KIEU = [
  { id: 'ban-sung', ten: 'Bắn súng', mau: '#2f6fe0', tro: [{
    id: 'ban-sung', ten: 'Chiến Trường Súng', url: GOC + 'ban-sung/', moi: c => '#phong-' + c, online: 'Trong game, bấm Chơi online rồi Tạo phòng.',
    ta: 'Bắn súng bọt, tập với rô-bốt hoặc đấu cả nhóm.',
    map: [['Phòng Trắng', '#6fa8ff'], ['Bến Cảng', '#3f9bd8'], ['Đồi Cỏ', '#6dbb5a'], ['Sân Kẹo', '#f48fb1']].map(([ten, mau], i) => ({ id: 'm' + i, ten, mau })),
    chuanBi(map, ten) { const i = this.map.findIndex(m => m.id === map); if (i >= 0) ghi('sanDauSungBot2', JSON.stringify({ ...doc('sanDauSungBot2'), m: i })); datTen('sanDauSungTen', ten); },
    xu: () => { const o = doc('sanDauSungChiSo'); return [[n(o.w), 30], [n(o.p) + n(o.b), 2]]; },
  }] },
  { id: 'danh-nhau', ten: 'Đánh nhau', mau: '#d92b34', tro: [{
    // Bản mẫu nằm trong thư mục dau/, tên nhân vật do người chơi tự đặt (dau/ten.js).
    id: 'danh-nhau', ten: 'Đại chiến cả nhà', url: GOC + 'to-cu/dau/', moi: c => '#phong-' + c, online: 'Trong game, bấm Qua mạng rồi tạo phòng.',
    ta: 'Võ đài tung chiêu và vượt ải. Bấm Đặt tên cả nhà trong game để đổi tên mọi nhân vật.',
    map: [], xu: () => [[n(doc('tcdau-save').earned), .25]], chuanBi() {},
  }] },
  { id: 'lam-banh', ten: 'Làm bánh', mau: '#e0457b', tro: [{
    id: 'tiem-banh', ten: 'Tiệm bánh bốn mùa', url: GOC + 'tiem-banh/', moi: c => '#phong=' + c, online: 'Trong game, bấm Cuộc thi rồi Tạo phòng mới.',
    ta: 'Làm bánh, trang trí, giao bánh và nâng cấp tiệm.',
    map: [], xu: () => { const o = doc('banhgung'); return [[n(o.coins), .25], [n(o.wins), 30], [Math.max(0, n(o.day) - 1), 10]]; }, chuanBi() {},
  }] },
  { id: 'thu-thach', ten: 'Thử thách', mau: '#e8590c', tro: [{
    // Các kiểu chạy trên khung chung trong choi/ (vượt chướng ngại, chạy đua, đuổi bắt, trốn tìm, mê cung, sinh tồn).
    id: 'choi', ten: 'Công viên thử thách', url: GOC + 'to-cu/choi/', moi: c => '#phong-' + c, online: 'Trong game, chọn một kiểu rồi bấm Chơi với bạn.',
    ta: 'Vượt chướng ngại, chạy đua, đuổi bắt, trốn tìm, mê cung và sinh tồn. Mỗi lần chơi một map mới.',
    map: [['vuot', 'Vượt chướng ngại', '#e8590c'], ['dua', 'Chạy đua', '#0b7fab'], ['duoi', 'Đuổi bắt', '#c2255c'], ['tron', 'Trốn tìm', '#5f3dc4'], ['mecung', 'Mê cung', '#2b8a3e'], ['song', 'Sinh tồn', '#9c36b5']].map(([id, ten, mau]) => ({ id, ten, mau })),
    chuanBi(map) { try { if (map) sessionStorage.setItem('tocu-choi-mau', map); } catch { /* bỏ qua */ } }, xu: () => { const o = doc('tocu-choi'); return [[n(o.sao), 1], [n(o.thang), 15]]; },
  }] },
  { id: 'mo-tiem', ten: 'Mở tiệm', mau: '#a61e4d', tro: [{
    // Tiệm tự làm trong Xưởng và vài tiệm mẫu, chạy ở tiem/. Khác với Tiệm bánh bốn mùa ở trên.
    id: 'tiem', ten: 'Phố tiệm nhỏ', url: GOC + 'to-cu/tiem/', moi: () => '', online: 'Mỗi người mở một tiệm, xem ai bán được nhiều hơn.',
    ta: 'Trà sữa, kem, pizza, tiệm hoa, spa thú cưng… Làm món theo phiếu, đón khách từng ngày và nâng cấp tiệm.',
    map: [['banh', 'Tiệm bánh', '#c2255c'], ['trasua', 'Tiệm trà sữa', '#8a4b1f'], ['kem', 'Tiệm kem', '#0b8a6a'], ['pizza', 'Tiệm pizza', '#e8590c'], ['quan', 'Quán phở, bánh mì', '#a61e4d'], ['hoa', 'Tiệm hoa', '#9c36b5'], ['thucung', 'Spa thú cưng', '#0b7fab']].map(([id, ten, mau]) => ({ id, ten, mau })),
    chuanBi(map) { try { if (map) sessionStorage.setItem('tocu-tiem-mau', map); } catch { /* bỏ qua */ } }, xu: () => { const o = doc('tocu-tiem'); return [[n(o.sao), 1], [n(o.ngay), 12]]; },
  }] },
];
// Xưởng: nơi người chơi tự tạo game. Game tự tạo nằm trong h.map, có kieu 'dau' (map đấu), 'sung' (map bắn súng), 'choi' (chạy ở choi/, kiểu cụ thể ở luat.the), 'tiem' (tiệm, chạy ở tiem/, dữ liệu ở luat.tiem) hoặc 'ai-dau' (ải).
export const XUONG = GOC + 'to-cu/xuong/';
export const moGame = m => m.kieu === 'dau' || m.kieu === 'sung' || m.kieu === 'choi' || m.kieu === 'tiem' ? '#map-' + m.id : m.kieu === 'ai-dau' ? '#ai-' + m.id : '';
export const troCua = m => m.kieu === 'choi' || m.kieu === 'tiem' ? m.kieu : m.kieu === 'sung' ? 'ban-sung' : 'danh-nhau'; // trò chạy game tự tạo này
export const TRO = Object.fromEntries(KIEU.flatMap(k => k.tro.map(t => [t.id, { ...t, kieu: k }])));
// link trò kín: chỉ nhận đúng nhà mtung123.github.io, lưu trên máy này
export function linkKin(v) {
  if (v !== undefined) { let u; try { u = new URL(String(v).trim()); } catch { return ''; } if (u.protocol !== 'https:' && !MAY || u.hostname !== 'mtung123.github.io' && !MAY) return ''; u.hash = ''; u.search = ''; ghi('tocu-kin', u.href); return u.href; }
  try { const u = new URL(localStorage.getItem('tocu-kin') || ''); return u.hostname === 'mtung123.github.io' || MAY ? u.href : ''; } catch { return ''; }
}
export const diaChi = t => { const u = t.kin ? linkKin() : t.url; return u && CUNG_NHA && t.kin ? new URL(new URL(u).pathname, location.origin).href : u; };
