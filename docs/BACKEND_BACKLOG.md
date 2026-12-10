# Backend Refactor Backlog (`rewear-be`)

## 1. Chuẩn hóa `src/infrastructure/` theo pattern của `storage`
- Lấy `src/infrastructure/storage/` (`storage.interface.ts` + `storage.service.ts` + `provider/`) làm chuẩn sạch để tổ chức lại các infra còn lại (`payment`, `shipping`, `ai`), dễ thêm/đổi adapter mà không rò logic hạ tầng vào business module.

## 2. Tinh gọn khối tài chính (`payment`, `cod`, `wallet`, `coins`, `shop-finance`, `dispute`) theo hướng Hybrid (PayOS + COD)
- Chuẩn hóa cổng thanh toán ngoài vào `src/infrastructure/payment/` (ưu tiên giữ **PayOS + COD**, cân nhắc bỏ MoMo nếu không cần thiết).
- Gộp `cod` vào `payment`, làm mỏng `PaymentService` và gom logic chốt `Order` từ `Checkout` về 1 nơi dùng chung.
- **Cắt các cơ chế phòng thủ overkill kiểu ngân hàng** để giảm ~50% độ phức tạp và triệt tiêu các vòng `no-module-cycle` (`coins <-> dispute <-> order`, `payment <-> wallet`):
  - Bỏ/đơn giản hóa `late-payment-refund` + `lease retry` + escalation tự động (chỉ cần đánh dấu bất thường cho admin xử lý).
  - Gộp thanh toán bằng **Ví tiền VND** lúc checkout thành **1 bước duy nhất** (`POST /checkouts/:id/payments/wallet` → trừ `balance` + tạo `Order` + đổi `Checkout` sang `COMPLETED` trong 1 transaction), bỏ cơ chế 2 bước `reserve/confirm/release` và bảng `WalletCheckoutHold` (vẫn **giữ nguyên áp dụng Xu (`Coins`) giảm một phần tiền** lúc checkout).
  - Bỏ `clawback` xu thưởng và logic tách nguồn hoàn tiền đa tầng quá chi tiết trong `dispute` & `shop-finance`.
- Đồng bộ các thay đổi route/contract cần cập nhật sang `docs/FRONTEND_ISSUE_BACKLOG.md`.

## 3. Tách `GeminiService` sang `src/infrastructure/ai/`
- Dời phần gọi Gemini API từ `src/modules/product/gemini.service.ts` sang `src/infrastructure/ai/` để đồng bộ cấu trúc với `storage`, `payment`, `shipping`.

## 4. Duyệt sản phẩm tự động bằng AI
- Chạy cron lấy các sản phẩm đang chờ duyệt, dùng AI đánh giá nội dung và ảnh để hỗ trợ tự động duyệt bài.
- Xác định tiêu chí duyệt, cách xử lý trường hợp AI không chắc chắn hoặc gặp lỗi và thông báo kết quả trước khi triển khai.
