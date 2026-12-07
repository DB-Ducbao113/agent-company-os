# A1-DATA-004 — bảo vệ nguồn, retention, quota và GC

| Trường | Giá trị |
|---|---|
| Owner / trạng thái / stage | Codex / PASS theo profile dữ liệu A1 DB v3 / W8–W9 |
| Nguồn | SDD04v0.8 §2.3/3.11–3.13; repository contract0.2; DATA003 W8 receipt |
| Phụ thuộc | DATA003 PASS61/61; DATA002 migration/legacy view và PROTO foundation PASS |
| Resume / nextAction | SITE002 W0–W2 theo board, Save/UI vẫn phụ thuộc VIEW001 |
| blockedAtStage | Không blocker cho profile hiện tại |
| Allowlist hiện tại | Theo hai card child đã chốt W2 |

## W0 — hiện trạng đã xác minh

DATA003 bảo đảm hash và nguồn tham chiếu hợp lệ tại thời điểm commit/read. Nó chưa giữ nguồn khỏi bị thao tác khác sửa hoặc xóa sau đó. Bộ QA đã kiểm và ghi rõ ranh giới này; không dùng PASS repository để bật production Save.

`extension/db.js:105` hiện ghi đè capture theo ID bằng `put()`, sau commit mới cập nhật latestCaptureId. `pruneCaptures()` tại dòng128 chỉ sắp ngày và xóa ngoài số lượng keep; chưa đọc analysis, comparison, group, job hoặc draft để loại nguồn đang được dùng. Đây là hai đường bắt buộc phải bảo vệ trước khi Save nhận CaptureRefs. Chưa sửa hai đường này trong DATA003.

## W1 — quyết định cần chốt

1. Xác định adapter đọc ref graph cho các store hiện có: captures/resources/comparisons/reviews/groups/analyses/observations/motionAssessments/jobs/uiDrafts. Phân biệt record đã có validator với schema đích chưa được triển khai. Dữ liệu hỏng hoặc version lạ phải giữ nguồn và báo lỗi phù hợp; không coi là không có tham chiếu rồi xóa.
2. Chốt guard cho legacy overwrite: cùng ID và dữ liệu khác khi đang được tham chiếu phải bị từ chối; lỗi không đổi capture hoặc latestCaptureId. Nhúng tài nguyên hiện sửa cùng capture, nên cần hành vi lỗi/phục hồi rõ, không tự tạo Capturev2 giả khi adapterv2 chưa có.
3. Chốt retention loại nguồn đang dùng khỏi tập dọn, cách tính transitive refs và lineage, job chưa kết thúc, draft/baseline/export lease. Kiểm tra và delete phải chung transaction với các store liên quan để không tạo cửa sổ race với Save/commit.
4. Chốt API delete/retention/quota/GC và mã lỗi cố định; không cascade xóa parent hoặc tự xóa baseline để vượt quota. Tách giới hạn transient work64MiB của DATA003 khỏi tổng metadata audit64MiB và resource256MiB của chương04.
5. Chốt sự phối hợp với repository transaction và các owner A2/M chưa có runtime. Không cần dựng CRUD giả cho Observation/MotionAssessment để vượt A1. Capability Save/Delete vẫn absent đến khi guards và use-case tương ứng được kiểm.

## W2 dự kiến — chưa READY

Chia các child nhỏ theo thứ tự sau khi review xong: hợp đồng/ref graph; guard legacy put/prune; immutable audit delete và retention; quota/resource GC cùng transaction race. Mỗi child cần allowlist, dependencies, test oracle và resumeStage riêng. Chưa xem danh sách này là quyền sửa runtime.

Kiểm thử bắt buộc cần đưa vào từng card: capture có/không refs; lineage bắc cầu; record/version hỏng; Save đồng thời với prune/delete/overwrite; lỗi transaction không đổi nguồn/pointer; giới hạn giữ đúng số record không có refs; quota chỉ dọn nguồn đủ điều kiện; migration và luồng legacy không hỏng; native IndexedDB/profile cleanup, safe errors và fingerprint nguồn cuối. Chỉ nhận PASS đúng phạm vi; không suy ra production UI hoặc user acceptance.

Nếu sai hợp đồng quay W1, thiếu phạm vi quay W2, code/harness sau này quay W3 qua bug card. Resume hiện tại: W1, review nguồn và chốt child tasks trước triển khai.

## 2026-11-27 — W1/W2 refined và W3 child GUARDS

Các đoạn W0–W2 trên giữ làm lịch sử nhận bàn giao. Đã chốt [source guards 0.1](../../sdd/contracts/source-guards-v1.md) và hai child:

- [GUARDS](A1-DATA-004-GUARDS.md): bảo vệ legacy overwrite/prune, capture/analysis delete và analysis retention trong transaction chung; fail closed trên các store chưa có validator. W3 đã triển khai, đang W4 native.
- [QUOTA-GC](A1-DATA-004-QUOTA-GC.md): tổng metadata quota và resource admission/GC, còn W1; chưa runtime authority.

Baseline db.js trước child: `1e4dd442e50528b2e043aab0f6bbb394aa2aff2c8cdaa366b328fc900fdad880` theo DATA003 receipt và frozen QA dependency. Không Git; chỉ đổi allowlist, không chạm DB/profile người dùng. First native GUARDS 33 PASS/2 FAIL do fixtures, ghi BUG01 và giữ history; sửa fixture theo protocol/native callback, sau đó 35/35 PASS. W5 mở rộng kiểm race tại source digest/final add và giới hạn thật trước W7. Parent không PASS, Save/UI và detector 4K/motion/3D vẫn chưa hoàn tất.

Final GUARDS W8: **45/45 native PASS**, regressions DATA00361/DATA00239/JOBS44/RUNTIME33/smoke13+36/integration11 đều PASS; BUG01 CLOSED, cleanup và fingerprint nguồn cuối xác minh. Guard chỉ giữ dữ liệu theo current-schema profile; store chưa có validator trở thành retention barrier. W9 tiếp QUOTA-GC W1. Không xem 64 MiB transient graph bound là enforcement tổng metadata quota; binary GC/admission256 MiB chưa triển khai. DATA004 tổng thể vẫn IN_PROGRESS; Save capability vẫn absent.

## W8–W9 DATA004

[QUOTA-GC](A1-DATA-004-QUOTA-GC.md) đã PASS 13/13 native. Tổng metadata 64 MiB được kiểm trong Save repository. Resource API nội bộ áp dụng 256 MiB cho Blob duy nhất và thu gom orphan cùng transaction. Kiểm chứng hồi quy GUARDS 45/45 bao gồm khả năng dọn metadata lịch sử quá quota. Hai child đạt gate cho A1 DB v3. Legacy MHTML vẫn dùng đường hiện tại. Save UI, A2 checkpoint, production export lease và các adapter M cần task riêng.
