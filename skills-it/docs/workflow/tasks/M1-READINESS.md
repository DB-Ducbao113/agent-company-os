# M1-READINESS — quan sát DOM đến thời điểm chụp ảnh

| Trường | Giá trị |
|---|---|
| Owner | Codex |
| Status / currentStage | PASS kỹ thuật / W8–W9 |
| Mốc, nguồn | M1, SDD 06 v0.2 §2.1–2.3 và 06-TC-03/04/05/06; SDD 04 v0.2 §3.4 |
| Phụ thuộc | M1-SCREENSHOT-FENCE, M1-REPLAY-FIDELITY và M1-LEGACY-PACK đã kiểm trên Chromium |
| Resume | W0–W1 cho Capture v2, environment và lease worker |

Capture trang và picker cần phân biệt ba trường hợp. Trang đủ điều kiện và không phát hiện thay đổi trong cửa sổ đo. Trang thiếu tín hiệu ổn định như ảnh lỗi hoặc nội dung động. Trang đổi DOM, scroll hoặc geometry trong cùng tài liệu. Tab, tài liệu hoặc root bị thay sẽ dừng lần chụp. Nếu geometry lệch lúc chụp, chỉ lưu dữ liệu chẩn đoán để tránh gắn PNG sai vùng.

Collector giữ root và observation có giới hạn đến khi worker kiểm lần cuối. Mỗi lần chụp theo ID và browser documentId. Trước khi có writer Capture v2, Studio hiển thị kết quả dưới `captureDiagnostics` của record v1 mới. Export v1 tiếp tục dùng projection hiện hành và đưa giới hạn vào warnings. Các bản v1 cũ vẫn xem được. Lease bền qua worker restart, environment đầy đủ, schema và commit resource của Capture v2 là task tiếp theo.

Allowlist gồm `extension/capture.js`, `extension/background.js`, `extension/studio.js`, QA readiness/capture/fidelity, artifacts và tracking liên quan. Dùng fingerprint report fidelity và ZIP làm checkpoint trước sửa vì thư mục chưa có Git.

| Check | Acceptance |
|---|---|
| 06-TC-03 | Ba rect cách nhau ít nhất 100 ms, font/ảnh sẵn sàng có thể stable. Ảnh lỗi hoặc quá hạn là uncertain. |
| 06-TC-04 | Đổi text giữ nguyên rect trong lúc screenshot được ghi changed. Scroll lệch geometry không kèm ảnh sai vùng. Thay root hoặc tài liệu dừng commit. |
| 06-TC-05/06 | Animation/canvas/video tạo uncertain. Picker không lẫn overlay. Hậu kiểm, timeout và lỗi giải phóng observer. |
| Regression | Export v1, replay demo trên 95%, native screenshot crop và kết quả legacy vẫn đọc được. |

W3 đã nối luồng chụp trang và picker với observer theo ID lần chụp và browser documentId, từ lúc chuẩn bị đến hậu kiểm. Worker vẫn dùng hàng đợi screenshot chung. Observer được giải phóng sau hậu kiểm hoặc khi hết hạn 25 giây. Khoảng chờ font/ảnh và chuẩn bị tối đa 5 giây, việc nhúng tài nguyên có ngân sách riêng. Cửa sổ đo xem tối đa 80 ảnh HTML có layout, các ảnh vượt ngân sách kiểm tra được ghi vào `timedOut`. Khi rect, khung nhìn hoặc scroll thay đổi, worker chỉ lưu dữ liệu chẩn đoán. Thay root/tab/document thì dừng commit.

W4 phát hiện ca kiểm thử ổn định dùng chung fixture cao với ca cuộn, làm Studio ưu tiên báo ảnh partial theo đúng code. Ca ổn định dùng fixture vừa khung, ca cuộn giữ nội dung cao. [Ghi lỗi harness](../bugs/M1-READINESS-BUG-01.md).

W5–W7 đã rà giới hạn observer, dọn timer/frame/listener, giữ projection và sandbox của legacy. [Readiness Chromium](../../../qa/artifacts/capture-readiness-report.json) đạt 9/9 trên Chromium 158.0.8127.18, gồm font lỗi và ảnh timeout thật. Ba ca đổi nguồn sau screenshot dùng hook điều khiển thời điểm thay đổi trên tài liệu thật. Không phát sinh capture sau lỗi thay root, chụp lại thành công. PROFILE và fixture cleanup, fingerprint nguồn cuối được ghi trong report.

Regression đạt [ZIP Chromium 8/8](../../../qa/artifacts/capture-pack-report.json), [bảy ca độ khớp 99,53–99,97% và năm kiểm tra tài nguyên](../../../qa/artifacts/replay-fidelity-report.json), cùng Node integration 11/11 và golden pixel 5/5. User acceptance còn mở. Readiness hiện là chẩn đoán của capture v1 mới trong Studio. API browser zoom, môi trường phiên, theo dõi thay đổi ngoài phép quan sát và gate pairing chính thức vẫn theo SDD 04/06/10.
