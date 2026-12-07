# Typography theo vai trò chữ

Playwright mở hai trang ở 1440 × 900 và 390 × 844 CSS px, DPR 1. Chromium 158 trả font đã render theo node qua `CSS.getPlatformFontsForNode`. Ảnh, CSS và rect chữ cho biết vai trò của face trong bố cục. Các số dưới đây mô tả hai viewport đã đo.

Khi cần nhiều hướng thị giác, xem [thư viện chữ biểu cảm](EXPRESSIVE-TYPOGRAPHY-LIBRARY.md) gồm font có nét kéo, portfolio vẽ chữ riêng, display biến thiên và hiệu ứng chữ theo đường cong.

## Teak dùng một từ làm điểm nhấn

Tiêu đề chính dùng **ABC Solar Display Medium**. Một từ nhấn trong câu dùng **Baste B Medium** và nằm trên mảng vàng. Phần còn lại của tiêu đề giữ cùng họ chữ để đọc liền mạch. Mô tả dùng **Haffer Medium**. Menu và nhãn số liệu dùng **Haffer Mono Medium**. CTA trong hero dùng face của tiêu đề, còn CTA trên thanh điều hướng dùng mono. [Trang nguồn Teak](https://teak.io/)

| Vai trò | 1440 CSS px | 390 CSS px |
| --- | --- | --- |
| Tiêu đề chính · ABC Solar Display Medium | 65 px, line-height 65 px | 34,78 px, line-height 34,78 px |
| Từ nhấn · Baste B Medium | 68 px, line-height 66,64 px | 38 px, line-height 37,24 px |
| Mô tả · Haffer Medium | 17 px, line-height 23,8 px | 14 px, line-height 19,6 px |
| Nhãn số liệu · Haffer Mono Medium | 13,6 px, giãn chữ 0,544 px | 13,6 px, giãn chữ 0,544 px |

Ở desktop, câu tiêu đề chia hai dòng. Ở mobile, nó chia ba dòng và giữ từ nhấn cạnh từ cuối. Khi áp dụng cách này, dùng span theo vai trò trong một heading có nghĩa, cho phép phân dòng theo viewport và kiểm rect của từ nhấn cùng lớp nền. Dùng các nhãn ngắn cho face mono. [Ảnh desktop](../../qa/artifacts/component-typography-references/teak/1440-hero.png) · [Ảnh mobile](../../qa/artifacts/component-typography-references/teak/390-hero.png) · [Số đo Teak](../../qa/artifacts/component-typography-references/teak/report.json)

## LocalCan dùng mono làm giọng chính

**Cascadia Mono** xuất hiện ở tiêu đề, lệnh cài đặt và nhãn ngắn. **Inter Variable** đảm nhiệm mô tả, điều hướng và phần chữ CTA đã kiểm. Heading, ô lệnh và lưới kỹ thuật khiến ngôn ngữ chữ gắn trực tiếp với sản phẩm. Khi cột thu hẹp, mô tả giữ cỡ chữ và có thêm dòng. [Trang nguồn LocalCan](https://www.localcan.com/)

| Vai trò | 1440 CSS px | 390 CSS px |
| --- | --- | --- |
| Tiêu đề · Cascadia Mono | 50 px, weight 350, line-height 50 px, giãn chữ −2,5 px | 35,7 px, weight 350, line-height 35,7 px, giãn chữ −1,785 px |
| Lệnh · Cascadia Mono | 14 px, weight 350, line-height 20 px | 14 px, weight 350, line-height 20 px |
| Mô tả · Inter Variable | 20 px, line-height 25 px, bốn dòng | 20 px, line-height 25 px, sáu dòng |

Tiêu đề chiếm bốn dòng ở cả hai mốc. Khi áp dụng cho sản phẩm kỹ thuật, dùng mono cho những vai trò mang ngữ cảnh thao tác và giữ sans cho đoạn giải thích dài. Đo chiều rộng cột, nhịp dòng và khoảng cách từ chữ đến lưới để kiểm cảm giác chung. [Ảnh desktop](../../qa/artifacts/component-typography-references/localcan/1440-hero.png) · [Ảnh mobile](../../qa/artifacts/component-typography-references/localcan/390-hero.png) · [Số đo LocalCan](../../qa/artifacts/component-typography-references/localcan/report.json)

Ở hai mốc 720 và 1600 ms sau khi font sẵn sàng, rect, opacity và transform của các heading đã đo giữ cùng giá trị trong từng lượt. Nền vàng Teak nằm trên một lớp bọc của từ nhấn. Các mẫu này giúp tách xử lý chữ khỏi chuyển động của các vùng lân cận. [Mẫu hiệu ứng Teak](../../qa/artifacts/component-typography-references/teak/heading-effects.json) · [Mẫu hiệu ứng LocalCan](../../qa/artifacts/component-typography-references/localcan/heading-effects.json)

## Đưa vào brief của component

1. Ghi vai trò trước khi chọn font. Tiêu đề, từ nhấn, nội dung giải thích, nhãn số, mã lệnh và CTA có thể cần các face khác nhau. Hai trang trên cho hai lựa chọn. Teak giữ face đặc trưng ở một từ. LocalCan cho cả heading và lệnh chia sẻ face mono.
2. Ghi riêng font-family trong computed CSS, mặt chữ đã tải và mặt chữ render trên từng đoạn cần kiểm. Chẳng hạn LocalCan khai báo bí danh `cascadiaMono` trong CSS và Chrome trả Cascadia Mono khi đo chữ. Đợi `document.fonts.ready`, rồi đọc font render qua DevTools khi có. Nếu chỉ có ảnh hoặc CSS, để tên face thực tế ở trạng thái chưa xác minh.
3. Giữ số đo theo từng vai trò và viewport. Ghi cỡ, weight, style, line-height, giãn chữ, trục biến thiên khi có dữ liệu, chiều rộng chứa, phân dòng và cách căn chữ cạnh icon hoặc lớp nhấn. Thử dấu, chữ số và ký tự của ngôn ngữ đích khi chúng nằm trong phạm vi.
4. Nếu cần font thay thế, chọn theo quyền sử dụng, hình dáng chữ, độ rộng và độ phủ ký tự. Chụp lại để cân chỉnh dòng và baseline. Ghi rõ font thay thế trong brief. [Quy tắc tài nguyên font](../sdd/07-assets-and-fonts.md)
5. Ghi chữ và hiệu ứng chữ theo từng lớp. Kiểm nền nhấn, mask, màu, transform hoặc opacity khi chúng thực sự thay đổi. Nếu phần media cạnh chữ chuyển động, quan sát chữ cùng các mốc đầu và ổn định để biết nó có thay đổi theo hay không.
