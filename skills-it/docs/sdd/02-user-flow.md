# SDD 02 — Luồng sử dụng hoàn chỉnh

| Thuộc tính | Giá trị |
|---|---|
| Phiên bản | 0.2 |
| Trạng thái tài liệu | Bản thảo chi tiết |
| Trạng thái triển khai | Luồng capture/xuất prototype đã có; pairing, review và các trạng thái đích chưa triển khai đầy đủ |
| Cập nhật | 2026-11-26, Asia/Bangkok |
| Mốc | M0; dẫn luồng M1–M3 |
| Phụ thuộc | [01](01-product-and-success-criteria.md); protocol [03](03-architecture-and-permissions.md), dữ liệu [04](04-data-and-storage.md) |
| Bằng chứng | Đọc popup/Studio; toàn luồng Chrome thật chưa xác minh |

## 1. Mục tiêu, phạm vi và hiện trạng

Biến mục tiêu PROD-01…07 thành hành trình có thể thực hiện lại: người dùng biết đang chụp gì, gói nào đã xuất, bản dựng nào đang được so và quyết định nào đã lưu. Thao tác cùng một viewport ở một trạng thái là luồng chính; chương 13 mở rộng sau M3.

[popup.js](../../extension/popup.js) hiện có chọn vùng, chụp body và mở bản gần nhất. [studio.js](../../extension/studio.js) xem reference/replay/data, xin quyền, copy brief, ZIP và MHTML. UI chọn baseline, lịch sử, so ảnh và báo cáo dưới đây là yêu cầu mới.

| ID | Yêu cầu | Tiêu chí |
|---|---|---|
| 02-REQ-01 | Người dùng chọn đúng vùng và vai trò của capture | Xem được thumbnail, URL và kích thước trước khi dùng làm baseline/candidate |
| 02-REQ-02 | Thao tác dài có tiến độ, hủy và thử lại | Đóng popup không mất dữ liệu/tạo thành công giả |
| 02-REQ-03 | Mỗi bước có đường tiếp tục khi thiếu tài nguyên | Grant/deny không làm mất capture gốc |
| 02-REQ-04 | Bàn giao AI và chạy localhost do người dùng chủ động | Không tự gửi capture hay chạy code trong extension |
| 02-REQ-05 | Vòng so/sửa truy được đúng snapshot | Đổi baseline/candidate không sửa bằng chứng vòng trước |
| 02-REQ-06 | Trạng thái nghiệm thu có phạm vi và hành động rõ | Không tự duyệt bằng metric hoặc tắt cảnh báo |

## 2. Hành vi mong muốn và luồng xử lý

### 2.1. Capture tham chiếu

1. Người dùng mở trang HTTP(S), đưa section cần chụp vào viewport, ổn định menu/tab/scroll và bấm icon extension trên **chính tab nguồn**.
2. Popup mặc định “Chụp tham chiếu”; bấm chọn vùng bắt đầu job và đóng popup. Picker hover hiển thị khung, click chọn phần tử, Esc hủy. Overlay không sửa layout trang và phải được gỡ trước screenshot.
3. Khi đang chọn, cho phép chọn parent bằng phím mũi tên lên và quay về node con bằng mũi tên xuống trong chuỗi đã duyệt; label cho biết tag/kích thước. Không tự mở shadow root/iframe như thể hỗ trợ đầy đủ.
4. Chương 05–06 thu snapshot/screenshot. Nếu vượt giới hạn thì dừng rõ; nếu partial/uncertain thì giữ nhãn giới hạn. Thành công nghĩa là record đã commit, không đồng nghĩa đủ điều kiện nghiệm thu.
5. Mở Studio đúng capture mới, mặc định xem ảnh gốc. Người dùng kiểm tra vùng, readiness, cảnh báo và tài nguyên trước khi xuất.

Nút chụp body hiện có tiếp tục là chế độ tham khảo: DOM có thể rộng hơn viewport, ảnh vẫn chỉ là phần nhìn thấy và chịu giới hạn 1.000 node. Không gọi nó là tính năng chụp toàn trang đầy đủ.

