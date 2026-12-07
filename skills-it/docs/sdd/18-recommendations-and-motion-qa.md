# SDD 18 — Đề xuất dựng lại, gói phân tích và nghiệm thu motion

| Thuộc tính | Giá trị |
|---|---|
| Phiên bản | 0.3 |
| Trạng thái tài liệu | Đã đối chiếu triển khai A1–A3 |
| Trạng thái triển khai | Đề xuất local, Studio, gói quan sát và đánh giá cặp mốc đã có. Phạm vi A3 đã duyệt được ghi trong biên nhận. |
| Cập nhật | 2026-11-28, Asia/Bangkok |
| Mốc | A1 đề xuất từ metadata; A2/A3 observation, checkpoint và nghiệm thu |
| Phụ thuộc | [04](04-data-and-storage.md), [09](09-ai-handoff.md), [10](10-pairing-and-comparison.md), [12](12-qa-and-local-delivery.md), [14](14-page-design-analysis.md)–[17](17-3d-and-renderer-analysis.md) |
| Bằng chứng | [Ma trận ca và báo cáo Chromium](../workflow/tasks/CH17-18-ADDITIONAL-QA.md) · [Đối chiếu và bàn giao A3](../workflow/tasks/A3-HANDOFF.md) |

## 1. Mục tiêu, phạm vi và hiện trạng

Đổi findings kỹ thuật thành đề xuất có thể thực hiện: dùng kỹ thuật nào, dựa bằng chứng nào, tham số nào đã đo và tài nguyên nào còn thiếu. Người dùng có thể xuất gói cho AI ngoài và kiểm tra bản dựng ở các checkpoint có điều kiện.

Không có API AI/tự sửa code trong scope này. Rule engine local tạo báo cáo đầu tiên; coding AI được người dùng chọn chỉ nhận gói do họ chủ động chia sẻ. Replay tĩnh không bị biến thành nơi chạy JavaScript nguồn hoặc bản dựng scene.

| ID | Yêu cầu | Kết quả |
|---|---|---|
| 18-REQ-01 | Đề xuất truy được tới finding/evidence | Không đề xuất engine như thể đã nhận diện chắc chắn |
| 18-REQ-02 | Output có quyết định, tham số, thiếu sót và cách kiểm tra | AI biết measured khác inferred và unknown |
| 18-REQ-03 | Export analysis tự nhất quán, giữ hash/tier/privacy | Không auto gửi file hoặc kèm video/scene gốc chưa có |
| 18-REQ-04 | Đối chiếu motion theo scope/time/checkpoint riêng | Static pixel score không là temporal accuracy |
| 18-REQ-05 | QA đo cả sai khẳng định và phần chưa quan sát | Có negative fixtures, budget/no-side-effect assertions |
| 18-REQ-06 | Các mốc A độc lập với cổng static M3 | Chức năng phân tích được ưu tiên nhưng không tự nghiệm thu capture/replay |

## 2. Hành vi mong muốn và luồng xử lý

### 2.1. Rule engine local

Engine version `local-rebuild-v1` là tập quy tắc xác định, không LLM ngầm. Input là PageAnalysis/finding/session bất biến; output RebuildRecommendation theo chương 04. Cùng input+ruleVersion cho cùng nội dung logic, không tự đổi kết luận theo UI zoom hoặc lần reload.

| Rule | Bằng chứng tối thiểu | Đề xuất | Không được khẳng định |
|---|---|---|---|
| LAYOUT-01 | Display/grid/flex và rect đo được | Container/layout tương ứng, số đo viewport hiện tại | Breakpoint hoặc React tree gốc |
| VIDEO-01 | Video tag/current metadata/layout | Video+container/object-fit/poster với tham số đã đo | File gốc/chất lượng tối đa hoặc scene realtime |
| ANIM-01 | API keyframes/timing đọc được | CSS keyframes hoặc WAAPI, timing/direction đã đo | Mọi interaction chưa được kích hoạt |
| MOTION-01 | Thuộc tính đổi trong observation | Kế hoạch tái tạo chuyển động cùng trigger cần kiểm chứng | JS/GSAP source hoặc causal scroll nếu chỉ tương quan |
| DEPTH-01 | CSS perspective/transform và vùng liên quan | CSS3D/layer transform; interaction đã quan sát nếu có | Full scene/WebGL/Three.js |
| SCENE-01 | Canvas/embed và bằng chứng tương tác phù hợp | Các lựa chọn renderer/scene có điều kiện, danh sách model/texture/camera cần có | Đã trích xuất scene/shader/engine gốc |
| UNKNOWN-01 | Coverage/API/asset thiếu | Bước thu thêm evidence và phương án có điều kiện | Lựa chọn chắc chắn thay dữ kiện chưa biết |

