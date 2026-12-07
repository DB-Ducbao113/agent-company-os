# REBUILD-LENS-MCP — Bàn giao và đối chiếu bản chụp qua MCP local

Owner Codex · Phạm vi Windows + Chrome, một client MCP, một vùng Xưởng Mực.

## W0–W2

- Yêu cầu PROD-02…06 và TC-12 ở [SDD 01](../../sdd/01-product-and-success-criteria.md). Nguồn quyền và so sánh theo [SDD 03](../../sdd/03-architecture-and-permissions.md) và [SDD 10](../../sdd/10-pairing-and-comparison.md).
- Phụ thuộc đã PASS gồm Compact Side Panel và Static Pair. Capture Pack và Repair Pack là hợp đồng hiện hành. MCP chạy local bằng SDK Python v1 qua stdio. Client nghiệm thu là Codex. Dùng client SDK để xác minh từng lời gọi chính xác ở lớp protocol.
- Allowlist gồm `mcp-server/`, QA và bằng chứng MCP, tích hợp gửi bản chụp ở Studio, quyền cần thiết cho Native Messaging và các tài liệu cài/bàn giao. Tái sử dụng exporter và preflight của Studio. Dữ liệu MCP dùng thư mục trên máy đã cấu hình, truy xuất theo ID, không thực thi replay.
- Phase 0 READY. Phase sau chỉ mở khi điều kiện kỹ thuật của phase trước có bằng chứng. Duyệt hình ảnh được ghi theo đúng cặp khi người dùng thực sự duyệt.

| Phase | Bằng chứng cần có | Status / resumeStage |
|---|---|---|
| 0 | Kiểm Capture v2 đầy đủ, partial, diagnostic; kiểm hợp đồng SHA-256 ảnh và Repair Pack trên gói đã xuất | PASS / W8 |
| 1 | Stdio handshake, discovery và đọc capture/brief/PNG qua client; gói hỏng và thiếu ảnh có lỗi rõ | PASS / W8 |
| 2 | Dựng một vùng Xưởng Mực qua dữ liệu MCP; chạy localhost, chụp lại, ghép cặp thật và có bằng chứng đủ để người dùng duyệt | PASS kỹ thuật / W8 |
| 3 | Chrome thật chuyển đúng bản chụp tới host Windows; gửi lại không trùng và thiếu host vẫn tải ZIP | PASS / W8 |
| 4 | Đọc Repair Pack của Studio qua MCP, khớp ID cặp, metrics, ảnh sai khác; trả lý do với reference-only | PASS / W8 |

## Phase 0 — Hợp đồng đã đối chiếu

- [Bản đủ ảnh](../../../qa/artifacts/studio-compact-panel/panel-export.zip), [ảnh một phần](../../../qa/artifacts/reference-replay-fallback/archived/fixture-partial.zip) và [chẩn đoán](../../../qa/artifacts/reference-replay-fallback/archived/fixture-diagnostic.zip) đều là Capture v2. `capture.json` chỉ ra `screenshot.resourceId`, `partial`, `cropBitmapWidth` và `cropBitmapHeight` nếu có ảnh. Hai fixture partial và diagnostic dùng cùng ID để thử trường hợp xung đột nội dung.
- [Gói sửa Studio](../../../qa/artifacts/xuong-muc-review/mobile-rose/repair.zip) cung cấp `comparison.json`, `review.json`, hai ảnh nguồn và `diff.png` khi cặp đủ điều kiện. So sánh dùng kết quả đã xuất từ Studio. MCP giữ nguyên ID, lý do reference-only và trạng thái checklist.
- Phase 0 PASS / W8. Phase 1 READY / W3.

## Phase 1 — Stdio import và công cụ đọc

- Python SDK v1.30.0 được khóa trong `mcp-server/uv.lock`. Đọc ZIP qua tệp tạm có giới hạn, bật lại xác minh PNG trước khi trả ảnh và xuất bản bản chụp nguyên tử theo ID. Giữ ảnh partial và báo lỗi rõ khi bản chẩn đoán thiếu ảnh. Công cụ mở brief theo đoạn để giới hạn dữ liệu trả cho model.
- W6 sửa kiểu trả về của SDK. Lượt đầu trả nội dung dạng text vì annotation `dict` thiếu loại giá trị. Dùng `dict[str, Any]` và giữ ảnh ở output `image` riêng. Kiểm lại qua hai client.
- PASS 4 nhóm stdio của Python SDK. Codex app-server 0.172.0 đã gọi thật cả ba tool, giữ đúng ID, viewport, DPR và SHA-256 PNG. Kiểm dùng thread tạm và cấu hình lệnh riêng, không chạy model turn. [Protocol](../../../qa/artifacts/rebuild-lens-mcp/protocol.json) · [Codex](../../../qa/artifacts/rebuild-lens-mcp/codex.json)

