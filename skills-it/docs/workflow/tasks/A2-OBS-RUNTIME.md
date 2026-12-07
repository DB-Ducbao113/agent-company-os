# A2-OBS-RUNTIME — bật quan sát có chủ đích

| Trường | Giá trị |
|---|---|
| Phụ thuộc | Sampler scoped, journal và publish native 7/7, A1 Save |
| Nguồn | SDD03 START/CHUNK/STOP, SDD16 §2.2–2.5 và contract journal |
| Scope | Trusted Studio khởi động từ bản phân tích đã lưu còn đúng tab/document. Worker inject sau xác minh quyền, nhận chunk/final theo token và sender thật. Pause/resume/stop/cancel, đọc status, lưu/xóa draft. |
| Allowlist | `extension/audit/{protocol,router,runtime,ephemeral-analysis,inventory-collector,motion-sampler*,observation-*}.js`, Studio A2 phần điều khiển, native QA, docs/log |
| Check | Luồng thực Chromium từ A1 Save qua Start/DOM mutation/chunk/Stop/Save và read-back. Sai sender/document, restart và close. Nghiệm thu checkpoint PNG, A2 media frame và compare vẫn có gate riêng. |
| Resume | W3 worker/isolated delivery và thêm Studio sau native handshake. |

Result observation đọc qua quyền Studio, cap 8 MiB riêng. Native content chỉ gửi chunk/final của document duy nhất. Khi quyền mất, giữ các chunk đã commit và ghi interrupted. Do người dùng chọn giữ hoặc bỏ phiên dở dang.
