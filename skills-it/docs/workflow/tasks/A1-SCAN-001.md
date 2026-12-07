# A1-SCAN-001 — inventory có giới hạn và vòng đời thế hệ

| Trường | Giá trị |
|---|---|
| Giai đoạn | IN_PROGRESS. CORE, COORD, WIRE STORE và WIRE COMMIT PASS |
| Nguồn | SDD14 §2.2–2.3, 14-TC-04/05/07, PageAnalysis v1 coverage |
| Phụ thuộc | CORE dùng hợp đồng DATA001 đã đạt. RUNTIME dùng CORE, SITE004 và điều phối PROTO |
| Resume | Collector đã tích hợp và kiểm Chromium. Các gate View/Save và A2 theo board. |

CORE là hàm đọc native DOM một lần sau khi caller đã cấp quyền. Nó chỉ đọc main frame hoặc root con trong cùng tài liệu, đi tối đa 5.000 phần tử, lấy tối đa 200 computed styles/rects theo thứ tự ưu tiên, duyệt từng batch và đo thời gian thực. Không đọc text, value, URL, media pixels hoặc tài liệu iframe. Giữ node key ổn định trong chính document bằng WeakMap. Boundary ghi iframe, shadow root mở và custom element chưa xác minh shadow. Bản kê riêng cho các detector, chưa phải PageAnalysis public.

Budget active tối đa 300ms và wall 2 giây, mục tiêu batch 8ms. Sau API đồng bộ chậm, ghi thời gian đo thật và dừng tại lần kiểm tiếp theo. Tab ẩn, AbortSignal hoặc root mất kết nối hủy lần scan. Dữ liệu chạm đúng số giới hạn chỉ partial nếu biết còn ứng viên. Khi giới hạn hoặc boundary cản thu thập, giữ nguyên chứng cứ đã đọc và ghi lý do.

CORE allowlist: new extension/audit/page-inventory.js, qa/test_page_inventory.py and native report, this card and tracking. Không wire observer, background route hoặc renderer ở child này. QA: Chromium thật 5.000/200 exact và vượt ngưỡng, iframe/shadow, style privacy, stable keys/root scope, active/wall/cancel và timing.

RUNTIME cần tích hợp bootstrap lifecycle với coordinator để giữ generation, invalidate on navigation, debounce 750ms, throttle 3s và giới hạn 10 auto scan/document. Tiêu chí tiếp tục gồm không ghi scan quá quyền, no stale COMPLETE, cleanup và evidence đúng tầng. VIEW, rules, Save và detectors còn thuộc các task sau trong board.

CORE đã kiểm **7/7 PASS** trên DOM và computed style thật Chromium 158.0.8127.18. Kiểm đúng và vượt trần phần tử/mẫu, key ổn định, scope root, boundary iframe/shadow, không có canary text/form, work/wall budgets và hủy khi abort/detach. Test ngưỡng thời gian dùng đồng hồ điều khiển, measurements và DOM dùng Chromium thật. [Báo cáo CORE](../../../qa/artifacts/page-inventory-report.json)

## RUNTIME COORD W1–W2

Tách scheduler theo document và monitor browser khỏi wiring worker. Scheduler nhận hàm execute có kiểm quyền và generation từ owner, giữ một tác vụ sống, gom mutation/resize/history 750ms, giữ khoảng cách 3s giữa lần bắt đầu và dừng tự động sau 10 lượt. Trigger mới invalidates và abort cũ. Callback kết quả chỉ được gọi nếu revision còn hiệu lực. Manual không tăng auto count. Monitor disconnect observer khi hidden/pagehide, giữ lịch sử budget qua BFCache, thêm lại observer khi có thể resume và dọn toàn bộ khi dispose. Không monkey-patch history và không đọc MutationRecord.

Allowlist: extension/audit/inventory-scheduler.js, qa/test_inventory_scheduler.py, native report, card/tracking. Check native MutationObserver và DOM lifecycle, clock doubles cho 750ms/3s/10 lượt, stale completion, no overlap, dispose. Chưa gọi monitor từ production bootstrap đến khi có đường worker để authorize, produce và publish kết quả. Bootstrap thanh lý monitor khi wiring; worker vẫn sở hữu lease, generation và throttle lâu dài.

