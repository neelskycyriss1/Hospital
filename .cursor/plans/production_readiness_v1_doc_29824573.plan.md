---
name: Production Readiness v1 Doc
overview: "Final implementation plan: SkyCare-CursorPrompts-v1 requirements, Feature Toggle (Kill Switch) system, application-wide configuration points, extra recommendations (testing, resilience, API, docs, accessibility), and phased implementation order before build."
todos: []
isProject: false
---

# Final Implementation Plan – Production-Ready Hospital System

This is the **final plan before build**. It merges: (1) SkyCare-CursorPrompts-v1 document requirements, (2) **Feature Toggle (Kill Switch)** for modularity and clinic-type adaptation, (3) **Identified configuration points** for the entire application, and (4) **Extra recommendations** (testing, resilience, API, documentation, accessibility).

## Analysis summary

The codebase already implements a large part of the document: RBAC, walk-in/registration, queue, doctor workbench, Patient 360, treatment plans, lab (stage-based), case file + WhatsApp, analytics, financial reports, chief complaints, hospital settings. The **revised v1 document** adds four sections that define additional production requirements: **Gaps**, **Improvements**, **Better to have**, and **Super Security**. Below is what exists, what is missing, and what to implement, in order of priority.

---

## Identified configuration points (entire application)

Single source of truth for all behaviour-driving config. Use these keys (in `hospital_settings` and/or the new **feature_config** table) so the app stays modular and adaptable per clinic type.


| Config area                      | Keys / scope                                                                                                                                                          | Used by                                   |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| **Feature toggles (modules)**    | `lab_enabled`, `pharmacy_enabled`, `scratchpad_enabled`, `lcd_display_enabled`, `infrastructure_automation_enabled` (global or per branch)                            | Backend guards, frontend `active_modules` |
| **Patient 360 profile sections** | `profile_section_dental_charting`, `profile_section_vital_signs`, `profile_section_gynic_history`, etc. (Admin on/off)                                                | Patient 360 UI, case file generation      |
| **Fees and registration**        | `revisit_waiver_days`, `new_registration_fee`, `revisit_fee`, `premium_fee`, `emergency_fee`, `priority_fee`, `zero_card_waive`                                       | FeeRulesService, registration, billing    |
| **Pricing (existing)**           | `default_consultation_fee`, `emergency_consultation_fee`, `follow_up_consultation_fee`, `minimum_lab_test_fee`                                                        | Billing, doctor default fee               |
| **Discounts**                    | `senior_citizen_discount_percent`, `child_discount_percent`, `follow_up_discount_percent`, `bulk_lab_test_discount_percent`, `treatment_plan_prepay_discount_percent` | BillingService, FeeRulesService           |
| **Tax**                          | `gst_rate_percent`, `gst_applicable`, `gst_registration_number`                                                                                                       | Invoice generation                        |
| **Notifications**                | `sms_enabled`, `whatsapp_enabled`, `email_enabled`, `appointment_reminder_hours`                                                                                      | NotificationService                       |
| **Clinic identity**              | `hospital_name`, `hospital_address`, `hospital_phone`, `hospital_email`, `hospital_registration_number`                                                               | Case file, invoices, UI footer            |
| **Session and security**         | `session_idle_timeout_minutes`, `max_login_attempts` (optional)                                                                                                       | Frontend idle timer, backend auth         |
| **Optional (future)**            | `online_consultation_enabled`, `multi_branch_enabled`                                                                                                                 | Tele-consultation, branch scoping         |


All of the above should be editable via Admin (Settings or Feature Management UI) and fetched once per session (or on login) so the frontend can render conditionally.

---

## Part A – Already aligned (no change or minor polish)


