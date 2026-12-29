# FinTrack — Laptop Quick Start (Zero-Error Guide)

## Folders Inside This Package
```text
fintrack/
├── frontend/     React 18 + Vite + TypeScript + Tailwind v4 + Three.js 3D UI
├── backend/      Java 21 + Spring Boot 3.4 + JPA + Security + JWT + Flyway
├── database/     schema.sql, fintrack_schema_and_demo_data.sql & SETUP_GUIDE.md
├── mobile/       Capacitor 6 Android project (with gradle-wrapper.jar)
├── docs/         API guide & all 8 UI screenshots
├── tests/        smoke_test.sh
├── docker-compose.yml
├── start-laptop.bat / start-laptop.sh   (Local PostgreSQL via Docker)
├── start-neon.bat   / start-neon.sh     (Neon Cloud PostgreSQL)
└── .env.example
```

## Prerequisites (install once)
- **Java 21** (`java -version`)
- **Apache Maven 3.9+** (`mvn -version`)
- **Node.js 20 or 22 LTS** (`node -v`)
- **Docker Desktop** (only if using Option B local PostgreSQL; not needed for Option A Neon!)

---

## Option A — Run with Your Neon Cloud PostgreSQL (Easiest, No Docker!)
1. Copy `.env.example` to `.env` and fill in:
   ```env
   NEON_DATASOURCE_URL=jdbc:postgresql://<your-neon-host>/neondb?sslmode=require
   NEON_DATASOURCE_USERNAME=<your-neon-user>
   NEON_DATASOURCE_PASSWORD=<your-neon-password>
   ```
2. **Windows:** double-click `start-neon.bat`
   **Mac / Linux:** run `chmod +x start-neon.sh && ./start-neon.sh` (and in a 2nd terminal: `cd frontend && npm install && npm run dev`)
3. Open **http://localhost:5173**
4. Sign in with **`demo@fintrack.app`** / **`FinTrack2026!`** (already seeded in your Neon `fintrack` schema!).

---

## Option B — Run Fully Offline with Local Docker PostgreSQL + pgAdmin
1. Copy `.env.example` to `.env`.
2. **Windows:** double-click `start-laptop.bat`
   **Mac / Linux:** run `chmod +x start-laptop.sh && ./start-laptop.sh`
3. Optional: restore demo data immediately into local Postgres:
   ```bash
   docker exec -i fintrack-postgres psql -U fintrack_user -d fintrack < database/fintrack_schema_and_demo_data.sql
   ```
4. Open **http://localhost:5173** (and pgAdmin at **http://localhost:5050** if you run `docker compose up -d pgadmin`).
5. Swagger API Docs: **http://localhost:8080/swagger-ui.html**
