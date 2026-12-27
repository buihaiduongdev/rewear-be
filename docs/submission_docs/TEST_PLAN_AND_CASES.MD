# KẾ HOẠCH KIỂM THỬ VÀ BỘ CA KIỂM THỬ (TEST PLAN & TEST CASES)

- **Tên đề tài:** Xây dựng Hệ thống Website bán quần áo đã qua sử dụng (**Re.wear**)
- **Mã đề tài:** 358 · **Khoa:** Công nghệ Thông tin · **Khóa:** 2023 – 2027
- **Giảng viên hướng dẫn:** ThS. Nguyễn Minh Đạo
- **Nhóm sinh viên thực hiện (đóng góp 50% – 50%):**
  1. **Bùi Hải Dương** — MSSV: `23110197` (Full-stack Developer — `FEAT-01` → `FEAT-05`, kiểm thử hệ thống, UI/FE & tổng hợp kế hoạch kiểm thử)
  2. **Bùi Thành Tâm** — MSSV: `23110310` (Full-stack Developer — `FEAT-06` → `FEAT-10`, kiểm thử tích hợp/E2E thanh toán, COD, đơn hàng, khiếu nại, ví & UAT)
- **Phạm vi đối chiếu:** `LIST_TASK.MD`, `COMMITMENT_STEP3.MD`, `rewear-be` (`main`, commit `855b7b3`) & `rewear-fe` (`main`, commit `586a708`)
- **Cập nhật lần cuối:** 19/12/2026

---

## 1. MỤC TIÊU VÀ PHẠM VI KIỂM THỬ

### 1.1. Mục tiêu
1. Xác minh toàn bộ 10 phân hệ nghiệp vụ cam kết (`FEAT-01` đến `FEAT-10` trong `COMMITMENT_STEP3.MD`) vận hành chính xác, nhất quán từ giao diện (Frontend) đến cơ sở dữ liệu (PostgreSQL) và các dịch vụ tích hợp ngoài (GHN Sandbox, PayOS, Cloudflare R2, Gemini AI).
2. Chứng minh các thuộc tính an toàn cốt lõi của thương mại đồ secondhand đơn chiếc:
   - Chống tranh chấp mua trùng (Race Condition) khi nhiều người cùng thanh toán 1 sản phẩm (`KPI-01`).
   - Toàn vẹn dòng tiền ký quỹ Escrow 72 giờ, đối soát COD, hoàn tiền ví nội bộ và xu thưởng (`KPI-03`).
   - Phân quyền chặt chẽ giữa 4 vai trò: Guest, Buyer, Seller (Owner / Staff RBAC) và Admin.
3. Đảm bảo chất lượng mã nguồn tự động hóa trên GitHub CI (`0` lỗi lint/typecheck, `100%` test pass trên nhánh `main` — `KPI-04`).

### 1.2. Phạm vi không kiểm thử (Out of Scope)
- Thanh toán thẻ quốc tế (Stripe/Visa/Mastercard), đấu giá trực tiếp (Live Bidding), voucher riêng từng shop và nhận diện thương hiệu bằng Computer Vision (theo mục 2.2 `COMMITMENT_STEP3.MD`).
- Kiểm thử tải sản xuất (Production stress test) trên cổng thanh toán/vận chuyển thật (sử dụng môi trường Sandbox & Shipper Simulator `/demo/shipper`).

---

## 2. CHIẾN LƯỢC VÀ KIẾN TRÚC KIỂM THỬ (TEST PYRAMID)

Hệ thống áp dụng chiến lược kiểm thử đa tầng (Test Pyramid) kết hợp kiểm thử tự động trên CI và kiểm thử E2E thủ công theo kịch bản người dùng:

