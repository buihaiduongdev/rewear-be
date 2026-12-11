# Frontend Issue Backlog (từ thay đổi Backend)

Danh sách các thay đổi API từ `rewear-be` cần tạo issue cho `rewear-fe` sau khi PR backend được merge.

## Sau khi merge `refactor/review-checkout` — gọn schema báo giá ship checkout

- Response của `POST /api/checkouts/:id/shipping-quotes`:
  - Bỏ 2 trường nội bộ `environment` (`SANDBOX`) và `parcelMethod` (`BOUNDING_STACK_V1`).
  - `status` (cả tổng lẫn từng `orders[].status`) thống nhất 1 cặp đối lập **`AVAILABLE`** | **`UNAVAILABLE`** (thay `READY` / `PARTIAL` / `QUOTED`).
  - `reason` bỏ `ADDRESS_MAPPING_UNAVAILABLE`.
- Generate lại Orval (`src/shared/api/zod-generated/checkout/checkout.ts`, `src/shared/api/models/index.ts`).
- Cập nhật `src/features/checkout/utils/shipping-estimate-state.ts` (đổi `'READY'`/`'PARTIAL'`/`'QUOTED'` → `'AVAILABLE'`) và cập nhật mock/assertion trong `tests/shipping-estimate.test.tsx`, `tests/checkout-payments.test.tsx`, `tests/cypress/e2e/shipping-quote.cy.ts`.

## Sau khi merge `refactor/review-checkout` — rút gọn `CHECKOUT_STATUS` còn 4 trạng thái

- `Checkout.status` rút từ 6 trạng thái (`HELD`, `EMPTY`, `PAID`, `COD_PLACED`, `CANCELLED`, `EXPIRED`) xuống 4 trạng thái: **`HELD`**, **`COMPLETED`**, **`CANCELLED`**, **`EXPIRED`**.
- `POST /api/checkouts` khi không còn sản phẩm nào khả dụng sẽ trả **409 Conflict** (`No available items to checkout`) thay vì tạo checkout `EMPTY`.
- Generate lại Orval và đổi fallback `data?.status ?? 'EMPTY'` trong `src/features/checkout/hooks/use-checkout-page.ts` (dòng 203).

## Sau khi merge `refactor/cleanup-lint-patterns` — gỡ cổng thanh toán MoMo (chỉ giữ PayOS)

- Backend đã bỏ route `POST /checkouts/:id/payments/momo`, `POST /payments/momo/ipn`, enum `PAYMENT_PROVIDER.MOMO`, `ORDER_PAYMENT_METHOD.MOMO`, và `PAYMENT_REFUND_RESOLUTION.MOMO_REFUND`.
- Generate lại Orval và gỡ lựa chọn/UI thanh toán MoMo trong `CheckoutPage.tsx`, `checkout-payment.api.ts`, `use-online-checkout-payment.ts`, `payment-session.ts`, `payment-rejection.ts`, `admin-refunds-api.ts`.

## Bỏ `PaymentRefund` & hoàn tiền thanh toán muộn trực tiếp vào ví (`refactor/simplify-payment-module`)
- Gỡ màn Admin xử lý hoàn tiền thanh toán muộn (`GET /admin/payments/refunds`, `POST /admin/payments/refunds/:id/resolve`, `admin-refunds-api.ts`, `use-admin-payment-refunds.ts`) vì webhook PayOS tự cộng thẳng vào ví buyer ngay trong transaction.
- Cập nhật `PaymentReturnPage.tsx` không đọc `payment.refunds` (dùng thẳng `payment.state === 'REFUNDED'`).
- Đổi field `paymentRefundId` → `paymentId` trong `wallet-api.ts` (lịch sử `WalletCredit`).
