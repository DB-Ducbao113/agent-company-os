# FASTENER-ASSEMBLY-REVIEW

| Mục | Giá trị |
| --- | --- |
| Trạng thái | W8 PASS kỹ thuật, W9 bàn giao. |
| Phụ thuộc | [Cơ chế ren Threadworks](FASTENER-THREAD-MOTION.md). |
| Lỗi quan sát | Trong cảnh Assembly, đai ốc tự xoay. Vòng đệm chỉ trượt dọc trục và bu-lông chỉ xoay theo góc nhìn chung. Lượt kiểm trước chỉ đo góc riêng của đai ốc. |
| Bước sửa | W6 chuyển về W3 của mô hình. Tách tư thế và nhịp của từng chi tiết trong quá trình tháo/lắp. |
| Allowlist | `animejs-rebuild/src/fastener-model.js`, `animejs-rebuild/src/fastener.js`, hồ sơ workflow, `qa/artifacts/animejs-home-rebuild/fastener/assembly-review/`. |
| Điều kiện đạt | Đai ốc ăn ren đúng tỷ lệ. Vòng đệm rời mặt tựa, trượt và xoay với dấu quan sát rõ, rồi nghiêng sau khi qua đầu trục. Bu-lông xoay quanh trục riêng sau khi đai ốc nhả ren. Cả ba trở lại khớp cũ khi lắp. |
| Kiểm tra | Build, xem clip cả hai chiều, đo tư thế và khe hở của cả ba chi tiết trên Chrome. Kiểm các mốc khi cuộn, nút lắp/tháo, thanh trượt, chọn từng chi tiết, mobile giả lập và giảm chuyển động. |
| Kết quả | Chrome đo vòng đệm xoay 309,6° và nghiêng 12,6° sau khi thoát trục. Bu-lông xoay 136,8° sau khi đai ốc nhả ren. Hai chiều dùng cùng tư thế tại cùng mốc. Trong vòng tháo/lắp trên desktop, cả ba chi tiết cách mép khung ít nhất 27 px. Các mốc di động giả lập có lề ít nhất 34,58 px. |
| Bằng chứng | [Số đo Playwright](../../../qa/artifacts/animejs-home-rebuild/fastener/assembly-review/results.json) · [Clip cả hai chiều](../../../qa/artifacts/animejs-home-rebuild/fastener/assembly-review/threadworks-three-parts.mp4) |
| resumeStage | W9, người dùng xem bản Assembly đã cập nhật. |
