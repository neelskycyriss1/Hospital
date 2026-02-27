# Hospital Management System - Backend API

Spring Boot REST API for the Hospital Management System.

## Tech Stack

- Java 17
- Spring Boot 3.2.1
- Spring Security with JWT
- Spring Data JPA
- PostgreSQL
- Flyway (Database Migrations)
- Swagger/OpenAPI Documentation

## Prerequisites

- JDK 17+
- Maven 3.8+
- PostgreSQL 15+

## Setup

### 1. Database Setup

Create a PostgreSQL database:

```sql
CREATE DATABASE hospital_db;
CREATE USER hospital_user WITH ENCRYPTED PASSWORD 'hospital_password';
GRANT ALL PRIVILEGES ON DATABASE hospital_db TO hospital_user;
```

### 2. Environment Variables

Set the following environment variables or update `application.yml`:

```bash
export DB_USERNAME=hospital_user
export DB_PASSWORD=hospital_password
export JWT_SECRET=your-256-bit-secret-key-here-change-in-production-minimum-32-chars
```

### 3. Build and Run

```bash
# Build
mvn clean package -DskipTests

# Run
mvn spring-boot:run

# Or run the JAR
java -jar target/hospital-api-1.0.0-SNAPSHOT.jar
```

## API Documentation

Once running, access Swagger UI at:
- http://localhost:8080/api/swagger-ui.html

API docs (OpenAPI JSON):
- http://localhost:8080/api/api-docs

## API Endpoints

### Authentication
- `POST /api/auth/register` - Patient registration
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh token
- `POST /api/auth/logout` - Logout

### Patients
- `GET /api/patients/me` - Get current patient profile
- `PUT /api/patients/me` - Update profile
- `GET /api/patients/{id}` - Get patient by ID (Doctor/Admin)
- `GET /api/patients/search?query=` - Search patients

### Doctors
- `GET /api/doctors` - List all doctors
- `GET /api/doctors/{id}` - Get doctor details
- `GET /api/doctors/{id}/slots?date=` - Get available slots
- `GET /api/doctors/department/{id}` - Doctors by department
- `GET /api/doctors/available` - Available doctors

### Appointments
- `POST /api/appointments` - Book appointment
- `GET /api/appointments/my` - Patient's appointments
- `POST /api/appointments/{id}/check-in` - Check in
- `POST /api/appointments/{id}/cancel` - Cancel

### Queue
- `GET /api/queue/my-status` - Patient queue status
- `GET /api/queue/doctor/{id}` - Doctor's queue
- `POST /api/queue/doctor/call-next` - Call next patient
- `POST /api/queue/{id}/complete` - Complete consultation

### Lab Orders
- `POST /api/lab-orders` - Create lab order (Doctor)
- `GET /api/lab-orders/my` - Patient's lab orders
- `GET /api/lab-orders/pending` - Pending orders (Lab Tech)
- `POST /api/lab/orders/{id}/collect-sample` - Collect sample
- `POST /api/lab/results` - Submit result

### Payments
- `POST /api/payments` - Create payment
- `POST /api/payments/{id}/process` - Process payment
- `GET /api/payments/my` - Payment history

### Notifications
- `GET /api/notifications` - Get notifications
- `GET /api/notifications/unread` - Unread notifications
- `POST /api/notifications/{id}/read` - Mark as read

## Project Structure

```
src/main/java/com/hospital/api/
├── config/           # Configuration classes
├── controller/       # REST controllers
├── dto/              # Data Transfer Objects
├── entity/           # JPA entities
├── enums/            # Enumerations
├── exception/        # Exception handling
├── repository/       # JPA repositories
├── security/         # Security configuration
├── service/          # Business logic
└── util/             # Utility classes
```

## Security

- JWT-based authentication
- Role-based access control (PATIENT, DOCTOR, LAB_TECHNICIAN, ADMIN)
- Password encryption with BCrypt

## Testing

```bash
mvn test
```