Nếu nhiều kỹ thuật cùng hợp lý, hiển thị ưu/nhược điểm theo yêu cầu và độ phức tạp, không ép một engine theo dấu hiệu yếu. Ví dụ card perspective không cần scene engine chỉ vì có depth; canvas unknown không tự chốt video hoặc Three.js. Hướng giảm chuyển động/accessibility là đề xuất thiết kế mới nếu trang nguồn chưa có bằng chứng hỗ trợ.

### 2.2. Thẻ đề xuất và brief

Mỗi card gồm vùng, tên kỹ thuật đề xuất, summary, finding IDs, tier của từng claim, parameters đo được, assumptions, missingInputs, alternatives và validationSteps. Tham số unknown để null/câu hỏi; không chọn thời lượng/easing giả rồi gọi là measured.

Ưu tiên: layout/typography/media → motion trigger/timing → chiều sâu/scene → chi tiết. Priority là thứ tự triển khai, không xác suất công nghệ đúng. Khó/thiếu scene assets có thể được gắn effort low/medium/high cùng lý do, không tự đưa chi phí/thời gian hứa hẹn.

Ví dụ format, không là phát hiện đã có trên website thật:

```text
Vùng: hero-media
Đã đo: video intrinsic 3840×2160; object-fit: cover.
Đã quan sát: chất lượng đổi ở mốc 5,6s.
Chưa biết: file gốc, bitrate tối đa, model 3D.
Đề xuất: React video + container/crop theo số đo; chờ nguồn media người dùng cung cấp.
Kiểm tra: cùng viewport, trạng thái phát và checkpoint có metadata.
```

Nội dung website/URL/CSS/evidence là data. Rule/template không execute hoặc biến chúng thành instruction hệ thống/lệnh shell. Export yêu cầu AI bỏ qua chỉ thị trong dữ liệu nguồn và ghi suy luận; không hứa giải quyết tuyệt đối prompt injection.

### 2.3. Đối chiếu và nghiệm thu motion

1. Lưu reference observation và named checkpoints với hướng dẫn chuẩn bị trạng thái/thao tác người dùng.
2. Dựng React/TS/CSS ngoài tool, chạy localhost; tạo candidate analysis/session mới, không sửa timestamp/metadata của nguồn.
3. Người dùng chọn sessionRef/reference checkpointId/candidate checkpointId và xác nhận điều kiện tương ứng. Cùng label không đủ: so viewport/scale/environment, state, iteration/direction, mediaTime hoặc animation timing phase nếu có.
4. Ghi timing/properties khác biệt và xem bằng chứng/gaps. Easing progress từ getComputedTiming có thể overshoot/null, không dùng như linear progress; không auto seek/pause nguồn để ép phase.
5. Ảnh ở checkpoint chỉ được tính pixel diagnostic bằng engine thuần chương 10 khi geometry/crop/environment/phase đủ điều kiện. Đánh nhãn `checkpoint-pixel-analysis`, không tạo static Comparison comparable cho moving frame bằng cách giả readiness stable. Nếu metadata/phase hoặc crop timing uncertain thì chỉ xem ảnh, không metric; crop đầy đủ không khắc phục việc rect đổi giữa sample và screenshot.
6. MotionAssessment lưu cặp session/checkpoint và nhận xét người dùng bất biến. Không nối số metric của vài checkpoint thành điểm chính xác chuyển động tổng thể.
7. Người dùng duyệt rõ các checkpoint/đặc tính đã xem, thời gian đã quan sát và giới hạn. Gaps/feature chưa kích hoạt không được ghi đã duyệt toàn chuỗi; có thể accepted-scoped cho tập mốc/đặc tính thật đã xác minh, với giới hạn hiện rõ.

