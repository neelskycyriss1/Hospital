import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import PatientCardBook from '../patient/PatientCard';

import {
  UserIcon,
  ArrowLeftIcon,
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
  HeartIcon,
  DocumentTextIcon,
  PaperClipIcon,
  ClipboardDocumentListIcon,
  BeakerIcon,
  CalendarDaysIcon,
  ExclamationTriangleIcon,
  UserGroupIcon,
  PlayIcon,
  PlusCircleIcon,
} from '@heroicons/react/24/outline';
import { patientMedicalRecordService } from '../../services/patientMedicalRecordService';
import { doctorService } from '../../services/doctorService';
import { queueService } from '../../services/queueService';
import { appointmentService } from '../../services/appointmentService';
import { adminService } from '../../services/adminService';
import { departmentService } from '../../services/departmentService';
import { useAuthStore } from '../../context/authStore';
import { UserRole } from '../../types';
import { PatientFullProfile } from '../../types';
import type { Doctor, Department } from '../../types';
import Card from '../../components/common/Card';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LabOrderModal from '../../components/doctor/LabOrderModal';
import FollowUpScheduler from '../../components/doctor/FollowUpScheduler';
import toast from 'react-hot-toast';
import { QueueStatus, AppointmentStatus } from '../../types';

// Tab components
import ConsultationHistoryTab from './tabs/ConsultationHistoryTab';
import PatientNotesTab from './tabs/PatientNotesTab';
import PatientAttachmentsTab from './tabs/PatientAttachmentsTab';
import PatientPrescriptionsTab from './tabs/PatientPrescriptionsTab';
import PatientTreatmentPlansTab from './tabs/PatientTreatmentPlansTab';
import PatientDischargeSummariesTab from './tabs/PatientDischargeSummariesTab';
import PatientLabResultsTab from './tabs/PatientLabResultsTab';

type TabType = 'overview' | 'consultations' | 'notes' | 'attachments' | 'prescriptions' | 'lab-results' | 'treatment-plans' | 'discharge' | 'patient-card';
interface PatientProfileProps {
  patientIdOverride?: string;
  embedInTab?: boolean;
  onClose?: () => void;
}

