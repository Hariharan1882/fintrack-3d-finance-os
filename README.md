# FinTrack — Smart Expense & Personal Finance Manager

A full-stack **Web + Android** personal finance application built with **React 18 + Vite + TypeScript + Tailwind CSS v4 + Three.js 3D UI**, **Java 21 + Spring Boot 3.4 + Spring Security + JWT + Flyway**, **PostgreSQL 16** (local Docker or isolated Neon serverless schema), and **Capacitor 6 Android APK**.

---

## Features

- **3D Interactive UI/UX**
  - Dark Navy & Emerald Green financial identity + crisp Light Mode + System theme support
  - Real **Three.js WebGL interactive 3D emerald vault crystal** on authentication & onboarding (with CSS 3D fallback)
  - Holographic **3D Wealth Card** displaying live net balance, monthly inflow, and savings rate
  - Perspective tilt cards with dynamic specular glare
  - Responsive desktop sidebar + mobile bottom navigation bar with center floating `+` quick-add FAB
- **Authentication & Security**
  - Register, login, logout, password change, profile & currency settings
  - BCrypt password hashing & stateless HS256 JWT tokens
  - Strict per-user data isolation verified via integration tests
- **Complete Financial Modules**
  1. **Dashboard** — Total income, total expenses, available balance, monthly savings, budget usage, 6-month Income vs Expense chart, category donut chart, savings vaults progress, recent transactions
  2. **Income & Expense Management** — Full CRUD, server-side search, category/method/date-range filters, sorting, pagination
  3. **Categories** — 17 auto-provisioned defaults + custom categories with Lucide icons, color swatches, and safe deletion protection
  4. **Budgets** — Monthly category spending caps with live spent/remaining calculation and `ON_TRACK` / `WARNING` / `EXCEEDED` states
  5. **Savings Goals** — Target vaults with deadlines, transactional deposit tracking, and over-contribution enforcement
  6. **Reports & Analytics** — Monthly & Yearly reports with Recharts visualizations + **real CSV & OpenPDF downloads**
  7. **Recurring Transactions** — Daily/Weekly/Monthly/Yearly schedules with **database-enforced duplicate-safe generation**
  8. **Profile & Settings** — Currency (`INR`, `USD`, `EUR`, `GBP`, `AED`, `SGD`), monthly income target, tri-state theme selector, custom server URL for Android APK

---

## Project Structure

```text
fintrack/
├── backend/              # Java 21 + Spring Boot 3.4 + JPA + Security + JWT + Flyway + OpenPDF
├── frontend/             # React 18 + Vite + TypeScript + Tailwind v4 + Framer Motion + Recharts + Three.js
├── mobile/               # Capacitor 6 Android project, icons, splash screen & Gradle build
├── database/             # SQL reference schema & pgAdmin / Neon setup guide
├── docs/                 # API, architecture & Android installation guides + UI screenshots
├── tests/                # Live API end-to-end smoke tests
├── .github/workflows/    # GitHub Actions CI (tests + frontend build + Android APK artifact)
├── docker-compose.yml    # PostgreSQL 16 + pgAdmin 4 + Spring Boot backend
└── .env.example          # Environment variable template (never commit real secrets)
```

---

## Quick Start

### 1. Start PostgreSQL (and optional pgAdmin)
```bash
cp .env.example .env
docker compose up -d postgres pgadmin
```
See [`database/SETUP_GUIDE.md`](database/SETUP_GUIDE.md) for pgAdmin 4 registration and using the optional separate **Neon PostgreSQL** profile (`SPRING_PROFILES_ACTIVE=neon`, isolated inside schema `fintrack`).

### 2. Run Spring Boot Backend
```bash
cd backend
mvn spring-boot:run
```
- API Base URL: `http://localhost:8080/api`
- Swagger / OpenAPI Docs: `http://localhost:8080/swagger-ui.html`
- Health Check: `http://localhost:8080/actuator/health`

### 3. Run React Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`. Create an account — or sign in and click **Load Sample Data** on the empty Dashboard / Settings screen to populate 6 months of realistic records into PostgreSQL.

### 4. Build Android APK (Capacitor)
```bash
cd mobile
npm install
npm run build:apk
```
The compiled debug APK is generated at:
`mobile/android/app/build/outputs/apk/debug/app-debug.apk`

On your Android phone:
1. Transfer and install `app-debug.apk` (allow installing from unknown sources if prompted).
2. Ensure your phone can reach your backend server (same Wi-Fi LAN IP or deployed HTTPS URL).
3. In FinTrack → **Settings → Server Connection**, set your backend API URL (e.g., `http://192.168.1.10:8080/api`) and tap **Save URL**.

See [`docs/API_AND_MOBILE_GUIDE.md`](docs/API_AND_MOBILE_GUIDE.md) for the full REST API reference and GitHub Actions APK instructions.

---

## Running Tests

### Backend Automated Integration Tests
```bash
cd backend
mvn test
```
Tests cover JWT auth, BCrypt login, duplicate registration conflicts, cross-user isolation, negative amount & category-type validation, live dashboard math, budget status calculations, savings over-contribution guard, duplicate-safe recurring generation, search/filtering, and CSV/PDF exports.

### Live API Smoke Test
```bash
./tests/smoke_test.sh http://localhost:8080/api
```
