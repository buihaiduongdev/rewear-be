# SỔ THEO DÕI TIẾN ĐỘ ĐỒ ÁN VÀ LỊCH SỬ BÁO CÁO GVHD (PROGRESS LOG)

- **Tên đề tài:** Xây dựng Hệ thống Website bán quần áo đã qua sử dụng (Tên ứng dụng: **Re.wear**)
- **Mã đề tài cổng Project:** `358` ([Link đề tài](https://projects-fit.hcmute.edu.vn/?view=student-mytopic&topic=358))
- **Giảng viên hướng dẫn (GVHD):** ThS. Nguyễn Minh Đạo
- **Giảng viên phản biện (GVPB):** ThS. Nguyễn Trần Thi Văn
- **Sinh viên thực hiện:**
  1. Bùi Hải Dương — MSSV: `23110197` (Trưởng nhóm)
  2. Bùi Thành Tâm — MSSV: `23110310` (Thành viên)
- **Học kỳ:** HK1 — Năm học 2026-2027 (Kế hoạch 15 tuần: 14/09/2026 – 27/12/2026)

---

## 1. BẢNG TỔNG HỢP THEO DÕI TIẾN ĐỘ ĐỊNH KỲ (CHU KỲ 2 TUẦN / LẦN)

> **Căn cứ Rubric & Cổng kiểm tra hồ sơ:** Bắt buộc ghi chép lịch sử làm việc tối thiểu 2 tuần/lần; GVHD duyệt theo chu kỳ (tránh điểm chặn **G2**). Các tuần chi tiết được đồng bộ song song với hệ thống Quản lý Đề tài HCMUTE.

| Đợt báo cáo | Khoảng thời gian | Nội dung đã hoàn thành | Vướng mắc & Rủi ro kỹ thuật | Kế hoạch đợt tới | Ghi nhận thay đổi thiết kế theo góp ý GVHD | Xác nhận GVHD |
|---|---|---|---|---|---|---|
| **Đợt 1 (Tuần 1 – 2)** | 14/09/2026 – 27/09/2026 | Khảo sát bài toán thời trang 2hand, phân tích 4 nhóm tác nhân (Guest, Buyer, Shop, Admin); xây dựng quy trình nghiệp vụ tổng quát và danh mục chức năng MVP. | Phạm vi ban đầu quá rộng (nhiều tính năng phân tích dữ liệu/ML chưa khả thi cho MVP). | Hoàn thiện Use Case tổng quát, lược đồ thực thể ERD và Activity Diagrams. | **GVHD chỉ đạo:** Không đưa các ưu/nhược điểm ngoài kỹ thuật vào khảo sát; tập trung chức năng thương mại điện tử cốt lõi. | **Đã duyệt** (25/09/2026) |
| **Đợt 2 (Tuần 3 – 4)** | 28/09/2026 – 11/10/2026 | Hoàn thiện Chương 3 SRS/SDD: lược đồ Use Case, Activity Diagrams, Sequence Diagrams (Auth, Đăng bán, Đặt hàng, Thanh toán, Phân quyền shop). Tích hợp GHN tạo vận đơn. | Khâu tính cước vận chuyển đa shop và trạng thái giao hàng phụ thuộc API đối tác bên ngoài. | Tinh gọn phân nhóm nghiệp vụ, thiết lập cấu trúc Authentication Next.js & NestJS, dựng mockup UI. | **GVHD chỉ đạo:** Bổ sung thêm các quy trình hoạt động chính của hệ thống; chuyển vận chuyển từ nhập tay sang tạo vận đơn qua API. | **Đã duyệt** (08/10/2026) |
| **Đợt 3 (Tuần 5 – 6)** | 12/10/2026 – 25/10/2026 | Thiết lập kiến trúc NestJS/Next.js, Zod Schema, OpenAPI. Chốt luồng giỏ hàng, khóa giữ hàng 10 phút, checkout đa kiện, tách đơn theo shop, cơ chế ký quỹ (escrow) 72h. | Tránh phụ thuộc cơ chế giữ tiền của cổng thanh toán MoMo; phân biệt thời gian giữ hàng và giữ số dư ví. | Triển khai API Product lifecycle, Cart, Seed data và kết nối giao diện Home theo Figma. | Chuyển toàn bộ việc quản lý số dư ký quỹ về sàn (Database Re.wear) thay vì phụ thuộc hold của cổng thanh toán. | **Đã duyệt** (22/10/2026) |
| **Đợt 4 (Tuần 7 – 8)** | 26/10/2026 – 08/11/2026 | Triển khai mã nguồn API Product, Cart, Seed DB, UI Home responsive. Chốt toàn bộ 15 nhóm quy tắc nghiệp vụ trong `DECISIONS.md` (Shop RBAC, KYC, tranh chấp SLA, COD). Chuẩn bị bộ hồ sơ `submission_docs`. | Đảm bảo tính nhất quán giữa tài liệu nộp, quyết định kiến trúc và mã nguồn thực tế. | Hoàn thiện phiếu khảo sát thực tế, tài liệu SRS/SDD chi tiết và cam kết Bước 3 có xác nhận GVHD. | Đơn giản hóa Shop RBAC: 1 Owner duy nhất quản lý thành viên; kiểm duyệt tin đăng lại khi sửa thông tin/ảnh. | **Đã duyệt** (07/11/2026) |
| **Đợt 5 (Tuần 9 – 10)** | 09/11/2026 – 22/11/2026 | Chuẩn hóa toàn bộ máy trạng thái (XState) đơn hàng/khiếu nại; hoàn thiện ví hoàn tiền, thanh toán full wallet, rút tiền shop, phí sàn; xây dựng Wishlist, Coins, Đánh giá shop, Chat Buyer-Shop, Thông báo trung tâm; hoàn thiện Frontend Seller Dashboard & Product detail kết nối API thật bám sát Figma; tối ưu hóa tìm kiếm sản phẩm và seed dữ liệu tương tác. | Tích hợp đồng bộ phân trang, thời gian và dữ liệu giữa NestJS & Next.js. | Hoàn thiện kiểm thử E2E liên thông toàn luồng và rà soát báo cáo Bước 3. | Chuẩn hóa máy trạng thái tập trung bằng XState; chuyển Seller Dashboard từ mock data sang 100% API contract thực tế. | **Đã nộp T9** / **Đã nộp T10** (22/11/2026) |
| **Đợt 6 (Tuần 11)** | 23/11/2026 – 26/11/2026 | Hoàn thiện và gộp vào nhánh chính KYC chủ shop và gia hạn giấy tờ 30 ngày, báo cáo vi phạm, kho lấy hàng 3 cấp nối GHN Sandbox, quản lý media thống nhất; nâng cấp thông báo sang Transactional Outbox + Redis + BullMQ + SSE; chuyển tác vụ nền sang NestJS Schedule; thiết lập Docker/Terraform/CD; hoàn thiện FE chi tiết đơn hàng người mua và form kho lấy hàng 3 cấp; mở các PR bổ sung tính năng BE và màn hình FE còn lại. | Backend sử dụng Redis, hàng đợi nền và SSE nên cần môi trường máy chủ chạy liên tục thay vì chạy tạm trên serverless. | Review và gộp các PR còn mở, kiểm thử toàn luồng trên trình duyệt, triển khai bản demo ổn định, cập nhật SRS/SDD và sơ đồ, thực nghiệm người dùng và hoàn thiện hồ sơ nộp khoa. | Nâng cấp hệ thống thông báo sang Transactional Outbox + Redis + BullMQ + SSE; chuẩn hóa tác vụ nền bằng NestJS Schedule và tách rõ media công khai/riêng tư. | **Đã nộp T11** (26/11/2026) |
| **Đợt 7 (Tuần 12 – 13)** | 27/11/2026 – 11/12/2026 | Review và gộp các PR tính năng còn lại (AI gợi ý mô tả Gemini, lọc tỉnh/thành, thanh toán muộn, rút tiền UNC, chat thẻ đơn hàng); đồng bộ toàn bộ màn hình FE; chuẩn hóa tầng hạ tầng ngoài (AI, PayOS, GHN, Storage) và cấu hình tập trung; tinh gọn các module BE, cắt phụ thuộc chéo, dọn mã thừa và khử trùng lặp; khắc phục lỗi hiển thị khiếu nại, hoàn tiền, phản hồi lỗi GHN và điều hướng quản trị trên di động. | Trang shipper test của GHN Sandbox đã đóng nên không thể tự đổi trạng thái vận đơn trực tiếp từ phía GHN khi kiểm thử toàn luồng giao hàng/khiếu nại. | Tinh gọn khối tài chính/thanh toán, đồng bộ FE với các thay đổi BE mới, kiểm thử toàn luồng trên môi trường tích hợp thật, triển khai bản demo ổn định và cập nhật báo cáo/sơ đồ. | Gỡ tích hợp MoMo ở BE để tập trung PayOS + COD + Ví + Xu; tách hạ tầng AI dùng chung; đóng đề xuất màn hình duyệt giờ giao hàng thủ công để tránh rườm rà. | **Đã duyệt T12 & T13** (11/12/2026) |
| **Đợt 8 (Tuần 14)** | 12/12/2026 – 20/12/2026 | Tinh gọn CSDL BE (cột tiền tệ `bigint`, index FK, hợp nhất bảng ví/xu, bỏ bảng/cột dư thừa ở giỏ hàng/đơn hàng/khiếu nại); tự động xác minh giao hàng qua webhook, bổ sung API quản trị/doanh thu và dọn seed dư thừa; đồng bộ UI Frontend (`WorkspaceShell`, phân trang, thao tác nhanh Seller, giả lập shipper, lightbox, trang Admin); sửa CD ARM64 và triển khai Staging HTTPS (EC2 + Vercel), đo tải k6 & Lighthouse, kiểm thử E2E liên vai trò; hoàn thiện `SRS_SDD.MD`, `PERFORMANCE_REPORT.MD`, `TEST_PLAN_AND_CASES.MD` và bộ sơ đồ; mở 2 PR dọn tài liệu/test cuối và hoàn thiện 6 spec Cypress E2E. | Cypress `16.2.0` gặp lỗi tương thích với Chrome `159` trên máy phát triển (đã dùng Electron chạy kiểm chứng E2E local). | Chốt gộp 2 PR dọn dẹp tài liệu/test cuối ở Backend và Frontend, nghiệm thu UAT cuối cùng trên Staging và đóng gói hồ sơ nộp khoa. | Bỏ `dispute_evidence` và 8 cột dư thừa trên bảng đơn hàng (suy diễn từ `order_events`); bỏ 2 tài khoản seed dư thừa; tách rõ kết quả CI với E2E local trong tài liệu kiểm thử. | **Bản nháp T14** (20/12/2026) |

---

## 2. NHẬT KÝ CHI TIẾT CÁC LẦN BÁO CÁO TUẦN TRÊN HỆ THỐNG CỦA KHOA

Trích xuất trực tiếp từ Cổng Quản lý Đề tài Khoa CNTT — Trường ĐH Sư phạm Kỹ thuật TP.HCM:

### Tuần 1 — Nộp lúc 15:25 ngày 17/09/2026 (Trạng thái: Đã duyệt)
* **Nội dung báo cáo:**
  * Khảo sát các chức năng cốt lõi cho nền tảng thương mại điện tử thời trang secondhand đồ án tốt nghiệp: đăng tin, kiểm soát tình trạng sản phẩm, tìm kiếm lọc đa thuộc tính, thương lượng chat, thanh toán tạm giữ (escrow), đánh giá uy tín và tích hợp vận chuyển.
  * Nghiên cứu các giải pháp kỹ thuật nâng cao: chống tranh chấp race condition giữ hàng, kiến trúc Module NestJS, caching chiến lược và tối ưu hiệu năng.
* **AI hỗ trợ:** Gemini 3.8 — Hỗ trợ gợi ý các nhóm tính năng và kiến trúc kỹ thuật phù hợp cho đồ án e-commerce secondhand.
* **Sinh viên đã sửa:** Tinh lọc các tính năng thực tế, phân tách các bảng danh mục chức năng theo phạm vi tiểu luận chuyên ngành.
* **Xác nhận GVHD:** **Đã duyệt**

### Tuần 2 — Nộp lúc 11:30 ngày 25/09/2026 (Trạng thái: Đã duyệt)
* **Nội dung báo cáo:**
  * Phân tích các đối tượng tham gia hệ thống và xác định phạm vi chức năng tương ứng (Guest, Buyer, Shop, Admin).
  * Xây dựng quy trình nghiệp vụ tổng quát cho website bán quần áo đã qua sử dụng.
  * Phân tích yêu cầu chức năng cho từng nhóm người dùng; xác định yêu cầu chức năng hệ thống và yêu cầu phi chức năng.
  * Điều chỉnh phạm vi chức năng theo góp ý của GVHD, tập trung vào các chức năng cốt lõi.
* **AI hỗ trợ:** ChatGPT (GPT-5.5) — Hỗ trợ rà soát phần khảo sát, phân tích yêu cầu và đề xuất cấu trúc quy trình tổng quát.
* **Sinh viên đã sửa:** Kiểm tra theo yêu cầu đề tài và góp ý GVHD; lựa chọn chức năng phù hợp; tinh chỉnh diễn đạt và chuẩn hóa nghiệp vụ.
* **Nhận xét của GVHD:** **"Đã nhận. Phần khảo sát không nên đưa các ưu/nhược điểm không liên quan đến mặt kỹ thuật."**

### Tuần 3 — Nộp lúc 00:49 ngày 02/10/2026 (Trạng thái: Đã duyệt)
* **Nội dung báo cáo:**
  * Hoàn thiện phần phân tích và thiết kế hệ thống cho website Re.wear.
  * Rà soát, điều chỉnh yêu cầu chức năng, yêu cầu phi chức năng và phạm vi đề tài.
  * Hoàn thiện mô hình quan hệ thực thể (ERD) và các thực thể chính.
  * Xây dựng danh sách Use Case và đặc tả các Use Case chính.
  * Xây dựng lược đồ hoạt động (Activity Diagrams) cho các quy trình nghiệp vụ chính.
  * Xây dựng lược đồ tuần tự (Sequence Diagrams) cho: đăng nhập, đăng sản phẩm, đặt hàng, thanh toán trực tuyến, xử lý đơn hàng và mời/phân quyền nhân viên shop.
* **AI hỗ trợ:** ChatGPT (GPT-5.6) — Hỗ trợ rà soát Use Case, Activity Diagram và Sequence Diagram.
* **Sinh viên đã sửa:** Chọn lọc và điều chỉnh nội dung theo phạm vi đề tài; hoàn thiện các luồng nghiệp vụ, tác nhân, phân quyền dựa trên thiết kế thực tế.
* **Nhận xét của GVHD:** **"Đã nhận. Nhóm bổ sung thêm các quy trình hoạt động chính cửa đề tài."**

### Tuần 4 — Nộp lúc 21:40 ngày 08/10/2026 (Trạng thái: Đã duyệt)
* **Nội dung báo cáo:**
  * Hoàn thiện Chương 3 – Phân tích và thiết kế hệ thống.
  * Rà soát các quy tắc nghiệp vụ cốt lõi; xác định tác nhân và chức năng tương ứng; hoàn thiện Use Case tổng quát.
  * Bổ sung chức năng quản lý shop, phân quyền nhân viên, thanh toán và vận chuyển.
  * Điều chỉnh nghiệp vụ vận chuyển sang tích hợp đơn vị vận chuyển (tạo vận đơn tự động và cập nhật trạng thái giao hàng qua API).
  * Tiếp tục xây dựng đặc tả Use Case, Activity/Sequence Diagrams; đối chiếu tính thống nhất toàn diện.
* **AI hỗ trợ:** ChatGPT (GPT-5.6) — Hỗ trợ đề xuất cấu trúc Chương 3, rà soát luồng nghiệp vụ và tinh chỉnh lược đồ thiết kế.
* **Sinh viên đã sửa:** Điều chỉnh tác nhân, chức năng, quy tắc phân quyền shop, quy trình vận chuyển và xử lý đơn hàng; đồng bộ với thiết kế thực tế.
* **Nhận xét của GVHD:** **"Đã nhận"**

### Tuần 5 — Nộp lúc 18:27 ngày 15/10/2026 (Trạng thái: Đã duyệt)
* **Nội dung báo cáo:**
  * Cập nhật bảng yêu cầu nghiệp vụ: bổ sung cột Đối tượng nghiệp vụ, phân nhóm công việc, loại bỏ chức năng trùng lặp.
  * Cập nhật quy định xử lý khiếu nại, trả hàng và hoàn tiền (SLA khiếu nại, mở bằng chứng unbox).
  * Điều chỉnh nghiệp vụ vận chuyển từ nhập thủ công sang API đối tác GHN (cập nhật đặc tả Use Case vận chuyển đủ luồng chính/phụ/ngoại lệ).
  * Thiết lập xác thực (Authentication) nền tảng cho Next.js Frontend và NestJS Backend.
  * Xây dựng các bản mockup UI sơ bộ trên Figma định hướng bố cục và luồng thao tác.
* **AI hỗ trợ:** ChatGPT (GPT-6) — Tư vấn cấu trúc auth Next.js / NestJS, bố cục UI và tổng hợp tài liệu báo cáo.
* **Sinh viên đã sửa:** Điều chỉnh phương án kỹ thuật phù hợp với phạm vi; thiết lập mã nguồn auth; dựng mockup UI trên Figma; rà soát đặc tả Use Case.
* **Nhận xét của GVHD:** **"Đã nhận"**

### Tuần 6 — Nộp lúc 12:20 ngày 22/10/2026 (Trạng thái: Đã duyệt)
* **Nội dung báo cáo:**
  * Rà soát đối chiếu đặc tả Use Case, sơ đồ và mã nguồn hiện có; làm rõ luồng giỏ hàng và checkout (Atomic hold 10 phút, thanh toán 1 lần, tách đơn theo shop).
  * Hoàn thiện quy tắc thanh toán, vận chuyển, khiếu nại, trả hàng, hoàn tiền và quyết toán người bán. Tách bạch thời gian giữ hàng (10 phút) với thời gian ký quỹ chờ mở số dư (72 giờ).
  * Không phụ thuộc cơ chế giữ tiền riêng của cổng thanh toán; quản lý số dư ký quỹ tại sàn Re.wear.
  * Xuất bộ 28 sơ đồ PlantUML chuẩn hóa vào repository (`docs/diagrams/`); hoàn thiện trang tổng quan tài liệu và liên kết nhóm màn hình Figma.
  * Backend bổ sung presigned URL lưu trữ ảnh, chuẩn hóa OpenAPI, refactor request validation sang Standard Schema / Zod.
* **AI hỗ trợ:** ChatGPT (GPT-6) — Hỗ trợ phân tích sai khác, sinh mã PlantUML, liên kết Figma và refactor validation.
* **Sinh viên đã sửa:** Chốt dứt khoát quyết định không phụ thuộc vào hold của cổng thanh toán; chuyển sang escrow nội bộ; yêu cầu tinh gọn giao diện và loại bỏ các thành phần ngoài phạm vi.
* **Nhận xét của GVHD:** **"Đã nhận"**

### Tuần 7 — Nộp lúc 22:23 ngày 28/10/2026 (Trạng thái: Đã duyệt)
* **Nội dung báo cáo:**
  * Đồng bộ contract API giữa Backend và Frontend bằng Orval codegen (tự động sinh client, hooks, Zod schema).
  * Hoàn thiện vòng đời sản phẩm tại Backend: lưu nháp, kiểm tra tình trạng/khuyết điểm/số đo, gửi duyệt, phê duyệt, từ chối; ẩn tin kiểm duyệt lại khi người bán sửa nội dung; ngăn sửa khi đang khóa giữ hoặc đã bán.
  * Xây dựng dữ liệu Seed và Factory chuẩn phục vụ dev & test (tài khoản vai trò, danh mục, shop, sản phẩm mẫu).
  * Triển khai trang chủ Marketplace responsive trên Next.js kết nối API thật (tìm kiếm, lọc, phân trang, xem nhanh).
  * Hoàn thiện API giỏ hàng: kiểm tra tồn kho độc bản, chống thêm trùng, chặn người bán tự thêm đồ của chính mình.
  * Bổ sung kiểm thử tự động API với PostgreSQL, kiểm thử concurrency và E2E Home page.
* **AI hỗ trợ:** ChatGPT (GPT-6) — Hỗ trợ sinh mã Orval client, seed factory, test case concurrency và tài liệu kỹ thuật.
* **Sinh viên đã sửa:** Chốt logic kiểm duyệt sản phẩm khi sửa thông tin; yêu cầu test với dữ liệu PostgreSQL thực tế; tách PR độc lập để review.
* **Nhận xét của GVHD:** **"Đã nhận"**

### Tuần 8 — Nộp lúc 23:48 ngày 07/11/2026 (Trạng thái: Chờ duyệt)
* **Nội dung báo cáo:**
  * Rà soát toàn diện danh mục yêu cầu nộp theo Rubric Khoa và Cổng kiểm tra hồ sơ; cấu trúc thư mục `docs/submission_docs/`.
  * Chốt và ban hành toàn bộ 15 nhóm quy tắc nghiệp vụ cốt lõi trong `DECISIONS.md` (PR #26): Shop RBAC (1 Owner duy nhất, Manager, Staff), Seller KYC, thời hạn giữ tiền 72h, quy trình xử lý khiếu nại unbox, chat Buyer-Shop, đánh giá shop, COD.
  * Lập kế hoạch phân công công việc (`LIST_TASK.MD`) và cam kết sản phẩm Bước 3 (`COMMITMENT_STEP3.MD`).
* **AI hỗ trợ:** ChatGPT (GPT-6) — Hỗ trợ tổng hợp danh mục file nộp, cấu trúc decision log và kế hoạch chuẩn bị hồ sơ.
* **Sinh viên đã sửa:** Phản biện và trực tiếp lựa chọn phương án nghiệp vụ; chuẩn hóa mô hình shop sở hữu đơn lẻ; bảo đảm toàn bộ nội dung khớp với mã nguồn thực tế.

### Tuần 9 — Nộp lúc 23:15 ngày 15/11/2026 (Trạng thái: Đã duyệt)
* **Nội dung báo cáo:**
  * Sắp xếp lại tài liệu kỹ thuật trong repository, lưu trữ các đặc tả cũ (`docs/archive/`) và cập nhật trang chỉ dẫn README.
  * Rà soát và thống nhất cách xử lý dữ liệu đầu vào (Input Validation & DTOs), cập nhật thông tin danh mục, cửa hàng và địa chỉ hành chính.
  * Tổ chức lại hệ thống kiểm thử tự động 3 tầng (Unit, Integration, E2E); cấu hình PostgreSQL cho kiểm thử và CI GitHub Actions. Kiểm tra luồng từ đăng sản phẩm, duyệt tin đến giỏ hàng và checkout.
  * Chuyển phân trang danh sách sản phẩm và người dùng sang thư viện chung (`nestjs-paginate`), hỗ trợ tìm kiếm đa thuộc tính, sắp xếp và lọc.
* **AI hỗ trợ:** Codex, Claude 3.5 Sonnet và Antigravity — Hỗ trợ rà soát cấu trúc phân trang API, sinh cấu hình PostgreSQL container cho workflow CI và cập nhật tài liệu kỹ thuật.
* **Sinh viên đã sửa:** Trực tiếp lựa chọn phạm vi phân trang, rà soát tính tương thích ngược của API; cấu hình biến môi trường kết nối database test an toàn và kiểm tra pass 100% test suites trước khi tạo PR review.
* **Nhận xét của GVHD:** **"Đã nhận"**

### Tuần 10 — Nộp lúc 19:05 ngày 22/11/2026 (Trạng thái: Chờ duyệt)
* **Nội dung báo cáo:**
  * Chuẩn hóa máy trạng thái miền (Domain State Machines) trên backend bằng XState cho vòng đời đơn hàng, sản phẩm và khiếu nại, bảo đảm chuyển trạng thái chặt chẽ và không lỗi luồng.
  * Hoàn thiện các nghiệp vụ thương mại cốt lõi tại Backend: thanh toán kết hợp số dư ví, rút tiền thủ công cho shop, cơ chế thu phí sàn và quản lý nợ; quy trình giải quyết khiếu nại hoàn tiền ví và xử lý sự cố đơn vị vận chuyển.
  * Xây dựng các phân hệ tương tác và tiện ích sàn: module Wishlist (danh sách yêu thích và lưu mua sau), hệ thống Xu tích lũy (Coins), đánh giá Shop xác thực, theo dõi Shop (Follows/Feed), thông báo trung tâm (inbox) và kênh chat Người mua - Shop kèm bằng chứng ảnh an toàn.
  * Nâng cấp bảo mật Next.js 16.4.6 và hoàn thiện giao diện Frontend bám sát Figma: trang chi tiết sản phẩm kết nối API thực tế, tinh chỉnh giỏ hàng và đặt hàng hỗ trợ chọn nhiều món, tích hợp bộ chọn địa chỉ hành chính có tìm kiếm.
  * Triển khai phân hệ người bán (Seller Workspace & Dashboard) trên Frontend: thay thế toàn bộ dữ liệu mẫu (mock) bằng API thật, cho phép quản lý sản phẩm, đơn hàng và hồ sơ cửa hàng.
  * Tối ưu hóa hiệu năng tìm kiếm sản phẩm và bổ sung dữ liệu Seed phục vụ kiểm thử liên thông toàn hệ thống.
* **AI hỗ trợ:** Codex và Antigravity (Gemini 3.8 Flash, Claude).
* **Prompt:** Hỗ trợ chuẩn hóa máy trạng thái đơn hàng và khiếu nại bằng XState, triển khai module Wishlist, Chat Buyer-Shop, tối ưu hóa tìm kiếm sản phẩm và hoàn thiện kết nối API thật cho Seller Dashboard trên Frontend.
* **AI tạo ra:** AI hỗ trợ sinh mã logic state machine, cấu trúc endpoint Chat và Notification, refactor các component giao diện React Query, seed dữ liệu tương tác người dùng và cập nhật nhật ký AI.
* **Sinh viên đã sửa:** Sinh viên trực tiếp phản biện và chốt kiến trúc luồng thanh toán ví, phân quyền chat và duyệt sản phẩm; rà soát coding convention, kiểm thử các API trên môi trường local với PostgreSQL và GHN Sandbox trước khi tạo PR và merge.

### Tuần 11 — Nộp lúc 23:25 ngày 26/11/2026 (Trạng thái: Chờ duyệt)
* **Nội dung báo cáo:**
  * Hoàn thiện và gộp vào nhánh chính ở Backend: quy trình đăng ký và gia hạn giấy tờ KYC cho chủ shop (ân hạn 30 ngày), báo cáo vi phạm, kết nối địa chỉ kho lấy hàng 3 cấp trực tiếp với GHN Sandbox và thống nhất quản lý ảnh/tài liệu công khai và riêng tư.
  * Nâng cấp hệ thống thông báo sang Transactional Outbox kết hợp Redis, BullMQ và SSE để nhận thông báo thời gian thực và gửi email tự động; chuyển các tác vụ chạy nền sang NestJS Schedule và thiết lập cấu hình Docker, Terraform cùng GitHub Actions phục vụ triển khai.
  * Hoàn thiện và gộp ở Frontend trang chi tiết đơn hàng người mua và form địa chỉ lấy hàng 3 cấp kết nối GHN; mở các Pull Request chờ review cho các phần bổ sung còn lại (gợi ý mô tả sản phẩm bằng Gemini AI, lọc sản phẩm theo khu vực shop, thẻ đơn hàng trong chat, thanh toán MoMo Sandbox, ủy nhiệm chi rút tiền và các màn hình quản trị, khiếu nại/KYC, ví/xu, tương tác người dùng).
* **AI hỗ trợ:** Antigravity, Codex (OpenAI) — Gemini 4 Neon, Gemini 4 Hydrogen, Gemini 4 Carbon.
* **Prompt:** Hỗ trợ triển khai phần KYC chủ shop và gia hạn giấy tờ, kết nối địa chỉ kho lấy hàng 3 cấp với GHN Sandbox, nâng cấp hệ thống thông báo dùng Transactional Outbox với Redis, BullMQ và SSE, cấu hình Docker/Terraform và tiếp tục hoàn thiện các API Backend cùng màn hình Frontend còn thiếu bám sát thiết kế Figma.
* **AI tạo ra:** Gợi ý cấu trúc và viết mã cho luồng Outbox/BullMQ/SSE, cấu hình Redis/Docker/Terraform/CI, cập nhật các service Backend, tạo các màn hình giao diện Frontend tương ứng, bổ sung test tự động và cập nhật nhật ký AI.
* **Sinh viên đã sửa:** Tự kiểm tra lại từng module đã làm (thông báo, chat, đánh giá shop, báo cáo vi phạm, KYC và giao hàng), chỉnh lại cấu trúc dữ liệu và quyền truy cập ảnh công khai/riêng tư cho hợp lý, tối ưu lại các câu truy vấn hiển thị, đối chiếu giao diện với Figma và theo dõi CI xử lý lỗi test trước khi merge.

### Tuần 12 — Nộp lúc 23:30 ngày 06/12/2026 (Trạng thái: Đã duyệt)
* **Nội dung báo cáo:**
  * Hoàn thiện và gộp tính năng lên nhánh chính Backend: gợi ý mô tả sản phẩm bằng Gemini AI, lọc sản phẩm theo tỉnh/thành của shop, thanh toán MoMo Sandbox, hoàn tiền thanh toán muộn, tải chứng từ UNC khi rút tiền shop, tự động khởi tạo shop lấy hàng GHN theo từng địa chỉ và hỗ trợ thẻ đơn hàng trong chat.
  * Tinh gọn mã nguồn Backend: rà soát và dọn gọn đồng loạt các module vận chuyển, COD, đơn hàng, khiếu nại, tài chính/ví/xu, báo cáo, đánh giá, chat, sổ địa chỉ, shop/KYC và tầng validate đầu vào; loại bỏ các lớp trung gian, máy trạng thái và kiểm tra trùng lặp không cần thiết, thống nhất luồng sandbox.
  * Hoàn thiện và đồng bộ Frontend: review và gộp toàn bộ màn hình còn lại (gợi ý mô tả AI, quản trị sản phẩm/danh mục/khiếu nại/hoàn tiền/chi trả UNC/user/COD, thanh toán đa phương thức, ví/xu, tương tác xã hội và chat đọc ngữ cảnh từ tham số URL); đồng bộ lại contract sau khi Backend tinh gọn shop/KYC, lời mời thành viên, kết nối GHN, giỏ hàng và làm mới phí vận chuyển khi checkout.
  * Đang triển khai: tiếp tục tinh gọn module sản phẩm, kiểm duyệt và media trên nhánh local (tách Gemini sang hạ tầng AI dùng chung, thống nhất luồng chỉnh sửa sản phẩm đưa về bản nháp trước khi gửi duyệt lại, gỡ phụ thuộc chéo sang kiểm duyệt).
* **AI hỗ trợ:** Codex, Antigravity (Gemini 4 Carbon, Gemini 4 Hydrogen, GPT 6.1 Terra).
* **Prompt:** Rà soát và tinh gọn các module Backend (giảm file lẻ, bỏ logic trùng lặp và phụ thuộc chéo), tách tích hợp Gemini sang hạ tầng AI dùng chung, đơn giản hóa luồng chỉnh sửa và kiểm duyệt sản phẩm, đồng bộ lại hợp đồng API và xử lý lỗi tích hợp giữa Frontend với Backend trên các màn hình checkout, giỏ hàng, shop/KYC và GHN.
* **AI tạo ra:** Phân tích cấu trúc và đề xuất phương án tinh gọn từng module Backend, refactor code các service/schema/hạ tầng AI, cập nhật màn hình và API client Frontend theo hợp đồng mới, bổ sung/cập nhật unit test, integration test và ghi nhận nhật ký AI.
* **Sinh viên đã sửa:** Trực tiếp review các PR và diff trước khi gộp, quyết định hoàn tác và đưa lại bản refactor shop/KYC đã kiểm tra kỹ, phản biện để loại bỏ các kiểm tra dư thừa (bỏ bước cập nhật ngược vào bảng kiểm duyệt khi sửa bản nháp, gộp luồng chỉnh sửa sản phẩm về một đường qua bước gửi duyệt, bỏ endpoint ẩn/hiện listing không phù hợp với đồ secondhand và bỏ transaction thừa ở bước tạo sản phẩm), kiểm tra lại ranh giới giữa các module và định hướng kiểm thử.

### Tuần 13 — Nộp lúc 09:21 ngày 11/12/2026 (Trạng thái: Đã duyệt)
* **Nội dung báo cáo:**
  * Hoàn tất tinh gọn sản phẩm, kiểm duyệt và media (Backend): hoàn thiện và gộp lên nhánh chính phần tinh gọn module sản phẩm, kiểm duyệt cùng tích hợp Gemini AI; dọn gọn module media và đưa việc kiểm tra định dạng/dung lượng tệp về đúng tầng hạ tầng lưu trữ.
  * Chuẩn hóa toàn bộ tầng hạ tầng ngoài và tập trung cấu hình (Backend): chuẩn hóa hạ tầng cổng thanh toán (PayOS) và vận chuyển (GHN) theo cùng cấu trúc provider/facade với storage và AI; tập trung toàn bộ cấu hình PayOS và GHN về một module cấu hình chung, loại bỏ các cờ bật/tắt môi trường dư thừa.
  * Tinh gọn checkout, gỡ bỏ cổng MoMo và dọn mã thừa (Backend): rút gọn trạng thái checkout và báo giá vận chuyển, cắt vòng phụ thuộc chéo giữa checkout và vận đơn, bổ sung bộ nhớ đệm ngắn hạn cho báo giá phí vận chuyển; dọn sạch tệp/export/gói phụ thuộc không dùng, xử lý cảnh báo quy chuẩn kiến trúc và khử trùng lặp ở nhóm đơn hàng, vận đơn và tranh chấp; gỡ bỏ tích hợp MoMo để tập trung duy trì cổng PayOS kết hợp COD, Ví và Xu.
  * Khắc phục lỗi hiển thị và tương tác (Frontend): làm rõ trạng thái hoàn tiền, thông tin gửi trả và hàng đợi xét lại khiếu nại; cải thiện thông báo lỗi kết nối kho lấy hàng GHN/ước tính vận chuyển khi checkout; sửa điều hướng khu vực quản trị trên thiết bị di động và cấu hình bỏ qua mã tự sinh khi kiểm tra chất lượng mã nguồn.
  * Vướng mắc và điều chỉnh thiết kế: trang shipper test của GHN Sandbox đã đóng nên nhóm đóng đề xuất bổ sung màn hình quản trị duyệt giờ giao hàng thủ công (cả BE lẫn FE) để tránh phát sinh cơ chế rườm rà, chốt hướng xử lý gọn cho môi trường demo/staging.
* **AI hỗ trợ:** Codex, Antigravity (GPT 6.1, Gemini 4).
* **Prompt:** Rà soát và chuẩn hóa toàn bộ tầng hạ tầng Backend (lưu trữ, thanh toán PayOS, vận chuyển GHN, AI) cùng module cấu hình tập trung; tinh gọn luồng sản phẩm, kiểm duyệt, media và checkout; dọn mã thừa, gỡ bỏ cổng thanh toán MoMo, xử lý các cảnh báo quy chuẩn kiến trúc và khử trùng lặp mã nguồn ở nhóm đơn hàng, vận đơn, tranh chấp; đồng thời sửa các lỗi hiển thị khiếu nại, hoàn tiền, phản hồi lỗi GHN và điều hướng quản trị trên di động ở Frontend.
* **AI tạo ra:** Phân tích cấu trúc module và kết quả quét chất lượng mã nguồn, đề xuất phương án chuẩn hóa tầng hạ tầng và cấu hình, thực hiện refactor mã nguồn Backend/Frontend theo từng PR nhỏ, cập nhật bộ kiểm thử unit/integration tương ứng và ghi nhận nhật ký sử dụng AI.
* **Sinh viên đã sửa:** Trực tiếp review toàn bộ diff và quyết định gộp từng PR; chủ động chốt các quyết định kiến trúc và nghiệp vụ gồm gỡ bỏ cổng thanh toán MoMo để tập trung vào PayOS + COD, bỏ các cờ bật/tắt môi trường thừa ở cấu hình PayOS/GHN, rút gọn trạng thái checkout và báo giá vận chuyển, bỏ các lớp wrapper trung gian thừa khi khử trùng lặp mã nguồn, và đóng các PR bổ sung cơ chế duyệt giờ giao hàng thủ công vì không cần thiết cho phạm vi đồ án.

### Tuần 14 — Bản nháp (12/12/2026 – 20/12/2026)
* **Nội dung báo cáo:**
  * Tinh gọn cơ sở dữ liệu và hoàn thiện nghiệp vụ Backend: gộp các PR nâng cột tiền tệ lên `bigint`, bổ sung chỉ mục khóa ngoại, hợp nhất bảng ví/xu và loại bỏ bảng, cột dư thừa ở giỏ hàng, đơn hàng (suy diễn lịch sử hủy/nhận hàng từ sự kiện đơn hàng) và khiếu nại (bỏ `dispute_evidence` và tag giả); tách loại thực thể thông báo cho Seller/Buyer, tự động hóa xác minh giao hàng qua webhook, bổ sung API quản trị/thống kê doanh thu và dọn tài khoản seed dư thừa.
  * Hoàn thiện và đồng bộ giao diện Frontend: gộp loạt PR thống nhất bố cục `WorkspaceShell`, phân trang, kiểu chữ, thẻ sản phẩm và đánh giá; bổ sung thao tác nhanh cho Seller, bộ lọc đơn hàng, trình giả lập shipper, lightbox ảnh riêng tư, trang quản trị đơn hàng/báo cáo/thống kê, đồng bộ luồng chứng cứ khiếu nại và validation `onTouched`.
  * Triển khai Staging HTTPS và kiểm thử toàn luồng: sửa workflow deploy Backend sang runner ARM64 gốc cùng quyền IAM OIDC/SSM, bật HTTPS qua Let's Encrypt cho Staging trên EC2 kết nối với Frontend trên Vercel, cấu hình Google OAuth và kiểm thử liên vai trò (Buyer, Seller Owner/Staff RBAC, Admin, giả lập shipper) trên Staging; đo hiệu năng tải (k6) và Lighthouse trên cả Local lẫn Staging.
  * Hoàn thiện bộ hồ sơ nộp khoa: gộp tài liệu đặc tả `SRS_SDD.MD`, `CODING_CONVENTION.MD`, `PERFORMANCE_REPORT.MD` kèm ảnh/log đo thực tế, `TEST_PLAN_AND_CASES.MD` (85,94% dòng lệnh trên Jest), `AI_LOG.MD` và bộ sơ đồ hệ thống.
  * Đang triển khai (PR đã mở, chưa merge): PR dọn tài liệu/ghi chú cũ, viết lại README chuẩn open-source, sắp xếp lại cấu trúc unit/node test và sửa test phân quyền shop ở Backend (CI đã xanh); PR dọn ghi chú cũ, gỡ snapshot thừa, cập nhật README và hoàn thiện lại 6 spec Cypress E2E theo giao diện/API hiện tại ở Frontend (đã chạy pass trên môi trường local).
* **AI hỗ trợ:** Antigravity, Codex (Gemini 4, GPT 6.1).
* **Prompt:** Tinh gọn cơ sở dữ liệu và bỏ các bảng/cột dư thừa ở Backend; đồng bộ giao diện Seller/Admin/Buyer và chứng cứ khiếu nại ở Frontend; khắc phục pipeline deploy ARM64, triển khai Staging HTTPS và kiểm thử toàn luồng; viết tài liệu SRS/SDD, báo cáo hiệu năng/kiểm thử theo số liệu đo thực tế, sắp xếp lại cấu trúc test và hoàn thiện lại bộ Cypress E2E theo ứng dụng hiện tại.
* **AI tạo ra:** Phân tích cấu trúc CSDL và đề xuất phương án tinh gọn schema/module; triển khai refactor và kiểm thử tự động ở Backend/Frontend; hỗ trợ cấu hình workflow deploy ARM64, kịch bản đo tải và trình duyệt Staging; soạn thảo SRS/SDD, báo cáo hiệu năng, độ phủ kiểm thử và cập nhật lại 6 spec Cypress E2E cùng tài liệu liên quan.
* **Sinh viên đã sửa:** Trực tiếp rà soát và duyệt gộp từng PR Backend/Frontend; chốt các quyết định tinh gọn dữ liệu (gộp bảng ví/xu, suy diễn trạng thái hủy/nhận từ lịch sử sự kiện đơn, bỏ bảng chứng cứ thừa và 2 tài khoản seed không dùng); tự cấu hình lại Google OAuth, đăng nhập Vercel và kiểm thử thực tế trên Staging; phản biện để loại bỏ nội dung tài liệu không thuộc phần nộp, viết lại README đúng chuẩn open-source, tách rõ phạm vi kiểm thử CI với E2E local và yêu cầu hoàn thiện lại bộ Cypress E2E theo đúng luồng hiện tại.
