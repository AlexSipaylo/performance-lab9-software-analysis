import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://127.0.0.1:8765';

const REPORT_P95_LIMIT_MS = Number(__ENV.REPORT_P95_LIMIT_MS || 0.001);

export const options = {
    vus: 2,
    duration: '20s',

    thresholds: {
        'http_req_duration{endpoint:report}': [`p(95)<${REPORT_P95_LIMIT_MS}`],
        'http_req_failed{endpoint:report}': ['rate<0.01'],
        checks: ['rate>0.99'],
    },
};

export default function () {
    const response = http.get(`${BASE_URL}/api/report`, { tags: { endpoint: 'report' } });

    check(response, {
        'report: HTTP 200': (r) => r.status === 200,
        'report: valid JSON': (r) => {
            try {
                const data = r.json();
                return Array.isArray(data.summary) && data.summary.length === 3;
            } catch {
                return false;
            }
        },
    });

    sleep(0.5);
}