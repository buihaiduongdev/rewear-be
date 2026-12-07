# Backend Refactor Backlog (`rewear-be`)

## 1. Chuẩn hóa `src/infrastructure/` theo pattern của `storage`
- Lấy `src/infrastructure/storage/` (`storage.interface.ts` + `storage.service.ts` + `provider/`) làm chuẩn sạch để tổ chức lại các infra còn lại (`payment`, `shipping`, `ai`), dễ thêm/đổi adapter mà không rò logic hạ tầng vào business module.

## 2. Gộp `cod` vào `payment` & refactor sâu `payment` + `infrastructure/payment`
- Đưa toàn bộ phần gọi cổng thanh toán ngoài (**MoMo**, **PayOS**) vào `src/infrastructure/payment/` dưới dạng các adapter/provider thống nhất.
- Gộp `cod` vào `payment` (giảm 1 module thừa), làm mỏng `PaymentService` để chỉ xử lý nghiệp vụ nội bộ:
  - Tạo/cập nhật giao dịch thanh toán nội bộ, hoàn tiền muộn, đặt đơn COD (`CodPolicy` + tạo đơn) và xử lý COD hoàn về.
  - Chuẩn hóa route API (ví dụ `POST /checkouts/:id/payments/cod` đồng bộ với `payos`/`momo`) và tạo issue cho FE cập nhật theo.
- Gom phần tạo `Order` từ `Checkout` (kiểm tra tồn kho, khóa sản phẩm `SOLD`, tạo `Order`, phát Outbox event) về một service/helper dùng chung giữa `PaymentService` và `WalletCheckoutService`.

## 3. Tách `GeminiService` sang `src/infrastructure/ai/`
- Dời phần gọi Gemini API từ `src/modules/product/gemini.service.ts` sang `src/infrastructure/ai/` để đồng bộ cấu trúc với `storage`, `payment`, `shipping`.

## 4. Duyệt sản phẩm tự động bằng AI
- Chạy cron lấy các sản phẩm đang chờ duyệt, dùng AI đánh giá nội dung và ảnh để hỗ trợ tự động duyệt bài.
- Xác định tiêu chí duyệt, cách xử lý trường hợp AI không chắc chắn hoặc gặp lỗi và thông báo kết quả trước khi triển khai.
