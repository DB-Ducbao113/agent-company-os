# Dựng và kiểm giao diện theo component

Mô tả nhiệm vụ, dữ liệu, bố cục ở các viewport đã đo và hành vi khi người dùng thao tác cho từng component. Một ảnh tốt có thể xác nhận bố cục của một trạng thái. Để xác nhận hành vi, ghi thao tác và kết quả nhìn thấy trong trình duyệt.

## Dùng skill vào đúng phần việc

| Công việc | Cách dùng |
| --- | --- |
| Bố cục, chữ, màu, lớp ảnh và khoảng cách | Dùng **design-taste-frontend** để kiểm thứ bậc và nhìn ảnh ở nhiều kích thước. Khi dựng theo nguồn, lấy ảnh, số đo và asset đã xác minh làm chuẩn cho phần diện mạo. |
| Trạng thái điều khiển, thứ tự focus, cảm ứng và giảm chuyển động | Dùng **Impeccable** để rà luồng dùng và các trường hợp biên. Đối chiếu hành vi quan sát được bằng Playwright. Ghi riêng lựa chọn khi cần bổ sung hành vi mà nguồn chưa cho thấy. |
| Số đo, độ phủ và duyệt ảnh | Dùng **Rebuild Lens** để lấy rect, CSS, lớp mặt nhìn, tài nguyên và ảnh. Chụp từng trạng thái, ghi ghi chú chuẩn bị rồi ghép đúng cặp trong Studio. |
| Kiểm tra trang live | Dùng **Chrome DevTools MCP** nếu đã được cấu hình; giới hạn route/thao tác theo quyền người dùng. `rebuild_lens` vẫn sở hữu artifact và phê duyệt Studio. [Quy tắc dùng an toàn](../../skills/frontend-reconstruction-specialist/references/chrome-devtools-mcp.md) |

## Quy trình cho một component

1. **Chốt ranh giới theo nhiệm vụ.** Header, panel xổ và nội dung từng nhóm có vòng đời khác nhau. Header Home và Careers dùng chung. Danh mục, nhãn và liên kết dùng chung dữ liệu. Desktop và mobile có thể dùng hai cách hiển thị khi thao tác thực tế khác nhau.
2. **Đọc chữ, bố cục và hiệu ứng từ tham chiếu.** Mở ảnh và số đo của cùng viewport. Lấy các mục phù hợp trong bảng dưới đây. Khi một breakpoint ảnh hưởng cách dùng, đo thêm ngay quanh chỗ đổi bố cục.
3. **Ghi các trạng thái cần chứng minh.** Chọn trạng thái mặc định, mở hoặc chọn, trạng thái con và đóng tùy component. Mỗi mục ghi viewport, DPR, zoom, cách vào trạng thái, phần tử đang hoạt động hoặc có focus, kết quả và ảnh nếu có. Đánh dấu trạng thái chưa quan sát để có thể kiểm lại sau.
4. **Dựng bằng dữ liệu và điều khiển chỉnh được.** Dùng lại component khi các biến thể chia sẻ nhiệm vụ, dữ liệu và hành vi. Giữ trạng thái ở nơi sở hữu điều khiển. Đối chiếu tab, liên kết và các mục chưa có đích với nguồn trước khi gán hành vi.
5. **Kiểm hình ảnh và tương tác theo cùng điều kiện.** So ảnh của cùng trạng thái, rồi thử chuyển trạng thái bằng con trỏ, bàn phím hoặc chạm phù hợp. Với animation, thu mốc đầu, mốc ổn định và các mốc trung gian cần thiết. Chạy thêm reduced motion nếu có. Kết quả bằng ảnh pixel, hành vi và duyệt của người dùng được ghi ở các trường tương ứng.

| Lớp cần xem | Đọc gì từ tham chiếu | Cách kiểm bản dựng |
| --- | --- | --- |
| **Chữ** | Vai trò của từng dòng, họ font thực sự được dùng, cỡ, độ đậm, giãn dòng, giãn chữ, màu và căn lề. Ghi chiều rộng chứa chữ và cách xuống dòng ở viewport khác. | Đợi font tải xong. Đo CSS và rect chữ, rồi xem ảnh để đối chiếu dòng, khoảng cách giữa tiêu đề và nội dung, độ tương phản và chỗ chữ bị lớp khác che. |
| **Bố cục** | Rect ngoài, khung nội dung, cột, gutter, padding, cách căn theo phần tử cha, ảnh trang trí và thứ tự các lớp. | So ảnh và rect trong cùng điều kiện. Khi có panel toàn chiều rộng, đo lớp phủ và khung nội dung riêng. Kiểm bố cục rộng và hẹp theo phạm vi. |
| **Hiệu ứng** | Thao tác kích hoạt, lớp thay đổi, vị trí và opacity, mốc đầu và mốc ổn định. Ghi hướng, thời lượng hoặc easing khi quan sát được. | Lặp cùng thao tác, đo các mốc tương ứng, kiểm cả hai chiều nếu cuộn và reduced motion nếu liên quan. Ghi riêng cơ chế, timing hoặc renderer còn thiếu bằng chứng. |

