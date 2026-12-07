# Skills IT — bản thử nghiệm 0.1.0

Extension Chrome/Edge giúp lấy một vùng giao diện đang hiển thị thành **ảnh tham chiếu + HTML tĩnh + dữ liệu đo + brief cho AI dựng lại**.

Đây là bản thử nghiệm để cài thủ công. Luồng chụp và xuất ZIP qua toolbar đã được kiểm trên Chrome và Edge. [Phạm vi và kết quả kiểm thử](docs/workflow/tasks/PICKER-RECOVERY.md).

Tài liệu phát triển: [bộ SDD chi tiết đủ 18 chương và roadmap (bổ sung phân tích video, motion và 3D)](docs/sdd/README.md), bắt đầu từ [SDD 01 — Định nghĩa sản phẩm và tiêu chí thành công](docs/sdd/01-product-and-success-criteria.md). Các tài liệu là bản thảo yêu cầu đích; không xác nhận chức năng mới đã được triển khai hoặc nghiệm thu.

## 1. Cài thử

1. Giải nén toàn bộ gói ZIP vào một thư mục cố định.
2. Trong Chrome, mở `chrome://extensions`. Trong Edge, mở `edge://extensions`.
3. Bật **Developer mode / Chế độ dành cho nhà phát triển**.
4. Chọn **Load unpacked / Tải tiện ích đã giải nén**.
5. Chọn thư mục **`extension`**, nơi chứa `manifest.json`. Không chọn thư mục cha và không chọn trực tiếp ZIP.
6. Ghim Skills IT trên thanh tiện ích để dễ sử dụng.

Bản này chạy trực tiếp từ thư mục đã giải nén. Manifest yêu cầu Chrome 116 trở lên.

## 2. Chụp một section

1. Mở trang nguồn và chờ ảnh/font hiển thị ổn định.
2. Đưa section cần lấy vào vùng đang nhìn thấy. Bắt đầu với một card, hero hoặc bảng giá nhỏ.
3. Mở Skills IT, chọn **Chọn một thành phần**. Rê chuột hoặc dùng **Tab** để chọn một phần tử. Nhấn **↑** tới khi khung bao cả vùng cần chụp, **↓** để quay về phần tử con. Nhấn **Enter** hoặc click trong khung để chụp, **Esc** để hủy.
   Picker báo trước nếu ảnh chỉ lấy được phần đang thấy. Nếu vượt giới hạn phần tử hoặc dữ liệu, dùng **↓** hoặc trỏ vào vùng nhỏ hơn để chụp lại trong cùng phiên.
4. Extension sẽ mở màn hình kết quả: **ảnh tham chiếu**, **bản dựng HTML**, **dữ liệu**.
   Capture v2 tự nhúng ảnh/font cùng nguồn và blob trong ngân sách. Với file HTML local, ảnh đã tải được nhúng khi extension có quyền truy cập file. Tab **Dữ liệu** hiển thị phiên bản capture, điều kiện trình duyệt và trạng thái lúc chụp. Nhúng thêm tài nguyên sẽ mở một bản dẫn xuất. Nhãn **Thu phóng …% · vừa khung** cho biết tỷ lệ hiển thị preview. [Capture v2 và bằng chứng kiểm thử](docs/workflow/tasks/M1-CAPTURE-V2.md).
5. Kiểm tra ảnh tham chiếu và các cảnh báo. Một vùng dài hơn viewport chỉ có ảnh của phần đang nhìn thấy.
6. Bấm **Nhúng ảnh & font** nếu muốn tải đúng tài nguyên gốc. Xem danh sách tên miền trước khi cấp quyền. Tài nguyên được lấy từ các tên miền đó; không có máy chủ của Skills IT.
7. Sau lần nhúng đầu, stylesheet có thể cho biết font nằm ở một tên miền khác. Nếu còn font thiếu quyền, bấm nhúng lần nữa và xem tên miền mới.
8. Bấm **Tải gói ZIP** và đưa gói đã kiểm tra cho công cụ coding AI bạn dùng. Nếu thiếu ảnh vùng chọn, Studio hiện **Xuất dữ liệu chẩn đoán**.

