# FinTrack — Database Setup Guide (PostgreSQL + pgAdmin + Neon)

FinTrack uses **PostgreSQL 16** with **Flyway** automatic schema migrations (`backend/src/main/resources/db/migration/V1__init_schema.sql`). A standalone reference copy is also saved in `database/schema.sql`.

---

## Option 1: Local PostgreSQL + pgAdmin via Docker Compose (Recommended for Dev)

1. Copy `.env.example` to `.env` and adjust credentials if desired:
   ```bash
   cp .env.example .env
   ```
2. Start PostgreSQL and pgAdmin:
   ```bash
   docker compose up -d postgres pgadmin
   ```
3. Verify PostgreSQL is healthy:
   ```bash
   docker compose ps
   ```
4. Open **pgAdmin 4** at [http://localhost:5050](http://localhost:5050):
   - Login using `PGADMIN_EMAIL` / `PGADMIN_PASSWORD` from `.env` (defaults: `admin@fintrack.local` / `admin123`).
   - Right-click **Servers → Register → Server**:
     - **General → Name:** `FinTrack Local`
     - **Connection → Host:** `postgres` (inside Docker) or `localhost` (from desktop pgAdmin)
     - **Port:** `5432`
     - **Maintenance database:** `fintrack`
     - **Username:** `fintrack_user`
     - **Password:** value of `POSTGRES_PASSWORD` in `.env`
5. Start the Spring Boot backend. Flyway automatically creates all 7 tables and indexes on startup!

---

## Option 2: Separate Cloud Database (Neon PostgreSQL)

FinTrack includes an isolated Spring profile (`application-neon.yml`) that stores **all FinTrack tables inside a dedicated PostgreSQL schema named `fintrack`** (`fintrack.users`, `fintrack.transactions`, etc.). This ensures FinTrack **never touches or collides** with any other project tables in the `public` schema.

Set these environment variables (never commit real passwords to Git!):
```bash
export SPRING_PROFILES_ACTIVE=neon
export NEON_DATASOURCE_URL="jdbc:postgresql://<your-neon-host>/<dbname>?sslmode=require"
export NEON_DATASOURCE_USERNAME="<your-neon-user>"
export NEON_DATASOURCE_PASSWORD="<your-neon-password>"
```
Then run:
```bash
cd backend
mvn spring-boot:run
```
Flyway will automatically create schema `fintrack` and migrate all 7 tables into it.

---

## Database Tables & Relationships

| Table | Purpose | Key Constraints |
|---|---|---|
| `users` | Accounts, BCrypt password hash, currency, theme | `UNIQUE(email)` |
| `categories` | Income & expense taxonomy per user | `UNIQUE(user_id, name, type)` |
| `transactions` | All income/expense ledger rows | `CHECK(amount > 0)`, `UNIQUE(recurring_id, recurring_occurrence_date)` |
| `budgets` | Monthly category spending caps | `UNIQUE(user_id, category_id, budget_month, budget_year)` |
| `savings_goals` | Target vaults & running total | `CHECK(target_amount > 0)`, `CHECK(current_amount >= 0)` |
| `savings_contributions` | Individual goal deposits | `CHECK(amount > 0)`, FK cascade to `savings_goals` |
| `recurring_transactions` | Automated schedule definitions | `CHECK(amount > 0)`, `CHECK(end_date >= start_date)` |
