import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://127.0.0.1:8765';
export const options = {
  vus: 2,
  duration: '12s',
  thresholds: {
    http_req_failed: ['rate<0.05'],
    http_req_duration: ['p(95)<1200'],
    checks: ['rate>0.98'],
  },
};
export default function () {
  const response = http.get(`${BASE_URL}/api/items?limit=10`, { tags: { endpoint: 'catalog' } });
  check(response, {
    'HTTP 200': (r) => r.status === 200,
    'contains items': (r) => r.body.includes('items'),
  });
  sleep(0.25);
}
