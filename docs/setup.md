# Setting up raspi-dashboard on a server

The dashboard runs beside Gatus, Beszel and Trivy, and reads from each of them in a
different way. You can leave any of them out, and its panel then shows an error.
[eetu/raspi](https://github.com/eetu/raspi) sets up everything on this page with
pyinfra, and is a working example.

## Connect Gatus

The dashboard reads Gatus's API without signing in. Gatus must therefore run without a
login of its own, so bind it to `127.0.0.1` and put the sign-in proxy in front of it for
people. If it isn't at `http://127.0.0.1:3001`, set `GATUS_URL`.

## Connect Beszel

Create a user in Beszel with the role `readonly`, and give it access to the systems you
want to see. Then set `BESZEL_USER` and `BESZEL_PASSWORD`.

With `BESZEL_PUBLIC_URL` set to the address you use for Beszel in the browser, each row
of the table links to that machine's page.

## Connect Trivy

The dashboard never runs Trivy. The two exchange files in a shared folder, by default
`/var/lib/trivy`:

- A scheduled job runs Trivy and writes `last-scan.json` in
  [this format](reference.md#scan-report).
- **Scan now** writes `scan-request`. Something has to watch that file and start the job.
  A systemd path unit can do it:

  ```ini
  [Path]
  PathChanged=/var/lib/trivy/scan-request
  Unit=trivy-cve-scan.service
  ```

[tasks/trivy.py](https://github.com/eetu/raspi/blob/main/tasks/trivy.py) has a complete
scan script with its units.

A report is marked as stale after 96 hours, which suits a scan every Monday and Thursday.
Change `TRIVY_STALE_HOURS` if you scan more or less often.

## Run the container

CI publishes `ghcr.io/eetu/raspi-dashboard:main` for 64-bit ARM. On other machines, build
the image from the `Dockerfile`.

- Let the container use the host's network, and set `DASHBOARD_BIND=127.0.0.1:3007`. The
  image listens on all interfaces otherwise.
- Mount `/var/lib/trivy` so that it can be written. The container runs as user 1000, and
  that user must own the folder.
- Never set `DEV_AUTH=1` on a server. It turns off the check for a signed-in user.

Then route the dashboard's address through the sign-in proxy. The proxy has to add the
`X-Auth-Request-User` and `X-Auth-Request-Email` headers, because the dashboard refuses
requests for data without them.

To monitor the dashboard itself, request `/status` on the local port.
