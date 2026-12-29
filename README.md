**[Mở Đặt phòng họp 0.2](https://dat-phong-hop-cntt2-s12-huy.huy-quang-5313.chatgpt.site)** · [Bản phát hành v0.2](https://github.com/DoTriCong/CNTT2_AIDD_Session12_BTVN/releases/tag/v0.2)

# Đổi giờ một buổi họp

Nam có thể dời một cuộc họp sang giờ khác trong cùng ngày. Nếu cuộc họp lặp hằng tuần, chỉ buổi được chọn thay đổi. Bản gốc buổi 11 đã hỗ trợ hủy lịch nên bài này chọn đổi giờ.

## Thử trong một phút

1. Ở **Đặt phòng**, chọn một ngày tương lai còn trống, đặt Phòng Sen từ 09:00 đến 10:00. Có thể bật lặp 2 tuần.
2. Vào **Lịch của tôi**, chọn **Đổi giờ** trên thẻ vừa tạo. Nhập 10:00–11:00 rồi chọn **Lưu giờ**.
3. Trong **Phòng họp**, lọc đúng ngày. Giờ 09:00–10:00 đã trống. Tải lại **Lịch của tôi** để kiểm giờ mới và buổi tuần kế tiếp.
4. Thử nhập giờ kết thúc bằng giờ bắt đầu hoặc chọn một giờ đã có người đặt. Hộp thoại báo lý do, lịch cũ vẫn còn.

Giờ được tính theo Việt Nam. Bản demo công khai dùng chung lịch của Nam, không cần đăng nhập. Chỉ nhập dữ liệu thử, không nhập thông tin cá nhân.

## Chạy trên máy

Cài Node.js 22.13 trở lên. Từ thư mục gốc chạy lần lượt

```sh
npm ci
npm test
npm run build
node scripts/check-worker.js
npm start
```

Mở [localhost:5191](http://localhost:5191). Biến `PORT` đổi cổng và `DB_PATH` chọn tệp SQLite, mặc định là `server/data.db`. Khi nâng cấp, sao lưu và tiếp tục dùng tệp cũ. Bản trên mạng dùng D1 riêng.

## Hồ sơ Session 12

- [7 tiêu chí](docs/specs/reschedule-booking.md) · [Kế hoạch 3 task](docs/plans/reschedule-booking.md) · [Nhật ký giao việc](docs/delegation-log.md)
- [Bảng kiểm và ảnh trình duyệt](docs/evidence/verification.md) · [Đầu ra test](docs/evidence/) · [Lịch sử phát hành](CHANGELOG.md) · [Triển khai](docs/deploy.md)

## Bài gốc Session 11

[Mốc so sánh `f3f00a4`](https://github.com/DoTriCong/CNTT2_AIDD_Session12_BTVN/tree/f3f00a4fcbe12bd6203934b200ec7b242d750b5b) · [Bảng kiểm cũ](answers.md) · [Nhật ký cũ](ai-log.md) · [Bằng chứng cũ](evidence/)
