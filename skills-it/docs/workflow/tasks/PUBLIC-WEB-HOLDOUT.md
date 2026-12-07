# PUBLIC-WEB-HOLDOUT — Mở rộng kiểm Rebuild Lens trên trang chưa dùng

| Trường | Giá trị |
| --- | --- |
| Owner | Codex |
| Gate | Đã hoàn tất benchmark và kiểm lại W8. Các phát hiện dùng để chốt việc ưu tiên ở W9. |
| Baseline | [Ma trận 12 URL](PUBLIC-WEB-MATRIX.md) và [ba bản sửa](PUBLIC-WEB-REMEDIATION.md) |
| Phạm vi | `qa/test_public_web_holdout.py`, `qa/test_public_web_native.py`, `qa/artifacts/public-web-holdout/`, card, task board và execution log |

## Thiết kế phép thử

- Chọn trước danh sách URL và vùng có ý nghĩa trong từng trang. Mỗi URL chạy 1440 × 900 và 390 × 844 CSS px. Khung hẹp dùng Chromium desktop thay viewport. Các nhóm gồm tài liệu, bảng, ảnh, báo chí, cửa hàng demo, dashboard, điều khiển và form, SVG/Canvas, bản đồ, media và WebGL.
- Dùng picker, chụp PNG và tải ZIP qua Studio trong profile riêng. Thử một số trạng thái công khai có thể lặp lại như đổi accordion, đánh dấu todo, zoom hoặc kéo camera. Dùng dữ liệu giả trong demo được tạo để kiểm thử. Giữ riêng kết quả của trang chập chờn, lỗi picker, lỗi capture, dữ liệu chẩn đoán, PNG một phần và PNG đầy đủ.
- Chấm từng lượt từ lần chạy đầu. Nếu thử lại để xác minh, giữ cả kết quả trước và sau. Kiểm CRC, SHA-256 và độ lớn của ảnh. Mở replay được chọn từ nhiều nhóm trong Chromium offline và ghi số request HTTP/HTTPS.
- Thời gian chụp tính từ bật picker đến khi Studio và bản ghi sẵn sàng. Thời gian ZIP tính riêng. Tổng hợp theo nhóm và viewport, với trung vị và p90 cho lượt có ảnh. Số liệu đo trên máy này với mạng và profile tại lúc chạy.
- Kiểm bổ sung gói cài bản hiện tại qua thao tác toolbar của Chrome và Edge, ở DPR 2 với quyền mặc định. Ghi riêng kết quả. Thử lại các ca thiếu PNG và ca picker khó chọn bằng từng vùng con được khai báo, giữ điểm lần đầu của vùng gốc.

## Điều kiện bàn giao

Có báo cáo first pass và bảng phân loại nhóm lỗi, bao gồm các trang trả lỗi hoặc đổi cấu trúc. Mỗi phân loại có ít nhất một dấu hiệu kiểm được. Nêu rõ trang chỉ được chụp một vùng và mức hoàn thành. Đây là kiểm khả năng chụp/xuất qua browser. Chất lượng tái dựng và số liệu người mới sử dụng có bằng chứng riêng.

## W4–W8 — Điểm chuẩn trên 36 URL

Lượt dò ban đầu phát hiện selector sai trên tài liệu Git/Rust, URL media không còn dùng được, và lỗi harness khi tóm tắt một assertion rỗng. Đã sửa rồi chạy toàn bộ danh sách trên bốn profile Chromium độc lập. Điểm chuẩn bên dưới giữ nguyên kết quả đầu tiên của lần chạy đầy đủ sau hiệu chỉnh. [Báo cáo 72 ca có danh sách URL](../../../qa/artifacts/public-web-holdout/benchmark/report.json)

| Khung nhìn CSS | PNG trọn vùng + ZIP | PNG một phần + ZIP | ZIP chẩn đoán | Lỗi ca |
| --- | ---: | ---: | ---: | ---: |
| 1440 × 900 | 25 | 1 | 2 | 8 |
| 390 × 844 | 30 | 0 | 1 | 5 |
| Tổng 72 | 55 | 1 | 3 | 13 |

