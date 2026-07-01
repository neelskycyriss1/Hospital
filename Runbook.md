# Hospital Management System — QA Runbook

Use this guide to run the application on your machine for **manual functional / UAT testing**.  
You received a pre-built package (no source code required).

---

## 1. Package contents

After unzipping, you should see:

```
hospital-qa-package/
├── Runbook.md                          ← this file
├── backend/
│   └── hospital-api-1.0.0-SNAPSHOT.jar
├── frontend/
│   └── dist/                           ← built web app (index.html + assets)
└── database/
    └── hospital.dump                   ← or hospital.sql (see Step 4)
```

| Item | Purpose |
|------|---------|
| JAR | REST API (Spring Boot) |
| `dist/` | Web UI (React, production build) |
| DB dump | Seed data for testing |

**Build version:** _______________ *(fill in before sharing)*  
**Package date:** _______________

---

## 2. Prerequisites

Install once on your PC:

| Software | Minimum version | Check |
|----------|-----------------|--------|
| Java JDK | 17 | `java -version` |
| PostgreSQL | 15 (14+ may work) | `psql --version` |
| Reverse proxy | **nginx** or **Caddy** | See Step 6 |

You do **not** need: Node.js, npm, Maven, or the project source code.

---

## 3. Extract the zip

1. Copy the zip to a short path, e.g. `C:\HospitalQA\`
2. Right-click → **Extract All**
3. Confirm folders `backend`, `frontend\dist`, and `database` exist

Use this path in the steps below, or replace `C:\HospitalQA` with your actual folder.

---

## 4. Database setup

### 4.1 Create database and user

Open **psql** as PostgreSQL superuser (often `postgres`), or use **pgAdmin** → Query tool.

```sql
CREATE DATABASE hospital_db;
CREATE USER hospital_user WITH ENCRYPTED PASSWORD 'hospital_password';
GRANT ALL PRIVILEGES ON DATABASE hospital_db TO hospital_user;
```

PostgreSQL 15+ — grant schema access (run after connecting to `hospital_db`):

```sql
\c hospital_db
GRANT ALL ON SCHEMA public TO hospital_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO hospital_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO hospital_user;
```

Default credentials (used by the API unless you change environment variables):

| Setting | Value |
|---------|--------|
| Database | `hospital_db` |
| User | `hospital_user` |
| Password | `hospital_password` |
| Host | `localhost` |
| Port | `5432` |

### 4.2 Restore the dump

Use **one** method matching the file in `database/`.

**Option A — SQL file** (`hospital.sql`):

```powershell
psql -U hospital_user -d hospital_db -f C:\HospitalQA\database\hospital.sql
```

**Option B — Custom dump** (`hospital.dump` or `.backup`):

```powershell
pg_restore -U hospital_user -d hospital_db -v C:\HospitalQA\database\hospital.dump
```

Enter password `hospital_password` when prompted.

**Notes:**

- Use the dump that matches the JAR version in this package.
- Some `pg_restore` “already exists” messages can be ignored if the app starts cleanly.
- Ensure the PostgreSQL **service is running** before restore.

---

## 5. Start the backend (API)

1. Open **PowerShell**.
2. Run:

```powershell
cd C:\HospitalQA\backend

$env:DB_USERNAME = "hospital_user"
$env:DB_PASSWORD = "hospital_password"
$env:JWT_SECRET = "your-256-bit-secret-key-here-change-in-production-minimum-32-chars"

java -jar hospital-api-1.0.0-SNAPSHOT.jar
```

3. **Leave this window open** while testing.

**API base URL:** `http://localhost:8080/api`

| URL | Use |
|-----|-----|
| http://localhost:8080/api/actuator/health | Health check |
| http://localhost:8080/api/swagger-ui.html | API docs (optional) |

**Verify backend (PowerShell):**

```powershell
Invoke-WebRequest http://localhost:8080/api/actuator/health
```

Expect HTTP 200 and a healthy status.

**If startup fails:**

