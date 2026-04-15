import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect, useRef, type ComponentType, type CSSProperties } from 'react';
import {
  Bars3Icon,
  HomeIcon,
  CalendarIcon,
  ClipboardDocumentListIcon,
  QueueListIcon,
  BellIcon,
  BeakerIcon,
  UsersIcon,
  CurrencyRupeeIcon,
  DocumentTextIcon,
  Cog6ToothIcon,
  PresentationChartLineIcon,
  BuildingOfficeIcon,
  UserGroupIcon,
  UserPlusIcon,
  EyeIcon,
  EyeSlashIcon,
  ChevronDoubleLeftIcon,
  XMarkIcon,
  ShieldCheckIcon,
  MagnifyingGlassIcon,
  ArrowUpTrayIcon,
  QrCodeIcon,
  ArrowRightOnRectangleIcon,
  ChevronRightIcon,
} from '@heroicons/react/24/outline';
import { useAuthStore, useUser, useUserRole, isPatient, isDoctor, isLabTechnician, isAdmin } from '../../context/authStore';
import { useFeatureConfigStore } from '../../context/featureConfigStore';
import { useUiStore } from '../../context/uiStore';
import { RegisterWalkInTabProvider, useRegisterWalkInTab } from '../../context/RegisterWalkInTabContext';
import { UserRole } from '../../types';
import { useResponsive } from '../../hooks/useResponsive';
import { C } from '../../utils/uiConstants';

interface NavItem {
  name: string;
  href: string;
  icon: ComponentType<{ className?: string; style?: CSSProperties }>;
  feature?: 'lab' | 'pharmacy' | 'lcd';
}

const getNavigationItems = (
  role?: UserRole,
  activeModules?: { lab: boolean; pharmacy: boolean; lcd: boolean }
): NavItem[] => {
  if (isPatient(role)) {
    return [
      { name: 'Dashboard', href: '/patient', icon: HomeIcon },
      { name: 'Book Appointment', href: '/patient/book-appointment', icon: CalendarIcon },
      { name: 'My Appointments', href: '/patient/appointments', icon: ClipboardDocumentListIcon },
      { name: 'Lab Reports', href: '/patient/lab-reports', icon: BeakerIcon },
      { name: 'Prescriptions', href: '/patient/prescriptions', icon: DocumentTextIcon },
      { name: 'Treatment Plans', href: '/patient/treatment-plans', icon: ClipboardDocumentListIcon },
      { name: 'Payments', href: '/patient/payments', icon: CurrencyRupeeIcon },
      { name: 'Hospital Stays', href: '/patient/admissions', icon: BuildingOfficeIcon },
      { name: 'Queue Status', href: '/patient/queue', icon: QueueListIcon },
    ];
  }
  if (isDoctor(role)) {
    return [
      { name: 'Dashboard', href: '/doctor', icon: HomeIcon },
      { name: 'My Patients', href: '/doctor/patients', icon: UsersIcon },
      { name: 'Patient Queue', href: '/doctor/queue', icon: QueueListIcon },
      { name: 'Treatment Plans', href: '/doctor/treatment-plans', icon: ClipboardDocumentListIcon },
      { name: 'In-Patients', href: '/admin/admissions', icon: BuildingOfficeIcon },
      { name: 'Register Walk-In', href: '/walk-in', icon: UserPlusIcon },
      { name: 'My Profile', href: '/doctor/profile', icon: UserGroupIcon },
    ];
  }
  if (isLabTechnician(role)) {
    return [
      { name: 'Dashboard', href: '/lab', icon: HomeIcon },
      { name: 'Order Queue', href: '/lab/queue', icon: QueueListIcon },
      { name: 'Pending Orders', href: '/lab/pending', icon: ClipboardDocumentListIcon },
      { name: 'Results', href: '/lab/results', icon: BeakerIcon },
      { name: 'Analytics', href: '/lab/analytics', icon: PresentationChartLineIcon },
      { name: 'My Profile', href: '/lab/profile', icon: UserGroupIcon },
    ];
  }
  if (isAdmin(role)) {
    const items: NavItem[] = [
      { name: 'Dashboard', href: '/admin', icon: HomeIcon },
      { name: 'Analytics', href: '/admin/analytics', icon: PresentationChartLineIcon },
      { name: 'Financial Reports', href: '/admin/reports', icon: CurrencyRupeeIcon },
      { name: 'Departments', href: '/admin/departments', icon: BuildingOfficeIcon },
      { name: 'Doctors', href: '/admin/doctors', icon: UserGroupIcon },
      { name: 'Staff', href: '/admin/staff', icon: UsersIcon },
      { name: 'Patients', href: '/admin/patients', icon: UsersIcon },
      { name: 'Register Walk-In', href: '/admin/walk-in', icon: UserPlusIcon },
      { name: 'Treatment Templates', href: '/admin/treatment-templates', icon: ClipboardDocumentListIcon },
      { name: 'Treatment Plans Overview', href: '/admin/treatment-plans-overview', icon: ClipboardDocumentListIcon },
      { name: 'Pharmacy', href: '/admin/pharmacy', icon: BeakerIcon, feature: 'pharmacy' },
      { name: 'Invoices', href: '/admin/invoices', icon: DocumentTextIcon },
      { name: 'Lab Tests', href: '/admin/lab-tests', icon: BeakerIcon, feature: 'lab' },
      { name: 'Chief Complaints', href: '/admin/chief-complaints', icon: DocumentTextIcon },
      { name: 'In-Patient', href: '/admin/admissions', icon: BuildingOfficeIcon },
      { name: 'Ward Management', href: '/admin/wards', icon: BuildingOfficeIcon },
      { name: 'Patient Reports', href: '/admin/patient-reports', icon: MagnifyingGlassIcon },
      { name: 'Bulk Upload', href: '/admin/bulk-upload', icon: ArrowUpTrayIcon },
      { name: 'QR Code / Kiosk', href: '/admin/qr-generator', icon: QrCodeIcon },
      { name: 'Roles', href: '/admin/roles', icon: ShieldCheckIcon },
      { name: 'Settings', href: '/admin/settings', icon: Cog6ToothIcon },
    ];
    if (activeModules) {
      return items.filter((item) => {
        if (item.feature === 'lab' && !activeModules.lab) return false;
        if (item.feature === 'pharmacy' && !activeModules.pharmacy) return false;
        if (item.feature === 'lcd' && !activeModules.lcd) return false;
        return true;
      });
    }
    return items;
  }
  return [];
};

