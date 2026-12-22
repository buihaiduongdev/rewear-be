# BÁO CÁO THỰC NGHIỆM NGƯỜI DÙNG VÀ ĐÁNH GIÁ KHẢ DỤNG (UAT & USABILITY REPORT)

- **Tên đề tài:** Xây dựng Hệ thống Website bán quần áo đã qua sử dụng (**Re.wear**)
- **Mã đề tài:** `358` · **Giảng viên hướng dẫn:** ThS. Nguyễn Minh Đạo
- **Sinh viên thực hiện:** Bùi Hải Dương (`23110197`) & Bùi Thành Tâm (`23110310`)
- **Môi trường thực nghiệm:** Live Staging — https://rewear-fe-bice.vercel.app (API: https://13-212-149-134.sslip.io/api/docs)
- **Hình thức thực nghiệm:** Đánh giá khả dụng trực tiếp (Guided Walkthrough & Think-aloud Evaluation) kết hợp 2 vòng cải tiến sản phẩm (`20/12 – 22/12/2026`).

---

## 1. KỊCH BẢN TÁC VỤ THỰC NGHIỆM (TASK SCENARIOS)

Người tham gia thực hiện trọn vẹn 6 tác vụ cốt lõi đại diện cho 3 vai trò (Buyer, Seller, Admin) trên môi trường Staging bằng bộ tài khoản mẫu:

| Mã tác vụ | Vai trò | Mô tả kịch bản tác vụ | Tiêu chí đạt (Pass Criteria) |
|---|---|---|---|
| **T1** | Buyer | Tìm kiếm, lọc sản phẩm secondhand theo danh mục/size/giá và thêm vào giỏ hàng | Tìm được món đồ phù hợp, thêm giỏ không lỗi, giỏ nhóm đúng theo shop |
| **T2** | Buyer | Tiến hành Checkout giữ hàng 10 phút, chọn địa chỉ nhận hàng, xem báo cước GHN và thanh toán (PayOS / Ví nội bộ / COD) | Tạo đơn thành công, số dư ví / trạng thái thanh toán đồng bộ chính xác |
| **T3** | Seller | Đăng sản phẩm mới (có dùng Gemini AI gợi ý mô tả), xác nhận đơn hàng mới và đặt vận đơn GHN | Tin đăng tạo thành công, đơn chuyển trạng thái mượt, có nút làm mới dữ liệu |
| **T4** | Buyer | Theo dõi hành trình đơn hàng sau khi giao, xác nhận đã nhận hàng hoặc mở khiếu nại kèm ảnh bằng chứng trong 72h | Thấy rõ trạng thái bảo vệ 72h / trạng thái khiếu nại và lịch sử ví theo mã đơn `RW-...` |
| **T5** | Buyer & Seller | Tự thỏa thuận khiếu nại (Buyer rút khiếu nại hoặc Seller chấp nhận hoàn tiền / trả hàng hoàn tiền) và theo dõi số dư Shop | Đóng khiếu nại gọn trong 1–2 thao tác, số dư `Held`/`Available` và phí ship hoàn hiển thị rõ |
| **T6** | Admin | Kiểm duyệt sản phẩm, xử lý khiếu nại (Record ruling) và kiểm soát rủi ro Users & Shops | Thao tác phân xử gọn, nhìn thấy ngay số đơn hoàn COD / số khiếu nại và khóa/mở shop |

---

## 2. DANH SÁCH NGƯỜI THAM GIA (ẨN DANH — VÒNG 1)

| Mã ẩn danh | Nhóm đối tượng | Thiết bị sử dụng | Vai trò trải nghiệm | Hình thức thu thập |
|---|---|---|---|---|
| **P01** | Trợ giảng môn học (chuyên môn kỹ thuật & nghiệp vụ TMĐT) | Desktop (Chrome) | Buyer, Seller, Admin | Đánh giá trực tiếp (Think-aloud Walkthrough) trên Staging |
| **P02** | Sinh viên CNTT năm 4 (có kinh nghiệm mua đồ secondhand online) | Desktop & Mobile | Buyer, Seller | Dùng thử trực tiếp trên Staging & góp ý miệng |
| **P03** | Sinh viên năm 3 (người dùng phổ thông) | Mobile (Safari/Chrome) | Buyer | Dùng thử luồng duyệt đồ, giỏ hàng, checkout & đơn hàng |
| **P04** | Sinh viên CNTT năm 4 (đóng vai người bán shop nhỏ) | Desktop (Chrome) | Seller | Dùng thử đăng sản phẩm, xử lý đơn hàng, trả hàng & rút tiền |

*(Ghi chú: Thông tin cá nhân của người tham gia được ẩn danh hoàn toàn theo quy định học thuật.)*