| Tầng kiểm thử | Công cụ & Môi trường | Phạm vi kiểm chứng | Số lượng hiện có |
| --- | --- | --- | --- |
| **Static Analysis (BE & FE)** | Oxlint, ESLint, Prettier, TypeScript (`tsc --noEmit`), GitGuardian | Quy chuẩn mã nguồn, kiểu dữ liệu, kiểm soát hợp đồng OpenAPI–Orval, phát hiện lộ secret | 0 lỗi trên cả 2 repo |
| **BE Unit & Policy Tests** | Jest (`test/unit/`), Node Test Runner (`test/payment-*.node.test.mjs`) | Máy trạng thái XState, chính sách giá/xu/hoàn tiền, Zod schema, adapter GHN/R2, outbox | **64** Jest suites + **5** Node suites |
| **BE Integration Tests** | Jest + PostgreSQL 16 + Redis 7 (`test/integration/`) | Giao dịch DB nguyên tử, khóa bi quan (`pessimistic_write`), unique index chống ghi trùng, seed dữ liệu | **27** suites |
| **BE HTTP E2E Tests** | Jest + Supertest (`test/e2e/`) | Toàn bộ luồng REST API xuyên suốt (Auth → Listing → Cart → Checkout → Payment/COD → Shipment → Dispute → Payout) | **12** suites |
| **FE Unit & Property-Based Tests** | Vitest + `fast-check` (`tests/unit/`) | Hàm thuần (lọc đơn, ước tính giao hàng, kiểm tra URL/form, proxy policy) với dữ liệu sinh ngẫu nhiên | **8** suites |
| **FE Component & Integration Tests** | Vitest + React Testing Library + jsdom (`tests/integration/`) | Tương tác UI theo vai trò Buyer (17), Seller (8), Admin (6), Shared (6) với mock API theo hợp đồng Orval | **37** suites |
| **FE Browser E2E (Cypress)** | Cypress (`tests/cypress/e2e/`) | Luồng trình duyệt thật: Trang chủ, Giỏ hàng, Địa chỉ checkout, Báo giá vận chuyển, Kho lấy hàng | **6** specs |
| **Manual Cross-Role E2E** | Trình duyệt + Seed DB (`pnpm seed:reset`) | Kịch bản liên vai trò Buyer ↔ Seller ↔ Admin + giả lập vận đơn `/demo/shipper` | 2 luồng xuyên suốt + 35 route |

---

## 3. MÔI TRƯỜNG VÀ DỮ LIỆU KIỂM THỬ

- **Backend:** NestJS 11, PostgreSQL 16, Redis 7, TypeORM, BullMQ, Node.js 24 (CI) / Docker (Kiri).
- **Frontend:** Next.js 16, React 19, TanStack Query, NextAuth, Orval OpenAPI client.
- **Tài khoản dữ liệu mẫu (`pnpm -C rewear-be seed:reset`):**
  - **Admin:** `admin@demo.dev`
  - **Buyer:** `buyer@demo.dev` (và `buyer-2@demo.dev` đang bị hạn chế COD do huỷ đơn 5 lần/48h)
  - **Seller Owner:** `shop@demo.dev` (Second Story), `shop-2@demo.dev` (The Vintage Edit), `shop-3@demo.dev` (Little Wardrobe)
  - **Seller Staff (RBAC):** `staff@demo.dev` (Second Story)
- **Nguyên tắc cô lập dữ liệu test:** Bộ integration/E2E backend bắt buộc chạy trên cơ sở dữ liệu tách biệt `rewear_test` (`DB_NAME=rewear_test`), chặn tuyệt đối việc chạy nhầm vào DB phát triển.

---

## 4. MA TRẬN TRUY VẾT PHÂN CÔNG & CA KIỂM THỬ (TRACEABILITY MATRIX)

Ánh xạ trực tiếp từ `LIST_TASK.MD` (`FEAT-01` → `FEAT-10` & các mã Use Case) sang bộ ca kiểm thử `TC-01` → `TC-32`:

