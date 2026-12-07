# QA-INFRA-001 — Chromium extension harness

| Trường | Giá trị |
|---|---|
| Owner / stage | Codex / PASS W8 |
| Nguồn | SDD12/18, QA prerequisites của các task A1 |
| Phụ thuộc | Workflow/review nền PASS; độc lập feature implementation |
| Mục tiêu | Harness tái lập persistent extension context + localhost fixture trong profile riêng |
| Resume | W3; thiếu browser BLOCKED ở W4, không thay bằng doubles |

## Scope và API

Allowlist: qa/extension_test_support.py, qa/test_extension_smoke.py, qa/artifacts/extension-smoke-report.json, qa/artifacts/popup-smoke.png. Không runtime/workflow/README hoặc profile người dùng.

Python sync_playwright có sẵn; dùng bundled Chromium và load-extension flags theo docs chính thức. extension_session(project_root=ROOT,headless=True) contextmanager trả context/worker/extension_id/base_url/project_root/executable_path/browser_version. Local server chỉ bind127.0.0.1 cổng tạm. Profile temp unique do harness sở hữu, kiểm absolute path trong temp root trước cleanup; đóng browser/server cả khi fail.

## Checks và giới hạn

Chạy script thật: worker extension được nạp, manifest đúng, popup mở và đủ các control hiện có; legacy qa/browser.html Run checks chạy được. Lưu từng assertion/report/source hashes/screenshot popup, không dùng tên file làm bằng chứng.

PASS chỉ readiness/helper + baseline extension load. Chưa chứng minh toolbar activeTab/native permission prompt/download/capture/fidelity hoặc A1 features. Không nâng 36 legacy checks thành A1-QA PASS. Có check → clean → recheck và lỗi giữ record.

## W8 — kết quả

`python qa/test_extension_smoke.py`: 13/13 wrapper và 36/36 legacy browser harness assertions PASS, Chromium158.0.8127.18 / Python Playwright1.65.1. Profile riêng đã đóng và cleanupVerified=true; popup screenshot được review. W5/W7 helper/smoke sources không đổi sau check. Evidence: [report](../../../qa/artifacts/extension-smoke-report.json), [popup](../../../qa/artifacts/popup-smoke.png).

Scope readiness/extension load, không A1-QA hoặc native permission/capture fidelity. Report lưu fingerprint toàn cây tại lần chạy; DATA/SITE module độc lập mới thay sau đó chưa được nối vào app, không ảnh hưởng baseline load. Full-tree QA sẽ chạy lại sau tích hợp.
