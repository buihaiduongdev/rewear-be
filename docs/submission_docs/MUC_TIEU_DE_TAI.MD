# MỤC TIÊU CỦA ĐỀ TÀI

- **Tên đề tài:** Xây dựng Hệ thống Website bán quần áo đã qua sử dụng
- **Tên ứng dụng:** Re.wear
- **Sinh viên thực hiện:** Bùi Hải Dương (23110197) & Bùi Thành Tâm (23110310)
- **Giảng viên hướng dẫn:** ThS. Nguyễn Minh Đạo

---

### 1. Bối cảnh thực tế và Vấn đề kỹ thuật
Giao dịch quần áo thời trang đã qua sử dụng (Secondhand) tại Việt Nam hiện chủ yếu diễn ra tự phát trên mạng xã hội hoặc các hội nhóm rao vặt, dẫn đến các rủi ro kỹ thuật và vận hành:
1. **Đặc thù hàng đơn chiếc (mỗi sản phẩm chỉ có duy nhất 1 chiếc, tồn kho = 1):** Khác với thời trang sản xuất hàng loạt có nhiều size và số lượng lớn, đồ secondhand chỉ có đúng 1 chiếc cho mỗi bài đăng. Khi có nhiều người cùng chọn mua một lúc, hệ thống rất dễ phát sinh lỗi mua trùng (Race condition).
2. **Thiếu cơ chế bảo vệ giao dịch (Ký quỹ trung gian - Escrow):** Tình trạng món đồ thực tế (độ mới, lỗi rách, ố bẩn) dễ lệch so với hình ảnh mô tả; việc người mua chuyển khoản trước trực tiếp cho người bán tiềm ẩn nguy cơ bị lừa đảo khi không có bên thứ ba tạm giữ tiền.
3. **Vận chuyển và đóng gói phân tán:** Người bán cá nhân và các shop nhỏ gặp khó khăn trong việc chuẩn hóa kích thước gói hàng, tính phí ship liên tỉnh tự động và quản lý nhiều kho lấy hàng riêng biệt.

---

### 2. Mục tiêu Tổng quát
Xây dựng hệ thống website thương mại điện tử chuyên biệt cho thời trang secondhand **Re.wear**, giải quyết trọn vẹn chu trình mua bán từ đăng tin, đóng gói chuẩn hóa, tạm giữ hàng chống mua trùng, tính cước vận chuyển tự động, đến thanh toán trực tuyến, ghi nhận tiền chờ quyết toán và giải quyết khiếu nại trong môi trường thử nghiệm.

---

### 3. Mục tiêu Kỹ thuật & Nghiệp vụ Cụ thể
1. **Xây dựng giải pháp Full-stack Web:** Ứng dụng Frontend trên nền tảng **Next.js** tối ưu cho cả máy tính và điện thoại; hệ thống Backend RESTful API bằng **NestJS** kết nối cơ sở dữ liệu **PostgreSQL**.
2. **Chống xung đột khi nhiều người cùng mua 1 món (Race Condition):** Xây dựng cơ chế tạm giữ hàng trong 10 phút khi người mua bắt đầu thanh toán; tự động nhả lại món đồ cho người khác nếu hết thời gian mà chưa thanh toán xong.
3. **Tự động hóa vận chuyển đa cửa hàng:** Tích hợp đối tác vận chuyển **Giao Hàng Nhanh (GHN Sandbox)** theo kiến trúc Carrier Adapter linh hoạt, tự động tính cước theo từng kiện của từng shop bán và sinh mã vận đơn để bưu tá đến tận nơi lấy hàng.
4. **Bảo vệ giao dịch trong môi trường thử nghiệm:** Hỗ trợ thanh toán qua **MoMo Sandbox**, **PayOS** và **COD**; ghi nhận tiền chờ quyết toán và áp dụng thời hạn khiếu nại 72 giờ từ thời điểm giao hàng được xác minh trước khi quyết toán cho shop.
5. **Hỗ trợ người bán tạo nội dung bằng AI:** Tích hợp **Google Gemini AI** giúp tự động gợi ý tiêu đề và mô tả chi tiết món đồ dựa trên thông tin người bán nhập vào, kết hợp quy trình kiểm duyệt bài đăng chặt chẽ.
6. **Mô hình Shop và phân quyền nhân viên (Shop RBAC):** Cho phép đăng ký mở shop, nộp giấy tờ định danh để admin duyệt và phân quyền cho nhân viên quản lý shop. Phạm vi hiện tại không theo dõi gia hạn giấy tờ hoặc tự động chặn bán khi giấy tờ hết hạn sau duyệt.
