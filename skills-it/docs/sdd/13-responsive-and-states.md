# SDD 13 — Responsive và nhiều trạng thái

| Thuộc tính | Giá trị |
|---|---|
| Phiên bản | 0.3 |
| Trạng thái tài liệu | Bản thảo chi tiết của mốc tiếp theo |
| Trạng thái triển khai | Repository CaptureGroup, trình sửa, ma trận, ghép cặp, tổng hợp duyệt, ZIP nhóm và QA sáu tổ hợp đã kiểm Chromium. |
| Cập nhật | 2026-11-27, Asia/Bangkok |
| Mốc | M4; chỉ triển khai sau khi M3 có bằng chứng nghiệm thu |
| Phụ thuộc | [04](04-data-and-storage.md), [06](06-screenshot-and-consistency.md), [09](09-ai-handoff.md), [10](10-pairing-and-comparison.md), [11](11-review-and-repair-loop.md), [12](12-qa-and-local-delivery.md) |
| Bằng chứng | [Repository và giữ nguồn](../workflow/tasks/M4-CAPTURE-GROUP.md) · [Trình sửa, ma trận và lịch sử](../workflow/tasks/M4-GROUP-STUDIO.md) · [Ghép cặp và duyệt](../workflow/tasks/M4-GROUP-REVIEW.md) · [ZIP nhóm](../workflow/tasks/M4-GROUP-PACK.md) |

## 1. Mục tiêu, phạm vi và hiện trạng

Gom cùng section thành bộ tham chiếu ở nhiều viewport/trạng thái đã chụp riêng. Capture vẫn độc lập và bất biến; group chỉ tổ chức bằng chứng. Vài ảnh không chứng minh breakpoint gốc hoặc chất lượng ở mọi độ rộng.

Baseline prototype chỉ quản lý capture riêng; chưa có group/matrix. User chuẩn bị menu/modal/tab/hover thủ công rồi chụp. Core M4 không crawl website, đăng nhập, click chuỗi tương tác hoặc nội suy responsive tự động.

| ID | Yêu cầu | Kết quả |
|---|---|---|
| 13-REQ-01 | Gom nhóm thủ công cùng section | Người dùng xác nhận nội dung, không auto-match selector/hostname |
| 13-REQ-02 | Mỗi variant giữ viewport/state và reference riêng | Nhãn không thay số đo thật |
| 13-REQ-03 | Review/eligibility vẫn theo từng cặp | Không lấy trung bình score để duyệt responsive |
| 13-REQ-04 | Group revision giữ lịch sử và bảo vệ refs | Đổi baseline không sửa accepted cũ |
| 13-REQ-05 | Gói nhóm nêu độ phủ và phần suy luận | AI biết viewport/trạng thái nào chưa có ảnh |

## 2. Hành vi mong muốn và luồng xử lý

### 2.1. Tạo và sửa nhóm

1. Chọn một capture, tạo nhóm với label và notes xác định section. Một capture không được gọi là bộ responsive hoàn chỉnh.
2. Thêm variant: chọn reference từ danh sách, xem thumbnail/URL/rect/viewport/readiness rồi xác nhận cùng section. Viewport width/height lấy từ capture, không cho gõ nhãn giả số đo.
3. Đặt label, stateLabel (mặc định default), preparationNotes và required. Ví dụ `menu-open` có ghi chú người dùng mở menu trước chọn vùng.
4. Lưu qua `saveGroupRevision`: group ID không đổi, revision tăng, record mới bất biến. Mỗi variant có đúng một reference hiện hành; đổi reference tạo revision mới, giữ lịch sử.
5. Không cho hai variant cùng width/height/stateLabel trong một revision. Muốn hai trạng thái khác nhau phải đặt stateLabel có ý nghĩa; không tự chọn ảnh mới nhất làm chuẩn.

Một capture có thể thuộc nhiều nhóm. Candidate không là thành viên reference bị gán vai trò ngầm: Comparison trỏ groupId/groupRevision/variantId cùng candidate rõ ràng. Không chép nhãn tổ chức vào Capture.

