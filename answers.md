# S11 · Bài 11 — Dừng ở đâu khi thêm số người dự?

Một lần kiểm là một lần dừng để quyết định có giao lô kế tiếp hay không. Mỗi task có thể tự động hóa vẫn có lượt chạy đỏ rồi xanh riêng, kể cả khi hai task cùng lô.

## Hai cách chia sáu task

| Phương án | Lô và số lần kiểm | Nếu lỗi lọt qua thì ảnh hưởng đến đâu? | Lần đầu thấy web đổi |
|---|---|---|---|
| A · Dừng khi đặt đơn chạy được | **1–3 / 4–6**, 2 lần | T1 thiếu cột trên tệp cũ có thể làm T3 ghi lỗi dù T2 xanh. T2 nhận sai biên sẽ kéo T3 rồi T4 sai theo. T3 quên trả số người khiến T6 thiếu dữ liệu. Trong lô cuối, T4 dễ để lọt một tuần sai số người, T5 gửi sai kiểu làm cả hai luồng bị từ chối, T6 có thể che lỗi bằng số giả. | Lần 1 chỉ có thể kiểm qua DB và API. Trong lô 2, T5 thêm ô nhập, T6 thêm số trên thẻ. Lần 2 mới duyệt được cả hai trên web. |
| B · Tách nâng cấp dữ liệu và đặt lặp | **1 / 2–3 / 4 / 5–6**, 4 lần | T1 được kiểm trên lịch cũ trước khi T3 và T4 dùng cột. T2 sai vẫn có thể kéo T3 sai trong cùng lô, nhưng có thể bắt ở lần 2 trước khi T4 dùng lại. T4 ghi thiếu một tuần sẽ lộ ở lần 3, trước khi T5 gửi lại yêu cầu bỏ qua tuần trùng và T6 đọc từng buổi. T5 và T6 cùng lô nên phải so dữ liệu gửi, dữ liệu lưu và thẻ sau tải lại. | Ba lần đầu chưa có thành phần giao diện mới. Lô 4 thấy ô nhập ở T5, số trên thẻ ở T6. Kiểm hai màn ở lần 4. |

**Chọn B.** Tệp mới có thể chạy tốt dù tệp cũ thiếu cột. Dừng ngay sau T1 giúp phát hiện lỗi này khi chỉ có mã khởi tạo DB thay đổi. T3 ghi một dòng, còn T4 có vòng lặp, giao dịch và nhánh bỏ qua tuần trùng. Kiểm riêng T4 giúp xác định tuần nào mất dữ liệu. Đổi lại phải kiểm thêm hai lần và chờ đến lô 4 để duyệt giao diện.

## Việc kiểm tại từng điểm dừng của B

| Dừng sau | Cách kiểm và điều kiện để đi tiếp |
|---|---|
| **T1** · SQLite | So sánh DB mới với tệp do commit gốc tạo. Kiểm cột `attendees INTEGER` cho phép `NULL`, dữ liệu cũ và mã chuỗi nguyên vẹn. Xem, hủy một lịch cũ còn ở tương lai, tải lại rồi khởi động lại. Kiểm không thêm cột trùng hay mất dòng. |
| **T3** · Hàm và API đặt đơn | T2 kiểm phòng 6 chỗ với 1 và 6 hợp lệ, 0, -1, 1.5, 7, chuỗi, thiếu và `null` không hợp lệ. T3 gửi trực tiếp `POST /api/bookings` với các giá trị trên ở giờ trống. Mong 201 và đọc lại đúng số qua GET với ca hợp lệ, 400 và số dòng không đổi với ca sai. Thử 7 người ở Phòng Trúc 10 chỗ để bắt lỗi cố định sức chứa. Trùng giờ hợp lệ vẫn trả 409. |
| **T4** · API lặp | Đặt 3 tuần ở Phòng Sen với 6 người, đọc lại đủ 3 dòng cùng `seriesId` và 6 người mỗi dòng. Với 7 người, kể cả `skipConflicts: true`, mong 400 và 0 dòng mới. Chặn tuần 2 rồi thử 6 người, mong 409 và chưa ghi gì. Gửi lại với `skipConflicts: true`, chỉ tuần 1 và 3 được ghi đủ số người. |
| **T6** · Hai màn web | Nhập 6 người ở Phòng Sen, đặt đơn và lặp, thử lại khi có tuần trùng. Đối chiếu payload dạng số, GET và thẻ sau tải lại. Thử 7 người và đổi phòng để kiểm giới hạn. Xem lịch cũ không hiện số bịa, hủy được lịch chưa bắt đầu qua hộp xác nhận. Kiểm thẻ trên điện thoại và ngày DD/MM/YYYY. Chạy lại toàn bộ test và build. |

Tại mỗi điểm dừng, đọc báo cáo so với phạm vi đã giao, kiểm diff và test, tự chạy lại các phép kiểm, rồi ghi quyết định cùng thay đổi cần thiết cho plan. Nếu phát hiện mất dữ liệu, test bị nới lỏng hoặc hành vi sai thì sửa và kiểm lại ngay trong lô.

## Lời giao lô đầu

> Chỉ làm task 1. Viết test cho SQLite mới và SQLite đã có lịch, chạy thấy đỏ rồi commit riêng test. Thêm cột attendees kiểu INTEGER, để NULL cho lịch chưa biết số người. Chạy lại test, chứng minh lịch cũ còn xem và hủy được, khởi động lần hai an toàn. Báo diff và dừng. Không sửa API, giao diện hoặc làm task 2–6.

## Bốn việc đã làm khi dừng ở T1

