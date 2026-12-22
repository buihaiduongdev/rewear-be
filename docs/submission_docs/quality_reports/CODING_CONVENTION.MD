# QUY CHUẨN MÃ NGUỒN VÀ ĐẢM BẢO CHẤT LƯỢNG (CODING CONVENTION)

- **Phạm vi áp dụng:** `rewear-be` (NestJS 11 + TypeORM + PostgreSQL) & `rewear-fe` (Next.js 16 + React 19 + TanStack Query)
- **Phụ trách chính (`DOC-05`):** Bùi Hải Dương (`23110197`) — Hỗ trợ: Bùi Thành Tâm (`23110310`)

---

## 1. Công cụ Kiểm soát Tự động (Static Analysis & CI)

| Thành phần | Công cụ | Lệnh kiểm tra chuẩn | Chính sách Merge vào `main` |
| --- | --- | --- | --- |
| **Backend (`rewear-be`)** | Oxlint (`oxlint src test`), Prettier, TypeScript (`tsc --noEmit`), Jest, [`slop-lint`](https://github.com/buihaiduongdev/slop-lint) | `pnpm check` & `pnpm test` | Bắt buộc 0 lỗi trên GitHub Actions (`ci.yml`) kèm PostgreSQL 16 + Redis 7 và kiểm soát Shift-Left bằng [`slop-lint`](https://github.com/buihaiduongdev/slop-lint) |
| **Frontend (`rewear-fe`)** | Oxlint, ESLint, Prettier, TypeScript (`tsc --noEmit`), Vitest, [`slop-lint`](https://github.com/buihaiduongdev/slop-lint) | `pnpm check` & `pnpm test:unit` | Bắt buộc 0 lỗi lint/typecheck/build và kiểm soát Shift-Left ranh giới kiến trúc bằng [`slop-lint`](https://github.com/buihaiduongdev/slop-lint) |
| **API Contract** | Swagger/OpenAPI + Orval | Sinh client tự động từ `/api/docs-json` | Cấm viết tay `fetch` rời rạc cho endpoint đã có trên OpenAPI |
| **Bảo mật Git** | Husky pre-commit + GitGuardian / env schema | `Zod` validate `.env` lúc khởi động | Không commit secret, `.env` thật hoặc dữ liệu người dùng thật |

---

## 2. Quy chuẩn Backend (NestJS & TypeORM)

1. **Cấu trúc module:** Mỗi nghiệp vụ đặt trong `src/modules/<domain>/` tách rõ `*.controller.ts`, `*.service.ts`, `schemas/*.schema.ts`, `entities/*.entity.ts`.
2. **Ranh giới Validate:**
   - **Controller / Zod Schema:** Kiểm tra cấu trúc payload, định dạng UUID/ISO 8601, kiểu dữ liệu đầu vào.
   - **Service:** Chỉ kiểm tra sự tồn tại bản ghi trong DB, quyền sở hữu (`userId`, `X-Shop-Id`) và quy tắc nghiệp vụ.
3. **Cập nhật cục bộ (`PATCH`):** Dùng `repo.merge(entity, partial)` với đúng các trường thuộc entity đó, tránh chuỗi `if (field !== undefined)` dài dòng.
4. **Transaction & Concurrency:**
   - Service có `@InjectRepository(Entity)` mở transaction qua `this.<mainRepo>.manager.transaction(...)`, không inject thêm `DataSource`.
   - Không chạy `Promise.all(...)` trên cùng một `EntityManager` bên trong PostgreSQL transaction (tránh serialize ngầm và cảnh báo `pg`); thực hiện các truy vấn đọc kiểm tra điều kiện trước khi mở transaction.
   - Dùng khóa bi quan `pessimistic_write` cho thao tác giữ hàng/trừ số dư và bảng `outbox_events` cho sự kiện bất đồng bộ.
5. **Mapper thuần & Không phụ thuộc vòng:** Hàm map DTO/response thuần đặt tại `schemas/*.schema.ts`, tránh để hai `*.service.ts` import vòng nhau.

---

## 3. Quy chuẩn Frontend (Next.js, TanStack Query & UI)

1. **Phân tầng rõ ràng:** `app/` (routing) → `features/<domain>/` (`hooks/use-*.ts` + `components/*.tsx`) → `shared/` (UI primitives, Orval client, utilities). Cấm tầng `shared/` import ngược từ `features/` hoặc `modules/`.
2. **TanStack Query & Form:**
   - Dùng `mutation.mutate(vars, { onSuccess, onError })` và đọc trực tiếp `isPending`, `error`, `reset()` thay vì tạo `useState` trùng lặp cho loading/error.
   - Form nhiều trường dùng `react-hook-form` + `zodResolver` đặt trong `hooks/use-*.ts` với `mode: 'onTouched'` (hoặc `mode: 'onChange'` cho form 1 trường ngắn) để phản hồi lỗi sớm.
   - Component `.tsx` chỉ đảm nhiệm hiển thị thuần; hàm biến đổi/format đặt trong `utils/`.
3. **Thiết kế UI đồng nhất:** Ưu tiên dùng component từ `shadcn/ui` và shared primitives của dự án (nhất quán góc bo `rounded-none`, nút `Button` dùng chung, phản hồi thao tác bằng `toast`).

---

## 4. Quy chuẩn Git & Quy trình Pull Request

- Mọi thay đổi được tách nhánh theo tiền tố `feat/*`, `fix/*`, `refact/*`, `docs/*`, kiểm tra `pnpm check` và test liên quan trước khi mở PR.
- Mỗi PR có Assignee, Reviewer chéo giữa 2 thành viên (`buihaiduongdev` ↔ `TamBTDev`), gắn nhãn phân loại và đồng bộ nhật ký sử dụng AI (`docs/AI_USAGE_LOG.md`).
