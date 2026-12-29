# Triển khai Đặt phòng họp

[Bản công khai](https://dat-phong-hop-cntt2-s12-huy.huy-quang-5313.chatgpt.site) dùng Cloudflare Workers và D1 qua Sites. Người mở liên kết có thể thao tác với cùng dữ liệu minh họa của Nam. Chỉ dùng nội dung giả lập.

## Kiểm tra trước khi phát hành

Dùng Node.js từ 22.13 trở lên và npm, chạy ở gốc repo đã checkout đúng commit.

```sh
npm ci
npm test
npm run build
node scripts/check-worker.js
git status --short
git rev-parse HEAD
```

Lệnh build tạo giao diện trong `dist/client` và Worker tại `dist/server/index.js`. Script kiểm Worker dùng SQLite tạm trong bộ nhớ, không kết nối D1. Tách biệt các tệp `.env`, dữ liệu thực và thông tin xác thực khỏi Git.

## Chạy bằng Node

1. Với hệ thống cũ, dừng tiến trình rồi sao lưu tệp SQLite. Giữ nguyên biến `DB_PATH` trước và sau nâng cấp. Nếu không đặt, tệp mặc định là `server/data.db`.
2. Chạy `npm start` sau build. Mở [localhost:5191](http://localhost:5191) hoặc đặt biến `PORT` khi cổng bận.
3. So sánh thẻ lịch trước và sau. Đổi giờ một lịch thử, tải lại và kiểm tra giờ trống trên **Phòng họp**. Thử trên bản sao trước khi áp dụng cho dữ liệu thật.

## Đưa lên Sites

1. Chủ trang mở cùng dự án Sites trong `.openai/hosting.json`. Dùng kết nối Git do Sites cấp cho phiên hiện tại. Giữ liên kết D1 tên `DB`. Repo GitHub lưu bài nộp, đẩy lên GitHub riêng lẻ không cập nhật trang.
2. Yêu cầu Sites đồng bộ chính commit đã kiểm tra, đóng gói đầu ra `dist`, lưu phiên bản từ SHA đó và triển khai cho đối tượng công khai. Sites áp dụng các migration trong `drizzle/` trước khi chạy Worker. Chỉ thêm tệp migration mới nếu cần thay đổi schema.
3. Lần gọi API đầu tiên trên D1 rỗng tạo ba phòng và ba lịch minh họa như bản gốc. Không tải SQLite cá nhân lên D1. Việc triển khai lại giữ các bản ghi đã lưu.
4. Chờ trạng thái thành công. Mở [trang](https://dat-phong-hop-cntt2-s12-huy.huy-quang-5313.chatgpt.site) và [API sức khỏe](https://dat-phong-hop-cntt2-s12-huy.huy-quang-5313.chatgpt.site/api/health) trong phiên chưa đăng nhập. Dùng ngày trống để lặp lại [bảy tình huống](specs/reschedule-booking.md).
5. Đối chiếu SHA của phiên bản đã triển khai với Git. Gắn tag chú thích vào chính SHA đó rồi đẩy nhánh và tag lên remote `github`. Kiểm tra [tag trên GitHub](https://github.com/HuyQuang2601/NguyenQuangHuy-CNTT2_AIDD_Session12_S12-BTVN/tags).

## Quay lại

- Với Node, dừng máy chủ và sao lưu DB hiện tại. Dùng `git worktree add ../booking-previous f3f00a4`, chạy `npm ci`, `npm run build`, trỏ `DB_PATH` tới bản sao dữ liệu và chạy `npm start` trong worktree mới. Kiểm tra lịch rồi mới chuyển sang bản cũ. Việc đổi phiên bản ứng dụng không hoàn tác các giờ đã lưu.
- Với Sites, chọn triển khai lại phiên bản ổn định trước đó nếu có, giữ D1. Đây là lần đầu dự án có Worker, nên bản buổi 11 chỉ chạy trực tiếp bằng Node. Nếu cần khôi phục giá trị cũ, đối chiếu bản sao lưu trước khi ghi để tránh mất lịch vừa tạo.
