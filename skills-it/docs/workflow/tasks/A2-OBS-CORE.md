# A2-OBS-CORE — lấy mẫu chuyển động theo mục tiêu

| Trường | Giá trị |
|---|---|
| Nguồn | SDD16 §2.1–2.4, 16-TC-03/05/06/07 và SDD04 §3.12 |
| Phụ thuộc | SCAN001 keys theo document và giới hạn đo của A1 |
| Phạm vi | Collector chỉ dùng sau lệnh user đã được owner xác minh. Nhận DOM target đã resolve cùng document, duration, callback chunk và trả kết thúc với status/limits. |
| Hợp đồng | Chunk gồm samples, events và gaps. Timestamp từ đồng hồ đơn điệu, sequence tăng, không nhân bản mẫu. Không truyền raw DOM/API objects. |
| Giới hạn | 50 target, tối đa 10 Hz, 60 giây, 2.000 event, 256 KiB mỗi envelope và 8 MiB tổng. Deadline tính cả hidden. |
| Allowlist | `extension/audit/motion-sampler.js`, QA native, report, card/board/log |
| Check | Native CSS/geometry, cadence, interaction, CSP/privacy, detach, hidden/resume, cancel/cleanup và giới hạn. |
| Resume | W3 sampler. Store, authority/chunk protocol, Studio, media events và checkpoints là các child phía sau. |

W4–W8 PASS **5/5** theo scope sampler. DOM CSS/input native, chu kỳ theo track, pause/resume có gap thật, cancel, lỗi receiver, detach và canary. Native tab switch/minimize/freeze giữ visibility visible trong profile headless này. Hành vi native hidden vẫn NOT_VERIFIED; explicit pause đã kiểm trên cùng clock trình duyệt. [Sampler](../../../qa/artifacts/motion-sampler-report.json)
