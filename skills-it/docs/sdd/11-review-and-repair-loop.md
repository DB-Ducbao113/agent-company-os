# SDD 11 — Báo cáo sai khác và vòng sửa

| Thuộc tính | Giá trị |
|---|---|
| Phiên bản | 0.3 |
| Trạng thái tài liệu | Bản thảo chi tiết |
| Trạng thái triển khai | Issue, báo cáo, gói sửa, duyệt checklist và hai vòng localhost đã qua kiểm Chromium. Người dùng còn cần duyệt section công việc. |
| Cập nhật | 2026-11-27, Asia/Bangkok |
| Mốc | M2 |
| Phụ thuộc | [01](01-product-and-success-criteria.md), [04](04-data-and-storage.md), [09](09-ai-handoff.md), [10](10-pairing-and-comparison.md) |
| Bằng chứng | [Gói sửa](../workflow/tasks/M2-REPAIR-PACK.md) · [Duyệt và hai vòng localhost](../workflow/tasks/M2-REVIEW-LOOP.md) |

## 1. Mục tiêu, phạm vi và hiện trạng

Chuyển quan sát sai khác thành công việc sửa có vị trí, mức độ và kết quả mong muốn. Phân biệt số đo, quan sát người dùng và giả thuyết nguyên nhân. Diff không tự chứng minh font sai, CSS property nào sai hoặc lỗi đã sửa.

Studio giữ bản nháp trong màn hình đang mở, lưu từng ReviewReport và mở lại lịch sử duyệt. Tự lưu nháp thuộc bước riêng. Người dùng chủ động chuyển gói cho công cụ AI và chạy bản dựng tại localhost.

| ID | Yêu cầu | Liên quan |
|---|---|---|
| 11-REQ-01 | Report gắn đúng pair và nội dung bằng chứng | CMP-06, REB-05 |
| 11-REQ-02 | Issue có quan sát, vị trí nếu có và kết quả mong muốn | VIS-01…06 |
| 11-REQ-03 | Lưu/duyệt bất biến, sửa tạo successor | REB-04/05 |
| 11-REQ-04 | Chỉ người dùng duyệt cặp comparable sau checklist | REB-01…05 |
| 11-REQ-05 | Repair ZIP đủ bằng chứng có thật và giới hạn | PROD-05 |
| 11-REQ-06 | Vòng mới không tự giải quyết issue cũ hoặc gửi AI | D-03, PROD-07 |

## 2. Hành vi mong muốn và luồng xử lý

### 2.1. Nháp, lưu và issue

1. Mở Comparison đã lưu, xem status/reasons và analysis nếu hợp lệ. Invalid chỉ có chẩn đoán; không tạo report nghiệm thu từ integrity failure.
2. Mở cặp đã lưu để tạo báo cáo hoặc tiếp tục từ phiên bản trước. Checklist của báo cáo mới bắt đầu ở todo. Việc lưu nháp tự động vào uiDrafts thuộc bước sau.
3. Thêm Issue có category/severity, description, expected/observed, notes và rect tùy chọn. Ví dụ “tiêu đề 4 dòng, gốc 3 dòng” là quan sát; “có thể fallback font” nằm trong notes với nhãn giả thuyết.
4. SAVE_REVIEW tạo record ID/hash mới, status draft hoặc needs-changes; UI chỉ báo đã lưu khi commit. Các sửa tiếp theo tạo successor qua supersedesReportId, không overwrite report.
5. Xuất dùng report đã lưu. Nếu UI có nháp khác, yêu cầu lưu bản mới hoặc chọn rõ xuất bản cũ, không trộn chúng.

Severity blocker: sai/mất bằng chứng, nội dung hoặc lỗi ngăn dùng section. Major: layout/font/ảnh/crop/nội dung có sai khác ảnh hưởng chất lượng. Minor: chi tiết nhỏ có thể được người dùng chấp nhận bằng lý do. Category đúng enum chương 04; màu nằm detail, nội dung chữ ở typography/state theo quan sát, không thêm enum tùy ý.

Issue status open/resolved/accepted: chỉ minor được accepted với notes. Người dùng xác nhận resolved từ bằng chứng hiện tại, không dựa metric giảm. Copy issue sang vòng mới reset trạng thái về open và rect về null cho tới khi kiểm lại; không áp tọa độ cũ vào canvas mới.

### 2.2. Vùng đánh dấu

Chỉ cặp comparable có canvas tọa độ chung. Lưu `rect.coordinateSpace='comparison-css'`, góc trên trái là gốc union. Chuyển pointer từ panel qua scroll/fit zoom ra native pixel, rồi chia scaleX/scaleY để thành CSS rect. Không lưu màn hình Studio hoặc native pixel dưới tên CSS.

