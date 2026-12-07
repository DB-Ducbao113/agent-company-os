# SDD 14 — Tự phân tích thiết kế khi mở trang

| Thuộc tính | Giá trị |
|---|---|
| Phiên bản | 0.3 |
| Trạng thái tài liệu | Bản thảo chi tiết theo yêu cầu mở rộng media/motion/3D |
| Trạng thái triển khai | Chưa có auto scanner hoặc PageAnalysis trong prototype |
| Cập nhật | 2026-11-26, Asia/Bangkok |
| Mốc | A1; nhánh phân tích ưu tiên, không chờ responsive M4 |
| Phụ thuộc | [03](03-architecture-and-permissions.md), [04](04-data-and-storage.md), detector [15](15-media-and-video-analysis.md)–[17](17-3d-and-renderer-analysis.md), báo cáo [18](18-recommendations-and-motion-qa.md) |
| Bằng chứng | API/giới hạn được đối chiếu tài liệu chính thức; mọi test mới chưa chạy |

## 1. Mục tiêu, phạm vi và hiện trạng

Khi người dùng mở website đã bật phân tích, extension tạo bản đồ kỹ thuật của phần trang quan sát được: layout, typography, ảnh/video, animation và dấu hiệu 3D; hiển thị lý do và đề xuất dựng lại. Đây là phân tích có bằng chứng, không khôi phục toàn bộ mã nguồn hoặc ý đồ tác giả.

Prototype hiện chỉ inject capture khi thao tác, thu một trạng thái và cảnh báo nội dung động. Audit trang là luồng mới, tách khỏi Capture tĩnh. Quét trang không đồng nghĩa chụp toàn trang, đọc nội dung iframe hoặc tải tất cả media.

| ID | Yêu cầu | Tiêu chí |
|---|---|---|
| 14-REQ-01 | Tự quét trên website được người dùng bật | Không autorun trước khi bật/cấp quyền; bật không bao gồm mọi website |
| 14-REQ-02 | Bản đồ kỹ thuật theo vùng với giới hạn coverage | Phát hiện được viewport hiện tại, node ngoài viewport và vùng chưa quan sát được phân biệt |
| 14-REQ-03 | Từng kết luận có nguồn và mức xác minh | Không gán phần trăm tin cậy chưa hiệu chỉnh |
| 14-REQ-04 | Quét nhẹ, không can thiệp trang | Không click, scroll, pause, seek hoặc hook runtime của website |
| 14-REQ-05 | Hỗ trợ SPA/lazy-load bằng rescan có giới hạn | Không tuyên bố đã thấy animation hoặc asset chưa xuất hiện |
| 14-REQ-06 | Người dùng xem/lưu/xóa/xuất chủ động | Auto scan không tự upload hoặc lưu lịch sử duyệt vĩnh viễn |

## 2. Hành vi mong muốn và luồng xử lý

### 2.1. Bật theo website

