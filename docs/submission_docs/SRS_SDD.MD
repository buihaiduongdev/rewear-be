# ĐẶC TẢ YÊU CẦU PHẦN MỀM VÀ THIẾT KẾ HỆ THỐNG (SRS & SDD)

- **Tên đề tài trên hệ thống:** Xây dựng Website bán hàng đã qua sử dụng (Mã đề tài: **358**)
- **Tên đề tài triển khai thực tế:** Xây dựng Hệ thống Website bán quần áo đã qua sử dụng (**Re.wear**)
- **Giảng viên hướng dẫn:** ThS. Nguyễn Minh Đạo
- **Giảng viên phản biện:** ThS. Nguyễn Trần Thi Văn
- **Nhóm sinh viên thực hiện (đóng góp 50% – 50%):**
  1. **Bùi Hải Dương** — MSSV: `23110197` — Nhóm trưởng, phụ trách `FEAT-01` → `FEAT-05`, UI/UX Design System, UML, SRS/SDD và đảm bảo chất lượng (`DOC-01`, `DOC-02`, `DOC-04`, `DOC-05`)
  2. **Bùi Thành Tâm** — MSSV: `23110310` — Thành viên, phụ trách `FEAT-06` → `FEAT-10`, khảo sát người dùng, kiểm thử tích hợp/E2E nghiệp vụ và UAT (`DOC-03`, `DOC-06`)
- **Chuẩn tham chiếu:** IEEE Std 830-1998 (SRS) & IEEE Std 1016-2009 (SDD)
- **Sơ đồ thiết kế đính kèm:** [Bộ 37 sơ đồ UML/ERD (PlantUML & SVG)](../diagrams/README.md)

---

## PHẦN A — ĐẶC TẢ YÊU CẦU PHẦN MỀM (SRS)

### 1. Giới thiệu và Làm rõ Phạm vi Đề tài

#### 1.1. Mục đích tài liệu
Tài liệu mô tả đầy đủ các yêu cầu chức năng (FR), yêu cầu phi chức năng định lượng (NFR), kiến trúc hệ thống, từ điển dữ liệu thực tế và ma trận truy vết của hệ thống **Re.wear** trước kỳ bảo vệ ngày **04/01/2027**.

#### 1.2. Giải trình phạm vi tên đề tài
Trên cổng quản lý đề tài, tên gọi tổng quát là *"Xây dựng Website bán hàng đã qua sử dụng"*. Trong quá trình phân tích nghiệp vụ và khảo sát nhu cầu người dùng tại TP.HCM (`SURVEY_EVIDENCE.MD`), nhóm thống nhất **tập trung chuyên sâu vào ngành hàng thời trang/quần áo đã qua sử dụng (Secondhand Fashion — Re.wear)** vì các lý do kỹ thuật sau:
- **Đặc thù hàng đơn chiếc (`stock = 1`):** Mỗi sản phẩm secondhand là duy nhất, không nhân bản tồn kho theo size/màu như hàng mới, đòi hỏi cơ chế giữ hàng 10 phút và khóa bi quan chống mua trùng.
- **Chuẩn hóa đóng gói & cước vận chuyển:** Nhóm ngành thời trang (Áo, Quần, Váy, Áo khoác, Giày, Phụ kiện) cho phép chuẩn hóa bảng kích thước/khối lượng kiện hàng gửi GHN theo từng shop mà không phát sinh biến thể hàng hóa cồng kềnh.
- **Kiểm soát rủi ro sau giao hàng:** Độ mới, lỗi rách/ố bẩn hoặc giao nhầm món được giải quyết bằng quy trình ký quỹ **Escrow 72 giờ** và khiếu nại kèm video mở hộp (unbox).
- **Đối chiếu cam kết giữa kỳ & thực tế triển khai:** Thanh toán trực tuyến áp dụng `Payment Gateway Adapter` (cam kết ban đầu ưu tiên MoMo Sandbox / dự phòng PayOS, bản triển khai thử nghiệm hiện dùng **PayOS**); cơ chế *Escrow 72 giờ* và ví nội bộ vận hành trên sổ cái thử nghiệm (kết hợp GHN Sandbox và `/demo/shipper`), không giữ tiền pháp lý ngoài thực tế.