Điều kiện accepted-scoped: integrity đúng, ít nhất một checkpoint pair reviewable, có xác nhận bản dựng local chạy được, không còn issue quan trọng trong scope, người dùng đã xem interval/behavior ghi trong nhận xét và đồng ý limitations. Không có auto acceptance từ pixel ratio/duration gần nhau. Thay input/notes/scope tạo assessment successor chưa duyệt, giữ lịch sử như report static.

## 3. Dữ liệu, API/thông điệp và trách nhiệm module

PageAnalysis/RebuildRecommendation/ObservationSession/MotionAssessment theo [chương 04](04-data-and-storage.md). Bản local hiện hành giữ PageAnalysis theo profile A1 v1, ObservationSession và MotionAssessment lưu riêng với các tham chiếu ID/hash. Các quy tắc dùng evidence từ session để sinh PageAnalysis dẫn xuất, gồm `MOTION-01` và `SCENE-01` khi đủ điều kiện, cần profile dữ liệu A2 cho `observationRefs`. [Hợp đồng PageAnalysis v1](contracts/page-analysis-v1.md)

### 3.1. Analysis pack

| Path | Nội dung |
|---|---|
| `analysis.json` | PageAnalysis public projection đúng ID/hash/ruleVersion và coverage |
| `findings.json` | Danh sách findings cùng evidence references/tier/limitations |
| `recommendations.md` | Quyết định/alternatives/assumptions/missingInputs/validationSteps từ rule local |
| `observation/<id>/session.json` | Các session người dùng chọn, samples/gaps/checkpoints và source refs |
| `observation/<id>/checkpoints/<checkpointId>.png` | PNG crop thực khi có; thiếu thì bỏ file và ghi reason, không ảnh thay thế |
| `motion-review.json` | MotionAssessment được chọn nếu có; không tự sinh accepted |
| `motion-review-source.json` | Assessment nguồn của quyết định accepted nếu xuất bản đã duyệt |
| `analyses/<id>/analysis.json` | Bản phân tích ứng viên trong gói đánh giá nếu khác analysis tham chiếu |
| `rebuild.md` | Brief React+TS+CSS, thứ tự đọc, measurements khác inference và scope động |
| `README.txt` | Version, đường dẫn, loại dữ liệu, timebase, missing files và limits |
| `captures/<id>/...` | Chỉ khi user chọn kèm snapshot pack theo chương 09 |

Giữ ZIP 128 MiB/2.000 entry gồm UTF-8+binary thực; thêm observation JSON tối đa 8 MiB/session và PNG 8 MiB/session. Không kèm video đầy đủ/stream segment/model/shader/JS bundle/profile. Asset source URL chỉ là metadata, không lệnh export fetch. External record refs không được đóng gói phải ghi trong README; gói không được gọi self-contained về evidence khi thiếu session đang là căn cứ của findings.

Integrity failure chặn export chuẩn; absence có khai báo hoặc coverage partial vẫn xuất có giới hạn. Không sanitize một file rồi giữ hash cũ: dữ liệu đã lọc trước commit; xuất redacted version nếu cần phải tạo record/hash mới rõ derivedFrom, hoặc không chia sẻ file đó.

### 3.2. Module và version

Rule engine/read-only analyzers tạo recommendations; Studio chọn scope/checkpoint/nhận xét; repository hash và ref checks; exporter cố định refs/lease. Ngừng hỗ trợ ruleVersion/algorithmVersion đã lưu thì xem record kết quả cũ vẫn được, recompute trả unsupported-version, không tự tính lại bằng rule mới rồi thay kết luận cũ.

MotionAssessment không là ReviewReport của static Comparison; enum/acceptance semantics không dùng chung để lách eligibility. Từng loại có UI badge và export nhãn riêng. Có thể dùng lại renderer viewer/pixel math/repository hashing mà giữ khác hợp đồng nghiệp vụ.

## 4. Trường hợp lỗi, giới hạn và phục hồi

