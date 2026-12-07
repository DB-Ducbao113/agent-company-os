# A1-PROTO-001-RUNTIME — nối audit foundation vào service worker

| Trường | Giá trị |
|---|---|
| Owner / status / currentStage | Codex root / PASS / W8 |
| Nguồn | Protocol0.9 §1/6/8.2/8.3/8.4; SDD03v0.5/04v0.7/14v0.3 |
| Dependencies | ENVELOPE12, JOBS44, DISPATCH15, GUARD41, CONTROL CORE52/SESSION27, SITE00126+7, QA-INFRA PASS |
| Resume / blockedAtStage | W9 parent foundation review và DATA003 W0–W1; không blocker trong scope đã PASS |
| Acceptance scope | Static imports/CSP, audit-first native sender/controller/IDB/session/restart; legacy regression |
| Không nằm trong task | SITE002 permission UI/prompt, SITE003 bootstrap delivery, SCAN factory, VIEW sink, saved-record capability, legacy capture token migration |

## W0–W1 — review cụ thể

Background hiện chỉ có legacy listener; audit modules chưa static import. Listener phải đăng ký đồng bộ, không top-level await ready. Router/controller đã có ready barrier và safe error mapping; bỏ đăng ký domain handlers khi chưa có owner/provider thật. START khi thiếu delivery và COMPLETE khi thiếu factory/sink trả OPERATION_NOT_READY, không tạo metadata/job giả để PASS. HELLO có policy và quyền thật dùng source guard/session/jobs thật; QA seeding exact-origin policy và declarative loopback grant được khai rõ, không gọi đó là permission UI đã làm.

Không gắn onSuspend→dispose: worker dừng bình thường phải giữ khả năng recovery; onSuspend async cleanup không được bảo đảm. Worker khởi động lại dùng ready/reconcile durable/session. Mất control thì interrupted, không đoán session hoặc giảm counter. Production SITE002/SITE003/SCAN/VIEW tới sau đăng ký capability theo deps; không tạo dependency cycle PROTO→SITE002→SITE003→PROTO.

Legacy UI bỏ same-prefix trust: dùng exact popup/studio classifier đã PASS. Flat COMPLETE_CAPTURE giữ ngoại lệ rollout có tab như hiện tại; chưa tokenized. shouldRouteAudit bắt malformed/unknown/ownprotocol trước legacy, không có fallback khi audit thất bại. Error audit luôn fixed SafeError; legacy strings vẫn ở adapter riêng.

Legacy test hiện strip duy nhất import đầu rồi chạy VM; thêm static imports sẽ phá harness. Bridge chỉ strip tập import đã assert chính xác và inject factory inert cho lớp legacy pure-logic; giữ11oracles/expected nguyên vẹn. Native RUNTIME test chạy toàn import graph/source byte-identical, không dùng bridge để chứng minh A1.

Review dependencies: runtime/test hashes các foundation không đổi. JOBS/DISPATCH full-doc fingerprint khác do appendix CONTROL0.7–0.9 và cập nhật receipt; §8.1/8.3 semantics giữ theo các W7 receipts trước, không rerun chỉ vì nhật ký/tài liệu CONTROL thêm. CONTROL final9hashes+contract hiện hành.

## W2 — allowlist và chia bước

Runtime: `extension/audit/runtime.js` (mới), `extension/background.js`. QA: `qa/test_audit_runtime.py` (mới), `qa/artifacts/audit-runtime-report.json` (mới), `qa/test_integration.mjs` (bridge only) và5 outputs hiện có `integration-report.json`, `zip-fixture.zip`, `empty.zip`, `capture-fixture.zip`, `capture-mhtml-fixture.zip` trong qa/artifacts. Root cập nhật tracking/card/bug/QA docs. Không sửa protocol/jobs/controller/session/guard/site-policy/manifest/popup/Studio/capture client đã PASS; phát hiện lỗi ở đó thì mở bug và quay owner, không workaround.

