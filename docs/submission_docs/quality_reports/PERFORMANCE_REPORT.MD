# BÁO CÁO ĐO KIỂM HIỆU NĂNG VÀ TẢI (k6 & LIGHTHOUSE)

- **Ngày thực hiện:** 20/12/2026
- **Người thực hiện:** Bùi Hải Dương (`23110197`) — Đối chiếu `KPI-02` trong [COMMITMENT_STEP3.MD](../COMMITMENT_STEP3.MD)
- **Ngưỡng cam kết (`KPI-02`):** API cốt lõi P95 **≤ 200 ms** · Frontend FCP **≤ 1.5 s** · Tỷ lệ lỗi **0%**

---

## 1. Kết quả Load Test API bằng `k6` (v2.4.0)

Kịch bản: 5 người dùng ảo (VUs) chạy liên tục trong 15 giây, gọi đồng thời 2 endpoint đọc cốt lõi (`GET /api/products?limit=12` và `GET /api/categories`), khoảng nghỉ `1.5s`.

| Môi trường | Số request | Tỷ lệ lỗi | Trung bình (`avg`) | P90 | **P95** | Kết luận `KPI-02` (`≤ 200 ms`) |
| --- | --- | --- | --- | --- | --- | --- |
| **Staging AWS EC2** (`http://13.212.149.134`, `t4g.micro`) | 90 | **0.00%** | 94.26 ms | 131.04 ms | **143.98 ms** | **Đạt** |
| **Local Production** (`http://127.0.0.1:5001`, `node dist/main`) | 100 | **0.00%** | 14.42 ms | 24.95 ms | **29.75 ms** | **Đạt** |

- **Kiểm thử giới hạn tải (Rate Limit — `NFR-04`):** Khi tăng tải lên 10 VUs không nghỉ lâu (694 requests/15s) trên Staging EC2, 99 lượt đầu (`~198` requests) trả `200 OK` với P95 `152.16 ms`; các request vượt ngưỡng đều bị `@nestjs/throttler` chặn `429 Too Many Requests` đúng thiết kế chống spam/DDoS.

---

## 2. Kết quả Đo Giao diện Frontend bằng Lighthouse (Production Build)

| Môi trường | Performance Score | **FCP** (`≤ 1.5 s`) | LCP | TBT | CLS | Speed Index | Kết luận `KPI-02` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Staging Vercel** (`https://rewear-fe-bice.vercel.app`) | **91 / 100** | **1.4 s** (`1365 ms`) | 3.2 s | 70 ms | **0** | 3.8 s | **Đạt** |
| **Local Production** (`http://127.0.0.1:5000`, `next start`) | **88 / 100** | **1.1 s** (`1056 ms`) | 4.0 s | 60 ms | **0** | 1.1 s | **Đạt** |

---

## 3. Ảnh chụp & Log Minh chứng Gốc

- **Bảng điểm Lighthouse Staging:** [lighthouse-staging.png](evidence/lighthouse-staging.png)
- **Bảng điểm Lighthouse Local:** [lighthouse-local.png](evidence/lighthouse-local.png)
- **Log kết quả `k6` Staging:** [k6-staging.txt](evidence/k6-staging.txt)
- **Log kết quả `k6` Local:** [k6-local.txt](evidence/k6-local.txt)
- **Trang chủ Staging Vercel:** [staging-fe-home.png](evidence/staging-fe-home.png)
- **Trang chủ Local Production:** [local-fe-home.png](evidence/local-fe-home.png)
