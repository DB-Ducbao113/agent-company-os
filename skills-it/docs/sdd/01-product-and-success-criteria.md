# SDD 01 — Định nghĩa sản phẩm và tiêu chí thành công

| Thuộc tính | Giá trị |
|---|---|
| Phiên bản | 0.3 |
| Trạng thái tài liệu | Bản thảo chi tiết để review |
| Trạng thái triển khai | Prototype capture 0.1.0; pairing, diff và ReviewReport chưa triển khai |
| Cập nhật | 2026-11-26, Asia/Bangkok |
| Mốc | M0; định nghĩa tiêu chí xuyên suốt M1–M3 |
| Phụ thuộc | Các quyết định D-01…D-10 trong [roadmap](README.md) |
| Kiểm tra hiện có | Chạy lại `node qa/test_integration.mjs`: 11/11 đạt; browser E2E và duyệt ảnh chưa xác minh |

Các từ “phải”, “đạt” và trạng thái dưới đây mô tả **yêu cầu đích**. Chúng không khẳng định prototype đã triển khai các khả năng đó. Chương này xác định sản phẩm và cách nghiệm thu; các chương sau đặc tả cơ chế thực hiện.

## 1. Mục tiêu, phạm vi và hiện trạng

### 1.1. Bài toán và người sử dụng

Người dùng là developer làm việc trên máy cá nhân, muốn dựng lại một section của giao diện đang hiển thị thành code có thể chỉnh sửa. Chỉ dùng screenshot khiến coding AI phải đoán font, kích thước, cấu trúc và nguồn ảnh; người dùng khó biết sai khác nào cần sửa trước.

Skills IT cung cấp phân tích cách dựng giao diện, media và chuyển động có bằng chứng; tạo đề xuất kỹ thuật và gói bàn giao cho AI ngoài; hỗ trợ đối chiếu bản dựng với bản gốc. Nhánh capture tĩnh giữ snapshot chuẩn, còn phân tích trang/motion có quy trình riêng theo chương 14–18. Giá trị cần kiểm chứng là giảm thao tác đoán và sửa giao diện trong công việc thật; bản đầu chưa đặt chỉ tiêu phần trăm tiết kiệm thời gian hoặc phần trăm giống hình ảnh.

### 1.2. Kết quả sản phẩm mong muốn

| ID | Yêu cầu sản phẩm | Kết quả quan sát được |
|---|---|---|
| PROD-01 | Capture theo yêu cầu người dùng, trên một section/component | Người dùng chọn được vùng và kiểm tra đúng ảnh, số đo cùng giới hạn của vùng đó |
| PROD-02 | Bàn giao đủ bằng chứng cho AI ngoài | ZIP chứa ảnh, metadata, replay, tài nguyên thu được và brief; tài nguyên thiếu có nguyên nhân |
| PROD-03 | Nhận lại bản dựng bằng thao tác chụp trên localhost | Người dùng ghép rõ capture gốc với capture bản dựng tương ứng |
| PROD-04 | So sánh có điều kiện và giữ tỷ lệ thật | Tool phân biệt cặp đủ điều kiện với cặp chỉ xem tham khảo; kích thước lệch vẫn thấy được |
| PROD-05 | Hỗ trợ vòng sửa thủ công qua AI ngoài | Người dùng ghi lỗi, xuất báo cáo/brief sửa, chụp bản sửa rồi đối chiếu tiếp |
| PROD-06 | Nghiệm thu minh bạch | Kết quả được gắn đúng section, viewport, trạng thái và lần dựng; có checklist và người dùng duyệt ảnh |
| PROD-07 | Dữ liệu được người dùng kiểm soát | Lưu local, người dùng chủ động xuất/chia sẻ/xóa; capture đang đối chiếu không mất vì dọn tự động |
| PROD-08 | Tự nhận diện thiết kế khi mở website đã bật quyền | Scan nhẹ chỉ ở site cho phép, coverage/budget rõ, không tự bật recording |
| PROD-09 | Phân tích video/4K với nguồn số đo | CSS/intrinsic/frame dimensions và thời điểm riêng; không claim file gốc/max quality |
| PROD-10 | Nhận diện animation/motion/scroll/CSS3D/canvas có bằng chứng | Measured/observed/inferred/unknown theo claim; không canvas=WebGL=engine |
| PROD-11 | Đề xuất cách dựng lại và thiếu sót | Rule local truy được tới findings, assumptions/missingInputs/validationSteps, không API AI ngầm |
| PROD-12 | Kiểm chứng chuyển động theo phạm vi quan sát | Observation/checkpoint/MotionAssessment riêng, không static diff=temporal accuracy |

### 1.3. Phạm vi bản đầu

