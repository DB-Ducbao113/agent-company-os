# Skills IT MCP trên Windows

Skills IT chụp trong Chrome. MCP local cung cấp ảnh, brief và dữ liệu đối chiếu cho coding AI. Bạn có thể nạp ZIP đã xuất hoặc bấm **Gửi sang AI** trong Side Panel để lưu thẳng vào kho local.

## Cài và nạp gói Capture

Cần Chrome, Codex CLI và `uv`. Bộ cài cầu nối dùng .NET Framework x64 trên Windows. Mở PowerShell tại thư mục chứa `extension/` và `mcp-server/`.

```powershell
$mcpRoot = (Resolve-Path -LiteralPath .\mcp-server).Path
$inbox = Join-Path $env:LOCALAPPDATA 'RebuildLens\inbox'
New-Item -ItemType Directory -Path $inbox -Force | Out-Null
uv sync --locked --directory $mcpRoot
codex mcp add rebuild_lens -- uv run --locked --directory $mcpRoot python server.py --inbox $inbox
codex mcp get rebuild_lens
```

Xuất Capture Pack từ Studio vào thư mục đã cấu hình bằng `--inbox`. Mở phiên Codex mới và yêu cầu Skills IT nạp tên ZIP đó rồi đọc ảnh cùng brief.

MCP đọc Capture v2 và Capture v1 đã xuất qua Studio hiện tại. Với ZIP v1 rất cũ thiếu metadata xác minh, mở lại bản chụp trong Studio và xuất ZIP mới.

## Tùy chọn: Chrome DevTools MCP chính thức

