# BẢNG PHÂN CÔNG CÔNG VIỆC VÀ DANH MỤC TÁC VỤ (LIST OF TASKS)

- **Tên đề tài chính thức:** **Xây dựng Hệ thống Website bán quần áo đã qua sử dụng** (Tên ứng dụng: **Re.wear**)
- **Giảng viên hướng dẫn:** **ThS. Nguyễn Minh Đạo**
- **Đơn vị:** Khoa Công nghệ Thông tin – Bộ môn Công nghệ Phần mềm
- **Khóa học:** 2023 – 2027
- **Thời gian thực hiện:** 15/07/2026 – 30/12/2026 (Kế hoạch 15 tuần: 14/09/2026 – 27/12/2026)
- **Sinh viên thực hiện:**
  1. **Bùi Hải Dương** — MSSV: `23110197` — Vai trò: Full-stack Developer (Trưởng nhóm)
  2. **Bùi Thành Tâm** — MSSV: `23110310` — Vai trò: Full-stack Developer (Thành viên)
- **Tỷ lệ cam kết đóng góp tổng thể:** **50% (Hải Dương) — 50% (Thành Tâm)**

---

## BẢNG 1: PHÂN CÔNG CÁC MÔ-ĐUN CODE & KỸ THUẬT (CODE MODULES)

Phạm vi công việc kỹ thuật được phân rã trực tiếp từ Bản đặc tả yêu cầu phần mềm (SRS) và Thiết kế kiến trúc hệ thống (SDD), bảo đảm bao phủ toàn bộ các ca sử dụng (Use Cases) của 4 nhóm tác nhân và các quy tắc nghiệp vụ cốt lõi.