1. W3 module assembly static import, exact-origin enabled-policy + chrome.permissions.contains authority, abort check trước/sau await; capture deps thật. Missing business capabilities giữ absent.
2. W3 synchronous audit-first background entry và exact legacy UI classifier; construction failure audit safe/fail-closed, không raw Chrome error. Không export grant/token/controller trên global, không network/scan.
3. W3 legacy harness bridge đúng tậpimports; kiểm11 assertions như cũ.
4. W4 native extension/copyfixture: static import và startup response, raw UI/content/iframe/committedwrongpath, malformed flat/audit namespace, missing capabilities không writes, real HELLO/replay/conflict/counter/pin, GET/CANCEL, exact policy port và missingpermission, restart marker mất + same job/token/receipt/counter hoặc missing session→interrupted. Không dựa targetID đổi.
5. W5 clean scope/privacy/copy-diff/profilecleanup; W6 bug route đúng owner; W7 verify nguồn cuối/checks bị ảnh hưởng; W8 child PASS chỉ đủ mandatory; W9 parent review/next DATA003 và SITE002 theo board.

## Checks / evidence / giới hạn

Report native lưu counts/enums/booleans/hashes, không raw MessageSender, URL trang ngoài fixture, grant/token/document IDs/private errors/draft. Copy toàn runtime byte-identical; manifest tạm chỉ thêm required `http://127.0.0.1/*`, nguồn gốc không đổi. Dùng helper profile/server tạm, kiểm cleanup và fingerprint trước/sau. Test-only policy/seed/executeScript không tạo production UI/bootstrap. Thời hạn5s thật trong restart case; nếu chậm quá lease thì ghi FAIL và phân loại, không nới lease runtime. Google Chrome thủ công/optionalpermissionprompt và product A1 chưa được nghiệm thu từ child PASS.

W3 assembly/background/legacybridge đã syntaxPASS và legacy11/11. Firstnative W4 giữ7PASS/2FAIL, cleanup/sourceStable=true; BUG01 harness kind sai, source protocol không sửa. W3 fixturefix xong, chờ W4 lại trước clean/W8.

W4 final33/33 trước cleanindent:27native +3DI syntheticfault +syntax/sourceStable/cleanup. Bugs01–04 fixture đã qua; BUG05 unavailableboundary regressions PASS. W5 review source/16hashes/copymanifest/privacy/no-NOT_RUN; chỉ chỉnh indentation runtime.js để dễ review, W7 chạy lại affected native suite; legacy11/11 nguồn background hiện hành đã PASS.


## 2026-11-27 — W5/W7/W8 final receipt

W7 sau cleanindent chạy lại33/33 PASS:27native rawsender/background/controller/IDB/session/permission/restart,3dependencyfault synthetic-sender,3syntax/sourceStable/cleanup. Legacy11/11 trên background hiện hành. Runtimecopy byteidentical ngoại lệ required127manifestgrant duy nhất;16sourcehashes và mọicopyoriginalHashes khớp. Hai restart có worker marker mất thật; liveauthority giữ exactjob/token/lease/receipt/count, missingcontrol interrupted và không repin/resetcounter. Không dùng targetIDchange làm oracle.

W5 kiểm source: no onSuspend/dispose, no toplevelawait, classifier/parser luôn chạy kể cả constructionfailure, không handlerbusiness giả, legacytrust exactUI, missingcapabilities khôngwrites, privatefields khôngUIlog/export. Các BUG01–04 harness và BUG05 runtime đã closed sau nguồncuối; history toànbộFAIL/PASS giữ. Chỉ indentation thay ở clean;33checks được chạy lại sauđó. Không cleanup dữliệu/profile người dùng.

Runtime `490a05871264121b53b322bcebf838787a2ad5433f0d3d19129e7b0963e010f4`; background `fdf97f3e57f0de71b7040641a6010cc6a3281cd884c538903bccff2acdcb1826`; QA `ce84f7d54d5b0f7e9e1c05585e9edf0eec68bca4eff5ab33c26f4859021d7d9d`; report `457f8582a0b7ee9f03c5a0bcf038f65b23c0523eac16f7201ce32e38c70f178d`. Native optionalpermissionprompt/GoogleChrome manual, SITEbootstrap/delivery, SCANfactory, VIEWsink, savedrecordcapability, legacytokenmigration vàproductA1 vẫn ngoài scope/NOT_VERIFIED. ParentPROTO có thể reviewW8foundation, không đổi chúng thànhđãtriểnkhai.
