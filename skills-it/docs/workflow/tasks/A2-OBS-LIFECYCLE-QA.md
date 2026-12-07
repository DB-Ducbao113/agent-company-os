# A2-OBS-LIFECYCLE-QA — tab nền và giới hạn phiên quan sát

| Trường | Giá trị |
|---|---|
| Status / Resume | PASS kỹ thuật / W9 |
| Nguồn | SDD 16 §2.1–2.2, 16-WORK-05 và 18-TC-07 |
| Phụ thuộc | Sampler, journal và extension runtime A2 đã kiểm riêng |
| Allowlist | QA Chromium, sửa lifecycle có lỗi được tái hiện, báo cáo và tracking |

Chuyển tab thật trong Chromium, xác minh visibility bằng DOM, kiểm gap, không có mẫu trong gap, tiếp tục đúng document; hết wall time trong tab nền không lấy mẫu bù. Benchmark native 50 targets/60 s và một phiên kế tiếp. Ghi số mẫu, byte, giới hạn và thời lượng thực trong fixture. Chạy hồi quy journal/studio sau mọi sửa nguồn.

W4–W6. Playwright mặc định bật focus emulation, khiến chuyển tab vẫn trả `document.hidden=false` trong các lượt tự động đầu. Sau khi tái hiện và xác nhận bằng Chrome DevTools Protocol, runner kết nối qua CDP với `no_defaults=True` trong profile Chromium tạm. Các lần đầu được giữ trong báo cáo.

W7–W8. 4/4 ca đạt trên Chromium 158.0.8127.18. Tab ẩn tạo gap 456 ms và tiếp tục sau khi hiện. Phiên đã hết 1.200 ms trong tab ẩn không lấy mẫu bù. 50 target chạy 60 giây ghi 27.000 mẫu, 59 chunk và 5.337.614 byte. Phiên sau có mốc thời gian riêng. Benchmark dùng DOM thật và callback nhận chunk do harness điều khiển. [Báo cáo](../../../qa/artifacts/motion-lifecycle-report.json) · [Hồi quy sampler 5/5](../../../qa/artifacts/a2-motion-sampler-regression.json).