- Check PostgreSQL is running and the dump was restored.
- Confirm `DB_USERNAME` / `DB_PASSWORD` match Step 4.
- Read the error in the PowerShell window (schema/Flyway errors often mean dump and JAR version mismatch).

---

## 6. Serve the frontend (`dist`)

The UI must be opened over **http://** (not by double-clicking `index.html`).  
The app calls the API at **`/api`** on the **same host and port** as the UI, so you need a web server that:

1. Serves files from `frontend\dist`
2. Proxies `/api` → `http://localhost:8080`

### Option A — nginx (recommended)

1. Install nginx for Windows.
2. Edit config (e.g. `conf/nginx.conf`) and add:

```nginx
server {
    listen 3000;
    root C:/HospitalQA/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:8080/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

3. Start nginx.
4. Open: **http://localhost:3000**

### Option B — Caddy

Create `Caddyfile` in `C:\HospitalQA`:

```
:3000
root * C:\HospitalQA\frontend\dist
try_files {path} /index.html
reverse_proxy /api/* 127.0.0.1:8080
```

Run from that folder: `caddy run`  
Open: **http://localhost:3000**

### Does not work by itself

- Opening `index.html` from File Explorer (`file://`)
- `npx serve dist` **without** `/api` proxy → login and API calls will fail

---

## 7. Start testing in the browser

1. Open **http://localhost:3000**
2. Log in with test accounts from the seed data (typical values below).
3. If your package includes different credentials, use those instead.

### Test accounts (seed data)

| Role | Login | Password / OTP |
|------|--------|------------------|
| **Admin** | Email: `admin@hospital.com` | `password123` |
| **Doctor** | Email: `dr.sharma@hospital.com` | `password123` |
| **Patient** | Phone (from seed data) | OTP: `123456` *(dummy OTP mode)* |

Other doctors in the dump often use the same password: `password123`.

### Suggested test areas

| Role | What to verify |
|------|----------------|
| Admin | Dashboard, departments, doctors, patients, wards, settings |
| Doctor | Queue, patient profile, labs, treatment plans, patient card |
| Patient | Appointments, queue status, prescriptions, lab reports |
| Lab technician | Lab order inbox and result entry *(if seeded)* |

### Quick health checklist

| Step | Check | OK? |
|------|--------|-----|
| 1 | PostgreSQL service running | ☐ |
| 2 | Backend JAR running, no crash | ☐ |
| 3 | http://localhost:8080/api/actuator/health → 200 | ☐ |
| 4 | http://localhost:3000 → login page | ☐ |
| 5 | Admin or doctor login works | ☐ |
| 6 | Browser F12 → Network: no 404 on `/api/...` | ☐ |

**Login works but API 404:** fix frontend proxy (Step 6).  
**Login 401/500:** check backend console and database restore.

---

## 8. Stop the environment

1. Stop nginx or Caddy (Ctrl+C or stop service).
2. In the backend PowerShell window: **Ctrl+C**.
3. PostgreSQL can stay running for the next session.

---

## 9. Parallel testing (multiple testers)

- Prefer **one package per machine**, or
- Use a **separate database** per person (e.g. `hospital_db_tester1`) with the same steps.
- Avoid many people on one shared DB unless test cases are coordinated.

---

## 10. What is not included

This package is for **browser-based manual testing** only.

| Not included | Notes |
|--------------|--------|
| Source code | By design |
| `npm run dev` / `mvn test` | Not required for this package |
| Playwright / automated E2E | Unless provided separately |
| Lab report files in `uploads/` | Some attachment features may be empty if files were not shipped |

---

## 11. Support / issues

When reporting issues, include:

1. Package version and date (top of this runbook)
2. OS (e.g. Windows 11)
3. Java version (`java -version`)
4. PostgreSQL version
5. Screenshot or text from backend console on failure
6. Browser F12 → Network tab for failed `/api` requests

**Contact:** _______________ *(your team email / channel)*

---

*End of runbook*
