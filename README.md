# ApexForge — Production-Ready MERN Starter

A highly organized, scalable **Full Stack MERN** foundation for commercial SaaS, e-commerce, admin dashboards, CRM/ERP, booking apps, LMS products, and enterprise applications.

This is **not** a CRUD demo. It focuses on clean architecture, security, authentication infrastructure, observability, and a polished marketing UI you can rebrand.

---

## Tech Stack

| Layer | Stack |
| --- | --- |
| Backend | Node.js (ESM), Express, MongoDB, Mongoose |
| Frontend | React 19, Vite, Redux Toolkit, React Router, Bootstrap 5, SCSS |
| Auth | JWT access + refresh, bcrypt, roles & permissions |
| Validation | Zod (backend & frontend) |
| Docs | Swagger UI at `/api/docs` |
| Logging | Winston + Morgan |

---

## Folder Structure

```
backend/                 # Express API (clean architecture)
  src/
    config/              # Env-validated configuration
    controllers/         # Customer + admin controllers
    middlewares/         # Auth, admin RBAC, rate limit, XSS, upload, errors…
    models/              # User, Role, Permission
    repositories/
    services/
    routes/v1/           # Versioned API (+ /admin)
    validators/
    database/
      seeders/           # Permissions, roles, Super Admin
      migrations/        # Idempotent index sync
    utils/ helpers/ constants/
    jobs/ events/ sockets/
    swagger/ templates/emails/
    app.js
    server.js

frontend/                # React SPA
  src/
    api/ components/ layout/ pages/
    admin/               # Isolated Admin Panel (/admin)
      api/ components/ guards/ layout/ pages/ store/ styles/
    features/ store/ hooks/ routes/
    styles/ validators/ config/
```

---

## Prerequisites

- Node.js **20+** (LTS recommended)
- MongoDB running locally or a cloud URI
- npm 10+

---

## Installation

```bash
# Clone / open the repo
cd node-react-base-setup

# Backend
cd backend
cp .env.example .env
npm install

# Frontend
cd ../frontend
cp .env.example .env
npm install
```

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description |
| --- | --- |
| `PORT` | API port (default `5000`) |
| `NODE_ENV` | `development` \| `production` \| `test` |
| `APP_NAME` | Application display name |
| `CLIENT_URL` | Frontend origin (CORS + emails) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` / `JWT_EXPIRES_IN` | Access token config |
| `REFRESH_TOKEN_SECRET` / `REFRESH_TOKEN_EXPIRES` | Refresh token config |
| `SMTP_*` | Nodemailer SMTP settings |
| `UPLOAD_PATH` | File upload directory |
| `LOG_LEVEL` | Winston level |
| `SUPER_ADMIN_NAME` | Default Super Admin display name |
| `SUPER_ADMIN_EMAIL` | Default Super Admin email (seeded) |
| `SUPER_ADMIN_PASSWORD` | Default Super Admin password (seeded) |

### Frontend (`frontend/.env`)

| Variable | Description |
| --- | --- |
| `VITE_APP_NAME` | Brand name in UI |
| `VITE_API_BASE_URL` | API base, e.g. `http://localhost:5000/api/v1` |
| `VITE_CLIENT_URL` | Frontend URL |

---

## Scripts

### Backend

```bash
cd backend
npm run dev      # Nodemon
npm run start    # Production
npm run migrate  # Sync Mongo indexes (idempotent)
npm run seed     # Seed roles, permissions, Super Admin
npm run db:setup # migrate + seed
npm run lint
npm run format
```

### Frontend

```bash
cd frontend
npm run dev      # Vite (5173)
npm run build
npm run preview
npm run lint
npm run format
```

---

## API Overview

- Base: `/api/v1`
- Health: `GET /api/v1/health`
- Docs: `http://localhost:5000/api/docs`
- Auth: register, login, refresh, logout, forgot/reset password, verify email, OTP, profile
- **Admin API:** `/api/v1/admin/*` (Super Admin only — isolated from customer APIs)

Standard responses:

```json
{ "success": true, "message": "", "data": {} }
```

```json
{ "success": false, "message": "", "errors": [], "data": null }
```

---

## Admin Panel

A fully isolated enterprise Admin Panel is available at **`/admin`**.

### Setup

```bash
cd backend
cp .env.example .env   # configure SUPER_ADMIN_* if desired
npm install
npm run db:setup       # migrate indexes + seed roles/permissions/super admin
npm run dev
```

```bash
cd frontend
npm install
npm run dev
```

Open: [http://localhost:5173/admin](http://localhost:5173/admin)

### Default Super Admin

| Field | Default |
| --- | --- |
| Email | `superadmin@example.com` |
| Password | `SuperAdmin@123` |

Override via backend env: `SUPER_ADMIN_NAME`, `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_PASSWORD`.

### Access control

- Only the **Super Admin** role can sign in and use admin routes.
- Admin APIs live under `/api/v1/admin` and require auth + admin-panel authorization middleware.
- Roles and permissions are seeded and stored in a scalable RBAC model (`Role`, `Permission` collections + `ADMIN_PANEL_ROLES` / `ROLE_PERMISSIONS` constants) so additional admin roles can be introduced later.

### Admin features

- Dedicated login, layout, sidebar, topbar, breadcrumbs, and styles
- Dashboard with Chart.js (line, bar, doughnut, pie) powered by admin APIs
- Users module with reusable server-side data tables (search, sort, filters, pagination, bulk actions)
- Confirmation dialogs, empty/error/loading states, status badges

### Backend scripts

```bash
cd backend
npm run migrate   # sync indexes (idempotent)
npm run seed      # seed permissions, roles, Super Admin (idempotent)
npm run db:setup  # migrate + seed
```

---

## Build Instructions

```bash
# Backend — no compile step; run with Node
cd backend && npm start

# Frontend production build
cd frontend && npm run build
# Output: frontend/dist
```

Serve `frontend/dist` with any static host (Nginx, Cloudflare Pages, S3+CloudFront) and point `VITE_API_BASE_URL` at your API.

---

## Deployment Guide

1. **MongoDB** — provision Atlas (or managed Mongo) and set `MONGODB_URI`.
2. **Backend** — deploy to Railway, Render, Fly.io, or a VPS. Set all env vars; use strong JWT secrets (≥32 chars). Enable `NODE_ENV=production`.
3. **Frontend** — build with production API URL, deploy static assets.
4. **SMTP** — configure real credentials for verification/reset emails.
5. **Reverse proxy** — terminate TLS, forward `/api` to Express, serve SPA with history fallback.
6. **Cookies** — ensure `CLIENT_URL` matches the real origin; secure cookies activate in production.

---

## Architecture Highlights

- **Backend:** Controllers → Services → Repositories → Models
- **Validation outside controllers** (Zod middleware)
- **Global error handler** + typed `AppError` subclasses
- **Security:** Helmet, HPP, mongo sanitize, XSS filter, rate limit, slow-down
- **Frontend:** Feature-ready Redux store, Axios interceptors with token refresh, route guards, design tokens, Framer Motion

---

## Future Improvements

- Socket.IO realtime layer (stub ready)
- Background job queue (BullMQ / Agenda)
- Multi-tenant / organization model
- OpenAPI client generation
- E2E tests (Playwright) + API tests (Vitest/Supertest)
- Docker Compose for local Mongo + API + web
- CI/CD GitHub Actions workflows

---

## License

MIT — use freely as the base for commercial projects.
