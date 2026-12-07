# M2-REVIEW-LOOP — duyệt checklist và kiểm hai vòng sửa

| Trường | Giá trị |
|---|---|
| Owner | Codex |
| Status / resumeStage | PASS kỹ thuật trên fixture / W9 mở kiểm M3 |
| Nguồn | SDD 01 §2.2–2.3, 03 mục protocol, 04 §3.8, 11 §2.3–2.4 và 12-TC-12 |
| Phụ thuộc | M1-CAPTURE-V2, M2-STATIC-PAIR, M2-REPAIR-PACK đã PASS kỹ thuật |
| Scope | Xác nhận bản dựng cho báo cáo đã lưu, đọc lịch sử, chuyển sai khác sang cặp mới và kiểm hai vòng localhost |
| Allowlist | Studio so sánh và trình sửa, review record/repository, thông điệp Studio tới background, QA fixture và tài liệu bàn giao |

Ở W0–W1, Studio đã có checklist VIS-01…06, lưu snapshot và xuất ZIP, còn repository chỉ đọc hai trạng thái chưa duyệt. Schema hiện hành đã định nghĩa bản `accepted`. Bằng chứng nghiệm thu của người dùng trên section công việc và nháp tự lưu thuộc các bước riêng.

Ở W2–W3, Studio gọi `ACCEPT_REVIEW` bằng ID và SHA-256 của báo cáo. Worker chỉ nhận yêu cầu từ Studio, kiểm lại checklist, trạng thái issue và PNG rồi lưu quyết định thành phiên bản mới. Với mỗi bản dựng, tạo cặp mới dùng cùng bản gốc. Lệnh sao chép giữ nội dung issue, đặt trạng thái về Cần sửa và bỏ tọa độ cũ.

| Check | Kịch bản | Kết quả |
|---|---|---|
| C01 · 11-TC-04 | Ratio 0, checklist chưa xong hoặc fail, issue mở, cặp chỉ tham khảo, hash cũ, PNG sai byte | PASS trên Chromium 158 |
| C02 · 11-TC-05 | Duyệt rõ ràng, gửi lặp, mở lịch sử, sửa sau duyệt, kiểm SHA-256 và nguồn lỗi | PASS. Các phiên bản cũ giữ nguyên SHA-256 và ZIP khớp đúng cặp. |
| C03 · 11-TC-08, 12-TC-12 | Fixture gốc → ZIP → ba bản React/TS/CSS localhost qua hai lần sửa, ghi báo cáo, xuất gói và đối chiếu lịch sử | PASS. Hai lần chuyển issue đều đặt lại trạng thái và tọa độ. |
| C04 | Kiểm lại pairing, repair ZIP, retention và rà Studio desktop/mobile | PASS. Chromium pairing 5/5, repair ZIP 4/4, capture ZIP 15/15 trong bản sao cô lập, retention 45/45, Node protocol 12/12, integration 11/11 và 6 ca pixel. |

## Hai vòng sửa trên localhost

| Bản dựng fixture | Sửa từ vòng trước | Pixel sai khác / 168.000 |
|---|---|---:|
| Trước sửa | Gap 38 px và nhãn màu cam | 22.841 · 13,60% |
| Sau vòng 1 | Gap về 16 px | 4.630 · 2,76% |
| Sau vòng 2 | Màu nhãn khớp ảnh gốc | 0 · 0% |

Chạy `python -B qa/test_review_loop.py --dependencies <node_modules>` với React/React DOM 18.3.1 và TypeScript 5.9.3. Lần kiểm này dùng gói có sẵn trong bộ nhớ đệm npm. Fixture tạo profile riêng và dùng bản sao manifest có quyền chụp thử nghiệm. Báo cáo lưu ID và SHA-256 của từng cặp, capture, ảnh và báo cáo, cùng snapshot của quyết định thử nghiệm. [Báo cáo Chromium](../../../qa/artifacts/review-loop-report.json).

## W5–W9 và giới hạn

Rà hộp duyệt ở 1440 và 390 CSS px. Không có tràn ngang. Detector của Studio còn cảnh báo tương phản trong các vùng giao diện cũ. Hồ sơ Chromium và thư mục fixture đã được dọn. [Desktop](../../../qa/artifacts/review-loop-desktop.png) · [Mobile](../../../qa/artifacts/review-loop-mobile.png).

Đã cập nhật cầu nối VM và thao tác vào cặp/nhập vùng của fixture rồi kiểm lại. Một lần chạy capture ZIP trả `INTERNAL_ERROR` tại MHTML và không ghi được tệp báo cáo. Cùng mã nguồn đạt 15/15 khi chạy trong bản sao cô lập, gồm MHTML. [Lỗi cầu nối](../bugs/M2-REVIEW-LOOP-BUG-01.md) · [Lỗi thao tác fixture](../bugs/M2-REVIEW-LOOP-BUG-02.md).

Quyết định trong bằng chứng được bấm bằng tự động hóa trên fixture. Người dùng vẫn cần duyệt ảnh cho section công việc thực tế. W9 chuyển sang QA và nghiệm thu M3 theo SDD 12.
