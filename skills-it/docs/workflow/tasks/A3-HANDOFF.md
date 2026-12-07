# A3-HANDOFF — đối chiếu chuyển động và bàn giao bằng chứng

| Trường | Giá trị |
|---|---|
| Status / resumeStage | PASS kỹ thuật và USER_ACCEPTED trong phạm vi đã ghi / W9 hoàn tất |
| Nguồn | SDD 18 §2.3–3.1, 18-TC-08/09/10 và 18-WORK-06, SDD 04 §3.12 |
| Phụ thuộc | A2-OBS-JOURNAL, A2-CHECKPOINT, A3-REVIEW |
| Allowlist | Export observation/motion review, Studio, bằng chứng A3, protocol/repository revision, hiệu ứng bản in Xưởng Mực, gói cài local và kiểm thử |

W0–W2 thấy bản hiện tại lưu assessment và tải ZIP từng session, nhưng thiếu gói đánh giá ghim cả hai phiên và thao tác mở bản sửa nối lịch sử. Tạo ZIP đã xác minh hash của assessment, hai phiên, hai analysis và ảnh mốc. Ghép phase đủ điều kiện vẫn dùng chẩn đoán tại mốc. Tạo bản sửa bất biến từ bản đã mở, giữ kết luận cũ. Chạy tự động với React/TypeScript Xưởng Mực và fixture phủ lỗi. Giữ quyết định nghiệm thu thực tế riêng.

W3–W8. Checkpoint PNG mới ghi số đo browser, renderer session, zoom và preferences tại mốc. Đánh giá lịch sử vẫn đọc được. Cặp mới thiếu số đo tại mốc chỉ tham khảo. Studio tải bản assessment đã mở cùng hai phiên và hai bản phân tích. Bản accepted còn có assessment gốc. Sửa một bản đã lưu ghi successor chưa duyệt. J16 kiểm ZIP, hash, sửa lịch sử và hai trường hợp lệch/thiếu môi trường. Chromium journal đạt 16/16. [Báo cáo](../../../qa/artifacts/a3-handoff-journal-report.json).

Runner build bản React/TypeScript Xưởng Mực đang có vào thư mục tạm, tải gói quan sát của nguồn rồi đối chiếu hai lần chụp. Pha 220 ms của hiệu ứng 440 ms tại 1440 × 900 CSS px có 0/507.780 pixel sai khác, MAE 0,00. Pha 110 ms chỉ tham khảo. Runner giữ phase trên hoạt ảnh thật của trang để kiểm kỹ thuật. ZIP nháp lưu bằng chứng trước lúc người dùng xác nhận. [Gói quan sát](../../../qa/artifacts/a3-xuong-muc/reference-observation.zip) · [Gói đánh giá nháp](../../../qa/artifacts/a3-xuong-muc/motion-review-draft.zip) · [Kết quả](../../../qa/artifacts/a3-xuong-muc/report.json).

Gói quan sát dùng như đầu vào cho tác nhân coding ngoài extension. Bằng chứng `fact_10` ghi WAAPI từ opacity 0,65 đến 1, easing ease-out, thời lượng 440 ms. Đưa các số đo đó vào cấu hình hiệu ứng TypeScript có thể sửa của Xưởng Mực, build sạch và chụp lại. Không upload dữ liệu mẫu. Kiểm hồi quy sáu cặp M4 trên nguồn cuối đạt 0 pixel sai khác. [Gói đầu vào đã đọc](../../../qa/artifacts/a3-xuong-muc/handoff-input.zip) · [M4 trên nguồn cuối](../../../qa/artifacts/final-handoff/m4-regression/report.json).

Gói cài local có quyền mặc định và SHA-256 từng tệp. Gói mã Xưởng Mực chạy `npm ci` và build ngoài cây nguồn, output trùng lần build trực tiếp. Chromium mở được gói extension trong profile sạch. [Gói cài](../../../qa/artifacts/final-handoff/rebuild-lens-local-0.1.0.zip) · [Mã nguồn Xưởng Mực](../../../qa/artifacts/final-handoff/xuong-muc-source.zip) · [Báo cáo bàn giao](../../../qa/artifacts/final-handoff/delivery-results.json).

