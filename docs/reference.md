# Reference

## Settings

The backend reads environment variables. For development it also reads a `.env` file from
the folder you start it in, or from a folder above it. `backend/.env.example` is a
starting point.

| Variable | Default | Meaning |
| --- | --- | --- |
| `DASHBOARD_BIND` | `0.0.0.0:3007` | Address and port to listen on |
| `DEV_AUTH` | not set | `1` skips the check for a signed-in user. For development only |
| `GATUS_URL` | `http://127.0.0.1:3001` | Address of Gatus |
| `BESZEL_URL` | `http://127.0.0.1:8091` | Address of Beszel |
| `BESZEL_USER`, `BESZEL_PASSWORD` | not set | Read-only Beszel user. The load panel doesn't work without both |
| `BESZEL_PUBLIC_URL` | not set | Beszel's address for browsers, used for links |
| `TRIVY_SCAN_FILE` | `/var/lib/trivy/last-scan.json` | The scan report |
| `TRIVY_SCAN_REQUEST` | `/var/lib/trivy/scan-request` | File to write when a scan is wanted |
| `TRIVY_STALE_HOURS` | `96` | Age at which a report counts as stale |
| `STATIC_DIR` | `./dist` | Folder with the built web page |
| `RUST_LOG` | `info,raspi_dashboard_backend=debug` | Log level |

## API

| Request | Answer |
| --- | --- |
| `GET /status` | Version, whether Gatus and Beszel answer, and the age of the scan report in hours. Needs no sign-in |
| `GET /api/health` | Each service with its latest checks. `uptime` covers only the checks that Gatus returns, not all time |
| `GET /api/metrics` | Each machine with Beszel's latest values |
| `GET /api/cve` | The scan report with its age and totals |
| `POST /api/cve/scan` | Asks for a scan and answers 202 at once. Follow `scanned_at` in `/api/cve` to see when it is done |

Everything under `/api` answers 401 without the headers from the sign-in proxy, 502 if a
tool returns an error, and 503 if Beszel has no credentials or there is no report yet.

## Scan report

```json
{
  "scanned_at": "2026-05-31T02:00:00Z",
  "images": [
    {
      "image": "ghcr.io/example/app:main",
      "critical": 1,
      "high": 0,
      "vulns": [
        {
          "id": "CVE-2026-0001",
          "pkg": "openssl 3.0.1",
          "severity": "CRITICAL",
          "title": "Short description"
        }
      ]
    }
  ]
}
```

All fields are required. Write the report to a temporary file and rename it, so that the
dashboard never reads half a file.