- Một section/component ở một viewport và một trạng thái giao diện cụ thể; cùng phiên bản môi trường browser được dùng để chụp gốc và bản dựng.
- Trang nguồn là trang web người dùng mở và được extension phép truy cập. Bản dựng chạy trên localhost; hỗ trợ chính xác các dạng URL local được chốt ở chương 02–03.
- Nội dung chính là DOM/CSS có thể đọc và tái hiện dưới dạng tĩnh: chữ, flex/grid, ảnh, SVG được thu được, gradient, border, radius, shadow và pseudo-element được hỗ trợ.
- Coding AI bên ngoài tạo React + TypeScript + CSS riêng. Người dùng chịu trách nhiệm chạy dự án đó; extension không tự chạy code của AI trong replay.
- Chrome cài thủ công là môi trường nghiệm thu đầu tiên. Điều kiện manifest hiện tại là Chrome 116+, nhưng không mặc nhiên cam kết mọi phiên bản từ 116 đều đã được kiểm thử. Kết quả Edge cần kiểm chứng riêng.

Toàn trang/nhiều trang, suy ra backend hay cấu trúc React gốc, AI tích hợp, tự sửa code, cuộn ghép section dài và phân phối thương mại chưa thuộc điều kiện hoàn thành M3. Responsive và nhiều trạng thái có chủ sở hữu ở chương 13, bắt đầu sau M3.

### 1.4. Phạm vi phân tích mở rộng ưu tiên A1–A3

Yêu cầu mới là phát hiện cách thiết kế khi truy cập site đã bật quyền: inventory layout/media/animation/depth, quan sát có chủ đích khi cần và đề xuất cách dựng. Main-frame DOM không đồng nghĩa capture toàn trang; iframe/shadow/worker/dữ liệu chưa tải giữ coverage chưa xác minh. Nhánh A không phải phục hồi source code hoặc scene gốc.

- A1: autorun theo site policy, video metadata/kích thước, CSS/API animation/CSS3D facts và local recommendations có refs.
- A2: user-started bounded observation, scroll/hover correlation, renderer hints, checkpoint và analysis pack.
- A3: user review ở localhost đúng scope/time/checkpoints và benchmark/no-side-effect/browser QA. Không chờ responsive M4 mới bắt đầu A1; nền tảng quyền/contracts cần có trước.
- Auto scan không auto play/pause/seek/scroll/click, upload, record video 4K hoặc tải model/video đầy đủ. Deep MAIN instrumentation/debugger không thuộc A1/A2.
- Mục 1.3 và CAP/CMP/REB bên dưới vẫn là hợp đồng nhánh snapshot tĩnh. Motion không cần bị đóng băng để trở thành observation hợp lệ và không được sửa readiness để đạt static comparable.

### 1.5. Hiện trạng có bằng chứng mã nguồn

| Thành phần | Có trong prototype | Giới hạn hoặc phần còn thiếu |
|---|---|---|
| [capture.js](../../extension/capture.js) | Picker, DOM/computed styles/rects, một số pseudo-element, cảnh báo ancestor, currentSrc, font-face, replay tĩnh | Chưa chứng minh fidelity trong browser; Shadow DOM/iframe và ngữ cảnh bố cục phức tạp chỉ được xử lý một phần |
| [background.js](../../extension/background.js) | Điều phối chụp, guard tab/geometry, crop từ bitmap, nhúng asset theo quyền và giới hạn, MHTML tùy chọn | Guard geometry không tự chứng minh DOM, chữ hoặc animation không thay đổi giữa lần đo và ảnh |
| [db.js](../../extension/db.js) | IndexedDB, capture gần nhất và dọn giữ 5 capture | Chưa có bảo vệ cặp đối chiếu hoặc ReviewReport |
| [Studio](../../extension/studio.js) | Xem reference/replay/data, tài nguyên, cảnh báo, xin quyền và xuất | Chưa có pairing, overlay/diff và quản lý lần sửa |
| [exporter.js](../../extension/exporter.js) | reference, replay, metadata, assets manifest và brief trong ZIP | Asset đang nhúng dạng data URL; chưa tách thư mục tài nguyên cho dự án đích |
| [Kiểm thử hiện có](../../qa/test_integration.mjs) | 11 kiểm tra production ZIP/export và worker bằng API doubles | Chưa kiểm tra toàn extension, ảnh chụp Chrome thật, DOM/layout hoặc nghiệm thu hình ảnh |

Ngày 2026-11-26 đã chạy lại 11 kiểm tra trên và tất cả đạt. Báo cáo: [integration-report.json](../../qa/artifacts/integration-report.json). Chưa có bằng chứng trong công việc này để đổi trạng thái browser QA hoặc duyệt ảnh thành đạt.

## 2. Hành vi mong muốn và luồng xử lý

### 2.1. Luồng chính

