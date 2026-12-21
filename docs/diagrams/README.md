# Mã nguồn sơ đồ Re.wear

Mỗi file `.puml` chứa một sơ đồ PlantUML. Tên file mô tả nghiệp vụ. Bảng bên dưới giúp đối chiếu số hình trong báo cáo với mã nguồn.

- `uml/component/` chứa sơ đồ kiến trúc.
- `uml/use-case/`, `uml/activity/`, `uml/state/` và `uml/class/` chứa sơ đồ use case, hoạt động, trạng thái và lớp.
- `uml/deployment/` ch?a s? ?? tri?n khai.
- `seq/` chứa sơ đồ tuần tự.
- `erd/` chứa sơ đồ quan hệ thực thể.

Hình 1.1 và Hình 1.3 được chuyển từ hình minh họa sang PlantUML. Các hình của Chương 2–4 lấy mã PlantUML từ bản báo cáo. Ảnh chụp giao diện và hình tham khảo nằm trong báo cáo.

## Đối chiếu với báo cáo

| Hình | Nội dung | File |
|---|---|---|
| 2.1 | Kiến trúc tổng thể hệ thống Re.wear | [system-architecture.puml](uml/component/system-architecture.puml) |
| 2.3 | Luồng xử lý yêu cầu HTTP tại backend Re.wear | [backend-http-request.puml](seq/backend-http-request.puml) |
| 3.4 | Biểu đồ hoạt động UML của quy trình mua bán và xử lý sau giao hàng | [marketplace-business-process.puml](uml/activity/marketplace-business-process.puml) |
| 3.5 | Lược đồ Use Case tổng quan | [system-overview.puml](uml/use-case/system-overview.puml) |
| 3.6 | Lược đồ Use Case của khách vãng lai | [guest-browsing.puml](uml/use-case/guest-browsing.puml) |
| 3.7 | Lược đồ Use Case đặt mua và thanh toán | [buyer-checkout-and-payment.puml](uml/use-case/buyer-checkout-and-payment.puml) |
| 3.8 | Lược đồ Use Case quản lý đơn và sau mua | [buyer-orders-and-after-sales.puml](uml/use-case/buyer-orders-and-after-sales.puml) |
| 3.9 | Lược đồ Use Case đăng và quản lý sản phẩm | [seller-product-management.puml](uml/use-case/seller-product-management.puml) |
| 3.10 | Lược đồ Use Case xử lý đơn và giao nhận | [seller-order-fulfillment.puml](uml/use-case/seller-order-fulfillment.puml) |
| 3.11 | Lược đồ Use Case quản lý gian hàng | [shop-owner-management.puml](uml/use-case/shop-owner-management.puml) |
| 3.12 | Lược đồ Use Case kiểm duyệt và xác minh | [admin-moderation-and-verification.puml](uml/use-case/admin-moderation-and-verification.puml) |
| 3.13 | Lược đồ Use Case quản trị tranh chấp và tài chính | [admin-disputes-and-finance.puml](uml/use-case/admin-disputes-and-finance.puml) |
| 3.14 | Lược đồ hoạt động đặt hàng và thanh toán | [checkout-and-payment.puml](uml/activity/checkout-and-payment.puml) |
| 3.15 | Lược đồ hoạt động xử lý đơn bán và giao nhận | [seller-order-fulfillment.puml](uml/activity/seller-order-fulfillment.puml) |
| 3.16 | Lược đồ hoạt động khiếu nại, trả hàng và hoàn tiền | [dispute-return-and-refund.puml](uml/activity/dispute-return-and-refund.puml) |
| 3.17 | Lược đồ trạng thái nghiệp vụ của đơn hàng | [order-lifecycle.puml](uml/state/order-lifecycle.puml) |
| 3.18 | Lược đồ trạng thái sản phẩm đơn chiếc | [product-lifecycle.puml](uml/state/product-lifecycle.puml) |
| 3.19 | Lược đồ trạng thái lần thanh toán payOS | [payos-payment-attempt-lifecycle.puml](uml/state/payos-payment-attempt-lifecycle.puml) |
| 3.20 | Lược đồ trạng thái hồ sơ khiếu nại | [dispute-case-lifecycle.puml](uml/state/dispute-case-lifecycle.puml) |
| 3.21 | Lược đồ trạng thái yêu cầu rút tiền | [shop-payout-lifecycle.puml](uml/state/shop-payout-lifecycle.puml) |
| 3.22 | Mô hình miền nghiệp vụ Re.wear | [business-domain-model.puml](uml/class/business-domain-model.puml) |
| 4.1 | Sơ đồ lớp chi tiết phân hệ người dùng, giỏ hàng và yêu thích | [customer-cart-and-wishlist.puml](uml/class/customer-cart-and-wishlist.puml) |
| 4.2 | Sơ đồ lớp chi tiết phân hệ cửa hàng và sản phẩm | [shop-and-product-catalog.puml](uml/class/shop-and-product-catalog.puml) |
| 4.3 | Sơ đồ lớp chi tiết phân hệ đặt mua, thanh toán và giao nhận | [checkout-payment-and-fulfillment.puml](uml/class/checkout-payment-and-fulfillment.puml) |
| 4.4 | Sơ đồ lớp chi tiết phân hệ khiếu nại, trả hàng và đánh giá | [disputes-returns-and-ratings.puml](uml/class/disputes-returns-and-ratings.puml) |
| 4.5 | Sơ đồ lớp chi tiết phân hệ đối soát COD và quỹ cửa hàng | [cod-reconciliation-and-shop-finance.puml](uml/class/cod-reconciliation-and-shop-finance.puml) |
| 4.6 | Lược đồ tuần tự đăng nhập bằng email | [email-login.puml](seq/email-login.puml) |
| 4.7 | Lược đồ tuần tự tạo và kiểm duyệt tin đăng | [product-listing-and-moderation.puml](seq/product-listing-and-moderation.puml) |
| 4.8 | Lược đồ tuần tự tạo phiên đặt mua và báo cước | [checkout-and-shipping-quote.puml](seq/checkout-and-shipping-quote.puml) |
| 4.9 | Lược đồ tuần tự thanh toán payOS và xử lý kết quả | [payos-payment-and-reconciliation.puml](seq/payos-payment-and-reconciliation.puml) |
| 4.10 | Lược đồ tuần tự xử lý đơn bán và đồng bộ vận đơn | [order-fulfillment-and-shipment-sync.puml](seq/order-fulfillment-and-shipment-sync.puml) |
| 4.11 | Lược đồ tuần tự xử lý khiếu nại, hàng trả và hoàn tiền | [dispute-return-and-refund.puml](seq/dispute-return-and-refund.puml) |
| 4.12 | Lược đồ tuần tự đối soát COD, quyết toán và rút tiền | [cod-reconciliation-settlement-and-payout.puml](seq/cod-reconciliation-settlement-and-payout.puml) |
| 4.13 | ERD tổng thể cơ sở dữ liệu Re.wear | [database-overview.puml](erd/database-overview.puml) |
| 4.14 | ERD tài khoản, cửa hàng và tin đăng | [accounts-shops-and-products.puml](erd/accounts-shops-and-products.puml) |
| 4.15 | ERD phiên đặt mua, đơn hàng và vận đơn chiều đi | [checkout-orders-and-shipments.puml](erd/checkout-orders-and-shipments.puml) |
| 4.16 | ERD khiếu nại, đối soát COD và quyết toán cửa hàng | [disputes-cod-and-shop-settlements.puml](erd/disputes-cod-and-shop-settlements.puml) |
| 4.17 | S? ?? tri?n khai Re.wear tr?n staging | [staging-deployment.puml](uml/deployment/staging-deployment.puml) |

## Kết xuất

Chạy PlantUML với mã hóa UTF-8 từ thư mục `docs/diagrams`. Ví dụ sau kết xuất sơ đồ báo cước thành SVG.

```sh
plantuml -charset UTF-8 -tsvg seq/checkout-and-shipping-quote.puml
```
