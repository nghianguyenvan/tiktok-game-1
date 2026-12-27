# Prompt bàn giao VOLT ASCENSION

Hãy tiếp quản **VOLT ASCENSION · Độc Cô Cầu Bại**, game 2.5D tương tác cho TikTok LIVE. Giải nén Ascension.zip, đọc tài liệu này và README, rồi phát triển trực tiếp trên bản hiện có. Trả lời bằng tiếng Việt và cho tôi bản chơi được sau mỗi đợt nâng cấp.

## Mục tiêu và yêu cầu

- Trận 1vs1 tự động, người thắng giữ đài, cạnh tranh bằng chuỗi thắng. Khán giả mới vào giữa trận có thể hiểu và tham gia ngay. Dùng bình luận đơn giản và thiết kế cho phiên LIVE kéo dài nhiều giờ.
- Đồ họa 2.5D anime võ hiệp pha siêu năng lực. Concept A là tham chiếu cho tạo hình nhân vật. Concept B là tham chiếu cho độ hoành tráng của tuyệt kỹ. Lôi đài rộng, nhân vật hiển thị vừa phải, cảnh không bị che khi cả hai tung chiêu. HUD và hướng dẫn dễ xem ở khung OBS dọc 9:16.
- Mỗi hệ là một nhân vật có vũ khí, bộ kỹ năng và tuyệt kỹ riêng. Khi qua cõi mới, nhân vật mặc bộ đồ khác theo chủ đề cõi. Chuyển động dùng sprite toàn thân theo từng khung hình khi có atlas, có lấy đà, chuyển trọng tâm, ra đòn, điểm chạm và hồi thế. Dựng hiệu ứng ngay trong trận, đồng bộ với sát thương và âm thanh. Không dùng ảnh toàn màn hình hay video chèn lúc tung chiêu.
- Có giọng dẫn tiếng Việt chọn trong game, gọi tên khi ghi danh và khi lên đài, đọc hướng dẫn cho người mới và thông báo theo các pha. Repo giọng được yêu cầu là https://github.com/jamiepine/voicebox.

## Luật và điều khiển

- JOIN xếp hàng theo thứ tự đến, JOIN 1–8 chọn hệ, OUT rời hàng. Chống JOIN trùng theo ID. Sân có đúng hai người. Người thắng ở lại với hệ đã chọn, người thua có thể JOIN lại. Khi thiếu người, phòng chờ. Trận hiện dùng 180.000 HP và tối đa 90 giây.
- Người đang đấu bình luận 1 Công, 2 Thủ, 3 Tụ. Lệnh áp dụng ở nhịp 15 giây kế tiếp để giảm ảnh hưởng độ trễ LIVE. AI tự chọn kỹ năng dựa trên chiến thuật, khoảng cách, MP và hồi chiêu.
- TRÁI hoặc PHẢI chọn bên nhận hỗ trợ trước khi tặng quà. Quà tăng công trực tiếp với lợi ích giảm dần, trần 15%. Bên ít hỗ trợ được giảm sát thương tối đa 8%. Mỗi 100 tim cộng 5 MP cho cả hai. Có vinh danh người hỗ trợ và bảng chuỗi thắng. Quà không đổi thứ tự hàng chờ.
- Chuỗi thắng tăng tầng hiệu ứng. Sau mỗi sáu trận đổi cõi theo vòng Vũ Thành → Nguyệt Cung → Hư Không → Nhật Thực. Trang phục lần lượt là đồ đường phố, đạo bào, giáp công nghệ và lễ giáp.
- Đấu tập dùng A/D di chuyển, S đỡ, J/K/L/I cho bốn đòn và U cho tuyệt kỹ, tốn 60 MP. Cho chọn hai chiến binh, chọn cõi và thử combo. Có +50 người, chạy 5× và đổi cõi để xem vòng đời phòng. OBS ẩn bảng điều khiển.

## Tám chiến binh đã triển khai

| JOIN | Chiến binh · Hệ | J | K | L | I | U |
|---|---|---|---|---|---|---|
| 1 | Xích Linh · Hỏa | Hỏa thương | Liệt diệm | Hỏa đạn | Dung nham | Chu Tước Phần Thiên |
| 2 | Băng Lam · Băng | Hàn nguyệt | Băng trụ | Băng tiễn | Kính băng | Băng Phượng Niết Bàn |
| 3 | Thiên Vũ · Lôi | Điện nhận | Lôi thăng | Sét xích | Lôi tốc | Thiên Long Giáng Thế |
| 4 | Thanh Vũ · Phong | Song phiến | Phong xoáy | Phi phong | Bộ pháp vô ảnh | Thiên Lốc Xé Trời |
| 5 | Dạ Hành · Ảnh | Ảnh trảo | Hắc nguyệt | Ảnh bộ | Xiềng ảnh | Hắc Thực Vạn Ảnh |
| 6 | Bạch Dương · Quang | Quang kiếm | Thánh thuẫn | Quang tiễn | Quang ấn | Thiên Kiếm Phán Quyết |

Tử Vi là pháp sư Tinh, dùng trượng đồng hồ sao. Lam Ưng là xạ thủ Vũ, dùng cung. Cả hai có 12 kỹ năng và bốn trang phục. Xem bảng toàn bộ trong README. Tám vai trò gồm các biến thể đấu sĩ, kiếm sĩ, song phiến, sát thủ, hộ vệ, pháp sư và xạ thủ.