1. Người dùng mở trang nguồn, chọn section và trạng thái cần tham chiếu.
2. Extension đo dữ liệu và chụp ảnh; ghi nhận môi trường, vùng crop và kết quả chờ font/ảnh. Nếu phát hiện capture không nhất quán, yêu cầu chụp lại.
3. Trong Studio, người dùng kiểm tra ảnh gốc, replay, dữ liệu và cảnh báo; cấp quyền theo tên miền để nhúng tài nguyên khi cần.
4. Người dùng xem lại dữ liệu trước khi xuất ZIP, rồi chủ động chuyển gói cho coding AI. Brief yêu cầu dùng số đo, giữ nguyên tài nguyên gốc thu được và ghi các suy luận.
5. AI tạo React + TypeScript + CSS. Người dùng chạy dự án tại localhost, đặt đúng viewport và trạng thái cần đối chiếu.
6. Người dùng dùng extension chụp section bản dựng, chọn capture gốc tương ứng và tạo cặp đối chiếu.
7. Tool kiểm tra điều kiện cặp ảnh trước khi hiển thị kết luận từ diff; người dùng duyệt cạnh nhau/overlay/diff và ghi sai khác.
8. Người dùng xuất báo cáo và brief sửa cho AI; mỗi bản sửa được chụp thành capture mới, giữ nguyên bằng chứng gốc.
9. Khi checklist đạt, người dùng xác nhận nghiệm thu cho đúng cặp và phạm vi đã ghi. Sửa code hoặc đổi capture sau đó tạo một lần review mới.

### 2.2. Ba định nghĩa phải giữ tách biệt

Các nhãn trong mục này là thuật ngữ sản phẩm. [Chương 04](04-data-and-storage.md) ánh xạ chúng thành dữ liệu lưu trữ có version; chúng chưa phải field/enum đã tồn tại trong capture v1. Bộ chương 02–13 đã được soạn chi tiết, còn trạng thái triển khai vẫn theo bằng chứng mã nguồn.

#### A. Capture dùng được

| ID | Điều kiện |
|---|---|
| CAP-01 | Có ảnh tham chiếu vùng chọn đọc được; biết kích thước bitmap và phạm vi CSS thực sự được ảnh bao phủ |
| CAP-02 | Có cây node, geometry và computed styles của vùng chọn, hoặc chỉ rõ phần nào không đọc/tái hiện được; không âm thầm cắt dữ liệu vì giới hạn |
| CAP-03 | Có viewport CSS, DPR, thông tin zoom/visual viewport có thể thu được, scroll, thời điểm, rect vùng chọn và crop để căn ảnh |
| CAP-04 | Có danh sách asset cùng trạng thái, nguyên nhân thất bại và nguồn thu được; phân biệt font-family CSS với bằng chứng font thực tế đã render |
| CAP-05 | Ghi nhận kết quả chờ font/ảnh và dấu hiệu nội dung không ổn định; chưa có bằng chứng ổn định thì không tự khẳng định ảnh và số đo hoàn toàn cùng trạng thái |
| CAP-06 | Người dùng nhìn được ảnh, giới hạn và phạm vi dữ liệu sẽ chia sẻ trước khi xuất; replay không thực thi script hoặc tự tải mạng của trang nguồn |

Phân loại:

- **Dùng được đầy đủ cho section:** đáp ứng CAP-01…CAP-06; ảnh bao phủ toàn section; trạng thái đủ ổn định; không thiếu phần cấu trúc thiết yếu của section. Nhãn này nói về bằng chứng capture; tính đầy đủ của file asset được đánh giá riêng và replay vẫn cần đối chiếu ảnh.
- **Dùng được có giới hạn:** bằng chứng còn hữu ích nhưng ảnh bị cắt, cấu trúc thu được chưa đầy đủ, trạng thái chưa ổn định hoặc có nội dung thiết yếu chỉ thu được dưới dạng ảnh. Phải nêu phạm vi và nguyên nhân; vẫn được xuất. Tài nguyên thiếu được thể hiện bằng trạng thái đóng gói riêng, không tự đổi mức bao phủ của ảnh capture.
- **Không đủ dùng cho đối chiếu hình ảnh:** không có ảnh đọc được, thiếu thông tin căn ảnh hoặc phát hiện ảnh và số đo không còn cùng trạng thái. Có thể giữ/xuất dữ liệu chẩn đoán với nhãn rõ; phải chụp lại trước khi nghiệm thu.

**Tính đầy đủ của asset là một kiểm tra riêng.** Screenshot có thể đúng trong khi không tải được file font/ảnh. Font hệ thống có thể được ghi nhận là phụ thuộc môi trường, không giả định luôn có file font tải được. Gói được gọi là “đủ tài nguyên để dựng” chỉ khi mỗi tài nguyên thiết yếu đã được cung cấp dùng được hoặc xác định rõ là phụ thuộc hệ thống có sẵn trong môi trường đích. Thiếu tài nguyên vẫn được bàn giao nhưng phải có nhãn chưa đầy đủ.

#### B. Cặp so sánh hợp lệ

