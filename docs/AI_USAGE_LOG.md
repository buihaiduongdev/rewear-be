# Nhật ký sử dụng AI

## Mẫu ghi nhận

### [Ngày] — [Tên task]

- **Người thực hiện:** [Tên thành viên]
- **Công cụ:** [Ví dụ: ChatGPT, Codex; ghi phiên bản nếu biết]
- **Mục đích và phạm vi:** [AI hỗ trợ việc gì, ở phần nào của dự án]
- **Prompt chính:** [Tóm tắt yêu cầu đã đưa cho AI, đủ để hiểu AI được giao việc gì]
- **Đầu ra AI được sử dụng:** [Tài liệu, ý tưởng, test hoặc đường dẫn file/hàm/đoạn mã; ghi "không dùng mã AI sinh" nếu phù hợp]
- **Phần tự làm hoặc đã chỉnh sửa:** [Các quyết định nghiệp vụ, sửa mã, bổ sung kiểm thử... do thành viên thực hiện]
- **Cách kiểm chứng:** [Review, tài liệu chính thức đã đối chiếu, lệnh/test đã chạy và kết quả; kiểm tra giấy phép nguồn tham khảo nếu có]
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** [Mô tả lỗi, nguyên nhân và cách sửa; ghi "không phát hiện" nếu không có]
- **Minh chứng:** [Link PR, commit liên quan, commit sửa lỗi, issue hoặc tài liệu]

<!-- Sao chép mục trên cho task tiếp theo. Không ghi nhận lỗi/kiểm thử chưa xảy ra. -->

### 2026-10-08 — Thiết lập ConfigModule nền tảng

- **Người thực hiện:** Hải Dương
- **Công cụ:** Codex
- **Mục đích và phạm vi:** Thiết lập module cấu hình ứng dụng NestJS, đọc biến môi trường và validate `NODE_ENV`/`PORT`; Codex hỗ trợ review cấu trúc.
- **Prompt chính:** “Hỗ trợ setup ConfigModule”; sau review, yêu cầu đặt module tại `src/modules/config`.
- **Đầu ra AI được sử dụng:** Hỗ trợ áp dụng/copy pattern ConfigModule có sẵn từ dự án cũ sang Rewear BE, gồm `ConfigModule`, `ConfigService`, schema Zod, `.env.example`, bootstrap và dependency cần thiết; không đề xuất kiến trúc mới.
- **Phần tự làm hoặc đã chỉnh sửa:** Thiết lập module, quyết định chỉ cấu hình nền tảng khi business chưa chốt, review cấu trúc và yêu cầu chuyển từ `src/config` sang `src/modules/config`.
- **Cách kiểm chứng:** `pnpm lint`, `pnpm format:check`, `pnpm typecheck` và `pnpm build` đều pass. Người thực hiện đã review lại vị trí module và phạm vi cấu hình.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Draft đầu tiên đặt ConfigModule ở `src/config`, không theo convention module-first của dự án; đã chuyển sang `src/modules/config` sau review.
- **Minh chứng:** Commit và PR của task này.

### 2026-10-08 — Thiết lập DatabaseModule

- **Công cụ:** Codex
- **Mục đích và phạm vi:** Thiết lập kết nối PostgreSQL/TypeORM và cấu trúc module database cho Rewear BE.
- **Prompt chính:** Hỗ trợ triển khai `DatabaseModule`; rà soát cấu hình PostgreSQL, `DATABASE_URL` và cơ chế tự đồng bộ entity/schema cho môi trường đồ án.
- **Đầu ra AI được sử dụng:** Hỗ trợ triển khai cấu trúc `DatabaseModule`, data source, cấu hình/schema database, scripts migration và dependency cần thiết.
- **Phần tự làm hoặc đã chỉnh sửa:** Chốt cấu trúc ConfigModule theo `configs/` và `schemas/`; quyết định PostgreSQL, `synchronize: true`, `autoLoadEntities: true`; review và sửa cách khai báo URL kết nối database.
- **Cách kiểm chứng:** `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm build` pass; khởi động NestJS và kết nối PostgreSQL thành công.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Đề xuất ban đầu tương thích ngược khi `DB_HOST` chứa connection URL; đã loại bỏ, chuẩn hóa dùng `DATABASE_URL`.
- **Minh chứng:** Commit và PR của task này.

### 2026-10-08 — Thiết lập Swagger, common HTTP layer và rate limiting

- **Công cụ:** Codex
- **Mục đích và phạm vi:** Thiết lập Swagger, validation toàn cục, chuẩn hoá response, exception filter, request ID, HTTP logging và rate limiting cho Rewear BE.
- **Prompt chính:** Hướng dẫn cách thiết lập Swagger, common HTTP layer và rate limiting.
- **Đầu ra AI được sử dụng:** Hỗ trợ triển khai cấu hình Swagger, `AllExceptionsFilter`, logging/transform interceptor, middleware request ID/logging, rate limiting toàn cục và các kiểu response dùng chung.
- **Phần tự làm hoặc đã chỉnh sửa:** Chốt phạm vi task, cấu hình giới hạn mặc định và biến môi trường; không đưa CORS, authentication hoặc Sentry vào task này; cài đặt dependency và rà soát lại kết quả build.
- **Cách kiểm chứng:** `pnpm check` pass, bao gồm lint, format check, typecheck và build. Rà soát lỗi strict type của interceptor và đã bổ sung kiểu `CallHandler<T>`/`data: T`, đồng thời dùng ngưỡng status code dạng số để lint pass. Kiểm tra cấu hình rate limiting được nạp từ biến môi trường.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện sau khi rà soát lint, typecheck và build.
- **Minh chứng:** Commit và PR của task này.

### 2026-10-12 — Thiết lập xác thực, quản lý người dùng và gửi email

- **Người thực hiện:** Hải Dương
- **Công cụ:** Codex
- **Mục đích và phạm vi:** Thiết lập nền tảng xác thực và quản lý người dùng trên branch `feat/auth-user-module` theo kiến trúc module của NestJS, tách riêng xác thực, người dùng, gửi email và các thành phần dùng chung; giới hạn quyền hệ thống ở `USER`/`ADMIN` khi nghiệp vụ Rewear chưa chốt.
- **Prompt chính (tóm tắt):** Tham khảo mã nguồn backend NestJS có sẵn để triển khai quản lý người dùng, đăng nhập bằng mật khẩu/Google, JWT và refresh token, xác minh email đăng ký, đặt lại mật khẩu, gửi email bằng Nodemailer, phân quyền quản trị và chuẩn hóa dữ liệu phản hồi. Tổ chức controller, service, DTO, entity, schema, guard và strategy theo từng module; dùng alias `@` và đặt schema xác thực trong thư mục `schemas/` tương tự module người dùng.
- **Đầu ra AI được sử dụng:** Hỗ trợ triển khai `src/common/decorators`, `src/common/entities`, `SerializeInterceptor`; `src/modules/user` với DTO, entity, schema, profile và CRUD quản trị; `src/modules/auth` với đăng nhập bằng credentials/Google ID token, JWT, refresh token rotation/revocation, token xác minh email/đặt lại mật khẩu và guards; `src/modules/mail` với Nodemailer và email templates. Bổ sung cấu hình/schema auth và mail, đăng ký module, dependency, `.env.example`, README, data source và alias `@/*`; chuyển schema auth vào `src/modules/auth/schemas/auth.schema.ts` kèm barrel export. Hỗ trợ đề xuất tên branch/commit và cách bỏ qua Husky khi commit; không tự thực hiện commit.
- **Phần tự làm hoặc đã chỉnh sửa:** Người thực hiện chốt phạm vi xác thực cơ bản, yêu cầu thống nhất cách tổ chức controller, service, DTO, entity và schema trong từng module, review cách tổ chức module/import, phản hồi lỗi TypeORM lúc chạy ứng dụng và tự chia/commit thay đổi theo common, user, mail, auth, setup. Tạm thời comment các lệnh format/check trong `.husky/pre-commit` theo yêu cầu do thời gian chạy lâu.
- **Cách kiểm chứng:** Chạy lại `pnpm check` trên HEAD `09a1784`: lint, Prettier, typecheck và Nest build đều pass. Sau khi chuyển folder schema auth, `pnpm typecheck` và Prettier trên các file liên quan cũng pass. Review mã nguồn cho các route auth, guards quản lý user, strategy xác minh Google ID token và mail templates. Chưa kiểm thử E2E với PostgreSQL, SMTP và Google trong lần ghi log này; các kết quả kiểm tra tĩnh/build không xác nhận toàn bộ luồng xác thực hoạt động thực tế.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Phát sinh `DataTypeNotSupportedError: Data type "Object" in "User.password" is not supported by "postgres" database.` khi khai báo kiểu nullable union mà thiếu kiểu cột TypeORM cụ thể; đã khai báo rõ `varchar` cho chuỗi nullable và `timestamptz` cho thời gian nullable. Schema auth ban đầu đặt ở `auth.schemas.ts` tại root module, chưa đồng nhất với user; đã chuyển vào `schemas/` và cập nhật import theo yêu cầu review.
- **Minh chứng:** Branch `feat/auth-user-module`; commits `2202538` (common), `6418ff0` (user), `71cc8fd` (mail), `2095de2` (auth), `09a1784` (setup). Nhật ký này được bổ sung sau các commit trên.

### 2026-10-18 — Triển khai API danh mục

- **Người thực hiện:** Hải Dương
- **Công cụ:** Codex
- **Mục đích và phạm vi:** Triển khai module Category theo đề xuất cơ sở dữ liệu đang dùng cho MVP, gồm entity, DTO, schema phản hồi, service, controller và unit test; chưa mở rộng sang cây danh mục hoặc quan hệ với sản phẩm.
- **Prompt chính:** Dựa trên tài liệu nghiệp vụ và đề xuất cơ sở dữ liệu hiện tại để nhóm A triển khai API Category trong Rewear BE.
- **Đầu ra AI được sử dụng:** Hỗ trợ tạo `src/modules/category` và đăng ký `CategoryModule` trong ứng dụng. API gồm đọc danh sách/chi tiết danh mục đang hoạt động; tạo, cập nhật và vô hiệu hóa danh mục dành cho ADMIN; sinh slug chuẩn hóa từ tên tiếng Việt, kiểm tra slug trùng và serialize phản hồi bằng Zod. Bổ sung unit test cho các hành vi chính của service.
- **Phần tự làm hoặc đã chỉnh sửa:** Chốt phạm vi Category phẳng cho MVP; giữ slug ổn định khi chỉ đổi tên; dùng `isActive = false` để xóa mềm; giới hạn thao tác ghi bằng `JwtAuthGuard`, `RolesGuard` và vai trò `ADMIN`.
- **Cách kiểm chứng:** `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm build` và `pnpm check` đều pass. `pnpm test --runInBand` pass 3 test suites với 36 tests, trong đó có unit test của `CategoryService`. Chưa kiểm thử HTTP E2E với PostgreSQL trong lần ghi log này.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện sau khi review mã và chạy các kiểm tra trên.
- **Minh chứng:** Các thay đổi hiện có trong working tree tại `src/modules/category`, `test/unit/modules/category/category.service.spec.ts` và `src/app.module.ts`;

### 2026-10-18 — Chuyển công cụ lint từ ESLint sang Oxlint

- **Người thực hiện:** Hải Dương
- **Công cụ:** Codex
- **Mục đích và phạm vi:** Thay ESLint bằng Oxlint cho mã nguồn và unit test của Rewear BE, đồng thời giữ Prettier và TypeScript typecheck là các bước kiểm tra độc lập.
- **Prompt chính:** “Chuyển sang oxlint thay cho eslint.”
- **Đầu ra AI được sử dụng:** Hỗ trợ thay script `lint`/`lint:fix` bằng Oxlint, thêm `.oxlintrc.json`, cài `oxlint`, gỡ các dependency ESLint trực tiếp, xóa `eslint.config.mjs` và cập nhật lockfile.
- **Phần tự làm hoặc đã chỉnh sửa:** Chọn lint `src` và `test`; bật các plugin TypeScript, Unicorn, Oxc và Jest; đặt nhóm luật correctness ở mức error; giữ `tsc --noEmit` trong quy trình `check` để kiểm tra kiểu dữ liệu.
- **Cách kiểm chứng:** `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm build`, `pnpm test --runInBand` và `pnpm check` đều pass.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Thử nghiệm chế độ type-aware qua `oxlint-tsgolint` không tương thích với `tsconfig.json` hiện tại vì cấu hình đang dùng `baseUrl` và alias `paths` không tương đối. Đã không thay đổi alias/import của dự án chỉ để phục vụ lint, loại dependency type-aware trực tiếp và tiếp tục dùng `tsc --noEmit` để kiểm tra kiểu.
- **Minh chứng:** Các thay đổi hiện có trong working tree tại `.oxlintrc.json`, `package.json`, `pnpm-lock.yaml` và việc xóa `eslint.config.mjs`;.

### 2026-10-18 — Triển khai API sổ địa chỉ người dùng

- **Người thực hiện:** Hải Dương
- **Công cụ:** Codex
- **Mục đích và phạm vi:** Triển khai và chuẩn hóa module User Address theo địa giới Việt Nam hai cấp, cho phép người dùng đã đăng nhập quản lý các địa chỉ của chính mình và chọn một địa chỉ mặc định; chưa tích hợp địa chỉ vào checkout hoặc đơn hàng.
- **Prompt chính:** Tiếp tục nhóm A và triển khai User Address trong Rewear BE.
- **Đầu ra AI được sử dụng:** Hỗ trợ tạo entity, DTO, schema phản hồi, service, controller và module tại `src/modules/user-address`; đăng ký `UserAddressModule` trong ứng dụng; bổ sung unit test cho truy vấn theo chủ sở hữu, tạo/cập nhật/xóa và đổi địa chỉ mặc định; refactor dữ liệu địa chỉ sang cặp mã/tên tỉnh, phường và các trường giao hàng rõ nghĩa.
- **Phần tự làm hoặc đã chỉnh sửa:** Chốt mọi truy vấn theo `userId` lấy từ JWT; không trả `userId` hoặc quan hệ user trong phản hồi; trả 404 khi địa chỉ không thuộc người gọi; dùng transaction khi đổi địa chỉ mặc định và partial unique index để bảo đảm mỗi người dùng có tối đa một địa chỉ mặc định. Không lưu mã địa bàn riêng của hãng vận chuyển trong `user_addresses`; giữ `countryCode` ở phạm vi `VN` và tách tích hợp hãng vận chuyển khỏi sổ địa chỉ.
- **Cách kiểm chứng:** `pnpm check` pass, gồm Oxlint, Prettier check, TypeScript typecheck và Nest build. `pnpm exec jest --runInBand` pass 4 test suites với 42 tests. `git diff --check` pass. Chưa kiểm thử HTTP E2E với PostgreSQL trong lần ghi log này.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Lệnh kiểm thử đầu tiên dùng `pnpm test -- --runInBand`, khiến Jest hiểu `--runInBand` là mẫu tên file và báo không tìm thấy test; đã chạy lại đúng bằng `pnpm exec jest --runInBand`. Không phát hiện lỗi mã sau các bước kiểm chứng.
- **Minh chứng:** Các thay đổi hiện có trong working tree tại `src/modules/user-address`, `test/unit/modules/user-address/user-address.service.spec.ts`, `src/app.module.ts` và mục nhật ký này.

### 2026-10-18 — Tích hợp danh mục địa giới Việt Nam

- **Người thực hiện:** Hải Dương
- **Công cụ:** Codex
- **Mục đích và phạm vi:** Tích hợp danh mục địa giới Việt Nam hai cấp vào backend, cung cấp API tỉnh/thành và xã/phường cho client, đồng thời chuẩn hóa dữ liệu khi tạo hoặc cập nhật địa chỉ người dùng. Chưa tích hợp mã địa bàn riêng của hãng vận chuyển hoặc cơ chế đồng bộ tự động.
- **Prompt chính:** Thiết kế và tích hợp danh mục địa giới hành chính Việt Nam hai cấp vào backend để cung cấp API tra cứu tỉnh/thành, xã/phường và chuẩn hóa dữ liệu trong sổ địa chỉ người dùng.
- **Đầu ra AI được sử dụng:** Hỗ trợ tạo `AdministrativeDivisionModule`, service và hai public endpoint đọc tỉnh/thành, xã/phường; tạo snapshot 34 tỉnh/thành và 3.321 xã/phường có metadata nguồn; nối danh mục vào `UserAddressService` để kiểm tra quan hệ tỉnh–xã và tự điền tên chuẩn từ mã; cập nhật DTO, README, unit test và ghi TODO nghiên cứu tách dataset sinh tự động khỏi TypeScript.
- **Phần tự làm hoặc đã chỉnh sửa:** Chọn snapshot có phiên bản để API không phụ thuộc dịch vụ công cộng ở runtime; đối chiếu danh mục với Cục Thống kê, Province Open API và bộ dữ liệu `open-admin-data`; áp dụng tên cấp tỉnh hiện hành tại ngày 2026-10-18 và mã xã Ba Chẽ đã hiệu chỉnh là `06970`. Chốt contract ghi địa chỉ chỉ nhận `provinceCode` và `wardCode`; backend chịu trách nhiệm lưu tên chuẩn.
- **Cách kiểm chứng:** `pnpm check` pass, gồm Oxlint, Prettier check, TypeScript typecheck và Nest build. `pnpm exec jest --runInBand` pass 5 test suites với 49 tests. `git diff --check` pass. Chưa kiểm thử HTTP E2E với PostgreSQL trong lần ghi log này.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Mock `repository.save` ban đầu không khớp overload TypeORM trong TypeScript; đã giới hạn mock theo đúng lời gọi. Unit test ban đầu import qua barrel của module khiến Jest nạp Swagger ESM; đã đổi sang import trực tiếp service để giữ ranh giới test phù hợp. Hai nguồn dữ liệu phụ lệch mã Ba Chẽ giữa `06970` và `06978`; đã chọn `06970` theo bản hiệu chỉnh mới hơn và thêm test chống hồi quy.
- **Minh chứng:** Branch `feat/vietnam-administrative-divisions`; các thay đổi tại `src/modules/administrative-division`, `src/modules/user-address`, `test/unit/modules/administrative-division`, `test/unit/modules/user-address`, `README.md` và mục nhật ký này.

### 2026-10-18 — Triển khai API quản lý cửa hàng và thành viên

- **Người thực hiện:** Hải Dương
- **Công cụ:** Codex
- **Mục đích và phạm vi:** Triển khai module Shop cho MVP, gồm hồ sơ cửa hàng, quan hệ thành viên và các thao tác quản lý nhân viên cơ bản; chưa mở rộng sang phân quyền sản phẩm/đơn hàng, chuyển quyền sở hữu, tài sản hình ảnh hoặc địa chỉ cửa hàng.
- **Prompt chính:** Tiếp tục nhóm API nghiệp vụ trên một branch riêng và triển khai module quản lý cửa hàng theo tài liệu thiết kế cơ sở dữ liệu đang ở trạng thái draft.
- **Đầu ra AI được sử dụng:** Hỗ trợ tạo entity `Shop`/`ShopMember`, enum, DTO, schema phản hồi, service, controller và module; đăng ký `ShopModule` trong ứng dụng; bổ sung public API đọc cửa hàng đang hoạt động, API tạo/cập nhật cửa hàng, xem các cửa hàng của người dùng và quản lý danh sách nhân viên; bổ sung unit test cho các ràng buộc chính.
- **Phần tự làm hoặc đã chỉnh sửa:** Chốt phạm vi MVP với hai vai trò `OWNER`/`STAFF`; người tạo trở thành chủ sở hữu đang hoạt động trong cùng transaction; chỉ chủ sở hữu đang hoạt động được sửa cửa hàng hoặc quản lý nhân viên; dùng trạng thái `ACTIVE`/`INACTIVE` thay cho xóa membership; giữ các quyết định chưa chốt trong `docs/TODO.md`.
- **Cách kiểm chứng:** `pnpm check` pass, gồm Oxlint, Prettier check, TypeScript typecheck và Nest build. `pnpm exec jest --runInBand` pass 6 test suites với 56 tests. `git diff --check` pass. Chưa kiểm thử HTTP E2E với PostgreSQL trong lần ghi log này.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Phản hồi ban đầu của thao tác thêm/cập nhật nhân viên chưa nạp quan hệ `user` mà schema yêu cầu; đã reload membership kèm quan hệ trước khi trả về. Mock TypeORM trong test ban đầu bị TypeScript suy luận theo overload dành cho mảng; đã giới hạn mock theo đúng lời gọi được kiểm thử.
- **Minh chứng:** Branch `feat/shop-module`; các thay đổi tại `src/modules/shop`, `test/unit/modules/shop/shop.service.spec.ts`, `src/app.module.ts`, `docs/TODO.md` và mục nhật ký này.

### 2026-10-18 — Triển khai API sản phẩm

- **Người thực hiện:** Hải Dương
- **Công cụ:** Codex
- **Mục đích và phạm vi:** Triển khai module Product cho MVP, hỗ trợ sản phẩm do cá nhân hoặc cửa hàng đăng bán, danh mục công khai, quản lý sản phẩm của người bán và vòng đời cơ bản; chưa triển khai hình ảnh, giữ hàng, đơn hàng hoặc kiểm duyệt nội dung.
- **Prompt chính:** Tiếp tục nhóm API nghiệp vụ trên một branch riêng và triển khai module Product dựa trên tài liệu cùng đề xuất cơ sở dữ liệu đang ở trạng thái draft, đồng thời giữ các quyết định checkout chưa chốt ngoài phạm vi.
- **Đầu ra AI được sử dụng:** Hỗ trợ tạo entity, enum, DTO, schema truy vấn/phản hồi, service, controller và module tại `src/modules/product`; đăng ký `ProductModule` trong ứng dụng; bổ sung API công khai để tìm kiếm/xem sản phẩm đang bán, API người bán để tạo/cập nhật/xem sản phẩm và thay đổi trạng thái; bổ sung unit test và cập nhật danh sách công việc còn lại.
- **Phần tự làm hoặc đã chỉnh sửa:** Chốt mỗi sản phẩm thuộc đúng một nguồn bán là người dùng hoặc cửa hàng; chỉ chủ sở hữu đang hoạt động của cửa hàng được quản lý sản phẩm cửa hàng; sản phẩm mới luôn ở trạng thái `DRAFT`; tách cập nhật nội dung khỏi chuyển trạng thái; giới hạn chuyển trạng thái theo vòng đời `DRAFT`, `ACTIVE`, `HIDDEN`, `SOLD`, giữ `HELD` cho luồng giữ hàng nội bộ sau này; kiểm tra danh mục và cửa hàng đang hoạt động trước khi đăng bán; chưa cung cấp thao tác xóa khi chính sách lưu trữ chưa chốt.
- **Cách kiểm chứng:** `pnpm check` pass, gồm Oxlint, Prettier check, TypeScript typecheck và Nest build. `pnpm exec jest --runInBand` pass 7 test suites với 61 tests. `git diff --check` pass. Chưa kiểm thử HTTP E2E với PostgreSQL trong lần ghi log này.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** TypeScript ban đầu báo lỗi do kiểu query dùng với decorator chưa được import bằng `import type` và mock `repository.save` bị suy luận sai overload; đã sửa theo đúng ngữ cảnh. Khi rà soát contract truy vấn, phát hiện bộ lọc service đã hỗ trợ tìm kiếm nhưng schema đầu vào chưa khai báo `search`; đã bổ sung trước khi chạy kiểm chứng cuối.
- **Minh chứng:** Branch `feat/product-module`; các thay đổi tại `src/modules/product`, `test/unit/modules/product/product.service.spec.ts`, `src/app.module.ts`, `docs/TODO.md` và mục nhật ký này.

### 2026-10-19 — Triển khai quản lý hình ảnh sản phẩm

- **Người thực hiện:** Hải Dương
- **Công cụ:** Codex
- **Mục đích và phạm vi:** Triển khai module Media cho ảnh sản phẩm và chuyển luồng upload sang client tải trực tiếp lên Cloudflare R2; backend cấp quyền ngắn hạn, xác nhận object và quản lý metadata trong PostgreSQL.
- **Prompt chính:** Thiết kế lại luồng upload ảnh theo mô hình client tải trực tiếp lên R2 bằng presigned URL; backend chỉ cấp quyền ngắn hạn, xác nhận object và lưu metadata.
- **Đầu ra AI được sử dụng:** Hỗ trợ bổ sung provider storage qua DI token, presigned `PUT`, bước kiểm tra object bằng `HEAD`, DTO và schema cho ticket/xác nhận, service, controller, unit test, biến môi trường mẫu và tài liệu contract. API tiếp tục hỗ trợ đọc danh sách ảnh, đổi thứ tự, chọn ảnh bìa và xoá ảnh theo quyền quản lý sản phẩm.
- **Phần tự làm hoặc đã chỉnh sửa:** Chốt binary không đi qua API server; ticket chỉ được cấp sau khi kiểm tra quyền, MIME, kích thước và giới hạn sơ bộ. Bước xác nhận kiểm tra storage key thuộc đúng sản phẩm, MIME và kích thước trên R2 trước khi ghi database trong transaction. Giữ giới hạn tối đa 10 ảnh mỗi sản phẩm, 10 MB mỗi ảnh và dọn object khi xác nhận không hợp lệ hoặc không thể lưu metadata. Việc kiểm tra nội dung thực, tạo thumbnail và dọn ticket không được xác nhận được ghi nhận để nâng cấp sau.
- **Cách kiểm chứng:** `pnpm check` pass, gồm Oxlint, Prettier check, TypeScript typecheck và Nest build. `pnpm exec jest --runInBand` pass 8 test suites với 71 tests; riêng `MediaService` có 10 tests cho ticket, xác nhận object, giới hạn ảnh, sắp xếp, ảnh bìa và xoá. `git diff --check` pass. Chưa kiểm thử HTTP E2E với PostgreSQL và Cloudflare R2 thật trong lần ghi log này.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Contract multipart ban đầu khiến file đi qua backend và tạo tải bộ nhớ/băng thông không cần thiết; đã thay bằng ba bước cấp ticket, client `PUT` trực tiếp và backend xác nhận object. Không ký `Content-Length` để tránh phụ thuộc header bị trình duyệt kiểm soát; kích thước được đối chiếu bằng `HEAD` ở bước xác nhận.
- **Minh chứng:** Branch `feat/media-module`; các thay đổi tại `src/modules/media`, `src/infrastructure/storage`, `src/modules/config`, `test/unit/modules/media/media.service.spec.ts`, `.env.example`, `docs/TODO.md` và mục nhật ký này.

### 2026-10-19 — Chuẩn hóa OpenAPI cho phản hồi đã serialize

- **Người thực hiện:** Hải Dương
- **Công cụ:** Codex
- **Mục đích và phạm vi:** Đồng bộ contract phản hồi runtime với tài liệu OpenAPI để frontend có thể sinh client có kiểu từ `/api/docs-json`, đồng thời tiếp tục dùng Zod để loại các trường không thuộc response công khai.
- **Prompt chính:** Thiết kế và triển khai khai báo OpenAPI cho các success response đang dùng cơ chế serialize, bảo đảm envelope, HTTP status và trường thời gian phản ánh đúng dữ liệu thực tế.
- **Đầu ra AI được sử dụng:** Hỗ trợ mở rộng decorator `Serialize` để đăng ký `ApiResponse`, tạo success-envelope schema dùng chung, chuẩn hóa giá trị thời gian thành chuỗi ISO 8601, khai báo HTTP 201 cho các endpoint tạo mới và bổ sung unit test cho serialization cùng JSON Schema. Sau khi rà soát tài liệu sinh ra, khóa `statusCode` theo đúng HTTP status của từng endpoint và chuẩn hóa phản hồi logout thành success envelope có schema.
- **Phần tự làm hoặc đã chỉnh sửa:** Chốt Orval thuộc phía frontend còn backend cung cấp OpenAPI; giữ error response ngoài phạm vi sinh client hiện tại; rà soát để schema tiếp tục loại field nhạy cảm, status trong OpenAPI khớp với status Nest trả về và mọi success endpoint đều có contract rõ ràng.
- **Cách kiểm chứng:** `pnpm check` pass, gồm Oxlint, Prettier check, TypeScript typecheck và Nest build. `pnpm exec jest --runInBand` pass 11 test suites với 77 tests. `git diff --check` pass. Khởi động Nest và tạo Swagger document thành công, không còn lỗi `Date cannot be represented in JSON Schema`; kiểm tra `/api/docs-json` xác nhận `statusCode` được giới hạn theo từng response (`200` hoặc `201`) và logout có success schema đầy đủ. Chưa chạy Orval ở frontend trong phạm vi thay đổi này.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** `z.coerce.date()` trả về `Date`, nhưng Zod v4 không thể biểu diễn kiểu này trong JSON Schema nên ứng dụng lỗi khi tạo Swagger document. Đã thay các trường ngày giờ trong response schema bằng schema dùng chung, nhận `Date` ở runtime và xuất chuỗi ISO 8601 có định dạng `date-time` trong OpenAPI.
- **Minh chứng:** Branch `codex/openapi-response-schemas`; các thay đổi tại `src/common/decorators`, `src/common/interceptors`, `src/common/schemas`, các response schema/controller liên quan, `test/unit/common` và mục nhật ký này.

### 2026-10-20 — Lập kế hoạch triển khai nghiệp vụ backend

- **Công cụ:** Codex.
- **Mục đích và phạm vi:** Chuyển kết quả đối chiếu báo cáo, diagram và backend thành kế hoạch triển khai theo phụ thuộc, danh sách quyết định còn mở và tiêu chí nghiệm thu cho từng nhóm chức năng.
- **Prompt chính:** Xây dựng kế hoạch phát triển backend và danh sách công việc cần thiết dựa trên các sai khác đã phát hiện giữa yêu cầu, sơ đồ và implementation hiện tại.
- **Đầu ra AI được sử dụng:** Tạo `docs/IMPLEMENTATION_PLAN.md`; bổ sung nhóm công việc `PLAN-01` đến `PLAN-12`, quyết định `DEC-01` đến `DEC-08` và kịch bản kiểm chứng vào `docs/TODO.md`. Không sinh hoặc thay đổi mã nguồn ứng dụng.
- **Phần tự làm hoặc đã chỉnh sửa:** Người dùng yêu cầu lập kế hoạch; các lựa chọn nghiệp vụ còn mở được giữ ở trạng thái đề xuất. Chưa ghi nhận xác nhận của người thực hiện về các lựa chọn này; chưa chỉnh Docs, diagram hoặc tạo migration trong task lập kế hoạch.
- **Cách kiểm chứng:** Đối chiếu kế hoạch với bản rà soát ngày 20/10/2026, module hiện có, scripts kiểm tra và TODO hiện tại; kiểm tra whitespace, liên kết tài liệu local và tính nhất quán của mã công việc/quyết định. Chưa chạy test ứng dụng, database hoặc Sandbox vì thay đổi chỉ gồm tài liệu kế hoạch.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không ghi nhận lỗi mới trong task lập kế hoạch. Kế hoạch giữ riêng bước xác minh khả năng đối tác và không coi các chức năng mới là đã triển khai.
- **Minh chứng:** `docs/IMPLEMENTATION_PLAN.md`, `docs/TODO.md` và mục nhật ký này; chưa có commit hoặc PR cho task này.

### 2026-10-20 — Refactor request validation sang Standard Schema

- **Công cụ:** Codex.
- **Mục đích và phạm vi:** Chuyển các request DTO của Rewear BE sang Zod schema/type suy ra và native `StandardSchemaValidationPipe`, tham khảo cách đăng ký pipe tại `be-marty-demo-2`; giữ nghiệp vụ, entity và response serialization hiện tại.
- **Prompt chính:** Triển khai refactor từ DTO class sang Standard Schema theo công việc đã ghi trong TODO, đồng bộ runtime validation, kiểu TypeScript và tài liệu OpenAPI.
- **Đầu ra AI được sử dụng:** Schema request cho Auth, User, Category, Shop, Product, User Address và Media; metadata body/query/param; factory cấu hình native validation; kiểm tra login trước strategy; xóa DTO class, custom ZodValidationPipe, Trim và nhánh itemsDto không có caller trong pagination. Nâng NestJS 12, TypeScript 6, cập nhật Node 24 LTS tối thiểu 24.9, cấu hình Jest/CI; bổ sung unit test, HTTP contract test và tài liệu.
- **Phần tự làm hoặc đã chỉnh sửa:** Người dùng yêu cầu triển khai refactor đã được mô tả. Chưa ghi nhận bước review thủ công của người thực hiện. Các giới hạn nghiệp vụ đang mở không được chốt hoặc triển khai trong task này; các chỉnh sửa tài liệu có từ trước được giữ lại. Ngày 21/10/2026, người dùng yêu cầu commit, push và tạo PR riêng cho phần refactor.
- **Cách kiểm chứng:** Kiểm chứng lại ngày 21/10/2026 trên Node 24.19.0: `pnpm check` pass; `pnpm test --runInBand` pass 12 suites/89 tests; `pnpm test:e2e --runInBand` pass 1 suite/18 tests với controller thật và persistence mock. HTTP kiểm chứng strict input, số/boolean, PATCH/null, query/defaults, UUID, thứ tự login, response envelope, 201/204, ISO date và GET `/api/docs-json`. Orval 8.43.0 sinh fetch client từ snapshot OpenAPI; TypeScript strict kiểm tra client pass. `pnpm peers check` không có lỗi peer; `git diff --check` pass. Chưa kiểm thử persistence PostgreSQL hoặc dịch vụ ngoài, không tạo/chạy migration.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Bản chuyển đổi đầu cần bổ sung wrapper optional để type PATCH không yêu cầu field bị bỏ qua; đã sửa và thêm test. TypeScript 6 cần khai báo lại các mặc định/rootDir/types của dự án. NestJS 12 ESM không chạy được với cấu hình Jest CommonJS cũ; phương án transpile framework gây lỗi import.meta nên đã bỏ, dùng Node 24 cùng VM modules native. ApiBody không nhận standardSchema ở phiên bản hiện tại, nên login khai báo schema ngay trên Body. Fixture ban đầu dùng tên enum provider viết hoa khác giá trị wire-format hiện có; đã sửa sang enum của dự án.
- **Minh chứng:** Branch `refactor/standard-schema-validation`; `src/common/validation.ts`, request schema/controller/service liên quan, `test/unit/common/schemas/request-input.schema.spec.ts`, `test/request-validation.e2e-spec.ts`, README và TODO. Lỗi validation giữ message dạng mảng, thêm errors có path; query thay chuỗi chung trước đây bằng mảng chi tiết. Login từ chối input không hợp lệ trước strategy, user ID nhận UUID validation; các thay đổi này được ghi rõ trong README.

### 2026-10-20 — Ghi nhận cải thiện hạ tầng từ Marty demo

- **Công cụ:** Codex.
- **Mục đích và phạm vi:** Ghi nhận các cải thiện có thể áp dụng từ `be-marty-demo-2` vào backlog kỹ thuật Rewear.
- **Prompt chính:** Cập nhật TODO theo kết quả đối chiếu hai backend, phân chia ưu tiên triển khai và các hạng mục cần đánh giá sau.
- **Đầu ra AI được sử dụng:** Bổ sung checklist HTTP/response, cấu hình database dùng chung, lint có thông tin kiểu, shutdown hooks, CI concurrency và đánh giá Observe; liên kết công việc database với PLAN-02, gộp mục bỏ qua envelope vào nhóm HTTP.
- **Phần tự làm hoặc đã chỉnh sửa:** Người dùng yêu cầu ghi nhận vào TODO; chưa triển khai các đề xuất hoặc ghi nhận review mã nguồn thủ công của người thực hiện. Chuyển Better Auth/Vitest nằm ngoài phạm vi.
- **Cách kiểm chứng:** Rà soát checklist với đánh giá đã thực hiện và PLAN-02; kiểm tra định dạng hai tài liệu và whitespace của diff. Không chạy test ứng dụng vì chỉ cập nhật tài liệu.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không ghi nhận lỗi mới; các hạng mục được ghi rõ là chưa triển khai, việc tắt synchronize phụ thuộc kiểm chứng baseline/migration.
- **Minh chứng:** `docs/TODO.md` và mục nhật ký này.

### 2026-10-21 — Ghi nhận quyết định giỏ hàng và checkout

- **Công cụ:** Codex.
- **Mục đích và phạm vi:** Chuẩn hóa các quyết định đã được xác nhận trong trao đổi thành tài liệu nghiệp vụ để tiếp tục thiết kế và triển khai.
- **Prompt chính:** Ghi các quyết định đã chốt vào tài liệu riêng, cập nhật implementation plan và tài liệu liên quan trước khi tiếp tục làm rõ nghiệp vụ.
- **Đầu ra AI được sử dụng:** Tạo `docs/CHECKOUT_DECISIONS.md`; cập nhật plan, TODO và phần chữ của database proposal theo các quyết định về giỏ, nhóm thanh toán, bỏ món hết khả dụng, giữ hàng 10 phút, địa chỉ, phí vận chuyển và phạm vi database dev.
- **Phần tự làm hoặc đã chỉnh sửa:** Người thực hiện chốt không giữ hàng khi thêm giỏ, không quantity, chia đơn theo nguồn bán nhưng thanh toán chung, loại món hết khả dụng để tiếp tục checkout, deadline chung 10 phút không gia hạn, chặn sửa món HELD/tự mua, địa chỉ chung và phí vận chuyển riêng từng nguồn bán. Xác nhận DB dev trống, chưa cần migration; không thêm hộp xác nhận riêng khi giá thay đổi trước lúc giữ hàng. Tiếp tục chốt MVP chỉ thanh toán online sandbox, COD để sau (PAY-02). Chốt phạm vi đồ án chỉ cần demo authorize/capture/cancel, không yêu cầu hold đủ 72 giờ (PAY-03); tiếp tục chọn MoMo Sandbox làm provider thử nghiệm (PAY-04), chưa xác nhận API sandbox hoạt động. Chốt seller có 24 giờ xác nhận đơn, demo có thể cấu hình ngắn hơn (SELLER-01); mốc bắt đầu và hành vi quá hạn còn mở. Chốt tài khoản GHN chung của sàn, tạo kho theo nguồn bán và sàn ứng/trả cước; vendor không nhận khoản bù ship, hybrid nằm ngoài MVP (SHIPPING-02). Người thực hiện bổ sung giới hạn đồ án: GHN sandbox một tài khoản, chưa có hợp đồng riêng và chưa kiểm chứng số shop/kho, tốc độ API, đối soát cước quy mô sàn; cần làm việc với GHN trước triển khai thật.
- **Cách kiểm chứng:** Đối chiếu quyết định với trao đổi; rà soát các mốc thời gian và câu hỏi cũ trong plan/TODO/DB draft, kiểm tra liên kết local, định dạng Markdown và whitespace. Không chạy test ứng dụng vì chỉ cập nhật tài liệu; Google Docs, PlantUML và ảnh diagram chưa được đồng bộ trong task này.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Đề xuất trước đó rollback toàn bộ khi một món hết khả dụng, giữ 15 phút và làm migration dev không phù hợp lựa chọn của người thực hiện; tài liệu được sửa theo quyết định mới. Đã chốt online sandbox qua MoMo; chính sách dòng tiền, hoa hồng/rút tiền, hoàn phí ship buyer và các deadline khác còn để mở.
- **Quyết định bổ sung:** PAY-05: người thực hiện chốt capture chung sau authorize, phân bổ theo order/vendor; seller từ chối/quá hạn hủy và refund riêng order, các order khác tiếp tục. Capture chưa mở quyền rút tiền vendor; chính sách quyết toán/rút tiền còn mở.
- **Quyết định bổ sung về quyết toán:** SETTLEMENT-01: người thực hiện giữ đủ 72 giờ sau giao thành công và không có tranh chấp để mở số dư; buyer xác nhận sớm chỉ đổi trạng thái đơn, không mở tiền/mất quyền khiếu nại. Tách thời hạn này khỏi authorize MoMo và chưa điều chỉnh mốc đặc tả khi chưa triển khai.
- **Quyết định bổ sung về cấu hình:** SETTINGS-01: người thực hiện xác nhận admin có thể cấu hình tham số hệ thống. Tài liệu ghi hoa hồng cấu hình được, mức khởi tạo còn mở; hướng triển khai gồm validation/quyền/audit và snapshot để cấu hình mới không hồi tố giao dịch cũ.
- **Quyết định bổ sung về rút tiền:** WITHDRAW-01: người thực hiện chốt vendor chủ động yêu cầu rút số dư tích lũy và chọn tài khoản nhận; tiếp tục chọn admin chuyển tiền bên ngoài, ghi nhận kết quả kèm mã giao dịch/chứng từ (WITHDRAW-02), chưa tích hợp API chi tiền MoMo trong MVP. Hướng thiết kế giữ tiền chờ rút, chống trùng và không tự suy ra chính sách trừ ví do khiếu nại muộn/cước phát sinh.
- **Quyết định bổ sung về hủy rút:** WITHDRAW-03: vendor chỉ hủy yêu cầu Chờ xử lý; khi admin nhận xử lý thì khóa hủy. Thiết kế cập nhật nguyên tử và hoàn số dư đúng một lần để tránh race giữa hai thao tác.
- **Minh chứng:** `docs/CHECKOUT_DECISIONS.md`, `docs/IMPLEMENTATION_PLAN.md`, `docs/TODO.md`, `docs/database-proposal.md`; chưa triển khai code hoặc đưa các tài liệu này vào PR Standard Schema.

### 2026-10-21 — Chốt phạm vi trả và hoàn tiền theo món

- **Công cụ:** Codex.
- **Mục đích và phạm vi:** Đối chiếu tab Báo cáo và ghi nhận phần còn thiếu trước khi triển khai tranh chấp.
- **Prompt chính:** Đọc lại quy tắc sẵn có, chỉ hỏi phần chưa rõ; ghi quyết định trả/refund theo món trong đơn nhiều món.
- **Đầu ra AI được sử dụng:** Bổ sung RETURN-01 vào decisions, plan, TODO và DB draft; ghi rõ phí ship/hoa hồng, thời điểm mở phần tiền không tranh chấp còn mở.
- **Phần tự làm hoặc đã chỉnh sửa:** Người thực hiện đồng ý chỉ trả và hoàn món được chấp thuận, các món khác giữ nguyên; không mặc định hủy toàn bộ order.
- **Cách kiểm chứng:** Đọc trực tiếp tab Báo cáo, đối chiếu QĐ_QTV05, Quy tắc 11 và use case tranh chấp; kiểm tra định dạng/whitespace tài liệu. Chưa sửa Google Docs hoặc diagram trong lần ghi RETURN-01, chưa triển khai/test ứng dụng.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Báo cáo chưa phân định phạm vi hoàn trong đơn nhiều món; không suy ra chính sách phí hoặc mở tiền từng item từ quyết định này.
- **Quyết định bổ sung:** RETURN-02: người thực hiện chốt chỉ phong tỏa riêng khoản phí ship hai chiều vendor chịu khi có khiếu nại và xác định lỗi vendor. Tài liệu phân biệt khoản giữ với thu phí, khóa tiền hàng và các trường hợp thiếu số dư/phân bổ cước chưa chốt.
- **Quyết định bổ sung về số tiền hoàn:** RETURN-03: buyer nhận đủ tiền phần được trả/hoàn và phí giao đi đã trả khi vendor có lỗi, không chịu cước hai chiều; các món/order không trả giữ nguyên. Cước chung khi trả một phần còn cần chốt cách phân bổ.
- **Minh chứng:** RETURN-01/02/03 trong CHECKOUT_DECISIONS.md, diagram tranh chấp và các tài liệu liên quan.

### 2026-10-21 — Đồng bộ diagram checkout và luồng tiền MVP

- **Công cụ:** Codex, PlantUML 1.2026.9 và Graphviz cho render local.
- **Mục đích và phạm vi:** Cập nhật một phần diagram theo các quyết định đã chốt, tách luồng tiền thực khỏi số dư nội bộ, bổ sung quyết toán và rút tiền vendor.
- **Prompt chính:** Hoàn thiện phần diagram có đủ quy tắc, đánh dấu chính sách còn mở thay vì tiếp tục hỏi các chi tiết kỹ thuật nhỏ.
- **Đầu ra AI được sử dụng:** Cập nhật 8 diagram checkout/payment/order/shipping/dispute; thêm 3 diagram tại `docs/diagrams/finance`; tạo danh mục/trạng thái trong `docs/diagrams/README.md`, đồng bộ tiến độ trong decisions, plan và TODO. Xuất 11 cặp PNG/SVG vào thư mục output của workspace, không thêm dependency ứng dụng.
- **Phần tự làm hoặc đã chỉnh sửa:** Người thực hiện chốt các quyết định trong CHECKOUT_DECISIONS.md; yêu cầu cập nhật phần đã đủ thông tin. Chính sách tranh chấp/phí chưa chốt giữ nhãn còn mở, không suy diễn thời điểm SOLD hoặc quyền khấu trừ muộn.
- **Cách kiểm chứng:** Render 11 diagram PNG và SVG thành công; xem ảnh các luồng tiền, quyết toán, rút tiền và tranh chấp; rà soát thời hạn 10 phút/24 giờ/72 giờ, capture chung/refund theo order và tài khoản GHN chung. Kiểm tra định dạng Markdown, liên kết local và whitespace. Không chạy test ứng dụng vì chỉ đổi tài liệu; không kiểm thử API sandbox, chưa sửa Google Docs hoặc diagram domain/product/use case.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Sơ đồ cũ còn 15 phút, COD, nhập mã vận đơn thủ công và mở tiền khi buyer hoàn tất sớm; đã sửa trong phạm vi cập nhật. Khi sinh source, newline trong nhãn ban đầu cần chuyển sang escape PlantUML trước khi render; đã sửa và render lại.
- **Minh chứng:** `docs/diagrams/README.md`, source PlantUML liên quan; ảnh tại `output/diagrams/2026-10-21-money-flow` của workspace Rewear. Chưa commit/push các thay đổi tài liệu này.

### 2026-10-21 — Làm rõ hoàn ship và khiếu nại do lỗi buyer

- **Công cụ:** Codex.
- **Prompt chính:** Chuẩn hóa quyết định trả một phần, yêu cầu hoàn ship và nguyên tắc không hoàn tiền khi lỗi buyer.
- **Phần người thực hiện quyết định:** Trả một phần chỉ nhận tiền món; có lựa chọn yêu cầu hoàn ship để admin duyệt. Lỗi buyer được xem là đơn hoàn tất, không phải căn cứ trả/hoàn.
- **Đầu ra AI được sử dụng:** Cập nhật RETURN-03/04, plan/TODO/DB draft và diagram tranh chấp. Phân biệt hoàn tất đơn với mở tiền sau 72 giờ; không kết luận lỗi buyer chỉ vì thiếu video và không thu cước giao đi trùng khoản buyer đã trả.
- **Kiểm chứng:** Kiểm tra định dạng/whitespace tài liệu và render lại diagram tranh chấp PNG/SVG; chưa cập nhật Google Docs hoặc code ứng dụng.

### 2026-10-21 — Chốt thời hạn phản hồi và trả hàng

- **Công cụ:** Codex.
- **Prompt chính:** Ghi nhận các deadline mặc định xử lý khiếu nại/trả hàng đã được chấp thuận.
- **Phần người thực hiện quyết định:** Seller phản hồi 24 giờ; buyer gửi trả trong 3 ngày sau chấp thuận; vendor xác nhận trong 48 giờ từ GHN giao trả thành công. Quá hạn seller/vendor chuyển admin, không tự refund do im lặng; admin cấu hình các mốc.
- **Đầu ra AI được sử dụng:** RETURN-05, cập nhật plan/TODO/DB draft và diagram tranh chấp; lưu deadline theo cấu hình đã áp dụng, không hồi tố.
- **Kiểm chứng:** Kiểm tra định dạng/whitespace và render lại diagram PNG/SVG; chưa cập nhật Google Docs hoặc triển khai code. Nhánh buyer quá hạn và giao trả thất bại chưa được coi là đã chốt thêm.

### 2026-10-21 — Đồng bộ phần chữ Báo cáo Google Docs

- **Công cụ:** Codex và Google Docs connector.
- **Prompt chính:** Đồng bộ nhóm checkout/thanh toán/vận chuyển/trả-hoàn đã chốt vào tab Báo cáo, đối chiếu nội dung sẵn có và giữ cấu trúc tài liệu.
- **Đầu ra AI được sử dụng:** Sửa 60 đoạn quy tắc/use case hiện có trong tab t.0: deadline 10 phút, không COD trong MVP, MoMo authorize/capture chung, order độc lập, GHN tài khoản sàn, mở số dư sau 72 giờ, rút thủ công và RETURN-01 đến RETURN-05. Cập nhật tiến độ trong tài liệu local.
- **Phần người thực hiện quyết định:** Các quyết định trong CHECKOUT_DECISIONS.md và yêu cầu đồng bộ theo nhóm đã chốt. Chính sách chưa xác định được giữ ở trạng thái cần hoàn thiện, không tự chọn mức hoa hồng hoặc nguồn tiền khi vendor thiếu số dư.
- **Cách kiểm chứng:** Đọc tab Báo cáo trước ghi; batch có requiredRevisionId và phạm vi t.0, đọc lại xác nhận đủ 60 nội dung mới. Số paragraph/table/image của tab không đổi; các tab khác giữ nguyên sau khi loại URL ảnh tạm thời đổi theo lần đọc. Không thay ảnh diagram hoặc thêm bảng/use case wallet/withdrawal/settings riêng; không kiểm chứng bố cục PDF hoặc API sandbox trong task này.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Một đoạn thay theo text không khớp ở lần đầu; dùng range paragraph hiện tại trong batch có revision guard và đọc lại xác nhận. URL contentUri của một ảnh ở tab khác thay đổi do URL tạm, nội dung/ID ảnh không đổi; không coi là chỉnh sửa tab đó.
- **Minh chứng:** Google Docs document 1iSOPW66vllAYl5PjRUGdEqCqoB3ZvL_9gCXr2o7c9DQ, tab t.0; decisions, plan và TODO local. Mã nguồn ứng dụng chưa thay đổi trong task đồng bộ này.

### 2026-10-21 — Thay ảnh diagram trong Báo cáo Google Docs

- **Công cụ:** Codex, Google Docs connector, PlantUML 1.2026.9, Graphviz và công cụ xuất/đọc PDF.
- **Prompt chính:** Xuất diagram đã cập nhật thành ảnh và thay các hình tương ứng trong tab Báo cáo, kiểm tra nội dung và bố cục sau thay.
- **Đầu ra AI được sử dụng:** Tạo 8 bản bố cục A4 tại `docs/diagrams/report`, xuất PNG/SVG và thay 8 ảnh checkout/payment/order/shipping/dispute; căn ảnh, caption và sửa ngắt trang trong phạm vi các hình đã thay. Cập nhật danh mục, decisions, plan và TODO.
- **Phần người thực hiện quyết định:** Yêu cầu thay ảnh trực tiếp trong báo cáo; quy tắc nghiệp vụ theo CHECKOUT_DECISIONS.md. Chưa ghi nhận người thực hiện tự kiểm tra các ảnh mới.
- **Cách kiểm chứng:** Batch ghi có revision guard; đọc lại xác nhận đủ 8 ID ảnh mới, các ID cũ tương ứng đã được thay. Tab Báo cáo giữ 28 ảnh và 34 bảng, nội dung chữ giữ nguyên khi bỏ khác biệt khoảng trắng do xóa đoạn trống; 7 tab khác không đổi sau khi loại URL ảnh tạm. Xuất PDF và xem đủ 8 hình, kiểm tra caption/ngắt trang; kiểm tra định dạng Markdown và whitespace. Không chạy test ứng dụng hoặc API sandbox vì chỉ cập nhật tài liệu.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Bản xuất đầu còn ngắt trang thủ công làm tách caption và tạo trang trống; đã bỏ ngắt/đoạn trống liên quan, điều chỉnh kích thước ảnh checkout và xuất lại để kiểm tra.
- **Phần chưa hoàn tất:** Ảnh domain/ERD/product/use case chưa thay; 3 diagram finance mới chưa chèn vào báo cáo. Không coi toàn bộ PLAN-01 đã hoàn thành.
- **Minh chứng:** `docs/diagrams/report/README.md`; tab t.0 của Google Docs; ảnh và PDF kiểm tra tại `output/diagrams/docs-image-sync` trong workspace Rewear. Chưa commit/push thay đổi tài liệu này.

### 2026-10-21 — Đơn giản hóa thanh toán và giữ số dư vendor

- **Công cụ:** Codex, Google Docs connector, PlantUML và công cụ kiểm tra PDF.
- **Prompt chính:** Chuyển sang thanh toán thu tiền ngay, quản lý số dư chờ quyết toán tại Rewear và giảm phụ thuộc vào cơ chế hold của cổng.
- **Phần người thực hiện quyết định:** Buyer thanh toán một lần, sàn ghi nhận tiền ngay khi xác minh thanh toán thành công; Rewear giữ khoản phải trả vendor đến khi đủ điều kiện quyết toán. Không yêu cầu authorize/capture thủ công hoặc giữ tiền 72 giờ tại MoMo.
- **Đầu ra AI được sử dụng:** Thay thế PAY-03/04/05, cập nhật plan/TODO/DB draft và diagram chi tiết/bản báo cáo; sửa 8 đoạn trong tab Báo cáo và thay lại 4 ảnh liên quan. Adapter cổng phụ trách tạo thanh toán/xác minh/query/refund; quyết toán, khiếu nại và rút tiền là logic dùng chung. Phân biệt ghi nhận thanh toán với lịch tiền về ngân hàng merchant.
- **Kiểm chứng:** Render diagram thay đổi; đọc lại xác nhận 8 đoạn và 4 ảnh mới, các tab khác không đổi sau khi bỏ URL ảnh tạm; xuất PDF để kiểm tra các hình. Kiểm tra định dạng và whitespace tài liệu. Không thay code ứng dụng, không thử API MoMo; chế độ thanh toán thực tế trên tài khoản Sandbox còn cần xác minh.
- **Điều chỉnh đề xuất trước:** Loại yêu cầu demo hold và các trạng thái authorize/capturing khỏi thiết kế MVP; không xóa log lịch sử của quyết định cũ. Mốc giữ hàng 10 phút và chờ quyết toán 72 giờ giữ nguyên.
- **Minh chứng:** CHECKOUT_DECISIONS.md, IMPLEMENTATION_PLAN.md, TODO.md, database-proposal.md, source diagram và tab Báo cáo; bản xuất kiểm tra tại `output/diagrams/direct-payment` trong workspace Rewear. Chưa commit/push.

### 2026-10-21 — Hoàn thiện domain, ERD và sơ đồ tài chính trong Báo cáo

- **Công cụ:** Codex, Google Docs connector, PlantUML, Graphviz và công cụ kiểm tra PDF.
- **Prompt chính:** Hoàn thiện phần đồng bộ thiết kế còn thiếu: domain, ERD, product state, use case và ba sơ đồ luồng tiền/quyết toán/rút tiền.
- **Phần người thực hiện quyết định:** Đồng ý tiếp tục đồng bộ theo các quyết định đã chốt; chỉ rõ source domain cần xem xét. Mốc SOLD lấy từ Quy tắc 1 đã có trong Báo cáo, không tự coi là quyết định nghiệp vụ mới. Các quyền và chính sách còn mở giữ nhãn dự thảo.
- **Đầu ra AI được sử dụng:** Sửa quan hệ nhiều giỏ cùng lưu sản phẩm, checkout nhiều order, order nhiều item, thanh toán chung và vận đơn giao/trả. Bổ sung ERD phân bổ/refund theo món, sổ số dư và yêu cầu rút; giữ thiết kế bảng mới ở Draft. Cập nhật product state và 6 use case bị ảnh hưởng. Lưu bản báo cáo rút gọn riêng, thay 8 ảnh và thêm 5 ảnh (3 finance, 2 ERD); bổ sung UC-FIN-01..04, sửa số mục trùng và caption chương 3. Cập nhật danh mục/plan/TODO/decisions.
- **Cách kiểm chứng:** Render PNG/SVG source thay đổi; đọc lại xác nhận 13 ảnh mới và không còn marker chèn ảnh. Tab Báo cáo tăng từ 28 lên 33 ảnh, giữ 34 bảng; 7 tab khác không đổi sau loại URL ảnh tạm. Xuất PDF, xem 13 hình và sửa heading bị tách khỏi ảnh/caption; kiểm tra định dạng Markdown, liên kết local và whitespace. Không thay mã ứng dụng, không chạy migration/test API đối tác.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Source sinh ban đầu có newline nhãn PlantUML và alias entity chưa đặt dấu ngoặc kép, đã sửa và render lại. Diagram chi tiết rộng nên lưu riêng bản báo cáo rút gọn có ánh xạ; không tuyên bố hai bản chứa cùng mọi chi tiết. Danh mục cũ còn ghi toàn bộ ảnh chưa chèn và SOLD chưa có quy tắc; đã đối chiếu và sửa trạng thái.
- **Giới hạn:** PLAN-01 vẫn mở: hoa hồng, ngưỡng/phí rút, quyền tiền shop/staff, thiếu số dư, deadline bàn giao và thử nghiệm đối tác chưa được chốt hoặc xác minh đầy đủ. Các mô tả UC-FIN chưa thay thế acceptance criteria cuối. Không tuyên bố code/entity hiện tại đã khớp mô hình đích.
- **Minh chứng:** `docs/diagrams/README.md`, `docs/diagrams/report/README.md`, `docs/diagrams/data-model/README.md`, DB draft và tab t.0 của Google Docs; bản xuất tại `output/diagrams/remaining-sync` trong workspace Rewear. Chưa commit/push.

### 2026-10-21 — Cập nhật sequence đăng tin và ghi chú GHN

- **Công cụ:** Codex, Google Docs connector, PlantUML và công cụ kiểm tra PDF.
- **Prompt chính:** Sửa các tài liệu còn cũ sau đợt đồng bộ thiết kế: sequence đăng sản phẩm và ghi chú thử nghiệm GHN.
- **Phần người thực hiện quyết định:** Đồng ý cập nhật hai nhóm tài liệu theo quy tắc đã chốt; không bổ sung tính năng ứng dụng trong đợt sửa tài liệu này.
- **Đầu ra AI được sử dụng:** Sequence mô tả tạo DRAFT, xin presigned PUT, upload trực tiếp lên storage, confirm object rồi workflow gửi/duyệt revision. Phân biệt upload hiện có với submit/review và khóa HELD chưa triển khai đầy đủ. Thay ảnh tại mục 3.7.2 Báo cáo. GHN notes giữ nguyên payload COD làm bằng chứng test, tách rõ MVP online/COD bằng 0/sàn trả cước, đổi cấu trúc đề xuất sang schema, bỏ thông tin đăng nhập và thêm checklist kho vendor/quote/hủy/trả/bảo vệ webhook. Ghi nhận kết quả test bằng công cụ trong plan/TODO, không coi là E2E backend.
- **Kiểm chứng:** Đọc product/media service hiện tại, render sequence và xem ảnh; đọc lại ID ảnh mới, các tab khác không đổi khi loại URL ảnh tạm; xuất PDF và xem trang chứa sequence mới. Kiểm tra Markdown/whitespace và xác nhận file GHN không còn thông tin đăng nhập hoặc cấu trúc dto. Không chạy test ứng dụng, không thử API GHN/MoMo và không chỉnh mã backend.
- **Điều chỉnh khi kiểm tra:** Sửa escape newline và bố cục legend để ảnh đọc được trong trang báo cáo. Không đổi dữ liệu test COD thành cấu hình MVP rồi gắn nhãn PASS.
- **Minh chứng:** `docs/ghn_integrate.md`, source sequence chi tiết/bản báo cáo, plan/TODO và Google Docs tab t.0; PDF/ảnh kiểm tra tại `output/diagrams/docs-cleanup` trong workspace Rewear. Chưa commit/push.

### 2026-10-21 — Gộp source diagram theo loại

- **Công cụ:** Codex.
- **Prompt chính:** Tổ chức lại thư mục diagram theo loại, bỏ việc duy trì riêng bản báo cáo trùng source.
- **Phần người thực hiện quyết định:** Đồng ý bỏ cách chia `report/` và dùng một source cho mỗi diagram.
- **Đầu ra AI được sử dụng:** Bỏ 19 bản rút gọn trùng trong `report/`, giữ các source chi tiết tương ứng. Chuyển quyết toán sang `state-machine/`, rút tiền sang `activity/`, luồng tiền sang `data-flow/`; bỏ thư mục `finance/` rỗng. Gom ánh xạ vị trí báo cáo vào `docs/diagrams/README.md`, sửa liên kết hiện hành trong plan/TODO/decisions. Giữ log lịch sử nguyên nội dung cũ.
- **Kiểm chứng:** Xác nhận từng bản trùng có source chi tiết trước khi bỏ; kiểm tra liên kết Markdown local, thư mục và whitespace. Không thay nội dung source chi tiết, ảnh đã chèn trên Google Docs hoặc mã ứng dụng; không cần chạy test ứng dụng/render lại cho việc đổi đường dẫn.
- **Giới hạn:** Ảnh hiện có trên Docs vẫn là bản xuất trước đợt gộp thư mục; lần cập nhật ảnh tiếp theo dùng source duy nhất và tối ưu bố cục tại source đó.
- **Minh chứng:** `docs/diagrams/README.md` và các thư mục theo loại; chưa commit/push.

### 2026-10-21 — Khôi phục source ảnh báo cáo sau khi xóa nhầm

- **Công cụ:** Codex, PlantUML metadata và so sánh ảnh render.
- **Prompt chính:** Tìm nguồn khôi phục các file trong report đã bị xóa khi yêu cầu thực tế chỉ là chuyển thư mục.
- **Sai sót:** AI tự coi 19 bản rút gọn là trùng và xóa bằng unlink; file không đi vào Trash. Hành động xóa vượt yêu cầu chuyển thư mục của người thực hiện.
- **Khắc phục:** Trích nguyên source @startuml..@enduml nhúng trong 19 PNG còn lưu; đặt file theo loại diagram với hậu tố .report.puml để tránh ghi đè bản chi tiết. Khôi phục 4 sequence vào sequences, cùng các activity/state/usecase/domain/data-flow còn lại. Sửa ánh xạ README tới đúng source đã dùng xuất ảnh Docs. Không dựng lại nội dung bằng phỏng đoán.
- **Kiểm chứng:** Render lại đủ 19 source đã khôi phục; cả 19 ảnh khớp ảnh gốc từng pixel. Xác nhận đủ 19 file .report.puml, liên kết local hợp lệ và kiểm tra whitespace. Giữ nguyên bản chi tiết và ảnh trên Google Docs.
- **Minh chứng:** docs/diagrams/README.md; output/diagrams/recovery/manifest.json và verification.json trong workspace Rewear. Source được khôi phục từ PNG metadata, không phải Trash hay Git. Chưa commit/push.

### 2026-10-21 — Dùng source đã xuất ảnh Docs làm bản chính

- **Prompt chính:** Mỗi hình Docs và source phải tương ứng 1:1; không giữ hậu tố .report hoặc bản cũ đã bị thay thế.
- **Phần người thực hiện quyết định:** Giữ đúng source của ảnh đang có trong Docs và bỏ các bản cũ không còn dùng cho cùng hình.
- **Đầu ra AI được sử dụng:** Đưa 19 source đã khôi phục về tên chuẩn tại thư mục theo loại, thay các bản chi tiết cũ tương ứng. Bổ sung danh mục đủ 27 source hiện giữ trong repository; không còn thư mục report hoặc file .report.puml.
- **Kiểm chứng:** SHA-256 xác nhận cả 19 source giữ nguyên byte so với bản khôi phục từ PNG, chỉ đổi đường dẫn/tên. Các bản khôi phục đã được render đối chiếu khớp 19/19 ảnh gốc ở bước trước. Xác nhận mọi source .puml đều có trong ánh xạ README; kiểm tra liên kết local và whitespace. Không thay ảnh Google Docs, không thay code ứng dụng.
- **Minh chứng:** docs/diagrams/README.md và source theo loại; chưa commit/push.

### 2026-10-21 — Điều chỉnh phạm vi tích hợp và giảm nội dung giao diện

- **Công cụ:** Codex, Google Docs connector và Figma MCP bridge.
- **Prompt chính:** Rà soát phạm vi nhà cung cấp thanh toán/vận chuyển và đơn giản hóa giao diện theo nghiệp vụ đã thống nhất.
- **Phần người thực hiện quyết định:** Không giới hạn hệ thống vào GHN/MoMo; tracking lượt xem chưa thuộc scope; giảm chữ, kiểu chữ và màu trang trí trong từng khu vực.
- **Đầu ra AI:** Cập nhật quyết định PAY-04/SHIPPING-02, plan, TODO, DB draft và hướng dẫn phạm vi/UI; sửa 19 đoạn trong tab Báo cáo. Giữ nguyên bằng chứng thử nghiệm GHN. Trên Figma bỏ Traffic, trạng thái nhận đơn/kết nối API trên header seller, rút gọn footer và nhãn, áp dụng hệ chữ DM Sans với Regular/SemiBold và giảm nền trang trí.
- **Kiểm chứng:** Đọc lại đủ 19/19 đoạn thay đổi trên Google Docs; kiểm tra ảnh mẫu quản lý sản phẩm, checkout, chat, ví và quản trị; kiểm tra định dạng tài liệu và whitespace. Không thay mã ứng dụng hoặc chạy test API.
- **Giới hạn:** Chưa cập nhật ảnh/source diagram để đổi nhãn provider; giữ ánh xạ 1:1 hiện tại và ghi TODO riêng. Chưa nghiệm thu toàn bộ prototype hoặc xác nhận các provider mới đã được tích hợp. Các phần người thực hiện tự kiểm tra/chỉnh sửa thêm chưa được xác nhận.

### 2026-10-21 — Đồng bộ nhãn nhà cung cấp trong diagram và ảnh Báo cáo

- **Công cụ:** Codex, PlantUML/Graphviz, Google Docs connector và Poppler.
- **Prompt chính:** Chuẩn hóa diagram nghiệp vụ bằng tên chung cho cổng thanh toán và đơn vị vận chuyển; cập nhật đồng thời source và ảnh báo cáo.
- **Phần người thực hiện quyết định:** Đổi các nhãn GHN/MoMo trên diagram thành tên chung; ưu tiên hoàn tất đồng bộ ảnh trước khi tiếp tục thiết kế UI/UX.
- **Đầu ra AI:** Sửa 12 source PlantUML, render PNG/SVG và thay đúng 12 ảnh ở các use case, activity, state, sequence và luồng tiền trong tab Báo cáo. Giữ đường dẫn source, caption và các quy tắc nghiệp vụ. Cập nhật danh mục/plan/TODO/phạm vi tích hợp.
- **Kiểm chứng:** Render 12/12 source thành công; không còn GHN/MoMo trong source .puml. Đọc lại Docs xác nhận vẫn 33 inline image, đủ 12 ảnh cũ được thay, chữ không đổi và các tab khác giữ nguyên sau loại URI ảnh tạm. Xuất PDF và xem 12 trang có ảnh cập nhật: tiêu đề/caption đi cùng ảnh, không bị cắt. Kiểm tra định dạng và whitespace.
- **Giới hạn:** Không thay mã ứng dụng hoặc bằng chứng thử nghiệm GHN; thay nhãn diagram không xác nhận nhiều provider đã tích hợp. Chưa commit/push.
- **Minh chứng:** docs/diagrams/README.md; output/diagrams/provider-neutral/manifest.json và docs-verification.json trong workspace Rewear.

### 2026-10-22 — Tổ chức tài liệu nguồn và liên kết giao diện

- **Công cụ:** Codex, Google Docs connector và Figma MCP bridge.
- **Prompt chính:** Tạo điểm vào ngắn gọn cho tài liệu repository, tổng hợp nhóm tính năng và liên kết Figma; chuyển sáu tài liệu quyết định, đề xuất, kế hoạch và ghi chú vào archive, giữ nội dung để tra cứu.
- **Phần người thực hiện quyết định:** Đặt liên kết Figma trong Markdown của repository; chương 4 của báo cáo đảm nhiệm trình bày giao diện.
- **Đầu ra AI:** Tạo docs/README.md, liên kết từ README dự án; chuyển sáu file vào docs/archive và sửa đường dẫn tương đối trong tài liệu liên quan. Giữ backlog và phân biệt phạm vi thiết kế với tính năng đã triển khai. Gỡ phần liên kết thêm nhầm vào báo cáo và ẩn các nút liên kết ngược vừa thêm trong Figma.
- **Kiểm chứng:** Đối chiếu sáu file lưu trữ với nội dung Git trước khi chuyển: chỉ đổi đường dẫn diagram tương đối; 84 đường dẫn Markdown nội bộ hợp lệ. Prettier kiểm tra README dự án và trang tổng quan đạt; git diff --check đạt. Đọc lại báo cáo xác nhận văn bản gốc được khôi phục, giữ 34 bảng và 33 ảnh, các thuộc tính liên kết/kiểu đoạn đã chỉnh được phục hồi.
- **Giới hạn:** Thay đổi chỉ gồm tài liệu; không xác nhận hoàn thiện các luồng nghiệp vụ hoặc tích hợp bên ngoài. Không ghi nhận người thực hiện tự kiểm tra toàn bộ diff.
- **Kiểm tra trước amend:** pnpm check đạt trên Node 24.19.0 (Oxlint, Prettier, typecheck và build); không chạy lại test ứng dụng vì chỉ thay đổi tài liệu.
- **Minh chứng:** docs/README.md, docs/archive, README.md, các README diagram và PR #16.

### 2026-10-27 — Rà soát và chuẩn bị PR contract đăng nhập cho Orval

- **Công cụ:** Codex, Git và GitHub CLI.
- **Prompt chính:** Kiểm tra lịch sử PR backend và tạo PR cho phần auth cleanup đang có trong working tree.
- **Phần người thực hiện quyết định:** Yêu cầu đưa diff auth hiện có lên PR riêng trước khi tiếp tục các hạng mục backend trong kế hoạch; frontend đã chuyển sang các endpoint credentials/OAuth riêng.
- **Đầu ra AI được sử dụng:** Rà soát diff tách `POST /auth/login` với `{ email, password }` và `POST /auth/oauth` với `{ provider, token }`; credentials gọi strategy trực tiếp, OAuth chọn strategy qua factory riêng, bỏ login guard và factory chung cũ. Đối chiếu schema/OpenAPI, trim tên trước validation, giới hạn email 255 ký tự, README và các test liên quan; chuẩn bị commit và mô tả PR. Không thay đổi payment, checkout, database schema hoặc chạy migration.
- **Kiểm chứng:** Trên Node 24.19.0, `pnpm check` pass (Oxlint, Prettier, TypeScript và Nest build); `pnpm test --runInBand` pass 12 suites/99 tests; `pnpm test:e2e --runInBand` pass 1 suite/29 tests. Prettier kiểm tra README/AI Usage Log và `git diff --check` đều pass.
- **Giới hạn:** HTTP contract test dùng controller thật nhưng mock strategy/service, không chứng minh đăng nhập với PostgreSQL hoặc xác minh Google token thật. Chưa kiểm chứng SMTP và E2E frontend/backend; không xác nhận người thực hiện đã tự review toàn bộ diff.
- **Minh chứng:** Branch `refactor/auth-orval-cleanup`; mục này được liên kết trong phần AI assistance của PR tương ứng.

### 2026-10-27 — Marketplace seed và factory dùng cho dev/E2E

- **Người thực hiện:** Hải Dương
- **Công cụ:** Codex
- **Prompt chính:** Tạo seed/factory cho dữ liệu để frontend gọi API thật thay cho mock; người thực hiện xác nhận giữ phần seed trong worktree product sau khi agent product hoàn tất.
- **Đầu ra AI được sử dụng:** `src/modules/database/seeds/` với factory thuần có override và UUID ổn định theo namespace; seed transaction cho 7 tài khoản, 6 danh mục, 3 shop, 36 sản phẩm, 108 ảnh, revision kiểm duyệt và liên kết giữ bằng chứng. Thêm `pnpm seed`, `pnpm test:seed`, cấu hình mẫu và `docs/SEEDING.md`. Chạy lại chỉ thêm bản ghi còn thiếu, không ghi đè chỉnh sửa hoặc truncate bảng. Không thêm dependency, gọi R2 hoặc gửi email.
- **Kiểm chứng:** Node 24.19.0: lint, format, typecheck và Nest build pass; 104 unit test pass; 4 test seed với PostgreSQL thật pass, kiểm tra public ProductService/response schema, duyệt pending, hash mật khẩu, chạy lặp đồng thời, giữ dữ liệu khác và rollback toàn bộ khi xung đột ownership. CLI seed đã chạy hai lần trên DB local riêng `rewear_seed_test`; kiểm đếm vẫn là 7 user, 36 product, 108 media, 35 revision. `git diff --check` pass.
- **Giới hạn:** Ảnh fixture dùng sáu URL Unsplash đã kiểm tra HTTP/MIME; ba slot góc ảnh dùng lại ảnh danh mục, không chứng minh tình trạng hàng thật. Chưa chạy luồng upload/delete R2 hoặc E2E trình duyệt với dataset này. Chưa seed DB dev đang dùng của ứng dụng, commit hoặc tạo PR.
- **Điều chỉnh trong quá trình làm:** Phần seed ban đầu được tạo trong worktree `rewear-be-product`, gây lẫn diff với agent product; không sửa product/media/category/storage của agent đó. Người thực hiện xác nhận không cần tách worktree sau khi agent product đã hoàn tất. Nhánh `feat/database-seeds` ở BE gốc chưa có code riêng. Do node_modules là symlink sang checkout gốc, kiểm tra dùng Node 24 và tắt bước tự kiểm tra/cài lại dependency của pnpm bằng biến môi trường trong phiên chạy; không thay cấu hình repo.
- **Minh chứng:** Worktree `rewear-be-product`, branch `feat/product-completion`; `docs/SEEDING.md` và các test seed mới. Các thay đổi vẫn chưa commit.

### 2026-10-27 — Hoàn thiện vòng đời product và chuẩn bị PR product/seed

- **Công cụ:** Codex, Git/GitHub CLI, Node 24, Jest, PostgreSQL 16 và Orval.
- **Prompt chính:** Hoàn thiện module product, tránh ghi đè công việc agent khác; sau đó đẩy một PR BE gồm product và seed, tách commit theo phần việc.
- **Phần người thực hiện quyết định:** Chọn tối thiểu ba ảnh khi gửi duyệt, khai báo góc chụp và gắn ảnh khuyết điểm; sửa nội dung/ảnh đưa tin về nháp để duyệt lại, đổi riêng giá giữ approval. Đồng ý đưa cả product và seed lên PR; chưa xác nhận tự review toàn bộ mã.
- **Đầu ra AI được sử dụng:** Theo định hướng đó, bổ sung draft thiếu thông tin, ảnh nháp theo quyền, workflow submit/approve/reject/suspend có revision và lịch sử, số đo bắt buộc theo danh mục, khóa HELD/SOLD và transaction cho sửa/duyệt/ảnh. Thêm coverUrl/mediaCount và bộ lọc, giữ bằng chứng ảnh, ký conditional PUT và retirement marker cho media. Viết kiểm thử PostgreSQL/HTTP, tài liệu contract; chuẩn bị hai commit và PR theo template. Phần seed do phiên Codex khác hỗ trợ được ghi riêng ở mục Marketplace seed.
- **Kiểm chứng:** Kiểm tra lại diff product và seed trên Node 24.19.0; Oxlint, Prettier, typecheck và Nest build pass; 14 unit suites/104 tests và 3 HTTP/PostgreSQL suites/51 tests pass, với cả PRODUCT_TEST_DATABASE_URL và SEED_TEST_DATABASE_URL trỏ tới hai database test local riêng. Trước khi gộp seed, product đã pass 100 unit test, 47 HTTP/PostgreSQL test, lint/format/typecheck/build; Orval sinh Axios, React Query v5, Zod và TypeScript check client tại thư mục tạm đạt. Các bộ HTTP dùng controller/role check thật, thay JWT bằng test identity guard; network storage được mock.
- **Giới hạn:** Chưa kiểm chứng R2 PUT/delete/CORS thực tế, luồng trình duyệt FE–BE, Google/SMTP hoặc triển khai. Ảnh fixture không phải bằng chứng tình trạng hàng; chưa seed database dev ứng dụng. Giữ synchronize theo chính sách dev hiện tại, không chạy migration/reset dev DB. Cần regenerate Orval cho FE và cấu hình CORS cho header If-None-Match. PR nối tiếp auth PR #17; không coi auth đã merge.
- **Minh chứng:** docs/PRODUCT_LIFECYCLE.md, docs/SEEDING.md, test/product-lifecycle.e2e-spec.ts, test/marketplace-seed.e2e-spec.ts và kết quả kiểm tra trong PR.

### 2026-10-28 — Cart backend và bàn giao contract cho Home

- **Công cụ:** Codex, Node 24, PostgreSQL 16, Jest và Orval.
- **Prompt chính:** Phân công cart BE cho phiên hiện tại, Home FE cho task FE-agent; hoàn thiện module cart và kiểm thử, sau đó tạo hai PR riêng theo yêu cầu người thực hiện.
- **Phần người thực hiện quyết định:** Triển khai cart theo CART-01/BUYER-01 và phạm vi PLAN-05 đã chốt; hai task trao đổi trực tiếp, tách worktree và database test để tránh ghi đè. Chưa xác nhận tác giả tự review toàn bộ diff.
- **Đầu ra AI được sử dụng:** Bổ sung CartModule, carts/cart_items với unique user/cart-product, JWT-scoped GET/PUT/DELETE, nhóm giỏ theo nguồn bán, current price/subtotal và availability. Không quantity hoặc giữ hàng; chặn món của cá nhân/shop owner, bảo vệ bản chưa duyệt khi listing đổi trạng thái, giữ món lỗi để xóa và kiểm tra lại khi checkout. Kiểm thử concurrency/ownership với module Nest và PostgreSQL thật; bổ sung CI/test DB, tài liệu API và OpenAPI cho FE-agent. Không chỉnh source frontend hay worktree product/seed.
- **Kiểm chứng:** Node 24.19.0; lint/format/typecheck/build đạt, 104 unit test và 75 HTTP/PostgreSQL test đạt, bao gồm 24 ca cart. Cart suite chạy trên database riêng rewear_cart_test ở cổng 55439; regression product/seed dùng hai database riêng cùng cluster. Các bài test dùng test identity guard thay JWT, còn controller/module/TypeORM/validation/serialization thực thi thật. Orval sinh Axios functions, React Query v5 và Zod từ cart OpenAPI; TypeScript check client sinh trong thư mục tạm đạt.
- **Giới hạn:** Chưa có checkout/reservation/payment, chưa kiểm chứng trình duyệt FE–BE hoặc JWT end-to-end. Chưa chạy migration/reset hay seed database dev. PR cart nối tiếp product/seed #18; Home FE có PR riêng. Staff policy giữ phạm vi hiện tại; không tự mở rộng quy tắc mua của staff.
- **Minh chứng:** Worktree rewear-be-cart, branch feat/cart từ 422401a; docs/CART.md, test/cart.e2e-spec.ts; OpenAPI tạm /tmp/rewear-cart-openapi.json. Kiểm tra trước PR chạy lại format/lint/typecheck/build, 104 unit test và 75 HTTP/PostgreSQL test trên ba database test riêng.

### 2026-10-28 — Làm rõ nguồn đặc tả cho session tiếp theo

- **Công cụ:** Codex.
- **Yêu cầu:** Lưu link Báo cáo Google Docs trong docs để session khác không cần người dùng gửi lại URL.
- **Phần AI hỗ trợ:** Đưa liên kết đã có trong docs/README.md thành mục Nguồn đặc tả riêng, ghi rõ tab t.0 và cách đối chiếu quyết định/code. Không sửa nội dung Google Docs hoặc nghiệp vụ ứng dụng.
- **Kiểm chứng:** Kiểm tra nguyên URL theo yêu cầu, Prettier và git diff --check; không chạy lại test ứng dụng vì chỉ thay đổi Markdown.

### 2026-10-29 — Checkout reservation foundation

- **Yêu cầu:** Triển khai BE/FE checkout, viết test và kiểm tra trên Chrome, tạo PR rồi tự review.
- **Đầu ra:** Checkout JWT-scoped; kiểm tra món trong giỏ và địa chỉ thuộc buyer; snapshot giá/địa chỉ; nhóm đơn tạm theo nguồn bán; deadline chung 600 giây; idempotency theo buyer/request; hủy và thu hồi giữ hàng hết hạn; client API cho FE.
- **Kiểm chứng:** 104 unit tests, 85 HTTP/PostgreSQL tests (10 checkout); typecheck, Oxlint và Nest build đạt. Các test DB dùng schema riêng trên PostgreSQL local; test HTTP thay JWT bằng fixture guard. Chrome FE–BE dùng JWT thật qua tài khoản seed trên database disposable.
- **Giới hạn:** Chưa có quote vận chuyển, thu tiền, đơn đã thanh toán hay fulfillment. Bảng checkout_orders lưu đơn tạm. Chưa có admin settings; 600 giây được snapshot ở checkout. Lifecycle dùng advisory lock chung và sweep chưa phân trang; xem CHECKOUT.md.

### 2026-10-30 — Thông số đóng gói theo sản phẩm

- **Yêu cầu và quyết định của người thực hiện:** Tiếp tục BE/FE, test và PR/review; cho seller chọn khoảng khối lượng/kích thước hoặc tự nhập. Chuyển kiểm tra giao diện sang agent-browser MCP. Chưa xác nhận người thực hiện tự đọc toàn bộ diff.
- **Công cụ và đầu ra AI:** Codex hỗ trợ contract RANGE/CUSTOM, tùy chọn công khai, API cập nhật theo quyền chủ tin, kiểm tra giới hạn, revision/duyệt lại và snapshot package trong ProductRevision/checkout. Orval sinh client cho FE; tài liệu SHIPPING_PACKAGE.md ghi giới hạn triển khai.
- **Kiểm chứng:** Node 24; 107 unit tests và 89 HTTP/PostgreSQL tests qua trên các database test local riêng. TypeScript, Oxlint và Nest build qua. Browser FE–BE dùng JWT thật trên database seed disposable; agent-browser MCP kiểm tra khoảng/custom, lưu/tải lại, gửi duyệt, tin đã bán và kích thước màn hình. Cypress kiểm tra lại luồng lưu/validation/persistence/review và 390px.
- **Giới hạn:** Chưa có live quote, địa chỉ lấy hàng hoặc gộp kiện nhiều món. Shipping fee vẫn null, payment tắt. Không áp dụng migration hoặc thay dữ liệu dùng chung; cột JSONB nullable theo synchronize của môi trường phát triển. CI không được thêm database service.

### 2026-10-30 — Địa chỉ lấy hàng riêng theo nguồn bán

- **Yêu cầu:** Tiếp tục BE/FE, test và PR/review cho địa chỉ lấy hàng; dùng agent-browser MCP headless. Chưa xác nhận người thực hiện tự đọc toàn bộ diff.
- **AI hỗ trợ:** PickupLocation cho cá nhân/shop, JWT và quyền owner, địa giới chuẩn do server xác định, unique/XOR constraints và khóa nguồn bán khi lưu đồng thời; FE/client sinh qua Orval, test và tài liệu.
- **Kiểm chứng:** 107 unit tests và 97 HTTP/PostgreSQL tests trên 6 suites qua; riêng pickup 8 ca. Regression chạy tuần tự với --testTimeout=30000 sau timeout do tải máy; không sửa service để bỏ kiểm tra. Typecheck, Oxlint và Nest build qua. Browser dùng real JWT/API/PostgreSQL seed riêng; Cypress 2 ca qua, agent-browser kiểm tra lưu/reload và screenshot desktop/mobile.
- **Giới hạn:** Chỉ lưu cấu hình, chưa carrier registration/availability/quote/shipment snapshot. Dữ liệu riêng không thêm vào public shop hoặc checkout. Không mở quyền staff, không áp migration hay thay CI DB service.

### 2026-10-31 — Sandbox shipping quote

- **Yêu cầu/quyết định:** Hoàn tất BE/FE, test, tự review và tạo PR. Một seller/shop trong checkout là một kiện và một phí; dùng agent-browser MCP headless. Người thực hiện chưa xác nhận đã đọc toàn bộ diff.
- **AI hỗ trợ:** Gộp package, GHN staging preview adapter, versioned quote, prepare/publish transaction ngắn, latest-generation guard, TTL, invalidation và strict buyer endpoint; FE client sinh qua Orval, UI/test và contract SHIPPING_QUOTE.md.
- **Kiểm chứng:** TypeScript/Oxlint/Nest build/format qua; 115 unit tests và 108 HTTP/PostgreSQL tests trên 6 suites qua. DB tests dùng local DB riêng và thay upstream adapter. Cypress gọi JWT/API/PostgreSQL thật + GHN sandbox kiểm tra hai món thành một kiện 800g/30×20×25cm, phí 20.900đ, tổng chính xác, reload, 390px, hết hạn và hủy. Agent-browser MCP kiểm tra bản FE cuối trên desktop/mobile 1280/390: quote sau reload, đồng hồ không vượt TTL, hủy ẩn tổng và không tràn ngang. FE có thêm regression đồng hồ RED/GREEN, tổng 5 unit tests và production build qua.
- **Giới hạn:** Chỉ sandbox preview, không tạo shipment, không thu tiền. Pickup/provider inputs không trả về buyer. Adapter không thay thế carrier registration lúc fulfillment; không có production migration. Không thêm DB service vào CI. Fixtures của vòng QA này ở local DB riêng; không sửa DB dev đã seed.

### 2026-11-03 — Tạo bộ khung hồ sơ nộp và session handoff

- **Công cụ:** Codex.
- **Prompt chính:** Tạo folder/file rỗng theo danh mục nộp; lưu quyết định đã chốt trong phiên brainstorm; tạo README handoff để member tiếp tục đọc và hoàn thiện hồ sơ.
- **Phần người thực hiện quyết định:** Chỉ định vị trí `docs/submission_docs/`, yêu cầu file decision, xác nhận từng quy tắc khảo sát/checkout/refund/wallet/coin trong hội thoại và xác nhận cách dùng một địa chỉ chung cho checkout.
- **Đầu ra AI:** Tạo các file và thư mục khung nộp, ghi DECISIONS.md theo câu trả lời, tổng hợp session và hướng dẫn tiếp tục vào README.md. Các hồ sơ rỗng chưa được điền nội dung hoặc xem là hoàn tất.
- **Kiểm chứng:** Đối chiếu danh sách file với cấu trúc thư mục; đọc lại DECISIONS.md và README.md; kiểm tra `git diff --check`. Không chạy test ứng dụng vì thay đổi chỉ là tài liệu.
- **Giới hạn:** Chưa hoàn thiện câu hỏi khảo sát, phân công thành viên, SRS/SDD, KPI, hồ sơ test/UAT, CI/CD hoặc báo cáo. Chưa xác nhận GVHD. PR này chỉ ghi nhận decision và handoff; không thay đổi code sản phẩm.

### 2026-11-03 — Làm rõ độ tin cậy của tài liệu tham khảo trong handoff

- **Công cụ:** Codex.
- **Prompt chính:** Ghi trong README handoff rằng tài liệu Drive và `docs/archive/` có thể outdate, chưa được developer đọc/review; nếu trùng logic vẫn phải hỏi developer.
- **Đầu ra AI:** Thêm lưu ý về cách dùng tài liệu cũ như nguồn tham khảo và yêu cầu xác nhận lại các quy tắc trùng lặp.
- **Kiểm chứng:** Đọc lại đoạn vừa thêm và chạy `git diff --check`; không chạy test ứng dụng vì chỉ sửa Markdown.

### 2026-11-05 — Lưu quyết định nghiệp vụ từ hội thoại tiếp nối handoff

- **Công cụ:** Codex; skill brainstorming hỗ trợ cách hỏi, verification-before-completion hỗ trợ kiểm tra tài liệu trước khi bàn giao.
- **Yêu cầu:** Người dùng yêu cầu đọc lại README và lưu các câu trả lời đã chốt sau PR #24; trước đó quyết định mới chỉ nằm trong hội thoại.
- **Phần người dùng quyết định:** Chọn từng phương án về đăng ký/định danh seller, cập nhật giấy tờ và giả mạo, chờ quyết toán, tranh chấp/SLA/xét lại/bằng chứng, giữ hàng hoàn một phần, hoa hồng, phí thanh toán, nguồn/thưởng/hạn/giữ xu và tra soát thanh toán trước deadline. Người dùng bổ sung yêu cầu SLA để tiền seller không bị giữ quá lâu.
- **AI hỗ trợ:** Tổng hợp các lựa chọn vào `docs/submission_docs/DECISIONS.md`, giữ ID đã dùng, thêm ID cho câu tra soát cuối, chỉ rõ quy tắc thay thế/làm rõ; đồng bộ README và liệt kê câu còn treo/điểm tiếp tục.
- **Kiểm chứng:** Đọc lại README, decision log và đối chiếu các lựa chọn trong hội thoại; kiểm tra ID, lịch sử thay thế và `git diff --check`. Không chạy test ứng dụng vì chỉ thay đổi Markdown.
- **Giới hạn:** Đây là quyết định nghiệp vụ, không triển khai code/DB/API hoặc xác nhận nghiệm thu. Câu 29 về order cũ khi kết luận seller giả mạo chưa được trả lời; độ uy tín và chống spam checkout/blacklist chưa chốt. Không điền các hồ sơ rỗng thành nội dung hoàn tất. Chưa có xác nhận người dùng tự review toàn bộ diff.

### 2026-11-06 — Bổ sung quyết định COD, ví và chuẩn bị PR tài liệu

- **Công cụ:** Codex và GitHub plugin.
- **Yêu cầu:** Lưu quyết định theo nhóm 5 câu, không đổi chủ đề theo mốc lưu; đưa tài liệu lên một PR theo mẫu cũ, gắn reviewer/assignee/label theo prefix, không merge và tiếp tục cập nhật cùng PR.
- **Phần người dùng quyết định:** Chọn MoMo Sandbox, bổ sung COD qua GHN Sandbox; chốt xác nhận/bàn giao/hủy, phí và quyền phản đối, thu/đối soát COD, bồi thường, giữ/nhả/phục hồi xu, giới hạn và hạn chế lạm dụng COD; chốt ứng refund, SLA ví và sửa khoản cộng thừa. Những câu chưa được trả lời giữ trạng thái còn mở.
- **AI hỗ trợ:** Ghi từng lựa chọn vào DECISIONS, đồng bộ README, phân biệt quyết định với bằng chứng triển khai/API, rút gọn danh sách việc còn mở và chuẩn bị commit/PR bằng GitHub plugin.
- **Kiểm chứng:** Đối chiếu diff và các nhóm quyết định đã lưu, kiểm tra trùng ID/tham chiếu nội bộ và liên kết Markdown local; `git diff --check`. Không chạy test ứng dụng vì chỉ sửa ba file Markdown.
- **Giới hạn:** Chưa triển khai hoặc kiểm thử luồng mới, chưa gọi thanh toán MoMo/refund/GHN COD backend để nghiệm thu. Tần suất query còn phải kiểm chứng theo provider. Câu trả lời cho việc chủ động trả tiền ví cộng thừa qua MoMo chưa có; câu 29 và các nhóm uy tín/checkout online còn mở. Chưa có xác nhận người dùng tự review toàn bộ diff; PR không được merge trong phạm vi yêu cầu.

### 2026-11-08 — Ghi nhận các quyết định luồng ứng dụng tổng quát và kế hoạch nộp đồ án

- **Công cụ:** Antigravity (Gemini 3.8 Flash).
- **Yêu cầu:** Người dùng yêu cầu rà soát và chốt toàn bộ các luồng ứng dụng tổng quát còn lại của app (phân hệ buyer, shop, RBAC, tương tác, kiểm duyệt, thông báo, khuyến mãi, trạng thái đơn hàng, tính năng AI và rút tiền); bổ sung link rubric và cổng nộp; đưa kế hoạch nộp vào `docs/submission_docs/PLAN.MD` và tạo PR tài liệu theo quy chuẩn.
- **Phần người dùng quyết định:** Chốt luồng khách vãng lai/đăng nhập (`GUEST-SESSION-01`); mô hình Shop thống nhất cho mọi seller, 1 Owner duy nhất per shop, phân quyền RBAC Owner/Manager/Staff (`SHOP-MODEL`, `SHOP-OWNER`, `SHOP-RBAC`, `SHOP-INVITE`, `SHOP-MEMBER`, `SHOP-BANK`); chat 1-1 Buyer-Shop đính kèm thẻ món/đơn; đánh giá cấp Shop 1–5 sao; ẩn tin chờ duyệt lại khi sửa; thông báo in-app + email (`NOTIF-SESSION-01`); Wishlist và Follow Shop (`WISHLIST-FOLLOW-SESSION-01`); danh mục phẳng 1 cấp (`CATEGORY-SESSION-01`); bộ lọc mở rộng (`FILTER-SESSION-01`); báo cáo vi phạm (`REPORT-SESSION-01`); sổ đa địa chỉ 3 cấp hành chính (`ADDRESS-SESSION-01`); không làm shop voucher mà dùng xu sàn (`PROMO-SESSION-01`); dashboard charts trực quan (`DASHBOARD-SESSION-01`); giữ nguyên 9 trạng thái đơn hàng theo sơ đồ state machine (`ORDER-STATE-SESSION-01`); Gemini AI gợi ý mô tả từ form text không xử lý ảnh (`AI-FEATURE-SESSION-01`); rút tiền shop duyệt thủ công ngoài sàn (`PAYOUT-SESSION-01`).
- **AI hỗ trợ:** Ghi nhận và chuẩn hóa các mã quyết định vào `DECISIONS.md`; cập nhật `README.md`; đồng bộ link Cổng kiểm tra đồ án và Rubric; tạo `docs/submission_docs/PLAN.MD` chi tiết theo các mốc hạn cổng nộp; chuẩn bị commit và PR theo quy chuẩn repository.
- **Kiểm chứng:** `git diff --check` pass; đối chiếu tham chiếu các ID quyết định và liên kết Markdown local; không thay đổi mã nguồn ứng dụng hay cấu hình runtime.
- **Giới hạn:** Đây là quyết định tài liệu nghiệp vụ và kế hoạch hồ sơ, không khẳng định các tính năng mới đã được code hoặc kiểm thử nghiệm thu. Các câu hỏi chuyên sâu về COD/MoMo Sandbox và tranh chấp vẫn do thành viên phụ trách theo dõi riêng.

### 2026-11-09 — Chuẩn hóa danh mục công việc LIST_TASK.MD theo quy trình Kỹ nghệ phần mềm

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity (Gemini 3.8 Flash)
- **Mục đích và phạm vi:** Hoàn thiện bảng phân công công việc chi tiết `LIST_TASK.MD` (10 mô-đun kỹ thuật và 6 đầu mục tài liệu) với tỷ lệ đóng góp cam kết 50% - 50% giữa 2 thành viên; rà soát tính hợp chuẩn của quy trình Kỹ nghệ phần mềm.
- **Prompt chính:** Yêu cầu hoàn thiện bảng phân rã WBS từ SRS/SDD thay vì viện dẫn Figma; loại bỏ từ ngữ hành chính "chủ trì"; ánh xạ ca sử dụng (Use Cases) và đồng bộ trạng thái trong `PLAN.MD`.
- **Đầu ra AI được sử dụng:** Khung bảng phân chia công việc, phân rã chi tiết trách nhiệm của hai sinh viên, ma trận ánh xạ Use Case và cập nhật tiến độ trong kế hoạch nộp đồ án.
- **Phần tự làm hoặc đã chỉnh sửa:** Chốt thông tin đề tài chính thức (GVHD ThS. Nguyễn Minh Đạo, MSSV hai thành viên), tỷ lệ đóng góp 50% - 50%; phân chia các mô-đun kỹ thuật (Dương: Kiến trúc, Auth, Catalog, AI, Cart/Hold, GHN Preview; Tâm: MoMo Sandbox, GHN COD, Order Lifecycle, Dispute, Wallet/Payout); rà soát loại bỏ triệt để từ "chủ trì" thay bằng "phụ trách".
- **Cách kiểm chứng:** `git diff --check` pass 0 lỗi; kiểm tra thực tế giao diện và tính năng qua 14 ảnh audit chụp bằng agent browser; kiểm chứng bộ 75/75 E2E integration test backend và Vitest frontend.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Bản nháp ban đầu của AI viện dẫn nguồn phân rã từ các phân hệ Figma (vi phạm quy trình kỹ nghệ phần mềm chuẩn vì thiết kế UI không phải nguồn sinh ra WBS) và dùng từ ngữ "chủ trì" không sát ngữ cảnh sinh viên; người dùng đã yêu cầu sửa lại để WBS phân rã trực tiếp từ SRS/SDD và dùng từ "phụ trách".
- **Minh chứng:** PR #26, file `docs/submission_docs/LIST_TASK.MD` và `docs/submission_docs/PLAN.MD`.

### 2026-11-09 — Xây dựng Bản cam kết sản phẩm và bộ 5 KPI định lượng (COMMITMENT_STEP3.MD)

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity (Gemini 3.8 Flash)
- **Mục đích và phạm vi:** Soạn thảo bản cam kết sản phẩm cuối cùng tại mốc 50% thời gian thực hiện đồ án (Bước 3 quy trình), xác lập phạm vi làm/không làm (In-scope/Out-of-scope) và chốt bộ 5 KPI định lượng theo Rubric TC1 (Mức 5) và TC2.2 để tránh vi phạm lỗi chặn G1.
- **Prompt chính:** Yêu cầu soạn thảo `COMMITMENT_STEP3.MD` bám sát quyết định kiến trúc, quy chuẩn Rubric Khoa và không dùng từ "chủ trì".
- **Đầu ra AI được sử dụng:** Cấu trúc văn bản cam kết, danh mục phạm vi 10 mô-đun kỹ thuật, bảng 5 chỉ số KPI định lượng (Inventory Atomic Hold 10 phút, P95 API Response Time $\le 200\text{ms}$, Escrow SLA 72h, Code Coverage $\ge 70\%$, SUS $\ge 80$), khung ký duyệt của GVHD và sinh viên.
- **Phần tự làm hoặc đã chỉnh sửa:** Rà soát và chuẩn hóa ngưỡng cam kết kỹ thuật phù hợp với năng lực hệ thống hiện tại, thống nhất phạm vi không thực hiện đấu giá trực tiếp/ví đa năng; đối chiếu tỷ lệ đóng góp 50% - 50% giữa hai thành viên.
- **Cách kiểm chứng:** `git diff --check` pass 0 lỗi; đối chiếu các ngưỡng metric với rubric chính thức tại `rubric.txt` (Mục 5).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện sai lệch.
- **Minh chứng:** File `docs/submission_docs/COMMITMENT_STEP3.MD`.

### 2026-11-12 — Đưa hồ sơ và cấu hình local lên PR để rà soát

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Codex, Git và GitHub CLI.
- **Mục đích và phạm vi:** Đưa nội dung đang nằm trong nhánh `audit` lên PR riêng để review, tách khỏi thay đổi pagination.
- **Prompt chính:** Tách các tài liệu và cấu hình local đã khôi phục từ nhánh `audit` thành các phần dễ review và đưa lên PR.
- **Đầu ra AI được sử dụng:** Khôi phục các file hồ sơ và cấu hình PostgreSQL theo commit `e82ad1c`; tách commit tài liệu và database.
- **Phần tự làm hoặc đã chỉnh sửa:** Sinh viên yêu cầu tìm lại các file và đưa phần công việc trên nhánh riêng lên PR để review.
- **Cách kiểm chứng:** Đối chiếu với nhánh `audit`; `pnpm check`, 115 unit test và 29 HTTP test pass; 79 test PostgreSQL bị skip. Kết nối PostgreSQL tạm với `DB_SSL=false` thành công. Các thông tin khảo sát và xác nhận cần được đối chiếu với nguồn gốc.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Ban đầu chỉ khôi phục một file thay vì toàn bộ thay đổi liên quan; đã đưa cả các phần còn lại vào PR riêng.
- **Minh chứng:** Commit nguồn `e82ad1c`; [PR #30](https://github.com/buihaiduongdev/rewear-be/pull/30).

### 2026-11-11 — Chuẩn hóa sanitization chuỗi đầu vào bằng trimmedTextSchema

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity (Gemini 3.8 Flash)
- **Mục đích và phạm vi:** Chuẩn hóa việc xử lý khoảng trắng (trim) chuỗi đầu vào lên tầng Zod schema cho các module Category, Shop, Auth và User; loại bỏ các lệnh `.trim()` thủ công trong service và bổ sung test kiểm tra.
- **Prompt chính:** Rà soát TODO trong CategoryService, chuyển việc trim chuỗi lên tầng schema validation dùng trimmedTextSchema cho các module liên quan, cập nhật test và tạo PR riêng cho phần này.
- **Đầu ra AI được sử dụng:** Áp dụng `trimmedTextSchema` vào `category-input.schema.ts`, `shop-input.schema.ts`, `auth-input.schema.ts`, `user-input.schema.ts`; bỏ các lệnh `.trim()` thủ công trong `category.service.ts`, `shop.service.ts`, `user.service.ts`; cập nhật và thêm test case trong `request-input.schema.spec.ts`, `category.service.spec.ts`, `shop.service.spec.ts`.
- **Phần tự làm hoặc đã chỉnh sửa:** Định hướng phạm vi chỉ cô lập vấn đề trim chuỗi vào một PR riêng; giữ nguyên hàm tạo slug trong CategoryService và chuẩn hóa email trong UserService; review và chạy test kiểm tra.
- **Cách kiểm chứng:** Chạy `pnpm check` pass 100%, `pnpm test` pass 17/17 suites (120/120 tests), `pnpm test:e2e` pass, `git diff --check` pass 0 lỗi.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Dữ liệu mock test ban đầu trong `shop.service.spec.ts` truyền `description: null` không khớp với type `string | undefined`, đã sửa lại omit description để thỏa mãn TypeScript.
- **Minh chứng:** PR #27, branch `refactor/standardize-input-trim`, commit `1af5f84`, `fa62550`, `9949b0c` và `09610a7`.

### 2026-11-11 — Cập nhật entity và kiểm chứng API

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Codex, agent-browser, Docker PostgreSQL 16.
- **Mục đích và phạm vi:** Chuẩn hóa cập nhật Category, Shop, UserAddress, PickupLocation và kiểm chứng API với PostgreSQL.
- **Prompt chính:** Review gợi ý TypeORM `merge`, giữ logic nghiệp vụ riêng, chạy app và chụp Swagger làm bằng chứng.
- **Đầu ra AI được sử dụng:** Refactor cập nhật entity; bổ sung regression test, Compose và cấu hình DB SSL.
- **Phần tự làm hoặc đã chỉnh sửa:** Chọn phạm vi refactor và yêu cầu kiểm thử bằng DB thật; khởi động DB/backend local.
- **Cách kiểm chứng:** `pnpm check`; 18 unit suites/128 tests; 6 ca Swagger (5 happy path, 1 edge case), đối chiếu dữ liệu PostgreSQL và dọn fixture.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** `merge` không tự giới hạn field; giữ schema validation để chặn field ngoài API. Đề xuất ban đầu về kiểm duyệt khi sửa giá không đúng nên giữ nguyên logic Product.
- **Minh chứng:** [PR #28](https://github.com/buihaiduongdev/rewear-be/pull/28); [report và ảnh](https://github.com/buihaiduongdev/rewear-review-assets/blob/384a198a5424bec8eddabd1fff3f59f52a8c8d62/be/pr-28/report.md).

### 2026-11-11 — Cấu hình PostgreSQL cho test và CI

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Codex, Graphify, Docker PostgreSQL 16.
- **Mục đích và phạm vi:** Bảo đảm test PostgreSQL chạy thật ở local và CI, tách DB test khỏi Compose dev.
- **Prompt chính:** Đối chiếu setup demo2, dùng một DB test chung, để CI dựng PostgreSQL và fail khi thiếu cấu hình.
- **Đầu ra AI được sử dụng:** Thêm `test/support/database.ts`, cấu hình DB CI và các lệnh test; helper chỉ nhận DB local tên `rewear*_test`, dựng lại schema và đóng kết nối.
- **Phần tự làm hoặc đã chỉnh sửa:** Chọn cách dùng chung DB test để dễ đọc; yêu cầu bỏ cơ chế skip khi thiếu DB.
- **Cách kiểm chứng:** Test fail khi thiếu cấu hình hoặc PostgreSQL không chạy; CI chạy đủ unit và test DB, không skip.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Bộ test cũ có thể báo xanh trong khi bỏ qua test PostgreSQL; thay skip gate bằng cấu hình bắt buộc và PostgreSQL service.
- **Minh chứng:** [PR #28](https://github.com/buihaiduongdev/rewear-be/pull/28), `.github/workflows/ci.yml`, `test/support/database.ts`.

### 2026-11-12 — Thu gọn test theo hành vi tính năng

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Codex, Jest, PostgreSQL 16.
- **Mục đích và phạm vi:** Tập trung integration vào hành vi service và giữ một E2E đại diện cho luồng bán hàng.
- **Prompt chính:** Integration chỉ kiểm tra hành vi; HTTP dành cho E2E; chọn luồng đăng sản phẩm → duyệt → mua qua giỏ hàng/checkout.
- **Đầu ra AI được sử dụng:** Hai integration suites gọi service trực tiếp; một E2E chạy `AppModule`; đổi tên `marketplace-seed.spec.ts` thành `seed.spec.ts`; xóa test chỉ kiểm tra helper.
- **Phần tự làm hoặc đã chỉnh sửa:** Chốt phạm vi test và luồng E2E; yêu cầu cấu trúc đơn giản, dễ đọc.
- **Cách kiểm chứng:** 18 unit suites/128 tests, 2 integration suites/6 tests, 1 E2E suite/1 test; CI pass tổng 21 suites/135 tests: [run 43172406224](https://github.com/buihaiduongdev/rewear-be/actions/runs/43172406224).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Suite kiểm tra helper và các HTTP suite nhỏ theo module không phù hợp mục tiêu; đã bỏ/gộp chúng vào luồng feature và E2E.
- **Minh chứng:** [PR #28](https://github.com/buihaiduongdev/rewear-be/pull/28), `test/integration/commerce-flow.spec.ts`, `test/integration/seed.spec.ts`, `test/e2e/rewear-commerce-flow.spec.ts`.

### 2026-11-12 — Rút gọn tài liệu kiểm thử

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Codex, GitHub CLI.
- **Mục đích và phạm vi:** Giảm nội dung lặp trong tài liệu test và phần minh chứng của PR.
- **Prompt chính:** Không cần README chi tiết trong từng thư mục test; nhóm kết quả Swagger thành Happy path và Edge case.
- **Đầu ra AI được sử dụng:** Xóa README riêng trong `test/integration` và `test/e2e`; cập nhật README gốc, report ảnh và PR thành hai nhóm kết quả.
- **Phần tự làm hoặc đã chỉnh sửa:** Chọn cách trình bày ngắn và yêu cầu giữ hướng dẫn tổng quát ở README gốc.
- **Cách kiểm chứng:** `git diff --check`; kiểm tra lại cấu trúc folder ảnh và nội dung PR.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Các link README test đã xóa còn xuất hiện trong PR; thay bằng một link AI Usage Log.
- **Minh chứng:** [PR #28](https://github.com/buihaiduongdev/rewear-be/pull/28), [report ảnh](https://github.com/buihaiduongdev/rewear-review-assets/blob/384a198a5424bec8eddabd1fff3f59f52a8c8d62/be/pr-28/report.md).

### 2026-11-12 — Dùng nestjs-paginate cho phân trang Rewear

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Codex, `nestjs-paginate` 16.0.1, pnpm.
- **Mục đích và phạm vi:** Thay phần phân trang tự viết cho danh sách user và product bằng API của thư viện.
- **Prompt chính:** Dùng đầy đủ `nestjs-paginate` cho danh sách user và product, bỏ các helper pagination tự viết.
- **Đầu ra AI được sử dụng:** Dùng `@Paginate`, `PaginateQuery`, cấu hình tìm kiếm/lọc/sắp xếp và response `data/meta/links` của thư viện.
- **Phần tự làm hoặc đã chỉnh sửa:** Chọn dùng contract gốc của thư viện; các điều kiện phân quyền và trạng thái nghiệp vụ vẫn được áp dụng.
- **Cách kiểm chứng:** Sau khi cập nhật theo `main`, `pnpm check` pass; 21 suites/135 tests pass với PostgreSQL thật, gồm kiểm tra phân trang trực tiếp và qua HTTP.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Bản đầu còn adapter và contract pagination tự viết; đã chuyển sang API gốc của thư viện theo yêu cầu.
- **Minh chứng:** [PR #29](https://github.com/buihaiduongdev/rewear-be/pull/29), branch `refactor/nestjs-paginate`.

### 2026-11-13 — Chốt nghiệp vụ phần Tâm và đồng bộ SLA hoàn ví

- **Người thực hiện:** Bùi Thành Tâm.
- **Công cụ:** Codex, GitHub plugin, Git, Node.js.
- **Mục đích và phạm vi:** Ghi các lựa chọn nghiệp vụ của Tâm về thu hồi tiền ví cộng thừa, MoMo, định danh Owner, xu/hoa hồng, trả hàng, đánh giá Shop, rút tiền, chống spam và sự cố COD/GHN; đồng bộ KPI hoàn ví.
- **Prompt chính:** Hỏi từng câu kèm quyết định cũ và bảng lựa chọn, tự lưu câu trả lời; trước khi đưa lên GitHub phải cập nhật remote mới nhất và kiểm tra xung đột, chỉ tạo PR không merge.
- **Đầu ra AI được sử dụng:** Bổ sung 111 ID quyết định trong `DECISIONS.md`, cập nhật các quy tắc bị thay thế và danh sách còn mở; tách mục tiêu hoàn ví bình thường 5 giây khỏi SLA/cảnh báo 5 phút trong `COMMITMENT_STEP3.MD`.
- **Phần người dùng quyết định:** Chọn từng phương án nghiệp vụ, gồm hoa hồng chung 3%, địa chỉ 3 cấp, chỉ số uy tín Shop không có điểm tổng hợp và kiểm tra ngân hàng thủ công khi chưa có API phù hợp. Đây là xác nhận nghiệp vụ, không phải xác nhận đã tự kiểm tra toàn bộ code hoặc đạt KPI.
- **Cách kiểm chứng:** Đồng bộ local lên remote `main` tại `cf5e8ef` bằng các Git object kiểm tra đúng hash qua GitHub plugin do Git CLI không kết nối được cổng 443. `git diff --check` pass; kiểm tra 411 ID không trùng, giữ đủ 300 ID cũ và nguyên nội dung các quyết định mới đã lưu; đối chiếu KPI chỉ đổi nội dung vừa chốt, giữ sửa đổi upstream. Không chạy test sản phẩm vì PR chỉ sửa tài liệu; chưa kiểm chứng API MoMo/GHN hoặc hiệu năng hoàn tiền.
- **Lỗi hoặc giới hạn đã phát hiện:** Mục còn mở vẫn nhắc một số câu đã trả lời, các nhóm dòng mới bị tách khỏi bảng Markdown, KPI 5 giây chưa phân biệt SLA 5 phút; đã chỉnh. Công thức chỉ số uy tín, dữ liệu địa chỉ 3 cấp và khả năng API thực tế còn phải đặc tả/kiểm chứng khi triển khai.
- **Minh chứng:** Branch `docs/tam-business-decisions-2026-11-13`, `docs/submission_docs/DECISIONS.md`, `docs/submission_docs/COMMITMENT_STEP3.MD`.

### 2026-11-14 — Backend MoMo Sandbox: tạo thanh toán và xác nhận đơn

- **Người thực hiện:** Bùi Thành Tâm; Codex hỗ trợ triển khai theo yêu cầu bắt đầu code.
- **Công cụ:** Codex, Node.js 24, GitHub plugin và tài liệu chính thức MoMo.
- **Phạm vi:** Adapter Sandbox cố định, HMAC/IPN, attempt idempotent, snapshot giá từ server, xác nhận đơn pending trong transaction, tra soát và nghĩa vụ refund cho tiền đến muộn/sai/trùng. MoMo mặc định tắt, không có khóa thật trong code.
- **Phần AI hỗ trợ:** Viết module Payment, model dữ liệu, API, worker, test và hướng dẫn tích hợp. Người dùng đã chốt nghiệp vụ và yêu cầu code; chưa xác nhận đã tự review toàn bộ implementation.
- **Kiểm chứng thực hiện:** Sau khi người dùng cài dependencies/PostgreSQL: typecheck, Nest build và 23 Jest suites/140 tests pass với DB local riêng `rewear_test` trên PostgreSQL 18; 22 test Node pass. Riêng 3 test payment integration kiểm tra IPN đồng thời/lặp, tiền sau hủy, sai số tiền và quyền truy cập buyer. Oxlint pass; format toàn repo pass với `--end-of-line auto` để giữ xuống dòng Windows, source thay đổi đã format bình thường; `git diff --check` pass. Có cảnh báo deprecation của pg về query chồng trên client, không có test fail; CI PostgreSQL 16 cần kết quả riêng. HTTP MoMo vẫn giả lập, chưa có credentials hoặc kiểm thử MoMo thật.
- **Review và sửa lỗi:** Review độc lập phát hiện tên file entity không khớp glob TypeORM, thiếu nghĩa vụ refund cho transId thu thêm và race query trong lúc create làm mất payUrl. Đã đổi sang `payment.entity.ts`, lưu refund theo transId thực thu, giữ payUrl cho attempt chưa ngã ngũ và thêm regression test. Thêm test tránh báo REFUNDED khi còn nghĩa vụ khác, hoặc mở lại nghĩa vụ đã hoàn chỉ vì notification lặp.
- **Giới hạn:** Chưa có credentials; chưa triển khai toàn bộ seller/order lifecycle, escrow/wallet/xu, notification/Admin UI. PR #32 chưa merge và thay contract báo phí; boundary `PaymentPricing.snapshot` cần thích ứng sau khi PR đó được chốt. Chi tiết tại `docs/payments/MOMO_SANDBOX.md`.

### 2026-11-13 — Chuẩn hóa xử lý dữ liệu và luồng bán hàng theo shop

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Codex, TypeORM, Zod, PostgreSQL.
- **Mục đích và phạm vi:** Đơn giản hóa xử lý entity, chuẩn hóa slug danh mục và thống nhất sản phẩm, giỏ hàng, checkout, địa chỉ lấy hàng theo shop.
- **Prompt chính:** Rà soát cách tìm entity, chuyển việc sinh slug danh mục sang schema, tách entity và type cho dễ đọc; yêu cầu sản phẩm luôn thuộc shop và cập nhật các luồng liên quan.
- **Đầu ra AI được sử dụng:** Refactor các service, schema, entity, seed và test; chuyển checkout sang dùng shop và tính phí vận chuyển trực tiếp mỗi lần yêu cầu.
- **Phần tự làm hoặc đã chỉnh sửa:** Chốt quy tắc bắt buộc có shop, slug theo tên, dùng tên shop hiện tại và bỏ lưu báo giá vận chuyển tạm trong database.
- **Cách kiểm chứng:** Chạy `pnpm check`, test unit, integration và E2E với PostgreSQL; kiểm tra `git diff --check`.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Ban đầu đề xuất giữ slug ổn định và tạo thư mục type cho một type đơn lẻ; đã điều chỉnh theo quy tắc nghiệp vụ và phạm vi sử dụng.
- **Minh chứng:** [PR #32](https://github.com/buihaiduongdev/rewear-be/pull/32), nhánh `audit2`.

### 2026-11-14 — Đơn giản hóa luồng gửi duyệt sản phẩm

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Codex, PostgreSQL, Jest.
- **Mục đích và phạm vi:** Yêu cầu người bán hủy yêu cầu duyệt trước khi sửa sản phẩm đang chờ.
- **Prompt chính:** Đơn giản hóa luồng duyệt sản phẩm, cho phép hủy yêu cầu đang chờ trước khi chỉnh sửa và gửi lại.
- **Đầu ra AI được sử dụng:** Bổ sung API hủy yêu cầu; chặn sửa nội dung, ảnh khi chờ duyệt và cập nhật kiểm thử.
- **Phần tự làm hoặc đã chỉnh sửa:** Chọn cách hủy yêu cầu duyệt trước khi sửa thay cho tự động thay thế bản cũ.
- **Cách kiểm chứng:** `pnpm check` và 138 test với PostgreSQL, gồm kiểm tra hủy, gửi lại và từ chối duyệt phiên bản cũ.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** [PR #32](https://github.com/buihaiduongdev/rewear-be/pull/32).

### 2026-11-14 — Tích hợp PR #31 và #32 trước khi merge

- **Người thực hiện:** Bùi Thành Tâm yêu cầu Codex ghép và merge cả hai PR.
- **Phần AI hỗ trợ:** Giải quyết conflict và giữ đủ log của hai người; cập nhật entity/type Shop, giữ PAID, lấy phí GHN mới trước transaction rồi xác minh tổng tiền và hold. Cùng requestId trả lại attempt cũ mà không phụ thuộc GHN.
- **Kiểm chứng:** Typecheck, Nest build, Oxlint, Prettier và git diff check pass; 23 Jest suites/146 tests trên PostgreSQL 18 với database riêng rewear_test; 22 Node tests pass. Sáu payment integration tests dùng pricing/shipping service thật, HTTP provider giả lập; gồm phí mới, tên Shop hiện tại, lỗi báo phí và hủy checkout khi đang chờ GHN. Review độc lập không tìm thấy blocker. Có cảnh báo experimental Node và pg deprecation, không có test fail.
- **Giới hạn:** MoMo vẫn mặc định tắt, chưa có giao dịch Sandbox thật; frontend cần cập nhật theo API Shop mới. Không reset database dev hay triển khai production.

### 2026-11-14 — Shop tiếp nhận đơn và hoàn ví khi hủy

- **Người thực hiện:** Bùi Thành Tâm yêu cầu triển khai backend theo luồng đã chốt; Codex hỗ trợ code và kiểm thử.
- **Phạm vi:** Buyer/Owner xem đơn; Owner xác nhận hoặc từ chối có lý do; tự hủy quá 24 giờ. Hủy riêng order và cộng đủ tiền hàng/phí ship vào ví Rewear trong cùng transaction với nhả hàng và lịch sử; không gọi refund MoMo cho nhánh này.
- **Phần AI hỗ trợ:** Order/Wallet modules, API, worker, bút toán chống trùng, liên kết sản phẩm với đúng đơn đã bán và test. Dùng quyền Owner hiện có; chưa thay thế bằng RBAC tùy chỉnh hoặc tự cấp Staff.
- **Kiểm chứng:** PostgreSQL local riêng `rewear_test`: 25 suites/158 tests pass; 22 Node tests pass. Bao gồm HTTP với JWT thật, quyền, cạnh tranh xác nhận/từ chối/quá hạn, deadline qua trong lúc chờ khóa membership, rollback trước/sau ghi tiền, lỗi một đơn không chặn đơn khác và IPN lặp sau hoàn ví. Review độc lập không có blocker; kết quả CI ghi riêng trong PR.
- **Lỗi đã phát hiện và sửa:** Timestamp đọc trước khi chờ membership có thể cho xác nhận trễ; chuyển sang đọc clock DB sau chờ. Một refund lỗi có thể chặn batch quá hạn; thêm rollback riêng, backoff và tiếp tục đơn khác.
- **Giới hạn:** Chưa có frontend, COD/vận đơn, quyết toán 72 giờ, thanh toán bằng ví/xu, notification/Admin sự cố hoặc kiểm thử provider thật. Hàng lịch sử thiếu liên kết đơn không tự mở bán; ghi danh sách cần đối soát. Không reset DB dev; schema vẫn theo cơ chế synchronize hiện có.
- **Theo góp ý review:** Chuẩn hóa decorator/field của entity, dùng `findOneOrFail` nhưng chỉ đổi lỗi thiếu membership thành 403; tách schema ví và kiểm tra tiền bằng Zod. Thêm regression cho tiền hàng âm bị phí ship bù vào tổng, không che lỗi database; kiểm chứng mới 27 suites/170 tests và 22 Node tests pass, typecheck/build/lint/format pass. Tiếp tục trên PR #33.

### 2026-11-14 — COD và vận đơn GHN Sandbox

- **Người thực hiện:** Bùi Thành Tâm yêu cầu làm tiếp backend COD → xác nhận → vận đơn → trạng thái; Codex hỗ trợ triển khai theo DECISIONS.md và tài liệu GHN chính thức.
- **Phạm vi:** Đặt COD nguyên tử theo checkout, khóa hàng theo order, so tổng buyer đã xem với báo phí mới, hạn 24 giờ, caps 3 lượt/20 món chờ và 5 lượt đang giao nhận; hủy trước xác nhận không hoàn tiền chưa thu. Thêm bộ đếm đặt–hủy và hạn chế COD riêng, API Admin gỡ có lý do.
- **Vận đơn:** Chủ động tạo bằng Owner; lưu request/mã tham chiếu trước HTTP, cấu hình sender trả cước và thu COD tổng đã chốt; query khi chưa rõ, nhãn in, trạng thái shipping/delivered/returns. Hủy sau xác nhận có cửa sổ 12 giờ, xét lại 4 giờ và Admin; chỉ nhả hàng khi chưa có vận đơn hoặc đã xác minh hủy an toàn. Lưu actor/lý do/bằng chứng. Booking mặc định tắt.
- **Kiểm chứng:** 32 Jest suites/204 tests và 22 Node tests pass trên PostgreSQL 18 với DB riêng rewear_test; typecheck, Nest build, Oxlint, Prettier và diff check pass. Có HTTP JWT thật cho COD/Owner/Admin, protocol GHN giả lập, caps, race đặt lặp/hủy/xác nhận, MoMo thu muộn sau đổi COD và rollback/đối soát. Chưa dùng credentials GHN thật hoặc reset DB dev; CI ghi riêng trong PR.
- **Review và sửa lỗi:** Review độc lập phát hiện escalation 30 phút chỉ chạy khi GHN trả kết quả; đã tách theo clock DB và kiểm thử toàn bộ query thất bại. Test mở rộng phát hiện báo phí song song có thể hoàn tất sau COD_PLACED và làm retry báo lỗi; đã trả lại order đã commit, có regression đồng bộ bằng Promise. Worker cô lập lỗi deadline và polling.
- **Giới hạn:** Chưa có coins/thu phí và phản đối phí, đối soát tiền COD về ngân hàng, quyết toán 72 giờ, thông báo/UI Admin, return/interception API và luồng xin buyer đồng ý giao trễ. Quá hạn bàn giao hiện giữ khóa/chặn booking và hiện hồ sơ cần xét; không giả lập hoàn tiền hoặc tự mở hàng để thay các bước còn thiếu. deliveryObservedAt không phải thời điểm giao đã xác minh để quyết toán. Chi tiết API/phạm vi tại docs/orders/COD_GHN_SANDBOX.md.
- **Review trên GitHub:** Gom trạng thái, payment method, lý do hủy, trạng thái yêu cầu hủy và action thành constant chung; type/schema/entity/service dùng lại cùng nguồn, giữ nguyên giá trị API. Các ý kiến decorator, findOneOrFail và schema tiền đã được xử lý ở commit trước. Không tự đánh dấu người dùng đã review hoặc merge.

### 2026-11-14 — Tính thông tin ảnh sản phẩm trong service

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Codex, PostgreSQL, Jest.
- **Mục đích và phạm vi:** Đưa xử lý ảnh bìa và số lượng ảnh ra khỏi entity sản phẩm.
- **Prompt chính:** Chuyển việc tạo thông tin ảnh trong response từ entity sang service để dễ đọc.
- **Đầu ra AI được sử dụng:** Tạo response sản phẩm cùng thông tin ảnh trong ProductService, giữ nguyên dữ liệu trả về API.
- **Phần tự làm hoặc đã chỉnh sửa:** Chọn cách để entity tập trung mô tả dữ liệu và xử lý response trong service.
- **Cách kiểm chứng:** `pnpm check`, 22 Node tests và 146 Jest tests với PostgreSQL; chạy riêng E2E.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** [PR #34](https://github.com/buihaiduongdev/rewear-be/pull/34), nhánh `refactor/product-media-response`.

### 2026-11-14 — Đơn giản hóa kiểm duyệt sản phẩm

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Codex, PostgreSQL, Jest.
- **Mục đích và phạm vi:** Bỏ lưu lịch sử snapshot kiểm duyệt, dùng nội dung và ảnh hiện tại của sản phẩm.
- **Prompt chính:** Bỏ ProductRevision và snapshot; giữ số revision hiện có để tránh duyệt nhầm yêu cầu cũ.
- **Đầu ra AI được sử dụng:** Cập nhật luồng duyệt, giỏ hàng, ảnh và seed; giữ lý do kiểm duyệt hiện tại trên sản phẩm.
- **Phần tự làm hoặc đã chỉnh sửa:** Chọn không lưu các phiên bản nội dung đã gửi duyệt; giữ quy tắc hủy trước khi sửa sản phẩm đang chờ duyệt.
- **Cách kiểm chứng:** `pnpm check`, 22 Node tests và 146 Jest tests với PostgreSQL; kiểm tra hủy, gửi lại và duyệt yêu cầu cũ.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Thiết kế snapshot ban đầu phức tạp hơn nhu cầu kiểm duyệt hiện tại.
- **Minh chứng:** [PR #34](https://github.com/buihaiduongdev/rewear-be/pull/34).

### 2026-11-14 — Tách thông tin kiểm duyệt sản phẩm

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Codex, PostgreSQL, Jest.
- **Mục đích và phạm vi:** Lưu thông tin duyệt hiện tại trong một bản ghi riêng liên kết sản phẩm.
- **Prompt chính:** Để moderation giữ productId và thông tin duyệt; Cart chỉ kiểm tra trạng thái sản phẩm, không truy vấn moderation.
- **Đầu ra AI được sử dụng:** Thêm ProductModeration một-một, chuyển lý do và số lần gửi duyệt sang moderation; cập nhật luồng duyệt, checkout và test.
- **Phần tự làm hoặc đã chỉnh sửa:** Chốt không lưu snapshot hay khóa ngoại moderation trên Product; cập nhật cùng bản ghi khi gửi duyệt lại.
- **Cách kiểm chứng:** `pnpm check`, 22 Node tests và 146 Jest tests với PostgreSQL, gồm kiểm tra gửi lại và từ chối version cũ.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Ban đầu đề xuất Cart truy vấn moderation; đã sửa theo hướng Cart chỉ dùng trạng thái sản phẩm.
- **Minh chứng:** [PR #34](https://github.com/buihaiduongdev/rewear-be/pull/34).

### 2026-11-14 — Đơn giản hóa cấu trúc thông số đóng gói vận chuyển (Shipping Package)

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Antigravity (Gemini 3.8 Flash).
- **Mục đích và phạm vi:** Đơn giản hóa schema đóng gói hàng hóa của sản phẩm từ cấu trúc lồng nhau (discriminated union RANGE/CUSTOM) thành schema phẳng gồm 4 trường số đo cố định.
- **Prompt chính:** Rà soát và refactor shippingPackageSchema, bỏ phân loại RANGE/CUSTOM phức tạp ở backend, chuyển về schema phẳng nhận trực tiếp weightGrams, lengthCm, widthCm, heightCm; loại bỏ endpoint package-options không còn cần thiết và cập nhật toàn bộ test liên quan.
- **Đầu ra AI được sử dụng:** Cập nhật `shippingPackageSchema`, thống nhất `ResolvedShippingPackage`, bỏ endpoint `GET /shipping/package-options` trong `ShippingController`, cập nhật unit test và E2E test.
- **Phần tự làm hoặc đã chỉnh sửa:** Định hướng giữ Zod validation chặt chẽ ở BE (giới hạn cân nặng, kích thước hợp lệ), chuyển trách nhiệm quản lý preset sang FE để tinh gọn backend.
- **Cách kiểm chứng:** Chạy `pnpm check` pass 100% (Oxlint, Prettier, TypeScript, Nest build), `pnpm test:unit` pass 19 suites, 133 tests.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** [PR #35](https://github.com/buihaiduongdev/rewear-be/pull/35), branch `refactor/simplify-shipping-package`.

### 2026-11-15 — Tổ chức lại seed và factory

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Codex, PostgreSQL, Jest.
- **Mục đích và phạm vi:** Tổ chức seed và factory theo cấu trúc đã quen thuộc, dễ đọc và tái sử dụng trong test.
- **Prompt chính:** Refactor seed theo mẫu factory riêng cho từng entity, dùng BaseFactory và seed runner; cập nhật các test liên quan.
- **Đầu ra AI được sử dụng:** Các factory dùng chung build/create, seed runner và dữ liệu khởi tạo; cập nhật test sử dụng factory.
- **Phần tự làm hoặc đã chỉnh sửa:** Chọn cấu trúc factory và seed đã quen thuộc để dễ review và bảo trì.
- **Cách kiểm chứng:** `pnpm check`, 22 Node tests và 140 Jest tests với PostgreSQL; chạy `pnpm test:e2e` và `pnpm seed` trên database thử nghiệm.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** [PR #36](https://github.com/buihaiduongdev/rewear-be/pull/36), nhánh `refactor/seed-factories`.

### 2026-11-15 — Gom cấu trúc database

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Codex, PostgreSQL, Jest.
- **Mục đích và phạm vi:** Gom data source, module, migrations, seed và factories trong một thư mục database.
- **Prompt chính:** Gom các thành phần database vào cùng thư mục để cấu trúc thống nhất và dễ đọc.
- **Đầu ra AI được sử dụng:** Di chuyển data source, module và migrations; cập nhật import và lệnh migration.
- **Phần tự làm hoặc đã chỉnh sửa:** Chọn cách tổ chức thống nhất trong `src/database`.
- **Cách kiểm chứng:** `pnpm check`, 22 Node tests và 140 Jest tests; chạy seed và kiểm tra lệnh migration với PostgreSQL.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Lần refactor seed trước đã để database thành hai thư mục; đã gom lại.
- **Minh chứng:** [PR #38](https://github.com/buihaiduongdev/rewear-be/pull/38), nhánh `refactor/database-structure`.

### 2026-11-15 — Tách hằng số media và đơn giản hóa kiểm tra storage key

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Antigravity (Gemini 3.8 Flash).
- **Mục đích và phạm vi:** Chuẩn hóa hằng số module Media (MAX_PRODUCT_MEDIA, SUPPORTED_IMAGE_EXTENSIONS) sang thư mục constants riêng theo SRP; đơn giản hóa hàm kiểm tra storageKey khi confirm upload ảnh sản phẩm.
- **Prompt chính:** Rà soát và tách các hằng số cấu hình trong MediaService sang constants riêng theo nguyên lý SRP, tái sử dụng MAX_PRODUCT_MEDIA trong reorderMediaSchema; đơn giản hóa hàm validateStorageKey bằng các phép kiểm tra chuỗi trực tiếp (prefix, extension, không chứa thư mục con) thay cho regex UUID phức tạp, bổ sung unit test cho các trường hợp biên.
- **Đầu ra AI được sử dụng:** Tạo `src/modules/media/constants/media.constant.ts`, export qua barrel file; cập nhật `media.service.ts` và `media-input.schema.ts`; cập nhật và thêm test case cho `media.service.spec.ts`.
- **Phần tự làm hoặc đã chỉnh sửa:** Định hướng giữ kiến trúc Cloudflare R2 Presigned URL an toàn và gọn gàng, tránh regex overengineering khi BE đã có thể kiểm tra trực tiếp prefix và extension hợp lệ.
- **Cách kiểm chứng:** Chạy `pnpm check` pass 100% (Oxlint, Prettier, TypeScript, Nest build), `pnpm test:unit` pass 18 suites, 132 tests.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #37, branch `refactor/simplify-media-confirm`.

### 2026-11-15 — Phân quyền thành viên shop

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Codex, PostgreSQL, Jest.
- **Mục đích và phạm vi:** Tập trung phân quyền toàn ứng dụng, quản lý role shop và lời mời nhân viên.
- **Prompt chính:** Áp dụng thiết kế RBAC đã chốt trong tài liệu, tham khảo cách tổ chức role, permission và guard; kiểm thử các quyền shop.
- **Đầu ra AI được sử dụng:** Hai guard JWT và Permission chạy toàn app, policy bắt buộc cho các route; quyền Owner dùng chung policy shop và không được gán cho role tùy chỉnh; thống nhất decorator RequirePermission với phạm vi X-Shop-Id, kiểm tra URL/body và resource thuộc shop; phân quyền shop, sản phẩm, media, đơn hàng và vận chuyển qua controller; bỏ kiểm tra quyền lặp trong service; giữ OrderAccess cho luồng tranh chấp của team. Role tùy chỉnh, lời mời và thông tin shop trong hồ sơ người dùng được đồng bộ cùng test; controller truyền input đã kiểm tra vào service.
- **Phần tự làm hoặc đã chỉnh sửa:** Chốt quyền mặc định của Manager và Staff, giữ quyền quản lý thành viên, role và tài chính cho Owner.
- **Cách kiểm chứng:** Lint, format, typecheck; sau khi kết hợp main: 47 Jest suites/387 tests và 22 Node tests pass với PostgreSQL; không chạy build.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Ban đầu cho rằng cần chờ chốt thiết kế RBAC mà chưa đối chiếu quyết định trong tài liệu.
- **Giới hạn:** Chưa nối giao diện FE và thông báo lời mời.
- **Minh chứng:** [PR #39](https://github.com/buihaiduongdev/rewear-be/pull/39), nhánh `feat/shop-rbac`.

### 2026-11-15 — Giao COD trễ và xử lý sự cố GHN

- **Người thực hiện:** Bùi Thành Tâm (yêu cầu triển khai); Codex hỗ trợ mã và kiểm thử.
- **Công cụ:** Codex, GitHub plugin, Jest/Node, PostgreSQL local và tài liệu API GHN chính thức.
- **Mục đích và phạm vi:** Triển khai quyết định đã chốt về giao trễ, buyer đồng ý deadline mới, hủy chưa rõ, chuyển hoàn và kiểm hàng hoàn; tiếp tục PR #33.
- **Prompt chính:** “ok giờ code đi”, tiếp theo phạm vi giao trễ và sự cố GHN đã đề xuất.
- **Đầu ra AI được sử dụng:** Hồ sơ giao trễ, audit/inbox bền vững, lịch ngày làm việc, Admin carrier incident, GHN return adapter, kiểm hàng hoàn, worker/API/schema và tài liệu `docs/orders/FULFILLMENT_RECOVERY.md`. Đồng bộ thay đổi ProductModeration và shipping package từ main, sửa tương thích đặt COD/trả tồn.
- **Phần tự làm hoặc đã chỉnh sửa:** Tâm chốt nghiệp vụ trước đó, yêu cầu style decorator/schema/constants và triển khai. Chưa ghi nhận Tâm tự review toàn bộ phần mã mới.
- **Cách kiểm chứng:** 37 Jest suites / 284 tests pass với PostgreSQL local trên database riêng `rewear_test`; 22 Node tests pass. Typecheck, Nest build, Oxlint và Prettier source/test pass. Có HTTP JWT/Owner/Admin, kiểm thử race, lịch nghỉ/qua năm/thiếu lịch, timeout, pickup trễ, hơn 100 hồ sơ, chuyển hoàn ACK và kiểm hàng lặp. Review độc lập không còn P1/P2 sau sửa. Chưa chạy với credentials GHN thật.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Review phát hiện đề nghị quá ngắn làm mất cửa sổ trả lời 12 giờ, batch/danh sách 100 hồ sơ che hồ sơ mới và khả năng kiểm hàng lặp vượt cờ dữ liệu GHN mâu thuẫn; đã sửa và có regression. Test full suite phát hiện fixture MoMo thiếu moderation approved sau cập nhật main; đã bổ sung fixture.
- **Minh chứng:** [PR #33](https://github.com/buihaiduongdev/rewear-be/pull/33); tài liệu API và các suite integration/HTTP liên quan trong PR. Không merge.

### 2026-11-15 — Đối soát COD và nền sổ tiền Shop

- **Người thực hiện:** Bùi Thành Tâm (chốt phạm vi và yêu cầu triển khai); Codex hỗ trợ mã/kiểm thử.
- **Công cụ:** Codex, GitHub plugin, Jest/Node và PostgreSQL local.
- **Mục đích và phạm vi:** Ghi nhận bằng chứng thu COD, tiền hãng thực chuyển/bù trừ cước và bút toán tiền Shop đang giữ; tiếp tục PR #33, không merge.
- **Prompt chính:** “làm đi”, sau đề xuất triển khai đối soát COD và nền sổ tiền Shop trước quyết toán 72 giờ.
- **Đầu ra AI được sử dụng:** CodReconciliationModule, ShopFinanceModule, bảng collection/remittance/allocation/Shop ledger, API Admin và Owner, schema/policy tiền, test và `docs/orders/COD_RECONCILIATION.md`.
- **Phần tự làm hoặc đã chỉnh sửa:** Tâm đã chốt nguyên tắc nhận COD thực tế, không ứng tiền seller, hoa hồng 3% làm tròn từng món và yêu cầu style/schema. Chưa ghi nhận Tâm tự review toàn bộ mã mới.
- **Cách kiểm chứng:** 27 test mới pass local với PostgreSQL và HTTP JWT thật; 22 Node tests pass. Full Jest local có 26 suites / 226 tests pass và 13 suites không chạy do thiếu Faker từ main; typecheck local chỉ báo 8 import Faker thiếu. Không giả lập dependency để báo full pass. Lint/format pass; kết quả CI đầy đủ của commit cuối được cập nhật ở PR.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Review phát hiện trạng thái hủy đã bị bác vẫn chặn tiền vĩnh viễn, và thiếu chặn hồ sơ giao trễ đang xét; đã sửa qua test red/green. Test xuyên luồng phát hiện đánh dấu bàn giao trễ theo giờ giao đến thay vì lần quan sát pickup đầu tiên; đã sửa, giữ cờ review có trước.
- **Minh chứng:** [PR #33](https://github.com/buihaiduongdev/rewear-be/pull/33), các test `cod-reconciliation` và `cod-reconciliation-money`. Dữ liệu mô phỏng tách biệt; không có ngân hàng/GHN tiền thật hoặc mở tiền khả dụng trong đợt này.

### 2026-11-15 — Chuẩn hóa constant, type và schema dùng chung

- **Người thực hiện:** Bùi Thành Tâm (yêu cầu sửa theo review); Codex hỗ trợ refactor/kiểm thử.
- **Công cụ:** Codex, GitHub plugin, Jest/Node và PostgreSQL local.
- **Mục đích và phạm vi:** Thay trạng thái/lý do/giới hạn tiền khai báo lặp bằng constant export, type suy ra từ constant và schema dùng chung trong các module của PR #33.
- **Prompt chính:** “cần export ra constant, type riêng để dùng lại, các file khác dùng constant or schema không hard code”, kèm 3 ảnh review.
- **Đầu ra AI được sử dụng:** Constant/type riêng cho Payment, Checkout, COD, Shipment, Handover, Reconciliation, Wallet; tái sử dụng schema tiền và kiện GHN, tên chính sách SLA/hoa hồng; loader test Node hỗ trợ import constant qua module. Giữ type-only compatibility export cho đường dẫn cũ.
- **Phần tự làm hoặc đã chỉnh sửa:** Tâm đưa review và quy chuẩn; chưa ghi nhận tự review toàn bộ refactor mới.
- **Cách kiểm chứng:** 82 test chọn lọc pass với PostgreSQL/HTTP/GHN/lịch SLA; 22 Node tests pass. Full local có 26 suites / 226 tests pass, 13 suites không chạy do thiếu Faker từ main; typecheck chỉ báo thiếu 8 import Faker. Lint/format pass; kiểm chứng đầy đủ bằng CI của commit cuối trong PR.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Review phát hiện còn sót trạng thái pending và thời gian tra soát/hoàn tiền; đã chuyển sang constant. Loader test cũ không phân giải import constant lồng nhau; đã dùng helper nạp module local có kiểm tra đường dẫn. Giữ đọc trạng thái GHN chưa biết và lý do review lịch sử; không ép giới hạn ứng dụng thành giới hạn hãng.
- **Minh chứng:** [PR #33](https://github.com/buihaiduongdev/rewear-be/pull/33); các file `*.constants.ts`, `*.type.ts` và schema liên quan. Không thay nghiệp vụ hoặc merge PR.

### 2026-11-16 — Dùng ms và tổ chức thư mục module theo Product

- **Người thực hiện:** Bùi Thành Tâm (yêu cầu refactor); Codex hỗ trợ mã và kiểm thử.
- **Công cụ:** Codex, GitHub plugin, ms 2.1.3 đã có trong dự án, Jest/Node và PostgreSQL local.
- **Mục đích và phạm vi:** Gom entity/constant/type/schema vào thư mục riêng như Product; dùng ms thay helper tự nhân phút/giờ, giữ nguyên nghiệp vụ và giá trị thời gian.
- **Prompt chính:** “file time.constant.ts có thể dùng thư viện ms… đọc cách chia folder như trong product… chia file vào các folder riêng”.
- **Đầu ra AI được sử dụng:** Chuyển 42 file vào entities/constants/types/schemas/policies/utils và GHN adapters/clients; cập nhật import, URL source của test và barrel index. Bỏ time.constants.ts; SLA/lease/cache/timeout dùng ms, offset UTC+7 nằm ở calendar constant. Thêm docs/MODULE_LAYOUT.md; không thêm dependency.
- **Phần tự làm hoặc đã chỉnh sửa:** Tâm chọn thư viện và mẫu tổ chức thư mục; chưa ghi nhận tự review toàn bộ mã mới.
- **Cách kiểm chứng:** Baseline và sau refactor: 74 test chọn lọc PostgreSQL/HTTP/GHN/lịch SLA cùng 22 Node tests pass. Full local có 26 suites / 226 tests pass; 13 suites và typecheck bị chặn bởi Faker chưa cài từ main. Lint/format pass; CI đầy đủ của PR là kiểm chứng bản cuối. Review độc lập không còn P1/P2, không phát hiện thay đổi API/table hoặc giá trị thời gian.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Loader test cũ không nạp package ms từ data URL; đã phân giải package thật qua Node, không mock. Một re-export HOUR_MS cũ còn tham chiếu helper đã xóa được test HTTP phát hiện, đã bỏ và chạy lại test qua.
- **Minh chứng:** Nhánh refactor/commerce-module-layout; [Hướng dẫn cấu trúc module](MODULE_LAYOUT.md). PR #33 đã merge trước đó nên đợt này dùng PR refactor mới, không merge tự động.

### 2026-11-16 — Xác nhận nhận hàng và quyết toán nội bộ 72 giờ

- **Người thực hiện:** Bùi Thành Tâm chốt phạm vi; Codex hỗ trợ triển khai và kiểm thử.
- **Công cụ:** Codex, TypeScript/NestJS, Jest/Node, PostgreSQL test local; không gọi GitHub trong đợt này.
- **Mục đích và phạm vi:** Buyer xác nhận nhận hàng không mở tiền sớm; ghi mốc giao bằng chứng Admin và deadline 72 giờ bất biến; worker hoàn tất đơn, kiểm tra nguồn tiền rồi chuyển khoản Shop đang giữ sang khả dụng đúng một lần.
- **Prompt chính:** “oke giờ làm đi”, sau đề xuất API xác nhận nhận hàng, deadline không reset, worker quyết toán, ghi sổ chống lặp và test thời hạn/tranh chấp/đồng thời.
- **Đầu ra AI được sử dụng:** OrderSettlementService/Worker/Controller, OrderFundingService, schema/type/policy riêng, bảng delivery verification và shop settlement, finance tổng hợp/history và [tài liệu API](orders/SETTLEMENT.md). Giữ cấu trúc module và điều kiện có tên của bản refactor trước.
- **Phần tự làm hoặc đã chỉnh sửa:** Tâm yêu cầu làm backend trước khi có tài khoản MoMo/GHN; chưa ghi nhận Tâm tự review toàn bộ mã mới. Admin phải tự đối chiếu chứng từ thật; lưu evidence không phải xác minh tài liệu tự động.
- **Cách kiểm chứng:** Viết test trước, quan sát lỗi rồi triển khai; regression riêng cho thời điểm quan sát pickup, hoàn capture trùng và hoàn tất đơn khi COD chưa về đủ. Full local 42 suites / 339 Jest tests cùng 22 Node tests đạt; typecheck, Nest build, lint/format đạt. Sau sửa assertion theo lint, chạy lại 25 integration tests đều đạt. Review độc lập bản sửa không còn P1/P2. Không có CI hoặc test provider trực tiếp trong đợt này.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không được coi pickedObservedAt là giờ lấy hàng thật; loại đơn đã quyết toán khỏi worker để tránh quét lịch sử làm chậm đơn mới. Đã sửa và có test hồi quy. Test rollback ban đầu áp constraint lên cả dữ liệu cũ nên lỗi ngay tại setup; đổi sang NOT VALID để chỉ kiểm tra ghi mới như mục tiêu test.
- **Giới hạn và minh chứng:** MoMo Sandbox luôn ở SIMULATION, không cộng tiền thật; COD cần đủ chứng từ nhận tiền. Chưa làm phân xử tranh chấp, rút ngân hàng, xu hoặc ingestion giờ giao GHN chính xác. Code/test/tài liệu đang ở local, chưa stage thêm, commit, push hay tạo PR theo yêu cầu của Tâm.

### 2026-11-16 — Tiếp nhận tranh chấp, bằng chứng riêng tư và phản hồi hai bên

- **Người thực hiện:** Bùi Thành Tâm chốt tiếp tục backend; Codex hỗ trợ mã, kiểm thử và review.
- **Công cụ:** Codex, GitHub plugin, NestJS/TypeORM, Jest/Node/PostgreSQL local, AWS SDK đã có trong dự án.
- **Mục đích và phạm vi:** Tiếp nhận một hồ sơ mỗi order, nhiều vấn đề theo món; giữ tiền cả order, bổ sung bằng chứng một lần 24 giờ, phản hồi hai bên và SLA Admin theo lịch làm việc đã chốt. Tiếp tục PR #40, không merge.
- **Prompt chính:** “làm tiếp đi”, sau đề xuất mở hồ sơ → giữ tiền → bằng chứng → phản hồi hai bên.
- **Đầu ra AI được sử dụng:** DisputeModule, case/issue/evidence/message/notice/audit, upload bucket riêng tư và signed PUT/GET, đối chiếu HEAD, API phân quyền/serialization, worker bổ sung/SLA/gia hạn/chuyển cấp, kiểm tra hồ sơ trực tiếp tại settlement và [tài liệu API](orders/DISPUTES.md).
- **Phần tự làm hoặc đã chỉnh sửa:** Tâm đã chốt quy tắc nghiệp vụ và yêu cầu code dễ đọc; chưa ghi nhận Tâm tự review toàn bộ mã mới hoặc cấu hình/test bucket riêng tư. Không coi tag ảnh/video là nhận diện nội dung tự động.
- **Cách kiểm chứng:** Test trước triển khai và regression red/green. Full local 46 suites / 386 Jest tests cùng 22 Node tests đạt; typecheck/Nest build/lint/format đạt. Có 19 test PostgreSQL về deadline/hold/rollback/concurrency, 7 HTTP JWT/privacy và 21 unit cho evidence/storage. Test race kiểm tra clock sau chờ commerce lock. Review độc lập bản sửa không còn P1/P2; CI theo commit trên PR được báo riêng.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Phản hồi seller trễ trước worker scan có thể che trách nhiệm phản hồi; đã kiểm tra timestamp gốc thay vì chỉ tồn tại message. Lịch nghỉ khôi phục phải phân loại lại late:null theo giờ gửi gốc, không đổi nội dung. Cấu hình storage thiếu không được làm mất quota upload; kiểm tra trước khi tạo ticket. Đã có regression.
- **Giới hạn và minh chứng:** Chưa làm quyết định phân xử/xét lại, vận đơn trả/refund, email/push, malware scanning hoặc test MoMo/GHN/R2 trực tiếp. Bucket riêng tư cần operator cấu hình policy/CORS; thiếu cấu hình trả 503, không dùng bucket public. API/test/docs tiếp tục trong PR #40; không reset database dev.

### 2026-11-17 — Kết luận ban đầu của Admin theo từng vấn đề tranh chấp

- **Người thực hiện:** Bùi Thành Tâm yêu cầu làm tiếp Admin phân xử; Codex hỗ trợ triển khai, kiểm thử và review.
- **Công cụ:** Codex, GitHub plugin, NestJS/TypeORM, Jest/Node/PostgreSQL local.
- **Mục đích và phạm vi:** Lưu kết luận ban đầu bất biến theo issue, đánh giá bằng chứng và cửa sổ xét lại; tiếp tục giữ tiền đến các bước xử lý cuối cùng, không tự hoàn ví hoặc quyết toán.
- **Prompt chính:** “oke làm đi”, sau đề xuất triển khai Admin phân xử nối hồ sơ/bằng chứng/SLA hiện có.
- **Đầu ra AI được sử dụng:** DisputeAdjudicationService/Controller, decision entity/schema/type, snapshot reviewToken, outcome/responsibility, chống replay và review cũ, thông báo/deadline xét lại, central hold state AWAITING_APPEAL và [tài liệu API](orders/DISPUTE_ADJUDICATION.md).
- **Phần tự làm hoặc đã chỉnh sửa:** Tâm chốt nghiệp vụ và yêu cầu code rõ ràng; chưa ghi nhận tự review toàn bộ mã mới. Các căn cứ/assessment vẫn do Admin đối chiếu thực tế; token không tự chứng minh người xử lý đã đọc bằng chứng.
- **Cách kiểm chứng:** Test trước triển khai; 14 PostgreSQL và 4 HTTP JWT tests mới đạt. Full local 48 suites / 404 Jest tests cùng 22 Node tests đạt; typecheck, Nest build, lint, format và diff check đạt. Có race/replay, rollback, phản hồi mới sau review, hơn 100 messages, quyền Admin/privacy, deadline/lịch nghỉ và giữ tiền sau kết luận. Review độc lập bản sửa không còn P1/P2. CI theo commit được kiểm tra riêng trên PR mới.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Review chỉ ra thiếu món không thể áp REQUIRE_RETURN. Đã quan sát test fail rồi chặn, bổ sung UPHOLD_CLAIM như kết luận có căn cứ với phương án xử lý còn chờ, không suy ra miễn trả hoặc entitlement refund. Nhiều vấn đề cùng món dùng chung remedyKey; itemPrice không được cộng thành nhiều khoản hoàn.
- **Giới hạn và minh chứng:** Chưa tiếp nhận/xử lý xét lại, chốt final remedy, tạo vận đơn trả, hoàn tiền, phí hoặc rút ngân hàng. Quyết định vẫn giữ tiền cả order kể cả qua cửa sổ xét lại cho đến khi có bước thực hiện hợp lệ. Nhánh feat/dispute-adjudication từ main sau PR #40; không merge tự động hoặc reset database dev.

### 2026-11-17 — Tối ưu hóa phân quyền Shop RBAC và giảm tải round-trip mạng cho mutation API

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Antigravity (Gemini 3.8 Flash), PostgreSQL, Jest.
- **Mục đích và phạm vi:** Tối ưu hóa phản hồi API gán vai trò thành viên shop (Shop RBAC) và chuyển đổi các mutation xóa (`DELETE /cart/items/:productId`, `DELETE /products/:productId/media/:mediaId`) sang trả về trạng thái tài nguyên mới nhất (`CartView`, `ProductMediaView[]`) thay vì 204 No Content, giúp Frontend đồng bộ cache tức thì không cần invalidate fetch lại.
- **Prompt chính:** Tối ưu hóa API assign roles để trả về danh sách role đầy đủ thay vì chỉ trả về roleId; rà soát dự án tìm các API mutation trả về 204 No Content và tối ưu hóa trả về snapshot mới nhất để frontend cập nhật cache trực tiếp mà không tốn thêm round-trip mạng; kiểm chứng mã nguồn và chuẩn bị PR.
- **Đầu ra AI được sử dụng:** Cập nhật `shopRoleAssignmentSchema` để trả về danh sách role `{ id, name }`, tối ưu `ShopRoleService.assign`; cập nhật `CartService.remove` và `CartController.remove` trả về `CartView` kèm `@Serialize(cartSchema)`; cập nhật `MediaService.delete` và `MediaController.delete` trả về `ProductMediaView[]` kèm `@Serialize(mediaListSchema)`. Cập nhật unit test `MediaService.delete`.
- **Phần tự làm hoặc đã chỉnh sửa:** Định dạng schema nhất quán, loại bỏ import `HttpCode` thừa, bổ sung kiểm thử đơn vị cho media service, rà soát lint/format và kiểm tra toàn bộ pipeline kiểm thử.
- **Cách kiểm chứng:** Chạy `pnpm check` (oxlint 0 lỗi, prettier, tsc, nest build) và `pnpm test:unit` pass 100% (27/27 test suites, 228 tests).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** Nhánh `feat/shop-rbac-improvements`, PR #42 (`https://github.com/buihaiduongdev/rewear-be/pull/42`).

### 2026-11-17 — Bắt lỗi vi phạm ràng buộc cơ sở dữ liệu thay vì truy vấn SELECT tiền kiểm tra

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Antigravity (Gemini 3.8 Flash), PostgreSQL, Jest.
- **Mục đích và phạm vi:** Xóa bỏ pattern `await findOneBy`/`await exists` tiền kiểm tra trùng lặp trước khi tạo hoặc cập nhật bản ghi tại `ShopRoleService`, `CategoryService`, `UserService` và `ShopService`, thay thế bằng việc bắt trực tiếp `QueryFailedError` từ PostgreSQL (Unique Constraints `UQ_shop_roles_shop_id_name`, `UQ_categories_slug`, `UQ_users_email`, `UQ_shop_members_user`) và chuyển đổi sang `ConflictException`.
- **Prompt chính:** Triển khai PR 1 trong kế hoạch tối ưu hóa cơ sở dữ liệu: tạo helper xử lý constraint TypeORM/Postgres tập trung, refactor `ShopRoleService`, `CategoryService`, `UserService`, `ShopService` loại bỏ round-trip SELECT dư thừa, cập nhật kiểm thử đơn vị và đảm bảo 100% pass quality check.
- **Đầu ra AI được sử dụng:** Tạo `src/common/utils/database-constraint.util.ts`, đặt tên rõ ràng cho Unique Index trên entity `ShopRole`, `Category`, `User`, cập nhật `ShopRoleService.create/update`, `CategoryService.create/update`, `UserService.register/create/update`, `ShopService.create/accept`, cập nhật test suite `category.service.spec.ts`, `shop.service.spec.ts` và tạo mới `shop-role.service.spec.ts`, `user.service.spec.ts`.
- **Phần tự làm hoặc đã chỉnh sửa:** Xác định danh sách constraint cần xử lý, căn chỉnh kiểu TypeScript strict cho TypeORM EntityManager mock và rà soát lint/format.
- **Cách kiểm chứng:** Chạy `pnpm check` (oxlint 0 lỗi, prettier, tsc, nest build) và `pnpm test:unit` pass 100% (29/29 test suites, 235 tests).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** Nhánh `refactor/db-constraints`, PR #43.

### 2026-11-17 — Gom nhóm các truy vấn vòng lặp thành toán tử In trong các module thương mại

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Antigravity (Gemini 3.8 Flash), PostgreSQL, Jest.
- **Mục đích và phạm vi:** Triển khai PR 3: Loại bỏ các truy vấn lặp tuần tự (waterfall await trong vòng lặp for) tại `OrderService` (truy vấn danh mục sản phẩm khi giải phóng kho), `CodService` (kiểm tra danh mục và shop hợp lệ khi tạo đơn hàng COD) và `CodReconciliationService` (tải thông tin bản ghi collection khi đối soát remittance). Chuyển sang truy vấn hàng loạt bằng toán tử `In` kết hợp HashMap/Set để tra cứu in-memory $O(1)$.
- **Prompt chính:** Rà soát và tối ưu hóa các vị trí có vòng lặp truy vấn cơ sở dữ liệu (N+1 queries / waterfall await) trong các module commerce (`OrderService`, `CodService`, `CodReconciliationService`), gom về `manager.find({ where: { id: In(...) } })`, đảm bảo giữ nguyên logic kiểm tra và đạt 100% kiểm thử chất lượng.
- **Đầu ra AI được sử dụng:** Refactor `OrderService.stockReleaseEligibility` chuyển loop `manager.findOne(Category)` thành 1 query `In(categoryIds)`; refactor `CodService.validateStockAvailability` gom loop `Category` và `Shop` thành 2 query `In` kèm kiểm tra độ dài `length`; refactor `CodReconciliationService.loadValidatedAllocations` gom loop `manager.findOneByOrFail(CodCollection)` thành 1 query `In(orderIds)`.
- **Phần tự làm hoặc đã chỉnh sửa:** Kiểm soát thứ tự và điều kiện khóa pessimistic lock (`pessimistic_read`), giữ trọn vẹn nghiệp vụ assert/validation lỗi `ConflictException`, chạy format và toàn bộ kiểm thử chất lượng.
- **Cách kiểm chứng:** Chạy `pnpm check` (oxlint 0 lỗi, prettier, tsc, nest build) và `pnpm test:unit` pass 100% (29/29 test suites, 235 tests).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** Nhánh `refactor/batch-in-queries`.

### 2026-11-17 — Tối ưu hóa cập nhật thứ tự ảnh kéo thả bằng PostgreSQL CTE và unnest WITH ORDINALITY

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Antigravity (Gemini 3.8 Flash), PostgreSQL, Jest.
- **Mục đích và phạm vi:** Tối ưu hóa tính năng sắp xếp lại thứ tự ảnh sản phẩm (`MediaService.reorder`) và việc nén/đánh số lại thứ tự ảnh sau khi xóa (`MediaService.delete`) bằng cách thay thế việc duyệt mảng JS và N câu lệnh `UPDATE` đơn lẻ qua TypeORM bằng câu truy vấn PostgreSQL CTE kết hợp `unnest(...) WITH ORDINALITY` duy nhất, vừa validate atomic số lượng ảnh vừa cập nhật hàng loạt và trả về trạng thái mới.
- **Prompt chính:** Triển khai PR 2 theo kỹ thuật của `be-marty-demo-2`: tối ưu `MediaService.reorder` và `MediaService.delete` với CTE `unnest WITH ORDINALITY`, cập nhật unit test kiểm thử câu lệnh truy vấn hàng loạt và đảm bảo 100% pass quality check.
- **Đầu ra AI được sử dụng:** Cập nhật `MediaService.reorder` và `MediaService.delete` sử dụng `manager.query` với khối CTE `product_media_count` và `new_positions` kết hợp `unnest($1::uuid[]) WITH ORDINALITY`, cập nhật test suite `media.service.spec.ts` kiểm tra câu lệnh truy vấn CTE cho cả reorder và index compaction khi xóa ảnh (kèm xử lý thăng hạng ảnh bìa `COVER`).
- **Phần tự làm hoặc đã chỉnh sửa:** Định dạng câu lệnh CTE với đúng tên cột có quote `"ownerType"`, `"ownerId"`, `"mediaId"`, `"sortOrder"` trong PostgreSQL, căn chỉnh map view trả về.
- **Cách kiểm chứng:** Chạy `pnpm check` (oxlint 0 lỗi, prettier, tsc, nest build) và `pnpm test:unit` pass 100% (29/29 test suites, 236 tests).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** Nhánh `refactor/media-reorder-cte`, PR #44.

### 2026-11-17 — Đồng bộ PR #41 với RBAC và media mới trước merge

- **Người thực hiện:** Bùi Thành Tâm yêu cầu merge PR #41 rồi làm xét lại; Codex hỗ trợ đồng bộ và kiểm chứng.
- **Phạm vi:** Đưa main c08e17b (RBAC, mutation snapshots, constraint handling và media CTE) vào nhánh phân xử; giữ cả hai phần AI log, dùng AuthenticatedAccess/global PermissionGuard và giữ Roles ADMIN; fixture bỏ membership status đã được main loại bỏ.
- **Kiểm chứng:** Local 51 suites / 413 Jest tests và 22 Node tests đạt; typecheck, Nest build, lint/format đạt. HTTP tests vẫn từ chối buyer/Owner gọi API Admin. Không reset DB dev hoặc thay quyền Admin cho seller.
- **Giới hạn:** Đây là sửa tương thích trước merge PR #41, chưa phải triển khai xét lại. Kết quả CI của commit đồng bộ được kiểm tra riêng.

### 2026-11-17 — Xét lại tranh chấp và kết luận cuối

- **Yêu cầu của Tâm:** Merge PR #41 trước, sau đó triển khai xét lại theo các quyết định DISPUTE-APPEAL01–09. PR #41 đã merge tại `6ddfeb7`. Phần xét lại đi ở nhánh và PR riêng.
- **Phần AI hỗ trợ:** Lưu yêu cầu xét lại bất biến, chống gửi lặp, dùng liên kết riêng tư cho bằng chứng. Admin xét lại với mã kiểm tra phiên bản hồ sơ, ưu tiên người xét độc lập và ghi lý do khi cần phương án thay thế. Bổ sung khôi phục lịch xử lý, chuyển cấp SLA, kết luận cuối và khôi phục giữ tiền khi nhiều vấn đề dùng chung đơn. Tách hàm lưu và đọc lịch sử, dùng lại schema, hằng số và kiểu.
- **Kiểm chứng:** PostgreSQL local riêng và HTTP dùng JWT đạt 54 suite, 435 test Jest và 22 test Node. TypeScript, Nest build, Oxlint và Prettier đạt. Rà soát độc lập không còn phát hiện P1/P2 cần xử lý trong phạm vi xét lại.
- **Sửa sau kiểm tra:** Bỏ khai báo biến cục bộ trùng khi tách hàm đọc lịch sử rồi chạy lại 54 suite.
- **Giới hạn:** Chưa thử trực tiếp cổng thanh toán, kho lưu trữ hoặc thực thi phương án tài chính. Khi chưa có lịch, giữ thời điểm nộp gốc và phân loại lại theo hạn gốc sau xác minh. Mã bằng chứng mới chưa đủ để kết luận nội dung bằng chứng mới. PR vẫn cần sinh viên rà nghiệp vụ và mã.

### 2026-11-18 — Chuẩn hóa tài liệu nộp Bước 3: loại bỏ hardcode và bổ sung kiến trúc dự phòng

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Antigravity (Gemini 3.8 Flash).
- **Mục đích và phạm vi:** Rà soát và chuẩn hóa toàn bộ bộ tài liệu nộp Bước 3 trên Cổng Quản lý Đề tài (`COMMITMENT_STEP3.MD`, `MUC_TIEU_DE_TAI.MD`, `PHAM_VI_DE_TAI.MD`, `LIST_TASK.MD`). Loại bỏ các chi tiết hardcode nhạy cảm (tên file spec test, tên file báo cáo UAT, số lượng trạng thái đơn hàng cụ thể) và bổ sung phương án dự phòng cùng kiến trúc mở rộng cho cổng thanh toán (MoMo Sandbox với Adapter dự phòng PayOS / VNPay) và đơn vị vận chuyển (GHN Sandbox với Carrier Adapter); xóa file gộp dư thừa `PORTAL_SUBMISSION.MD` do nội dung đã được phân tách đầy đủ thành các file con độc lập.
- **Prompt chính:** Rà soát tài liệu nộp Bước 3, loại bỏ các chi tiết hardcode cụ thể tên file và trạng thái để tránh rủi ro thay đổi kỹ thuật sau này; bổ sung phương án dự phòng cho cổng thanh toán trực tuyến (PayOS, VNPay) và đơn vị vận chuyển theo mô hình Adapter Pattern; đồng bộ nhất quán giữa tất cả các văn bản nộp đề tài và loại bỏ file gộp trùng lặp.
- **Đầu ra AI được sử dụng:** Cập nhật nội dung đồng bộ trên các tài liệu tại `docs/submission_docs/`: thay thế tên file test bằng mô tả bộ kiểm thử tích hợp E2E thương mại điện tử; thay thế 9 trạng thái đơn bằng mô hình State Machine đồng bộ; bổ sung ghi chú kiến trúc Adapter dự phòng cho thanh toán và vận chuyển; cập nhật bảng task Bước 3; xóa bỏ `PORTAL_SUBMISSION.MD`.
- **Phần tự làm hoặc đã chỉnh sửa:** Đối chiếu kỹ lưỡng rubric đánh giá của Khoa CNTT — HCMUTE, kiểm tra câu từ tiếng Việt hành văn chuẩn mực, đảm bảo khớp với các cam kết kỹ thuật thực tế của hệ thống.
- **Cách kiểm chứng:** So khớp nội dung giữa `COMMITMENT_STEP3.MD`, `MUC_TIEU_DE_TAI.MD`, `PHAM_VI_DE_TAI.MD`, `LIST_TASK.MD`; kiểm tra định dạng Markdown và đường link tài liệu.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** [PR #47](https://github.com/buihaiduongdev/rewear-be/pull/47) trên branch `docs/submission-step3-standards`.

### 2026-11-19 — Bổ sung seed dữ liệu địa chỉ người mua, kho lấy hàng người bán và giỏ hàng

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity (Gemini 3.8 Flash), PostgreSQL, Jest
- **Mục đích và phạm vi:** Bổ sung seed dữ liệu cho thực thể `UserAddress` (địa chỉ nhận hàng mặc định và phụ của người dùng), `PickupLocation` (địa chỉ kho lấy hàng của các shop) và giỏ hàng `Cart`/`CartItem` cho tài khoản người mua nhằm phục vụ luồng kiểm thử Checkout, xem giỏ hàng phân nhóm theo shop, tính phí vận chuyển GHN và luồng gom hàng lấy kiện.
- **Prompt chính:** Rà soát và bổ sung seed dữ liệu địa chỉ giao nhận (UserAddress), kho lấy hàng của shop (PickupLocation) và giỏ hàng mẫu (Cart/CartItem) cho tài khoản buyer, tạo các factory tương ứng tuân thủ BaseFactory và liên kết đúng mã đơn vị hành chính Việt Nam, hỗ trợ lệnh db:reset và đảm bảo toàn bộ kiểm thử tích hợp seed và quality check vượt qua 100%.
- **Đầu ra AI được sử dụng:** Tạo `src/database/factories/user-address.factory.ts`, `src/database/factories/pickup-location.factory.ts`, `src/database/factories/cart.factory.ts`, `src/database/factories/cart-item.factory.ts`; cập nhật danh mục địa chỉ và kho trong `src/database/seeds/catalog.ts`; tích hợp khởi tạo địa chỉ, kho và giỏ hàng 3 sản phẩm thuộc 2 shop khác nhau vào `src/database/seeds/initial-data.seed.ts` và hỗ trợ cờ `--fresh` trong `src/database/seeds/seed.runner.ts`; bổ sung script `db:reset` (`pnpm seed --fresh`) trong `package.json`; bổ sung assertions kiểm chứng trong `test/integration/seed.spec.ts`.
- **Phần tự làm hoặc đã chỉnh sửa:** Tra cứu chính xác mã tỉnh/xã trong bảng đơn vị hành chính Việt Nam (`vietnam-administrative-divisions.ts`), đảm bảo tính hợp lệ của ràng buộc duy nhất một địa chỉ mặc định trên mỗi người dùng (`UQ_user_addresses_default_per_user`), một kho trên mỗi shop (`UQ_pickup_locations_shop`) và duy nhất một giỏ hàng trên mỗi người dùng (`UQ_carts_user`).
- **Cách kiểm chứng:** Chạy `pnpm check` (oxlint 0 lỗi, prettier, tsc, nest build), `pnpm test:unit` pass 29/29 suites (236 tests), chạy integration test `test/integration/seed.spec.ts` pass 100% bao gồm cả `CartService.findMine(buyer.id)`.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** [PR #48](https://github.com/buihaiduongdev/rewear-be/pull/48) trên branch `feat/seed-addresses-and-pickup-locations`.

### 2026-11-19 — Phương án hoàn tiền theo quyết định và tự động ghi có ví

- **Quyết định của Tâm:** Chọn phương án A, ghi số tiền và điều kiện thực hiện trong quyết định phân xử hoặc xét lại. Khi kết luận có hiệu lực và đủ điều kiện, hệ thống tự chạy khoản hoàn. Mã quyết định `WALLET-REFUND-DECISION-AMOUNT-01`.
- **Phần AI hỗ trợ:** Lưu phương án hoàn bất biến có thể để trống, ghi nghĩa vụ hoàn để xử lý lại được, xác nhận đúng phương án và chống hoàn trùng theo món. Tách số dư mô phỏng, khấu trừ người bán, đảo hoa hồng, xử lý ứng thiếu COD, giảm quyết toán và giới hạn dữ liệu ở API lịch sử/sự cố.
- **Kiểm chứng:** PostgreSQL riêng đạt 58 suite, 485 test Jest và 22 test Node. Có ca JWT HTTP, sai nguồn tiền, COD trước đối soát, nhận chuyển khoản một phần, đồng ý đúng khoản hoàn, trần tiền từng món, làm tròn hoa hồng, rollback, SLA và đối chiếu khoản MoMo đã thu. TypeScript, build, lint, format và kiểm tra diff đạt. Rà soát độc lập trước đợt bổ sung điều kiện nguồn tiền và miễn trả không phát hiện P1/P2 cần xử lý.
- **Sửa sau kiểm tra:** Tách chống trùng cho đồng ý của hai bên và các lần cập nhật sự cố, chặn bút toán nguồn mâu thuẫn ở khoản hoàn COD có bằng chứng. Hoàn toàn bộ có miễn trả dùng xác nhận seller, hoàn một phần cần cả hai bên. Các điều kiện tiền có test hồi quy.
- **Giới hạn:** Hồ sơ cũ thiếu phương án chưa xác định được số tiền. Kiểm hàng trả, miễn trả vì an toàn và trách nhiệm hãng vận chuyển còn chờ xử lý. Tiền mô phỏng không tăng số dư có chứng từ. Năm giây là mục tiêu vận hành thông thường. Chưa thử giao dịch thật, chạy migration production hay reset DB dev. PR vẫn chờ sinh viên review.
- **Tài liệu:** `docs/orders/DISPUTE_REFUNDS.md`, nhánh `feat/dispute-refund-execution` từ `884a98b`.

### 2026-11-20 — Trả hàng sau phân xử và xử lý ngoại lệ (tiếp tục PR #49)

- **Yêu cầu của Tâm:** Làm cả hai nhóm gồm nhãn trả, bàn giao, kiểm hàng, phản đối và ngoại lệ do an toàn, hãng vận chuyển hoặc từ chối nhận. Tiếp tục theo quyết định RETURN trên PR #49. Bắt đầu 19/11, kiểm chứng và xuất bản 20/11.
- **Phần AI hỗ trợ:** Hồ sơ trả theo món và bằng chứng riêng tư. Hạn bàn giao 5 ngày có tạm dừng/khôi phục, kiểm hàng 2 ngày làm việc và hạn phản đối 3/5 ngày có bằng chứng. Giới hạn khấu trừ theo lỗi buyer và ghi rõ ca đóng không hoàn. Vận đơn chiều trả GHN trả trước, COD bằng 0, giữ tuyến gốc và tra cứu khi kết quả chưa rõ. Lưu lịch sử lần đặt đã hủy và dùng worker có khóa thời hạn. Bổ sung xác minh hướng dẫn an toàn và hồ sơ yêu cầu bồi thường hãng.
- **Phần tiền:** Giữ trần hoàn, xác nhận và loại nguồn tiền theo phương án gốc. Buyer được hoàn theo điều kiện của hồ sơ. Khoản bồi thường hãng thực nhận mới tăng số dư khả dụng của shop. Bù trừ có chứng từ chỉ tất toán khoản phí cùng món, mã tham chiếu không được dùng lại để đối soát COD. Thu phí trả hàng chung là luồng riêng.
- **Kiểm chứng:** PostgreSQL riêng và HTTP JWT đạt 64 suite, 533 test Jest và 22 test Node. TypeScript, build, lint, format, sinh OpenAPI và kiểm tra khoảng trắng đạt. Rà soát lại phạm vi trả hàng, tiền và hãng vận chuyển không còn phát hiện P1/P2 cần xử lý.
- **Sửa sau kiểm tra:** Thêm test và sửa các ca vượt trần hoặc bỏ xác nhận, khôi phục ngoại lệ an toàn quá hạn, ghi bồi thường nhầm chiều, mã biên nhận khác hoa/thường, bàn giao bị kẹt khi tạm dừng, gia hạn khoảng tạm dừng đã hết, hồi phục mã chưa công bố đã hủy và schema ngày giờ của Swagger.
- **Giới hạn:** Phản hồi hãng và URL lưu trữ dùng dữ liệu giả lập. Chưa chạy migration production, reset DB dev hoặc chuyển khoản thật. PR #49 vẫn cần người review. Main khi đó là `884a98b`, commit cha của lượt thay đổi là `c22c161`.
- **Tài liệu:** `docs/orders/DISPUTE_RETURNS.md`, liên kết từ tài liệu hoàn tiền, xét lại, tiếp nhận và README.

### 2026-11-20 — Thanh toán toàn bộ bằng ví và rút tiền shop thủ công (tiếp tục PR #49)

- **Yêu cầu của Tâm:** Làm hai nhóm còn lại là thanh toán trọn checkout bằng ví và rút tiền shop do admin xử lý thủ công. Tiếp tục PR #49 theo các quyết định ví, checkout, payout và ngân hàng shop.
- **Thanh toán bằng ví:** Ghi sổ giữ, trừ và nhả tiền, giữ hạn đặt trước của hàng, dùng đúng tổng báo giá, tạo đơn trả trước trong cùng giao dịch DB và bắt đầu hạn 24 giờ của seller. Chặn thanh toán trùng giữa các phương thức và xử lý khoản MoMo đến muộn. Khoản hoàn giữ loại nguồn đã thu. Tiền thật và tiền mô phỏng tách riêng, bút toán cũ thiếu nguồn được lưu chờ đối chiếu.
- **Rút tiền:** Chủ shop xác nhận tài khoản nhận, hệ thống chụp lại thông tin người nhận và giới hạn một lệnh hoạt động cho mỗi shop. Phân bổ từ khoản quyết toán đủ điều kiện hoặc bồi thường đã thực nhận. Admin kiểm tra người nhận, ghi nhận đang xử lý hoặc chưa rõ kết quả, lưu bằng chứng thành công/thất bại, phí chuyển và sự cố chưa nhận. Hạn 2 ngày làm việc và mốc theo dõi 1 ngày dùng lịch đã duyệt.
- **Kế toán và phân quyền:** Tính số dư theo nguồn, khóa khoản đang rút và theo dõi nợ đã chi theo đơn. Khi hoàn buyer, đối chiếu phần tiền gốc đã khóa trong lệnh rút. Thông tin nội bộ về chuyển khoản và biên nhận chỉ mở đúng quyền. Các thao tác dịch vụ kiểm tra lại quyền Owner/Admin.
- **Kiểm chứng:** PostgreSQL riêng, JWT và OpenAPI đạt 73 suite, 569 test Jest và 22 test Node. TypeScript, build, lint, format và kiểm tra diff đạt. Rà soát mã không ghi nhận P1/P2 cụ thể trong phạm vi. Kết quả chạy thực tế lấy từ bộ test.
- **Sửa sau kiểm tra:** Bổ sung kiểu cột TypeORM `varchar`, xử lý giữ nguồn sau khi chốt mất hàng, sửa biến đổi dữ liệu làm Swagger lỗi và sửa test tiền hủy Sandbox. Tách fixture sai tiền khỏi ca kiểm địa chỉ bị sửa, giữ kiểm tra tiền không hợp lệ.
- **Giới hạn:** Bút toán cũ mơ hồ cần đối soát thủ công. Xóa tài khoản nhận vẫn lưu bản chụp của lệnh cũ và chặn bắt đầu lệnh chờ dùng tài khoản đã xóa. Chưa thu phí trả hàng chung, làm xu, migration production hoặc chuyển khoản thật. Chưa thử MoMo/GHN/kho thật hay reset DB dev. PR vẫn cần sinh viên review.
- **Tài liệu:** `docs/orders/WALLET_CHECKOUT_AND_PAYOUTS.md`. Commit cha `b98a047`, kiểm tra main tại `884a98b` trước lúc xuất bản.

### 2026-11-20 — Triển khai module Danh sách yêu thích (Wishlist) và khôi phục endpoint shop memberships

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity (Gemini 3.8 Flash), PostgreSQL, Jest
- **Mục đích và phạm vi:** Triển khai module Wishlist hoàn chỉnh cho phép người mua lưu các sản phẩm yêu thích độc lập với giỏ hàng; khôi phục endpoint tra cứu danh sách shop mà người dùng hiện tại đang tham gia phục vụ thiết lập kho lấy hàng và phân quyền người bán; chuẩn hóa tham số OpenAPI cho phân quyền shop role.
- **Prompt chính:** Triển khai module Wishlist theo kiến trúc module-first của NestJS với entity WishlistItem, các API xem danh sách, thêm và xóa sản phẩm yêu thích; khôi phục endpoint tra cứu danh sách shop của người dùng hiện tại; cập nhật unit test và đảm bảo 100% kiểm thử chất lượng vượt qua.
- **Đầu ra AI được sử dụng:** Tạo entity `WishlistItem`, Zod schema, `WishlistService`, `WishlistController` và đăng ký `WishlistModule`; bổ sung endpoint `findMyMemberships` trong `ShopController` và schema `shopMembershipListSchema`; cập nhật unit test `wishlist.service.spec.ts` và integration test `seed.spec.ts`.
- **Phần tự làm hoặc đã chỉnh sửa:** Định hướng ranh giới nghiệp vụ độc lập giữa Wishlist và Cart, kiểm soát validation ràng buộc khóa ngoại sản phẩm và phân quyền người dùng JWT.
- **Cách kiểm chứng:** Chạy `pnpm check` (oxlint, prettier, tsc, nest build) đạt 0 lỗi, `pnpm test:unit` và `test/integration/seed.spec.ts` pass 100%.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** [PR #50](https://github.com/buihaiduongdev/rewear-be/pull/50) trên branch `feat/wishlist`.

### 2026-11-20 — Chuẩn hóa các máy trạng thái nghiệp vụ và quy tắc khả dụng bằng XState

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity (Gemini 3.8 Flash), XState v5, Jest
- **Mục đích và phạm vi:** Tái cấu trúc các logic trạng thái phân mảnh và điều kiện lồng nhau (khả dụng sản phẩm, vòng đời duyệt bài đăng, quy trình xử lý đơn hàng) thành các máy trạng thái hữu hạn (Finite State Machine) chuẩn XState đặt trong thư mục `machines/` của từng module, đảm bảo tính nhất quán và ngăn chặn nhảy cóc trạng thái trái phép.
- **Prompt chính:** Rà soát và chuyển đổi các điều kiện logic trạng thái lồng nhau sang máy trạng thái hữu hạn sử dụng thư viện XState; xây dựng product-availability machine, product-lifecycle machine và order-fulfillment machine theo chuẩn best practices của XState; tích hợp vào CartService và WishlistService, bổ sung bộ unit test và đảm bảo toàn bộ kiểm thử chất lượng vượt qua.
- **Đầu ra AI được sử dụng:** Cài đặt `xstate`; tạo `src/modules/product/machines/product-availability.machine.ts`, `src/modules/product/machines/product-lifecycle.machine.ts`, `src/modules/order/machines/order-fulfillment.machine.ts`; cập nhật `src/modules/cart/cart.service.ts` và `src/modules/wishlist/wishlist.service.ts`; tạo các bộ kiểm thử đơn vị `test/unit/modules/product/product-availability.machine.spec.ts`, `test/unit/modules/product/product-lifecycle.machine.spec.ts`, `test/unit/modules/order/order-fulfillment.machine.spec.ts`.
- **Phần tự làm hoặc đã chỉnh sửa:** Định hướng loại bỏ lớp abstraction trung gian không cần thiết, tổ chức chuẩn thư mục `machines/` theo khuyến nghị của Stately, kiểm soát chặt chẽ các guards nghiệp vụ (hạn chót xác nhận đơn 24h, đếm ngược 72h khiếu nại, trạng thái shop/danh mục) và bảo toàn 100% hợp đồng API hiện có.
- **Cách kiểm chứng:** Chạy `pnpm check` (oxlint, prettier, tsc, nest build) đạt 0 lỗi, `pnpm test:unit` pass 100% 33 suites (274 tests).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Đề xuất ban đầu bọc thêm một tầng `.policy` bên ngoài machine gây dư thừa tầng trung gian; đã tinh gọn trực tiếp theo chuẩn XState.
- **Minh chứng:** [PR #51](https://github.com/buihaiduongdev/rewear-be/pull/51) trên branch `refact/app-state-machines`.

### 2026-11-20 — Xác minh phí vận chuyển và khoản phải thu theo nguồn (tiếp tục PR #49)

- **Yêu cầu của Tâm:** Làm nhóm phí và công nợ có xác minh, theo quyết định phí hủy/từ chối COD, khấu trừ shop, lỗi đóng gói và phí trả hàng. Tiếp tục trên PR #49.
- **Phần AI hỗ trợ:** Lưu phiên bản chính sách được thông báo trước và xác nhận của buyer/chủ shop cho mỗi phương thức. Đối chiếu hóa đơn/vận đơn, lưu thông báo và hàng chờ admin. Hạn thanh toán 72 giờ cho buyer, 7 ngày cho shop, một lần phản đối có căn cứ và 2 ngày làm việc để xét. Bỏ qua khoản buyer không thể thu vì quá nhỏ, gom khoản nhỏ của shop và giữ hạn đã có.
- **Thanh toán và kế toán:** Thu đủ qua ví buyer hoặc MoMo Sandbox riêng, giữ khóa khi chưa rõ kết quả, hoàn phần thu thừa theo nguồn sau tranh chấp đồng thời và chặn lấy khoản thu từ checkout khác. Bù trừ chỉ trong đúng shop và loại số dư, giữ nguyên khoản tiền đã khóa ký quỹ hoặc rút. Khi bù sai, ghi nguồn `FEE_CORRECTION` và giữ dấu vết dòng tiền ban đầu. Dữ liệu phí vận đơn cũ được nhập một lần. Nếu hãng bù sau khi đã thu tiền, sinh bút toán điều chỉnh theo nguồn tiền gốc. Hạn chế phí chỉ ảnh hưởng đơn COD mới.
- **Kiểm chứng trước đồng bộ main:** 83 suite, 632 test Jest trên PostgreSQL riêng `rewear_test` và 22 test Node. Có HTTP JWT/OpenAPI, hóa đơn, xác nhận lặp, cạnh tranh nguồn tiền, phí nhỏ, mốc điều chỉnh, cô lập lỗi và DTO riêng tư. TypeScript, build, lint, format và kiểm tra khoảng trắng đạt. Rà soát phát hiện thiếu kiểm tra trần hóa đơn; test hồi quy thất bại trước khi sửa. Sau đó sửa thêm mốc phí nhỏ và cô lập hoàn tiền lỗi.
- **Đồng bộ:** Main tiến tới `341c9f4` sau PR #50 và #51. Vì Git từ shell mất kết nối GitHub, đối tượng Git được nhập và kiểm tra mã băm qua công cụ GitHub. Đã ghép nhật ký, module phí/yêu thích, state machine, seed và lockfile. Main mới cần `xstate@5.33.4`, còn registry bị chặn `EACCES`. Kết quả cài đặt/build/test sau đồng bộ lấy từ CI. Lint, format và diff local sau ghép đạt.
- **Giới hạn:** Hồ sơ cũ thiếu xác nhận hoặc vận đơn chờ đối soát. Theo tài liệu MoMo tại thời điểm đó, khoản hoàn gốc dưới 1.000 đồng giữ trạng thái `REVIEW`, tạo sự cố với mục tiêu phản hồi 4 giờ. Chưa chạy giao dịch thật, migration production, sửa dữ liệu lịch sử hoặc reset DB dev. Sinh viên review qua PR.
- **Tài liệu:** `docs/orders/FEES_AND_DEBT.md`. [Tài liệu MoMo đã đối chiếu ngày 20/11/2026](https://developers.momo.vn/v3/docs/payment/api/payment-api/refund/). Commit cuối nối `8e90fbd` với main `341c9f4`.

### 2026-11-21 — Xu mua hàng và đánh giá shop từ giao dịch xác minh

- **Yêu cầu của Tâm:** Merge PR #49 rồi làm hai nhóm còn lại. PR #49 merge tại `b652b073` sau CI đạt 87 suite, 670 test Jest và 22 test Node. Phần xu và đánh giá đi ở nhánh `feat/coins-and-shop-ratings`.
- **Xu:** Chọn số xu ở checkout, giữ/trừ theo nguồn, chia phần dư theo món, thu đúng tiền ròng và bảo vệ khoản COD đã giữ. Chiết khấu do sàn tài trợ giữ giá trị hàng và hoa hồng seller, có bút toán trừ xu. Hoàn hủy theo loại ví gốc. Thưởng sau khi có căn cứ giao hàng đủ 72 giờ và xử lý xong tranh chấp. Bổ sung khôi phục thưởng sau hoàn trễ, thông báo và kiểm soát ngân sách, người nhận, điều chỉnh.
- **Đánh giá:** Một đánh giá giữa buyer và shop đủ điều kiện, lưu lịch sử sửa, phân biệt bản mô phỏng, phân quyền trả lời và kiểm duyệt từng phần. Tệp gắn với người tải, kiểm tra hoàn tất bất biến và chỉ cấp quyền tải tệp đính kèm còn hiển thị.
- **Sửa sau review:** Sửa làm tròn theo đơn, thiếu căn cứ thu tiền trong hủy MoMo, thu hồi thưởng bị kẹt bởi khiếu nại mở sau, thiếu thông báo và chi phí khuyến mãi cũ khi nhả lượt giữ. Báo cáo dùng cùng một bản chụp dữ liệu.
- **Kiểm chứng:** Đã chạy test mục tiêu xu/đánh giá/hoàn trên `rewear_test` và unit test. Build, typecheck và test toàn ứng dụng chờ CI do main mới thiếu `xstate` và registry bị chặn. MoMo, GHN và kho riêng dùng giả lập. Chưa chạy giao dịch thật hoặc reset DB dev.
- **Tài liệu:** `docs/orders/COINS_AND_SHOP_RATINGS.md`. PR cần sinh viên review.

### 2026-11-21 — Tối ưu hóa các cột tìm kiếm sản phẩm và bổ sung tìm kiếm theo tên Shop

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity (Gemini 3.8 Flash)
- **Mục đích và phạm vi:** Tối ưu hóa hiệu năng truy vấn tìm kiếm sản phẩm tại backend, loại bỏ quét chuỗi văn bản dài trên cột description để tránh làm chậm database và giảm nhiễu kết quả tìm kiếm. Giữ các cột tìm kiếm trực tiếp có index gồm `title` và `brand`.
- **Prompt chính:** Rà soát cấu hình tìm kiếm trong PRODUCT_PAGINATION_CONFIG, loại bỏ description khỏi searchableColumns để tránh Full Table Scan và giảm delay khi tìm kiếm; tối ưu hóa các cột tìm kiếm và đảm bảo toàn bộ kiểm thử chất lượng vượt qua.
- **Đầu ra AI được sử dụng:** Cập nhật `src/modules/product/pagination.config.ts`.
- **Phần tự làm hoặc đã chỉnh sửa:** Đánh giá ảnh hưởng hiệu năng của toán tử ILIKE trên trường TEXT và kiểm tra tính tương thích query builder của nestjs-paginate.
- **Cách kiểm chứng:** Chạy `pnpm check` (oxlint 0 lỗi, prettier check, tsc, nest build) pass 100%, `pnpm test` (100 test suites, 755 tests) pass 100%.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Ban đầu AI đề xuất cấu hình `shop.name` vào `searchableColumns` mà không cấu hình relations trong nestjs-paginate khiến query builder tìm bảng `product_shop_rel` gây lỗi 500 khi gọi `/api/products?search=...`. Đã phát hiện qua CI e2e test và sửa lại `searchableColumns: ['title', 'brand']`.
- **Minh chứng:** PR #56, branch `refact/optimize-product-search-columns`.

### 2026-11-22 — Bổ sung trường logoUrl vào Shop entity và tích hợp trả về logo Shop trong API Product/Cart/Wishlist

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity (Gemini 3.8 Flash)
- **Mục đích và phạm vi:** Chuẩn hóa cơ sở dữ liệu và API cho phép lưu trữ và trả về logo Shop chính thức từ backend, loại bỏ hoàn toàn cơ chế lưu logo tạm bợ bằng localStorage phía client.
- **Prompt chính:** Cập nhật trực tiếp trường logoUrl vào Shop entity không cần viết migration, đồng bộ các schema request/response của Shop và trả về logoUrl của shop trong API sản phẩm, giỏ hàng và danh sách yêu thích.
- **Đầu ra AI được sử dụng:**
  - Cập nhật `src/modules/shop/entities/shop.entity.ts`: thêm cột `logoUrl: string | null` (varchar 2048, nullable).
  - Cập nhật `src/modules/shop/schemas/shop.schema.ts` và `src/modules/shop/schemas/shop-input.schema.ts`: thêm `logoUrl` vào input và output response của Shop.
  - Cập nhật `src/modules/shop/shop.service.ts`: lưu `logoUrl` khi tạo và cập nhật shop.
  - Cập nhật `src/modules/product/schemas/product.schema.ts`: trả kèm `logoUrl` trong object `shop` của mỗi sản phẩm.
  - Đồng bộ `cart.service.ts`, `wishlist.service.ts`, `shop.factory.ts` và cập nhật các unit test tương ứng.
- **Phần tự làm hoặc đã chỉnh sửa:** Đảm bảo tính tương thích ngược, giá trị mặc định là `null` khi shop chưa có logo.
- **Cách kiểm chứng:** Chạy `pnpm check` (oxlint 0 lỗi, prettier check, tsc, nest build) pass 100%, `pnpm test:unit` pass 100% 56 test suites (406 tests).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #56, branch `refact/optimize-product-search-columns`.

### 2026-11-21 — Thông báo tập trung và hàng đợi email sự kiện quan trọng

- **Yêu cầu của Tâm:** Sau PR #52, triển khai thông báo trong ứng dụng và email quan trọng theo `NOTIF-SESSION-01` trên nhánh `feat/central-notifications`.
- **Phần AI hỗ trợ:** Ghi thông báo và yêu cầu gửi email trong giao dịch dữ liệu; kiểm tra gửi lặp, phân trang/đọc theo người nhận, kiểm tra quyền shop/Admin hiện tại. Đồng bộ nguồn từ đơn, lời mời, khiếu nại, phí, vận đơn, xu và đánh giá. Giữ kết quả duyệt sản phẩm trung gian, tránh gửi lại email lịch sử, giới hạn dữ liệu đích và chế độ mô phỏng.
- **Email:** Công việc dùng `SKIP LOCKED`, giới hạn thử lại, kiểm tra quyền trước khi gửi, Message-ID ổn định và liên kết yêu cầu đăng nhập. SMTP dùng giả lập. Nguồn sự kiện duyệt mở shop vẫn được ghi là chưa có.
- **Rà soát:** Sửa điều hướng tranh chấp và bổ sung loại mô phỏng còn thiếu của vận đơn. Có test hồi quy PostgreSQL. Chưa xác nhận sinh viên phê duyệt PR.
- **Kiểm chứng:** Test mục tiêu PostgreSQL/unit, lint, format và chẩn đoán kiểu. Build toàn ứng dụng chờ CI vì local thiếu `xstate`. Test DB chạy tuần tự trên `rewear_test`.
- **Tài liệu:** `docs/orders/NOTIFICATIONS.md` và `docs/superpowers/plans/2026-11-21-central-notifications.md`.

### 2026-11-21 — Backend trò chuyện giữa người mua và cửa hàng

- **Yêu cầu của Tâm:** Làm nhóm chat theo `CHAT-SESSION-01..03`. Mỗi buyer và shop có một hội thoại, hỗ trợ text, ảnh, video và thẻ ngữ cảnh. Video chat có thể nhập vào bằng chứng khiếu nại. Nhánh `feat/buyer-shop-chat` mở PR riêng.
- **Phần AI hỗ trợ:** Kiểm tra người tham gia và quyền `chat.manage`. Chống tạo trùng hội thoại/gửi lặp, lưu thứ tự tin và trạng thái đọc, giới hạn truy vấn lịch sử. Server xây dữ liệu thẻ ngữ cảnh và giới hạn dữ liệu theo quyền. Hội thoại cũ vẫn dùng để hỗ trợ khi shop ngừng bán, chặn mở chat với shop của mình.
- **Tệp và bằng chứng:** Cấp ticket PUT riêng tư, kiểm tra HEAD/ETag, đính kèm một lần và cấp link đọc theo quyền. Chỉ nhập bằng chứng khi khớp bên, đơn và thời hạn, giữ dấu vết nguồn. Thông báo dùng đích chat, tránh đưa nội dung tin nhắn hoặc gửi email từng tin.
- **Rà soát và kiểm chứng:** Rà soát độc lập làm rõ hành vi chat của shop ngừng bán, chưa ghi nhận blocker. Đã chạy test mục tiêu chat/media/thông báo trên `rewear_test`, kiểm tra OpenAPI, lint và kiểu. Build toàn ứng dụng chờ CI do thiếu `xstate`; dùng kho giả lập.
- **Tài liệu:** `docs/orders/CHAT.md` và `docs/superpowers/plans/2026-11-21-buyer-shop-chat.md`.

### 2026-11-21 — Theo dõi cửa hàng và bảng tin sản phẩm mới

- **Yêu cầu của Tâm:** Làm theo `WISHLIST-FOLLOW-SESSION-01`, giữ riêng danh sách shop theo dõi theo tài khoản và xem sản phẩm mới. Tách khỏi danh sách yêu thích, uy tín và danh tính người theo dõi công khai. Nhánh `feat/follow-shops` đi ở PR riêng.
- **Phần AI hỗ trợ:** Quan hệ người dùng/shop duy nhất, PUT/DELETE chống lặp, API trạng thái và danh sách cho tài khoản đang hoạt động. Shop ngừng hoạt động vẫn bỏ theo dõi được, chặn theo dõi mới, giữ ngày theo dõi gốc khi gửi lặp. Bảng tin phân trang, sắp xếp ổn định, kiểm tra shop/danh mục/sản phẩm/giá/kiểm duyệt và loại ảnh bìa lỗi thời.
- **Rà soát và kiểm chứng:** Rà soát độc lập chưa thấy lỗi quan trọng trong phạm vi. Đạt 5 test PostgreSQL và 2 test schema/OpenAPI. HTTP/build/typecheck toàn dự án chờ CI vì local thiếu `xstate`. Dùng DB `rewear_test`, chưa gọi dịch vụ ngoài.
- **Tài liệu:** `docs/orders/SHOP_FOLLOWS.md` và `docs/superpowers/plans/2026-11-21-follow-shops.md`. Frontend đi riêng.

### 2026-11-22 — Bổ sung dữ liệu seed cho đơn hàng và tương tác

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Codex (OpenAI)
- **Mục đích và phạm vi:** Bổ sung dữ liệu phát triển cho đơn COD, danh sách yêu thích, theo dõi shop, hội thoại và thông báo.
- **Prompt chính:** Bổ sung dữ liệu seed còn thiếu, tổ chức theo pattern factory hiện có và đồng bộ đơn COD với luồng nghiệp vụ.
- **Đầu ra AI được sử dụng:** Factory cho các entity mới, dữ liệu seed liên kết checkout và đơn COD, tương tác buyer–shop và kiểm thử PostgreSQL.
- **Phần tự làm hoặc đã chỉnh sửa:** Người dùng yêu cầu dùng pattern factory hiện có và kiểm tra sự đồng bộ với luồng COD.
- **Cách kiểm chứng:** `pnpm check` và test seed PostgreSQL đạt; test đơn seed xác nhận, từ chối và trả sản phẩm về trạng thái bán được. `pnpm test` có 790 test đạt, 7 test thuộc fee lifecycle thất bại; chạy riêng suite này trên origin/main sạch tái hiện cùng 7 lỗi.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Bản seed đầu thiếu event PLACED và đặt thời hạn giữ sản phẩm khác luồng COD; đã sửa và thêm kiểm thử.
- **Minh chứng:** PR #57, branch `feat/seed-commerce-data`; PR ghi rõ 7 test lỗi đã tái hiện trên origin/main.

### 2026-11-22 — Làm mới dữ liệu seed sản phẩm

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Codex (OpenAI)
- **Mục đích và phạm vi:** Cải thiện dữ liệu sản phẩm mẫu và ảnh minh họa cho trang mua sắm.
- **Prompt chính:** Cập nhật seed sản phẩm thực tế hơn, mô tả đầy đủ hơn và chỉ dùng ảnh trang phục, phụ kiện không có người.
- **Đầu ra AI được sử dụng:** Nội dung, màu, size và số đo theo loại sản phẩm; thay ảnh váy; bỏ các góc ảnh lặp và cập nhật sản phẩm trong đơn seed.
- **Phần tự làm hoặc đã chỉnh sửa:** Người dùng yêu cầu ảnh không có người và nội dung đủ để xem tổng quan.
- **Cách kiểm chứng:** Đối chiếu schema và ảnh nguồn; `git diff --check`. Không chạy test hoặc reset cơ sở dữ liệu theo yêu cầu người dùng.
- **Giới hạn:** Các sản phẩm là dữ liệu minh họa; sáu ảnh được dùng lặp theo danh mục. Dữ liệu cũ chỉ thay đổi khi chạy lại seed fresh.
- **Nguồn ảnh váy:** [mdreza jalali, Unsplash](https://unsplash.com/photos/blue-floral-dress-hanging-on-a-rack-outdoors-clothesline-2EKY6Nrm6cQ).
- **Minh chứng:** branch `buihaiduongdev/seed-catalog-refresh`.

### 2026-11-22 — Bổ sung tài liệu và sửa định dạng PR seed

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Codex (OpenAI)
- **Mục đích và phạm vi:** Cập nhật tài liệu đang chỉnh sửa, bỏ qua dữ liệu Terraform cục bộ và sửa lỗi định dạng trong PR seed.
- **Prompt chính:** Đưa tài liệu chưa commit vào PR seed, thêm quy tắc ignore Terraform và xử lý lỗi format của CI.
- **Đầu ra AI được sử dụng:** Sao chép tài liệu tiến độ từ checkout chính, thêm quy tắc ignore thư mục Terraform và định dạng lại hai file seed.
- **Phần tự làm hoặc đã chỉnh sửa:** Người dùng yêu cầu giữ tài liệu hiện có và không đưa dữ liệu Terraform cục bộ lên PR.
- **Cách kiểm chứng:** Đối chiếu nội dung tài liệu với bản local; kiểm tra quy tắc Git ignore, Prettier trên hai file lỗi và `git diff --check`. Không chạy test theo yêu cầu người dùng.
- **Minh chứng:** PR #60; branch `buihaiduongdev/seed-catalog-refresh`.

### 2026-11-22 — Báo cáo vi phạm sản phẩm và cửa hàng

- **Yêu cầu của Tâm:** Triển khai theo `REPORT-SESSION-01`. Tạo nhánh `feat/violation-reports` và PR riêng.
- **Phần AI hỗ trợ:** Hồ sơ riêng của người báo cáo đang hoạt động, danh mục lý do, ticket ảnh bất biến của chủ tệp và ngữ cảnh gắn với đơn của họ. Chống gửi và bổ sung trùng, phân trang hàng chờ, nhận xử lý theo phiên bản, quyết định và ghi chú riêng của Admin. Hồ sơ đã đóng bất biến và giới hạn quyền xem.
- **Nghiệp vụ:** Chính sách đình chỉ dùng chung giữ trạng thái ACTIVE/HIDDEN và kiểm tra phiên bản duyệt, giữ nguyên hàng HELD/SOLD. Vô hiệu hóa shop dùng guard hiện có. Báo cáo, hành động, nhật ký và thông báo cùng giao dịch dữ liệu. Phạm vi là kiểm duyệt báo cáo.
- **Kiểm chứng:** Rà soát độc lập chưa thấy vấn đề quan trọng. Đạt 9 test tích hợp PostgreSQL và 9 unit test schema/Product, chạy lint và thêm HTTP/OpenAPI test. Build/typecheck toàn ứng dụng chờ CI vì local thiếu `xstate`. Dùng DB test và kho giả lập.
- **Tài liệu:** `docs/orders/VIOLATION_REPORTS.md`. Frontend đi riêng.

### 2026-11-22 — Thu hồi khoản hoàn ví thừa có xác minh và xử lý phản đối

- **Yêu cầu của Tâm:** Làm nhóm xử lý hoàn ví thừa theo `WALLET-REFUND-EXCESS-VERIFY-01` và các quyết định `WALLET-EXCESS-*`. Tạo nhánh `feat/wallet-excess-recovery`.
- **Phần AI hỗ trợ:** Admin đối chiếu khoản hoàn gốc và số đáng được hoàn, giữ nguyên bút toán lịch sử. Ghi riêng khoản thu và trả, chỉ thu từ nguồn khả dụng phù hợp và chặn số dư âm. Khoản hoàn mới bù nghĩa vụ hợp lệ cũ nhất đúng một lần, tách tiền có bằng chứng và tiền mô phỏng.
- **Phản đối và thanh toán:** Phản đối trong 7 ngày, xét trong 2 ngày làm việc theo lịch, cập nhật chuyển cấp sau một ngày. Có bổ sung bằng chứng, rút phản đối, hiệu chỉnh theo phiên bản và trả lại nguồn gốc tự động. Luồng Sandbox xử lý yêu cầu lặp, sai lệch, chồng lấn và kết quả mơ hồ. Không phát sinh gọi MoMo thật trong kiểm thử.
- **Rà soát:** Sửa trạng thái chuyển cấp sau quyết định mới và lọc khoản hoàn đã hoàn tất khỏi hàng sự cố đang mở. Hai ca có test hồi quy.
- **Kiểm chứng:** Chạy test PostgreSQL của thu hồi/khiếu nại/phí, schema/OpenAPI, lint, format và kiểm tra kiểu mục tiêu. Toàn ứng dụng chờ CI vì thiếu `xstate` ở local. Chưa reset DB dev, gửi SMTP hoặc thử giao dịch thật.
- **Tài liệu:** `docs/orders/WALLET_EXCESS_RECOVERY.md`. Frontend và xác minh tài khoản Sandbox đi riêng.

### 2026-11-24 — Kết nối GHN Shop cho địa chỉ lấy hàng và quản lý logo shop

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity (Gemini 3.8 Flash)
- **Mục đích và phạm vi:** Triển khai cơ chế liên kết địa chỉ lấy hàng người bán với GHN Shop ID (`GhnShopClient`), hỗ trợ admin đối soát trạng thái kết nối, cập nhật endpoint upload logo shop và tối ưu hóa runner seed đơn hàng demo.
- **Prompt chính:** Hoàn thiện tích hợp kết nối GHN Shop cho địa chỉ lấy hàng của người bán, thêm API đối soát cho Admin, tích hợp tải lên logo shop qua storage ticket, cập nhật kiểm thử unit/integration và tạo PR.
- **Đầu ra AI được sử dụng:** Các controller/service `GhnConnectionAdminController`, `GhnShopClient`, `ShopLogoController`, `ShopLogoService`, cập nhật entity `PickupLocation`, snapshot GHN shop vào `Shipment`/`ReturnBooking`, mở rộng `seed.runner.ts` hỗ trợ `--orders-only`, và bổ sung bộ kiểm thử liên quan.
- **Phần tự làm hoặc đã chỉnh sửa:** Sửa lỗi mock trong unit test `return-booking.spec.ts` và `shop-logo.service.spec.ts`, xác nhận quy tắc chuyển đổi trạng thái kết nối và nghiệm thu toàn bộ kiểm thử.
- **Cách kiểm chứng:** Chạy `pnpm check` (Oxlint 0 lỗi, Prettier format 100%, tsc noEmit, nest build) đạt; 64 unit test suites (424 tests) và 23 Node payment tests pass 100%.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Phát hiện mock thiếu `db.getRepository` trong test logo và thiếu `accountId` trong `ReturnBookingService.refresh` test; đã sửa và kiểm thử pass.
- **Minh chứng:** PR #62; branch `buihaiduongdev/ghn-pickup-shops`.

### 2026-11-24 — Tái cấu trúc mô hình địa chỉ 3 cấp và tối ưu hóa tính cước GHN

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity (Gemini 3.8 Flash)
- **Mục đích và phạm vi:** Chuyển đổi toàn bộ hệ thống địa chỉ (người dùng, điểm lấy hàng, checkout) từ mô hình 2 cấp sang chuẩn 3 cấp hành chính Việt Nam (Tỉnh/Thành phố, Quận/Huyện, Phường/Xã) tương thích chuẩn GHN; loại bỏ khớp chuỗi mờ khi tính cước và sửa lỗi xung đột mã đơn hàng trong kiểm thử tích hợp.
- **Prompt chính:** Tái cấu trúc hệ thống địa chỉ về mô hình 3 cấp thống nhất, kết nối trực tiếp mã tỉnh, huyện, xã với API GHN mà không cần form nhập địa chỉ riêng biệt cho đơn vị vận chuyển, sửa lỗi trùng orderCode trong các kiểm thử tích hợp và đồng bộ mã nguồn.
- **Đầu ra AI được sử dụng:** Cập nhật `AdministrativeDivisionModule` với 3 cấp và dữ liệu snapshot dự phòng, cập nhật các entity/schema `UserAddress`, `PickupLocation`, `CheckoutAddress`, loại bỏ resolve chuỗi trong `GhnSandboxAdapter` và truyền thẳng mã địa bàn, cập nhật các integration test bị trùng mã đơn hàng.
- **Phần tự làm hoặc đã chỉnh sửa:** Định nghĩa cấu trúc snapshot hành chính chuẩn, kiểm thử trực tiếp API tính cước GHN sandbox đảm bảo response 200, rà soát và cô lập các trường hợp clone đơn hàng trong test suite.
- **Cách kiểm chứng:** Chạy `pnpm check` (Oxlint 0 warnings/errors, Prettier check pass, TypeScript noEmit pass, Nest build pass), chạy unit test administrative-division, ghn-sandbox và payment core pass 100%.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Lệnh gọi API GHN preview ban đầu thiếu tiền tố địa bàn dẫn đến lỗi 400; đã phát hiện và chuẩn hóa truyền đầy đủ `from_district_id`, `from_ward_code`, `to_district_id`, `to_ward_code`.
- **Minh chứng:** PR #62; branch `buihaiduongdev/ghn-pickup-shops`.

### 2026-11-24 — Thiết lập hạ tầng AWS EC2, ECR và quy trình CD tự động qua GitHub Actions

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity (Gemini 3.8 Flash)
- **Mục đích và phạm vi:** Thiết lập toàn bộ hạ tầng IaC bằng Terraform trên AWS (EC2 ARM64 t4g.micro, ECR, IAM OIDC Role, Security Group), cấu hình Docker môi trường chạy PostgreSQL 16 và backend NestJS, thiết lập Nginx reverse proxy và pipeline tự động build/deploy backend lên EC2 qua GitHub Actions khi phát hành bản phát hành (release tag) hoặc trigger thủ công.
- **Prompt chính:** Khởi tạo hạ tầng backend trên AWS bằng Terraform, đóng gói backend vào container Docker, thiết lập Nginx trên EC2 chuyển tiếp cổng 80 vào ứng dụng, cấu hình OIDC xác thực GitHub Actions không dùng static keys và xây dựng quy trình CI/CD triển khai an toàn theo chuẩn đồ án tốt nghiệp.
- **Đầu ra AI được sử dụng:** Các file cấu hình Terraform (`main.tf`, `variables.tf`, `outputs.tf`), `Dockerfile`, `.dockerignore`, workflow GitHub Actions `.github/workflows/deploy.yml` và tài liệu hướng dẫn hạ tầng `terraform/README.md`.
- **Phần tự làm hoặc đã chỉnh sửa:** Cấu hình biến môi trường production, thiết lập OIDC trust policy liên kết repository GitHub, kiểm thử trực tiếp việc kéo image từ ECR trên EC2 thông qua IAM role và seed dữ liệu ban đầu cho database.
- **Cách kiểm chứng:** Chạy `pnpm check` (Oxlint 0 lỗi, Prettier, tsc, build) đạt; kiểm tra HTTP endpoint `/api/docs` trên IP EC2 công khai trả về mã 200; kết nối database PostgreSQL nội bộ thành công và chạy seed dữ liệu đầy đủ.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Lệnh cài đặt dependencies trong Docker ban đầu kích hoạt script husky gây lỗi thiếu binary; đã bổ sung cờ `--ignore-scripts` để hoàn tất build production.
- **Minh chứng:** PR #63, branch buihaiduongdev/ec2-deployment.
### 2026-11-23 — Hồ sơ mở shop và xác minh chủ shop bằng tài liệu riêng tư

- **Yêu cầu của Tâm:** Xác minh chủ shop trong hồ sơ mở shop theo `ACCOUNT-01/02`, `SELLER-REG-01..09`, `SHOP-VERIFY-SESSION-01`, `SHOP-OWNER-KYC-01` và quy tắc ngân hàng. Nhánh `feat/shop-owner-kyc` mở PR riêng.
- **Phần AI hỗ trợ:** Shop mới ở `PENDING` đến khi Admin duyệt đúng phiên bản. PATCH hồ sơ chịu cùng điều kiện duyệt. Server lưu bản chụp định danh, shop, kho, ngân hàng và tài liệu. Có lịch sử bất biến, chống gửi lặp, yêu cầu bổ sung và nộp lại, giới hạn dữ liệu công khai/riêng tư. Chủ shop được xác nhận người nhận thay thế và tài khoản giữ trạng thái xác minh hiện có.
- **Quyền riêng tư:** Tệp riêng tư cần HEAD/ETag, quyền đọc thuộc Owner/Admin hiện tại và tải theo tệp đính kèm. Kiểm tra tuổi tối thiểu 18 tuổi, hạn giấy tờ lúc nộp/lúc duyệt, giấy tờ trùng và lưu kết quả đối chiếu thủ công. Thông báo không chứa thông tin định danh/ngân hàng.
- **Rà soát:** Phát hiện tình huống thu hồi quyền trong lúc duyệt. Khóa đọc bản ghi Admin/Owner đến khi giao dịch hoàn tất, test PostgreSQL thất bại trước sửa rồi đạt. Cập nhật hồ sơ/kho dùng chung khóa để bảo vệ bản chụp.
- **Kiểm chứng:** Dùng `rewear_test` và kho giả lập cho quyền kích hoạt/bán, tuổi/hết hạn, duyệt lặp, bản chụp cũ, quyền tệp, thu hồi quyền, schema và HTTP. Build toàn ứng dụng chờ CI do thiếu `xstate` local. Chưa tải giấy tờ thật, gọi SMTP/provider hay reset DB dev.
- **Tài liệu:** `docs/orders/SHOP_APPLICATIONS.md`. Shop cũ/seed giữ trạng thái hiện có. Gia hạn, ân hạn, gian lận, xét lại KYC và dữ liệu địa chỉ kho đi ở đợt khác.

### 2026-11-24 — Gia hạn giấy tờ Owner, ân hạn và bảo vệ checkout

- **Người thực hiện:** Bùi Thanh Tâm.
- **Công cụ:** Codex.
- **Mục đích và phạm vi:** SELLER-REG-10..19: chu kỳ gia hạn riêng, ân hạn 30 ngày theo ngày Việt Nam, bổ sung ảnh 7 ngày không đặt lại, duyệt cùng người và kiểm tra định danh trùng tài khoản; hạn chế giao dịch mới nhưng giữ sản phẩm hiển thị và quản lý đơn cũ.
- **Prompt chính:** Làm phần gia hạn giấy tờ Owner rồi merge sau kiểm tra.
- **Đầu ra sử dụng:** API Owner/Admin dùng kho tài liệu riêng và audit hiện có; worker thông báo hết hạn; gate sản phẩm/cart/MoMo/COD/ví; loại phần Shop bị hạn chế khỏi checkout và yêu cầu buyer xác nhận báo phí mới. Không sửa số tiền MoMo chưa rõ kết quả; capture không hợp lệ đi theo refund hiện có. Duyệt không tự mở Shop/sản phẩm bị ngừng vì lý do khác.
- **Kiểm chứng:** PostgreSQL rewear_test chạy tuần tự: 17 test cho onboarding, renewal, checkout; unit schema/gate 5 test; Node payment/pricing/worker kiểm tra capture và refund. Oxlint sạch. Full build/typecheck/regression tiếp tục trên CI vì dependency xstate chưa có trong node_modules local; không gọi provider/SMTP thật.
- **Điểm đã rà soát và sửa:** Review độc lập phát hiện thiếu fingerprint trả về và một số gate ở ví/MoMo/public Shop; đã nối đầy đủ và thêm kiểm tra checkout/capture. Không đặt lại deadline bổ sung hoặc gia hạn TTL checkout.
- **Giới hạn:** Chưa triển khai xử lý gian lận định danh và khiếu nại định danh; frontend và kiểm chứng tài khoản nhà cung cấp thật là phần riêng.

### 2026-11-24 — Thống nhất lưu trữ media và giấy tờ KYC

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Codex (OpenAI)
- **Mục đích và phạm vi:** Thống nhất quản lý file public và private cho sản phẩm, shop, chat, đánh giá, báo cáo, khiếu nại và giấy tờ xác minh chủ shop.
- **Prompt chính:** Refactor media về một nguồn dữ liệu chung, dùng quan hệ riêng theo nghiệp vụ, đơn giản hóa upload và chuyển KYC sang cùng cơ chế; giữ phân quyền khi truy cập file private.
- **Đầu ra AI được sử dụng:** Media và storage chung, các quan hệ và API nghiệp vụ liên quan, kiểm thử và tài liệu tương ứng.
- **Phần tự làm hoặc đã chỉnh sửa:** Người dùng chọn không dùng polymorphic, không giữ dữ liệu dev cũ và yêu cầu chuyển KYC sau khi đồng bộ main.
- **Cách kiểm chứng:** `pnpm check` đạt; `pnpm test` với `TZ=UTC` đạt 128/128 suite và 838/838 test; `pnpm test:e2e` đạt 19/19 suite và 60/60 test trên database test riêng.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Ban đầu tạo migration không cần thiết và bỏ sót KYC mới trên main; đã bỏ migration và chuyển KYC sang media chung. Điều chỉnh test thời gian dùng cùng đồng hồ PostgreSQL để tránh sai lệch mili giây.
- **Minh chứng:** PR #65; branch `buihaiduongdev/media-cleanup`.

### 2026-11-25 — Thống nhất upload public và private

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Codex (OpenAI)
- **Mục đích và phạm vi:** Đơn giản hóa upload storage để public và private dùng cùng cách ký, chỉ khác bucket.
- **Prompt chính:** Thống nhất cách cấp URL, header và kiểm tra file cho hai bucket; chuyển quy tắc file về media và nghiệp vụ.
- **Đầu ra AI được sử dụng:** Đơn giản hóa storage và media, bỏ kiểm tra metadata không còn sử dụng, cập nhật kiểm thử sản phẩm và logo.
- **Phần tự làm hoặc đã chỉnh sửa:** Người dùng yêu cầu không phân biệt xử lý file theo public/private và giữ các quy tắc thực sự thuộc nghiệp vụ ở module tương ứng.
- **Cách kiểm chứng:** `pnpm check` đạt; `TZ=UTC pnpm test` đạt 128/128 suite và 836/836 test; `TZ=UTC pnpm test:e2e` đạt 19/19 suite và 60/60 test. PUT và CORS preflight public trên R2 đạt; object thử nghiệm đã được xóa.
- **Giới hạn:** Bucket private chưa được cấu hình nên chưa kiểm thử PUT/CORS thực tế trên bucket private.
- **Minh chứng:** PR #65; branch `buihaiduongdev/media-cleanup`.

### 2026-11-25 — Đồng bộ key media và ảnh seed

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Codex (OpenAI)
- **Mục đích và phạm vi:** Theo luồng demo2, storage tạo key; media chỉ lưu key và các API tạo URL public khi đọc.
- **Prompt chính:** Upload ảnh seed lên bucket rồi dùng ảnh đó; tiếp tục refactor storage và media theo demo2.
- **Đầu ra AI được sử dụng:** Chuyển ảnh seed sang bucket public, bổ sung lệnh `pnpm seed:images` để chuẩn bị ảnh cho bucket khác và cập nhật các API dùng media.
- **Cách kiểm chứng:** TypeScript và lint đạt; 42/42 URL ảnh seed public trả HTTP thành công. Không chạy test theo yêu cầu của người dùng.
- **Giới hạn:** Bucket private chưa cấu hình để kiểm thử upload thực tế; database dev cần seed lại để dùng key ảnh mới.
- **Minh chứng:** PR #65; branch `buihaiduongdev/media-cleanup`.

### 2026-11-25 — Liên kết logo shop với media

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Codex (OpenAI)
- **Mục đích và phạm vi:** Bỏ URL logo lưu trực tiếp ở shop, dùng khóa ngoại `logoMediaId` tới media.
- **Prompt chính:** Bỏ URL hard và thay bằng media; không thêm bảng liên kết riêng.
- **Đầu ra AI được sử dụng:** Cập nhật API shop, sản phẩm, giỏ hàng, wishlist và hồ sơ KYC; giữ `logoUrl` trong response và snapshot hồ sơ.
- **Cách kiểm chứng:** TypeScript và lint đạt; không chạy test local theo yêu cầu, CI kiểm tra PR.
- **Giới hạn:** Logo cũ được giữ lại để không làm hỏng ảnh trong snapshot KYC; FE cần gửi `logoMediaId` thay cho `logoUrl` khi tạo hoặc sửa shop.
- **Minh chứng:** PR #65; branch `buihaiduongdev/media-cleanup`.

### 2026-11-25 — Bắt buộc private bucket, soft-delete media và tối giản tra cứu địa giới

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity (Gemini 4 Hydrogen)
- **Mục đích và phạm vi:** Bắt buộc cấu hình kho lưu trữ riêng tư cho bằng chứng, chuyển xóa ảnh sản phẩm sang soft-delete kèm cron dọn dẹp 24h, và bỏ cache RAM ở module địa giới hành chính.
- **Prompt chính:** Bắt buộc cấu hình bucket private trên R2 từ lúc khởi động, chuyển xóa ảnh sản phẩm sang đánh dấu soft-delete để cron 24h tự dọn trên R2, đồng thời gộp type từ schema và gọi song song API GHN khi resolve địa chỉ.
- **Đầu ra AI được sử dụng:** Cập nhật validate cấu hình storage, đơn giản hóa luồng xóa ảnh sản phẩm và chu kỳ cleanup worker 24h, suy ra type từ Zod schema và gọi song song GHN ở phân hệ địa giới hành chính.
- **Phần tự làm hoặc đã chỉnh sửa:** Tự cấu hình quyền API token và kiểm thử upload/download thực tế trên bucket private của Cloudflare R2; quyết định bỏ cache RAM ở backend để tránh giữ state thừa.
- **Cách kiểm chứng:** `pnpm check` đạt; 7/7 suite (33/33 unit test) thuộc storage, media, administrative-division và user-address đạt; kiểm thử PUT/GET/CORS thực tế trên R2 private thành công.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #66; branch `buihaiduongdev/storage-and-division-cleanup`.

### 2026-11-25 — Tinh gọn module giỏ hàng và trạng thái khả dụng sản phẩm

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity (Gemini 4 Hydrogen)
- **Mục đích và phạm vi:** Tinh gọn logic đọc, thêm, xóa giỏ hàng và loại bỏ trạng thái/kiểm tra dư thừa ở giỏ hàng và product availability machine.
- **Prompt chính:** Rà soát và tinh gọn module cart: gộp query đọc/thêm/xóa giỏ hàng, thêm quan hệ ảnh trực tiếp trên sản phẩm, bỏ check lặp và bỏ trạng thái dư thừa trong availability machine.
- **Đầu ra AI được sử dụng:** Gộp `readCart` vào `findMine` dùng 1 QueryBuilder với quan hệ trực tiếp `Product.media`, gộp thêm/xóa giỏ hàng về 1 query SQL, bỏ `addCartItemSchema` và bỏ `OWN_PRODUCT` khỏi enum/state machine.
- **Phần tự làm hoặc đã chỉnh sửa:** Review từng hàm, định hướng bỏ phần ẩn `UNAVAILABLE` rườm rà và xóa comment thừa.
- **Cách kiểm chứng:** `pnpm check` đạt; `product-availability.machine.spec.ts` đạt 12/12 tests.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #67; branch `buihaiduongdev/cart-cleanup`.

### 2026-11-25 — Tinh gọn cấu trúc và tối ưu truy vấn module chat

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity (Gemini 4 Hydrogen & Gemini 4 Neon)
- **Mục đích và phạm vi:** Tách chuẩn entity theo từng bảng, bỏ các lớp xử lý thừa/overkill (đánh số `sequence`, chống trùng `clientMessageId`/`fingerprint`, `senderSide`, snapshot `card` JSONB) và gộp gọn các file/helper lẻ trong module chat.
- **Prompt chính:** Rà soát và tinh gọn module chat: tách entity thành từng file theo bảng, bỏ sequence cursor và cơ chế chống trùng bằng hash để dùng mốc thời gian đọc, thay snapshot thẻ sản phẩm JSONB bằng quan hệ trực tiếp, gộp helper phân quyền/truy vấn bị lặp vào service chính và đưa hàm gửi thông báo tin nhắn về đúng phân hệ thông báo.
- **Đầu ra AI được sử dụng:** Tách `ChatConversation` và `ChatMessage` thành các file entity riêng; chuyển cơ chế đọc và phân trang tin nhắn sang mốc thời gian (`buyerLastReadAt`/`shopLastReadAt`) cùng `limit`/`offset`; bỏ `clientMessageId`, `fingerprint`, `senderSide` và thay `card` bằng khóa ngoại `productId`; gộp `chat.access.ts` và logic đếm tin chưa đọc/tải media lặp vào service chính, thu gọn schema chat và chuyển `notifyChatMessage` sang `notifications/sources/`; cập nhật đồng bộ seed và bộ test chat.
- **Phần tự làm hoặc đã chỉnh sửa:** Phát hiện và yêu cầu bỏ các hằng số/cơ chế overkill (`sequence`, chống trùng payload, `senderSide`, `card` JSONB), định hướng dùng relation trực tiếp tới sản phẩm, tách entity theo từng bảng và đặt helper thông báo về đúng module.
- **Cách kiểm chứng:** `pnpm check` đạt; `chat-schema.spec.ts` đạt 3/3 tests (cùng 24/24 node tests); integration/e2e đã cập nhật theo contract mới để CI chạy.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #68; branch `buihaiduongdev/chat-cleanup`.

### 2026-11-25 — Tinh gọn nhóm module phụ trợ Wave 1

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity (Gemini 4 Neon)
- **Mục đích và phạm vi:** Rà soát và tinh gọn 9 module phụ trợ thuộc Wave 1 (`chat`, `mail`, `wishlist`, `user`, `user-address`, `shop-follows`, `ratings`, `reports`, `notifications`) theo chuẩn ít file, mỗi bảng một entity, loại bỏ khóa advisory/transaction đọc thừa và gộp logic lặp.
- **Prompt chính:** Rà soát toàn bộ nhóm module phụ trợ Wave 1: tách các file gộp nhiều entity thành từng bảng riêng, gộp các file policy/access/type/view-schema/service nhỏ lẻ, bỏ advisory lock toàn cục và transaction `REPEATABLE READ` thừa ở các luồng đọc, gộp truy vấn ảnh bìa ở wishlist, xử lý các `//TODO` ở user và chuyển helper tạo thông báo về đúng phân hệ thông báo; giữ nguyên `mail` và `user-address` vì đã gọn.
- **Đầu ra AI được sử dụng:** Bỏ các `pg_advisory_xact_lock` thừa ở `chat`, `shop-follows`, `ratings`, `reports` và `notifications` (thay bằng khóa dòng `pessimistic_write` hoặc `ON CONFLICT DO NOTHING` theo ràng buộc duy nhất); sửa `ChatMediaService` lọc đúng hội thoại theo người dùng/đơn hàng khi một media riêng tư được gửi ở nhiều hội thoại; gộp tải ảnh qua quan hệ sản phẩm ở `wishlist`; xử lý các `//TODO` ở `user`; làm phẳng `shop-follows` (9 còn 5 file); tách entity và gộp access/type/schema ở `ratings`; tách entity, làm phẳng policy/media/access/lifecycle/service và chuyển thông báo vi phạm sang `notifications/sources/` ở `reports`; tách 4 entity, gộp type/source wrapper và bỏ transaction đọc thừa ở `notifications`; cập nhật đồng bộ bộ test liên quan.
- **Phần tự làm hoặc đã chỉnh sửa:** Định hướng chiến lược chia 4 Wave PR, giữ lại các module đã gọn (`mail`, `user-address`) và rà soát các chỗ gắn mác bảo vệ toàn vẹn nhưng dư thừa so với constraint cơ sở dữ liệu.
- **Cách kiểm chứng:** `pnpm check` pass 100%; toàn bộ bộ kiểm thử tích hợp/E2E chạy trên GitHub Actions CI.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Phát hiện `ChatService.resolveProduct` ban đầu thiếu kiểm tra `ProductModeration.APPROVED`, `ChatMediaService.loadPrivateMediaLink` chưa lọc hội thoại khi media gửi ở nhiều cuộc trò chuyện, và một số `pg_advisory_xact_lock` còn sót lại ở `notifications`/`ratings`/`reports`; đã khắc phục toàn bộ.
- **Minh chứng:** PR #69; branch `buihaiduongdev/refactor-wave-1`.

### 2026-11-25 — Tinh gọn nhóm module nghiệp vụ Wave 2

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity (Gemini 4 Neon)
- **Mục đích và phạm vi:** Rà soát và tinh gọn 4 module nghiệp vụ Wave 2 (`product`, `shipping`, `shop` kèm `shop/applications`, `coins`) theo chuẩn mỗi bảng một entity, gộp các khai báo type rời rạc về lớp schema, gom logic thông báo và loại bỏ khóa/transaction đọc dư thừa.
- **Prompt chính:** Tiếp tục Wave 2 trên nhóm module sản phẩm, vận chuyển, cửa hàng (gồm hồ sơ đăng ký cửa hàng) và xu thưởng: bỏ transaction đọc `REPEATABLE READ` và khóa advisory toàn cục dư thừa (vẫn giữ khóa cô lập theo cửa hàng và khóa chống race ở luồng thưởng xu), tách các entity gộp thành từng tệp riêng và gộp các thư mục `types` nhỏ vào `schemas`.
- **Đầu ra AI được sử dụng:** Bỏ `REPEATABLE READ` chỉ đọc và khóa toàn cục dư thừa ở `product`, `shipping`, `shop`, `shop/applications` và `coins` (giữ khóa theo `shopId` ở điểm lấy hàng và chuyển worker thưởng xu sang khóa dòng `Order` bằng `pessimistic_write` thay vì khóa advisory toàn cục); tách các bảng gộp trong `shop/applications` và `coins` thành mỗi thực thể một tệp kèm barrel export; gộp toàn bộ `types/` (bao gồm `coins/core/types/`) vào `schemas/`, gom thông báo vào `notifications/sources/` và cập nhật đồng bộ bộ kiểm thử liên quan.
- **Phần tự làm hoặc đã chỉnh sửa:** Kiểm tra rà soát khóa bảo vệ theo từng đơn hàng khi thưởng xu chạy đồng thời, loại bỏ phần trùng lặp khi gộp schema xu thưởng và chuẩn hóa lại PR theo quy chuẩn nhóm.
- **Cách kiểm chứng:** `pnpm check` pass 100% (Oxlint, Prettier, TypeScript, Build); bộ kiểm thử tích hợp/E2E chạy đầy đủ trên GitHub Actions CI.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Gộp trùng hai khai báo kiểu khi hợp nhất schema xu thưởng, bỏ sót thư mục `coins/core/types/` và từng dùng khóa advisory toàn cục ở worker thưởng xu; đã thay bằng khóa dòng `pessimistic_write` trên `Order`, hợp nhất nốt `coins/core/schemas/` và chuẩn hóa lại tài liệu PR/AI log.
- **Minh chứng:** PR #70; branch `buihaiduongdev/refactor-wave-2`.

### 2026-11-25 — Tinh gọn nhóm module giao dịch - thanh toán Wave 3 và chuyển cổng thanh toán sang PayOS

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity (Gemini 4 Neon)
- **Mục đích và phạm vi:** Chuyển toàn bộ cổng thanh toán trực tuyến từ MoMo Sandbox sang PayOS (dùng `@payos/node`) đồng thời rà soát, tinh gọn 9 module giao dịch cốt lõi của Wave 3 (`payment`, `checkout`, `order`, `cod`, `cod-reconciliation`, `shipment`, `shop-finance`, `wallet`, `fees`).
- **Prompt chính:** Tiếp tục Wave 3: thay thế luồng thanh toán và webhook từ MoMo Sandbox sang PayOS do sandbox MoMo trục trặc, giữ nguyên khóa tuần tự hóa cho các giao dịch ghi tài chính/đơn hàng, bỏ `REPEATABLE READ` chỉ đọc dư thừa, tách 13 file gộp nhiều entity thành từng bảng riêng và gộp các thư mục `types` vào `schemas`.
- **Đầu ra AI được sử dụng:** Chuyển đổi thanh toán đơn hàng, thanh toán phí và hoàn thu hồi ví sang PayOS (`@payos/node` v2) với xác thực chữ ký webhook (bao gồm nhận diện ping thử nghiệm `orderCode === 123`), thiết lập `expiredAt` đầy đủ, xử lý chuyển khoản thiếu/hết hạn (`amountPaid > 0`) về hàng đợi hoàn tiền thủ công và tổng hợp `providerTransId` khi có nhiều giao dịch; bỏ `REPEATABLE READ` chỉ đọc ở `order`, `cod`, `cod-reconciliation`, `shop-finance`, `wallet`, `fees`; giữ `pg_advisory_xact_lock` cho luồng giao dịch chéo sổ cái và thay khóa toàn cục bằng khóa dòng/`ON CONFLICT` ở `PaymentWorker.refund`, `CodPolicyService.resolve` và `FeeDisclosureService`; tách 13 file gộp nhiều entity về chuẩn 1 bảng/file kèm barrel export và gộp `types/` vào `schemas/`.
- **Phần tự làm hoặc đã chỉnh sửa:** Quyết định chuyển sang PayOS, rà soát khôi phục khóa ghi tài chính cốt lõi, xử lý các tình huống biên PayOS (ping xác thực webhook, chuyển khoản thiếu, nhiều giao dịch trên cùng link), điều chỉnh test ngưỡng tối thiểu 2.000 VND và chuẩn hóa tài liệu.
- **Cách kiểm chứng:** `pnpm check` pass 100% (Oxlint, Prettier, TypeScript, Build); bộ kiểm thử tích hợp/E2E chạy trên GitHub Actions CI.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Phát hiện AI từng bỏ nhầm khóa ghi tài chính cốt lõi, kiểm tra ping webhook PayOS quá chặt theo chuỗi mô tả cũ (chặn `VQRIO123`), bỏ sót `expiredAt` ở link phí/thu hồi ví và xử lý thiếu trường hợp chuyển khoản một phần khi link hết hạn; đã khắc phục toàn bộ trước khi đẩy lên CI.
- **Minh chứng:** PR #71; branch `buihaiduongdev/refactor-wave-3`.

### 2026-11-25 — Tinh gọn module khiếu nại và hoàn trả Wave 4

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity (Gemini 4 Neon)
- **Mục đích và phạm vi:** Tinh gọn nhóm module khiếu nại, kháng cáo, xét xử, hoàn trả hàng và xử lý hoàn tiền sau phán quyết thuộc Wave 4 (`dispute` và `dispute/returns`) theo chuẩn mỗi bảng một entity, gộp các type nhỏ vào schemas và bỏ giao dịch đọc cô lập dư thừa.
- **Prompt chính:** Tiếp tục Wave 4 trên `dispute` và `returns`: tách các tệp đang gộp nhiều entity thành từng bảng riêng kèm barrel export, hợp nhất các tệp `types` vào `schemas`, loại bỏ `REPEATABLE READ` chỉ đọc không cần thiết và giữ nguyên khóa tuần tự hóa cho các giao dịch ghi tranh chấp.
- **Đầu ra AI được sử dụng:** Tách 25 thực thể từ 5 tệp gộp thành chuẩn mỗi thực thể một tệp kèm barrel export ở cả `dispute/entities` và `dispute/returns/entities`; hợp nhất các tệp `types/` vào `schemas/`; gỡ 8 wrapper `REPEATABLE READ` chỉ đọc sang `this.db.manager`, giữ `pg_advisory_xact_lock` trên các luồng ghi tranh chấp chéo sổ cái và thay khóa toàn cục bằng khóa dòng `pessimistic_write` ở `DisputeEvidenceService`, `DisputeRefundReadService` và `ReturnBookingService`; cập nhật đồng bộ đường dẫn tham chiếu trên mã nguồn lẫn bộ test.
- **Phần tự làm hoặc đã chỉnh sửa:** Rà soát giữ khóa tuần tự hóa cho các luồng ghi tranh chấp cốt lõi, chuyển các thao tác cô lập (nộp bằng chứng, cập nhật sự cố hoàn tiền, đặt/tra soát vận đơn hoàn) sang khóa dòng mục tiêu và chuẩn hóa nội dung PR/nhật ký.
- **Cách kiểm chứng:** `pnpm check` pass 100% (Oxlint, Prettier, TypeScript, Build); bộ kiểm thử tích hợp/E2E chạy trên GitHub Actions CI.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** AI từng bỏ nhầm `pg_advisory_xact_lock(782143, 1)` trên các luồng ghi tranh chấp cốt lõi và ngược lại giữ khóa toàn cục ở các luồng cô lập (`DisputeEvidenceService`, `DisputeRefundReadService`, `ReturnBookingService`); đã phân tách rõ phạm vi khóa và chuẩn hóa lại toàn bộ trước khi đẩy lên CI.
- **Minh chứng:** PR #72; branch `buihaiduongdev/refactor-wave-4`.

### 2026-11-26 — Loại bỏ logic thừa trên nhóm module cốt lõi và chuyển tác vụ nền sang NestJS Schedule

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity (Gemini 4 Neon)
- **Mục đích và phạm vi:** Cắt bỏ triệt để các bảng, cột và luồng phụ trợ overkill vượt phạm vi cam kết đề tài trên nhóm module cốt lõi (`wallet`, `fees`, `shipment`, `shop-finance`, `checkout`, `order`, `cod`, `cod-reconciliation`, `coins`, `shop/applications`, `dispute`), dọn dẹp tài liệu/sơ đồ lịch sử dư thừa trong `docs/`, loại bỏ toàn bộ `pg_advisory_xact_lock` và chuyển 10 worker chạy nền từ `setInterval` sang `@nestjs/schedule` (giảm từ 716 xuống 489 file trong `src/` và từ 134 xuống 73 entity chuẩn mỗi bảng một file).
- **Prompt chính:** Rà soát sâu các module ví, phí, vận đơn, tài chính cửa hàng, xu thưởng, duyệt hồ sơ cửa hàng và khiếu nại - hoàn trả để cắt bỏ các bảng/luồng xử lý rườm rà vượt phạm vi đề tài, xóa tài liệu nháp/sơ đồ cũ không còn khớp code, đồng thời chuyển toàn bộ tác vụ chạy nền từ setInterval và khóa advisory toàn cục sang @nestjs/schedule kèm khóa dòng chuẩn thứ tự.
- **Đầu ra AI được sử dụng:** Xóa toàn bộ phân hệ `fees` và `wallet/excess`, giữ ví hoàn tiền thuần túy cùng khấu trừ phí vận chuyển hai chiều đơn hoàn COD (`COD_SHIPPING_DEBIT`) và hạn chế COD trực tiếp ở `shop-finance`/`cod`; rút gọn `coins` từ 13 còn 4 bảng (bỏ chương trình khuyến mãi, lô hạn dùng FIFO `CoinGrant` và bảng khôi phục phụ); rút gọn `shop/applications` từ 7 còn 3 bảng (bỏ lịch sử snapshot `Revision`, chống trùng `Command`, `Audit` và đối sánh tên mờ, duyệt trực tiếp trên thông tin cửa hàng hiện hành và giữ ân hạn giấy tờ 30 ngày); rút gọn `dispute` và `returns` từ 27 còn 8 bảng (bỏ 19 bảng phụ về biên bản, ngoại lệ vận chuyển, gia hạn/tạm dừng phụ, `reviewToken`/`planToken`/`remedyKey`/`advanceAmount` và bảng lịch nghỉ `FulfillmentCalendar`); xóa các tài liệu thiết kế/sơ đồ PlantUML cũ trong `docs/` chỉ giữ tài liệu nộp bài và nhật ký AI; chuyển cả 10 worker nền sang `@Interval`/`@Cron` của `@nestjs/schedule` có cờ chống chồng lấn `running` (tắt tự chạy khi `NODE_ENV === 'test'`) và thay toàn bộ `pg_advisory_xact_lock` còn lại bằng khóa dòng `pessimistic_write` đúng thứ tự.
- **Phần tự làm hoặc đã chỉnh sửa:** Chốt danh mục các bảng/luồng ngoài phạm vi `COMMITMENT_STEP3.MD` cần cắt bỏ, tổ chức rà soát chéo hai vòng độc lập cho từng nhánh trước khi hợp nhất và kiểm tra lại toàn bộ ràng buộc dòng tiền, giữ hàng, hoàn tiền ví/xu và đối soát COD.
- **Cách kiểm chứng:** `pnpm check` pass 100% (Oxlint, Prettier, TypeScript, Build); `pnpm test:payment:core` đạt 20/20 tests; `pnpm test:unit` đạt 59/59 suites (334/334 tests); kiểm thử trên PostgreSQL (`pnpm test:seed`, `pnpm test:integration` 29/29 suites / 191/191 tests, `pnpm test:e2e` 13/13 suites / 34/34 tests) và `git diff --check` đều pass 100%.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Quá trình review chéo 2 vòng phát hiện và xử lý các lỗi đồng thời/tích hợp thực tế: nghẽn hàng đợi (batch starvation) ở `CoinRewardService.evaluateDue`, `IdentityRenewalWorker` và vòng lặp hỏi trạng thái GHN cho vận đơn đã kết thúc; race condition `EPQ` và thứ tự khóa ở `CoinService`, lỗi trùng khóa `23505` khi tạo `WalletAccount` lần đầu đồng thời và nguy cơ deadlock ngược thứ tự khóa `Checkout <-> WalletCheckoutHold` (kể cả trong `pruneIdentityCheckout`) cùng `Order <-> Shipment`; khóa nhầm giao dịch hết hạn của mọi người dùng trong request checkout đơn lẻ; bỏ sót phát thông báo trực tiếp khi xóa bảng `DisputeNotice`; và lỗi nhân đôi/chặn hoàn tiền ở `dispute-refund-accounting`/`dispute-refund-funding` khi bảng `ShopLedgerEntry` có thêm bút toán `COD_SHIPPING_DEBIT`. Toàn bộ đã được khắc phục và bổ sung test hồi quy trước khi mở PR.
- **Minh chứng:** PR #73; branch `buihaiduongdev/deep-clean`.

### 2026-11-26 — Chuyển hệ thống thông báo sang Transactional Outbox, BullMQ và SSE

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity (Gemini 4 Hydrogen)
- **Mục đích và phạm vi:** Thay thế cơ chế quét ngầm đa bảng và hàng đợi email tự quản lý trong module thông báo bằng kiến trúc Transactional Outbox kết hợp Redis, BullMQ, Server-Sent Events (SSE) và phân trang chuẩn theo cấu trúc đã thống nhất.
- **Prompt chính:** Xây dựng lại luồng thông báo của Re.wear theo mô hình Transactional Outbox, Redis và BullMQ (tương đồng với kiến trúc bên demo2) để xử lý thông báo in-app realtime qua SSE và gửi email cho các sự kiện quan trọng, đồng thời loại bỏ các bảng checkpoint/event/projector dư thừa và cập nhật cấu hình Redis cho Docker, CI và kiểm thử.
- **Đầu ra AI được sử dụng:** Bổ sung `QueueModule` kết nối Redis qua `@nestjs/bullmq` với hai hàng đợi sự kiện miền và email; tạo `EventModule` (`OutboxEvent`, `EventDelivery`, `OutboxService`, `OutboxPublisherService` dùng khóa `SKIP LOCKED`); tái cấu trúc `NotificationModule` còn một bảng `Notification` thống nhất cùng `NotificationEventProcessor`, `NotificationEmailProcessor`, kênh SSE `GET /notifications/stream`, phân trang `nestjs-paginate` và các API đếm/đánh dấu đã đọc; loại bỏ `NotificationCheckpoint`, `NotificationEvent`, `NotificationEmailJob`, `NotificationProjector`, `ShopRatingNotice`, `COIN_ADJUSTMENT`, `RATING_EDIT`; chuyển toàn bộ điểm phát sự kiện nghiệp vụ và dữ liệu mẫu sang `OutboxService.record`; thêm dịch vụ `redis:7-alpine` vào cấu hình Docker, CI và `ConfigModule`.
- **Phần tự làm hoặc đã chỉnh sửa:** Đối chiếu phạm vi sự kiện và email bắt buộc theo `NOTIF-SESSION-01`, yêu cầu giữ cấu trúc đồng nhất với nhánh tham chiếu và kiểm tra rà soát 2 vòng trước khi mở PR.
- **Cách kiểm chứng:** `pnpm check` pass 100% (Oxlint, Prettier, TypeScript, Build); `pnpm test:payment:core` đạt 20/20 tests; `pnpm test:unit` đạt 61/61 suites (338/338 tests); kiểm thử tích hợp và E2E trên PostgreSQL (bao gồm `--detectOpenHandles`) đều pass 100% không rò rỉ tiến trình nền.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Bổ sung gói phụ thuộc `ioredis` còn thiếu cho `bullmq` khi chạy E2E; rà soát cơ chế enqueue email sau khi giao dịch DB commit và xác nhận tính đồng bộ với luồng hiện hành.
- **Minh chứng:** PR #75; branch `feat/notifications-bullmq`.

### 2026-11-26 — Tinh gọn module theo dõi cửa hàng

- **Người thực hiện:** Bùi Thành Tâm
- **Công cụ:** Antigravity (Gemini 4 Carbon)
- **Mục đích và phạm vi:** Rà soát và tinh gọn module theo dõi cửa hàng (`shop-follows`) để giảm truy vấn kiểm tra lặp, tận dụng cơ chế sẵn có của TypeORM/NestJS và đơn giản hóa schema cùng kiểm thử liên quan.
- **Prompt chính:** Rà soát module theo dõi cửa hàng (`shop-follows`), bỏ các bước kiểm tra trạng thái người dùng đang hoạt động bị lặp lại sau JWT guard, chuyển các đoạn kiểm tra không tìm thấy thủ công sang `findOneByOrFail`, gọn hóa schema phân trang/phản hồi và tối ưu bước tra cứu theo dõi trong danh sách, đồng thời cập nhật lại kiểm thử liên quan.
- **Đầu ra AI được sử dụng:** Gỡ bỏ hàm kiểm tra `assertActiveUser` dư thừa và chuyển tra cứu cửa hàng/bản ghi theo dõi sang `findOneByOrFail` trong `src/modules/shop-follows/shop-follow.service.ts`; thay thao tác tìm tuyến tính trong vòng lặp bằng `Map`; gộp gọn các schema chỉ dùng một lần với `pageOf` trong `src/modules/shop-follows/schemas/shop-follow.schema.ts`; cập nhật đồng bộ `src/modules/shop-follows/shop-follow.controller.ts` và `test/integration/shop-follows.spec.ts`.
- **Phần tự làm hoặc đã chỉnh sửa:** Đối chiếu phạm vi công việc để giữ nguyên toàn bộ các phân hệ đã chốt ổn định, rà soát luồng nghiệp vụ và kiểm tra lại kết quả build cùng unit test trước khi mở PR.
- **Cách kiểm chứng:** `pnpm check` pass 100% (Oxlint 0 cảnh báo/0 lỗi, Prettier, TypeScript, Build); `pnpm test:unit` pass 61/61 suites (338/338 unit tests); `git diff --check` pass 0 lỗi.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #77; branch `refactor/clean-social-moderation-modules`, commit `52605b9`.
### 2026-11-26 — Tinh gọn module thanh toán giỏ hàng và sản phẩm

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity (Gemini 4 Carbon)
- **Mục đích và phạm vi:** Rà soát và tinh gọn hai module `checkout` và `product` theo hướng giảm truy vấn lặp (N+1), tiêm phụ thuộc chuẩn NestJS, gom các tệp phụ trợ nhỏ lẻ và bỏ các máy trạng thái dư thừa mà vẫn giữ nguyên các module đã chốt ổn định.
- **Prompt chính:** Rà soát và dọn gọn hai module `checkout` và `product`: gộp truy vấn theo lô `In(...)` thay cho truy vấn lặp từng phần tử, tiêm `CoinService` qua DI thay vì khởi tạo thủ công, gộp các file helper/enum nhỏ lẻ, bỏ máy trạng thái vòng đời không còn sử dụng và thay phần kiểm tra khả dụng sản phẩm bằng các hàm thuần gọn gàng hơn, đồng thời cập nhật lại kiểm thử liên quan.
- **Đầu ra AI được sử dụng:** Gộp truy vấn trong `lockProductEligibility` và `quoteInputs` bằng `In(...)`, chuyển `CheckoutService#view()` sang đồng bộ, tiêm `CoinService` vào `CheckoutService` và `ShippingQuoteService`, gộp `identity-checkout.policy.ts` và `shipping-quote.inputs.ts` vào các service tương ứng; xóa `product-lifecycle.machine.ts` không dùng, thay boilerplate XState trong `product-availability.machine.ts` bằng hàm thuần, gom 3 file enum sản phẩm về `product.enum.ts`, tối ưu `ProductService#findModeration` bằng `findOneByOrFail`, đồng bộ các test constructor liên quan.
- **Phần tự làm hoặc đã chỉnh sửa:** Đối chiếu toàn bộ 6 tiêu chí rà soát module và phạm vi cô lập để không đụng vào 12 phân hệ đã chốt; yêu cầu khôi phục nguyên vẹn giá trị enum tình trạng sản phẩm và loại bỏ triệt để toàn bộ chỗ khởi tạo `new CoinService()` thủ công trước khi mở PR.
- **Cách kiểm chứng:** `pnpm check` pass 100% (Oxlint 0 cảnh báo/0 lỗi trên 596 tệp, Prettier, TypeScript, Build); unit test trọng tâm (`coin-checkout-routes.spec.ts` và nhóm `test/unit/modules/product`) pass 3/3 suites (25/25 tests); `git diff --check` pass 0 lỗi.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Lần gộp đầu tiên AI làm lệch giá trị enum `ProductCondition` so với database và còn sót 3 chỗ khởi tạo thủ công `new CoinService()` trong `checkout.service.ts`; đã rà soát phát hiện, khôi phục đúng giá trị enum gốc (`FAIR`, `GOOD`, `EXCELLENT`, `PRISTINE`) và chuyển sang tiêm `CoinService` qua DI ở commit `c6276dd`.
- **Minh chứng:** PR #78; branch `refactor/clean-duong-modules`, commits `51e345a`, `c6276dd`.

### 2026-11-26 — Gợi ý mô tả sản phẩm bằng Gemini AI và lọc khu vực cửa hàng

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity (Gemini 4 Carbon)
- **Mục đích và phạm vi:** Triển khai gợi ý mô tả sản phẩm bằng Gemini AI cho người bán, bổ sung bộ lọc khu vực cửa hàng (`provinceId`) trên danh mục công khai và khắc phục lỗi không chuyển lại trạng thái chờ duyệt khi chỉ sửa giá trên sản phẩm đang hiển thị hoặc đang ẩn (`FEAT-03`).
- **Prompt chính:** Trên nền nhánh tinh gọn module sản phẩm, triển khai thêm ba phần: dịch vụ `GeminiService` gọi trực tiếp API Gemini có timeout và validate schema kèm endpoint gợi ý mô tả cho người bán; bộ lọc tùy chọn `provinceId` theo điểm lấy hàng của cửa hàng trên API danh sách sản phẩm mà không gây truy vấn N+1; và sửa `ProductService.update` để thay đổi giá trên sản phẩm `ACTIVE`/`HIDDEN` cũng ẩn tin và chuyển về `PENDING_REVIEW` chờ duyệt lại, kèm bộ unit test đầy đủ.
- **Đầu ra AI được sử dụng:** Sửa `ProductService#update` dùng chung `queueForReview` với `submit` để thay đổi nội dung hoặc giá trên sản phẩm `ACTIVE`/`HIDDEN` đều chuyển về `PENDING_REVIEW` và tăng `ProductModeration.version`; thêm `optionalProvinceIdSchema` và `innerJoin(PickupLocation, ...)` trong `ProductService#findAll`; thêm `GeminiService` (dùng `fetch`, header `x-goog-api-key`, `AbortSignal.timeout(15s)`, parse phản hồi bằng Zod, ném `ServiceUnavailableException` khi thiếu khóa/lỗi/timeout) và endpoint `POST /api/products/suggest-description` có kiểm tra quyền `PRODUCT_CREATE`; bổ sung biến môi trường tùy chọn trong `.env.example` và unit test trong `test/unit/modules/product/`.
- **Phần tự làm hoặc đã chỉnh sửa:** Đối chiếu quy tắc nghiệp vụ kiểm duyệt lại khi chỉnh sửa giá theo `LIST_TASK.MD`, rà soát cách gọi Gemini gọn nhẹ không tạo lớp trừu tượng rườm rà, xác minh OpenAPI/Swagger, ghi nhận defect và kiểm tra bộ test trước khi mở PR.
- **Cách kiểm chứng:** `pnpm check` pass 100% (Oxlint 0 cảnh báo/0 lỗi trên 598 tệp, Prettier, TypeScript, Build); unit test `test/unit/modules/product` pass 3/3 suites (32/32 tests, gồm gợi ý Gemini AI, bộ lọc `provinceId` và chuyển trạng thái duyệt lại khi sửa giá); kiểm tra tài liệu Swagger UI và chụp ảnh minh chứng; `git diff --check` pass 0 lỗi.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Phát hiện lỗi tồn đọng trước đó ở `ProductService.update` bỏ sót bước chuyển về `PENDING_REVIEW` khi người bán chỉ sửa giá trên sản phẩm `ACTIVE`/`HIDDEN`; đã ghi nhận Issue #82 và khắc phục ở commit `30b0f5b`.
- **Minh chứng:** PR #83, Issue #82; branch `feat/gemini-ai-and-product-filters`, commits `30b0f5b`, `c6adfff`.
### 2026-11-26 — Tinh gọn nhóm module tài chính và thanh toán

- **Người thực hiện:** Bùi Thành Tâm
- **Công cụ:** Antigravity (Gemini 4 Carbon)
- **Mục đích và phạm vi:** Rà soát và tinh gọn bốn phân hệ `coins`, `payment`, `wallet` và `shop-finance` theo hướng làm phẳng cấu trúc thư mục, chuẩn hóa tiêm phụ thuộc (DI), gộp truy vấn lặp (N+1), bỏ kiểm tra không tìm thấy thủ công và gỡ cơ chế `requestId` thừa trong ví nhưng vẫn giữ trọn vẹn ràng buộc toàn vẹn tài chính.
- **Prompt chính:** Rà soát bốn module `coins`, `payment`, `wallet` và `shop-finance`: bỏ `@Optional()` và các đoạn khởi tạo `new CoinService()` thủ công, làm phẳng các thư mục lồng nhiều cấp, gộp các helper ngắn, thay vòng lặp truy vấn cửa hàng bằng truy vấn theo lô `In(...)`, chuyển các đoạn kiểm tra 404 đơn lẻ sang `findOneOrFail`/`findOneByOrFail`, bỏ phần `requestId` chống trùng dư thừa ở ví trong khi giữ nguyên ràng buộc unique và khóa dòng, đồng thời chạy song song các truy vấn đọc độc lập và cập nhật kiểm thử liên quan.
- **Đầu ra AI được sử dụng:** Chuẩn hóa DI bắt buộc cho `CoinService` và bỏ mọi khởi tạo thủ công trên mã nguồn; làm phẳng cấu trúc thư mục ở `coins`, `wallet` và `shop-finance`; gộp 6 helper nhỏ (`coin-allocation`, `verified-order-coin-debit`, `adjust-purchase-reward`, `verified-payos-capture`, `verified-wallet-capture`, `payout-policy`); gộp truy vấn `Shop` bằng `In(shopIds)` ở `payment` và `wallet`; chuyển các kiểm tra tồn tại đơn lẻ sang `findOneOrFail`/`findOneByOrFail`; bỏ `requestId` ở `WalletCheckoutHold`/`WalletDebit` nhưng giữ `UQ_wallet_active_checkout`, unique `holdId`, `@Check` và `pessimistic_write`; song song hóa truy vấn đọc ở `WalletService.mine()`, `ShopFinanceService.view()`, `ShopPayoutService.ownerView()` và `readPayoutSources()`; đồng bộ toàn bộ import và bộ test liên quan.
- **Phần tự làm hoặc đã chỉnh sửa:** Đối chiếu 6 tiêu chí tinh gọn và xác nhận giữ nguyên các ràng buộc khóa dòng, chỉ mục duy nhất cùng 12 phân hệ đã chốt ổn định; rà soát kết quả kiểm thử thanh toán cốt lõi, unit test và build trước khi mở PR.
- **Cách kiểm chứng:** `pnpm check` pass 100% (Oxlint 0 cảnh báo/0 lỗi, Prettier, TypeScript, Build); `pnpm test:payment:core` pass 20/20 tests; `pnpm test:unit` pass 61/61 suites (338/338 tests, trong đó 13 suites / 56 tests thuộc 4 phân hệ tài chính - thanh toán); `git diff --check` pass 0 lỗi.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #79; branch `refactor/clean-finance-payment-modules`, commit `d5bb63d`.

### 2026-11-26 — Tích hợp MoMo Sandbox và chứng từ chi trả cửa hàng

- **Người thực hiện:** Bùi Thành Tâm
- **Công cụ:** Antigravity (Gemini 4 Carbon)
- **Mục đích và phạm vi:** Tích hợp cổng thanh toán MoMo Sandbox song song với PayOS, hoàn thiện quy trình hoàn tiền cho giao dịch thanh toán trễ sau khi hết giữ hàng (`FEAT-06`) và hỗ trợ đính kèm ảnh chứng từ ủy nhiệm chi (UNC) khi quản trị viên xác nhận chi trả cho cửa hàng (`FEAT-10`).
- **Prompt chính:** Trên nền nhánh tinh gọn tài chính - thanh toán, bổ sung client MoMo Sandbox ký HMAC-SHA256 (tạo giao dịch, xác thực IPN, tra cứu, hoàn tiền) hoạt động song song PayOS, hoàn thiện luồng hoàn tiền thanh toán trễ (hoàn qua MoMo hoặc tự cộng vào ví hoàn tiền của người mua, kèm API để quản trị viên xử lý các ca cần rà soát), đồng thời thêm tính năng tải và xem chứng từ ảnh UNC riêng tư cho yêu cầu rút tiền cửa hàng kèm kiểm thử đơn vị.
- **Đầu ra AI được sử dụng:** Tạo `src/modules/payment/momo.client.ts` và đọc cấu hình trong `payment.config.ts` cùng `.env.example` (không chỉnh sửa `src/modules/config`); điều phối `MOMO | PAYOS` trong `PaymentService`, `PaymentController` (`POST /checkouts/:id/payments/momo`, `POST /payments/momo/ipn`) và các luồng đơn hàng/ví/hoàn tiền tranh chấp; hoàn thiện `PaymentWorker.refund()` (MoMo refund -> cộng ví hoàn tiền `WalletService.creditLatePaymentRefund` -> cảnh báo `REVIEW_REQUIRED`) cùng hai API quản trị `GET /admin/payments/refunds` và `POST /admin/payments/refunds/:id/resolve`; bổ sung `transferEvidenceMediaId` (FK tới `Media`, giữ tương thích ngược `transferEvidence`), `POST /admin/shop-payouts/receipt-upload-ticket` và `GET /admin/shop-payouts/:id/receipt` trong `shop-finance`; viết unit test cho MoMo HMAC, hoàn tiền trễ và đính kèm chứng từ UNC.
- **Phần tự làm hoặc đã chỉnh sửa:** Đối chiếu phạm vi nghiệp vụ `FEAT-06` và `FEAT-10`, rà soát bỏ toàn bộ `@Optional()` DI, bước kiểm tra `assertAdmin` lặp và kiểm tra 404 thủ công sau vòng review trước khi mở PR.
- **Cách kiểm chứng:** `pnpm check` pass 100% (Oxlint 0 cảnh báo/0 lỗi trên 597 tệp, Prettier, TypeScript, Build); `pnpm test:payment:core` pass 20/20 tests; unit test trọng tâm nhóm `payment`, `shop-finance`, `wallet` pass 10/10 suites (55/55 tests); kiểm tra tài liệu Swagger UI và chụp ảnh minh chứng; `git diff --check` pass 0 lỗi.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Lần triển khai đầu AI để lại 7 chỗ `@Optional()` DI trên `PaymentService`, `PaymentController`, `PaymentWorker`, `ShopPayoutService`, thêm kiểm tra `assertAdmin` lặp lại sau role guard và dùng `findOne` kèm ném 404 thủ công; toàn bộ đã được rà soát và sửa gọn ở commit `95c14f3`.
- **Minh chứng:** PR #84; branch `feat/momo-payment-and-payout-receipt`, commits `2a0f4a1`, `95c14f3`.
### 2026-11-26 — Bổ sung đính kèm thẻ đơn hàng trong tin nhắn trò chuyện

- **Người thực hiện:** Bùi Thành Tâm
- **Công cụ:** Antigravity (Gemini 4 Carbon)
- **Mục đích và phạm vi:** Mở rộng phân hệ trò chuyện giữa người mua và cửa hàng (`chat`) để cho phép gửi và hiển thị thẻ xem nhanh đơn hàng (`orderId` cùng thông tin tóm tắt đơn hàng) song song với tính năng đính kèm thẻ sản phẩm hiện có.
- **Prompt chính:** Mở rộng module chat để hỗ trợ đính kèm thẻ đơn hàng trong tin nhắn: thêm cột `orderId` và quan hệ tới `Order` trên `ChatMessage` tương tự `productId`, cập nhật schema gửi tin nhắn và phản hồi có phần xem trước đơn hàng, kiểm tra đơn hàng thuộc đúng cặp `(buyerId, shopId)` của hội thoại, tải dữ liệu bằng join tránh N+1 và bổ sung unit test tương ứng.
- **Đầu ra AI được sử dụng:** Bổ sung cột nullable `orderId` cùng quan hệ `ManyToOne` tới `Order` trong `src/modules/chat/entities/chat-message.entity.ts`; cập nhật `sendChatSchema` và `chatMessageViewSchema` trong `src/modules/chat/schemas/chat.schema.ts` (trả `orderId` và thông tin thẻ đơn hàng gồm `id`, `orderCode`, `status`, `total`, `itemCount`); bổ sung `resolveOrder()` kiểm tra `findOneByOrFail` và khớp đúng cặp `(buyerId, shopId)` kèm `leftJoinAndSelect('message.order', 'order')` trong `src/modules/chat/chat.service.ts`; bổ sung unit test tại `test/unit/modules/chat/chat-schema.spec.ts` và `test/unit/modules/chat/chat-service.spec.ts`.
- **Phần tự làm hoặc đã chỉnh sửa:** Đối chiếu phạm vi tính năng FEAT-10, kiểm tra ranh giới xác thực quyền sở hữu đơn hàng theo hội thoại, xác minh tài liệu OpenAPI/Swagger và kiểm thử toàn bộ luồng trước khi mở PR.
- **Cách kiểm chứng:** `pnpm check` pass 100% (Oxlint 0 cảnh báo/0 lỗi, Prettier, TypeScript, Build); unit test module chat pass 2/2 suites (9/9 tests) và toàn bộ bộ unit test pass 62/62 suites (344/344 tests); kiểm tra tài liệu Swagger UI thực tế và chụp ảnh minh chứng; `git diff --check` pass 0 lỗi.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #80; branch `feat/chat-order-card`, commit `1fb8ede`.

### 2026-11-26 — Tinh gọn nhóm module vận hành đơn hàng và khiếu nại

- **Người thực hiện:** Bùi Thành Tâm
- **Công cụ:** Antigravity (Gemini 4 Carbon)
- **Mục đích và phạm vi:** Rà soát và tinh gọn nhóm năm phân hệ `cod`, `cod-reconciliation`, `order`, `dispute` và `shop` (gồm `shop/applications`) để chuẩn hóa tiêm phụ thuộc (DI), loại bỏ cơ chế chống trùng dư thừa bằng fingerprint/requestId, làm phẳng thư mục nhiều cấp, bỏ kiểm tra lặp và tối ưu truy vấn đọc mà không làm thay đổi 12 phân hệ đã chốt ổn định.
- **Prompt chính:** Rà soát nhóm module `cod`, `cod-reconciliation`, `order`, `dispute` và `shop/applications`: bỏ `@Optional()` và các chỗ khởi tạo thủ công `new CoinService()`/`new OrderFundingService()`, bỏ `requestFingerprint`/`orderFingerprint`/`requestId` thừa ở đối soát COD khi database đã có ràng buộc unique, làm phẳng thư mục lồng 3 cấp, gỡ các bước `assertActiveUser` lặp và `catch (EntityNotFoundError)` thủ công, gộp truy vấn đọc hồ sơ cửa hàng và hoàn tiền khiếu nại, đồng thời cập nhật đồng bộ bộ kiểm thử.
- **Đầu ra AI được sử dụng:** Gỡ `@Optional()` ở `CodService` dùng `forwardRef` chuẩn NestJS, xóa `cod-policy.module.ts`, tiêm `CoinService` xuyên suốt `cod`/`cod-reconciliation`/`order`; bỏ SHA-256 fingerprint và `requestId` thừa ở `cod-reconciliation`, dùng quan hệ `OneToMany` `allocations` tránh N+1; gộp `order.access.ts`, `order-settlement.policy.ts`, `dispute-refund-accounting.ts`, `dispute-refund-funding.ts` và làm phẳng `dispute/returns/` cùng `shop/applications/renewal/` (giữ lại stub mỏng cho `OrderAccess`/`DisputeAccess` để không chạm module `chat` đã khóa); gỡ 9 chỗ `assertActiveUser` dư thừa ở `shop/applications`, dùng `findOneOrFail`/`findOneByOrFail`/`getOneOrFail`, thay 4 truy vấn rời ở `view()` bằng một truy vấn join kèm mapper đồng bộ; chuẩn hóa tên DI và cập nhật đồng bộ bộ test.
- **Phần tự làm hoặc đã chỉnh sửa:** Đối chiếu đầy đủ 6 tiêu chí rà soát và giữ nguyên toàn bộ quy tắc nghiệp vụ khiếu nại/hoàn trả, quyền truy cập tệp riêng tư và 12 phân hệ đã khóa; rà soát kết quả lint, build và bộ kiểm thử trước khi mở PR.
- **Cách kiểm chứng:** `pnpm check` pass 100% (Oxlint 0 cảnh báo/0 lỗi trên 592 tệp, Prettier, TypeScript, Build); unit test trọng tâm nhóm vận hành - khiếu nại pass 14/14 suites (65/65 tests); `node --test test/payment-service.node.test.mjs` pass 8/8 tests; `git diff --check` pass 0 lỗi.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #81; branch `refactor/clean-fulfillment-dispute-kyc`, commit `73aacb6`.

### 2026-11-26 — Tinh gọn ba module phụ trợ reports, ratings và chat

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity (Gemini 4 Carbon)
- **Mục đích và phạm vi:** Rà soát và cắt bỏ các cơ chế dư thừa trên ba module phụ trợ (`reports`, `ratings`, `chat`) sau khi đối chiếu lại các bảng audit, command, mã băm chống trùng và các service tách lẻ không cần thiết.
- **Prompt chính:** Rà soát và dọn gọn ba module phụ trợ `reports`, `ratings` và `chat`: bỏ các bảng audit, command, mã băm `fingerprint`, kiểm tra `version`/`clock_timestamp()` dư thừa, gộp các file policy và media service lẻ về service chính, cập nhật lại kiểm thử liên quan và đẩy lên PR #75.
- **Đầu ra AI được sử dụng:** Gộp `report.policy.ts` và `ReportMediaService` vào `ViolationReportService`, xóa `ReportCommand` và `ReportAudit`, bỏ `requestId`/`fingerprint`/`version` và nhận trực tiếp `mediaIds` qua `MediaService.verifyMedia`; xóa `ShopRatingModerationAudit`, gộp `rating.policy.ts` và `RatingMediaService` vào `RatingsService`, bỏ `expectedRevision` và giới hạn upload theo ngày; gộp `ChatMediaService` vào `ChatService`, bỏ `SELECT clock_timestamp()` và kiểm tra `tagsChanged` dư thừa; đồng bộ các bộ unit, integration và E2E test liên quan.
- **Phần tự làm hoặc đã chỉnh sửa:** Phát hiện sự bất hợp lý của các bảng audit/command/fingerprint trên nhóm module phụ trợ dù đã qua các đợt dọn trước, chốt phạm vi giữ lại và kiểm tra kết quả sau khi gộp.
- **Cách kiểm chứng:** `pnpm check` pass 100% (Oxlint 0 warnings/errors, Prettier, TypeScript, Build); `pnpm test:unit` đạt 61/61 suites (337/337 tests).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện (đã chủ động rà thêm các E2E test cũ còn gọi endpoint pre-upload đã xóa để cập nhật đồng bộ).
- **Minh chứng:** PR #76; branch `refactor/clean-auxiliary-modules`.

### 2026-11-28 — Đồng bộ bản tinh gọn reports, ratings và chat lên nhánh chính

- **Người thực hiện:** Bùi Thành Tâm
- **Công cụ:** Antigravity (Gemini 4 Hydrogen)
- **Mục đích và phạm vi:** Đồng bộ đầy đủ bản tinh gọn ba module phụ trợ (`reports`, `ratings`, `chat`) từ PR #76 lên `main` và gỡ bỏ hoàn toàn phần đính kèm `productId`/`orderId` khỏi `chat` để dữ liệu trò chuyện chỉ giữ nội dung văn bản và tệp đính kèm gọn nhẹ.
- **Prompt chính:** Đưa lại phần rút gọn ở PR #76 lên `main` cho `reports`, `ratings` và `chat`, đồng thời bỏ `productId`/`orderId` khỏi `ChatMessage` và cập nhật lại kiểm thử liên quan.
- **Đầu ra AI được sử dụng:** Áp dụng lại toàn bộ thay đổi của PR #76 lên `main`, giữ bản `chat` thuần văn bản/media (không `productId`/`orderId`), xóa `test/unit/modules/chat/chat-service.spec.ts` và cập nhật `test/unit/modules/chat/chat-schema.spec.ts` cùng `docs/AI_USAGE_LOG.md`.
- **Phần tự làm hoặc đã chỉnh sửa:** Đối chiếu phạm vi chỉ giữ tinh gọn ở `reports`, `ratings`, `chat` và rà soát toàn bộ kiểm thử trước khi mở PR.
- **Cách kiểm chứng:** `pnpm check` pass 100% (Oxlint, Prettier, TypeScript, Build); `pnpm test:unit` pass 62/62 suites (352/352 tests); `pnpm test:payment:core` pass 20/20 tests.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #87; branch `refactor/sync-clean-auxiliary-modules`.


### 2026-11-29 — Tự đăng ký kho GHN riêng theo shop Rewear

- **Người thực hiện:** Bùi Thành Tâm; Codex hỗ trợ triển khai và kiểm chứng.
- **Yêu cầu:** Sàn TMĐT phải tạo/lưu GHN Shop ID theo từng địa chỉ lấy hàng seller, không yêu cầu tạo một kho thủ công chung cho toàn sàn.
- **Thay đổi:** Giữ endpoint kết nối pickup hiện có; tách token-only cho API đọc danh sách/catalogue, hỗ trợ trang cuối shops=null. Khi không cấu hình Shop ID nền tảng, backend tra shop đang hoạt động để làm header đăng ký, rồi lưu ID mới do GHN trả về cho đúng pickup seller. Báo phí dùng ID pickup riêng, không bắt buộc ID chung trong env.
- **An toàn:** Kiểm tra cấu hình/quyền truy cập trước khi ghi CREATING. Mã cấu hình sẵn phải có trong danh sách tài khoản và active. Không tự retry POST không rõ kết quả, không reset UNKNOWN, không đưa token vào FE/DB/log. Tài khoản GHN chưa có shop active vẫn cần khởi tạo shop đầu tiên theo yêu cầu GHN.
- **Kiểm chứng:** 63 unit suites / 360 tests đạt; TypeScript noEmit, Oxlint và Nest build đạt. Regression tests xác nhận hai ID khác nhau (header đăng ký và kho seller), cấu hình lỗi không đổi pickup, NULL cuối trang, quote dùng ID seller và giữ UNKNOWN khi timeout.
- **Review:** Đã sửa finding ID cấu hình chỉ kiểm tra dạng số nhưng chưa kiểm tra active; review lại không còn Important finding trong phạm vi.
- **Giới hạn:** Chưa nghiệm thu đăng ký kho qua GHN staging thực tế; không tạo kho/vận đơn trong test. Giá trị Shop ID mẫu không hợp lệ trong env local đã bỏ để bật tự tra, giữ nguyên token; không sửa dữ liệu pickup/database.
- **Minh chứng:** Nhánh local fix/ghn-shop-auto-provisioning; docs/ghn-shop-provisioning.md. Chưa commit/push/merge.

### 2026-11-29 — API theo dõi shop dùng chung cho FE issue #31

- **Người thực hiện:** Bùi Thành Tâm; Codex hỗ trợ.
- **Phạm vi:** Thêm GET users/me/followed-shops và GET/PUT/DELETE shops/:shopId/follow, giữ routes cũ, dùng chung service/schema/authentication.
- **Kiểm chứng:** Route-contract regression red→green; 64 unit suites / 361 tests, TypeScript, Oxlint và Nest build đạt. FE cập nhật riêng Follow Shop OpenAPI và sinh lại Orval clients/models.
- **Giới hạn:** Các case HTTP e2e auth/privacy/pagination đã bổ sung nhưng chưa chạy được do PostgreSQL authentication và Redis của test environment. Không reset database phát triển; chưa commit/push/merge.

- **Kiểm chứng bản đưa lên PR:** Đạt 63 bộ kiểm thử đơn vị với 353 ca, TypeScript, Oxlint và Nest build. E2E dùng cơ sở dữ liệu còn vướng phụ thuộc môi trường.

### 2026-11-29 — Xuất bản GHN pickup auto-provisioning

- **Người thực hiện:** Bùi Thành Tâm; Codex hỗ trợ theo yêu cầu đẩy code lên GitHub.
- **Phạm vi:** Tự tìm header Shop ID hợp lệ để đăng ký kho theo shop, xử lý phân trang null, preflight trước CREATING và dùng GHN ID của pickup khi báo phí. Giữ kiểm soát UNKNOWN/no-blind-retry; không đưa token hoặc .env lên Git.
- **Kiểm chứng:** 64 unit suites / 361 tests, 20 payment node tests, TypeScript, Oxlint và Nest build đạt. Không tạo kho/vận đơn mới trong bước xuất bản. UNKNOWN của Second Story cần đối chiếu riêng; chưa nghiệm thu booking/callback giao hàng end-to-end.
- **Minh chứng:** docs/ghn-shop-provisioning.md; PR nối tiếp BE #88, chưa merge.

### 2026-11-29 — Gỡ bỏ chế độ SIMULATION/EVIDENCE và thống nhất luồng ví, xu, COD, đánh giá

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Loại bỏ hoàn toàn phân tách `mode` (`SIMULATION` / `EVIDENCE`) và các cột `simulationBalance` / `simulationHeldBalance` trên toàn bộ backend (`wallet`, `coins`, `checkout`, `payment`, `order`, `cod`, `dispute`, `ratings`, `shop-finance`, `seed`) để hệ thống vận hành trên một luồng sandbox thống nhất, đồng thời dọn gọn các phần phụ trợ (`shop-follows`, `wishlist`, `user`, `auth`, `chat`).
- **Prompt chính:** Gỡ bỏ hoàn toàn phân tách `mode` (`SIMULATION` / `EVIDENCE`) và `simulationBalance` / `simulationHeldBalance` trên toàn bộ các phân hệ ví, xu, thanh toán, đơn hàng, COD, khiếu nại, đánh giá và tài chính cửa hàng; thống nhất về một luồng xử lý duy nhất và cập nhật đồng bộ toàn bộ kiểm thử unit, integration và E2E.
- **Đầu ra AI được sử dụng:** Gỡ bỏ cột `mode` và `simulationBalance`/`simulationHeldBalance` khỏi các entity, schema, service và controller liên quan; tách `consumeOrderCoins` để tự động khấu trừ xu COD khi ghi nhận giao hàng thành công; cập nhật `initial-data.seed.ts` và toàn bộ các bộ kiểm thử unit, integration và E2E.
- **Phần tự làm hoặc đã chỉnh sửa:** Quyết định bỏ hẳn cơ chế tách `mode` trên môi trường sandbox thống nhất để tránh lệch giữa nguồn tiền COD và xác nhận giao hàng, rà soát thay đổi và kiểm tra toàn bộ bộ kiểm thử trước khi mở PR.
- **Cách kiểm chứng:** `pnpm check` pass 100% (Oxlint 0 warnings/errors, Prettier, TypeScript, Build); `DB_SSL=false DB_NAME=rewear_test pnpm test` pass 20/20 payment core tests và 104/104 suites (543/543 tests); `DB_SSL=false DB_NAME=rewear_test pnpm test:e2e` pass 12/12 suites (30/30 tests).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #90, branch `refactor/unify-sandbox-flow`, commit `093e597`.

### 2026-11-30 — Tinh gọn địa chỉ nhận hàng

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Codex (OpenAI)
- **Mục đích và phạm vi:** Tinh gọn địa chỉ người dùng, đồng bộ dữ liệu mẫu và luồng checkout, giữ khả năng đọc snapshot địa chỉ cũ.
- **Prompt chính:** Rà soát và tinh gọn module địa chỉ; gộp schema, giảm truy vấn, bỏ các trường không dùng, đổi địa chỉ chi tiết thành `addressLine` và cập nhật các luồng liên quan.
- **Đầu ra AI được sử dụng:** Điều chỉnh entity, schema, service và kiểm thử địa chỉ; cập nhật checkout, kho lấy hàng và seed; tạo issue FE #37 để đồng bộ API.
- **Phần tự làm hoặc đã chỉnh sửa:** Quyết định các trường cần bỏ, giữ tên mã địa giới theo GHN và chấp nhận thay đổi dữ liệu trên database phát triển.
- **Cách kiểm chứng:** `pnpm check` đạt; `pnpm test` đạt 104/104 suites, 550/550 tests và 20/20 payment core tests; `pnpm test:e2e` đạt 12/12 suites, 30/30 tests với PostgreSQL và Redis tạm.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Giữ tên cột cũ để bảo toàn dữ liệu không cần thiết với database phát triển; đã đổi cột theo yêu cầu.
- **Minh chứng:** PR #91, branch `refactor/simplify-user-address`, commit `cae1e2f`.

### 2026-11-30 — Khôi phục backend khi đổi cột địa chỉ

- **Người thực hiện:** Bùi Thành Tâm; Codex hỗ trợ chẩn đoán và sửa lỗi web không tải API.
- **Nguyên nhân:** Entity UserAddress dùng addressLine nhưng database cũ vẫn có addressLine1. Thiếu migration khiến đồng bộ schema không khởi động được; không phải người dùng lưu địa chỉ rỗng.
- **Sửa:** Migration đổi tên cột giữ dữ liệu, chạy trước synchronize; hỗ trợ database mới/đã nâng cấp và dừng an toàn nếu cả hai cột cùng tồn tại. Giữ hợp đồng pickup addressLine1 riêng.
- **Kiểm chứng:** Regression 3 case fail trước sửa, 4/4 đạt sau sửa. 66 unit suites / 379 tests, TypeScript, Oxlint và Nest build đạt. Backup riêng trước phục hồi; đối chiếu 13/13 street values giữ nguyên, 3 pickup còn đủ. Browser trang chủ và API danh mục/sản phẩm HTTP200.
- **Giới hạn:** Chỉ sửa local theo yêu cầu khôi phục; chưa xuất bản. Không reset/seed database, không tạo kho/vận đơn hoặc giao dịch tiền.
- **Minh chứng:** src/database/migrations/1796000000000-rename-user-address-line.ts, test/unit/database/address-line-migration.spec.ts, docs/address-schema-recovery.md.

### 2026-11-30 — Đổi địa chỉ checkout và kiểm tra kết nối GHN

- **Người thực hiện:** Bùi Thành Tâm; Codex hỗ trợ triển khai và kiểm chứng.
- **Thay đổi:** Cho phép đổi địa chỉ nhận trong checkout đang giữ hàng, cập nhật địa chỉ của từng đơn shop và kiểm tra báo phí theo đúng địa chỉ khi thanh toán. Bổ sung thao tác admin cho phép thử lại kết nối kho GHN sau khi kiểm tra hết danh sách shop thuộc token.
- **Kiểm chứng:** Cùng một checkout, GHN Sandbox báo 20.900 đ tại TP.HCM và 53.900 đ sau khi đổi sang Điện Biên, Hà Nội. ID checkout và hạn giữ hàng giữ nguyên. Kiểm thử hồi quy kiểm tra báo phí cũ bị từ chối khi địa chỉ đã đổi.
- **Giới hạn:** GHN Sandbox vẫn từ chối xem trước vận đơn với một số địa chỉ đã thử. Không tạo vận đơn hoặc giao dịch thanh toán trong lượt kiểm chứng này.

### 2026-12-01 — Tinh gọn cửa hàng và KYC

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Codex (OpenAI)
- **Mục đích và phạm vi:** Tinh gọn quản lý cửa hàng, thành viên, lời mời và xác minh chủ cửa hàng.
- **Prompt chính:** Rà soát và đơn giản hóa module shop và KYC, bỏ dữ liệu và kiểm tra dư thừa, đồng bộ các luồng liên quan và thông báo thay đổi API cho frontend.
- **Đầu ra AI được sử dụng:** Tách và rút gọn KYC, điều chỉnh cửa hàng và lời mời, cập nhật checkout, dữ liệu mẫu, tài liệu và kiểm thử liên quan.
- **Phần tự làm hoặc đã chỉnh sửa:** Quyết định trạng thái cửa hàng, phạm vi dữ liệu KYC và cách xử lý lời mời; trực tiếp review các thay đổi.
- **Cách kiểm chứng:** `pnpm check` đạt; `pnpm test` đạt 104 suites, 569 tests và 19 payment core tests; `pnpm test:e2e` đạt 12 suites, 29 tests trên PostgreSQL và Redis riêng.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Đã bỏ các kiểm tra và logic phân mảnh không cần thiết theo góp ý khi review.
- **Minh chứng:** PR #93, branch `refactor/extract-shop-kyc`, commit `0a15c76`.

### 2026-12-01 — Đổi địa chỉ checkout và tính lại cước GHN

- **Người thực hiện** Bùi Thành Tâm.
- **Công cụ** Codex.
- **Phạm vi** Checkout và báo giá GHN.
- **Prompt chính** Đổi địa chỉ ở checkout phải dùng báo giá của tuyến mới. Khi hãng từ chối tuyến, thông báo rõ cho buyer.
- **Đầu ra AI được sử dụng** Cập nhật luồng báo giá sau khi thay địa chỉ nhận hàng.
- **Phần sinh viên kiểm tra hoặc điều chỉnh** Tâm thử tuyến nội thành và liên tỉnh, cung cấp phản hồi GHN và yêu cầu cập nhật cước mỗi khi đổi địa chỉ.
- **Kiểm chứng** Đối chiếu phản hồi GHN Staging do Tâm ghi lại. Việc GHN trả lỗi ở một tuyến được ghi riêng với lỗi hiển thị giá khi đổi địa chỉ.
- **Minh chứng** [BE #92](https://github.com/buihaiduongdev/rewear-be/pull/92) · [`37c3325`](https://github.com/buihaiduongdev/rewear-be/commit/37c3325).

### 2026-12-02 — Tinh gọn kết nối GHN

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Codex (OpenAI)
- **Mục đích và phạm vi:** Đơn giản hóa kết nối địa chỉ lấy hàng với GHN và tách thay đổi khỏi phần KYC.
- **Prompt chính:** Rà soát dữ liệu theo dõi kết nối GHN, bỏ các trường và luồng xử lý dư thừa; kiểm tra shop trùng trước khi tạo và cập nhật frontend.
- **Đầu ra AI được sử dụng:** Rút gọn xử lý kết nối, cập nhật entity, kiểm thử và tài liệu; tạo issue frontend #45.
- **Phần tự làm hoặc đã chỉnh sửa:** Quyết định bỏ luồng đối chiếu nhiều bước và tách thay đổi sang PR riêng.
- **Cách kiểm chứng:** `pnpm check` đạt; `pnpm test` đạt 106 suites, 570 tests và 20 payment core tests; `pnpm test:e2e` đạt 12 suites, 30 tests với PostgreSQL và Redis riêng.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Chưa kiểm tra kết nối GHN thật; việc tìm shop trùng không đảm bảo chống trùng tuyệt đối.
- **Minh chứng:** PR #94, branch `refactor/ghn-connection-cleanup`, commit `16fcbdd`.

### 2026-12-02 — Hoàn tác PR shop và KYC

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Codex (OpenAI)
- **Mục đích và phạm vi:** Hoàn tác PR #93 để chuẩn bị đưa lại bản shop/KYC đã tự review.
- **Prompt chính:** Hoàn tác PR #93 trên main, xử lý xung đột và giữ nguyên các thay đổi GHN đã merge sau đó; đưa PR lên CI.
- **Đầu ra AI được sử dụng:** Bản revert PR #93, giữ lại nhật ký AI và phần GHN của PR #94.
- **Phần tự làm hoặc đã chỉnh sửa:** Quyết định hoàn tác PR và yêu cầu dùng CI cho kiểm thử tiếp theo.
- **Cách kiểm chứng:** `pnpm check` và `pnpm test` đạt (106 suites, 570 tests và 20 payment core tests); CI chạy các kiểm tra tiếp theo.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** GitHub không thể tự revert vì xung đột nhật ký AI; đã giữ các mục nhật ký hiện có.
- **Minh chứng:** PR #97, branch `revert/shop-93`, commit `b815d59`.

### 2026-12-02 — Đưa lại bản shop và KYC đã review

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Codex (OpenAI)
- **Mục đích và phạm vi:** Đưa lại bản refactor shop/KYC đã review từ worktree cá nhân sau khi hoàn tác PR #93.
- **Prompt chính:** Đưa lại toàn bộ thay đổi shop/KYC đã review, giữ phần GHN đã merge và dùng mô tả PR trước.
- **Đầu ra AI được sử dụng:** Khôi phục các thay đổi từ worktree, đồng bộ API, dữ liệu và kiểm thử liên quan.
- **Phần tự làm hoặc đã chỉnh sửa:** Quyết định và review từng phần refactor, phạm vi dữ liệu KYC và cách quản lý shop.
- **Cách kiểm chứng:** Kiểm tra diff và chạy CI trên PR theo yêu cầu; không chạy lại bộ test local.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Từng phát sinh thay đổi KYC song song trong PR #95; đã hoàn tác và đưa lại bản từ worktree đã review.
- **Minh chứng:** PR #98, branch `refactor/restore-reviewed-shop-local`, commit `623f210`.

### 2026-12-03 — Tinh gọn xử lý dữ liệu đầu vào

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Codex (OpenAI)
- **Mục đích và phạm vi:** Giảm xử lý dữ liệu đầu vào lặp lại giữa schema và service.
- **Prompt chính:** Chuyển việc làm sạch dữ liệu vào schema, bỏ các bước kiểm tra trùng lặp tại service và tách thay đổi thành PR riêng.
- **Đầu ra AI được sử dụng:** Điều chỉnh xử lý dữ liệu và kiểm thử liên quan cho sản phẩm và các luồng nghiệp vụ.
- **Phần tự làm hoặc đã chỉnh sửa:** Quyết định phạm vi tách PR và nguyên tắc xử lý dữ liệu tại schema.
- **Cách kiểm chứng:** Kiểm tra diff; CI thực hiện kiểm thử trên PR.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Chưa phát hiện.
- **Minh chứng:** PR #99, branch `buihaiduongdev/schema-input-cleanup`, commit `430f32b`.

### 2026-12-07 — Tinh gọn sản phẩm và kiểm duyệt

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Codex (OpenAI)
- **Mục đích và phạm vi:** Tinh gọn quản lý sản phẩm, kiểm duyệt và tích hợp AI tạo mô tả.
- **Prompt chính:** Rà soát và tinh gọn luồng sản phẩm, kiểm duyệt, trạng thái và truy vấn; tổ chức tích hợp Gemini theo hạ tầng AI đã thống nhất và cập nhật các phần liên quan.
- **Đầu ra AI được sử dụng:** Mã nguồn, cấu hình và kiểm thử cho sản phẩm, kiểm duyệt, AI và các luồng liên quan.
- **Phần tự làm hoặc đã chỉnh sửa:** Quyết định nghiệp vụ, trực tiếp review và chỉnh sửa product, moderation cùng các thay đổi liên quan.
- **Cách kiểm chứng:** Chạy `pnpm check`, `pnpm test:unit --runInBand` và kiểm tra diff. CI tiếp tục kiểm tra các luồng tích hợp và E2E trên PR.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Rà soát lại cách dùng state machine, trạng thái sản phẩm và các kiểm tra thừa trong moderation.
- **Minh chứng:** PR #100, branch `refactor/review-product`, commit `b8b5a8c`.

### 2026-12-07 — Tinh gọn module media và hạ tầng storage

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity (Gemini 4 Hydrogen)
- **Mục đích và phạm vi:** Tinh gọn module media và chuẩn hóa lại ranh giới kiểm tra loại file/dung lượng tại hạ tầng lưu trữ.
- **Prompt chính:** Rà soát và tinh gọn module media, đưa phần kiểm tra định dạng và dung lượng về lại hạ tầng storage theo cấu hình, bỏ phần mở rộng file dư thừa, gộp schema và chuẩn hóa lại các thao tác quản lý ảnh sản phẩm cùng kiểm thử liên quan.
- **Đầu ra AI được sử dụng:** Điều chỉnh logic kiểm tra upload ở hạ tầng storage, rút gọn xử lý upload/xác thực/sắp xếp/xóa ảnh sản phẩm, gộp schema và cập nhật bộ unit test cùng integration test liên quan.
- **Phần tự làm hoặc đã chỉnh sửa:** Quyết định đưa kiểm tra loại file và dung lượng về lại tầng hạ tầng, bỏ đuôi file trên key lưu trữ, siết chặt kiểm tra theo cửa hàng và trực tiếp rà soát từng thao tác trong module media.
- **Cách kiểm chứng:** Chạy `pnpm check` (Oxlint, Prettier, TypeScript, Build) và `pnpm test:unit --runInBand` (66 suite, 400 test) đạt 100%; các test tích hợp và E2E được kiểm tra qua CI trên PR.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Phát hiện kiểm tra trùng lặp ở tầng media và truy vấn thừa khi lấy ảnh quản lý; đã gộp và rút gọn theo review.
- **Minh chứng:** PR #101, branch `refactor/media-storage-cleanup`, commit `adb4849`.

### 2026-12-08 — Chuẩn hóa cấu trúc schema và quy tắc NestJS theo slop-lint

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity (Gemini 3.8 Flash)
- **Mục đích và phạm vi:** Khắc phục toàn bộ các cảnh báo `slop-lint` trên backend (`rewear-be`).
- **Prompt chính:** Rà soát và xử lý toàn bộ các vi phạm quy tắc `slop-lint` hiện có trên mã nguồn backend (chuẩn hóa transaction từ repository, bỏ `Promise.all` trong transaction, gộp schema đầu vào, chuyển Zod schema ra khỏi controller và gom schema/type dùng chung vào đúng thư mục), kiểm chứng lại toàn bộ kiểm thử và tạo PR riêng.
- **Đầu ra AI được sử dụng:** Điều chỉnh service, controller, schema và import liên quan tại các module và phần dùng chung, đồng thời cập nhật tiến độ review.
- **Phần tự làm hoặc đã chỉnh sửa:** Quyết định tách thành 1 PR dọn quy chuẩn riêng trước khi tiếp tục review sâu từng module, rà soát diff và kiểm tra tương thích với các thay đổi vừa merge.
- **Cách kiểm chứng:** Chạy `pnpm check` (Oxlint, Prettier, TypeScript, Build), `slop-lint src --preset nestjs` và `pnpm test:unit` (66 suite, 400 test) đạt 100%; các luồng tích hợp và E2E chờ CI kiểm tra trên PR.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Phát hiện xung đột nhẹ khi gộp nhánh với PR #101 ở phần `media` và đã giữ bản chuẩn từ `main`.
- **Minh chứng:** PR #102, branch `refactor/slop-lint-cleanup`.

### 2026-12-10 — Tinh gọn module checkout và chuẩn hóa hạ tầng vận chuyển

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity (Gemini 4 Neon)
- **Mục đích và phạm vi:** Thống nhất hạ tầng gọi đơn vị vận chuyển GHN, rà soát sơ và tinh gọn module checkout cùng trạng thái báo giá ship, cắt phụ thuộc chéo giữa checkout và shipment.
- **Prompt chính:** Rà soát và tinh gọn module checkout cùng hạ tầng shipping: đưa phần dựng payload vận chuyển thuần sang schema của shipment để cắt vòng phụ thuộc, gom truy vấn báo giá ship về 1 query, rút gọn trạng thái checkout và báo giá ship, bỏ các cột rò rỉ từ wallet trên entity checkout, cập nhật kiểm thử và tạo PR riêng.
- **Đầu ra AI được sử dụng:** Điều chỉnh hạ tầng shipping, service/schema/entity/constant của checkout, cập nhật tham chiếu ở shipment/payment/wallet/cod, bộ test liên quan và ghi chú backlog frontend/backend.
- **Phần tự làm hoặc đã chỉnh sửa:** Quyết định rút gọn trạng thái checkout còn 4 trạng thái (`HELD`, `COMPLETED`, `CANCELLED`, `EXPIRED`), thống nhất trạng thái báo giá ship (`AVAILABLE`/`UNAVAILABLE`), bỏ trường nội bộ thừa (`environment`, `parcelMethod`, `walletPaymentSelected`, `walletSelectedAt`), đổi `Checkout.status` sang enum DB và kiểm tra từng phần diff.
- **Cách kiểm chứng:** Chạy `pnpm check` (Oxlint, Prettier, TypeScript, Build), `pnpm test:payment:core` (19 test) và `pnpm test:unit` (66 suite, 400 test) đạt 100%; các luồng tích hợp và E2E chờ CI kiểm tra trên PR.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Phát hiện việc để hàm dựng payload vận chuyển ở service checkout gây phụ thuộc chéo với shipment và phát hiện 2 cột trạng thái ví bị rò sang entity checkout; đã tách sạch và bỏ dư thừa theo review.
- **Minh chứng:** PR #106, branch `refactor/review-checkout`, commit `48bcdf7`.

### 2026-12-10 — Dọn dead code theo slop-lint và gỡ cổng thanh toán MoMo

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Dọn toàn bộ mã thừa (unused files, exports, types, devDependencies), xử lý các vi phạm ranh giới schema/service theo `slop-lint` và gỡ bỏ cổng thanh toán MoMo để tập trung vào luồng thanh toán PayOS + COD.
- **Prompt chính:** Dọn các nhóm cảnh báo an toàn từ công cụ quét kiến trúc (`knip`, `no-service-mapper`, `no-inline-zod`, `import/no-duplicates`), gỡ bỏ toàn bộ tích hợp MoMo khỏi backend để chỉ giữ PayOS, cập nhật kiểm thử và backlog liên quan rồi tạo PR riêng.
- **Đầu ra AI được sử dụng:** Xóa các file/export/type không dùng, gỡ package thừa, tách mapper và schema cấu hình thanh toán về đúng thư mục `schemas/`, gỡ bỏ toàn bộ client, route, enum và nhánh xử lý MoMo cùng kiểm thử liên quan, đồng thời cập nhật backlog frontend/backend.
- **Phần tự làm hoặc đã chỉnh sửa:** Quyết định ưu tiên dọn nhóm cảnh báo không đổi nghiệp vụ trước, chủ động chốt gỡ bỏ MoMo vì thiết kế cũ gọi thẳng từ service không qua hạ tầng chung, và trực tiếp kiểm tra kết quả quét `knip`/`slop-lint`.
- **Cách kiểm chứng:** Chạy `pnpm check` (Oxlint, Prettier, TypeScript, Build), `knip` (0 issues), payment node tests (10/10 pass) và `pnpm test:unit` (65 suite, 394 test) đạt 100%; các luồng tích hợp và E2E chờ CI kiểm tra trên PR.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Phát hiện còn sót một export thừa trên state machine đơn hàng và một devDependency không dùng sau lượt dọn đầu; đã kiểm tra lại bằng `knip` và xử lý sạch về 0 issue.
- **Minh chứng:** PR #107, branch `refactor/cleanup-lint-patterns`, commit `e7fa37f`.

### 2026-12-10 — Chuẩn hóa hạ tầng cổng thanh toán PayOS và đưa cấu hình về ConfigModule

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Tổ chức lại tầng hạ tầng thanh toán theo cùng cấu trúc provider/facade với storage, shipping và AI, đồng thời chuyển toàn bộ cấu hình PayOS về ConfigModule.
- **Prompt chính:** Chuẩn hóa hạ tầng thanh toán theo pattern của storage/shipping (tách interface, facade service, module và provider PayOS), đưa cấu hình env PayOS vào ConfigModule, bỏ cờ `PAYOS_ENABLED` và các kiểm tra lặp lại ở tầng service, cập nhật kiểm thử liên quan và tạo PR riêng.
- **Đầu ra AI được sử dụng:** Xây dựng tầng facade và provider PayOS trong hạ tầng thanh toán, thêm schema/config thanh toán vào ConfigModule, cập nhật controller/service/worker của module payment sang dùng facade chung và đồng bộ các bộ kiểm thử liên quan.
- **Phần tự làm hoặc đã chỉnh sửa:** Quyết định bỏ cờ bật/tắt `PAYOS_ENABLED`, chuyển toàn bộ đọc env về ConfigModule, rút gọn tên service provider cho đồng bộ và bỏ các kiểm tra cấu hình trùng lặp trong constructor.
- **Cách kiểm chứng:** Chạy `pnpm check` (Oxlint, Prettier, TypeScript, Build), `pnpm test:payment:core` (19 test), `pnpm test:unit` (65 suite, 394 test) và `knip` (0 issue) đạt 100%; các luồng tích hợp và E2E chờ CI kiểm tra trên PR.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Phát hiện ban đầu còn giữ hàm đọc `process.env` riêng và kiểm tra cấu hình trùng lặp trong constructor provider; đã đưa hết về ConfigModule và schema validation theo review.
- **Minh chứng:** PR #108, branch `refactor/payment-infra`, commit `b8616cf`.

### 2026-12-10 — Đưa cấu hình GHN về ConfigModule và tinh gọn hàm hạ tầng

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Tập trung hóa cấu hình đơn vị vận chuyển GHN vào ConfigModule, bỏ các cờ bật tắt dư thừa, gỡ kiểm tra env trùng lặp trong luồng trả hàng tranh chấp và giảm độ phức tạp các hàm gọi API hạ tầng PayOS/GHN.
- **Prompt chính:** Chuyển toàn bộ cấu hình GHN về ConfigModule với 3 biến gọn (`GHN_BASE_URL`, `GHN_TOKEN`, `GHN_SHOP_ID`), bỏ 2 cờ `GHN_SANDBOX_ENABLED` và `GHN_BOOKING_ENABLED`, xóa đoạn đọc `process.env` trực tiếp ở ngoài module cấu hình, tách nhỏ 2 hàm hạ tầng có độ phức tạp cao và cập nhật kiểm thử liên quan rồi tạo PR riêng.
- **Đầu ra AI được sử dụng:** Thêm schema và config vận chuyển vào ConfigModule, chuyển dịch vụ GHN sang inject ConfigService, gỡ đoạn kiểm tra env lặp ở luồng trả hàng tranh chấp, tách helper giảm độ phức tạp ở hạ tầng PayOS và GHN cùng cập nhật các unit test liên quan.
- **Phần tự làm hoặc đã chỉnh sửa:** Quyết định bỏ hẳn 2 cờ bật tắt thừa, chuẩn hóa tên biến môi trường GHN dùng chung cho cả staging lẫn production và kiểm tra kết quả quét quy tắc `no-process-env-outside-config`.
- **Cách kiểm chứng:** Chạy `pnpm check` (Oxlint, Prettier, TypeScript, Build), `pnpm test:payment:core` (19 test), `pnpm test:unit` (65 suite, 392 test), `knip` (0 issue) và `slop-lint` (0 lỗi đọc env ngoài config) đạt 100%; các luồng tích hợp và E2E chờ CI kiểm tra trên PR.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Ban đầu vẫn giữ lại 2 cờ `GHN_SANDBOX_ENABLED` và `GHN_BOOKING_ENABLED` cùng tên biến cũ; đã lược bỏ và chuẩn hóa lại gọn theo review.
- **Minh chứng:** PR #109, branch `refactor/shipping-config`, commit `15bcf70`.

### 2026-12-11 — Khử trùng lặp mã nguồn tại order, shipment và dispute theo jscpd

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Loại bỏ các khối mã copy-paste lặp lại ở nhóm module đơn hàng, vận đơn và tranh chấp mà không thay đổi nghiệp vụ, chuẩn bị mã nguồn gọn sạch cho giai đoạn review sâu từng module.
- **Prompt chính:** Dọn các khối mã trùng lặp theo kết quả quét `jscpd` không làm thay đổi nghiệp vụ: gom hàm tính hạn ngày làm việc về tiện ích dùng chung, gom các đoạn ghi sự kiện đơn hàng kèm outbox, gom đoạn khởi tạo sổ cái đơn hàng và các hàm khóa bản ghi tranh chấp, sau đó kiểm chứng toàn bộ kiểm thử và tạo PR riêng.
- **Đầu ra AI được sử dụng:** Tách hàm tính hạn ngày làm việc dùng chung, helper ghi sự kiện đơn hàng, helper khởi tạo bản ghi sổ cái và helper khóa bản ghi tranh chấp, đồng thời cập nhật import ở các module và kiểm thử liên quan.
- **Phần tự làm hoặc đã chỉnh sửa:** Rà soát diff, yêu cầu bỏ lớp wrapper trung gian thừa khi gọi hàm khóa bản ghi tranh chấp và xác nhận phạm vi thay đổi không ảnh hưởng nghiệp vụ.
- **Cách kiểm chứng:** Chạy `pnpm check` (Oxlint, Prettier, TypeScript, Build), `pnpm test:unit` (65 suite, 391 test), `knip` (0 issue) và `slop-lint` (giảm `jscpd` từ 17 xuống 8, tổng còn 22 issue) đạt 100%; các luồng tích hợp và E2E chờ CI kiểm tra trên PR.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Phát hiện giữ lại một method wrapper thừa chỉ gọi lại helper trong service xử lý tranh chấp; đã xóa và gọi trực tiếp helper theo review.
- **Minh chứng:** PR #110, branch `refactor/dedup-order-utils`, commit `a85a15c`.

### 2026-12-11 — Tinh gọn module payment, bỏ PaymentRefund và hoàn ví trực tiếp trong webhook

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Loại bỏ bảng `PaymentRefund`, luồng hàng đợi/lease retry hoàn tiền muộn và 2 API Admin refund thừa (tàn dư từ MoMo), chuyển sang cộng thẳng vào ví người mua ngay trong transaction webhook/reconcile PayOS, đồng thời làm mỏng `PaymentService`/`PaymentWorker` và cắt vòng phụ thuộc `payment <-> wallet`.
- **Prompt chính:** Cắt bỏ phần xử lý hoàn tiền thanh toán muộn rườm rà (`PaymentRefund`, nửa sau `PaymentWorker` và 2 endpoint Admin refund), cộng trực tiếp vào ví buyer ngay khi PayOS báo thanh toán muộn trên checkout đã hết hạn, tách `verifiedPayosCapture` ra khỏi `PaymentService` và bỏ so khớp `JSON.stringify` dễ gãy, kiểm chứng bằng unit/integration test thật với PostgreSQL và smoke test gọi API PayOS thật rồi mở PR.
- **Đầu ra AI được sử dụng:** Xóa entity `PaymentRefund`, gỡ 2 endpoint và schema Admin refund, rút gọn `PaymentWorker` chỉ giữ phần đối chiếu `PaymentAttempt`, chuyển `PaymentService.applyResult` sang cộng thẳng ví nội bộ qua `WalletCredit.paymentId` (unique chống cộng trùng), tách `payment-capture.helper.ts`, cập nhật các bộ kiểm thử và ghi chú đồng bộ Frontend.
- **Phần tự làm hoặc đã chỉnh sửa:** Rà soát kiến trúc 5 module tiền, quyết định cắt bỏ `PaymentRefund`, yêu cầu tách `verifiedPayosCapture` ra khỏi `PaymentService` và bỏ 2 dòng so khớp `JSON.stringify` trên `items`/`address`, cung cấp cấu hình `.env` thực tế để smoke test PayOS.
- **Cách kiểm chứng:** Chạy `pnpm check` (Oxlint, Prettier, TypeScript, Build), `pnpm test:payment:core` (16/16 pass), `pnpm test:unit` (65 suite, 387 test pass), `test:integration` thật với PostgreSQL (26 suite, 156 test pass), `knip` (0 issue), `slop-lint` (giảm từ 22 xuống 19 issue, bỏ vòng `payment <-> wallet`) và smoke test gọi PayOS thật (`createPaymentLink` → `getPaymentLink` → `cancelPaymentLink`).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Phát hiện ban đầu còn giữ `verifiedPayosCapture` export trực tiếp trong `PaymentService` (gây vòng phụ thuộc với `WalletService`) và còn 2 chỗ test integration cũ truyền mock rỗng cho `WalletService`; đã tách helper và cập nhật đầy đủ.
- **Minh chứng:** PR #111, branch `refactor/simplify-payment-module`, commit `0f92a4e`.

### 2026-12-11 — Gộp thanh toán bằng ví thành 1 bước và bỏ bảng WalletCheckoutHold

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Loại bỏ cơ chế thanh toán ví 2 bước (`reserve` → `confirm`/`release`), xóa bảng `WalletCheckoutHold`, cột `heldBalance` trên ví VND và 3 endpoint dư thừa; chuyển `POST /checkouts/:id/payments/wallet` sang trừ ví, ghi `WalletDebit`, tạo đơn và đóng checkout trong 1 transaction duy nhất.
- **Prompt chính:** Cắt bỏ `WalletCheckoutHold`, cột `heldBalance` trên `WalletAccount`, file `wallet-hold.helper.ts` và 3 API `GET/confirm/release` thừa; gộp thanh toán ví về 1 bước nguyên tử trên `POST /checkouts/:id/payments/wallet`, gỡ các kiểm tra hold ví chéo ở `checkout`, `payment`, `cod` và `dispute`, tách `verifiedWalletCapture` gọn tương đồng `verifiedPayosCapture`, kiểm chứng và mở PR riêng.
- **Đầu ra AI được sử dụng:** Xóa `wallet-checkout-hold.entity.ts` và `wallet-hold.helper.ts`, lược bỏ `heldBalance` khỏi `WalletAccount`/`WalletService`/`walletViewSchema`, thêm unique `checkoutId` + snapshot `orders` trên `WalletDebit`, viết gọn `WalletCheckoutService.pay`, tách `wallet-capture.helper.ts`, dọn tham chiếu chéo ở `checkout`/`payment`/`cod`/`dispute`, cập nhật kiểm thử và ghi chú đồng bộ Frontend.
- **Phần tự làm hoặc đã chỉnh sửa:** Chốt chủ trương bỏ cơ chế hold ví 2 bước (vì Rewear chỉ hỗ trợ thanh toán full bằng ví ngay trong cùng DB PostgreSQL) và review kết quả kiểm thử cùng phạm vi thay đổi contract Frontend.
- **Cách kiểm chứng:** Chạy `pnpm check` (Oxlint, Prettier, TypeScript, Build), `pnpm test:payment:core` (16/16 pass), `pnpm test:unit` (65 suite, 386 test pass), `test:integration` thật với PostgreSQL cho 4 bộ `wallet-checkout`, `wallet-payout-accounting`, `payment`, `cod` (36/36 pass), `knip` (0 issue) và `slop-lint` (`eslint(complexity)` giảm từ 9 xuống 8).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #112, branch `refactor/wallet-one-step-checkout`, commit `4600c84`.

### 2026-12-11 — Bỏ cơ chế chấm điểm cấm COD phức tạp và gom helper tạo đơn hàng dùng chung

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Cắt bỏ hệ thống chấm điểm/cấm COD phức tạp (`CodPolicy`, `CodRestriction`, `CodBuyerCancellation` và 2 API `/cod/restrictions/*`), thay bằng kiểm tra giới hạn đơn COD đang hoạt động gọn trong `CodService`, bỏ `forwardRef` giữa `CodModule` và `OrderModule`, đồng thời gom logic tạo đơn hàng từ checkout dùng chung cho cả PayOS, COD và Wallet.
- **Prompt chính:** Cắt bỏ `CodPolicy`, 2 bảng `CodRestriction`/`CodBuyerCancellation` và 2 API restrictions không dùng ở FE; giữ kiểm tra cơ bản tối đa 5 đơn COD đang hoạt động và hạn mức 50 triệu, bỏ `clock_timestamp()` trong `cod`, tách helper tạo `Order` dùng chung cho PayOS/COD/Wallet để khử trùng lặp `jscpd`, kiểm chứng toàn bộ và mở PR riêng.
- **Đầu ra AI được sử dụng:** Xóa `cod.policy.ts`, `cod-restriction.entity.ts` và `cod-buyer-cancellation.entity.ts`, gỡ 2 endpoint restrictions khỏi `CodController`, gỡ `CodPolicy` và `forwardRef` khỏi `OrderModule`/`OrderService`, tạo `checkout-order-creation.helper.ts` dùng chung ở `CodService`/`PaymentService`/`WalletCheckoutService`, cập nhật bộ kiểm thử unit/integration liên quan.
- **Phần tự làm hoặc đã chỉnh sửa:** Đối chiếu xác nhận FE không có màn hình gọi `/cod/restrictions/*`, chốt giữ giới hạn đơn COD tối giản (tối đa 5 đơn đang hoạt động và 50 triệu/đơn) và review phạm vi khử trùng lặp tạo đơn.
- **Cách kiểm chứng:** Chạy `pnpm check` (Oxlint, Prettier, TypeScript, Build), `pnpm test:payment:core` (16/16 pass), `pnpm test:unit` (65 suite, 385 test pass), 6 bộ `test:integration` thật với PostgreSQL (`cod`, `wallet-checkout`, `order`, `seed`, `shipment`, `payment`: 49/49 pass), `knip` (0 issue) và `slop-lint` (`jscpd` giảm từ 10 xuống 6, bỏ sạch `no-db-clock-query` tại `cod` và `wallet`).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #114, branch `refactor/simplify-cod-and-order-creation`, commit `33675e0`.


### 2026-12-11 — Bỏ cơ chế thu hồi xu thưởng và cắt vòng phụ thuộc coins ↔ dispute ↔ order

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Bỏ cơ chế thu hồi ngược xu thưởng (`clawbackCoins`, `adjustPurchaseReward`) và đơn giản hóa dịch vụ thưởng xu để chỉ cộng thưởng 0.5% một lần duy nhất khi đơn hàng đã chuyển sang trạng thái hoàn tất (`COMPLETED`), đồng thời cắt sạch 2 vòng phụ thuộc module cuối cùng (`coins ↔ dispute ↔ order`) và loại bỏ truy vấn `clock_timestamp()` trong module xu.
- **Prompt chính:** Loại bỏ hoàn toàn cơ chế thu hồi xu thưởng thừa (`clawbackCoins`, `adjustPurchaseReward`), để dịch vụ thưởng xu dựa trực tiếp vào trạng thái đơn hàng hoàn tất thay vì kiểm tra lại hạn 72 giờ/tranh chấp/nguồn tiền, cắt 2 vòng `no-module-cycle` cuối cùng trên toàn backend, giữ nguyên API lịch sử/số dư xu cho Frontend, kiểm chứng toàn bộ và mở PR.
- **Đầu ra AI được sử dụng:** Gỡ lệnh gọi điều chỉnh xu thưởng khỏi quy trình hoàn tiền tranh chấp, xóa hàm thu hồi xu trong `CoinService`, viết gọn `CoinRewardService` chỉ thưởng một lần khi đơn hàng ở trạng thái hoàn tất (đã trừ khoản hoàn tiền tranh chấp nếu có), thay truy vấn `clock_timestamp()` bằng `new Date()` và cập nhật các bộ kiểm thử unit/integration liên quan.
- **Phần tự làm hoặc đã chỉnh sửa:** Rà soát và chốt phương án bỏ cơ chế thu hồi ngược xu (vì xu chỉ cộng sau khi đơn đã hoàn tất và qua cửa sổ khiếu nại), giữ nguyên contract API xu cho Frontend.
- **Cách kiểm chứng:** Chạy `pnpm check` (Oxlint, Prettier, TypeScript, Build), `pnpm test:payment:core` (16/16 pass), `pnpm test:unit` (65 suite, 385 test pass), toàn bộ `test:integration` thật với PostgreSQL (27 suite, 153 test pass) và `slop-lint` (`no-module-cycle` giảm từ 2 xuống **0** trên toàn bộ 548 file).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #116, branch `refactor/simplify-coin-rewards`.


### 2026-12-11 — Đơn giản hóa tính số dư rút tiền Shop, bỏ phân bổ theo từng đơn và dọn kiểm tra quyền trùng lặp

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Loại bỏ bảng phân bổ rút tiền theo từng đơn hàng (`ShopPayoutAllocation`) và truy vấn SQL CTE phức tạp trong phân hệ tài chính shop, chuyển sang tính số dư rút được và công nợ trên tổng số dư cấp shop; bỏ các kiểm tra quyền quản trị/chủ shop lặp lại trong service khi Guard ở controller đã đảm nhiệm, thay truy vấn `clock_timestamp()` bằng `new Date()` và hạ độ phức tạp hàm xác nhận chuyển khoản.
- **Prompt chính:** Cắt bỏ `ShopPayoutAllocation` và truy vấn phân bổ nguồn rút tiền theo từng đơn, thay bằng phép tổng số dư cấp shop (`available`, `paidOut`, `payoutLocked`, `paidOutDebt`, `shippingDebit`), gỡ `assertAdmin`/`assertOwner` lặp lại trong service, bỏ `SELECT clock_timestamp()`, làm gọn hàm xác nhận chuyển khoản để hết cảnh báo complexity, giữ nguyên contract API cho Frontend, kiểm chứng toàn bộ và mở PR.
- **Đầu ra AI được sử dụng:** Xóa entity phân bổ rút tiền và module truy vấn CTE cũ, thêm hàm tổng hợp số dư cấp shop (`readShopPayoutBalance`) không phụ thuộc sang phân hệ tranh chấp, viết gọn dịch vụ rút tiền và controller, tách nhỏ phần kiểm tra idempotent/biên lai UNC trong luồng xác nhận chuyển khoản và cập nhật các bộ kiểm thử đơn vị/tích hợp liên quan.
- **Phần tự làm hoặc đã chỉnh sửa:** Rà soát nguyên nhân thiết kế cũ, xác nhận Frontend không hiển thị phân bổ theo từng đơn và chốt phương án gộp tổng số dư cấp shop.
- **Cách kiểm chứng:** Chạy `pnpm check` (Oxlint, Prettier, TypeScript, Build), `pnpm test:payment:core` (16/16 pass), `pnpm test:unit` (64 suite, 379 test pass), toàn bộ `test:integration` thật với PostgreSQL (27 suite, 153 test pass) và `slop-lint` (`eslint(complexity)` giảm từ 8 xuống 7, `no-db-clock-query` giảm từ 24 xuống 23, `no-module-cycle` giữ 0).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #117, branch `refactor/simplify-shop-finance`.


### 2026-12-11 — Dọn sạch truy vấn clock_timestamp() và chuẩn hóa merge entity

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Loại bỏ toàn bộ 23 truy vấn `SELECT clock_timestamp() AS now` còn lại trên toàn backend (chuyển sang `new Date()`) và thay `Object.assign` bằng `manager.merge` khi cập nhật tài khoản ngân hàng của shop.
- **Prompt chính:** Quét sạch 23 chỗ `no-db-clock-query` còn lại trên backend, chuẩn hóa `manager.merge` ở phân hệ tài chính shop, giữ nguyên cấu trúc các hàm lớn (không tách complexity cơ học), kiểm chứng đầy đủ và cập nhật PR.
- **Đầu ra AI được sử dụng:** Thay thế 23 truy vấn lấy giờ từ cơ sở dữ liệu bằng `new Date()` trên 9 file dịch vụ/worker, chuyển cập nhật tài khoản ngân hàng sang `manager.merge` và cập nhật fixture thời gian trong bộ kiểm thử dịch vụ thanh toán.
- **Phần tự làm hoặc đã chỉnh sửa:** Review và yêu cầu bỏ phần tách complexity cơ học để giữ diff gọn, đúng trọng tâm.
- **Cách kiểm chứng:** Chạy `pnpm check` (Oxlint, Prettier, TypeScript, Build), `pnpm test:payment:core` (16/16 pass), `pnpm test:unit` (64 suite, 379 test pass) và `slop-lint` (`no-db-clock-query`: 23 → **0**, `no-module-cycle`: **0**).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Khi bỏ `clock_timestamp()` trong kiểm thử `payment-service.node.test.mjs`, fixture checkout cũ dùng mốc năm 1970 khiến checkout bị coi là hết hạn; đã cập nhật fixture sang mốc tương đối `Date.now() + 600_000` và chạy lại pass 16/16.
- **Minh chứng:** PR #118, branch `refactor/slop-lint-and-style-cleanup`.

### 2026-12-11 — Đối soát COD và khôi phục vận đơn GHN chiều trả

- **Người thực hiện** Bùi Thành Tâm.
- **Công cụ** Codex.
- **Phạm vi** COD, hồ sơ tranh chấp và vận đơn trả.
- **Prompt chính** Cho admin ghi từng đợt GHN chuyển COD. Khôi phục vận đơn trả nếu lần tạo trước chưa rõ kết quả.
- **Đầu ra AI được sử dụng** Luồng ghi nhận tiền COD, kiểm tra khoản phân bổ và phục hồi mã vận đơn trả.
- **Phần sinh viên kiểm tra hoặc điều chỉnh** Tâm chốt kiểm tra tiền nhận một phần, nhận đủ, thử gửi lại và yêu cầu giữ hai luồng khi xử lý xung đột Git.
- **Kiểm chứng** Commit có test tích hợp đối soát và vận đơn trả. PR có thêm commit kiểm tra điều kiện đối soát trước khi quyết toán khoản hoàn.
- **Minh chứng** [BE #113](https://github.com/buihaiduongdev/rewear-be/pull/113) · [`2a1a54e`](https://github.com/buihaiduongdev/rewear-be/commit/2a1a54e).

### 2026-12-11 — Hoàn đúng tiền thực trả và xu đã dùng

- **Người thực hiện** Bùi Thành Tâm.
- **Công cụ** Codex.
- **Phạm vi** Ví, xu và hoàn tiền tranh chấp.
- **Prompt chính** Khi hủy hoặc hoàn một món có dùng xu, trả đúng hai phần. Chờ hết hạn khiếu nại mới thưởng xu.
- **Đầu ra AI được sử dụng** Logic phân bổ và ghi riêng tiền, xu hoàn. Cập nhật thời điểm đủ điều kiện thưởng và test tích hợp.
- **Phần sinh viên kiểm tra hoặc điều chỉnh** Tâm duyệt nguyên tắc hoàn phần đã trả vào ví, trả phần xu về số dư xu và chờ xử lý tranh chấp trước khi thưởng.
- **Kiểm chứng** Commit cập nhật các suite về hoàn tiền tranh chấp, thưởng xu, PayOS và ví.
- **Vấn đề phát hiện khi rà soát** Luồng cũ có thể cộng vào ví cả giá trị xu đã dùng. Bản sửa ghi riêng hai loại, đồng thời dời thời điểm thưởng.
- **Minh chứng** [BE #119](https://github.com/buihaiduongdev/rewear-be/pull/119) · [`55dd61f`](https://github.com/buihaiduongdev/rewear-be/commit/55dd61f).

### 2026-12-12 — Thống nhất hủy đơn và giới hạn checkout nhiều shop

- **Người thực hiện** Bùi Thành Tâm.
- **Công cụ** Codex.
- **Phạm vi** Đơn hàng, COD, ví và PayOS.
- **Prompt chính** Buyer dùng ví hoặc PayOS cần có luồng hủy phù hợp. Kiểm tra ca có bốn đơn COD hoạt động rồi checkout thêm hai shop.
- **Đầu ra AI được sử dụng** Gom điều kiện hủy và giới hạn đặt đơn. Sửa phép đếm có tính cả số đơn sắp tạo trong checkout.
- **Phần sinh viên kiểm tra hoặc điều chỉnh** Tâm nêu ca dùng ví khi seller chưa xác nhận và yêu cầu kiểm tra biên bốn đơn cộng hai shop.
- **Kiểm chứng** Bản sửa phép đếm nằm ở commit `e9eda9e` trong cùng PR. Các thay đổi hủy và giới hạn chung nằm ở commit được dẫn.
- **Vấn đề phát hiện khi rà soát** Phép đếm dựa trên đơn đang hoạt động có thể bỏ sót các đơn sắp tạo từ checkout nhiều shop.
- **Minh chứng** [BE #120](https://github.com/buihaiduongdev/rewear-be/pull/120) · [`10af046`](https://github.com/buihaiduongdev/rewear-be/commit/10af046).

### 2026-12-13 — Báo lỗi khi tạo vận đơn trả bằng kho GHN ban đầu

- **Người thực hiện** Bùi Thành Tâm.
- **Công cụ** Codex.
- **Phạm vi** Trả hàng từ hồ sơ tranh chấp.
- **Prompt chính** Khi không tạo được vận đơn trả với shop GHN của vận đơn đi, hiển thị nguyên nhân để admin biết cách xử lý.
- **Đầu ra AI được sử dụng** Bổ sung phản hồi lỗi cho luồng tạo vận đơn trả dùng thông tin shop GHN gốc.
- **Phần sinh viên kiểm tra hoặc điều chỉnh** Tâm thử luồng trả hàng và yêu cầu kiểm tra các trường hợp vận đơn cũ khác cấu hình shop hiện tại.
- **Kiểm chứng** Đối chiếu thay đổi trên PR. Phản hồi lỗi chỉ cho biết vấn đề của lượt tạo tương ứng.
- **Minh chứng** [BE #122](https://github.com/buihaiduongdev/rewear-be/pull/122) · [`03370b7`](https://github.com/buihaiduongdev/rewear-be/commit/03370b7).

### 2026-12-14 — Bổ sung logo cửa hàng trong hội thoại, tên người đánh giá và đồng bộ cấu hình môi trường cục bộ

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Bổ sung đường dẫn logo cửa hàng vào dữ liệu trả về của API hội thoại, trả tên người mua ở API đánh giá cửa hàng công khai, chuẩn hoá định danh schema OpenAPI cho báo cáo vi phạm, đồng bộ biến cổng Docker Compose theo `.env` và mở rộng dữ liệu mẫu khởi tạo phục vụ kiểm thử giao diện.
- **Prompt chính:** Bổ sung trường logo cửa hàng trong API danh sách và chi tiết hội thoại chat để frontend hiển thị avatar shop, đồng bộ tên biến cổng Postgres/Redis trong cấu hình Docker Compose theo `.env`, hoàn thiện dữ liệu mẫu cùng tên người đánh giá công khai rồi kiểm chứng và mở PR.
- **Đầu ra AI được sử dụng:** Bổ sung join quan hệ logo cửa hàng và trả đường dẫn ảnh công khai trong dữ liệu hội thoại chat; bổ sung tên người mua ở đánh giá công khai của cửa hàng và định danh schema mục tiêu báo cáo vi phạm cho OpenAPI; đồng bộ tên biến cổng trong cấu hình Docker Compose và cập nhật script cùng dữ liệu mẫu khởi tạo.
- **Phần tự làm hoặc đã chỉnh sửa:** Rà soát các thay đổi dữ liệu mẫu và đánh giá, xác nhận khớp hợp đồng OpenAPI phía frontend, kiểm tra kết quả kiểm thử đơn vị và biên dịch trước khi mở PR.
- **Cách kiểm chứng:** `pnpm check` (Oxlint, Prettier, TypeScript, Nest build) pass 100%, `pnpm test:unit` pass 64/64 suites (379/379 tests).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #123, branch `feat/chat-shop-logo-and-seed-updates`, commit `6df8991`.

### 2026-12-14 — Đồng bộ hủy vận đơn theo mã GHN

- **Người thực hiện** Bùi Thành Tâm.
- **Công cụ** Codex, GitHub plugin.
- **Phạm vi** Worker vận đơn và adapter GHN.
- **Prompt chính** So sánh kết quả tra theo mã vận đơn và mã đơn do Re.wear gửi khi backend chờ xác nhận hủy.
- **Đầu ra AI được sử dụng** Worker tra theo mã GHN khi đã có vận đơn và đang chờ hủy. Cập nhật adapter và test hồi quy.
- **Phần sinh viên kiểm tra hoặc điều chỉnh** Tâm tự chạy lệnh tra cứu trên máy. GHN trả `cancel` theo mã vận đơn, trong khi Re.wear vẫn báo `ready_to_pick`.
- **Kiểm chứng** Có bằng chứng tra GHN Staging và test cho adapter, tích hợp vận đơn. Ca này chỉ kiểm tra nhánh hủy.
- **Vấn đề phát hiện khi rà soát** Đường tra theo mã nội bộ không trả trạng thái cho ca Staging đã ghi nhận. Bản sửa dùng mã vận đơn GHN khi chờ hủy.
- **Minh chứng** [BE #124](https://github.com/buihaiduongdev/rewear-be/pull/124) · [`47856e0`](https://github.com/buihaiduongdev/rewear-be/commit/47856e0).

### 2026-12-14 — Điều kiện đánh giá shop và dấu xác minh

- **Người thực hiện** Bùi Thành Tâm.
- **Công cụ** Codex, GitHub plugin.
- **Phạm vi** Ratings, dữ liệu shop và kiểm thử KYC.
- **Prompt chính** Cho buyer đánh giá khi có căn cứ giao hàng hợp lệ. Trả dữ liệu hạng và dấu xác minh để frontend hiển thị.
- **Đầu ra AI được sử dụng** Thêm API điều kiện đánh giá, dữ liệu đính kèm, hạng và cờ xác minh công khai.
- **Phần sinh viên kiểm tra hoặc điều chỉnh** Tâm chốt cách hiển thị sao từ đánh giá đầu tiên, hạng và dấu xác minh shop riêng.
- **Kiểm chứng** CI BE #125 đạt. Các suite liên quan bao gồm rating, dữ liệu shop và KYC.
- **Minh chứng** [BE #125](https://github.com/buihaiduongdev/rewear-be/pull/125) · [`d88b99e`](https://github.com/buihaiduongdev/rewear-be/commit/d88b99e).

### 2026-12-16 — Mở rộng dữ liệu seed (staff, KYC, review, địa chỉ/giá, GHN) và bổ sung thông tin shop công khai

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Tích hợp đồng bộ GHN vào lệnh `seed:reset` một bước, làm đa dạng dữ liệu seed (tài khoản staff, email theo tên shop, KYC chủ shop, thêm review, đa dạng giá và địa chỉ), trả thêm `followerCount`, `location` (quận/huyện, tỉnh/thành) và `ownerVerified` ở chi tiết shop/sản phẩm, đồng thời làm mượt thông báo lỗi thiếu thông tin duyệt sản phẩm.
- **Prompt chính:** Chuẩn hóa seed 1 lệnh chạy kèm GHN, thêm tài khoản staff và KYC shop đã duyệt, bổ sung review, trả thêm số lượng follower, khu vực giao hàng và cờ xác thực chủ shop để đồng bộ giao diện.
- **Đầu ra AI được sử dụng:** Cập nhật dữ liệu và runner seed, bổ sung truy vấn `followerCount`, `location` trong dịch vụ shop và `ownerVerified` trong chi tiết sản phẩm, cập nhật unit test tương ứng.
- **Phần tự làm hoặc đã chỉnh sửa:** Rà soát không để lộ địa chỉ chi tiết hay số điện thoại của shop qua API công khai (chỉ trả tên quận/tỉnh), điều chỉnh câu thông báo lỗi giá sản phẩm cho tự nhiên.
- **Cách kiểm chứng:** `pnpm check` (Oxlint, Prettier, TypeScript, Nest build) đạt 0 lỗi, `pnpm test:unit` đạt 64/64 suites (390/390 tests), `pnpm seed:reset` chạy thành công kèm GHN.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #126, branch `feat/seed-staff-kyc-and-shop-trust`, commit `1fd94df`.

### 2026-12-17 — Bổ sung index cho khóa ngoại còn thiếu và nâng các cột tiền tệ lên bigint

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Tối ưu tốc độ truy vấn theo khóa ngoại trên các bảng giao dịch/tài khoản, bổ sung index cho worker quyết toán đơn hàng, và nâng các cột tiền tệ từ `integer` lên `bigint` kèm giới hạn an toàn `Number.MAX_SAFE_INTEGER`.
- **Prompt chính:** Rà soát thiết kế cơ sở dữ liệu hiện tại, bổ sung các index còn thiếu cho khóa ngoại và truy vấn quyết toán đơn hàng, đồng thời nâng các cột lưu tiền từ int sang bigint cùng hằng số giới hạn và unit test liên quan.
- **Đầu ra AI được sử dụng:** Bổ sung transformer dùng chung cho cột `bigint`, cập nhật giới hạn `MAX_VND_AMOUNT`, thêm `@Index` cho các khóa ngoại hay truy vấn và nâng kiểu cột tiền tệ trên các entity liên quan cùng unit test kiểm tra biên giá trị.
- **Phần tự làm hoặc đã chỉnh sửa:** Rà soát phạm vi chỉ sửa ở các entity/schema phù hợp, đồng bộ lại schema trên cơ sở dữ liệu cục bộ kèm chạy seed kiểm chứng toàn bộ.
- **Cách kiểm chứng:** `pnpm check` (Oxlint, Prettier, TypeScript, Nest build) pass 100%, unit tests đạt 64/64 suites (390/390 tests), `pnpm seed:reset` đồng bộ schema và dữ liệu mẫu thành công.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Phát hiện 2 unit test biên giá trị `int4` cũ (`2147483648`) không còn phù hợp sau khi nâng `bigint`, đã cập nhật lại theo `Number.MAX_SAFE_INTEGER + 1`.
- **Minh chứng:** PR #129, branch `refactor/db-indexes-and-bigint`, commit `0326724`.
### 2026-12-17 — Tách loại thực thể thông báo cho người bán để điều hướng đúng trang

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Khắc phục lỗi khi người bán bấm vào thông báo đơn hàng hoặc khiếu nại bị chuyển nhầm sang trang chi tiết đơn của người mua (gây lỗi 404).
- **Prompt chính:** Kiểm tra nguyên nhân người bán bấm vào thông báo đơn hàng/khiếu nại bị báo lỗi 404 không tìm thấy đơn hàng, tách loại thực thể thông báo riêng cho phía người bán để frontend điều hướng đúng sang trang quản lý đơn và khiếu nại của shop.
- **Đầu ra AI được sử dụng:** Tách `entityType` cho thông báo gửi tới thành viên/chủ shop (`seller_order`, `seller_dispute`) thay vì dùng chung `order` với người mua.
- **Phần tự làm hoặc đã chỉnh sửa:** Kiểm tra luồng click thông báo thực tế trên giao diện người bán, đối chiếu với phía frontend và xác nhận các kiểm thử liên quan.
- **Cách kiểm chứng:** `pnpm check` (Oxlint, Prettier, TypeScript, Nest build) đạt 0 lỗi, kiểm thử đơn vị phân hệ thông báo đạt 4/4 suites (6/6 tests).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #128, branch `fix/seller-notification-entity-type`, commit `01f4038`.


### 2026-12-17 — Gộp bảng giao dịch ví và bỏ bảng trung gian ảnh đánh giá shop

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Rút gọn lược đồ cơ sở dữ liệu theo đề xuất đã thống nhất (giảm bảng trung gian và bảng tách đôi cùng bản chất), giữ nguyên hợp đồng API cho frontend.
- **Prompt chính:** Gộp hai bảng ghi nhận cộng/trừ ví người mua thành một bảng giao dịch ví thống nhất có phân loại và giữ các chỉ mục duy nhất theo loại giao dịch; bỏ bảng trung gian gắn ảnh đánh giá shop để kiểm tra quyền sở hữu và đính kèm trực tiếp qua bảng media; đồng bộ seed và bỏ tham số thừa ở hàm hoàn tiền khiếu nại.
- **Đầu ra AI được sử dụng:** Tạo entity giao dịch ví hợp nhất (`WalletTransaction`) kèm 3 partial unique index, cập nhật các service ví/đơn hàng/thanh toán/khiếu nại/seed/test sang dùng `WalletTransaction`, xoá `ShopRatingMedia` và cập nhật `RatingsService` dùng trực tiếp `MediaService`, xoá tham số `_now` không dùng ở `refundFunding`.
- **Phần tự làm hoặc đã chỉnh sửa:** Cô lập đúng phạm vi 2 mục đã chốt với nhánh chính (tách phần Coin để bàn riêng), yêu cầu rebase thẳng lên `main`, bỏ file migration để reload trực tiếp trên DB dev và kiểm tra lại kết quả test.
- **Cách kiểm chứng:** Chạy `pnpm check` (0 lỗi), `pnpm test:unit` (64/64 suites, 389/389 tests pass), và các suite integration liên quan đến ví, thanh toán, đơn hàng, đánh giá, khiếu nại trên PostgreSQL test.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Ban đầu AI gộp cả phần Coin và tạo nhánh từ PR khác; đã yêu cầu revert phần Coin, bỏ file migration và rebase lại thẳng lên `main`.
- **Minh chứng:** PR #130, branch `refactor/consolidate-wallet-coin-rating-tables`, commit `36cbffb`.


### 2026-12-17 — Thu gọn phân hệ xu về hai bảng tài khoản và sổ cái giao dịch

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Thu gọn phân hệ xu thưởng từ 4 bảng xuống 2 bảng (`coin_accounts` và `coin_transactions`) cho đồng nhất với mô hình sổ cái của ví, bỏ bảng tạm giữ xu và các cột dư thừa từ cơ chế thu hồi xu cũ.
- **Prompt chính:** Thu gọn phân hệ xu thưởng xuống còn 2 bảng tài khoản xu và sổ cái giao dịch xu (`DEBIT`, `REWARD`, `REFUND`), bỏ bảng tạm giữ xu và các cột `heldBalance`, `entitlement`, `recoveredAmount`, dùng trực tiếp khóa bản ghi checkout kết hợp ràng buộc duy nhất theo đơn hàng để chống ghi trùng, cập nhật toàn bộ service và kiểm thử liên quan rồi mở PR.
- **Đầu ra AI được sử dụng:** Xoá 3 bảng cũ (`coin_reservations`, `coin_order_debits`, `coin_purchase_rewards`) và tạo bảng sổ cái `coin_transactions` có chỉ mục duy nhất theo cặp đơn hàng–loại giao dịch và chỉ mục tra cứu lịch sử; bỏ `heldBalance` và nâng số dư xu lên kiểu `bigint`; chuyển luồng giữ/nhả xu theo `checkout.coinDiscount` và gộp bước ghi nhận trừ xu đơn hàng cho cả PayOS, Ví và COD về một hàm chung kèm đối chiếu tổng chiết khấu và người mua; dọn gọn schema API và cập nhật các bộ kiểm thử liên quan.
- **Phần tự làm hoặc đã chỉnh sửa:** Phản biện kiến trúc bỏ bảng tạm giữ xu và các cột tàn dư, tự review diff phát hiện và yêu cầu bổ sung kiểm tra bắt buộc trạng thái `HELD` khi hoàn xu checkout, khôi phục bước đối chiếu tổng xu đơn hàng với checkout, gộp hai hàm trừ xu trùng lặp và tối ưu chỉ mục lịch sử trước khi mở PR.
- **Cách kiểm chứng:** Chạy `pnpm check` (Oxlint, Prettier, TypeScript, Nest build) pass 100%, `pnpm test:unit` pass 64/64 suites (390/390 tests), 9 bộ integration test liên quan đến xu, thanh toán, COD, ví, tranh chấp và seed đều pass, `pnpm seed:reset` pass.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Lần đầu còn bỏ lỏng kiểm tra `checkout.status` khi hoàn xu checkout, bỏ mất bước đối chiếu tổng chiết khấu xu của đơn hàng với checkout và để trùng hai hàm trừ xu; đã yêu cầu sửa đủ 4 điểm review và chạy lại kiểm thử pass trước khi push.
- **Minh chứng:** PR #131, branch `refactor/consolidate-coin-transactions`, commit `92121d8`.


### 2026-12-17 — Tinh gọn lược đồ cơ sở dữ liệu (bỏ 5 bảng thừa ở giỏ hàng, xác thực, đánh giá, báo cáo và xác minh giao hàng)

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Rút gọn các bảng trung gian và bảng dư thừa trong `rewear-be` mà vẫn giữ nguyên nghiệp vụ chính và hợp đồng API đang dùng ở frontend.
- **Prompt chính:** Rà soát toàn bộ lược đồ cơ sở dữ liệu backend để loại bỏ các bảng trùng lặp và ít giá trị: bỏ bảng giỏ hàng cha và gắn trực tiếp sản phẩm giỏ hàng theo người dùng; gộp bảng refresh token vào bảng auth token theo loại token và bỏ quan hệ ngược không dùng; bỏ bảng lịch sử phiên bản đánh giá cùng cơ chế kiểm duyệt ẩn từng phần đánh giá không dùng; bỏ bảng trung gian bằng chứng báo cáo vi phạm để lưu trực tiếp mảng media trên báo cáo; bỏ bảng xác minh giao hàng riêng và chuyển bằng chứng ảnh giao hàng sang bảng vận đơn, đồng thời xóa hàm xác minh giao hàng thủ công đã bỏ route.
- **Đầu ra AI được sử dụng:** Bỏ 5 bảng (`carts`, `refresh_tokens`, `shop_rating_versions`, `violation_report_evidence`, `order_delivery_verifications`) cùng các entity/factory/endpoint thừa tương ứng; cập nhật `cart_items`, `auth_tokens`, `shop_ratings`, `violation_reports`, `shipments` và toàn bộ các service, seed, unit/integration/e2e tests liên quan.
- **Phần tự làm hoặc đã chỉnh sửa:** Trực tiếp đánh giá và chốt từng bảng nên xóa hay giữ lại (giữ nguyên tách bạch sổ cái và thanh quyết toán shop, giữ bằng chứng ảnh giao hàng của shipper trên vận đơn để không vỡ giao diện chi tiết đơn), phát hiện và yêu cầu sửa lỗi decorator dư trên controller đánh giá, đồng thời nghiệm thu diff và kiểm thử trước khi mở PR.
- **Cách kiểm chứng:** `pnpm check` pass 100% (Oxlint, Prettier, TypeScript, Nest build); `pnpm test:unit` pass 64/64 suites (388/388 unit tests); các bộ kiểm thử tích hợp mục tiêu cho giỏ hàng, xác thực, đánh giá, báo cáo, vận đơn, đơn hàng, khiếu nại và thưởng xu đều pass.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Phát hiện còn sót decorator `@Get(':id/history')` trên hàm phản hồi đánh giá và ban đầu nhận định nhầm bảng xác minh giao hàng không lưu ảnh giao hàng của shipper; đã kiểm tra lại luồng webhook vận đơn và chuyển cột `deliveryEvidence` sang `shipments` trước khi chốt.
- **Minh chứng:** PR #132, branch `refactor/drop-carts-table`, commit `7e3f4a5`.


### 2026-12-18 — Bỏ bảng trung gian bằng chứng khiếu nại và cơ chế gắn nhãn giả

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Xóa bảng `dispute_evidence` và cơ chế kiểm tra nhãn bằng chứng (`tags`) không được sử dụng trên giao diện người dùng, thống nhất luồng đính kèm và tải bằng chứng khiếu nại trực tiếp qua bảng `media` tương tự báo cáo vi phạm.
- **Prompt chính:** Xóa bảng trung gian `dispute_evidence`, bỏ cơ chế `DISPUTE_EVIDENCE_TAG` và hàm kiểm tra nhãn tối thiểu hình thức, chuyển các bảng khiếu nại (`dispute_issues`, `dispute_messages`, `dispute_appeals`) sang lưu trực tiếp `mediaIds`, bỏ endpoint gắn bằng chứng trung gian và đổi 2 endpoint tải bằng chứng theo cặp mã đơn hàng và mã media, cập nhật kiểm thử liên quan và mở PR.
- **Đầu ra AI được sử dụng:** Xóa entity `DisputeEvidence` và gỡ khỏi module khiếu nại; đổi `evidenceIds` sang `mediaIds` trên 3 bảng issue/message/appeal; bỏ `DISPUTE_EVIDENCE_TAG`, `hasMinimumDisputeEvidence`, `POST orders/:id/dispute-evidence` và field `tags`; cập nhật `DisputeService` và `DisputeAdjudicationService` kiểm tra media riêng tư trực tiếp qua `MediaService` và tải bằng chứng theo `orderId + mediaId`; cập nhật toàn bộ fixture và bộ kiểm thử liên quan.
- **Phần tự làm hoặc đã chỉnh sửa:** Phát hiện cơ chế `tags` thực tế không được người dùng chọn trên giao diện mà chỉ tự gán cứng để vượt qua kiểm tra hình thức, quyết định bỏ hẳn bảng trung gian và thống nhất mô hình lưu `mediaIds` với phân hệ báo cáo vi phạm.
- **Cách kiểm chứng:** `pnpm check` pass 100% (Oxlint, Prettier, TypeScript, Nest build); `pnpm test:unit` pass 64/64 suites (387/387 unit tests); 9/9 bộ kiểm thử khiếu nại (unit, integration, e2e — 32/32 tests) đều pass.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Ban đầu AI đề xuất giữ bảng `dispute_evidence` vì thấy có cột `tags` ở backend, sau khi người dùng yêu cầu kiểm tra thực tế giao diện frontend mới phát hiện `tags` chỉ được gán cứng tự động nên đã thống nhất xóa bỏ hoàn toàn.
- **Minh chứng:** PR #134, branch `refactor/drop-dispute-evidence`, commit `06af679`.
### 2026-12-17 — Thu gọn bảng đơn hàng (bỏ 8 cột trùng lặp và chuyển các mốc hủy/nhận hàng sang đọc từ lịch sử sự kiện)

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Rút gọn bảng `orders` từ 33 xuống 25 cột bằng cách loại bỏ các cột trùng lặp, mã chết và các mốc đã được ghi nhận trong `order_events`, vẫn giữ nguyên hợp đồng API trả về cho frontend.
- **Prompt chính:** Rà soát các cột trên bảng `orders` để xóa các cột thừa hoặc trùng (`deliveryVerifiedAt`, `cancelRequestedAt`, `stockReleaseReviewIds`, `acceptedAt`) và chuyển 4 cột hủy/nhận hàng (`cancelledAt`, `cancellationReason`, `cancellationNote`, `receiptConfirmedAt`) sang suy ra trực tiếp từ bảng `order_events` thông qua pure mapper ở tầng schema, đồng thời sửa lại sự kiện hủy khi hoàn hàng về `RETURN_INSPECTED` và cập nhật các bộ kiểm thử liên quan.
- **Đầu ra AI được sử dụng:** Gộp `deliveryVerifiedAt` về `deliveryObservedAt`, bỏ `cancelRequestedAt`, `stockReleaseReviewIds`, `acceptedAt`, `cancelledAt`, `cancellationReason`, `cancellationNote`, `receiptConfirmedAt` khỏi `Order`; thêm hàm map thuần trong `order.schema.ts` để tổng hợp 4 trường từ `OrderEvent`; đổi `resolveReturned` sang sự kiện `RETURN_INSPECTED`; cập nhật giới hạn hủy COD sang `INNER JOIN order_events` và cập nhật toàn bộ service, seed, test liên quan.
- **Phần tự làm hoặc đã chỉnh sửa:** Đánh giá từng cột nên giữ hay bỏ dựa trên truy vấn thực tế và quy ước phân lớp, yêu cầu tách pure mapper về `schemas/order.schema.ts` thay vì đặt lẫn query DB trong helper và nghiệm thu toàn bộ diff cùng kiểm thử.
- **Cách kiểm chứng:** `pnpm check` pass 100% (Oxlint, Prettier, TypeScript, Nest build); `pnpm test:unit` pass 64/64 suites (388/388 unit tests); các bộ kiểm thử tích hợp mục tiêu cho đơn hàng, thanh quyết toán, COD, đánh giá, khiếu nại và vận đơn đều pass.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Phát hiện luồng xử lý hàng hoàn về đang ghi trùng sự kiện `CANCEL_APPROVED` với luồng người mua hủy và ban đầu đặt hàm map kèm query DB trong helper; đã chỉnh sang sự kiện `RETURN_INSPECTED` và tách pure mapper về tầng schema.
- **Minh chứng:** PR #133, branch `refactor/trim-order-columns`, commit `ddf503c`.

### 2026-12-20 — Bổ sung API vận hành Admin, thống kê doanh thu, fallback GHN và chuẩn hóa seed E2E

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Khép kín các luồng E2E thực tế cho cả 3 vai trò Buyer/Seller/Admin: bổ sung API tra cứu đơn toàn sàn và thống kê doanh thu (Admin/Seller), mở danh mục Admin gồm cả danh mục ẩn, trả đầy đủ ảnh kiểm duyệt sản phẩm đang chờ duyệt, bổ sung fallback GHN sandbox và tài liệu kế hoạch kiểm thử.
- **Prompt chính:** Rà soát và hoàn thiện các đầu việc phát sinh khi kiểm thử E2E toàn hệ thống: bổ sung endpoint tra cứu đơn hàng toàn sàn và thống kê doanh thu theo 7/14/30 ngày cho Admin và Shop; mở endpoint danh mục Admin trả đủ danh mục active/inactive; bổ sung danh sách ảnh và phí sàn vào chi tiết kiểm duyệt/đơn hàng/đối soát COD/tài chính shop; thêm fallback báo giá cước GHN, endpoint giả lập book đơn khi sandbox lỗi và cache 24h danh mục địa giới hành chính; đồng bộ dữ liệu seed và hoàn thiện tài liệu test plan.
- **Đầu ra AI được sử dụng:** Bổ sung `GET admin/orders`, `GET admin/orders/:id`, `GET admin/analytics/revenue`, `GET shops/:shopId/analytics/revenue` và `commissionBasisPoints` trong `OrderController`/`OrderService`; thêm `GET categories/admin`; bổ sung mảng `media` trong `ModerationService.findOne`; bổ sung `shopName`/`trackingCode`/`deliveredAt` trong `CodReceiptService` và `subtotal`/`platformFee` trong `ShopFinanceService`; thêm fallback `/v2/shipping-order/fee` và `POST shipments/ghn/simulate-book`; thêm cache in-memory 24h trong `AdministrativeDivisionService`; cập nhật seed (số dư test, sản phẩm 1k, `disputeDeadlineAt` cho đơn `completed`, fallback GHN shop) và hoàn thiện `docs/submission_docs/TEST_PLAN_AND_CASES.MD`.
- **Phần tự làm hoặc đã chỉnh sửa:** Trực tiếp kiểm thử E2E toàn bộ luồng mua hàng, thanh toán, giao nhận GHN, đối soát COD, khiếu nại và rút tiền để phát hiện từng điểm thiếu sót; quyết định giữ nguyên quy tắc chờ đủ 72h trước khi quyết toán thay vì bỏ qua khi người mua mới bấm xác nhận nhận hàng; rà soát diff và kiểm thử toàn bộ hệ thống.
- **Cách kiểm chứng:** `pnpm check` pass 100% (Oxlint, Prettier, TypeScript, Nest build); `test/unit` pass 64/64 suites (389/389 unit tests).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Ban đầu AI đề xuất cho phép quyết toán ngay khi đơn chuyển sang `completed`; sau khi đối chiếu lại thiết kế bảo vệ người mua (vẫn cho mở khiếu nại trong 72h sau xác nhận nhận hàng), đã giữ nguyên quy tắc chờ hết 72h và chỉ bổ sung `disputeDeadlineAt` cho các đơn seed `completed` bị thiếu.
- **Minh chứng:** PR #136, branch `feat/admin-ops-analytics-and-e2e-fixes`, commit `051997a`.

### 2026-12-20 — Sửa pipeline CD deploy lên AWS EC2 bằng runner ARM64 gốc và phân quyền SSM

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Khắc phục lỗi treo bước build Docker ARM64 qua giả lập QEMU và lỗi phân quyền OIDC/SSM khi chạy pipeline triển khai tự động lên AWS EC2.
- **Prompt chính:** Kiểm tra nguyên nhân pipeline CD thất bại ở bước OIDC, treo build QEMU và lỗi quyền SSM; cập nhật workflow sử dụng runner ARM64 gốc và đồng bộ cấu hình IAM trong Terraform.
- **Đầu ra AI được sử dụng:** Chuyển `deploy.yml` sang runner `ubuntu-24.04-arm` và gỡ bước `setup-qemu-action`; cập nhật `terraform/environments/aws/main.tf` bổ sung `sub` OIDC kèm ID tài khoản/repo và tách statement `SSMCommandRead` cho `ssm:GetCommandInvocation` trên `Resource: *`.
- **Phần tự làm hoặc đã chỉnh sửa:** Đối chiếu log CloudTrail/GitHub Actions, xác minh cấu hình IAM thực tế trên AWS và kiểm chứng triển khai đầy đủ lên EC2 kèm đồng bộ schema và seed dữ liệu staging.
- **Cách kiểm chứng:** Workflow `deploy.yml` (run `50613179384`) chạy thành công 100% trong 1 phút 40 giây; API Swagger tại `http://13.212.149.134/api/docs-json` trả về `200 OK` sau khi đồng bộ schema và seed dữ liệu mẫu.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện sau khi kiểm chứng trực tiếp qua CloudTrail và chạy thật pipeline trên GitHub Actions.
- **Minh chứng:** PR #138, branch `fix/cd-arm64-runner`, run `50613179384`.

### 2026-12-20 — Hoàn thiện đặc tả SRS/SDD và tài liệu quy chuẩn chất lượng mã nguồn

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Hoàn thiện hai tài liệu bàn giao thuộc `LIST_TASK.MD` (`DOC-04` và `DOC-05`): đặc tả yêu cầu và thiết kế hệ thống chuẩn IEEE (`SRS_SDD.MD`) cùng quy chuẩn mã nguồn và kiểm soát chất lượng (`CODING_CONVENTION.MD`).
- **Prompt chính:** Soạn tài liệu SRS/SDD chuẩn IEEE dựa trên danh mục tác vụ, nhật ký quyết định, 38 sơ đồ UML/ERD, từ điển dữ liệu 50 thực thể hiện hành và ma trận truy vết; đồng thời chuẩn hóa tài liệu quy chuẩn mã nguồn cho Backend/Frontend.
- **Đầu ra AI được sử dụng:** Tổng hợp `docs/submission_docs/SRS_SDD.MD` (FR/NFR định lượng, giải trình phạm vi tên đề tài, kiến trúc tổng thể, từ điển dữ liệu 50 bảng thực thể thực tế, ma trận truy vết) và `docs/submission_docs/quality_reports/CODING_CONVENTION.MD`.
- **Phần tự làm hoặc đã chỉnh sửa:** Đối chiếu phạm vi đề tài thực tế với tên đề tài trên hệ thống, xác nhận 5 chỉ tiêu NFR định lượng, kiểm tra danh sách thực thể và kết quả chạy kiểm thử thực tế trước khi mở PR.
- **Cách kiểm chứng:** `pnpm check` (Oxlint, Prettier, TypeScript, Nest build) đạt 0 lỗi; `pnpm test:unit` đạt 64/64 suites (389/389 tests); `git diff --check` không có lỗi định dạng.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện sau khi đối chiếu trực tiếp với danh sách entity, sơ đồ `.puml` và kết quả kiểm thử trên `main`.
- **Minh chứng:** PR #137, branch `docs/srs-sdd-and-quality`.

### 2026-12-20 — Gỡ 2 tài khoản seed người bán dư thừa (`seller-1`, `seller-2`)

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Loại bỏ 2 tài khoản seed dư thừa không gắn với cửa hàng nào (`seller-1`, `seller-2`) trong bộ dữ liệu mẫu để danh sách tài khoản đăng nhập thử nghiệm gọn và đúng thực tế các vai trò.
- **Prompt chính:** Kiểm tra việc sử dụng `seller-1` và `seller-2` trong dữ liệu seed và test; xóa 2 tài khoản cùng địa chỉ tương ứng, điều chỉnh dữ liệu đánh giá shop sang các tài khoản còn lại và cập nhật kiểm thử tích hợp seed.
- **Đầu ra AI được sử dụng:** Bỏ `seller-1`/`seller-2` khỏi `SEED_ACCOUNTS` và `SEED_USER_ADDRESSES`; cập nhật các đánh giá mẫu trong `initial-data.seed.ts` dùng đúng 6 tài khoản còn lại; cập nhật kỳ vọng số lượng user (`6`) và địa chỉ (`11`) trong `test/integration/seed.spec.ts`.
- **Phần tự làm hoặc đã chỉnh sửa:** Phát hiện 2 tài khoản dư thừa trong log seed, xác nhận phạm vi ảnh hưởng tới `seedShopRatings` và kiểm thử tích hợp trước khi chốt sửa.
- **Cách kiểm chứng:** `pnpm check` đạt 0 lỗi; `DB_NAME=rewear_test pnpm test:seed` pass 1/1 suite.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện sau khi chạy kiểm thử tích hợp seed trực tiếp trên PostgreSQL.
- **Minh chứng:** PR #139, branch `refactor/trim-unused-seed-sellers`.

### 2026-12-20 — Dọn tài liệu, chuẩn hóa README bàn giao và sắp xếp thư mục kiểm thử

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Lưu trữ cục bộ và gỡ các tài liệu nháp/placeholder thừa, tách kế hoạch/quyết định nội bộ khỏi `submission_docs/`, viết lại README bàn giao chuẩn tiếng Anh, xuất báo cáo độ phủ kiểm thử và gom các tệp test lẻ vào đúng phân tầng thư mục.
- **Prompt chính:** Chuyển các tài liệu nháp cũ sang lưu trữ cục bộ, xóa các `.gitkeep` thừa, dời `PLAN.MD` và `DECISIONS.md` ra `docs/`, cập nhật KPI và báo cáo coverage từ kết quả chạy thật, viết lại `README.md` theo chuẩn open-source và sắp xếp lại các tệp trong `test/unit/` và `test/payment/`.
- **Đầu ra AI được sử dụng:** Gỡ 6 tài liệu nháp và 3 `.gitkeep`; dời `PLAN.MD` & `DECISIONS.md` ra `docs/`; cập nhật `README.md`, `docs/README.md`, `TEST_PLAN_AND_CASES.MD`, `coverage_report.json`; gom 10 unit test và 5 payment test vào đúng cấu trúc thư mục.
- **Phần tự làm hoặc đã chỉnh sửa:** Chỉ định rõ danh mục tệp giữ/dọn, yêu cầu `README.md` viết tiếng Anh không lộ tài khoản mẫu và kiểm chứng trực tiếp qua bộ kiểm thử thực tế.
- **Cách kiểm chứng:** `pnpm check` đạt 0 lỗi; `DB_SSL=false REDIS_PORT=6377 DB_NAME=rewear_test pnpm test:cov` pass 103/103 suites (581/581 tests, đạt 85.94% Lines); `pnpm test:unit` pass 64/64 suites (389/389 tests).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện sau khi kiểm chứng toàn bộ bộ kiểm thử và CI.
- **Minh chứng:** PR #140, branch `docs/archive-stale-notes`.


### 2026-12-21 — Sửa lỗi thanh toán PayOS, đồng bộ phiên checkout/ví, múi giờ UTC và chuẩn hóa dữ liệu demo

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Khắc phục các lỗi phát hiện sau buổi demo UAT gồm: phản hồi PayOS chậm, mất phiên giữ hàng khi đóng tab hoặc đổi tài khoản, giới hạn đơn đang xử lý đếm nhầm đơn tranh chấp/trả hàng, lịch sử ví chưa hiển thị dòng chi tiêu kèm danh sách đơn, lệch múi giờ trên máy local và chuẩn hóa bộ dữ liệu/tài khoản demo (`@demo.dev`).
- **Prompt chính:** Giảm độ trễ đối soát PayOS, bổ sung API trả phiên checkout đang giữ hàng từ cơ sở dữ liệu thay vì lưu ở trình duyệt, loại đơn tranh chấp/trả hàng khỏi giới hạn đơn đang xử lý, trả thêm lịch sử chi tiêu ví kèm mã đơn hàng, ép múi giờ UTC đồng nhất với PostgreSQL và chuẩn hóa bộ tài khoản cùng dữ liệu mẫu demo.
- **Đầu ra AI được sử dụng:** Điều chỉnh hằng số đối soát PayOS (`5s`/`10s`) và kiểm thử chính sách tương ứng; bổ sung `GET /api/checkouts/active`; cập nhật bộ lọc giới hạn đơn đang xử lý; bổ sung `debits` kèm `orderIds` vào `GET /api/wallet/mine`; đặt `process.env.TZ = 'UTC'`; cập nhật seed tài khoản `@demo.dev`, người mua bị hạn chế COD (`buyer-2@demo.dev`), dữ liệu tranh chấp/trả hàng/rút tiền cho Second Story và đơn hủy hoàn ví thực tế.
- **Phần tự làm hoặc đã chỉnh sửa:** Trực tiếp kiểm thử thực tế trên luồng PayOS, Ví, COD và giỏ hàng; phát hiện các lỗi lệch múi giờ, chặn giới hạn 5 đơn do seed và dòng cộng tiền trống trên ví; chốt quy ước bộ tài khoản `@demo.dev` và kiểm chứng toàn bộ bộ kiểm thử trước khi mở PR.
- **Cách kiểm chứng:** Chạy `pnpm check` đạt 0 lỗi; `pnpm test:unit` pass 64/64 suites (389/389 tests); các bộ integration liên quan (`seed`, `payment`, `wallet-checkout`, `cod`, `commerce-flow`) pass 5/5 suites (43/43 tests).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Phát hiện bộ đếm đơn đang xử lý cũ tính luôn đơn `DISPUTE`/`RETURNS` gây chặn mua hàng sau seed và lỗi múi giờ local macOS làm lệch 7 tiếng; đã sửa triệt để và kiểm chứng lại.
- **Minh chứng:** PR #141, branch `fix/payment-checkout-wallet-demo-seed`.


### 2026-12-21 — Bổ sung lý do hủy đơn, sắp xếp theo cập nhật gần nhất, sửa đồng bộ GHN và nâng cấp UI đơn hàng/tranh chấp

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Hoàn thiện trải nghiệm quản lý đơn hàng ở cả hai phía (lý do hủy đơn cho Buyer, sắp xếp theo thời gian cập nhật gần nhất, đồng bộ nút Refresh, tắt thông báo lỗi 404 toàn cục cho query tùy chọn), khắc phục lỗi ghi đè trạng thái GHN Sandbox / giả lập giao hàng lúc đang trả hàng và bổ sung 6 bộ sản phẩm mẫu mới lên R2.
- **Prompt chính:** Mở nhận lý do hủy đơn tùy chọn cho cả ba phương thức thanh toán và trả `updatedAt` ở danh sách đơn hàng; chặn GHN Sandbox ghi đè ngược `ready_to_pick` và chặn sự kiện giao hàng ghi đè đơn đang trả hàng (`RETURNS`); bổ sung 6 sản phẩm mẫu mới đã upload lên R2; đồng bộ giao diện chi tiết đơn, nút Refresh, trạng thái tranh chấp và bỏ global toast lỗi 404 trên Frontend.
- **Đầu ra AI được sử dụng:** Mở trường `reason` tùy chọn cho API hủy đơn (`COD`/`WALLET`/`PAYOS`) và thêm `updatedAt` vào schema đơn hàng; bổ sung bảo vệ `RETURNS` trong `deliveryTerminalStatuses`, tắt polling nền cho đơn giả lập và thêm log lỗi khi đặt GHN thất bại; thêm 6 sản phẩm mẫu mới (`demo-01`–`demo-06`) vào dữ liệu seed; cập nhật giao diện Frontend cho trang chi tiết đơn, drawer Seller, nút Open ở Seller Overview, tooltip trạng thái tranh chấp và nút Refresh.
- **Phần tự làm hoặc đã chỉnh sửa:** Trực tiếp kiểm thử từng màn hình trước và sau khi sửa (đối chiếu cả trường hợp revert `QueryProvider`), rà soát từng chi tiết UI (vị trí khung tranh chấp, bỏ bo tròn lệch phong cách, chuyển tooltip lên badge dùng chung) và quyết định tách riêng phần tinh gọn luồng tranh chấp sang PR sau.
- **Cách kiểm chứng:** Backend `pnpm check` đạt 0 lỗi, `pnpm test:unit` pass 64/64 suites (389/389 tests), 5 bộ integration liên quan pass 100%; Frontend `pnpm check` đạt 0 lỗi và Vitest pass 45/45 suites (266/266 tests).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Phát hiện khung Delivery truyền nhầm trạng thái đơn (`In dispute`) và khung phán quyết dùng bo tròn `rounded-lg` lệch thiết kế; đã điều chỉnh lại trước khi mở PR.
- **Minh chứng:** PR #142, branch `fix/order-cancel-ghn-and-demo-catalog`.


### 2026-12-21 — Tinh gọn luồng tự xử lý tranh chấp, tự động tạo mã trả hàng, trừ phí ship chiều về và làm gọn giao diện đơn hàng/tranh chấp

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Rút gọn các bước trung gian không cần thiết trong quy trình khiếu nại và trả hàng (cho phép Buyer tự rút khiếu nại khi bấm nhầm, Seller tự chấp nhận hoàn tiền ngay hoặc yêu cầu trả hàng tự sinh mã vận đơn hoàn, giả lập shipper nhận kiện hoàn tự hoàn tiền, ghi nhận khấu trừ phí ship chiều về vào sổ cái Shop) đồng thời đơn giản hóa giao diện trang chi tiết đơn hàng và ngăn kéo tranh chấp trên cả ba vai trò.
- **Prompt chính:** Bổ sung API và giao diện cho Buyer tự rút tranh chấp đang mở, cho Seller tự chấp nhận tranh chấp theo hai hướng (hoàn tiền ngay không cần trả hàng hoặc yêu cầu trả hàng tự sinh mã vận đơn hoàn và hoàn tiền tự động khi shipper giao kiện về shop), ghi nhận khấu trừ phí ship chiều về vào sổ cái payout của Shop khi lỗi thuộc Seller, trả mã đơn hàng trong dữ liệu tranh chấp và tinh gọn giao diện khối đơn hàng/giao nhận/tranh chấp ở cả Buyer, Seller và Admin.
- **Đầu ra AI được sử dụng:** Bổ sung `POST /api/dispute-issues/:id/withdraw`, `POST /api/dispute-issues/:id/seller-accept` (hỗ trợ `requireReturn`), tự sinh mã trả hàng `RET-...`, hỗ trợ webhook giả lập kiện hoàn trong `DisputeReturnService` và `ShipmentService`, thêm `RETURN_SHIPPING_DEBIT` vào sổ cái `shop_ledger_entries` và `orderCode` trong `disputeCaseViewSchema`; đồng bộ OpenAPI/Orval và cập nhật UI Buyer/Seller/Admin/Demo Shipper cùng nút Refresh trong drawer đơn hàng.
- **Phần tự làm hoặc đã chỉnh sửa:** Trực tiếp kiểm thử từng luồng thực tế trên giao diện, góp ý tinh gọn bố cục 2 cột cho khối tranh chấp, gộp khối giao hàng và bằng chứng giao hàng, đồng bộ nhãn trạng thái vận chuyển và chốt chính sách ghi nợ phí ship chiều về vào sổ cái payout thay vì thay đổi schema DB.
- **Cách kiểm chứng:** Backend `pnpm check` đạt 0 lỗi, `pnpm test:unit` pass 64/64 suites (389/389 tests), 5 bộ integration tài chính & tranh chấp (`dispute-adjudication`, `dispute-returns`, `dispute-refunds`, `shop-payouts`, `wallet-payout-accounting`) pass 5/5 suites (26/26 tests); Frontend `pnpm check` đạt 0 lỗi và Vitest pass 45/45 suites (266/266 tests).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Phát hiện nhãn quyết định ban đầu vẫn hiển thị `Admin ruling` khi Seller tự chấp nhận, tooltip bị cắt cạnh trái và nút giả lập không nên hiện ở màn hình Buyer; đã điều chỉnh lại trước khi mở PR.
- **Minh chứng:** PR #143 (BE), PR #99 (FE), branch `feat/dispute-self-resolve`.


### 2026-12-22 — Tự động quyết toán khi người mua rút khiếu nại, bổ sung quản trị rủi ro Users/Shops và hoàn thiện hồ sơ nộp

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Tự động quyết toán tiền đơn hàng sang số dư khả dụng của cửa hàng ngay khi người mua tự rút khiếu nại; bổ sung API thống kê số đơn hoàn COD, số khiếu nại và thao tác khóa/mở cửa hàng cho quản trị viên; đồng thời hoàn thiện các báo cáo và tài liệu kỹ thuật trong `docs/submission_docs/`.
- **Prompt chính:** Gọi quyết toán ngay trong luồng người mua rút khiếu nại mà không làm thay đổi mốc thời gian lịch sử của đơn hàng; bổ sung chỉ số cảnh báo hoàn COD và số khiếu nại trên danh sách người dùng và cửa hàng quản trị, kèm API khóa/mở trạng thái cửa hàng; xuất đầy đủ các tệp báo cáo phân tích tĩnh, quét secret, lịch sử PR/CI/defect, schema database và đồng bộ lại tài liệu đặc tả, phân công và UAT.
- **Đầu ra AI được sử dụng:** Bổ sung tùy chọn `bypassWindow` trong `OrderSettlementService.settleOrder` và gọi sau khi `DisputeAdjudicationService.withdraw` đóng khiếu nại kèm ca kiểm thử tích hợp; bổ sung `codReturnCount` và `disputeCount` ở `UserService.findAll`, bổ sung `GET /api/shops/admin` và `PATCH /api/shops/admin/:shopId/status`; cập nhật `LIST_TASK.MD`, `SRS_SDD.MD`, `UAT_USABILITY_REPORT.MD`, `REFERENCES.MD`, `CODING_CONVENTION.MD`, `admin-moderation-and-verification.puml`, các tệp JSON báo cáo và `database/dump.sql`.
- **Phần tự làm hoặc đã chỉnh sửa:** Rà soát đối chiếu từng PR trong bảng phân công và ma trận truy vết `TC-01`–`TC-32`, phát hiện và chỉ định tách `disputeCount` chỉ chạy ở nhánh Admin của `ShopService`, chọn xuất `dump.sql` dạng `--schema-only` và xác nhận phạm vi cập nhật tài liệu nộp.
- **Cách kiểm chứng:** `pnpm check` đạt 0 lỗi (Oxlint, Prettier, TypeScript, Build); `pnpm test:unit` pass 64/64 suites (389/389 tests); `test/integration/dispute-adjudication.spec.ts` pass 6/6 tests.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Bản đầu ghi đè trực tiếp `disputeDeadlineAt` làm lệch điều kiện cửa sổ xác minh giao hàng và chạy truy vấn `disputeCount` cả ở API cửa hàng công khai làm lỗi unit test mock; đã chuyển sang cờ `bypassWindow` và giới hạn truy vấn ở nhánh Admin.
- **Minh chứng:** PR #146 (BE), PR #100 (FE), branch `feat/admin-risk-and-submission-docs`.


### 2026-12-22 — Đồng bộ kết quả khảo sát SUS 14 người vào báo cáo UAT và khớp 27 tài liệu tham khảo

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Cập nhật báo cáo thực nghiệm người dùng (`UAT_USABILITY_REPORT.MD`) với dữ liệu khảo sát SUS 14 người ẩn danh cùng phiên đánh giá trực tiếp (Guided Walkthrough), đồng thời đồng bộ danh mục tài liệu tham khảo (`REFERENCES.MD`) khớp 1-1 với 27 tài liệu trong báo cáo cuối.
- **Prompt chính:** Tổng hợp dữ liệu khảo sát SUS 14 người từ file CSV, tính điểm SUS theo công thức Brooke (1996), bổ sung mục góp ý từ phiên đánh giá trực tiếp và đồng bộ danh mục 27 tài liệu tham khảo (đánh dấu rõ tài liệu tiếng Việt và tiếng nước ngoài) khớp với báo cáo chính.
- **Đầu ra AI được sử dụng:** Cập nhật nội dung `docs/submission_docs/UAT_USABILITY_REPORT.MD` (SUS trung bình `81.79 / 100`, 14 người ẩn danh + 3 người Walkthrough) và `docs/submission_docs/REFERENCES.MD` (27 tài liệu `[VI]`/`[EN]`).
- **Phần tự làm hoặc đã chỉnh sửa:** Đối chiếu bảng điểm CSV thực tế, chỉnh lại văn phong súc tích, rà soát khớp số liệu và liên kết PR cải tiến trước khi mở PR.
- **Cách kiểm chứng:** Kiểm tra chéo công thức SUS, tỷ lệ hoàn thành tác vụ và đường dẫn 27 tài liệu tham khảo; `git diff --check` đạt 0 lỗi.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #147, branch `docs/sync-uat-and-references`.


### 2026-12-22 — Cập nhật bảng phân công công việc theo lịch sử Git và thêm script reset seed Staging

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Đồng bộ bảng phân công tác vụ (`docs/submission_docs/LIST_TASK.MD`) khớp với lịch sử Git thực tế (cập nhật quyền sở hữu mục sơ đồ UML cho thành viên vẽ chính, cân đối lại tổng tỷ trọng 50%–50%, bổ sung các PR mới nhất) và lưu script tự động reset + seed lại dữ liệu Staging qua AWS SSM (`scripts/reset-staging-seed.sh`).
- **Prompt chính:** Rà soát lại `LIST_TASK.MD` theo các PR vừa merge và lịch sử commit sơ đồ UML để cập nhật đúng người thực hiện, tổng tỷ trọng 50%–50%, đồng thời lưu script reset seed Staging qua AWS SSM vào thư mục `scripts/` kèm lệnh chạy nhanh trong `package.json`.
- **Đầu ra AI được sử dụng:** Cập nhật `docs/submission_docs/LIST_TASK.MD`, thêm `scripts/reset-staging-seed.sh` và script `seed:staging:reset` trong `package.json`.
- **Phần tự làm hoặc đã chỉnh sửa:** Đối chiếu lịch sử commit thực tế của nhóm (chuyển `DOC-02` về Thành Tâm để khớp các PR `#6`, `#135`, `#144`), kiểm tra bảo mật script không lưu cứng token/secret và xác nhận phạm vi đưa vào PR.
- **Cách kiểm chứng:** `pnpm check` đạt 0 lỗi, `bash -n scripts/reset-staging-seed.sh` pass, `git diff --check` pass 0 lỗi.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #148, branch `docs/update-list-task-and-staging-seed`.


### 2026-12-22 — Hoàn thiện báo cáo cuối kỳ, slide thuyết trình, video demo, sơ đồ CI/CD và bản dump CSDL nộp bài

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Hoàn thiện và đưa vào kho lưu trữ các hiện vật bàn giao cuối kỳ gồm báo cáo luận văn (`REPORT.PDF`), slide thuyết trình (`REWEAR_Presentation.pptx`), liên kết video demo (`VIDEO.TXT`), sơ đồ quy trình CI/CD (`docs/diagrams/uml/deployment/cicd-pipeline.puml`) và bản sao lưu cơ sở dữ liệu mẫu (`database/dump.sql`).
- **Prompt chính:** Vẽ bổ sung sơ đồ quy trình CI/CD bằng PlantUML cho Chương 6 báo cáo, chèn hình minh họa và cập nhật danh mục bảng biểu/hình ảnh, sau đó mở PR đưa toàn bộ các tệp nộp cuối kỳ lên nhánh chính của `rewear-be` và đồng bộ sang kho GitLab nộp bài.
- **Đầu ra AI được sử dụng:** Tạo `docs/diagrams/uml/deployment/cicd-pipeline.puml` khớp phong cách bộ sơ đồ hiện có; hỗ trợ rà soát, chuẩn hóa Chương 6 và đồng bộ các mục báo cáo trước khi xuất `REPORT.PDF`; đóng gói cập nhật các tệp nộp vào PR và đồng bộ `git subtree` sang GitLab.
- **Phần tự làm hoặc đã chỉnh sửa:** Sinh viên trực tiếp hoàn thiện, xuất bản in `REPORT.PDF`, hoàn thiện slide `REWEAR_Presentation.pptx`, quay và đăng tải video demo (`VIDEO.TXT`), xuất bản `dump.sql` kèm dữ liệu mẫu và kiểm tra lại toàn bộ tệp trước khi nộp.
- **Cách kiểm chứng:** Kiểm tra kích thước tệp, quét rò rỉ bí mật trên `dump.sql` (0 secret), kiểm tra `git diff --check` và CI GitHub Actions.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #149, branch `docs/final-submission-artifacts`.


### 2026-12-24 — Bổ sung xếp hạng cửa hàng Bayesian, mở rộng tìm kiếm sản phẩm, logo cửa hàng ở đơn hàng, chi tiết thông báo đơn hàng và đa dạng hóa dữ liệu mẫu

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Cải thiện độ chính xác khi xếp hạng cửa hàng nổi bật trên trang chủ, mở rộng khả năng tìm kiếm sản phẩm theo thương hiệu/màu sắc/danh mục/cửa hàng, bổ sung logo cửa hàng trên API đơn hàng, làm giàu nội dung thông báo đơn hàng và đa dạng hóa dữ liệu mẫu đồ secondhand.
- **Prompt chính:** Xếp hạng danh sách cửa hàng mặc định bằng trung bình Bayesian dựa trên số lượt đánh giá và điểm trung bình; mở rộng tìm kiếm sản phẩm theo thương hiệu, màu sắc, danh mục và tên cửa hàng; bổ sung `shopLogoUrl` cho API đơn hàng; đưa mã đơn `RW-...`, tên cửa hàng, tổng tiền và hành động cụ thể vào thông báo đơn hàng; bổ sung ảnh thiếu trên R2 và làm khác biệt nhẹ tiêu đề, kích thước và tình trạng các sản phẩm mẫu trùng nhau.
- **Đầu ra AI được sử dụng:** Cập nhật `shop.service.ts`, `shop.schema.ts`, `product.service.ts`, `order.module.ts`, `order.service.ts`, `order.schema.ts`, `notification-draft.builder.ts`, các file seed trong `src/database/seeds/` và cập nhật `test/unit/modules/shop/shop.service.spec.ts`.
- **Phần tự làm hoặc đã chỉnh sửa:** Kiểm tra trực tiếp trên môi trường local (`localhost:5000` / `localhost:5001`), rà soát lại dữ liệu mẫu trong PostgreSQL và R2, xác nhận lại kiểm thử đơn vị và đóng gói PR.
- **Cách kiểm chứng:** `pnpm check` đạt 0 lỗi (oxlint, prettier, TypeScript, Nest build); các test suite bị ảnh hưởng pass 11/11 suites (80/80 tests).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #151, branch `feat/marketplace-search-notifications-and-seeds`.


### 2026-12-27 — Bổ sung healthcheck, quét bảo mật CI, chỉnh interval giữ hàng, hoàn thiện hồ sơ nộp và báo cáo chất lượng

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Khắc phục các góp ý trong phiếu nhận xét trước bảo vệ gồm giám sát sức khỏe dịch vụ, quét bảo mật/phụ thuộc trên CI, đồng bộ chu kỳ quét giữ hàng theo cam kết KPI-01, dọn enum thừa, đồng bộ sơ đồ vòng đời đơn hàng và bổ sung đầy đủ minh chứng gốc vào hồ sơ nộp.
- **Prompt chính:** Rà soát từng mục trong phiếu nhận xét, bổ sung endpoint kiểm tra sức khỏe và healthcheck cho container backend, thêm job quét secret và lỗ hổng phụ thuộc vào CI, tham số hóa CIDR SSH trong Terraform, chỉnh chu kỳ quét giữ hàng về 5 giây, gỡ enum `MOMO` thừa, đồng bộ `order-lifecycle.puml` với XState 8 trạng thái, chạy lại `k6` local đầy đủ, chạy `jscpd` đo mã trùng lặp, cập nhật tài liệu nộp và mở PR.
- **Đầu ra AI được sử dụng:** Tạo `src/health.controller.ts`, cập nhật `src/app.module.ts`, `docker-compose.prod.yml`, `.github/workflows/ci.yml`, `terraform/environments/aws/`, `checkout.service.ts`, `payment.schema.ts`, `order-lifecycle.puml`, `AI_LOG.MD`, `SURVEY_EVIDENCE.MD`, `SRS_SDD.MD`, `LIST_TASK.MD`, `TEST_PLAN_AND_CASES.MD`, `REFERENCES.MD`, `PERFORMANCE_REPORT.MD`, `k6-local.txt`, `PLAGIARISM_REPORT.PDF`, bổ sung `uat_sus_responses.csv`, `survey_responses.csv`, `fe_coverage_report.json`, `duplication_report.json` và `docs/submission_docs/README.md`.
- **Phần tự làm hoặc đã chỉnh sửa:** Khởi động backend local để chạy lại `k6`, chỉnh và kiểm tra trực tiếp báo cáo trên Google Docs (căn bảng quốc hiệu, gắn hyperlink dữ liệu gốc, cập nhật mục lục) và rà soát toàn bộ thay đổi trước khi mở PR.
- **Cách kiểm chứng:** `pnpm check` đạt 0 lỗi (oxlint, prettier, TypeScript, Nest build); payment unit tests pass 3/3 suites (11/11 tests); `k6` local 100/100 requests 0% lỗi (P95 `30.16 ms`); `jscpd` ghi nhận `2.21%` BE và `1.17%` FE.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Phát hiện và sửa nguyên nhân bảng quốc hiệu bị cắt chữ do `indentStart: -182.2 pt` và căn lại độ rộng cột vừa lề A4.
- **Minh chứng:** PR #152, branch `feat/health-ci-security-and-submission-fixes`.


### 2026-12-29 — Điều chỉnh prompt AI gợi ý mô tả sản phẩm tự theo ngôn ngữ đầu vào

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Khắc phục lỗi chức năng gợi ý mô tả sản phẩm bằng AI luôn trả về tiếng Việt kể cả khi người bán nhập tiêu đề và ghi chú bằng tiếng Anh.
- **Prompt chính:** Kiểm tra prompt tạo mô tả sản phẩm bằng AI ở backend và chỉnh lại để nội dung trả về tự động theo ngôn ngữ của tiêu đề và ghi chú người bán nhập (mặc định tiếng Việt nếu không rõ).
- **Đầu ra AI được sử dụng:** Cập nhật hằng số `PRODUCT_DESCRIPTION_INSTRUCTIONS` trong `src/modules/product/constants/product.constant.ts`.
- **Phần tự làm hoặc đã chỉnh sửa:** Phát hiện lỗi khi kiểm thử trực tiếp trang đăng sản phẩm `/selling/new` và đối chiếu kiểm tra tĩnh trước khi mở PR.
- **Cách kiểm chứng:** `pnpm check` đạt 0 lỗi (Oxlint, Prettier, TypeScript, Nest build); `git diff --check` pass 0 lỗi.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #154, branch `fix/product-ai-description-language`.


### 2026-12-30 — Hoàn thiện API chi tiết cửa hàng cho Admin, luồng trả hàng khiếu nại và dữ liệu seed đầy đủ vòng đời

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Bổ sung API xem chi tiết cửa hàng dành cho quản trị viên, mở rộng dữ liệu trả về ở danh sách/chi tiết khiếu nại, tự động dùng lại thông số gói hàng và hỗ trợ tạo mã hoàn hàng mô phỏng cho đơn seed, đồng thời hoàn thiện dữ liệu seed đủ các phương thức thanh toán, mốc thời gian và bằng chứng khiếu nại.
- **Prompt chính:** Thêm endpoint xem chi tiết shop kèm thông tin chủ shop, KYC, địa chỉ lấy hàng và số liệu thống kê cho trang quản trị; trả thêm thông tin đơn hàng, ảnh đại diện sản phẩm và trạng thái phản hồi người bán trong API khiếu nại; cho phép cấp vận đơn hoàn hàng tự động lấy lại kích thước gói hàng từ vận đơn gốc và hỗ trợ sinh mã `RET-...` cho đơn mô phỏng; hoàn thiện dữ liệu seed với đủ đơn PayOS/Wallet/COD, trải ngày trong 28 ngày gần nhất, báo cáo vi phạm và 6 case khiếu nại kèm ảnh bằng chứng khớp đúng sản phẩm.
- **Đầu ra AI được sử dụng:** Cập nhật `src/modules/shop/` (`shop.schema.ts`, `shop.service.ts`, `shop.controller.ts`), `src/modules/dispute/` (`dispute.schema.ts`, `dispute.service.ts`, `dispute-return.service.ts`) và `src/database/seeds/initial-data.seed.ts`.
- **Phần tự làm hoặc đã chỉnh sửa:** Trực tiếp kiểm thử thực tế các luồng Admin, Seller, Buyer và `/demo/shipper` trên môi trường local, phát hiện lỗi lọc mảng in-memory khi reset seed và mã vận đơn hoàn thiếu tiền tố `RET-`, rà soát toàn bộ diff trước khi mở PR.
- **Cách kiểm chứng:** `pnpm check` đạt 0 lỗi (Oxlint, Prettier, TypeScript, Nest build); 64/64 bộ kiểm thử đơn vị (389/389 tests) đạt; `git diff --check` pass 0 lỗi.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Phát hiện ban đầu `seedDemoDisputesAndFinance` lọc đơn `DELIVERED` từ mảng in-memory nên sót 3 case khiếu nại khi chạy reset seed, và dữ liệu seed có sản phẩm trùng tên/ảnh; đã sửa sang truy vấn trực tiếp từ DB và đồng bộ lại ảnh `product_media`.
- **Minh chứng:** PR #159, branch `feat/admin-dispute-shop-and-seed-polish`.