RUNTIME COORD **PASS 5/5**. Chromium MutationObserver thật đã phát trigger, synthetic resize bị bỏ qua và dispose tách observer. Bộ thời gian kiểm tra đúng mốc 750ms/3s/10 lượt, manual sau cap, hủy và không publish kết quả cũ dù hàm đang chạy chưa kết thúc theo abort. [Báo cáo scheduler](../../../qa/artifacts/inventory-scheduler-report.json)

### WIRE review

Runtime hiện có hai đường riêng: SITE004 quản binding và teardown, còn CONTROL quản admission, lease, generation, token và COMPLETE. Production chưa cung cấp delivery/factory/ephemeral sink. Cần xác định nội bộ nơi chạy collector, typed detector draft và sink có quota trước khi bootstrap tự gọi HELLO tạo job. WIRE giữ authorization của worker trước mỗi lượt, nối hủy với lifecycle, kiểm parent document và không công bố kết quả stale. Evidence bắt buộc chạy đầy đủ từ native site policy đến ephemeral result, rồi các trường detector, View và Save có bài kiểm riêng.

### WIRE STORE W2

Kho session là prerequisite nội bộ của SCAN WIRE, dùng API stage/peek/publish/discardExact/listPending trong hợp đồng protocol và giới hạn 04 §5. Giữ một kết quả published mỗi tab, tối đa 10 tab, tối đa 1 MiB mỗi analysis và 4 MiB tổng cả pending. Stage giữ kết quả đang hiển thị, publish thay pointer trong một lần ghi khi job đã commit và binding còn đúng. Retry dùng cùng ref, cleanup so chính xác cả ba field và kết quả cũ không được chiếm pointer mới. Giữ chỗ cho control data và tôn trọng quota native. Không tạo lịch sử IDB.

Allowlist child: extension/audit/ephemeral-analysis.js, qa/test_ephemeral_analysis.py, báo cáo native, card/board/log. Kiểm Chrome storage.session thật, stage không public, giới hạn/tab replacement, cleanup/retry sau khi mở lại adapter, quyền/document đổi và quota lỗi không xóa kết quả hiện hành. VIEW vẫn sở hữu UI.

### WIRE STORE W4–W8

Chromium 158.0.8127.18 đạt **10/10** trên `chrome.storage.session` và WebCrypto thật. Kiểm đúng trần 1 MiB và 4 MiB, tab thứ 11, quota Chrome từ ghi cạnh tranh, lỗi ghi publish có thể phục hồi, cleanup đúng ref và abort trước khi ghi. Hợp đồng job và quyền được điều khiển trong harness. Coverage của lần chạy này dừng ở adapter và hồ sơ trình duyệt cô lập. [Báo cáo STORE](../../../qa/artifacts/ephemeral-analysis-report.json)

Lượt đầu đạt 9/10. [STORE BUG01](../bugs/A1-SCAN-001-STORE-BUG-01.md) đã đóng sau khi kiểm lại idempotent publish trên binding được Chromium đọc lại.

### WIRE COMMIT W1–W2

Phụ thuộc STORE, DATA001, PROTO RUNTIME và SITE004. Nối sink và factory inventory vào controller production. Factory nhận bản thảo inventory theo PageAnalysis v1, kiểm phiên bản và chỉ nhận coverage/collection, giữ các nhóm evidence, findings, regions và recommendations rỗng cho tới khi các detector có owner. Worker tiếp tục cấp ID/hash và kiểm live document, policy và token. Xóa kết quả đã công bố khi tab nguồn mất hoặc mất quyền, theo kết quả của source guard. Runtime test dùng message từ main-frame isolated world, native worker/IndexedDB/session storage và dữ liệu inventory fixture. W4 kiểm một COMPLETE mới, receipt replay qua worker restart, sai generation, navigation, disable và giữ tab khác. Resume sau PASS là WIRE COLLECTOR, nối bootstrap và scheduler thật với generation admission.

Allowlist COMMIT: extension/audit/runtime.js, extension/audit/ephemeral-analysis.js, qa/test_audit_runtime.py, qa/test_ephemeral_analysis.py và báo cáo tương ứng, card/board/log và bug records liên quan. Các ca SITE và legacy chạy regression nếu phần runtime của chúng đổi. Chưa bật quét tự động trong bootstrap tại gate này.

### WIRE COMMIT W4–W9 PASS

