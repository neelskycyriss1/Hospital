import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BuildingOfficeIcon,
  UserGroupIcon,
  UsersIcon,
  ClipboardDocumentListIcon,
  BeakerIcon,
  CurrencyRupeeIcon,
  DocumentTextIcon,
  PresentationChartLineIcon,
  Cog6ToothIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { departmentService } from '../../services/departmentService';
import { setupService } from '../../services/setupService';
import { adminService } from '../../services/adminService';
import { queueService } from '../../services/queueService';
import { appointmentService } from '../../services/appointmentService';
import { Department, QueueEntry, QueueStatus, Appointment, CaseReassignment } from '../../types';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import PatientProfile from '../doctor/PatientProfile';
import TreatmentStageBadge from '../../components/doctor/TreatmentStageBadge';
import { getQueueStatusDisplayMessage } from '../../utils/queueStatusDisplay';

const getStatusBadge = (status: QueueStatus) => {
  switch (status) {
    case QueueStatus.WAITING:
      return <Badge variant="warning">Waiting</Badge>;
    case QueueStatus.CALLED:
      return <Badge variant="info">Called</Badge>;
    case QueueStatus.IN_CONSULTATION:
      return <Badge variant="success">In Consultation</Badge>;
    case QueueStatus.SENT_TO_LAB:
      return <Badge variant="info">Sent to Lab</Badge>;
    case QueueStatus.LAB_SAMPLE_COLLECTED:
      return <Badge variant="info">Lab: Sample Collected</Badge>;
    case QueueStatus.LAB_IN_PROGRESS:
      return <Badge variant="info">Lab: In Progress</Badge>;
    case QueueStatus.LAB_REPORTS_READY:
      return <Badge variant="primary">Lab Reports Ready</Badge>;
    case QueueStatus.REFERRED_OUT:
      return <Badge variant="warning">Referred out</Badge>;
    case QueueStatus.COMPLETED:
      return <Badge variant="success">Completed</Badge>;
    case QueueStatus.SKIPPED:
      return <Badge variant="danger">Cancelled</Badge>;
    default:
      return <Badge variant="gray">{status}</Badge>;
  }
};

