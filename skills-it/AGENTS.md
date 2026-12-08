# Cách làm việc trong repo

**Integrated authority:** root [AGENTS.md](../AGENTS.md), [unified policy](../workflow/UNIFIED-SKILLS.md) and [registry](../skills-index/SKILL-REGISTRY.json) govern all role routing and gate decisions. The Skills IT project retains its local WF-01 checklist and existing Spec Kit requirement; these are subordinate work-unit steps and SDD tools, not a second workflow or coordinator. Existing project-specific scope, tools, evidence and safety requirements below remain applicable.

Áp dụng [workflow WF-01](docs/workflow/README.md) khi review, triển khai hoặc sửa lỗi. Đọc [task board](docs/workflow/TASKS.md), [execution log](docs/workflow/EXECUTION_LOG.md) và SDD liên quan trước khi bắt đầu.

- Với việc điều phối role, dùng [role chain](docs/workflow/ROLE-CHAIN.md) và [routing matrix](docs/workflow/ROUTING-MATRIX.md); WF-01 là checklist trong gate canonical của Agent Company OS, không mở gate sequence song song.
- Spec Kit SDD là bắt buộc cho feature/implementation. Orchestrator ở W0 xác minh version/integration; nếu chưa cài/khởi tạo thì mở `SPECKIT_SETUP`, theo hướng dẫn official existing-project (reviewable baseline, init, review generated files), rồi chạy constitution/specify/clarify/plan/tasks/analyze/implement/converge theo từng stage. Không thay bằng SDD chung/WF-01; nếu cài đặt, baseline, quyền ghi đè hoặc `--force` cần authorization, ghi BLOCKED và hỏi đúng quyết định.
- Đọc project profile của repo đích nếu có; template Skills IT không phải project-specific truth. Yêu cầu dài cần coverage inventory, acceptance cần check/evidence mapping.
- User duyệt decision checkpoints có ảnh hưởng outcome, hướng demo visual khi cần, product acceptance được yêu cầu và hành động irreversible/release; không hỏi user PASS ở mọi bước kỹ thuật.
- Công việc multi-session/visual/giàu artifact/compute dài dùng [Deep Work protocol](docs/workflow/DEEP-WORK-PROTOCOL.md), có checkpoint và rubric; không tự hạ scope khi chạm budget.

