# Sảnh LIVE, vinh danh và phát lại trận

## Rà soát bằng bộ skill game LIVE

| Skill | Vấn đề ghi nhận | Việc đã làm |
|---|---|---|
| live-director | Người xem mới thiếu một hành trình rõ từ xem đến thi đấu | Tách sảnh ghi danh, gọi cặp, lên đài, đấu và vinh danh thành các pha có tín hiệu riêng |
| live-events | Tên ghi danh chỉ thoáng qua, không biết tên đã giữ lượt hay chưa | Danh sách FIFO có số thứ tự. Cặp được gọi có đồng hồ và trạng thái READY. OUT lập tức ghép lại. Tách danh sách khán giả đã tương tác khỏi hàng đấu |
| live-art | Chữ trận đấu và chữ hàng chờ dễ tranh nhau trong khung dọc | Sảnh có cặp đấu, số giây và danh sách ngay trên cảnh. Màn vinh danh có bảng ba người dẫn đầu và người tiếp sức |
| live-motion và live-vfx | Khó nhìn lại chính xác khung lấy đà và va chạm để sửa | Phát lại có tua, dừng, 0,25× và chọn đúng từng pha. Các dấu âm tái hiện theo bản ghi |
| live-review | So sánh hai phiên bản khó tái lập vì AI chọn đòn và góc nhìn thay đổi | Bài chuẩn AI dùng cặp và seed cố định. Có tải/lưu JSON, góc máy cố định và tùy chọn âm. Có thể mở bản ghi trước và sau trên cùng nền |

## Trình tự sảnh

- JOIN 1–8 chọn nhân vật và ghi danh theo thứ tự. JOIN không số nhận hệ ngẫu nhiên. Một ID chỉ có một lượt hợp lệ trong hàng. OUT rút khỏi lượt đang chờ hoặc hủy suất trước khi lên đài.
- Khi có đủ người, sảnh chốt hai ID đúng FIFO và gọi cặp. Với vua giữ đài chỉ cần một người thách đấu. READY trong 12 giây gọi cặp giúp khán giả biết ai đã có mặt. Hết giờ cặp vẫn lên sân để độ trễ bình luận không chặn trận.
- Nếu một người được gọi OUT, sảnh chọn đủ cặp mới và bắt đầu lại đồng hồ. Nếu thiếu người, trạng thái về chờ. Đợt lên sân 3 giây mở cửa cho lệnh chiến thuật trước khai trận.
- Trong trận, đối thủ chờ đầu tiên được hiển thị. Đối thủ gặp người thắng, tên nhà vua mới chỉ chốt khi công bố kết quả. Màn kết quả vinh danh trong 7 giây rồi gọi lượt sau.
- Bảng đánh theo chuỗi thắng tốt nhất rồi tổng thắng. Bảng tiếp sức đếm số lượng quà thực tế game đã áp dụng, không quy đổi mệnh giá. Quà và READY không đổi vị trí FIFO. Danh hiệu và điểm lưu theo phiên trình duyệt.
- Mục Khán giả đã tương tác hiển thị các tài khoản có sự kiện nhận được. Cầu nối nhận sự kiện vào phòng khi nguồn cấp có gửi. Đây không phải số người đang xem đồng thời hay toàn bộ người xem thụ động.

## Quy trình dùng replay để duyệt

1. Chọn **Pha mẫu** và phát từng pha trúng giáp, phản đòn hoặc tuyệt kỹ. Dừng, tua và thử camera cố định với cùng một bản ghi. Bật/tắt âm chiêu và giọng xướng theo tiêu chí muốn quan sát.
2. Dùng **Chạy AI mẫu** để bắt đầu trận Thiên Vũ với Băng Lam tại Vũ Thành, seed 245. Sau khi trận kết thúc, chọn **Trận vừa xong** rồi chọn pha và lần xuất hiện, hoặc phát cả trận.
3. Lưu JSON trước lúc chỉnh AI. Sau khi sửa, chạy lại bài chuẩn rồi nạp JSON cũ để đối chiếu. Snapshot lưu tư thế, vị trí, thời gian, trạng thái và dấu âm. Bộ kết xuất và mixer hiện hành dựng lại bản ghi. Nếu đổi trực tiếp mã camera hoặc mẫu âm, lưu thêm video/âm của build cũ để giữ đúng hình và tiếng phiên bản đó.
4. Ở trang LIVE có thể lưu bản ghi. Mở lại ở bản HTML thử để phát, tránh dừng luồng chiến đấu đang nhận tín hiệu. Bản ghi gần nhất nằm trong RAM đến khi tải lại trang. Có thể tải JSON để lưu lâu hơn.
5. Các bước mô phỏng dùng 60 tick/giây, snapshot tối đa khoảng 30 lần/giây. Tua không phát lại tiếng của đoạn bị bỏ qua. Trận không nhận sát thương hoặc thay đổi hàng chờ do phát lại.

## Trạng thái và ưu tiên kế tiếp

- Đã xác nhận ba pha mẫu có đúng mốc lấy đà, ra đòn và kết quả. Cảnh tuyệt kỹ giữ nguyên đồng hồ trận trong snapshot. Đã thử JOIN trùng, READY, OUT giữa lượt gọi, nhận diện khán giả, tính quà, vinh danh và kiểm tra tệp replay.
- Nâng cấp ưu tiên tiếp theo là bảng theo ngày và phiên LIVE có lưu bền phía máy chủ, nối lại sự kiện, và lịch vòng đấu khi OBS mất kết nối. Hiện dữ liệu phiên giữ ở trình duyệt.
- Khi thử trên TikTok thật, đo tỷ lệ JOIN vào trận, thời gian chờ trung vị, tỷ lệ OUT và tỷ lệ sự kiện nhận trễ. Dùng số đo để chỉnh 12 giây gọi cặp dựa trên thực tế. Kiểm bố cục OBS 9:16 dưới lớp giao diện TikTok và thử cảnh lượng bình luận/quà tăng đột ngột.
- Đo hiệu năng và lưu vết va chạm trên máy phát trước khi tăng số lớp hiệu ứng. Chưa đo FPS qua OBS và chưa xác nhận dữ liệu LIVE thật của bản này.
