# Tổ Cú, phần nền

Trang tĩnh, không cần bước build. Mở bằng một máy chủ web bất kỳ (`npx http-server`), không mở thẳng file.

- `js/kho.js`: kho game. Kiểu game, rồi trò, rồi map. Thêm trò là thêm một mục. `xu()` đọc số liệu từ bản lưu của trò và chỉ chạy khi trò ở cùng địa chỉ web `mtung123.github.io`.
- `js/ho-so.js`: biệt danh, xu, túi đồ, map của từng người, lưu trên máy. Đổi sang máy chủ thì thay `docKho` và `ghiKho`.
- `js/map.js`: dạng dữ liệu của map, hàm `kiemMap` làm sạch map trước khi dùng, hàm `dungMap` dựng thành 3D. Xưởng và AI sau này chỉ cần sinh đúng dạng này. `luat` là chỗ dành cho luật chơi, hiện chưa chạy.
- `js/mang.js`, `js/nhom.js`: nối các máy cùng mã tổ qua trạm MQTT công cộng, tin khoá bằng AES-GCM.
- `js/sanh.js`, `js/app.js`: sảnh 3D và giao diện.
- `nv/`: nhân vật và đồ đeo, chép từ bản 3D của game đánh nhau, đã bỏ tên và khuôn mặt riêng của từng người. `nv/doi.js` là danh sách đồ và giá.
- `dau/`: bản mẫu của game đánh nhau cả nhà, chép từ bản 3D ở gốc kho và đã thay hết tên. `dau/ten.js` giữ tên người chơi tự đặt, `dau/nha.js` là bảng đặt tên. Bản lưu dùng khoá `tcdau-…`, phòng mạng tách riêng với bản gốc.
- `xuong/`: Xưởng tự tạo game. `do.js` là bộ đồ lắp và dạng dữ liệu (map `kieu: "dau"`, ải `kieu: "ai-dau"`, cất trong kho map của người chơi), `dung.js` dựng hình, `lenh.js` hiểu câu lệnh và gọi AI, `ve.js` là khung 3D để dựng tay. `dau/tuve.js` đưa map và ải đó vào trận đấu, kể cả đấu qua mạng. Trò khác muốn dùng map thì gọi `dayDu(m)` để lấy danh sách khối.
- `choi/`: khung chơi chung cho các kiểu game chạy nhảy (map `kieu: "choi"`, kiểu cụ thể ở `luat.the`). `tran.js` là luật và va chạm, không dính hình nên chạy thử được bằng Node; `canh.js` vẽ 3D; `phong.js` chơi chung qua mạng; `choi.js` là màn hình và nút bấm.
- `xuong/the.js`: danh sách kiểu game chạy trên `choi/`. Thêm kiểu mới là thêm một mục trong `THE` (tên, luật, nút chỉnh, câu Harry hỏi, hàm dựng nền), rồi thêm lá vào `CAY` trong `xuong/hoi.js`. Món mới thì thêm vào `xuong/mon.js` và chép sang `may-chu/src/do-lap.js` để AI biết.
- `choi/do-tay.js`: đồ cầm tay, búa xây, thú cưng, nhân vật giao việc (không dính hình, thử được bằng node). `choi/tieng.js`: nhạc nền và tiếng động tự tạo bằng Web Audio. Thêm đồ cầm tay mới là thêm món `cham: 'tay'` trong `mon.js` rồi thêm một nhánh ở `nhipTay`.
- `xuong/luat.js`: thẻ luật “Khi… thì…” (sự kiện `KHI`, điều kiện `NEU`, việc `THI`, bộ thẻ có sẵn của từng kiểu, hiểu câu tiếng Việt thành thẻ). Thẻ chỉ là dữ liệu chọn từ danh sách, không bao giờ chạy mã của người chơi hay của AI. `choi/tran.js` làm theo thẻ ở hàm `no` và `lam`; `xuong/bang-the.js` là bảng ghép thẻ bằng nút bấm. Thêm sự kiện hay việc mới thì sửa cả `luat.js`, `tran.js` và `may-chu/src/ai.js`.
- `tiem/`: kiểu “mở tiệm” (map `kieu: "tiem"`, dữ liệu ở `luat.tiem`). `du-lieu.js` là mọi danh sách chọn được (nguyên liệu, hình món, thao tác, khách, đồ trang trí, nâng cấp, thẻ luật), 7 tiệm mẫu và hàm làm sạch `sachTiem`; `ban.js` là luật bán hàng một ngày, không dính hình nên chạy thử được bằng Node; `ve.js` vẽ 2D; `choi.js` là màn chơi; `sua.js` là chỗ sửa trong Xưởng; `noi.js` hiểu câu tiếng Việt ngắn. Thêm mục vào danh sách thì sửa cả `du-lieu.js`, `ve.js` và `TIEM_E` trong `may-chu/src/ai.js`. Không liên quan tới mã của `tiem-banh/`.
- `xuong/mon.js` dùng chung cho võ đài, sân súng và `choi/`: sửa một món là cả ba đổi theo.
- `xuong/mon-ghep.js`, `xuong/kho-do.js`: món tự ghép. Nhiều món gom thành một, cất trong hồ sơ (`mon`), gửi bằng mã `TCM1.` hoặc link `#mon-…`, hoặc đưa vào kho chung của tổ trên máy chủ. Đặt vào map thì bung thành món thường có chung số nhóm `g`, nên trò chơi không cần biết món ghép.
- Chất liệu của khối xây (`cl`) vẽ bằng mã trong `xuong/dung.js`. Dây nối là nhãn `k` 1 tới 9, màu ở `NHAN` trong `mon.js`.

