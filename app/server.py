"""Local teaching service for performance measurements. Python 3.11+, stdlib only."""
from __future__ import annotations
import json
import os
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlsplit

HOST = '127.0.0.1'
PORT = int(os.environ.get('PORT', '8765'))
MODE = os.environ.get('PERF_MODE', 'baseline').lower()
ITEMS = [
    {'id': i, 'name': f'Item {i:03}', 'category': ('books', 'electronics', 'home')[i % 3],
     'price': (i * 13) % 1700 + 20, 'stock': (i * 7) % 30}
    for i in range(1, 501)
]


def query_catalog(query: str, category: str, limit: int):
    q = query.casefold().strip()
    return [it for it in ITEMS if (not q or q in it['name'].casefold())
            and (not category or category == it['category'])][:limit]


def report_slow():
    # Teaching example: unnecessary repeated traversal creates additional work.
    result = []
    for category in ('books', 'electronics', 'home'):
        total = 0
        for _ in range(16):
            total = sum(it['price'] * (it['stock'] + 1) for it in ITEMS if it['category'] == category)
        result.append({'category': category, 'value': total})
    time.sleep(0.075)
    return result


def report_fast():
    agg = {'books': 0, 'electronics': 0, 'home': 0}
    for it in ITEMS:
        agg[it['category']] += it['price'] * (it['stock'] + 1)
    return [{'category': k, 'value': v} for k, v in agg.items()]


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        parts = urlsplit(self.path)
        params = parse_qs(parts.query)
        if parts.path == '/health':
            self.reply(200, {'status': 'ok', 'mode': MODE})
        elif parts.path == '/api/items':
            try:
                limit = max(1, min(int(params.get('limit', ['20'])[0]), 100))
            except ValueError:
                self.reply(400, {'error': 'bad limit'})
                return
            self.reply(200, {'items': query_catalog(params.get('q', [''])[0], params.get('category', [''])[0], limit)})
        elif parts.path == '/api/report':
            self.reply(200, {'summary': report_slow() if MODE == 'degraded' else report_fast()})
        elif parts.path == '/api/status':
            self.reply(200, {'message': 'ready', 'mode': MODE})
        else:
            self.reply(404, {'error': 'not found'})

    def reply(self, status: int, obj: dict):
        body = json.dumps(obj, ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, fmt, *args):
        pass


if __name__ == '__main__':
    print(f'OrderFlow Perf Stand: http://{HOST}:{PORT} (PERF_MODE={MODE})', flush=True)
    ThreadingHTTPServer((HOST, PORT), Handler).serve_forever()
