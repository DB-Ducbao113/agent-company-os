# Kiểm tra FP-04 RB ở Xưởng F1

Playwright mở danh mục công khai của Peter Kiss và xác nhận liên kết đến FP‑04 RB. Trang Behance trả lỗi HTTP trong Chrome. Bản xuất sử dụng file Blender đã có trong kho cục bộ, với SHA-256 `78807293ED4F27305E3E834B21758B264780413913AD067835E9218A6522030B` khớp với hồ sơ tải. [Danh mục của Peter Kiss](https://peterkissdesign.com/3D_models_pg1)

| File trình duyệt tải | Tam giác | Primitive | Byte |
| --- | ---: | ---: | ---: |
| Engineering | 359.084 | 148 | 9.966.120 |
| FP‑04 RB chi tiết cao | 2.069.895 | 90 | 25.218.288 |

Số tam giác đọc từ accessor, khớp với báo cáo của gltfpack trên file chi tiết cao. File Blender có 5.518.255 tam giác theo lưới gốc. Sau khi bỏ sân khấu và tay đua rồi áp các modifier, xe có 7.255.370 tam giác trước khi giảm lưới. GLB chi tiết cao có SHA-256 `1B3C97481093D0A6E1562123729C0795064238A9BFFEDA65EABD495C6DC942AC`.

- Toàn xe cùng góc và viewport. [Engineering](standard-whole.png) · [Chi tiết cao](source-whole.png)
- Cận cảnh. [Cánh trước](source-wing.png) · [Bánh trước](source-wheel.png) · [Cockpit Engineering](standard-cockpit.png) · [Cockpit chi tiết cao](source-cockpit.png) · [Sàn Venturi](source-floor.png)
- Trình xem. [Cockpit trên mobile](mobile-cockpit.png) · [Tách 47 cụm](engineering-split.png)

Chrome Playwright kiểm 1440 × 900, 1024 × 768, 390 × 844 và 320 × 740, gồm chế độ giảm chuyển động, toàn bộ sáu cảnh, kéo xoay, đặt lại camera, tách/lắp, chuyển vật liệu và liên kết thẳng vào bản dựng phanh hoặc V6. Network xác nhận mobile chỉ tải GLB chi tiết cao khi mở góc cận. Các lượt kiểm không ghi lỗi Console hoặc HTTP. Kiểm hiệu năng trên điện thoại thật chưa được thực hiện.

[Cách xuất lại GLB](../../../animejs-fp04rb-local/README.md#fp-04-rb-từ-file-blender-gốc)