| ID | Điều kiện |
|---|---|
| CMP-01 | Người dùng chọn rõ capture gốc và capture bản dựng của cùng section; cả hai có ảnh cùng thông tin căn ảnh |
| CMP-02 | Cùng viewport CSS, DPR, zoom, môi trường browser/OS và trạng thái giao diện theo chương 04/10. Browser family/major, OS family và trusted rendererSessionId xác minh cùng runtime; không đoán OS patch hoặc trường còn thiếu để nâng cặp thành hợp lệ |
| CMP-03 | Cả hai ảnh bao phủ toàn section trong phạm vi nghiệm thu của bản đầu; ảnh một phần chỉ cho xem tham khảo và không được nghiệm thu toàn section |
| CMP-04 | Căn theo góc trên trái vùng chọn, giữ tỷ lệ hình học; khác chiều rộng/chiều cao là sai khác cần giữ lại, không kéo giãn hai ảnh cho khớp. Phần chỉ xuất hiện ở một ảnh cũng phải hiển thị/đánh dấu; không chỉ so phần giao nhau |
| CMP-05 | Mỗi capture giữ scroll và crop riêng. Không buộc scroll tuyệt đối hoặc vị trí section trên hai trang giống nhau; fixed/sticky và vùng cuộn bên trong phải ở trạng thái tương đương và được ghi nhận |
| CMP-06 | Ảnh gốc bất biến; mỗi lần dựng/sửa gắn với capture và lần review riêng để truy lại bằng chứng |

Cặp **hợp lệ** đáp ứng CMP-01…CMP-06. Thiếu điều kiện thì gắn **chỉ xem tham khảo** và liệt kê nguyên nhân; không phát kết luận đạt từ chỉ số diff. Người dùng vẫn có thể xem ảnh để sửa hoặc chụp lại. Điều kiện không hợp lệ không bị bỏ qua chỉ bằng cách đổi nhãn thủ công.

Cùng một viewport không buộc hai section có kích thước giống nhau. Ví dụ, tiêu đề xuống thêm một dòng làm bản dựng cao hơn là lỗi cần quan sát, không phải lý do tự kéo ảnh hoặc loại cặp so sánh.

#### C. Bản dựng đạt yêu cầu

| ID | Điều kiện người dùng xác nhận |
|---|---|
| REB-01 | Dự án React + TypeScript + CSS chạy được ở localhost, section là code có thể chỉnh sửa, không thay toàn section bằng ảnh chụp |
| REB-02 | Cặp gốc/bản dựng hợp lệ theo CMP-01…CMP-06 và bao phủ phạm vi nghiệm thu |
| REB-03 | Checklist ở mục 2.3 đã được kiểm tra; không còn sai khác ảnh hưởng bố cục, nội dung, tài nguyên hoặc khả năng đọc mà chưa giải quyết |
| REB-04 | Sai khác nhỏ còn lại và các phần suy luận được ghi vào review; người dùng chủ động chấp nhận từng giới hạn còn lại |
| REB-05 | Có xác nhận duyệt của người dùng gắn với ID và phiên bản nội dung của hai capture, báo cáo/checklist đã duyệt, viewport, trạng thái và thời điểm review |

Trước xác nhận là **chưa review**; còn lỗi cần sửa là **cần sửa**; đáp ứng REB-01…REB-05 là **đạt trong phạm vi đã ghi**. Kết quả không mở rộng sang responsive, tương tác khác hoặc toàn trang. Một số đo pixel thấp, test pass hoặc replay nhìn gần giống không thay thế REB-05. Thay nội dung bằng chứng, cặp capture hoặc checklist tạo phiên review mới chưa được duyệt; xác nhận cũ chỉ còn giá trị lịch sử với đúng nội dung đã duyệt.

### 2.3. Checklist duyệt hình ảnh

| ID | Nhóm | Cần xem | Khi nào cần sửa |
|---|---|---|---|
| VIS-01 | Khung bố cục | Width/height, số cột, thứ tự khối, căn chỉnh và clipping | Thiếu/thừa khối, chồng lấn hoặc lệch bố cục ảnh hưởng section |
| VIS-02 | Typography | Font được dùng trong môi trường đích, weight, size, line-height, letter-spacing, nội dung và xuống dòng | Chữ khác nguồn, khó đọc, đổi số dòng hoặc kéo các khối khác sai vị trí |
| VIS-03 | Ảnh, SVG và font | Đúng tài nguyên đã thu, tỷ lệ, object-fit/object-position, nền và icon | Thiếu hoặc thay tài nguyên thiết yếu; crop khác ý định của ảnh gốc |
| VIS-04 | Khoảng cách | Padding, margin, gap và khoảng cách tương đối giữa các khối | Sai khác làm thay bố cục hoặc nhịp trình bày quan sát được |
| VIS-05 | Chi tiết | Màu, border, radius, shadow, gradient và pseudo-element | Chi tiết thiếu/sai ảnh hưởng nhận diện hoặc chưa được người dùng chấp nhận |
| VIS-06 | Trạng thái | Nội dung đang hiển thị, tab/menu/modal được chọn và trạng thái scroll liên quan | Hai capture đang thể hiện hai trạng thái khác nhau |