export default function PatientProfile({ patientIdOverride, embedInTab, onClose }: PatientProfileProps) {
  const { patientId: paramPatientId } = useParams<{ patientId: string }>();
  const patientId = patientIdOverride ?? paramPatientId;
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [profile, setProfile] = useState<PatientFullProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [labModalOpen, setLabModalOpen] = useState(false);
  const [reassignModalOpen, setReassignModalOpen] = useState(false);
  const [reassignDepartmentId, setReassignDepartmentId] = useState('');
  const [reassignToDoctorId, setReassignToDoctorId] = useState('');
  const [reassignFromDoctorId, setReassignFromDoctorId] = useState('');
  const [reassignReason, setReassignReason] = useState('');
  const [reassignMoveAppointments, setReassignMoveAppointments] = useState(true);
  const [allDepartments, setAllDepartments] = useState<Department[]>([]);
  const [departmentDoctors, setDepartmentDoctors] = useState<Doctor[]>([]);
  const [reassignLoading, setReassignLoading] = useState(false);
  const [currentDoctor, setCurrentDoctor] = useState<Doctor | null>(null);
  const [triggerOpenForm, setTriggerOpenForm] = useState<{ notes: boolean; plans: boolean; attachments: boolean; discharge: boolean }>({
    notes: false,
    plans: false,
    attachments: false,
    discharge: false,
  });
  const [addConsultationModalOpen, setAddConsultationModalOpen] = useState(false);
  const [startConsultationLoading, setStartConsultationLoading] = useState(false);
  const [consultationRefreshTrigger, setConsultationRefreshTrigger] = useState(0);
  const [canStartConsultation, setCanStartConsultation] = useState<boolean | null>(null);
  const [allowOperations, setAllowOperations] = useState<boolean>(true);
  const [cancelAppointmentId, setCancelAppointmentId] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  useEffect(() => {
    const fetchProfile = async () => {
      if (!patientId) return;
      try {
        setLoading(true);
        const data = await patientMedicalRecordService.getPatientFullProfile(patientId);
        setProfile(data);
      } catch (error) {
        console.error('Error fetching patient profile:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [patientId]);

  const isAdmin = user?.role === UserRole.ADMIN;
  const isDoctor = user?.role === UserRole.DOCTOR;

  useEffect(() => {
    if (!patientId || !isDoctor) {
      setCanStartConsultation(null);
      return;
    }
    let cancelled = false;
    const today = format(new Date(), 'yyyy-MM-dd');
    (async () => {
      try {
        const doctor = await doctorService.getCurrentDoctor();
        const [queue, appointmentsToday, appointmentsPage] = await Promise.all([
          queueService.getDoctorQueue(doctor.id),
          appointmentService.getDoctorAppointmentsForDate(doctor.id, today),
          appointmentService.getDoctorAppointments(doctor.id, 0, 200),
        ]);
        if (cancelled) return;
        const allRelevant = (appointmentsPage.content || []).filter(
          (a) => a.patientId === patientId && (a.status === AppointmentStatus.SCHEDULED || a.status === AppointmentStatus.CHECKED_IN) && a.appointmentDate >= today
        );
        const inConsultation = queue.some((q) => q.patientId === patientId && q.status === QueueStatus.IN_CONSULTATION)
          || appointmentsToday.some((a) => a.patientId === patientId && a.status === AppointmentStatus.IN_PROGRESS);
        const startable = queue.some((q) => q.patientId === patientId && q.status === QueueStatus.CALLED)
          || appointmentsToday.some((a) => a.patientId === patientId && a.status === AppointmentStatus.CHECKED_IN);
        setCanStartConsultation(!inConsultation && startable);
        const scheduledOrWaiting = queue.some((q) => q.patientId === patientId && (q.status === QueueStatus.WAITING || q.status === QueueStatus.CALLED))
          || allRelevant.length > 0;
        setAllowOperations(inConsultation || !scheduledOrWaiting);
        const queueEntry = queue.find((q) => q.patientId === patientId);
        const apt = appointmentsToday.find((a) => a.patientId === patientId && (a.status === AppointmentStatus.SCHEDULED || a.status === AppointmentStatus.CHECKED_IN));
        const futureApt = allRelevant[0];
        const idToCancel = queueEntry?.appointmentId || apt?.id || futureApt?.id || null;
        setCancelAppointmentId(scheduledOrWaiting && !inConsultation ? idToCancel : null);
      } catch {
        if (!cancelled) {
          setCanStartConsultation(false);
          setAllowOperations(true);
          setCancelAppointmentId(null);
        }
      }
    })();
    return () => { cancelled = true; };
  }, [patientId, isDoctor]);

  useEffect(() => {
    if (!patientId || !isAdmin) return;
    let cancelled = false;
    const today = format(new Date(), 'yyyy-MM-dd');
    (async () => {
      try {
        const [queue, todayScheduled, upcoming] = await Promise.all([
          queueService.getAdminQueue(),
          appointmentService.getAdminTodayScheduled(),
          appointmentService.getAdminUpcomingAppointments(),
        ]);
        if (cancelled) return;
        const forPatient = queue.filter((q) => q.patientId === patientId);
        const inConsultation = forPatient.some((q) => q.status === QueueStatus.IN_CONSULTATION);
        const inQueueScheduledOrWaiting = forPatient.some((q) => q.status === QueueStatus.WAITING || q.status === QueueStatus.CALLED);
        const inTodayScheduledList = todayScheduled.some((a) => a.patientId === patientId && (a.status === AppointmentStatus.SCHEDULED || a.status === AppointmentStatus.CHECKED_IN));
        const inUpcoming = upcoming.filter((a) => a.patientId === patientId && (a.status === AppointmentStatus.SCHEDULED || a.status === AppointmentStatus.CHECKED_IN) && a.appointmentDate >= today);
        const scheduledOrWaiting = inQueueScheduledOrWaiting || inTodayScheduledList || inUpcoming.length > 0;
        setAllowOperations(inConsultation || !scheduledOrWaiting);
        const queueEntry = forPatient.find((q) => q.status === QueueStatus.WAITING || q.status === QueueStatus.CALLED);
        const scheduledApt = todayScheduled.find((a) => a.patientId === patientId && (a.status === AppointmentStatus.SCHEDULED || a.status === AppointmentStatus.CHECKED_IN));
        const upcomingApt = inUpcoming[0];
        const idToCancel = queueEntry?.appointmentId ?? scheduledApt?.id ?? upcomingApt?.id ?? null;
        setCancelAppointmentId(scheduledOrWaiting && !inConsultation ? idToCancel : null);
      } catch {
        if (!cancelled) {
          setAllowOperations(true);
          setCancelAppointmentId(null);
        }
      }
    })();
    return () => { cancelled = true; };
  }, [patientId, isAdmin]);

  const handleStartConsultation = async () => {
    if (!patientId) return;
    setStartConsultationLoading(true);
    try {
      const doctor = await doctorService.getCurrentDoctor();
      const queue = await queueService.getDoctorQueue(doctor.id);
      const calledEntry = queue.find((q) => q.patientId === patientId && q.status === QueueStatus.CALLED);
      if (calledEntry) {
        await queueService.startConsultation(calledEntry.id);
        setCanStartConsultation(false);
        toast.success('Consultation started');
        return;
      }
      const today = format(new Date(), 'yyyy-MM-dd');
      const appointments = await appointmentService.getDoctorAppointmentsForDate(doctor.id, today);
      const checkedInAppointment = appointments.find(
        (a) => a.patientId === patientId && a.status === AppointmentStatus.CHECKED_IN
      );
      if (checkedInAppointment) {
        await appointmentService.startConsultation(checkedInAppointment.id);
        setCanStartConsultation(false);
        toast.success('Consultation started');
        return;
      }
      toast.error('No appointment or queue entry found to start. Patient must be called (queue) or checked in (appointment) first.');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || 'Failed to start consultation');
    } finally {
      setStartConsultationLoading(false);
    }
  };

  useEffect(() => {
    if (!reassignModalOpen || !profile) return;
    const load = async () => {
      setReassignLoading(true);
      try {
        const depts = await departmentService.getAllDepartments();
        setAllDepartments(depts.filter((d) => d.isActive));
        setReassignReason('');
        setReassignMoveAppointments(true);
        setReassignToDoctorId('');
        if (isDoctor) {
          const doc = await doctorService.getCurrentDoctor();
          setCurrentDoctor(doc);
          setReassignFromDoctorId('');
          setReassignDepartmentId(doc?.departmentId || '');
        } else if (isAdmin && profile.assignedDoctors?.length) {
          const first = profile.assignedDoctors[0];
          setReassignFromDoctorId(first.doctorId);
          setReassignDepartmentId(first.departmentId || '');
        } else {
          setReassignDepartmentId('');
        }
      } catch {
        setAllDepartments([]);
        setReassignDepartmentId('');
      } finally {
        setReassignLoading(false);
      }
    };
    load();
  }, [reassignModalOpen, profile?.id, isAdmin, isDoctor, profile?.assignedDoctors]);

  useEffect(() => {
    if (!reassignModalOpen || !reassignDepartmentId) {
      setDepartmentDoctors([]);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const list = await doctorService.getDoctorsByDepartment(reassignDepartmentId);
        if (cancelled) return;
        if (isDoctor && currentDoctor) {
          setDepartmentDoctors(list.filter((d) => d.id !== currentDoctor.id));
        } else if (isAdmin) {
          setDepartmentDoctors(list.filter((d) => d.id !== reassignFromDoctorId));
        } else {
          setDepartmentDoctors(list);
        }
        setReassignToDoctorId('');
      } catch {
        if (!cancelled) setDepartmentDoctors([]);
      }
    })();
    return () => { cancelled = true; };
  }, [reassignModalOpen, reassignDepartmentId, isDoctor, isAdmin, currentDoctor?.id, reassignFromDoctorId]);

  const handleReassignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId || !reassignToDoctorId) return;
    setReassignLoading(true);
    try {
      if (isDoctor) {
        await patientMedicalRecordService.reassignPatient({
          patientId,
          toDoctorId: reassignToDoctorId,
          reason: reassignReason || undefined,
          moveUpcomingAppointments: reassignMoveAppointments,
        });
        toast.success('Patient reassigned successfully');
      } else if (isAdmin && reassignFromDoctorId) {
        await adminService.reassignPatient({
          patientId,
          fromDoctorId: reassignFromDoctorId,
          toDoctorId: reassignToDoctorId,
          reason: reassignReason || undefined,
          moveUpcomingAppointments: reassignMoveAppointments,
        });
        toast.success('Patient reassigned successfully');
      }
      setReassignModalOpen(false);
      const data = await patientMedicalRecordService.getPatientFullProfile(patientId);
      setProfile(data);
    } catch (err: unknown) {
      const ax = err as { response?: { data?: { message?: string } } };
      toast.error(ax.response?.data?.message || 'Reassign failed');
    } finally {
      setReassignLoading(false);
    }
  };
  const handleCancelAppointment = async () => {
    if (!cancelAppointmentId) return;
    if (!confirm('Cancel this appointment?')) return;
    setCancelling(true);
    try {
      await appointmentService.cancelAppointment(cancelAppointmentId, 'Cancelled from profile');
      toast.success('Appointment cancelled');
      setCancelAppointmentId(null);
      setAllowOperations(true);
      if (patientId) {
        const data = await patientMedicalRecordService.getPatientFullProfile(patientId);
        setProfile(data);
      }
    } catch (err: unknown) {
      const ax = err as { response?: { data?: { message?: string } } };
      toast.error(ax.response?.data?.message || 'Cancel failed');
    } finally {
      setCancelling(false);
    }
  };
  const tabs = [
    { id: 'overview' as TabType, label: 'Overview', icon: UserIcon },
    { id: 'consultations' as TabType, label: 'Consultation History', icon: CalendarDaysIcon },
    { id: 'notes' as TabType, label: 'Clinical Notes', icon: DocumentTextIcon },
    { id: 'attachments' as TabType, label: 'Attachments', icon: PaperClipIcon },
    { id: 'prescriptions' as TabType, label: 'Prescriptions', icon: ClipboardDocumentListIcon },
    { id: 'lab-results' as TabType, label: 'Lab Results', icon: BeakerIcon },
    { id: 'treatment-plans' as TabType, label: 'Treatment Plans', icon: ClipboardDocumentListIcon },
    { id: 'discharge' as TabType, label: 'Discharge', icon: CalendarDaysIcon },
    { id: 'patient-card' as TabType, label: 'Patient Card', icon: DocumentTextIcon },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Patient not found</p>
        <button
          onClick={embedInTab && onClose ? onClose : () => navigate('/doctor/patients')}
          className="mt-4 text-blue-600 hover:text-blue-800"
        >
          {embedInTab ? 'Close' : 'Back to patients'}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center gap-4">
        <button
          onClick={embedInTab && onClose ? onClose : () => navigate('/doctor/patients')}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          title={embedInTab ? 'Close tab' : 'Back to patients'}
        >
          <ArrowLeftIcon className="h-5 w-5 text-gray-600" />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">{profile.fullName}</h1>
          <p className="text-gray-600">MRN: {profile.medicalRecordNumber}</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
          {!allowOperations && cancelAppointmentId ? (
            <Button
              onClick={handleCancelAppointment}
              loading={cancelling}
              variant="outline"
              className="flex items-center gap-2"
            >
              Cancel appointment
            </Button>
          ) : (
            <>
              {isDoctor && canStartConsultation === true && (
                <Button
                  onClick={handleStartConsultation}
                  loading={startConsultationLoading}
                  className="flex items-center gap-2"
                  title="Start consultation (patient must be called or checked in)"
                >
                  <PlayIcon className="h-5 w-5" />
                  Start
                </Button>
              )}
              <Button
                onClick={() => {
                  setActiveTab('consultations');
                  setAddConsultationModalOpen(true);
                }}
                className="flex items-center gap-2"
              >
                <PlusCircleIcon className="h-5 w-5" />
                Add consultation history
              </Button>
              <Button
                onClick={() => setLabModalOpen(true)}
                className="flex items-center gap-2"
              >
                <BeakerIcon className="h-5 w-5" />
                Send to Lab
              </Button>
              <Button
                onClick={() => {
                  setActiveTab('treatment-plans');
                  setTriggerOpenForm((p) => ({ ...p, plans: true }));
                }}
                className="flex items-center gap-2"
              >
                <ClipboardDocumentListIcon className="h-5 w-5" />
                Add Treatment Plan
              </Button>
              <Button
                onClick={() => {
                  setActiveTab('notes');
                  setTriggerOpenForm((p) => ({ ...p, notes: true }));
                }}
                className="flex items-center gap-2"
              >
                <DocumentTextIcon className="h-5 w-5" />
                Add Clinical Note
              </Button>
              <Button
                onClick={() => {
                  setActiveTab('attachments');
                  setTriggerOpenForm((p) => ({ ...p, attachments: true }));
                }}
                className="flex items-center gap-2"
              >
                <PaperClipIcon className="h-5 w-5" />
                Upload Attachment
              </Button>
              <Button
                onClick={() => {
                  setActiveTab('discharge');
                  setTriggerOpenForm((p) => ({ ...p, discharge: true }));
                }}
                className="flex items-center gap-2"
              >
                <CalendarDaysIcon className="h-5 w-5" />
                New Discharge Summary
              </Button>
              {(isDoctor || isAdmin) && (
                <Button
                  onClick={() => setReassignModalOpen(true)}
                  className="flex items-center gap-2"
                >
                  <UserGroupIcon className="h-5 w-5" />
                  Reassign to another doctor
                </Button>
              )}
            </>
          )}
        </div>
        
      </div>

      {/* Patient Summary Card */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Basic Info */}
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center">
              <UserIcon className="h-8 w-8 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">{profile.fullName}</h3>
              <p className="text-sm text-gray-500">{profile.age} years old, {profile.gender}</p>
              {profile.bloodGroup && (
                <Badge variant="info" size="sm" className="mt-1">
                  Blood: {profile.bloodGroup}
                </Badge>
              )}
            </div>
          </div>

          {/* Contact Info */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-gray-700">Contact</h4>
            <div className="flex items-center text-sm text-gray-600">
              <EnvelopeIcon className="h-4 w-4 mr-2 text-gray-400" />
              {profile.email}
            </div>
            <div className="flex items-center text-sm text-gray-600">
              <PhoneIcon className="h-4 w-4 mr-2 text-gray-400" />
              {profile.phone}
            </div>
            {profile.address && (
              <div className="flex items-start text-sm text-gray-600">
                <MapPinIcon className="h-4 w-4 mr-2 mt-0.5 text-gray-400" />
                <span>{profile.address}, {profile.city}, {profile.state}</span>
              </div>
            )}
          </div>

          {/* Medical Info */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-gray-700">Medical History</h4>
            {profile.allergies ? (
              <div className="flex items-start text-sm">
                <ExclamationTriangleIcon className="h-4 w-4 mr-2 mt-0.5 text-red-500" />
                <div>
                  <span className="text-red-600 font-medium">Allergies:</span>
                  <p className="text-gray-600">{profile.allergies}</p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-500">No known allergies</p>
            )}
            {profile.chronicConditions && (
              <div className="flex items-start text-sm">
                <HeartIcon className="h-4 w-4 mr-2 mt-0.5 text-orange-500" />
                <div>
                  <span className="text-orange-600 font-medium">Chronic Conditions:</span>
                  <p className="text-gray-600">{profile.chronicConditions}</p>
                </div>
              </div>
            )}
          </div>

          {/* Emergency Contact */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-gray-700">Emergency Contact</h4>
            {profile.emergencyContactName ? (
              <>
                <p className="text-sm text-gray-600">{profile.emergencyContactName}</p>
                <p className="text-sm text-gray-600">{profile.emergencyContactPhone}</p>
              </>
            ) : (
              <p className="text-sm text-gray-500">Not provided</p>
            )}
          </div>
        </div>

        {/* Stats – clickable links to respective tabs */}
        <div className="mt-6 pt-6 border-t grid grid-cols-3 md:grid-cols-6 gap-4">
          {[
            { label: 'Appointments', value: profile.totalAppointments, tab: 'consultations' as TabType },
            { label: 'Prescriptions', value: profile.totalPrescriptions, tab: 'prescriptions' as TabType },
            { label: 'Lab Orders', value: profile.totalLabOrders, tab: 'lab-results' as TabType },
            { label: 'Notes', value: profile.totalNotes, tab: 'notes' as TabType },
            { label: 'Attachments', value: profile.totalAttachments, tab: 'attachments' as TabType },
            { label: 'Treatment Plans', value: profile.totalTreatmentPlans, tab: 'treatment-plans' as TabType },
          ].map((stat) => (
            <button
              key={stat.label}
              type="button"
              onClick={() => setActiveTab(stat.tab)}
              className="text-center hover:bg-gray-50 rounded-lg p-2 transition-colors group"
            >
              <p className="text-2xl font-bold text-blue-600 group-hover:text-blue-800 group-hover:underline">{stat.value}</p>
              <p className="text-xs text-gray-500 group-hover:text-gray-700">{stat.label}</p>
            </button>
          ))}
        </div>
      </Card>

      {/* Tabs – wrap to avoid horizontal scrollbar */}
      <div className="border-b border-gray-200">
        <nav className="flex flex-wrap gap-x-6 gap-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className="h-5 w-5" />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === 'overview' && (
          <OverviewTab profile={profile} onTabChange={setActiveTab} />
        )}
        {activeTab === 'consultations' && patientId && (
          <div className="space-y-4">
           {allowOperations && (
              <div className="flex justify-end">
                <Button
                  onClick={() => setAddConsultationModalOpen(true)}
                  className="flex items-center gap-2"
                >
                  <PlusCircleIcon className="h-5 w-5" />
                  Add consultation history
                </Button>
              </div>
            )}
            <ConsultationHistoryTab
              patientId={patientId}
              refreshTrigger={consultationRefreshTrigger}
            />
          </div>
        )}
          {activeTab === 'notes' && patientId && (
          <div className="space-y-4">
            {allowOperations && (
              <div className="flex justify-end">
               <Button
                onClick={() => setTriggerOpenForm((p) => ({ ...p, notes: true }))}
                className="flex items-center gap-2"
              >
                <DocumentTextIcon className="h-5 w-5" />
                Add Clinical Note
              </Button>
              </div>
            )}
            <PatientNotesTab
              patientId={patientId}
              triggerOpenForm={triggerOpenForm.notes}
              onFormOpened={() => setTriggerOpenForm((p) => ({ ...p, notes: false }))}
            />
          </div>
        )}
        {activeTab === 'attachments' && patientId && (
          <div className="space-y-4">
             {allowOperations && (
            <div className="flex justify-end">
              <Button
                onClick={() => setTriggerOpenForm((p) => ({ ...p, attachments: true }))}
                className="flex items-center gap-2"
              >
                <PaperClipIcon className="h-5 w-5" />
                Upload Attachment
              </Button>
            </div>
             )}
            <PatientAttachmentsTab
              patientId={patientId}
              triggerOpenUpload={triggerOpenForm.attachments}
              onUploadOpened={() => setTriggerOpenForm((p) => ({ ...p, attachments: false }))}
            />
          </div>
        )}
        {activeTab === 'prescriptions' && patientId && (
          <PatientPrescriptionsTab patientId={patientId} />
        )}
        {activeTab === 'lab-results' && patientId && (
          <div className="space-y-4">{allowOperations && (
            <div className="flex justify-end">
              <Button
                onClick={() => setLabModalOpen(true)}
                className="flex items-center gap-2"
              >
                <BeakerIcon className="h-5 w-5" />
                Send to Lab
              </Button>
            </div> )}
            <PatientLabResultsTab patientId={patientId} />
          </div>
        )}
        {activeTab === 'treatment-plans' && patientId && (
          <div className="space-y-4">
            {allowOperations && (
            <div className="flex justify-end">
             
              <Button
                onClick={() => setTriggerOpenForm((p) => ({ ...p, plans: true }))}
                className="flex items-center gap-2"
              >
                <ClipboardDocumentListIcon className="h-5 w-5" />
                Add Treatment Plan
              </Button>
            </div> )}
            <PatientTreatmentPlansTab
              patientId={patientId}
              triggerOpenForm={triggerOpenForm.plans}
              onFormOpened={() => setTriggerOpenForm((p) => ({ ...p, plans: false }))}
            />
          </div>
        )}
        {activeTab === 'discharge' && patientId && (
          <div className="space-y-4"> {allowOperations && (
            <div className="flex justify-end">
              <Button
                onClick={() => setTriggerOpenForm((p) => ({ ...p, discharge: true }))}
                className="flex items-center gap-2"
              >
                <CalendarDaysIcon className="h-5 w-5" />
                New Discharge Summary
              </Button>
            </div>)}
            <PatientDischargeSummariesTab
              patientId={patientId}
              triggerOpenForm={triggerOpenForm.discharge}
              onFormOpened={() => setTriggerOpenForm((p) => ({ ...p, discharge: false }))}
            />
          </div>
        )}
        {activeTab === 'patient-card' && patientId && (
          <div className="space-y-4">
            <PatientCardBook patientId={patientId} profile={profile} />
          </div>
        )}
      </div>

      {/* Lab Order Modal */}
      {labModalOpen && patientId && profile && (
        <LabOrderModal
          isOpen={labModalOpen}
          onClose={() => setLabModalOpen(false)}
          patientId={patientId}
          patientName={profile.fullName}
          onSuccess={() => setLabModalOpen(false)}
        />
      )}

      {/* Add consultation history – schedule appointment (reuses FollowUpScheduler) */}
      {addConsultationModalOpen && patientId && profile && (
        <FollowUpScheduler
          isOpen={addConsultationModalOpen}
          onClose={() => setAddConsultationModalOpen(false)}
          patientId={patientId}
          patientName={profile.fullName}
          onSuccess={() => {
            setConsultationRefreshTrigger((n) => n + 1);
            setAddConsultationModalOpen(false);
          }}
        />
      )}

      {reassignModalOpen && profile && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Reassign patient</h2>
            {reassignLoading && !allDepartments.length ? (
              <div className="flex justify-center py-8">
                <LoadingSpinner size="md" />
              </div>
            ) : (
              <form onSubmit={handleReassignSubmit} className="space-y-4">
                {isAdmin && profile.assignedDoctors?.length ? (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">From doctor</label>
                    <select
                      value={reassignFromDoctorId}
                      onChange={(e) => {
                        const id = e.target.value;
                        setReassignFromDoctorId(id);
                        const assigned = profile.assignedDoctors?.find((d) => d.doctorId === id);
                        if (assigned?.departmentId) setReassignDepartmentId(assigned.departmentId);
                      }}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500"
                      required
                    >
                      {profile.assignedDoctors.map((d) => (
                        <option key={d.doctorId} value={d.doctorId}>{d.doctorName} ({d.departmentName})</option>
                      ))}
                    </select>
                  </div>
                ) : isDoctor && currentDoctor && (
                  <p className="text-sm text-gray-600">Reassigning from you: <strong>{currentDoctor.firstName} {currentDoctor.lastName}</strong></p>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                  <select
                    value={reassignDepartmentId}
                    onChange={(e) => {
                      setReassignDepartmentId(e.target.value);
                      setReassignToDoctorId('');
                    }}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500"
                    required
                  >
                    <option value="">Select department</option>
                    {allDepartments.map((d) => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">To doctor</label>
                  <select
                    value={reassignToDoctorId}
                    onChange={(e) => setReassignToDoctorId(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500"
                    required
                    disabled={!reassignDepartmentId}
                  >
                    <option value="">
                      {reassignDepartmentId ? 'Select doctor' : 'Select department first'}
                    </option>
                    {(isAdmin ? departmentDoctors.filter((d) => d.id !== reassignFromDoctorId) : departmentDoctors).map((d) => (
                      <option key={d.id} value={d.id}>{d.firstName} {d.lastName} – {d.specialization}</option>
                    ))}
                  </select>
                  {reassignDepartmentId && departmentDoctors.length === 0 && !reassignLoading && (
                    <p className="text-xs text-amber-600 mt-1">No doctors in this department</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Reason (optional)</label>
                  <textarea
                    value={reassignReason}
                    onChange={(e) => setReassignReason(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500"
                    rows={2}
                    placeholder="e.g. Doctor unavailability"
                  />
                </div>
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={reassignMoveAppointments}
                    onChange={(e) => setReassignMoveAppointments(e.target.checked)}
                  />
                  Move upcoming appointments to new doctor
                </label>
                <div className="flex gap-2 justify-end pt-2">
                  <Button type="button" variant="outline" onClick={() => setReassignModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={reassignLoading || !reassignToDoctorId}>
                    {reassignLoading ? 'Reassigning…' : 'Reassign'}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// Overview Tab Component
function OverviewTab({ profile, onTabChange }: { profile: PatientFullProfile; onTabChange: (tab: TabType) => void }) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Recent Appointments */}
      <Card>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Appointments</h3>
        {(profile.recentAppointments?.length || 0) > 0 ? (
          <div className="space-y-3">
            {(profile.recentAppointments || []).slice(0, 5).map((apt) => (
              <div key={apt.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">
                    {format(new Date(apt.appointmentDate), 'MMM dd, yyyy')}
                  </p>
                  <p className="text-sm text-gray-500">{apt.startTime} - {apt.reasonForVisit || 'General checkup'}</p>
                </div>
                <Badge
                  variant={
                    apt.status === 'COMPLETED' ? 'success' :
                    apt.status === 'CANCELLED' ? 'danger' : 'info'
                  }
                >
                  {apt.status}
                </Badge>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">No appointments yet</p>
        )}
      </Card>

      {/* Recent Notes */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Recent Clinical Notes</h3>
          <button
            onClick={() => onTabChange('notes')}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            View All
          </button>
        </div>
        {(profile.recentNotes?.length || 0) > 0 ? (
          <div className="space-y-3">
            {(profile.recentNotes || []).slice(0, 3).map((note) => (
              <div key={note.id} className="p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-gray-900">{note.title || note.noteType}</span>
                  <span className="text-xs text-gray-500">
                    {format(new Date(note.createdAt), 'MMM dd, yyyy')}
                  </span>
                </div>
                <p className="text-sm text-gray-600 line-clamp-2">{note.content}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">No notes yet</p>
        )}
      </Card>

      {/* Recent Prescriptions */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Recent Prescriptions</h3>
          <button
            onClick={() => onTabChange('prescriptions')}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            View All
          </button>
        </div>
        {(profile.recentPrescriptions?.length || 0) > 0 ? (
          <div className="space-y-3">
            {(profile.recentPrescriptions || []).slice(0, 3).map((rx) => (
              <div key={rx.id} className="p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-gray-900">{rx.prescriptionNumber}</span>
                  <Badge variant={rx.status === 'ACTIVE' ? 'success' : 'secondary'}>
                    {rx.status}
                  </Badge>
                </div>
                <p className="text-sm text-gray-600">
                  {format(new Date(rx.prescriptionDate), 'MMM dd, yyyy')} - {rx.items.length} medication(s)
                </p>
                {rx.diagnosis && (
                  <p className="text-xs text-gray-500 mt-1">Diagnosis: {rx.diagnosis}</p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">No prescriptions yet</p>
        )}
      </Card>

      {/* Active Treatment Plans */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Active Treatment Plans</h3>
          <button
            onClick={() => onTabChange('treatment-plans')}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            View All
          </button>
        </div>
        {(profile.activeTreatmentPlans?.length || 0) > 0 ? (
          <div className="space-y-3">
            {(profile.activeTreatmentPlans || []).slice(0, 3).map((plan) => (
              <div key={plan.id} className="p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-gray-900">{plan.planName}</span>
                  <Badge variant="success">{plan.status}</Badge>
                </div>
                <p className="text-sm text-gray-600">{plan.diagnosis}</p>
                {plan.expectedEndDate && (
                  <p className="text-xs text-gray-500 mt-1">
                    Expected completion: {format(new Date(plan.expectedEndDate), 'MMM dd, yyyy')}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">No active treatment plans</p>
        )}
      </Card>

      {/* Assigned Doctors */}
      <Card className="lg:col-span-2">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Assigned Doctors</h3>
        {(profile.assignedDoctors?.length || 0) > 0 ? (
          <div className="grid gap-4 md:grid-cols-3">
            {(profile.assignedDoctors || []).map((doc) => (
              <div key={doc.doctorId} className="p-4 bg-gray-50 rounded-lg">
                <p className="font-medium text-gray-900">Dr. {doc.doctorName}</p>
                <p className="text-sm text-gray-600">{doc.specialization}</p>
                <p className="text-sm text-gray-500">{doc.departmentName}</p>
                <div className="mt-2 flex gap-2">
                  <Badge variant="secondary" size="sm">{doc.assignmentType}</Badge>
                  {doc.lastVisitDate && (
                    <span className="text-xs text-gray-500">
                      Last visit: {format(new Date(doc.lastVisitDate), 'MMM dd, yyyy')}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">No assigned doctors</p>
        )}
      </Card>
    </div>
  );
}
