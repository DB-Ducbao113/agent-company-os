# A1-PROTO-001-CONTROL — grants, leases và phục hồi controller

| Trường | Giá trị |
|---|---|
| Owner / milestone | Codex / A1-PROTO-001 child |
| Status / currentStage | PASS / W8, CORE52 + SESSION27 |
| Nguồn | SDD03v0.5,04v0.7,14v0.3; protocol appendix0.9 §4/5/6/8.2 |
| Dependencies | DATA001, DATA002, ENVELOPE, JOBS44 PASS; QA-INFRA PASS; GUARD interface reviewed, native integration của GUARD/RUNTIME không lấy từ doubles |
| blockedAtStage | Không blocker; hai independent W1/W2 review đã xử lý tại0.8 |
| Resume / nextAction | W9: RUNTIME W0–W2; CONTROL không chờ scanner/factory/sink domain để PASS module |
| Bugs | CORE01–11 CLOSED; SESSION01/02 CLOSED |

## W0–W1: review và kết quả cần có

Hiện runtime có jobs/receipts thật, envelope/router thuần và source guard đang QA; chưa có controller/app scanner. Task tạo controller state machine, native private session adapter và tests; không viết scanner/factory/sink/domain handler giả. Contract/API đầy đủ tại [appendix8.2](../../sdd/contracts/audit-protocol-v1.md#82-control-các-seam-bắt-buộc-trước-w3). Terminal HELLO new-ID không đủ authority sau secret cleanup; chỉ original receipt tuple được ACK terminal. Không reset documentSessionId/counter khi storage mất.

Review đã nhận ra native storage.set không hủy được: session write-once job/phase keys, durable state chọn authority, không mutable document pointer. Ready/pre-job/cleanup budget5s riêng lease; timeout fence ngoài queue và recheck trước mỗi dependency invocation. Factory/sink là optional capability seams; missing trả NOT_READY trước side effects. Measured metadata không tự tạo để tests chạy được.

## W2: scope và các bước

Allowlist6 file mới chia2 lane không chồng: lane CORE sở hữu `extension/audit/control.js`, `qa/test_audit_control.py`, `qa/artifacts/audit-control-report.json`; lane SESSION sở hữu `extension/audit/control-session.js`, `qa/test_audit_control_session.py`, `qa/artifacts/audit-control-session-report.json`. SESSION adapter theo API đã chốt nên code song song; CORE native W4 dùng adapter thật sau SESSION W7. Root review/đóng toàn task W8 khi cả hai lane đủ bằng chứng. Đọc jobs/protocol/page-analysis/source-guard/helper; không sửa các module đã PASS, background/popup/manifest/Studio/docs. Root sở hữu source/tracking. Không dependency mới/build/AI/network. Chưa có Git: report fingerprints input/output, giữ failures history; native profile/server/temp do helper dọn và xác minh.

1. Native session adapter constructor inert, initialize trusted access, bounded safe slot codec/validate, own key enumeration/put idempotent/remove exact; không clear/quét-xóa ngoài prefix.
2. Controller captured deps, ready/reconcile, safe typed errors, request/document mutex, immutable epoch/deadline helpers.
3. START/HELLO receipt replay + authorization, CAS admission/counter/session/delivery/running ordering; active/new-ID retry; cap/throttle/scope.
4. COMPLETE context/PageAnalysis real helpers + optional factory/sink pending→DB→publish; ABORT/CANCEL/GET_JOB; exact cleanup.
5. Recovery/session loss/late operation faults, W4→W5→W7, root W8. Source conflict quay W1, thiếu scope quay W2, code/harness lỗi quay W3 có bug; không vượt failure.

## Acceptance và check plan

| Check | Nguồn | Thiết lập / expected độc lập | Lớp / evidence |
|---|---|---|---|
| CTRL-C01 | 03-TC-09; appendix6/8.2 | Native session TRUSTED initialize, two immutable slots, idempotent/conflicting put; unrelated key/malformed own key preserved, no getKeys/clear; exact cleanup | Real chrome.storage.session, safe API doubles cho error/descriptor faults |
| CTRL-C02 | 03-TC-03/09; 8.1/8.2 | Manual reserve→targeted delivery→HELLO, autorun policy+permission; receipt same tuple once, global request race loser no session/delivery; wrong grant never falls back | Native IDB/session + explicit source/policy/delivery substitutes |
| CTRL-C03 | 03-TC-09 | High-water/current+1, manual autoCount unchanged, auto cap10, throttle3s, one active; same-session live retry token/lease unchanged; wrong session/scope fail | Independent fixed timestamps/IDs + real DB |
| CTRL-C04 | 03-TC-09; 14-TC-03 | Recreate controller with valid live slot resumes exact token/deadline; queued manual needs grant, queued auto incomplete interrupted; missing/expired/corrupt controls fail closed, no generation reuse | Controller recreation with real DB/session; actual worker restart deferred RUNTIME |
| CTRL-C05 | 03-TC-09; 8.2.4 | Hung guard/policy/delivery/session/factory/sink promises, deadline outside queue releases waiter; invoke-after-abort counter zero; late old session set cannot overwrite newer job; dispose bounded/no unhandled rejections | Deterministic timer/fault injection, native DB/session |
| CTRL-C06 | 04-TC-10/11; 8.2.6 | Actual DATA001 projection/validation/hash, correct context accepted; wrong session/generation/trigger/scope/origin/ID/time/refs rejected before sink/terminal writes; measured fields unchanged | Valid synthetic public PageAnalysis, not detector evidence |
| CTRL-C07 | 03-TC-09; appendix6.6–8 | Stage failure/DB failure cleanup exact; succeeded+publish failure pending retained then repaired same ref; missing entry expired; no later snapshot/pointer removed | Native IDB + explicitly labelled sink substitute |
| CTRL-C08 | 03-TC-01/09 | Authorization before terminal replay, same-ID tuple conflict; terminal new HELLO ID rejected/no receipt; public outputs no token/grant/binding, GET no writes; late cancel job byte-equal | Production public projections/router context, native DB |
| CTRL-C09 | 14-TC-03/05; 8.1.8 | Hidden/permission/navigation never release lifetime pin; internal trusted release only; abort/timeout/session write failure does not decrement counter; cleanup exact-job | Native IDB/session and trusted lifecycle fixtures |
| CTRL-C10 | CLEAN/WF-01 | Syntax, detached safe inputs/errors, listener/timer/fault hooks cleanup, sourcesStable/helper cleanup; history kept | Report + scoped source review; no raw secrets in logs |

All cases must be checked or explicitly fail/not-run; no product/pass inference from substitutes. Native sender/source/permission/actual worker lifecyclethuộc RUNTIME; factory/scanner/result retention belongs Scan/VIEW owners. Parent PROTO and18SDD remain incomplete.

## W3–W9 record

W2 đã chốt sau hai independent reviewer; root source0.8 giải quyết các finding. Sau implementation báo runtime/test/report hashes, actual pass/fail/history, clean changes và exact next stage. Root mới quyết định W8 và sửa docs. Nếu native profile unavailable giữ actual blockedAt/resumeStage; không thay thành mock PASS.

## W1/W2 closure — 2026-11-27

- Delivery chỉ ACK acceptance, không await HELLO. START pending finalize sau reservation+delivery proof; original retry không tạo grant/job mới.
- Fixed lock order requestId→document, bounded waits, terminal/GET/repair/cleanup infra5s; cleanup signal mới, late durable success không rollback.
- Succeeded/failed/pending receipt phân biệt rõ, terminal HELLO chỉ original tuple.
- Session per-key put mutex; input check trước Chrome; immutable slot keys chống late write. Reconcile single-flight/serialize live COMPLETE; pre-factory provenance và output context cùng kiểm.
- Bổ sung C01 conflicting concurrent put; C02 bootstrap dispatch HELLO trước delivery ACK; C05 delayed DAO response sau native commit, bounded waits không cleanup job khác; C06 factory cố che context sai không được gọi; C07 reconcile song song pending→commit, dispose không resurrect.
- SESSION chạy `python -B qa/test_audit_control_session.py`, CORE chạy `python -B qa/test_audit_control.py`, sources/failure history/cleanup native giữ đúng lớp. Session W7 không tự nâng parent CONTROL; core doubles không thay native DB/session checks.

Fingerprint nguồn0.8 và lane hashes ghi vào report sau khi có code. Runtime chưa được coi đã có chỉ vì card READY.

## Phân công W3 trong hai lane — 2026-11-27

CORE source owner browser_readiness chỉ ghi control.js. CORE QA owner implement_site001 ghi test_audit_control.py/report sau khi bàn giao QA-SENDER; browser_readiness xác nhận chưa ghi test, không còn ghi hai QA files. SESSION owner implement_data001 giữ control-session.js/sessiontest/sessionreport. Allowlist6files không đổi; CORE W4 đợi source DONE/syntax và SESSION W7, không native-import source đang viết dở. Root sở hữu docs/gates và review độc lập.


## SESSION lane accepted sau W7 — 2026-11-27

Final27/27 PASS gồm2source,14doubles,10native,1cleanup. SESSION-BUG01/02 CLOSED; root review5 hashes và2 independent probes PASS. CORE vẫn W3/QA chuẩn bị, bugs CORE01–05 còn phải kiểm lại.

- control-session.js SHA256 `7bfe94be91e5bf9eb99242498207b56abae3beb9564c54e737d68741db5b9c20`.
- test_audit_control_session.py SHA256 `57441bea05bcd5503079656e48e1b11aaa45798a19706c24c12f001fe10f128d`.
- [Report](../../../qa/artifacts/audit-control-session-report.json) SHA256 `767904185c671f6cf9d4a0ed0440d10633356430adc6fba9e0b261b0eaea23eb`.

Pin chưa biết phải fail closed theo source0.8: complete durable generations1..max đều có mặt/null chứng minh chưa HELLOaccepted, được first-pin; history thiếu mà không còn pin evidence thì STALE_DOCUMENT. Firstmanualcancel→retry vẫn hoạt động nếu history đầy đủ. Không đổi schema/adapter API. Nativequota/contentaccessdenial/workerrestart và parentCONTROL chưa PASS.

## W1 clarification trong W3 — BUG06

Grant TTL10s áp firstconsume; runningretry dùng exact consumed grant/session và live5stokenlease. Case START0→HELLO9→retry11 vẫn cùngtoken/lease14; firstconsume>=10 vàretry>=14 reject. Appendix0.9 chỉ làm rõ nhánh này, SESSIONcodecAPI và những moduleđãPASS không đổi. Nguồnfreeze SHA256 e91f98d16a21608929d45a5050cddc92b94b1a8478bde0a80af39a423bf1ffe0. COREowner đã sửa, QA thêmregression trướcW4. BUG05 stale-reconcile snapshot đã được independent focusedprobe xác nhận khỏe trên sourcea96474dc… saufix (queuedjob/slotpreserved), chưa thay thế finalCOREnativeQA.


## 2026-11-27 — W4→W5→W7→W8 receipt

CORE52/52 PASS:48domain trên native Chromium IndexedDB và chrome.storage.session +syntax2/source-stability/cleanup. SESSION27/27 đã accepted. Source identity/site permission/delivery/factory/sink/timers vẫn dùng substitutes khai rõ; chưa production runtime/collector/view/restart/useracceptance.

W5 scoped clean: chỉ control.js thêm epoch completion và theo dõi cleanup followups, dispose đợi operation finally và drain exact cleanup; C09-B advance3000ms, không đổi oracle. Không debug/log thừa hoặc dependency mới, không sửa modules đã PASS. W7 không đổi code sau W4, root verify9 inputs+contract SHA256, failures history và no-unhandled row. Không cần chạy lại nguồn chưa đổi.

Final CORE `bedd089befc9619c05094f11d737b5c214573ad58b3098848d543798d9438687`, QA `2f9e3c350a7b402a29018077089ba5d7f036e466a7a543ff22e5d8eeb81195aa`, report `fbb83980a258759484ff95ccd2e945875e3c300ad6cca05d101f07efd6d288dc`. Bugs01–11 CLOSED sau48domain PASS; SESSIONbugs01/02 trước đó CLOSED. Các lệnh sửa fixture bị assertion dừng vì indentation/ambiguous needle không ghi QA; source control đã ghi trước assertion được giữ và kiểm ở lần cuối. Một W4 bị expected-fingerprint nhập sai đã dừng dependency gate trước browser, không có domain results; history giữ nguyên. Lần cuối lấy fingerprint trực tiếp file,52/52PASS.

ParentPROTO chưa PASS. Next W9: review/static runtime wiring và legacy harness bridge, giữ domain capabilities missing→OPERATION_NOT_READY, không tạo collector hoặc đo lường giả.