### 2.2. Kiểm tra, nhúng và xuất

1. Studio cho biết riêng phạm vi ảnh, độ đầy đủ cấu trúc, readiness và tình trạng file asset.
2. Người dùng chọn nhúng; UI liệt kê origin và xin quyền từ click xác nhận. Từ chối thì xem/xuất tiếp với cảnh báo. Origin font mới phát hiện có bước xin quyền tiếp theo.
3. Nhúng xong mở capture dẫn xuất, hiển thị quan hệ bản gốc/bản mới; không đổi baseline trong cặp đang dùng.
4. “Xuất gói cho AI” cố định capture ID/hash; hiển thị giới hạn và ước tính dung lượng. Người dùng xem lại screenshot/text trước chia sẻ.
5. Gói chuẩn theo chương 09; nếu thiếu reference chỉ xuất dữ liệu chẩn đoán gắn nhãn, không tạo ảnh giả. Xuất không tự tải asset, gọi AI hoặc cấp quyền.
6. MHTML có hành động riêng, nhãn TOÀN TRANG và thời điểm riêng; không tự đi kèm ZIP section.

### 2.3. Dựng và chụp localhost

Người dùng giải nén, đưa gói cho AI ngoài, yêu cầu React + TypeScript + CSS và chạy dự án local. Extension không quản lý terminal, process hay API key.

Candidate core chỉ nhận HTTP(S) với hostname `localhost`, `127.0.0.1` hoặc `[::1]`; port theo dự án. UI kiểm tra URL bằng URL parser, từ chối credential và scheme không hỗ trợ; không coi một hostname có chữ “localhost” ở giữa là loopback.

Studio có thể mở URL local trong tab, nhưng thao tác đó **không thay thế user invocation cấp activeTab**. Người dùng phải bấm icon extension trên tab bản dựng, chọn “Chụp bản dựng” và baseline nếu muốn liên kết ý định. Gán vai trò cuối cùng vẫn được xác nhận ở bước pairing; tab mới nhất hoặc cùng URL không tự là candidate.

Người dùng đặt viewport, zoom, theme, trạng thái và scroll nội bộ tương đương theo metadata gốc; giữ cùng phiên browser để có rendererSessionId tương ứng. Tool không tự resize cửa sổ, click menu hoặc chuyển trang nguồn sang trạng thái khác.

### 2.4. So ảnh, sửa và nghiệm thu

1. Từ baseline hoặc danh sách capture, chọn “So với bản dựng”; hiển thị hai thumbnail, thời điểm, viewport, crop và ID.
2. Chọn candidate khác ID; người dùng xác nhận cùng section/trạng thái. Preflight theo chương 10 hiển thị từng điều kiện và mọi lý do giới hạn.
3. `invalid`: sửa dữ liệu/chụp lại; `reference-only`: chỉ xem cạnh nhau/ghi chú; `comparable`: xem cạnh nhau/overlay/diff native.
4. Lưu Comparison; tạo report bằng checklist VIS-01…06 và các lỗi có quan sát, mức độ, kết quả mong muốn. Tọa độ vùng là comparison CSS theo chương 04/11, không tọa độ màn hình Studio.
5. Bấm lưu tạo ReviewReport bất biến. Bấm xuất gói sửa dùng đúng report đã lưu; nháp chỉnh tiếp không lẫn vào ZIP.
6. AI sửa dự án ngoài; người dùng tạo capture candidate mới, comparison/report mới. Có thể copy mô tả lỗi cũ, nhưng phải kiểm tra lại vùng và kết quả; metric giảm không tự giải quyết lỗi.
7. Bấm nghiệm thu chỉ khi cặp comparable, checklist đủ, không còn blocker/major mở, minor còn lại được chấp nhận có ghi chú và người dùng xác nhận dự án chạy/code sửa được. Kết quả chỉ gắn đúng snapshot/report hiện tại.

### 2.5. Trạng thái và đường quay lại

