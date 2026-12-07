# SDD 17 — Nhận diện CSS 3D, canvas và renderer

| Thuộc tính | Giá trị |
|---|---|
| Phiên bản | 0.3 |
| Trạng thái tài liệu | Đã đối chiếu triển khai A1/A2 |
| Trạng thái triển khai | Quét CSS depth, canvas và media thụ động, ghi ranh giới DOM, chọn canvas và lưu ảnh mốc trong Studio |
| Cập nhật | 2026-11-28, Asia/Bangkok |
| Mốc | A1 nhận diện surface/CSS; A2 liên kết observation và đề xuất |
| Phụ thuộc | [04](04-data-and-storage.md), [14](14-page-design-analysis.md), [15](15-media-and-video-analysis.md), [16](16-animation-and-motion-observation.md), [18](18-recommendations-and-motion-qa.md) |
| Bằng chứng | [Ma trận ca và báo cáo Chromium](../workflow/tasks/CH17-18-ADDITIONAL-QA.md) |

## 1. Mục tiêu, phạm vi và hiện trạng

Tách chiều sâu CSS, vùng canvas, engine render có bằng chứng và video/ảnh mô tả 3D để đề xuất kỹ thuật phù hợp. Phát hiện surface không đồng nghĩa phục hồi scene gốc.

[Scanner audit](../../extension/audit/inventory-detectors.js) đọc CSS, kích thước canvas và metadata media trong isolated world. Bản chụp tĩnh có pipeline riêng. Khi chọn ảnh mốc trong phiên quan sát, Studio giữ tham chiếu vùng, thời điểm và SHA-256 của PNG.

| ID | Yêu cầu | Tiêu chí |
|---|---|---|
| 17-REQ-01 | Canvas/WebGL/Three.js/CSS3D/video3D là các claim khác nhau | Không nâng tier theo sự xuất hiện của một tag hoặc tên thư viện |
| 17-REQ-02 | Đọc thuộc tính CSS/surface không can thiệp renderer | Không gọi getContext hoặc GPU readback để thử loại |
| 17-REQ-03 | Mỗi attribution liên kết đúng vùng và nguồn | Script có trên trang không chứng minh điều khiển mọi canvas |
| 17-REQ-04 | Observation giữ quan hệ với thao tác ở mức có bằng chứng | Một ảnh không chứng minh orbit/interactive scene |
| 17-REQ-05 | Đề xuất nêu tài nguyên/logic chưa có | Không nói đã trích model/shader/camera gốc |
| 17-REQ-06 | Coverage iframe/shadow/worker rõ | Thiếu global không là bằng chứng không dùng 3D |

## 2. Hành vi mong muốn và luồng xử lý

### 2.1. Surface và CSS depth

Trong budget scanner chương 14, liệt kê canvas/video/iframe/custom element có liên quan, rect CSS và kích thước backing store của canvas; giữ hai loại kích thước riêng. Canvas backing resolution không là phân giải video hoặc model detail.

Đọc perspective/perspective-origin, transform/transform-origin/transform-style, backface-visibility và clipping của target/ancestor có giới hạn. Phân tích matrix khi cần nhưng không gọi matrix3d/preserve-3d/translateZ(0) riêng lẻ là hiệu ứng 3D đã nhìn thấy. Identity matrix hoặc lớp compositing có thể không tạo chiều sâu rõ.

Finding measured được phép: “computed perspective 900px”, “transform chứa rotateY/matrix3d”, “có canvas với backing size này”. Finding về cảm giác chiều sâu nhìn thấy cần observation/checkpoint hoặc ghi là inferred.

Nguồn: [CSS transform-style](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/transform-style), [HTMLCanvasElement.getContext](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/getContext). getContext có thể lấy/tạo rendering context; detector không dùng nó như phép kiểm tra không side effect.

### 2.2. Tín hiệu renderer/engine

| Tín hiệu | Kết luận tối đa trong A1/A2 |
|---|---|
| Canvas tag | Có canvas; loại renderer unknown |
| CSS 3D properties | Có CSS tạo điều kiện chiều sâu; visual behavior cần evidence riêng |
| Script URL/module name gợi Three.js/GSAP | Hint ở mức trang, không là attribution chắc cho target |
| model-viewer/custom tag | Có component/tag mang tên đó; có thể giả lập, cần config/link evidence |
| Iframe URL gợi dịch vụ scene | Có embed source đã lọc; nội dung bên trong chưa được scan |
| Video chứa cảnh mô phỏng 3D | Video/media surface đã đo; semantics cảnh 3D là nhận xét cần phân định |
| Canvas đổi hình ở checkpoint | Đã thấy khác biệt hình vùng đó; chưa biết WebGL/WebGPU/2D hoặc engine |

Không fetch toàn bộ JS bundle/source map/model để grep engine theo mặc định. Không gọi page functions, nhìn vào closure/private scene hoặc đoán engine từ kiểu easing. Evidence mâu thuẫn được giữ; nếu library hint và canvas2D độc lập cùng trang thì không gán Three.js cho canvas.

