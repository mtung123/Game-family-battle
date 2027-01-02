// Kịch bản hỏi của Harry, toàn dữ liệu. Hỏi và ghép đơn đều chạy trên máy, không tốn lượt AI.
//
// CAY: trắc nghiệm lọc dần ra kiểu game. Mỗi lựa chọn là một trong ba dạng:
//   { ten, tiep: { hoi, chon } }        hỏi tiếp
//   { ten, loai, che }                  kiểu đã chơi được: loai là khoá trong GIAI, che là luật chơi của map bắn súng
//   { ten, sap: 1, gan: { ten, loai, che } }   kiểu sắp có, kèm kiểu gần nhất để làm thử. Khi chơi được thì đổi sang dạng thứ hai.
const DUA = { ten: 'Chạy đua về đích', loai: 'sung', che: 'dua' }, TRON = { ten: 'Trốn tìm', loai: 'sung', che: 'tron' }, AI = { ten: 'Đánh qua nhiều chặng, có trùm', loai: 'ai' }, VO = { ten: 'Đấu võ', loai: 'map' };
export const CAY = { hoi: 'Trong game của bạn, người chơi làm gì nhiều nhất?', chon: [
  { ten: 'Đánh nhau', tiep: { hoi: 'Đánh nhau kiểu gì nào?', chon: [VO, { ten: 'Bắn súng theo đội', loai: 'sung', che: '' }, { ten: 'Bắn súng đoạt cờ', loai: 'sung', che: 'co' }] } },
  { ten: 'Vượt thử thách', tiep: { hoi: 'Thử thách kiểu gì nào?', chon: [AI, { ten: 'Nhảy qua chướng ngại', sap: 1, gan: DUA }, { ten: 'Chống từng đợt quái', sap: 1, gan: AI }] } },
  { ten: 'Chạy đua', tiep: { hoi: 'Đua bằng gì nào?', chon: [DUA, { ten: 'Đua xe', sap: 1, gan: DUA }] } },
  { ten: 'Trốn và đuổi', tiep: { hoi: 'Trốn đuổi kiểu gì nào?', chon: [TRON, { ten: 'Đuổi bắt', sap: 1, gan: TRON }, { ten: 'Chạy trong mê cung', sap: 1, gan: TRON }] } },
  { ten: 'Xây và buôn bán', tiep: { hoi: 'Bạn muốn xây gì nào?', chon: [{ ten: 'Cửa hàng', sap: 1, gan: VO }, { ten: 'Nông trại', sap: 1, gan: VO }, { ten: 'Thành phố', sap: 1, gan: VO }] } },
  { ten: 'Khám phá, giải đố', tiep: { hoi: 'Khám phá kiểu gì nào?', chon: [{ ten: 'Phiêu lưu, làm nhiệm vụ', sap: 1, gan: AI }, { ten: 'Nuôi thú', sap: 1, gan: AI }, { ten: 'Đố vui', sap: 1, gan: AI }] } },
] };

// KIEU_LA: tên và lời tả từng kiểu đã chơi được, để nói rõ trước khi làm. Khoá là loai, hoặc loai-che.
export const KIEU_LA = {
  map: { ten: 'Đấu võ', ta: 'Hai võ sĩ đánh nhau trên võ đài của bạn.' },
  ai: { ten: 'Vượt ải', ta: 'Một võ sĩ đánh lần lượt từng đối thủ qua nhiều chặng, cuối cùng gặp trùm.' },
  sung: { ten: 'Bắn súng theo đội', ta: 'Hai đội cầm súng bắn nhau trên sân của bạn.' },
  'sung-co': { ten: 'Bắn súng đoạt cờ', ta: 'Hai đội cầm súng, lấy cờ bên kia mang về sân mình.' },
  'sung-tron': { ten: 'Trốn tìm', ta: 'Chơi trên sân của game bắn súng nhưng không cầm súng: người trốn, người đi tìm.' },
  'sung-dua': { ten: 'Chạy đua về đích', ta: 'Chơi trên sân của game bắn súng nhưng không cầm súng: ai chạy tới đích trước thì thắng.' },
};
export const kieuLa = (loai, che) => KIEU_LA[che ? loai + '-' + che : loai] || KIEU_LA[loai];

