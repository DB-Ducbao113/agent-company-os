# A1-RULE-001 — đề xuất local theo evidence

| Trường | Giá trị |
|---|---|
| Phụ thuộc | Detector native C10/C11 và DATA001 |
| Phạm vi | Rule engine local chỉ đọc PageAnalysis đã project. Một đề xuất mỗi rule/vùng, thứ tự xác định, có finding IDs. |
| Nguồn | SDD18 §2.1–2.2, 18-TC-01/02 |
| Allowlist | `extension/audit/rebuild-recommendations.js`, factory trong `runtime.js`, collector QA/report, tracking |
| Acceptance | Layout/media/animation/CSS depth từ evidence hợp lệ. Canvas thiếu renderer và video thiếu kích thước có bước xác minh. Không phát sinh SCENE-01/MOTION-01 khi chưa quan sát. |
| Check | Native detector record được worker gắn đề xuất. Chạy hai lần trên cùng record, so các refs/nội dung và ca negative. |
| Resume | W3. Sau PASS mở A1-VIEW-001 và SAVE-001. |

W8 PASS. Worker tính 7 đề xuất trên native fixture C10. Chạy lại trên cùng PageAnalysis cho cùng nội dung và refs. Canvas chưa quy renderer, video chưa metadata giữ unknown. Collector 11/11.
