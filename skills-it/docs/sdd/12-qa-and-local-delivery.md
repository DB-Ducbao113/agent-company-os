# SDD 12 — QA, nghiệm thu và bàn giao local

| Thuộc tính | Giá trị |
|---|---|
| Phiên bản | 0.2 |
| Trạng thái tài liệu | Bản thảo chi tiết; đây là chiến lược kiểm thử, không phải báo cáo đạt |
| Trạng thái triển khai | Test Node/fixture/harness prototype có sẵn; E2E extension và vòng so/sửa đích chưa xác minh |
| Cập nhật | 2026-11-26, Asia/Bangkok |
| Mốc | M3; QA đi cùng M0–M2 |
| Phụ thuộc | [01](01-product-and-success-criteria.md) và chương 02–11 |
| Bằng chứng | 11/11 test nền đã chạy đạt ngày 2026-11-26; mọi test mới dưới đây chưa chạy |

## 1. Mục tiêu, phạm vi và hiện trạng

Chứng minh vòng capture → bàn giao → capture localhost → so → report → sửa hoạt động trong extension thật, tách đúng mức độ bằng chứng. Bàn giao đầu dùng cá nhân/local, một viewport; chưa là phát hành Store hoặc cam kết mọi trang/viewport.

[qa/README.md](../../qa/README.md) và [VALIDATION.md](../../qa/VALIDATION.md) mô tả các lớp hiện có. `test_integration.mjs` kiểm production ZIP/worker bằng doubles và Python zipfile; `browser.html`/`verify_capture.py` kiểm module capture/replay trong trang fixture, không tự kiểm toàn toolbar/permission/worker. Lỗi browser ở lần bàn giao prototype trước chỉ là lịch sử, không chứng minh hiện tại không có Chrome.

| ID | Yêu cầu | Tiêu chí |
|---|---|---|
| 12-REQ-01 | Tách unit/doubles/fixture/extension thật/manual/duyệt ảnh | QA-01…04; không gộp “11/11” thành toàn hệ thống đạt |
| 12-REQ-02 | Regression có fixture và môi trường tái lập | Không phụ thuộc CDN bên ngoài để quyết định test bắt buộc |
| 12-REQ-03 | Quyền/activeTab/vòng đời browser có bằng chứng thật | Mock không thay user gesture hoặc permission dialog |
| 12-REQ-04 | Test gắn nguồn, môi trường và artifacts | Có thể truy đúng bản extension và input |
| 12-REQ-05 | Bàn giao local đã cài thử và có hướng dẫn phục hồi | Gói không phụ thuộc file dev ngoài allowlist |

## 2. Hành vi mong muốn và luồng xử lý

### 2.1. Các lớp kiểm chứng

| Lớp | Bằng chứng | Không thay thế |
|---|---|---|
| Unit/pure functions | Validator, canonical/hash, preflight và golden pixel math | Browser API/quyền/rendering |
| Integration doubles | Router/repository/export/crop trong các nhánh được mô phỏng | API Chrome thật |
| Browser fixture | DOM/CSS/font/crop/replay với fixture và browser version đã ghi | Toàn extension |
| E2E extension Chromium | UI extension, worker, DB, viewer, ZIP và trạng thái thực tế | Chrome stable cụ thể/người dùng duyệt hình ảnh |
| Chrome manual | Load unpacked, toolbar/user invocation, grant/deny/revoke, download, restart | Tự động bao phủ mọi regression |
| Review hình ảnh | Đúng section/cặp/viewport/trạng thái được xem | Responsive hoặc website chưa chạy |

### 2.2. Trình tự một lần QA