#### 1.3. Đối tượng sử dụng (Actors)
| Tác nhân | Mô tả vai trò & Quyền hạn chính | Sơ đồ Use Case tham chiếu |
| --- | --- | --- |
| **Guest** (Khách vãng lai) | Xem trang chủ, tìm kiếm, lọc sản phẩm, xem chi tiết món đồ và gian hàng công khai; bắt buộc đăng nhập để thêm giỏ hoặc đặt mua. | `uml/use-case/guest-browsing.puml` (Hình 3.2) |
| **Buyer** (Người mua) | Quản lý hồ sơ và sổ địa chỉ 3 cấp; giỏ hàng đa shop; đặt hàng với PayOS/MoMo/Ví/COD và Xu; theo dõi vận đơn; xác nhận nhận hàng; gửi khiếu nại/trả hàng; chat và đánh giá shop. | `uml/use-case/buyer-checkout-and-payment.puml` (Hình 3.3), `buyer-orders-and-after-sales.puml` (Hình 3.4) |
| **Seller** (Owner / Manager / Staff) | Đăng ký mở shop kèm KYC và tài khoản ngân hàng; cấu hình kho lấy hàng GHN; đăng/sửa tin (có Gemini AI gợi ý mô tả); xác nhận/đóng gói/đặt vận đơn; quản lý nhân viên qua Shop RBAC; theo dõi sổ cái và yêu cầu rút tiền. | `uml/use-case/seller-product-management.puml` (Hình 3.5), `seller-order-fulfillment.puml` (Hình 3.6), `shop-owner-management.puml` (Hình 3.7) |
| **Admin** (Quản trị viên sàn) | Kiểm duyệt shop (KYC) và tin đăng (mới/chỉnh sửa); quản lý danh mục phẳng; tra cứu toàn bộ đơn hàng & báo cáo vi phạm; phân xử tranh chấp; đối soát biên nhận COD từng đợt; duyệt lệnh rút tiền và hoàn tiền lỗi. | `uml/use-case/admin-moderation-and-verification.puml` (Hình 3.8), `admin-disputes-and-finance.puml` (Hình 3.9) |

---

### 2. Yêu cầu Chức năng theo Phân hệ (`FEAT-01` → `FEAT-10`)

#### 2.1. `FEAT-01` & `FEAT-02`: Nền tảng, Xác thực, Địa chỉ & Phân quyền Shop RBAC
- **FR-01 (Xác thực & Phiên):** Hỗ trợ đăng ký/đăng nhập email + mật khẩu (băm `argon2`), Google OAuth, JWT Access/Refresh Token và đồng bộ phiên Next.js (`seq/email-login.puml` — Hình 4.6).
- **FR-02 (Sổ địa chỉ 3 cấp):** Quản lý địa chỉ nhận hàng theo bộ dữ liệu hành chính Việt Nam (Tỉnh/Thành, Quận/Huyện, Phường/Xã) đồng bộ mã GHN (có cache danh mục địa giới 24 giờ), đánh dấu địa chỉ mặc định.
- **FR-03 (Onboarding Shop & KYC):** Mỗi tài khoản chỉ tham gia tối đa 1 shop tại một thời điểm (`SHOP-MEMBER-SESSION-03`). Đăng ký mở shop yêu cầu hồ sơ KYC, địa chỉ kho lấy hàng và tài khoản ngân hàng nhận tiền của Owner ngay từ bước tạo (`SHOP-BANK-SESSION-01`).
- **FR-04 (Shop RBAC):** Chỉ Owner mới được mời/gỡ nhân viên, tạo/sửa role tùy chỉnh và gán nhiều role; quyền hiệu lực là phép hợp `Set(permissions)` (`SHOP-RBAC-SESSION-04`, `05`).

#### 2.2. `FEAT-03`: Sản phẩm, Danh mục, Gemini AI & Kiểm duyệt
- **FR-05 (Danh mục & Lọc đa tiêu chí):** Danh mục phẳng 1 cấp tối ưu cho thời trang secondhand; bộ lọc theo danh mục, khoảng giá, kích thước, tình trạng độ mới, khu vực tỉnh/thành shop và từ khóa tìm kiếm (`search`).
- **FR-06 (Đăng tin & Gemini AI):** Người bán nhập thông tin cơ bản và gọi **Google Gemini AI** gợi ý mô tả sản phẩm; ảnh tải trực tiếp lên **Cloudflare R2** qua Presigned URL.
- **FR-07 (Kiểm duyệt tin đăng & Sửa tin):** Tin đăng mới hoặc tin đã duyệt nhưng có chỉnh sửa nội dung/giá đều chuyển trạng thái chờ Admin duyệt và tạm ẩn trên Marketplace cho đến khi được chấp thuận (`uml/state/product-lifecycle.puml` — Hình 3.14; `seq/product-listing-and-moderation.puml` — Hình 4.7).

