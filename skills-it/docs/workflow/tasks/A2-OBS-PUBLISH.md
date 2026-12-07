# A2-OBS-PUBLISH — công bố phiên quan sát bất biến

| Trường | Giá trị |
|---|---|
| Phụ thuộc | A2 journal và mẫu thụ động đã qua check native, A1 guards và quota |
| Nguồn | SDD04 §3.12–5, SDD16 §3 và SDD18 session evidence |
| Phạm vi | Publish từ journal sealed; derived tracks/time/gaps, ID/hash ổn định, nguồn hợp lệ cùng transaction. Profile chưa có PNG checkpoints hoặc assessment. |
| Allowlist | `extension/audit/{observation-record,observation-journal,page-analysis,analysis-repository,source-retention}.js`, QA, reports, tracking |
| Acceptance | Replay cùng job giữ một record, xóa đúng draft sau commit, giữ source/ref, metadata 64 MiB cùng A1, active/cancelled/malformed không công bố. |
| Kiểm tra | IndexedDB và WebCrypto thật: readback digest, source deletion guard, A1 Save sau có phiên đã công bố, rollback vết lỗi. |
| Resume | W3 writer. Runtime grant, observation UI và checkpoint mở phía sau writer. |
