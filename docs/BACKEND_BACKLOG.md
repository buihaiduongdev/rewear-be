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

## 5. Tinh gọn luồng vận đơn GHN & xác minh giao hàng (`order`, `shipment`, `dispute`)
- **Đơn giản hóa cấu hình GHN:** Chỉ dùng `GHN_BASE_URL` (staging dùng `dev-online-gateway.ghn.vn`, lên prod chỉ đổi domain sang `online-gateway.ghn.vn`), bỏ các cờ rườm rà như `GHN_SANDBOX_ENABLED` / `GHN_BOOKING_ENABLED`.
- **Webhook GHN (`POST /webhooks/ghn`):** Check secret xong cập nhật thẳng status + `deliveredAt` lên `Order`/`Shipment`, bỏ bước gọi ngược API GHN đối chiếu lại.
- **Đẩy trạng thái đơn khi demo (vì GHN sandbox đóng trang shipper test):** Cho Admin/Swagger gọi thẳng vào cùng 1 hàm xử lý cập nhật trạng thái vận đơn (`picked` → `delivering` → `delivered` → `returned`), không tách nhánh thật/giả.
- **Bỏ cơ chế `order_delivery_verifications` & màn Admin duyệt tay giờ giao** (tránh mở rộng theo hướng PR #103 / FE PR #55): chỉ cần lưu `deliveredAt` + `deliveryEvidence` (URL ảnh shipper giao hàng) trên `Order` và tính hạn khiếu nại 72 giờ từ mốc `deliveredAt` (vẫn cho khiếu nại trong 72h sau khi buyer bấm `Completed`).
- **Tạo vận đơn chiều trả (`Issue #105`):** Nếu triển khai thì chỉ cần 1 endpoint gọi GHN tạo vận đơn thẳng + giữ fallback dán mã tay khi lỗi; bỏ cơ chế phòng thủ recovery / chặn gắn mã khi trạng thái booking chưa rõ.

## 6. Mở rộng tính năng AI (`AiInfrastructureService`)
- **Cảnh báo lọc rác kiểm duyệt listing (Admin Moderation):** Khi seller gửi duyệt sản phẩm, chạy AI gắn cờ cảnh báo (lọt SĐT/link ngoài, mô tả mâu thuẫn tình trạng/lỗi, nghi hàng cấm/spam) vào mục cảnh báo để admin xem trước, **không tự động từ chối (reject)**.
- **Tóm tắt hồ sơ khiếu nại cho Admin (`/admin` disputes):** Gom ghi chú mở case và chuỗi tin nhắn buyer–seller thành 3–4 gạch đầu dòng ngắn để admin nắm nhanh bối cảnh trước khi phán quyết.
- **Tóm tắt đánh giá shop cho Buyer (`/shops/[id]`):** Tổng hợp 2–3 ý chính từ các review gần nhất của shop (chất lượng hàng, đóng gói, tốc độ giao) để người mua xem nhanh độ uy tín.

## 7. Cho phép Buyer rút / huỷ khiếu nại khi chưa có phán quyết (`dispute`)
- Bổ sung endpoint cho buyer tự rút `DisputeIssue` khi issue còn đang `ACTIVE` (chưa có quyết định của Admin): cập nhật trạng thái issue/case, xử lý nhả escrow hold và chuyển lại luồng settlement đơn hàng tương ứng nếu không còn issue nào đang mở.
- Đồng bộ nút "Withdraw / Cancel dispute" bên FE (`BuyerDisputePanel`).
