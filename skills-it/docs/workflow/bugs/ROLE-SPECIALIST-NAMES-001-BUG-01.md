# Bug ROLE-SPECIALIST-NAMES-001-BUG-01 — Relative links trong task cards sai độ sâu

| Trường | Giá trị |
|---|---|
| Owner task / owner | ROLE-SPECIALIST-NAMES-001 / Copilot |
| Phát hiện tại | ROLE-SPECIALIST-NAMES-001, W4, 2026-12-07 |
| Trạng thái | CLOSED |
| Mức ảnh hưởng | Lỗi tài liệu; không ảnh hưởng runtime/skill behavior |
| SDD / REQ / TC | Không áp dụng — tài liệu skill |
| Nguồn lỗi | Task cards trong `docs/workflow/tasks/` dùng đường dẫn tương đối thiếu một cấp |
| Môi trường | Kiểm tra local links trên Windows |
| Return stage theo nguyên nhân | W3 — sửa đường dẫn task card |
| blockedAtStage | Không |
| resumeStage | W7 — kiểm tra lại toàn bộ link bị ảnh hưởng |
| Resume condition | Các link tới ba skill đã đổi tên resolve đúng từ vị trí task card |
| Task phụ thuộc bị giữ | Không |

## 1. Tái hiện và bằng chứng gốc

1. Điều kiện đầu vào: bốn task cards có link tới skill trong `skills/`.
2. Thao tác: resolve các link `../../skills/...` từ `docs/workflow/tasks/`.
3. Kết quả mong muốn: link tới skill/file tương ứng tồn tại.
4. Kết quả thực tế: link resolve dưới `docs/skills/`, không tới thư mục `skills/` ở workspace root.
5. Evidence: check ROLE-NAME-C02 lần đầu báo năm link không resolve; đường dẫn thuộc `DIRECT-VIDEO-AND-CSS-TRANSITIONS`, `FRONTEND-DESIGN-INTENT-AND-MOTION`, `FRONTEND-REFERENCE-SOURCES` và hai link trong `UPSTREAM-SKILL-INTEGRATION`.

## 2. Nguyên nhân và phạm vi tác động

- Nguyên nhân đã xác minh: đường dẫn từ thư mục `docs/workflow/tasks/` cần đi lên ba cấp trước khi vào `skills/`; các link dùng hai cấp.
- Đây là lỗi link có trước trong task cards; rename làm chúng được bao phủ bởi check link hiện hành, không phải lỗi nội dung của skill.
- Phạm vi: năm link trong bốn task cards; không có task phụ thuộc bị chặn.

## 3. Sửa và kiểm lại

- Sửa các đường dẫn skill từ `../../skills/` thành `../../../skills/` trong bốn task cards.
- Regression: ROLE-NAME-C02 resolve các link mới, các eval JSON và metadata.
- Clean: chỉ thay path đích bị ảnh hưởng.
- Kiểm tra tái hiện và fingerprint: xem kết quả W7 trong `ROLE-SPECIALIST-NAMES-001`.

## 4. Đóng và tiếp tục

- Kết luận: CLOSED sau khi ROLE-NAME-C02 đạt trên nguồn cuối.
- Task tiếp tục: ROLE-SPECIALIST-NAMES-001 tại W7; không có dependency cần recheck.
