# Hospital Management System

A full-stack hospital management application designed for managing doctors, patients, appointments, queues, lab orders, and digital payments. Built to scale up to 100,000+ records.

## Architecture

```
Hospital/
├── docs/                    # Documentation
│   ├── database-schema.sql  # PostgreSQL DDL
│   └── erd.md               # Entity Relationship Diagram
├── backend/                 # Spring Boot REST API
└── frontend/                # React SPA
```

## Tech Stack

### Backend
- Java 17
- Spring Boot 3.2
- Spring Security + JWT
- Spring Data JPA
- PostgreSQL 15+
- Flyway Migrations

### Frontend
- React 18 + TypeScript
- Vite
- Tailwind CSS
- React Router v6
- Zustand

### Database
- PostgreSQL 15+
- Optimized indexes for 100k+ records
- UUID primary keys
- Soft delete support

## Features

### Patient Journey
- Mobile-friendly registration (no paper forms)
- Digital payment for consultations
- Real-time queue status
- Lab report notifications

### Doctor Journey
- One-click "next patient" queue management
- View patient profiles with lab reports
- Order lab tests
- Auto-notification when lab results ready

### Lab Technician Journey
- Digital test order inbox
- Sample collection tracking
- Result submission

### Admin Journey
- Real-time queue monitoring across departments
- Department-wise patient flow visibility

## Quick Start

### 1. Database Setup

```bash
# Create PostgreSQL database
psql -U postgres
CREATE DATABASE hospital_db;
CREATE USER hospital_user WITH ENCRYPTED PASSWORD 'hospital_password';
GRANT ALL PRIVILEGES ON DATABASE hospital_db TO hospital_user;
\q
```

### 2. Backend Setup

```bash
cd backend

# Set environment variables (or update application.yml)
export DB_USERNAME=hospital_user
export DB_PASSWORD=hospital_password
export JWT_SECRET=your-256-bit-secret-key-here-change-in-production

# Build and run
mvn spring-boot:run
```

Backend runs at: http://localhost:8080/api

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend runs at: http://localhost:3000

## API Documentation

Swagger UI: http://localhost:8080/api/swagger-ui.html

## Database Schema

See [docs/erd.md](docs/erd.md) for the complete ERD with:
- 15+ tables
- Proper indexes for scalability
- Relationship diagrams
- Data flow diagrams

## User Roles

| Role | Access |
|------|--------|
| PATIENT | Book appointments, view queue, pay, view lab reports |
| DOCTOR | Manage queue, view patients, order labs |
| LAB_TECHNICIAN | Process lab orders, submit results |
| ADMIN | Monitor queues, view all departments |

## Deployment

### Backend
```bash
cd backend
mvn clean package -DskipTests
java -jar target/hospital-api-1.0.0-SNAPSHOT.jar
```

### Frontend
```bash
cd frontend
npm run build
# Deploy dist/ folder to your web server
```

## Environment Variables

### Backend
- `DB_USERNAME` - Database username
- `DB_PASSWORD` - Database password
- `DATABASE_URL` - Full JDBC URL (production)
- `JWT_SECRET` - JWT signing key (min 32 chars)

### Frontend
- Configure API proxy in `vite.config.ts`
