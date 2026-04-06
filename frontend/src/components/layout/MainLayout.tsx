import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { Fragment, useState, useEffect, type ComponentType } from 'react';
import { Dialog, Menu, Transition } from '@headlessui/react';
import {
  Bars3Icon,
  HomeIcon,
  CalendarIcon,
  ClipboardDocumentListIcon,
  QueueListIcon,
  BellIcon,
  UserCircleIcon,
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
  ChevronDoubleRightIcon,
  XMarkIcon,
  ShieldCheckIcon,
  MagnifyingGlassIcon,
  ArrowUpTrayIcon,
  QrCodeIcon,
} from '@heroicons/react/24/outline';
import { useAuthStore, useUser, useUserRole, isPatient, isDoctor, isLabTechnician, isAdmin } from '../../context/authStore';
import { useFeatureConfigStore } from '../../context/featureConfigStore';
import { useUiStore } from '../../context/uiStore';
import { RegisterWalkInTabProvider, useRegisterWalkInTab } from '../../context/RegisterWalkInTabContext';
import { UserRole } from '../../types';

interface NavItem {
  name: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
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
    ];
  }
  if (isLabTechnician(role)) {
    return [
      { name: 'Dashboard', href: '/lab', icon: HomeIcon },
      { name: 'Pending Orders', href: '/lab/pending', icon: ClipboardDocumentListIcon },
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
      <div className={`min-h-screen bg-gray-50 ${highContrast ? 'high-contrast' : ''}`}>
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
}) {
  const navigate = useNavigate();
  const registerWalkIn = useRegisterWalkInTab();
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
  } = props;

  const handleNavClick = (item: NavItem, e: React.MouseEvent) => {
    if (item.href === '/walk-in' && registerWalkIn) {
      e.preventDefault();
      registerWalkIn.openRegisterWalkInAsTab();
      return;
    }
  };

  return (
    <>
      {/* Mobile sidebar */}
      <Transition.Root show={sidebarOpen} as={Fragment}>
        <Dialog as="div" className="relative z-50 lg:hidden" onClose={setSidebarOpen}>
          <Transition.Child
            as={Fragment}
            enter="transition-opacity ease-linear duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="transition-opacity ease-linear duration-300"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-gray-900/80" />
          </Transition.Child>

          <div className="fixed inset-0 flex">
            <Transition.Child
              as={Fragment}
              enter="transition ease-in-out duration-300 transform"
              enterFrom="-translate-x-full"
              enterTo="translate-x-0"
              leave="transition ease-in-out duration-300 transform"
              leaveFrom="translate-x-0"
              leaveTo="-translate-x-full"
            >
              <Dialog.Panel className="relative mr-16 flex w-full max-w-xs flex-1">
                <div className="flex grow flex-col gap-y-5 overflow-y-auto bg-white px-6 pb-4">
                  <div className="flex h-16 shrink-0 items-center">
                    <h1 className="text-xl font-bold text-primary-700">{hospitalName}</h1>
                  </div>
                  <nav className="flex flex-1 flex-col">
                    <ul role="list" className="flex flex-1 flex-col gap-y-7">
                      <li>
                        <ul role="list" className="-mx-2 space-y-1">
                          {navigation.map((item) => (
                            <li key={item.name}>
                              <Link
                                to={item.href}
                                onClick={(e) => {
                                  handleNavClick(item, e);
                                  setSidebarOpen(false);
                                }}
                                className={`group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold ${
                                  location.pathname === item.href
                                    ? 'bg-primary-50 text-primary-700'
                                    : 'text-gray-700 hover:text-primary-700 hover:bg-gray-50'
                                }`}
                              >
                                <item.icon className="h-6 w-6 shrink-0" aria-hidden="true" />
                                {item.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </li>
                    </ul>
                  </nav>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition.Root>

      {/* Static sidebar for desktop */}
      <div className={`hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:flex-col transition-all duration-200 ${sidebarCollapsed ? 'lg:w-20' : 'lg:w-72'}`}>
        <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r border-gray-200 bg-white px-3 pb-4">
          <div className="flex h-16 shrink-0 items-center justify-between px-3">
            {!sidebarCollapsed && (
              <h1 className="text-xl font-bold text-primary-700">{hospitalName}</h1>
            )}
            <button
              type="button"
              onClick={toggleSidebar}
              className="p-1.5 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100"
            >
              {sidebarCollapsed
                ? <ChevronDoubleRightIcon className="h-5 w-5" />
                : <ChevronDoubleLeftIcon className="h-5 w-5" />}
            </button>
          </div>
          <nav className="flex flex-1 flex-col">
            <ul role="list" className="flex flex-1 flex-col gap-y-7">
              <li>
                <ul role="list" className="-mx-2 space-y-1">
                  {navigation.map((item) => (
                    <li key={item.name}>
                      <Link
                        to={item.href}
                        onClick={(e) => handleNavClick(item, e)}
                        title={sidebarCollapsed ? item.name : undefined}
                        className={`group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold ${
                          sidebarCollapsed ? 'justify-center' : ''
                        } ${
                          location.pathname === item.href
                            ? 'bg-primary-50 text-primary-700'
                            : 'text-gray-700 hover:text-primary-700 hover:bg-gray-50'
                        }`}
                      >
                        <item.icon className="h-6 w-6 shrink-0" aria-hidden="true" />
                        {!sidebarCollapsed && item.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      {/* Main content */}
      <div className={`transition-all duration-200 ${sidebarCollapsed ? 'lg:pl-20' : 'lg:pl-72'}`}>
        {/* Top bar */}
        <div className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-gray-200 bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
          <button
            type="button"
            className="-m-2.5 p-2.5 text-gray-700 lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <span className="sr-only">Open sidebar</span>
            <Bars3Icon className="h-6 w-6" aria-hidden="true" />
          </button>

          <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6 justify-end">
            <div className="flex items-center gap-x-4 lg:gap-x-6">
              <button
                type="button"
                onClick={toggleHighContrast}
                className="-m-2.5 p-2.5 text-gray-400 hover:text-gray-500"
                title={highContrast ? 'Disable high contrast' : 'Enable high contrast'}
              >
                <span className="sr-only">Toggle high contrast</span>
                {highContrast
                  ? <EyeSlashIcon className="h-6 w-6" aria-hidden="true" />
                  : <EyeIcon className="h-6 w-6" aria-hidden="true" />}
              </button>

              <Link
                to="/notifications"
                className="-m-2.5 p-2.5 text-gray-400 hover:text-gray-500"
              >
                <span className="sr-only">View notifications</span>
                <BellIcon className="h-6 w-6" aria-hidden="true" />
              </Link>

              {/* Profile dropdown */}
              <Menu as="div" className="relative">
                <Menu.Button className="-m-1.5 flex items-center p-1.5">
                  <span className="sr-only">Open user menu</span>
                  <UserCircleIcon className="h-8 w-8 text-gray-400" />
                  <span className="hidden lg:flex lg:items-center">
                    <span className="ml-4 text-sm font-semibold leading-6 text-gray-900">
                      {user?.firstName} {user?.lastName}
                    </span>
                  </span>
                </Menu.Button>
                <Transition
                  as={Fragment}
                  enter="transition ease-out duration-100"
                  enterFrom="transform opacity-0 scale-95"
                  enterTo="transform opacity-100 scale-100"
                  leave="transition ease-in duration-75"
                  leaveFrom="transform opacity-100 scale-100"
                  leaveTo="transform opacity-0 scale-95"
                >
                  <Menu.Items className="absolute right-0 z-10 mt-2.5 w-32 origin-top-right rounded-md bg-white py-2 shadow-lg ring-1 ring-gray-900/5 focus:outline-none">
                    <Menu.Item>
                      {({ active }) => (
                        <button
                          onClick={handleLogout}
                          className={`block w-full text-left px-3 py-1 text-sm leading-6 text-gray-900 ${
                            active ? 'bg-gray-50' : ''
                          }`}
                        >
                          Sign out
                        </button>
                      )}
                    </Menu.Item>
                  </Menu.Items>
                </Transition>
              </Menu>
            </div>
          </div>
        </div>

        {/* Recent tabs bar */}
        {recentTabs.length > 0 && (
          <div className="border-b border-gray-200 bg-white px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 overflow-x-auto py-2 scrollbar-thin">
              {recentTabs.map((tab) => (
                <span
                  key={tab}
                  className={`inline-flex items-center gap-1 shrink-0 rounded-full px-3 py-1 text-xs font-medium cursor-pointer transition-colors ${
                    location.pathname === tab
                      ? 'bg-primary-100 text-primary-700'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => navigate(tab)}
                    className="whitespace-nowrap"
                  >
                    {deriveTabName(tab)}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeRecentTab(tab);
                    }}
                    className="ml-0.5 rounded-full p-0.5 hover:bg-gray-300 transition-colors"
                  >
                    <XMarkIcon className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Page content */}
        <main className="py-6 px-4 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </>
  );
}
