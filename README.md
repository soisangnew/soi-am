# Soi Âm

Xem dạng sóng và tìm khoảng lặng trong bản thu ngay trên thiết bị. [Tải tệp HTML ngoại tuyến](https://github.com/soisangnew/soi-am/releases/latest/download/Soi-Am.html) hoặc mở `index.html` cùng các tệp nguồn.

Chọn **Dữ liệu mẫu** để xem cách công cụ hoạt động, hoặc mở tệp âm thanh được trình duyệt hỗ trợ. Chọn ngưỡng lặng và thời lượng tối thiểu. Bấm một dòng để tua đến mốc cần nghe, rồi nhấn phát. Tải CSV để nhận thời điểm bắt đầu, kết thúc và thời lượng tính bằng giây.

## Cách đo

- Mức đỉnh và RMS tính theo dBFS trên dữ liệu do trình duyệt giải mã. Trình duyệt có thể đổi tần số lấy mẫu.
- Một khoảng được coi là lặng nếu năng lượng trung bình trên từng kênh đều không vượt ngưỡng trong các cửa sổ 20 ms liên tiếp. Hai kênh ngược pha không triệt tiêu nhau khi đo.
- Mẫu có trị tuyệt đối từ 1 trở lên được đếm để cảnh báo. Chỉ số này chưa đủ để kết luận bản thu bị méo. Công cụ không đo LUFS hay true peak.
- Tối đa 40 MiB và 20 phút. Việc giải mã cần bộ nhớ tùy độ dài và số kênh. Không tải file lên máy chủ.

## Phát triển

Dùng Node.js 20 trở lên. Chạy `node --test` và `node build.js` để đóng gói thành `dist/Soi-Am.html`. GitHub Actions kiểm thử mỗi thay đổi ở nhánh main, chỉ tạo bản phát hành khi phiên bản chưa được công bố.

Hãy dùng tín hiệu tổng hợp để tái hiện lỗi và tránh đưa bản thu riêng tư vào issue. Giấy phép MIT.
