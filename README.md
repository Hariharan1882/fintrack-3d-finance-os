# FinTrack — 3D Smart Expense & Personal Finance OS

[![Java 21](https://img.shields.io/badge/Java-21-007396?logo=openjdk&logoColor=white)](https://openjdk.org/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.4-6DB33F?logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![React 18](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16%20%7C%20Neon-4169E1?logo=postgresql&logoColor=white)](https://neon.tech/)
[![Capacitor Android](https://img.shields.io/badge/Capacitor-Android%20APK-119EFF?logo=capacitor&logoColor=white)](https://capacitorjs.com/)

A production-quality, full-stack **Web + Android** personal finance manager featuring a **dark navy & emerald 3D interface**, **Three.js WebGL interactive vault**, **Spring Boot 3.4 + JWT + Flyway** REST API, **PostgreSQL 16 / Neon Serverless** database persistence (with isolated schema support), **real CSV & PDF reporting**, and a **Capacitor 6 Android APK**.

---

## Live UI Showcase

| 3D Login & Emerald Vault | Dashboard — Dark Mode |
| :---: | :---: |
| ![FinTrack 3D Login](docs/screenshots/01-login-3d.png) | ![Dashboard Dark Mode](docs/screenshots/02-dashboard-dark.png) |

| Dashboard — Light Mode | Expense Manager Ledger |
| :---: | :---: |
| ![Dashboard Light Mode](docs/screenshots/03-dashboard-light.png) | ![Expenses Ledger](docs/screenshots/04-expenses.png) |

| Monthly Budgets & Guardrails | Savings Vaults |
| :---: | :---: |
| ![Monthly Budgets](docs/screenshots/05-budgets.png) | ![Savings Vaults](docs/screenshots/06-savings-vaults.png) |

| Financial Reports & CSV/PDF Export | Mobile & Android App (`390×844`) |
| :---: | :---: |
| ![Financial Reports](docs/screenshots/07-reports.png) | <img src="docs/screenshots/08-dashboard-mobile.png" alt="Mobile Dashboard" width="260" /> |

---

## Key Features

- **3D Interactive UI/UX**
  - Dark Navy & Emerald Green financial identity + crisp Light Mode + System theme support
  - Real **Three.js WebGL interactive 3D emerald vault crystal** on authentication & onboarding (with CSS 3D fallback)
  - Holographic **3D Wealth Card** displaying live net balance, monthly inflow, and savings rate
  - Interactive perspective tilt cards with dynamic specular glare
  - Responsive desktop sidebar + mobile bottom navigation bar with center floating `+` quick-add FAB
- **Authentication & Security**
  - Register, login, logout, password change, profile & currency settings
  - BCrypt password hashing & stateless HS256 JWT tokens
  - Strict per-user data isolation verified by automated integration tests
- **Complete Financial Modules**
  1. **Dashboard** — Total income, total expenses, available balance, monthly savings, budget usage, 6-month Income vs Expense area chart, category donut chart, savings vaults progress, recent transactions
  2. **Income & Expense Management** — Full CRUD, server-side search, category/payment-method/date-range filters, sorting, pagination
  3. **Categories** — 17 auto-provisioned defaults + custom categories with Lucide icons, color swatches, and safe deletion protection
  4. **Budgets** — Monthly category spending caps with live spent/remaining calculation and `ON_TRACK` / `WARNING` / `EXCEEDED` states
  5. **Savings Goals** — Target vaults with deadlines, transactional deposit tracking, and over-contribution enforcement
  6. **Reports & Analytics** — Monthly & Yearly reports with Recharts visualizations + **real CSV & OpenPDF downloads**
  7. **Recurring Transactions** — Daily/Weekly/Monthly/Yearly schedules with **database-enforced duplicate-safe generation** (`UNIQUE(recurring_id, recurring_occurrence_date)`)
  8. **Profile & Settings** — Currency (`INR`, `USD`, `EUR`, `GBP`, `AED`, `SGD`), monthly income target, tri-state theme selector, custom backend URL override for Android APK

---

## Project Structure

```text
fintrack/
├── backend/              # Java 21 + Spring Boot 3.4 + JPA + Security + JWT + Flyway + OpenPDF
├── frontend/             # React 18 + Vite + TypeScript + Tailwind v4 + Framer Motion + Recharts + Three.js
├── mobile/               # Capacitor 6 Android project, custom icons, splash screen & Gradle build
├── database/             # SQL reference schema, seed guide & pgAdmin / Neon setup guide
├── docs/                 # API, architecture & Android installation guides + 8 UI screenshots
├── tests/                # Live API end-to-end smoke test script
├── .github/workflows/    # GitHub Actions CI (backend tests + frontend build + Android APK artifact)
├── docker-compose.yml    # PostgreSQL 16 + pgAdmin 4 + Spring Boot backend
├── start-neon.sh         # One-command launcher for Neon Serverless PostgreSQL
└── .env.example          # Environment variable template (never commit real secrets)
```

---

## Quick Start

### Option A: Cloud Database — Neon PostgreSQL (Recommended, Zero Docker Needed)

FinTrack ships with an isolated Spring profile (`application-neon.yml`) that keeps **all FinTrack tables inside a dedicated PostgreSQL schema named `fintrack`** (`fintrack.users`, `fintrack.transactions`, etc.) so it never collides with existing `public` schema tables.

1. Copy `.env.example` to `.env` and fill in your Neon credentials:
   ```bash
   cp .env.example .env
   ```
   ```env
   SPRING_PROFILES_ACTIVE=neon
   NEON_DATASOURCE_URL=jdbc:postgresql://<your-neon-host>/<dbname>?sslmode=require
   NEON_DATASOURCE_USERNAME=<your-neon-user>
   NEON_DATASOURCE_PASSWORD=<your-neon-password>
   ```
2. Start the backend (Flyway automatically creates schema `fintrack` and all 7 tables):
   ```bash
   ./start-neon.sh
   ```
3. Start the frontend:
   ```bash
   cd frontend && npm install && npm run dev
   ```
   Open `http://localhost:5173`. Sign up — or click **Load Sample Data** on the empty Dashboard / Settings screen to populate 6 months of real PostgreSQL records!

### Option B: Local PostgreSQL + pgAdmin via Docker Compose
```bash
cp .env.example .env
docker compose up -d postgres pgadmin
cd backend && mvn spring-boot:run
```
See [`database/SETUP_GUIDE.md`](database/SETUP_GUIDE.md) for pgAdmin 4 setup details.

---

## Android APK

Download the pre-built APK from the **GitHub Releases** page (when published) or build it locally:
```bash
cd mobile
npm install
npm run build:apk
```
Output APK: `mobile/android/app/build/outputs/apk/debug/app-debug.apk`

On your Android phone:
1. Install the APK (allow installing from unknown sources if prompted).
2. In **Settings → Server Connection**, enter your backend API URL (e.g., `http://192.168.1.10:8080/api` on Wi-Fi or your deployed HTTPS URL) and tap **Save URL**.

See [`docs/API_AND_MOBILE_GUIDE.md`](docs/API_AND_MOBILE_GUIDE.md) for the full REST API reference and GitHub Actions APK pipeline.

---

## Testing

### Backend Automated Integration Tests
```bash
cd backend
mvn test
```

### Live API Smoke Test (against Neon or Local)
```bash
./tests/smoke_test.sh http://localhost:8080/api
```

---

## Demo Account (when seeded via `smoke_test.sh`)
- **Email:** `demo@fintrack.app`
- **Password:** `FinTrack2026!`
- Or simply register your own account and click **Load Sample Data**.

> **Security Note:** Never commit `.env` files, database passwords, or JWT secrets to Git. Always manage credentials via environment variables.
