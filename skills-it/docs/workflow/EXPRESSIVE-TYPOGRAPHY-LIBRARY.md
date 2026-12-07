# Thư viện tham chiếu chữ biểu cảm

**Swash** là nét trang trí kéo ra từ một ký tự. **Terminal** là đầu tận cùng của một nét chữ. “Ending swash”, “terminal alternate” và “extended descender” là ba từ khóa hữu ích để tìm dạng nét cuối kéo dài. Một portfolio cũng có thể vẽ **lettering** riêng cho một cụm chữ, cho cả cụm chạy theo một đường cong hoặc làm nét vẽ hiện dần. Bốn lựa chọn này tạo ra các kết quả khác nhau khi dựng component. [Tính năng swash trong OpenType](https://learn.microsoft.com/en-us/typography/opentype/spec/features_pt#swsh) · [Chữ trên đường cong trong SVG](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/textPath)

[Bảng ảnh sáu ví dụ](../../qa/artifacts/expressive-typography-references/bang-tham-chieu.png) · [Bốn font thử bằng cùng một câu tiếng Việt](../../qa/artifacts/expressive-typography-references/thu-chu-tieng-viet.png)

## Gu chữ đã chốt

Trong thiết kế mới, ưu tiên khám phá chữ có nét cong, nét kết dài hoặc lettering như viết tay. Dùng các nét này thường xuyên hơn ở tiêu đề ngắn, từ nhấn và chữ ký khi hợp với nội dung. Đổi hướng chữ theo cá tính của từng dự án. Có thể chọn giữa script mềm, brush dày, serif có đuôi lượn và chữ vẽ riêng. Chữ nội dung, nhãn và nút theo vai trò và khả năng đọc. Với yêu cầu dựng sát nguồn, dùng typography đã quan sát từ tham chiếu.

## Font có nét kéo và mẫu chữ tiếng Việt

Dùng Fontshare để mở rộng các hướng display, script và serif. Thử family bằng chính nội dung tiếng Việt, kiểm font thực đang render và đối chiếu ITF FFL hoặc SIL OFL của family trước khi dùng file. [Fontshare](https://www.fontshare.com/) · [Giấy phép](https://fontshare.com/licenses/sil-ofl) · [Quy trình tham chiếu frontend](../../skills/frontend-reconstruction-specialist/references/frontend-reference-library.md)

Đối chiếu thực tế bằng Chrome cho Telma, Boska và Clash Display cho thấy dòng tiếng Việt thử có dùng thêm font hệ thống. Dùng mẫu chữ Latin đối chứng để phân biệt thiếu glyph với font chưa tải. [Cách chọn và kiểm font trên bản dựng](../../skills/frontend-reconstruction-specialist/references/font-implementation.md)

| Tham chiếu | Chi tiết nên nhìn và chỗ dùng |
| --- | --- |
| [Samantha · Laura Worthington](https://lauraworthingtondesign.com/font/samantha/) | Nét bút nhọn, các vòng dài dưới baseline và biến thể swash. Xem specimen đầu để thấy nét vươn xuống dưới chiếm khoảng trắng thế nào. Hợp làm một cụm ngắn, chữ ký hoặc tên sự kiện. |
| [Bello Pro · Underware](https://www.underware.nl/fonts/bello/features) | Brush script dày có ligature, nét vào và nét kết thúc. Xem mục **swashes**. Hợp tiêu đề poster có lực và cần đọc được ở cỡ vừa. |
| [Liza Pro · Underware](https://www.underware.nl/fonts/liza/features) | Chữ nối tự đổi nét dài và vòng lượn tùy ký tự đứng cạnh. Xem mẫu trên nền hồng và phần tính năng theo ngữ cảnh. Hợp cụm chữ cần cảm giác viết liền tay. |
| [Fleur De Leah · Google Fonts](https://fonts.google.com/specimen/Fleur+De+Leah) | Chữ hoa trang trí rất rộng, có vòng và chi tiết như nét vẽ. Thử cho một chữ đầu hoặc từ nhấn. [Metadata tiếng Việt](https://github.com/google/fonts/blob/main/ofl/fleurdeleah/METADATA.pb) |
| [Style Script · Google Fonts](https://fonts.google.com/specimen/Style+Script) | Nét bút dày và nhịp nối rõ. Thử cho chữ ký có màu sắc bảng hiệu hoặc tiêu đề ngắn cần dễ đọc. [Metadata tiếng Việt](https://github.com/google/fonts/blob/main/ofl/stylescript/METADATA.pb) |
| [Mea Culpa · Google Fonts](https://fonts.google.com/specimen/Mea+Culpa) | Chữ nghiêng với vòng quấn ở chữ hoa và độ tương phản nét rõ. Thử khi cần một nét mở đầu duyên và có khoảng thở bên trái. [Metadata tiếng Việt](https://github.com/google/fonts/blob/main/ofl/meaculpa/METADATA.pb) |
| [Luxurious Script · Google Fonts](https://fonts.google.com/specimen/Luxurious+Script) | Nét mảnh, độ nghiêng rõ và nhịp nối sát. Thử cho một dòng ngắn, rồi kiểm dấu và độ tương phản trên điện thoại. [Metadata tiếng Việt](https://github.com/google/fonts/blob/main/ofl/luxuriousscript/METADATA.pb) |

Chrome đã thử cùng một cụm tiếng Việt ở cả bốn font Google Fonts. DevTools xác nhận cả bốn cụm render bằng đúng face đã chọn. Kiểm lại bằng chính nội dung của component khi có thêm dấu hoặc ký tự đặc biệt. [Ảnh thử chữ tiếng Việt](../../qa/artifacts/expressive-typography-references/thu-chu-tieng-viet.png) · [Kết quả render](../../qa/artifacts/expressive-typography-references/vi-font-render.json)

## Portfolio có chữ vẽ riêng

| Tham chiếu | Chi tiết nên nhìn và chỗ dùng |
| --- | --- |
| [Jessica Hische · Papyrus Valentines](https://jessicahische.is/working/Miscellany/Papyrus-Valentines) | Những nét lượn mảnh quấn quanh chữ **L** dày, còn các chân chữ khác trong cùng cụm có độ cong riêng. Xem cách phân bố nét vào khoảng trống giữa các chữ. Hợp lấy nguyên tắc khi vẽ một tiêu đề hoặc một dấu hiệu riêng cho dự án. |
| [Martina Flor · Selected projects](https://www.martinaflor.com/work) | Xem cụm thiệp Macy’s trong lưới tác phẩm. Vòng nét xuất phát từ chữ và còn tiếp tục phủ phần rìa của thẻ. Hợp tham chiếu cả quá trình lên chữ lẫn cách đặt chữ vào khung sản phẩm. |
| [Seb Lester · Lettering](https://www.seblester.com/category/lettering) | Nhìn wordmark ở góc trái trang. Nét dài chạy ngang qua tên và các vòng bao quanh chữ tạo thành một khối chữ ký nhỏ. Hợp tham chiếu cho logo chữ của portfolio. |

## Display có cá tính ngoài script

| Tham chiếu | Chi tiết nên nhìn và chỗ dùng |
| --- | --- |
| [Voyage · VJ Type](https://vj-type.com/collections/voyage) | Serif tương phản đậm–mảnh, với nét cuối và dấu nối tạo đường lượn. Xem mẫu đầu, alternates và ligatures. Hợp hero kiểu editorial vẫn cần cấu trúc serif rõ. |
| [Cheee · OH no Type](https://ohnotype.co/fonts/cheee) | Display biến thiên với trục **Yeast** và **Gravity**. Xem phần Styles hoặc Specimen để thấy độ phình và nét bo thay đổi. Hợp poster hoặc một dòng hero vui, dày, có nhịp khối. |
| [PP Fragment · Pangram Pangram](https://pangrampangram.com/products/fragment) | Bốn nhánh Sans, Serif, Glare và Text. Xem cách cùng một hệ chữ chuyển từ thân chữ sắc và nhiều tương phản sang dạng đọc dài. Hợp tạo nhiều mức cá tính trong một hệ thống. |
| [ABC Arizona · Dinamo](https://abcdinamo.com/typefaces/arizona) | Xem các kiểu Sans, Flare, Mix, Text và Serif, cùng ví dụ độ rộng Condensed. Hợp nghiên cứu cách dùng cùng hệ chữ cho heading, nhãn và nội dung ở nhiều không gian. |

## Chữ đi theo đường cong và hiệu ứng vẽ nét

| Tham chiếu | Chi tiết nên nhìn và chỗ dùng |
| --- | --- |
| [SVG textPath · MDN](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/textPath) | Demo cho cả cụm chữ đi theo đường cong. Hợp caption vòng cung hoặc badge chữ ở quanh một hình. |
| [Animated line drawing · Jake Archibald](https://jakearchibald.com/2013/animated-line-drawing-svg/) | Demo nét SVG được vẽ dần. Hợp triển khai thời điểm hiện của một chữ ký hoặc nét đuôi đã vẽ riêng. |
| [Moving Letters · Tobias Ahlin](https://tobiasahlin.com/moving-letters/) | Nhiều ví dụ chia chữ thành ký tự để chuyển động. Dùng để nghiên cứu nhịp vào chữ, khoảng trễ và trạng thái đứng yên của tiêu đề. |

## Ghi lựa chọn vào component

- Chỉ rõ chữ nào cần thay đổi và vì sao. Ví dụ một từ nhấn trong headline, nét kết của chữ ký hoặc cả caption đặt theo cung. Ghi hình dáng và vai trò của phần chữ còn lại.
- Khi dựng theo nguồn, xem mốc đầu và mốc đứng yên. Kiểm trong DOM xem nét nằm ở glyph hoặc font alternate, trong path riêng hay chữ bố trí theo path. Ghi “chưa xác minh” nếu ảnh chỉ đủ cho thấy kết quả nhìn thấy.
- Kiểm chỗ nét chạm dòng dưới, cạnh container, icon và dấu tiếng Việt ở viewport hẹp. Với hiệu ứng vẽ nét, kiểm phiên bản đứng yên khi bật reduced motion. Giữ tên truy cập đọc được cho chữ chức năng.
- Chỉ đưa file font phù hợp quyền dùng vào bản dựng. Kiểm glyph, dấu, cách xuống dòng và spacing bằng chuỗi thật khi đổi font. [SDD tài nguyên và font](../sdd/07-assets-and-fonts.md)
