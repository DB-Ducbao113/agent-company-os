# CAPTURE-BROWSER-ZOOM — kiểm native toolbar và zoom

| Trường | Giá trị |
|---|---|
| Owner / Status / Resume | Codex / PASS kỹ thuật / W9 |
| Nguồn | SDD 06 điều kiện chụp, SDD 10 preflight, SDD 12-TC-02/03 |
| Phụ thuộc | M1-CAPTURE-V2, M2-STATIC-PAIR và M3-CHROME-TOOLBAR |
| Allowlist | QA/profile tạm, hình học crop và validator tương thích Capture cũ, cảnh báo crop, SDD 06 và tracking |

Kiểm Chrome và Edge đã cài trên Windows, với runtime hiện hành và quyền mặc định. Tại 100% và 125%, toolbar phải chụp được ảnh gốc và bản dựng fixture ở hai origin, ghi zoom/browser thật và cho phép so cặp trong cùng điều kiện. Ghép chéo hai mức zoom phải chỉ tham khảo. Kết quả ghi rõ browser/zoom đã chạy và các ca thao tác còn lại. Chạy qua CDP trong profile tạm, dùng kịch bản tester để kiểm lại UI hiển thị đầy đủ khi cần.

BUG-ZOOM-01 quay W1 → W3. Hai browser ở viewport 768 px và zoom 125% trả `innerWidth=614` và vùng nhìn/biên body khoảng 614,4 CSS px. Crop đang dùng 614 làm biên nên gắn partial sai. Dùng phép đo fractional từ visualViewport tại scale 1 và offset 0 khi nó làm tròn về cùng viewport đã ghi. Validator tiếp tục xác minh được crop theo phép tính cũ. Kiểm lại biên sát khung và vùng thật sự bị cắt. [Lần tái hiện](../../../qa/artifacts/browser-zoom-fractional-run.json).

W4–W7 chạy `python -B qa/test_browser_zoom.py`. Hai lần đầu sửa harness đọc tên metric từ pixel engine, thêm ổn định viewport và mở tab riêng cho mỗi lượt toolbar. Sau khi sửa runtime, Chrome 158.0.8127.88 và Edge 158.0.4370.45 đều đạt hai cặp cùng zoom với 0 pixel sai khác. Cặp 100% ↔ 125% chỉ tham khảo. Dựng lại metadata crop theo phép tính cũ vẫn cho kết luận tham khảo theo partial. Profile tạm đã dọn. [Lần đầu](../../../qa/artifacts/browser-zoom-initial-run.json) · [Lần hai](../../../qa/artifacts/browser-zoom-second-run.json) · [Báo cáo cuối](../../../qa/artifacts/browser-zoom-report.json).

Node integration 11/11 kiểm thêm biên CSS lẻ, PNG trọn viewport và vùng thật sự vượt biên. Runtime nạp unpacked qua CDP với manifest mặc định. [Kịch bản thao tác](../../../qa/MANUAL-RESPONSIVE-AND-MOTION.md).

Hồi quy trên runtime cuối gồm cặp tĩnh 5/5, snapshot 15/15, repair pack DPR 2 4/4, journal A3 12/12 và toàn luồng M4 sáu cặp. Lần chạy snapshot đầu trả `INTERNAL_ERROR` khi gọi lưu MHTML. Chạy lại riêng với profile sạch trên cùng mã đạt 15/15. Giữ cả hai báo cáo, chưa xác định nguyên nhân của lần lỗi MHTML. [Hồi quy](../../../qa/artifacts/responsive-workflow/regressions/) · [Lần lỗi MHTML](../../../qa/artifacts/responsive-workflow/regressions/capture-pack-first-run.json).