Skills IT MCP vẫn đọc capture, gói Studio và kế hoạch review. Để agent điều khiển Chrome live, có thể đăng ký thêm [Chrome DevTools MCP](https://github.com/ChromeDevTools/chrome-devtools-mcp) riêng; upstream source là [`for_agents/`](https://chromium.googlesource.com/devtools/devtools-frontend/+/main/for_agents). Ví dụ dưới đây pin package `1.15.0` đã kiểm tra và dùng profile tạm, đồng thời tắt usage statistics cùng CrUX URL reporting:

```powershell
codex mcp add chrome-devtools -- npx -y chrome-devtools-mcp@1.15.0 --isolated --no-usage-statistics --no-performance-crux
codex mcp get chrome-devtools
codex mcp remove chrome-devtools
```

Chỉ chạy khi bạn muốn thêm server vào cấu hình Codex. Cần Node.js LTS được package hỗ trợ và Chrome Stable. MCP client nhận được nội dung browser và server có thể thay đổi trang; không nối vào profile thường/đã đăng nhập, không đưa dữ liệu nhạy cảm vào phiên. `--isolated` tạo profile tạm riêng nhưng không phải sandbox hệ điều hành. Xem [quy tắc sử dụng và fallback](../skills/frontend-reconstruction-specialist/references/chrome-devtools-mcp.md); nếu không cấu hình server, quy trình Playwright hiện có vẫn dùng được.

## Bật nút Gửi sang AI

1. Cài unpacked extension từ thư mục `extension/` theo [hướng dẫn cài Chrome](../INSTALL_LOCAL.md). Lấy ID của Skills IT ở `chrome://extensions`.
2. Thay `<extension-id>` bằng ID Chrome rồi chạy lệnh dưới đây trong PowerShell.

   ```powershell
   & (Join-Path $mcpRoot 'windows\install-bridge.ps1') -ExtensionId '<extension-id>'
   ```

3. Mở Side Panel, chụp vùng rồi bấm **Gửi sang AI**. Nếu Chrome hỏi quyền, chấp thuận để gửi. Trong Codex, yêu cầu *“Liệt kê các capture của Skills IT và mở ảnh cùng brief của bản vừa gửi.”*

Cầu nối đăng ký cho ID extension đang cài và dùng chung kho `%LOCALAPPDATA%\RebuildLens\mcp` với server. Nếu bạn dùng thư mục khác, đặt cùng giá trị `-Store` cho installer và `--store` cho server. Nút gửi lưu bản chụp vào kho. Codex lấy bản chụp khi gọi MCP trong phiên làm việc.

## Đưa báo cáo Studio cho AI

Ghép bản gốc và bản dựng trong Studio. Sau khi xem cặp và lưu báo cáo, dùng **Xuất gói sửa** và đưa ZIP vào `--inbox`. Với gói mẫu, yêu cầu *“Đọc `repair.zip` qua Skills IT. Cho tôi số pixel sai khác, ảnh diff và các mục checklist còn chờ.”*

| Tool | Đầu vào và kết quả |
|---|---|
| `import_capture` | Tên ZIP trong inbox → ID, viewport và tình trạng ảnh |
| `list_captures` | Số bản muốn lấy → danh sách mới nhất trong kho |
| `get_capture_brief` | ID → brief theo đoạn, `visualEvidence` cho viewport, DPR, zoom, crop và readiness; offset 0 có `appearance` nếu Capture Pack cung cấp |
| `get_capture_image` | ID → PNG gốc đã đối chiếu SHA-256 |
| `get_browser_review_plan` | ID → thông số chụp, `componentStatePlan`, `frameReviewPlan` và `frontendExtractionPlan` để dùng với Playwright hoặc công cụ trình duyệt |
| `read_comparison` | Tên Repair Pack → ID cặp, số liệu, lý do và checklist |
| `get_comparison_image` | Tên Repair Pack và loại ảnh → PNG nguồn, diff hoặc overlay nếu có |
| `read_observation` | Tên Observation Pack và session nếu có nhiều phiên → lớp hiển thị, mốc, media time và quan hệ cuộn–video quan sát được |
| `get_observation_checkpoint_image` | Tên gói, session ID và checkpoint ID → PNG có SHA-256 khớp mốc |

MCP dùng kết quả phân loại và số liệu mà Studio đã ghi trong gói sửa. Với cặp chỉ xem tham khảo, tool trả lý do và hai ảnh nguồn. Phê duyệt vẫn được ghi trong Studio.

## Kiểm component tương tác

Agent dùng `componentStatePlan.visualChecks` để đọc chữ, bố cục và hiệu ứng của component trong tham chiếu. Với menu, tab, drawer hoặc carousel, chọn các trạng thái phù hợp và thử thao tác trên trang người dùng chỉ định. Ghi cách vào trạng thái, điều khiển đang hoạt động hoặc có focus, kết quả, viewport, DPR, zoom và ảnh khi có. Dùng cùng điều kiện để kiểm bản dựng. Helper wheel bên dưới dành cho cuộn trang. Các thao tác component dùng Playwright hoặc công cụ trình duyệt trực tiếp. [Quy trình component](../docs/workflow/COMPONENT-REBUILD.md)

Với chữ, ghi theo vai trò và phân biệt CSS đã khai báo, face đã tải và face thực sự render nếu có bằng chứng DevTools. Đối chiếu font thay thế qua ngắt dòng và độ phủ ký tự. [Ví dụ đo Teak và LocalCan](../docs/workflow/COMPONENT-TYPOGRAPHY-REFERENCES.md)

## Phân tích chuyển động

Ví dụ yêu cầu agent **“Dùng Skills IT mở capture Careers mới nhất. Mở trang nguồn bằng Playwright, cuộn qua từng phần theo hai chiều và cho tôi xem ảnh cùng số đo ở những mốc có hiệu ứng.”** Agent gọi `get_browser_review_plan`, dùng URL đã được người dùng chỉ định, tái tạo viewport/DPR và xác nhận trạng thái cookie hoặc menu. MCP cung cấp kế hoạch, Playwright thực hiện thao tác. Agent dùng ảnh cùng tọa độ cuộn thực tế ở các mốc trùng nhau để mô tả hiệu ứng.

Nếu thiếu Playwright, agent kiểm tra công cụ trình duyệt tương đương trước. Khi cần bật hoặc cài Playwright, agent nêu rõ hành động và phạm vi rồi xin phép một lần. Quyền đã cấp cho đúng hành động được dùng lại. Trong lúc chờ hoặc nếu người dùng từ chối, agent đọc capture và Observation Pack hiện có, đồng thời ghi chuyển động trực tiếp là chưa xác minh.

Với Python có Playwright và Chrome đã cài, helper trong thư mục MCP dùng wheel thật và lưu JSON cùng PNG. Cờ `--sections` chọn tiêu đề hoặc phần tử mốc, `--watch` nhận nhiều selector để theo dõi các lớp riêng, và `--reduced-motion reduce` chạy thêm ca giảm chuyển động. Đọc `actualScrollY` và `reached` trước khi so hai chiều. `samples` ghi số đo trong lúc cuộn và sau khoảng dừng. Dùng browser agent đang mở khi cần tương tác thêm, đặt tab zoom hoặc giữ trạng thái đăng nhập.

Khi cần xem khung trung gian, dùng `--frames COUNT --scroll-range START END` theo `frameReviewPlan`. Helper lưu hai ảnh lúc đứng yên, rồi quét cùng vị trí theo hai chiều. Mở ảnh trong `frames/` theo thứ tự `frameReview.frames`, đọc `aligned` và so ở cùng tọa độ thật. Thu hẹp khoảng nếu thấy chuyển pha giữa hai ảnh. Với quán tính, drag, hover hoặc animation tự chạy, ghi thêm clip bằng Playwright ở tốc độ thật. [Quy trình và lệnh](../docs/workflow/FRONTEND-EXTRACTION.md)

```powershell
python browser_review_playwright.py 'http://127.0.0.1:4173/careers' --out './careers-scroll-review' --width 1440 --height 900 --dpr 1 --watch '.alert-tab'
```

Với phân tích hình tĩnh, trường `visualEvidence` ghi điều kiện của một capture. Cặp đủ điều kiện tính điểm cần Studio preflight. `appearance: null` cho biết Capture Pack cũ chưa có phần tổng hợp lớp hiển thị. Có thể xuất lại capture trong Extension mới để lấy projection khi dữ liệu gốc còn đủ.

Trong Studio, chọn video làm target khi phân tích hero tua theo cuộn. Bắt đầu phiên quan sát, đặt **mốc** sau khi video ổn định tại mỗi vị trí. Ghi lại cùng các vị trí lúc cuộn ngược. Xuất **gói quan sát ZIP** vào inbox rồi yêu cầu Codex dùng `read_observation` để đọc lớp video, lớp DOM, tọa độ cuộn và media time. Dùng ảnh PNG tại các mốc có ảnh để đối chiếu hình hiển thị.

Với vùng DOM, chọn vùng cần đo trong Studio và đặt ít nhất ba vị trí trùng nhau theo hai chiều. Đợi khoảng nửa giây ở mỗi vị trí trước khi đặt mốc. Kết quả `scrollGeometry` chứa CSS position, rect hai chiều và tỷ lệ `viewportYPerScrollCssPx`. Tỷ lệ 0 nghĩa là lớp đứng yên trong khung nhìn. Tỷ lệ −1 nghĩa là lớp dịch lên 1 CSS px khi trang cuộn xuống 1 CSS px. Với tỷ lệ thay đổi, xem các rect tại từng mốc. Nếu phiên có nhiều target, MCP phân tích từng track trên cùng tập mốc. Studio hiện chọn một target cho mỗi phiên.

MCP báo thiếu bằng chứng khi dữ liệu không đủ hoặc lớp còn thay đổi trong lúc vị trí cuộn giữ nguyên. Các phép đo mô tả hành vi trong khoảng đã quan sát. Công thức chính xác, renderer và thư viện chỉ được nêu khi có bằng chứng riêng.

Phân loại `scrollVideo` dựa trên mốc đã đo và ghi mức tương quan. Mốc chữ vẫn có tọa độ và media time khi player cung cấp dữ liệu. Viewer giữ giới hạn ảnh của phiên quan sát. Dữ kiện từ phiên đang đo có thể giúp chọn cơ chế cho bản dựng. Thư viện điều khiển và renderer cần bằng chứng riêng.

Với video nền dùng các bước quan sát trong [quy trình component](../docs/workflow/COMPONENT-REBUILD.md#video-nền-và-kính-liquid-glass).

## Nhận diện cảnh toàn màn hình khi cuộn

`get_browser_review_plan` trả `sceneMotionReviewPlan` cho trường hợp có canvas, model viewer hoặc cảnh CSS 3D. Dùng hai ảnh để yên, các vị trí cuộn trùng nhau ở hai chiều và ảnh kéo khi scroll giữ nguyên để phân biệt đổi hướng cả cụm với tách chi tiết. Ghi vị trí, lớp tiêu đề và điều khiển cùng điều kiện viewport. Với giới hạn ba ảnh của một phiên Observation Pack, ưu tiên trạng thái đầu, đã đổi hướng khi còn lắp và đã tách. Dùng Playwright bổ sung ảnh ở vị trí cần đối chiếu.

Khi target quan sát có bằng chứng `HTMLCanvasElement.backingSize`, `read_observation` trả `sceneMotionReview`. Trạng thái `stationary-full-viewport` nghĩa là các cặp rect đã kiểm phủ viewport và lớp được quan sát đứng yên trong khoảng cuộn ghép. `other-observed-placement` dùng cho canvas có bố cục khác. `insufficient-evidence` giữ lại trường hợp chưa đủ mốc. Dùng `checkpointsWithImages` của target chính với `get_observation_checkpoint_image` để kiểm đổi hướng bên trong. Kết quả rect chưa xác minh góc xoay, camera hoặc renderer. [Quy trình và ca Threadworks](../docs/workflow/COMPONENT-REBUILD.md#mẫu-cảnh-toàn-màn-hình-đổi-hướng-khi-cuộn)

## Soi component bằng Chrome DevTools

Thêm `--devtools` vào lệnh Playwright khi cần xem nguồn trình duyệt nhận được. Chọn component bằng `--watch`. Mục `devtools` trong `report.json` ghi font đã render, thuộc tính CSS đã tính và các quy tắc khớp có đường dẫn và dòng nguồn khi Chrome cung cấp. Danh sách script và stylesheet cùng origin dùng để tìm file trong Sources. Cờ này mở Chrome DevTools Protocol cho tab mới của helper, giữ nguyên kích thước khung nhìn dùng để so ảnh. Vai trò của từng script và giấy phép dùng lại cần bằng chứng riêng.

`frontendExtractionPlan` hướng dẫn bóc tách lần lượt từ Capture Pack tới DOM, tương tác, nguồn Chrome tải và kiểm local. `frontendEvidence` trong report có Network, mức lỗi Console và khai báo source map. `--save-sources` lưu byte JS/CSS cùng origin kèm SHA-256. Khi thử Search, iframe hoặc các trạng thái do nút bấm, dùng Playwright trực tiếp và đánh dấu thao tác trong log. Helper mặc định chỉ tự điều hướng và cuộn.

```powershell
python .\mcp-server\browser_review_playwright.py https://animejs.com/ --out (Join-Path $env:TEMP 'animejs-devtools') --devtools --watch 'main h2'
```

## Bản animejs.com local

[Mở trang local](http://127.0.0.1:4190/) hoặc xem [cách chạy](../animejs-site-local/README.md). Có thể chụp vùng từ trang này rồi gửi gói bằng MCP theo các bước trên.

Để gỡ cấu hình Codex, dùng `codex mcp remove rebuild_lens`. Để ngắt cầu nối, xóa đăng ký `com.rebuildlens.capture` tại `HKCU\Software\Google\Chrome\NativeMessagingHosts` sau khi xác nhận nó trỏ tới manifest do installer tạo. Các ZIP trong inbox và kho capture được quản lý riêng.
