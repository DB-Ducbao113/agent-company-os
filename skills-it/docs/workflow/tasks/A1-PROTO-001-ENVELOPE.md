# A1-PROTO-001-ENVELOPE — boundary thuần

| Trường | Giá trị |
|---|---|
| Owner / status / currentStage | Codex / PASS / W8 |
| Parent / dependencies | A1-PROTO-001; A1-DATA-001 PASS, không dùng DB |
| Nguồn | SDD03v0.5 và Audit protocol v1 §1–4/5/8;04v0.7 hash semantics |
| REQ / checks | 03-REQ-02/04; PROTO-C01/02/08 phầnpure vàC12 |
| Resume | W3; contract mâu thuẫn vềW1, lỗi code/harness vềW3 |

## W0–W2 chốt

Parent protocol quá lớn nên chia ENVELOPE→JOBS→CONTROL→ROUTER; child này chỉ pure parsing/classification/fingerprint. DATA002 không là dependency parsing; các child ghiDB và parent vẫn chờ migration. Root đã review exact source, API thật đã chứng minh BrowserDocumentId32hex; không ép hyphenUUID.

Allowlist duy nhất: extension/audit/protocol.js; qa/test_audit_protocol.mjs; qa/artifacts/audit-protocol-envelope-report.json. Không sửa DATA001, DB, background, docs/workflow hoặc tạo futurehandler giả. Exports exact theo appendix: shouldRouteAudit,validateAuditRequest,classifyAuditSender,authorizeAuditType,requestFingerprint,auditFailure. Module không chạm Chrome/DOM/DB/network/clock/random lúc import/call purehelpers; WebCrypto chỉ dùng digest deterministic.

## Checks meaningful

- Closed/type-specific payloads, A1role restrictions, A2unsupported, unknownfield/accessor/toJSON/cycle/customprototype, safe errors và requestIdnull không echo canary.
- Audit-first selection: own protocolVersion kể cả accessor hoặc audit typename không bao giờ coi là flatlegacy; chỉ flatlegacy type đã biết mới eligible riêng. No getter execution. Quyết định này chưa chứng minh productionrouter đến khi childROUTER.
- Hard-coded real browserdocumentId32hex và opaque bounds/exactcase; ownUUID vẫn required. Popup/Studio exact URL/path, prefix-lookalike, wrongext, iframe/nonactive/opaque/mismatchedorigin, credential/control/unsupportedURLs. Classifier không tuyên bố quyền/nguồn hiện tại đã kiểm.
- Ordinary256KiB; draft1MiB +4KiB wrapper; depth/node/string bounds riêng đúngappendix. Exact maximum validdraft/wrapper vẫnfingerprintđược, vượttrần bịreject. Không reuseDATA001canonical limit làmrejectwrapper hợp lệ.
- Independent canonical vectors và Node crypto oracle cho requestFingerprint, semanticidentifier khôngscrub, array/numerickey/-0 khácpayload đổihash. Không gọi chínhproductionserializer tạoexpected.
- Syntaxcheck + import withbrowserglobals trap; sourcefingerprints/report/failurehistory. W4→W5→fixnếu có→W7 finalsource; rootW8 mớiđóngcard.

PASS chỉ puremodule; realMessageSender/currentdocument/permissions/IDB/restart thuộcROUTER+JOBS/CONTROL. Không claim A1-PROTOparent đãPASS.

## W8 receipt — 2026-11-27

`node qa/test_audit_protocol.mjs`:12/12 PASS, Node24.21.0. W5 không đổi nguồn sau check; W7 source hashes khớp report. Root kiểm actual bytes và ba probe độc lập: empty userinfo bị chặn, nonenumerable bị chặn, BrowserDocumentId32hex giữ nguyên. Hai lỗi review được sửa ở W3 trước lần full W4 đầu, nên previousRuns rỗng là đúng. Report [envelope](../../../qa/artifacts/audit-protocol-envelope-report.json) lưu fingerprint. Appendix0.2 chỉ bổ sung JOBS/CONTROL, không đổi ENVELOPE đã kiểm. PASS chỉ boundary thuần; parent và quyền/sender Chrome thật chưa PASS.
