# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào và quyết gì |
|---|---|---|---|
| 1 | Đề xuất hai cách chia lô. Với mỗi cách ghi: số lần phải kiểm, lỗi ở task nào lan sang đâu, lúc nào bạn nhìn thấy web đổi. Chọn một cách, nêu lý do. Với mỗi điểm dừng ghi bạn sẽ kiểm gì cụ thể. | [Hai cách chia và các ca kiểm](answers.md) ở `d3655f8`. | Đọc luồng ghi đơn, ghi chuỗi và khởi tạo SQLite. Chọn 1 / 2–3 / 4 / 5–6 để bắt lỗi dữ liệu cũ trước khi sửa API. |
| 1 | Giao lô đầu. Làm đủ bốn việc ở điểm dừng. | Hai test mới ở `f47558d` và thay đổi trong `server/db.js` ở `69d1809`. | Đối chiếu diff, chạy lại test, thử web, chấp nhận T1 và dừng. |
| 1 | Thử riêng với dữ liệu cũ: chạy máy chủ ở commit gốc để tạo server/data.db, rồi chạy bản mới trên đúng tệp đó. Ghi kết quả. | [Ba lần mở tệp và ảnh web](answers.md#thử-riêng-trên-đúng-tệp-do-bản-gốc-tạo). | So mã tệp, cột và 4 dòng. Hủy được ID 4, khởi động lại vẫn có 4 dòng. |
| 1 | Sau lô đầu, plan có cần đổi gì không? Sửa plan nếu cần. | [Plan bổ sung bốn điểm dừng](docs/plans/attendees.md). | Đối chiếu SELECT và payload hiện tại. Bổ sung kiểm đọc lại ở T3, xử lý lịch chưa biết số người ở T6 và ghi rõ thời điểm phát hành. |

Các dòng trên trích từng yêu cầu trong cùng một lần giao cho Codex. [Phạm vi lô 1](answers.md#lời-giao-lô-đầu) được ghi trước khi viết test.

## 2. Kết quả test

| Mốc | Lệnh | Dòng tổng kết (tests, pass, fail) | Dòng lỗi chính | Commit |
|---|---|---|---|---|
| [Trước khi làm](evidence/01-baseline.txt) | `npm test` | tests 9, pass 9, fail 0 | Không có | `3c85041` |
| [Đỏ](evidence/02-red.txt) | `npm test` | tests 11, pass 9, fail 2 | `bookings phải có đúng một cột attendees` (0 !== 1) ở cả hai DB | `f47558d` |
| [Xanh](evidence/03-green.txt) | `npm test` | tests 11, pass 11, fail 0 | Không có | `69d1809` |
| [Bản sao bỏ ALTER](evidence/04-omit-alter.txt) | `npm test` | tests 11, pass 10, fail 1 | Chỉ DB cũ thiếu cột (0 !== 1) | Bản sao của `69d1809` |
| [Kiểm lại bản chính](evidence/05-recheck.txt) | `npm test` | tests 11, pass 11, fail 0 | Không có | `69d1809` |

## 3. Thử làm hỏng

| Làm hỏng chỗ nào | Test đỏ hay xanh | Mình làm gì tiếp |
|---|---|---|
| Trong bản sao của bản xanh, bỏ `ALTER TABLE bookings ADD COLUMN attendees INTEGER` và giữ cột ở `CREATE TABLE`. | Đỏ đúng test nâng cấp DB cũ. DB mới và 9 test cũ vẫn xanh. | Giữ nhánh nâng cấp ở bản chính, so diff và chạy lại đủ 11 test. |

## 4. Một chỗ agent làm lệch hoặc làm thiếu

Không thấy thay đổi ngoài phạm vi T1 trong mã ứng dụng. `git diff f47558d 69d1809 -- tests` rỗng. So với bản gốc, toàn bộ `src/`, API và 9 test có sẵn vẫn nguyên vẹn.

Một thiếu sót nếu chỉ dựa vào dữ liệu mẫu là hai lịch của Nam ngày 14 và 15/12/2026 đều đã qua vào ngày thử 28/12/2026. Vì vậy, trước khi nâng cấp, đã tạo thêm một lịch tương lai qua API gốc. Bản mới hủy được lịch đó (200), còn lịch đã qua vẫn bị từ chối (409). [Kết quả thực tế](evidence/legacy-after.txt).

## 5. Giải thích bằng lời của mình

- **Test nào canh quy tắc, nó gửi gì và mong gì?** Trong [tệp test nâng cấp](tests/attendees-migration.test.js), test DB mới kiểm kiểu cột, ghi trực tiếp số 5 rồi mở lại để phát hiện mất số hoặc thêm cột trùng. Test DB cũ tạo một chuỗi có hai buổi, một đã đặt và một đã hủy. Sau nâng cấp, các trường cũ phải giữ nguyên và số người là `NULL`. GET theo Nam phải thấy ID 42 và 43. PATCH hủy riêng ID 42 phải trả 200 và chỉ đổi trạng thái dòng đó.
- **Bộ test còn chưa canh điều gì?** Test T1 không gửi số người qua POST. Việc nhập số nguyên, so với sức chứa từng phòng, ghi số ở từng tuần và hiển thị đúng trên thẻ cần được kiểm từ T2 đến T6. Thử trên tệp gốc và chụp màn hình là bước kiểm riêng ngoài `npm test`.
