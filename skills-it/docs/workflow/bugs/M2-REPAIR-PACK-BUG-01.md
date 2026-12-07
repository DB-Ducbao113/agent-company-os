# M2-REPAIR-PACK-BUG-01 — DPR không xác định scale của PNG

| Trường | Giá trị |
|---|---|
| Task | [M2-REPAIR-PACK](../tasks/M2-REPAIR-PACK.md) |
| Status | CLOSED |
| Điểm sửa | W3 fixture, W4/W7 kiểm lại |

Lượt đầu giả định fixture DPR 2 tạo PNG scale 2. Chromium trả capture với DPR 2 và scale 1. Giữ nguyên ảnh native, dùng scale đo từ PNG để xác nhận expected của ảnh và metric. Ca toán riêng thử scale từng trục khác 1. [Probe ban đầu](../../../qa/artifacts/repair-pack-dpr-probe.json) · [Báo cáo kiểm lại](../../../qa/artifacts/repair-pack-report.json).