| Document requirement                                            | Current state                                                                                                                                                                                                                           | Action                                                                                                     |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| RBAC (Admin, Doctor, Staff, Lab)                                | Implemented in [SecurityConfig](backend/src/main/java/com/hospital/api/config/SecurityConfig.java) and role-based redirect                                                                                                              | Add **Pharmacy** role and **Chief Doctor** if needed; optional role switcher (Admin/Chief Doctor ↔ Doctor) |
| Patient registration, OTP, walk-in                              | [WalkInService](backend/src/main/java/com/hospital/api/service/WalkInService.java), [AuthController](backend/src/main/java/com/hospital/api/controller/AuthController.java)                                                             | Keep; add card types and fee rules (Part B)                                                                |
| Doctor workbench, Call Next, queue                              | [QueueService](backend/src/main/java/com/hospital/api/service/QueueService.java), [DoctorController](backend/src/main/java/com/hospital/api/controller/DoctorController.java)                                                           | Keep; add “Report Ready” re-entry and card-type display (Part B/C)                                         |
| Patient 360, notes, attachments, prescriptions, treatment plans | [PatientMedicalRecordController](backend/src/main/java/com/hospital/api/controller/PatientMedicalRecordController.java), [PatientMedicalRecordService](backend/src/main/java/com/hospital/api/service/PatientMedicalRecordService.java) | Keep; add access audit and optional consent (Part B/C)                                                     |
| Lab queue, stages, results                                      | [LabOrderService](backend/src/main/java/com/hospital/api/service/LabOrderService.java), [LabOrderController](backend/src/main/java/com/hospital/api/controller/LabOrderController.java)                                                 | Keep; add “return loop” and real-time notification (Part B)                                                |
| Case file, WhatsApp link, OTP validation                        | [CaseFileService](backend/src/main/java/com/hospital/api/service/CaseFileService.java), [PublicCaseFileController](backend/src/main/java/com/hospital/api/controller/PublicCaseFileController.java)                                     | Keep; add “revoke link” and optional translation (Part B/C)                                                |
| Analytics, financial reports                                    | [AnalyticsService](backend/src/main/java/com/hospital/api/service/AnalyticsService.java), [FinancialReportService](backend/src/main/java/com/hospital/api/service/FinancialReportService.java)                                          | Keep; add arrears report, bottleneck analytics, config audit (Part B)                                      |
| Hospital settings (pricing, fees)                               | [HospitalSettings](backend/src/main/java/com/hospital/api/entity/HospitalSettings.java), V19 migration                                                                                                                                  | Keep; add revisit_waiver_days, card-type fees (Part B)                                                     |
| Audit log (entity changes)                                      | [AuditLog](backend/src/main/java/com/hospital/api/entity/AuditLog.java)                                                                                                                                                                 | Keep; add **access/view** audit (Part B/C)                                                                 |


---

## Part B0. Admin Wizard Setup (first-time)

From the document **Phase 1: Foundation** – “Initial Setup Flow & Multi-Branch Logic”. The wizard appears **only when an Admin logs in for the first time and no hospital data exists** (e.g. no departments, or a `setup_completed` flag is false).

### B0.1. Wizard steps (sequential)

1. **Step 1 – Hospital identity:** Hospital type, name, total number of branches. Persist to `hospital_settings` (e.g. `hospital_name`, `hospital_type`) and optionally a `Hospital` or `Organization` entity if multi-tenant.
2. **Step 2 – Branch and doctor mapping:** Create branches (name, address, contact); assign doctors to specific branches; set **availability per location** (per doctor per branch). Requires Branch entity (if not present) and DoctorAvailability/Branch association.
3. **Step 3 – Registration policy:** Configure which fields to capture (Name, DOB, Phone, Chief Complaints); set **Revisit Waiver Window** (number of days before a new consultation fee applies). Persist to `hospital_settings` (e.g. `revisit_waiver_days`, `registration_fields` as JSON or keys).
4. **Step 4 – Fee structure:** Define New Registration, Revisit, Emergency, and Priority fees. Persist to `hospital_settings` (PRICING category) – aligns with **configuration points** table.
5. **Step 5 – Clinical definitions:** Add initial **departments** and common **Chief Complaints** that appear on the Registration screen. Use existing [Department](backend/src/main/java/com/hospital/api/entity/Department.java) and [ChiefComplaint](backend/src/main/java/com/hospital/api/entity/ChiefComplaint.java) entities.

### B0.2. Backend

- **Setup state:** A flag (e.g. `setup_completed` in `hospital_settings`, or “at least one department exists”) so the app knows whether to show the wizard.
- **SetupWizardController** (e.g. under `/api/admin/setup`):  
  - GET `setup/status` → returns `{ setupCompleted: boolean, currentStep?: number }`.  
  - POST `setup/step/1`, `setup/step/2`, … for each step (idempotent where possible).  
  - POST `setup/complete` → sets `setup_completed = true`, then Admin can use normal dashboard.
- **Guard:** When Admin loads the app, if `setupCompleted === false`, redirect to `/admin/setup` (wizard) instead of dashboard.

### B0.3. Frontend

