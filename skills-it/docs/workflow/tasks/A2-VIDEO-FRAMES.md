# A2-VIDEO-FRAMES — metadata của frame trong phiên quan sát

| Trường | Giá trị |
|---|---|
| Nguồn | SDD15 §2.2–2.3 và [đặc tả callback](https://wicg.github.io/video-rvfc/) |
| Phạm vi | Tối đa bốn video đã chọn, mỗi video tối đa một mẫu metadata trên giây. Lưu media pixels và media time từ frame thực. Studio đưa video đo được vào danh sách mục tiêu. |
| Phụ thuộc | A1 media facts, A2 sampler/journal/studio |
| Allowlist | Sampler, journal, observation runtime/content, Studio observation, QA và bản theo dõi |
| Check | Chromium với clip 720p thật, kiểm kích thước, cadence, dừng callback và trạng thái video. Journal kiểm shape và provenance timestamp. |
| Resume | W8 metadata callback và Studio. Theo dõi sự kiện nguồn/đổi chất lượng và test adaptive ở SDD15. |

J12 Chromium kiểm clip 1280 × 720 thật khi phần tử hiển thị 320 × 180 CSS px, ít nhất hai frame có khoảng cách từ 1 giây, lưu và đọc lại. Bắt đầu phiên giữ video đang pause. Kết thúc phiên giữ video đang phát. Harness chờ hai mẫu durable sau lượt W4 chờ số chunk nhưng mới có một mẫu decoder. [Kết quả J12](../../../qa/artifacts/observation-journal-report.json)

J13 đã nối timeline sự kiện và chuyển nguồn video trong phiên. [Task tiếp theo](A2-VIDEO-SOURCE-EVENTS.md).