Chế độ chụp trang đo DOM của `body`; ảnh vẫn chỉ ghi phần nhìn thấy. Bản này chưa cuộn và ghép ảnh toàn trang. Trang lớn hơn 1.000 phần tử hiển thị sẽ yêu cầu chọn section nhỏ hơn.

## 3. Trong gói chụp có gì?

| Tệp | Mục đích |
|---|---|
| `reference.png` | Ảnh thật của phần vùng chọn đang nhìn thấy; làm mốc so sánh |
| `replay.html` | Bản HTML tĩnh, CSS đã đo, tài nguyên đã nhúng nếu tải thành công; mở bằng trình duyệt |
| `capture.json` | `record` chứa cây phần tử, tọa độ, computed styles, pseudo-elements, ngữ cảnh phần tử cha và viewport. `contentHash` xác minh projection. |
| `assets.json` | Tài nguyên đã phát hiện, trạng thái và `exportPath` của từng tệp đã xác minh |
| `assets/<sha256>.<ext>` | Byte gốc của ảnh hoặc font đã xác minh định dạng. Các mục có cùng byte dùng chung tệp. |
| `rebuild.md` | Brief yêu cầu AI tái tạo theo dữ liệu và đối chiếu hình ảnh |
| `README.txt` | Cách đọc gói và các giới hạn quan trọng |

Gói chẩn đoán ghi `NO REFERENCE` khi vùng thiếu crop. MHTML toàn trang có thao tác lưu và tải tệp riêng trong Studio.