1. Cố định nguồn: commit nếu có Git; workspace giải nén không có Git dùng SHA-256 manifest của runtime. Ghi extension/schema/algorithm version.
2. Chạy test nền, unit/integration mới, manifest/import/JSON checks; lưu command, thời điểm, kết quả và lỗi đầy đủ.
3. Chạy local fixture origins, browser fixture và E2E persistent Chromium với profile test riêng.
4. Thực hiện luồng capture thật với user invocation và quyền thật; phần native UI không được runner điều khiển đáng tin cậy là checkpoint thủ công có log/recording. Không monkey-patch activeTab/permissions rồi báo phần đó đạt.
5. Xuất ZIP, giải nén bằng công cụ độc lập, xác minh CRC/hash/paths/offline replay; capture candidate cùng phiên, preflight/diff/report, xuất repair pack.
6. Chạy vòng hai, kiểm storage retention/immutability và các negative cases; kiểm Chrome manual bằng đúng runtime package.
7. Người dùng duyệt fixture và ít nhất một section công việc thực tế được phép thu; lưu checklist/kết luận đúng cặp.
8. Báo cáo riêng từng lớp: Đạt, Không đạt, Chưa chạy, Bị chặn hoặc Chưa xác minh. Không chỉ giữ lần retry xanh, bỏ lịch sử lỗi.

Regression tự động dùng fixture bản dựng có sẵn, không cần gọi AI. Một lần bàn giao AI ngoài thực tế được ghi riêng để kiểm workflow, không được suy ra model luôn tạo code đúng.

### 2.3. Cổng M3

Theo checklist M3 ở chương 01: test bắt buộc của chức năng đã triển khai đạt, browser thật/manual permissions/download đã kiểm, snapshot/repair ZIP đọc được, hai vòng sửa có lịch sử, user review có phạm vi và giới hạn. Lỗi môi trường có thể chặn một phần; phần đó giữ chưa xác minh, không thay bằng HTTP smoke hoặc test doubles. Chỉ phần tài liệu hoàn thành không mở cổng M3.

## 3. Dữ liệu, API/thông điệp và trách nhiệm module

### 3.1. Hạ tầng và lệnh

Khi triển khai, thêm package phát triển tại project root, giữ runtime extension không cần build. Chọn `@playwright/test` và bundled Chromium có version pin trong lockfile. E2E dùng `launchPersistentContext`, `channel:'chromium'`, profile riêng và `--disable-extensions-except`/`--load-extension` trỏ đúng runtime. Lấy extension ID từ service worker, không hardcode ID máy cá nhân.

