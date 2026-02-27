# Case Reassignment: Doctor Operations and Statuses

## Overview

Case reassignment allows **Doctor A** (first doctor) to send the current consultation to **Doctor B** (second doctor). The first doctor’s case stays open until the referral is resolved: either the second doctor completes the case (then it auto-closes for the first) or the second doctor sends the case back with notes (then the first doctor can complete or reassign again).

---

## Operations by role

### First doctor (referring doctor)

| Operation | When | Description |
|-----------|------|-------------|
| **Reassign** | Case is IN_PROGRESS and in queue (IN_CONSULTATION, SENT_TO_LAB, or LAB_REPORTS_READY) | Opens modal: select department → doctor → reason. Creates a new appointment + queue entry for the second doctor; own queue entry is set to REFERRED_OUT. |
| **Complete consultation** | Case is IN_PROGRESS and **not** referred out, OR status is **SENT_BACK** | Blocked while case is REFERRED or WITH_SECOND_DOCTOR. Allowed again when status is SENT_BACK; first doctor can then complete with exit summary. |
| **Cancel** | Same as today (only when not in lab-related status) | Only shown when the case can be completed or reassigned (no reassignment in REFERRED/WITH_SECOND_DOCTOR). |
| **Follow-up** | IN_PROGRESS, no scheduled follow-up already | Same as before; hidden when case is referred out (no complete). |

After reassigning, the first doctor **cannot** generate an exit summary or complete the case until:

- The second doctor **completes** the case → case auto-closes for the first doctor, or  
- The second doctor **sends back** the case with notes → first doctor sees “Sent back” and can **Complete** or **Reassign** again.

### Second doctor (referred-to doctor)

| Operation | When | Description |
|-----------|------|-------------|
| **View “Referred to me”** | Cases in REFERRED or WITH_SECOND_DOCTOR | Sees list: patient, from doctor, reason. Can open patient profile and consult. |
| **Call / Start consultation** | Referred case in own queue (WAITING/CALLED) | Same as normal queue: Call → Start consultation. When consultation is started, reassignment status becomes WITH_SECOND_DOCTOR. |
| **Complete consultation** | After consulting (exit summary + complete) | Uses normal **Complete consultation** flow for the **referred** appointment. Backend then auto-closes the **first** doctor’s appointment and queue. |
| **Send back to first doctor** | While case is with second doctor | Opens “Send back” modal: enter notes. Case is closed on second doctor’s side; first doctor’s queue goes back to IN_CONSULTATION and first doctor sees “Sent back” with notes. |

---

## Statuses shown where

### First doctor – Dashboard

- **Appointments table**
  - IN_PROGRESS + referred: badge **“Referred to Dr. &lt;Name&gt;”** (no Complete/Reassign/Cancel).
  - IN_PROGRESS + sent back: badge **“Sent back”**; actions: **Complete**, **Reassign**, **Follow-up**, **Cancel**.
  - IN_PROGRESS + not referred: usual badges (e.g. “In consultation – Treatment plan in progress”, “sent to lab”, “Lab reports ready”); actions: **Complete**, **Reassign**, **Follow-up**, **Cancel** (Cancel hidden in lab-related states).
- **Reassign** button: only when the case can be completed or reassigned (i.e. not when status is REFERRED or WITH_SECOND_DOCTOR).

### First doctor – Patient queue

- **Current patients**: IN_CONSULTATION, LAB_REPORTS_READY (and CALLED). **Reassign** and **Complete** (and others) follow same rules as dashboard; “Sent back” shows when reassignment status is SENT_BACK.
- **Referred out**: separate card **“Referred out (n)”** for queue entries with status REFERRED_OUT; shows “Referred to Dr. X: &lt;reason&gt;”.
- **Referred to me**: card **“Referred to me (n)”** for cases where this doctor is the second doctor; open profile → consult → **Complete** or **Send back**.

### Second doctor – Patient queue

- **Referred to me**: same card; from doctor, patient, reason; open profile, then **Complete** or **Send back**.
- **Waiting / Current**: referred cases appear in normal queue (WAITING then CALLED then IN_CONSULTATION) with reason “Referred from Dr. X: …”.

### Admin – Dashboard

- **Waiting / In consultation / Lab queue / Completed**: unchanged; queue status REFERRED_OUT is not included in “In Consultation”.
- **Referred (between doctors)**: new card listing **active** reassignments (REFERRED, WITH_SECOND_DOCTOR, SENT_BACK): patient, from doctor, to doctor, reason; if SENT_BACK, shows “Sent back” and second doctor notes.
- **Completed**: today’s completed queue entries; shows “Completed at” when `consultationEndedAt` is present.

### Patient – Queue status (patient portal)

- **Status badge**: WAITING, CALLED, IN_CONSULTATION, SENT_TO_LAB, LAB_*, LAB_REPORTS_READY, **REFERRED_OUT** (“Referred to another doctor”), COMPLETED, SKIPPED.
- **REFERRED_OUT**: message “You have been referred to another doctor. Please check with the front desk or follow the instructions from your current doctor.”

### Patient profile (when opened by any doctor)

- Queue/consultation status uses existing queue status and `getQueueStatusDisplayMessage` (including **“Referred to another doctor”** for REFERRED_OUT).
- No extra reassignment-specific section; status and actions are those of the doctor viewing (first vs second) as above.

---

## Reassignment lifecycle (statuses)

| ReassignmentStatus | Meaning | First doctor sees | Second doctor sees |
|--------------------|--------|-------------------|--------------------|
| REFERRED | Just referred; patient may not be with second doctor yet | Queue entry REFERRED_OUT; badge “Referred to Dr. X”; no Complete | In “Referred to me”; patient in own queue WAITING |
| WITH_SECOND_DOCTOR | Second doctor started consultation | Same as REFERRED | Patient in own queue IN_CONSULTATION; can Complete or Send back |
| COMPLETED_BY_SECOND | Second doctor completed | Source appointment/queue auto-closed (COMPLETED) | Referred appointment/queue COMPLETED |
| SENT_BACK | Second doctor sent back with notes | Queue back to IN_CONSULTATION; “Sent back” badge; can Complete or Reassign | Referred appointment/queue COMPLETED |
| CLOSED_BY_FIRST | First doctor completed after send-back | Source appointment/queue COMPLETED | — |

---

## Backend summary

- **POST /doctor/case-reassignment** – Reassign case (body: appointmentId, toDoctorId, reason).
- **GET /doctor/case-reassignment/my-referred-out** – My referred-out cases (REFERRED, WITH_SECOND_DOCTOR, SENT_BACK).
- **GET /doctor/case-reassignment/referred-to-me** – Cases referred to me (REFERRED, WITH_SECOND_DOCTOR).
- **POST /doctor/case-reassignment/referred/:referredAppointmentId/send-back** – Send back (body: notes).
- **GET /admin/case-reassignments** – All active reassignments (admin).
- **Queue status REFERRED_OUT** – Used for the first doctor’s queue entry when the case is referred.
- **CaseCompletionService**: blocks complete when reassignment is REFERRED or WITH_SECOND_DOCTOR; allows when SENT_BACK; when the **referred** appointment is completed, auto-closes the **source** appointment and queue and sets reassignment to COMPLETED_BY_SECOND.

All cases are handled: first doctor cannot close without resolution; second doctor can complete (auto-close for first) or send back (first can then complete or reassign again). Statuses and operations are aligned across Dashboard, Patient Queue, Admin, and Patient portal as above.
