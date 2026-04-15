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

// Admin pages
import AdmDashboard   from '../../pages/AdminPages/AdmDashboard';
import AdmDepartments from '../../pages/AdminPages/AdmDepartments';
import AdmDoctors     from '../../pages/AdminPages/AdmDoctors';
import AdmStaff       from '../../pages/AdminPages/AdmStaff';
import AdmPatients    from '../../pages/AdminPages/AdmPatients';
import AdmReports     from '../../pages/AdminPages/AdmReports';
import AdmSettings    from '../../pages/AdminPages/AdmSettings';
import AdmLabTests    from '../../pages/AdminPages/AdmLabTests';

// Lab Staff pages
import LabDashboard  from '../../pages/LabPages/LabDashboard';
import LabQueue      from '../../pages/LabPages/LabQueue';
import LabResults    from '../../pages/LabPages/LabResults';
import LabAnalytics  from '../../pages/LabPages/LabAnalytics';
import LabProfile    from '../../pages/LabPages/LabProfile';

// Pharmacy pages
import PharmacyDashboard  from '../../pages/PharmacyPages/PharmacyDashboard';
import PharmacyOrders     from '../../pages/PharmacyPages/PharmacyOrders';
import PharmacyInventory  from '../../pages/PharmacyPages/PharmacyInventory';
import PharmacyProfile    from '../../pages/PharmacyPages/PharmacyProfile';

// Reception Staff pages
import StaffDashboard    from '../../pages/StaffPages/StaffDashboard';
import StaffWalkIn       from '../../pages/StaffPages/StaffWalkIn';
import StaffQueue        from '../../pages/StaffPages/StaffQueue';
import StaffAppointments from '../../pages/StaffPages/StaffAppointments';

// LCD Display pages
import LcdQueueDisplay from '../../pages/LcdPages/LcdQueueDisplay';
import LcdAnalytics    from '../../pages/LcdPages/LcdAnalytics';

// Layout
import PatientSidebar from './Sidebar';
import DoctorSidebar  from './DoctorSidebar';
import TopBar         from './TopBar';
import BottomNav      from './BottomNav';

import { NAV_ITEMS }                                     from '../../utils/constants';
import {
  DOCTOR_NAV_ITEMS, ADMIN_NAV_ITEMS, LAB_NAV_ITEMS,
  PHARMACY_NAV_ITEMS, STAFF_NAV_ITEMS, LCD_NAV_ITEMS,
} from '../../utils/doctorConstants';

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
  'adm-dashboard':   AdmDashboard,
  'adm-departments': AdmDepartments,
  'adm-doctors':     AdmDoctors,
  'adm-staff':       AdmStaff,
  'adm-patients':    AdmPatients,
  'adm-labtests':    AdmLabTests,
  'adm-reports':     AdmReports,
  'adm-settings':    AdmSettings,
};

const LAB_PAGE_MAP = {
  'lab-dashboard': LabDashboard,
  'lab-queue':     LabQueue,
  'lab-results':   LabResults,
  'lab-analytics': LabAnalytics,
  'lab-profile':   LabProfile,
};

const PHARMACY_PAGE_MAP = {
  'ph-dashboard': PharmacyDashboard,
  'ph-orders':    PharmacyOrders,
  'ph-inventory': PharmacyInventory,
  'ph-profile':   PharmacyProfile,
};

const STAFF_PAGE_MAP = {
  'st-dashboard':    StaffDashboard,
  'st-walkin':       StaffWalkIn,
  'st-queue':        StaffQueue,
  'st-appointments': StaffAppointments,
};

const LCD_PAGE_MAP = {
  'lcd-queue':     LcdQueueDisplay,
  'lcd-analytics': LcdAnalytics,
};

export default function AppLayout() {
  const { user } = useAuth();
  const { isMobile, isTablet, bp } = useResponsive();
  const isDoctor   = user?.role === 'doctor';
  const isAdmin    = user?.role === 'admin';
  const isLab      = user?.role === 'lab';
  const isPharmacy = user?.role === 'pharmacy';
  const isStaff    = user?.role === 'staff';
  const isLcd      = user?.role === 'lcd';

  const defaultPage =
    isDoctor   ? 'doc-dashboard'   :
    isAdmin    ? 'adm-dashboard'   :
    isLab      ? 'lab-dashboard'   :
    isPharmacy ? 'ph-dashboard'    :
    isStaff    ? 'st-dashboard'    :
    isLcd      ? 'lcd-queue'       :
    'dashboard';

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

  const PAGE_MAP =
    isDoctor   ? DOCTOR_PAGE_MAP   :
    isAdmin    ? ADMIN_PAGE_MAP    :
    isLab      ? LAB_PAGE_MAP      :
    isPharmacy ? PHARMACY_PAGE_MAP :
    isStaff    ? STAFF_PAGE_MAP    :
    isLcd      ? LCD_PAGE_MAP      :
    PATIENT_PAGE_MAP;

  const defaultComponent =
    isDoctor   ? DocDashboard      :
    isAdmin    ? AdmDashboard      :
    isLab      ? LabDashboard      :
    isPharmacy ? PharmacyDashboard :
    isStaff    ? StaffDashboard    :
    isLcd      ? LcdQueueDisplay   :
    Dashboard;

  const ActivePage = PAGE_MAP[page] || defaultComponent;

  // LCD role: fullscreen, no sidebar/topbar
  if (isLcd) {
    return (
      <div style={{ height:'100vh', overflow:'auto', background:'#0F172A' }}>
        {/* Simple top tab switcher for LCD admin */}
        <div style={{ position:'fixed', top:0, right:0, zIndex:200, display:'flex', gap:4, padding:'8px 12px', background:'rgba(15,23,42,.8)', backdropFilter:'blur(8px)', borderBottomLeftRadius:12 }}>
          {LCD_NAV_ITEMS.map(item => (
            <button key={item.key} onClick={() => setPage(item.key)} style={{
              padding:'5px 12px', borderRadius:7, border:'none', cursor:'pointer',
              background: page===item.key ? '#6366F1' : 'rgba(255,255,255,.08)',
              color: page===item.key ? '#fff' : 'rgba(255,255,255,.45)',
              fontFamily:'inherit', fontWeight:700, fontSize:11, transition:'all .15s',
            }}>{item.label}</button>
          ))}
        </div>
        <ActivePage setPage={handleSetPage} />
        {toast && <Toast msg={toast.msg} type={toast.type} onClose={hideToast} />}
      </div>
    );
  }

  const SidebarComponent = (isDoctor || isAdmin || isLab || isPharmacy || isStaff) ? DoctorSidebar : PatientSidebar;

  const navItems =
    isDoctor   ? DOCTOR_NAV_ITEMS   :
    isAdmin    ? ADMIN_NAV_ITEMS    :
    isLab      ? LAB_NAV_ITEMS      :
    isPharmacy ? PHARMACY_NAV_ITEMS :
    isStaff    ? STAFF_NAV_ITEMS    :
    NAV_ITEMS;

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