## Phase 2 — Vùng chữ Xưởng Mực

- Chrome 158 chụp vùng `div` chứa tiêu đề và đoạn văn, viewport 1.102 × 780 CSS px, DPR 1,25. Codex lấy brief ba phần tử và PNG gốc qua MCP. Bản dựng dùng React, TypeScript và CSS từ dữ liệu đó. [MCP brief](../../../qa/artifacts/rebuild-lens-mcp/demo/mcp-brief.json) · [Ảnh MCP](../../../qa/artifacts/rebuild-lens-mcp/demo/mcp-reference.png)
- W6 xử lý race khi QA kích toolbar sớm và khi Chrome còn đang đổi viewport lúc mở panel. Một cặp thật đã bị Studio trả reference-only vì viewport khác. Giữ [ZIP gốc lệch viewport](../../../qa/artifacts/rebuild-lens-mcp/demo/viewport-mismatch-reference.zip) và [ZIP bản dựng](../../../qa/artifacts/rebuild-lens-mcp/demo/viewport-mismatch-candidate.zip). Harness chờ worker, trạng thái tab nguồn và chiều rộng viewport sau khi panel mở.
- W6 chuyển tải Repair Pack sang cùng CDP download path của kiểm Side Panel sau lỗi `ENOENT` khi Playwright tìm file tại thư mục khác. Kiểm lại trên cả hai bản chụp thật.
- PASS kỹ thuật ở 1.102 × 780 CSS px và DPR 1,25. Studio so vùng 712 × 165 pixel, sai khác 0/117.480. Ảnh được MCP trả về cùng SHA-256 với ảnh gốc trong cặp mới. Checklist `todo` cho tới khi người dùng duyệt. [Kết quả](../../../qa/artifacts/rebuild-lens-mcp/demo/comparison-result.json) · [Ảnh so sánh](../../../qa/artifacts/rebuild-lens-mcp/demo/comparison.png) · [Gói sửa](../../../qa/artifacts/rebuild-lens-mcp/demo/repair.zip)

## Phase 3 — Cầu nối Windows

- Nút **Gửi sang AI** xuất cùng Snapshot Pack đã kiểm, truyền qua Chrome Native Messaging. Chrome chỉ xin `nativeMessaging` khi người dùng bấm gửi. Host đăng ký theo ID extension được cài ở phạm vi tài khoản Windows. Từng đoạn truyền có giới hạn và chỉ xuất bản ZIP hoàn chỉnh sau kiểm tra capture và ảnh. Dùng cùng thư mục lưu của server stdio.
- Kiểm gói cài mới trong profile Chrome riêng. Dùng manifest native host đăng ký tạm, kiểm mất host và tải ZIP, quyền cấp thật, gửi bản nguồn, gửi lại, MCP liệt kê và mở PNG đúng. Kiểm bộ cài giữ quyền mặc định của Chrome extension.
- W6 tách native API sang tài liệu extension mở sau khi Chrome cấp quyền. Panel đã mở trước khi cấp quyền chưa có `connectNative`. Chrome 158 đã cấp quyền trong lần bấm gửi ở profile kiểm thử. Sửa tiếp installer Windows PowerShell 5.1 để tính đường dẫn Python trong thân script. [Lượt đầu](../../../qa/artifacts/rebuild-lens-mcp/native/first-attempt.json) · [Lỗi đường dẫn installer](../../../qa/artifacts/rebuild-lens-mcp/native/installer-path-attempt.json)
- PASS 5 ca trên Chrome 158 với host Windows thật. Kiểm gói gửi giống byte của ZIP tải, gửi lại chỉ có một bản, tệp tạm được dọn, Codex liệt kê theo ID và trả PNG đúng SHA-256. Xóa đăng ký QA sau khi chạy. [Báo cáo](../../../qa/artifacts/rebuild-lens-mcp/native/native-bridge.json) · [Ảnh Side Panel](../../../qa/artifacts/rebuild-lens-mcp/native/panel-sent.png)
- Host nhận gói thật 1.688.723 byte qua bốn đoạn. Kiểm thứ tự sai và ngắt giữa lúc truyền. Tệp chưa hoàn chỉnh được dọn. [Kiểm framing Python](../../../qa/artifacts/rebuild-lens-mcp/native/transport-chunks.json)

## Phase 4 — Báo cáo Studio qua MCP

