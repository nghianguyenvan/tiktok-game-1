# Đặc tả VOLT ASCENSION · Độc Cô Cầu Bại

## 1. Phạm vi

Game đối kháng 2.5D tự động dành cho TikTok LIVE. Hai chiến binh giao đấu trên khung dọc 9:16. Khán giả ghi danh và tương tác qua bình luận, tim và quà. Người thắng giữ đài cho đến khi thua. Người phát sóng điều khiển phòng và có thể ẩn bảng điều khiển khi đưa cảnh game vào OBS. Chế độ đấu tập cho phép xem chiêu và trang phục ngay trong game.

Ba phiên bản gần nhất là KINETIC, DOMINION và ASCENSION. KINETIC đưa vào sprite toàn thân theo từng khung. DOMINION xây vòng giữ đài. ASCENSION mở rộng lên tám chiến binh, bốn cõi và giọng đọc tiếng Việt.

## 2. Khán giả, chiến binh và người phát

| Vai trò | Tương tác |
|---|---|
| Khán giả | Xem diễn biến, ghi danh, chọn mục tiêu quà và gửi tim |
| Chiến binh | Chọn hệ khi ghi danh, chọn Công/Thủ/Tụ khi có mặt trên đài |
| Người phát | Chọn giọng, đổi tốc độ thử, tạo người mẫu, xem nhật ký và kỷ lục, bật khung OBS |
| Người thử game | Chọn hai nhân vật và cõi, chơi thủ công hoặc xem trình diễn combo |

## 3. Vòng đời phòng

1. **Chờ**. JOIN tạo mục trong hàng FIFO theo ID. OUT rút khỏi hàng. Khi chưa có vua cần hai người. Khi có vua chỉ cần một người thách đấu. Người đang chờ hoặc đang đấu được chống ghi danh trùng.
2. **Gọi cặp và lên đài**. Sảnh hiển thị cặp được gọi và đếm ngược 12 giây. READY báo đã có mặt. Nếu người được gọi OUT, sảnh ghép lại theo FIFO. Hai nhân vật xuất hiện, tên và hướng dẫn hiển thị, giọng đọc thông báo. Đếm ngược ba giây, có thể chọn chiến thuật trước khi khai trận.
3. **Giao đấu**. Hai AI chọn chiêu theo khoảng cách, hồi chiêu, MP và chiến thuật. Trận LIVE có tối đa 90 giây và mỗi bên khởi đầu 180.000 HP. Hạ gục hoặc so HP khi hết giờ để chọn người thắng. Nếu HP bằng nhau, game chọn ngẫu nhiên người thắng.
4. **Kết quả**. Người thắng nhận chuỗi, ở lại và hồi đầy khi mở lượt mới. Người thua có thể JOIN lại. Sau 7 giây vinh danh phòng gọi cặp kế tiếp hoặc quay về chờ.
5. **Tiến trình**. Chuỗi thắng tăng tầng lôi đài đến tầng 4. Sau mỗi sáu trận đổi cõi theo thứ tự Vũ Thành, Nguyệt Cung, Hư Không, Nhật Thực, rồi lặp. Bảng top 8 ưu tiên chuỗi tốt nhất rồi tổng số thắng. Phòng có lưu phiên phía trình duyệt, ván đang dở sẽ chạy lại khi khôi phục.

## 4. Hợp đồng tương tác LIVE

| Đầu vào | Xử lý hiện tại |
|---|---|
| JOIN hoặc !JOIN | Ghi danh hệ ngẫu nhiên |
| JOIN 1 đến JOIN 8 | Ghi danh hệ Hỏa, Băng, Lôi, Phong, Ảnh, Quang, Tinh hoặc Vũ |
| OUT | Rời hàng nếu còn chờ |
| 1 / 2 / 3 | Công, Thủ, Tụ. Lệnh mới nhất áp dụng tại mốc 15 giây kế. Sau giây 75 giữ chiến thuật hiện tại |
| TRÁI / PHẢI | Chọn bên nhận quà trong trận hiện tại. Có hỗ trợ cách gõ không dấu |
| Quà | Mặc định tác động lên chính người tặng nếu đang đấu, hoặc bên phải nếu là khán giả. Tổng sức công thêm tối đa 15%, lợi ích tăng thêm giảm dần. Nếu chênh lệch vượt 4 điểm %, bên yếu nhận giảm sát thương bằng 75% phần vượt, trần 8% |
| Tim | Chỉ tính khi giao đấu. Mỗi 100 tim cộng 5 MP cho cả hai bên, tối đa 100 MP |

Cầu nối chuyển sự kiện TikTok sang SSE tại /events. Dữ liệu chuẩn gồm type, userId, name, eventId và trường comment hoặc count. Trình duyệt lọc trùng theo type cùng eventId khi ID có mặt. Luồng quà combo chờ sự kiện kết thúc chuỗi. Quà và tim được xử lý trong game, vị trí chờ vẫn theo FIFO. Chế độ --test gửi dữ liệu mẫu và chạy không cần TikTok.

## 5. Chiến binh, mỹ thuật và âm thanh

