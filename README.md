# raspi-dashboard

raspi-dashboard answers two questions about a home server: is everything running, and is
anything vulnerable? It shows the answers from three tools that already run on the
server, so you don't have to open each of them.

- **Service health** from [Gatus](https://gatus.io): which services are up, and how long
  one has been down.
- **Host load** from [Beszel](https://beszel.dev): processor, memory, disk, temperature
  and uptime of each machine.
- **Vulnerabilities** from [Trivy](https://trivy.dev): serious known flaws in the
  container images you run. You can start a new scan from the page.

The dashboard was made for one Raspberry Pi and keeps no data of its own. Asking for a
scan is the only thing it can do to the server.

## Keep it behind a sign-in proxy

raspi-dashboard has no login. It relies on a proxy such as oauth2-proxy to let the right
people in, and it trusts the user name that the proxy adds to each request. Anyone who
can reach its port directly can make up that name, so keep the port closed to the
network. [SECURITY.md](SECURITY.md) explains the setup.

## Try it

You need Rust, Yarn and the Node version in `frontend/.node-version`. Start the backend:

```sh
cp backend/.env.example backend/.env
cd backend && cargo run
```

Then start the web page in another terminal:

```sh
cd frontend && yarn install && yarn dev
```

Open <http://localhost:5173>. Each panel shows an error until the backend can reach the
tool behind it. If Gatus and Beszel run on a server you can log in to, borrow them
through an SSH tunnel:

```sh
ssh -L 3001:127.0.0.1:3001 -L 8091:127.0.0.1:8091 <server>
```

Beszel also needs the name and password of a user in `backend/.env`.

## Documentation

- [Setting up a server](docs/setup.md): connecting the three tools and running the
  container
- [Reference](docs/reference.md): settings, HTTP API and the format of the scan report
- [Security](SECURITY.md): the trust model

## Develop

```sh
cargo test --workspace                           # unit tests
cargo build -p raspi-dashboard-backend           # needed by the next line
cargo test -p raspi-dashboard-e2e -- --ignored   # tests against the real binary
cd frontend && yarn validate                     # types, lint and formatting
```

`./install-hooks.sh` sets up a git hook that runs the linters before each commit.
[CLAUDE.md](CLAUDE.md) describes how the code is organised, and
[frontend/README.md](frontend/README.md) how to change the icons.