Khác biệt khử răng cưa có thể được ghi là sai khác nhỏ nếu môi trường đã được đối chiếu và người dùng chấp nhận. Bản đầu không có ngưỡng phần trăm tự động quyết định nghiệm thu.

### 2.4. Thành công của phân tích thiết kế và motion

| ID | Điều kiện |
|---|---|
| AUD-01 | Người dùng bật/tắt site rõ ràng; auto scan đúng permission/origin và dừng khi revoke |
| AUD-02 | Findings có evidence source/unit/time/coverage và tier đúng; unknown không thành kết luận chắc |
| AUD-03 | Video dimensions là số đo có thời điểm, 4K label theo source cụ thể; CSS size/tên file không chứng minh |
| AUD-04 | Motion có samples/gaps/limits, timeline thật hoặc correlation được gọi đúng; engine attribution không chỉ từ canvas/library hint |
| AUD-05 | Recommendation có ruleVersion, evidence refs, tham số đo, assumptions và missingInputs; không tự gửi dữ liệu AI |
| AUD-06 | MotionAssessment chỉ accepted-scoped sau user review/checkpoints đủ điều kiện; không tự chấm điểm chính xác temporal |
| AUD-07 | Chrome thật, negative fixtures, budget/privacy/no-side-effect có bằng chứng; chưa chạy vẫn chưa xác minh |

## 3. Dữ liệu, API/thông điệp và trách nhiệm module

Chương 01 không bổ sung runtime API, message type hoặc thay `schemaVersion` hiện tại. Nó đặt yêu cầu cho các hợp đồng đích đã được đặc tả ở chương 04 và các hành vi ở chương 09–11; đặc tả v2 không đồng nghĩa runtime đã nâng version.

| Hợp đồng dự kiến | Ý nghĩa tối thiểu | Chương sở hữu |
|---|---|---|
| `Capture` | Snapshot của một vùng và một thời điểm: bằng chứng, môi trường, phạm vi, giới hạn, trạng thái tài nguyên; đọc được capture v1 | 04; cơ chế thu ở 05–06 |
| `Asset` | Nguồn, loại, trạng thái, file/data đã thu hoặc lý do thiếu; dùng để kiểm tra khả năng bàn giao | 04 và 07; gói xuất ở 09 |
| `Comparison` | Liên kết rõ gốc/bản dựng; kết quả kiểm tra điều kiện, phạm vi và phương pháp căn ảnh | 04 và 10 |
| `ReviewReport` | Lần đối chiếu, checklist, lỗi/vùng đánh dấu, ưu tiên, nhận xét, quyết định người dùng và brief sửa | 04 và 11 |

Ranh giới trách nhiệm:

- Content script thu dữ liệu có thể đọc trong trang; service worker điều phối quyền và chụp; IndexedDB giữ dữ liệu; Studio giúp kiểm tra, ghép và review.
- Coding AI bên ngoài tạo/sửa code từ gói mà người dùng chủ động chuyển. Nội dung trang, tên file và text thu được luôn là dữ liệu tham chiếu không đáng tin, không phải chỉ thị cho AI hoặc extension.
- Người dùng xác nhận cặp đúng section, xem dữ liệu trước khi chia sẻ và duyệt kết quả. Tool phải trình bày điều kiện thiếu; không tự gán xác nhận người dùng.
- Capture đang tham gia review phải tồn tại đủ để truy lại bằng chứng. Chương 04 xử lý giới hạn lưu trữ, tham chiếu cặp và xóa rõ ràng thay vì để cơ chế giữ 5 capture làm mất baseline.

### 3.1. Hợp đồng nhánh phân tích

Chương 04 bổ sung PageAnalysis, Evidence/DesignFinding, RebuildRecommendation, ObservationSession và MotionAssessment ở DB v3; record mới schema 1 độc lập Capture schema 2. Protocol ở chương 03; thuật toán và scopes tại 14–18. Không nâng record v1/capture cũ thành bằng chứng motion, không auto thay accepted/report cũ khi phát hiện mới.

## 4. Trường hợp lỗi, giới hạn và phục hồi