- **Wizard route:** e.g. `/admin/setup` – multi-step form (Step 1 → … → Step 5). Only reachable when `setupCompleted === false` and user is Admin.
- **After completion:** Set flag via POST `setup/complete`; redirect to Admin dashboard. Wizard does not show again unless flag is reset (e.g. for adding a new branch later, use a separate “Add branch” flow; document also says “Initial Setup Flow for first-time login”).

### B0.4. Treatment and lab management setup (document)

- Optional **post-wizard** or **within Step 5:** “Treatment & Lab Management Setup” – Admin can add treatment plans (multiple stages, fees), lab departments and lab tests with costs, and global discount percentages. Can be the same as existing Admin “Treatment Templates” and “Lab Tests” screens, or a simplified flow inside the wizard. Prefer linking to existing Settings/Treatment Templates after wizard so the wizard stays focused on Steps 1–5.

**Files:** New `SetupWizardController`, `SetupService` (or extend `AdminService`); migration for `setup_completed` if not using “has departments”; optional Branch entity/migration; frontend route `/admin/setup`, wizard components, and redirect logic in Admin layout.

---

## Part B – Must-have for production (document core + v1 Gaps)

### B1. Fee rules and registration card types (document + v1)

- **Revisit waiver**: Add `revisit_waiver_days` (and optionally `new_registration_fee`, `revisit_fee`, `premium_fee`, `emergency_fee`, `priority_fee`, `zero_card_waive`) to hospital settings. Implement **FeeRulesService**: given patient + last visit date + card type, return applicable fee (new vs revisit vs 0 within waiver / Zero Card).
- **Card types**: Add `registration_category` (e.g. NORMAL, PREMIUM, EMERGENCY, PRIORITY, ZERO) to Patient (or visit-level). Use in walk-in and staff registration; apply FeeRulesService and store fee/outstanding.
- **Zero Card**: Staff can mark a visit as Zero Card; fee rules return 0 for that visit.

**Files**: New `FeeRulesService`; extend [HospitalSettings](backend/src/main/java/com/hospital/api/entity/HospitalSettings.java) usage / migration; extend [Patient](backend/src/main/java/com/hospital/api/entity/Patient.java) or queue/visit DTO; [WalkInService](backend/src/main/java/com/hospital/api/service/WalkInService.java) and any staff registration flow.

---

### B2. Pharmacy module (document)

- **Backend**: New entity **PharmacyOrder** (patient, prescription, status: PENDING_REVIEW → READY → ISSUED). New **PharmacyOrderService**, **PharmacyController** (e.g. `/api/pharmacy/orders`). On “Send to Pharmacy” from doctor: create prescription if needed, create PharmacyOrder. On ISSUED: create pharmacy payment/invoice line and attach to patient profile.
- **Frontend**: Pharmacy dashboard (queue, status updates, generate bill). Doctor UI: “Send to Pharmacy” in consultation/summary.
- **RBAC**: Add PHARMACY_STAFF (or reuse LAB) and protect pharmacy routes.

**Files**: New entity, repository, service, controller; extend doctor completion flow; new frontend pages.

---

### B3. Unified billing and invoice (document)

- **Invoice**: Define **Invoice** (or DTO) aggregating registration, consultation, lab, pharmacy, treatment plan lines. **BillingService**: `generateInvoice(patientId, appointmentId or dateRange)` using FeeRulesService and existing payments/lab/pharmacy/treatment data; return single invoice with total and outstanding.
- **Endpoints**: e.g. POST `/api/billing/generate`, GET `/api/billing/invoice/{id}`, integrate with existing [PaymentController](backend/src/main/java/com/hospital/api/controller/PaymentController.java) for recording payments and updating outstanding on 360 profile.
- **Frontend**: “Generate invoice” and display/print aggregated invoice; link from Patient 360.

**Files**: New BillingService, optional Invoice entity; new or extended controller; frontend billing/invoice views.

---

### B4. LCD display and token system (document)

- **Backend**: Read-only API (e.g. GET `/api/public/queue-display` or `/api/lcd/queue`) returning today’s queue entries (token, patient id mask, room/doctor), “current called” token, average wait time. On “Call Patient”: trigger notification (e.g. “token called”) for LCD/audio.
- **Frontend**: Full-screen LCD page (e.g. `/lcd`), polling; optional autouser mode and token call banners/audio (TTS or external).

**Files**: New LcdController or QueueDisplayController; optional NotificationService extension; new frontend LCD route.

---

### B5. Payment gateway and arrears (document + v1)

