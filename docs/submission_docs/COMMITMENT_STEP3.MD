# BẢN CAM KẾT SẢN PHẨM CUỐI CÙNG VÀ BỘ CHỈ SỐ ĐÁNH GIÁ

- \*\*Tên đề tài chính thức:\*\* **Xây dựng Hệ thống Website bán quần áo đã qua sử dụng** (\*\*Re.wear\*\*)

- **Khoa:** Công nghệ Thông tin

- **Khóa đào tạo:** 2023 – 2027

- \*\*Giảng viên hướng dẫn:\*\* **ThS. Nguyễn Minh Đạo**

- **Nhóm sinh viên thực hiện:**

  1. **Bùi Hải Dương** — MSSV: `23110197` — Vai trò: Full-stack Developer (Trưởng nhóm) — Cam kết đóng góp: **50%**

  2. **Bùi Thành Tâm** — MSSV: `23110310` — Vai trò: Full-stack Developer (Thành viên) — Cam kết đóng góp: **50%**

- **Thời điểm chốt cam kết:** Mốc 50% thời gian thực hiện đồ án (Hạn nộp: 23/11/2026).

---

## 1. BỐI CẢNH VÀ MỤC TIÊU ĐỀ TÀI

### 1.1. Bối cảnh thực tế

Thị trường quần áo đã qua sử dụng (Secondhand) tại Việt Nam đang phát triển nhanh chóng nhưng giao dịch chủ yếu diễn ra phân tán qua mạng xã hội và các trang rao vặt tự do. Người dùng gặp nhiều rủi ro:

- Món đồ là sản phẩm đơn chiếc (Unique Item - mỗi món chỉ có 1 chiếc duy nhất, số lượng tồn kho = 1), dễ phát sinh tranh chấp mua trùng khi có nhiều người cùng thanh toán (Race Condition).

- Tình trạng hàng hóa thực tế không khớp mô tả, thiếu sự minh bạch và không có cơ chế giữ tiền trung gian để bảo vệ người mua.

- Người bán nhỏ lẻ gặp khó khăn trong việc quản lý kho hàng, đóng gói theo chuẩn kích thước và tự động kết nối các hãng vận chuyển chuyên nghiệp.

### 1.2. Mục tiêu sản phẩm Re.wear

Xây dựng nền tảng thương mại điện tử chuyên biệt cho quần áo thời trang secondhand, giải quyết trọn vẹn chu trình mua bán từ đăng tin, đóng gói, tạm giữ hàng chống mua trùng, vận chuyển liên tỉnh đến thanh toán, ký quỹ bảo vệ người mua và xử lý khiếu nại.

---

## 2. PHẠM VI CAM KẾT HOÀN THÀNH

### 2.1. Danh mục phân hệ thực hiện cam kết

Nhóm cam kết hoàn thành 100% các phân hệ kỹ thuật cốt lõi và tích hợp hoạt động ổn định trên môi trường Staging/Production:

1. **Kiến trúc & Nền tảng hệ thống (FEAT-01)**:

   - Backend NestJS theo Clean Architecture, quản trị cấu hình chặt chẽ với Zod.

   - Cơ sở dữ liệu PostgreSQL TypeORM, cơ chế tự động Seed dữ liệu thử nghiệm, Rate Limiting chống DDoS/Spam và Swagger API Docs.

2. **Quản lý Tài khoản, Sổ địa chỉ & Phân quyền Shop RBAC (FEAT-02)**:

   - Đăng nhập bảo mật JWT, OAuth Google và NextAuth Session.

   - Sổ đa địa chỉ hành chính Việt Nam.

   - Mô hình Shop thống nhất cho người bán: 1 Chủ sở hữu duy nhất (Owner) và phân quyền RBAC thành viên.

