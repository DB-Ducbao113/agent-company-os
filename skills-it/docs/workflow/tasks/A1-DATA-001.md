# A1-DATA-001 — Hợp đồng PageAnalysis thuần

| Trường | Giá trị |
|---|---|
| Owner / milestone | Codex / A1 |
| Status / currentStage | PASS / W8 — pure module sau mixed URL fix |
| Phụ thuộc | A1-REV-001 PASS review đúng phạm vi |
| SDD | 04 v0.6 (legacy appendix link; PageAnalysis profile unchanged) §3.1/3.11 và [appendix A1 v0.2](../../sdd/contracts/page-analysis-v1.md) |
| REQ / TC | 04-REQ-01/04; 04-TC-01/11/14; phần A1 của 04-WORK-01/06 |
| blockedAtStage / resumeStage | Không còn bug bắt buộc mở / W9 next |
| Next action | DATA-002 W2 đã review, mở W3 migration theo card |

## 1. W0–W1: Hành vi đã chốt

Nhận một draft PageAnalysis đã normalize từ collector tương lai; tạo public projection an toàn, validate closed shape/local refs/profile A1, encode/scrub có giới hạn, canonical/hash và verify bằng chứng bất biến. Kết quả module không xác nhận website dùng engine nào hoặc record nguồn tồn tại trong DB.

Đã review các blocker shape/collection, IDs, nonfinite/nullable values, unsafe objects, canonical numeric-key order, URL privacy, local/external refs tại [báo cáo A1-REV-001](../reviews/A1-REV-001.md). Module chưa có trong prototype. Không đọc chrome/DOM/network/IndexedDB và không nối router/Studio trong task này.

A1 chỉ dùng tier measured/inferred/unknown, observationRefs rỗng, dataPointer null. Codec có thể giữ offset null và tagged nonfinite từ adapter, không được suy null thành 0. Semantic CSS parsers/property allowlists do detector task kiểm riêng; core module không đọc getter của object API.

## 2. W2: Allowlist và đầu ra

File mới được phép:
- extension/audit/page-analysis.js — ES module thuần, named exports theo appendix.
- qa/test_page_analysis.mjs — fixture tổng hợp và test meaningful, không tải trang hoặc dùng Chrome doubles.
- qa/artifacts/page-analysis-report.json — báo cáo lần chạy mới, không ghi đè artifact prototype.

File tài liệu được cập nhật:
- qa/README.md — lệnh test mới/phạm vi khi đã tồn tại.
- docs/workflow/tasks/A1-DATA-001.md, TASKS.md, EXECUTION_LOG.md và review log liên quan nếu có bug mới.

Không đổi manifest/router/db/popup/Studio/capture/exporter, dependency/package files, fixture hoặc golden của prototype. Nếu cần thay public contract, dừng về W1, sửa nguồn và đánh STALE bằng chứng ảnh hưởng; không tự mở field để test qua.

Các phần bên trong một task:
1. Input walker an toàn, byte/depth/node limits, codec và deep scrub.
2. Closed projection/validation cùng local refs và external-ref manifest.
3. Canonical/hash/verify không mutate input.
4. Fixture oracle độc lập, negative checks và error hygiene.
5. Check → clean → recheck → PASS module theo phạm vi.

Không tự sinh UUID/time/environment tại project/validate/hash. Không triển khai ObservationSession/MotionAssessment validator, DB existence resolver, media/CSS parser hoặc detection/rules.

## 3. Checks và expected

Lệnh dự kiến khi file đã tồn tại: `node qa/test_page_analysis.mjs`. Không gọi đó là lệnh đang có hoặc đã chạy ở thời điểm chuẩn bị card.

| Check | Fixture/thao tác | Expected độc lập | Kết quả |
|---|---|---|---|
| DATA-C01 | Một PageAnalysis A1 hợp lệ, env null hợp lệ, selected scope và negative geometry | Validate giữ đúng trường/ý nghĩa, external refs trả chưa resolve, không mutate | PASS |
| DATA-C02 | Unknown keys, thiếu required, ID/date/enum/count/rect sai | Lỗi code/path; public verify không silently project/chữa dữ liệu | PASS |
| DATA-C03 | Getter/toJSON có counter, symbol/prototype pollution/custom prototype/cycle/sparse/BigInt/undefined | Không gọi accessor/toJSON; reject an toàn; error không chứa canary raw | PASS |
| DATA-C04 | Infinity/-Infinity/NaN, CSS numeric normalized, null/overshoot, malformed tagged values | Tags đúng, finite/-0 đúng nghĩa JSON, không clamp hoặc null giả | PASS |
| DATA-C05 | Local evidence/region/finding ref thiếu/trùng, self-derived ID, external CaptureRef | Local refs sai bị chặn; chỉ trả manifest nguồn DB, không khẳng định source integrity | PASS |
| DATA-C06 | observed/source observation/nonempty observationRefs/dataPointer | UNSUPPORTED_AUDIT_FEATURE theo profile A1 | PASS |
| DATA-C07 | Page URL query/hash/userinfo; signed resource keys case/encoding; CSS nested URL/data/blob canary | Scrub đúng policy, record unsafe bị từ chối, không raw secret qua errors/droppedPaths | PASS |
| DATA-C08 | Object key 10/2, insertion order, Unicode, arrays, nested contentHash và top-level digest | Expected canonical string viết độc lập; numeric key lexical; chỉ bỏ top-level digest | PASS |
| DATA-C09 | Hash known fixture và đổi một byte/payload; SHA256 oracle Node crypto độc lập | Digest bằng oracle/known vector, verify phát hiện thay đổi, nested ref hash tham gia digest | PASS |
| DATA-C10 | 1 MiB/depth32/node50.000/string64KiB boundaries và vượt từng trần | Chặn vượt trần trước commit, không truncation âm thầm hoặc recursion vô hạn | PASS |
| DATA-C11 | Import module với global chrome/DOM/fetch bị cấm truy cập | Import/helpers không chạm browser/network/DB; không side effect | PASS |