- **Gateway**: **PaymentGateway** interface; Razorpay (or Stripe) implementation: create order, return client-side id; webhook to verify and update Payment + invoice outstanding. Idempotent webhook, signature verification.
- **Patient portal**: “Pay Now” for outstanding; redirect to gateway; show updated balance after success.
- **Arrears**: **ArrearsReportService** (or extend FinancialReport): list patients with outstanding > 0; filters (phone, name, ID, treatment, stage); export Excel. Link to Patient 360 with outstanding highlighted. **Bulk reminders**: select from arrears list, send WhatsApp due reminders; optional “overdue by N days” severity and scheduling.

**Files**: New PaymentGateway interface + Razorpay impl; webhook endpoint; ArrearsReportService; extend Admin reports and patient payments UI.

---

### B6. Gaps from v1 document (critical “blind spots”)

**B6.1 Return loop (clinical re-entry)**  
When lab staff marks order **COMPLETED**, besides existing notification:

- Re-insert patient into **assigned doctor’s** queue with a **“Report Ready”** (or similar) badge/priority so they appear at top of workbench without re-joining main queue.
- Implementation: In [LabOrderService](backend/src/main/java/com/hospital/api/service/LabOrderService.java) after `labOrder.setStatus(LabOrderStatus.COMPLETED)`, create a **HospitalQueue** entry (or update existing) for that patient + doctor with high priority and a flag or reason “REPORT_READY”. Queue listing and workbench should show this badge.

**B6.2 Inventory and stock (Pharmacy)**  

- Add **Medicine/Inventory** entity: name, code, stock quantity, low_stock_threshold. **PharmacyOrderItem**: links to prescription item and medicine; on “Issued” decrement stock.
- Admin: “Low stock” alert when stock < threshold; optional inventory CRUD and dashboard.
- **Files**: New entity and repo; extend PharmacyOrder/issuance flow; admin inventory UI.

**B6.3 Consent and legal documentation**  

- Add **Consent** entity (patient, treatment/template, signed_at, signature_data or file, user_id). Before doctor can mark a treatment stage as “Started” (or high-risk procedures), require consent: patient signs (tablet/mobile); store PDF or signature payload in 360 profile.
- **Files**: New entity, ConsentService, endpoint to submit consent; Patient 360 and treatment-stage UI to check and prompt.

**B6.4 Data privacy (HIPAA/GDPR-style)**  

- **Access audit**: Log every **view** of a patient’s 360 profile (who, when, optional: which tab or attachment downloaded). New table or AuditLog action type (e.g. `PATIENT_PROFILE_VIEW`, `ATTACHMENT_DOWNLOAD`). Use interceptor or service in profile/attachment controllers.
- **Revoke case file link**: Allow patient (or admin) to revoke a case file link (invalidate [CaseFileToken](backend/src/main/java/com/hospital/api/entity/CaseFileToken.java) or mark as revoked). Patient-facing “Data privacy” setting: “Revoke access to my digital case file link”.
- **Files**: Extend [AuditLog](backend/src/main/java/com/hospital/api/entity/AuditLog.java) usage or new access_log table; CaseFileToken revoke flag + endpoint; Patient 360 and settings UI.

**B6.5 Optional for later (document gaps)**  

- **Tele-consultation**: When appointment is “online”, on “Call” generate video link (Zoom/Jitsi/Twilio), send via WhatsApp, open video alongside 360. (Requires video provider integration.)
- **Co-consultation**: “Tag” another doctor on a treatment stage; both see scratchpad; track who completed which stage (for payroll). (Needs assignment/tag entity and UI.)
- **Expense and payroll**: Admin report: expenses + doctor payouts (e.g. % of treatment fees or base salary) using “Clinical Time Analytics” and completed treatments. (Needs expense entity and payroll rules.)

Implement B6.1–B6.4 for production; B6.5 can be Phase 2.

---

## Part C – Should-have (v1 Improvements + Better to have)

### C1. UI and performance (Better to have + document)

- **State persistence**: Use Zustand (or Redux) to persist open tabs and key state (e.g. scratchpad drafts) so revisiting a tab restores context; enforce **15-tab limit** per section.
- **High contrast**: CSS variables and theme toggle (or `prefers-contrast`); apply to existing components.
- **Smooth transitions**: Hardware-accelerated transitions between stages; minimal clicks for consultation flow.

**Files**: Frontend store, tab manager, theme and transition styles.

---

### C2. Operational analytics and “Clinic Pulse” (Improvements)

