import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './context/authStore';
import { UserRole } from './types';

// Layouts
import MainLayout from './components/layout/MainLayout';
import AuthLayout from './components/layout/AuthLayout';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import VerifyPhonePage from './pages/auth/VerifyPhonePage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';

// Patient Pages
import PatientDashboard from './pages/patient/Dashboard';
import BookAppointment from './pages/patient/BookAppointment';
import MyAppointments from './pages/patient/MyAppointments';
import MyLabReports from './pages/patient/MyLabReports';
import QueueStatus from './pages/patient/QueueStatus';
import MyPayments from './pages/patient/MyPayments';
import MyTreatmentPlans from './pages/patient/MyTreatmentPlans';
import MyPrescriptions from './pages/patient/MyPrescriptions';
import MyAdmissions from './pages/patient/MyAdmissions';

// Doctor Pages
import DoctorDashboard from './pages/doctor/Dashboard';
import DoctorQueue from './pages/doctor/DoctorQueue';
import PatientList from './pages/doctor/PatientList';
import PatientProfile from './pages/doctor/PatientProfile';
import TreatmentPlans from './pages/doctor/TreatmentPlans';
import DoctorProfilePage from './pages/doctor/DoctorProfile';

// Admin Pages
import TreatmentPlansOverview from './pages/admin/TreatmentPlansOverview';
import AdminDashboard from './pages/admin/Dashboard';

import DepartmentManagement from './pages/admin/DepartmentManagement';
import DoctorManagement from './pages/admin/DoctorManagement';
import StaffManagement from './pages/admin/StaffManagement';
import PatientManagement from './pages/admin/PatientManagement';
import ChiefComplaintManagement from './pages/admin/ChiefComplaintManagement';
import LabTestManagement from './pages/admin/LabTestManagement';
import AnalyticsDashboard from './pages/admin/AnalyticsDashboard';
import FinancialReports from './pages/admin/FinancialReports';
import HospitalSettings from './pages/admin/HospitalSettings';
import TreatmentTemplateManagement from './pages/admin/TreatmentTemplateManagement';
import AdminSetupWizard from './pages/admin/AdminSetupWizard';
import PharmacyManagement from './pages/admin/PharmacyManagement';
import InvoiceManagement from './pages/admin/InvoiceManagement';
import RoleManagement from './pages/admin/RoleManagement';
import AdminPatientProfilePage from './pages/admin/AdminPatientProfilePage';
import AdminReportsPage from './pages/admin/AdminReportsPage';
import BulkUploadPage from './pages/admin/BulkUploadPage';
import AdminQRGeneratorPage from './pages/admin/AdminQRGeneratorPage';

// In-Patient Pages
import WardManagement from './pages/admin/WardManagement';
import AdmissionManagement from './pages/admin/AdmissionManagement';
import AdmissionDetail from './pages/admin/AdmissionDetail';

// Kiosk Pages
import KioskPage from './pages/kiosk/KioskPage';

// Lab Technician Pages
import LabDashboard from './pages/lab/Dashboard';
import PendingOrders from './pages/lab/PendingOrders';
import LabOrderQueue from './pages/lab/OrderQueue';
import LabResults from './pages/lab/Results';
import LabAnalytics from './pages/lab/Analytics';
import LabProfile from './pages/lab/Profile';

// Common Pages
import NotificationsPage from './pages/NotificationsPage';
import NotFoundPage from './pages/NotFoundPage';

// Walk-in Pages
import WalkInRegistration from './pages/walkin/WalkInRegistration';

// Public Pages
import CaseFileViewer from './pages/public/CaseFileViewer';

// LCD Display
import LcdQueueDisplay from './pages/lcd/LcdQueueDisplay';

// Protected Route Component
interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    // Redirect to phone verification (patient entry point)
    return <Navigate to="/verify-phone" replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

// Role-based redirect
function RoleBasedRedirect() {
  const { user } = useAuthStore();

  if (!user) return <Navigate to="/verify-phone" replace />;

  switch (user.role) {
    case UserRole.PATIENT:
      return <Navigate to="/patient" replace />;
    case UserRole.DOCTOR:
      return <Navigate to="/doctor" replace />;
    case UserRole.LAB_TECHNICIAN:
      return <Navigate to="/lab" replace />;
    case UserRole.ADMIN:
      return <Navigate to="/admin" replace />;
    default:
      return <Navigate to="/login" replace />;
  }
}