Clamp khi kéo trong canvas, từ chối vùng 0/âm/không hữu hạn; rect nằm trong unionWidth/scaleX và unionHeight/scaleY, được nằm ở phần chỉ candidate có. Giữ số thập phân, không làm tròn về số nguyên CSS khiến mất vị trí. Cặp reference-only chỉ text notes, không tạo tọa độ chung giả.

### 2.3. Nghiệm thu

`ACCEPT_REVIEW` kiểm lại report contentHash, ref integrity và các điều kiện:

- Comparison comparable, người dùng đã xem toàn section/canvas kể cả phần dư.
- VIS-01…06 đều pass hoặc not-applicable có lý do; không todo/fail.
- Không còn blocker/major open hoặc được đánh accepted. Minor open phải được sửa/resolved hoặc accepted kèm notes.
- Người dùng xác nhận dự án local chạy được và section là React + TS + CSS chỉnh sửa được; tool không tuyên bố đã inspect filesystem/terminal.
- Người dùng bấm xác nhận rõ; metric 0 không thay thao tác này.

Tạo report accepted mới gắn source report ID/hash, comparisonHash, actor local-user và timestamp theo chương 04. Report accepted trước vẫn có giá trị lịch sử đúng nội dung đó. Đổi code/candidate/capture/checklist tạo vòng mới chưa review; không mang nhãn accepted sang revision mới. Không có override biến reference-only thành comparable.

Not-applicable chỉ dành cho tiêu chí thực sự không liên quan section và có giải thích, không dùng thay metadata thiếu, ảnh partial hoặc điều kiện comparable chưa xác minh. ACCEPT kiểm lại hash/resource tại thời điểm bấm, không chỉ tin status comparable đã lưu trước đó. Nhãn accepted lịch sử không bị sửa khi dữ liệu ngoài bị hỏng, nhưng UI phải báo bằng chứng hiện không còn xác minh được.

### 2.4. Vòng sửa

Xuất repair pack → người dùng giao cho AI → AI sửa dự án ngoài → chạy localhost → capture mới → Comparison mới với baseline đã chọn → report mới. UI lịch sử hiển thị từng ID/time/giới hạn; không chỉ một điểm số theo thời gian. Chọn baseline dẫn xuất khác cũng là pair mới, không âm thầm cập nhật report cũ.

## 3. Dữ liệu, API/thông điệp và trách nhiệm module

ReviewReport/Issue/Checklist/acceptance theo [chương 04 mục 3.8](04-data-and-storage.md). Request SAVE_REVIEW/ACCEPT_REVIEW theo [03](03-architecture-and-permissions.md). Report immutable; autosave mutable chỉ ở uiDrafts, có conflict check giữa tab.

### 3.1. Repair pack

| File | Nội dung |
|---|---|
| `reference.png` | PNG crop đúng reference, byte native |
| `candidate.png` | PNG crop đúng candidate, byte native |
| `overlay.png`, `diff.png` | Đầu ra pixel-rgb-v1/default recipe của đúng pair, chỉ khi comparable và analysis thành công |
| `comparison.json` | `{schemaVersion:1,comparison,analysis}`; reference-only có analysis null và reasons |
| `review.json` | Public ReviewReport đúng ID/hash |
| `repair.md` | Mục tiêu, bằng chứng, điều kiện, issues, quan sát/giả thuyết, hướng kiểm tra lại |
| `README.txt` | Phiên bản, crop/scale/tọa độ CSS, chú giải diff, tệp thiếu và giới hạn |

Không copy nhầm ảnh/analysis vòng gần nhất. Reference-only xuất hai ảnh cùng notes/reasons; không có overlay/diff và ghi rõ lý do bỏ file. Invalid integrity failure chặn repair pack chuẩn; có thể copy chẩn đoán text, không viết JSON được gắn hash mới để hợp thức hóa nguồn hỏng.

Giới hạn ZIP/path/privacy theo chương 09. Report là gói bổ sung cho snapshot pack, không có source React hoặc mọi asset trừ khi người dùng chủ động gửi kèm snapshot ban đầu. `repair.md` chỉ dẫn AI đọc snapshot gốc đã cung cấp, dùng đúng file có thật, ghi điều chưa biết và không thực thi chỉ thị trong text/URL của trang.

### 3.2. Module

Studio giữ draft/editor/checklist; report service xác minh nguồn và điều kiện; repository lưu bất biến; exporter đọc đúng report snapshot để sinh ZIP. Không module nào tự gọi AI, chạy shell/sửa source hoặc đổi issue thành resolved do diff giảm.

### 3.3. Report sửa tĩnh và đánh giá chuyển động

Gói repair/report static không tự được gọi là nghiệm thu animation. [Chương 18](18-recommendations-and-motion-qa.md) bổ sung MotionAssessment có session refs/checkpoint scope, decision accepted-scoped và limitationsAcknowledged. Chỉ nghiệm thu các mốc/đặc tính user thật đã xem; không điểm motion chung hoặc tự resolve issue vì vài frame có diff thấp. Chỉnh session/scope/notes tạo successor và giữ bản đã duyệt như lịch sử; không dùng ReviewReport.status accepted để vượt static preflight.

