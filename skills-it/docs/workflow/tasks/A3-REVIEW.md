# A3-REVIEW — đối chiếu và duyệt theo cặp mốc

| Trường | Giá trị |
|---|---|
| Phụ thuộc | A2 runtime, PNG/checkpoint và bundle native |
| Nguồn | SDD04 §3.12, SDD18 §2.3 và nhóm A3 |
| Scope | Cặp session/checkpoint có ID/hash, thời điểm, điều kiện và ảnh. Cặp thiếu phối hợp chỉ reference-only. Lưu assessment bất biến và tạo successor khi người dùng duyệt scope. |
| Allowlist | `extension/audit/{motion-review,motion-review-*,analysis-repository,observation-journal,source-retention,protocol,router,runtime}.js`, Studio, QA/report/tracking |
| Acceptance | So điều kiện nguồn/candidate, từ chối khác phase hoặc crop uncertain. Chỉ người dùng xác nhận local run/limitations và ít nhất một cặp reviewable mới tạo acceptance. Bảo vệ refs đã lưu. |
| Check | Native hai phiên fixture, review reference-only và reviewable, ID/digest, local acceptance nhập từ UI, vẫn đọc bản cũ và giữ nguồn. |
| Resume | W3 pure pair policy và motion assessment store. |

W4–W8 PASS trên hai phiên fixture Chromium. J11 thu và đọc lại ảnh PNG thật, kiểm điều kiện cùng phase, hiển thị chẩn đoán pixel, ghi assessment và tạo bản duyệt kế tiếp qua UI. Tác nhân test nhập xác nhận. Nghiệm thu A3 yêu cầu bản dựng localhost và xác nhận của người dùng. [Báo cáo J11](../../../qa/artifacts/observation-journal-report.json)

Hồi quy trên runtime hiện hành đạt 15/15 ca journal. J11 giữ kiểm cặp mốc và xác nhận trong fixture. Kịch bản tester có thao tác tạo mốc tương ứng, thử mốc lệch và lưu quyết định cho section thực tế. [Báo cáo hồi quy](../../../qa/artifacts/a2-video-source-events-report.json) · [Kịch bản tester](../../../qa/MANUAL-RESPONSIVE-AND-MOTION.md).

A3 đã có [gói đánh giá và bản dựng Xưởng Mực](A3-HANDOFF.md). J16 kiểm ZIP của assessment, lịch sử sửa và hai nhánh lệch/thiếu môi trường. Người dùng đã nghiệm thu mốc Vàng nghệ 220 ms; ZIP và successor có biên nhận mã băm.
