# Kế hoạch theo TDD: ghi số người dự và không vượt sức chứa

## Quy tắc

1. Khi hoàn tất tính năng, mỗi lịch mới phải có số người dự là số nguyên từ 1.
2. Số người dự không vượt sức chứa của phòng.
3. Lịch cũ chưa biết số người giữ `NULL`, vẫn xem và hủy được theo quy tắc hiện có. Lịch đã bắt đầu hoặc đã qua vẫn bị từ chối hủy.

## Task

| Task | Nội dung | File chính |
|---|---|---|
| 1 | **Đã kiểm** · Tạo hoặc bổ sung cột `attendees INTEGER` nếu còn thiếu, giữ lịch cũ và số đã ghi khi mở lại | server/db.js, tests/attendees-migration.test.js |
| 2 | Kiểm số nguyên từ 1 tới sức chứa, không ép chuỗi thành số | src/attendees.js |
| 3 | POST đặt đơn lấy sức chứa từ bảng rooms, kiểm và lưu số người. GET lịch trả cả `attendees`, kể cả `null` ở lịch cũ | server/index.js, tests/support/app-server.js |
| 4 | Kiểm trước khi ghi chuỗi, lưu cùng số cho từng tuần được đặt, kể cả khi bỏ qua tuần trùng | server/index.js |
| 5 | Ô “Số người” theo phòng đang chọn. Gửi kiểu số cả khi đặt lại các tuần còn trống | src/BookingForm.jsx |
| 6 | Hiện số trên từng thẻ “Lịch của tôi”. Nếu giá trị là `null`, ẩn dòng số người. Giữ thao tác hủy | src/MyBookingsView.jsx |

## Bốn điểm dừng

Với từng task kiểm được bằng test, chạy test đỏ đúng nguyên nhân, commit riêng test rồi mới viết mã cho xanh. Tại mỗi mốc, so báo cáo với phạm vi, đọc diff, chạy lại test và thử luồng liên quan, ghi quyết định trước khi giao lô kế tiếp. [Bảng ca kiểm cụ thể](../../answers.md#việc-kiểm-tại-từng-điểm-dừng-của-b).

| Lô | Điều kiện qua mốc | Trạng thái |
|---|---|---|
| 1 · T1 | DB mới và DB cũ đều có đúng một cột `attendees`, kể cả sau khi khởi động lại. Xem và hủy lịch cũ chưa bắt đầu, không mất dữ liệu | Đạt ở `69d1809`, [11/11 test](../../evidence/05-recheck.txt) |
| 2 · T2–3 | Kiểm riêng hàm rồi API đơn. 1 và 6 hợp lệ ở phòng 6 chỗ, 7 bị từ chối nhưng hợp lệ ở phòng 10 chỗ. Đọc lại đúng số, không ghi khi lỗi | Chưa giao |
| 3 · T4 | Kiểm đủ 3 tuần, trùng tuần giữa, bỏ qua tuần trùng và vượt sức chứa. Không ghi dở chuỗi | Chưa giao |
| 4 · T5–6 | Từ form đến thẻ sau tải lại, số khớp API cho lịch đơn và lặp. Lịch cũ vẫn xem và hủy được. Test và build xanh | Chưa giao |

## Điều chỉnh sau khi kiểm lô 1

- Giữ mốc sau T1. [Thử bỏ ALTER TABLE](../../evidence/04-omit-alter.txt) cho thấy DB mới vẫn qua nhưng DB cũ thiếu cột. Vì vậy phải thử cả tệp được tạo từ commit gốc.
- GET hiện liệt kê từng cột và chưa trả `attendees`. Bổ sung yêu cầu đọc lại vào T3 để T6 phân biệt số đã lưu với `null`. Thử hủy bằng lịch tương lai vì lịch mẫu đã qua giờ.
- Form và hàm `book()` trong test hiện chưa gửi số người. Khi T3 bắt buộc trường này, cho dữ liệu thử hợp lệ một số người cụ thể, giữ nguyên các kiểm tra cũ và thêm ca cố ý bỏ trường. Tương tự với T4. Chỉ phát hành API bắt buộc nhập số cùng form T5 để tránh làm hỏng luồng đặt của giao diện hiện tại.