#### 2.3. `FEAT-04` & `FEAT-05`: Giỏ hàng, Giữ hàng 10 phút & Báo cước GHN
- **FR-08 (Giỏ hàng đơn chiếc):** Tự động đánh dấu/loại bỏ món không còn khả dụng khi có người khác mua; hỗ trợ thêm nhanh vào giỏ từ thẻ sản phẩm desktop (ẩn với món đã bán hoặc thuộc shop của chính người dùng).
- **FR-09 (Checkout đa shop & Giữ hàng 10 phút):** Gom nhiều shop vào 1 phiên checkout với 1 địa chỉ nhận chung (`CHECKOUT-REVIEW-02`); áp dụng khóa bi quan giữ hàng trong **10 phút** chống race condition (`HOLD-REVIEW-01`); lưu snapshot địa chỉ và thông số sản phẩm bất biến.
- **FR-10 (Báo cước vận chuyển GHN):** Quy chuẩn kích thước/cân nặng kiện hàng theo loại trang phục; tính phí vận chuyển riêng cho từng kiện shop qua GHN Sandbox API (có cơ chế fallback khi Sandbox gián đoạn) (`seq/checkout-and-shipping-quote.puml` — Hình 4.8).

#### 2.4. `FEAT-06` & `FEAT-07`: Thanh toán Trực tuyến, Ví & Giao hàng COD
- **FR-11 (Thanh toán đa phương thức):** Hỗ trợ thanh toán toàn phần qua **Cổng thanh toán trực tuyến** theo kiến trúc Payment Gateway Adapter (cam kết thiết kế cho MoMo Sandbox và cổng dự phòng PayOS/VNPay; bản chạy thử hiện tại tích hợp **PayOS**), **Ví hoàn tiền nội bộ** (khi số dư ví đủ 100% tổng checkout — `WALLET-SESSION-01`), hoặc **COD** (giới hạn tối đa số đơn COD đang hoạt động để chống lạm dụng).
- **FR-12 (Áp dụng Xu thưởng):** Cho phép dùng Xu giảm tối đa **10% tiền hàng** (không tính phí ship), phân bổ tỷ trọng đều theo từng đơn shop trong cùng checkout (`COIN-SESSION-02`).
- **FR-13 (Xử lý đơn 24h & Vận đơn GHN):** Sau khi thanh toán thành công (hoặc tạo đơn COD), Seller có **24 giờ** xác nhận đơn; quá hạn hệ thống tự động hủy đơn và hoàn toàn bộ giá trị đơn vào ví Buyer (`SELLER-SESSION-02`, `REFUND-SESSION-02`). Seller đặt vận đơn GHN hoặc thao tác qua Shipper Simulator (`/demo/shipper`) khi Sandbox gặp sự cố (`seq/order-fulfillment-and-shipment-sync.puml` — Hình 4.10).
- **FR-14 (Đối soát COD từng đợt):** Admin ghi nhận biên nhận tiền thu hộ COD từ nhà vận chuyển (hỗ trợ nhận một phần, nhận đủ, chống nhập vượt hoặc trùng mã tham chiếu) trước khi mở khóa tiền quyết toán cho Seller (`uml/class/cod-reconciliation-and-shop-finance.puml` — Hình 4.5).