30/36 URL có PNG ở ít nhất một viewport. 25/36 có ảnh trọn vùng ở cả hai. Cả 59 ZIP đạt CRC và mở replay trong Chromium offline, với 0 request HTTP/HTTPS. PNG được kiểm kích thước và SHA-256. Ở 56 ca có ảnh, thời gian chụp trung vị 1,78 s và p90 6,48 s. Xuất ZIP trung vị 0,42 s và p90 0,79 s. Các số này đo chạy tự động theo browser trên máy hiện hành. [Kiểm hết 59 gói](../../../qa/artifacts/public-web-holdout/benchmark/offline-all.json)

## Phát hiện và kết quả thử lại

- **Chọn vùng cha là điểm nghẽn lớn nhất.** 12/13 ca lỗi không đưa con trỏ tới đúng root trong 25 điểm thử ban đầu. Quét dày hơn xác nhận có các điểm trống ở mép bảng GOV.UK/WAI và thẻ cửa hàng. Giữ nguyên vùng, chọn qua các điểm sát mép cho 6 PNG trọn vùng và 1 PNG một phần trong 7 lượt. Bảng Wikipedia chỉ trả về phần tử con ở 6.643 điểm quét. Đây là bằng chứng cho việc bổ sung cách chọn phần tử cha. [Quét điểm bấm](../../../qa/artifacts/public-web-holdout/pointer-coverage.json) · [Bảy ca chọn sát mép](../../../qa/artifacts/public-web-holdout/dense-picker/report.json)
- **Chọn vùng con phục hồi được thao tác, với phạm vi nhỏ hơn.** Chín lượt chọn ô, chữ hoặc liên kết con đều có PNG. Ba lượt chụp lại nguyên vùng thiếu PNG trên Vue và web.dev vẫn chỉ có ZIP chẩn đoán, với hình học thay đổi trong cửa sổ đo. [Kết quả thử lại](../../../qa/artifacts/public-web-holdout/recovery/)
- **Trang có hộp thoại đè lên ví dụ cần xử lý trạng thái trước khi chụp.** Shoelace cho ảnh đầy đủ ở hai viewport sau khi đóng hộp thoại bằng nút của trang. [Kiểm lại hộp thoại](../../../qa/artifacts/public-web-holdout/overlay-recovery/report.json)
- **Oracle video cần so đúng thời điểm.** Ca MP4 W3C ban đầu đọc 853 × 480 trước quét, còn báo cáo quét là 854 × 480. Đo thêm ba lượt cho thấy browser phát sự kiện resize media và chuyển từ 853 sang 854. Số đo scan khớp giá trị sau resize ở cả ba lượt. Giữ nguyên điểm ban đầu để phản ánh lệch thời điểm của bài test. [Trace video](../../../qa/artifacts/public-web-holdout/video-width-events.json)
- **Gói cài và thao tác toolbar** đạt 10/10 ca chọn mẫu trên Chrome và Edge, DPR 2, với cấp quyền tab tạm thời. Cả hai browser đều chụp được tài liệu, ảnh ngoài nguồn, thẻ gallery, accordion và WebGL OrbitControls. [Kiểm gói cài](../../../qa/artifacts/public-web-holdout/native/report.json)

Tổng cộng 103 lượt thử luồng chụp, gồm 72 chính, 12 thử lại/chọn vùng con, 7 bấm sát mép, 2 đóng hộp thoại và 10 toolbar. Ba lượt đo video là phép kiểm bổ sung về thời điểm metadata.

## W9 — Phạm vi đánh giá khả năng sử dụng

Đã có cơ sở dùng thử capture+ZIP với các vùng chọn rõ. Cần ưu tiên chọn phần tử cha và đo lại tỷ lệ lấy được ảnh trọn khối trên bảng và card. Chẩn đoán hình học ở Vue/web.dev là ca cần theo dõi riêng. Điểm benchmark này dùng để chuẩn bị pilot người mới, với thao tác chọn vùng và đọc chỉ dẫn phục hồi là hai bước nên bấm giờ.

[Kết quả kiểm lại 12 ca sau khi thêm phím chọn vùng cha](PICKER-PARENT.md)

Chạy lại bốn profile bằng `python -B qa/test_public_web_holdout.py --count 4 --shard N --output qa/artifacts/public-web-holdout/benchmark` với N từ 0 đến 3, rồi `--count 4 --summarize` trên cùng đường dẫn. `qa/test_public_web_native.py` sử dụng gói local đã xác minh và hai trình duyệt desktop cài trên máy.
