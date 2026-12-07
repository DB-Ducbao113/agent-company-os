# A2-CHECKPOINT — mốc nội dung quan sát

| Trường | Giá trị |
|---|---|
| Phụ thuộc | Native observation runtime và ghi session sau seal |
| Nguồn | SDD16 §2.5, 16-TC-08/09 và SDD04 §3.12 |
| Phạm vi | Nhãn có chủ đích, dấu thời gian nguồn, crop PNG khi có quyền và tab nguồn active, fallback mốc chữ. Giao diện Studio/popup. |
| Giới hạn | 3 ảnh, 1 Hz, 8 MiB PNG/phiên. PNG nội dung theo hash, không giữ bitmap toàn tab. |
| Allowlist | `extension/audit/{observation-*,motion-sampler-core,resource-repository,source-retention,protocol,router}.js`, popup/Studio, QA/record/report. |
| Check | Native marker khi source còn/mất, metadata trước/sau, screenshot thiếu quyền, ảnh hợp lệ bằng fixture nếu quyền đủ, overlap/cap/CRC ở pack. |
| Resume | W3 checkpoint. Cặp mốc reference/candidate và nghiệm thu ở A3. |

W4–W8 PASS trên Chromium 158 cho ghi mốc, crop PNG, hash, lưu nguồn và tải ZIP chứa session/ảnh với CRC hợp lệ. Test screenshot dùng quyền được khai báo trong bản sao manifest fixture. [Báo cáo J10](../../../qa/artifacts/observation-journal-report.json)