3. **Quản lý Danh mục, Sản phẩm & Trợ lý AI (FEAT-03)**:

   - Danh mục thời trang phẳng 1 cấp, bộ lọc tìm kiếm đa tiêu chí (giá, size, màu, tình trạng).

   - Tích hợp Gemini AI hỗ trợ gợi ý mô tả sản phẩm tự động từ thông tin form.

   - Quy trình kiểm duyệt bài đăng sản phẩm và phân quyền quản trị Admin.

4. **Giỏ hàng & Tạm giữ hàng 10 phút (FEAT-04)**:

   - Giỏ hàng kiểm tra tính khả dụng của từng món đồ đơn chiếc theo từng shop.

   - Cơ chế tạm giữ hàng trong 10 phút chống tranh chấp mua đồng thời (Race Condition), tự động giải phóng tồn kho khi hết hạn phiên.

5. **Đóng gói quy chuẩn & Vận chuyển GHN Sandbox (FEAT-05)**:

   - Quản lý quy chuẩn kích thước/khối lượng kiện hàng theo phân loại trang phục; thiết lập địa chỉ kho lấy hàng riêng cho từng shop người bán.

   - Báo giá cước vận chuyển tự động và kết nối vận đơn qua Giao Hàng Nhanh (GHN Sandbox); phân hệ thiết kế theo Carrier Adapter Pattern sẵn sàng mở rộng thêm đối tác vận chuyển nội địa.

6. **Thanh toán trực tuyến MoMo Sandbox & Cổng thanh toán dự phòng (FEAT-06)**:

   - Tích hợp cổng thanh toán trực tuyến qua mã QR / Ví điện tử (ưu tiên MoMo Sandbox, thiết kế theo Payment Gateway Adapter sẵn sàng chuyển đổi dự phòng sang PayOS / VNPay Sandbox).

   - Hỗ trợ tạo giao dịch thanh toán qua mã QR/ứng dụng, tự động cập nhật kết quả và đồng bộ trạng thái giao dịch.

   - Tiến trình worker tra soát định kỳ trước khi hết 10 phút giữ hàng; tự động hoàn tiền nếu giao dịch xác nhận sau thời gian giữ hàng.

7. **Giao hàng thu hộ COD & Đối soát vận chuyển (FEAT-07)**:

   - Tích hợp phương thức giao hàng thu hộ COD qua đối tác vận chuyển GHN Sandbox; cơ chế seller xác nhận đơn trong 24 giờ.

   - Xử lý trách nhiệm chịu phí ship 2 chiều khi giao hàng thất bại hoặc người mua đổi ý; hạn chế lạm dụng đặt đơn COD.

8. **Vòng đời đơn hàng & Ký quỹ Escrow 72h (FEAT-08)**:

   - Quản lý trạng thái đơn hàng theo State Machine trạng thái đồng bộ.

   - Cơ chế ký quỹ (Escrow) giữ tiền an toàn 72 giờ từ khi đơn vị vận chuyển giao hàng thành công để bảo vệ quyền lợi người mua.

   - Tính năng người mua chủ động xác nhận nhận hàng sớm (Receipt Confirmed) và in nhãn vận đơn GHN trực tiếp.

9. **Khiếu nại, Trả hàng & Admin Phân xử (FEAT-09)**:

   - Tiếp nhận khiếu nại (Report an issue) kèm bằng chứng hình ảnh và video mở hộp (unbox).

   - Quy trình phân xử tranh chấp với SLA xử lý 3–5 ngày làm việc và quyền yêu cầu xét lại trong 2 ngày.

   - Phân hệ Admin Case quản lý hồ sơ, ra phán quyết hoàn tiền/từ chối/yêu cầu trả hàng; xác minh định danh người bán (KYC).

