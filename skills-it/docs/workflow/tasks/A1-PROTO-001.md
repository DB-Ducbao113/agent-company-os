# A1-PROTO-001 — audit protocol foundation

| Trường | Giá trị |
|---|---|
| Owner / status / stage | Codex / PASS / W8 audit foundation |
| Dependencies | DATA001,DATA002 PASS; child cards bắt buộc |
| Source | SDD03v0.5,04v0.7 và Audit protocol v1 appendix0.9 |
| Scope | Audit-only rollout; không chuyển legacy picker/COMPLETE_CAPTURE |
| Resume | Child sở hữu lỗi; schema về W1, scope về W2, code về W3 |

Hiện cả sáu child ENVELOPE/JOBS/DISPATCH/GUARD/CONTROL/RUNTIME đã PASS trong phạm vi audit foundation. Allowlist/checks nằm trong từng child card; không dùng parent để mở rộng ngoài card. Parent W8 dựa trên cả sáu child và kiểm tích hợp runtime/sender/IDB/session/restart đúng phạm vi.

Audit-first không fallback legacy khi malformed, exact UI/content roles, token/document/generation/lease, request replay và recovery là acceptance. GET_JOB/CANCEL_JOB phải thật. Domain capability chưa có trả OPERATION_NOT_READY; A2 unsupported. Legacy security migration vẫn là nợ nền M, không gắn nhãn toàn SDD03 đã PASS.

W2 refinement: DISPATCH chỉ phụ thuộc module boundary + interface đã review; RUNTIME giữ đầy đủ JOBS/CONTROL/Chrome gates. Appendix0.4 bổ sung interface này, không đổi ENVELOPE đã kiểm.

GUARD identity adapter được tách W2 với dependency ENVELOPE/SITE/QA đã PASS; RUNTIME cần thêm GUARD PASS. Fixture manifest loopback grant chỉ phục vụ kiểm authority/identity, không native optional grant/deny. Appendix0.5 là nguồn chuẩn mới; phần request ENVELOPE không đổi.

W5 JOBS phát hiện scope conflict, theo [BUG-01](../bugs/A1-PROTO-001-JOBS-BUG-01.md) quay W1 rồi W3. CONTROL/RUNTIME chưa được mở implementation trước khi JOBS qua W8; các child độc lập tiếp tục theo source0.6.

2026-11-27 W8 children: JOBS44 native IDB và DISPATCH15 Node PASS sau fix/check/clean/recheck; bugs ghi CLOSED đúng scope. GUARD còn đang check, CONTROL chưa triển khai, RUNTIME chờ dependencies. Parent vẫn IN_PROGRESS.

2026-11-27 GUARD W8:41 checks PASS gồm11native; hai bugs CLOSED. Source0.7 chỉ bổ sung CONTROL, §8.4 adapter giữ nguyên. Parent chưa PASS tới CONTROL và RUNTIME hoàn tất.


2026-11-27 CONTROL W8: CORE52/52 (48domain native storage với substitutes khai rõ), SESSION27/27; root clean/fingerprint/history review, COREbugs01–11 và SESSION01/02 CLOSED. RUNTIME W0–W2 tiếp theo; parent vẫn IN_PROGRESS vì chưa static imports/business wiring/restart proof.


## 2026-11-27 — parent W8 foundation

ENVELOPE12, JOBS44 nativeIDB, DISPATCH15, GUARD41 (11native), CONTROL CORE52/SESSION27 và RUNTIME33 (27native+3DI+3infra) đủ các childgate; legacy11/11 regression. Runtime realstaticimports/rawsender/sourceguard/sitepolicy+permission/IDB/session và hai actualworker restarts đã kiểm trên bundledChromium, fixturemanifest chỉgrantloopback. Requestcollision/replay/pin/counter, safeerrors, missingcaps và terminalcleanup có bằngchứng; modulefault/deadline matrices ở CORE giữ lớp substitutions rõràng. Root source/hash/copy/cleanup/historyreview và W7 cùngnguồncuối; không còn bugopen bắtbuộc trongscope này.

PASS này là nền audit protocol đã nối background; không nghĩa toànSDD03/04, detector 4K/motion/3D, Saved UI, SITEpermissionprompt hay productA1 đã nghiệmthu. Domain delivery/factory/sink/repository caps absent→NOT_READY, không fake. LegacyCOMPLETE_CAPTURE tokenmigration còn nợ nềnM. W9 mở DATA003 W0–W1 và SITE002 depsđãđủ nhưng cầncardW0–W2; chưa phát hành/deploy hoặc useracceptance.