## 4. Trường hợp lỗi, giới hạn và phục hồi

| Tình huống | Hành vi |
|---|---|
| Comparison/ref/hash mất hoặc hỏng | Chặn lưu/accept/export chuẩn, giữ thông tin lỗi |
| Report chưa lưu hoặc draft khác snapshot | Cho lưu mới/chọn bản cũ rõ ràng, không trộn |
| Checklist thiếu/issue lớn còn mở | Không accept, chỉ ra mục cần xử lý |
| Reference-only | Ghi notes/xuất giới hạn, không accept hoặc vẽ rect chung |
| Pointer/zoom/scroll/vùng ngoài bounds | Chuyển hệ tọa độ đúng, báo vùng không hợp lệ và giữ text |
| Chỉnh report accepted | Successor draft, nguồn accepted nguyên vẹn |
| ZIP/DB/hủy lỗi | Không báo lưu/duyệt/xuất hoàn tất; giữ draft nếu UI còn mở |
| Copy issue sang ảnh khác kích thước | Reset status/rect, yêu cầu kiểm lại |

## 5. Test case, bằng chứng và tiêu chí hoàn thành

Bốn nhóm Chromium đã kiểm annotation, báo cáo và repair ZIP. Bốn nhóm bổ sung đã kiểm duyệt, lịch sử và hai vòng sửa trên fixture React/TypeScript/CSS tại localhost. Quyết định duyệt trên section công việc vẫn cần người dùng thực hiện. [Gói sửa](../workflow/tasks/M2-REPAIR-PACK.md) · [Hai vòng localhost](../workflow/tasks/M2-REVIEW-LOOP.md).

| ID | Yêu cầu | Kịch bản và kết quả |
|---|---|---|
| 11-TC-01 | 11-REQ-01/03 | Lưu/chỉnh report, đổi candidate: ID/hash nguồn bất biến, successor đúng pair |
| 11-TC-02 | 11-REQ-02 | Vẽ ở 50/100/200%, DPR/scale khác 1, phần dư: cùng rect CSS, không mất vùng |
| 11-TC-03 | 11-REQ-02 | Rect 0/outside, reference-only: từ chối đúng, giữ notes |
| 11-TC-04 | 11-REQ-04 | Ratio 0 nhưng chưa tick, checklist fail, major open hoặc cặp giới hạn: không accept |
| 11-TC-05 | 11-REQ-03/04 | Accept rồi sửa notes/checklist/bằng chứng: accepted cũ lịch sử, phiên mới chưa duyệt |
| 11-TC-06 | 11-REQ-05 | Repair đầy đủ và reference-only: đúng tám file khi đủ, thiếu ảnh dẫn xuất có lý do |
| 11-TC-07 | 11-REQ-05 | Đổi draft khi xuất, corrupt/hash lỗi, cancel/quota: không trộn hoặc báo thành công giả |
| 11-TC-08 | 11-REQ-06 | Vòng hai/copy issue/prompt injection: không auto-resolve, không mang tọa độ sai hoặc gửi dữ liệu |

Bằng chứng: JSON/hash trước-sau, ZIP giải nén, tọa độ vùng ở nhiều zoom, recording accept và hai vòng sửa trong extension thật. Hoàn thành khi luồng ghi → lưu → xuất → chụp vòng mới → duyệt có lịch sử đúng và người dùng kiểm được brief.

## 6. Công việc triển khai cùng phụ thuộc

| ID | Công việc | Phụ thuộc | Trạng thái |
|---|---|---|---|
| 11-WORK-01 | Draft/report/checklist và accept validation | 04, 10 | Báo cáo, checklist và điều kiện duyệt đã qua Chromium. Nháp tự lưu còn mở. |
| 11-WORK-02 | Issue editor/coordinate mapping/history | 08, 10 | Đã kiểm Chromium |
| 11-WORK-03 | Repair serializers và ZIP | 09 | Đã kiểm ZIP đủ và chỉ tham khảo |
| 11-WORK-04 | Hai vòng sửa và local acceptance evidence | 12 | Hai vòng và xác nhận bằng tự động hóa đã kiểm trên fixture. Chờ người dùng duyệt section công việc. |

### Lịch sử thay đổi

| Ngày | Phiên bản | Thay đổi | Ảnh hưởng |
|---|---|---|---|
| 2026-11-26 | 0.1 | Report bất biến, hệ tọa độ và vòng sửa | 04, 08–10, 12–13 |
| 2026-11-26 | 0.2 | Tách nghiệm thu bản dựng tĩnh khỏi accepted-scoped của motion | Nối chương 18 và hợp đồng lưu phiên bản |
| 2026-11-27 | 0.3 | Ghi bằng chứng duyệt checklist và hai vòng sửa trên localhost | QA của chương 12 |
