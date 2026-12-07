# M3-CHROME-OPTIONAL-PERMISSION — kiểm quyền website trên gói bàn giao

| Trường | Giá trị |
|---|---|
| Owner | Codex |
| Status / resumeStage | PASS trên Chrome cho quyền website loopback / W9 |
| Nguồn | SDD 03 quyền theo website, SDD 12-TC-03 |
| Phụ thuộc | [M3-CHROME-TOOLBAR](M3-CHROME-TOOLBAR.md) và SHA-256 của gói local đã kiểm |
| Scope / allowlist | Script QA, Chrome profile tạm/loopback và bằng chứng. Kiểm từ chối, cấp rồi thu hồi quyền optional. |

W0–W1 dùng quyền theo website của tính năng phân tích, tiếp sau quyền chụp tạm `activeTab` đã kiểm. W2 chọn gói nguyên bản, website fixture cục bộ và profile sạch. Hộp thoại native được mở từ nút xác nhận của extension trên đúng origin. Khi kết thúc, đóng Chrome thử nghiệm và dọn profile riêng.

| Check | Kết quả |
|---|---|
| C01 | PASS. Toolbar mở đúng tab xác nhận origin; trước khi cấp, grant, chính sách và đăng ký content script đều trống. |
| C02 | PASS. **Deny** giữ nguyên trạng thái sạch. Tab xác nhận hiện “Chrome chưa cấp quyền” và cho thử lại. |
| C03 | PASS. **Allow** ghi đúng một origin `127.0.0.1` và một content script. `localhost` vẫn chưa được cấp quyền và không có trong danh sách origin đã bật. |
| C04 | PASS. `chrome.permissions.remove` thu hồi grant và dỡ content script. Lựa chọn site được giữ, giao diện hiện “Đã bật · quyền Chrome đã mất”. |

Chạy `python -B qa/test_chrome_optional_permission_package.py`, chọn **Deny** rồi **Allow** khi script mở hai hộp thoại Chrome trong cùng profile tạm. Kiểm trên Chrome 158.0.8127.88, gói có SHA-256 `7ecc73cf52ba987734400b5c587246c098485d478e698d6706a907b1d126b9b4`. Profile và server thử nghiệm đã dọn. Phạm vi bằng chứng là quyền website loopback và nguyên bản ZIP bàn giao. [Báo cáo kiểm](../../../qa/artifacts/chrome-optional-permission-package/report.json) · [Ảnh hộp thoại Chrome](../../../qa/artifacts/chrome-optional-permission-package/native-prompt.png).

W9 cập nhật hồ sơ M3. Quyết định nghiệm thu ảnh được ghi riêng cho bốn cặp trong báo cáo Xưởng Mực. [Nghiệm thu Xưởng Mực](M3-XUONG-MUC-REVIEW.md).