10. **Ví hoàn tiền, Rút tiền Vendor & Tương tác người dùng (FEAT-10)**:

    - Ví nội bộ chỉ nhận tiền hoàn (Refund-only Wallet), hỗ trợ thanh toán 100% cho đơn hàng kế tiếp.

    - Cơ chế Xu thưởng sàn 0.5%, trừ tối đa 10% giá trị giỏ hàng.

    - Quy trình yêu cầu rút tiền của người bán và giao diện Admin kiểm duyệt ủy nhiệm chi ngân hàng.

    - Hệ thống tương tác: Chat 1–1 Buyer–Shop kèm thẻ sản phẩm/đơn hàng, đánh giá Shop 1–5 sao, Wishlist, Follow shop và Thông báo in-app/Email.

### 2.2. Giới hạn phạm vi không thực hiện

Để tập trung tối đa vào độ ổn định, chất lượng mã nguồn và tính toàn vẹn của nghiệp vụ mua bán secondhand, nhóm thống nhất không thực hiện các hạng mục sau:

- Không triển khai cổng thanh toán thẻ quốc tế trực tiếp (Visa/Mastercard qua Stripe) ngoài lãnh thổ Việt Nam; tập trung hoàn thiện các giải pháp thanh toán trực tuyến nội địa (ưu tiên MoMo Sandbox / dự phòng PayOS) và giao hàng thu hộ COD (GHN Sandbox).

- Không xây dựng ví điện tử đa năng cho phép nạp tiền/chuyển tiền tự do giữa các tài khoản; chỉ sử dụng Ví hoàn tiền (Refund-only Wallet) nhằm tuân thủ pháp lý tài chính.

- Không xây dựng cơ chế đấu giá trực tiếp theo thời gian thực (Live Auction / Bidding).

- Không phát triển mã giảm giá riêng của từng shop (Shop Voucher); tập trung vào hệ thống Xu thưởng mua hàng tích lũy toàn sàn.

- Không xây dựng hệ thống tự động nhận diện thương hiệu qua ảnh bằng Computer Vision phức tạp; tập trung sử dụng Gemini AI gợi ý văn bản mô tả để đảm bảo độ chính xác nghiệp vụ.

---

## 3. BỘ 5 CHỈ SỐ KPI NGHIỆP VỤ ĐỊNH LƯỢNG (QUANTITATIVE METRICS)

Theo yêu cầu Tiêu chuẩn Đánh giá TC1 (Mức 5) và TC2.2 của Rubric, nhóm sinh viên cam kết hoàn thành và kiểm chứng bộ 5 chỉ số định lượng sau đây từ Bước 3 cho đến khi bảo vệ trước Hội đồng:

### 3.1. Bảng tóm tắt bộ 5 chỉ số KPI

| Mã KPI | Tên chỉ số định lượng | Ngưỡng cam kết vắn tắt | Phương pháp & Bằng chứng kiểm chứng |

| :--- | :--- | :--- | :--- |

| **KPI-01** | **Tính chính xác và Toàn vẹn Giữ hàng nguyên tử** | Giữ hàng 100% không race condition; Thời gian: 10 phút (+/- 5s); Giải phóng: &lt;= 5s | Bộ E2E Integration test chu trình checkout đa luồng và kịch bản tải đồng thời |

| **KPI-02** | **Hiệu năng & Thời gian phản hồi hệ thống** | API cốt lõi: &lt;= 200ms (P95); FCP Frontend: &lt;= 1.5s; Uptime hệ thống: >= 99.5% | Lighthouse Audit, k6 load testing report và NestJS logging interceptor |

| **KPI-03** | **Độ an toàn giao dịch, Ký quỹ Escrow & Hoàn tiền** | Sai lệch trạng thái: 0%; Hoàn tiền ví: &lt;= 5s; Ký quỹ Escrow bảo vệ: 72 giờ | Bộ E2E Integration test đơn hàng, log tra soát thanh toán và Database Audit Log |

| **KPI-04** | **Chất lượng mã nguồn & An toàn thông tin** | Code Coverage: >= 70%; Linter & Typecheck: 0 lỗi; 0 secret bị lộ; CI test pass: 100% | Báo cáo Jest Coverage, kết quả chạy linter/TypeScript check, quét Gitleaks |

