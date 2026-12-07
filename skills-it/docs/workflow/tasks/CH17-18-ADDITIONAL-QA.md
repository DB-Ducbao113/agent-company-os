# CH17-18-ADDITIONAL-QA — bổ sung bằng chứng renderer và handoff

| Trường | Giá trị |
|---|---|
| Status / Resume | Ca renderer và ZIP đạt / W6 benchmark hồi quy |
| Nguồn | SDD 17-TC-02/03/04/06/07, 18-TC-05/09/11/13 |
| Phụ thuộc | A2-RENDERER-QA, A2-RENDERER-BOUNDARIES, A3-HANDOFF |
| Allowlist | Fixture, kiểm Chromium, `qa/test_analysis_benchmark.py`, `extension/audit/page-analysis.js`, liên kết bằng chứng trên thẻ đề xuất của Studio, báo cáo và gói cài kiểm thử |

W0–W2. Đối chiếu ca renderer và handoff với bằng chứng đã lưu. Dùng WebGPU thật ở MAIN world của fixture và bộ đếm bên ISOLATED world của scanner. Xác minh ảnh mốc hỏng chặn ZIP và dữ liệu từ trang giữ đúng ranh giới trong bản bàn giao. Đọc từng lượt benchmark thay vì kết luận từ trung bình. Giữ kết luận A3 Xưởng Mực gắn đúng mốc đã duyệt.

Ca renderer bổ sung dùng một bundle thư viện đã đổi tên, video cảnh 3D và ranh giới embed. Fixture riêng thay canvas sau khi ghi nhận cuộn và thay đổi thuộc tính quan sát được. Ca benchmark tạo một lần gọi đồng bộ quá ngân sách trong môi trường scanner để kiểm kết quả partial.

Thẻ đề xuất đã có `findingIds` trong record nhưng Studio chưa mở được bằng chứng từ thẻ. Dùng refs đã xác minh để mở đúng finding bằng bàn phím hoặc chuột, kể cả khi bộ lọc đang ẩn mục. Kiểm trên luồng Studio hiện có và các chiều rộng đã hỗ trợ.

## Kiểm thử bổ sung

| Nhóm | Bằng chứng Chromium 158.0.8127.18 |
|---|---|
| WebGPU, 17-TC-02/07 và 18-TC-05 | Vẽ và đọc ngược pixel BGRA `[0, 0, 255, 255]` từ WebGPU trong fixture. Positive control ở isolated world ghi 1 lần cho mỗi API `getContext`, `requestAdapter`, `submit`, `mapAsync`. Scanner ghi 0 ở cả bốn bộ đếm. Canvas 96 × 48 giữ `RENDERER_UNKNOWN`. [Báo cáo](../../../qa/artifacts/webgpu-detector-report.json) |
| Thư viện, video và chuyển động, 17-TC-03/04/06 | Three.js r180 chạy từ module đổi tên. Canvas cùng trang vẽ bằng 2D. Clip 160 × 96 là cảnh khối lập phương đã render thành video. Tag `model-viewer` và iframe mock Spline chỉ tạo ranh giới. Ghi được cuộn và transform sau cuộn. Thay canvas cùng selector làm phiên gián đoạn với `TARGETS_LOST`. [Báo cáo](../../../qa/artifacts/renderer-scene-evidence-report.json) |
| ZIP, 18-TC-09/11 | Bảy entry đúng đường dẫn và CRC. PNG khớp SHA-256 khi lành. Mốc chữ được kê trong README. Dữ liệu đánh dấu từ trang không lọt ra tệp text và nhãn mốc chỉ nằm trong `session.json`. Đổi một byte PNG hoặc hash phiên chặn export. Bản ghi đã lưu còn nguyên. [Báo cáo](../../../qa/artifacts/audit-handoff-boundaries-report.json) |
| Overshoot, 18-TC-13 | Scanner gặp một `getAnimations()` bị giữ đồng bộ 325 ms trong fixture, báo `partial` với `ACTIVE_WORK_BUDGET` và không đo thêm mẫu CSS. Ca chức năng đạt, cổng hiệu năng của riêng ca cố ý quá ngân sách là `FAIL`. [Báo cáo](../../../qa/artifacts/audit-handoff-boundaries-report.json) |

## Đối chiếu các ca theo chương