#### 2.5. `FEAT-08`, `FEAT-09`, `FEAT-10`: Escrow 72h, Khiếu nại, Ví, Rút tiền & Tương tác
- **FR-15 (Vòng đời đơn & Escrow 72 giờ):** Quản lý chuyển trạng thái đơn hàng chặt chẽ bằng máy trạng thái XState (`uml/state/order-lifecycle.puml` — Hình 3.13). Sau khi đơn đạt `DELIVERED` kèm bằng chứng giao hàng, hệ thống giữ tiền **72 giờ** trước khi quyết toán vào số dư khả dụng của shop (trừ trường hợp có khiếu nại đang mở hoặc chưa đối soát COD).
- **FR-16 (Khiếu nại, Trả hàng & Admin phân xử):** Buyer gửi khiếu nại trong hạn 72h kèm ảnh/video mở hộp theo từng món/vấn đề; hỗ trợ tự thỏa thuận 2 bên (Buyer tự rút khiếu nại để hệ thống quyết toán ngay cho shop, hoặc Seller tự chấp nhận hoàn tiền trực tiếp / yêu cầu trả hàng hoàn tiền kèm tự cấp mã vận đơn hoàn và khấu trừ phí ship chiều về vào số dư shop); nếu cần phân xử, Admin xử lý với SLA 3–5 ngày và cửa sổ kháng cáo 2 ngày (`uml/activity/dispute-return-and-refund.puml` — Hình 3.12; `seq/dispute-return-and-refund.puml` — Hình 4.11).
- **FR-17 (Ví nội bộ, Rút tiền Shop, Quản trị rủi ro & Tương tác):** Ví Buyer chỉ nhận tiền hoàn và chi tiêu nội bộ, không nạp/rút (`WALLET-SESSION-03`, `04`). Seller theo dõi sổ cái minh bạch (doanh thu, phí nền tảng, hoàn tiền, phí ship hoàn hàng) và tạo yêu cầu rút tiền để Admin duyệt kèm ảnh ủy nhiệm chi (UNC) (`seq/cod-reconciliation-settlement-and-payout.puml` — Hình 4.12). Admin theo dõi chỉ số cảnh báo hoàn COD theo Buyer, số lượng khiếu nại theo Shop và khóa/mở tài khoản hoặc shop vi phạm. Hỗ trợ Chat 1-1 Buyer–Shop (ảnh, video, thẻ sản phẩm/đơn), Đánh giá shop 1–5 sao, Thông báo và Báo cáo vi phạm.

---

### 3. Yêu cầu Phi chức năng Định lượng (5 NFRs)

| Mã NFR | Thuộc tính chất lượng | Chỉ tiêu định lượng cam kết | Cơ chế đảm bảo & Minh chứng kiểm chứng |
| --- | --- | --- | --- |
| **NFR-01** | **Tính toàn vẹn giao dịch & Chống tranh chấp (Concurrency)** | **0%** ca bán trùng (double-selling) đối với sản phẩm đơn chiếc (`stock = 1`) dưới tải đồng thời; giữ hàng đúng **10 phút** (`600s`). | Khóa bi quan PostgreSQL (`pessimistic_write`) khi chuyển trạng thái sản phẩm sang `RESERVED`; unique index chống ghi trùng đơn/thanh toán; kiểm chứng bởi test tích hợp `test/integration/` và `KPI-01`. |
| **NFR-02** | **Độ tin cậy tài chính & Phản hồi sự cố (Reliability)** | **0%** chênh lệch sổ cái ví/xu/quyết toán; **100%** sự kiện ngoài DB được đảm bảo giao nhận tối thiểu 1 lần (*at-least-once*) qua Outbox. | Giao dịch DB nguyên tử (`DataSource`/`manager.transaction`); bảng `outbox_events` + `event_deliveries` kết hợp BullMQ retry; đối soát 100% giá trị tiền + xu khi hủy/hoàn đơn. |
| **NFR-03** | **Hiệu năng & Khả năng đáp ứng (`KPI-02`)** | Thời gian phản hồi API cốt lõi P95 **≤ 200 ms**; First Contentful Paint (FCP) Frontend **≤ 1.5 s**; Uptime hệ thống **≥ 99.5%**; giao diện responsive trên Desktop (`≥ 1280px`) và Mobile (`375px`). | Đánh chỉ mục PostgreSQL trên các khóa lọc/trạng thái; Redis cache dữ liệu địa giới hành chính 24 giờ; phân trang chuẩn hóa qua `nestjs-paginate`; đo kiểm bằng NestJS logging interceptor và Lighthouse/k6. |
| **NFR-04** | **Bảo mật & Phân quyền (Security)** | **0** bí mật (secret/key) lộ trong lịch sử Git; mật khẩu băm `argon2`; Rate Limit bảo vệ API; **100%** endpoint nhạy cảm kiểm tra JWT + Role/Shop RBAC Guard. | Zod env validation lúc khởi động; `@nestjs/throttler` giới hạn request; kiểm soát quyền sở hữu theo `userId` và `X-Shop-Id`; quét GitGuardian / kiểm tra `.env` trên CI. |
| **NFR-05** | **Khả năng bảo trì & Chất lượng mã nguồn (`KPI-04`)** | **0** lỗi Oxlint/ESLint/Prettier/TypeScript (`tsc --noEmit`); độ bao phủ kiểm thử mô-đun cốt lõi **≥ 70%**; **100%** CI test pass trước khi merge vào `main`; đồng bộ hợp đồng OpenAPI/Orval. | Pipeline GitHub Actions (`ci.yml`) chạy bắt buộc `lint`, `format:check`, `typecheck`, `build` và `test` với PostgreSQL 16 + Redis 7 trên mọi Pull Request. |