| Mã FEAT | Tên Mô-đun (`LIST_TASK.MD`) | Use Cases ánh xạ | Thành viên phụ trách | Mã Test Cases | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| **FEAT-01** | Kiến trúc & Nền tảng hệ thống | System Core | Dương | CI / Static Analysis / Seed | Đạt |
| **FEAT-02** | Tài khoản, Sổ địa chỉ & Shop RBAC | `UC-04`, `UC-05`, `CSH01`, `CSH02` | Dương | `TC-01` → `TC-06` | Đạt |
| **FEAT-03** | Sản phẩm, Danh mục & Gemini AI | `UC-01`, `UC-02`, `UC-03`, `UC-16`, `UC-24` | Dương | `TC-07` → `TC-10` | Đạt |
| **FEAT-04** | Giỏ hàng & Giữ hàng 10 phút | `UC-08`, `UC-09` | Dương | `TC-11` → `TC-13` | Đạt |
| **FEAT-05** | Đóng gói & Vận chuyển GHN Preview | `UC-09`, `UC-19` | Dương | `TC-14` | Đạt |
| **FEAT-06** | Thanh toán trực tuyến (PayOS / MoMo Adapter) | `UC-10` | Tâm | `TC-15`, `TC-16` | Đạt |
| **FEAT-07** | Giao hàng thu hộ COD & Vận đơn GHN | `UC-10`, `UC-19` | Tâm | `TC-18`, `TC-23` | Đạt |
| **FEAT-08** | Đơn hàng State Machine & Escrow 72h | `UC-11`, `UC-19` | Tâm | `TC-20` → `TC-22` | Đạt |
| **FEAT-09** | Khiếu nại, Trả hàng & Admin Phân xử | `UC-12`, `UC-26` | Tâm | `TC-24` → `TC-28` | Đạt |
| **FEAT-10** | Ví hoàn tiền, Rút tiền & Tương tác | `UC-13`, `UC-20`, `UC-FIN-03`, `QTV01` | Tâm | `TC-17`, `TC-19`, `TC-29` → `TC-32` | Đạt |

---

## 5. DANH MỤC CA KIỂM THỬ TRỌNG YẾU (TEST CASES)

### 5.1. Xác thực, Tài khoản & Phân quyền Shop RBAC (`FEAT-01`, `FEAT-02`)

| Mã TC | Phân hệ / Vai trò | Mô tả ca kiểm thử | Kết quả kỳ vọng | Tự động hóa / Minh chứng | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| **TC-01** | Auth / Guest | Đăng ký tài khoản mới, xác thực email qua token (`auth_tokens`), quên & đặt lại mật khẩu | Tạo user, gửi/xác thực token 1 lần (`usedAt`), đổi mật khẩu thành công | `auth.controller.spec.ts`, `auth.test.ts` | PASS |
| **TC-02** | Auth / Multi-role | Đăng nhập email/mật khẩu và kiểm tra tự điều hướng sau login | Buyer về `/`, Seller (có shop) vào `/selling`, Admin vào `/admin`; giữ `callbackUrl` nếu có | `use-login.ts`, `proxy-policy.test.ts` | PASS |
| **TC-03** | Auth / Security | Làm mới phiên bằng refresh token và thu hồi khi đăng xuất | Refresh token hợp lệ cấp access token mới; token đã dùng/thu hồi bị từ chối `401` | `auth.controller.spec.ts` | PASS |
| **TC-04** | User Address | Thêm, sửa, đặt mặc định sổ địa chỉ hành chính Việt Nam (Tỉnh/Quận/Phường) | Validate mã hành chính khớp GHN, lưu địa chỉ mặc định duy nhất | `user-address.service.spec.ts`, `user-address-contract.test.tsx` | PASS |
| **TC-05** | Shop KYC | Chủ shop nộp hồ sơ KYC (ảnh CCCD private), Admin xem qua presigned URL và Duyệt/Từ chối | Ảnh lưu bucket private (không lộ URL public); Admin duyệt kích hoạt trạng thái shop | `test/e2e/shop-kyc.spec.ts`, `seller-kyc.test.tsx` | PASS |
| **TC-06** | Shop RBAC | Chủ shop tạo Role/Permission, mời Staff; Staff thử thao tác ngoài quyền được cấp | Staff chỉ thao tác đúng quyền; hành động vượt quyền bị chặn `403 Forbidden` | `test/integration/shop-rbac.spec.ts`, `seller-settings-and-rbac.test.tsx` | PASS |

### 5.2. Danh mục, Sản phẩm, Gemini AI & Kiểm duyệt (`FEAT-03`)