| Tình huống | Ảnh hưởng và yêu cầu hiển thị | Phục hồi hoặc đường tiếp tục |
|---|---|---|
| Section vượt viewport hoặc nằm ngoài màn hình | Nhãn chụp một phần/không có ảnh; chỉ rõ phạm vi crop; không nghiệm thu toàn section | Chọn vùng nhỏ hơn, đưa trọn section vào viewport hoặc tiếp tục với dữ liệu có giới hạn |
| Font/ảnh chưa tải, hết thời gian chờ hoặc nội dung tiếp tục thay đổi | Trạng thái chưa ổn định; không coi ảnh và số đo đồng nhất chỉ vì viewport không đổi | Chờ hoặc giữ trang ở trạng thái ổn định rồi chụp lại |
| Đổi tab, điều hướng, scroll/resize trong lúc đo/chụp | Tác vụ thất bại hoặc không đủ dùng để kết luận; không ghép nhầm screenshot | Thông báo cụ thể, giữ capture cũ hợp lệ và cho thử lại |
| Thiếu quyền, từ chối quyền hoặc asset tải lỗi | Capture vẫn có thể là bằng chứng hình ảnh; gói tài nguyên chưa đầy đủ, có nguyên nhân | Xin lại quyền bằng thao tác người dùng nếu muốn; xuất có cảnh báo |
| Asset cần cookie, URL nhạy cảm, redirect hoặc vượt dung lượng | Ghi là không thu được; không tự gửi credential hoặc nới quyền để che lỗi | Người dùng chủ động cung cấp tài nguyên hợp lệ cho dự án đích hoặc giữ giới hạn |
| Ancestor transform/filter/opacity/clipping, fixed/sticky hoặc scroll container | Replay tách vùng có thể khác; ghi context và mức hỗ trợ | Dùng screenshot và số đo để đối chiếu; chọn vùng phù hợp hơn nếu thiếu bằng chứng thiết yếu |
| Shadow DOM, iframe, canvas/WebGL, video hoặc animation | Công nhận đúng phần dữ liệu đã thu; screenshot không chứng minh đã phục hồi cấu trúc hoặc hành vi | Ghi giới hạn; chọn phần DOM/CSS hỗ trợ hoặc xem ảnh tham chiếu |
| Capture v1 thiếu metadata cần cho so sánh | Vẫn đọc/xem được dữ liệu cũ; đánh dấu cặp chỉ xem tham khảo | Chụp lại bằng phiên bản bổ sung đủ metadata; không tự bịa giá trị thiếu |
| Viewport/DPR/zoom/browser hoặc trạng thái không tương đương | Cặp chỉ xem tham khảo; diff không là kết luận nghiệm thu | Đưa môi trường/trạng thái về tương đương rồi chụp lại |
| Section bản dựng khác width/height | Sai khác cần giữ nguyên trong cặp; không kéo giãn ảnh | Duyệt hình học và sửa code; quy tắc canvas/căn ảnh cụ thể thuộc chương 10 |
| Dữ liệu lưu gần giới hạn hoặc tác vụ worker gián đoạn | Có thông báo, không mất baseline đang review, không hiển thị thành công khi chưa lưu xong | Thử lại, chủ động xuất/xóa dữ liệu; hành vi transaction và recovery ở chương 03–04 |
| Nội dung riêng tư đang hiển thị | Screenshot/text có thể chứa dữ liệu riêng dù input đã được lọc | Người dùng xem lại và chủ động quyết định xuất; bộ lọc không được quảng bá là khử sạch dữ liệu |
| MHTML tùy chọn | Lưu toàn trang, có thể khác thời điểm và rộng hơn section đã chọn | Chỉ tạo khi người dùng chủ động yêu cầu; không dùng thay bằng chứng cùng lần chụp hoặc replay an toàn |

## 5. Test case, bằng chứng và tiêu chí hoàn thành

### 5.1. Quy tắc bằng chứng

| ID | Tầng kiểm tra | Chứng minh được | Không tự chứng minh được |
|---|---|---|---|
| QA-01 | Unit/integration với API doubles và kiểm tra ZIP | Quy tắc dữ liệu, xử lý URL, dung lượng, export và crop toán học trong các case đã chạy | Chrome permission, ảnh thật hoặc fidelity |
| QA-02 | Browser fixture chạy capture/replay | DOM/CSS và ảnh của fixture trong môi trường đã ghi | Toàn bộ toolbar, service worker, permission, IndexedDB và download của extension |
| QA-03 | E2E extension trên Chromium + kiểm tra cài thủ công Chrome | Luồng extension và quyền/tác vụ/download thực tế trong môi trường được ghi | Người dùng đã chấp nhận mọi sai khác hình ảnh |
| QA-04 | Overlay/diff và người dùng review cặp hợp lệ | Kết quả cho đúng section, viewport, trạng thái và bản dựng đã xem | Kết quả cho viewport/trang/trạng thái khác |

Mỗi lần chạy phải ghi môi trường, thao tác, capture ID liên quan, kết quả và đường dẫn bằng chứng. Chưa chạy giữ là **chưa xác minh**. Dữ liệu fixture là nội dung tổng hợp không nhạy cảm; dùng thêm ít nhất một section từ công việc thực tế mà người dùng được phép thu để kiểm chứng workflow.

### 5.2. Kịch bản nghiệm thu bản đầu

