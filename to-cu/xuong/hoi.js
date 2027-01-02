// Bộ câu hỏi lên kịch bản của Harry, mỗi kiểu game một bộ. Hỏi và ghép đơn đều chạy trên máy, không tốn lượt AI.
// Thêm kiểu game mới: thêm một mục vào đây, khoá là kiểu game. Câu hỏi cuối "muốn thêm gì nữa" tự có ở mọi kiểu.
//   hoi  câu Harry hỏi        goi  các câu trả lời bấm sẵn, người chơi vẫn gõ được câu của mình
//   dau  chữ đứng trước câu trả lời trong đơn        che  (bắn súng) câu trả lời nào thì bật luật chơi nào
export const HOI = {
  map: [
    { hoi: 'Trận đấu này kể chuyện gì nào?', goi: ['Tranh nhau kho kẹo', 'Giải đấu của cả làng', 'Bảo vệ lâu đài cổ', 'Lạc vào hành tinh lạ'], dau: 'Chuyện' },
    { hoi: 'Chuyện xảy ra ở đâu?', goi: ['Rừng tuyết', 'Bãi biển', 'Xứ kẹo', 'Vũ trụ', 'Đất lửa'], dau: 'Ở' },
    { hoi: 'Quanh đó có những gì?', goi: ['Một lâu đài to và cột đèn', 'Nhà, cây và hàng rào', 'Thật nhiều cây và đá'], dau: 'Có' },
    { hoi: 'Sàn đấu dễ hay khó, có gì để nhảy không?', goi: ['2 bục và 1 lò xo', '1 bục cao và 2 bẫy gai', 'Để trống cho dễ đấu'], dau: 'Sàn đấu' },
  ],
  sung: [
    { hoi: 'Mình chơi theo luật nào?', goi: ['Bắn theo đội', 'Đoạt cờ', 'Trốn tìm', 'Đua về đích'], dau: 'Luật chơi', che: { 'Bắn theo đội': '', 'Đoạt cờ': 'co', 'Trốn tìm': 'tron', 'Đua về đích': 'dua' } },
    { hoi: 'Hai đội tranh nhau chuyện gì?', goi: ['Chiếm pháo đài ở giữa', 'Giành kho báu', 'Giải cứu rô-bốt bạn'], dau: 'Chuyện' },
    { hoi: 'Chuyện xảy ra ở đâu?', goi: ['Sa mạc', 'Xứ tuyết', 'Đêm sao', 'Vũ trụ', 'Đất lửa'], dau: 'Ở' },
    { hoi: 'Chỗ nấp thì có những gì?', goi: ['Nhiều tường chắn và ụ chắn', 'Thùng hàng xếp thành lối đi', 'Cây và tảng đá'], dau: 'Chỗ nấp' },
    { hoi: 'Địa hình dễ hay khó?', goi: ['Bằng phẳng, dễ chạy', 'Có bậc thang lên chỗ cao', 'Có lò xo và chòi cao'], dau: 'Địa hình' },
  ],
  ai: [
    { hoi: 'Ải này kể chuyện gì, mình đi để làm gì?', goi: ['Đi giải cứu kho kẹo', 'Đi tìm kho báu', 'Thắng giải đấu của làng', 'Cứu bạn bị lạc'], dau: 'Chuyện' },
    { hoi: 'Mình đi qua những đâu?', goi: ['Bãi biển rồi núi lửa', 'Rừng tre, hồ sen, sa mạc', 'Lên tận vũ trụ'], dau: 'Đi qua' },
    { hoi: 'Có mấy chặng?', goi: ['3 chặng', '5 chặng', '8 chặng'], dau: 'Số chặng' },
    { hoi: 'Trùm cuối thế nào, vì sao lại đánh mình?', goi: ['Một trùm khổng lồ rất tham ăn', 'Hai trùm thích trêu chọc', 'Một trùm kiêu, muốn giữ cúp'], dau: 'Trùm cuối' },
    { hoi: 'Khó cỡ nào?', goi: ['Dễ thôi', 'Khó dần lên', 'Siêu khó'], dau: 'Độ khó' },
  ],
};
for (const k in HOI) HOI[k].push({ hoi: 'Bạn muốn thêm gì nữa không? Cứ gõ thoải mái nhé!', goi: [], dau: 'Thêm', cuoi: 1 });
