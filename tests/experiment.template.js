import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://127.0.0.1:8765';
// TODO(student): choose a workload model and justify VUs, duration and request mix.
export const options = { vus: 3, duration: '20s' };

export default function () {
  // TODO(student): compare /api/items and /api/report, add tags and checks.
  const res = http.get(`${BASE_URL}/api/report`, { tags: { endpoint: 'report' } });
  check(res, { 'status 200': (r) => r.status === 200 });
  sleep(0.3);
}
