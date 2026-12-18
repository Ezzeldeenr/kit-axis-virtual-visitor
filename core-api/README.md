# KIT AXIS Core API — Foundation v0.1

A self-hosted Node.js + PostgreSQL API foundation. This is the first backend layer; it is not yet connected to the public GitHub Pages interface.

## Included
- PostgreSQL schema for users, projects, tasks, meetings, approvals, and audit logs.
- One-time initial CEO bootstrap protected by a secret token.
- Password hashing with bcrypt, signed JWT sessions, login rate limiting, Helmet, CORS allowlist, input validation, and role gates.
- CEO-only user creation and approval decisions.
- Local health endpoint.

## Requirements
- Node.js 20+
- PostgreSQL 16+ (or Docker Desktop for the included local development container)

## Local setup
1. Copy `.env.example` to `.env` and generate unique random values for `JWT_SECRET` and `BOOTSTRAP_TOKEN` (at least 32 characters each).
2. Set a strong `POSTGRES_PASSWORD` in your shell and start PostgreSQL: `docker compose up -d`.
3. Set `DATABASE_URL` in `.env` to match the database password.
4. Install dependencies: `npm install`.
5. Apply the schema: `npm run db:init`.
6. Start the API: `npm start`.
7. Call `POST /api/auth/bootstrap` exactly once with `bootstrapToken`, `fullName`, `email`, and a password of at least 12 characters. The first account receives CEO role.
8. Remove or rotate `BOOTSTRAP_TOKEN` after setup, then sign in at `POST /api/auth/login`.

The server binds to 127.0.0.1 intentionally. Do not expose it directly to the public internet. For access from other devices, deploy behind HTTPS with a trusted certificate and firewall rules, then explicitly configure the allowed frontend origins. Do not use plain HTTP across an untrusted LAN.

## API outline
- `GET /api/health`
- `POST /api/auth/bootstrap` (one-time)
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/change-password`
- `GET/POST /api/users`
- `GET/POST/PATCH /api/projects`
- `GET/POST/PATCH /api/tasks`
- `GET/POST/PATCH /api/meetings`
- `GET/POST/PATCH /api/approvals`
- `POST /api/approvals/:id/decision` (CEO only)

All authenticated endpoints require `Authorization: Bearer <token>`.

## Current limitations / next work
- The browser-based operations prototype is not yet wired to this API.
- User administration is intentionally minimal; update/deactivate, password reset, invitation flow, refresh/revocation, and granular permission management remain to be implemented.
- No employee master-data migration, file storage, email, notifications, background jobs, or automated backups yet.
- No production deployment, TLS termination, penetration test, or browser/device validation is claimed.
- Keep all secrets in environment variables; never commit `.env`, database passwords, JWT secrets, or real employee/customer data.
- Before production: add automated tests, migration tooling, stronger authorization rules for row ownership, HTTPS deployment, backup/restore drills, and security review.
