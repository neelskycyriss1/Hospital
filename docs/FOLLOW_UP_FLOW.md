# Follow-up Functionality – Analysis and Flow

## 1. When can the doctor schedule a follow-up? (Status at scheduling time)

Follow-up can be scheduled **only while the patient is actively with the doctor** (in consultation or waiting for lab with doctor):

| Location | Queue status when Follow-up is shown | Appointment status |
|----------|--------------------------------------|--------------------|
| **Doctor Queue** | **IN_CONSULTATION** | IN_PROGRESS |
| **Doctor Queue** | **LAB_REPORTS_READY** | IN_PROGRESS |
| **Doctor Queue** | **In Lab** (SENT_TO_LAB, LAB_SAMPLE_COLLECTED, LAB_IN_PROGRESS) | IN_PROGRESS (patient sent to lab; doctor can schedule “come back for results”) |
| **Doctor Dashboard** | N/A (appointment view) | **IN_PROGRESS** |

The Follow-up button is **hidden** if the patient **already has a scheduled follow-up** (any upcoming appointment whose reason contains “follow-up” / “follow up”).

So: **“On which status he called for follow-up”** = **IN_CONSULTATION**, **LAB_REPORTS_READY**, or **In Lab** (SENT_TO_LAB / LAB_SAMPLE_COLLECTED / LAB_IN_PROGRESS). The **current** case stays in that same queue/status; scheduling follow-up does **not** change the current appointment or queue.

---

## 2. What happens when follow-up is scheduled?

- Backend creates a **new appointment** for a **future date** (and time slot) chosen by the doctor.
- New appointment: **status = SCHEDULED**, **reasonForVisit** = doctor’s reason or “Follow-up appointment”, **notes** = “Follow-up from appointment on &lt;date&gt;”.
- **No queue entry** is created at scheduling time. The **current** appointment and queue entry are **unchanged**.

---

## 3. Statuses for the follow-up (doctor and patient)

### From creation until the follow-up date

| View | Status / Where it appears |
|------|----------------------------|
| **Doctor** | Upcoming lists (Dashboard / Queue): **Scheduled**; badge **Follow-up** when reason indicates follow-up. |
| **Patient** | My Appointments: **Scheduled** (and e.g. “Follow-up appointment” or “Review lab results” as reason). |
| **Admin** | Upcoming – Future: **Scheduled** or **Follow-up** badge when reason indicates follow-up. |

### On the follow-up date (before check-in)

| View | Status / Where |
|------|----------------|
| **Doctor** | “Upcoming – Today” or “Appointments” for that date: **Scheduled**. |
| **Patient** | My Appointments / Dashboard: **Scheduled** (or **Checked in** after they check in). |

### On the follow-up date (after check-in)

When the patient checks in for the **follow-up** appointment:

- Appointment: **CHECKED_IN** → later **IN_PROGRESS** when consultation starts → **COMPLETED** when done.
- A **queue entry** is created for **that day** with status **WAITING** (then CALLED, IN_CONSULTATION, etc.).
- **reasonForVisit** on that queue entry comes from the appointment (“Follow-up appointment” or e.g. “Review lab results”), so the visit can be shown as a **follow-up visit** in the queue (e.g. “Follow-up” badge).

So for the **follow-up case**:

- **Doctor**: Sees it in **Waiting** queue on the follow-up date (with Follow-up badge when reason indicates follow-up), then **Current** (Called / In consultation), then **Completed**.
- **Patient**: Sees **Checked in** then **In progress** then **Completed** (and queue status Waiting → Called → In consultation → Completed).

---

## 4. Which queues have follow-up cases?

- **Today’s queue (day when doctor clicked Follow-up)**  
  The **current** case (e.g. “reports review” consultation) stays in **Current** (In consultation or Lab reports ready) or **In Lab**. The **new** follow-up appointment is **not** in today’s queue; it’s only a future appointment.

- **Queue on the follow-up date**  
  The **follow-up case** appears in the queue **on the day of the follow-up**:
  - First in **Waiting** (after check-in).
  - Then **Called** → **In consultation** (and possibly lab states if the doctor sends for lab again).
  - Then **Completed** (or Skipped/Referred as with any visit).

So: **“In which queue is the follow-up case?”**  
→ **On the follow-up date**, in that day’s **Waiting** queue (and then Current, then Completed).  
**Not** in today’s queue when the doctor scheduled it.

---

## 5. Example: “In consultation → follow-up for reports review”

1. Patient is **IN_CONSULTATION** (or LAB_REPORTS_READY / In Lab).  
2. Doctor clicks **Follow-up**, chooses date/time and reason e.g. “Review lab results”.  
3. **Current** case: still **IN_CONSULTATION** (or same status); no change.  
4. New appointment: **SCHEDULED** for the chosen date; appears in **Upcoming** for doctor and patient with **Follow-up** where applicable.  
5. On the **follow-up date**, patient checks in → new queue entry for that day with status **WAITING**, reason “Review lab results” (or “Follow-up appointment”).  
6. That follow-up visit then moves: **Waiting** → **Called** → **In consultation** → **Completed** on that day.

---

## 6. Implementation summary

- **Scheduling**: Allowed from Doctor Queue (IN_CONSULTATION, LAB_REPORTS_READY, and In Lab) and Doctor Dashboard (IN_PROGRESS). Hidden if patient already has a scheduled follow-up.
- **Backend**: `scheduleFollowUpAppointment` creates one new **SCHEDULED** appointment for the chosen date; no queue entry at creation.
- **Queues**: Follow-up **cases** (the visit on the follow-up date) appear in the **Waiting** (then Current, etc.) queue **on the follow-up date** only; identified by **reasonForVisit** (e.g. “Follow-up appointment”, “Review lab results”).
- **UI**: “Follow-up” badge used in Upcoming (Doctor/Admin) and in queue (Waiting/Current) when reason indicates follow-up; Follow-up button added in **In Lab** so the doctor can schedule “come back for results” while the patient is in lab.
