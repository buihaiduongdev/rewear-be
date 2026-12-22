# BÁO CÁO RÀ SOÁT KẾT QUẢ DO AI HỖ TRỢ

**Đề tài Re.wear**

**Sinh viên thực hiện** Bùi Hải Dương và Bùi Thành Tâm

## 1. Phạm vi rà soát

Nhóm đối chiếu đầu ra do AI hỗ trợ với yêu cầu nghiệp vụ, hợp đồng API, mã nguồn và kết quả chạy thử. Báo cáo trình bày 16 lỗi hoặc sai lệch đã được xử lý, gồm cả những đề xuất được điều chỉnh trước khi gộp mã và một ca khôi phục trên máy phát triển. Mã D/T tham chiếu dòng tương ứng trong [AI_LOG.MD](AI_LOG.MD). Số ca đạt là kết quả được ghi trong nhật ký của lần chạy tương ứng.

## 2. Lỗi phát hiện và cách xử lý

### 01. Kiểu cột nullable trong module xác thực

**Bùi Hải Dương · D02 · Backend**

Khi khởi động NestJS với PostgreSQL, TypeORM suy ra kiểu `Object` cho thuộc tính mật khẩu có kiểu nullable. Dương ghi nhận lỗi lúc chạy và đối chiếu khai báo của entity. Bản sửa khai báo rõ `varchar` cho chuỗi nullable và `timestamptz` cho trường thời gian nullable.