// GIAI: các công đoạn làm một game. Mỗi công đoạn hỏi 1 tới 3 câu, gom thành đơn, bấm Làm tốn 1 lượt AI.
//   Công đoạn đầu luôn là 'nen' và phải cho ra game chơi được ngay. id phải có lời dặn tương ứng trong PHAN ở may-chu/src/ai.js.
//   hoi: [{ hoi, goi: các câu trả lời bấm sẵn, dau: chữ đứng trước câu trả lời trong đơn }]
//   Chỉ sửa đúng phần đó:
//     map dựng bằng món: sua = các món (mã hoặc nhóm món) được sửa, xoá; themCung: 1 thì thêm mới cũng chỉ trong nhóm đó
//     ải: truong = các ô của mỗi chặng được đổi
const ODAU = goi => ({ hoi: 'Chuyện xảy ra ở đâu?', goi, dau: 'Ở' }), THEM = { hoi: 'Bạn muốn thêm hay đổi gì nữa? Cứ gõ thoải mái nhé!', goi: ['Trang trí cho vui mắt hơn', 'Một con tàu thật to', 'Một cầu vồng'], dau: 'Chi tiết' };
export const GIAI = {
  map: [
    { id: 'nen', ten: 'Nền', hoi: [{ hoi: 'Trận đấu này kể chuyện gì nào?', goi: ['Tranh nhau kho kẹo', 'Giải đấu của cả làng', 'Bảo vệ lâu đài cổ', 'Lạc vào hành tinh lạ'], dau: 'Chuyện' }, ODAU(['Rừng tuyết', 'Bãi biển', 'Xứ kẹo', 'Vũ trụ', 'Đất lửa'])] },
    { id: 'canh', ten: 'Cảnh vật', sua: ['cay', 'canh', 'khoi'], themCung: 1, hoi: [{ hoi: 'Quanh sàn đấu có thêm những gì?', goi: ['Một ngôi làng nhỏ', 'Một lâu đài to và cột đèn', 'Thật nhiều cây và đá'], dau: 'Cảnh vật' }, { hoi: 'Nhìn thưa thoáng hay đông vui?', goi: ['Thưa thoáng', 'Đông vui, đầy màu sắc'], dau: 'Trông' }] },
    { id: 'san', ten: 'Sàn đấu', sua: ['san'], themCung: 1, hoi: [{ hoi: 'Trên sàn đấu có gì để nhảy, để né?', goi: ['2 bục và 1 lò xo', '1 bục cao và 2 bẫy gai', 'Để trống cho dễ đấu'], dau: 'Sàn đấu' }] },
    { id: 'chitiet', ten: 'Chi tiết', hoi: [THEM] },
  ],
  sung: [
    { id: 'nen', ten: 'Nền', hoi: [{ hoi: 'Sân này kể chuyện gì nào?', goi: ['Chiếm pháo đài ở giữa', 'Giành kho báu', 'Giải cứu rô-bốt bạn'], dau: 'Chuyện' }, ODAU(['Sa mạc', 'Xứ tuyết', 'Đêm sao', 'Vũ trụ', 'Đất lửa'])] },
    { id: 'nap', ten: 'Chỗ nấp', sua: ['tuong', 'baocat', 'cont', 'cay', 'canh'], hoi: [{ hoi: 'Chỗ nấp thì có những gì?', goi: ['Nhiều tường chắn và ụ chắn', 'Thùng hàng xếp thành lối đi', 'Cây và tảng đá'], dau: 'Chỗ nấp' }, { hoi: 'Nhiều hay ít chỗ nấp?', goi: ['Thật nhiều, dễ trốn', 'Vừa phải', 'Ít thôi, gay cấn'], dau: 'Số lượng' }] },
    { id: 'diahinh', ten: 'Địa hình', sua: ['thang', 'choi', 'san', 'doc'], hoi: [{ hoi: 'Địa hình thế nào?', goi: ['Có bậc thang lên chỗ cao', 'Có lò xo và chòi cao', 'Một cây cầu bắc ngang'], dau: 'Địa hình' }] },
    { id: 'chitiet', ten: 'Chi tiết', hoi: [THEM] },
  ],
  ai: [
    { id: 'nen', ten: 'Nền', hoi: [{ hoi: 'Ải này kể chuyện gì, mình đi để làm gì?', goi: ['Đi giải cứu kho kẹo', 'Đi tìm kho báu', 'Thắng giải đấu của làng', 'Cứu bạn bị lạc'], dau: 'Chuyện' }, { hoi: 'Mình đi qua mấy chặng, ở những đâu?', goi: ['3 chặng ở bãi biển và núi lửa', '5 chặng ở rừng tre, hồ sen, sa mạc', '6 chặng lên tận vũ trụ'], dau: 'Đi qua' }] },
    { id: 'nhanvat', ten: 'Nhân vật', truong: ['doi', 'trum', 'muc', 'loi'], hoi: [{ hoi: 'Ai chặn đường mình?', goi: ['Toàn người vui tính', 'Toàn cao thủ', 'Mỗi chặng một kiểu khác nhau'], dau: 'Đối thủ' }, { hoi: 'Trùm cuối thế nào, vì sao lại đánh mình?', goi: ['Một trùm khổng lồ rất tham ăn', 'Hai trùm thích trêu chọc', 'Một trùm kiêu, muốn giữ cúp'], dau: 'Trùm cuối' }, { hoi: 'Khó cỡ nào?', goi: ['Dễ thôi', 'Khó dần lên', 'Siêu khó'], dau: 'Độ khó' }] },
    { id: 'loi', ten: 'Lời thoại', truong: ['loi'], hoi: [{ hoi: 'Mọi người nói chuyện kiểu gì?', goi: ['Hài hước', 'Bí ẩn', 'Nói có vần như thơ'], dau: 'Lời thoại' }] },
  ],
};