const deriveTabName = (path: string): string => {
  const segments = path.split('/').filter(Boolean);
  const last = segments[segments.length - 1] ?? 'Home';
  return last
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
};

export default function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuthStore();
  const user = useUser();
  const role = useUserRole();
  const { activeModules, loaded, loadFeatures, hospitalName } = useFeatureConfigStore();
  const { highContrast, toggleHighContrast, sidebarCollapsed, toggleSidebar, getRecentTabs, addRecentTab, removeRecentTab } = useUiStore();
  const userId = user?.id;
  const recentTabs = getRecentTabs(userId);

  useEffect(() => {
    if (user && !loaded) loadFeatures();
  }, [user, loaded, loadFeatures]);

  useEffect(() => {
    addRecentTab(location.pathname, userId);
  }, [location.pathname, addRecentTab, userId]);

  const navigation = getNavigationItems(role, activeModules);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleRemoveRecentTab = (tab: string) => removeRecentTab(tab, userId);

  return (
    <RegisterWalkInTabProvider>
      <div style={{ display: 'flex', height: '100vh', background: '#F1F5FE', fontFamily: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif", overflow: 'hidden', position: 'relative' }}
        className={highContrast ? 'high-contrast' : ''}
      >
        <MainLayoutContent
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          navigation={navigation}
          location={location}
          highContrast={highContrast}
          recentTabs={recentTabs}
          removeRecentTab={handleRemoveRecentTab}
          deriveTabName={deriveTabName}
          handleLogout={handleLogout}
          toggleSidebar={toggleSidebar}
          sidebarCollapsed={sidebarCollapsed}
          toggleHighContrast={toggleHighContrast}
          user={user}
          hospitalName={hospitalName}
          role={role}
        />
      </div>
    </RegisterWalkInTabProvider>
  );
}

function MainLayoutContent(props: {
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
  navigation: NavItem[];
  location: ReturnType<typeof useLocation>;
  highContrast: boolean;
  recentTabs: string[];
  removeRecentTab: (tab: string) => void;
  deriveTabName: (path: string) => string;
  handleLogout: () => void;
  toggleSidebar: () => void;
  sidebarCollapsed: boolean;
  toggleHighContrast: () => void;
  user: ReturnType<typeof useUser>;
  hospitalName: string;
  role: ReturnType<typeof useUserRole>;
}) {
  const navigate = useNavigate();
  const registerWalkIn = useRegisterWalkInTab();
  const { isMobile, isTablet } = useResponsive();
  const {
    sidebarOpen,
    setSidebarOpen,
    navigation,
    location,
    highContrast,
    recentTabs,
    removeRecentTab,
    deriveTabName,
    handleLogout,
    toggleSidebar,
    sidebarCollapsed,
    toggleHighContrast,
    user,
    hospitalName,
    role,
  } = props;

  const collapsed = isMobile ? false : (isTablet ? true : sidebarCollapsed);
  const sidebarW = collapsed ? 68 : 256;
  const showSidebar = !isMobile;

  const handleNavClick = (item: NavItem, e: React.MouseEvent) => {
    if (item.href === '/walk-in' && registerWalkIn) {
      e.preventDefault();
      registerWalkIn.openRegisterWalkInAsTab();
      return;
    }
    if (isMobile) setSidebarOpen(false);
  };

  const fullName = user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'User' : 'User';
  const initials = fullName.split(' ').filter(Boolean).map(w => w[0]).join('').toUpperCase().slice(0, 2) || 'U';
  const displayName = isDoctor(role) ? `Dr. ${fullName}` : fullName;
  const roleLabel = isDoctor(role) ? 'Doctor' : isAdmin(role) ? 'Administrator' : isLabTechnician(role) ? 'Lab Technician' : 'Patient';
  const currentNav = navigation.find(n => location.pathname === n.href || location.pathname.startsWith(n.href + '/'));

  return (
    <>
      {/* Mobile backdrop */}
      {isMobile && sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: 'fixed', inset: 0,
            background: 'rgba(15,23,42,.6)', zIndex: 199,
            backdropFilter: 'blur(3px)',
          }}
        />
      )}

      {/* Mobile slide-in drawer */}
      {isMobile && (
        <div style={{
          position: 'fixed', left: sidebarOpen ? 0 : -280,
          top: 0, height: '100vh', zIndex: 200,
          transition: 'left .28s cubic-bezier(.4,0,.2,1)',
        }}>
          <SidebarContent
            navigation={navigation}
            location={location}
            collapsed={false}
            sidebarW={256}
            hospitalName={hospitalName}
            role={role}
            fullName={fullName}
            handleNavClick={handleNavClick}
            handleLogout={handleLogout}
            toggleSidebar={() => setSidebarOpen(false)}
          />
        </div>
      )}

      {/* Desktop/Tablet sidebar */}
      {showSidebar && (
        <SidebarContent
          navigation={navigation}
          location={location}
          collapsed={collapsed}
          sidebarW={sidebarW}
          hospitalName={hospitalName}
          role={role}
          fullName={fullName}
          handleNavClick={handleNavClick}
          handleLogout={handleLogout}
          toggleSidebar={toggleSidebar}
        />
      )}

      {/* Main content area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
        {/* TopBar */}
        <TopBar
          currentNav={currentNav}
          navigation={navigation}
          location={location}
          role={role}
          displayName={displayName}
          initials={initials}
          roleLabel={roleLabel}
          isMobile={isMobile}
          isTablet={isTablet}
          highContrast={highContrast}
          toggleHighContrast={toggleHighContrast}
          handleLogout={handleLogout}
          onMenuToggle={() => { if (isMobile) { setSidebarOpen(!sidebarOpen); } else { toggleSidebar(); } }}
        />

        {/* Recent tabs bar */}
        {recentTabs.length > 0 && !isMobile && (
          <div style={{
            borderBottom: `1px solid ${C.border}`, background: '#fff',
            padding: '0 24px', display: 'flex', alignItems: 'center', gap: 8,
            overflowX: 'auto', minHeight: 40,
          }}>
            {recentTabs.map((tab) => (
              <span
                key={tab}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4,
                  flexShrink: 0, borderRadius: 20,
                  padding: '4px 12px', fontSize: 11, fontWeight: 600,
                  cursor: 'pointer', transition: 'all .15s',
                  background: location.pathname === tab ? C.primaryLight : '#F1F5F9',
                  color: location.pathname === tab ? C.primary : C.textMuted,
                }}
              >
                <button
                  type="button"
                  onClick={() => navigate(tab)}
                  style={{ all: 'unset', cursor: 'pointer', whiteSpace: 'nowrap' }}
                >
                  {deriveTabName(tab)}
                </button>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); removeRecentTab(tab); }}
                  style={{
                    all: 'unset', cursor: 'pointer', marginLeft: 2,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    width: 14, height: 14, borderRadius: '50%',
                  }}
                >
                  <XMarkIcon style={{ width: 10, height: 10 }} />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Page content */}
        <main style={{
          flex: 1, overflowY: 'auto', overflowX: 'hidden',
          paddingBottom: isMobile ? 72 : 0,
        }}>
          <div style={{ padding: isMobile ? '16px 12px' : isTablet ? '20px 16px' : '24px clamp(20px, 3vw, 32px)' }}>
            <Outlet />
          </div>
        </main>
      </div>

      {/* Mobile bottom nav */}
      {isMobile && (
        <BottomNav
          navigation={navigation}
          location={location}
          handleNavClick={handleNavClick}
          onMenuOpen={() => setSidebarOpen(true)}
        />
      )}
    </>
  );
}