function App() {
  const { isAuthenticated } = useAuthStore();

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/walk-in" element={<WalkInRegistration />} />
      <Route path="/case-file/:token" element={<CaseFileViewer />} />
      <Route path="/lcd" element={<LcdQueueDisplay />} />
      <Route path="/lcd/:departmentId" element={<LcdQueueDisplay />} />
      <Route path="/kiosk" element={<KioskPage />} />

      {/* Auth Routes */}
      <Route element={<AuthLayout />}>
        <Route
          path="/login"
          element={isAuthenticated ? <RoleBasedRedirect /> : <LoginPage />}
        />
        <Route
          path="/verify-phone"
          element={isAuthenticated ? <RoleBasedRedirect /> : <VerifyPhonePage />}
        />
        <Route
          path="/register"
          element={isAuthenticated ? <RoleBasedRedirect /> : <RegisterPage />}
        />
        <Route
          path="/forgot-password"
          element={isAuthenticated ? <RoleBasedRedirect /> : <ForgotPasswordPage />}
        />
      </Route>

      {/* Protected Routes */}
      <Route
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        {/* Root redirect */}
        <Route path="/" element={<RoleBasedRedirect />} />

        {/* Patient Routes */}
        <Route
          path="/patient"
          element={
            <ProtectedRoute allowedRoles={[UserRole.PATIENT]}>
              <PatientDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/patient/book-appointment"
          element={
            <ProtectedRoute allowedRoles={[UserRole.PATIENT]}>
              <BookAppointment />
            </ProtectedRoute>
          }
        />
        <Route
          path="/patient/appointments"
          element={
            <ProtectedRoute allowedRoles={[UserRole.PATIENT]}>
              <MyAppointments />
            </ProtectedRoute>
          }
        />
        <Route
          path="/patient/lab-reports"
          element={
            <ProtectedRoute allowedRoles={[UserRole.PATIENT]}>
              <MyLabReports />
            </ProtectedRoute>
          }
        />
        <Route
          path="/patient/queue"
          element={
            <ProtectedRoute allowedRoles={[UserRole.PATIENT]}>
              <QueueStatus />
            </ProtectedRoute>
          }
        />
        <Route
          path="/patient/payments"
          element={
            <ProtectedRoute allowedRoles={[UserRole.PATIENT]}>
              <MyPayments />
            </ProtectedRoute>
          }
        />
        <Route
          path="/patient/treatment-plans"
          element={
            <ProtectedRoute allowedRoles={[UserRole.PATIENT]}>
              <MyTreatmentPlans />
            </ProtectedRoute>
          }
        />
        <Route
          path="/patient/prescriptions"
          element={
            <ProtectedRoute allowedRoles={[UserRole.PATIENT]}>
              <MyPrescriptions />
            </ProtectedRoute>
          }
        />
        <Route
          path="/patient/admissions"
          element={
            <ProtectedRoute allowedRoles={[UserRole.PATIENT]}>
              <MyAdmissions />
            </ProtectedRoute>
          }
        />

        {/* Doctor Routes */}
        <Route
          path="/doctor"
          element={
            <ProtectedRoute allowedRoles={[UserRole.DOCTOR]}>
              <DoctorDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctor/queue"
          element={
            <ProtectedRoute allowedRoles={[UserRole.DOCTOR]}>
              <DoctorQueue />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctor/patients"
          element={
            <ProtectedRoute allowedRoles={[UserRole.DOCTOR]}>
              <PatientList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctor/patients/:patientId"
          element={
            <ProtectedRoute allowedRoles={[UserRole.DOCTOR]}>
              <PatientProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctor/treatment-plans"
          element={
            <ProtectedRoute allowedRoles={[UserRole.DOCTOR]}>
              <TreatmentPlans />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctor/profile"
          element={
            <ProtectedRoute allowedRoles={[UserRole.DOCTOR]}>
              <DoctorProfilePage />
            </ProtectedRoute>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin/setup"
          element={
            <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
              <AdminSetupWizard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/departments"
          element={
            <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
              <DepartmentManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/doctors"
          element={
            <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
              <DoctorManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/staff"
          element={
            <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
              <StaffManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/patients/:patientId"
          element={
            <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
              <AdminPatientProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/patients"
          element={
            <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
              <PatientManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/walk-in"
          element={
            <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
              <WalkInRegistration />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/chief-complaints"
          element={
            <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
              <ChiefComplaintManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/lab-tests"
          element={
            <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
              <LabTestManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/analytics"
          element={
            <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
              <AnalyticsDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/reports"
          element={
            <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
              <FinancialReports />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/settings"
          element={
            <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
              <HospitalSettings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/treatment-templates"
          element={
            <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
              <TreatmentTemplateManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/pharmacy"
          element={
            <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
              <PharmacyManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/invoices"
          element={
            <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
              <InvoiceManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/treatment-plans-overview"
          element={<TreatmentPlansOverview />}
        />
        <Route
          path="/admin/roles"
          element={
            <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
              <RoleManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/patient-reports"
          element={
            <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
              <AdminReportsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/bulk-upload"
          element={
            <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
              <BulkUploadPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/qr-generator"
          element={
            <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
              <AdminQRGeneratorPage />
            </ProtectedRoute>
          }
        />

        {/* In-Patient Routes */}
        <Route
          path="/admin/wards"
          element={
            <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
              <WardManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/admissions"
          element={
            <ProtectedRoute allowedRoles={[UserRole.ADMIN, UserRole.DOCTOR]}>
              <AdmissionManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/admissions/:id"
          element={
            <ProtectedRoute allowedRoles={[UserRole.ADMIN, UserRole.DOCTOR]}>
              <AdmissionDetail />
            </ProtectedRoute>
          }
        />

        {/* Lab Technician Routes */}
        <Route
          path="/lab"
          element={
            <ProtectedRoute allowedRoles={[UserRole.LAB_TECHNICIAN]}>
              <LabDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/lab/pending"
          element={
            <ProtectedRoute allowedRoles={[UserRole.LAB_TECHNICIAN]}>
              <PendingOrders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/lab/queue"
          element={
            <ProtectedRoute allowedRoles={[UserRole.LAB_TECHNICIAN]}>
              <LabOrderQueue />
            </ProtectedRoute>
          }
        />
        <Route
          path="/lab/results"
          element={
            <ProtectedRoute allowedRoles={[UserRole.LAB_TECHNICIAN]}>
              <LabResults />
            </ProtectedRoute>
          }
        />
        <Route
          path="/lab/analytics"
          element={
            <ProtectedRoute allowedRoles={[UserRole.LAB_TECHNICIAN]}>
              <LabAnalytics />
            </ProtectedRoute>
          }
        />
        <Route
          path="/lab/profile"
          element={
            <ProtectedRoute allowedRoles={[UserRole.LAB_TECHNICIAN]}>
              <LabProfile />
            </ProtectedRoute>
          }
        />

        {/* Common Routes */}
        <Route path="/notifications" element={<NotificationsPage />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
