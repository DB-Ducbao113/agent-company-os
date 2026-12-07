# SDD NN — Tên chương

| Thuộc tính | Giá trị cần điền |
|---|---|
| Phiên bản | 0.1 |
| Trạng thái tài liệu | Bản thảo / Đã review |
| Trạng thái triển khai | Chưa bắt đầu / Một phần / Đã triển khai; chỉ ghi theo bằng chứng |
| Cập nhật | YYYY-MM-DD, Asia/Bangkok |
| Mốc | M0 / M1 / M2 / M3 / M4 hoặc A1 / A2 / A3 của nhánh phân tích |
| Phụ thuộc | Chương và ID yêu cầu liên quan |
| Bằng chứng đã kiểm tra | Lệnh, kết quả, ngày chạy và đường dẫn; hoặc Chưa xác minh |

## 1. Mục tiêu, phạm vi và hiện trạng

Nêu vấn đề người dùng, kết quả mong muốn, phạm vi áp dụng và giới hạn. Mô tả hiện trạng bằng dẫn chiếu mã nguồn/tài liệu đã đọc; ghi riêng yêu cầu chưa triển khai. Dẫn lại các quyết định D-* từ [roadmap](README.md), không định nghĩa lại khác với chương 01.

| ID | Yêu cầu hoặc mục tiêu | Căn cứ | Tiêu chí thành công |
|---|---|---|---|
| NN-REQ-01 | Điền yêu cầu quan sát được | Quyết định sản phẩm / nguồn mã / chương trước | Điền kết quả có thể kiểm tra |

### Requirement inventory và coverage input

Với yêu cầu dài/chi tiết, lập bảng từng clause trước khi diễn giải; mọi dòng phải về requirement ID, clarification/question, constraint hoặc out-of-scope có lý do. Xác nhận coverage cuối là `Unmapped: 0`. Với input ngắn, ghi câu hỏi/assumptions có ảnh hưởng; không cần phân đoạn giả tạo.

| Segment ID / source | Nội dung yêu cầu | Loại | Mapping (REQ/section/question/out-of-scope) | Coverage |
|---|---|---|---|---|
| S-01 / <source> | <clause> | Requirement / constraint / preference / question / conflict / out-of-scope | <REQ-ID hoặc section> | Mapped / Unmapped |

## 2. Hành vi mong muốn và luồng xử lý

Mô tả tác nhân, điều kiện đầu vào, thao tác, kết quả, trạng thái và đường quay lại. Bao gồm luồng thành công cùng chờ/hủy/thử lại khi áp dụng. Phân biệt xử lý tự động với xác nhận do người dùng thực hiện.

| Tình huống | Đầu vào và điều kiện | Xử lý | Đầu ra hoặc trạng thái |
|---|---|---|---|
| Luồng chính | Điền | Điền | Điền |

## 3. Dữ liệu, API/thông điệp và trách nhiệm module

Chỉ đặc tả interface thuộc chương này; dẫn chiếu hợp đồng chung tại chương 04. Ghi module sở hữu, nơi lưu, dữ liệu tối thiểu, validation, tương thích version và ranh giới quyền nếu liên quan.

| Interface hoặc module | Trách nhiệm | Đầu vào | Đầu ra và lỗi | Tham chiếu hợp đồng |
|---|---|---|---|---|
| Điền | Điền | Điền | Điền | Điền |

Nếu chương không thay đổi public API, ghi rõ điều đó và dẫn các interface cần sử dụng. Không sáng tạo schema chi tiết ngoài phạm vi để lấp chỗ trống.

Với detector media/motion/3D, mỗi claim phải có evidence source/unit/time/coverage và tier measured/observed/inferred/unknown theo chương 04/14. Ghi riêng quét tự động, observation chủ động và snapshot tĩnh; API lấy mẫu không chứng minh mọi frame hoặc engine. Đề xuất kỹ thuật giữ assumptions/missingInputs/validationSteps; không tự gọi AI hoặc chạy script trang. Dẫn nguồn API chính thức đã đối chiếu và ghi rõ version/budget mới là yêu cầu đích.

## 4. Trường hợp lỗi, giới hạn và phục hồi

| Tình huống | Phát hiện bằng gì | Ảnh hưởng | Thông báo/hành động | Cách phục hồi |
|---|---|---|---|---|
| Điền | Điền | Chặn / hỗ trợ một phần / cảnh báo | Điền | Điền |

Nêu hành vi khi thiếu dữ liệu, hết quyền, tác vụ gián đoạn, dữ liệu cũ hoặc chưa hỗ trợ. Không thay dữ liệu thiếu bằng giá trị suy đoán mà không ghi nhận.

## 5. Test case, bằng chứng và tiêu chí hoàn thành

| ID | Yêu cầu liên quan | Thiết lập và thao tác | Kết quả mong muốn | Loại bằng chứng | Kết quả thực tế |
|---|---|---|---|---|---|
| NN-TC-01 | NN-REQ-01 hoặc ID chương 01 | Điền | Điền | Unit / browser / ZIP / ảnh / người dùng duyệt | Chưa chạy |

Ghi riêng kiểm thử mô phỏng, extension trên browser thật, kiểm tra ảnh và người dùng nghiệm thu. Chưa chạy phải giữ là chưa chạy. Chốt checklist hoàn thành chương và điều kiện đưa sang mốc tiếp theo.

## 6. Công việc triển khai cùng phụ thuộc

| ID | Công việc | Phụ thuộc | Kết quả kiểm tra cần có | Trạng thái |
|---|---|---|---|---|
| NN-WORK-01 | Điền | Điền | Điền | Chưa bắt đầu |

Áp dụng [workflow WF-01](../workflow/README.md) và tạo task cards từ [mẫu task](../workflow/_TASK_TEMPLATE.md). Mỗi NN-WORK là nhóm công việc: tách thành task có acceptance/check riêng, dependency, allowlist, currentStage và đường quay lại khi lỗi. Ghi kết quả thực tế trong [execution log](../workflow/EXECUTION_LOG.md); chưa check thì không đánh PASS.

Các quyết định ảnh hưởng triển khai phải được giải quyết trong SDD này trước khi coi đặc tả là sẵn sàng triển khai. Chi tiết có chủ sở hữu ở chương sau được dẫn rõ tới chương đó và không là lý do tự suy đoán hợp đồng.

### Lịch sử thay đổi

| Ngày | Phiên bản | Thay đổi | Ảnh hưởng tới chương khác |
|---|---|---|---|
| YYYY-MM-DD | 0.1 | Bản thảo đầu tiên | Điền |