1. Trên tab HTTP(S), người dùng mở popup và chọn “Bật phân tích trên website này”.
2. Hiển thị scheme/host và phạm vi quyền Chrome thực tế; xin optional host permission trực tiếp từ click. Không xin tất cả URL mặc định.
3. Chính sách app lưu URL.origin có port chính xác. A1 cố ý dùng permission/registration pattern scheme+hostname không ghi port, vì vậy browser có thể cấp rộng hơn exact origin. Worker và script guard origin trước inventory/style. Chrome docs hiện mô tả optional port; không khẳng định API không hỗ trợ port hoặc đã kiểm mọi Chrome version. [Chrome Match patterns](https://developer.chrome.com/docs/extensions/develop/concepts/match-patterns).
4. Register content script với match pattern của host được cấp, runAt document_idle, world ISOLATED, allFrames false; persistAcrossSessions true cho site đã bật. Tab hiện tại được inject sau grant nếu chưa có scanner.
5. Nhiều origin cùng scheme/host dùng registrationId chung, giữ registration khi còn origin enabled cần nó. Tắt một site thì chặn commit/stop script đúng origin trước, xóa policy đó và chỉ unregister nếu hết origin cần registration; unregister không tự gỡ listener đang chạy. Không tự thu hồi quyền host mà tính năng nhúng asset khác còn dùng; UI có hành động quản lý quyền riêng.
6. Khi permission bị thu hồi từ Chrome, dừng quét/observe và ghi coverage bị giới hạn, không lặp hộp xin quyền nền.

Quy tắc triển khai từng bước cho registration và HELLO chỉ đọc ở [SITE003 bootstrap](contracts/site-bootstrap-v1.md). HELLO bootstrap không tạo scan generation. Chế độ chạy quét dùng ANALYSIS_HELLO khi scanner đã được nối.

Nguồn: [Chrome dynamic content scripts](https://developer.chrome.com/docs/extensions/reference/api/scripting#method-registerContentScripts), [Permissions](https://developer.chrome.com/docs/extensions/reference/api/permissions). Content script mặc định ở isolated world, không tự nhìn thấy biến JavaScript private của trang. [Chrome content scripts](https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts).

### 2.2. Hai lớp quét

**Quét nhẹ tự động:** enumerate tối đa 5.000 DOM elements trong main frame; nhận diện tag/semantic role, rect sơ bộ, media/canvas, candidate motion. Chỉ đọc bộ style chọn lọc của tối đa 200 node ưu tiên visible hoặc do người dùng chọn. Không copy body text, form values hoặc toàn bộ computed CSS của 5.000 node.

Mỗi batch mục tiêu tối đa 8 ms main thread, yield giữa batch; giới hạn 300 ms activeWorkMs và 2 giây elapsedMs cho một scan sau debounce. activeWorkMs là tổng performance.now elapsed trong các batch, gồm API đồng bộ, loại thời gian yield; không gọi đây là CPU profiling chính xác. Ghi maxBatchMs/activeWorkMs/elapsedMs thật trong collection. Ngưỡng là budget app cần benchmark; đạt giới hạn thì dừng và ghi coverage partial, không làm toàn bộ tab treo. Trình duyệt không cho ngắt một API đồng bộ đang chạy: đo elapsed sau mỗi batch và không tuyên bố bảo đảm hard real-time.

**Phân tích sâu có chủ đích:** người dùng chọn tối đa 50 target trong các candidate, bắt đầu ObservationSession theo chương 16. Quét tự động không ngầm bật recording khi trang có chuyển động.

### 2.3. Coverage, vùng và rescan

- Nhóm vùng bằng ancestor section/header/nav/main/footer hoặc container layout, gán nodeKey trong chính một document analysis. Không gọi chúng là component React gốc.
- Mỗi vùng có rect, dấu hiệu layout, media/animation/3D, source refs và limitation. Hidden/offscreen chỉ ghi metadata tìm thấy; không gọi là đã quan sát chuyển động.
- Main-frame DOM inspection không bao phủ iframe hoặc closed shadow; ghi boundary riêng. Không có DOM signature không có nghĩa công nghệ đó không tồn tại.
- Initial scan khi document_idle; resize, popstate, pageshow hoặc mutation làm thay inventory schedule debounce 750 ms, tối đa 1 scan/3 giây và 10 scan tự động tổng cộng mỗi browser documentId, gồm initial. Manual rescan không tăng auto count nhưng vẫn chịu throttle/one-active-scan. Mỗi generation có HELLO/job riêng theo 03, retry cùng generation không tính lượt mới; worker giữ counters qua restart và từ chối late COMPLETE. Quá mức chờ “Quét lại” của người dùng.
- Không monkey-patch history.pushState. Nếu soft navigation không phát sự kiện/DOM mutation nhận diện được, UI cho rescan thủ công và ghi coverage; không hứa bắt mọi SPA route.
- Đóng/ẩn tab dừng scan pending; quay lại đánh stale và cho scan lại theo budget, không chạy vòng lặp nền liên tục. Chỉ một scanner instance/document, teardown khi điều hướng hoặc tắt site.
- BFCache tách suspend/destroy: pagehide.persisted=true abort scan, clear debounce/yield và disconnect observer nhưng giữ tối thiểu pageshow/control listener; pageshow re-HELLO và kiểm quyền/generation trước khi reattach hoặc inventory. Không reset documentSessionId/WeakMap/counter của cùng browser documentId. persisted=true chỉ là ý định cache, không bảo đảm restore; pagehide.persisted=false hoặc disable/revoke/destroy mới full cleanup. [BFCache lifecycle](https://web.dev/articles/bfcache), [Chrome document identity](https://developer.chrome.com/blog/extension-instantnav).

A1 chỉ dùng profile [PageAnalysis v1](contracts/page-analysis-v1.md): có inventory/layout/typography/media/active animation/CSS depth facts, đề xuất local và view/save. observed cần observation A2; button observe/checkpoint/export analysis pack phải ẩn/disable có lý do khi A2 chưa có. 14-REQ-06 được kiểm theo lát chức năng A1 view/save/delete và A2 export, không đánh PASS cả yêu cầu khi mới có một phần. Report mới không dùng observed hoặc external observation refs chỉ để lấp dữ liệu thiếu.

### 2.4. Trình bày mức xác minh

| Tier | Nghĩa | Ví dụ |
|---|---|---|
| measured | API/DOM trực tiếp cung cấp đúng claim | Computed perspective; video intrinsic size; animation timing từ API |
| observed | Có chuỗi thay đổi được ghi trong observation | Transform đổi khi người dùng cuộn trong khoảng quan sát |
| inferred | Giả thuyết dựa vào dấu hiệu/quan hệ | Có thể là parallax hoặc dùng scene renderer |
| unknown | Chưa đủ bằng chứng hoặc bị giới hạn | Canvas loại renderer chưa xác định |

Tier thuộc từng claim, không thuộc toàn website. “Có canvas” measured không nâng “dùng Three.js” thành measured. Giữ cả counterevidence và câu hỏi cần kiểm chứng. “Không thấy” chỉ có nghĩa không thấy trong coverage/time window, không là phủ định toàn trang.

## 3. Dữ liệu, API/thông điệp và trách nhiệm module

PageAnalysis/DesignFinding/EvidenceRef và store ở [chương 04](04-data-and-storage.md); protocol extension ở [03](03-architecture-and-permissions.md). Không thêm field animation vào Capture tĩnh rồi ghi đè contentHash/readiness. Audit có thể link CaptureRef đã được người dùng chọn để làm ảnh minh họa, không tự tạo capture hoặc PNG.

| Thành phần | Trách nhiệm |
|---|---|
| Site policy controller | Grant/deny/revoke, match pattern và origin guard |
| Scanner content script | Inventory, nodeKey, budget và detector trực tiếp |
| Worker | Kiểm sender/document/policy, job receipts, lưu khi người dùng yêu cầu |
| Detector registry | Chạy rule layout/media/motion/3D có version và output chuẩn |
| Studio analysis view | Chọn vùng, evidence/tier/coverage, observe và lưu/xuất |
| Recommendation engine | Quy tắc local theo chương 18; không tự gọi AI |

Auto result mặc định chỉ là ephemeral: chrome.storage.session giữ tối đa 1 analysis mới nhất/tab, tối đa 10 tab, JSON tối đa 1 MiB/analysis và 4 MiB JSON tổng của các analysis ephemeral; vượt thì giữ tab đang xem và loại kết quả ít dùng có thông báo. Kiểm quota storage.session thực và giữ chỗ cho rendererSessionId/throttle/control data; lỗi quota vẫn phải xử lý, không coi 4 MiB UTF-8 là số byte bộ nhớ Chrome chắc chắn dùng. Session result không sống qua browser restart và không gọi là lịch sử đã lưu.

“Lưu bản phân tích” tạo record bất biến trong IndexedDB DB v3. Mỗi rescan đã lưu có ID/hash mới; lựa chọn source document/range/time không được suy từ page title. NodeKey không là ID cross-document. Lưu background không mở tab Studio hoặc popup tự động; badge cho biết có kết quả/coverage limit, người dùng bấm xem.

## 4. Trường hợp lỗi, giới hạn và phục hồi

| Tình huống | Hành vi |
|---|---|
| Chưa bật site/deny/revoke | Không autorun; giải thích và giữ capture thủ công còn được phép |
| Browser restricted page/incognito chưa cho phép | Không inject; không đổi setting để lách |
| Quá node/style/time budget | Analysis coverage partial, ghi lý do/số lượng; không gọi full |
| DOM thay nhanh/route thay khi scan | Dừng generation cũ; rescan debounced hoặc manual |
| Tab hidden/navigation/document thay | Stop, gap/stale label; không gộp nodeKey của trang mới |
| Cross-origin iframe/shadow boundary | Unknown coverage, không scan bên trong như main frame |
| Site dùng JS minified/private closures | Không đoán tên thư viện từ một CSS class hoặc canvas |
| Lưu/quota/hash lỗi | Không báo đã lưu; giữ ephemeral nếu còn phiên, không dọn baseline để nhường chỗ |

## 5. Test case, bằng chứng và tiêu chí hoàn thành

Tất cả test mới **chưa chạy**. Bằng chứng gồm policy, native permission UI, fixture inventory, budget measurements, findings JSON và network assertions.

| ID | Kịch bản | Kết quả cần chứng minh |
|---|---|---|
| 14-TC-01 | Chưa bật, grant/deny/revoke, tắt khi script đã inject | Autorun/cleanup đúng; không quyền hoặc scan ngoài allowlist |
| 14-TC-02 | Hai port cùng host, khác scheme/subdomain | Chrome permission scope được giải thích đúng; app origin guard không quét nhầm |
| 14-TC-03 | Reload/browser restart/worker restart/nhiều tab | Script không trùng, ephemeral đúng retention, không tự bật observation |
| 14-TC-04 | 5.001 node, 201 style candidates, mutation storm | Budget/coverage và debounce có số đo, không full claim |
| 14-TC-05 | SPA/lazy-load/hidden/iframe/closed shadow | Stale/boundary/unknown đúng, rescan manual có đường dùng |
| 14-TC-06 | Có canvas nhưng renderer khác nhau, DOM gợi ý thư viện sai | Tier/counterevidence không biến heuristic thành kết luận chắc chắn |
| 14-TC-07 | Form/text riêng tư và no-network page | Không thu input/body text đại trà, không upload/auto fetch/media play |
| 14-TC-08 | Save/rescan/delete/quota | Record/hash mới và reference protection, không mất capture cũ |
| 14-TC-09 | Manual chưa enabled, HELLO retry, generation cũ, hai port chung registration | Quyền/mode/counter/late-result đúng theo 03-TC-08…10 |
| 14-TC-10 | Layout facts và privacy canary trong keyframes, A1 view với A2 chưa có | Có owner task/whitelist, không lưu custom/content, không giả chức năng A2 khả dụng |

Hoàn thành A1 phần scanner khi Chrome thật chứng minh auto scan site đã bật, coverage/tier đúng và hiệu năng đạt budget trên fixture đã ghi môi trường. Không dùng tính đầy đủ DOM scan để suy ra đã tái dựng hết animation.

## 6. Công việc triển khai cùng phụ thuộc

| ID | Công việc | Phụ thuộc | Trạng thái |
|---|---|---|---|
| 14-WORK-01 | Policy UI, registration và teardown | 03–04 | Chưa bắt đầu |
| 14-WORK-02 | Inventory/detector pipeline/budget/coverage | 15–17 | Chưa bắt đầu |
| 14-WORK-03 | Analysis view, ephemeral/save/ref lifecycle | 04, 08, 18 | Chưa bắt đầu |
| 14-WORK-04 | Site/SPA/permission/performance fixtures và manual Chrome | 12, 18 | Chưa bắt đầu |

### Lịch sử thay đổi

| Ngày | Phiên bản | Thay đổi | Ảnh hưởng |
|---|---|---|---|
| 2026-11-26 | 0.1 | Auto page analysis có coverage và bằng chứng | Bổ sung nhánh A vào chương 01–13 và 15–18 |
| 2026-11-26 | 0.2 | Review A1: shared host registration/origin guard, generation/cap, work-time metrics và scope A1 | Nối appendix 04, PROTO/SITE/SCAN/LAYOUT; chưa chạy runtime |