| Mã TC | Phân hệ / Vai trò | Mô tả ca kiểm thử | Kết quả kỳ vọng | Tự động hóa / Minh chứng | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| **TC-07** | Categories / Admin | Tạo, sửa, bật/tắt danh mục phẳng kèm danh sách số đo bắt buộc | Danh mục lưu đúng slug, yêu cầu số đo áp dụng khi Seller tạo sản phẩm | `category.service.spec.ts`, `admin-moderation-and-categories.test.tsx` | PASS |
| **TC-08** | Listing + AI / Seller | Tạo bản nháp sản phẩm, gọi Gemini AI gợi ý mô tả, nộp duyệt (`PENDING_REVIEW`) | AI trả gợi ý mô tả hợp lệ; sản phẩm chuyển trạng thái chờ duyệt, chưa hiện ở catalog | `product-description.service.spec.ts`, `seller-listing-editor.test.tsx` | PASS |
| **TC-09** | Moderation / Admin | Admin xem snapshot sản phẩm chờ duyệt, thực hiện Approve hoặc Reject kèm lý do | Approve chuyển `ACTIVE` lên sàn; Reject trả về kèm lý do và thông báo Seller | `admin-moderation-and-categories.test.tsx`, `product.service.spec.ts` | PASS |
| **TC-10** | Catalog / Guest | Tìm kiếm instant search (debounce 350ms), lọc Category/Size/Condition/Price/Shop, Sort & phân trang | Query tham số URL (`nuqs`) đồng bộ, trả đúng tập sản phẩm `ACTIVE` | `product-card.test.tsx`, `product-region-filter.test.tsx`, `search-and-form-properties.test.ts` | PASS |

### 5.3. Giỏ hàng, Tạm giữ nguyên tử 10 phút & Vận chuyển GHN (`FEAT-04`, `FEAT-05`)

| Mã TC | Phân hệ / Vai trò | Mô tả ca kiểm thử | Kết quả kỳ vọng | Tự động hóa / Minh chứng | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| **TC-11** | Cart / Buyer | Thêm sản phẩm đơn chiếc vào giỏ hàng; thử thêm trùng cùng 1 sản phẩm | Mỗi cặp `(userId, productId)` chỉ tồn tại 1 dòng (unique constraint), kiểm tra khả dụng theo shop | `cart-page.test.tsx`, `commerce-flow.spec.ts` | PASS |
| **TC-12** | Atomic Hold (`KPI-01`) | 2 người mua cùng khởi tạo checkout cho cùng 1 sản phẩm độc bản đồng thời | Chỉ đúng 1 phiên giữ hàng thành công (`HELD`, TTL 10 phút); phiên còn lại nhận lỗi xung đột (`409`), 0 bán trùng | `test/integration/commerce-flow.spec.ts`, `test/e2e/rewear-commerce-flow.spec.ts` | PASS |
| **TC-13** | Hold Expiry (`KPI-01`) | Phiên checkout quá hạn 10 phút không thanh toán | Worker tự động giải phóng tồn kho về `ACTIVE` và hoàn trả xu đã tạm trừ | `test/integration/coin-core.spec.ts`, `test/integration/payment.spec.ts` | PASS |
| **TC-14** | GHN Quote & Booking | Thiết lập kho lấy hàng shop, tính phí ship GHN tại checkout, tạo vận đơn & in nhãn | Báo giá chính xác theo kích thước/khối lượng; tạo vận đơn sinh `orderCode` GHN hợp lệ | `test/integration/shipment.spec.ts`, `shipping-estimate.test.tsx`, `ghn-connection.test.ts` | PASS |

### 5.4. Thanh toán PayOS, Ví hoàn tiền, Xu thưởng & COD (`FEAT-06`, `FEAT-07`, `FEAT-10`)

| Mã TC | Phân hệ / Vai trò | Mô tả ca kiểm thử | Kết quả kỳ vọng | Tự động hóa / Minh chứng | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| **TC-15** | PayOS Online | Tạo giao dịch PayOS, xử lý webhook/tra soát thành công và tạo đơn hàng | Ghi nhận thanh toán 1 lần (idempotent), chuyển sản phẩm sang `SOLD`, trừ xu thưởng chính xác | `test/integration/payment.spec.ts`, `online-checkout-payment.test.tsx`, `payment-return.test.tsx` | PASS |
| **TC-16** | Late Payment Refund | Thanh toán PayOS xác nhận sau khi phiên giữ hàng 10 phút đã hết hạn | Không tạo đơn trùng; hệ thống tự hoàn tiền vào Ví nội bộ Buyer và ghi nhận ở `/admin/refunds` | `late-payment-refund.spec.ts`, `admin-payment-refunds.test.tsx` | PASS |
| **TC-17** | Wallet Checkout | Thanh toán 100% đơn hàng bằng số dư Ví hoàn tiền (kết hợp dùng Xu tối đa 10%) | Trừ ví trong `wallet_transactions` có ràng buộc duy nhất theo đơn, tạo đơn ngay không qua cổng ngoài | `test/integration/wallet-checkout.spec.ts`, `checkout-payments.test.tsx` | PASS |
| **TC-18** | COD & Abuse Limit | Đặt đơn COD; kiểm tra giới hạn đơn COD đang mở và chặn COD khi buyer hủy nhiều lần liên tục | Đặt đơn COD thành công với `expectedTotal` khớp; vượt ngưỡng hủy bị chặn kèm thông báo rõ | `test/integration/cod.spec.ts`, `test/e2e/cod-shipment.spec.ts` | PASS |
| **TC-19** | Coin Rewards | Đơn hoàn tất không khiếu nại → cộng thưởng xu 0.5%; hủy đơn trước giao → hoàn xu đã tiêu | Sổ cái `coin_transactions` ghi đúng loại `DEBIT`/`REWARD`/`REFUND`, không ghi trùng | `test/integration/coin-core.spec.ts`, `test/integration/coin-rewards.spec.ts`, `wallet-page.test.tsx` | PASS |

