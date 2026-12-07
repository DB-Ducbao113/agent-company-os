# A2-STREAM-PLAYERS-QA — HLS và DASH qua player thật

| Trường | Giá trị |
|---|---|
| Status / resumeStage | PASS kỹ thuật / W9 |
| Nguồn | SDD 15 §2.3–2.4, 15-TC-05; SDD 18-TC-03 |
| Phụ thuộc | A2-VIDEO-ADAPTIVE-QA |
| Allowlist | Fixture VP9/H.264 local, player npm ghim phiên bản trong profile tạm, QA/tracking |

Phục vụ playlist HLS và MPD DASH thật với hai độ phân giải. Người thử phát ở giới hạn thấp rồi bỏ giới hạn để thuật toán ABR của player chọn lại. Studio quan sát hai frame size trong cùng nguồn phát, không đọc segment và không ghi blob URL. Kiểm phép đo theo thời điểm, cadence, ghi read-back, và phân biệt evidence với nhận diện player/ABR production. Không thêm player hoặc FFmpeg vào runtime extension.

W3–W8. `python -B qa/test_stream_players.py` ghim hls.js 1.7.4 và dash.js 5.3.0 trong thư mục tạm. FFmpeg sinh hai rendition H.264, chia fMP4 segment và tạo playlist/MPD local. Runner bỏ giới hạn bitrate của player khi đã đọc một frame thấp, kiểm player vẫn để chế độ tự chọn và xác minh frame cao bằng decoder. [hls.js](https://github.com/video-dev/hls.js/blob/master/src/hls.ts) · [dash.js](https://dashif.org/dash.js/api/module-MediaPlayer.html).

Chromium 158.0.8127.18 đạt 2/2 player. Cả hai lưu frame 640 × 360 và 1280 × 720, giữ một source ordinal và event resize. Frame cùng video cách ít nhất một giây. ZIP đọc được và chỉ chứa dữ liệu phân tích/quan sát. Profile tạm đã dọn, SHA-256 fixture và runtime có trong báo cáo. Đây là phép kiểm đổi rendition sau khi gỡ trần trong mạng loopback, với hai player và phiên bản đã ghi. [Báo cáo](../../../qa/artifacts/stream-players/report.json).

Profile và fixture do runner sở hữu đã dọn. Dọn riêng thư mục npm đã chuẩn bị trước bằng lệnh PowerShell bị chính sách chặn xóa đệ quy; thư mục đó nằm ngoài gói bàn giao.
