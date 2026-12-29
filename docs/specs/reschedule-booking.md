# Đổi giờ một buổi họp

Bản đặt phòng buổi 11 tại `f3f00a4` đã cho hủy một buổi hoặc các tuần còn lại. Dùng bản đó làm mốc 0.1 cho bài này vì repo gốc chưa có tag 0.1. Nam cần dời giờ mà vẫn giữ thẻ lịch, mã lịch và các buổi khác.

## Tiêu chí nghiệm thu

Dùng giờ Việt Nam, ví dụ dưới đây chạy trước tháng 3/2099. Trừ khi ghi khác, chọn **Lịch của tôi → Đổi giờ**, điền giờ rồi bấm **Lưu giờ**.

| Mã | Thao tác cụ thể | Kết quả nhìn thấy |
|---|---|---|
| AC1 | Đặt Giao ban tại Phòng Sen 09:00–10:00 ngày 02/03/2099, lặp 2 tuần. Đổi riêng ngày 02 sang 10:00–11:00. | Sau tải lại, buổi 02 vẫn Đã đặt và Lặp hằng tuần, giờ mới là 10:00–11:00. Buổi 09 vẫn 09:00–10:00. |
| AC2 | Lọc Phòng Sen ngày 02 sau AC1 rồi đặt một cuộc họp mới lúc 09:00–10:00. | Trước khi đặt, giờ cũ đã trống. Đặt lại được, trong khi 10:00–11:00 vẫn bận. |
| AC3 | Đang có Phỏng vấn nội bộ tại Phòng Sen 11:00–12:00 ngày 02. Dời Giao ban tới 10:30–11:30. | Báo phòng đã có người đặt. Sau tải lại, cả hai thẻ giữ giờ cũ. Liền kề như AC1 thì được. |
| AC4 | Với Họp nhóm tuần ngày 14/12/2026 đã qua, thử đổi sang 16:00–17:00. | Báo lịch đã bắt đầu hoặc đã qua. Thẻ vẫn 09:00–10:00. |
| AC5 | Mở đổi giờ Rà soát thiết kế 13:00–14:00 ngày 02 ở thẻ trình duyệt A. Hủy lịch này ở thẻ B rồi lưu 15:00–16:00 ở A. | Báo lịch đã hủy. Tải lại thấy Đã hủy, giờ ban đầu và không còn nút Đổi giờ. |
| AC6 | Nhập 15:00–15:00 cho Giao ban ngày 02 rồi lưu. Sau đó sửa thành 16:00–17:00 nhưng chọn Quay lại. | Báo giờ kết thúc phải sau giờ bắt đầu. Quay lại đóng hộp, giờ trên thẻ không đổi. |
| AC7 | Sau khi hủy ở AC5, đổi Giao ban ngày 02 sang 13:00–14:00 rồi chỉnh tiếp thành 13:30–14:30. | Cả hai lần thành công. Lịch hủy và chính thẻ đang sửa không chặn giờ mới. |

## Giới hạn

Chỉ đổi hai mốc giờ trên cùng ngày của một lịch thuộc Nam. Không đổi phòng, ngày, tiêu đề, người đặt, trạng thái, số người hoặc mã chuỗi. Cả giờ bắt đầu cũ và mới đều phải sau phút hiện tại. Hai khoảng chạm đầu mút không trùng. Khi bị từ chối, không ghi vào cơ sở dữ liệu.
