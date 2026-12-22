# BÁO CÁO THỰC NGHIỆM NGƯỜI DÙNG & ĐÁNH GIÁ KHẢ DỤNG (UAT & SUS)

- **Đề tài:** Website bán quần áo đã qua sử dụng **Re.wear** (Mã `358`)
- **Sinh viên thực hiện:** Bùi Hải Dương (`23110197`) & Bùi Thành Tâm (`23110310`)
- **Môi trường thử nghiệm:** https://rewear-fe-bice.vercel.app · **Dữ liệu gốc (Q1–Q10):** `uat_sus_responses.csv` (**14 phiếu ẩn danh**)

---

## 1. Kịch bản tác vụ & Tỷ lệ hoàn thành (14 người)

| Mã | Kịch bản tác vụ trên Staging | Hoàn thành |
|---|---|---|
| **T1** | Tìm kiếm, lọc đồ secondhand (size, tình trạng, danh mục) & xem chi tiết | **14/14 (100.0%)** |
| **T2** | Thêm món đồ đơn chiếc vào giỏ hàng | **14/14 (100.0%)** |
| **T3** | Checkout: chọn địa chỉ, báo cước GHN & chọn thanh toán | **13/14 (92.9%)** |
| **T4** | Xem danh sách/chi tiết đơn hàng, bảo vệ 72h & ví/xu | **10/14 (71.4%)** |
| **T5** | Xem gian hàng, theo dõi shop & chat trực tiếp | **8/14 (57.1%)** |

---

## 2. Kết quả chỉ số đo so với cam kết `KPI-05`

| Chỉ số | Cam kết (`KPI-05`) | Kết quả đạt được | Đánh giá |
|---|---|---|---|
| **Số người tham gia (ẩn danh)** | ≥ 10 người | **14 người** (`P01–P14`: 5 Desktop, 6 Mobile, 3 Cả hai) | **Đạt** |
| **Hoàn thành tác vụ cốt lõi (`T1–T3`)** | ≥ 90% | **97.6%** | **Đạt** |
| **Điểm SUS trung bình (Brooke 1996)** | ≥ 80 / 100 | **81.79 / 100** (Min `62.5`, Max `97.5`, 9/14 người ≥ 80) | **Đạt Mức 5** |
| **Vòng cải tiến sau phản hồi** | ≥ 1 vòng | **2 vòng cải tiến** đã merge lên `main` | **Đạt** |

---

## 3. Dữ liệu phản hồi & Danh sách người tham gia (ẩn danh)

### 3.1. Phiên đánh giá trực tiếp (Guided Walkthrough — 3 người ẩn danh)

| Mã | Vai trò ẩn danh | Vấn đề ghi nhận trực tiếp trên Staging | Trạng thái |
|---|---|---|---|
| **W01** | Trợ giảng môn học | Luồng xử lý khiếu nại & đối soát COD nhiều bước thủ công; `/wallet` hiện UUID thay mã đơn `RW-...`; cần cảnh báo người mua boom COD / shop nhiều khiếu nại và thu gọn form phán quyết Admin | Đã sửa (`BE #141–#146`, `FE #97–#100`) |
| **W02** | Sinh viên CNTT (đóng vai Seller) | Các bảng đơn hàng, trả hàng, dòng tiền & rút tiền thiếu nút Refresh, tìm kiếm và phân trang; cần nút chấp nhận hoàn/trả nhanh phía Seller | Đã sửa (`BE #143`, `FE #98–#99`) |
| **W03** | Sinh viên (đóng vai Buyer) | Ô tìm kiếm hiện trùng 2 dấu `×`; trạng thái escrow hiện `Settled` sớm khi còn hạn 72h; quay về từ PayOS chưa tự đồng bộ trạng thái ngay | Đã sửa (`BE #141–#142`, `FE #97–#99`) |

### 3.2. Khảo sát trải nghiệm & điểm SUS trực tuyến (14 người ẩn danh)

*(Bảng điểm chi tiết từng câu Q1–Q10 lưu trong file đính kèm `uat_sus_responses.csv`)*

