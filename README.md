# Boxsploit Training Labs

Full-stack training site with Postgres-backed auth, premium/free course catalog, YouTube video delivery, practical modules, and an admin console for course management.

## Stack
- Frontend: Vite + React + TypeScript + Tailwind CSS
- Backend: Express + Prisma + Zod + JWT auth
- Database: PostgreSQL (with seed data and admin user)
- Mail capture: optional Mailpit container (separate folder `mailserver/`)

## Project layout
```
boxsploit-training-website/
  backend/    # Express API + Prisma schema + seeds
  frontend/   # Vite React app with Tailwind
  docker-compose.yml
```

## Quickstart (local dev)
1) Prereqs: Node 20.19+ or 22.12+, npm, and PostgreSQL (or Docker).
2) Start Postgres (Docker): `docker compose up db -d`
3) Backend
```
cd backend
cp .env.example .env   # adjust JWT_SECRET if desired
npm install
npx prisma migrate dev --name init
npx prisma db seed
npm run dev            # starts on :4000
```
4) Frontend
```
cd frontend
cp .env.example .env   # points to http://localhost:4000 by default
npm install
npm run dev            # starts on :5173
```

Default admin (from .env.example): `admin@boxsploitlabs.com` / `admin1234!`

## Docker Compose
```
docker compose up --build
```
- db: postgres:16 on 5432
- backend: http://localhost:4000 (runs migrations on start)
- frontend: http://localhost:5173 (uses VITE_API_BASE_URL env)
- mailpit (optional): run separately via `mailserver/docker-compose.yml` (SMTP 1025, UI 8025). Set `SMTP_HOST=localhost`.

## Key API routes
- `POST /api/auth/register` – create user
- `POST /api/auth/login` – obtain JWT
- `GET /api/auth/me` – current user (auth)
- `GET /api/courses` – catalog with filters (?q, type=premium|free, category, level)
- `GET /api/courses/:slug` – course detail + modules
- `POST /api/courses/:slug/enroll` – enroll (auth)
- `GET /api/admin/overview` – stats (admin)
- `POST /api/admin/courses` – create course (admin)
- `PUT /api/admin/courses/:id` – update course + modules (admin)

## Seeded content
- Courses: Linux Hardening Bootcamp, API Defense Lab, Incident Response Drills (premium + free mixes, with YouTube IDs and practical modules)
- Admin user as noted above

## Notes
- Vite currently warns on Node 22.5.x; upgrade to 22.12+ (or 20.19+) for a clean build.
- Tailwind design avoids default system fonts; see `frontend/src/index.css` and components for styling.