- Đi qua W0 đọc plan → W1 review → W2 chia task → W3 làm → W4 check → W5 clean → W7 recheck → W8 PASS → W9 next. Có lỗi thì W6 ghi bug và quay bước sở hữu nguyên nhân.
- Một task phải có scope/allowlist, dependencies, acceptance, check plan và resumeStage. DRAFT chưa đủ điều kiện để sửa runtime; task review tài liệu có scope riêng.
- Dùng mẫu task/bug trong docs/workflow hoặc record có đủ trường tương đương. Đổi gate hoặc gặp blocker phải cập nhật log; sau PASS cập nhật board.
- Không vượt FAIL/BLOCKED/STALE trong chuỗi phụ thuộc. Task độc lập có thể tiếp tục khi không dùng nguồn đang lỗi. Đánh STALE bằng chứng/task bị ảnh hưởng khi nguồn chuẩn đổi.
- Chỉ sửa trong task và yêu cầu được giao; không tự triển khai backlog vì đã tạo danh sách. Thực hiện review/check/clean cần thiết trong scope mà không hỏi duyệt từng bước.
- Khi đã được giao thực hiện, tiếp tục qua các stage trong quyền được cấp; blocker ở một nhánh không dừng nhánh độc lập. Nếu phải chờ user/tool/environment, lưu `blockedAtStage`, `resumeStage`, owner, blocker và `nextAction` cụ thể để không mất mạch.
- CLEAN là review và dọn trong phạm vi; giữ công việc khác, capture, browser profile và evidence lỗi. Không reset/clean hàng loạt hoặc đổi expected/golden để làm xanh.
- Sau clean/bugfix thay đổi nguồn, chạy lại checks bị ảnh hưởng trên nguồn cuối. Không chạy kiểm thử dư khi không có thay đổi hoặc nghi vấn mới.
- Ghi riêng test doubles, Chrome thật, visual/motion review và user acceptance. PASS tài liệu/task không đồng nghĩa milestone hoặc sản phẩm đã được duyệt.
- Nguồn chuẩn: docs/sdd/01 về phạm vi; 03 protocol/quyền; 04 dữ liệu; 10 pixel; 12/18 QA. Review mâu thuẫn tại nguồn trước khi code workaround.
- Browser/tool unavailable phải ghi NOT_VERIFIED/BLOCKED đúng lớp, giữ resumeStage và điều kiện phục hồi.
- Khi bàn giao nêu đã đổi gì, checks thật, giới hạn, bug còn mở và next task/stage. Chỉ xin quyết định khi thực sự thiếu thông tin hoặc vượt phạm vi đã được giao.
- Khi dựng một component, dùng [quy trình dựng và kiểm theo component](docs/workflow/COMPONENT-REBUILD.md) để đọc chữ, bố cục và hiệu ứng trong tham chiếu. Khi có capture, lấy `componentStatePlan` từ `get_browser_review_plan` và ghi trạng thái quan sát được cho tương tác trong phạm vi.
- Với cảnh ghim toàn viewport, dùng `sceneMotionReviewPlan` và ảnh checkpoint để kiểm riêng khung canvas, góc và vị trí của cả cụm, độ tách giữa các chi tiết và thao tác kéo. Coi nhận diện layout trong `sceneMotionReview` là dữ liệu hình học, rồi xác minh chuyển động bên trong bằng ảnh hoặc nguồn phù hợp. [Ca Threadworks](docs/workflow/COMPONENT-REBUILD.md#mẫu-cảnh-toàn-màn-hình-đổi-hướng-khi-cuộn)
- Với cảnh video nền, dùng brief của Capture Pack hoặc Observation Pack và quy trình Afterlight để chọn footage được phép dùng, clip tạo bằng Flow hoặc bản render 3D. Ghi độ phân giải của nguồn và bản xuất, kiểm chuyển động qua nhiều khung và kiểm điểm nối vòng lặp. [Quy trình video nền](docs/workflow/COMPONENT-REBUILD.md#video-nền-và-kính-liquid-glass)
- Khi người dùng yêu cầu phân tích cách trang chuyển động lúc cuộn, gọi `rebuild_lens.get_browser_review_plan` cho capture đã chọn. Mở trang đã được người dùng chỉ định bằng Playwright hoặc công cụ trình duyệt, đi qua các phần theo hai chiều, đọc số đo và xem ảnh ở mốc tương ứng. Với ZIP quan sát Studio, mở `read_observation` cùng ảnh checkpoint nếu có. Ghi rõ vị trí thực tế, viewport và phần chưa quan sát được. [Lệnh Playwright dùng lại](mcp-server/README.md#phân-tích-chuyển-động).
- Khi cần xem từng khung hoặc bóc frontend, dùng `frameReviewPlan`, `frontendExtractionPlan` và [quy trình frontend](docs/workflow/FRONTEND-EXTRACTION.md). Kiểm ảnh trung gian ở hai chiều, điều tra các pha chuyển tiếp và gắn DOM, Console, Network và Sources với đúng thao tác.
- Khi Playwright chưa sẵn, dùng công cụ điều khiển trình duyệt tương đương nếu có. Nếu cần bật hoặc cài Playwright, nêu hành động và phạm vi rồi hỏi một lần trước khi thực hiện. Dùng lại quyền đã được cấp cho đúng hành động. Trong lúc chờ hoặc khi người dùng từ chối, phân tích ảnh chụp và Observation Pack hiện có, ghi chuyển động trực tiếp là chưa xác minh.

Repo có thể chưa có Git; khi đó dùng inventory/SHA256 để phân biệt thay đổi của task. Việc viết SDD không tự đánh dấu các yêu cầu đích đã triển khai.
