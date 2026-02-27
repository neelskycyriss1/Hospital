# Hospital Management System - Entity Relationship Diagram

## Overview

This document describes the database design for the Hospital Management System. The schema is designed to support:

- Patient registration and management
- Doctor profiles and availability
- Appointment scheduling with conflict detection
- Real-time queue management
- Lab orders and results
- Digital payments
- Notifications

## Entity Relationship Diagram

```mermaid
erDiagram
    users ||--o| patients : "has profile"
    users ||--o| doctors : "has profile"
    users ||--o| lab_technicians : "has profile"
    users ||--o| admins : "has profile"
    
    departments ||--o{ doctors : "employs"
    departments ||--o{ admins : "manages"
    
    doctors ||--o{ doctor_availability : "has schedule"
    doctors ||--o{ doctor_time_off : "has leaves"
    doctors ||--o{ time_slots : "has slots"
    doctors ||--o{ appointments : "attends"
    doctors ||--o{ hospital_queue : "serves"
    doctors ||--o{ lab_orders : "orders"
    
    patients ||--o{ appointments : "books"
    patients ||--o{ hospital_queue : "waits in"
    patients ||--o{ lab_orders : "undergoes"
    patients ||--o{ payments : "makes"
    
    appointments ||--o| hospital_queue : "generates"
    appointments ||--o{ payments : "requires"
    appointments }o--|| time_slots : "uses"
    
    lab_orders ||--o{ lab_order_items : "contains"
    lab_orders ||--o{ payments : "requires"
    lab_order_items }o--|| lab_test_types : "references"
    lab_order_items ||--o| lab_results : "produces"
    
    lab_technicians ||--o{ lab_results : "processes"
    
    users ||--o{ notifications : "receives"
    users ||--o{ refresh_tokens : "authenticates"
    users ||--o{ audit_logs : "generates"

    users {
        uuid id PK
        varchar email UK
        varchar password_hash
        varchar phone
        user_role role
        boolean is_active
        timestamp deleted_at
    }
    
    patients {
        uuid id PK
        uuid user_id FK
        varchar first_name
        varchar last_name
        date date_of_birth
        gender_type gender
        varchar medical_record_number UK
        text allergies
        text chronic_conditions
    }
    
    doctors {
        uuid id PK
        uuid user_id FK
        uuid department_id FK
        varchar first_name
        varchar last_name
        varchar specialization
        varchar license_number UK
        decimal consultation_fee
        boolean is_available
        int max_patients_per_day
    }
    
    departments {
        uuid id PK
        varchar name UK
        text description
        int floor_number
        boolean is_active
    }
    
    appointments {
        uuid id PK
        uuid patient_id FK
        uuid doctor_id FK
        uuid time_slot_id FK
        date appointment_date
        time start_time
        time end_time
        appointment_status status
        text reason_for_visit
    }
    
    hospital_queue {
        uuid id PK
        uuid appointment_id FK
        uuid patient_id FK
        uuid doctor_id FK
        uuid department_id FK
        int queue_number
        date queue_date
        queue_status status
        int priority
        timestamp check_in_time
    }
    
    lab_orders {
        uuid id PK
        varchar order_number UK
        uuid patient_id FK
        uuid doctor_id FK
        uuid appointment_id FK
        lab_order_status status
        text clinical_notes
        timestamp ordered_at
    }
    
    lab_results {
        uuid id PK
        uuid lab_order_item_id FK
        uuid lab_technician_id FK
        text result_value
        varchar result_unit
        boolean is_abnormal
        varchar file_url
    }
    
    payments {
        uuid id PK
        uuid patient_id FK
        uuid appointment_id FK
        uuid lab_order_id FK
        varchar transaction_id UK
        decimal amount
        payment_method method
        payment_status status
    }
    
    notifications {
        uuid id PK
        uuid user_id FK
        notification_type type
        varchar title
        text message
        notification_status status
        boolean is_read
    }
```

## Core Entities

### 1. Users and Profiles

| Entity | Purpose |
|--------|---------|
| `users` | Base authentication table for all user types |
| `patients` | Patient profiles with medical information |
| `doctors` | Doctor profiles with specialization and fees |
| `lab_technicians` | Lab staff profiles |
| `admins` | Administrative staff profiles |

### 2. Scheduling