Cảnh tuyệt kỹ dừng đồng hồ chiến đấu và đối thủ, dùng đồng hồ riêng cho niệm và thi triển. Có 96 clip xướng tên chiêu. HP và MP nằm trên nhân vật. Quà tới giữa cảnh được áp dụng sau cảnh và hiện tên người tặng trong dải cảm ơn. Giọng đọc tên động dùng cầu nối Piper hoặc giọng Việt có sẵn của trình duyệt.

## Bản nâng cấp lôi đài và AI

Camera đã lùi ra để thấy mặt sàn và hai nhân vật khi áp sát. Lôi đài có mặt sàn riêng trong cảnh và đổi chất liệu màu theo từng cõi. AI dùng 12 chiêu mỗi hệ, ưu tiên theo khoảng cách, trạng thái trận, chiến thuật và MP. Bảy chiêu mới mỗi hệ nằm trong bảng bổ sung của README. Mục Xem AI đấu cho phép quan sát một trận đầy đủ với bộ chiêu mở rộng.

## Mã nguồn và tiến độ hiện tại

- ASCENSION là bản mới nhất. DOMINION là bản trước với phòng giữ đài. KINETIC là bản đã duyệt tạm hướng chuyển động sprite toàn thân, dùng làm nguồn hoạt ảnh cho Lôi và Băng. Nếu có thêm gói Concept.zip thì dùng để đối chiếu bản A và B.
- game.js chạy trận, va chạm, AI, camera, Three.js và Canvas 2D. arsenal.js định nghĩa tám hệ, 96 chiêu, hiệu ứng và âm thanh từng đòn. live.js quản lý phòng, JOIN, hướng dẫn, bảng kỷ lục và đổi cõi. index.html là giao diện tiếng Việt. bundle.js là tệp sinh tự động. Chạy python3 build.py để tạo lại bundle, HTML độc lập và ZIP sau khi sửa nguồn.
- Tám atlas hero0.webp đến hero7.webp chứa bốn bộ trang phục mỗi người. Các bộ mới dùng ba tư thế toàn thân mỗi cõi và chuyển động thời gian thực. Băng và Lôi ở Vũ Thành dùng atlas KINETIC chi tiết hơn. Số khung chuyển tiếp của các bộ còn lại cần nâng thêm.
- Thư mục voice chứa 27 clip có sẵn theo ba kiểu rõ, trầm và điện tử. Chúng được tạo bằng Piper VAIS1000 và xử lý bằng Voicebox. HTML độc lập dùng giọng hệ thống cho câu có tên động. Cầu nối hỗ trợ Piper và Voicebox qua announcer.py và effects.py cho tên động. Muốn bật, cài piper-tts, pedalboard, numpy, ffmpeg, rồi đặt VOLT_PIPER_MODEL trỏ tới ONNX tiếng Việt VAIS1000 có tệp JSON đi kèm. Model là phụ thuộc riêng, không nằm trong ZIP.
- bridge.mjs dùng tiktok-live-connector. Với Node.js 22.12+, chạy npm ci --ignore-scripts rồi node bridge.mjs --test cho sự kiện mẫu. Mở http://127.0.0.1:8787/?live=1. Kết nối thật dùng node bridge.mjs @tenkenh và có thể cần EULER_API_KEY của chính chủ. Luồng thử cục bộ và clip đọc tên tiếng Việt qua cầu nối đã được thử. Chưa kiểm chứng phiên LIVE thật.
- review.py dùng Chromium và Playwright để thử kỹ năng trực tiếp và bộ mô phỏng giữ đài. Đã chạy bài thử 96 kỹ năng, tám tuyệt kỹ và 32 trận với 52 ID qua bốn cõi. Kết quả này không đo FPS thực hay độ trễ TikTok.

## Việc tiếp theo khi tiếp quản

1. Mở HTML để xem bản hiện tại. Xem đủ tám tuyệt kỹ và bốn bộ đồ mỗi người trong đấu tập. Kiểm các pha chờ, bay vào đài, ra đòn và vinh danh, rồi dùng +50 người để xem vòng giữ đài.
2. Theo phản hồi của tôi, thêm khung chuyển động riêng cho từng đòn và trang phục. Ưu tiên dáng chạy, né, đỡ, bị trúng, ngã và hồi thế. Căn chân theo mặt sàn, vệt vũ khí theo tay, vùng trúng theo VFX và âm thanh theo thời điểm va chạm.
3. Rà phần giọng gọi đúng tên và chỉ dẫn theo pha. Khi có kênh LIVE để thử, đo độ trễ, kiểm quà gộp, trùng sự kiện, mất kết nối, chạy OBS và cân bằng trường hợp chỉ một bên nhận nhiều quà. Ghi rõ giới hạn và những gì đã chạy thực tế.
4. Mỗi bản gửi duyệt cần có HTML tự chạy và ZIP mã nguồn. Nếu có video, dùng cảnh ghi trực tiếp trong game. Cập nhật tài liệu bàn giao mỗi khi thay đổi quan trọng.

## Sảnh và replay đã bổ sung

Đọc docs/LIVE-FLOW-REPLAY.md. Sảnh có 12 giây gọi cặp, READY, OUT ghép lại và ba giây lên đài. Sau trận có bảy giây vinh danh, bảng top chuỗi thắng và bảng tiếp sức. replay.js lưu snapshot 30 Hz cùng cue, highlight và seed. Có ba pha mẫu cố định, bài chuẩn AI sử dụng seed 245, phát chậm, camera cố định và lưu/nạp JSON. Kiểm thử kết nối TikTok thật và OBS vẫn là việc tiếp theo.