/* ── Sidebar ───────────────────────────────────────────────── */
function SidebarContent({
  navigation, location, collapsed, sidebarW, hospitalName, role, fullName,
  handleNavClick, handleLogout, toggleSidebar,
}: {
  navigation: NavItem[];
  location: ReturnType<typeof useLocation>;
  collapsed: boolean;
  sidebarW: number;
  hospitalName: string;
  role: ReturnType<typeof useUserRole>;
  fullName: string;
  handleNavClick: (item: NavItem, e: React.MouseEvent) => void;
  handleLogout: () => void;
  toggleSidebar: () => void;
}) {
  const navRef = useRef<HTMLDivElement>(null);

  return (
    <aside style={{
      width: sidebarW, minWidth: sidebarW, maxWidth: sidebarW,
      background: 'linear-gradient(180deg, #1E293B 0%, #0F172A 55%, #1E293B 100%)',
      height: '100vh',
      display: 'flex', flexDirection: 'column',
      transition: 'width .25s cubic-bezier(.4,0,.2,1), min-width .25s, max-width .25s',
      flexShrink: 0, position: 'sticky', top: 0, zIndex: 100,
      boxShadow: '4px 0 24px rgba(0,0,0,.2)',
      overflow: 'hidden',
    }}>
      {/* Logo / collapse toggle */}
      <div
        onClick={toggleSidebar}
        style={{
          padding: collapsed ? '18px 14px' : '18px 16px',
          borderBottom: '1px solid rgba(255,255,255,.07)',
          display: 'flex', alignItems: 'center', gap: 11,
          cursor: 'pointer', userSelect: 'none', minHeight: 68,
        }}
      >
        <div style={{
          width: 38, height: 38, borderRadius: 11, flexShrink: 0,
          background: 'linear-gradient(135deg, #6366F1, #06B6D4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 3px 12px rgba(99,102,241,.45)',
          color: '#fff', fontWeight: 900, fontSize: 14,
        }}>
          {hospitalName.charAt(0) || 'H'}
        </div>
        {!collapsed && (
          <>
            <div style={{ overflow: 'hidden', flex: 1 }}>
              <p style={{ margin: 0, color: '#fff', fontWeight: 800, fontSize: 14, lineHeight: 1, whiteSpace: 'nowrap' }}>
                {hospitalName || 'Hospital'}
              </p>
              <p style={{ margin: '3px 0 0', color: 'rgba(255,255,255,.28)', fontSize: 9, letterSpacing: 1.5, whiteSpace: 'nowrap', textTransform: 'uppercase' }}>
                {isDoctor(role) ? 'Doctor Portal' : isAdmin(role) ? 'Admin Portal' : isLabTechnician(role) ? 'Lab Portal' : 'Patient Portal'}
              </p>
            </div>
            <div style={{
              width: 20, height: 20, borderRadius: 6, flexShrink: 0,
              background: 'rgba(255,255,255,.06)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <ChevronDoubleLeftIcon style={{ width: 11, height: 11, color: 'rgba(255,255,255,.3)' }} />
            </div>
          </>
        )}
      </div>

      {/* User info chip */}
      {!collapsed && (
        <div style={{
          margin: '10px 10px 6px',
          padding: '9px 13px', borderRadius: 11,
          background: 'rgba(99,102,241,.18)',
          border: '1px solid rgba(99,102,241,.3)',
        }}>
          <p style={{ margin: 0, color: '#fff', fontWeight: 700, fontSize: 12, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {fullName}
          </p>
          <p style={{ margin: '2px 0 0', color: '#A5B4FC', fontSize: 10, fontWeight: 600 }}>
            {isDoctor(role) ? 'Doctor' : isAdmin(role) ? 'Admin' : isLabTechnician(role) ? 'Lab Tech' : 'Patient'}
          </p>
        </div>
      )}

      {!collapsed && (
        <p style={{
          margin: '8px 16px 4px',
          fontSize: 9, fontWeight: 700, color: 'rgba(255,255,255,.18)',
          textTransform: 'uppercase', letterSpacing: 1.5,
        }}>Navigation</p>
      )}

      {/* Nav items */}
      <nav ref={navRef} style={{ flex: 1, padding: '4px 8px', overflowY: 'auto', overflowX: 'hidden' }}>
        {navigation.map(item => {
          const active = location.pathname === item.href || location.pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.name}
              to={item.href}
              onClick={(e) => handleNavClick(item, e)}
              title={collapsed ? item.name : undefined}
              style={{
                width: '100%', display: 'flex', alignItems: 'center',
                gap: 11, padding: collapsed ? '10px 15px' : '10px 12px',
                borderRadius: 10,
                background: active ? 'linear-gradient(90deg, #6366F1, #818CF8)' : 'transparent',
                color: active ? '#fff' : 'rgba(255,255,255,.42)',
                textDecoration: 'none', textAlign: 'left',
                marginBottom: 2, transition: 'all .15s',
                fontWeight: active ? 700 : 500,
                fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden',
                boxShadow: active ? '0 4px 16px rgba(99,102,241,.35)' : 'none',
                position: 'relative', boxSizing: 'border-box',
                justifyContent: collapsed ? 'center' : undefined,
              }}
              onMouseEnter={e => { if (!active) { e.currentTarget.style.background = 'rgba(99,102,241,.15)'; e.currentTarget.style.color = 'rgba(255,255,255,.8)'; } }}
              onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,.42)'; } }}
            >
              {active && <span style={{ position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)', width: 3, height: 18, borderRadius: '0 3px 3px 0', background: '#06B6D4' }} />}
              <item.icon style={{ width: 17, height: 17, flexShrink: 0, color: active ? '#fff' : 'rgba(255,255,255,.35)' }} />
              {!collapsed && <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</span>}
              {!collapsed && active && <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#06B6D4', flexShrink: 0, boxShadow: '0 0 8px rgba(6,182,212,.7)' }} />}
            </Link>
          );
        })}
      </nav>

      {/* Sign out */}
      <div style={{ padding: '6px 8px 10px', borderTop: '1px solid rgba(255,255,255,.06)' }}>
        <button
          onClick={handleLogout}
          title={collapsed ? 'Sign Out' : undefined}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: 11,
            padding: collapsed ? '10px 15px' : '10px 12px',
            borderRadius: 10, background: 'transparent',
            color: 'rgba(255,255,255,.28)', border: 'none', cursor: 'pointer',
            fontSize: 13, fontFamily: 'inherit', fontWeight: 500,
            transition: 'all .15s', whiteSpace: 'nowrap', overflow: 'hidden',
            justifyContent: collapsed ? 'center' : undefined,
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,.15)'; e.currentTarget.style.color = '#F87171'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,.28)'; }}
        >
          <ArrowRightOnRectangleIcon style={{ width: 16, height: 16 }} />
          {!collapsed && 'Sign Out'}
        </button>
      </div>
    </aside>
  );
}

/* ── TopBar ────────────────────────────────────────────────── */
function TopBar({
  currentNav, navigation, location, role, displayName, initials, roleLabel,
  isMobile, isTablet, highContrast, toggleHighContrast, handleLogout, onMenuToggle,
}: {
  currentNav?: NavItem;
  navigation: NavItem[];
  location: ReturnType<typeof useLocation>;
  role: ReturnType<typeof useUserRole>;
  displayName: string;
  initials: string;
  roleLabel: string;
  isMobile: boolean;
  isTablet: boolean;
  highContrast: boolean;
  toggleHighContrast: () => void;
  handleLogout: () => void;
  onMenuToggle: () => void;
}) {
  const navigate = useNavigate();
  const isCompact = isMobile || isTablet;
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setShowProfileMenu(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const defaultHref = navigation[0]?.href || '/';

  return (
    <header style={{
      background: '#fff',
      borderBottom: `1px solid ${C.border}`,
      padding: isMobile ? '0 12px' : isTablet ? '0 16px' : '0 24px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      position: 'sticky', top: 0, zIndex: 50,
      boxShadow: '0 1px 8px rgba(99,102,241,.07)',
      minHeight: isMobile ? 56 : 64,
      gap: 8, flexShrink: 0,
    }}>
      {/* Left: hamburger + breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 8 : 12, minWidth: 0 }}>
        <button onClick={onMenuToggle} style={{
          width: isMobile ? 36 : 38, height: isMobile ? 36 : 38,
          borderRadius: 10, background: C.primaryLight, border: 'none',
          cursor: 'pointer', display: 'flex', alignItems: 'center',
          justifyContent: 'center', flexShrink: 0, transition: 'all .15s',
        }}>
          <Bars3Icon style={{ width: 17, height: 17, color: C.primary }} />
        </button>

        {!isMobile && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
            <span
              onClick={() => navigate(defaultHref)}
              style={{
                fontSize: 13, cursor: 'pointer', fontWeight: 600,
                color: !currentNav || location.pathname === defaultHref ? C.primary : C.textMuted,
                whiteSpace: 'nowrap', transition: 'color .15s',
              }}
            >Dashboard</span>
            {currentNav && location.pathname !== defaultHref && (
              <>
                <ChevronRightIcon style={{ width: 13, height: 13, color: C.textMuted }} />
                <span style={{
                  fontSize: 13, color: C.primary, fontWeight: 700,
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  {currentNav.name}
                </span>
              </>
            )}
          </div>
        )}

        {isMobile && (
          <span style={{ fontSize: 14, fontWeight: 800, color: C.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {currentNav?.name || 'Dashboard'}
          </span>
        )}
      </div>

      {/* Right: role badge + icons + avatar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: isCompact ? 6 : 10, flexShrink: 0 }}>
        {!isCompact && (isDoctor(role) || isAdmin(role)) && (
          <div style={{
            padding: '4px 12px', borderRadius: 20, fontSize: 11, fontWeight: 700,
            background: isDoctor(role) ? C.primaryLight : C.purpleLight,
            color: isDoctor(role) ? C.primary : C.purple,
            border: `1px solid ${isDoctor(role) ? 'rgba(99,102,241,.2)' : 'rgba(124,58,237,.2)'}`,
          }}>
            {roleLabel}
          </div>
        )}

        {/* High contrast toggle */}
        <button
          onClick={toggleHighContrast}
          title={highContrast ? 'Disable high contrast' : 'Enable high contrast'}
          style={{
            width: isCompact ? 34 : 38, height: isCompact ? 34 : 38,
            borderRadius: 10, background: C.primaryLight, border: 'none',
            cursor: 'pointer', display: 'flex', alignItems: 'center',
            justifyContent: 'center', flexShrink: 0, transition: 'all .15s',
          }}
        >
          {highContrast
            ? <EyeSlashIcon style={{ width: 16, height: 16, color: C.primary }} />
            : <EyeIcon style={{ width: 16, height: 16, color: C.primary }} />}
        </button>

        {/* Bell */}
        <Link to="/notifications" style={{
          width: isCompact ? 34 : 38, height: isCompact ? 34 : 38,
          borderRadius: 10, background: C.primaryLight, border: 'none',
          cursor: 'pointer', display: 'flex', alignItems: 'center',
          justifyContent: 'center', position: 'relative', flexShrink: 0,
          textDecoration: 'none',
        }}>
          <BellIcon style={{ width: 16, height: 16, color: C.primary }} />
          <span style={{
            position: 'absolute', top: 7, right: 7,
            width: 6, height: 6, borderRadius: '50%',
            background: '#EF4444', border: '2px solid #fff',
          }} />
        </Link>

        <div style={{ width: 1, height: 24, background: C.border, flexShrink: 0 }} />

        {/* Avatar + profile dropdown */}
        <div ref={menuRef} style={{ position: 'relative' }}>
          <div
            onClick={() => setShowProfileMenu(p => !p)}
            style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}
          >
            <div style={{
              width: isCompact ? 34 : 38, height: isCompact ? 34 : 38,
              borderRadius: 10, flexShrink: 0,
              background: 'linear-gradient(135deg, #6366F1, #06B6D4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontWeight: 800, fontSize: 13,
              boxShadow: '0 2px 10px rgba(99,102,241,.3)',
            }}>
              {initials}
            </div>
            {!isCompact && (
              <div style={{ minWidth: 0 }}>
                <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: C.text, lineHeight: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 140 }}>
                  {displayName}
                </p>
                <p style={{ margin: '2px 0 0', fontSize: 10, color: C.textMuted, fontWeight: 500, whiteSpace: 'nowrap' }}>
                  {roleLabel}
                </p>
              </div>
            )}
          </div>

          {/* Profile dropdown menu */}
          {showProfileMenu && (
            <div style={{
              position: 'absolute', right: 0, top: '100%', marginTop: 8,
              background: '#fff', borderRadius: 12, padding: '6px 0',
              boxShadow: '0 10px 32px rgba(0,0,0,.12)', border: `1px solid ${C.border}`,
              minWidth: 160, zIndex: 100,
              animation: 'fadeDown .15s ease',
            }}>
              <button
                onClick={handleLogout}
                style={{
                  width: '100%', padding: '10px 16px', border: 'none',
                  background: 'transparent', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: 8,
                  fontSize: 13, fontWeight: 600, color: C.text,
                  fontFamily: 'inherit', transition: 'background .1s',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = '#FEF2F2'; e.currentTarget.style.color = '#DC2626'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = C.text; }}
              >
                <ArrowRightOnRectangleIcon style={{ width: 16, height: 16 }} />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

/* ── BottomNav (mobile only) ───────────────────────────────── */
function BottomNav({
  navigation, location, handleNavClick, onMenuOpen,
}: {
  navigation: NavItem[];
  location: ReturnType<typeof useLocation>;
  handleNavClick: (item: NavItem, e: React.MouseEvent) => void;
  onMenuOpen: () => void;
}) {
  const first4 = navigation.slice(0, 4);

  return (
    <nav style={{
      position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 100,
      background: '#1E293B',
      borderTop: '1px solid rgba(255,255,255,.08)',
      display: 'flex', alignItems: 'stretch',
      height: 64,
      boxShadow: '0 -4px 24px rgba(0,0,0,.2)',
      paddingBottom: 'env(safe-area-inset-bottom)',
    }}>
      {first4.map(item => {
        const active = location.pathname === item.href || location.pathname.startsWith(item.href + '/');
        return (
          <Link
            key={item.name}
            to={item.href}
            onClick={(e) => handleNavClick(item, e)}
            style={{
              flex: 1, display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', gap: 3,
              textDecoration: 'none',
              padding: '8px 4px', position: 'relative',
            }}
          >
            {active && (
              <span style={{
                position: 'absolute', top: 0, left: '50%',
                transform: 'translateX(-50%)',
                width: 28, height: 3, borderRadius: '0 0 4px 4px',
                background: 'linear-gradient(90deg, #6366F1, #06B6D4)',
              }} />
            )}
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: active ? 'rgba(99,102,241,.2)' : 'transparent',
              transition: 'all .15s',
            }}>
              <item.icon style={{ width: 19, height: 19, color: active ? '#A5B4FC' : 'rgba(255,255,255,.38)' }} />
            </div>
            <span style={{
              fontSize: 9, fontWeight: 700, letterSpacing: 0.3,
              color: active ? '#A5B4FC' : 'rgba(255,255,255,.3)',
              whiteSpace: 'nowrap', lineHeight: 1,
            }}>
              {item.name.split(' ')[0]}
            </span>
          </Link>
        );
      })}

      {/* More button */}
      <button
        onClick={onMenuOpen}
        style={{
          flex: 1, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', gap: 3,
          background: 'transparent', border: 'none', cursor: 'pointer',
          padding: '8px 4px',
        }}
      >
        <div style={{
          width: 36, height: 36, borderRadius: 10,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Bars3Icon style={{ width: 19, height: 19, color: 'rgba(255,255,255,.38)' }} />
        </div>
        <span style={{
          fontSize: 9, fontWeight: 700, letterSpacing: 0.3,
          color: 'rgba(255,255,255,.3)', lineHeight: 1,
        }}>More</span>
      </button>
    </nav>
  );
}