Đọc [Teak và LocalCan theo vai trò chữ](COMPONENT-TYPOGRAPHY-REFERENCES.md) để xem hai cách tạo cá tính cho component. Mỗi ví dụ có số đo font render, ảnh desktop và mobile, cùng cách áp dụng khi chọn font mới.

## Những gì ca Golden Owl đã chỉ ra

- **Chữ.** Playwright đọc tiêu đề hero Home cỡ 52 px, line-height 58,76 px ở 1420 CSS px và cỡ 28 px, line-height 31,64 px ở 390 CSS px. Độ đậm của tiêu đề là 700 ở cả hai. Đoạn mô tả giữ cỡ 15 px và độ đậm 300. Ảnh đầu trang cho thấy cách chữ xuống dòng khi khung hẹp. [Số đo chữ nguồn](../../qa/artifacts/golden-owl-home/source/hero-styles.json) · [Ảnh Home](../../qa/artifacts/golden-owl-home/doi-chieu-home.png)
- **Header.** Nền kéo hết chiều rộng, cụm logo và điều hướng có bề ngang giới hạn. Phải tách hai rect để phát hiện lệch màn hình rộng. Khi cuộn, đo opacity và vị trí ở cùng scrollY theo hai chiều. [Bằng chứng Careers](../../qa/artifacts/golden-owl-careers/build-review/playwright-rebuild/report.md)
- **Menu nhiều tầng.** About mở ở 1420 CSS px có panel rộng 1420, cao 381 và khung giải thưởng 385 × 301. Services có nhóm con đổi dữ liệu. Mobile mở từng tầng trong drawer. Hồ sơ cần ảnh và đường thao tác để kiểm đủ ba trường hợp. [Bằng chứng Home](../../qa/artifacts/golden-owl-home/report.md)
- **Hero và media.** CSS nền, SVG và thứ tự chồng lớp có thể quyết định hình ảnh dù các rect chữ trùng. Với carousel, ghi slide, cách chọn, nút tạm dừng và trạng thái giảm chuyển động. [Bằng chứng Home và hero](../../qa/artifacts/golden-owl-home/report.md)

## Kiểm component trên nền 3D

- Xác định bề mặt đang xem là trình phát video hay canvas của trang chạy trực tiếp. Ghi viewport, DPR, rect và thứ tự lớp. Đo font và trạng thái các component HTML riêng với cảnh phía sau.
- Ghi hai mốc khi để yên trước khi đo rê chuột, cuộn xuống và cuộn lên. Giữ cùng viewport và vùng ảnh để nhận ra chuyển động nền vốn tự chạy. Diễn giải renderer và cơ chế camera theo bằng chứng của đúng trang mẫu. [Ca Flower Valley và Gladeye](../../qa/artifacts/motionsites-3d-scout/report.md)

### Mẫu cảnh toàn màn hình đổi hướng khi cuộn

1. Chọn canvas làm target quan sát. Ghi rect canvas và lớp cha ghim, điểm bắt đầu và kết thúc khoảng ghim, cùng vị trí của tiêu đề và các nút. Kiểm phạm vi toàn viewport cả ở desktop lẫn mobile.
2. Ghi hai ảnh lúc để yên. Khi cuộn, lấy ít nhất ba vị trí trùng nhau theo hai chiều. Nếu thấy cụm đổi hướng, lấy ảnh trước và sau khi đổi hướng, mốc đầu tiên các chi tiết tách ra và mốc tách hết.
3. Theo cùng một cặp mốc hình học qua ảnh, chẳng hạn tâm đầu bu-lông và tâm trục gần mũi. Ghi góc chiếu, vị trí cả cụm và khoảng cách tương đối giữa các chi tiết bằng ba số đo riêng. Giữ scroll cố định khi thử kéo trên nền gần mép. Nếu chỉ có ảnh chụp hoặc clip dựng sẵn, ghi rõ giới hạn của nguồn.
4. Khi dựng, phân biệt đoạn ghim toàn viewport, chuyển động của cả cụm hoặc camera, mức tách chi tiết và điều khiển bằng kéo. Với tham chiếu chỉ có tiêu đề, đặt tiêu đề ở lớp HTML và giữ văn bản phụ ở đúng phần của trang. Kiểm cuộn ngược, chạm dọc/ngang và giảm chuyển động.

