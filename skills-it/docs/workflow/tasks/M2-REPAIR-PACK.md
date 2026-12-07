# M2-REPAIR-PACK — đánh dấu sai khác và xuất gói sửa

| Trường | Giá trị |
|---|---|
| Owner | Codex |
| Status / resumeStage | PASS kỹ thuật / W9 review duyệt bản dựng |
| Nguồn | SDD 04 §3.8, 09, 11 §2.1–2.2 và §3.1 |
| Phụ thuộc | M2-STATIC-PAIR, M1-CAPTURE-V2 |
| Scope | Khoanh vùng, ghi issue/checklist, lưu các phiên bản và xuất đúng report đã lưu |
| Allowlist | Studio so sánh, report repository và retention, repair ZIP, QA và tracking |

Cặp comparable hỗ trợ vẽ vùng theo tọa độ CSS của canvas ảnh. Cặp tham khảo dùng ghi chú văn bản. Report lưu ID/hash mới và liên kết bản trước. ZIP kiểm lại nguồn, gồm PNG gốc của đúng cặp và chỉ tạo overlay/diff khi đủ điều kiện. Nháp chỉ ở màn hình đang mở. Thao tác duyệt bản dựng và nháp lưu tự động tiếp tục ở bước sau.

Kiểm Chromium cho tọa độ ở nhiều mức zoom và DPR, bản report bất biến, lịch sử, gói đủ/tối giản, thay đổi nháp, nguồn hỏng và giữ tham chiếu. Kiểm ZIP bằng CRC, SHA-256 và expected tọa độ độc lập.

W3 nối trình sửa báo cáo vào cặp đã lưu. Vùng đánh dấu dùng gốc canvas và tỷ lệ pixel đo từ PNG. Studio có kéo chuột hoặc nhập tọa độ, mức 50/100/200%, ghi chú, mức độ và checklist VIS. Kho lưu từng phiên bản bằng SHA-256, giữ liên kết bản trước và cặp gốc. Chọn phiên bản từ lịch sử để xuất. Gói chỉ lấy phiên bản đã lưu. Worker xác minh PNG, tính lại overlay/diff theo recipe, ghi ZIP và hỗ trợ dừng.

W4–W7 đạt 4 nhóm trên Chromium 158.0.8127.18. Cùng vùng phía dưới ảnh bản dựng cho rect CSS `x=34, y=260, w=68, h=50` ở 50%, 100%, 200%. Chromium fixture báo DPR 2 và screenshot scale 1. Một ca toán dùng scaleX=2, scaleY=1,5 độc lập, kiểm cả vùng rỗng, vượt biên và cặp tham khảo. [Lỗi giả định DPR và cách sửa fixture](../bugs/M2-REPAIR-PACK-BUG-01.md).

ZIP đủ 8 tệp qua CRC và xác minh hai ảnh nguồn theo SHA-256. Gói chỉ tham khảo có 6 tệp và analysis null. Đã kiểm hủy rồi xuất lại, nháp làm nút xuất bị khóa, bản dẫn xuất, mở bản cũ, ảnh hỏng trong lúc báo cáo đang mở và giữ nguồn khi dọn lịch sử. [Báo cáo kiểm thử](../../../qa/artifacts/repair-pack-report.json).

Rà ảnh [desktop](../../../qa/artifacts/repair-pack-desktop.png) và [mobile](../../../qa/artifacts/repair-pack-mobile.png). Clean giữ pointer capture, giải phóng listener/worker và thu hồi URL. Detector toàn Studio còn cảnh báo ở các phần cũ. Feature đã kiểm bằng profile cô lập. User acceptance chưa có. Nháp tự lưu, duyệt bản dựng và hai vòng sửa trên dự án localhost thuộc phần còn lại của SDD 11.

Bước duyệt bản dựng và hai vòng sửa trên fixture đã được theo dõi tại [M2-REVIEW-LOOP](M2-REVIEW-LOOP.md).