- **Bottleneck report**: “Operational Efficiency” report: average time per stage (wait → consultation → lab turnaround → billing). Flag stages exceeding target duration. Use existing queue/appointment/lab timestamps.
- **Config audit**: Audit trail for who changed what in hospital settings (revisit waiver, fees, etc.); reuse or extend AuditLog with entity_type “SETTING”.

**Files**: New report in [AnalyticsService](backend/src/main/java/com/hospital/api/service/AnalyticsService.java) or new OperationalReportService; admin analytics UI; ensure settings changes go through a service that logs.

---

### C3. Real-time and continuity (Better to have)

- **Report-ready trigger**: When lab completes, push update to doctor (WebSocket or push) so workbench updates immediately; optional “Report Ready” badge without full page refresh.
- **Cross-doctor referral context**: When patient is sent to another doctor, show referring doctor’s notes and history prominently in 360 for the second doctor.

**Files**: WebSocket or SSE for lab-complete event; ensure referral payload includes notes; 360 UI shows “Referred from Dr X” and context.

---

### C4. Smart scheduling and no-show (Improvements)

- **Appointment health**: Staff dashboard: list “suggested but not confirmed” follow-ups; “high-risk” no-shows; optional “Slot available” WhatsApp to waiting list when a slot is cancelled.
- **Auto-fill**: Optional job to suggest moving unconfirmed follow-ups to “Priority Call List” for staff.

**Files**: New queries (appointments with suggested date but no confirmation); staff dashboard widget; optional cron and notification.

---

### C5. AI suggestion engine and multi-language (Improvements)

- **Scratchpad suggestion**: As doctor types/enters notes, suggest treatment plans, lab tests, or medicines from config (keyword or simple matching); one-click add to session.
- **Multi-language**: Translation toggle for Digital Case File (e.g. instructions/medicines); admin translation map for common terms; patient selects language when viewing.

**Files**: Frontend suggestion component + backend search/suggest endpoint; case file generation with optional translation layer; admin translation config.

---

### C6. Family and loyalty (Improvements)

- **Family health**: Dashboard for “family” (same phone number): aggregate treatment history; “Routine checkup” reminder job (e.g. every 6 months) for members who haven’t visited.
- **Files**: New “family” query and DTO; patient or staff family dashboard; scheduled job + WhatsApp.

---

## Part D – Super Security (v1 document)

### D1. Encryption at rest

- Database: Enable encryption at rest (e.g. PostgreSQL TDE or cloud-managed encryption). Attachments (X-rays, reports): store in object storage with server-side encryption (AES-256) or ensure DB/storage layer is encrypted.
- **Files**: Infrastructure/DB and storage configuration; no app code change if using provider features.

---

### D2. Detailed audit logging

- Log every **view** of patient 360 and every **attachment download** (who, when, resource). Implement in controllers or interceptors that serve profile/attachments.
- **Files**: Access audit (see B6.4); ensure all profile and attachment reads go through a layer that logs.

---

### D3. Session timeout

- **Aggressive idle timeout** for sensitive UI (e.g. workbench, 360): after N minutes idle, lock or require re-auth. Implement via frontend idle detector + token invalidation or backend session max idle.
- **Files**: Frontend idle timer; optional backend session/store for max idle; SecurityConfig or token validation.

---

## Part E – Feature Toggle (Kill Switch) system

Ensures the application is **modular and adaptable for any clinic type**. Admin can enable or disable specific modules without breaking the system.

### E1. Global module configuration (Admin level)

- **Feature Management dashboard** for Super Admin. Store module ON/OFF in a **configuration table** (e.g. `feature_config` or `hospital_settings` with category `FEATURE`), **globally or per branch**:
  - **Lab Module:** ON/OFF – toggles lab queue and “Send to Lab” referral.
  - **Pharmacy Module:** ON/OFF – toggles “Send to Pharmacy” checkbox and pharmacy queue.
  - **Scratchpad:** ON/OFF – toggles the digital drawing canvas in the 360 profile.
  - **LCD Queue Display:** ON/OFF – toggles the public token display system.
  - **Infrastructure Automation:** ON/OFF – toggles auto-sync for IRIS and X-ray machines.
- **Logic:** When a module is OFF, associated UI components, navigation links, and API routes must be **hidden or disabled** (backend returns 403 or a clear “feature disabled” response for protected actions) so the interface stays clean and performant.

**Files:** New migration for `feature_config` (or extend `hospital_settings`); `FeatureConfigRepository`; `FeatureConfigService` (read by branch/user context); Admin “Feature Management” UI; backend guards on Lab, Pharmacy, LCD, Scratchpad, and equipment-sync endpoints.