## Bằng chứng cho đúng phạm vi nghiệm thu

| Nội dung | Phạm vi đã ghi |
|---|---|
| Section | Ảnh bản in Xưởng Mực, màu Vàng nghệ |
| Tương tác | Nút Vàng nghệ kích hoạt hiệu ứng opacity 440 ms |
| Mốc xem | 220 ms, Chromium 158.0.8127.18, 1440 × 900 CSS px, zoom 100% |
| Cặp tham khảo | Pha 220 ms so với 110 ms, thiếu tương ứng phase nên chỉ xem ảnh |
| Quyết định | `accepted-scoped` sau phản hồi “duyệt” của người dùng trong cuộc trao đổi |

[Nguồn 220 ms](../../../qa/artifacts/a3-xuong-muc/reference-220.png) · [Bản dựng 220 ms](../../../qa/artifacts/a3-xuong-muc/candidate-220.png) · [Bản dựng 110 ms](../../../qa/artifacts/a3-xuong-muc/candidate-110.png) · [Studio](../../../qa/artifacts/a3-xuong-muc/studio-review.png).

## Quyết định nghiệm thu

Người dùng xác nhận “duyệt” sau khi phạm vi được nêu là ảnh bản in Vàng nghệ ở mốc 220 ms, 1440 × 900 CSS px và zoom 100%. Bản nháp có ID `c8c66ce4-2b95-4799-b400-399fa1d27945`. Thao tác duyệt của Studio tạo bản kế tiếp `a562f0b0-7c72-4f1a-be30-892e514eb6be`, giữ nguyên hai session, hai mốc và mô tả phạm vi. Runner ghi kết quả trong profile Chromium riêng, đọc lại bản gốc và bản kế tiếp, rồi kiểm ZIP chứa đúng hai bản. [ZIP đã duyệt](../../../qa/artifacts/a3-xuong-muc/motion-review-accepted.zip) · [Quyết định JSON](../../../qa/artifacts/a3-xuong-muc/accepted-scope.json) · [Biên nhận SHA-256](../../../qa/artifacts/a3-xuong-muc/acceptance-receipt.json).

## Mở phiên nghiệm thu trong Studio

`python -B qa/review_a3_live.py --review-minutes 30` dựng bản localhost, tạo một phiên thử mới cùng phạm vi và mở Studio bằng profile riêng. Cả bản dựng và Studio có tab riêng. Khi người xem xác nhận trực tiếp trong Studio, runner kiểm bản accepted-scoped nối đúng ID/hash của bản nháp, sau đó lưu `accepted-scope.json` và ZIP đã duyệt. Giữ tab Studio mở đến khi ghi xong. Khi hết thời gian hoặc đóng tab, gói nháp vẫn có trong thư mục lần chạy riêng.

Chế độ `--check` đã chạy Chromium headless. Studio đọc lại đúng assessment nháp đã xuất, bản dựng localhost tải thành công và profile tạm đã dọn. Kiểm logic theo dõi quyết định xác nhận runner bỏ qua bản accepted không nối đúng nháp. [Báo cáo check](../../../qa/artifacts/a3-live-review/20261128T034506Z-7ad7ab55/report.json).

Chế độ `--test-ui` kiểm cùng luồng lưu quyết định ở profile QA riêng. Nút duyệt chỉ bật sau cả hai xác nhận. Runner đọc đúng successor và xác minh ZIP chứa quyết định cùng bản nháp gốc. Ca này ghi bằng chứng của tester với tiền tố `fixture-`. [Báo cáo kiểm đầu cuối](../../../qa/artifacts/a3-live-review-qa/20261128T034506Z-3fb873e9/report.json).
