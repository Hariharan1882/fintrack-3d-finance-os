# FinTrack — REST API & Android Build Guide

## REST API Endpoints

All endpoints (except `/api/auth/register`, `/api/auth/login`, `/actuator/health`, and Swagger UI) require header:
`Authorization: Bearer <JWT_TOKEN>`

### Authentication & Profile
- `POST /api/auth/register` — Create user account + auto-seed default categories
- `POST /api/auth/login` — Authenticate and receive JWT token
- `GET /api/auth/me` — Fetch current authenticated user
- `PUT /api/profile` — Update full name, currency, monthly income target, theme
- `PUT /api/profile/password` — Change password (verifies current password)
- `POST /api/profile/seed-sample` — Populate 6 months of sample records for empty accounts

### Categories
- `GET /api/categories?type=INCOME|EXPENSE`
- `POST /api/categories`
- `PUT /api/categories/{id}`
- `DELETE /api/categories/{id}` (returns `409 Conflict` if referenced)

### Transactions
- `GET /api/transactions?type=&categoryId=&paymentMethod=&fromDate=&toDate=&q=&page=0&size=15&sortBy=transactionDate&sortDir=desc`
- `GET /api/transactions/{id}`
- `POST /api/transactions`
- `PUT /api/transactions/{id}`
- `DELETE /api/transactions/{id}`

### Budgets
- `GET /api/budgets?month=12&year=2026`
- `POST /api/budgets`
- `PUT /api/budgets/{id}`
- `DELETE /api/budgets/{id}`

### Savings Goals & Contributions
- `GET /api/savings`
- `GET /api/savings/{id}`
- `POST /api/savings`
- `PUT /api/savings/{id}`
- `DELETE /api/savings/{id}`
- `POST /api/savings/{goalId}/contributions`
- `DELETE /api/savings/contributions/{contributionId}`

### Recurring Transactions
- `GET /api/recurring`
- `POST /api/recurring`
- `PUT /api/recurring/{id}`
- `PATCH /api/recurring/{id}/toggle`
- `DELETE /api/recurring/{id}`
- `POST /api/recurring/run-due?upToDate=YYYY-MM-DD` (idempotent & duplicate-safe)

### Dashboard & Reports
- `GET /api/dashboard?month=12&year=2026`
- `GET /api/reports?year=2026&month=` (omit `month` for yearly report)
- `GET /api/reports/export/csv?year=2026&month=`
- `GET /api/reports/export/pdf?year=2026&month=`

Interactive OpenAPI docs are available at `http://localhost:8080/swagger-ui.html`.

---

## Android APK Installation & CI Build

### Local Build
```bash
cd mobile
npm run sync
cd android
./gradlew assembleDebug
```
Output APK: `mobile/android/app/build/outputs/apk/debug/app-debug.apk`

### GitHub Actions Automated APK Build
`.github/workflows/ci-and-apk.yml` automatically:
1. Runs Spring Boot Maven integration tests (`mvn -B test`)
2. Builds the React Vite production bundle (`npm run build`)
3. Syncs Capacitor Android and compiles `app-debug.apk`
4. Uploads `fintrack-debug-apk` as a downloadable GitHub Actions artifact
