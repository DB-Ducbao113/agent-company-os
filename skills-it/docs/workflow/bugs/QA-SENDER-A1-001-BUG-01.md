# QA-SENDER-A1-001-BUG-01 — Wrong-path fixture chưa chứng minh committed sender URL

| Trường | Giá trị |
|---|---|
| Owner | Task theo ID / Codex |
| Phát hiện / môi trường | W3 source review hoặc W4 native fixture, 2026-11-27, Windows/Chromium |
| Trạng thái | CLOSED, 2026-11-27; harness-only source of failure |
| Source / REQ | Audit protocol0.8 §8.2.4 hoặc §3 classifier; card allowlist tương ứng |
| Mức ảnh hưởng | Bắt buộc trước task W8, giữ parent RUNTIME gate |
| Return / blockedAt / resume | W6→W3; không blocker môi trường; W3 fix→W4→W5→W7 |
| Resume condition | Repro có expected độc lập đạt trên nguồn cuối, history/clean/fingerprints đủ |

Actual: Native UI history.replaceState thay document pathname nhưng sender có thể vẫn giữ URL commit gốc. First run6PASS/1FAIL/2NOT_RUN; chưa đủ chứng minh classifierbug.

Fix/check: W6→W3 harness diagnostic dùng safe pathKind enum và committed existing extension resource khi chrome.runtime có thật; giữ expected reject và failure history. Nếu buộc thêm temporary HTML ghi rõ fixtureaddedfile, không sửa production.

Chưa CLOSED trước final evidence và root review. Không có product acceptance từ source review hoặc test doubles.

## Closure

Committed existing icons/16.png thực sự có extensionruntime và native senderPathKind other, bị reject đúng expectation ban đầu. HistoryreplaceState diagnostic giải thíchcommittedURL khác documentpathname, không sửa classifier hoặc expectedwrongresource. Final9/9native/cleanup PASS, firstfailure giữpreviousRuns; rootreviewobserver/sourcehashes/report bab9e5ee… vàclean/recheck đủ.