| Mã | Nhóm đối tượng | Thiết bị | Tác vụ | SUS | Góp ý thực tế |
|---|---|---|---|---|---|
| **P01** | SV CNTT/Kỹ thuật | Desktop | 5/5 | **97.5** | Luồng mua hàng mượt, tính năng tính phí ship GHN hoạt động nhanh. Giao diện sạch sẽ. |
| **P02** | Người đi làm / Hay mua 2hand | Mobile | 4/5 | **82.5** | Thích lọc theo kích cỡ và tình trạng đồ secondhand. Trên điện thoại phần checkout hơi sát lề một chút. |
| **P03** | SV Ngành khác | Mobile | 4/5 | **82.5** | Dễ tìm đồ, xem ảnh rõ. Mong sau này có thêm các nút chọn nhanh khoảng giá (preset) ngoài ô nhập min–max. |
| **P04** | SV CNTT/Kỹ thuật | Cả hai | 5/5 | **87.5** | Phần ví & xu khá hay, tích hợp giữa trang sản phẩm và giỏ hàng hợp lý. |
| **P05** | Người đi làm / Hay mua 2hand | Desktop | 5/5 | **92.5** | — |
| **P06** | SV Ngành khác | Mobile | 3/5 | **67.5** | Lúc chọn địa chỉ giao hàng ở trang checkout hơi mất thời gian để hiểu cách áp dụng phí ship. |
| **P07** | SV CNTT/Kỹ thuật | Desktop | 4/5 | **82.5** | Tốc độ tải trang tốt, UX đơn giản. Phần đánh giá người mua cũ ở trang shop giúp xem độ uy tín khá rõ. |
| **P08** | Khác | Mobile | 3/5 | **75.0** | — |
| **P09** | Người đi làm / Hay mua 2hand | Cả hai | 5/5 | **85.0** | Tính năng chat trực tiếp với shop tiện, chuyển qua lại giữa desktop và mobile vẫn đồng bộ tốt. |
| **P10** | SV Ngành khác | Desktop | 4/5 | **77.5** | Giao diện thân thiện, màu sắc hợp chủ đề thời trang bền vững. |
| **P11** | SV CNTT/Kỹ thuật | Mobile | 5/5 | **75.0** | Một số nút trên bản mobile hơi nhỏ, bấm nhầm khi thao tác nhanh trong giỏ hàng. |
| **P12** | Người đi làm / Hay mua 2hand | Mobile | 4/5 | **85.0** | Đơn hàng hiển thị trạng thái rõ ràng, dễ theo dõi. |
| **P13** | SV Ngành khác | Cả hai | 5/5 | **92.5** | Rất dễ dùng, mới vào lần đầu là tự thao tác hết từ tìm đồ tới đặt thử được ngay. |
| **P14** | Khác | Desktop | 3/5 | **62.5** | Mới dùng nên hơi bỡ ngỡ phần ví & xu, cần thêm hướng dẫn ngắn hoặc tooltip giải thích. |

---

## 4. Cải tiến đã thực hiện & Hướng tối ưu tiếp theo

- **Ví, Thanh toán & Đơn hàng** ([BE #141](https://github.com/buihaiduongdev/rewear-be/pull/141), [#142](https://github.com/buihaiduongdev/rewear-be/pull/142); [FE #97](https://github.com/buihaiduongdev/rewear-fe/pull/97), [#98](https://github.com/buihaiduongdev/rewear-fe/pull/98)): hiện mã đơn `RW-...` thay UUID ở `/wallet`, tự tra soát PayOS khi quay về trang kết quả, thêm nút Refresh/tìm kiếm/phân trang và ẩn dấu `×` trùng ở ô tìm kiếm.
- **Khiếu nại, Trả hàng & Quản trị rủi ro** ([BE #143](https://github.com/buihaiduongdev/rewear-be/pull/143), [#146](https://github.com/buihaiduongdev/rewear-be/pull/146); [FE #99](https://github.com/buihaiduongdev/rewear-fe/pull/99), [#100](https://github.com/buihaiduongdev/rewear-fe/pull/100)): thẻ khiếu nại 2 cột gọn gàng, Buyer tự rút (tự settle), Seller tự chấp nhận hoàn/trả hàng, thêm cảnh báo hoàn COD & số khiếu nại kèm nút khóa shop trên `/admin/users` và thu gọn hộp thoại phán quyết Admin.
- **Tối ưu tiếp theo từ góp ý khảo sát:** tăng padding Checkout & vùng chạm nút trên Mobile (`P02`, `P11`), thêm tooltip giải thích ngắn Ví/Xu và nút chọn nhanh khoảng giá (`P03`, `P14`).
