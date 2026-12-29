# Nhật ký giao việc 0.2

Người dùng chọn web đặt phòng buổi 11 và chỉ định repo S12-BTVN. Codex thực hiện, tự rà diff, chạy test và điều khiển Chrome bằng Playwright. Bảng này ghi lại việc đã làm trong phiên, không gán các thao tác kiểm tra tự động cho người dùng.

| Task | Lời giao tóm tắt | Kết quả và cách kiểm | Chỗ lệch và xử lý | Commit |
|---|---|---|---|---|
| Mốc gốc | Đọc hướng dẫn, đặc tả và kiểm tra bản đang có. | 11/11 test qua. Tạo 4 lịch trong Chrome với DB riêng, gồm 2 buổi của Giao ban. [Ảnh trước](evidence/before-upgrade.png) | Thư mục bài 12 chỉ có tài liệu. Lấy lịch sử web buổi 11 theo lựa chọn của người dùng. Ghi rõ chưa có tag 0.1. | `f3f00a4` |
| Tiêu chí và plan | Chọn việc cùng kiểu vì đã có hủy lịch. Viết ví dụ và chia 2–4 task trước khi sửa code. | Viết [7 tiêu chí](specs/reschedule-booking.md) rồi [plan 3 task](plans/reschedule-booking.md). Kiểm commit chỉ có tài liệu và bằng chứng gốc. | Khi rà plan, thêm tình huống hai tab, giờ máy chủ UTC và cách tránh test xanh sẵn ở vòng 2. | `c1a5333` |
| 1 đỏ | Chỉ viết test đổi một buổi, giờ sai, trạng thái cấm, người đặt. | 5 test trượt. API cũ trả 404 cho URL đã ghi trong plan. Kiểm tra việc tạo và đọc lịch qua API cũ đã thành công trước khi gọi PATCH. | Chưa có bộ xử lý đổi giờ ở bản gốc. Giữ nguyên các test đã đỏ. | `11bd319` |
| 1 xanh | Thêm API, hộp đổi giờ, giữ lịch khác và không sửa test. | 16/16, diff test trống. Kiểm hộp thoại, giờ cũ trống và buổi kế tiếp. | Chỉ ghi hai cột giờ. Giữ xác nhận hủy lịch cũ. | `5d3f4a9` |
| 2 đỏ | Thử chồng giờ và hai yêu cầu cùng chiếm một khung trống. | Lần đầu test đồng thời nhận 403 vì chọn nhầm lịch của Hà. [Đầu ra ban đầu](evidence/red-2-setup.txt). | Sửa tên lịch thử từ Phỏng vấn thành Phỏng vấn nội bộ ngay khi còn đỏ. Chạy lại thấy hai yêu cầu đều nhận 200. Cả ba test trượt đúng vì thiếu chống trùng. | `de1ddc9` |
| 2 xanh | Không cho sửa thành lịch trùng, vẫn cho phép liền kề. | 19/19. Đọc điều kiện SQL và diff test. | Đặt điều kiện kiểm trùng trong cùng câu UPDATE để không có khoảng trống giữa kiểm tra và lưu. | `3849eff` |
| 3 đỏ | Cố định máy chủ ở 03:00 UTC, thử giờ cũ và mới tại 10:00 Việt Nam. | 2 test trượt, máy chủ chấp nhận cả hai. | Phát hiện server dùng múi giờ của hệ điều hành. | `5b64004` |
| 3 xanh | Dùng giờ Việt Nam nhất quán. | 21/21, diff test trống. 10:00 bị từ chối, 10:01 được nhận. | Đổi hai ngày mặc định đã qua thành ngày mai theo giờ Việt Nam. | `978abd4` |
| Thử độ nhạy | Tạm bỏ quy tắc chống trùng, giữ nguyên test. | 3 test trượt. Chạy `git restore -- server/reschedule.js` rồi 21/21 qua lại. | Không commit thay đổi phá quy tắc. Chỉ giữ đầu ra. | [Khi bỏ](evidence/mutation.txt) · [Sau khôi phục](evidence/restored.txt) |
| Kiểm và triển khai | Chạy lại test, build, thử dữ liệu cũ và bấm từng tiêu chí. | Chrome trên máy, khởi động lại Node, kiểm tra Worker trên SQLite tạm. | Lần đầu script chỉ tạo được một tab. Tạo phiên Chrome hỗ trợ nhiều tab và chạy lại từ bản sao sạch. Repo gốc chưa có docs/deploy.md nên bổ sung hướng dẫn cho Node và Sites. | `97b9bf9` |

Không có test mới nào xanh ngay ở bước đỏ. Những trường hợp vốn đã chạy được, chẳng hạn lịch liền kề, được kiểm tra trong cùng kịch bản với điều kiện từ chối. Mỗi bước xanh đã kiểm tra cả thay đổi so với HEAD và tệp chưa theo dõi trong `tests/`.

Phiên bản Sites đầu tiên triển khai từ `97b9bf9`. Một phiên Chrome mới truy cập URL công khai, tạo lịch thử riêng và [qua đủ 7 tiêu chí](evidence/live-browser.txt). Đối chiếu lần cuối bằng [bảng kiểm](evidence/verification.md).