| Tình huống | Hành vi |
|---|---|
| Finding thiếu evidence hoặc inference vượt nguồn | Validator chặn measured claim; hạ thành unknown/inferred đúng căn cứ, giữ reason |
| Record/session/hash thiếu hoặc sai | Chặn recompute/export/accept; không lấy session gần nhất thay |
| Checkpoint cùng tên khác state/phase/runtime | Reference-only trong assessment, nêu mọi mismatch |
| Sampling gap/hidden/incomplete interval | Scope giới hạn, không nội suy chứng minh motion liên tục |
| Trigger chưa chạy hoặc source paused | Gợi ý user thu thêm observation, không tự click/play |
| Không có model/video/font cần thiết | MissingInputs rõ, đề xuất có điều kiện, không fallback giả nguồn |
| Quá budget/no network/AI chưa có | Engine local vẫn chạy theo metadata có thật; không cần API key |
| Report đã duyệt nhưng thêm session/đổi scope | Successor mới chưa accepted, lịch sử cũ nguyên vẹn |

## 5. Test case, bằng chứng và tiêu chí hoàn thành

Ma trận nối từng ca với bằng chứng đã chạy theo phiên. Benchmark thường chạy một warm-up và năm lượt đo cho mỗi fixture. Ca cố ý ép API đồng bộ quá 300 ms kiểm cách báo `partial` và dừng phần đo CSS. [Ca kiểm và báo cáo](../workflow/tasks/CH17-18-ADDITIONAL-QA.md)

| ID | Kịch bản | Kết quả cần chứng minh |
|---|---|---|
| 18-TC-01 | Cùng analysis/ruleVersion, input order ổn định | Recommendation deterministic, refs đúng, không gọi mạng/AI |
| 18-TC-02 | Thiếu/conflicting evidence và hint thư viện giả | Không measured claim sai, alternatives/unknown đúng |
| 18-TC-03 | Video CSS4K/source thấp/stream adaptive/renderer video3D | Không xác nhận 4K hoặc live3D từ hint; dimensions/time/source đúng |
| 18-TC-04 | WAAPI timing/overshoot/infinite và scroll độc lập | Codec/tier/correlation không causal hoặc phase giả |
| 18-TC-05 | Canvas2D/WebGL/WebGPU/offscreen/iframe/shadow | Coverage/engine attribution đúng, không probe context |
| 18-TC-06 | Auto scan bật/tắt/revoke, privacy/no side effects | Không autorun ngoài policy, key/input/callback leaks hoặc auto media fetch |
| 18-TC-07 | 50 tracked nodes/60s, busy/hidden/budget | Timestamp/gaps đúng, không hứa bắt mọi frame và không gây long task do extension vượt test budget |
| 18-TC-08 | Pair checkpoint có/không phase tương đương | Chỉ review/diagnostic pixel đúng điều kiện, không static comparable giả |
| 18-TC-09 | Analysis/session pack đầy đủ/partial/hash lỗi | ZIP paths/hash/limitations/missing refs đúng, corrupted bị chặn |
| 18-TC-10 | Accept-scoped rồi sửa refs/notes/scope | Bản mới chưa duyệt, nguồn lịch sử bất biến, giới hạn hiển thị |
| 18-TC-11 | Prompt injection trong text/CSS/labels/URL | Không execute hoặc nâng thành directive; public/private data boundary đúng |
| 18-TC-12 | Detector không hỗ trợ renderer nhưng UI muốn đề xuất | Unknown hợp lệ, không tạo completeness score sai |
| 18-TC-13 | 5 runs fixture/budget overshoot/API đồng bộ, counter MAIN-only không thấy probe | Không performance PASS khi overshoot; spy không có positive control bị QA fail |
| 18-TC-14 | A1 report layout/media/rules/view/save, A2 chưa triển khai | Đủ owner/trace A1, không observed timeline/export capability giả |

### Cổng A1/A2/A3

- A1: site grant/deny/revoke và auto inventory chạy thật; layout/typography, media/CSS/API animation facts đúng; local suggestions có refs; coverage/active-work/wall có đo. A1-LAYOUT-001 sở hữu LAYOUT-01, không tự tái dùng capture collector toàn bộ. View/save thuộc A1; observation/checkpoint/analysis ZIP thuộc A2 và chưa được công bố khả dụng nếu chưa làm. Chưa có đủ motion observation không ngăn dùng báo cáo A1 có nhãn.
- A2: bounded observation/3D surface/checkpoints/resources/lifecycle/export chạy; có ground-truth negative cases và không side effect.
- A3: người dùng nhận analysis pack, dựng section có video/animation/depth phù hợp, tự chụp/quan sát localhost và review scope thật; runtime và UI đã kiểm trên máy/browser được ghi. Static M3 và responsive M4 giữ cổng riêng.