Trang công khai: chỉ dùng biệt danh, không ghi tên thật của ai vào mã, chú thích hay dữ liệu.

## Tài khoản trên mạng (`may-chu/`, `js/may-chu.js`)

Máy chủ là một Cloudflare Worker lưu trong D1. `js/may-chu.js` có hằng `MAY_CHU` là địa chỉ Worker; để trống thì Tổ Cú chỉ lưu trên máy. Dựng bằng `cd may-chu && npm i && npx wrangler deploy`, thử trên máy bằng `npx wrangler dev --var NHA_THEM:http://localhost:8123`.

- Mật khẩu được băm trên máy người chơi, máy chủ băm thêm lần nữa rồi mới lưu. Không giữ email hay tên thật.
- Hai máy cùng chơi một tài khoản thì gộp: cộng phần mỗi máy đã thay đổi, xem `gop()`.
- Bản lưu riêng bên trong từng trò vẫn nằm ở từng máy.
- AI trong Xưởng (`may-chu/src/ai.js`): khoá nằm ở secret `ANTHROPIC_API_KEY` của Worker, không bao giờ ở trong mã. Người được dùng ghi ở biến `AI_NGUOI`. Đưa bản mới lên qua API thì gửi kèm `keep_bindings: ["secret_text", "plain_text"]` để khỏi mất khoá.
- Muốn thử AI mà không cần trình duyệt: đặt lịch cron cho Worker một lúc, kết quả nằm ở bảng `thu` trong D1, xong thì bỏ lịch.

## Tiến trình trong từng trò (`js/tien-trinh.js`, `may-chu/src/tien-trinh.js`)

- Trò vẫn lưu vào localStorage như cũ, không phải sửa trò. Thêm trò mới thì khai các khoá lưu của nó trong `GOI`, thiếu thì trò đó không đi theo người chơi và hai bé chung máy sẽ lẫn nhau.
- Mỗi người chơi trên máy có một ngăn. Trước khi mở trò, ngăn của người đang chơi được bày ra đúng các khoá trò đọc.
- Có tài khoản thì ngăn được chép lên mạng theo số bản. Hai máy lệch nhau thì hỏi người chơi, bản không chọn được cất và lấy lại được ở Tài khoản.

## Nhắn tin trong tổ (`js/nhan.js`, `may-chu/src/nhan.js`, `may-chu/src/loc.js`)

- Có mã tổ chưa đủ để nhắn: tài khoản phải được người quản lý cho vào một lần. Người quản lý ghi ở biến `QUAN_LY` của Worker (biệt danh, cách nhau bằng dấu phẩy); để trống thì không ai nhắn được. Người đổi tổ chỉ thấy tin từ lúc vào.
- Tin nhắn không gọi AI. Chỗ bị che không được lưu. Tin tự xoá sau 30 ngày (`HAN`), dọn mỗi khi có người mở khung chat hoặc gửi tin; tin quá hạn không bao giờ được trả về.
- Sửa bộ lọc ở `loc.js`: từ có dấu để ở `CO_DAU`, từ không dấu dễ trùng với từ hiền thì để theo cụm ở `KHONG_DAU`.
- `ta.c` trong `js/nhom.js` chỉ nhắc máy bạn hỏi lại máy chủ, không chứa nội dung tin.
- Game của tổ (`js/game-to.js`, `may-chu/src/kho-to.js`): đưa game lên, thả tim, khen bằng câu có sẵn. Cùng kho này giữ món tự ghép (`loai: 'do'`), có trường `cho` để tặng riêng một bạn. Ai chưa được cho vào nhắn tin thì không đọc được kho.