| Giai đoạn UI | Hành động chính | Hủy/quay lại |
|---|---|---|
| Chưa có capture | Hướng dẫn mở trang và chọn vùng | Không có dữ liệu phải xóa |
| Đang chọn | Hover, chọn parent/child, click | Esc gỡ overlay, kết thúc job |
| Đang đo/chụp/nhúng | Tiến độ và nút hủy phù hợp | Không commit late result sau hủy |
| Đang chờ quyền | Origin, grant/deny | Bỏ qua nhúng, giữ capture gốc |
| Capture sẵn xem | Ảnh, replay, metadata, nhúng, xuất | Chọn capture khác; export đang chạy giữ lease riêng |
| Preflight/so ảnh | Chọn cặp, xem điều kiện, tính diff | Đổi cặp tạo nháp mới; cặp đã lưu bất biến |
| Review nháp | Sửa lỗi/checklist, lưu | UI draft có thể phục hồi; không gọi là đã duyệt |
| Report đã lưu | Xuất, tạo successor, nghiệm thu nếu đủ điều kiện | Giữ lịch sử, không sửa record cũ |
| Tác vụ lỗi/gián đoạn | Nguyên nhân và hành động thử lại cụ thể | Không reset DB hoặc mất baseline |

## 3. Dữ liệu, API/thông điệp và trách nhiệm module

Tên request và envelope theo chương 03; object theo chương 04, không có contract thứ hai dành riêng cho UI.

| Luồng | Giao tiếp và dữ liệu |
|---|---|
| Bắt đầu/chụp | `START_PICK` với intent/referenceCaptureId tùy chọn; content gửi `COMPLETE_CAPTURE` đúng job/token/document |
| Theo dõi | `GET_JOB`, `CANCEL_JOB`; UI giữ jobId thay vì giữ snapshot duy nhất trong popup |
| Kiểm tra | `LIST_CAPTURES`, `GET_CAPTURE`; blob qua resource repository tại Studio |
| Nhúng | `EMBED_ASSETS`; kết quả job trả ID dẫn xuất; không overwrite baseline |
| So ảnh | `CREATE_COMPARISON` với hai CaptureRef, stateConfirmed; analysis tính tại Studio |
| Báo cáo | `SAVE_REVIEW`, `ACCEPT_REVIEW`; UI drafts tách report bất biến |
| Dọn dữ liệu | Xóa theo ref checks, xem trước danh sách ảnh hưởng; ZIP đã tải không tự bị xóa |

Lựa chọn baseline/draft gắn Studio instance, không dùng biến “capture mới nhất” toàn extension làm danh tính review. Tab Studio khác nhau có draft riêng; xung đột lưu được phát hiện, không đè dữ liệu âm thầm.

### 3.1. Hành trình bổ sung — phân tích thiết kế

Theo [chương 14–18](14-page-design-analysis.md), popup có bật/tắt phân tích site, xem kết quả quét nhẹ và nút quan sát chủ động. Bật quyền không tự ghi thao tác: observation có scope/target/duration và Start/Stop rõ. Studio cho xem theo vùng, tier/evidence/limitations, video metadata, animation timeline và gợi ý dựng lại. Người dùng chọn Save/Export trước khi chia sẻ AI; không tự gửi dữ liệu hay tải video/model.

Luồng mới: bật site → vào trang/quét → xem findings → chọn quan sát và tự tương tác → dừng/xem timeline → xuất analysis pack → dựng localhost → tạo observation/checkpoint tương ứng → MotionAssessment có scope. Nhánh này không chờ responsive M4 và không mượn static accepted để nghiệm thu motion.

## 4. Trường hợp lỗi, giới hạn và phục hồi

