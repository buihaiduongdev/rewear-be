import { check, sleep } from 'k6';
import http from 'k6/http';

export const options = {
  vus: 5,
  duration: '15s',
  thresholds: {
    http_req_failed: ['rate==0'],
    http_req_duration: ['p(95)<200'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://127.0.0.1:5001';

export default function () {
  const productsRes = http.get(`${BASE_URL}/api/products?limit=12`);
  check(productsRes, { 'products 200': (r) => r.status === 200 });

  const categoriesRes = http.get(`${BASE_URL}/api/categories`);
  check(categoriesRes, { 'categories 200': (r) => r.status === 200 });

  sleep(1.5);
}
