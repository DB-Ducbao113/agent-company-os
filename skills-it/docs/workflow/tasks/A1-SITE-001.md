# A1-SITE-001 — chính sách exact-origin

| Trường | Giá trị |
|---|---|
| Owner / mốc | Codex / A1 |
| Status / stage | PASS / W8 |
| Phụ thuộc | A1-REV-001 PASS; độc lập module DATA-001 |
| Nguồn | SDD03 §3.2–3.3; SDD04 §3.13; SDD14 §2.1 |
| Phạm vi | Pure normalization + repository chrome.storage.local được inject; chưa permission UI/registration |
| Resume | W3; lỗi hợp đồng về W1, lỗi logic/harness về W3 |

## W1–W2 đã chốt

Một site là URL.origin HTTP(S) chuẩn qua URL parser: giữ scheme/subdomain/nondefault port, chuẩn hóa host/default port/IDNA/IPv6 theo URL. Không nhận credential, wildcard, opaque/file/chrome/extension URL. Input URL trang hợp lệ có thể có path/query/hash nhưng policy chỉ lưu origin, không history.

Host permission/registration pattern cố ý bỏ port: scheme://hostname/*, không wildcard subdomain. Nhiều exact origin cùng scheme/hostname dùng chung registration ID deterministic, bắt đầu rl-audit- và SHA256 pattern để tránh collision. Quyền chưa được xin ở task này; enabled policy không là bằng chứng browser permission.

Storage key analysisSitePolicies chứa object versioned {schemaVersion:1,sites:[SitePolicy...]}; SitePolicy đúng {origin,enabled:true,registrationId,updatedAt UTC}. Disable xóa record, không tự revoke permission. List immutable copy, sorted origin; disabled origin không xuất hiện. Không ghi URL/query/text/token hoặc đè latestCaptureId/key khác. Storage corrupt/version lạ fail rõ, không tự reset. Serialize mutations trong một controller instance worker để hai update không làm mất nhau; sau khi operation lỗi queue vẫn chạy. API có thể inject clock/storage; default chrome.storage.local chỉ được đọc khi create controller, không side effect lúc import.

API dự kiến: normalizeOrigin(input), hostPatternForOrigin(input), registrationIdForOrigin(input) async, createSitePolicyStore({storage,now}) trả list/get/setEnabled. setEnabled(origin,true) là repository private do authorized worker/UI use-case sau kiểm permission gọi; task này không expose message handler. Controller không tự xin quyền hoặc inject script.

Allowlist:
- extension/audit/site-policy.js
- qa/test_site_policy.mjs
- qa/artifacts/site-policy-report.json
- qa/artifacts/site-policy-browser-report.json — W2 bổ sung real storage/WebCrypto smoke khi harness đã có

Không sửa popup/manifest/worker hoặc file DATA-001. SITE-002 sẽ kiểm permission và UI, SITE-003/004 sở hữu register/teardown.

## Checks và PASS

Test meaningful: scheme/subdomain/port/default-port/path/IDNA/IPv6; invalid URL/credentials/wildcards; same host two ports cùng registration nhưng policy độc lập; list/get/set/disable roundtrip storage adapter; preserve unrelated keys; concurrent writes/failed mutation recovery; corrupt storage không bị xóa; clock invalid; import không truy cập chrome/DOM/network. Expected origin/pattern hard-code, không dùng helper tự tạo expected.

Lệnh mới khi file tồn tại: node qa/test_site_policy.mjs. Ghi report thực với counts và errors đã lọc. Sau check → clean → fix nếu lỗi → recheck đúng nguồn. PASS scope logic/storage adapter, không BROWSER_VERIFIED cho permissions/autorun. Real chrome.storage smoke được bổ sung khi extension E2E có sẵn và trước A1-QA.

W4/W5/W7: `node qa/test_site_policy.mjs` 26/26 PASS; thêm 7/7 assertions với real chrome.storage.local/WebCrypto trong extension page Chromium158, cleanupVerified=true. Source SHA256 khớp cả hai report, không sửa sau check. BUG-SITE-001-01/02 CLOSED. W8 PASS scope policy/repository; native permission, registration và autorun vẫn NOT_VERIFIED.

Evidence: [unit report](../../../qa/artifacts/site-policy-report.json), [browser storage report](../../../qa/artifacts/site-policy-browser-report.json). Report browser giữ lỗi harness import() trên ServiceWorkerGlobalScope và cách sửa chuyển sang extension page; không phải production failure.
