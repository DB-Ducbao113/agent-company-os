# A1 — Layout, Media, Motion và Depth W1–W2

| Trường | Giá trị |
|---|---|
| Phụ thuộc | DATA001 và đường COLLECTOR/MANUAL của SCAN001 đã qua native checks |
| Nguồn | 14-REQ-02/03, 15-WORK-01, 16 §2.1/2.3, 17 §2.1/2.2, 18-TC-03/04/05 |
| Phạm vi | Một module detector cùng inventory đã nối production. Chỉ các số đo từ pass có budget. PageAnalysis v1, một bộ giới hạn chung. |
| Allowlist | `extension/audit/{inventory-detectors,inventory-core,inventory-collector,site-registration,runtime}.js`, QA fixtures/harnesses, reports, tracking |
| Acceptance | Flex/grid/typography từ computed styles; intrinsic size tách rect 4K hiển thị; metadata zero unknown; CSS/WAAPI có timing/keyframes giới hạn; canvas type unknown và CSS depth có evidence riêng. |
| Kiểm tra | Chromium thật và fixture có video 720p/UHD, keyframes thật, 2D/WebGL, no-side-effects, budget và không phát tán canary. Regression CORE, COLLECTOR và runtime. |
| Resume | W3 detector pass. Recommendation engine và view là task phụ thuộc riêng. |

Detector áp dụng một lần khám phá animation/document, tối đa 100 animation, 200 keyframe/effect và 1.000 keyframe tổng. Tối đa 50 video trong 200 node được sample. Browser có thể tốn hơn budget trong một lệnh đồng bộ, báo partial khi chạm cổng. Không đọc pixel, không kích hoạt animation, không mở context và không tự tải video. Runtime giữ provenance, ID, hash và xử lý lỗi của scope trước khi publish. [HTML Standard](https://html.spec.whatwg.org/multipage/media.html) · [Web Animations](https://www.w3.org/TR/web-animations-1/)

W4–W8 PASS theo profile snapshot. C10 xác nhận 720p hiển thị ở 3840 CSS px, video UHD thật, layout/flex/grid/font, CSS và WAAPI timing/offset, CSS perspective, canvas 2D/WebGL cùng renderer unknown và canary không lọt. C11 giữ 100 trong 101 animation và báo partial. Native collector 11/11, runtime 37/37, SITE003 8/8. Observation theo thời gian, frame metadata và nghiệm thu chuyển động có gate riêng. [Báo cáo Chromium](../../../qa/artifacts/inventory-collector-report.json)