| ID | Yêu cầu | Thiết lập và thao tác | Kết quả mong muốn | Bằng chứng và trạng thái hiện tại |
|---|---|---|---|---|
| TC-01 | CAP-01…06, PROD-01 | Chụp section DOM/CSS tổng hợp nằm trọn viewport, có flex/grid, chữ, pseudo-element và ảnh | Ảnh và metadata khớp vùng; chỉ rõ readiness, asset và giới hạn | Capture/ZIP + browser fixture và extension; chưa xác minh |
| TC-02 | CAP-01, CMP-03 | Chụp section cao hơn viewport, rồi section ngoài viewport | Nhãn một phần/không có ảnh; vẫn xuất dữ liệu có giới hạn; không nghiệm thu toàn section | Browser và ZIP; toán crop đã có kiểm tra mô phỏng, browser chưa xác minh |
| TC-03 | CAP-04, PROD-02 | Nhúng ảnh/font từ origin cần quyền; thử cấp, từ chối, MIME sai và vượt dung lượng | Không tải khi thiếu quyền; lỗi có nguyên nhân; gói không tự nhận đủ asset | Node kiểm tra một số quy tắc đã đạt; browser thực tế chưa xác minh |
| TC-04 | CAP-05 | Font/ảnh chậm; text hoặc layout đổi giữa đo và screenshot | Ghi chưa ổn định hoặc yêu cầu chụp lại; không kết luận ổn định chỉ từ geometry | Browser + snapshot/log; chưa xác minh |
| TC-05 | CAP-03, CAP-05 | Đổi tab, scroll, resize hoặc điều hướng trong lúc chụp | Không lưu một capture thành công với ảnh sai tab/trạng thái | Guard mô phỏng đã có; toàn extension chưa xác minh |
| TC-06 | CAP-06 | Capture fixture có script/event handler/form và URL tài nguyên ngoài | Replay inert; không thực thi script, submit form hoặc tự tải mạng trang gốc | Một số CSP/export kiểm tra đã đạt; browser/network chưa xác minh |
| TC-07 | CAP-02, PROD-06 | Capture ancestor transform, scroll container, Shadow DOM/iframe hoặc canvas | Hiển thị giới hạn đúng phần thu được; không hứa phục hồi nội dung thiếu | Browser + ảnh và cảnh báo; chưa xác minh |
| TC-08 | CMP-01…06 | Ghép hai capture của section giống nhau, cùng môi trường/trạng thái | Cặp hợp lệ; căn đúng; metric/overlay không bị thay kích thước để khớp | Pairing/diff chưa triển khai; chưa chạy |
| TC-09 | CMP-04, VIS-01…04 | Đổi font hoặc width để tiêu đề xuống thêm dòng; đổi crop ảnh và gap | Sai khác vẫn nhìn thấy, kể cả phần nằm ngoài kích thước ảnh còn lại; không kéo giãn hoặc chỉ so phần giao nhau | Pairing/diff chưa triển khai; chưa chạy |
| TC-10 | CMP-02…03 | Ghép cặp khác viewport/DPR/zoom hoặc một ảnh một phần | Hiển thị điều kiện không tương đương; chỉ xem tham khảo, không kết luận đạt | Pairing/diff chưa triển khai; chưa chạy |
| TC-11 | PROD-07, CMP-06 | Giữ capture gốc đang review rồi tạo thêm hơn 5 capture | Baseline/cặp đang dùng không bị prune âm thầm; phiên review truy lại được | Bảo vệ cặp chưa triển khai; chưa chạy |
| TC-12 | REB-01…05, PROD-02…06 | Xuất ZIP → AI dựng React/TS/CSS → chạy localhost → chụp → so → ghi lỗi → xuất brief sửa → chụp bản sửa; đổi bằng chứng/checklist sau một lần duyệt | Truy được từng vòng; người dùng duyệt đúng nội dung cặp và báo cáo; phiên thay đổi chưa được duyệt, không tự đặt đạt từ metric | [Hai vòng đã qua Chromium trên fixture](../workflow/tasks/M2-REVIEW-LOOP.md). [Người dùng đã duyệt bốn cặp Xưởng Mực](../workflow/tasks/M3-XUONG-MUC-REVIEW.md). |
| TC-13 | PROD-07 | Xem và xóa dữ liệu local, kiểm tra dữ liệu đã xuất riêng | Phạm vi xóa rõ ràng; không giả định xóa local sẽ xóa ZIP người dùng đã chia sẻ | Luồng quản lý dữ liệu cần đặc tả chương 04/08; chưa chạy |
| TC-14 | CAP-03, CMP-02 | Mở capture v1; thử ghép khi metadata cần thiết chưa có | Đọc được capture; ghi dữ liệu chưa xác định và yêu cầu chụp lại khi cần | Migration/validation mới chưa triển khai; chưa chạy |

### 5.3. Nghiệm thu nhánh phân tích A1–A3

PROD-08…12 và AUD-01…07 có test tương ứng ở chương 14–18 cùng cổng A1/A2/A3 chương 18. Đây là **test bổ sung chưa chạy**, không nằm trong 11 kiểm thử prototype hoặc 14 kịch bản static ở mục 5.2. Cổng M3 dưới đây nghiệm thu snapshot/so/sửa tĩnh; cổng A3 không tự chứng minh static M3 hoặc responsive M4 và ngược lại.

