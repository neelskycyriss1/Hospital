# Implementation Status – Production Plan

This file tracks what has been implemented from the final plan (`.cursor/plans/production_readiness_v1_doc_29824573.plan.md`).

## Completed

### Phase 0a – Admin Wizard Setup
- **Backend**
  - Migration `V20__setup_wizard_and_feature_config.sql`: `setup_completed`, `revisit_waiver_days`, `new_registration_fee`, `revisit_fee`, `priority_fee`, hospital identity keys, and feature toggles (see Phase 0b).
  - DTOs: `SetupStatusDTO`, `SetupStep1Request`–`SetupStep5Request`, `BranchInfoDTO`, `DepartmentInputDTO`, `ChiefComplaintInputDTO`.
  - `SetupService`: `getSetupStatus()`, `submitStep1()`–`submitStep5()`, `completeSetup()`, `getBranchesFromStep2()`.
  - `SetupWizardController`: `GET /admin/setup/status`, `POST /admin/setup/step/1`–`step/5`, `POST /admin/setup/complete`, `GET /admin/setup/branches`.
- **Frontend**
  - `setupService.ts`: API client for setup endpoints.
  - `AdminSetupWizard.tsx`: 5-step wizard at `/admin/setup` (hospital identity, branches, registration policy, fees, clinical definitions).
  - `App.tsx`: Route `/admin/setup` and redirect from `/admin` to `/admin/setup` when setup is not completed (in `AdminDashboard`).

### Phase 0b – Feature Toggle and Config
- **Backend**
  - Feature keys in V20 migration: `lab_enabled`, `pharmacy_enabled`, `scratchpad_enabled`, `lcd_display_enabled`, `infrastructure_automation_enabled`, `profile_section_*`.
  - `FeatureConfigDTO`, `FeatureConfigService`, `ConfigController`: `GET /config/features` returns active modules and profile sections.
- **Frontend**
  - `configService.ts`: fetches feature config.
  - `featureConfigStore.ts`: Zustand store with `loadFeatures()` and `activeModules` (lab, pharmacy, lcd, scratchpad).
  - `MainLayout.tsx`: loads feature config on mount and filters admin nav (e.g. “Lab Tests” hidden when `lab` is disabled).

### Phase 6 (partial) – Walk-in queue number
- **Backend**
  - `HospitalQueueRepository.getNextQueueNumberByDepartment(departmentId, date)`.
  - `WalkInService.createWalkInQueueEntry()` uses department-based next queue number so walk-ins get 1, 2, 3… per department per day.

---

## Not Yet Implemented (by phase)

- **Phase 1:** FeeRulesService, registration card types (NORMAL/PREMIUM/EMERGENCY/PRIORITY/ZERO), unified BillingService and Invoice.
- **Phase 2:** Pharmacy module (PharmacyOrder, queue, “Send to Pharmacy”), return loop (Report Ready), inventory/stock.
- **Phase 3:** LCD display API and frontend page, payment gateway (Razorpay/Stripe), arrears report and bulk reminders.
- **Phase 4:** Consent entity and flow, access audit (profile view/download logging), revoke case file link, session timeout, encryption at rest.
- **Phase 5:** UI state persistence, 15-tab limit, high-contrast theme, operational analytics, real-time report-ready, appointment health, AI suggestion, family dashboard.
- **Phase 6 (remaining):** E2E/integration tests, health checks, structured logging, retries, rate limiting, API versioning, idempotency, OpenAPI/runbooks, accessibility.

---

## How to test (Phase 0a and 0b)

1. **Database:** Ensure Flyway runs (e.g. set `spring.flyway.enabled: true` in `application.yml` for local run) so V20 is applied and `setup_completed` exists (default `false`).
2. **Backend:** `mvn spring-boot:run` (or run `HospitalApiApplication`).
3. **Frontend:** `npm run dev`; log in as Admin.
4. **Wizard:** You should be redirected to `/admin/setup`. Complete steps 1–5 (hospital name, branches, revisit days, fees, at least one department and one chief complaint), then click “Complete setup”. You should land on `/admin`.
5. **Feature config:** Call `GET /api/config/features` (with Admin token); frontend loads this in MainLayout and hides “Lab Tests” if `lab_enabled` is false in DB.
6. **Queue numbers:** Register two walk-ins in the same department on the same day; they should get queue numbers 1 and 2.

---

## Notes

- **Feature toggles:** Values are read from `hospital_settings`. To turn a module off, set e.g. `lab_enabled` to `false` in the DB (or add an Admin “Feature Management” UI that calls the existing settings update API).
- **Setup wizard:** After completion, the wizard does not show again unless `setup_completed` is set back to `false` in `hospital_settings`.
