# Functional Test Suites

## Backend (Spring Boot)

**Location:** `backend/src/test/java/com/hospital/api/controller/`

- **PatientCardApiTest** – Patient card GET/PUT API (roles, content, 403).
- **AuthControllerTest** – Login success and invalid credentials.

**Run (from repo root):**

- **Bash / Git Bash:**  
  `cd backend && mvn test`

- **PowerShell** (use `;` not `&&`, and quote `-Dtest` so the comma is not parsed as a separator):  
  `cd backend; mvn test`  
  Or only the two test classes:  
  `cd backend; mvn test "-Dtest=PatientCardApiTest,AuthControllerTest"`

**List failing tests:** Maven prints failed tests; detailed reports are in `backend/target/surefire-reports/`.

---

## Frontend E2E (Playwright)

**Location:** `frontend/e2e/`

- **auth.spec.ts** – Login page load, forgot password link, invalid login error.
- **patient-card.spec.ts** – Doctor login, open patient, Patient Card tab visible, card UI and Save button (requires backend + frontend running and at least one patient).

**Run (from repo root):**

- **PowerShell:**  
  `cd frontend; npm install; npx playwright install chromium; npm run test:e2e`  
  Or with UI: `cd frontend; npm run test:e2e:ui`

- **Bash / Git Bash:**  
  `cd frontend && npm install && npx playwright install chromium && npm run test:e2e`

**Requirements:** Backend at `http://localhost:8080` and frontend at `http://localhost:3000` (or set `BASE_URL`). For patient-card tests, use a doctor account; set `DOCTOR_EMAIL` and `DOCTOR_PASSWORD` if different from defaults.

**List failing tests:** Playwright prints failed specs and steps; use `--reporter=list` (default) or `--reporter=html` and open `playwright-report/index.html`.
