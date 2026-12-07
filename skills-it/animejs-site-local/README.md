# Anime.js trên localhost

[Mở Home](http://127.0.0.1:4190/) · [Learn](http://127.0.0.1:4190/learn) · [Docs](http://127.0.0.1:4190/documentation) · [Editor](http://127.0.0.1:4190/editor)

`serve.py` dùng HTML, CSS, JavaScript và tài nguyên nhận từ frontend chính thức của animejs.com. `snapshot/manifest.json` ghi URL gốc và SHA-256 của từng response thu mới. Thư mục `source/` chứa bản xuất bản `gh-pages`, JS/CSS, model, font, ảnh và video dùng khi phục vụ trang.

Máy chủ phục vụ file và HTTP Range cho video. URL cùng miền trong response văn bản được đổi sang localhost. Search có response gốc đã thu cho truy vấn `timeline` và dùng chỉ mục tài liệu local cho các truy vấn khác. My Account và các đường dẫn xác thực mở website chính thức. Tài khoản, thanh toán và mã triển khai riêng của website chưa có bản chạy local.

Từ `skills-it`, khởi động lại khi cần bằng PowerShell:

```powershell
python -X utf8 .\animejs-site-local\serve.py
```

`capture_public.py` thu frontend public qua Chrome Playwright. `--extend` lấy thêm tính năng và hướng dẫn Editor. `--refresh-documentation` lấy các trang tài liệu được liên kết từ mục lục hiện tại. [Quy trình kiểm lại bằng Playwright](../skills/frontend-reconstruction-specialist/references/local-frontend-rebuild.md)