---

### E2. Dynamic UI rendering based on config

- **Conditional rendering wrapper** in the frontend. Before rendering any primary action (e.g. “Send to Lab”, “Generate Pharmacy Bill”, Scratchpad tab, LCD nav item):
  - Check **active_modules** state (from ConfigContext).
  - If a module is disabled: **do not show** the corresponding tab in the 15-tab navigation, and **remove** the action button from the Patient 360 profile to reduce clicks and clutter.
- **Single source:** One place (e.g. `useFeatureConfig()` or `useActiveModules()`) that returns which features are on; all tabs and buttons derive from it.

**Files:** Frontend `ConfigContext` / `FeatureContext`; wrapper component or hooks (e.g. `<FeatureGate feature="lab">`); sidebar and Patient 360 use it to show/hide Lab, Pharmacy, Scratchpad, LCD.

---

### E3. Customizable profile fields (specialty adaptation)

- **Dynamic profile schema** for Patient 360. Replace hardcoded medical sections with **Admin-configurable** sections that can be turned on/off, e.g.:
  - **Dental Charting** (dental clinics).
  - **Vital Signs** (general clinics).
  - **Gynic History** (gynecology).
- **Logic:** Patient 360 remains the core action hub but **only displays data sections that are enabled** for the current clinic type. Backend returns which sections are active; frontend renders only those.

**Files:** Config keys (e.g. in `hospital_settings` or `feature_config`): `profile_section_dental_charting`, `profile_section_vital_signs`, `profile_section_gynic_history`; Admin “Profile sections” in Settings or Feature Management; backend API (e.g. GET `/api/config/profile-sections` or include in feature config response); Patient 360 and case file generation read this and show/hide sections.

---

### E4. Role-specific access toggles (RBAC + feature toggle)

- **Integrate feature toggles with RBAC.** Example: If **Pharmacy Module** is globally ON:
  - Users with **Pharmacy** role see the full Pharmacy dashboard and queue.
  - **Staff** and **Doctors** see only the **hand-off** parts (e.g. “Send to Pharmacy” button, prescription in 360), not the Pharmacy dashboard.
- When Pharmacy is OFF: no one sees pharmacy UI or can call pharmacy APIs. When ON: visibility is further restricted by role.

**Files:** Backend: enforce “feature ON + role allows” for pharmacy (and similarly for Lab, LCD) in SecurityConfig or method-level checks. Frontend: same `active_modules` + role; e.g. Pharmacy tab only for PHARMACY_STAFF when `pharmacy_enabled` is true.

---

### E5. Implementation sequence (Feature Toggle)

1. **Backend config table:** Define schema for feature flags (e.g. `feature_config`: `key`, `enabled`, `branch_id` nullable, `updated_at`). Seed default keys: lab, pharmacy, scratchpad, lcd_display, infrastructure_automation; add profile-section keys for dental, vital_signs, gynic_history.
2. **Backend API:** GET `/api/config/features` (and optionally `/api/config/profile-sections`) returning active modules and profile sections for the current context (global or branch). Admin PUT/PATCH to update. Guards on Lab, Pharmacy, LCD, Scratchpad, equipment-sync that check feature flag and return 403 or 410 when disabled.
3. **Context provider:** Create global **ConfigContext** in the React app that fetches feature (and profile-section) status on login and stores in state (e.g. `active_modules`, `profile_sections`). Optionally refetch on Settings save or on interval.
4. **UI cleanup:** Use context in navigation and Patient 360: hide “Lab” and “Pharmacy” tabs when disabled; hide “Send to Lab” / “Send to Pharmacy” / Scratchpad / LCD when corresponding module is off. Enforce 15-tab limit only on **visible** tabs.

---

## Part F – Beyond document (extra recommendations)

### F1. Testing and quality

- **E2E tests** for critical path: Registration → Queue → Consultation → Lab/Pharmacy (if enabled) → Billing → Case file.
- **Integration tests** for FeeRulesService (revisit vs new, waiver, Zero Card), BillingService aggregation, payment webhook (idempotency, signature).
- **API/contract tests** so frontend and backend stay in sync when DTOs or endpoints change.

### F2. Resilience and operations

- **Health/readiness:** Spring Boot Actuator (`/health`, `/ready`); include DB and optionally WhatsApp/payment gateway.
- **Structured logging:** JSON logs with correlation ID per request to trace a patient journey.
- **Retries and circuit breaker** for WhatsApp, payment gateway, lab equipment sync.
- **Rate limiting** on OTP send, public case-file link, and payment create-order.