Runtime đạt **37/37** trên Chromium 158.0.8127.18, gồm 31 ca native, 3 ca lỗi dependency có kiểm soát và 3 kiểm tra hạ tầng. Bốn ca mới giữ số đo fixture, xác minh digest, ghi job succeeded rồi công bố đúng ref, khôi phục pointer khi dữ liệu còn pending sau restart, dọn một kết quả khi document điều hướng và dọn kết quả theo policy disable. Dữ liệu inventory dùng fixture gửi từ main-frame isolated world. Các ca browser ghi nhận môi trường, cleanup và fingerprint. [Báo cáo COMMIT](../../../qa/artifacts/audit-runtime-report.json)

[COMMIT BUG01](../bugs/A1-SCAN-001-COMMIT-BUG-01.md) và [COMMIT BUG02](../bugs/A1-SCAN-001-COMMIT-BUG-02.md) đã đóng. Kiểm lại STORE 10/10, SITE002 tự động 13/13, SITE003 8/8, SITE004 4/4 và smoke 13/13 cùng 36 browser assertions.

COLLECTOR vẫn mở. Cần phối hợp admission/generation và pin theo browser documentId giữa worker và bootstrap, giữ scheduler và node keys qua BFCache, dừng collect khi quyền hoặc document đổi, rồi kiểm luồng DOM thật đến session storage. Quét thủ công, detector chi tiết, view và Save có gate riêng.

### WIRE COLLECTOR W1–W2

Worker chuẩn bị lượt auto qua một port nội bộ. Chỉ main-frame sender có binding hiện hành, exact-origin policy và host grant được cấp generation kế tiếp từ durable jobs. Plan chỉ đọc. `ANALYSIS_HELLO` vẫn thực hiện admission, tạo job và cấp token. Collector đợi slot, hủy nếu trang đổi trong quá trình đọc, và dùng COMPLETE/ABORT hiện có. Dùng chung inventory/scheduler với QA thông qua classic script ở isolated world, giữ lõi không cần web-accessible resources hoặc quyền mới. Profile đăng ký cũ khớp chính xác có migration để thêm file collector. Khi BFCache giữ lại collector bị tạm dừng và kiểm quyền lại trước khi quét.

Allowlist: `extension/audit/{site-bootstrap,site-registration,inventory-core,inventory-collector,page-inventory,inventory-scheduler,control,runtime}.js`; test collector native và regression site, inventory, scheduler, runtime, cùng reports và tracking. Check browser thật với fixture main frame, iframe và origin cùng host khác port; mutation và debounce, hidden/restore, worker restart, navigation, revoke và exact cleanup. Kiểm rằng trang không có API hoặc dữ liệu audit, RECORD store không tăng và snapshot giữ đo lường thật. Scope child này hoàn thành luồng auto; nhánh manual qua trusted delivery là child kế tiếp nếu dùng thêm UI hoặc hợp đồng grant.

### WIRE MANUAL W1–W2

START dùng base quyền `activeTab` hoặc host grant từ Chrome, chỉ inject vào exact documentId đã chứng minh. Delivery giao grant hiện có và documentSessionId đã pin nếu có, ACK khi collector nhận công việc, rồi HELLO thực hiện consume. Tiếp tục dùng controller/repository cho throttle, queue, token và lease. Selected-region lấy element bằng nodeKey của inventory trước trong cùng document với tham chiếu yếu, kiểm attached trước khi đọc. Quyền host, BFCache/visibility và STOP dừng lượt đang chạy. Scope app không cần bật policy cho manual, kết quả vẫn tạm. Kiểm native page scan khi policy tắt, scope region, replay START, hết quyền và cleanup. Bổ sung `ephemeral-analysis.js` vào allowlist WIRE và kiểm COMPAT của kết quả autorun đã có.

COLLECTOR và MANUAL đạt **9/9 trên Chromium**. Lượt quét thật đi qua policy, DOM main-frame, worker và session storage. Qua worker restart, document giữ session và tăng generation. Reload tạo session mới. Disable dọn kết quả và observer. Quét tay trong site đã tắt dùng quyền loopback của Chrome, giữ autoCount, scope iframe không đi vào document con, target mất chuyển interrupted và giữ snapshot cũ. SITE003 8/8, SITE004 4/4 và runtime 37/37. [Báo cáo collector](../../../qa/artifacts/inventory-collector-report.json)