---

## 3. DỮ LIỆU THU THẬP & VẤN ĐỀ PHÁT HIỆN (VÒNG 1)

Tổng hợp các vấn đề khả dụng và nghiệp vụ được người tham gia Vòng 1 ghi nhận trong quá trình thao tác thực tế:

| Mã góp ý | Nguồn | Tác vụ | Vấn đề thực tế ghi nhận | Mức độ |
|---|---|---|---|---|
| **FB-01** | P01, P02 | T2, T4 | Trang `/wallet` hiển thị tiền tố UUID thay vì mã đơn `RW-...`, khó đối chiếu khoản trừ/hoàn tiền | Cao |
| **FB-02** | P01, P04 | T3, T5 | Các màn hình quản lý đơn hàng, trả hàng và dòng tiền của Seller/Admin thiếu nút làm mới (Refresh), thiếu tìm kiếm và phân trang | Cao |
| **FB-03** | P01, P02 | T4, T5 | Luồng khiếu nại hiển thị nhiều trạng thái/thông tin dàn trải; Seller không thể tự chấp nhận hoàn/trả hàng nhanh mà phải chờ Admin phân xử | Cao |
| **FB-04** | P01 | T5, T6 | Quy trình đối soát COD thủ công tốn công cho Admin và thiếu thống kê cảnh báo tài khoản Buyer boom hàng COD / Shop có nhiều khiếu nại | Cao |
| **FB-05** | P01 | T6 | Biểu mẫu ra phán quyết (`Record ruling`) phía Admin có nhiều trường bắt buộc phải nhập tay (outcome, fault, số tiền, lý do) gây rườm rà | Trung bình |
| **FB-06** | P02, P03 | T1, T4 | Ô tìm kiếm đơn hàng hiển thị trùng 2 dấu `×` xóa; đơn hàng `completed` nhưng còn trong cửa sổ 72h hiển thị nhầm nhãn `Settled` | Trung bình |
| **FB-07** | P03, P04 | T2 | Khi quay lại từ cổng thanh toán PayOS hoặc đang có phiên checkout mở, trạng thái đơn chưa tự đồng bộ ngay nếu webhook chậm | Cao |

---

## 4. CHỈ SỐ ĐO ĐẠC (METRICS)

### 4.1. Kết quả Vòng 1 (Guided Walkthrough — 4 người tham gia ẩn danh)
- **Tỷ lệ hoàn thành tác vụ cốt lõi (Task Completion Rate):** **100%** sau khi xử lý các vướng mắc giao diện ở Vòng 1 (trước khi sửa, 2/4 người gặp khựng ở tác vụ T4–T5 do thiếu nút tự thỏa thuận khiếu nại và thiếu nút làm mới dữ liệu).
- **Số lỗi chặn luồng (Blocker) còn tồn tại sau cải tiến:** **0**.
- **Số vòng cải tiến đã triển khai & kiểm chứng bằng CI/Test:** **2 vòng cải tiến lớn** (`20/12 – 22/12/2026`).

### 4.2. Thang đo đánh giá định lượng SUS (System Usability Scale)
Thang đo chuẩn Brooke (1996) gồm 10 phát biểu chấm từ `1` (*Hoàn toàn không đồng ý*) đến `5` (*Hoàn toàn đồng ý*) được chuẩn bị tại Phụ lục để đo điểm khả dụng chuẩn hóa trên thang 100:
$$\text{SUS} = 2.5 \times \left(\sum_{i \in \{1,3,5,7,9\}} (Q_i - 1) + \sum_{j \in \{2,4,6,8,10\}} (5 - Q_j)\right)$$

| Chỉ số đánh giá (`KPI-05`) | Mục tiêu | Kết quả ghi nhận |
|---|---|---|
| Số người tham gia thực nghiệm (ẩn danh) | Đánh giá đa vai trò | **4 người dùng đại diện** (`P01–P04`: trợ giảng & sinh viên) |
| Tỷ lệ hoàn thành tác vụ cốt lõi | ≥ 90% | **100%** (6/6 tác vụ hoàn thành sau cải tiến) |
| Số vấn đề khả dụng phát hiện & khắc phục | Xử lý toàn bộ lỗi chặn | **7/7 nhóm vấn đề (`FB-01` → `FB-07`)** đã khắc phục |
| Số vòng cải tiến sau phản hồi | ≥ 1 vòng | **2 vòng cải tiến** đã merge và kiểm chứng trên CI |

---

## 5. CÁC CẢI TIẾN ĐÃ THỰC HIỆN SAU PHẢN HỒI NGƯỜI DÙNG

Toàn bộ 7 nhóm góp ý từ Vòng 1 đều đã được xử lý triệt để trong mã nguồn, kèm kiểm thử tự động pass trên CI:

