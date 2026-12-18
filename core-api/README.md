# KIT AXIS Core API — Foundation v0.2

Self-hosted Node.js + PostgreSQL API foundation for the internal KIT AXIS environment. It is not connected to the public GitHub Pages visitor website.

## Included
- PostgreSQL schema for users, projects, tasks, meetings, approvals, and audit logs.
- One-time initial CEO bootstrap protected by a secret token.
- Password hashing with bcrypt, signed JWT sessions, login rate limiting, Helmet, CORS allowlist, and role gates.
- CEO-only user creation and approval decisions.
- Local health endpoint.
- Windows PowerShell helpers for local setup, start, stop, and initial CEO account creation.

## Windows local setup

Requirements:
- Windows 10/11
- Node.js 20 or later
- Docker Desktop with its Linux container engine running
- PowerShell

Open PowerShell in `core-api` and run:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\scripts\setup-windows.ps1
```

The setup script creates a private `.env` containing random local secrets if one does not already exist, installs npm dependencies, starts PostgreSQL, waits for readiness, and applies `db/schema.sql`. It does not overwrite an existing `.env`.

Start the API:

```powershell
.\start-windows.ps1
```

In a second PowerShell window, create the first CEO account exactly once:

```powershell
.\bootstrap-windows.ps1
```

The password is requested as a secure PowerShell input and is not written to the repository. After successful bootstrap, remove or rotate `BOOTSTRAP_TOKEN` in the private `.env` file and restart the API. Keep `.env` private.

Stop PostgreSQL without deleting its database volume:

```powershell
.\stop-windows.ps1
```

To check the API while it is running, open `http://127.0.0.1:8787/api/health`. The expected response includes `"ok": true` and `"database": "connected"`.

## Manual setup

1. Copy `.env.example` to `.env` and replace every placeholder with unique random values. Use the same PostgreSQL password in `POSTGRES_PASSWORD` and the URL-encoded password portion of `DATABASE_URL`.
2. Run `docker compose up -d`.
3. Run `npm install`.
4. Apply the schema with `Get-Content .\db\schema.sql | docker compose exec -T postgres psql -U kitaxis -d kitaxis_core -v ON_ERROR_STOP=1`.
5. Run `npm start`.

## Open the internal employee workspace\n\nAfter setup, start the local API with `.\start-windows.ps1`. To open the authenticated employee registry and its local web host, run `.\open-workspace.ps1` from the `core-api` folder. Python 3 is required for the static local web host. The workspace opens at `http://127.0.0.1:5500/employees.html`; it communicates with the API at `http://127.0.0.1:8787`. Both listeners bind to loopback only.\n\nThe employee registry now reads and writes employee accounts in PostgreSQL. CEO can create accounts, update employee profile fields, and activate/deactivate accounts. New accounts require a unique employee code, work email, role, and initial password (12+ characters). On first login, the user must change that password. CEO, CTO, COO, and Manager roles can view the directory; CEO alone can administer accounts. The password is never exported in CSV.\n\nFor an existing installation, rerun `.\scripts\setup-windows.ps1` to apply the idempotent schema additions before opening the workspace. Existing employee entries stored only in browser Local Storage are not automatically migrated; export/retain them separately before switching to the database-backed directory.\n\n## API outline
- `GET /api/health`
- `POST /api/auth/bootstrap` (one-time)
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/change-password`
- `GET/POST/PATCH /api/users`
- `GET/POST/PATCH /api/projects`
- `GET/POST/PATCH /api/tasks`
- `GET/POST/PATCH /api/meetings`
- `GET/POST/PATCH /api/approvals`
- `POST /api/approvals/:id/decision` (CEO only)

Authenticated endpoints require `Authorization: Bearer <token>`.

## Network and security boundaries
The API binds to `127.0.0.1` intentionally. It is local to the Windows machine and cannot be reached from the public GitHub Pages site or other devices. Do not expose it directly to the public internet. Cross-device use requires a separately designed HTTPS deployment, certificate, firewall policy, and explicit origin configuration. Do not use plain HTTP across an untrusted LAN.

## Not yet complete / not production-ready
- The browser-based company operations prototype is not yet connected to this API; its project/task/meeting/approval records remain browser-local.
- User administration remains minimal; update/deactivate, password reset, invitation flow, refresh/revocation, and granular permission management are not implemented.
- Resource-level ownership/department authorization is not complete.
- No employee master-data migration, file storage, email, notifications, background jobs, or automated backups yet.
- No automated integration test suite, production deployment, TLS termination, penetration test, or browser/device validation is claimed.
- No real employee accounts or company records are seeded.
- Before production: implement and test a full authorization matrix, migrations, automated backup/restore drills, session revocation, HTTPS deployment, and independent security review.

Never commit `.env`, database passwords, JWT secrets, bootstrap tokens, or real employee/customer data.