| Việc | Kết quả kiểm trực tiếp |
|---|---|
| 1. Đối chiếu báo cáo với lời giao và đọc diff | `git status --short` phát hiện tệp test mới trước khi thêm vào Git. `git diff --stat 3c85041 69d1809` có bài phân tích, một tệp test mới và `server/db.js`. Mã ứng dụng chỉ thêm cột khi tạo bảng và chạy `ALTER TABLE` khi thiếu cột. `git diff f47558d 69d1809 -- tests` rỗng. Không sửa test cũ, API hoặc React. |
| 2. Chạy lại test và thử làm hỏng | `npm test` từ [9/9](evidence/01-baseline.txt) sang [9/11](evidence/02-red.txt) vì thiếu cột, rồi [11/11](evidence/03-green.txt). Bỏ riêng lệnh nâng cấp trong bản sao làm [test DB cũ đỏ](evidence/04-omit-alter.txt) dù DB mới vẫn xanh. Chạy lại trên bản chính [11/11](evidence/05-recheck.txt), `npm run build` thành công. |
| 3. Thử trên web và tệp cũ | Mở “Lịch của tôi”, đối chiếu 3 thẻ của Nam. Hủy thử, chọn “Quay lại”, sau đó xác nhận hủy. Tải lại và khởi động lại vẫn còn đủ thẻ. Bảng dưới ghi riêng các lần chạy. |
| 4. Quyết định và cập nhật plan | **Nhận lô 1 và dừng ở T1.** Có đủ bằng chứng để giao T2–3 ở lượt sau. Đã bổ sung điều kiện đọc lại số người, hiển thị lịch thiếu số và kiểm nguy cơ form cũ gửi thiếu trường. |

## Thử riêng trên đúng tệp do bản gốc tạo

Chạy ngày 28/12/2026 với Node.js 24.22.1. Dùng `npm ci`, `npm run build` rồi chạy `node server/index.js` với `PORT=15261`, không đặt `DB_PATH`. Tắt máy chủ giữa các lần chạy. Cùng đường dẫn `server/data.db` và cùng mã tệp **281474977905722** ở cả ba lần. Các test tự động ở trên dùng DB tạm riêng.

| Lần chạy | Thao tác và kết quả | Bằng chứng |
|---|---|---|
| Gốc `3c85041` | Ban đầu chưa có tệp. Máy chủ tạo 3 lịch mẫu, bảng có 9 cột, chưa có `attendees`. Hai lịch mẫu của Nam đều đã qua. POST thêm “Kế hoạch tháng 1” cho Nam, Phòng Trúc, 11/01/2027 từ 10:00 đến 11:00, chưa gửi số người. Nhận 201, có 4 dòng, lịch mới mang ID 4. | [SQL và API](evidence/legacy-before.txt) · [Ảnh gốc](evidence/legacy-before.png) |
| Mới `69d1809` | Mở lại tệp, máy chủ trả 200 ở `/api/health`. Có thêm đúng một cột `attendees INTEGER`. So từng trường của 4 dòng trước khi hủy, mọi giá trị cũ giữ nguyên, cả 4 số người là `NULL`. GET theo Nam trả đúng ID 1, 2, 4. Hai ảnh trước và sau nâng cấp giống nhau như dự kiến. | [SQL và API](evidence/legacy-after.txt) · [Ảnh sau nâng cấp](evidence/legacy-after.png) |
| Thử hủy trên bản mới | Chọn “Quay lại” giữ trạng thái “Đã đặt”. Chọn “Xác nhận hủy” gửi `PATCH /api/bookings/4/cancel` trả 200, chỉ ID 4 đổi thành `cancelled`. Tải lại thấy “Đã hủy”, mất nút hủy, Phòng Trúc trống khung giờ đó. Thử hủy ID 1 đã qua nhận 409 theo quy tắc cũ. | [Xác nhận](evidence/legacy-confirm.png) · [Sau tải lại](evidence/legacy-reload.png) |
| Khởi động lại `69d1809` | Có đúng một cột `attendees`, vẫn đủ 4 dòng. So với bản gốc chỉ trạng thái ID 4 thay đổi trong các trường cũ. Không thêm lại lịch mẫu. | [SQL và API](evidence/legacy-restart.txt) · [Sau khởi động lại](evidence/legacy-restart.png) |

Để thử lại, dùng một bản clone riêng, chạy commit gốc khi chưa có `server/data.db`, tạo lịch tương lai như [yêu cầu POST đã ghi](evidence/legacy-before.txt), dừng máy chủ rồi chuyển sang `69d1809` trong cùng thư mục. Chạy lại máy chủ và so `PRAGMA table_info(bookings)` cùng `SELECT * FROM bookings ORDER BY id` trước và sau. Chọn ngày còn ở tương lai tại thời điểm thử để kiểm tra hủy.

## Sau lô đầu có đổi plan không?

**Có, giữ cách chia và sửa tiêu chí nghiệm thu.** Chỉ sửa bảng thì GET vẫn thiếu số người vì câu SELECT liệt kê từng cột. T3 cần kiểm cả ghi và đọc. T6 phải phân biệt `null` với một số người thực tế. Nếu T3–4 bắt buộc số người trước khi phát hành form T5, form cũ gửi thiếu trường sẽ bị từ chối. [Plan đã sửa](docs/plans/attendees.md) ghi rõ cách phối hợp phát hành và cập nhật dữ liệu thử.

Lô này chưa kiểm sức chứa hay ghi số người từ web. Hai chức năng đó thuộc các lô tiếp theo. Xem [nhật ký giao việc](ai-log.md).