- `read_comparison` trả ID cặp, ID từng capture, số liệu, lý do preflight và checklist theo Repair Pack. `get_comparison_image` trả PNG tương ứng. Cặp reference-only giữ lý do `readiness-not-stable`, có hai ảnh nguồn và thiếu ảnh diff theo hợp đồng. Kiểm âm từ chối review gắn sai cặp. Codex app-server đã gọi hai tool trên cặp Xưởng Mực và nhận đúng ảnh diff. [Protocol cuối](../../../qa/artifacts/rebuild-lens-mcp/protocol.json) · [Kết quả trong Codex](../../../qa/artifacts/rebuild-lens-mcp/codex-studio.json)
- W5/W7 kiểm syntax, hash tệp phát hành và ZIP cài. Hồi quy Chrome 158 qua 9 ca Side Panel ở 360 CSS px. Giải nén gói kết hợp vào thư mục tạm, cài dependency từ lockfile và gọi sáu tool qua stdio. Gói mẫu trả ảnh sai khác đúng byte và nhận đúng cặp. [Hồi quy](../../../qa/artifacts/rebuild-lens-mcp/regression/report.json) · [Kiểm ZIP](../../../qa/artifacts/rebuild-lens-mcp/release-check.json) · [Kiểm sau giải nén](../../../qa/artifacts/rebuild-lens-mcp/installed-bundle.json)

## W8–W9 — Bàn giao

- **PASS kỹ thuật Phase 0–4.** [Gói cài kết hợp](../../../qa/artifacts/rebuild-lens-mcp/rebuild-lens-mcp-0.1.0.zip) gồm Chrome extension, MCP server, cầu nối Windows, bản dựng Xưởng Mực và mẫu ZIP. [Hướng dẫn cài và demo](../../../mcp-server/README.md)
- Duyệt của người dùng cho cặp Xưởng Mực mới đang chờ. `resumeStage` W9 để ghi quyết định đúng cặp nếu người dùng duyệt. Kiểm MCP dùng cấu hình Codex tạm và không đăng ký cầu nối vào profile làm việc.

## W9 — Đăng ký MCP cho agent Codex

- Người dùng yêu cầu đưa công cụ trực tiếp vào agent. Phạm vi gồm mục `rebuild_lens` trong cấu hình account Codex đang dùng, inbox và kho local Rebuild Lens, chỉ dẫn sử dụng trong workspace, một lượt gọi tool với dữ liệu Xưởng Mực đã có và biên nhận. Tái sử dụng server stdio đã qua kiểm kỹ thuật.
- Điều kiện nhận là mục server được bật, Codex khởi tạo bằng cấu hình thường, agent truy xuất được bản chụp mẫu và kết quả Studio theo cùng ID. `resumeStage` W4 cho lượt kiểm đăng ký.
- W3–W7 đăng ký qua `codex mcp add` trong account đang dùng. Inbox và kho đặt tại `%LOCALAPPDATA%\RebuildLens`. Nạp sẵn bản Xưởng Mực. Hướng dẫn cho agent ở `AGENTS.md` tại gốc workspace chỉ rõ khi nào gọi MCP và cách dùng cùng `captureId`.
- PASS qua `qa/test_rebuild_lens_codex.py --registered` trên Codex app-server với cấu hình account thật. Gọi đủ sáu tool, đối chiếu đúng ID, byte ảnh nguồn, byte ảnh diff và số liệu Studio. Danh sách công cụ ở phiên đang mở vẫn theo cấu hình lúc phiên khởi tạo. Agent nạp server ở phiên mới. [Biên nhận đăng ký](../../../qa/artifacts/rebuild-lens-mcp/registered-agent.json)

## QA bổ sung trước khi dùng thử

