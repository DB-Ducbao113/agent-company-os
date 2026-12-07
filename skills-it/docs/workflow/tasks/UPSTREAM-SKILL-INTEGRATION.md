# Kết hợp các skill frontend và 3D với Rebuild Lens

| Mục | Giá trị |
| --- | --- |
| Phạm vi | Cài bộ UI/UX Pro Max, bộ GSAP và skill Forma vào Codex. Dùng lại Taste đang có. Gắn quy trình chọn và phối hợp các skill vào frontend và 3D của Rebuild Lens. |
| Phụ thuộc | Repo chính thức của ba bộ, Skill Installer, Skill Creator, bản Taste hiện có, Python, Node.js và Chrome Playwright. SDD 18 làm căn cứ kiểm motion và cảnh 3D. |
| Allowlist | Bản cài Codex và runtime cục bộ của Forma, tài liệu skill Rebuild Lens frontend và 3D, fixture kiểm và hồ sơ workflow. |
| Điều kiện đạt | Các skill nguồn có manifest và tài nguyên cần thiết. Hướng dẫn chỉ rõ ai cung cấp hệ thiết kế, art direction, timeline, mô hình CAD và bằng chứng trình duyệt. Chạy được tìm kiếm UI/UX, Taste, GSAP và dựng xuất GLB với Forma. |
| Kiểm tra | So các file chính với commit, kiểm frontmatter, chạy mẫu UI/UX và Taste, Chrome kiểm timeline GSAP, dùng Forma xuất và mở GLB. |
| Kết quả | 16 skill upstream đã cài, Taste đang sẵn có, 5 tệp Rebuild Lens đã đồng bộ vào bản cài. |
| resumeStage | W9. PASS kỹ thuật trong phạm vi kiểm cục bộ. |

## Nguồn cài

| Nguồn | Snapshot và phạm vi |
| --- | --- |
| [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/tree/0cc7527f7ab6308c7049d548f4e12e4ab58c09bb) | 7 skill từ `.claude/skills/ui-ux-pro-max` và `cli/assets/skills/`. Chuyển `argument-hint` vào metadata cho 6 skill đi kèm. Nội dung hướng dẫn giữ nguyên. |
| [GSAP Skills](https://github.com/greensock/gsap-skills/tree/aed9cfd3277740755f6bfc1155c7aa645403b760) | 8 skill từ `skills/`. GSAP 3.15.1 dùng riêng trong fixture Chrome. |
| [Forma](https://github.com/wrong-nebula/forma/tree/afa9ca56b33616542f741b6ebda256ad27cc92d1) | Skill và giấy phép từ commit của `forma-3d@0.4.5`. Cài CLI Node/WASM trong `tools/rebuild-lens/forma-0.4.5` của tài khoản Codex. |
| Taste | Dùng `design-taste-frontend` đã có. SHA-256 của manifest là `3B3B99BFA39A3C8872AC397BE7944CFD8D2A7B80D752BFDED6C96BB25D41CF5E`. |

## Kiểm tra

- Trình kiểm skill qua 16 bản đã cài và hai entrypoint Rebuild Lens có sửa. Đối chiếu manifest với commit nguồn trước bước tương thích và đối chiếu byte giữa bản kiểm và bản cài.
- UI/UX Pro Max bản đã cài xuất token màu DTCG đọc được và trả về hướng dẫn scroll scrub từ catalog GSAP. Taste xuất `direction.json` cho brief giới thiệu chốt và tấm gá.
- Forma xuất hai node `plate` và `pin`, cả hai mesh kín với `NM=0`. Clearance đo `0.4994 mm`. CLI đã cài xuất đúng SHA-256 `2D40CBCE13F25AE0281C0C3413884930DA6CEC74100D6344FAFC08F067CCA640` của GLB đã kiểm trên trình duyệt.
- Chrome với Three.js mở đúng hai node, chuyển mm sang mét đúng kích thước fixture. GSAP và ScrollTrigger đưa chốt đến đúng mốc khi cuộn tới/lùi, cùng pose cho cùng ảnh. Kiểm tắt motion bằng media query và dọn ScrollTrigger khi unmount.

[Quy trình frontend kết hợp](../../../skills/frontend-reconstruction-specialist/references/design-and-motion-stack.md) · [Quy trình Forma vào Three.js](../../../skills/3d-reconstruction-specialist/references/forma-cad.md)