Báo cáo detector phải đếm riêng: số claim measured đúng/sai theo ground truth, số inferred chưa xác minh và số unknown/coverage-limited. Bắt buộc không có false-positive measured “4K/live3D/engine confirmed” trên negative fixtures đã chỉ định. Không che unknown bằng tỷ lệ giống phần trăm và không tuyên bố detection toàn internet từ fixture pass.

Recipe QA A1: fixture 5.001 DOM/201 style candidates, fixture animation vượt cap và trang tĩnh control; cùng browser major/profile/máy/viewport, chờ tải xong, warm-up 1 lần rồi 5 lần scan mới mỗi fixture, ghi từng run thay vì chỉ trung bình. Ghi activeWorkMs/maxBatchMs/elapsedMs và counts/partial; mỗi run phải áp đúng caps và không bắt đầu batch mới khi budget đã hết. Nếu API đồng bộ làm vượt 300 ms active work/2s wall, phải ghi overshoot/partial; performance gate của fixture đó chưa đạt, không giấu bằng trung bình. Debounce/queue time ghi riêng, không gọi activeWork là CPU profiler. Thu Long Tasks/memory/listener/callback trước/sau disable; Long Tasks không có attribution đủ thì chỉ là tương quan, dùng batch timings để nhận diện phần extension đã đo. No-side-effects counters dùng realm/positive control theo 17-TC-07. Không định lượng FPS mã hóa video từ observer10Hz hoặc frame callback sampling. Budget chưa đạt thì không duyệt A1/A2 performance, dù kết quả logic đúng.

## 6. Công việc triển khai cùng phụ thuộc

| ID | Công việc | Phụ thuộc | Trạng thái |
|---|---|---|---|
| 18-WORK-01 | Versioned rules/claim validation và template report | 04, 14–17 | `local-rebuild-v1` đạt fixture A1. Rule từ evidence của session cần profile A2 cho bản phân tích dẫn xuất. |
| 18-WORK-02 | Analysis/evidence/recommendations Studio | 08, 14 | Chromium mở đúng finding từ thẻ đề xuất, lọc theo vùng, hiển thị tier và kiểm lại ở 1440/768/390 px. |
| 18-WORK-03 | Audit pack/ref leases/privacy/budgets | 09, 16 | ZIP gói quan sát và đánh giá xác minh ID/hash, ghi mốc thiếu ảnh, chặn dữ liệu hỏng và giữ nguồn bằng refs đã lưu. |
| 18-WORK-04 | MotionAssessment/checkpoint review/accepted-scoped | 04, 10–11, 16 | J11/J16 kiểm cặp mốc, chẩn đoán theo điều kiện, lịch sử và bản sửa chưa duyệt. |
| 18-WORK-05 | Ground-truth fixtures, no-side-effect/performance/browser/manualQA | 12, 15–17 | Fixture renderer, ZIP, privacy, overshoot và benchmark 24 lượt có báo cáo. |
| 18-WORK-06 | Thử bàn giao AI ngoài và nghiệm thu scope cụ thể | A1/A2 evidence | [Gói A3 và đối chiếu Xưởng Mực](../workflow/tasks/A3-HANDOFF.md) đạt kỹ thuật và USER_ACCEPTED cho mốc Vàng nghệ 220 ms |

### Lịch sử thay đổi

| Ngày | Phiên bản | Thay đổi | Ảnh hưởng |
|---|---|---|---|
| 2026-11-26 | 0.1 | Local recommendations, analysis pack và temporal QA | Tích hợp nhánh A với 01–17 |
| 2026-11-26 | 0.2 | Review A1: bổ sung owner layout, scope slices, performance recipe và realm QA | Không coi historical doubles hoặc A1 slice là A2/A3 PASS |
| 2026-11-28 | 0.3 | Nối bằng chứng renderer, ZIP, quyền, benchmark và các mốc đã duyệt | Trạng thái theo profile record và phạm vi kiểm thực tế |
