# A1-SITE-002 — bật site từ thao tác xin quyền

| Trường | Giá trị |
|---|---|
| Owner / status / stage | Codex / PASS / W8–W9 |
| Phụ thuộc | A1-SITE-001 PASS và A1-PROTO-001 foundation PASS |
| Nguồn | SDD03 §3.2–3.3;14-TC-01/02; policy module đã PASS |
| blockedAtStage / resumeStage | Không blocker còn mở cho SITE002 |
| Next action | SITE003 W0–W2, bắt đầu review đăng ký script và exact-origin guard |

## W0–W1: hiện trạng và hành vi

Popup hiện có ba thao tác capture và status, chưa có site control. Manifest đã khai optional HTTP(S) hosts; không cần mở rộng quyền cài đặt. Root đã review popup.html/js/css và ảnh Chromium popup-smoke.png. Phần bổ sung dùng giao diện navy/lime/systemfont hiện có, Operate mode, control native, focus và trạng thái rõ; không thay thế bố cục hoặc flow capture.

Khi popup mở, đọc active source tab và chuẩn hóa origin trước khi cho bấm. Chỉ HTTP(S); restricted/missing tab hiển thị lý do tại vùng site. Origin hiển thị đầy đủ và wrap, không đưa URL path/query/title vào policy hay DOM copy. Hiển thị app enabled và quyền thực riêng: policy enabled không tự chứng minh scanner đã chạy. Một origin khác port là lựa chọn khác dù quyền host chung.

Nút bật gọi chrome.permissions.request({origins:[hostPattern]}) trực tiếp trong click handler, trước await khác, với origin/pattern đã tính và hiển thị trước đó. Không xin quyền khi load, khi fetch hoặc khi retry tự động. Promise false/reject không gửi enable command hoặc đổi policy. Grant true mới gửi envelope SET_ANALYSIS_SITE{origin,enabled:true}; worker kiểm quyền thực lại. Lỗi worker/response mất không báo thành công; recovery GET_JOB/requestId theo protocol nếu endpoint có job/receipt, hoặc refresh trạng thái đã commit. Không giả rollback quyền browser đã được user grant khi app commit lỗi; UI giải thích và cho thử lại.

Tắt gửi SET_ANALYSIS_SITE{origin,enabled:false}, không cần prompt hoặc remove host permission; SITE-003/004 sở hữu reconcile/teardown. Không tự tắt policy origin khác hoặc revoke quyền dùng chung. UI chỉ thành công theo response đúng request và read-back; không lấy state DOM làm quyền worker. Native checkbox/button accessible; status aria-live; busy chặn double-submit vùngsite, lỗi site không khóa các thao tác capture.

## W2: allowlist dự kiến

- extension/popup.html, extension/popup.css: vùng site origin/control/status nhỏ, nội dung dài không tràn popup; scroll khi cần.
- extension/audit/popup-site.js: module controller UI, import helpers hiện có; giữ legacy popup.js flow.
- extension/audit/site-control.js: worker use-case kiểmpermission+policy commit; đăng ký capability với audit router.
- extension/audit/runtime.js: nối capability qua registry có sẵn.
- extension/popup.js: scope busy của capture vào ba nút hiện tại.
- qa/test_site_permission.py, qa/artifacts/site-permission-report.json, hai báo cáo native grant/denial và ảnh popup permission/error states.
- qa/README.md: lệnh/phạmvi sau khi có file.
- qa/test_audit_runtime.py: cập nhật đúng kỳ vọng route SET đã có, giữ các route chưa có provider. Cho phép report hồi quy và tracking/card/bug docs.

W4 phát hiện BUG02. Quyền Chrome có thật nhưng policy không commit khi luồng đi qua toolbar popup. W1 điều chỉnh sang tab xác nhận. Popup chuyển tab nguồn, cửa sổ nguồn và exact origin qua session storage. Tab xác nhận mở ở URL chuẩn, kiểm lại binding, gọi request từ click và đọc lại tab nguồn trước commit. Quyền Chrome đã có thì bật trực tiếp từ popup. Giữ nguyên allowlist, đường audit và quyền manifest. [BUG02](../bugs/A1-SITE-002-BUG-02.md)

W1/W2 chốt trên dependency đã PASS. Worker đặt pending receipt trước khi ghi policy. Một hàng đợi xử lý mutation site. Pending retry sau restart đọc storage hiện tại và chỉ xác nhận kết quả đã có, không ghi lại một ý định cũ. Terminal receipt được replay theo tuple. Popup xác nhận bằng response hoặc receipt đúng request, sau đó đọc lại policy và quyền. Sự kiện tab/navigation làm mất binding khi đang chờ prompt. Native permission QA dùng profile cách ly và URL loopback. Không ghi quyền vào profile người dùng.

Không manifest đổi quyền nếu không có lý do/source amend. Không register/bootstrap/scan trong SITE-002; SITE-003 chốt runtime autorun. Before UI edit đọc craft-floor của skill impeccable đã load một lần ở session; giữ visual authority hiện tại. Mechanical detector chạy một lần khi UI xong, browser screenshot review ở kíchthước popup thật và longorigin/keyboard/error.

## Check plan và gate