Giới hạn input đích: label nhóm/variant 1–120 ký tự, stateLabel 1–80, notes/preparationNotes tối đa 4.000 ký tự mỗi trường, tối đa 30 variant mỗi revision. Trim khoảng trắng ở đầu/cuối trước validation, không sửa text nội bộ hoặc suy diễn nhãn. Đây là giới hạn app; quá mức trả lỗi để người dùng sửa, không cắt ngầm.

### 2.2. Capture nhiều viewport/trạng thái

Người dùng đổi cửa sổ/devtools và trạng thái trên trang rồi dùng luồng capture hiện có, tự gán vào nhóm. Cấu trúc DOM có thể khác ở mobile; cùng selector không chứng minh cùng section và selector khác không tự loại.

Width 390/768/1440 CSS px là preset kiểm tra, không breakpoint khôi phục. Fixture M4 dùng height 844/1024/900 tương ứng; section chọn cho test phải đủ nhỏ nằm trọn từng viewport. Người dùng có thể thêm độ rộng khác, nhưng acceptance chỉ gắn điều kiện đã ghi.

Hover/focus có thể mất khi click picker; readiness/ảnh phải phản ánh trạng thái thật. Nếu không chụp được trạng thái mong muốn thì để thiếu tham chiếu, không dùng ảnh khác rồi sửa nhãn. Tool không ép pseudo state bằng debugger hoặc tự click để lách giới hạn.

### 2.3. Ma trận và nghiệm thu nhóm

Matrix hiển thị reference, viewport/state, required, giới hạn, các comparison theo đúng group revision và review của từng variant. Trong trình sửa, ô dự kiến thiếu nguồn hiển thị **Chưa có capture**. Phải gắn nguồn trước khi lưu nếu ô đó được đánh dấu bắt buộc. Ô tùy chọn trống nằm ngoài phạm vi revision cho tới khi gắn nguồn và lưu. Mọi variant đã lưu có một `CaptureRef` như chương 04. Nếu ref đã lưu bị mất hay hỏng, hiển thị **Không xác minh được ảnh nguồn** và chặn duyệt cho ô đó. Giữ nhãn riêng cho partial/v1/unknown.

Chọn variant mở luồng chapter 10. Trùng nhãn không bỏ qua viewport/DPR/session/readiness preflight. Xem các viewport cạnh nhau để khảo sát chỉ là view; không pixel diff giữa độ rộng khác nhau hoặc kéo ảnh cho khớp.

Đánh giá nhóm hiện tại tính từ các variant required của đúng revision. Chỉ ghi **“Đã duyệt các mục bắt buộc của bộ tham chiếu”** khi revision có ít nhất một mục bắt buộc và tất cả mục bắt buộc đều có cặp comparable và report accepted tương ứng. Người dùng chọn rõ report hiện hành nếu có nhiều vòng. UI hiển thị số mục, viewport và trạng thái đã xem trong phạm vi revision.

Studio lưu ID báo cáo do người dùng chọn trong dữ liệu giao diện của trình duyệt, theo `groupId/groupRevision/variantId`. Khi đọc ma trận, Studio xác minh lại cặp ảnh, mã băm báo cáo và mối liên hệ với báo cáo nguồn của quyết định duyệt. Có thể ghép thêm cặp từ một revision cũ, với ảnh nguồn và nội dung revision đó giữ bất biến.

Đổi thành viên/baseline/required tạo revision mới cần review phần bị ảnh hưởng. Report cũ không bị rút hoặc đổi nội dung; user có thể xem lịch sử revision trước. Không tự mang nhãn đã duyệt sang revision mới chỉ vì tên variant không đổi.

## 3. Dữ liệu, API/thông điệp và trách nhiệm module

CaptureGroup/groups store/revision đúng [chương 04 mục 3.9–3.10](04-data-and-storage.md); store được dự phòng trong DB v2 nhưng tính năng chỉ bật M4. Không có migration còn để người triển khai tự đoán. Studio dùng `saveGroupRevision` qua repository chung, optimistic check revision hiện tại; save xung đột báo lỗi, không overwrite.

Mở comparison truyền `groupId`, `groupRevision`, `variantId` cùng CaptureRef và stateConfirmed theo chương 03. Validator kiểm reference của variant đúng group revision, không gán pair vào variant có ref khác. Nhóm không chứa bản sao mutable của Capture/ReviewReport.

### 3.1. Gói nhóm

