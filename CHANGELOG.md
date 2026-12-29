# Lịch sử phát hành

## [0.2](https://github.com/DoTriCong/CNTT2_AIDD_Session12_BTVN/releases/tag/v0.2) · 29/12/2026

- Trong **Lịch của tôi**, Nam có thể chọn **Đổi giờ** cho một buổi. Với lịch lặp, các tuần còn lại giữ nguyên. Giờ cũ trống ngay khi lưu.
- Khi giờ mới trùng lịch, lịch đã bắt đầu, đã bị hủy hoặc giờ nhập không hợp lệ, hộp thoại nêu lý do và giữ nguyên lịch. Máy chủ tính theo giờ Việt Nam, kể cả khi chạy UTC.
- **Đặt phòng** và **Phòng họp** mặc định chọn ngày mai để có thể thử ngay với lịch tương lai.
- Bản chạy bằng Node tiếp tục dùng SQLite và `DB_PATH` cũ. Không cần thêm cột hay chuyển đổi lịch. Bản web công khai có cơ sở dữ liệu D1 riêng cho mục đích minh họa.

[Xem bảng kiểm](docs/evidence/verification.md) · [Cách triển khai và quay lại](docs/deploy.md)

## Bản gốc dùng cho bài tập

[Commit buổi 11](https://github.com/DoTriCong/CNTT2_AIDD_Session12_BTVN/commit/f3f00a4fcbe12bd6203934b200ec7b242d750b5b) đã có đặt phòng, lịch lặp, hủy lịch và dữ liệu SQLite. Đây là mốc so sánh 0.1 trong bài tập, chưa có tag phát hành 0.1.
