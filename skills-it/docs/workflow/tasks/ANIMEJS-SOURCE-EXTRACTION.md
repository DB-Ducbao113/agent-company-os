# ANIMEJS-SOURCE-EXTRACTION

| Mục | Giá trị |
| --- | --- |
| Trạng thái | W8 PASS kỹ thuật cho việc thu mã phía trình duyệt, đối chiếu Rebuild Lens và chạy phần phát hành chính thức. |
| Phạm vi | Chrome DevTools cho Home, Learn, Docs, Editor, Search và iframe demo. Dùng dữ liệu gói Rebuild Lens để gắn mã và tài nguyên với route, rồi chạy phần mã được phát hành cho local. |
| Phụ thuộc | [Capture Rebuild Lens](ANIMEJS-CAPTURE-REBUILD.md), [Console và Sources](ANIMEJS-DEVTOOLS-SOURCE-REVIEW.md), [kho Anime.js MIT](ANIMEJS-UPSTREAM-LOCAL.md). |
| Allowlist | `qa/artifacts/animejs-source-extraction/`, gói Rebuild Lens hiện có, server local dùng cấu hình sẵn trong `animejs-upstream/` và hồ sơ workflow. |
| Kiểm tra | Đối chiếu gói ZIP, manifest, hàm băm của file Chrome nhận, hành vi Search và iframe Editor, HTTP và Editor chính thức tại localhost. |
| Điều kiện đạt | Tách được dữ liệu Rebuild Lens, byte mã triển khai phía trình duyệt và mã gốc phát hành chính thức. Ghi cụ thể phần nào chạy local và phần nào còn thiếu nguồn. |
| Kết quả | Bảy gói Rebuild Lens được đối chiếu với bốn route và hai thao tác Search/iframe. ZIP có 48 tệp JS/CSS đối chiếu bằng SHA-256. Chrome xác nhận Editor chính thức trên Advanced Grid Staggering và Three.js Transforms. |
| Bằng chứng | [Báo cáo và ZIP](../../../qa/artifacts/animejs-source-extraction/report.md). |
| Asset công khai | Chrome thu thêm 89 tệp riêng biệt từ Home, Learn, Docs và Editor, gồm model, WASM, font, ảnh và media. Đã kiểm byte và định dạng, đồng thời thêm font DINish chính thức vì bản từ website không qua bộ đọc font. [Gói asset và kết quả](../../../qa/artifacts/animejs-public-assets/report.md). |
| Snapshot xuất bản | Theo yêu cầu lấy về, lưu nguyên cây Git nhánh `gh-pages` chính thức tại commit `3dc3a3a`. ZIP có 1.260 tệp và đã kiểm CRC, commit, CNAME và SHA-256. README ghi mã tạo website ở repo riêng tư. [ZIP](../../../qa/artifacts/animejs-published-source/animejs-gh-pages-3dc3a3a.zip) · [Xác minh](../../../qa/artifacts/animejs-published-source/verification.json). |
| resumeStage | W9. Local ở cổng 4183. Mã nguồn triển khai đầy đủ của website chưa xác minh quyền và chưa thu được. |
