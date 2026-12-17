import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://127.0.0.1:8765';

export const options = {
    vus: 3,
    duration: '30s',
    summaryTrendStats: [
        'avg',
        'min',
        'med',
        'max',
        'p(90)',
        'p(95)',
        'p(99)'
    ],
    thresholds: {
        'http_req_duration{endpoint:items}': [
            'p(99)<100000'
        ],

        'http_req_duration{endpoint:report}': [
            'p(99)<100000'
        ],
    },
};

export default function () {
    const items1 = http.get(`${BASE_URL}/api/items?limit=20&q=Item&category=books`, { tags: { endpoint: 'items' } });

    check(items1, {
        'items: status 200': (r) => r.status === 200,
        'items: contains array': (r) => {
            try {
                return Array.isArray(r.json().items);
            } catch {
                return false;
            }
        },
    });


    const items2 = http.get(`${BASE_URL}/api/items?limit=20&q=Item&category=electronics`, { tags: { endpoint: 'items' } });

    check(items2, {
        'items: status 200': (r) => r.status === 200,
        'items: contains array': (r) => {
            try {
                return Array.isArray(r.json().items);
            } catch {
                return false;
            }
        },
    });


    const report = http.get(`${BASE_URL}/api/report`, { tags: { endpoint: 'report' } });

    check(report, {
        'report: status 200': (r) => r.status === 200,
        'report: correct JSON structure': (r) => {
            try {
                const data = r.json();

                return Array.isArray(data.summary)
                    && data.summary.length === 3
                    && data.summary.every(
                        item =>
                            typeof item.category === 'string'
                            && Number.isFinite(item.value)
                    );
            } catch {
                return false;
            }
        },
    });

    sleep(0.3);
}