| **KPI-05** | **Khả dụng và Trải nghiệm người dùng thực nghiệm** | Người dùng thật: >= 10 người; Hoàn thành tác vụ: >= 90%; Điểm SUS: >= 80/100; Cải tiến: >= 1 vòng | Biên bản thực nghiệm người dùng, bảng câu hỏi SUS và UAT Usability Report |

### 3.2. Đặc tả chi tiết từng chỉ số KPI định lượng

#### KPI-01: Tính chính xác và Toàn vẹn Giữ hàng nguyên tử (Inventory Atomic Hold)

- **Mô tả chi tiết & Công thức đo lường:** Đảm bảo tính nhất quán tuyệt đối về tồn kho hàng độc bản khi có nhiều người mua cùng thanh toán; giải phóng tồn kho đúng thời hạn TTL.

- **Ngưỡng cam kết (Target):**

  - Tỷ lệ giữ hàng thành công chống race condition: 100%.

  - Thời gian giữ hàng chuẩn xác: 10 phút (+/- 5s).

  - Tồn kho quá hạn được giải phóng tự động: &lt;= 5s sau khi hết TTL.

- **Phương pháp & Bằng chứng kiểm chứng:** Bộ kiểm thử tự động tích hợp E2E chu trình thương mại (kiểm duyệt seller, checkout đa luồng) kết hợp kịch bản kiểm thử tải đồng thời.

#### KPI-02: Hiệu năng & Thời gian phản hồi hệ thống (API Response Time & Performance)

- **Mô tả chi tiết & Công thức đo lường:** Tốc độ đáp ứng của các API nghiệp vụ trọng yếu (Catalog, Chi tiết món đồ, Giỏ hàng, Checkout, Tra cứu đơn) dưới tải truy cập.

- **Ngưỡng cam kết (Target):**

  - Thời gian phản hồi trung bình API cốt lõi: &lt;= 200ms (ở phân vị P95).

  - First Contentful Paint (FCP) phía giao diện Frontend: &lt;= 1.5s.

  - Tỷ lệ Uptime hệ thống: >= 99.5%.

- **Phương pháp & Bằng chứng kiểm chứng:** Đo lường bằng Lighthouse Audit, k6 load testing report và NestJS logging interceptor.

#### KPI-03: Độ an toàn giao dịch, Ký quỹ Escrow & Hoàn tiền (Transaction & Escrow)

- **Mô tả chi tiết & Công thức đo lường:** Độ tin cậy trong luồng tiền: Khớp trạng thái cổng thanh toán trực tuyến (MoMo/dự phòng)/COD, tự động hoàn tiền ví nội bộ và thời gian bảo vệ người mua.

- **Ngưỡng cam kết (Target):**

  - Sai lệch trạng thái thanh toán trực tuyến/COD: 0%.

  - Thời gian hoàn tiền vào Ví nội bộ: &lt;= 5s (tối đa không quá 5 phút khi nghẽn mạng).

  - Ký quỹ Escrow bảo vệ người mua chuẩn: 72 giờ (đếm ngược chính xác 100%).

- **Phương pháp & Bằng chứng kiểm chứng:** Bộ E2E Integration Test vòng đời đơn hàng, log tra soát thanh toán trực tuyến và Database Audit Log.

#### KPI-04: Chất lượng mã nguồn, Kiểm thử tự động & An toàn thông tin (Code Quality & Security)

- **Mô tả chi tiết & Công thức đo lường:** Mức độ tuân thủ quy chuẩn lập trình, độ bao phủ kiểm thử và bảo mật mã nguồn không để lộ thông tin nhạy cảm.

- **Ngưỡng cam kết (Target):**

  - Độ bao phủ mã nguồn mô-đun cốt lõi (Code Coverage): >= 70%.

  - Số lỗi linter và typecheck: 0.

  - Số secret/khóa API bị lộ: 0.

  - Tỷ lệ test case tự động pass trên CI: 100%.