### F3. Security and API hygiene

- **Secrets** in env or secret manager; no keys in code; rotation without code change.
- **API versioning** (e.g. `/api/v1/`) for future non-breaking changes.
- **Idempotency** for registration submit, payment webhook, invoice generation (keys or “already processed” checks).
- **Data retention and archival** policy for audit logs and attachments; support “right to be forgotten” (align with B6.4).

### F4. Documentation and runbooks

- **OpenAPI/Swagger** from controllers for API contract.
- **Short runbooks** for “Payment webhook failing”, “LCD not updating”, “Bulk WhatsApp not sending”.

### F5. Small scope items

- **Walk-in queue number:** Queue 1, 2, 3 **per department per day** (fix so two walk-ins do not both get token 1).
- **Timezone:** Consistent storage and display (e.g. clinic timezone); avoid “today” bugs across midnight.
- **Graceful degradation:** If WhatsApp is down, still complete consultation and store case file; queue send or manual “Send link” in UI.

### F6. Accessibility

- **WCAG:** Keyboard navigation and screen-reader-friendly labels for staff/doctor UI; patient portal “Pay Now” and “View case file” usable on mobile and for low-vision users.

---

## Implementation order (final – before build)

```mermaid
flowchart TB
  subgraph phase0a [Phase 0a - Admin Wizard]
    B0[Admin Wizard Setup]
    B0_1[Step 1-5: Identity, Branches, Registration policy, Fees, Clinical]
    B0_2[Setup API and setup_completed flag]
    B0_3[Wizard UI and redirect]
  end
  subgraph phase0b [Phase 0b - Toggle and config]
    E[Feature Toggle system]
    E1[Config table and API]
    E2[ConfigContext and UI gates]
    E3[Profile sections]
    E4[RBAC integration]
  end
  subgraph phase1 [Phase 1 - Foundation]
    B1[Fee rules and card types]
    B3[Unified billing and invoice]
  end
  subgraph phase2 [Phase 2 - Departments]
    B2[Pharmacy module]
    B6_1[Return loop]
    B6_2[Inventory]
  end
  subgraph phase3 [Phase 3 - Channels and money]
    B4[LCD and token]
    B5[Payment gateway and arrears]
  end
  subgraph phase4 [Phase 4 - Compliance]
    B6_3[Consent]
    B6_4[Data privacy and access audit]
    D[Security: session timeout, encryption]
  end
  subgraph phase5 [Phase 5 - UX and intelligence]
    C[Should-have: UI, analytics, real-time, scheduling, AI, family]
  end
  subgraph phase6 [Phase 6 - Extras and optional]
    F[Testing, resilience, API versioning, docs, queue fix, a11y]
    Opt[Multi-branch, tele, payroll]
  end
  B0 --> B0_1 --> B0_2 --> B0_3
  phase0a --> phase0b
  E --> E1 --> E2 --> E3 --> E4
  phase0b --> phase1
  B1 --> B3
  phase1 --> phase2
  B2 --> B6_1
  phase2 --> phase3
  phase3 --> phase4
  phase4 --> phase5
  phase5 --> phase6
```



**Phase 0a – Admin Wizard Setup (first-time)**  

- **When:** Admin logs in and no hospital data exists (e.g. `setup_completed` false or no departments).  
- **Backend:** `SetupWizardController` (GET setup/status, POST setup/step/1 … step/5, POST setup/complete); persist Steps 1–5 to hospital_settings, Branch (if used), Department, ChiefComplaint; set `setup_completed` on complete.  
- **Frontend:** Route `/admin/setup`; multi-step wizard (Hospital identity → Branch & doctor mapping → Registration policy → Fee structure → Clinical definitions); after completion redirect to Admin dashboard. Wizard not shown again unless flag reset.  
- **Detail:** See **Part B0** above (steps 1–5, backend, frontend, treatment/lab setup).

**Phase 0b – Feature Toggle and configuration**  

- Backend: `feature_config` table (or hospital_settings category FEATURE); keys for lab, pharmacy, scratchpad, lcd_display, infrastructure_automation; profile-section keys (dental_charting, vital_signs, gynic_history).  
- API: GET `/api/config/features` (and profile-sections); Admin UI to toggle modules and profile sections.  
- Frontend: ConfigContext that fetches on login; Conditional rendering: hide tabs and buttons when module off; Patient 360 shows only enabled profile sections.  
- RBAC: Pharmacy/Lab visibility respects both feature flag and role.