Main-frame isolated world không chia sẻ page globals; absence của window.THREE hoặc tên script không phủ định Three.js đã bundle/đổi tên. Giữ claim renderer unknown nếu chỉ có dấu hiệu gián tiếp. [Chrome content scripts](https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts).

### 2.3. Quan sát người dùng điều khiển

Người dùng chọn vùng rồi tự kéo/cuộn/rê chuột. Chương 16 ghi CSS/property changes và marker PNG có điều kiện. Chỉ khi có evidence hình ảnh hoặc thay đổi property mới ghi observed change; event pointer riêng lẻ không chứng minh canvas đã đổi pixel.

Không read getImageData/toDataURL/GPU buffer hoặc shader source để thăm dò audit. Không liên tục chụp màn hình 4K. Với canvas/video pixel đổi mà DOM bất động và không có checkpoint, kết luận là motion chưa xác minh, không “đứng yên”.

Orbit tương tác, camera theo scroll và scene realtime là claim riêng. Hai ảnh khác có thể do video/animation tự chạy; quan sát đồng thời pointer không tự xác nhận nguyên nhân.

### 2.4. Hướng dựng lại

- Card/layer depth có CSS evidence: đề xuất CSS perspective/transform và interaction cần được xác minh.
- Scene tương tác có evidence đủ và có hoặc cần model/texture: đề xuất engine scene 3D phù hợp yêu cầu; ghi model/material/lighting/camera/shader còn thiếu.
- Có video surface tạo cảnh: đề xuất media+CSS khi đáp ứng mục tiêu, không giả có model tương tác.
- Canvas renderer unknown: đưa lựa chọn có điều kiện và bước xác minh, chưa chốt thư viện.

Đề xuất là RebuildRecommendation chương 18, không trở thành technology detection fact. Không tạo model thay thế rồi gọi là trích xuất gốc; quyền kỹ thuật đọc được tài nguyên không xác nhận quyền tái sử dụng.

## 3. Dữ liệu, API/thông điệp và trách nhiệm module

Hợp đồng PageAnalysis/DesignFinding/Evidence/Recommendation theo [04](04-data-and-storage.md). Surface evidence ghi nodeKey/frame boundary, rect/backing dimensions/units, API/property, timestamp, raw value đã lọc và giới hạn. Selector chỉ giúp tìm lại, không liên kết chắc xuyên document.

| Thành phần | Trách nhiệm |
|---|---|
| Passive detector | CSS/surface/embed hints, không tạo context |
| Analysis coordinator | Liên kết claim với region/evidence và coverage |
| Observation controller | Timeline/checkpoint theo điều kiện chapter 16 |
| Studio | Tier, counterevidence, missing assets và phương án |
| Recommendation engine | Chọn rule có điều kiện, không thăm dò renderer riêng |

Một finding measured về tag canvas và finding inferred về engine dùng hai ID khác nhau. Mỗi finding có evidenceRefs/counterEvidenceRefs/limitations; không lấy tier mạnh nhất trong input để tự nâng claim rộng hơn.

Deep instrumentation không thuộc A1/A2. Nếu mở mốc tương lai, cần SDD riêng: người dùng opt-in, MAIN world/document_start, reload rõ, source boundary và cách tháo hook. Cài sớm vẫn không bảo đảm phục hồi scene private, worker, source gốc hoặc context đã tạo. Không bổ sung hook constructor/getContext/rAF hay quyền debugger ngầm trong đợt này.