Playwright hướng dẫn persistent Chromium và lưu ý Chrome/Edge đóng gói đã bỏ CLI flags sideload; dùng bundled Chromium cho tự động và Load unpacked trong Chrome thật cho manual. [Playwright Chrome extensions](https://playwright.dev/docs/chrome-extensions). Worker có thể bị dừng; không dùng thời điểm worker mới làm rendererSessionId mới. [Chrome lifecycle](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle).

| Lệnh | Trạng thái/chức năng |
|---|---|
| `node qa/test_integration.mjs` | Hiện có; baseline ZIP/worker doubles |
| `python -m http.server 8765 --bind 127.0.0.1` rồi mở `/qa/browser.html` | Hiện có; click harness, không toàn extension |
| `python qa/verify_capture.py --browser <path>` | Hiện có; browser module/ảnh fixture, không kiểm sideload extension |
| `npm.cmd test` | Cần bổ sung; baseline và unit/integration mới |
| `npm.cmd run test:e2e` | Cần bổ sung; các phần E2E tự động của extension |
| `npm.cmd run test:e2e:headed` | Cần bổ sung; cùng suite có giao diện và checkpoint user gesture/native permissions |
| `npm.cmd run package:check` | Cần bổ sung; allowlist/manifest/import/hash và kiểm gói local |

Không sửa manifest bàn giao để thêm quyền rộng chỉ làm test xanh. Phần thực sự chưa tự động hóa giữ nhãn manual-required; chạy checkpoint toolbar/grant/deny/revoke trong Chrome và ghi bằng chứng. Trang `popup.html` mở trực tiếp không tự chứng minh activeTab đã được cấp. Không cài dependency/browser chỉ để viết SDD; lệnh cài Chromium trong giai đoạn triển khai là `npx.cmd playwright install chromium`.

### 3.2. Fixture và traceability

Fixture tổng hợp dùng asset local có quyền, hai loopback origin/port do harness cấp, font và ảnh cố định, canary form không nhạy cảm. Positive fixture đợi readiness; negative fixture cố ý giữ animation/chậm/HTTP lỗi, không tắt chúng rồi nhận là tool xử lý được.

| Nhóm | Case chương 01 | Chương/test sở hữu |
|---|---|---|
| DOM/layout/ancestor/unsupported/form | TC-01/06/07 | 05, 08 |
| Crop/partial/readiness/tab/viewport | TC-02/04/05 | 03, 06 |
| Asset/quyền/font/offline | TC-03 | 07, 09 |
| Pair/math/mismatch | TC-08/09/10 | 10 |
| Retention/xóa/legacy | TC-11/13/14 | 04, 08 |
| Bàn giao, sửa, checklist/approval | TC-12 | 02, 09, 11, 12 |

### 3.3. Bằng chứng và gói local

Run evidence ở `qa/artifacts/<run-id>/`: source manifest, environment JSON, commands/logs, per-test status, native PNG/ZIP/JSON và đường dẫn recording/screenshot UI. Run ID gồm UTC timestamp và suffix ngẫu nhiên; UI có thể hiển thị Asia/Bangkok. Không tự upload artifacts hoặc đưa browser profile/capture riêng vào source.

Environment ghi OS/browser/version thực, viewport/DPR/zoom, preferences, fixture ID, rendererSessionId, extension/schema/algorithm version; chưa biết ghi null. QA metadata mới không sửa Capture cũ. Snapshot/report refs là ID/hash để đối chiếu artifacts.

Gói local đích `rebuild-lens-local-<version>.zip` chỉ chứa `extension/` gồm manifest/imports/icons/runtime assets, `INSTALL_LOCAL.md`, `VERSION.txt`, `manifest.sha256` và LICENSE. INSTALL riêng dùng đường dẫn thực có trong gói, không bê nguyên link README tới tài liệu/qa không đóng gói. Không có node_modules/profile/database/key/token/cache hoặc capture artifacts.

Hướng dẫn: load unpacked thư mục extension; quyền mặc định/optional; capture và localhost; export/so/sửa; giới hạn; log/retry; quản lý dữ liệu; phiên browser đã test. ZIP capture là gói dẫn chứng/tái sử dụng, **chưa phải backup có chức năng restore** vì core chưa có import. Nâng DB phải thử trên profile bản sao; không hướng dẫn downgrade extension cũ đè DB mới hoặc reset database để chữa lỗi.

### 3.4. QA nhánh phân tích A1–A3

Bổ sung fixtures và cổng ở [chương 18](18-recommendations-and-motion-qa.md): auto scan grant/deny/revoke/port scope; video intrinsic/frame/adaptive; CSS/WAAPI/scroll; CSS3D/canvas2D/WebGL/WebGPU/worker/video3D; no API probe/no media control/no upload; bounded observation/hidden gaps/teardown; analysis ZIP/hash và MotionAssessment. Unknown và inferred đếm riêng với measured false positives, không báo độ chính xác toàn internet.

Kiểm hiệu năng có baseline cùng fixture/máy/browser, lưu CPU/wall/Long Tasks/memory/listener counts. Đo callback/sampler không chứng minh FPS nguồn video. A1/A2 có báo cáo phần chạy/chưa chạy riêng; Static M3, responsive M4 và A3 có cổng nghiệm thu khác nhau, không dùng một cổng pass thay cả sản phẩm. INSTALL phải giải thích quyền autorun và cách Stop/Tắt site/Quản lý dữ liệu audit trước bàn giao.

## 4. Trường hợp lỗi, giới hạn và phục hồi

| Tình huống | Kết quả phải ghi và hành động |
|---|---|
| Thiếu browser binary/fixture server/port | Lỗi hạ tầng, E2E chưa xác minh; cài/đổi port đúng giai đoạn triển khai |
| Extension load/import lỗi | Giữ manifest/log/runtime hash; không thay bằng mock để báo E2E đạt |
| User gesture/native permission chưa tự động được | Checkpoint manual, không giả grant và bỏ qua bằng chứng |
| Snapshot khác baseline | Điều tra môi trường/nguồn, không tự update expected output |
| Worker/message/timeout/quota | Kiểm job/ref/transaction, log failure và retry; không reset dữ liệu |
| Upgrade bị chặn/profile cũ | Đóng connection/reload, dùng profile bản sao để kiểm; không xóa browser profile cá nhân |
| Artifact có dữ liệu riêng | Giữ local, xem lại trước chia sẻ, không âm thầm sửa bằng chứng rồi giữ hash cũ |
| Gói thiếu file/installation fail | Không bàn giao như bản đã kiểm; sửa allowlist và kiểm đúng ZIP mới |

## 5. Test case, bằng chứng và tiêu chí hoàn thành

Ma trận sau là **test dự kiến, chưa chạy**; không là kết quả 11/11 baseline.

| ID | Yêu cầu | Kịch bản và bằng chứng cần có |
|---|---|---|
| 12-TC-01 | 12-REQ-01/05 | Cài unpacked/gói trong profile sạch; runtime/import/icon/popup/Studio hoạt động |
| 12-TC-02 | 12-REQ-02 | DOM/font/ảnh/ancestor/pseudo và DPR/zoom/partial: fixture snapshot/PNG xác minh được |
| 12-TC-03 | 12-REQ-03 | ActiveTab user invocation/grant/deny/revoke/font CDN mới: recording UI và network thật |
| 12-TC-04 | 12-REQ-01/02 | Readiness/text mutation/scroll/root/tab/nav và unsupported: nhãn đúng, không stable giả |
| 12-TC-05 | 12-REQ-02 | Credential/MIME/byte/timeouts và SVG/prompt injection: lỗi đúng, không side effect |
| 12-TC-06 | 12-REQ-01 | Replay script/form/network, mở offline: CSP/sandbox thật và request assertions |
| 12-TC-07 | 12-REQ-04 | Snapshot chuẩn/diagnostic/repair ZIP: giải nén, CRC/path/hash/schema/mapping đúng |
| 12-TC-08 | 12-REQ-02 | Golden alpha/threshold/union và mismatch: expected metric/status chính xác |
| 12-TC-09 | 12-REQ-03 | Worker restart/browser restart/duplicate request/cancel: session/job/commit đúng |
| 12-TC-10 | 12-REQ-01 | DB v1 upgrade/hash corrupt/quota/>5 snapshots/ref deletion: không mất baseline |
| 12-TC-11 | 12-REQ-04 | Annotation CSS ở nhiều zoom và accept/edit/history: đúng tọa độ, nội dung cũ bất biến |
| 12-TC-12 | 12-REQ-04 | Hai vòng sửa bằng fixture: capture→ZIP→candidate→pair→report→repair và vòng mới có đủ refs |
| 12-TC-13 | 12-REQ-01 | Người dùng duyệt fixture và section thực tế: xem đủ section, checklist/giới hạn/quyết định có evidence |
| 12-TC-14 | 12-REQ-05 | INSTALL/package sạch/nâng phiên bản/retry: không cần file ngoài gói hoặc reset DB |

Chỉ đánh Đạt cho test đã thực hiện có bằng chứng. Unit/golden math không thay phần browser; ảnh thumbnail/đầu section không thay xem toàn ảnh và phần dư. Acceptance bản dựng là quyết định đúng một cặp theo REB-*, không phải “tool luôn clone chính xác”.

## 6. Công việc triển khai cùng phụ thuộc

| ID | Công việc | Phụ thuộc | Trạng thái |
|---|---|---|---|
| 12-WORK-01 | Fixture local/golden data và nguồn hash | 02–11 | Chưa bắt đầu |
| 12-WORK-02 | Unit/integration mới, giữ baseline hiện có | 03–11 | Chưa bắt đầu |
| 12-WORK-03 | Persistent Chromium/E2E/artifact collector và manual checkpoints | 12-WORK-01 | Chưa bắt đầu |
| 12-WORK-04 | Chạy toàn trình/Chrome manual/review ảnh | 12-WORK-02/03 | Chưa bắt đầu |
| 12-WORK-05 | Package/INSTALL/manifest và cài profile sạch | 12-WORK-04 | Chưa bắt đầu |
| 12-WORK-06 | Báo cáo cuối từng lớp, giới hạn và quyết định M3 | 12-WORK-05 | Chưa bắt đầu |

### Lịch sử thay đổi

| Ngày | Phiên bản | Thay đổi | Ảnh hưởng |
|---|---|---|---|
| 2026-11-26 | 0.1 | Ma trận QA và bàn giao local đích | M3, điều kiện mở M4 ở chương 13 |
| 2026-11-26 | 0.2 | Bổ sung QA A1–A3, fixture âm tính, hiệu năng và kiểm tra không gây tác động trang | Nghiệm thu riêng nhánh chương 14–18 |