### 5.5. Vòng đời đơn hàng, Giao hàng & Quyết toán (`FEAT-08`)

| Mã TC | Phân hệ / Vai trò | Mô tả ca kiểm thử | Kết quả kỳ vọng | Tự động hóa / Minh chứng | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| **TC-20** | Order Acceptance | Seller Accept hoặc Reject đơn trong 24h; đơn quá hạn 24h không xác nhận | Accept chuyển `PREPARING`; Reject/Expired tự hủy, nhả tồn kho, hoàn tiền ví & hoàn xu | `test/e2e/order-acceptance.spec.ts`, `test/integration/order.spec.ts`, `seller-orders.test.tsx` | PASS |
| **TC-21** | Delivery Webhook | Webhook GHN (hoặc `/demo/shipper`) báo `delivered` kèm URL ảnh giao hàng | Đơn chuyển `DELIVERED`, lưu `deliveryEvidence` trên vận đơn, đặt `disputeDeadlineAt` = +72h, FE hiện ảnh giao hàng | `test/integration/shipment.spec.ts`, `buyer-orders.test.tsx` | PASS |
| **TC-22** | Receipt & Settlement | Buyer bấm *Confirm receipt* (`COMPLETED`) hoặc hết 72h không khiếu nại | Hết cửa sổ bảo vệ & đủ điều kiện tài chính → ghi nhận quyết toán (`shop_settlements`) trừ phí sàn vào số dư shop | `test/e2e/order-settlement.spec.ts`, `test/integration/order-settlement.spec.ts` | PASS |
| **TC-23** | COD Reconciliation | Admin đối soát tiền thu hộ COD từ nhà vận chuyển kèm ảnh chứng từ tại `/admin/cod-receipts` | Ghi nhận chứng từ, mở khóa giải ngân cho đơn COD tương ứng và chuyển sang tab History | `test/integration/cod-receipt-history.spec.ts`, `admin-cod-receipts.test.tsx` | PASS |

### 5.6. Khiếu nại, Trả hàng, Kháng cáo & Admin Phân xử (`FEAT-09`)

| Mã TC | Phân hệ / Vai trò | Mô tả ca kiểm thử | Kết quả kỳ vọng | Tự động hóa / Minh chứng | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| **TC-24** | Open Dispute | Buyer mở khiếu nại trong hạn 72h kèm ≥ 1 ảnh/video riêng tư; thử mở sau hạn 72h | Trong hạn tạo khiếu nại thành công, đóng băng quyết toán đơn; ngoài hạn bị từ chối `409` | `test/e2e/dispute.spec.ts`, `test/integration/dispute.spec.ts`, `buyer-orders.test.tsx` | PASS |
| **TC-25** | Dispute Conversation | Seller phản hồi + gửi ảnh đối chứng; Buyer/Seller/Admin xem ảnh qua lightbox riêng tư | Presigned URL chỉ cấp cho đúng bên liên quan đơn hàng hoặc Admin; người lạ nhận `403` | `test/integration/dispute.spec.ts`, `admin-workspace-and-disputes.test.tsx` | PASS |
| **TC-26** | Admin Ruling & SLA | Admin gia hạn SLA (3 → 5 ngày làm việc có lý do), ra phán quyết hoàn tiền / hoàn hàng / từ chối | Cập nhật trạng thái issue, mở cửa sổ kháng cáo 2 ngày làm việc, không cho gia hạn lần 2 | `test/integration/dispute-adjudication.spec.ts`, `admin-workspace-and-disputes.test.tsx` | PASS |
| **TC-27** | Return & Refund | Phán quyết yêu cầu trả hàng → tạo nhãn hoàn hàng GHN → cập nhật hoàn tất → thực thi hoàn tiền | Tiền hoàn cộng vào Ví Buyer (`wallet_transactions`), trừ sổ cái shop tương ứng, không hoàn trùng | `test/integration/dispute-returns.spec.ts`, `test/integration/dispute-refunds.spec.ts` | PASS |
| **TC-28** | Appeal | Buyer hoặc Seller nộp kháng cáo 1 lần trong hạn 2 ngày làm việc; Admin ra phán quyết cuối | Chỉ cho phép kháng cáo 1 lần; phán quyết cuối khóa trạng thái và cho phép thực thi tài chính | `test/integration/dispute-appeals.spec.ts` | PASS |

