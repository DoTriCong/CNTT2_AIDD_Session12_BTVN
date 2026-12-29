# Kế hoạch đổi giờ một buổi

Đọc [tiêu chí trước khi làm](../specs/reschedule-booking.md), `AGENTS.md` và đặc tả lịch lặp. Mỗi task bắt đầu bằng test mới và `npm test`, lưu `docs/evidence/red-N.txt`, đọc nguyên nhân rồi commit `test:`. Chỉ sửa mã ứng dụng ở bước xanh, lưu `green-N.txt`, xem `git diff HEAD -- tests` và `git status --short -- tests` trước commit `feat:`.

## 1. Đổi giờ một lịch trong Lịch của tôi

- Viết `tests/reschedule.test.js` cho `PATCH /api/bookings/:id/reschedule` với `startTime`, `endTime`. Kiểm buổi đã lưu giữ ID và các trường khác, buổi kế không đổi, giờ cũ đặt lại được. Từ chối giờ sai (400), lịch đã hủy và đã bắt đầu (409).
- Kiểm cả trường hợp lịch của người khác và dữ liệu sai định dạng. Thêm hộp đổi giờ, hiển thị lỗi ngay trong hộp và cập nhật thẻ khi lưu thành công. Trên trình duyệt làm AC1, AC2, AC4, AC5 (hai tab cùng mở, tab thứ hai hủy trước khi tab đầu lưu) và AC6.

## 2. Kiểm tra phòng trống

- Viết `tests/reschedule-conflicts.test.js` cho giờ chồng cùng phòng, kiểm 409 và so sánh dữ liệu trước/sau. Trong cùng kịch bản, thử sửa lại để thấy liền kề, trùng chính mình, trùng lịch hủy và khác phòng đều hợp lệ. Tránh tách riêng test thành công vốn đã xanh từ bước 1.
- Thực hiện AC3, AC7 trong trình duyệt. Tạm bỏ quy tắc chống trùng, chạy lại toàn bộ test, ghi tên test trượt, dùng `git restore` đúng tệp và chạy lại.

## 3. Thống nhất giờ Việt Nam khi chạy trên máy chủ UTC

- Bản buổi 11 dùng Node và SQLite, chưa có hướng dẫn triển khai. Dùng Sites với Worker và D1 cho bản công khai, giữ `npm start` cho máy cá nhân.
- Viết `tests/reschedule-timezone.test.js` cố định đồng hồ máy chủ lúc 03:00 UTC (10:00 Việt Nam). Từ chối khi giờ cũ hoặc mới là 10:00, cho phép 10:01. Thử trên trình duyệt với lịch đã qua và lịch tương lai, đối chiếu AC4.

## Kiểm tra phát hành

- Kiểm thử bản build trên môi trường Worker mô phỏng bằng SQLite, từ đặt lịch đến đổi giờ và từ chối trùng. Kiểm tra cùng luồng trên URL thật từ trình duyệt không đăng nhập.
- Kiểm tra lại `npm test`, `npm run build`, hướng dẫn triển khai và ghi chú phát hành trước khi phát hành và gắn tag.

## Bảo toàn dữ liệu

Không đổi cấu trúc SQLite cũ. Chỉ cập nhật hai cột giờ theo id, không xóa hay tạo lại lịch. Tạo dữ liệu giả lập qua giao diện tại `f3f00a4` với `DB_PATH` riêng, dừng máy chủ, sao lưu và chạy 0.2 trên bản sao. So sánh trước khi thao tác, sau khi đổi và sau khi khởi động lại. Không đưa tệp DB, dữ liệu cá nhân hoặc thông tin đăng nhập lên mạng.