| Tình huống | Hành vi |
|---|---|
| Bấm icon trên trang nội bộ/Studio thay tab nguồn | Hướng dẫn mở đúng HTTP(S) và bấm extension tại đó; không lách hạn chế browser |
| Đóng popup hoặc Studio giữa tác vụ | Dữ liệu commit còn nguyên; job có thể interrupted, không báo đã lưu nếu chưa commit |
| Từ chối quyền/thiếu asset | Giữ ảnh/dữ liệu; xuất với giới hạn, cho xin lại bằng thao tác mới |
| Trang đổi/tab sai/root mất | Hủy hoặc gắn dữ liệu chẩn đoán đúng chính sách; không dùng ảnh tab mới cho DOM cũ |
| Capture partial/uncertain/legacy | Xem/xuất được khi dữ liệu hợp lệ, không có nút ép đủ điều kiện nghiệm thu |
| Candidate khác viewport hoặc phiên browser | Nêu từng khác biệt, chụp lại cùng điều kiện; không kéo giãn ảnh |
| Lưu/ZIP lỗi | Giữ snapshot/draft, cho thử lại đúng ID; phân biệt tạo gói với file đã được lưu |
| Có report accepted nhưng code/bằng chứng thay | Tạo capture/cặp/report mới chưa review; giữ accepted cũ như lịch sử |
| Xóa baseline đang dùng | Chặn và nêu tham chiếu; hướng dẫn bỏ liên kết chủ động |

## 5. Test case, bằng chứng và tiêu chí hoàn thành

Tất cả test dưới đây **chưa chạy**; kiểm tra unit cũ không chứng minh luồng UI mới.

| ID | Yêu cầu | Tình huống và kết quả cần có |
|---|---|---|
| 02-TC-01 | 02-REQ-01/02 | Picker keyboard/hover/Esc, chọn parent/child; overlay không lọt ảnh và job kết thúc đúng |
| 02-TC-02 | 02-REQ-02 | Đóng popup/restart worker; Studio lấy lại trạng thái có căn cứ |
| 02-TC-03 | 02-REQ-03 | Grant/deny/font origin mới; giữ capture gốc và giới hạn đúng |
| 02-TC-04 | 02-REQ-04 | Xuất gói, mở localhost; chưa bấm icon tab nguồn thì không giả định có activeTab |
| 02-TC-05 | 02-REQ-05 | Nhiều Studio/candidate cùng URL; chọn cặp đúng ID/hash, không gắn nhầm |
| 02-TC-06 | 02-REQ-05/06 | Hai vòng sửa, đổi checklist sau accept; bằng chứng cũ nguyên vẹn, vòng mới chưa duyệt |
| 02-TC-07 | 02-REQ-06 | Partial/missing metadata/khác môi trường; chỉ tham khảo, không override |
| 02-TC-08 | 02-REQ-02/05 | Hủy/đổi selection lúc export; không trộn capture hoặc báo thành công giả |

Bằng chứng: recording/screenshot luồng chính và lỗi, job IDs, capture/cặp/report, ZIP thực tế và nhận xét người dùng. Hoàn thành khi người dùng mới theo hướng dẫn chạy được vòng chính và biết đường khôi phục ở các bước lỗi; sự tồn tại của nút UI không đủ.

## 6. Công việc triển khai cùng phụ thuộc

| ID | Công việc | Phụ thuộc | Kết quả | Trạng thái |
|---|---|---|---|---|
| 02-WORK-01 | State/controller popup và picker | 03, 05–06 | Thao tác chọn và hủy rõ | Chưa bắt đầu |
| 02-WORK-02 | Studio capture/review/draft theo ID | 04, 08 | Không trộn record giữa tab | Chưa bắt đầu |
| 02-WORK-03 | Bàn giao AI và hướng dẫn chụp localhost | 09 | Người dùng chạy được luồng ngoài extension | Chưa bắt đầu |
| 02-WORK-04 | Kết nối pairing/report và hành động accept | 10–11 | Hai vòng sửa có lịch sử | Chưa bắt đầu |
| 02-WORK-05 | Chạy kiểm tra toàn hành trình | 12 | Bằng chứng UI và bàn giao local | Chưa bắt đầu |

### Lịch sử thay đổi

| Ngày | Phiên bản | Thay đổi | Ảnh hưởng |
|---|---|---|---|
| 2026-11-26 | 0.1 | Đặc tả luồng chính, trạng thái và phục hồi | Kết nối hành vi chương 03–12 |
| 2026-11-26 | 0.2 | Bổ sung luồng quét trang, quan sát chủ động, gói phân tích và duyệt motion | Nối chương 14–18 với luồng hiện có |
