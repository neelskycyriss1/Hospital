import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { doctorService } from '../../services/doctorService';
import { queueService } from '../../services/queueService';
import { appointmentService } from '../../services/appointmentService';
import { caseReassignmentService } from '../../services/caseReassignmentService';
import { QueueEntry, QueueStatus, AppointmentStatus, CaseReassignment, ReassignmentStatus } from '../../types';
import type { Appointment } from '../../types';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import FollowUpScheduler from '../../components/doctor/FollowUpScheduler';
import CaseCompletionModal from '../../components/doctor/CaseCompletionModal';
import ReassignCaseModal from '../../components/doctor/ReassignCaseModal';
import PatientProfile from './PatientProfile';
import { PhoneIcon, CalendarIcon, XMarkIcon } from '@heroicons/react/24/outline';
import TreatmentStageBadge from '../../components/doctor/TreatmentStageBadge';
import { getQueueStatusDisplayMessage } from '../../utils/queueStatusDisplay';

type PatientTab = { id: string; patientId: string; patientName: string };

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

export default function DoctorQueue() {
  const [queue, setQueue] = useState<QueueEntry[]>([]);
  const [upcomingAppointments, setUpcomingAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [followUpModal, setFollowUpModal] = useState<{ patientId: string; patientName: string; appointmentId?: string } | null>(null);
  const [caseCompletionModal, setCaseCompletionModal] = useState<{ appointmentId: string; patientId: string; patientName: string; queueId: string } | null>(null);
  const [reassignModal, setReassignModal] = useState<{ appointmentId: string; patientName: string; currentStatus: string } | null>(null);
  const [referredToMe, setReferredToMe] = useState<CaseReassignment[]>([]);
  const [myReferredOut, setMyReferredOut] = useState<CaseReassignment[]>([]);
  const [sendBackModal, setSendBackModal] = useState<CaseReassignment | null>(null);
  const [sendBackNotes, setSendBackNotes] = useState('');
  const [patientTabs, setPatientTabs] = useState<PatientTab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string>('queue');

  const openPatientProfileInTab = (patientId: string, patientName: string) => {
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
    if (activeTabId === tabId) setActiveTabId('queue');
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, []);

  // Call a specific patient from the waiting queue
  const handleCallPatient = async (queueId: string) => {
    setProcessingId(queueId);
    try {
      await queueService.callPatient(queueId);
      toast.success('Patient called!');
      fetchData();
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Failed to call patient');
    } finally {
      setProcessingId(null);
    }
  };

  const fetchData = async () => {
    try {
      const doctorData = await doctorService.getCurrentDoctor();
      const today = format(new Date(), 'yyyy-MM-dd');
      const [queueData, appointmentsPage, referredToMeList, myReferredOutList] = await Promise.all([
        queueService.getDoctorQueue(doctorData.id),
        appointmentService.getDoctorAppointments(doctorData.id, 0, 200),
        caseReassignmentService.getReferredToMe().catch(() => []),
        caseReassignmentService.getMyReferredOutCases().catch(() => []),
      ]);
      setQueue(queueData);
      setReferredToMe(referredToMeList);
      setMyReferredOut(myReferredOutList);
      const upcoming = (appointmentsPage.content || []).filter(
        (a) => a.status === AppointmentStatus.SCHEDULED && a.appointmentDate >= today
      ).sort((a, b) => a.appointmentDate.localeCompare(b.appointmentDate) || (a.startTime || '').localeCompare(b.startTime || ''));
      setUpcomingAppointments(upcoming);
    } catch (error) {
      console.error('Failed to fetch queue:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCallNext = async () => {
    setProcessingId('call-next');
    try {
      await queueService.callNextPatient();
      toast.success('Patient called!');
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to call next patient');
    } finally {
      setProcessingId(null);
    }
  };

  const handleStartConsultation = async (queueId: string) => {
    setProcessingId(queueId);
    try {
      await queueService.startConsultation(queueId);
      toast.success('Consultation started');
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to start consultation');
    } finally {
      setProcessingId(null);
    }
  };

  // const handleCompleteConsultation = async (queueId: string) => {
  //   setProcessingId(queueId);
  //   try {
  //     await queueService.completeConsultation(queueId);
  //     toast.success('Consultation completed');
  //     fetchData();
  //   } catch (error: any) {
  //     toast.error(error.response?.data?.message || 'Failed to complete consultation');
  //   } finally {
  //     setProcessingId(null);
  //   }
  // };

  const handleCancel = async (queueId: string) => {
    if (!confirm('Cancel this consultation?')) return;
    setProcessingId(queueId);
    try {
      await queueService.skipPatient(queueId, 'Cancelled');
      toast.success('Consultation cancelled');
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to cancel');
    } finally {
      setProcessingId(null);
    }
  };

  const handlePatientNotAvailable = async (queueId: string) => {
    setProcessingId(queueId);
    try {
      await queueService.patientNotAvailable(queueId);
      toast.success('Patient moved back to waiting queue');
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to move patient back');
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const waitingQueue = queue.filter((q) => q.status === QueueStatus.WAITING);
  const inLabQueue = queue.filter((q) =>
    q.status === QueueStatus.SENT_TO_LAB ||
    q.status === QueueStatus.LAB_SAMPLE_COLLECTED ||
    q.status === QueueStatus.LAB_IN_PROGRESS
  );
  const currentPatients = queue
    .filter(
      (q) =>
        q.status === QueueStatus.CALLED ||
        q.status === QueueStatus.IN_CONSULTATION ||
        q.status === QueueStatus.LAB_REPORTS_READY
    )
    .sort((a, b) => a.queueNumber - b.queueNumber);

  const patientHasScheduledFollowUp = (patientId: string) =>
    upcomingAppointments.some(
      (a) => a.patientId === patientId && /follow-up|follow up/i.test(a.reasonForVisit || '')
    );

  /** True when reason indicates this is a follow-up visit (e.g. queue entry on the day patient came for follow-up). */
  const isFollowUpVisit = (reasonForVisit?: string | null) =>
    !!reasonForVisit && /follow-up|follow up/i.test(reasonForVisit);

  const completedQueue = queue.filter(
    (q) => q.status === QueueStatus.COMPLETED || q.status === QueueStatus.SKIPPED
  );

  const referredOutQueue = queue.filter((q) => q.status === QueueStatus.REFERRED_OUT);

  const activePatientTab = patientTabs.find((t) => t.id === activeTabId);

  return (
    <div className="space-y-6">
      {patientTabs.length > 0 && (
        <div className="flex items-center gap-1 border-b border-gray-200 overflow-x-auto pb-px">
          <button
            type="button"
            onClick={() => setActiveTabId('queue')}
            className={`px-4 py-2.5 rounded-t-lg border border-b-0 whitespace-nowrap font-medium ${
              activeTabId === 'queue'
                ? 'bg-white border-gray-300 text-primary-600'
                : 'bg-gray-50 border-transparent text-gray-600 hover:bg-gray-100'
            }`}
          >
            Patient Queue
          </button>
          {patientTabs.map((tab) => (
            <div
              key={tab.id}
              className={`flex items-center gap-1 px-4 py-2.5 rounded-t-lg border border-b-0 whitespace-nowrap font-medium ${
                activeTabId === tab.id
                  ? 'bg-white border-gray-300 text-primary-600'
                  : 'bg-gray-50 border-transparent text-gray-600 hover:bg-gray-100'
              }`}
            >
              <button type="button" onClick={() => setActiveTabId(tab.id)}>
                Patient: {tab.patientName}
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
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Patient Queue</h1>
        <Button
          onClick={handleCallNext}
          loading={processingId === 'call-next'}
          disabled={!waitingQueue.length}
        >
          Call Next Patient
        </Button>
      </div>

      {/* Referred to me */}
      {referredToMe.length > 0 && (
        <Card title={`Referred to me (${referredToMe.length})`} className="border-l-4 border-amber-500">
          <p className="text-sm text-gray-600 mb-3">Cases referred from another doctor. Open profile to consult, then Complete or Send back with notes.</p>
          <div className="space-y-3">
            {referredToMe.map((r) => (
              <div key={r.id} className="flex items-center justify-between p-3 bg-amber-50 rounded-lg border border-amber-200">
                <div>
                  <p className="font-medium text-gray-900">{r.patientName} {r.patientMrn && `(${r.patientMrn})`}</p>
                  <p className="text-sm text-gray-600">From Dr. {r.fromDoctorName} · {r.reasonForReassignment}</p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="primary" onClick={() => openPatientProfileInTab(r.patientId!, r.patientName!)}>
                    Open profile
                  </Button>
                  <Button
                    size="sm"
                    variant="success"
                    onClick={() =>
                      setCaseCompletionModal({
                        appointmentId: r.referredAppointmentId,
                        patientId: r.patientId!,
                        patientName: r.patientName!,
                        queueId: r.referredQueueId,
                      })
                    }
                  >
                    Complete
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => setSendBackModal(r)}>
                    Send back
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Current Patient(s) – called, in consultation, or in consultation with lab reports ready */}
      {currentPatients.length > 0 && (
        <Card title={currentPatients.length === 1 ? 'Current Patient' : `Current Patients (${currentPatients.length})`} className="border-l-4 border-primary-500">
          <div className="space-y-4">
            {currentPatients.map((patient) => (
              <div key={patient.id} className="flex items-start justify-between p-3 bg-primary-50/50 rounded-lg border border-primary-100">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl font-bold text-primary-600">
                      #{patient.queueNumber}
                    </span>
                    {patient.status === QueueStatus.LAB_REPORTS_READY && patient.activeTreatmentStageSummary ? (
                      <Badge variant="success">In consultation</Badge>
                    ) : (
                      getStatusBadge(patient.status)
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-1">
                    {getQueueStatusDisplayMessage(patient)}
                  </p>
                  <p className="text-lg font-medium text-gray-900 flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => openPatientProfileInTab(patient.patientId, patient.patientName)}
                      className="text-primary-600 hover:text-primary-700 hover:underline"
                    >
                      {patient.patientName}
                    </button>
                    {isFollowUpVisit(patient.reasonForVisit) && (
                      <Badge variant="primary" className="text-xs">Follow-up</Badge>
                    )}
                  </p>
                  <p className="text-gray-500 text-sm">
                    MRN:{' '}
                    <button
                      type="button"
                      onClick={() => openPatientProfileInTab(patient.patientId, patient.patientName)}
                      className="text-primary-600 hover:text-primary-700 hover:underline"
                    >
                      {patient.patientMrn}
                    </button>
                  </p>
                  {patient.reasonForVisit && (
                    <p className="text-gray-600 mt-1 text-sm">
                      <strong>Reason:</strong> {patient.reasonForVisit}
                    </p>
                  )}
                  {myReferredOut.some((r) => r.status === ReassignmentStatus.SENT_BACK && r.sourceAppointmentId === patient.appointmentId) && (
                    (() => {
                      const sentBack = myReferredOut.find((r) => r.status === ReassignmentStatus.SENT_BACK && r.sourceAppointmentId === patient.appointmentId);
                      return sentBack ? (
                        <div className="mt-2 p-2 bg-amber-50 border border-amber-200 rounded text-sm">
                          <strong>Sent back by Dr. {sentBack.toDoctorName}:</strong> {sentBack.secondDoctorNotes}
                        </div>
                      ) : null;
                    })()
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  {patient.status === QueueStatus.CALLED && (
                    <>
                      <Button
                        size="sm"
                        onClick={() => handleStartConsultation(patient.id)}
                        loading={processingId === patient.id}
                      >
                        Start Consultation
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handlePatientNotAvailable(patient.id)}
                        loading={processingId === patient.id}
                      >
                        Patient Not Available
                      </Button>
                    </>
                  )}
                  {patient.status === QueueStatus.IN_CONSULTATION && (
                    <>
                      {!patientHasScheduledFollowUp(patient.patientId) && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() =>
                            setFollowUpModal({
                              patientId: patient.patientId,
                              patientName: patient.patientName,
                              appointmentId: patient.appointmentId,
                            })
                          }
                        >
                          Follow-up
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          setReassignModal({
                            appointmentId: patient.appointmentId!,
                            patientName: patient.patientName,
                            currentStatus: 'In consultation',
                          })
                        }
                      >
                        Reassign
                      </Button>
                      <Button
                        size="sm"
                        variant="success"
                        onClick={() =>
                          setCaseCompletionModal({
                            appointmentId: patient.appointmentId!,
                            patientId: patient.patientId,
                            patientName: patient.patientName,
                            queueId: patient.id,
                          })
                        }
                      >
                        Complete consultation
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleCancel(patient.id)}
                        loading={processingId === patient.id}
                      >
                        Cancel
                      </Button>
                    </>
                  )}
                  {patient.status === QueueStatus.LAB_REPORTS_READY && (
                    <>
                      {!patientHasScheduledFollowUp(patient.patientId) && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() =>
                            setFollowUpModal({
                              patientId: patient.patientId,
                              patientName: patient.patientName,
                              appointmentId: patient.appointmentId,
                            })
                          }
                        >
                          Follow-up
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          setReassignModal({
                            appointmentId: patient.appointmentId!,
                            patientName: patient.patientName,
                            currentStatus: 'Lab reports ready',
                          })
                        }
                      >
                        Reassign
                      </Button>
                      <Button
                        size="sm"
                        variant="success"
                        onClick={() =>
                          setCaseCompletionModal({
                            appointmentId: patient.appointmentId,
                            patientId: patient.patientId,
                            patientName: patient.patientName,
                            queueId: patient.id,
                          })
                        }
                      >
                        Complete consultation
                      </Button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Referred out */}
      {referredOutQueue.length > 0 && (
        <Card title={`Referred out (${referredOutQueue.length})`} className="border-l-4 border-gray-400">
          <p className="text-sm text-gray-600 mb-3">Cases you referred to another doctor. They will close here when the other doctor completes, or reappear here if sent back.</p>
          <div className="space-y-2">
            {referredOutQueue.map((entry) => {
              const reassignment = myReferredOut.find((r) => r.sourceAppointmentId === entry.appointmentId);
              return (
                <div key={entry.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <button
                      type="button"
                      onClick={() => openPatientProfileInTab(entry.patientId, entry.patientName)}
                      className="font-medium text-primary-600 hover:underline"
                    >
                      #{entry.queueNumber} – {entry.patientName}
                    </button>
                    <p className="text-xs text-gray-500">
                      {reassignment ? `Referred to Dr. ${reassignment.toDoctorName}: ${reassignment.reasonForReassignment}` : 'Referred out'}
                    </p>
                  </div>
                  {getStatusBadge(entry.status)}
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Upcoming – future scheduled appointments (today and later, not yet checked in) */}
      <Card title={`Upcoming (${upcomingAppointments.length})`}>
        {upcomingAppointments.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No upcoming appointments (scheduled for today or a future date, not checked in)</p>
        ) : (
          <div className="space-y-3">
            {upcomingAppointments.map((apt) => (
              <div
                key={apt.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <CalendarIcon className="h-5 w-5 text-gray-400" />
                  <div>
                    <button
                      type="button"
                      onClick={() => openPatientProfileInTab(apt.patientId, apt.patientName)}
                      className="font-medium text-primary-600 hover:text-primary-800 hover:underline text-left"
                    >
                      {apt.patientName}
                    </button>
                    <button
                      type="button"
                      onClick={() => openPatientProfileInTab(apt.patientId, apt.patientName)}
                      className="block text-sm text-primary-600 hover:underline font-mono text-left"
                    >
                      MRN: {apt.patientMrn}
                    </button>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {apt.appointmentDate} · {apt.startTime} – {apt.endTime}
                      {apt.reasonForVisit && ` · ${apt.reasonForVisit}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {isFollowUpVisit(apt.reasonForVisit) ? (
                    <Badge variant="primary">Follow-up</Badge>
                  ) : (
                    <Badge variant="info">Scheduled</Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Waiting Queue */}
      <Card title={`Waiting (${waitingQueue.length})`}>
        {waitingQueue.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No patients waiting</p>
        ) : (
          <div className="space-y-3">
            {waitingQueue.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center">
                  <span className="text-2xl font-bold text-gray-400 mr-4">
                    #{entry.queueNumber}
                  </span>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => openPatientProfileInTab(entry.patientId, entry.patientName)}
                        className="font-medium text-primary-600 hover:underline text-left"
                      >
                        {entry.patientName}
                      </button>
                      {isFollowUpVisit(entry.reasonForVisit) && (
                        <Badge variant="primary" className="text-xs">Follow-up</Badge>
                      )}
                    </div>
                    <TreatmentStageBadge summary={entry.activeTreatmentStageSummary} />
                    {entry.reasonForVisit && (
                      <p className="text-xs text-gray-400 mt-1 truncate max-w-[200px]">
                        {entry.reasonForVisit}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-sm text-gray-500">
                      Checked in: {new Date(entry.checkInTime).toLocaleTimeString()}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => handleCallPatient(entry.id)}
                    loading={processingId === entry.id}
                    title="Call this patient"
                  >
                    <PhoneIcon className="h-4 w-4 mr-1" />
                    Call
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* In Lab */}
      {inLabQueue.length > 0 && (
        <Card title={`In Lab (${inLabQueue.length})`}>
          <div className="space-y-2">
            {inLabQueue.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between p-3 bg-blue-50 rounded-lg"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => openPatientProfileInTab(entry.patientId, entry.patientName)}
                      className="font-medium text-primary-600 hover:underline"
                    >
                      #{entry.queueNumber} - {entry.patientName}
                    </button>
                    {isFollowUpVisit(entry.reasonForVisit) && (
                      <Badge variant="primary" className="text-xs">Follow-up</Badge>
                    )}
                  </div>
                  <TreatmentStageBadge summary={entry.activeTreatmentStageSummary} />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">{getQueueStatusDisplayMessage(entry)}</span>
                  {getStatusBadge(entry.status)}
                  {!patientHasScheduledFollowUp(entry.patientId) && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        setFollowUpModal({
                          patientId: entry.patientId,
                          patientName: entry.patientName,
                          appointmentId: entry.appointmentId,
                        })
                      }
                      title="Schedule follow-up (e.g. come back for results)"
                    >
                      Follow-up
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Completed Today */}
      <Card title={`Completed Today (${completedQueue.length})`}>
        {completedQueue.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No consultations completed yet</p>
        ) : (
          <div className="space-y-2">
            {completedQueue.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => openPatientProfileInTab(entry.patientId, entry.patientName)}
                    className="font-medium text-primary-600 hover:underline"
                  >
                    #{entry.queueNumber} - {entry.patientName}
                  </button>
                  <TreatmentStageBadge summary={entry.activeTreatmentStageSummary} />
                </div>
                <div className="flex items-center gap-2">
                  {getStatusBadge(entry.status)}
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => openPatientProfileInTab(entry.patientId, entry.patientName)}
                  >
                    Profile
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

    </>
      )}

      {followUpModal && (
        <FollowUpScheduler
          isOpen={!!followUpModal}
          onClose={() => setFollowUpModal(null)}
          patientId={followUpModal.patientId}
          patientName={followUpModal.patientName}
          currentAppointmentId={followUpModal.appointmentId}
          onSuccess={() => {
            fetchData();
            setFollowUpModal(null);
          }}
        />
      )}
      {caseCompletionModal && (
        <CaseCompletionModal
          isOpen={!!caseCompletionModal}
          onClose={() => setCaseCompletionModal(null)}
          appointmentId={caseCompletionModal.appointmentId}
          patientId={caseCompletionModal.patientId}
          patientName={caseCompletionModal.patientName}
          onSuccess={async () => {
            try {
              await queueService.completeConsultation(caseCompletionModal.queueId);
              fetchData();
            } catch (_) {
              fetchData();
            }
            setCaseCompletionModal(null);
          }}
        />
      )}
      {reassignModal && (
        <ReassignCaseModal
          isOpen={!!reassignModal}
          onClose={() => setReassignModal(null)}
          appointmentId={reassignModal.appointmentId}
          patientName={reassignModal.patientName}
          currentStatus={reassignModal.currentStatus}
          onSuccess={() => {
            fetchData();
            setReassignModal(null);
          }}
        />
      )}
      {sendBackModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Send case back to Dr. {sendBackModal.fromDoctorName}</h3>
            <p className="text-sm text-gray-600 mb-4">Add your notes so the referring doctor can decide next steps.</p>
            <textarea
              value={sendBackNotes}
              onChange={(e) => setSendBackNotes(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:ring-2 focus:ring-primary-500 mb-4"
              rows={4}
              placeholder="Your findings, recommendations, reason for sending back..."
              required
            />
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => { setSendBackModal(null); setSendBackNotes(''); }}>
                Cancel
              </Button>
              <Button
                disabled={!sendBackNotes.trim()}
                onClick={async () => {
                  try {
                    await caseReassignmentService.sendBackToFirstDoctor(sendBackModal.referredAppointmentId, { notes: sendBackNotes });
                    toast.success('Case sent back to referring doctor');
                    fetchData();
                    setSendBackModal(null);
                    setSendBackNotes('');
                  } catch (err: unknown) {
                    const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
                    toast.error(msg || 'Failed to send back');
                  }
                }}
              >
                Send back
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