Không thêm test chỉ mirror implementation. Expected canonical phải hard-code vector riêng; hash oracle không gọi lại canonical implementation để tự tạo expected. Boundary counts phải độc lập với helper đang test.

Regression prototype chỉ chạy nếu có thay đổi runtime chung hoặc nghi vấn ảnh hưởng; module mới chưa được nối vào app không tự chứng minh capture cần kiểm lại. Nếu code được nối/router đổi ngoài scope phải tách task, không lén mở rộng card.

## 4. Điều kiện PASS và quay về

- Tất cả check bắt buộc đạt trên nguồn cuối; đã clean code/test và xác nhận không side effect ngoài module.
- Có SHA256 module/test, lệnh thực tế, môi trường Node và report lần chạy mới.
- Bug triage có bước quay về: contract ambiguity W1; scope/dependency W2; code/harness W3; thiếu tool BLOCKED và giữ resumeStage.
- PASS chỉ pure module. Browser/DB/semantic detection/user acceptance NOT_APPLICABLE trong card này, vẫn bắt buộc ở owner task sau.
- Không còn lỗi bắt buộc mở, không đổi expected chỉ để xanh hoặc xóa artifact fail.

## 5. Handoff sau module PASS

A1-DATA-002 chuyển WAITING_DEPENDENCY → DRAFT để review chính card migration trước READY. A1-SITE-001 có thể được review độc lập nếu phù hợp ưu tiên; không tự coi mọi task sau đã sẵn sàng.

Kết quả W4/W5/W7 trên nguồn cuối: 12/12 PASS (DATA-C01–C11 + digest oracle). Report giữ ba failure runs; root kiểm fingerprint trùng artifact, không có sửa runtime sau check cuối.

## W1 amendment trong khi triển khai

CaptureRef hỗ trợ CaptureId opaque legacy theo appendix0.2; PageAnalysis/document/lineage analysis IDs vẫn UUID. AuditValue keys có grammar an toàn, unsafe key redact/reject; errors/droppedPaths không echo arbitrary key. DATA-C03/05/07 bổ sung regression tương ứng, amendment đã kiểm lại và PASS nguồn cuối.

## W8 receipt — 2026-11-26

Node v24.21.0; `node qa/test_page_analysis.mjs` 12 PASS/0 FAIL. Evidence: [report](../../../qa/artifacts/page-analysis-report.json). Source SHA256 và failure history trong report; root đã đối chiếu actual bytes. W5 review no browser/network/DB side effects, W7 fingerprints khớp. BUG-DATA-001-01/02/03 CLOSED. Chỉ module thuần, không suy ra DB/browser/detector/user acceptance.

## W8 receipt STALE — BUG-DATA-001-04

Independent cross-review thực thi scrubAuditValue trên visibleHTTP + encodednesteddata/HTTPS-token cho thấy canary còn nguyên, codesrỗng. Expected theo profile mục6 là redactscalar khi encoded/ambiguous scheme. W1 không đổi chínhsách, quayW6→W3 sửa parser. Check12/12 trước là lịch sử, không phủ case này; PASS thuầnmodule tạmSTALE/FAIL tới khi regression+clean+recheck đạt nguồn cuối. Testevidence [probe](../../../qa/artifacts/data-privacy-probe.json) không chứa rawcanary.

## W8 restored — BUG-DATA-001-04 CLOSED

Finalsource13/13PASS, syntaxchecksPASS,17negative+6positiveURLcases baoquát3contexts/domainprojection/verify. Clean khôngđổisource, W7SHA khớpreport. Root6independentprobes (2DATA +2legacy +2positive) đạt, khôngcanary. Historical12PASS và12PASS/1FAIL đượcgiữ; khôngcoioldreceiptlàfinal. Chỉ puremodule, khôngbrowsercapture/detector/useracceptance. DependencyPageAnalysis đượcphụchồi; finalsourcehash trongreceiptlog/report.