---

## PHẦN B — THIẾT KẾ HỆ THỐNG (SDD)

### 4. Kiến trúc Tổng thể & Mẫu Thiết kế

#### 4.1. Kiến trúc Phân tầng & Tích hợp (`uml/component/system-architecture.puml` — Hình 1.1)
Hệ thống theo mô hình **Client–Server tách biệt**, giao tiếp qua REST API chuẩn hóa bởi **Swagger/OpenAPI** và sinh mã client tự động sang Frontend bằng **Orval**:
- **Frontend (`rewear-fe`):** Next.js 16 App Router, React 19, TanStack Query, React Hook Form + Zod, Tailwind CSS + `shadcn/ui`. Tách lớp rõ `app/` (routes) → `features/` (hooks & UI theo domain) → `shared/` (client sinh tự động, thành phần dùng chung).
- **Backend (`rewear-be`):** NestJS 11 Modular Architecture, TypeORM + PostgreSQL 16, Redis 7 + BullMQ. Chu trình xử lý HTTP chuẩn (`seq/backend-http-request.puml` — Hình 1.3): `Request → Throttler/Cors → JwtAuthGuard/RolesGuard → ZodValidationPipe → Controller → Service/StateMachine → Repository/Transaction → OutboxEvent → Response`.

#### 4.2. Các quyết định kiến trúc trọng tâm
1. **XState v5 State Machine:** Quản lý tập trung quy tắc chuyển trạng thái hợp lệ cho Đơn hàng (`order-lifecycle.puml`) và Hồ sơ khiếu nại (`dispute-case-lifecycle.puml`), ngăn chuyển trạng thái trái quy trình.
2. **Adapter Pattern cho Dịch vụ ngoài:** Tách `interface` + `facade` + `provider` cho Cổng thanh toán (`PayOS` / `MoMo`), Vận chuyển (`GHN Sandbox` + `Shipper Simulator` dự phòng), Lưu trữ (`Cloudflare R2` Presigned URL) và AI (`Google Gemini`).
3. **Transactional Outbox + BullMQ:** Ghi nhận sự kiện nghiệp vụ trong cùng DB transaction với thay đổi trạng thái, sau đó worker đọc `outbox_events` đẩy vào Redis/BullMQ để xử lý gửi mail, thông báo, hủy đơn quá hạn 24h và quyết toán sau 72h.

---

### 5. Từ điển Dữ liệu (Data Dictionary — 50 Thực thể TypeORM)

Cơ sở dữ liệu PostgreSQL hiện tại gồm **50 bảng thực thể** ánh xạ trực tiếp từ mã nguồn `rewear-be/src/modules/*/entities/*.entity.ts`, chia làm 7 nhóm miền (tham chiếu `erd/database-overview.puml` — Hình 4.13):