- Chủ task Codex. Phạm vi gồm hợp đồng ZIP v1/v2 và Repair Pack, dữ liệu đồng thời/khởi động lại, Chrome gửi qua cầu nối Windows, cấu hình Codex đã đăng ký và kiểm gói mới. SDD 12 sở hữu phân lớp bằng chứng. Tool đọc từ thư mục tạm, native host đăng ký tạm cho profile test.
- Allowlist gồm test, bằng chứng và báo cáo QA, module MCP sở hữu lỗi tái hiện và gói bàn giao bị ảnh hưởng. Tiêu chí nhận là không trả nhầm capture, giữ đúng trạng thái nguồn, mọi ca âm có hành vi xác định, hồi quy Chrome/Codex/gói cài đạt. Mở W3 với `resumeStage` W4 cho kiểm tra.
- W4/W6 giữ lượt đầu 9 PASS, 4 FAIL từ client MCP stdio. Hai ca v1 cùng nguyên nhân vì exporter bọc record trong `legacy-capture`. Python JSON mặc định chấp nhận tên trường trùng. Tra cứu kho đang tin tên tệp khi metadata thuộc ID khác. Owner điều tra là module `snapshots.py` và các đường đọc tương ứng trong `server.py`. Quay về W3 và chạy lại cả suite. [Lượt đầu](../../../qa/artifacts/rebuild-lens-mcp/pretrial/stdio-before-fix.json)
- W4/W6 ca Chrome chuyển từ bản chụp vùng sang bản chụp trang đã xuất ZIP của bản trước. SHA-256 hai ZIP giống nhau. Studio đã mở khu xem trước khi đọc xong ID mới. Sửa trong `extension/studio.js`: chặn nút trong lúc đổi route và đối chiếu lại ID ngay lúc bấm ZIP/MCP. Thêm ca bấm trong cùng tick sau khi đổi hash. [Lượt lỗi](../../../qa/artifacts/rebuild-lens-mcp/pretrial/native/route-race-before-fix.json) · [ZIP xuất nhầm](../../../qa/artifacts/rebuild-lens-mcp/pretrial/native/stale-export-before-fix.zip)
- W7/W8 đạt 14/14 ca stdio bổ sung và 6 nhóm protocol cũ. Bốn tiến trình gửi 12 lần import đồng thời và chỉ xuất bản một tệp. Khởi động MCP mới giữ nguyên ID, PNG và thứ tự capture. Chromium xuất hai gói legacy v1 dùng làm fixture cho ca ảnh đầy đủ và chẩn đoán. ZIP v1 rất cũ thiếu metadata xác minh nhận hướng dẫn xuất lại. [Ca stdio](../../../qa/artifacts/rebuild-lens-mcp/pretrial/stdio.json)
- Chrome 158.0.8127.88 qua 7 ca Native Messaging và 9 ca Side Panel. Gói 2.851.648 byte đi qua cầu nối và giữ nguyên từng byte. Codex chọn đúng ID trong kho hai capture. Hai nút ZIP và MCP từ chối thao tác với bản trước khi route vừa đổi. Kiểm dọn Chrome profile và đăng ký host tạm đạt. [Native Messaging](../../../qa/artifacts/rebuild-lens-mcp/pretrial/native/native-bridge.json) · [Side Panel](../../../qa/artifacts/rebuild-lens-mcp/pretrial/side-panel/report.json)
- Hồi quy Chromium qua 5 nhóm Replay và 5 ca So sánh. Cấu hình Codex đang dùng gọi đủ 6 tool. Giải nén gói QA vào thư mục tạm, cài dependency từ lockfile, đọc PNG v1/v2 và diff. Đối chiếu byte runtime của hai lượt Chrome với gói QA và mã đang dùng. [Replay](../../../qa/artifacts/rebuild-lens-mcp/pretrial/replay/report.json) · [So sánh](../../../qa/artifacts/rebuild-lens-mcp/pretrial/paired/static-comparison-report.json) · [Codex](../../../qa/artifacts/rebuild-lens-mcp/pretrial/registered-agent.json) · [Cài sạch](../../../qa/artifacts/rebuild-lens-mcp/pretrial/installed-bundle.json)
- **PASS kỹ thuật.** Mốc dùng thử người dùng `PENDING`. Giữ riêng gói QA đã sửa và gói bàn giao ban đầu. [Tổng hợp](../../../qa/artifacts/rebuild-lens-mcp/pretrial/summary.json) · [Gói QA](../../../qa/artifacts/rebuild-lens-mcp/pretrial/rebuild-lens-mcp-0.1.0.zip)

## W9 — Mẫu sẵn sàng để người dùng xem

- Ngày 2026-12-02, Chrome 158.0.8127.88 chụp lại vùng **Hai màu mực.** từ Side Panel và tải ZIP. Codex app-server dùng `rebuild_lens` đã đăng ký để nạp ZIP, tìm lại đúng ID và xác minh ảnh PNG cùng brief. Sau đó chụp bản dựng React có sẵn trên localhost, ghép trong Studio và xuất Repair Pack. [Biên nhận lượt thử](../../../qa/artifacts/rebuild-lens-mcp/owner-trial-verified/trial.json)
- W6 ghi nhận lượt đầu của harness chọn nhầm khối cha ở bản dựng. Cặp này có crop khác kích thước và không dùng để duyệt. Lượt kiểm lại dùng hit test và outline của picker để xác minh vùng `.story` trước khi chụp, rồi đối chiếu kích thước ảnh trước khi ghép cặp. [Báo cáo lượt đầu](../../../qa/artifacts/rebuild-lens-mcp/owner-trial/trial.json)
- Cặp `6e045446-4be1-4258-bd11-6141a7ddb3e1` đủ điều kiện so sánh tại viewport 1.102 × 780 CSS px, DPR 1,25. Vùng 712 × 165 pixel có 0/117.480 pixel sai khác. MCP đọc lại đúng ID cặp, số đo, ID báo cáo và PNG sai khác. Người dùng xem ảnh cạnh nhau và quyết định tại W9. Báo cáo Studio vẫn ở trạng thái nháp với sáu mục checklist đang chờ. [Ảnh Studio](../../../qa/artifacts/rebuild-lens-mcp/owner-trial-verified/side-by-side.png) · [Repair Pack](../../../qa/artifacts/rebuild-lens-mcp/owner-trial-verified/repair.zip)