type PatientTab = { id: string; patientId: string; patientName: string };

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalPatients, setTotalPatients] = useState(0);
  const [hospitalName, setHospitalName] = useState('');
  const [queue, setQueue] = useState<QueueEntry[]>([]);
  const [todayScheduled, setTodayScheduled] = useState<Appointment[]>([]);
  const [upcomingAppointments, setUpcomingAppointments] = useState<Appointment[]>([]);
  const [patientTabs, setPatientTabs] = useState<PatientTab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string>('dashboard');
  const [activeReassignments, setActiveReassignments] = useState<CaseReassignment[]>([]);

  const openPatientInTab = (patientId: string, patientName: string) => {
    const existing = patientTabs.find((t) => t.patientId === patientId);
    if (existing) {
      setActiveTabId(existing.id);
      return;
    }
    const newTab: PatientTab = { id: `patient-${patientId}`, patientId, patientName };
    setPatientTabs((prev) => [...prev, newTab]);
    setActiveTabId(newTab.id);
  };

  const closePatientTab = (tabId: string) => {
    setPatientTabs((prev) => prev.filter((t) => t.id !== tabId));
    if (activeTabId === tabId) setActiveTabId('dashboard');
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const setupStatus = await setupService.getStatus();
        if (!setupStatus.setupCompleted) {
          navigate('/admin/setup', { replace: true });
          return;
        }
        const [deptData, patients, settings, queueData, scheduled, upcoming, reassignments] = await Promise.all([
          departmentService.getAllDepartments(),
          adminService.getAllPatients().catch(() => []),
          adminService.getAllSettings().catch(() => []),
          queueService.getAdminQueue(),
          appointmentService.getAdminTodayScheduled(),
          appointmentService.getAdminUpcomingAppointments(),
          adminService.getActiveCaseReassignments().catch(() => []),
        ]);
        setDepartments(deptData);
        setTotalPatients(patients.length);
        setQueue(queueData);
        setTodayScheduled(scheduled);
        setUpcomingAppointments(upcoming);
        setActiveReassignments(reassignments);
        const nameSetting = settings.find((s) => s.settingKey === 'hospital_name');
        if (nameSetting) setHospitalName(nameSetting.settingValue);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [navigate]);

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const [queueData, scheduled, upcoming, reassignments] = await Promise.all([
          queueService.getAdminQueue(),
          appointmentService.getAdminTodayScheduled(),
          appointmentService.getAdminUpcomingAppointments(),
          adminService.getActiveCaseReassignments().catch(() => []),
        ]);
        setQueue(queueData);
        setTodayScheduled(scheduled);
        setUpcomingAppointments(upcoming);
        setActiveReassignments(reassignments);
      } catch { /* ignore */ }
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const waitingQueue = queue.filter(
    (q) => q.status === QueueStatus.WAITING || q.status === QueueStatus.CALLED
  );
  const inConsultationQueue = queue.filter(
    (q) => q.status === QueueStatus.IN_CONSULTATION || q.status === QueueStatus.LAB_REPORTS_READY
  );
  const labQueue = queue.filter(
    (q) =>
      q.status === QueueStatus.SENT_TO_LAB ||
      q.status === QueueStatus.LAB_SAMPLE_COLLECTED ||
      q.status === QueueStatus.LAB_IN_PROGRESS
  );
  const completedQueue = queue
    .filter((q) => q.status === QueueStatus.COMPLETED)
    .sort((a, b) => (new Date(b.consultationEndedAt || 0).getTime() - new Date(a.consultationEndedAt || 0).getTime()));

  const isFollowUpAppointment = (reasonForVisit?: string | null) =>
    !!reasonForVisit && /follow-up|follow up/i.test(reasonForVisit);

  const stats = [
    { name: 'Total Departments', value: departments.length, icon: BuildingOfficeIcon, color: 'bg-blue-500', href: '/admin/departments' },
    { name: 'Total Doctors', value: departments.reduce((acc, d) => acc + (d.doctorCount || 0), 0), icon: UserGroupIcon, color: 'bg-green-500', href: '/admin/doctors' },
    { name: 'Total Patients', value: totalPatients, icon: UsersIcon, color: 'bg-orange-500', href: '/admin/patients' },
  ];

  const managementLinks = [
    { name: 'Manage Departments', description: 'Add, edit, or remove departments', href: '/admin/departments', icon: BuildingOfficeIcon, color: 'bg-blue-100 text-blue-600' },
    { name: 'Manage Doctors', description: 'Add, edit doctors and assign chief roles', href: '/admin/doctors', icon: UserGroupIcon, color: 'bg-green-100 text-green-600' },
    { name: 'Manage Staff', description: 'Manage lab technicians and admin staff', href: '/admin/staff', icon: UsersIcon, color: 'bg-purple-100 text-purple-600' },
    { name: 'Manage Patients', description: 'View and manage patient accounts', href: '/admin/patients', icon: UsersIcon, color: 'bg-orange-100 text-orange-600' },
    { name: 'Chief Complaints', description: 'Configure complaints for appointment booking', href: '/admin/chief-complaints', icon: ClipboardDocumentListIcon, color: 'bg-pink-100 text-pink-600' },
    { name: 'Lab Test Types', description: 'Manage lab infrastructure and test types', href: '/admin/lab-tests', icon: BeakerIcon, color: 'bg-cyan-100 text-cyan-600' },
    { name: 'Treatment Plans Overview', description: 'See all patients on treatment plans', href: '/admin/treatment-plans-overview', icon: ClipboardDocumentListIcon, color: 'bg-indigo-100 text-indigo-600' },
    { name: 'Treatment Templates', description: 'Manage treatment templates per department', href: '/admin/treatment-templates', icon: DocumentTextIcon, color: 'bg-teal-100 text-teal-600' },
    { name: 'Analytics', description: 'View dashboard analytics and insights', href: '/admin/analytics', icon: PresentationChartLineIcon, color: 'bg-rose-100 text-rose-600' },
    { name: 'Financial Reports', description: 'View revenue and payment reports', href: '/admin/reports', icon: CurrencyRupeeIcon, color: 'bg-amber-100 text-amber-600' },
    { name: 'Invoices', description: 'Manage invoices and billing', href: '/admin/invoices', icon: DocumentTextIcon, color: 'bg-lime-100 text-lime-600' },
    { name: 'Settings', description: 'Hospital configuration and preferences', href: '/admin/settings', icon: Cog6ToothIcon, color: 'bg-gray-100 text-gray-600' },
  ];

  const activePatientTab = patientTabs.find((t) => t.id === activeTabId);

  const PatientLink = ({ patientId, patientName, children, className }: { patientId: string; patientName: string; children: React.ReactNode; className?: string }) => (
    <button type="button" onClick={() => openPatientInTab(patientId, patientName)} className={className}>
      {children}
    </button>
  );

  return (
    <div className="space-y-6">
      {patientTabs.length > 0 && (
        <div className="flex items-center gap-1 border-b border-gray-200 overflow-x-auto pb-px">
          <button
            type="button"
            onClick={() => setActiveTabId('dashboard')}
            className={`px-4 py-2.5 rounded-t-lg border border-b-0 whitespace-nowrap font-medium ${
              activeTabId === 'dashboard'
                ? 'bg-white border-gray-300 text-blue-600'
                : 'bg-gray-50 border-transparent text-gray-600 hover:bg-gray-100'
            }`}
          >
            Dashboard
          </button>
          {patientTabs.map((tab) => (
            <div
              key={tab.id}
              className={`flex items-center gap-1 px-4 py-2.5 rounded-t-lg border border-b-0 whitespace-nowrap font-medium ${
                activeTabId === tab.id
                  ? 'bg-white border-gray-300 text-blue-600'
                  : 'bg-gray-50 border-transparent text-gray-600 hover:bg-gray-100'
              }`}
            >
              <button type="button" onClick={() => setActiveTabId(tab.id)}>
                {tab.patientName}
              </button>
              <button
                type="button"
                onClick={() => closePatientTab(tab.id)}
                className="p-0.5 hover:bg-gray-200 rounded"
                title="Close"
              >
                <XMarkIcon className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {activePatientTab ? (
        <PatientProfile
          patientIdOverride={activePatientTab.patientId}
          embedInTab
          onClose={() => closePatientTab(activePatientTab.id)}
        />
      ) : (
        <>
          <div
            style={{
              background: 'linear-gradient(120deg, #4F46E5 0%, #6366F1 50%, #06B6D4 100%)',
              borderRadius: 18,
              padding: 'clamp(20px, 4vw, 28px)',
              color: '#fff',
              position: 'relative',
              overflow: 'hidden',
              boxShadow: '0 8px 28px rgba(99,102,241,.25)',
              marginBottom: 4,
            }}
          >
            <div style={{ position: 'absolute', right: -30, top: -30, width: 160, height: 160, borderRadius: '50%', background: 'rgba(255,255,255,.06)', pointerEvents: 'none' }} />
            <h1 style={{ margin: 0, fontSize: 'clamp(20px, 3vw, 26px)', fontWeight: 800 }}>Admin Dashboard</h1>
            {hospitalName && <p style={{ margin: '6px 0 0', opacity: 0.75, fontSize: 14 }}>{hospitalName}</p>}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {stats.map((stat) => (
              <Link key={stat.name} to={stat.href} className="block">
                <Card>
                  <div className="flex items-center">
                    <div className={`${stat.color} p-3 rounded-lg text-white`}>
                      <stat.icon className="h-6 w-6" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-500">{stat.name}</p>
                      <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>

          {/* Management Links */}
          <Card title="Management">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {managementLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.href}
                  className="flex items-start p-4 rounded-lg border border-gray-200 hover:border-primary-300 hover:bg-primary-50 transition-colors"
                >
                  <div className={`p-2 rounded-lg ${link.color}`}>
                    <link.icon className="h-6 w-6" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-900">{link.name}</p>
                    <p className="text-xs text-gray-500 mt-1">{link.description}</p>
                  </div>
                </Link>
              ))}
            </div>
          </Card>

          {/* Queue Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <div className="text-center">
                <p className="text-3xl font-bold text-orange-600">{waitingQueue.length}</p>
                <p className="text-sm text-gray-500">Waiting</p>
              </div>
            </Card>
            <Card>
              <div className="text-center">
                <p className="text-3xl font-bold text-blue-600">{todayScheduled.length}</p>
                <p className="text-sm text-gray-500">Upcoming (Today)</p>
              </div>
            </Card>
            <Card>
              <div className="text-center">
                <p className="text-3xl font-bold text-green-600">{inConsultationQueue.length}</p>
                <p className="text-sm text-gray-500">In Consultation</p>
              </div>
            </Card>
            <Card>
              <div className="text-center">
                <p className="text-3xl font-bold text-purple-600">{labQueue.length}</p>
                <p className="text-sm text-gray-500">In Lab</p>
              </div>
            </Card>
          </div>

          {/* Waiting Queue */}
          <Card title={`Waiting (${waitingQueue.length})`}>
            {waitingQueue.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No patients waiting</p>
            ) : (
              <div className="space-y-2">
                {waitingQueue.map((entry) => (
                  <div key={entry.id} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-bold text-gray-400">#{entry.queueNumber}</span>
                      <div>
                        <PatientLink patientId={entry.patientId} patientName={entry.patientName} className="font-medium text-primary-600 hover:text-primary-800 hover:underline text-left">
                          {entry.patientName}
                        </PatientLink>
                        <PatientLink patientId={entry.patientId} patientName={entry.patientName} className="block text-xs font-mono text-primary-600 hover:underline">
                          {entry.patientMrn}
                        </PatientLink>
                        <TreatmentStageBadge summary={entry.activeTreatmentStageSummary} />
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-700">Dr. {entry.doctorName}</p>
                      <p className="text-xs text-gray-500">{entry.departmentName}</p>
                      <p className="text-xs text-gray-400">Checked in: {new Date(entry.checkInTime).toLocaleTimeString()}</p>
                      {getStatusBadge(entry.status)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Upcoming – Today */}
          <Card title={`Upcoming – Today (${todayScheduled.length})`}>
            {todayScheduled.length === 0 ? (
              <p className="text-gray-500 text-center py-4">All patients for today have checked in or no appointments remain</p>
            ) : (
              <div className="space-y-2">
                {todayScheduled.map((apt) => (
                  <div key={apt.id} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                    <div>
                      <PatientLink patientId={apt.patientId} patientName={apt.patientName} className="font-medium text-primary-600 hover:underline">
                        {apt.patientName}
                      </PatientLink>
                      <PatientLink patientId={apt.patientId} patientName={apt.patientName} className="block text-xs font-mono text-primary-600 hover:underline">
                        {apt.patientMrn}
                      </PatientLink>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {apt.startTime} – {apt.endTime}
                        {apt.reasonForVisit && ` · ${apt.reasonForVisit}`}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-700">Dr. {apt.doctorName}</p>
                      <p className="text-xs text-gray-500">{apt.departmentName}</p>
                      <Badge variant="info">Scheduled</Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Upcoming – Future */}
          <Card title={`Upcoming – Future (${upcomingAppointments.length})`}>
            {upcomingAppointments.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No upcoming appointments in the next 7 days</p>
            ) : (
              <div className="space-y-2">
                {upcomingAppointments.slice(0, 20).map((apt) => (
                  <div key={apt.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <PatientLink patientId={apt.patientId} patientName={apt.patientName} className="font-medium text-primary-600 hover:underline">
                        {apt.patientName}
                      </PatientLink>
                      <PatientLink patientId={apt.patientId} patientName={apt.patientName} className="block text-xs font-mono text-primary-600 hover:underline">
                        {apt.patientMrn}
                      </PatientLink>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {apt.appointmentDate} · {apt.startTime} – {apt.endTime}
                        {apt.reasonForVisit && ` · ${apt.reasonForVisit}`}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-700">Dr. {apt.doctorName}</p>
                      <p className="text-xs text-gray-500">{apt.departmentName}</p>
                      {isFollowUpAppointment(apt.reasonForVisit) ? (
                        <Badge variant="primary">Follow-up</Badge>
                      ) : (
                        <Badge variant="info">Scheduled</Badge>
                      )}
                    </div>
                  </div>
                ))}
                {upcomingAppointments.length > 20 && (
                  <p className="text-sm text-gray-500 text-center">+{upcomingAppointments.length - 20} more</p>
                )}
              </div>
            )}
          </Card>

          {/* In Consultation */}
          <Card title={`In Consultation (${inConsultationQueue.length})`}>
            {inConsultationQueue.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No patients in consultation</p>
            ) : (
              <div className="space-y-2">
                {inConsultationQueue.map((entry) => (
                  <div key={entry.id} className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                    <div>
                      <PatientLink patientId={entry.patientId} patientName={entry.patientName} className="font-medium text-primary-600 hover:underline">
                        #{entry.queueNumber} – {entry.patientName}
                      </PatientLink>
                      <PatientLink patientId={entry.patientId} patientName={entry.patientName} className="block text-xs font-mono text-primary-600 hover:underline">
                        {entry.patientMrn}
                      </PatientLink>
                      <p className="text-sm text-green-700 mt-1">{getQueueStatusDisplayMessage(entry)}</p>
                      <TreatmentStageBadge summary={entry.activeTreatmentStageSummary} />
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-700">Dr. {entry.doctorName}</p>
                      <p className="text-xs text-gray-500">{entry.departmentName}</p>
                      {entry.status === QueueStatus.LAB_REPORTS_READY && entry.activeTreatmentStageSummary ? (
                        <Badge variant="success">In consultation</Badge>
                      ) : (
                        getStatusBadge(entry.status)
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Lab Queue */}
          <Card title={`Lab Queue (${labQueue.length})`}>
            {labQueue.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No patients in lab</p>
            ) : (
              <div className="space-y-2">
                {labQueue.map((entry) => (
                  <div key={entry.id} className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                    <div>
                      <PatientLink patientId={entry.patientId} patientName={entry.patientName} className="font-medium text-primary-600 hover:underline">
                        #{entry.queueNumber} – {entry.patientName}
                      </PatientLink>
                      <PatientLink patientId={entry.patientId} patientName={entry.patientName} className="block text-xs font-mono text-primary-600 hover:underline">
                        {entry.patientMrn}
                      </PatientLink>
                      <p className="text-sm text-purple-700 mt-1">{getQueueStatusDisplayMessage(entry)}</p>
                      <TreatmentStageBadge summary={entry.activeTreatmentStageSummary} />
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-700">Dr. {entry.doctorName}</p>
                      <p className="text-xs text-gray-500">{entry.departmentName}</p>
                      {getStatusBadge(entry.status)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Referred (between doctors) */}
          <Card title={`Referred (between doctors) (${activeReassignments.length})`} className="border-l-4 border-indigo-400">
            {activeReassignments.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No active referrals</p>
            ) : (
              <div className="space-y-2">
                {activeReassignments.map((r) => (
                  <div key={r.id} className="flex items-center justify-between p-3 bg-indigo-50 rounded-lg border border-indigo-100">
                    <div>
                      <PatientLink patientId={r.patientId!} patientName={r.patientName!} className="font-medium text-primary-600 hover:underline">
                        {r.patientName}
                      </PatientLink>
                      <PatientLink patientId={r.patientId!} patientName={r.patientName!} className="block text-xs font-mono text-primary-600 hover:underline">
                        {r.patientMrn}
                      </PatientLink>
                      <p className="text-sm text-indigo-700 mt-1">
                        From Dr. {r.fromDoctorName} → Dr. {r.toDoctorName}
                      </p>
                      <p className="text-xs text-gray-600 mt-0.5">{r.reasonForReassignment}</p>
                      {r.status === 'SENT_BACK' && r.secondDoctorNotes && (
                        <p className="text-xs text-amber-700 mt-1">Sent back: {r.secondDoctorNotes}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <Badge variant={r.status === 'SENT_BACK' ? 'warning' : 'secondary'}>
                        {r.status === 'SENT_BACK' ? 'Sent back' : r.status === 'WITH_SECOND_DOCTOR' ? 'With 2nd doctor' : 'Referred'}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Completed */}
          <Card title={`Completed (${completedQueue.length})`}>
            {completedQueue.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No completed consultations today</p>
            ) : (
              <div className="space-y-2">
                {completedQueue.slice(0, 20).map((entry) => (
                  <div key={entry.id} className="flex items-center justify-between p-3 bg-gray-100 rounded-lg border border-gray-200">
                    <div>
                      <PatientLink patientId={entry.patientId} patientName={entry.patientName} className="font-medium text-primary-600 hover:underline">
                        #{entry.queueNumber} – {entry.patientName}
                      </PatientLink>
                      <PatientLink patientId={entry.patientId} patientName={entry.patientName} className="block text-xs font-mono text-primary-600 hover:underline">
                        {entry.patientMrn}
                      </PatientLink>
                      {entry.consultationEndedAt && (
                        <p className="text-xs text-gray-500 mt-0.5">
                          Completed at {new Date(entry.consultationEndedAt).toLocaleTimeString()}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-700">Dr. {entry.doctorName}</p>
                      <p className="text-xs text-gray-500">{entry.departmentName}</p>
                      <Badge variant="success">Completed</Badge>
                    </div>
                  </div>
                ))}
                {completedQueue.length > 20 && (
                  <p className="text-sm text-gray-500 text-center">+{completedQueue.length - 20} more</p>
                )}
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
