# SDD 16 — Animation và quan sát chuyển động theo thời gian

| Thuộc tính | Giá trị |
|---|---|
| Phiên bản | 0.2 |
| Trạng thái tài liệu | Bản thảo chi tiết |
| Trạng thái triển khai | Prototype chỉ có computed CSS/cảnh báo animation/replay tĩnh; chưa có observer timeline |
| Cập nhật | 2026-11-26, Asia/Bangkok |
| Mốc | A1 đọc animation công khai; A2 quan sát theo thời gian |
| Phụ thuộc | [03](03-architecture-and-permissions.md), [04](04-data-and-storage.md), [14](14-page-design-analysis.md), [15](15-media-and-video-analysis.md), [18](18-recommendations-and-motion-qa.md) |
| Bằng chứng | API đã đối chiếu tài liệu chính thức; test và hiệu năng observer chưa xác minh |

## 1. Mục tiêu, phạm vi và hiện trạng

Xác định vùng nào chuyển động, thuộc tính nào thay đổi, keyframe/timing nào được browser công khai và bằng chứng nào còn thiếu để dựng lại. Quét nhẹ nhận diện capability, phiên quan sát chủ động mới tạo chuỗi số đo.

[Capture hiện tại](../../extension/capture.js) đo computed style và đóng băng replay; không trích đầy đủ timeline, không biết mọi interaction chưa chạy và không phục hồi thuật toán JavaScript gốc. Canvas motion bên trong không thể kết luận từ DOM bất động; chương 17 xử lý đúng giới hạn đó.

| ID | Yêu cầu | Tiêu chí |
|---|---|---|
| 16-REQ-01 | Đọc CSS Animation/Transition/WAAPI có sẵn | Chỉ công bố animation đã đọc/quan sát, không invent hover chưa kích hoạt |
| 16-REQ-02 | Quan sát có thao tác bắt đầu/dừng và giới hạn | Auto scan không tự ghi click hoặc chuỗi mẫu |
| 16-REQ-03 | Timing/keyframe và giá trị lấy mẫu có source/time/unit | Không nhầm sampling Hz với FPS nguồn |
| 16-REQ-04 | Tương quan khác quan hệ nhân quả | Scroll cùng transform không tự là scroll-linked đã xác minh |
| 16-REQ-05 | Lifecycle/gaps/limits rõ và không sửa trang | Không auto scroll/click/seek/pause/force hover/hook rAF |
| 16-REQ-06 | Checkpoint chỉ là bằng chứng tại mốc có điều kiện | Không diff hai frame tùy ý rồi tuyên bố phục hồi motion |

## 2. Hành vi mong muốn và luồng xử lý

### 2.1. Hai chế độ

Quét nhẹ đọc một lần getAnimations và style candidate trong budget chương 14, không tạo interaction log. Trần A1 áp dụng riêng mỗi scan: tối đa 100 animation được xử lý, 1.000 keyframe output tổng và 200/effect; dùng chung 200 styled nodes cùng batch/activeWorkMs/elapsedMs của toàn scanner, không cấp budget mới cho từng detector. API có thể trả mảng lớn đồng bộ không ngắt được: đo chi phí thật, chỉ giữ phần trong trần, dừng đọc thêm và ghi partial/limitation/counters; không tuyên bố hard deadline hoặc đã thấy mọi animation. Quan sát chủ động yêu cầu chọn vùng/target, hiển thị cấu hình và giải thích dữ liệu sẽ lưu; người dùng tự tương tác với trang.

| Tham số | Mặc định/giới hạn đích |
|---|---|
| Thời lượng | 30 giây, tối đa 60 giây wall time từ bắt đầu |
| Target DOM | Tối đa 50, ưu tiên vùng chọn rồi animation/visible candidates |
| Sampling DOM/CSS | Tối đa 10 Hz, timestamp thực, không bảo đảm bắt mọi chuyển động giữa mẫu |
| Animation discovery | Tối đa 1 lần/giây và sự kiện animation/transition được gộp |
| API animation records | Tối đa 100 animation, 1.000 keyframe tổng/phiên; mỗi effect tối đa 200 |
| Dữ liệu observation | 8 MiB JSON UTF-8, không tính PNG; đạt budget thì kết thúc limit với coverage partial |
| Event records | Tối đa 2.000; không ghi raw phím/input/pointer path |
| Ảnh checkpoint | Tối đa 3 ảnh, không quá 1 ảnh/giây và 8 MiB tổng PNG crop |

