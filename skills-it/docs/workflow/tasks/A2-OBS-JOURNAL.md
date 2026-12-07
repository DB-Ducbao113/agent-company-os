# A2-OBS-JOURNAL — checkpoint dữ liệu đang quan sát

| Trường | Giá trị |
|---|---|
| Nguồn | SDD03 A2 protocol, SDD04 §3.12, SDD16 §3/16-TC-06 |
| Phụ thuộc | A1 DATA003/004, snapshot cùng document, sampler format nhỏ gọn |
| Phạm vi | Journal IndexedDB nội bộ trong uiDrafts. Header gắn analysisRef đã kiểm và binding. Chunk có sequence, hash, giới hạn và idempotent replay. |
| Allowlist | `extension/audit/observation-journal.js`, QA native, report và tracking |
| Acceptance | Chunk mới vào đúng sequence, retry giống nhau không tăng số mẫu, tuple/hash khác bị từ chối, không chuỗi giả. Seal giữ dữ liệu đã commit, discard chỉ đúng draft. |
| Kiểm tra | Native IndexedDB trên profile cô lập. Fixture source với digest thật, nhiều lần append và mở lại module/storage, quota/time/xóa sai binding. |
| Resume | W3 journal. Publishing ObservationSession, source guards v1 mở rộng và giao diện là các child sau. |

Lưu draft dùng store hiện hành. Source guard xem draft như nguồn chưa đủ hợp đồng để lược bỏ, giữ nguyên cơ chế bảo vệ dữ liệu. Chỉ worker đọc token và journal. Năng lực protocol production cần authorization và runtime rõ ràng trước khi đăng ký.

W4–W8 PASS **5/5**. Fixture A1 lưu qua worker thật, actor target, token và native documentId được đưa vào journal. IndexedDB kiểm duplicate song song, gap, cadence, canary URL, quota event, seal interrupted, re-open và exact discard giữ nguồn. Chunk bodies là dữ liệu harness. [Journal](../../../qa/artifacts/observation-journal-report.json)
