# Âm thanh chiến đấu · VOLT ASCENSION

## Mục tiêu nghe

Khán giả phải phân biệt được đòn trúng, đỡ, phản và hụt ngay cả khi khung LIVE nhỏ. Đòn thường cần ngắn, gọn và rõ. Phép có màu âm theo hệ. Tuyệt kỹ có khoảng lấy đà và xung lực ở điểm chạm. Giọng xướng tên giữ vị trí rõ trong bản phối.

## Gắn âm vào mô phỏng

| Sự kiện | Khi kích hoạt | Lớp chính |
|---|---|---|
| Lấy đà | Hành động bắt đầu | Vung nhẹ hoặc âm tích lực |
| Ra đòn | Trước dấu chạm theo thời gian mô phỏng | Kiếm xé gió, cung nhả dây, đường phép |
| Trúng | Va chạm đã xác nhận | Lực trầm, vật liệu giáp, âm hệ và dư âm theo mức lực |
| Đỡ / Khiên phép | Đã xác nhận đỡ hoặc kích hoạt khiên phép | Giáp và vành khiên hoặc xung lực phép |
| Phản đòn | Cửa sổ phản đòn thành công | Tiếng kim loại sắc với gõ trầm ngắn |
| Né / Hụt | Kết quả va chạm | Tiếng lướt và bước chân hoặc tiếng vung tắt nhanh |
| Tụ lực / Tự cường hóa | Hiệu lực kỹ năng được áp dụng | Âm cộng hưởng theo hệ |
| Vào sân / quà / giữ đài | Thông báo tương ứng | Hiệu ứng ngắn riêng cho mỗi tình huống |

Các dấu âm chạy theo đồng hồ mô phỏng hoặc đồng hồ trình diễn tuyệt kỹ. Nếu bị ngắt trước dấu ra đòn, lớp ra đòn không được phát. Kết quả va chạm chỉ phát một lần và không thêm tiếng trúng cho đòn hụt. Các biến thể âm dùng bộ đếm riêng, giữ nguyên bộ ngẫu nhiên của AI.

## Nguồn âm và cấu trúc

- **Sound** cung cấp các mẫu cắt cho kiếm, giáp, khiên, dây cung, mũi tên, phiến, lửa, băng, điện, gió, phép sáng và quà. Các mẫu dùng trong game là bản mono được cắt điểm vào, làm mượt đuôi và cân mức. Nguồn nào không đủ rõ được bỏ khỏi thư viện mẫu.
- **Web Audio** tạo các lớp gốc cho lực va chạm, dao động kim loại, khí động, nhịp phép, bước chân và các tín hiệu phòng. Mỗi cue chọn lớp theo chất liệu vũ khí, hệ, kiểu kỹ năng và kết quả. Tên kỹ năng tham gia chọn cao độ để các đòn cùng vật liệu không hoàn toàn giống nhau. Đây là hệ phối theo sự kiện dùng chung thư viện, mỗi chiêu không cần một tệp thu riêng.
- **Bản phối** giới hạn 18 lớp phát đồng thời, ưu tiên âm chạm và phản đòn hơn bước chân. Panning nhẹ bám theo vị trí. Âm hiệu ứng hạ khi có giọng dẫn hoặc khi trình diễn tuyệt kỹ. Compressor chung kiểm soát đỉnh. Tệp tên chiêu Piper và Voicebox vẫn dùng giọng đã chọn từ bản trước. Giọng hệ điều hành tùy môi trường trình duyệt.
- **Mã** nằm ở audio.js. game.js phát sự kiện. build.py đóng gói sfx/*.mp3 vào HTML và ZIP. bridge.mjs phục vụ cùng thư viện hiệu ứng khi chạy LIVE cục bộ. Bản đã có các lớp thiết kế sẵn khi thiếu một mẫu nạp từ tệp.

## Cách duyệt

Mở HTML và mở **Nghe thử âm chiến đấu**. Chọn chiến binh, kỹ năng và kết quả để so sánh trực tiếp. Duyệt nhiều nhất trên loa điện thoại trước, sau đó nghe tai nghe và OBS. Tiêu chí gồm nhận ra vũ khí, phân biệt kết quả, nghe rõ lời xướng khi có chiêu lớn và tránh dồn âm.

## Đề xuất cho đợt kế tiếp

1. Dùng log trạng thái và đoạn phát lại cố định cho các mốc ra đòn, đỡ, phản, trúng và ngắt chiêu. Đây là cách đối chiếu nhiều bản chỉnh với cùng một trận.
2. Đo khung hình, thời gian mix và mức âm trên thiết bị LIVE thật. Chỉnh nhịp thoại, ưu tiên event và chất lượng từng tầng FX dựa trên kết quả.
3. Nếu duyệt chất âm hiện tại, đầu tư thêm bộ âm vật liệu riêng cho sáu nhóm vũ khí và đuôi không gian khác nhau theo từng lôi đài. Giữ độ rõ của cue trước khi tăng độ hoành tráng.