| Ca | Evidence fixture hoặc báo cáo đã lưu |
|---|---|
| 17-TC-01, 17-TC-02, 17-TC-07 | CSS perspective và CSS hint đơn thuần, Canvas2D và WebGL, bảy bộ đếm cùng isolated world tại C10. Bổ sung WebGPU ở bảng trên. [Detector thụ động](A2-RENDERER-QA.md) |
| 17-TC-03, 17-TC-04, 17-TC-06 | Fixture Three.js đổi tên, video kết xuất 3D, mock embed, camera theo scroll và thay node ở bảng trên. |
| 17-TC-05 | OffscreenCanvas chạy trong worker, iframe cùng/khác origin, shadow mở/đóng. [Ranh giới renderer](A2-RENDERER-BOUNDARIES.md) |
| 17-TC-08, 17-TC-09 | J14 có hai PNG khác hash với geometry như nhau. Coverage và giới hạn `RENDERER_UNKNOWN` còn trong ZIP. [Journal J14](../../../qa/artifacts/a3-handoff-journal-report.json) |
| 18-TC-01, 18-TC-02, 18-TC-12 | C10 xác minh rule xác định và tìm đúng refs, giữ renderer chưa rõ và điều kiện cần kiểm. [Rule local](A1-RULE-001.md) |
| 18-TC-03 | Phân biệt CSS 4K với intrinsic video, giám sát MediaSource và HLS/DASH. Fixture video 3D ở bảng trên đi qua nhánh media. [Detector](A2-RENDERER-QA.md) · [HLS/DASH](A2-STREAM-PLAYERS-QA.md) |
| 18-TC-04 | C10, O01 và J11 giữ timing/keyframes, kèm trường hợp hợp lệ và lệch pha. Ca camera ở trên ghi scroll và mẫu theo thời gian. [Sampler](../../../qa/artifacts/motion-sampler-report.json) · [Journal](../../../qa/artifacts/a3-handoff-journal-report.json) |
| 18-TC-05, 18-TC-06 | Các ca renderer chương 17 và quyền site, tắt/revoke/BFCache. [Lifecycle site](../../../qa/artifacts/site-lifecycle-report.json) |
| 18-TC-07 | Tab ẩn và hết hạn, giữ gap và chạy 50 target trong 60 giây. [Lifecycle quan sát](A2-OBS-LIFECYCLE-QA.md) |
| 18-TC-08, 18-TC-10 | J11/J16 so cặp mốc đủ điều kiện, cặp chỉ tham khảo và phiên bản đánh giá kế tiếp chưa duyệt. [Journal](../../../qa/artifacts/a3-handoff-journal-report.json) |
| 18-TC-09, 18-TC-11 | J10, J16 và các ca CRC, partial, sai hash, ranh giới dữ liệu ở bảng trên. |
| 18-TC-13 | Benchmark theo từng lượt, overshoot có kiểm soát và positive control renderer ở đúng realm. [Benchmark](../../../qa/artifacts/analysis-benchmark-report.json) |
| 18-TC-14 | Cổng A1 có 8 ca Studio từ quyền đọc, Popup → Studio, coverage/filter, layout nhiều chiều rộng, Save/lịch sử và đọc lại sau khi worker khởi động lại. Timeline và observation export nằm trong các ca A2. [Studio A1](A1-VIEW-SAVE.md) |

Phạm vi nghiệm thu A3 là Vàng nghệ tại 220 ms và 1440 × 900 CSS px, zoom 100%. [Quyết định A3](A3-HANDOFF.md)

## W6 · Quét xong nhưng timeout trước khi lưu kết quả

Hai lần chạy lại dừng ở lượt styles sau 12 hoặc 13 lượt hoàn tất. Job ở trạng thái `interrupted` với `JOB_INTERRUPTED`. Đo chẩn đoán trong bản extension thử cho thấy cùng một record được copy và validate lặp ở hashing, verify và stage. Phần từ kiểm quyền đến lưu kết quả chiếm khoảng 2,6–3,7 giây ngay cả ở lượt thành công. Sửa ở module dữ liệu, giữ thời hạn job và giới hạn scanner. Recheck canonical/hash/URL privacy, native collector, ZIP và 24 lượt benchmark. [Lịch sử lượt lỗi](../../../qa/artifacts/analysis-benchmark-report.json)
