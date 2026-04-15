import React, { useState, useEffect } from 'react';
import { Toast } from '../ui/SharedUI';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { useResponsive } from '../../utils/responsive';

// Patient pages
import Dashboard       from '../../pages/patient/Dashboard';
import BookAppointment from '../../pages/patient/BookAppointment';
import MyAppointments  from '../../pages/patient/MyAppointments';
import LabReports      from '../../pages/patient/LabReports';
import Prescriptions   from '../../pages/patient/Prescriptions';
import TreatmentPlans  from '../../pages/patient/TreatmentPlans';
import Payments        from '../../pages/patient/Payments';
import QueueStatus     from '../../pages/patient/QueueStatus';

// Doctor pages
import DocDashboard      from '../../pages/DoctorPages/DocDashboard';
import DocPatientQueue   from '../../pages/DoctorPages/DocPatientQueue';
import DocAppointments   from '../../pages/DoctorPages/DocAppointments';
import DocPatients       from '../../pages/DoctorPages/DocPatients';
import DocTreatmentPlans from '../../pages/DoctorPages/DocTreatmentPlans';
import DocProfile        from '../../pages/DoctorPages/DocProfile';
import AdminDashboard    from '../../pages/DoctorPages/AdminDashboard';

// Layout
import PatientSidebar from './Sidebar';
import DoctorSidebar  from './DoctorSidebar';
import TopBar         from './TopBar';
import BottomNav      from './BottomNav';

import { NAV_ITEMS }                        from '../../utils/constants';
import { DOCTOR_NAV_ITEMS, ADMIN_NAV_ITEMS } from '../../utils/doctorConstants';

const PATIENT_PAGE_MAP = {
  dashboard:     Dashboard,
  book:          BookAppointment,
  appointments:  MyAppointments,
  lab:           LabReports,
  prescriptions: Prescriptions,
  treatment:     TreatmentPlans,
  payments:      Payments,
  queue:         QueueStatus,
};

const DOCTOR_PAGE_MAP = {
  'doc-dashboard':    DocDashboard,
  'doc-queue':        DocPatientQueue,
  'doc-appointments': DocAppointments,
  'doc-patients':     DocPatients,
  'doc-treatment':    DocTreatmentPlans,
  'doc-profile':      DocProfile,
};

const ADMIN_PAGE_MAP = {
  'adm-dashboard':   AdminDashboard,
  'adm-doctors':     DocPatients,
  'adm-patients':    DocPatients,
  'adm-departments': AdminDashboard,
  'adm-reports':     AdminDashboard,
  'adm-settings':    DocProfile,
};

export default function AppLayout() {
  const { user } = useAuth();
  const { isMobile, isTablet, bp } = useResponsive();
  const isDoctor = user?.role === 'doctor';
  const isAdmin  = user?.role === 'admin';

  const defaultPage = isDoctor ? 'doc-dashboard' : isAdmin ? 'adm-dashboard' : 'dashboard';

  const [page,       setPage]       = useState(defaultPage);
  const [mobileOpen, setMobileOpen] = useState(false);
  // Tablet: sidebar starts icon-only (collapsed); laptop+: expanded
  const [collapsed,  setCollapsed]  = useState(isTablet);
  const { toast, hideToast } = useToast();

  // Auto-collapse on tablet, expand on desktop
  useEffect(() => {
    if (isTablet) setCollapsed(true);
    if (!isMobile && !isTablet) setCollapsed(false);
  }, [isTablet, isMobile]);

  // Close mobile drawer on navigate
  const handleSetPage = (p) => {
    setPage(p);
    if (isMobile) setMobileOpen(false);
  };

  const PAGE_MAP = isDoctor ? DOCTOR_PAGE_MAP : isAdmin ? ADMIN_PAGE_MAP : PATIENT_PAGE_MAP;
  const ActivePage = PAGE_MAP[page] || (isDoctor ? DocDashboard : isAdmin ? AdminDashboard : Dashboard);
  const SidebarComponent = (isDoctor || isAdmin) ? DoctorSidebar : PatientSidebar;
  const navItems = isDoctor ? DOCTOR_NAV_ITEMS : isAdmin ? ADMIN_NAV_ITEMS : NAV_ITEMS;

  // On mobile: no sidebar at all, use bottom nav + slide-in drawer
  const showSidebar = !isMobile;

  return (
    <div style={{
      display: 'flex', height: '100vh',
      background: '#F1F5FE',
      fontFamily: "'Plus Jakarta Sans', 'Nunito', sans-serif",
      overflow: 'hidden', position: 'relative',
    }}>
      {/* Mobile overlay backdrop */}
      {isMobile && mobileOpen && (
        <div onClick={() => setMobileOpen(false)} style={{
          position: 'fixed', inset: 0,
          background: 'rgba(15,23,42,.6)', zIndex: 199,
          backdropFilter: 'blur(3px)',
        }} />
      )}

      {/* Mobile slide-in drawer */}
      {isMobile && (
        <div style={{
          position: 'fixed', left: mobileOpen ? 0 : -280,
          top: 0, height: '100vh', zIndex: 200,
          transition: 'left .28s cubic-bezier(.4,0,.2,1)',
        }}>
          <SidebarComponent
            page={page} setPage={handleSetPage}
            collapsed={false} setCollapsed={() => {}}
            navItems={navItems}
          />
        </div>
      )}

      {/* Desktop / Tablet sidebar */}
      {showSidebar && (
        <div style={{ position: 'relative', zIndex: 10, flexShrink: 0 }}>
          <SidebarComponent
            page={page} setPage={handleSetPage}
            collapsed={collapsed} setCollapsed={setCollapsed}
            navItems={navItems}
          />
        </div>
      )}

      {/* Main content area */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        overflow: 'hidden', minWidth: 0,
      }}>
        <TopBar
          page={page} setPage={handleSetPage}
          onMenuToggle={() => isMobile ? setMobileOpen(p => !p) : setCollapsed(p => !p)}
          isMobile={isMobile} isTablet={isTablet}
        />

        <main key={page} style={{
          flex: 1, overflowY: 'auto', overflowX: 'hidden',
          // Bottom padding for mobile bottom nav
          paddingBottom: isMobile ? 72 : 0,
          animation: 'pageSlide .2s ease',
        }}>
          <ActivePage setPage={handleSetPage} />
        </main>
      </div>

      {/* Mobile bottom nav */}
      {isMobile && (
        <BottomNav
          page={page} setPage={handleSetPage}
          navItems={navItems}
          onMenuOpen={() => setMobileOpen(true)}
        />
      )}

      {toast && <Toast msg={toast.msg} type={toast.type} onClose={hideToast} />}
    </div>
  );
}