**Phase 1 – Foundation**  

- B1: Fee rules (revisit waiver, card types, Zero Card); B3: Unified billing and invoice. Use **configuration points** for all fee keys.

**Phase 2 – Departments**  

- B2: Pharmacy module (respect `pharmacy_enabled` toggle); B6.1: Return loop (Report Ready); B6.2: Inventory (pharmacy).

**Phase 3 – Channels and money**  

- B4: LCD (respect `lcd_display_enabled`); B5: Payment gateway and arrears.

**Phase 4 – Compliance and gaps**  

- B6.3: Consent; B6.4: Access audit + revoke case file link; D2 (audit), D3 (session timeout), D1 (encryption at rest).

**Phase 5 – UX and intelligence**  

- C1–C6: UI persistence, 15-tab limit, high contrast; operational analytics; real-time report-ready; appointment health; AI suggestion and multi-language; family dashboard.

**Phase 6 – Beyond document and optional**  

- F: Walk-in queue number fix (1,2,3 per department); testing (E2E, integration, contract); health checks, logging, retries, rate limiting; API versioning and idempotency; OpenAPI and runbooks; accessibility.  
- Optional: Multi-branch (and “Add branch” flow post-wizard), role switcher, tele-consultation, co-consultation, payroll (B6.5).

---

## Loose coupling and production checklist

- **Feature toggles** are the single source for module visibility; backend guards and frontend ConfigContext both read from the same config (no hardcoded “if lab” in business logic).
- **FeeRulesService** is the single place for fee logic; registration and billing only call it.
- **PharmacyOrderService** owns pharmacy state; doctor flow only creates orders via API; when pharmacy is off, API returns 403 or feature-disabled and UI hides pharmacy.
- **BillingService** aggregates from existing repos + FeeRulesService; no duplicate fee logic.
- **PaymentGateway** behind interface; webhook idempotent and signature-verified.
- **Access audit** in one place (e.g. filter or service) for all profile/attachment reads.
- **New roles** (e.g. PHARMACY_STAFF, Chief Doctor) and routes protected by RBAC; feature toggle + role together decide visibility.
- **Migrations** for new tables (feature_config or settings, PharmacyOrder, Inventory, Consent, access_log if separate).
- **No circular dependencies**: e.g. Doctor → PharmacyOrderService; BillingService → PaymentRepository, LabOrderRepository, PharmacyOrderRepository, FeeRulesService.
- **Configuration points** (see table above) are the single list for all behaviour-driving config; Admin UI and code reference only these keys.

---

## Final plan summary (what was added)


| Addition                            | Where in plan                                                                                                                                                                                                                                                                                                   |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Admin Wizard Setup**              | **Part B0:** First-time Admin Setup Wizard (Steps 1–5: Hospital identity, Branch & doctor mapping, Registration policy, Fee structure, Clinical definitions). Backend: SetupWizardController, setup_completed flag. Frontend: `/admin/setup` wizard and redirect. **Phase 0a** (first in implementation order). |
| **Identified configuration points** | Table listing all config areas (feature toggles, profile sections, fees, pricing, discounts, tax, notifications, clinic identity, session) so the whole app is driven from one place.                                                                                                                           |
| **Feature Toggle (Kill Switch)**    | Part E: Global module config (Lab, Pharmacy, Scratchpad, LCD, Infrastructure Automation); dynamic UI rendering; customizable profile fields (Dental, Vital Signs, Gynic); role-specific access; implementation sequence (config table → API → ConfigContext → UI cleanup). **Phase 0b.**                        |
| **Extra recommendations**           | Part F: Testing (E2E, integration, contract); resilience (health, logging, retries, rate limiting); API (versioning, idempotency, secrets, retention); documentation (OpenAPI, runbooks); small items (walk-in queue fix, timezone, graceful degradation); accessibility (WCAG).                                |
| **Implementation order**            | **Phase 0a** Admin Wizard Setup → **Phase 0b** Feature Toggle and config → Phases 1–6; Phase 6 includes “beyond document” (queue fix, testing, resilience, docs, a11y) and optional items (multi-branch, tele, payroll).                                                                                        |


This is the **final plan before build**. It reflects the current codebase, the revised SkyCare-CursorPrompts-v1 document, the Feature Toggle requirement, application-wide configuration points, and the extra recommendations for a production-ready, modular, and adaptable system.