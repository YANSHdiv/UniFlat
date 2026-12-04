# UniFlat — University Flatmate Finder

A premium Progressive Web App for **JECRC University** students to find flatmates and flat listings.

> **Access from any device** — iOS, Android, Windows — via a single URL.

---

## Features

- 🔐 **University-verified accounts** — Only `@jecrcu.edu.in` emails allowed
- 🏠 **Flat listings** — Create, browse, and filter listings with photos
- 👥 **Flatmate requests** — Find roommates matching your preferences
- 📊 **Personalized dashboard** — Recommendations based on your profile
- 🏢 **Broker directory** — Vetted local brokers with contact info
- 📱 **PWA** — Install on any device, works offline
- 🌙 **Dark mode** — Premium glassmorphism design

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite 5 |
| Backend | Node.js + Express 4 |
| Database | PostgreSQL 16 |
| Auth | JWT + Email verification |
| Images | Cloudinary CDN |
| Styling | Vanilla CSS (Inter font, dark mode, glassmorphism) |

---

## Quick Start

### Prerequisites
- [Docker](https://docker.com) & Docker Compose
- [Node.js](https://nodejs.org) 18+

### Option 1: Docker (recommended)
```bash
# Clone & start all services
cp backend/.env.example backend/.env   # Configure your env vars
docker-compose up --build

# Frontend: http://localhost:5173
# Backend:  http://localhost:3001
# Database: localhost:5432
```

### Option 2: Manual
```bash
# 1. Start PostgreSQL and run schema
psql -U postgres -c "CREATE DATABASE uniflat;"
psql -U postgres -d uniflat -f schema.sql

# 2. Backend
cd backend
cp .env.example .env   # Edit with your DB credentials
npm install
npm run dev

# 3. Frontend
cd frontend
npm install
npm run dev
```

---

## Project Structure

```
flatmate/
├── frontend/           # React + Vite PWA
│   ├── public/         # Static assets, manifest, icons
│   └── src/
│       ├── auth/       # Auth context, protected routes
│       ├── components/ # Reusable UI components
│       ├── pages/      # Route pages
│       └── utils/      # API client, constants
├── backend/            # Express API server
│   └── src/
│       ├── config/     # Database config
│       ├── controllers/# Route handlers
│       ├── middleware/  # Auth, validation, upload
│       ├── routes/     # Express routers
│       └── utils/      # Cloudinary, email, validators
├── schema.sql          # PostgreSQL DDL + seed data
├── docker-compose.yml  # Dev environment
└── README.md
```

---

## Environment Variables

Copy `backend/.env.example` to `backend/.env` and configure:

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret for signing tokens |
| `ALLOWED_EMAIL_DOMAIN` | `jecrcu.edu.in` |
| `FRONTEND_URL` | Comma-separated allowed CORS origins |
| `CLOUDINARY_*` | Cloudinary credentials |
| `SMTP_*` | Email server for verification |

---

## Cloud Deployment

### Option A: Render Blueprint (Full Stack + PostgreSQL)
1. Connect `https://github.com/YANSHdiv/UniFlat` in the Render Dashboard via **New → Blueprint**.
2. Render automatically provisions `uniflat-db` (PostgreSQL), `uniflat-api` (backend), and `uniflat-web` (frontend) using `render.yaml`.
3. Set `FRONTEND_URL` on `uniflat-api` to your `uniflat-web` URL and `VITE_API_URL` on `uniflat-web` to `https://<your-api>.onrender.com/api`.

### Option B: Railway (Backend + PostgreSQL) + Vercel (Frontend)
1. **Backend & DB on Railway**: Create a Railway project from `YANSHdiv/UniFlat`, set root directory to `backend` (uses `backend/railway.json`), attach PostgreSQL (`DATABASE_URL`), and set `JWT_SECRET`, `NODE_ENV=production`, `FRONTEND_URL`. The backend initializes tables and seed brokers automatically on startup.
2. **Frontend on Vercel**: Import `YANSHdiv/UniFlat`, set root directory to `frontend` (uses `frontend/vercel.json` for SPA routing), and set `VITE_API_URL=https://<your-railway-domain>/api`.

---

## License

MIT © 2026 UniFlat
