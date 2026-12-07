# Continuity của video và motion trên web

| Mục | Giá trị |
| --- | --- |
| Phạm vi | Nâng cấp skill đạo diễn để kiểm nhân vật, thoại, cảnh xung quanh và tiếp xúc với đạo cụ qua từng frame. Mở rộng motion frontend và 3D. Đúc kết trách nhiệm kỹ thuật từ JD chính thức. |
| Phụ thuộc | Skill Creator, ba skill đã cài, checks của SDD 18, FFmpeg, Chrome Playwright và các bản Anime.js/Three.js cục bộ. |
| Allowlist | Ba skill trong repo và bản cài Codex, hồ sơ workflow và mẫu kiểm cục bộ. |
| Điều kiện đạt | Có tiêu chí nhìn được để bác bỏ mất khung, nhảy pose, xuyên vật thể và sai che khuất. Có cách phân biệt và kiểm motion native, timeline JS và cảnh WebGL. Có nguồn JD và tiêu chí bàn giao theo phạm vi. |
| Kiểm tra | Đọc liên tục một khoảng CFR/VFR qua helper. Kiểm cơ chế motion và seek trên Chrome, định dạng/link và SHA-256 bản cài. |
| Kết quả | Ba skill qua trình kiểm cấu trúc và đường dẫn. Kiểm SHA-256 cho 11 tệp đã cài vào Codex. |
| resumeStage | W9. PASS kỹ thuật trên mẫu cục bộ. |

- Helper video chọn đúng dãy frame cho CFR, khoảng giữa hai PTS của VFR có offset, sát cuối clip và nhiều khoảng có context. Kiểm được cả mốc đảo thứ tự và vượt phạm vi.
- Chrome thật nhận diện và kiểm tiến độ CSS keyframes, WAAPI, scroll timeline hai chiều và vòng đời snapshot của View Transitions.
- Chrome WebGL chạy Three.js 0.165.0 với Anime.js 4.5.0. Mẫu dùng adapter cho transform cha và AnimationMixer cho clip con. Hình PNG và world position tại cùng mốc khớp khi seek theo hai chiều. Bằng chứng là một mẫu 3D cục bộ.
- Đối chiếu năm mô tả chính thức từ GitLab, Stripe, Cloudflare và Amazon. Ghi yêu cầu theo từng team rồi chuyển thành các đầu việc và tiêu chí kiểm có thể áp dụng theo phạm vi.
