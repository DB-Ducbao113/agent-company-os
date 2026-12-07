# Bug <BUG-ID> — <Hành vi sai>

| Trường | Giá trị |
|---|---|
| Owner task / owner | Task sở hữu nguyên nhân và người phụ trách |
| Phát hiện tại | Task ID, stage và ngày |
| Trạng thái | OPEN / INVESTIGATING / FIXED_PENDING_CHECK / CLOSED / BLOCKED |
| Mức ảnh hưởng | Blocker / lỗi bắt buộc sửa / lỗi ngoài scope được ghi riêng |
| SDD / REQ / TC | Tệp, version và ID liên quan |
| Nguồn lỗi | Commit+diff hoặc SHA256 manifest |
| Môi trường | Browser/OS/viewport/DPR/zoom/quyền hoặc môi trường check tương ứng |
| Return stage theo nguyên nhân | W1 / W2 / W3 / W4; nếu BLOCKED dùng điểm phục hồi bên dưới |
| blockedAtStage | Bước W0–W9 đang dở khi thiếu điều kiện; không ghi đè bởi triage W6 |
| resumeStage | Bước W0–W9 cần tiếp tục thực tế sau khôi phục; không mặc định W4 |
| Resume condition | Điều kiện kiểm chứng được để đi tiếp |
| Task phụ thuộc bị giữ | ID và lý do; PASS cũ nào cần STALE |

Theo [bảng failure routing](README.md#3-khi-lỗi-xuất-hiện-dừng-ở-đâu-quay-về-đâu), không chọn nơi sửa chỉ theo chỗ lỗi hiện ra.

## 1. Tái hiện và bằng chứng gốc

1. Điều kiện đầu vào và fixture:
2. Thao tác/lệnh:
3. Kết quả mong muốn từ hợp đồng:
4. Kết quả thực tế:
5. Tần suất, log/ảnh/ZIP và vị trí lưu:

Giữ log fail ban đầu; che dữ liệu nhạy cảm bằng bản dẫn xuất phù hợp. Không đổi expected hoặc xóa evidence để hết lỗi.

## 2. Nguyên nhân và phạm vi tác động

- Giả thuyết và cách kiểm:
- Nguyên nhân đã xác minh, hoặc chưa xác minh:
- Sai yêu cầu / hợp đồng / dependency / code / harness / môi trường:
- File và task sở hữu:
- Vì sao quay về bước đã chọn:
- Task/acceptance/bằng chứng bị vô hiệu:

## 3. Sửa và kiểm lại

- Thay đổi tại nguồn chuẩn nếu cần:
- Cách sửa code/harness và file phạm vi:
- Regression check cần bổ sung, hoặc lý do check hiện có đủ:
- Clean sau sửa:
- Kiểm tra tái hiện lỗi trên nguồn cuối:
- Regression liên quan và bằng chứng mới:
- Fingerprint nguồn cuối:

## 4. Đóng và tiếp tục

CLOSED chỉ khi bước tái hiện không còn lỗi, checks bắt buộc và clean đạt cho nguồn cuối. FIXED_PENDING_CHECK chưa đủ để PASS task.

- Kết luận / giới hạn:
- Task được mở lại, stage và nextAction:
- Task phụ thuộc cần recheck theo thứ tự:
- Nếu BLOCKED: thiếu điều gì và đường khôi phục:
