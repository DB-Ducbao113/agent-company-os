# REBUILD-LENS-3D-SKILL

| Mục | Giá trị |
| --- | --- |
| Trạng thái | W8 PASS. Đã cài skill bóc tách và làm mịn 3D trong Codex. |
| Phạm vi | GLB/glTF, nguồn cảnh web, chẩn đoán bề mặt, render và chuyển động, cài skill trong Codex. |
| Phụ thuộc | [Bản animejs.com local](ANIMEJS-SITE-LOCAL.md), Python và Chrome Playwright sẵn có. |
| Allowlist | `skills/3d-reconstruction-specialist/`, liên kết từ skill frontend, bản cài và hồ sơ workflow. |
| Kiểm tra | Inventory đối chiếu `engine.glb`, thử thêm glTF có tài nguyên ngoài và GLB bị cắt. Quan sát cảnh local ở các mốc cuộn và kiểm skill sau khi cài. |
| Điều kiện đạt | Skill hướng dẫn riêng bề mặt, khung render và motion. Helper có kết quả đọc được, phạm vi dữ liệu khai báo rõ và ví dụ thực tế. |
| Kết quả | Helper đọc 22 mesh, 32.643 tam giác theo accessor, 22 primitive Draco, 22 primitive khai báo normals và UV0. File có 0 vật liệu và 0 clip. Kiểm glTF có URI ngoài và lỗi GLB bị cắt. Chrome kiểm cảnh animejs.com local ở 0 → 1.100 → 0 px. Canvas giữ 1440 × 900 và hình trong cảnh đổi theo cuộn. |
| resumeStage | W9. [Skill dùng lại](../../../skills/3d-reconstruction-specialist/SKILL.md). |

## Bổ sung ca FP-04 RB

| Mục | Giá trị |
| --- | --- |
| Phạm vi và allowlist | Đọc các file FP-04 RB và code loader, livery, camera của Podium Effet de Sol. Chỉnh skill 3D và hồ sơ workflow liên quan. |
| Phụ thuộc | Preview local của Podium Effet de Sol, các GLB được route Engineering và Showroom tải, Python và Chrome Playwright. |
| Điều kiện đạt | Xác minh file theo Network và SHA-256, soi render cùng hành vi lắp/tách tiêu biểu, ghi hướng dẫn dùng lại trong skill và kiểm bản cài. |
| Kết quả | Hash 4 GLB khớp danh sách công khai. Engineering khớp 47 ID. Showroom mobile giữ cây 136 node và giảm 47,8% tam giác. Chrome kiểm các mốc tách và lắp lại ở 1440 × 900, Overview và Inspect ở 390 × 844 giả lập. Kiểm frame time trên thiết bị thật nằm ngoài phạm vi lần này. |
| resumeStage | W9. [Quy trình model xe](../../../skills/3d-reconstruction-specialist/references/vehicle-models.md). |

## Bổ sung tìm ảnh và dựng livery

| Mục | Giá trị |
| --- | --- |
| Phạm vi và allowlist | Tìm, chọn và đo ảnh nhiều góc theo đúng phiên bản. Kiểm áp texture trên panel 3D tự tạo. Chỉnh skill 3D, bản cài và hồ sơ workflow liên quan. |
| Phụ thuộc | Gallery công khai, Chrome Playwright, Pillow và Three.js cho mẫu thử tạm. |
| Điều kiện đạt | Inventory tài nguyên hiển thị, xác minh file tải xuống, ghi độ phủ góc và có quy trình chọn màu, đặt decal rồi so render sau khi xuất. |
| Kết quả | Chrome kiểm gallery MCL39. Sáu JPEG 1800 × 1200 và một WebP 640 × 427 giải mã được. Mẫu GLB bốn panel mở lại đúng hai texture 2048 × 512 và hướng chữ. Mẫu kiểm một phần bề mặt. Bộ ảnh thử còn thiếu góc thẳng sau, mặt dưới và cận logo nhỏ. |
| resumeStage | W9. [Quy trình ảnh và livery](../../../skills/3d-reconstruction-specialist/references/image-references-and-livery.md). |