| Path | Nội dung |
|---|---|
| `group.json` | `{schemaVersion:1,group,selectedVariantIds,coverage,limitations}` của revision cố định |
| `README.txt` | Thứ tự đọc, viewport/state đã có và mục không có, cách chụp lại |
| `rebuild.md` | Brief nhóm React + TS + CSS, so sánh từng viewport và đánh dấu breakpoint/hành vi suy luận |
| `captures/<captureId>/...` | Snapshot pack chapter 09 cho từng reference được chọn, dedupe theo capture ID |

Không trộn CSS/assets giữa capture thành một snapshot tổng hợp. Dedupe file trong từng snapshot pack; không đổi relative mapping bằng cách di chuyển asset xuyên thư mục. Replay self-contained vẫn chặn mạng.

`coverage.variants` ghi `snapshotPath` cho từng mục đã chọn. Capture ID cũ có tên thư mục không an toàn dùng `captures/~<contentHash>`. Bản ghi và hash nguồn giữ nguyên trong gói. `coverage.omittedRequiredVariants` ghi các mục bắt buộc bị bỏ cùng khung nhìn và trạng thái.

Áp dụng ZIP 128 MiB/2.000 entry theo chương 09. Nếu chỉ xuất subset, coverage/README ghi rõ selected và omitted required variants; export subset không đổi nhóm gốc hoặc biến độ phủ thiếu thành hoàn chỉnh. Resource integrity failure của một mục dừng tạo gói hoàn tất, không tự bỏ mục mà giữ tên gói đầy đủ. Export nhóm tham chiếu không tự kèm repair/history; người dùng xuất repair pack riêng theo chapter 11 khi cần.

Từ lúc mở variant/tạo report/xuất, pin groupId+groupRevision và các refs đã chọn. Không đọc lại revision mới nhất giữa tác vụ để thay dữ liệu đang dùng; các thay đổi nhóm ở tab khác chỉ được thông báo cho thao tác tiếp theo.

### 3.2. Module

Group repository lưu revision/ref checks; editor quản lý label/state/required; matrix đọc coverage; comparison launcher chọn đúng pair; aggregator chỉ tổng hợp accepted có thật; exporter giữ từng snapshot và viết brief giới hạn. Xóa nhóm chỉ xóa liên kết/revision được phép, không cascade capture/cặp/report. Comparison tham chiếu một revision ngăn xóa revision đó cho đến khi user xử lý tham chiếu rõ.

### 3.3. Phạm vi audit theo viewport

Phân tích trang [14–18](14-page-design-analysis.md) có thể chạy A1/A2 trước M4. CaptureGroup chương này vẫn chỉ chứa CaptureRefs static và không được ngầm đổi thành nhóm PageAnalysis/ObservationSession. Analysis ở các viewport khác là snapshot độc lập, không nội suy breakpoints/engine hoặc suy state từ nhóm. Gói audit liệt kê viewport/time coverage thực; thêm motion grouping cross-viewport sẽ cần version contract riêng thay vì ép session vào CaptureGroup hiện tại.

## 4. Trường hợp lỗi, giới hạn và phục hồi

| Tình huống | Hành vi |
|---|---|
| Nhầm section/baseline | Gỡ/thay bằng revision mới, giữ nguồn/lịch sử |
| Nhãn viewport khác metadata hoặc duplicate variant | Dùng số đo thật, chặn lưu nhãn giả/ô trùng |
| Hover/focus mất, thiếu state | Mục thiếu bằng chứng, chụp lại; không tự chạy thao tác trang |
| Legacy/partial/readiness chưa ổn định | Giữ giới hạn, cặp vẫn chỉ tham khảo |
| Browser session khác giữa các viewport | Mỗi pair phải cùng session riêng; không yêu cầu tất cả viewport trong group cùng session nhưng không gán metadata qua lại |
| Thêm required/đổi reference | Revision mới, kết luận tổng hợp cần xem lại |
| Group save xung đột | Báo revision đã đổi, reload/so sánh trước save tiếp |
| Missing resource/ZIP vượt budget | Không báo group pack đầy đủ; cho subset rõ hoặc chọn section nhỏ hơn |
| Xóa group/revision có refs | Chặn ref đang dùng; không xóa capture hoặc review để tự vượt |