### 5.7. Rút tiền Shop & Tương tác xã hội (`FEAT-10`)

| Mã TC | Phân hệ / Vai trò | Mô tả ca kiểm thử | Kết quả kỳ vọng | Tự động hóa / Minh chứng | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| **TC-29** | Seller Withdrawal | Seller thêm tài khoản ngân hàng, gửi yêu cầu rút tiền khả dụng; Admin tải lên ảnh UNC và xác nhận | Khóa số dư khả dụng khi tạo yêu cầu; Admin xác nhận hoàn tất cập nhật trạng thái & hiển thị UNC | `test/e2e/wallet-payouts.spec.ts`, `test/integration/shop-payouts.spec.ts`, `seller-funds.test.tsx`, `admin-payouts.test.tsx` | PASS |
| **TC-30** | Ratings | Buyer đánh giá Shop 1–5 sao (kèm ảnh/video) sau khi đơn đã giao; Seller phản hồi 1 lần | Chặn đánh giá đơn chưa giao/đã hủy trước giao; điểm trung bình shop cập nhật chính xác | `test/e2e/ratings.spec.ts`, `test/integration/ratings.spec.ts`, `shop-report-and-rating.test.tsx` | PASS |
| **TC-31** | Chat & Notifications | Buyer–Shop nhắn tin 1–1 (kèm ảnh); tạo đơn/khiếu nại phát thông báo realtime (SSE) & email | Tin nhắn đồng bộ 2 chiều; thông báo phân biệt đúng vai trò Buyer vs Seller để điều hướng chính xác | `test/e2e/chat.spec.ts`, `test/e2e/notifications.spec.ts`, `messages.test.tsx`, `notifications-and-social.test.tsx` | PASS |
| **TC-32** | Wishlist, Follow & Report | Thêm/bỏ Wishlist, Follow/Unfollow shop, gửi báo cáo vi phạm kèm ảnh bằng chứng | Trạng thái lưu đúng theo user; Admin tải bằng chứng báo cáo qua presigned URL riêng tư | `test/e2e/shop-follows.spec.ts`, `test/e2e/violation-reports.spec.ts`, `wishlist.test.tsx`, `followed-shops.test.tsx` | PASS |

---

## 6. KẾT QUẢ THỰC THI TỰ ĐỘNG & MINH CHỨNG CI/CD

### 6.1. Tổng hợp kết quả kiểm thử tự động (tính đến 27/12/2026)

| Repository | Nhánh / Commit | Workflow CI | Linter & Typecheck | Kết quả bộ Test | Trạng thái CI |
| --- | --- | --- | --- | --- | --- |
| **`rewear-be`** | `main` (`635a328`) | `.github/workflows/ci.yml` (`verify`) | `oxlint` 0 lỗi, `prettier` pass, `tsc` 0 lỗi, `nest build` pass | **103/103** Jest suites (**584/584 tests PASS** trên CI; coverage `coverage_report.json` chốt ở mốc `581/581`) | **SUCCESS** |
| **`rewear-fe`** | `main` (`201c675`) | `.github/workflows/ci.yml` (`FE checks`) | `tsc --noEmit` 0 lỗi, `eslint` 0 lỗi | **45/45** Vitest suites (**266/266 tests PASS**) | **SUCCESS** |
| **`rewear-fe` (Local E2E)** | `docs/cleanup-stale-notes` | Local (`cypress run --browser electron`) | `test:e2e:typecheck` 0 lỗi | **6/6** Cypress specs (**9/9 tests PASS** với BE seed local) | **PASS (Local)** |

