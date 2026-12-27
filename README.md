# VOLT Ascension · Độc Cô Cầu Bại

Mở **Ascension.html** trong Chrome hoặc Edge có WebGL. Phần **Đấu tập · Chọn chiến binh và cõi** cho phép chọn hai nhân vật rồi xem cả bốn bộ trang phục. Bấm **Thử combo** để hai bên tự diễn chiêu hoặc **Vào đấu tập** để điều khiển bên trái. Nút **1×** chuyển sang tốc độ chậm.

## Sáu chiến binh

| JOIN | Chiến binh | J | K | L | I | U |
|---|---|---|---|---|---|---|
| 1 | Xích Linh · Hỏa | Hỏa thương | Liệt diệm | Hỏa đạn | Dung nham | Chu Tước Phần Thiên |
| 2 | Băng Lam · Băng | Hàn nguyệt | Băng trụ | Băng tiễn | Kính băng | Băng Phượng Niết Bàn |
| 3 | Thiên Vũ · Lôi | Điện nhận | Lôi thăng | Sét xích | Lôi tốc | Thiên Long Giáng Thế |
| 4 | Thanh Vũ · Phong | Song phiến | Phong xoáy | Phi phong | Bộ pháp vô ảnh | Thiên Lốc Xé Trời |
| 5 | Dạ Hành · Ảnh | Ảnh trảo | Hắc nguyệt | Ảnh bộ | Xiềng ảnh | Hắc Thực Vạn Ảnh |
| 6 | Bạch Dương · Quang | Quang kiếm | Thánh thuẫn | Quang tiễn | Quang ấn | Thiên Kiếm Phán Quyết |

Dùng **A/D** để đổi vị trí và **S** để đỡ. U tốn 60 MP. Chiêu sử dụng tầm đánh, hồi chiêu, năng lượng và trạng thái riêng. Hiệu ứng thiêu đốt, trói chân, hất tung, hút MP, né, khiên và hồi máu được xử lý trong trận. Bốn cõi lần lượt dùng trang phục đường phố, đạo bào, giáp công nghệ và lễ giáp. Tất cả được kết xuất trong game. Băng và Lôi ở Vũ Thành có atlas hoạt ảnh chi tiết từ KINETIC. Các bộ mới dùng ba tư thế gốc kết hợp chuyển động thời gian thực.

## Phòng LIVE

- JOIN để xếp hàng, OUT để rời hàng. Hai người đầu tự vào trận, người thắng giữ đài. Trận 180.000 HP, giới hạn 90 giây. Một cõi đổi sau sáu trận.
- Chiến binh bình luận **1 Công**, **2 Thủ**, **3 Tụ**. Game áp dụng ở nhịp 15 giây kế tiếp. Khán giả bình luận **trái/phải** để chọn mục tiêu quà. Quà tăng công tối đa 15%, bên ít hỗ trợ nhận giảm sát thương tối đa 8%. 100 tim cộng 5 MP hai bên.
- **+50 người** dùng để thử vòng đời phòng. **OBS** ẩn bảng điều khiển. Nhấp đúp lôi đài để thoát OBS.
- **Nghe thử** phát giọng đã chọn. Ba kiểu xử lý gồm rõ, trầm và điện tử. Tệp hướng dẫn được tổng hợp bằng Piper tiếng Việt VAIS1000 và xử lý bằng Voicebox của jamiepine. Mẫu động chứa tên vẫn dựa vào giọng tiếng Việt có trên trình duyệt khi mở HTML độc lập. Cầu nối có thể dùng Piper và Voicebox cho văn bản động, tránh phụ thuộc giọng hệ điều hành.

## Cầu nối và giọng động

Cài Node.js 22.12+, chạy `npm ci --ignore-scripts` trong thư mục Ascension, sau đó chạy `node bridge.mjs --test` cho sự kiện thử hoặc `node bridge.mjs @tenkenh` cho một phiên phát của bạn. Mở http://127.0.0.1:8787/?live=1. Cầu nối địa phương dùng tiktok-live-connector và dịch vụ ký có thể yêu cầu EULER_API_KEY. Cần kiểm thử kênh thật trước khi vận hành.

Để bật giọng động Voicebox trong cầu nối, cài Python với piper-tts, pedalboard, numpy và ffmpeg. Đặt `VOLT_PIPER_MODEL` thành đường dẫn tệp ONNX tiếng Việt có JSON đi kèm, rồi khởi động lại cầu nối. Mô hình đã có trong workspace tại Apex/voicebox. Gói tải về gồm các clip đã kết xuất, script và mô-đun hiệu ứng tại phiên bản dùng trong dự án. Xem giấy phép trong VOICEBOX-LICENSE và vais1000-MODEL_CARD.

## Build

Chạy `python3 build.py` để tạo HTML đóng gói, bundle.js và ZIP. Các tài nguyên do người dùng đã duyệt từ KINETIC và DOMINION được dùng lại cùng atlas và âm thanh mới.

## Tài liệu tiếp quản

- [Đặc tả sản phẩm và kiến trúc](docs/PROJECT-SPEC.md)
- [Prompt để đưa vào tài khoản AI mới](PROMPT-BAN-GIAO.md)
- [Hướng dẫn cho agent làm việc trong repo](AGENTS.md)