| Entity | Purpose |
|--------|---------|
| `departments` | Hospital departments/specialties |
| `doctor_availability` | Weekly recurring schedule |
| `doctor_time_off` | Leaves and vacations |
| `time_slots` | Pre-generated bookable slots |
| `appointments` | Booked appointments |

### 3. Queue Management

| Entity | Purpose |
|--------|---------|
| `hospital_queue` | Real-time queue with priority support |

### 4. Lab Management

| Entity | Purpose |
|--------|---------|
| `lab_test_types` | Master list of available tests |
| `lab_orders` | Test orders from doctors |
| `lab_order_items` | Individual tests in an order |
| `lab_results` | Test results with values/files |

### 5. Payments & Notifications

| Entity | Purpose |
|--------|---------|
| `payments` | Digital payment records |
| `notifications` | SMS/Email/Push notifications |
| `audit_logs` | Change tracking |

## Indexes for Scalability (100k+ records)

### High-Traffic Query Patterns

1. **Queue Lookup by Doctor/Date**
   ```sql
   idx_queue_doctor_date_status ON hospital_queue(doctor_id, queue_date, status)
   ```

2. **Available Slots Search**
   ```sql
   idx_time_slots_doctor_date ON time_slots(doctor_id, slot_date, is_available)
   ```

3. **Patient Appointment History**
   ```sql
   idx_appointments_patient_date ON appointments(patient_id, appointment_date)
   ```

4. **Pending Lab Orders**
   ```sql
   idx_lab_orders_pending ON lab_orders(status, ordered_at) 
   WHERE status IN ('ORDERED', 'SAMPLE_COLLECTED', 'PROCESSING')
   ```

5. **Unread Notifications**
   ```sql
   idx_notifications_unread ON notifications(user_id, is_read) 
   WHERE is_read = FALSE
   ```

### Conflict Prevention

```sql
-- Prevents double-booking same doctor at same time
CREATE UNIQUE INDEX idx_appointments_no_conflict 
ON appointments(doctor_id, appointment_date, start_time) 
WHERE status NOT IN ('CANCELLED', 'NO_SHOW');
```

## Data Flow Diagrams

### Patient Registration Flow

```mermaid
flowchart LR
    A[Patient Registers] --> B[Create User Record]
    B --> C[Create Patient Profile]
    C --> D[Auto-generate MRN]
    D --> E[Send Verification OTP]
```

### Appointment Booking Flow

```mermaid
flowchart LR
    A[Select Doctor] --> B[Check Availability]
    B --> C[Select Time Slot]
    C --> D[Create Appointment]
    D --> E[Process Payment]
    E --> F[Add to Queue]
    F --> G[Send Confirmation]
```

### Lab Order Flow

```mermaid
flowchart LR
    A[Doctor Orders Test] --> B[Create Lab Order]
    B --> C[Notify Lab Tech]
    C --> D[Collect Sample]
    D --> E[Process Test]
    E --> F[Enter Results]
    F --> G[Notify Doctor]
    G --> H[Notify Patient]
```

## Soft Delete Strategy

The following tables support soft delete via `deleted_at` column:
- `users`
- `patients`
- `doctors`
- `lab_technicians`
- `admins`

Queries should filter by `WHERE deleted_at IS NULL` for active records.

## Auto-Generated Fields

| Field | Table | Format | Example |
|-------|-------|--------|---------|
| Medical Record Number | `patients` | `MRYYnnnnnn` | `MR26000001` |
| Lab Order Number | `lab_orders` | `LOYYYYMMDDnnnn` | `LO202601260001` |
| Queue Number | `hospital_queue` | Sequential per doctor/day | `1, 2, 3...` |

## Enum Types Reference

| Enum | Values |
|------|--------|
| `user_role` | PATIENT, DOCTOR, LAB_TECHNICIAN, ADMIN |
| `appointment_status` | SCHEDULED, CHECKED_IN, IN_PROGRESS, COMPLETED, CANCELLED, NO_SHOW |
| `queue_status` | WAITING, CALLED, IN_CONSULTATION, COMPLETED, SKIPPED |
| `lab_order_status` | ORDERED, SAMPLE_COLLECTED, PROCESSING, COMPLETED, CANCELLED |
| `payment_status` | PENDING, COMPLETED, FAILED, REFUNDED |
| `notification_type` | SMS, EMAIL, PUSH, IN_APP |