Không nội suy layout giữa hai viewport trong báo cáo đo. AI có thể chọn breakpoint triển khai, nhưng đó là suy luận cần kiểm lại.

## 5. Test case, bằng chứng và tiêu chí hoàn thành

Repository và Studio đã kiểm các phần lưu revision, chống trùng, hiển thị nguồn và giữ ref của 13-TC-01/02/06. Kiểm Chromium bao phủ sáu tổ hợp chụp (13-TC-03), ghép sai viewport/session (một phần 13-TC-04), tổng hợp duyệt theo revision và lưu cạnh tranh (13-TC-05/06). ZIP đầy đủ, tập con và brief đã đạt fixture Chromium, giới hạn byte/entry đã kiểm riêng (13-TC-07/08).

| ID | Yêu cầu | Kịch bản và kết quả |
|---|---|---|
| 13-TC-01 | 13-REQ-01/02 | Tạo nhóm/thêm variant/một capture ở hai nhóm: refs đúng, không clone/sửa evidence |
| 13-TC-02 | 13-REQ-02 | Nhãn/số đo lệch, trùng ô, thiếu ref ở ô bắt buộc và đổi baseline: chặn hoặc ghi revision theo đúng dữ liệu đã chọn |
| 13-TC-03 | 13-REQ-02/03 | Ba viewport fixture và ít nhất hai trạng thái mỗi viewport: kiểm từng pair theo điều kiện thực |
| 13-TC-04 | 13-REQ-03 | Khác width/session/readiness/partial, hover biến mất: không diff sai điều kiện hoặc ép hợp lệ |
| 13-TC-05 | 13-REQ-03/04 | Report accepted từng mục, đổi required/ref, revision chỉ gồm mục tùy chọn: kết luận tổng hợp chỉ xuất hiện khi đủ các mục bắt buộc của đúng revision |
| 13-TC-06 | 13-REQ-04 | Xóa nhóm/revision/capture có refs và save hai tab: không mất lịch sử, conflict rõ |
| 13-TC-07 | 13-REQ-05 | Export đủ/subset/budget/resource lỗi: mapping/coverage chính xác, không giấu omitted required |
| 13-TC-08 | 13-REQ-05 | Brief responsive: phân biệt dữ liệu đo, width thử và breakpoint suy luận |

Bằng chứng: group revisions/refs, captures theo ma trận, cặp và report từng mục, ZIP nhóm cùng review người dùng. Hoàn thành khi group/matrix/export chạy trong extension thật và kết luận không vượt điều kiện đã chụp/duyệt.

## 6. Công việc triển khai cùng phụ thuộc

| ID | Công việc | Phụ thuộc | Trạng thái |
|---|---|---|---|
| 13-WORK-01 | Kích hoạt repository group/revision/ref checks | 04, M3 đã đạt | PASS kỹ thuật trong Chromium |
| 13-WORK-02 | Editor/matrix/required và state notes | 08 | PASS kỹ thuật trong Chromium |
| 13-WORK-03 | Pair launcher/aggregator/history | 10–11 | PASS kỹ thuật trong Chromium |
| 13-WORK-04 | Group pack/brief/subset coverage | 09 | PASS kỹ thuật trong Chromium và kiểm ngưỡng byte/entry |
| 13-WORK-05 | Fixture ba viewport/hai trạng thái và browser QA | 12 | [PASS kỹ thuật trong fixture Xưởng Mực](../workflow/tasks/M4-RESPONSIVE-QA.md) |

### Lịch sử thay đổi

| Ngày | Phiên bản | Thay đổi | Ảnh hưởng |
|---|---|---|---|
| 2026-11-26 | 0.1 | Bộ tham chiếu có revision và nghiệm thu theo variant | M4, mở rộng 04, 08–12 |
| 2026-11-26 | 0.2 | Làm rõ A1–A2 có thể triển khai trước M4 và không ép observation vào CaptureGroup | Đồng bộ thứ tự ưu tiên và phạm vi nhánh phân tích |
| 2026-11-27 | 0.3 | Tách ô dự kiến thiếu nguồn khỏi variant đã lưu và làm rõ điều kiện có mục bắt buộc | Tương thích hợp đồng CaptureGroup của chương 04 |