> *Ghi chú: 12 bộ kiểm thử E2E HTTP phía backend (Supertest) đã chạy tự động trên GitHub Actions CI. Riêng 6 kịch bản Cypress E2E phía frontend (9/9 ca đạt) được thực thi cục bộ với backend seed và trình duyệt Electron; nhóm chưa tích hợp Cypress vào CI nhằm tránh phải dựng đồng thời PostgreSQL, Redis, backend và frontend trên cùng runner gây chậm và thiếu ổn định.*

### 6.2. Đối chiếu tiến độ đạt 5 KPI cam kết (`COMMITMENT_STEP3.MD`)

| Mã KPI | Tiêu chí kiểm chứng | Trạng thái hiện tại | Ghi chú hành động còn lại trước 04/01/2027 |
| --- | --- | --- | --- |
| **KPI-01** | Giữ hàng nguyên tử 10 phút chống race condition | **Đạt** (xác minh bằng `commerce-flow.spec.ts` & `rewear-commerce-flow.spec.ts`) | Đính kèm ảnh log chạy test vào báo cáo cuối |
| **KPI-02** | Hiệu năng API (≤ 200ms P95) & FCP (≤ 1.5s) | **Đạt** (k6 Staging P95 `143.98ms` / Local `29.75ms`, 0% lỗi; Lighthouse FCP `1.4s` Staging / `1.1s` Local) | Đã lưu báo cáo, bảng điểm & log gốc tại `quality_reports/PERFORMANCE_REPORT.MD` |
| **KPI-03** | Toàn vẹn thanh toán, Escrow 72h, hoàn tiền ví | **Đạt** (100% pass ở `payment`, `cod`, `order-settlement`, `dispute-refunds`) | Chạy lại 1 lượt demo công khai để chụp minh chứng |
| **KPI-04** | 0 lỗi lint/typecheck, 0 lộ secret, 100% CI pass, coverage ≥ 70% | **Đạt** (`GitGuardian` + `CI` 100% xanh; `103/103` Jest suites (`581/581` tests) đạt **85.94%** Lines, **85.63%** Statements, **78.39%** Functions, **70.81%** Branches) | Đã xuất báo cáo thật tại `quality_reports/coverage_report.json` |
| **KPI-05** | Thực nghiệm người dùng thật (≥ 10 người, SUS ≥ 80) | **Đạt** (14 người dùng ẩn danh + 3 walkthrough; hoàn thành tác vụ cốt lõi `97.6%`; SUS `81.79/100`; 2 vòng cải tiến đã merge) | Đã lưu báo cáo & dữ liệu gốc tại `UAT_USABILITY_REPORT.MD` và `uat_sus_responses.csv` |

---

## 7. NHẬT KÝ LỖI ĐÃ PHÁT HIỆN VÀ KHẮC PHỤC (DEFECT LOG)

Trong quá trình kiểm thử tích hợp, kiểm thử E2E và rà soát trên CI, nhóm đã phát hiện và khắc phục triệt để các lỗi trọng yếu sau (có mã commit/PR minh chứng trực tiếp trên GitHub):

