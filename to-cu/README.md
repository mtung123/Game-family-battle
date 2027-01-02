# Tổ Cú, phần nền

Trang tĩnh, không cần bước build. Mở bằng một máy chủ web bất kỳ (`npx http-server`), không mở thẳng file.

- `js/kho.js`: kho game. Kiểu game, rồi trò, rồi map. Thêm trò là thêm một mục. `xu()` đọc số liệu từ bản lưu của trò và chỉ chạy khi trò ở cùng địa chỉ web `mtung123.github.io`.
- `js/ho-so.js`: biệt danh, xu, túi đồ, map của từng người, lưu trên máy. Đổi sang máy chủ thì thay `docKho` và `ghiKho`.
- `js/map.js`: dạng dữ liệu của map, hàm `kiemMap` làm sạch map trước khi dùng, hàm `dungMap` dựng thành 3D. Xưởng và AI sau này chỉ cần sinh đúng dạng này. `luat` là chỗ dành cho luật chơi, hiện chưa chạy.
- `js/mang.js`, `js/nhom.js`: nối các máy cùng mã tổ qua trạm MQTT công cộng, tin khoá bằng AES-GCM.
- `js/sanh.js`, `js/app.js`: sảnh 3D và giao diện.
- `nv/`: nhân vật và đồ đeo, chép từ bản 3D của game đánh nhau, đã bỏ tên và khuôn mặt riêng của từng người. `nv/doi.js` là danh sách đồ và giá.
- `dau/`: bản mẫu của game đánh nhau cả nhà, chép từ bản 3D ở gốc kho và đã thay hết tên. `dau/ten.js` giữ tên người chơi tự đặt, `dau/nha.js` là bảng đặt tên. Bản lưu dùng khoá `tcdau-…`, phòng mạng tách riêng với bản gốc.

Trang công khai: chỉ dùng biệt danh, không ghi tên thật của ai vào mã, chú thích hay dữ liệu.