Giới hạn là chính sách app cần benchmark; 50 node×10Hz không bảo đảm ít tốn CPU trên mọi trang. Mỗi tick đọc batch theo thời gian thực, đo chi phí và yield; khi quá budget mục tiêu 8 ms/tick lặp 3 tick liên tiếp thì giảm tập target sau khi thông báo hoặc dừng partial, không âm thầm thay target để giữ nhãn full.

### 2.2. Phiên quan sát

1. Người dùng chọn analysis/region và target list. Nếu analysis chưa lưu, panel nêu việc lưu snapshot nền khi bắt đầu phiên để có reference bền vững.
2. START_OBSERVATION gắn document token/analysisRef và cấu hình; trạng thái preparing→recording. Target nhận nodeKey theo document, không lookup bền vững bằng selector.
3. Thu timing/samples/events cần thiết; thời gian tương đối từ performance.now, cộng offset chuẩn hóa của session. Wall timestamp chỉ để chẩn đoán.
4. Tab hidden chuyển paused, ghi gap, không lấy mẫu; hiện lại chỉ resume nếu còn cùng document và chưa hết wall time. Gaps tính vào 60 giây, không kéo dài vô hạn.
5. Khi timer bị tab nền trì hoãn, kiểm deadline đơn điệu trước mọi resume/tick; hết thời lượng thì kết thúc ngay, không lấy mẫu bù. Dừng/hết giờ là completed; navigation/root context mất là interrupted; hủy là cancelled. Phần đã thu chỉ lưu khi user chủ động chọn giữ hoặc phiên đã được xác nhận lưu, luôn kèm lý do/capacity coverage.
6. Session đã kết thúc bất biến; phân tích lại tạo PageAnalysis dẫn xuất tham chiếu session, không đổi bằng chứng.

Một target bị tháo đóng track tại mẫu cuối, không ghép node thay thế theo class/selector. Phần mới chỉ được thêm nếu còn slot và user scope cho phép; limitation phải ghi rõ.

### 2.3. API animation và các suy luận

Dùng Document.getAnimations hoặc Element.getAnimations({subtree:true}) khi hỗ trợ; lọc target theo coverage. Đọc animationName/transitionProperty khi API có, playState/playbackRate/currentTime/startTime, effect.getTiming/getComputedTiming và KeyframeEffect.getKeyframes. Keyframe không phải DOM/CSS source gốc nhưng là dữ liệu browser công khai tại lúc đọc.

