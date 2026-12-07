# A2-VIDEO-SOURCE-EVENTS — thay nguồn và kích thước video trong phiên

| Trường | Giá trị |
|---|---|
| Status / Resume | PASS kỹ thuật / W9 |
| Nguồn | SDD 15 §2.3–2.4, 15-WORK-02, 15-TC-05/08 và ObservationSession §3.12 SDD 04 |
| Phụ thuộc | A2-VIDEO-FRAMES và A2-OBS-JOURNAL đã kiểm Chromium |
| Allowlist | Sampler scoped, validator journal, timeline Studio, QA Chromium và tracking |

Ghi metadata và sự kiện video thực của các target video đã được phép. Đánh số nguồn trong phiên, giữ media time và intrinsic dimensions ở mỗi mốc, giữ frame metadata riêng với nhịp tối đa 1 Hz. Chỉ giữ thứ tự nguồn cục bộ, không ghi URL hay đọc byte video. Đọc lại được phiên đã lưu trước khi có sự kiện/video source ordinal.

Kiểm Chromium với video thật 720p và UHD local. Người thử chủ động phát, tạm dừng và chuyển nguồn. Mốc nguồn, kích thước trước/sau và frame thật được giữ trong journal/ZIP. Dữ liệu nhạy cảm trong URL không xuất hiện. Validator từ chối payload thêm trường hoặc video event ngoài target. Ca đổi file mô phỏng thay chất lượng, không suy ra playlist HLS/DASH.

W3–W8. Sampler nghe sự kiện gốc trên các target video đã xác minh, hủy callback cũ khi đổi nguồn/kích thước và tháo listener khi tạm dừng, tab ẩn hoặc kết thúc. Journal thêm nhánh event video với danh sách trường đóng. Studio đọc sự kiện, source ordinal và số đo theo đơn vị riêng. Schema v1 vẫn đọc sự kiện và khung đã lưu cũ.

J13 đạt trên Chromium 158.0.8127.18. Kiểm metadata lúc phát/tạm dừng, thay nguồn 1280 × 720 sang 3840 × 2160, liên kết frame với nguồn và nhịp callback. ZIP đọc được và không có URL canary. J03 từ chối event video ghi trên mục tiêu DOM thường. [Báo cáo tự động](../../../qa/artifacts/a2-video-source-events-report.json).

J15 kiểm thay độ phân giải trong cùng nguồn. [Fixture Media Source](A2-VIDEO-ADAPTIVE-QA.md).