| Nhóm miền | Danh sách bảng (Entities) | Mô tả trách nhiệm chính | Sơ đồ ERD liên quan |
| --- | --- | --- | --- |
| **1. Tài khoản & Địa giới** | `users`, `auth_tokens`, `user_addresses`, `wishlist_items`, `notifications` | Tài khoản người dùng, token xác thực, sổ địa chỉ 3 cấp (gắn mã GHN), danh sách yêu thích, thông báo theo đối tượng. | `erd/accounts-shops-and-products.puml` (Hình 4.14) |
| **2. Cửa hàng & Shop RBAC** | `shops`, `shop_kycs`, `shop_members`, `shop_invitations`, `shop_roles`, `shop_role_permissions`, `shop_member_role_assignments`, `shop_follows`, `pickup_locations` | Hồ sơ shop, thông tin KYC, phân quyền nhân viên linh hoạt (`Set(permissions)`), lời mời 3 ngày, theo dõi shop và kho lấy hàng GHN. | `erd/accounts-shops-and-products.puml` (Hình 4.14) |
| **3. Danh mục & Sản phẩm** | `categories`, `products`, `media`, `product_media`, `product_moderations` | Danh mục phẳng 1 cấp, thông tin món đồ đơn chiếc + quy chuẩn kiện hàng, metadata ảnh R2 và lịch sử kiểm duyệt tin đăng. | `erd/accounts-shops-and-products.puml` (Hình 4.14) |
| **4. Giỏ hàng, Checkout & Thanh toán** | `cart_items`, `checkouts`, `checkout_orders`, `payment_attempts` | Giỏ hàng theo tài khoản, phiên checkout đa shop giữ hàng 10 phút, snapshot địa chỉ, các lần thanh toán PayOS/Ví/COD. | `erd/checkout-orders-and-shipments.puml` (Hình 4.15) |
| **5. Đơn hàng & Vận chuyển** | `orders`, `order_events`, `shipments` | Đơn hàng theo từng shop, nhật ký chuyển trạng thái đơn, vận đơn GHN chiều đi kèm bằng chứng ảnh giao hàng. | `erd/checkout-orders-and-shipments.puml` (Hình 4.15) |
| **6. Khiếu nại, Tương tác & Báo cáo** | `dispute_cases`, `dispute_issues`, `dispute_decisions`, `dispute_returns`, `dispute_refund_credits`, `dispute_appeals`, `dispute_messages`, `shop_ratings`, `chat_conversations`, `chat_messages`, `chat_message_media`, `violation_reports` | Hồ sơ khiếu nại theo món/vấn đề, phân xử Admin, vận đơn trả hàng, khiếu nại lại, đánh giá shop 1–5 sao, hội thoại chat và báo cáo vi phạm. | `erd/disputes-cod-and-shop-settlements.puml` (Hình 4.16) |
| **7. Tài chính, Ví, Xu & Hạ tầng Sự kiện** | `wallet_accounts`, `wallet_transactions`, `coin_accounts`, `coin_transactions`, `cod_receipts`, `shop_bank_accounts`, `shop_settlements`, `shop_ledgers`, `shop_payouts`, `outbox_events`, `event_deliveries` | Ví hoàn tiền Buyer, tài khoản & sổ cái Xu thưởng, đối soát biên nhận COD từng đợt, quyết toán Escrow 72h, sổ cái/lệnh rút tiền Shop và hàng đợi Outbox. | `erd/disputes-cod-and-shop-settlements.puml` (Hình 4.16) |

---

### 6. Ma trận Truy vết (Requirements Traceability Matrix)

| Mã Phân hệ | Yêu cầu Chức năng (FR) | Sơ đồ Thiết kế (`docs/diagrams/`) | Ca kiểm thử đối chiếu (`TEST_PLAN_AND_CASES.MD`) | Phụ trách chính |
| --- | --- | --- | --- | --- |
| **FEAT-01** | Kiến trúc nền tảng, Config, OpenAPI | Hình 1.1, Hình 1.3, Hình 4.13 | CI Static Analysis & Bootstrap tests | Bùi Hải Dương |
| **FEAT-02** | FR-01, FR-02, FR-03, FR-04 | Hình 3.2, 3.7, 4.1, 4.6, 4.14 | `TC-01` → `TC-06` | Bùi Hải Dương |
| **FEAT-03** | FR-05, FR-06, FR-07 | Hình 3.5, 3.8, 3.14, 4.2, 4.7 | `TC-07` → `TC-10` | Bùi Hải Dương |
| **FEAT-04** | FR-08, FR-09 | Hình 3.3, 3.10, 4.3, 4.8, 4.15 | `TC-11` → `TC-13` | Bùi Hải Dương |
| **FEAT-05** | FR-10 | Hình 3.6, 4.3, 4.8 | `TC-14` | Bùi Hải Dương |
| **FEAT-06** | FR-11, FR-12 | Hình 3.15, 4.3, 4.9 | `TC-15`, `TC-16` | Bùi Thành Tâm |
| **FEAT-07** | FR-11, FR-13, FR-14 | Hình 3.6, 3.11, 4.5, 4.10, 4.12 | `TC-18`, `TC-21`, `TC-23` | Bùi Thành Tâm |
| **FEAT-08** | FR-15 | Hình 2.4, 3.13, 4.12, 4.16 | `TC-20` → `TC-22` | Bùi Thành Tâm |
| **FEAT-09** | FR-16 | Hình 3.4, 3.9, 3.12, 3.16, 4.4, 4.11 | `TC-24` → `TC-28` | Bùi Thành Tâm |
| **FEAT-10** | FR-17 | Hình 3.17, 4.1, 4.4, 4.5, 4.12 | `TC-17`, `TC-19`, `TC-29` → `TC-32` | Bùi Thành Tâm |