**Kiểm chứng** — Nhật ký phiên ghi `pnpm check` đạt, gồm lint, kiểm tra kiểu và build. Kết quả này không bao gồm E2E với PostgreSQL, SMTP hoặc Google. [Mã xác thực](https://github.com/buihaiduongdev/rewear-be/commit/2095de2) · [Mã người dùng](https://github.com/buihaiduongdev/rewear-be/commit/6418ff0)

### 02. Phản hồi API thành viên thiếu thông tin người dùng

**Bùi Hải Dương · D04 · Backend**

Sau thao tác thêm hoặc cập nhật thành viên, API trả bản ghi quan hệ thành viên mà chưa nạp `user`. Dữ liệu này thiếu trường mà schema phản hồi yêu cầu. Bản sửa đọc lại thành viên kèm quan hệ `user` trước khi trả kết quả.

**Kiểm chứng** — Kiểm tra kiểu, build và 56 kiểm thử đơn vị trong 6 bộ đạt ở phiên triển khai module shop. Các ca kiểm thử gồm quyền quản lý thành viên. [PR triển khai module shop](https://github.com/buihaiduongdev/rewear-be/pull/11)

### 03. Form kho lấy hàng thiếu mã shop

**Bùi Hải Dương · D12 · Frontend**

Khi gọi API đọc hoặc lưu địa chỉ lấy hàng, form mở shop thiếu header `X-Shop-Id`. Backend trả lỗi 400. Dương đối chiếu hai trường hợp trong Figma là thiết lập kho lần đầu và cập nhật kho của shop đang hoạt động. Bản sửa truyền ID của shop hiện tại vào lượt gọi API kho.

**Kiểm chứng** — Nhật ký phiên đồng bộ giao diện ghi kiểm tra kiểu, lint, 9 kiểm thử đơn vị và build 19 trang đạt. [PR mở shop và cấu hình kho](https://github.com/buihaiduongdev/rewear-fe/pull/15)

### 04. Nhầm mã liên kết PayOS với UUID nội bộ

**Bùi Thành Tâm · T04 · Frontend**

Tâm thử chuyển khoản và thấy đơn đã xuất hiện, nhưng trang kết quả báo UUID không hợp lệ. Qua đối chiếu API, Codex xác định tham số `id` trên đường dẫn PayOS là mã liên kết thanh toán. API Re.wear dùng UUID nội bộ. Bản sửa lấy UUID từ `paymentId` hợp lệ hoặc từ phiên thanh toán của người mua đang đăng nhập.

**Kiểm chứng** — API local trả 400 với mã liên kết PayOS và trả trạng thái `PAID` với UUID nội bộ trong ca đã ghi nhận. Bộ hồi quy kiểm tra cách chọn mã khi quay về từ PayOS. [Commit sửa](https://github.com/buihaiduongdev/rewear-fe/commit/95c6603) · [Kiểm thử trang quay về](https://github.com/buihaiduongdev/rewear-fe/blob/95c6603/tests/payment-return.test.tsx)

### 05. Quyết định trả hàng cho món được báo thiếu

**Bùi Thành Tâm · T03 · Backend**

Khi rà luồng Admin phân xử, bản đầu cho phép chọn `REQUIRE_RETURN` đối với món được báo thiếu. Trong trường hợp này, người mua không có món đó để gửi trả. Bản sửa chặn tổ hợp lý do và quyết định này. Admin vẫn có thể ghi kết luận có căn cứ rồi chọn cách xử lý phù hợp.

**Kiểm chứng** — Nhật ký ghi ca hồi quy thất bại trước khi sửa rồi đạt sau khi bổ sung điều kiện. Nhóm còn kiểm tra nhiều vấn đề cùng một món để tránh tính khoản hoàn lặp. [Commit phân xử tranh chấp](https://github.com/buihaiduongdev/rewear-be/commit/de04999)

### 06. Kiểu thời gian trong OpenAPI làm Swagger không sinh được đặc tả

**Bùi Hải Dương · D07 · Backend**

Schema phản hồi dùng `z.coerce.date()` và trả kiểu `Date`. Zod v4 gặp lỗi khi chuyển kiểu này sang JSON Schema. Bản sửa dùng schema thời gian chung, nhận ngày giờ ở thời điểm chạy và biểu diễn trường phản hồi bằng chuỗi ISO 8601 trong OpenAPI.

**Kiểm chứng** — Nhóm chạy NestJS, mở lại Swagger và kiểm tra `/api/docs-json`. Nhật ký phiên ghi 77 ca Jest đạt trong 11 bộ. [PR chuẩn hóa schema phản hồi](https://github.com/buihaiduongdev/rewear-be/pull/14)

### 07. Thiếu tham số tìm kiếm trong schema sản phẩm

**Bùi Hải Dương · D05 · Backend**

Service đã có logic tìm kiếm nhưng schema truy vấn chưa khai báo `search`. Sai lệch lộ ra khi đối chiếu tham số theo hợp đồng API với các đầu vào mà service đang xử lý. Bản sửa thêm `search` vào schema truy vấn công khai.

**Kiểm chứng** — Nhật ký ghi việc bổ sung trường trước lượt kiểm chứng cuối. Phiên triển khai đạt kiểm tra kiểu, build và 61 ca kiểm thử đơn vị trong 7 bộ. [PR triển khai mô-đun sản phẩm](https://github.com/buihaiduongdev/rewear-be/pull/12)

### 08. Hook giỏ hàng vi phạm ranh giới import

**Bùi Hải Dương · D17 · Frontend**

Khi rà nút thêm nhanh vào giỏ, `slop-lint` phát hiện hook trong `shared` import ngược từ `modules`. Hai màn hình thẻ sản phẩm và chi tiết sản phẩm còn lặp 34 dòng logic. Nhóm gom thao tác vào một hook dùng chung gọi client Orval và tái sử dụng ở cả hai nơi.

**Kiểm chứng** — Nhật ký FE ghi kết quả quét lại đạt 0 vấn đề, `pnpm check` đạt và 14 ca kiểm thử mục tiêu của thẻ sản phẩm, trang chi tiết đều đạt. [PR thêm nhanh vào giỏ](https://github.com/buihaiduongdev/rewear-fe/pull/84) · [Commit sửa](https://github.com/buihaiduongdev/rewear-fe/commit/b380acd)

### 09. Giới hạn COD bỏ sót lượng đơn sắp tạo

**Bùi Thành Tâm · T10 · Backend**

Ca kiểm tra bắt đầu khi người mua có bốn đơn COD đang hoạt động và đặt thêm hàng từ hai shop. Checkout có thể tạo hai đơn mới. Nếu chỉ so số đang hoạt động với mức tối đa năm, phép kiểm tra sẽ bỏ sót hai đơn phát sinh. Bản sửa tính tổng số đơn đang hoạt động và số đơn checkout sẽ tạo trước khi cho đặt.

**Kiểm chứng** — Commit cập nhật phép đếm và bổ sung kiểm thử cho checkout COD nhiều shop. [Commit sửa giới hạn COD](https://github.com/buihaiduongdev/rewear-be/commit/e9eda9e) · [PR thống nhất giới hạn đặt đơn](https://github.com/buihaiduongdev/rewear-be/pull/120)

### 10. Nhầm giờ hệ thống quan sát với giờ GHN lấy hàng

**Bùi Thành Tâm · T02 · Backend**

Nhật ký triển khai quyết toán ghi một sai lệch về dữ liệu vận đơn: `pickedObservedAt` là thời điểm Re.wear quan sát trạng thái, còn giờ lấy hàng thật cần có căn cứ riêng. Nếu dùng chung hai mốc, thông tin hiển thị hoặc quyết định dựa trên mốc lấy hàng có thể bị lệch khi cập nhật đến chậm. Bản sửa tách cách dùng hai mốc và bổ sung kiểm thử hồi quy.

**Kiểm chứng** — Ca hồi quy nằm trong nhóm kiểm thử quyết toán trên PostgreSQL local. Nhật ký ghi lượt chạy 42 bộ với 339 ca Jest và 22 ca Node đạt. Phạm vi của lượt này là kiểm thử local. [Commit xác nhận nhận hàng và quyết toán](https://github.com/buihaiduongdev/rewear-be/commit/b7200d3)

### 11. Nhầm sự kiện kiểm tra hàng hoàn với sự kiện hủy

**Bùi Hải Dương · D20 · Backend**

Khi rút gọn bảng đơn hàng, mốc hủy và xác nhận nhận hàng được đọc từ `order_events`. Nhánh hàng hoàn về còn ghi `CANCEL_APPROVED`, khiến lịch sử có thể bị hiểu thành hủy đơn. Dương rà lại cách dùng từng sự kiện. Bản sửa dùng `RETURN_INSPECTED` cho kiểm tra hàng hoàn và tách phần tổng hợp trạng thái khỏi truy vấn.

**Kiểm chứng** — Nhật ký ghi `pnpm check` và 388 ca đơn vị đạt. Các bộ tích hợp về đơn hàng, quyết toán, vận đơn, đánh giá và khiếu nại cũng được chạy. [BE #133](https://github.com/buihaiduongdev/rewear-be/pull/133)

### 12. Đề xuất giữ nhãn bằng chứng chỉ dựa trên schema

**Bùi Hải Dương · D22 · Backend và Frontend**

AI ban đầu đề xuất giữ bảng vì thấy trường `tags` trong backend. Khi đối chiếu giao diện, Dương phát hiện nhãn được gán cứng và không phản ánh nội dung người dùng chọn. Nhóm bỏ bước gắn nhãn, lưu `mediaIds` trên hồ sơ và giữ kiểm tra quyền khi tải tệp theo mã đơn và mã media.

**Kiểm chứng** — Nhật ký backend ghi 32 ca khiếu nại đạt trong 9 bộ. Nhật ký frontend ghi 270 ca đạt sau khi sinh lại client Orval và đồng bộ các màn hình. [BE #134](https://github.com/buihaiduongdev/rewear-be/pull/134) · [FE #92](https://github.com/buihaiduongdev/rewear-fe/pull/92)

### 13. Đề xuất quyết toán ngay khi đơn hoàn tất

**Bùi Hải Dương · D24 · Backend**

Khi thử các luồng giữa người mua, cửa hàng và quản trị viên, AI đề xuất mở quyết toán ở trạng thái `COMPLETED`. Người mua vẫn có quyền mở khiếu nại trong thời hạn tính từ mốc giao đủ căn cứ. Dương giữ điều kiện qua 72 giờ và bổ sung hạn khiếu nại cho dữ liệu mẫu còn thiếu.

**Kiểm chứng** — Nhật ký của PR ghi `pnpm check` và 389 ca đơn vị đạt. Việc đối chiếu quy tắc 72 giờ nằm trong đợt kiểm thử liên vai trò. [BE #136](https://github.com/buihaiduongdev/rewear-be/pull/136)

### 14. Lặp bảng đơn hàng giữa Admin và Seller

**Bùi Hải Dương · D24 · Frontend**

Bản đầu tạo bảng đơn riêng cho Admin và dùng cách bo góc khác với Seller Workspace. Khi kiểm tra trên trình duyệt, Dương yêu cầu dùng chung thành phần bảng và thống nhất cách hiển thị theo thiết kế Re.wear.

**Kiểm chứng** — Nhật ký FE ghi kiểm tra kiểu, lint và 269 ca Vitest đạt trong 45 tệp. [FE #95](https://github.com/buihaiduongdev/rewear-fe/pull/95)

### 15. Hiển thị sai vai trò ra quyết định khiếu nại

**Bùi Hải Dương · D29 · Backend và Frontend**

Sau khi bổ sung nhánh cửa hàng tự chấp nhận, màn hình vẫn ghi `Admin ruling` ở quyết định do cửa hàng thực hiện. Dương phát hiện khi thử trên giao diện. Nhóm cập nhật nhãn theo vai trò và rà lại vị trí nút mô phỏng.

**Kiểm chứng** — Nhật ký ghi 26 ca tích hợp tranh chấp và tài chính phía backend và 266 ca Vitest phía frontend đạt. Nhánh mã `RET-…` được kiểm tra trong luồng mô phỏng chiều trả. [BE #143](https://github.com/buihaiduongdev/rewear-be/pull/143) · [FE #99](https://github.com/buihaiduongdev/rewear-fe/pull/99)

### 16. Lệch tên cột địa chỉ khi nâng cấp dữ liệu local

**Bùi Thành Tâm · T15 · Backend và Frontend**

Tâm báo web không tải được dữ liệu địa chỉ. Nhật ký ghi backend không khởi động do entity đã dùng `addressLine` còn cơ sở dữ liệu cũ giữ `addressLine1`. Form frontend cũng chưa theo kịp hợp đồng mới. Bản khôi phục chạy migration đổi tên trước khi đồng bộ lược đồ và sửa form theo API địa chỉ người dùng.

**Kiểm chứng** — Nhật ký backend ghi 4 ca hồi quy đạt và đối chiếu đủ 13 giá trị địa chỉ sau khôi phục. Nhật ký frontend ghi thử lưu lại địa chỉ trả HTTP 200. Phạm vi là phiên khôi phục local. [Nhật ký BE](https://github.com/buihaiduongdev/rewear-be/blob/main/docs/AI_USAGE_LOG.md) · [Nhật ký FE](https://github.com/buihaiduongdev/rewear-fe/blob/main/AI_USAGE_LOG.md)

## 3. Đối chiếu bổ sung

| Phần được rà | Kết quả và minh chứng |
|---|---|
| Dương · Sổ cái xu | Khôi phục điều kiện checkout còn `HELD` khi nhả xu và đối chiếu tổng xu phân bổ trước khi ghi nợ. Có kiểm thử tích hợp xu. [BE #131](https://github.com/buihaiduongdev/rewear-be/pull/131) |
| Dương · Tài khoản người mua | Nhật ký FE ghi dialog sửa hồ sơ giữ dữ liệu từ lần mở trước và xóa tài khoản ngân hàng thiếu xác nhận. Commit chỉnh lại hai hành vi này. Phiên triển khai đạt 47 kiểm thử và build 24 route. [FE #20](https://github.com/buihaiduongdev/rewear-fe/pull/20) · [Commit `e99c163`](https://github.com/buihaiduongdev/rewear-fe/commit/e99c163) |
| Tâm · Hủy vận đơn GHN | Tâm tra thấy GHN Staging trả `cancel` theo mã vận đơn trong khi Re.wear vẫn lưu `ready_to_pick`. Bản sửa cho worker tra trạng thái theo mã GHN ở nhánh chờ hủy. Kết quả Staging xác nhận ca hủy này. [BE #124](https://github.com/buihaiduongdev/rewear-be/pull/124) |
| Tâm · Đánh giá shop | CI của hai PR đạt. Kiểm tra trình duyệt local đã xem điểm, số lượt, dấu KYC và thử chọn ảnh/video. Tải lên kho thật rồi mở lại tệp chưa được kiểm chứng trong lượt đó. [BE #125](https://github.com/buihaiduongdev/rewear-be/pull/125) · [FE #83](https://github.com/buihaiduongdev/rewear-fe/pull/83) |
| Dương · Triển khai ARM64 | Nhật ký ghi workflow CD thành công sau khi dùng runner ARM64 và cập nhật quyền OIDC/SSM. Swagger trả HTTP 200 sau triển khai. [BE #138](https://github.com/buihaiduongdev/rewear-be/pull/138) · [Actions 50613179384](https://github.com/buihaiduongdev/rewear-be/actions/runs/50613179384) |
| Dương · PayOS, ví và dữ liệu demo | Rà lại giới hạn đơn đang xử lý để loại các trạng thái tranh chấp/trả hàng khỏi phép đếm và chuẩn hóa thời gian UTC. Nhật ký ghi 43 ca tích hợp ở 5 bộ đạt, gồm thanh toán, ví, COD và dữ liệu mẫu. [BE #141](https://github.com/buihaiduongdev/rewear-be/pull/141) |

## 4. Checklist rà soát cho mỗi thay đổi

1. Xóa mật khẩu, API key, token và dữ liệu người dùng thật khỏi prompt, ảnh chụp và log.
2. Đối chiếu đầu ra với nghiệp vụ, quyền tài khoản và hợp đồng API hiện tại.
3. Tái hiện lỗi bằng dữ liệu mẫu. Với thanh toán, xu hoặc vận đơn, thử thêm yêu cầu lặp và trạng thái biên.
4. Ghi thay đổi đã kiểm chứng, môi trường chạy thử và mã commit hoặc PR. Kết quả mock, Staging và dịch vụ thật được ghi theo đúng lượt thử.

Nguồn đối chiếu theo phiên nằm trong nhật ký kỹ thuật [backend](https://github.com/buihaiduongdev/rewear-be/blob/main/docs/AI_USAGE_LOG.md) và [frontend](https://github.com/buihaiduongdev/rewear-fe/blob/main/AI_USAGE_LOG.md).