[Document.getAnimations](https://developer.mozilla.org/en-US/docs/Web/API/Document/getAnimations), [getKeyframes](https://developer.mozilla.org/en-US/docs/Web/API/KeyframeEffect/getKeyframes), [getComputedTiming](https://developer.mozilla.org/en-US/docs/Web/API/AnimationEffect/getComputedTiming).

Phân biệt declared timing và computed state. Infinity/auto/null/CSS numeric values đi qua codec chương 04, không chuyển null thành 0 hoặc vô hạn thành số giả. Computed progress có thể ra ngoài 0…1 do easing overshoot; không clamp mất bằng chứng và không dùng nó như linear phase duy nhất. Ghi currentIteration/direction/playbackRate cùng phase nếu có.

ScrollTimeline/ViewTimeline chỉ xác nhận khi API/timeline object công khai chứng minh. Khi chỉ thấy scroll và transform cùng đổi, finding tối đa observed correlation; giả thuyết parallax/reveal là inferred, kèm observation interval và counterevidence. [ScrollTimeline](https://developer.mozilla.org/en-US/docs/Web/API/ScrollTimeline).

A1 chỉ giữ property allowlist/typed metadata trong [PageAnalysis v1](contracts/page-analysis-v1.md). Không giữ custom CSS properties, content, arbitrary CSS strings hoặc toàn bộ object getKeyframes; bỏ/không parse an toàn thì limitation/unavailable. Scope property mở rộng ở A2 cũng cần whitelist và privacy fixtures trước khi bật. Lọc URL sâu trong keyframe/property/CSS url(...) và mọi nested evidence value theo cùng chính sách URL; không chỉ lọc URL trang/currentSrc. Giá trị bị che dùng tagged redacted kèm reason, không lưu raw secret trong sample hoặc brief. Không đọc được page global/GSAP object không chứng minh trang không dùng thư viện đó. Không monkey-patch timer/rAF/history hoặc animation.play/pause/currentTime để truy nguồn hay canh checkpoint.

### 2.4. Mẫu và sự kiện

Mẫu giới hạn rect viewport CSS, transform/origin, opacity, filter/clip-path nếu liên quan, scroll offset, viewport và timing animation đã liên kết. Không copy toàn bộ computed CSS ở từng tick. Đọc cùng lượt trước ghi UI để giảm layout thrashing; dùng rAF được throttle 10Hz, timestamp lúc lấy mẫu chứ không thời điểm timer dự kiến.

Ghi tối thiểu scroll offset, pointer enter/leave và click loại sự kiện+nodeKey khi đang observation và đúng target; không event label lấy từ nội dung người dùng, không keydown/clipboard/form value hoặc đường đi con trỏ. Raw pointermove không là event stream; nếu cần theo dõi hover chỉ enter/leave.

Khi browser trễ, giữ gap/time thực; không thêm mẫu giả hoặc nối đường biểu đồ qua đoạn chưa đo. Không đổi rect thành world-space 3D hoặc gọi tốc độ samples là tốc độ render/FPS.

### 2.5. Checkpoint

Người dùng đặt label và nhấn đánh dấu; text marker có thể lưu không ảnh. Chụp PNG cần quyền screenshot thực và tab nguồn active. Quyền autorun theo host không tự đủ cho captureVisibleTab; khi cần activeTab phải người dùng bấm icon/command extension trên tab nguồn. Không lén cấp all_urls/debugger/tabCapture để có ảnh.

Checkpoint lưu requestedAtMs, sampleAtMs và screenshotAtMs riêng; screenshot async/throttle có độ trễ, không giả chúng là cùng một frame. Crop geometry đo trước/sau; nếu rect biến đổi trong lúc chụp thì ảnh chỉ minh họa có uncertainty, không căn tọa độ chắc chắn. Partial theo viewport được giữ. Full bitmap tạm phải bỏ như chương 06; PNG crop theo Resource hash, không tạo Capture tĩnh stable giả.

Quá 3 ảnh/1Hz/8 MiB thì từ chối ảnh thêm và giữ marker text; không giảm resolution ảnh không báo. Đưa 3 mốc vào đúng sessionRef và label/progress/mediaTime nếu biết để người dùng tái lập ở localhost. Chương 18 quy định review theo mốc; screenshot không chứng minh toàn timeline.

## 3. Dữ liệu, API/thông điệp và trách nhiệm module

ObservationSession/Evidence/Checkpoint theo [chương 04](04-data-and-storage.md), protocol theo [03](03-architecture-and-permissions.md). Luồng riêng không sửa Capture.readiness hoặc phá quy tắc comparable chương 10. Animation chuyển động là dữ liệu hợp lệ của observer, dù không stable cho snapshot tĩnh.

| Thành phần | Trách nhiệm |
|---|---|
| Content observer | Discovery, sampling/read-only events, gaps và teardown |
| Worker | Sender/document/user action, job/checkpoint commit và source guard |
| Studio | Target config, record/pause/stop, timeline/evidence/markers |
| Analyzer | Finding có tier/method/coverage, không nâng correlation thành causality |
| Exporter | Session metadata/checkpoints/limitations theo chương 18 |

Mỗi giây checkpoint dữ liệu job theo chunk có số thứ tự, tối đa 256 KiB/message và 8 MiB/phiên; server-side repository xác minh sequence/document/job token. Gửi trùng chunk không tạo mẫu trùng; gap chunk không được lấp bằng dữ liệu giả. Commit final session sau kiểm integrity; interrupted record có số mẫu đã checkpoint, không gọi là đủ 60s.

## 4. Trường hợp lỗi, giới hạn và phục hồi

| Tình huống | Hành vi |
|---|---|
| Animation kết thúc trước quét/effect không đọc được | Giữ phần thật có và limitation, không timeline giả |
| Timeline/progress type chưa hỗ trợ | Tagged/unknown theo codec, không 0 hoặc inferred thành measured |
| Hidden/main thread bận/chunk mất | Gap thực, không nội suy như evidence |
| Canvas đổi pixel nhưng DOM bất động | Không kết luận đứng yên; chapter 17 ghi renderer/motion chưa xác minh |
| Root/node thay/navigation/worker interrupted | Track/session dừng đúng nguồn, không ghép dữ liệu document mới |
| Limit node/keyframe/event/JSON/CPU | Partial/truncated rõ phạm vi và tMs cuối thật, dừng hoặc yêu cầu vùng nhỏ hơn; không drop mẫu cũ âm thầm hoặc tự ghi timeline đủ |
| Checkpoint thiếu permission/PNG fail/quá budget | Marker giữ text/time và reason; không PNG giả |
| Stop/cancel | Teardown observers/listeners/callbacks/timers; không thay trạng thái trang |

## 5. Test case, bằng chứng và tiêu chí hoàn thành

Mọi test mới **chưa chạy**. Lưu session mẫu, expected fixture, timestamp/gap, Chrome version và kiểm tra không có side effect.

| ID | Kịch bản | Kết quả |
|---|---|---|
| 16-TC-01 | CSS finite/transition hover chưa kích hoạt/WAAPI reverse-infinite | Chỉ animation thật có; timing/direction/null/infinite đúng |
| 16-TC-02 | Easing overshoot, timeline CSS numeric/progress null | Codec/source đơn vị giữ đúng, không clamp hoặc phase giả |
| 16-TC-03 | JS transform và scroll độc lập cùng thời gian | Observed samples/correlation, không causal/library claim |
| 16-TC-04 | ScrollTimeline/ViewTimeline có/không API | Measured timeline chỉ khi API hỗ trợ và công khai |
| 16-TC-05 | 70 node, keyframes/event nhiều, 60s busy | Limits/budget/coverage, không ghi đủ giả hoặc vượt 10Hz |
| 16-TC-06 | Hidden-resume/navigation/node thay/chunk trùng/mất | Gaps/sequence/lifecycle và không trộn nguồn |
| 16-TC-07 | Form/key/pointer riêng tư, no observation | Không có input/clipboard/raw key/click history nền |
| 16-TC-08 | Marker delay/moving rect/partial/activeTab thiếu | Ba thời điểm/uncertainty/quyền đúng, không frame atomic giả |
| 16-TC-09 | 4th ảnh, hai marker dưới 1s, PNG vượt 8 MiB | Chặn ảnh đúng nhưng giữ text marker, không downsample |
| 16-TC-10 | Checkpoint cùng tên khác progress/iteration/state | Không coi tương đương hoặc tự có temporal score |
| 16-TC-11 | A1 có 101 animation/201 frame mỗi effect, custom/content/nested URL canary | Cap theo scan, active-work budget chung, partial/omitted đúng; không raw secret hoặc observed giả |

Hoàn thành khi discovery/sampling/lifecycle đúng trong extension thật, budget được benchmark và Studio/ZIP giữ tier/gaps/limitations. Quan sát 10Hz không là phép tái tạo toàn bộ chuyển động gốc.

## 6. Công việc triển khai cùng phụ thuộc

| ID | Công việc | Phụ thuộc | Trạng thái |
|---|---|---|---|
| 16-WORK-01 | Contracts/value codec/chunk/session lifecycle | 03–04 | Chưa bắt đầu |
| 16-WORK-02 | Discovery API và bounded sampler | 14 | Chưa bắt đầu |
| 16-WORK-03 | Observation UI/privacy/markers | 08, 15 | Chưa bắt đầu |
| 16-WORK-04 | Findings/checkpoints/export/motion review | 17–18 | Chưa bắt đầu |
| 16-WORK-05 | Unit/fixture/browser/performance/no-side-effect QA | 12, 18 | Tab ẩn thật và benchmark 50 target/60 giây đã kiểm Chromium trong fixture |

### Lịch sử thay đổi

| Ngày | Phiên bản | Thay đổi | Ảnh hưởng |
|---|---|---|---|
| 2026-11-26 | 0.1 | Temporal observer tách capture tĩnh | 03–04, 06, 10–12, 14–18 |
| 2026-11-26 | 0.2 | Review A1: chốt discovery cap riêng, privacy property allowlist và thời gian thực thi | DATA/MOTION/SCAN có checks tách A1 khỏi observation A2 |
