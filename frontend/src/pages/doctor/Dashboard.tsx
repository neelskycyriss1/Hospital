import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useRegisterWalkInTab } from '../../context/RegisterWalkInTabContext';
import WalkInRegistration from '../walkin/WalkInRegistration';
import PatientProfile from './PatientProfile';
import { 
  QueueListIcon, 
  UserGroupIcon, 
  ClipboardDocumentCheckIcon,
  ClockIcon,
  CalendarDaysIcon,
  UserIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PlayIcon,
  CheckIcon,
  XMarkIcon,
  ArrowPathIcon,  
  DocumentTextIcon,
  CalendarDaysIcon as CalendarIcon,
} from '@heroicons/react/24/outline';
import { doctorService } from '../../services/doctorService';
import { queueService } from '../../services/queueService';
import { appointmentService } from '../../services/appointmentService';
import { caseReassignmentService } from '../../services/caseReassignmentService';
import { Doctor, QueueEntry, Appointment, AppointmentStatus, QueueStatus, CaseReassignment, ReassignmentStatus } from '../../types';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import LabOrderModal from '../../components/doctor/LabOrderModal';
import LabResultsModal from '../../components/doctor/LabResultsModal';
import FollowUpScheduler from '../../components/doctor/FollowUpScheduler';
import CaseCompletionModal from '../../components/doctor/CaseCompletionModal';
import ReassignCaseModal from '../../components/doctor/ReassignCaseModal';
import { format, addDays, subDays, isToday, isTomorrow, parseISO } from 'date-fns';
import toast from 'react-hot-toast';
import TreatmentStageBadge from '../../components/doctor/TreatmentStageBadge';

