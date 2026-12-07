# M1-CAPTURE-V2 — lưu snapshot và tài nguyên có thể xác minh

| Trường | Giá trị |
|---|---|
| Owner | Codex |
| Trạng thái | PASS kỹ thuật / W8–W9 |
| Nguồn | SDD 03 §2.2, 04 §3.1–3.7, 06, 07–09 |
| Phụ thuộc | M1-READINESS, M1-SCREENSHOT-FENCE, DATA003/004, M1-LEGACY-PACK |
| Resume | W0–W1 M2 pairing tĩnh |

Bản mới ghi schema 2, readiness và environment tại nguồn. PNG crop và tài nguyên được xác minh theo byte và nằm trong transaction cùng snapshot. Dùng store DB v3 đã có, giữ serializer/exporter legacy cho v1. Tham chiếu lineage pin bản cha và GC giữ Blob đang dùng. Nhúng v2 tạo bản dẫn xuất. MHTML lưu riêng. Worker giữ binding theo document/session và yêu cầu picker token mới nếu worker đã khởi động lại.

Phạm vi file gồm capture/control, background, db, resource repository, source retention, adapter/pack/Studio, QA liên quan và tài liệu tracking. Giữ quyền Chrome production. Check Chromium cho capture trang/vùng, v1 đọc/xuất, kiểm hash và byte, snapshot mới khi nhúng, rollback và retention, worker restart và hồi quy trên 95%. M2 pairing tĩnh dùng bằng chứng từ Capture v2 sau khi task đạt.

W3 nối hai đường tạo capture mới với schema 2. Giao dịch IndexedDB thêm record và Blob cùng lúc, dùng digest để khử trùng lặp. Snapshot công khai giữ readiness, phiên renderer, zoom, viewport và các tham chiếu asset. Template riêng chỉ chứa marker cho tài nguyên, được kiểm hash khi đọc. Studio đọc snapshot và tài nguyên trong cùng giao dịch rồi xác minh byte. Bản v1 tiếp tục dùng reader và ZIP legacy.

Nhúng thêm asset tạo ID dẫn xuất và ghim bản cha. Khung nhìn, readiness, môi trường và crop ảnh của bản dẫn xuất giữ theo bằng chứng ban đầu. MHTML liên kết dưới dạng attachment riêng. Phiên chụp của worker hết hạn sau 30 giây, source token picker dùng một lần rồi bỏ. Worker restart yêu cầu chọn lại, cùng phiên browser giữ renderer ID và mốc giãn nhịp chụp trong storage.session.

W4–W7 đã kiểm trên Chromium 158.0.8127.18. [15 ca Capture và ZIP v1/v2](../../../qa/artifacts/capture-pack-report.json) gồm kiểm hash ZIP, crop bị đổi byte cùng kích thước, một Blob dùng chung, ghim bản cha, tải MHTML riêng, hủy native transaction, đổi document, và restart worker thật. Fixture bật quyền chụp và MHTML trên bản sao manifest. Dữ liệu gốc v1 đã được kiểm lại với [39 ca migration](../../../qa/artifacts/db-migration-report.json).

Regression đạt [9 ca readiness](../../../qa/artifacts/capture-readiness-report.json), [7 ca fidelity 99,53–99,97% và 5 kiểm tra tài nguyên](../../../qa/artifacts/replay-fidelity-report.json), [61 ca repository](../../../qa/artifacts/audit-repository-report.json), [45 ca retention](../../../qa/artifacts/source-retention-report.json), [13 ca quota/GC](../../../qa/artifacts/storage-quota-report.json), [12 ca ghi phiên chuyển động và checkpoint](../../../qa/artifacts/observation-journal-report.json), Node integration 11 và golden pixel 5. [Ghi chú lần chạy đầu của repository](../bugs/M1-CAPTURE-V2-BUG-01.md).

Clean/W7 đã rà đường commit, giữ Blob/reference, giới hạn bộ nhớ, session lease và bộ export. Báo cáo lưu fingerprint và cleanup profile. Đây là bằng chứng fixture, người dùng chưa nghiệm thu. GET_JOB/CANCEL_JOB chung cho capture, ma trận browser và zoom, và M2 pairing vẫn ở các bước riêng.