- **Phương pháp & Bằng chứng kiểm chứng:** Báo cáo Jest Coverage Report, kết quả chạy linter/TypeScript check, báo cáo quét bảo mật Gitleaks.

#### KPI-05: Khả dụng và Trải nghiệm người dùng thực nghiệm (Usability & User Acceptance)

- **Mô tả chi tiết & Công thức đo lường:** Mức độ dễ sử dụng và tính trực quan của nền tảng khi đưa vào thực nghiệm với người dùng thật thuộc nhóm đối tượng mục tiêu tại TP.HCM.

- **Ngưỡng cam kết (Target):**

  - Số người dùng thực tế tham gia nghiệm thu: >= 10 người.

  - Tỷ lệ hoàn thành trọn vẹn tác vụ (Task Completion Rate): >= 90%.

  - Điểm đánh giá thang đo chuẩn hóa SUS (System Usability Scale): >= 80/100.

  - Số vòng cải tiến tính năng sau phản hồi: >= 1 vòng.

- **Phương pháp & Bằng chứng kiểm chứng:** Biên bản thực nghiệm người dùng, bảng câu hỏi SUS chuẩn hóa và Báo cáo nghiệm thu khả dụng (UAT Usability Report).

---

## 4. CAM KẾT MÔI TRƯỜNG TRIỂN KHAI VÀ HÌNH THỨC NGHIỆM THU

1. **Môi trường vận hành:**

   - Sản phẩm cam kết được triển khai trên môi trường **Staging công khai** (hoặc Production) có thể truy cập qua Internet, kết nối cơ sở dữ liệu đám mây và cấu hình đầy đủ biến môi trường.

   - Sẵn sàng cung cấp tài khoản mẫu (Buyer, Seller Shop Owner, Admin) để Hội đồng chấm và Giảng viên phản biện trực tiếp thao tác.

2. **Kịch bản Demo trực tiếp:**

   - Thực hiện demo trực tiếp toàn bộ chu trình nghiệp vụ (End-to-End Flow): Đăng nhập -&gt; Đăng sản phẩm với Gemini AI -&gt; Thêm giỏ hàng -&gt; Tạm giữ hàng 10 phút -&gt; Tính phí ship GHN -&gt; Thanh toán MoMo / COD -&gt; Giao hàng -&gt; Ký quỹ Escrow 72h -&gt; Xác nhận đơn hoặc mở khiếu nại trả hàng -&gt; Hoàn tiền ví nội bộ.

   - Cam kết 0 **lỗi chặn (Zero Blocker/Crash)** trong quá trình bảo vệ.

---

## 5. CAM KẾT ĐÓNG GÓP VÀ TRÁCH NHIỆM THÀNH VIÊN

- Hai sinh viên cam kết chia đều khối lượng công việc và trách nhiệm với tỷ lệ **50% — 50%**.

- Sinh viên **Bùi Hải Dương** phụ trách: Kiến trúc hệ thống, Quản lý tài khoản & Sổ địa chỉ hành chính, Catalog & Gemini AI, Giỏ hàng & Tạm giữ hàng 10 phút, Quản lý đóng gói & Tích hợp vận chuyển GHN Sandbox; Soạn thảo đặc tả SRS/SDD và Kế hoạch kiểm thử chất lượng.

- Sinh viên **Bùi Thành Tâm** phụ trách: Thanh toán MoMo Sandbox & Tra soát giao dịch, Giao hàng thu hộ COD & Đối soát GHN, Vòng đời đơn hàng State Machine & Ký quỹ Escrow 72h, Khiếu nại trả hàng & Admin Case phân xử, Ví hoàn tiền & Rút tiền Shop; Thiết kế hệ thống biểu đồ kiến trúc PlantUML, Khảo sát người dùng và Thực nghiệm kiểm thử khả dụng (UAT).

- Mọi kết quả công việc đều được minh chứng bằng mã nguồn, kiểm thử tự động và commit lịch sử trên GitHub repository.
