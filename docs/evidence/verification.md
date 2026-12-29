# Bảng kiểm 0.2

[Mở web](https://dat-phong-hop-cntt2-s12-huy.huy-quang-5313.chatgpt.site) · [Tra commit gắn tag v0.2](https://github.com/HuyQuang2601/NguyenQuangHuy-CNTT2_AIDD_Session12_S12-BTVN/commit/v0.2) · [So sánh với bản gốc](https://github.com/HuyQuang2601/NguyenQuangHuy-CNTT2_AIDD_Session12_S12-BTVN/compare/f3f00a4...v0.2)

Ngày kiểm 29/12/2026. Môi trường Node.js 24.22.1, npm 11.19.1, Chrome 160.0.8195.44. Có thể đối chiếu SHA bằng `git rev-parse "v0.2^{commit}"`. Mốc chạy kiểm tra web là `97b9bf9`. Bản phát hành bổ sung hồ sơ và ảnh kiểm tra, giữ cùng mã ứng dụng.

## Đỏ rồi xanh

[11/11 test gốc](baseline.txt) · [Plan đã commit](../plans/reschedule-booking.md) tại `c1a5333`.

| Task | Test trượt và lý do | Khi xanh | Diff test |
|---|---|---|---|
| 1 | [11/16 · 11bd319](red-1.txt). Đổi một buổi, giờ sai, lịch đã hủy, lịch đã bắt đầu, lịch người khác đều nhận 404. Bản gốc chưa có hành vi PATCH đã định nghĩa trong plan. | [16/16 · 5d3f4a9](green-1.txt) | Trống |
| 2 | [16/19 · de1ddc9](red-2.txt). Chồng giờ, trùng lịch chưa hủy, hai yêu cầu cùng giờ đều được nhận thay vì từ chối một bên. | [19/19 · 3849eff](green-2.txt) | Trống |
| 3 | [19/21 · 5b64004](red-3.txt). Hai tình huống đúng phút bắt đầu cũ và mới đều nhận 200 khi máy chủ ở UTC. | [21/21 · 978abd4](green-3.txt) | Trống |

Cuối từng tệp xanh có hai lệnh kiểm tra thư mục `tests`. Có thể kiểm lại bằng `git diff 11bd319 5d3f4a9 -- tests`, `git diff de1ddc9 3849eff -- tests` và `git diff 5b64004 978abd4 -- tests`.

## Thử bỏ quy tắc

| Thay đổi tạm | Kết quả | Khôi phục |
|---|---|---|
| Bỏ `NOT EXISTS` chống trùng khỏi UPDATE và hai tham số tương ứng trong `server/reschedule.js`. | [18 qua, 3 trượt](mutation.txt). Cả ba test của task 2 phát hiện lỗi. Hai lệnh đổi đồng thời cùng thành công. | `git restore -- server/reschedule.js` rồi [21/21 qua](restored.txt). Không commit mã lỗi. |

## Kiểm tra trên trình duyệt

Chạy Playwright điều khiển Chrome, bấm nút và đọc kết quả trên trang thật. Dùng hai tab cho AC5. [Nhật ký máy](local-browser.txt) · [Nhật ký web công khai](live-browser.txt) · [Thao tác chi tiết](../specs/reschedule-booking.md)

| Tiêu chí | Kết quả quan sát | Ở máy | Trên mạng |
|---|---|---|---|
| AC1 | Giao ban 02/03 chuyển sang 10:00–11:00, ngày 09/03 vẫn 09:00–10:00 sau tải lại. | [Đạt](local-series.png) | [Đạt](live-series.png) |
| AC2 | Phòng Sen nhả giờ 09:00–10:00, đặt được Trao đổi kế hoạch vào giờ đó. | [Đạt](local-after.png) | [Đạt](live-after.png) |
| AC3 | Báo trùng 10:30–11:30, không đổi hai thẻ. | [Đạt](local-conflict.png) | [Đạt](live-conflict.png) |
| AC4 | Không đổi Họp nhóm tuần đã qua. | [Đạt](local-past.png) | [Đạt](live-past.png) |
| AC5 | Hủy tại tab B, lưu ở A bị từ chối. Sau tải lại không còn nút đổi trên lịch hủy. | [Đạt](local-cancelled.png) | [Đạt](live-cancelled.png) |
| AC6 | Nhập 15:00–15:00 bị từ chối. Sửa rồi Quay lại không ghi. Không tràn ngang ở 375 × 812. | [Đạt](local-mobile.png) | [Đạt](live-mobile.png) |
| AC7 | Dùng lại 13:00–14:00 đã hủy và dời sang 13:30–14:30 được. | [Đạt](local-after.png) | [Đạt](live-after.png) |

Các giờ trên trang công khai có thể đã được sử dụng. Khi thử lại, chọn một ngày khác còn trống và giữ nguyên quan hệ giữa các khung giờ.

## Dữ liệu từ bản 0.1

Repo buổi 11 chưa có tag 0.1. Dùng chính mã `f3f00a4` để chạy `npm start` với DB tạm, tạo bốn lịch bằng giao diện bên cạnh ba lịch mẫu. [Ảnh trước nâng cấp](before-upgrade.png) chỉ hiện lịch của Nam. Dừng máy chủ và sao chép tệp SQLite. Trước khi sửa trên 0.2, đối chiếu toàn bộ trường API của cả 7 bản ghi với bản cũ, bao gồm lịch của Hà.

Sau khi đổi giờ, hủy và đặt thêm một lịch, khởi động lại bằng cùng tệp. [Cả tám bản ghi khớp](local-browser.txt), gồm giờ mới và trạng thái hủy. Trên mạng dùng dữ liệu thử tạo riêng qua giao diện D1. Không tải DB cá nhân lên web.

## Phát hành và quay lại

[21/21 test](release-test.txt) · [Build và kiểm Worker](release-build.txt) · [Ghi chú phát hành](../../CHANGELOG.md) · [Cách quay lại bằng worktree và bản sao DB](../deploy.md#quay-lại)
