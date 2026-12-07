# QA-SENDER-A1-001 — preflight raw Chrome MessageSender

| Trường | Giá trị |
|---|---|
| Owner / status / stage | Codex / PASS / W8; W9 RUNTIME source review |
| Source / deps | Audit protocol §3/8.3; ENVELOPE PASS, QA-INFRA PASS; GUARD fixture pattern reviewed |
| Scope | Kiểm classifier đã có trên raw MessageSender trước serialization, độc lập CONTROL |
| Allowlist | qa/probe_audit_sender.py; qa/artifacts/audit-message-sender-report.json |
| Resume | W3; predicate/native mismatch về W6→ENVELOPE owner W1/W3, không workaround serialize sender |

Probe dùng helper profile/temp riêng, temporary fixture extension runtime giữ nguyên ngoại lệ manifest loopback grant như GUARD. Test observer qua CDP chỉ bổ sung listener trong testworker, chạy exact protocol source bytes bỏ export trong closure để gọi classifier với raw sender ngay listener; ghi rõ không chứng minh static import/background integration/CSP. Dynamic import serviceworker bị cấm; không gọi nó rồi đổi expected.

Native cases: popup, studio và wrong query/path của UI; isolated main content và child frame. Listener observer không trả business response hoặc override production onMessage. Record only classified boolean/kind, expected/actual safe errors, raw descriptor/key shape (gồm own undefined props), frame/id format; không lưu raw URL/title/documentId/token. Minimal local fixture public labels. JSON roundtrip không được sửa raw sender trước classifier. Report source hashes, exactmanifestdiff/runtimecopy hashes, previous failures, browser/profile/temp cleanup.

W4 actualnative checks → W5 scoped review/clean → W7 final hashes; root W8. Nếu classifier fail, giữ raw-shape evidence an toàn và lỗi đúngowner; không sửa protocol/background/helper trong probe scope. Không claim production handshake/native prompt/user acceptance. RUNTIME vẫn chờ CONTROL.

## W8 — PASS raw sender preflight, 2026-11-27

Final9/9 (8nativecase+cleanup) PASS, Chromium158.0.8127.18. W5 clean bổ sung committedResource enum, W7 samefinal source. Root xem observer exactsource transform/recordeddescriptoronly và5 sourcehashes, exactmanifestdiff, cleanup/history/row oracles; không thêm runtimechange hoặc rerun khi nguồn không đổi.

[BUG-01](../bugs/QA-SENDER-A1-001-BUG-01.md) CLOSED là harness assumption: historyreplaceState đổi documentPathKind nhưng native senderPathKind còn popup; testwrongpath được dựng lại bằng committed existing icons/16.png, vẫn expectedreject. First6PASS1FAIL2NOTRUN giữ history. Popup/studio/main accepted, invalidqueries/fragment/committedotherpath/iframe rejected trước JSONroundtrip. Observer không trả business response, baseline business handler vẫn false.

- probe_audit_sender.py SHA256 `4bb31b993e12202963d5fb3a94e4565570d4b2cde8efba6a8658b71928ba6847`.
- [Report](../../../qa/artifacts/audit-message-sender-report.json) SHA256 `bab9e5eee55006fd3ed7c5ae0eaf10fd16b801fcf597e83a78de64ce4b0f927a`.
- Protocol04b7631… bytes giữ nguyên, testclosure chỉ bỏ6exportkeywords; CDP copy test không staticimport/CSP/backgroundrouting proof. Runtimecopy24files, chỉmanifestfixture thêm127hostgrant, noaddedextensionfiles; critical originalsources/observer/browser/profile/fixture cleanup true. Runtime CONTROL đang phát triển không thuộc claimant preflight này.
- Document reviewed/implemented/check/clean PASS probe scope. Browser verified: raw native sender classification qua testobserver. User/product acceptance chưa có. Native prompt/workerrestart/controller/business integration vẫn chưa xác minh.
