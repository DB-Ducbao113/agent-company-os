# M4-CAPTURE-GROUP — lưu revision nhóm và giữ ảnh nguồn

| Trường | Giá trị |
|---|---|
| Owner | Codex |
| Status / resumeStage | PASS kỹ thuật / W9 mở 13-WORK-02, trình sửa và ma trận Studio |
| Nguồn | SDD 04 §3.9–3.10, SDD 13 §2.1 và 13-WORK-01 |
| Phụ thuộc | [Nghiệm thu Xưởng Mực](M3-XUONG-MUC-REVIEW.md) và [kế hoạch M4](M4-RESPONSIVE-PLAN.md) |
| Scope / allowlist | Group record/repository, guard giữ nguồn, chia sẻ validator CaptureRef, QA và tracking. |

W0–W2 xác định DB v3 đã có store `groups` với khóa `[id,revision]`. Mỗi lần lưu dựa trên revision người gọi đã mở và tạo record mới. Repository lấy viewport từ CaptureRef đã xác minh, chuẩn hóa nhãn và chống trùng viewport/trạng thái. Tất cả revision còn lưu đều ghim ảnh nguồn. Xóa cả nhóm phải khớp revision hiện hành và kiểm comparison đang dùng nhóm, sau đó chỉ xóa record nhóm. Xóa từng revision và điều khiển từ UI sẽ được chốt cùng màn hình lịch sử. Comparison M2/M3 vẫn dùng ba trường group null trong bước này.

| Check | Kết quả |
|---|---|
| C01 | PASS. Tạo/đọc/lấy lịch sử, lấy viewport từ Capture, cấp ID và trim nhãn đúng. Chặn ref sai hash, ô trùng, viewport giả và ID variant không thuộc nhóm. |
| C02 | PASS. Hai tab cùng lưu chỉ tạo một revision kế tiếp. Xóa ảnh giữa lúc xác minh PNG và lúc commit làm lần lưu thất bại; bản đã lưu nguyên vẹn. |
| C03 | PASS. Capture v1 và v2 được giữ qua xóa/prune/GC kể cả khi chỉ revision cũ dùng. Bản ghi nhóm sai schema chặn thao tác dọn. |
| C04 | PASS. Xóa nhóm kiểm revision hiện hành. Một comparison mô phỏng liên kết tương lai chặn xóa; khi đủ điều kiện xóa, capture, cặp tĩnh và báo cáo vẫn đọc được. |

W4 Chromium 158.0.8127.18 đạt 5 nhóm với IndexedDB thật và profile tạm. W5 rà phạm vi thay đổi, dọn profile/fixture và xác minh SHA-256 các file nguồn. W7 retention 45/45, migration 39/39, quota/GC 13/13, ghép cặp tĩnh 5/5, hai vòng sửa và duyệt 4/4 nhóm. [Báo cáo CaptureGroup](../../../qa/artifacts/capture-group-report.json).

Trình sửa và ma trận dùng repository này đã được kiểm tại [M4-GROUP-STUDIO](M4-GROUP-STUDIO.md). Liên kết Comparison tới revision và gói ZIP nhóm thuộc các bước tiếp theo trong M4.
