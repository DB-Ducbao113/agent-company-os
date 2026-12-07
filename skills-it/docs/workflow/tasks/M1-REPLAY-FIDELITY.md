# M1-REPLAY-FIDELITY — tái hiện demo và kiểm độ khớp trên 95%

| Trường | Giá trị |
|---|---|
| Owner | Codex |
| Status / currentStage | PASS / W8–W9, phạm vi fixture |
| Milestone | M1 replay, kiểm ảnh phục vụ yêu cầu người dùng ngày 2026-11-27 |
| SDD nguồn | 05 v0.2 REQ-02/03, 07 v0.2 REQ-01/02/03/06, 08 v0.2 REQ-03/04, 10 v0.2 REQ-03/04 |
| Phụ thuộc | M1-LEGACY-PACK, M1-SCREENSHOT-FENCE và M2-PIXELS đã có evidence fixture |
| Resume stage | W3 sửa collector sau baseline, W4 Chromium rồi W5/W7 review và regression |

## W0–W2

Người dùng yêu cầu đọc tiến độ và nâng chất lượng HTML của demo Xưởng Mực lên trên 95%. Studio hiện ghi scale hiển thị thành `69% · đúng khung nhìn`. Nguồn studio.js chứng minh đây là transform xem trước. Collector hiện thay mọi URL ngoài bằng placeholder cho đến khi nhúng thủ công. Ảnh người dùng gửi có vùng minh họa trống. Body được clone bằng thẻ body trong container và style của wrapper có thể ghi đè root.

Allowlist gồm `extension/capture.js`, `extension/background.js`, `extension/studio.js`, QA fidelity mới, artifacts của checks liên quan, task này, bug liên quan, SDD07 bổ sung hành vi nhúng lúc capture, TASKS/EXECUTION_LOG/PRODUCT_GOAL và README_VI mô tả đúng kết quả. Không có Git, fingerprint SHA-256 được lưu trong report baseline và final.

Nhúng lúc capture chỉ đọc asset đã phát hiện tại cùng origin với source hoặc blob còn sống. Fetch trong source context, omit credentials, no referrer, redirect error, timeout 4 giây cả lượt, 6 MiB/asset và 8 MiB lượt nhúng sớm. Cross-origin tiếp tục qua thao tác cấp quyền Studio. Các bản cũ vẫn đọc được qua adapter hiện hành. Nếu không tải được, giữ URL/reason cùng cảnh báo. Với file HTML local, canvas và fetch của source context đều bị Chromium chặn trong probe. Worker kiểm file access và URL ảnh đối chiếu `document.images` tại documentId browser sở hữu, đọc byte gốc có giới hạn rồi rewrite trước screenshot/commit. SDD07 ghi nhận nhánh này.

## Acceptance và checks

- Tái hiện baseline trên Chromium, giữ ảnh và metric trước sửa.
- Demo hai palette tại 1521×1000 và 390×844. Source được chụp qua worker production, replay là HTML DOM độc lập. Cùng Chromium/DPR/viewport. Đo native PNG bằng `pixel-rgb-v1`, tỷ lệ pixel khớp là `100 × (1 − changedPx / unionPx)`, một pixel đổi khi bất kỳ kênh RGB lệch trên 16. Mỗi ca phải >95%, kèm MAE và ảnh diff.
- Kiểm thêm root body với padding, rem và pseudo, selection section, tài nguyên CSS/font/blob, cùng-origin lỗi MIME/quota, cross-origin giữ tường minh, ZIP offline và iframe sandbox.
- Chạy capture-pack và integration/pixel hiện hành. Không đổi golden hay ngưỡng pixel để đạt mục tiêu.
- Fixture cấp quyền chụp trên loopback trong manifest bản sao. Báo cáo rõ phạm vi kỹ thuật và phần nghiệm thu người dùng.

## W3–W9

Baseline giữ tại [replay-baseline-report.json](../../../qa/artifacts/replay-baseline-report.json). Final giữ tại [replay-fidelity-report.json](../../../qa/artifacts/replay-fidelity-report.json), có SHA-256 các nguồn, browser version, PNG nguồn/replay/diff và screenshot Studio từng ca.

| Ca | Pixel khớp sau sửa |
|---|---|
| Desktop hồng/vàng, 1521×1000, selection 1521×795 | 99,9667% mỗi ca |
| Mobile hồng/vàng, 390×844 | 99,8353% mỗi ca |
| Demo mở bằng file HTML local | 99,9667% |
| Body có font riêng/blob/pseudo/padding/rem | 99,6416% |
| Section chọn qua picker, có cùng tài nguyên | 99,5349% |

Chromium 158.0.8127.18, DPR 1. Bảy ca đạt >95%, không có request HTTP(S) từ replay. Iframe Studio giữ sandbox rỗng, ảnh decode được. Bộ policy xác nhận source fetch omit cookie/referrer, cross-origin giữ manual flow, query nhạy cảm bị loại, MIME sai và ảnh >6 MiB giữ lỗi. URL file chỉ có trong payload, vắng trong source document, giữ external và không được nhúng. Fixture dùng all_urls trong bản sao manifest phục vụ screenshot automation, production manifest giữ bộ quyền hiện hành.

Clean đã review ba file runtime trong allowlist, reuse bounded body reader và URL rewrite, không có listener/timer mới cần teardown ngoài AbortSignal timeout. Hồ sơ Chromium, server và fixture tạm được dọn bởi helper, sourceHashes ổn định trong lần final. `node --test qa/test_integration.mjs qa/test_pixel_difference.mjs` đạt 11 checks và 5 golden. `python qa/test_capture_pack.py` final đạt 8/8 trên cùng nguồn sau sửa. Bug [BUG-01](../bugs/M1-REPLAY-FIDELITY-BUG-01.md) đóng.

Một lần recheck policy thấy DevTools trả header referer của resource dùng cache. Fetch nhúng sớm dùng no-store như worker, recheck có cookie canary xác nhận request omit cookie/referrer. Lượt final và fingerprint nguồn ở report.

USER_ACCEPTED chưa có. Kết quả là tỷ lệ pixel trong các ca tĩnh đã ghi, toàn bộ sản phẩm còn các gate trong PRODUCT_GOAL. Bản chụp cũ giữ dữ liệu đã có. Cần reload extension và chụp mới để áp dụng collector mới. W9 tiếp tục Capture v2/readiness rồi pairing tĩnh M2 và repair pack theo board.
