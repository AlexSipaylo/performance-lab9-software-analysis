# Performance Lab: k6 + GitHub Actions

Python 3.11+ (standard library) and Grafana k6. The app only binds to `127.0.0.1:8765`.

## Run locally

Windows PowerShell:

```powershell
$env:PERF_MODE="baseline"
py app/server.py
```

Linux/macOS:

```bash
PERF_MODE=baseline python3 app/server.py
```

In a second terminal:

```bash
k6 run tests/smoke.js
```

For the comparison, stop the server and restart with `PERF_MODE=degraded`, then execute **the same** workload. The degraded mode affects `/api/report`, not `/api/items`. Use a dedicated experiment script that exercises `/api/report`.

## Endpoints

- `/health` readiness
- `/api/items?limit=20&q=Item&category=books` product catalog
- `/api/report` aggregated report; deliberately more CPU work and simulated latency in degraded mode
- `/api/status` status

All routes are GET, no external network, no database, no user data, no destructive operations.

## GitHub Actions

The workflow `.github/workflows/performance.yml` runs a small baseline smoke test on the **GitHub-hosted runner**, with the server started inside the same job. It does not target your own PC or a public service.

To create a student performance gate, add justified thresholds and a separate short scenario (rather than making the default smoke test more expensive); avoid blindly setting timing thresholds based on a single run. Validate a deliberately failing gate and a passing gate, then revert the deliberately failing rule.

The `.github` folder can be hidden in some file managers; include it when publishing the repo.
