# M2-PIXELS — engine sai khác RGB native dùng chung

| Trường | Giá trị |
|---|---|
| Nguồn | SDD10 §3.1, 10-TC-01…05, A3 chẩn đoán tại checkpoint |
| Phạm vi | Pure RGBA engine và PNG decode/encode. Union top-left, alpha lên trắng, ngưỡng >16, MAE và diff màu. |
| Phụ thuộc | A3 preflight cho chẩn đoán tại mốc. Cổng static v2/readiness vẫn sở hữu eligibility khung tĩnh. |
| Allowlist | `extension/pixel-difference.js`, Studio pair preview, golden checks, report/tracking |
| Check | Hai ảnh giống, delta 16/17, alpha, union hình chữ L và budget 8 triệu pixel. Native PNG thử qua A3. |
| Resume | W3 engine sau review SDD10. |

Dữ liệu chuẩn kiểm 5/5. J11 đọc PNG đã lưu, tính diff qua trình duyệt và kiểm kết quả được hiển thị ở mốc đủ điều kiện. Ghép Capture v2 và ReviewReport tĩnh vẫn theo SDD10–11. [Báo cáo J11](../../../qa/artifacts/observation-journal-report.json)