1. Pure/worker integration: enable không có permission bị từ chối, grant commits exact origin, deny/reject không commit, disable không revoke/mất origin khác, double-click/response-loss/request-conflict theo protocol. Test adapter ghi rõ không native grant.
2. Real extension/native permission: popup click gọi request từ gesture; grant/deny từ native Chrome prompt có evidence; kiểm actual chrome.permissions.contains và storage record, không mock permission thành BROWSER_VERIFIED. Nếu headless/native dialog chưa điều khiển được, giữ NOT_VERIFIED và tìm đường Chrome headed trước PASS.
3. Restricted URL, empty tab, đổi tab/navigation lúc popup đang mở, longIDNA/IPv6/port, đã có quyền nhưng policy off, browser grant còn nhưng appcommitfail; UI không báo đã scan khi scanner chưa có.
4. Regression legacy popup controls + background integration; screenshot/focus/live status và không raw URL/token trong errors. Check→clean→fixnếu có→recheck final sources, giữ failure artifact.

W8 chỉ PASS phạm vi activation UI/permission/policy. Native grant/deny là bắt buộc cho task này.

## W3–W7 hiện tại

Popup hiển thị scheme, host và port đã chuẩn hóa. Nút bật gọi Permissions API trực tiếp từ click. Worker kiểm quyền, giữ policy theo exact origin và ghi receipt. UI đọc lại policy và quyền sau thao tác, kể cả khi mất phản hồi. Tắt policy không thu hồi quyền host của Chrome. Router giữ các tác vụ scanner và Save chưa có provider.

Kiểm thử tự động **10/10 PASS** gồm 2 kiểm tra worker Chrome thật và 8 kiểm tra UI với adapter quyền. RUNTIME **33/33 PASS**. Smoke **13/13 + 36 browser assertions**. Đã xem ảnh popup 364×600, trạng thái từ chối, bật và origin dài. UI01 xác nhận nút nằm trong viewport mặc định. UI08 kiểm tra tràn ngang tại 320, 364 và 390px. Lint không báo lỗi. Inspector còn cảnh báo cỡ chữ phụ và nhãn phiên bản ở kích thước popup. [Báo cáo tự động](../../../qa/artifacts/site-permission-report.json). [Ảnh popup](../../../qa/artifacts/popup-site-ready.png).

Giữ lịch sử lỗi QA và sửa bố cục trong [BUG01](../bugs/A1-SITE-002-BUG-01.md). Computer Use không kết nối được Windows native pipe. Chromium headed đã mở bằng profile riêng và loopback. Chờ người dùng thực hiện hai quyết định. Native prompt và W8 chưa xác minh. SITE003 chờ gate SITE002.

Cửa sổ thử đầu được đóng để thay bằng bản bố cục cuối. Report giữ TargetClosedError của lần đầu và xác nhận profile đó đã được dọn. Lần cuối dùng profile mới và quan sát policy, quyền và kết quả từ chối trên popup trước khi đóng cửa sổ.

Sau khi người dùng bấm Cho phép, native ghi nhận grant=true và policies=0. Đã sửa BUG02 theo flow tab xác nhận. Kiểm tra tự động cuối đạt 13/13 gồm WK03 xác nhận sender thật qua router bảo vệ hiện hành. Smoke 13/13 và 36 browser assertions. QA đã mở hộp thoại Chrome lần kiểm bản sửa ở profile mới và chỉ yêu cầu Cho phép để xác minh lại triệu chứng người dùng gặp. Native deny và W8 vẫn mở.

Lần kiểm bản sửa `--native --grant-only` **PASS 3/3**. Popup mở tab xác nhận đúng origin. Khi cấp quyền, policy mới đã đọc lại đúng origin và port. Tắt policy giữ quyền browser và policy ở cổng khác. Dọn profile và source fingerprints đạt. BUG02 CLOSED. Native deny vẫn là gate của SITE002. [Báo cáo native](../../../qa/artifacts/site-permission-native-report.json)

## W7–W9 chốt SITE002

- `--native --grant-only` **3/3 PASS** trên Chromium 158.0.8127.18. N01 xác minh quyền host thật và policy đúng origin. N02 xác minh tắt policy một origin giữ quyền browser và policy khác cổng. [Báo cáo cấp quyền](../../../qa/artifacts/site-permission-native-report.json)
- `--native --deny-only` **2/2 PASS** trên cùng bản Chromium, profile mới và tab `localhost` loopback. N04 xác minh handoff từ toolbar thật. N00 xác minh UI nhận kết quả từ chối, quyền host false, danh sách policy trống và số script đăng ký bằng 0. UIA đã quan sát hộp thoại native có nút Deny. Bằng chứng quyết định cuối lấy từ Chromium và trạng thái app. Các lượt ghi nhận grant ngoài ý định giữ trong lịch sử, không tính là denial. [Báo cáo từ chối](../../../qa/artifacts/site-permission-native-denial-report.json)
- Kiểm tra tự động cuối **13/13 PASS**. Báo cáo grant và denial dùng cùng mã extension. Chênh SHA chỉ ở harness khi thêm chế độ denial độc lập. Đã đối chiếu source hash và cleanup. Smoke **13/13** và 36 browser assertions còn khớp nguồn runtime. [Báo cáo tự động](../../../qa/artifacts/site-permission-report.json)

SITE002 đạt phạm vi bật/tắt policy và quyền. SITE003 tiếp tục review registration, bootstrap và HELLO. Việc đăng ký và chạy script thuộc gate SITE003.