Bảng đủ 96 chiêu nằm trong [README](../README.md). Mỗi hệ có 12 chiêu cho AI, gồm một tuyệt kỹ cần 60 MP. Đấu tập thủ công dùng năm phím kỹ năng. Dùng A/D để di chuyển, S để đỡ, J/K/L/I để ra bốn đòn, U để tung tuyệt kỹ trong đấu tập. Dữ liệu chiêu xác định sát thương, tầm, chi phí MP, hồi chiêu, thời điểm trúng và trạng thái.

| Cõi | Trang phục |
|---|---|
| Vũ Thành | Đồ đường phố |
| Nguyệt Cung | Đạo bào |
| Hư Không | Giáp công nghệ |
| Nhật Thực | Lễ giáp |

Tham chiếu tạo hình ở [concept A](reference/concept-a.png) và quy mô hiệu ứng ở [concept B](reference/concept-b.png). Cảnh thực tế của sáu tuyệt kỹ ở bản ASCENSION trước khi mở rộng bộ chiêu có trong [video game](reference/gameplay.mp4). Sprite là bộ phận đồ họa được game vẽ và điều khiển theo trạng thái chiến đấu. Hiệu ứng chiêu và âm thanh được kết xuất theo nhịp ra đòn. Các phục trang mới có ba tư thế mỗi cõi. Lôi và Băng ở Vũ Thành dùng chuỗi khung KINETIC chi tiết hơn.

Đồng hồ trận và đối thủ dừng khi vào cảnh tuyệt kỹ. Cảnh có đồng hồ trình diễn riêng và chỉ tính sát thương một lần. Thanh HP và MP bám theo đầu chiến binh. Có lời dẫn khi xướng tên mỗi chiêu, cảm ơn quà, vào phòng, ghi danh, lên đài, khai chiến, hướng dẫn, đổi cõi và vinh danh. Ba kiểu giọng là rõ, trầm và điện tử. 27 clip cố định đã đóng gói. HTML độc lập phụ thuộc giọng máy để đọc tên động. Cầu nối dùng Piper tiếng Việt và hiệu ứng Voicebox khi cấu hình mô hình.

## 6. Kiến trúc và chỉ dẫn sửa

| Tệp | Trách nhiệm |
|---|---|
| game.js | Mô phỏng trận, va chạm, AI, camera, Three.js và Canvas 2D |
| arsenal.js | Tám hệ, 96 đòn, atlas, hiệu ứng và giọng dẫn |
| audio.js | Phối âm theo sự kiện lấy đà, ra đòn và va chạm |
| replay.js | Ghi trạng thái trận, đánh dấu pha, dựng lại và xuất/nhập JSON |
| live.js | Phòng, hàng chờ, chiến thuật, quà/tim, bảng điểm, lưu phiên, HUD |
| index.html | UI tiếng Việt, điều khiển phòng, bộ chọn chiến binh và khung OBS |
| bridge.mjs | Cầu nối Node cho TikTok, SSE, phục vụ game và chuyển lời dẫn sang Python |
| announcer.py và effects.py | Tổng hợp Piper, lọc âm Voicebox |
| build.py | Ghép bundle.js và tạo HTML độc lập cùng ZIP |
| review.py | Bài thử Chromium cho chiêu và vòng đời phòng |

Chạy python3 build.py trong thư mục repo. HTML và ZIP được tạo ở thư mục cha. Để dùng cầu nối, cài Node.js 22.12+ rồi chạy npm ci --ignore-scripts và node bridge.mjs --test. Mở http://127.0.0.1:8787/?live=1. Xem README để bật chế độ của kênh thật và giọng động. Các cấu hình có thể cần là EULER_API_KEY và VOLT_PIPER_MODEL. Khóa, mô hình ONNX và dữ liệu phát trực tiếp được quản lý riêng tại máy chạy.

## 7. Mức hoàn thành và tiêu chí review kế tiếp

- Đã chạy mô phỏng 96 chiêu, tám tuyệt kỹ và 32 ván với 52 ID qua bốn cõi. Đã tạo thử clip tên tiếng Việt qua cầu nối dùng Voicebox. Đây là kết quả môi trường cục bộ.
- Chưa xác nhận phiên TikTok thật, độ trễ nối lại, quà combo thực, hiệu năng OBS hay tỉ lệ thắng khi quà dồn một bên. Cần dùng phiên phát được chủ kênh cho phép để kiểm chứng.
- Nâng thêm khung chuyển động độc lập cho từng bộ đồ, ưu tiên lấy đà, chạy, xoay, tiếp đất, nhận đòn và hồi thế. Khi duyệt, xem từng chiêu ở 1× và tốc độ chậm, bảo đảm nhìn rõ người ra đòn, điểm trúng và phản lực.
- Khi bàn giao bản nâng cấp, cập nhật đặc tả nếu luật đổi, cung cấp bản HTML tạo từ nguồn mới nhất và nói rõ các luồng đã kiểm chứng.

Chi tiết sảnh, định dạng replay và tiêu chí duyệt có trong [đặc tả sảnh và replay](LIVE-FLOW-REPLAY.md).