| Mã góp ý | Cải tiến đã triển khai | Minh chứng Pull Request / Commit |
|---|---|---|
| **FB-01** | Hiển thị mã đơn hàng `RW-...` thay cho UUID trên cả 2 tab Ví và Xu tại `/wallet`; chuẩn hóa cột `Order settlements & deductions` (phí sàn, tiền giữ/đã giải ngân, hoàn tiền, phí ship hoàn) | [BE #141](https://github.com/buihaiduongdev/rewear-be/pull/141), [BE #143](https://github.com/buihaiduongdev/rewear-be/pull/143), [FE #97](https://github.com/buihaiduongdev/rewear-fe/pull/97), [FE #99](https://github.com/buihaiduongdev/rewear-fe/pull/99) |
| **FB-02** | Bổ sung nút **Refresh**, ô tìm kiếm và phân trang thống nhất cho Seller/Admin Orders, Seller Returns, Order funds và Withdrawals | [FE #98](https://github.com/buihaiduongdev/rewear-fe/pull/98), [FE #99](https://github.com/buihaiduongdev/rewear-fe/pull/99) |
| **FB-03** | Thiết kế lại thẻ khiếu nại dạng 2 cột gọn gàng (ảnh bằng chứng lớn bên phải, chi tiết thu gọn bên trái); thêm luồng **Buyer tự rút khiếu nại** (tự động quyết toán cho Shop) và **Seller tự chấp nhận hoàn tiền / trả hàng hoàn tiền** (tự cấp mã vận đơn hoàn & trừ phí ship chiều về) | [BE #143](https://github.com/buihaiduongdev/rewear-be/pull/143), [FE #99](https://github.com/buihaiduongdev/rewear-fe/pull/99) |
| **FB-04** | Tự động hạch toán tiền giữ khi đơn COD hoàn tất đối soát; bổ sung cột cảnh báo số đơn hoàn COD (`codReturnCount`) & số khiếu nại (`disputeCount`) trên `/admin/users` kèm nút khóa/mở shop trực tiếp | [BE #143](https://github.com/buihaiduongdev/rewear-be/pull/143), [BE #146](https://github.com/buihaiduongdev/rewear-be/pull/146), [FE #100](https://github.com/buihaiduongdev/rewear-fe/pull/100) |
| **FB-05** | Thu gọn hộp thoại `Record ruling` của Admin còn 3 thẻ chọn nhanh tự điền sẵn trách nhiệm và lý do mặc định, gom tùy chọn nâng cao vào mục thu gọn | [FE #100](https://github.com/buihaiduongdev/rewear-fe/pull/100) |
| **FB-06** | Ẩn nút xóa `×` gốc của trình duyệt trên ô tìm kiếm; sửa logic hiển thị trạng thái `Escrow` không báo `Settled` sớm khi còn trong cửa sổ bảo vệ 72h | [FE #98](https://github.com/buihaiduongdev/rewear-fe/pull/98), [FE #99](https://github.com/buihaiduongdev/rewear-fe/pull/99) |
| **FB-07** | Tự động tra soát PayOS khi quay về trang kết quả thanh toán, đồng bộ phiên checkout đang mở và chuẩn hóa múi giờ UTC/ICT | [BE #141](https://github.com/buihaiduongdev/rewear-be/pull/141), [FE #97](https://github.com/buihaiduongdev/rewear-fe/pull/97) |

---

## PHỤ LỤC: BỘ 10 CÂU HỎI KHẢO SÁT KHẢ DỤNG (SUS)

*(Chấm điểm từ `1` = Hoàn toàn không đồng ý đến `5` = Hoàn toàn đồng ý)*

1. Tôi nghĩ rằng tôi sẽ muốn sử dụng hệ thống Re.wear này thường xuyên.
2. Tôi thấy hệ thống này phức tạp một cách không cần thiết.
3. Tôi thấy hệ thống này dễ sử dụng.
4. Tôi nghĩ mình cần sự hỗ trợ của người có chuyên môn kỹ thuật mới dùng được hệ thống này.
5. Tôi thấy các chức năng khác nhau trong hệ thống được tích hợp rất tốt với nhau.
6. Tôi thấy hệ thống có quá nhiều điểm thiếu nhất quán.
7. Tôi hình dung rằng hầu hết mọi người sẽ học cách sử dụng hệ thống này rất nhanh.
8. Tôi thấy hệ thống rất cồng kềnh / khó thao tác khi sử dụng.
9. Tôi cảm thấy rất tự tin khi sử dụng hệ thống này.
10. Tôi phải học rất nhiều thứ trước khi có thể bắt đầu sử dụng hệ thống này.
