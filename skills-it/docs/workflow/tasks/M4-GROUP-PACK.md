# M4-GROUP-PACK — ZIP bộ tham chiếu theo phiên bản

| Trường | Giá trị |
|---|---|
| Owner / Milestone | Codex / M4 |
| Status / resumeStage | PASS kỹ thuật / W9 → W0 của 13-WORK-05 |
| Nguồn | SDD 09 §3; SDD 13 v0.3 §3.1, 13-REQ-05, 13-TC-07/08, 13-WORK-04 |
| Phụ thuộc | M4-GROUP-STUDIO và M1-CAPTURE-V2 đã PASS, đọc lại kết quả M4-GROUP-REVIEW |
| Scope / allowlist | Capture pack, group pack, ZIP entry budget, Studio nhóm, fixture và tracking |

W0–W2. Ma trận mở phần xuất ZIP với tất cả mục được chọn sẵn. Người dùng có thể chọn tập con, xem số mục bắt buộc bị bỏ, rồi tải gói ghim đúng ID/phiên bản. Dùng lại snapshot pack v1/v2 đã xác minh, giữ đường dẫn asset/replay trong từng thư mục capture và ghi mapping trong manifest nhóm. Chỉ gói mục đã chọn, dùng một thư mục cho mọi mục chọn cùng CaptureRef. Tên thư mục dự phòng dựa trên hash cho ID cũ có ký tự/tên không an toàn. Không thêm store hay quyền, không nhúng báo cáo duyệt hoặc MHTML.

| Check | Kết quả |
|---|---|
| C01 | PASS Chromium. Tải ZIP đủ trong Studio với ảnh v1 và v2. Python kiểm CRC, hash ảnh/asset, đường dẫn tương đối và dùng chung một snapshot. Chromium mở replay offline có ảnh. ZIP chỉ có snapshot và ba tệp điều khiển nhóm. |
| C02 | PASS Chromium. Một tab thêm revision 2, tab đang mở revision 1 vẫn tải đúng revision 1. Gói một mục ghi rõ mục bắt buộc bị bỏ. Brief ghi viewport đo được, giả định breakpoint và cách kiểm lại. |
| C03 | PASS. Chromium từ chối lựa chọn rỗng/trùng/sai và asset đã khai báo nhưng mất bytes. Sau khi bỏ mục lỗi, tải được tập con còn hợp lệ. Node kiểm đúng ngưỡng UTF-8/binary, 128 MiB và 2.000 entry bằng dữ liệu biên. |
| C04 | PASS Chromium. Hủy và đổi route không tải ZIP. Ảnh và layout desktop 1440 px, mobile 390 px đã xem lại. Hồi quy snapshot pack 15/15, ma trận nhóm 4/4 và ghép cặp/duyệt 4/4. |

W3 dùng lại builder của snapshot pack để tạo file entries, áp dụng budget cho cả gói và đóng ZIP trong worker. Studio báo tiến độ xác minh, cho hủy và bỏ tải khi rời revision.

W4–W6 đóng hai lỗi. **M4-GROUP-PACK-BUG-01** là lỗi runtime khi đưa bundle legacy vào builder vốn nhận record v1 trực tiếp. W3 sửa bộ chuyển đổi và gói đầy đủ tải thành công. **M4-GROUP-PACK-BUG-02** là lỗi harness đọc `schemaVersion` và screenshot legacy ở tầng ngoài. W3 sửa trình đọc theo dạng public legacy có `record` lồng. Giữ dữ liệu mong đợi về SHA-256 và schema. [Lần đầu](../../../qa/artifacts/group-pack-initial-run.json) · [Ca kiểm cấu trúc legacy](../../../qa/artifacts/group-pack-legacy-check-run.json).

W5–W7 kiểm soát vòng đời hủy, khóa lần tải trong lúc đóng gói, kiểm đường dẫn an toàn cho capture ID cũ và rà tài nguyên tạm. Chromium 158.0.8127.18 đạt 4/4, ảnh/thư mục thử dùng profile tạm đã dọn. Node integration 11/11 và CSS lint app 0 lỗi/cảnh báo. [Báo cáo với SHA-256](../../../qa/artifacts/group-pack-report.json) · [Hồi quy](../../../qa/artifacts/group-pack-regressions/).

[ZIP mẫu đầy đủ](../../../qa/artifacts/group-pack-full.zip) · [ZIP mẫu một mục](../../../qa/artifacts/group-pack-subset.zip) · [Ảnh desktop](../../../qa/artifacts/group-pack-desktop.png) · [Ảnh mobile](../../../qa/artifacts/group-pack-mobile.png).

W8 PASS kỹ thuật trên fixture. Ngưỡng lớn được kiểm tại hàm tính budget, ZIP tải thật dùng fixture nhỏ. W9 chuyển sang QA sáu tổ hợp chụp M4 và nghiệm thu còn lại.