| Mã | Tên Mô-đun Kỹ thuật | Phạm vi tính năng & Nghiệp vụ chi tiết | Ca sử dụng (Use Cases) | Người chính | Người hỗ trợ | Tỷ trọng | Trạng thái | Minh chứng Git / PR |
|---|---|---|---|---|---|---|---|---|
| **FEAT-01** | **Kiến trúc & Nền tảng hệ thống** | Setup NestJS Clean Architecture, Zod Config, PostgreSQL TypeORM, Swagger, Rate Limiter, Seeding, Base UI Foundations. | System Core | **Dương** | Tâm | 10% | Đã xong | BE [#17](https://github.com/buihaiduongdev/rewear-be/pull/17), [#18](https://github.com/buihaiduongdev/rewear-be/pull/18); `DatabaseModule` |
| **FEAT-02** | **Tài khoản, Sổ địa chỉ & Shop RBAC** | JWT Auth, Session Next.js, Sổ địa chỉ 3 cấp (Tỉnh/Huyện/Xã), Onboarding tạo shop, Phân quyền Shop RBAC động (Owner, role mặc định Manager/Staff & custom role). | UC-04, UC-05, CSH01, CSH02 | **Dương** | Tâm | 10% | Đã xong | BE [#17](https://github.com/buihaiduongdev/rewear-be/pull/17), [#26](https://github.com/buihaiduongdev/rewear-be/pull/26); FE [#1](https://github.com/buihaiduongdev/rewear-fe/pull/1), [#2](https://github.com/buihaiduongdev/rewear-fe/pull/2), [#3](https://github.com/buihaiduongdev/rewear-fe/pull/3) |
| **FEAT-03** | **Sản phẩm, Danh mục & Gemini AI** | Trang chủ Marketplace, Catalog, Danh mục phẳng 1 cấp, Bộ lọc đa tiêu chí, Gemini AI gợi ý mô tả từ text, Ẩn tin duyệt lại khi sửa. | UC-01, UC-02, UC-03, UC-16, UC-24 | **Dương** | Tâm | 10% | Đã xong | BE [#12](https://github.com/buihaiduongdev/rewear-be/pull/12), [#26](https://github.com/buihaiduongdev/rewear-be/pull/26); FE [#4](https://github.com/buihaiduongdev/rewear-fe/pull/4) |
| **FEAT-04** | **Giỏ hàng & Giữ hàng 10 phút** | Giỏ hàng kiểm tra tính khả dụng món đồ đơn chiếc, Checkout đa shop, Tạm giữ hàng 10 phút chống race condition, Snapshot địa chỉ. | UC-08, UC-09 | **Dương** | Tâm | 10% | Đã xong | BE [#19](https://github.com/buihaiduongdev/rewear-be/pull/19), [#20](https://github.com/buihaiduongdev/rewear-be/pull/20); FE [#5](https://github.com/buihaiduongdev/rewear-fe/pull/5), [#6](https://github.com/buihaiduongdev/rewear-fe/pull/6), [#7](https://github.com/buihaiduongdev/rewear-fe/pull/7) |
| **FEAT-05** | **Đóng gói & Vận chuyển GHN Preview** | Quản lý quy chuẩn kiện hàng theo loại trang phục, Kho lấy hàng riêng của Shop, Báo giá cước GHN Sandbox theo từng kiện seller. | UC-09, UC-19 | **Dương** | Tâm | 10% | Đã xong | BE [#21](https://github.com/buihaiduongdev/rewear-be/pull/21), [#22](https://github.com/buihaiduongdev/rewear-be/pull/22), [#23](https://github.com/buihaiduongdev/rewear-be/pull/23); FE [#9](https://github.com/buihaiduongdev/rewear-fe/pull/9), [#10](https://github.com/buihaiduongdev/rewear-fe/pull/10), [#11](https://github.com/buihaiduongdev/rewear-fe/pull/11) |
| **FEAT-06** | **Thanh toán trực tuyến PayOS (VietQR)** | Tích hợp PayOS VietQR (Create Payment Link, Webhook HMAC-SHA256, Tra soát định kỳ trước khi hết 10p giữ hàng), Hoàn tiền ví nếu thanh toán đến muộn. | UC-10 | **Tâm** | Dương | 10% | Đã xong | BE [#31](https://github.com/buihaiduongdev/rewear-be/pull/31), [#84](https://github.com/buihaiduongdev/rewear-be/pull/84), [#141](https://github.com/buihaiduongdev/rewear-be/pull/141); FE [#23](https://github.com/buihaiduongdev/rewear-fe/pull/23), [#34](https://github.com/buihaiduongdev/rewear-fe/pull/34), [#97](https://github.com/buihaiduongdev/rewear-fe/pull/97) |
| **FEAT-07** | **Giao hàng thu hộ COD & Vận đơn GHN** | Vận đơn GHN Sandbox, Seller xác nhận 24h, Xử lý hủy đơn an toàn, Giới hạn 5 đơn COD active, Đối soát COD & cảnh báo boom hàng. | UC-10, UC-19 | **Tâm** | Dương | 10% | Đã xong | BE [#33](https://github.com/buihaiduongdev/rewear-be/pull/33), [#89](https://github.com/buihaiduongdev/rewear-be/pull/89), [#113](https://github.com/buihaiduongdev/rewear-be/pull/113), [#124](https://github.com/buihaiduongdev/rewear-be/pull/124); FE [#23](https://github.com/buihaiduongdev/rewear-fe/pull/23), [#63](https://github.com/buihaiduongdev/rewear-fe/pull/63), [#89](https://github.com/buihaiduongdev/rewear-fe/pull/89) |
| **FEAT-08** | **Đơn hàng State Machine & Escrow 72h** | Quản lý vòng đời đơn theo State Machine đồng bộ, Ký quỹ bảo vệ 72h sau khi giao thành công, Xác nhận đã nhận hàng và đối soát tự động. | UC-11, UC-19 | **Tâm** | Dương | 10% | Đã xong | BE [#40](https://github.com/buihaiduongdev/rewear-be/pull/40), [#120](https://github.com/buihaiduongdev/rewear-be/pull/120), [#133](https://github.com/buihaiduongdev/rewear-be/pull/133), [#142](https://github.com/buihaiduongdev/rewear-be/pull/142); FE [#43](https://github.com/buihaiduongdev/rewear-fe/pull/43), [#65](https://github.com/buihaiduongdev/rewear-fe/pull/65), [#98](https://github.com/buihaiduongdev/rewear-fe/pull/98) |
| **FEAT-09** | **Khiếu nại, Trả hàng & Admin Phân xử** | Buyer mở khiếu nại kèm ảnh bằng chứng, Tự rút khiếu nại (tự settle), Seller tự chấp nhận hoàn tiền / trả hàng (tự cấp mã vận đơn hoàn & trừ phí ship chiều về), SLA 3–5 ngày, Kháng cáo 2 ngày & Admin phân xử. | UC-12, UC-26 | **Tâm** | Dương | 10% | Đã xong | BE [#41](https://github.com/buihaiduongdev/rewear-be/pull/41), [#46](https://github.com/buihaiduongdev/rewear-be/pull/46), [#61](https://github.com/buihaiduongdev/rewear-be/pull/61), [#122](https://github.com/buihaiduongdev/rewear-be/pull/122), [#143](https://github.com/buihaiduongdev/rewear-be/pull/143), [#146](https://github.com/buihaiduongdev/rewear-be/pull/146); FE [#22](https://github.com/buihaiduongdev/rewear-fe/pull/22), [#59](https://github.com/buihaiduongdev/rewear-fe/pull/59), [#99](https://github.com/buihaiduongdev/rewear-fe/pull/99), [#100](https://github.com/buihaiduongdev/rewear-fe/pull/100) |
| **FEAT-10** | **Ví hoàn tiền, Rút tiền, Quản trị & Tương tác** | Ví hoàn tiền (Refund-only), Xu thưởng 0.5%, Rút tiền Shop & Admin duyệt UNC ngân hàng, Quản lý Users/Shops (đếm dispute/COD return & khóa shop), Chat, Đánh giá, Thông báo, Báo cáo vi phạm. | UC-13, UC-20, UC-FIN-03, QTV01 | **Tâm** | Dương | 10% | Đã xong | BE [#49](https://github.com/buihaiduongdev/rewear-be/pull/49), [#52](https://github.com/buihaiduongdev/rewear-be/pull/52), [#53](https://github.com/buihaiduongdev/rewear-be/pull/53), [#54](https://github.com/buihaiduongdev/rewear-be/pull/54), [#58](https://github.com/buihaiduongdev/rewear-be/pull/58), [#125](https://github.com/buihaiduongdev/rewear-be/pull/125), [#146](https://github.com/buihaiduongdev/rewear-be/pull/146); FE [#24](https://github.com/buihaiduongdev/rewear-fe/pull/24), [#64](https://github.com/buihaiduongdev/rewear-fe/pull/64), [#83](https://github.com/buihaiduongdev/rewear-fe/pull/83), [#95](https://github.com/buihaiduongdev/rewear-fe/pull/95), [#100](https://github.com/buihaiduongdev/rewear-fe/pull/100) |

**Tổng tỷ trọng Code Modules:** **Dương: 50% — Tâm: 50%**

---

## BẢNG 2: PHÂN CÔNG THIẾT KẾ, QUY TRÌNH & HỒ SƠ MINH CHỨNG (DOCS & PROCESS)

| Mã | Hạng mục Thiết kế / Quy trình / Minh chứng | Mô tả sản phẩm đầu ra | Người chính | Người hỗ trợ | Tỷ trọng | Trạng thái | Nguồn đối chiếu / Nộp |
|---|---|---|---|---|---|---|---|
| **DOC-01** | **Thiết kế Giao diện UI/UX & Prototype** | Xây dựng bộ Design System, Responsive Web (Desktop/Mobile), các trạng thái tương tác và Prototype hoàn chỉnh. | **Dương** | Tâm | 20% | Đã hoàn thành | Bản thiết kế `Re.wear-design` |
| **DOC-02** | **Hệ thống Biểu đồ Thiết kế UML** | Hệ thống 38 biểu đồ PlantUML hoàn chỉnh: usecases, sequences, activities, state machines, domain/ERD và staging deployment. | **Tâm** | Dương | 20% | Đã hoàn thành | BE [#6](https://github.com/buihaiduongdev/rewear-be/pull/6), [#135](https://github.com/buihaiduongdev/rewear-be/pull/135), [#144](https://github.com/buihaiduongdev/rewear-be/pull/144) (`docs/diagrams/`) |
| **DOC-03** | **Khảo sát người dùng & Phân tích thị trường** | Thiết kế form khảo sát, thu thập ≥ 30 mẫu (38 phản hồi), phân tích số liệu, lập 2 User Persona và bảng so sánh 3 đối thủ. | **Tâm** | Dương | 15% | Đã hoàn thành | `SURVEY_EVIDENCE.MD` |
| **DOC-04** | **Đặc tả yêu cầu & Kiến trúc hệ thống (SRS/SDD)** | Soạn thảo tài liệu đặc tả SRS/SDD chuẩn IEEE, Từ điển dữ liệu, 5 yêu cầu phi chức năng định lượng, ma trận truy vết. | **Dương** | Tâm | 15% | Đã hoàn thành | BE [#137](https://github.com/buihaiduongdev/rewear-be/pull/137), [#146](https://github.com/buihaiduongdev/rewear-be/pull/146) (`SRS_SDD.MD`) |
| **DOC-05** | **Kế hoạch kiểm thử & Đảm bảo chất lượng** | Bảng kế hoạch test 4 tầng ánh xạ Acceptance Criteria, Unit/Integration/E2E test cases, Báo cáo Linter 0 lỗi, Gitleaks 0 leak. | **Dương** | Tâm | 15% | Đã hoàn thành | BE [#146](https://github.com/buihaiduongdev/rewear-be/pull/146) (`TEST_PLAN_AND_CASES.MD`, `quality_reports/`) |
| **DOC-06** | **Thực nghiệm UAT, Kiểm soát AI & Báo cáo Luận văn** | Thực nghiệm ≥ 10 người dùng (14 phản hồi, SUS 81.79/100), kê khai minh bạch AI Log & 16 review lỗi AI, Báo cáo trùng lặp ≤ 20%, Slide và Video demo. | **Tâm** | Dương | 15% | Đang hoàn thiện bản in | BE [#145](https://github.com/buihaiduongdev/rewear-be/pull/145), [#147](https://github.com/buihaiduongdev/rewear-be/pull/147) (`UAT_USABILITY_REPORT.MD`, `AI_LOG.MD`, `REPORT.PDF`) |

**Tổng tỷ trọng Docs & Process Modules:** **Dương: 50% — Tâm: 50%**

---

## CHI TIẾT CÔNG VIỆC PHÂN RÃ THEO TỪNG THÀNH VIÊN

### A. BÙI HẢI DƯƠNG (MSSV: 23110197) — Đóng góp: 50%

1. **Kiến trúc & Nền tảng hệ thống (FEAT-01)**:
   - Khởi tạo kiến trúc NestJS modular, thiết lập quy chuẩn ESLint, Prettier và Git hooks.
   - Xây dựng `ConfigModule` xác thực biến môi trường an toàn bằng Zod schema.
   - Thiết kế `DatabaseModule`, cấu hình TypeORM kết nối PostgreSQL với cơ chế connection pooling và chạy migration tự động.
   - Cấu hình Swagger/OpenAPI tự động sinh tài liệu API contract và tích hợp Orval codegen phía Frontend.
   - Viết cơ chế Seeding dữ liệu mẫu độc lập và các factory dữ liệu phục vụ Unit/Integration Test.

2. **Xác thực, Sổ địa chỉ & Shop RBAC (FEAT-02)**:
   - Xây dựng hệ thống xác thực người dùng bằng JWT (Access Token & Refresh Token an toàn, HTTP-only cookie).
   - Thiết lập luồng quản lý phiên đăng nhập (Session) trên Next.js App Router và bảo vệ Server Components.
   - Thiết kế mô hình Sổ địa chỉ nhận hàng (Address Book) hỗ trợ 3 cấp hành chính Việt Nam và địa chỉ Mặc định tự chọn khi checkout.
   - Xây dựng quy trình Onboarding tạo Shop: bắt buộc khai báo tên shop, logo, địa chỉ kho lấy hàng và tài khoản ngân hàng chính chủ.
   - Xây dựng kiến trúc phân quyền Shop RBAC động: 1 Owner duy nhất per shop, vai trò mặc định Manager/Staff, cho phép tạo custom role và hợp quyền `Set(permissions)`.

3. **Sản phẩm, Danh mục & Tích hợp Gemini AI (FEAT-03)**:
   - Xây dựng giao diện và API duyệt/tìm kiếm sản phẩm trang chủ Marketplace và trang chi tiết sản phẩm.
   - Chuẩn hóa mô hình Danh mục phẳng 1 cấp (Flat categories) tối ưu cho ngành hàng thời trang secondhand.
   - Xây dựng Bộ lọc tìm kiếm đa tiêu chí: Danh mục, Khoảng giá, Độ mới, Size, Khu vực Shop và Thứ tự sắp xếp.
   - Tích hợp Google Gemini AI (`GeminiService`) hỗ trợ người bán tự động gợi ý mô tả sản phẩm hấp dẫn từ các trường text form đã nhập.
   - Cơ chế kiểm duyệt tin đăng: tự động ẩn tin chuyển trạng thái chờ Admin duyệt lại khi người bán cập nhật nội dung hoặc giá cả.

4. **Giỏ hàng & Tạm giữ hàng 10 phút (FEAT-04)**:
   - Xây dựng Giỏ hàng (Cart) kiểm tra tính hợp lệ và tự động loại bỏ món hàng không còn khả dụng khi có người khác mua.
   - Thiết kế cơ chế Checkout đa người bán: gom nhiều shop vào một phiên thanh toán duy nhất với chung một địa chỉ nhận hàng.
   - Cơ chế Tạm giữ hàng 10 phút (Idempotent 10-minute hold reservation) giải quyết triệt để race condition mua trùng món đồ đơn chiếc (tồn kho = 1).
   - Lưu trữ snapshot địa chỉ giao hàng và thông tin sản phẩm bất biến tại thời điểm đặt đơn.

5. **Đóng gói & Báo giá vận chuyển GHN Preview (FEAT-05)**:
   - Quản lý quy chuẩn kích thước/khối lượng kiện hàng (Shipping Package) theo từng nhóm trang phục.
   - Quản lý địa chỉ kho lấy hàng riêng (Pickup Point) theo từng Shop để truyền vào hãng vận chuyển.
   - Tích hợp GHN Sandbox API tính cước vận chuyển tự động theo từng kiện seller trong phiên checkout.
   - Xây dựng giao diện bảng cước vận chuyển chi tiết theo từng shop và đồng hồ đếm ngược TTL giữ hàng trên Frontend.

6. **Thiết kế UI/UX, Đặc tả SRS/SDD & Đảm bảo chất lượng (DOC-01, DOC-04, DOC-05)**:
   - Phụ trách xây dựng hệ thống thiết kế giao diện UI/UX (Design System, Responsive Desktop/Mobile và Prototype tương tác người dùng).
   - Phụ trách soạn thảo tài liệu đặc tả yêu cầu phần mềm SRS/SDD, Từ điển dữ liệu và 5 yêu cầu phi chức năng NFR định lượng.
   - Thiết lập cấu trúc kế hoạch kiểm thử `TEST_PLAN_AND_CASES.MD`, cấu hình công cụ quét mã tĩnh (`oxlint`, `eslint`, `slop-lint`) và quét lỗ hổng/secret (`gitleaks`).

---

### B. BÙI THÀNH TÂM (MSSV: 23110310) — Đóng góp: 50%

1. **Thanh toán trực tuyến PayOS (VietQR) (FEAT-06)**:
   - Nghiên cứu và xây dựng adapter tích hợp thanh toán trực tuyến PayOS VietQR (Create Payment Link, Webhook Callback, Query Status).
   - Xây dựng tiến trình worker tra soát giao dịch tự động trước khi hết 10 phút giữ hàng để xác nhận trạng thái tiền về sàn.
   - Xây dựng luồng hoàn tiền vào ví nội bộ / xử lý hoàn tiền khi giao dịch đến muộn sau khi hệ thống đã nhả hàng giữ.
   - Xử lý kiểm tra chữ ký số HMAC-SHA256, bảo đảm tính bất biến của dòng tiền và xử lý an toàn lỗi timeout cổng thanh toán.

2. **Giao hàng thu hộ COD & Đối soát GHN Sandbox (FEAT-07)**:
   - Mở rộng quy trình thanh toán COD qua hãng vận chuyển Giao Hàng Nhanh (GHN Sandbox).
   - Cơ chế khóa hàng COD, seller xác nhận trong 24 giờ và xử lý hủy đơn an toàn trước khi bàn giao cho bưu tá.
   - Cơ chế giới hạn tối đa 5 đơn COD đang hoạt động để chống spam COD, thống kê lịch sử hoàn COD (`COD returns`) hỗ trợ Admin khóa tài khoản boom hàng, và cơ chế đối soát thu hộ COD giữa sàn với đơn vị vận chuyển.

3. **Vòng đời đơn hàng State Machine & Ký quỹ Escrow 72h (FEAT-08)**:
   - Lập trình State Machine quản lý các trạng thái đơn hàng đồng bộ theo `order_state_machine.puml`.
   - Xây dựng cơ chế ký quỹ (Escrow) giữ tiền 72 giờ từ khi đơn vị vận chuyển giao hàng thành công để bảo vệ người mua.
   - Xây dựng tính năng xác nhận đã nhận hàng sớm (Receipt confirmed) và đồng hồ đếm ngược 72h khiếu nại.
   - Xây dựng giao diện quản lý đơn hàng phía Buyer và Seller, in nhãn vận đơn GHN trực tiếp trên web.

4. **Khiếu nại, Trả hàng & Admin Phân xử tranh chấp (FEAT-09)**:
   - Xây dựng quy trình mở khiếu nại (Report an issue), tải bằng chứng đối soát (ảnh khui hàng, sản phẩm lỗi), cho phép Buyer tự rút khiếu nại (tự động đối soát) và Seller tự chấp nhận hoàn tiền trực tiếp hoặc yêu cầu trả hàng (tự cấp mã vận đơn hoàn và trừ phí ship chiều về vào payout Shop).
   - Thiết lập SLA xử lý tranh chấp 3–5 ngày làm việc và quy trình yêu cầu xét lại (Appeals) trong 2 ngày làm việc.
   - Xây dựng phân hệ Admin Case: xem bằng chứng 2 bên, ra quyết định chấp nhận hoàn tiền, từ chối khiếu nại hoặc yêu cầu hoàn hàng.
   - Xây dựng quy trình xác minh định danh người bán (KYC), quản trị Users/Shops kèm chỉ số đếm đơn COD hoàn / số lượng dispute và cơ chế khóa/mở tài khoản & shop vi phạm.

5. **Ví hoàn tiền, Rút tiền Vendor & Tính năng Tương tác (FEAT-10)**:
   - Thiết kế ví hoàn tiền nội bộ (Refund-only Wallet): chỉ nhận tiền hoàn từ đơn hủy/khiếu nại, dùng thanh toán 100% checkout tiếp theo.
   - Xây dựng cơ chế Xu thưởng mua hàng 0.5%, khấu trừ tối đa 10% tiền hàng và cơ chế thu hồi xu khi có đơn hoàn.
   - Xây dựng phân hệ Quản lý số dư Shop, tạo yêu cầu rút tiền về tài khoản ngân hàng và giao diện Admin duyệt ủy nhiệm chi ngân hàng kèm biên lai chuyển khoản.
   - Xây dựng hệ thống Chat Buyer - Shop (gắn kèm thẻ sản phẩm/đơn hàng), Chuông thông báo in-app & Email, Đánh giá shop 1–5 sao, Wishlist/Follow và Nút Báo cáo vi phạm (Report).

6. **Mô hình hóa UML, Khảo sát người dùng & Nghiệm thu UAT (DOC-02, DOC-03, DOC-06)**:
   - Phụ trách xây dựng và cập nhật hệ thống 38 biểu đồ PlantUML hoàn chỉnh: Use Cases, Sequences, Activities, State Machines, Domain/ERD và Staging Deployment (`BE #6`, `#135`, `#144`).
   - Thiết kế phiếu khảo sát Google Forms, thu thập ≥ 30 phản hồi (38 mẫu) người dùng thời trang secondhand, phân tích số liệu và hoàn thiện `SURVEY_EVIDENCE.MD`.
   - Tổ chức thực nghiệm người dùng UAT với ≥ 10 người dùng (14 phản hồi, SUS đạt 81.79/100), hoàn thiện hồ sơ kiểm soát AI (`AI_LOG.MD`, `AI_REVIEW.MD`) và báo cáo luận văn tốt nghiệp.

---

## TỔNG KẾT MỨC ĐỘ ĐÓNG GÓP & CAM KẾT

- **Tỷ lệ đóng góp:** **50% Bùi Hải Dương — 50% Bùi Thành Tâm**.
- Hai thành viên tham gia đầy đủ, đồng đều ở cả 2 mảng: Lập trình sản phẩm (Code Full-stack) và Xây dựng Hồ sơ/Quy trình/Thiết kế hệ thống.
- Mọi đầu mục công việc đều được minh chứng bằng commit, Pull Request trên GitHub repo, hệ thống sơ đồ thiết kế UML và hồ sơ đặc tả hoàn chỉnh.