Trong Observation Pack, MCP có thể mô tả canvas đứng yên và phủ khung nhìn bằng `backingSize` của target cùng rect hai chiều đã được kiểm tại các mốc ghép. Đây là bằng chứng về lớp hiển thị. Muốn phân tích chuyển động bên trong, người review so cùng điểm nhận dạng trên ảnh checkpoint và thử riêng hành vi cuộn, kéo và để yên. [Quy trình cảnh toàn màn hình](../workflow/COMPONENT-REBUILD.md#mẫu-cảnh-toàn-màn-hình-đổi-hướng-khi-cuộn)

## 4. Trường hợp lỗi, giới hạn và phục hồi

| Tình huống | Hành vi |
|---|---|
| Renderer đã khởi tạo trước scan | Surface measured, renderer có thể unknown; không hứa late attach đọc được scene |
| OffscreenCanvas/worker/WebGPU | Không ép nhãn WebGL; ghi giới hạn audit main frame |
| Iframe cross-origin/same-origin chưa có scanner/frame contract | Chỉ boundary/embed metadata; không báo đã scan bên trong |
| Closed/open shadow chưa được collector hỗ trợ | Coverage limit; không giả flatten shadow |
| Matrix3d identity/translateZ(0) | Không gán live 3D scene hoặc depth observed |
| Model-viewer giả/script hint sai | Inferred/unknown, giữ counterevidence, không đánh confirmed |
| Node thay hoặc trang bận | Đóng track/stale/budget theo 14–16; không merge nodeKey sai |
| Không checkpoint pixel | Không kết luận canvas đổi/đứng yên từ DOM property không đổi |

Chưa bao phủ toàn shadow/iframe/worker là giới hạn sản phẩm chủ động. Audit có thể đề xuất người dùng mở embed như tab riêng và bật site đó, nhưng không tự mở/click/đăng nhập hoặc vượt quyền.

## 5. Test case, bằng chứng và tiêu chí hoàn thành

Fixture Chromium đã kiểm CSS perspective, Canvas2D, WebGL, WebGPU và OffscreenCanvas do worker vẽ. Các ca âm dùng module Three.js đổi tên, video cảnh 3D kết xuất trước, embed giả và canvas bị thay sau khi cuộn. Hai mốc cùng geometry có PNG khác hash. Bộ đếm thụ động có positive control ở đúng isolated world. [Bằng chứng renderer và các ca theo chương](../workflow/tasks/CH17-18-ADDITIONAL-QA.md)

| ID | Kịch bản | Kết quả |
|---|---|---|
| 17-TC-01 | Card perspective/rotateY và identity matrix/translateZ(0) | CSS facts đúng, không mọi matrix3d đều thành visual 3D |
| 17-TC-02 | Canvas2D animation, WebGL, WebGPU | Canvas có, renderer unknown khi passive evidence chưa đủ, không đoán engine |
| 17-TC-03 | Tải Three.js nhưng canvas khác dùng 2D; bundled rename | Không attribution sai hoặc absence claim |
| 17-TC-04 | Video render cảnh 3D, model-viewer/Spline hint giả | Media/embed fact tách semantic/engine inference |
| 17-TC-05 | OffscreenCanvas worker, iframe/shadow boundaries | Coverage và unknown đúng, không giả đọc context |
| 17-TC-06 | Init sớm/node thay/camera theo scroll | Giới hạn thời gian/ref và tương quan đúng |
| 17-TC-07 | Counter đúng isolated realm + positive-control violating probe trước detector | Counter thật thấy probe rồi reset; detector không probe/readback/auto interaction, không false PASS bằng MAIN-only spy |
| 17-TC-08 | Checkpoint có/không, canvas pixel đổi DOM bất động | Chỉ ghi motion observed khi có bằng chứng phù hợp |
| 17-TC-09 | Export engine chưa biết và đề xuất có điều kiện | Studio/JSON/brief giữ đúng tier và asset thiếu |

Bằng chứng: fixture ground truth, detection JSON, observation/checkpoint, API-call counters chỉ do harness QA cung cấp và UI screenshots. Scanner chạy ISOLATED world: spy chỉ đặt trong page MAIN không tự chứng minh thấy lời gọi của extension. Harness QA phải instrument đúng execution realm trước detector, hoặc chứng minh counter độc lập bắt được deliberate violating probe. Positive control phải tăng counter, reset rồi mới chạy detector; counter 0 mà probe không bị thấy là QA fail. Áp dụng tương tự getContext/readback/play/seek/fetch. Helper hook chỉ test, không đóng gói hoặc chạy trong extension production. Hoàn thành khi không có nâng cấp canvas/video/library hint thành engine confirmed trái bằng chứng và user truy được đề xuất tới nguồn.

## 6. Công việc triển khai cùng phụ thuộc

| ID | Công việc | Phụ thuộc | Trạng thái |
|---|---|---|---|
| 17-WORK-01 | CSS/surface/hint evidence và rules chống false positive | 04, 14 | Đã kiểm CSS, surface và giới hạn gán renderer trên fixture Chromium |
| 17-WORK-02 | Liên kết region/coverage/session/checkpoints | 16 | Chọn canvas đã đo và đối chiếu hai mốc PNG trong fixture |
| 17-WORK-03 | UI evidence/missing scene assets và recommendations | 18 | Studio và ZIP giữ `RENDERER_UNKNOWN`, tham số canvas và đầu vào cần xác minh |
| 17-WORK-04 | Ground-truth fixtures/no-probe/browser QA | 12, 18 | Đạt fixture Chromium với WebGPU, worker, mock embed, thay node và checkpoint |

### Lịch sử thay đổi

| Ngày | Phiên bản | Thay đổi | Ảnh hưởng |
|---|---|---|---|
| 2026-11-26 | 0.1 | CSS3D/canvas/renderer claims có phạm vi | 04, 14–16, 18 |
| 2026-11-26 | 0.2 | Review QA: counter đúng realm và positive control cho no-side-effects | Không thay giới hạn production; tránh QA xanh giả bằng spy MAIN |
| 2026-11-28 | 0.3 | Đồng bộ trạng thái A1/A2 và nối bằng chứng WebGPU, embed, video 3D và thay node | Bằng chứng áp dụng cho fixture và vùng quan sát đã ghi |