Ở Threadworks đã duyệt, canvas vẫn phủ 1440 × 900. Tại 26% hành trình, trục chiếu đã đổi từ 38,7° lên 88,5° khi độ tách còn 0%. Tại 60%, trục nghiêng sang phía đối diện ở −43,3°. Mốc cuộn ngược cho lại cùng góc. Trong bản dựng, góc của cả cụm nội suy qua các pose, còn khoảng tách dùng tiến trình riêng. Đây là một mẫu để nhận biết hành vi, mỗi trang tham chiếu cần đo lại các mốc của chính nó. [Số đo và ảnh Threadworks](../../qa/artifacts/animejs-home-rebuild/report.md#threadworks-toàn-màn-hình)

## Video nền và kính Liquid Glass

1. Ghi hai mốc khi giữ nguyên con trỏ và vị trí cuộn. Quan sát video tự phát, tua theo cuộn hay đổi khi người dùng thao tác. Lưu khung cắt, tỷ lệ, kích thước nội tại và thứ tự lớp. Giữ nguồn hoặc độ phân giải chưa xác minh ở trạng thái chưa biết.
2. Chọn footage được phép dùng khi cần chuyển động tự nhiên như sóng vỡ và bọt loang. Dùng render 3D khi cần điều khiển chính xác vật thể, camera và thời điểm chuyển động. Với Flow, mô tả chủ thể, góc máy, diễn tiến và thời lượng. Dùng ảnh tham chiếu hoặc một khung lấy từ video đã được phép dùng. Chỉ gửi tác vụ tạo video khi được người dùng cho phép và tuân thủ giới hạn credit nếu có.
3. Ghi nguồn, độ phân giải đầu vào và đầu ra, và có nâng độ phân giải hay không. Cắt vòng ở hai khung có pha chuyển động gần nhau, xem lại điểm nối ở tốc độ thật, lấy poster từ video và chuẩn bị bản nhẹ cho điện thoại.
4. Đặt tiêu đề, menu và nút điều khiển ở lớp HTML. Kính khúc xạ đọc cùng khung hình với video nền. Kiểm độ rõ của chữ khi nền sáng lên, crop trên desktop và mobile, phát–dừng, giảm chuyển động và video nền khi WebGL tắt.

Capture Pack thêm mục này vào `rebuild.md` khi vùng chọn có phần tử video. Observation Pack thêm cùng hướng dẫn khi có bằng chứng metadata video; số đo có thể vẫn chưa đủ để xác nhận độ phân giải. [Mẫu Afterlight và kết quả Playwright](../../qa/artifacts/liquid-glass-study/report.md#bản-hiện-tại-dùng-video-sóng-quay-thật)

## Đối chiếu nguồn bằng Chrome DevTools

Với nút và panel có CSS transition, kiểm trigger, easing, thời lượng, thuộc tính thực sự đổi và lượt mở/đóng bị ngắt giữa chừng. Đối chiếu theo quy trình [CSS transition cho UX](../../skills/frontend-reconstruction-specialist/references/css-transitions.md).

Khi cần bóc mã hoặc xem chi tiết motion, dùng [quy trình frontend đầy đủ](FRONTEND-EXTRACTION.md). `frameReviewPlan` và `frontendExtractionPlan` từ MCP giúp agent chọn dãy ảnh, thao tác, DevTools và bằng chứng cần kiểm trên bản local.

- Khi cần xem nguồn của component, dùng Chrome DevTools MCP đã cấu hình; nếu không có, mở trang người dùng chọn trong Playwright với `--devtools` và `--watch`. Đối chiếu font render, CSS đã tính và vị trí quy tắc trong stylesheet với ảnh đúng viewport. Dùng đường dẫn script đã tải để tìm phần cần đọc trong Sources. [Lệnh và phạm vi](../../mcp-server/README.md#soi-component-bằng-chrome-devtools)
- Kiểm riêng cách chữ, bố cục và hiệu ứng đổi khi thao tác. Nếu trang gửi bundle đã biên dịch, ghi nguồn là bundle công khai và tách những gì mã hoặc phép đo xác nhận khỏi phần suy luận. Xác minh giấy phép của thư viện và thiết kế trang riêng trước khi dùng lại.

## Cập nhật Rebuild Lens theo từng lượt

1. Đưa cách ghi trạng thái vào brief Capture Pack và kế hoạch MCP. Đây là phần đầu của [task Component Rebuild Handoff](tasks/COMPONENT-REBUILD-HANDOFF.md).
2. Dùng CaptureGroup hiện có cho một component thử nghiệm ở nhiều viewport và trạng thái. Đánh giá việc tìm ô còn thiếu, tìm đúng ảnh và xác nhận điều kiện ghép. Dùng kết quả đó để quyết định cần bổ sung gì cho ma trận. [CaptureGroup và ma trận](../sdd/13-responsive-and-states.md)
3. Khi đã có một mẫu lặp lại, thử bản ghi hành động và kết quả do người dùng thực hiện. Gắn bằng chứng với viewport và capture tương ứng. Dùng một fixture có menu con để kiểm độ phủ và đo lại thời gian bàn giao trước khi mở rộng sang các component khác. [QA của Rebuild Lens](../sdd/12-qa-and-local-delivery.md)