Khi vùng chụp có video hoặc gói quan sát có bằng chứng metadata video, `rebuild.md` kèm hướng dẫn chọn nguồn, tạo clip, ghép nền và kiểm phát lặp. [Quy trình video nền và ví dụ Afterlight](docs/workflow/COMPONENT-REBUILD.md#video-nền-và-kính-liquid-glass)

### So sánh hai bản chụp tĩnh

Chụp vùng gốc và cùng vùng trên bản dựng chạy ở localhost. Trong Studio, mở **So sánh**, chọn hai bản chụp và xác nhận chúng cùng vùng và trạng thái. Lưu cặp, sau đó chọn **Tính sai khác**. Studio hiển thị hai ảnh cạnh nhau, ảnh chồng 50/50 hoặc ảnh sai khác. Các cặp thiếu điều kiện hiển thị lý do và dùng để tham khảo. Có thể mở lại cặp từ **Cặp đã lưu**.

Trong **Ghi chú sửa giao diện**, chọn **Khoanh vùng** sau khi tính sai khác hoặc nhập tọa độ. Ghi quan sát và kết quả mong muốn, thêm mục vào báo cáo rồi **Lưu báo cáo**. **Xuất gói sửa** tải ZIP của phiên bản đang mở. Cặp chỉ tham khảo có thể lưu ghi chú và xuất hai ảnh nguồn. Chọn **Phiên bản** để mở lại báo cáo cũ.

Sau khi sửa, chụp lại bản dựng trên localhost. Từ cặp trước, chọn **Tạo cặp mới** để giữ lựa chọn ảnh gốc rồi ghép với ảnh bản dựng mới. Dùng **Sao chép sai khác từ vòng trước** để lấy ghi chú cần kiểm lại. Các mục sao chép trở về **Cần sửa** và cần được khoanh lại nếu muốn ghi tọa độ mới.

Xem toàn bộ vùng so sánh và hoàn tất sáu mục trong **Checklist giao diện**. Ghi lý do cho mục không áp dụng và xử lý các sai khác còn mở. Chọn **Lưu báo cáo**, sau đó đánh dấu các xác nhận trong **Duyệt bản dựng** và bấm **Xác nhận duyệt bản dựng**. Studio lưu quyết định cho đúng phiên bản báo cáo và cặp ảnh. Chỉnh sửa báo cáo sau đó sẽ tạo phiên bản mới cần duyệt lại.

### Lưu bộ tham chiếu theo khung nhìn và trạng thái

Mở một ảnh trong Studio và chọn **Tạo bộ tham chiếu**, hoặc vào danh sách **Bộ tham chiếu** từ thanh điều hướng. Thêm mục, chọn ảnh nguồn, đặt nhãn và trạng thái rồi ghi cách chuẩn bị nếu cần. Studio đọc kích thước khung nhìn từ ảnh đã chụp và hiển thị tình trạng ảnh để bạn kiểm tra trước khi xác nhận cùng vùng giao diện.

Gắn ảnh cho mọi **Mục bắt buộc** rồi chọn **Lưu bộ tham chiếu**. Ma trận cho xem từng ảnh và phạm vi của phiên bản đã lưu. Đổi ảnh, trạng thái hoặc mục bắt buộc qua **Chỉnh sửa** để tạo phiên bản mới. Dùng danh sách **Phiên bản** để đọc lại các bản cũ.

Chọn **Ghép bản dựng** ở mục cần kiểm. Studio giữ ảnh gốc của mục và phiên bản đang mở. Sau khi lưu cặp và duyệt qua checklist, trở về ma trận rồi chọn **Báo cáo hiện hành**. Studio lưu lựa chọn theo mục và phiên bản trên trình duyệt này. Ma trận chỉ hiện kết luận đã duyệt khi mỗi mục bắt buộc có báo cáo đã duyệt được chọn và cặp ảnh vẫn đủ điều kiện.

Mở **Xuất ZIP bộ tham chiếu** ở phiên bản muốn bàn giao. Studio chọn sẵn toàn bộ mục. Bỏ chọn mục ngoài phạm vi rồi xem số mục bắt buộc bị bỏ trước khi tải. Đọc `group.json` để biết phạm vi và đường dẫn từng snapshot, sau đó dùng `rebuild.md` để tái dựng và kiểm từng khung nhìn, trạng thái.

### Phân tích và đối chiếu chuyển động

Mở Skills IT trên tab nguồn, chọn **Quét trang** rồi mở Studio để xem dữ liệu layout, media, chuyển động và giới hạn đo. Có thể bật tự động phân tích theo từng origin. Dùng **Lưu phân tích** để giữ bản ghi và chọn phần tử cần quan sát.

Từ phân tích đã lưu, bắt đầu phiên, thao tác trên trang và đánh dấu các thời điểm cần xem lại. Muốn có ảnh mốc, mở popup trên tab nguồn đang hiển thị và dùng **Đánh dấu kèm ảnh**. Kết thúc rồi lưu phiên để xuất ZIP từ Studio.

Sau khi chạy ứng viên trên localhost và ghi phiên tương ứng, chọn **Đối chiếu với phiên khác** trong Studio. Khi pha và điều kiện đo khớp, Studio hiển thị ảnh mốc cạnh nhau và bản đồ sai khác pixel. Xác nhận kết quả trong phạm vi các mốc đã xem.

## 4. Dựng lại để giống nhất

Ca chạy mẫu trong project là [animejs.com trên localhost](http://127.0.0.1:4190/). [Hướng dẫn chạy](animejs-site-local/README.md) và [quy trình đã ghi vào skill](skills/frontend-reconstruction-specialist/references/local-frontend-rebuild.md) mô tả cách thu mã frontend và kiểm các tương tác.

**Lần đầu hãy khớp một section tại đúng một kích thước màn hình.** Đừng bắt AI tự đoán toàn bộ website từ một screenshot.

Đưa cho AI `reference.png`, `capture.json`, `assets.json`, `replay.html` và `rebuild.md`. Nếu công cụ không đọc được ZIP, giải nén trước rồi đưa cả thư mục vào workspace của nó. Có thể thêm yêu cầu:

> Hãy dựng lại vùng này theo ảnh tham chiếu và số đo trong capture.json. Dùng đúng ảnh/font đã thu được. Kiểm tra những tài nguyên còn thiếu trước. Tạo bản chạy được, chụp lại ở cùng viewport và đối chiếu overlay/diff. Sửa lần lượt khung bố cục, font, vị trí/xén ảnh, khoảng cách, màu và hiệu ứng. Ghi rõ phần nào được đo và phần nào bạn suy luận. Khi trạng thái đã khớp, mới tổ chức lại thành component dễ sửa.

Thứ tự sửa nên là:

1. Khung ngoài: chiều rộng, chiều cao, bố cục cột, padding và gap.
2. Typography: đúng font, weight, size, line-height, letter-spacing và cách xuống dòng.
3. Ảnh: đúng nguồn, tỷ lệ, `object-fit`, `object-position` hoặc nền.
4. Chi tiết: border, radius, shadow, gradient, icon và pseudo-elements.
5. Chụp lại và so ảnh trong cùng điều kiện. Ảnh bitmap có thể khác kích thước CSS vì DPR/zoom; dùng thông số screenshot trong JSON để căn đúng.
6. Khi một kích thước đã khớp, chụp thêm bản nhỏ/trung bình/lớn để dựng responsive. Ví dụ 390, 768 và 1440 CSS px là các kích thước thử, không phải breakpoint đã xác định của trang gốc.
7. Chụp riêng menu mở, tab đang chọn, modal hoặc hover quan trọng. Một ảnh không cho biết hết hành vi.

`font-family` đo được là danh sách font trong CSS; nó không tự chứng minh font nào thực sự đã được dùng cho mọi ký tự. Tài nguyên tải thất bại, font fallback và khác biệt hệ điều hành đều cần kiểm tra bằng hình ảnh.

## 5. Những giới hạn cần hiểu

- Không lấy lại được mã React/Vue gốc, tên component ban đầu, backend, database, API riêng hay thuật toán từ giao diện.
- HTML tĩnh là bản tái hiện gần đúng tại thời điểm chụp, chưa phải bản clone responsive hoặc sản phẩm hoàn chỉnh.
- Đo resolved computed styles làm mất nhiều ý nghĩa của CSS gốc: breakpoint, selector, biến thiết kế và mối quan hệ phần trăm có thể cần suy luận lại.
- Pseudo-elements trước/sau/marker được ghi khi truy xuất được. Một số chi tiết trình duyệt nội bộ không đọc được theo cùng cách.
- Phần tử cha có transform, opacity, clipping, background hoặc layout đặc biệt có thể làm replay tách vùng khác ảnh. Bản thử ghi lại ngữ cảnh và cảnh báo, chưa dựng lại đầy đủ ancestor chain.
- Shadow DOM được phát hiện ở nơi API cho phép, chưa được flatten để dựng lại. Iframe/object/embed không được chạy trong replay.
- Canvas có thể giữ dạng ảnh nếu trình duyệt cho đọc; canvas bị taint, WebGL, video, animation và vùng nhúng cần xem screenshot gốc. Không phục hồi scene graph hay logic tương tác.
- Fixed/sticky và vùng cuộn bên trong có thể lệch. Vị trí cuộn được ghi nhưng replay không chạy script để phục hồi mọi scroll container.
- Ảnh/font yêu cầu đăng nhập, cookie, URL ký hoặc redirect có thể không nhúng được. Bản thử không gửi cookie/credential trong yêu cầu tải asset và không đi theo redirect.
- CSS `@import` sâu chưa được tải tự động. Các stylesheet được phép đọc có thể tham chiếu thêm font cần quyền ở lần tiếp theo.
- Chưa có công cụ so ảnh tự động trong UI, điểm giống có cơ sở, vòng tự sửa bằng AI, hoặc xuất component React/Tailwind sạch.

Không có phần trăm độ giống được kiểm chứng cho bản này. Xem bản dựng và ảnh thật cạnh nhau trước khi sử dụng kết quả.

## 6. Dữ liệu và quyền truy cập

- Ban đầu chỉ dùng `activeTab`, `scripting`, `storage`; quyền tải từ tên miền được hỏi khi bạn chọn nhúng tài nguyên.
- Extension lưu cục bộ tối đa 5 bản chụp gần nhất. Không tự gửi capture cho dịch vụ AI hay máy chủ riêng.
- Không chủ động đọc cookie, localStorage hoặc trạng thái đăng nhập. Giá trị input/textarea/select, hidden input, form action và event handler bị bỏ khỏi replay. Một số URL trông như chứa token/chữ ký bị chặn.
- **Nội dung trang và screenshot vẫn có thể chứa thông tin riêng đang hiển thị.** Bộ lọc không phải công cụ khử toàn bộ dữ liệu nhạy cảm. Hãy xem lại trước khi chia sẻ.
- Sau khi crop, bản chụp mới chỉ lưu ảnh vùng được chọn. Ảnh toàn viewport không được lưu hay xuất.
- HTML replay chặn script và yêu cầu mạng, được xem trong iframe sandbox không có quyền thực thi. Các thao tác của website gốc không được khôi phục.
- **MHTML lưu TOÀN trang**, gồm dữ liệu ngoài vùng chọn và có thể ở thời điểm muộn hơn. Chỉ bấm nếu bạn muốn lưu cả trang. Nó không đi qua bộ lọc HTML replay và không phải code template an toàn để đưa lên website.
- Gỡ extension để xóa dữ liệu cục bộ của nó. Các ZIP đã tải về vẫn do bạn quản lý riêng.
- Khi đưa giao diện/tài nguyên vào sản phẩm công khai, chỉ dùng những tài nguyên bạn có quyền sử dụng.

## 7. Giới hạn dung lượng của bản thử

- Tối đa 1.000 phần tử hiển thị cho một lần chụp; không âm thầm cắt bớt.
- Tối đa 6 MiB cho mỗi asset ngoài; ngân sách tải tổng 32 MiB, tối đa 16 stylesheet.
- Dữ liệu đo trước screenshot giới hạn 32 MiB; toàn bản ghi sau nhúng/screenshot/MHTML giới hạn 40 MiB để tránh lỗi truyền dữ liệu quá lớn. Vì data URL có phần dư và bị lặp trong một số cấu trúc, có thể chạm giới hạn này trước ngân sách asset.
- MHTML riêng tối đa 40 MiB nhưng vẫn chịu giới hạn toàn bản ghi. Với trang lớn, lưu riêng bằng chức năng Save Page của trình duyệt hoặc chụp section nhỏ hơn.

## 8. Cấu trúc mã nguồn

`extension/capture.js` đo và tạo HTML; `background.js` chụp screenshot/crop, tải asset và lưu MHTML; `db.js` giữ capture cục bộ; `studio.*` là màn hình kết quả; `exporter.js` tạo gói dựng lại; `zip.js` tạo ZIP không cần thư viện ngoài.

`mcp-server/` đọc các gói Skills IT và cung cấp công cụ đo bằng Playwright. `skills/` giữ các quy trình dùng lại. `animejs-site-local/` chứa trang Anime.js local cùng tài nguyên nguồn.

## 9. Nếu muốn phát triển thành sản phẩm thu phí

Nên tiếp tục theo thứ tự: xác nhận extension hoạt động trên một bộ trang thật có quyền thử; làm tốt capture một section; so ảnh tự động; hỗ trợ nhiều viewport/trạng thái; tổ chức lại thành component; sau đó mới triển khai tài khoản, hạn mức và thanh toán.

Giá trị nên bán là **tiết kiệm thời gian sửa bản dựng để giống reference và cho thấy chỗ còn sai**. Chỉ xuất một đoạn prompt sẽ khó thể hiện lợi ích đó.

## Workflow phát triển

Đọc [workflow WF-01](docs/workflow/README.md) và [task board](docs/workflow/TASKS.md) trước khi tiếp tục triển khai. WF-01 là workflow duy nhất; [role chain](docs/workflow/ROLE-CHAIN.md) mô tả handoff và [routing matrix](docs/workflow/ROUTING-MATRIX.md) chọn role theo scope. Yêu cầu dài cần coverage inventory; task nặng dùng [Deep Work protocol](docs/workflow/DEEP-WORK-PROTOCOL.md). User duyệt quyết định ảnh hưởng lớn, hướng visual khi cần và release, không phải từng bước kỹ thuật. Nếu lỗi, ghi bug và quay đúng bước sở hữu nguyên nhân; kết quả thực tế được giữ trong [execution log](docs/workflow/EXECUTION_LOG.md).

## Tài liệu nền tảng

- https://developer.mozilla.org/en-US/docs/Web/API/Window/getComputedStyle
- https://developer.mozilla.org/en-US/docs/Web/API/HTMLImageElement/currentSrc
- https://developer.mozilla.org/en-US/docs/Web/API/Document/fonts
- https://developer.chrome.com/docs/extensions/develop/concepts/activeTab
- https://developer.chrome.com/docs/extensions/develop/concepts/network-requests
- https://developer.chrome.com/docs/extensions/reference/api/pageCapture
- https://playwright.dev/docs/test-snapshots
