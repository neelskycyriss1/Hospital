# Hospital Management System - Frontend

React frontend for the Hospital Management System.

## Tech Stack

- React 18
- TypeScript
- Vite
- Tailwind CSS
- React Router v6
- Zustand (State Management)
- React Hook Form
- Axios
- Headless UI

## Prerequisites

- Node.js 18+
- npm or yarn

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure API URL

The app is configured to proxy API requests to `http://localhost:8080` (the backend server).

Update `vite.config.ts` if your backend runs on a different port.

### 3. Start Development Server

```bash
npm run dev
```

The app will be available at http://localhost:3000

## Build for Production

```bash
npm run build
```

Built files will be in the `dist` directory.

## Project Structure

```
src/
├── components/       # Reusable UI components
│   ├── common/       # Button, Card, Badge, etc.
│   └── layout/       # MainLayout, AuthLayout
├── context/          # State management (Zustand stores)
├── hooks/            # Custom React hooks
├── pages/            # Page components
│   ├── auth/         # Login, Register
│   ├── patient/      # Patient dashboard, appointments, etc.
│   ├── doctor/       # Doctor dashboard, queue management
│   ├── admin/        # Admin dashboard, queue overview
│   └── lab/          # Lab technician views
├── services/         # API service functions
├── types/            # TypeScript type definitions
└── utils/            # Utility functions
```

## User Roles & Features

### Patient
- Register via smartphone (no paper forms)
- Book appointments with doctors
- Make digital payments
- Check queue status in real-time
- View lab reports and receive notifications

### Doctor
- View and manage patient queue
- Pull next patient with one click
- View patient profiles and lab reports
- Order lab tests
- Complete consultations

### Lab Technician
- Receive digital test orders
- Collect samples
- Submit test results
- View pending orders

### Admin
- Real-time queue overview across departments
- Monitor hospital operations
- Manage departments

## API Integration

All API calls are handled through service modules in `src/services/`. The axios instance in `src/services/api.ts` handles:

- Adding JWT token to requests
- Automatic token refresh on 401
- Request/response interceptors

## Authentication

- JWT-based authentication
- Tokens stored in localStorage via Zustand persist middleware
- Automatic redirect based on user role
- Protected routes for authenticated users

## Styling

Uses Tailwind CSS with custom component classes defined in `src/index.css`:

- `.btn`, `.btn-primary`, `.btn-secondary`
- `.input`, `.input-error`
- `.card`
- `.badge`, `.badge-success`, `.badge-warning`, etc.