export default function DoctorDashboard() {
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [waitingCount, setWaitingCount] = useState(0);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [upcomingAppointments, setUpcomingAppointments] = useState<Appointment[]>([]);
  const [currentQueue, setCurrentQueue] = useState<QueueEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingAppointments, setLoadingAppointments] = useState(false);
  const [updatingAppointment, setUpdatingAppointment] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [labModal, setLabModal] = useState<{ patientId: string; patientName: string; appointmentId?: string } | null>(null);
  const [labResultsModal, setLabResultsModal] = useState<{ patientId: string; patientName: string } | null>(null);
  const [followUpModal, setFollowUpModal] = useState<{ patientId: string; patientName: string; appointmentId?: string } | null>(null);
  const [caseCompletionModal, setCaseCompletionModal] = useState<{ appointmentId: string; patientId: string; patientName: string } | null>(null);
  const [reassignModal, setReassignModal] = useState<{ appointmentId: string; patientName: string; currentStatus: string } | null>(null);
  const [myReferredOut, setMyReferredOut] = useState<CaseReassignment[]>([]);
  const [activeTabId, setActiveTabId] = useState<'dashboard' | 'register-walk-in' | 'patient-profile'>('dashboard');
  const [hasWalkInTab, setHasWalkInTab] = useState(false);
  const [openPatientProfile, setOpenPatientProfile] = useState<{ patientId: string; patientName: string } | null>(null);
  const registerWalkIn = useRegisterWalkInTab();

  const openPatientProfileInTab = (patientId: string, patientName: string) => {
    setOpenPatientProfile({ patientId, patientName });
    setActiveTabId('patient-profile');
  };

  useEffect(() => {
    if (!registerWalkIn) return;
    const path = '/doctor';
    registerWalkIn.registerHandler(path, () => {
      setHasWalkInTab(true);
      setActiveTabId('register-walk-in');
    });
    return () => registerWalkIn.unregisterHandler(path);
  }, [registerWalkIn]);

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setError(null);
        const doctorData = await doctorService.getCurrentDoctor();
        setDoctor(doctorData);

        const [count, queue, referredOut] = await Promise.all([
          queueService.getWaitingCount(doctorData.id),
          queueService.getDoctorWaitingQueue(doctorData.id),
          caseReassignmentService.getMyReferredOutCases().catch(() => []),
        ]);

        setWaitingCount(count);
        setCurrentQueue(queue.slice(0, 5));
        setMyReferredOut(referredOut);

        // Fetch upcoming appointments (next 7 days)
        await fetchUpcomingAppointments(doctorData.id);
        
        // Fetch today's appointments
        await fetchAppointmentsForDate(doctorData.id, new Date());
      } catch (err: any) {
        console.error('Failed to fetch dashboard data:', err);
        setError(err.response?.data?.message || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Fetch upcoming appointments for next 7 days (excluding today)
  const fetchUpcomingAppointments = async (doctorId: string) => {
    try {
      const allUpcoming: Appointment[] = [];
      const today = new Date();
      
      // Fetch appointments for next 7 days (start from tomorrow, i = 1)
      for (let i = 1; i <= 7; i++) {
        const date = addDays(today, i);
        const dateStr = format(date, 'yyyy-MM-dd');
        try {
          const dayAppointments = await appointmentService.getDoctorAppointmentsForDate(doctorId, dateStr);
          allUpcoming.push(...dayAppointments.filter(apt => 
            apt.status === AppointmentStatus.SCHEDULED || apt.status === AppointmentStatus.CHECKED_IN
          ));
        } catch (e) {
          // Ignore errors for individual days
        }
      }
      
      // Sort by date and time
      allUpcoming.sort((a, b) => {
        const dateCompare = a.appointmentDate.localeCompare(b.appointmentDate);
        if (dateCompare !== 0) return dateCompare;
        return a.startTime.localeCompare(b.startTime);
      });
      
      setUpcomingAppointments(allUpcoming);
    } catch (err) {
      console.error('Failed to fetch upcoming appointments:', err);
    }
  };

  // Fetch appointments for selected date
  const fetchAppointmentsForDate = async (doctorId: string, date: Date) => {
    setLoadingAppointments(true);
    try {
      const dateStr = format(date, 'yyyy-MM-dd');
      const dayAppointments = await appointmentService.getDoctorAppointmentsForDate(doctorId, dateStr);
      setAppointments(dayAppointments);
    } catch (err: any) {
      console.error('Failed to fetch appointments:', err);
    } finally {
      setLoadingAppointments(false);
    }
  };

  // Handle date change
  const handleDateChange = (date: Date) => {
    setSelectedDate(date);
    if (doctor) {
      fetchAppointmentsForDate(doctor.id, date);
    }
  };

  const goToPreviousDay = () => handleDateChange(subDays(selectedDate, 1));
  const goToNextDay = () => handleDateChange(addDays(selectedDate, 1));
  const goToToday = () => handleDateChange(new Date());

  // Handle appointment status changes
   // Handle appointment status changes (id is appointment id for booked, queue entry id for walk-ins)
   const handleStartConsultation = async (id: string, isWalkIn?: boolean) => {
    setUpdatingAppointment(id);
    try {
      if (isWalkIn) {
        await queueService.startConsultation(id);
      } else {
        await appointmentService.startConsultation(id);
      }
      toast.success('Consultation started');
      if (doctor) {
        await fetchAppointmentsForDate(doctor.id, selectedDate);
        const [count, queue] = await Promise.all([
          queueService.getWaitingCount(doctor.id),
          queueService.getDoctorWaitingQueue(doctor.id),
        ]);
        setWaitingCount(count);
        setCurrentQueue(queue.slice(0, 5));
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to start consultation');
    } finally {
      setUpdatingAppointment(null);
    }
  };

  // const handleCompleteConsultation = async (id: string, isWalkIn?: boolean) => {
  //   setUpdatingAppointment(id);
  //   try {
  //     if (isWalkIn) {
  //       await queueService.completeConsultation(id);
  //     } else {
  //       await appointmentService.completeConsultation(id);
  //     }
  //     toast.success('Consultation completed');
  //     if (doctor) {
  //       await fetchAppointmentsForDate(doctor.id, selectedDate);
  //       const [count, queue] = await Promise.all([
  //         queueService.getWaitingCount(doctor.id),
  //         queueService.getDoctorWaitingQueue(doctor.id),
  //       ]);
  //       setWaitingCount(count);
  //       setCurrentQueue(queue.slice(0, 5));
  //     }
  //   } catch (err: any) {
  //     toast.error(err.response?.data?.message || 'Failed to complete consultation');
  //   } finally {
  //     setUpdatingAppointment(null);
  //   }
  // };

  const handleMarkNoShow = async (id: string, isWalkIn?: boolean) => {
    if (!confirm('Are you sure you want to mark this patient as No Show?')) return;
    
    setUpdatingAppointment(id);
    try {
      if (isWalkIn) {
        await queueService.skipPatient(id, 'No show');
      } else {
        await appointmentService.markNoShow(id);
      }
      toast.success('Marked as No Show');
      if (doctor) {
        await fetchAppointmentsForDate(doctor.id, selectedDate);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to mark as no show');
    } finally {
      setUpdatingAppointment(null);
    }
  };

  const handleCancelConsultation = async (id: string, isWalkIn?: boolean) => {
    if (!confirm('Are you sure you want to cancel this consultation?')) return;
    setUpdatingAppointment(id);
    try {
      if (isWalkIn) {
        await queueService.skipPatient(id, 'Cancelled');
      } else {
        await appointmentService.cancelAppointment(id, 'Cancelled by doctor');
      }
      toast.success('Consultation cancelled');
      if (doctor) {
        await fetchAppointmentsForDate(doctor.id, selectedDate);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to cancel');
    } finally {
      setUpdatingAppointment(null);
    }
  };

  const LAB_WAITING_STATUSES = [
    QueueStatus.SENT_TO_LAB,
    QueueStatus.LAB_SAMPLE_COLLECTED,
    QueueStatus.LAB_IN_PROGRESS,
  ];

  /** Lab-related queue statuses for which Cancel (skip) is not allowed by the API. */
  const LAB_QUEUE_STATUSES = [...LAB_WAITING_STATUSES, QueueStatus.LAB_REPORTS_READY];

  const getStatusBadge = (status: AppointmentStatus) => {
    switch (status) {
      case AppointmentStatus.SCHEDULED:
        return <Badge variant="info">Scheduled</Badge>;
      case AppointmentStatus.CHECKED_IN:
        return <Badge variant="warning">Checked In</Badge>;
      case AppointmentStatus.IN_PROGRESS:
        return <Badge variant="primary">In Progress</Badge>;
      case AppointmentStatus.COMPLETED:
        return <Badge variant="success">Completed</Badge>;
      case AppointmentStatus.CANCELLED:
        return <Badge variant="danger">Cancelled</Badge>;
      case AppointmentStatus.NO_SHOW:
        return <Badge variant="secondary">No Show</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  /** Status badge for appointments: IN_PROGRESS shows specific sub-status (treatment plan in progress, follow-up, sent to lab, referred out, or lab reports ready). */
  const getAppointmentStatusBadge = (appointment: Appointment) => {
    if (appointment.status !== AppointmentStatus.IN_PROGRESS) {
      return getStatusBadge(appointment.status);
    }
    if (appointment.queueStatus === QueueStatus.REFERRED_OUT) {
      const r = myReferredOut.find((x) => x.sourceAppointmentId === appointment.id);
      return (
        <Badge variant="secondary">
          Referred to Dr. {r?.toDoctorName ?? 'another doctor'}
        </Badge>
      );
    }
    const isFollowUp = appointment.reasonForVisit?.toLowerCase().includes('follow-up') ?? false;
    if (isFollowUp) {
      return <Badge variant="info">In consultation – Treatment plan follow-up</Badge>;
    }
    if (appointment.activeTreatmentStageSummary) {
      return <Badge variant="info">In consultation – Treatment plan in progress</Badge>;
    }
    if (appointment.queueStatus === QueueStatus.LAB_REPORTS_READY) {
      return <Badge variant="info">In consultation – Lab reports ready</Badge>;
    }
    if (appointment.queueStatus && LAB_WAITING_STATUSES.includes(appointment.queueStatus)) {
      return <Badge variant="info">In consultation – sent to lab</Badge>;
    }
    return getStatusBadge(appointment.status);
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  const formatDateLabel = (dateStr: string) => {
    const date = parseISO(dateStr);
    if (isToday(date)) return 'Today';
    if (isTomorrow(date)) return 'Tomorrow';
    return format(date, 'EEE, MMM d');
  };

  const patientHasScheduledFollowUp = (patientId: string) =>
    upcomingAppointments.some(
      (a) => a.patientId === patientId && /follow-up|follow up/i.test(a.reasonForVisit || '')
    );

  // Sort appointments by time
  const sortedAppointments = [...appointments].sort((a, b) => 
    a.startTime.localeCompare(b.startTime)
  );

  // Filter scheduled appointments for selected date
  const scheduledAppointments = sortedAppointments.filter(
    apt => apt.status === AppointmentStatus.SCHEDULED || apt.status === AppointmentStatus.CHECKED_IN
  );

  // Filter completed appointments
  const completedAppointments = sortedAppointments.filter(
    apt => apt.status === AppointmentStatus.COMPLETED
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <p className="text-red-600">{error}</p>
        <button 
          onClick={() => window.location.reload()} 
          className="mt-4 text-red-600 hover:text-red-800 underline"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Tabs when Register Walk-In or Patient Profile has been opened */}
      {(hasWalkInTab || openPatientProfile) && (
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
          {hasWalkInTab && (
            <button
              type="button"
              onClick={() => setActiveTabId('register-walk-in')}
              className={`px-4 py-2.5 rounded-t-lg border border-b-0 whitespace-nowrap font-medium ${
                activeTabId === 'register-walk-in'
                  ? 'bg-white border-gray-300 text-blue-600'
                  : 'bg-gray-50 border-transparent text-gray-600 hover:bg-gray-100'
              }`}
            >
              Register Walk-In
            </button>
          )}
          {openPatientProfile && (
            <button
              type="button"
              onClick={() => setActiveTabId('patient-profile')}
              className={`px-4 py-2.5 rounded-t-lg border border-b-0 whitespace-nowrap font-medium ${
                activeTabId === 'patient-profile'
                  ? 'bg-white border-gray-300 text-blue-600'
                  : 'bg-gray-50 border-transparent text-gray-600 hover:bg-gray-100'
              }`}
            >
              {openPatientProfile.patientName || '360° Profile'}
            </button>
          )}
        </div>
      )}

      {activeTabId === 'register-walk-in' ? (
        <WalkInRegistration />
      ) : activeTabId === 'patient-profile' && openPatientProfile ? (
        <PatientProfile
          patientIdOverride={openPatientProfile.patientId}
          embedInTab
          onClose={() => {
            setOpenPatientProfile(null);
            setActiveTabId('dashboard');
          }}
        />
      ) : (
        <>
      {/* Welcome Section */}
      <div
        style={{
          background: 'linear-gradient(120deg, #4F46E5 0%, #6366F1 50%, #06B6D4 100%)',
          borderRadius: 18,
          padding: 'clamp(20px, 4vw, 28px)',
          color: '#fff',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 8px 28px rgba(99,102,241,.25)',
        }}
      >
        <div style={{ position: 'absolute', right: -30, top: -30, width: 160, height: 160, borderRadius: '50%', background: 'rgba(255,255,255,.06)', pointerEvents: 'none' }} />
        <h1 style={{ margin: 0, fontSize: 'clamp(20px, 3vw, 26px)', fontWeight: 800 }}>Welcome, Dr. {doctor?.firstName} {doctor?.lastName}!</h1>
        <p style={{ margin: '6px 0 0', opacity: 0.8, fontSize: 14 }}>{doctor?.specialization} | {doctor?.departmentName}</p>
        <p style={{ margin: '8px 0 0', opacity: 0.6, fontSize: 13, display: 'flex', alignItems: 'center', gap: 4 }}>
          <CalendarDaysIcon className="h-4 w-4" />
          {format(new Date(), 'EEEE, MMMM d, yyyy')}
        </p>
      </div>

      {/* Stats - Clickable Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Link to="/doctor/queue" className="block">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer hover:border-orange-200">
            <div className="flex items-center">
              <div className="bg-orange-100 p-3 rounded-lg">
                <QueueListIcon className="h-6 w-6 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-500">Waiting in Queue</p>
                <p className="text-2xl font-bold text-gray-900">{waitingCount}</p>
              </div>
            </div>
            <p className="text-xs text-orange-600 mt-2 font-medium">View Queue →</p>
          </Card>
        </Link>

        <Link to="/doctor/patients" className="block">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer hover:border-blue-200">
            <div className="flex items-center">
              <div className="bg-blue-100 p-3 rounded-lg">
                <UserGroupIcon className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-500">Selected Day</p>
                <p className="text-2xl font-bold text-gray-900">{appointments.length}</p>
              </div>
            </div>
            <p className="text-xs text-blue-600 mt-2 font-medium">View My Patients →</p>
          </Card>
        </Link>

        <Link to="/doctor/queue" className="block">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer hover:border-green-200">
            <div className="flex items-center">
              <div className="bg-green-100 p-3 rounded-lg">
                <ClipboardDocumentCheckIcon className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-500">Upcoming (7 days)</p>
                <p className="text-2xl font-bold text-gray-900">{upcomingAppointments.length}</p>
              </div>
            </div>
            <p className="text-xs text-green-600 mt-2 font-medium">View Queue →</p>
          </Card>
        </Link>

        <Link to="/doctor/treatment-plans" className="block">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer hover:border-purple-200">
            <div className="flex items-center">
              <div className="bg-purple-100 p-3 rounded-lg">
                <ClockIcon className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-500">Consultation Fee</p>
                <p className="text-2xl font-bold text-gray-900">₹{doctor?.consultationFee}</p>
              </div>
            </div>
            <p className="text-xs text-purple-600 mt-2 font-medium">Treatment Plans →</p>
          </Card>
        </Link>
      </div>

      {/* Quick actions: Treatment Plans */}
      <div className="flex flex-wrap gap-3">
        <Link
          to="/doctor/treatment-plans"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-50 text-primary-700 hover:bg-primary-100 font-medium text-sm"
        >
          <DocumentTextIcon className="h-4 w-4" />
          Treatment plan templates
        </Link>
      </div>

      {/* Upcoming Appointments Section */}
      {upcomingAppointments.length > 0 && (
        <Card
          title="Upcoming Appointments"
          action={
            <span className="text-sm text-gray-500">
              Next 7 days: {upcomingAppointments.length} appointment{upcomingAppointments.length !== 1 ? 's' : ''}
            </span>
          }
        >
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reason</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {upcomingAppointments.slice(0, 10).map((appointment) => (
                  <tr key={appointment.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {formatDateLabel(appointment.appointmentDate)}
                      </div>
                      <div className="text-xs text-gray-500">
                        {format(parseISO(appointment.appointmentDate), 'MMM d, yyyy')}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{formatTime(appointment.startTime)}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openPatientProfileInTab(appointment.patientId, appointment.patientName)}
                        className="text-sm font-medium text-primary-600 hover:text-primary-800 hover:underline text-left"
                      >
                        {appointment.patientName}
                      </button>
                      <button
                        type="button"
                        onClick={() => openPatientProfileInTab(appointment.patientId, appointment.patientName)}
                        className="block text-xs text-primary-600 hover:underline font-mono text-left"
                      >
                        MRN: {appointment.patientMrn}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-sm text-gray-600 max-w-xs truncate">
                        {appointment.reasonForVisit || '-'}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {getAppointmentStatusBadge(appointment)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Date Selector and Day's Appointments */}
      <Card
        title={
          <div className="flex items-center justify-between w-full">
            <span>Appointments</span>
            <div className="flex items-center gap-2">
              <button
                onClick={goToPreviousDay}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <ChevronLeftIcon className="h-5 w-5 text-gray-600" />
              </button>
              <button
                onClick={goToToday}
                className={`px-3 py-1 text-sm rounded ${
                  isToday(selectedDate) 
                    ? 'bg-primary-100 text-primary-700' 
                    : 'hover:bg-gray-100 text-gray-600'
                }`}
              >
                Today
              </button>
              <span className="px-3 py-1 text-sm font-medium bg-gray-100 rounded min-w-[140px] text-center">
                {format(selectedDate, 'EEE, MMM d, yyyy')}
              </span>
              <button
                onClick={goToNextDay}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <ChevronRightIcon className="h-5 w-5 text-gray-600" />
              </button>
              <input
                type="date"
                value={format(selectedDate, 'yyyy-MM-dd')}
                onChange={(e) => handleDateChange(new Date(e.target.value))}
                className="ml-2 px-2 py-1 border rounded text-sm"
              />
            </div>
          </div>
        }
      >
        {loadingAppointments ? (
          <div className="flex items-center justify-center py-8">
            <LoadingSpinner size="md" />
          </div>
        ) : sortedAppointments.length === 0 ? (
          <div className="text-center py-8">
            <CalendarDaysIcon className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No appointments scheduled for {format(selectedDate, 'MMMM d, yyyy')}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Time Slot
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Patient
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    MRN
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Reason
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Queue #
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {sortedAppointments.map((appointment) => (
                  <tr 
                    key={appointment.id} 
                    className={`hover:bg-gray-50 ${
                      appointment.status === AppointmentStatus.CHECKED_IN 
                        ? 'bg-yellow-50' 
                        : appointment.status === AppointmentStatus.IN_PROGRESS
                        ? 'bg-blue-50'
                        : ''
                    }`}
                  >
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <ClockIcon className="h-4 w-4 text-gray-400 mr-2" />
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {formatTime(appointment.startTime)}
                          </div>
                          <div className="text-xs text-gray-500">
                            to {formatTime(appointment.endTime)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="bg-gray-100 rounded-full p-2 mr-3">
                          <UserIcon className="h-4 w-4 text-gray-600" />
                        </div>
                        <div>
                          <button
                            type="button"
                            onClick={() => openPatientProfileInTab(appointment.patientId, appointment.patientName)}
                            className="text-sm font-medium text-primary-600 hover:text-primary-800 hover:underline flex items-center gap-2"
                          >
                            {appointment.patientName}
                            {appointment.isWalkIn && (
                              <Badge variant="warning" className="text-xs">Walk-In</Badge>
                            )}
                            <TreatmentStageBadge summary={appointment.activeTreatmentStageSummary} />
                          </button>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openPatientProfileInTab(appointment.patientId, appointment.patientName)}
                        className="text-sm text-primary-600 hover:text-primary-800 hover:underline font-mono"
                      >
                        {appointment.patientMrn}
                      </button>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-sm text-gray-600 max-w-xs truncate">
                        {appointment.reasonForVisit || '-'}
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      {getAppointmentStatusBadge(appointment)}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-center">
                      {appointment.queueNumber ? (
                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary-100 text-primary-700 font-bold text-sm">
                          {appointment.queueNumber}
                        </span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {/* Status action buttons based on current status */}
                        {updatingAppointment === appointment.id ? (
                          <ArrowPathIcon className="h-4 w-4 animate-spin text-gray-500" />
                        ) : (
                          <>
                            {appointment.status === AppointmentStatus.SCHEDULED && (
                              <>
                                <button
                                  onClick={() => handleStartConsultation(appointment.id, appointment.isWalkIn)}
                                  className="inline-flex items-center px-2 py-1 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded"
                                  title="Start Consultation"
                                >
                                  <PlayIcon className="h-3 w-3 mr-1" />
                                  Start
                                </button>
                                <button
                                  onClick={() => handleMarkNoShow(appointment.id, appointment.isWalkIn)}
                                  className="inline-flex items-center px-2 py-1 text-xs font-medium text-white bg-red-500 hover:bg-red-600 rounded"
                                  title="Mark as No Show"
                                >
                                  <XMarkIcon className="h-3 w-3" />
                                </button>
                              </>
                            )}
                            {appointment.status === AppointmentStatus.CHECKED_IN && (
                              <>
                                <button
                                  onClick={() => handleStartConsultation(appointment.id, appointment.isWalkIn)}
                                  className="inline-flex items-center px-2 py-1 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded"
                                  title="Start Consultation"
                                >
                                  <PlayIcon className="h-3 w-3 mr-1" />
                                  Start
                                </button>
                                <button
                                  onClick={() => handleMarkNoShow(appointment.id, appointment.isWalkIn)}
                                  className="inline-flex items-center px-2 py-1 text-xs font-medium text-white bg-red-500 hover:bg-red-600 rounded"
                                  title="Mark as No Show"
                                >
                                  <XMarkIcon className="h-3 w-3" />
                                </button>
                              </>
                            )}
                            {appointment.status === AppointmentStatus.IN_PROGRESS && (() => {
                              const reassignment = myReferredOut.find((r) => r.sourceAppointmentId === appointment.id);
                              const isReferredOut = reassignment && (reassignment.status === ReassignmentStatus.REFERRED || reassignment.status === ReassignmentStatus.WITH_SECOND_DOCTOR);
                              const isSentBack = reassignment?.status === ReassignmentStatus.SENT_BACK;
                              const canCompleteOrReassign = !reassignment || isSentBack;
                              return (
                                <>
                                  {isSentBack && (
                                    <span className="inline-flex items-center px-2 py-1 text-xs font-medium text-amber-800 bg-amber-100 rounded" title={reassignment.secondDoctorNotes}>
                                      Sent back
                                    </span>
                                  )}
                                  {!patientHasScheduledFollowUp(appointment.patientId) && canCompleteOrReassign && (
                                    <button
                                      onClick={() => setFollowUpModal({ patientId: appointment.patientId, patientName: appointment.patientName, appointmentId: appointment.id })}
                                      className="inline-flex items-center px-2 py-1 text-xs font-medium text-white bg-amber-600 hover:bg-amber-700 rounded"
                                      title="Schedule follow-up"
                                    >
                                      <CalendarIcon className="h-3 w-3 mr-1" />
                                      Follow-up
                                    </button>
                                  )}
                                  {canCompleteOrReassign && (
                                    <button
                                      onClick={() => setCaseCompletionModal({ appointmentId: appointment.id, patientId: appointment.patientId, patientName: appointment.patientName })}
                                      className="inline-flex items-center px-2 py-1 text-xs font-medium text-white bg-green-600 hover:bg-green-700 rounded"
                                      title="Complete consultation (exit summary + bill)"
                                    >
                                      <CheckIcon className="h-3 w-3 mr-1" />
                                      Complete consultation
                                    </button>
                                  )}
                                  {canCompleteOrReassign && (
                                    <button
                                      onClick={() => setReassignModal({ appointmentId: appointment.id, patientName: appointment.patientName, currentStatus: appointment.queueStatus ?? 'In consultation' })}
                                      className="inline-flex items-center px-2 py-1 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded"
                                      title="Reassign case to another doctor"
                                    >
                                      Reassign
                                    </button>
                                  )}
                                  {(!appointment.queueStatus || !LAB_QUEUE_STATUSES.includes(appointment.queueStatus)) && canCompleteOrReassign && (
                                    <button
                                      onClick={() => handleCancelConsultation(appointment.id, appointment.isWalkIn)}
                                      className="inline-flex items-center px-2 py-1 text-xs font-medium text-white bg-red-500 hover:bg-red-600 rounded"
                                      title="Cancel consultation"
                                    >
                                      <XMarkIcon className="h-3 w-3 mr-1" />
                                      Cancel
                                    </button>
                                  )}
                                  {isReferredOut && (
                                    <span className="text-xs text-gray-500">Referred to Dr. {reassignment.toDoctorName}</span>
                                  )}
                                </>
                              );
                            })()}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Current Queue and Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Current Queue */}
        <Card
          title="Current Queue"
          action={
            <Link to="/doctor/queue" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
              Manage Queue →
            </Link>
          }
        >
          {currentQueue.length === 0 ? (
            <div className="text-center py-6">
              <QueueListIcon className="h-10 w-10 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-500">No patients waiting in queue</p>
            </div>
          ) : (
            <div className="space-y-3">
              {currentQueue.map((entry, index) => (
                <div
                  key={entry.id}
                  className={`flex items-center justify-between p-4 rounded-lg transition-colors ${
                    index === 0 
                      ? 'bg-primary-50 border-2 border-primary-200' 
                      : 'bg-gray-50 hover:bg-gray-100'
                  }`}
                >
                  <div className="flex items-center">
                    <span className={`text-2xl font-bold mr-4 ${
                      index === 0 ? 'text-primary-600' : 'text-gray-400'
                    }`}>
                      #{entry.queueNumber}
                    </span>
                    <div>
                      <p className="font-medium text-gray-900">{entry.patientName}</p>
                      <p className="text-sm text-gray-500">MRN: {entry.patientMrn}</p>
                      {entry.reasonForVisit && (
                        <p className="text-xs text-gray-400 mt-1 truncate max-w-[200px]">
                          {entry.reasonForVisit}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {index === 0 && (
                      <Badge variant="info" className="animate-pulse">Next</Badge>
                    )}
                    <button
                      type="button"
                      onClick={() => openPatientProfileInTab(entry.patientId, entry.patientName)}
                      className="text-xs text-primary-600 hover:text-primary-800"
                    >
                      View
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Day Summary */}
        <Card title={`Summary for ${format(selectedDate, 'MMM d')}`}>
          <div className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-gray-600">Total Scheduled</span>
              <span className="font-semibold text-gray-900">{appointments.length}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-gray-600">Checked In</span>
              <span className="font-semibold text-yellow-600">
                {sortedAppointments.filter(a => a.status === AppointmentStatus.CHECKED_IN).length}
              </span>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-gray-600">In Progress</span>
              <span className="font-semibold text-blue-600">
                {sortedAppointments.filter(a => a.status === AppointmentStatus.IN_PROGRESS).length}
              </span>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-gray-600">Completed</span>
              <span className="font-semibold text-green-600">{completedAppointments.length}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-gray-600">Cancelled/No Show</span>
              <span className="font-semibold text-red-600">
                {sortedAppointments.filter(a => 
                  a.status === AppointmentStatus.CANCELLED || a.status === AppointmentStatus.NO_SHOW
                ).length}
              </span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-gray-600">Pending</span>
              <span className="font-semibold text-blue-600">{scheduledAppointments.length}</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Lab order modal */}
      {labModal && (
        <LabOrderModal
          isOpen={!!labModal}
          onClose={() => setLabModal(null)}
          patientId={labModal.patientId}
          patientName={labModal.patientName}
          appointmentId={labModal.appointmentId}
          onSuccess={() => { fetchAppointmentsForDate(doctor!.id, selectedDate); setLabModal(null); }}
        />
      )}

      {/* Lab reports modal */}
      {labResultsModal && (
        <LabResultsModal
          isOpen={!!labResultsModal}
          onClose={() => setLabResultsModal(null)}
          patientId={labResultsModal.patientId}
          patientName={labResultsModal.patientName}
        />
      )}

      {/* Follow-up scheduler modal */}
      {followUpModal && (
        <FollowUpScheduler
          isOpen={!!followUpModal}
          onClose={() => setFollowUpModal(null)}
          patientId={followUpModal.patientId}
          patientName={followUpModal.patientName}
          currentAppointmentId={followUpModal.appointmentId}
          onSuccess={() => { fetchUpcomingAppointments(doctor!.id); setFollowUpModal(null); }}
        />
      )}

      {/* Case completion modal */}
      {caseCompletionModal && (
        <CaseCompletionModal
          isOpen={!!caseCompletionModal}
          onClose={() => setCaseCompletionModal(null)}
          appointmentId={caseCompletionModal.appointmentId}
          patientId={caseCompletionModal.patientId}
          patientName={caseCompletionModal.patientName}
          onSuccess={() => { fetchAppointmentsForDate(doctor!.id, selectedDate); setCaseCompletionModal(null); }}
        />
      )}

      {/* Reassign case modal */}
      {reassignModal && (
        <ReassignCaseModal
          isOpen={!!reassignModal}
          onClose={() => setReassignModal(null)}
          appointmentId={reassignModal.appointmentId}
          patientName={reassignModal.patientName}
          currentStatus={reassignModal.currentStatus}
          onSuccess={async () => {
            const list = await caseReassignmentService.getMyReferredOutCases().catch(() => []);
            setMyReferredOut(list);
            if (doctor) fetchAppointmentsForDate(doctor.id, selectedDate);
            setReassignModal(null);
          }}
        />
      )}
        </>
      )}
    </div>
  );
}
