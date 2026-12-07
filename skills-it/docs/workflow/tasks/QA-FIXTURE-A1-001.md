# QA-FIXTURE-A1-001 — fixture detector độc lập

| Trường | Giá trị |
|---|---|
| Owner / stage | Codex / PASS W8 |
| Nguồn | SDD14–18, QA prerequisites; không phụ thuộc implementation detector |
| Mục tiêu | Synthetic public ground truth để kiểm claim/coverage/privacy thực |
| Scope | qa/audit-fixture.html, qa/test_audit_fixture.py, qa/assets/audit-*.webm, qa/artifacts/audit-fixture-report.json |
| Resume | W3; phần native chưa hỗ trợ giữ NOT_VERIFIED, không giả số đo |

W1/W2: fixture layout/flex/grid/type, active CSS/WAAPI/infinite/offset-null và hover chưa trigger; CSS3D/identity/perspective/canvas2D/WebGL/fake-library hints/iframe/shadow; privacy canaries nằm input/custom/content. Mode riêng cho 5001node/201style/101animation để scanner budget sau có oracle. Chỉ fixture chủ động tạo content/animation/media/contexts; extension production vẫn không được phép probe/interact.

Video nếu có phải từ bytes thật và browser metadata thật: nguồn thấp CSS display4K + UHD source, không monkeypatch videoWidth hoặc fake capability. Có thể tạo offline WebM bằng công cụ có sẵn hoặc fixture-only MediaRecorder; giới hạn artifact nhỏ, không thay dependencies. Unsupported generation được ghi gap và không tính video check pass.

Test dùng helper persistentChromium hoặc context fixture riêng, hard-code expected độc lập với productiondetector. Report lệnh/browser/sourceSHA/groundtruth/limits/cleanup. No-side-effects extension counter vẫn phải đúng isolatedrealm+positivecontrol ở taskQA sau; MAIN fixture không tự chứng minh điều đó.

Task PASS chỉ fixture parts verified. A1-QA hoàn chỉnh vẫn yêu cầu mọi fixture/gate bắt buộc, không được dùng một phần đạt để bỏ UHD hoặc native checks. Root cập nhật log/status sau review output.

## W8 receipt

Nguồn cuối19/19 PASS, `python -B qa/test_audit_fixture.py --regenerate-media`, Chromium158.0.8127.18 / Python3.14.7 / Playwright1.65.1, cleanupVerified=true. Root review report + hai file nguồn SHA khớp bytes; PNG/native media metadata không giả. W5 cleanup đường MediaRecorder exception đã sửa rồi W7 chạy lại toàn fixture. BUG-QA-FIXTURE-001 CLOSED: chờ recorder start trước requestFrame đầu gây timeout; giữ runfail trong report, không đổi expected.

[Report](../../../qa/artifacts/audit-fixture-report.json) giữ ground truth/fingerprints/limits;720p7161byte và UHD65562byte, mỗi file2decodedframes. Chỉ PASS fixture, chưa detector/performance/no-side-effects/permissions/user acceptance. W9: review scanner/detector interface; W3 các task đó vẫn chờ dependencies.