### 5.4. Điều kiện hoàn thành M3

- [ ] Chương 01–12 đã có đặc tả và các quyết định liên quan không mâu thuẫn.
- [ ] PROD-01…PROD-07 có triển khai và bằng chứng theo TC-01…TC-14; các case kiểm thử toàn luồng đã chạy.
- [ ] Node integration hiện có tiếp tục đạt; test mới cho hành vi mới có kết quả và giới hạn được ghi.
- [ ] Có E2E extension thật, kiểm tra cài thủ công Chrome và bằng chứng ZIP/download, không chỉ harness chạy module capture trong trang.
- [ ] Hoàn thành ít nhất một vòng sửa trên fixture và một section công việc thực tế được phép thu; có checklist và người dùng duyệt ảnh.
- [ ] Các case lỗi/không hỗ trợ trả đúng nhãn và cách phục hồi. “Đạt” cho case âm tính nghĩa là xử lý giới hạn đúng, không phải nội dung đó đã được tái dựng đầy đủ.
- [ ] Capture v1 đọc được; dữ liệu gốc đang dùng không bị dọn âm thầm; báo cáo truy được đúng capture/lần dựng.
- [ ] Không còn lỗi ảnh hưởng dữ liệu, quyền, replay an toàn hoặc luồng chính. Sai khác nhỏ và giới hạn hình ảnh còn lại được ghi rõ và người dùng chấp nhận cho từng review.
- [ ] Có hướng dẫn local, quản lý dữ liệu, khôi phục lỗi và danh sách môi trường thực sự đã kiểm thử.

TC-01…TC-14 là **14 kịch bản nghiệm thu dự kiến**, không phải 14 kiểm thử đã chạy. Chúng tách biệt với **11 kiểm thử hiện có vừa chạy đạt**.

Điều kiện hoàn thành tài liệu chương 01: phạm vi, PROD/CAP/CMP/REB/VIS/QA và kịch bản nghiệm thu được mô tả nhất quán, dẫn được tới các chương sở hữu. Điều này độc lập với checklist M3; viết xong SDD không đánh dấu M3 hoàn thành.

## 6. Công việc triển khai cùng phụ thuộc

| ID | Công việc | Chương sở hữu / phụ thuộc | Kết quả cần có |
|---|---|---|---|
| WORK-01 | Đặc tả luồng người dùng và các trạng thái | 02; dựa trên chương 01 | Luồng capture, bàn giao, pairing, review và phục hồi rõ ràng |
| WORK-02 | Chốt hợp đồng và vòng đời dữ liệu/tác vụ | 03–04 sau 02 | Validation/version, tương thích v1, bảo vệ baseline, hành vi lỗi/quyền/lưu |
| WORK-03 | Làm capture và tài nguyên đáp ứng CAP-* | 05–07 sau 04 | Ảnh, DOM/CSS, environment, readiness, crop và asset có trạng thái đáng tin |
| WORK-04 | Hoàn thiện kiểm tra capture và gói AI | 08–09 sau 05–07 | Studio phản ánh giới hạn; ZIP với file asset dùng được và brief React/TS/CSS |
| WORK-05 | Triển khai cặp so sánh và report đáp ứng CMP-*/REB-* | 10–11 sau 09 | Xem cạnh nhau, overlay/diff, review, brief sửa và lịch sử bằng chứng |
| WORK-06 | Chạy nghiệm thu toàn luồng theo QA-* và TC-* | 12; kiểm thử đi cùng từng WORK | Kết quả tái lập, local guide và người dùng review |
| WORK-07 | Mở rộng responsive và nhiều trạng thái | 13 sau M3 | Bộ tham chiếu theo viewport/trạng thái; giữ rõ phạm vi từng review |

Các WORK trên là công việc sản phẩm **chưa được hoàn thành bởi việc viết chương này**. Các hợp đồng ở chương sau phải giữ nguyên các định nghĩa và tiêu chí của chương 01; khi thay đổi yêu cầu sản phẩm, cập nhật cả quyết định trong roadmap và ID bị ảnh hưởng trước khi triển khai.

### Lịch sử thay đổi

| Ngày | Phiên bản | Thay đổi | Ảnh hưởng tới chương khác |
|---|---|---|---|
| 2026-11-26 | 0.1 | Bản thảo đầu tiên từ roadmap đã thống nhất; xác lập phạm vi và tiêu chí capture/so/rebuild/QA | Làm đầu vào cho chương 02–12; chương 13 thuộc mốc sau |
| 2026-11-26 | 0.2 | Đồng bộ với đủ 13 chương, hợp đồng environment và trạng thái đặc tả/triển khai | Chương 03–04/10 là nguồn chi tiết kỹ thuật |
| 2026-11-26 | 0.3 | Mở rộng mục tiêu phân tích thiết kế, media, motion và 3D; thêm tiêu chí AUD và ưu tiên A1–A3 | Nối chương 14–18; giữ riêng nghiệm thu capture tĩnh |