| Mã lỗi | Mức độ | Phân hệ | Mô tả lỗi phát hiện | Nguyên nhân gốc & Cách khắc phục | Minh chứng (PR / Commit) | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- |
| **DEF-01** | High | BE / COD | `POST /api/checkouts/:id/cod` trả về `500 Internal Server Error` ở test E2E `cod-shipment.spec.ts` sau khi chuyển 4 cột hủy/nhận hàng sang đọc từ `order_events` | `CodService.place()` trả về entity `Order[]` thô chưa đi qua pure mapper `toOrderResponse()`, gây lỗi Zod serialization. Đã bổ sung `hydrateOrders()` / `toOrderResponse()` cho cả 4 nhánh return | BE PR #133 (`6648888`) | Đã sửa & Verify |
| **DEF-02** | High | BE / DB Money | Cột tiền nâng lên `bigint` trả về kiểu `string` từ driver `pg` trên các raw query, gây sai phép toán cộng/so sánh | Bổ sung ép kiểu số an toàn cho toàn bộ raw query tiền tệ và `bigintTransformer` trên entity | BE PR #129 (`f2a9193`) | Đã sửa & Verify |
| **DEF-03** | High | BE / Coins | Khi gom bảng xu thưởng, bước hoàn xu checkout chưa kiểm tra chặt trạng thái `HELD` và thiếu đối chiếu tổng chiết khấu xu giữa checkout và đơn con | Bổ sung điều kiện bắt buộc `checkout.status === HELD`, khôi phục đối chiếu tổng `coinDiscount` và gộp 2 hàm trừ xu trùng lặp | BE PR #131 (`92121d8`) | Đã sửa & Verify |
| **DEF-04** | High | BE / Shipment | Hủy vận đơn GHN không đồng bộ đúng trạng thái khi mã vận đơn đã tạo | Chỉnh luồng đối soát hủy vận đơn theo mã vận đơn (`waybill`) và trạng thái GHN thực tế | BE PR #124 (`47856e0`) | Đã sửa & Verify |
| **DEF-05** | Medium | BE / Notifications | Thông báo đơn hàng và khiếu nại dùng chung `entityType`, khiến Seller bấm thông báo bị điều hướng nhầm sang màn Buyer | Tách `entityType` riêng cho thông báo phía Seller và cập nhật điều hướng tương ứng trên FE | BE PR #128 (`01f4038`) | Đã sửa & Verify |
| **DEF-06** | Medium | FE / Reports | Gửi báo cáo vi phạm từ trình duyệt bị chặn CORS | Header `Idempotency-Key` không cần thiết trên request báo cáo gây preflight lỗi; đã gỡ header thừa và đồng bộ contract | FE PR #82 (`90dcc64`) | Đã sửa & Verify |
| **DEF-07** | Medium | FE / Orders | Danh sách đơn hàng Buyer lỗi khi trang yêu cầu giới hạn sát ngưỡng 100 (`limit + 1` vượt max 100 của BE) | Giới hạn `limit` tối đa nhỏ hơn 100 để truy vấn `limit + 1` kiểm tra trang tiếp theo luôn hợp lệ | FE (`3afab84`) | Đã sửa & Verify |
| **DEF-08** | Medium | FE / Seller Orders | Đơn hàng trạng thái `returns` không hiển thị trong bộ lọc đơn của Seller | Bổ sung `returns` vào nhóm lọc `SELLER_ORDER_FILTER_GROUPS` | FE PR #89 (`26ceaa9`) | Đã sửa & Verify |
| **DEF-09** | Low | FE / Dispute Forms | Các form khiếu nại bên Admin & Buyer chỉ hiển thị lỗi validation sau khi bấm Submit | Chuyển cả 4 form khiếu nại sang `mode: 'onTouched'` để báo lỗi sớm ngay khi rời trường nhập liệu | FE PR #93 (`e47fead`) | Đã sửa & Verify |
| **DEF-10** | Low | FE / Workspace Header | Góc phải header của Seller không hiện tên tài khoản trong khi Admin có hiện | `SellerWorkspaceLayout` đọc nhầm `session.user.name` (`undefined`) thay vì `session.user.fullName`; đã đồng bộ qua `WorkspaceShell` dùng chung | FE PR #95 | Đã sửa & Verify |

---

## 8. TIÊU CHÍ NGHIỆM THU TRƯỚC KHI BẢO VỆ (EXIT CRITERIA)

1. `100%` kiểm thử tự động trên GitHub CI ở cả `rewear-be` và `rewear-fe` đạt trạng thái **PASS** (`0` lỗi lint, `0` lỗi TypeScript, `0` lỗi bảo mật).
2. Toàn bộ `0` lỗi mức **Critical / High** còn tồn đọng trong Defect Log.
3. Chạy thông suốt 2 kịch bản E2E xuyên suốt (Happy Path & Dispute Path) trên môi trường Staging công khai không phát sinh lỗi chặn (`Zero Blocker`).
4. Hoàn thiện báo cáo độ phủ mã nguồn (`Jest Coverage`) và báo cáo thực nghiệm người dùng (`UAT_USABILITY_REPORT.MD`).
