import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { appointmentService } from '../../services/appointmentService';
import { Appointment, AppointmentStatus } from '../../types';
import { C } from '../../utils/uiConstants';
import Icon from '../../components/ui/Icon';
import RichButton from '../../components/ui/RichButton';
import RichCard from '../../components/ui/RichCard';
import { Badge, StatCard, EmptyState } from '../../components/ui/SharedUI';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const STATUS_STYLES: Record<string, { bg: string; color: string; bar: string; label: string }> = {
  [AppointmentStatus.SCHEDULED]: { bg: '#DBEAFE', color: '#1D4ED8', bar: '#1E40AF', label: 'Scheduled' },
  [AppointmentStatus.CHECKED_IN]: { bg: '#D1FAE5', color: '#065F46', bar: '#10B981', label: 'Checked In' },
  [AppointmentStatus.IN_PROGRESS]: { bg: '#DBEAFE', color: '#1D4ED8', bar: '#1E40AF', label: 'In Progress' },
  [AppointmentStatus.COMPLETED]: { bg: '#F1F5F9', color: '#475569', bar: '#94A3B8', label: 'Completed' },
  [AppointmentStatus.CANCELLED]: { bg: '#FEE2E2', color: '#991B1B', bar: '#EF4444', label: 'Cancelled' },
  [AppointmentStatus.NO_SHOW]: { bg: '#FEF3C7', color: '#92400E', bar: '#F59E0B', label: 'No Show' },
};

function getStatusStyle(status: AppointmentStatus) {
  return STATUS_STYLES[status] || { bg: '#F1F5F9', color: '#475569', bar: '#94A3B8', label: status };
}

export default function MyAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>('upcoming');

  const fetchAppointments = async () => {
    try {
      const data = await appointmentService.getMyAppointments(0, 50);
      setAppointments(data.content);
    } catch (error) {
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleCheckIn = async (appointmentId: string) => {
    setProcessingId(appointmentId);
    try {
      await appointmentService.checkIn(appointmentId);
      toast.success('Checked in successfully!');
      fetchAppointments();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Check-in failed');
    } finally {
      setProcessingId(null);
    }
  };

  const handleCancel = async (appointmentId: string) => {
    if (!confirm('Are you sure you want to cancel this appointment?')) return;
    setProcessingId(appointmentId);
    try {
      await appointmentService.cancelAppointment(appointmentId, 'Cancelled by patient');
      toast.success('Appointment cancelled');
      fetchAppointments();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Cancellation failed');
    } finally {
      setProcessingId(null);
    }
  };

  const upcomingAppointments = appointments.filter(
    (a) => a.status === AppointmentStatus.SCHEDULED || a.status === AppointmentStatus.CHECKED_IN
  );
  const pastAppointments = appointments.filter(
    (a) =>
      a.status === AppointmentStatus.COMPLETED ||
      a.status === AppointmentStatus.CANCELLED ||
      a.status === AppointmentStatus.NO_SHOW
  );

  const scheduledCount = appointments.filter((a) => a.status === AppointmentStatus.SCHEDULED).length;
  const checkedInCount = appointments.filter((a) => a.status === AppointmentStatus.CHECKED_IN).length;
  const completedCount = appointments.filter((a) => a.status === AppointmentStatus.COMPLETED).length;
  const cancelledCount = appointments.filter((a) => a.status === AppointmentStatus.CANCELLED).length;

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 256 }}>
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const activeList = activeTab === 'upcoming' ? upcomingAppointments : pastAppointments;

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: C.text }}>My Appointments</h1>
        <p style={{ margin: '4px 0 0', fontSize: 13, color: C.textMuted }}>
          View and manage all your upcoming and past appointments
        </p>
      </div>

      {/* Summary Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: 12,
          marginBottom: 24,
        }}
      >
        <StatCard label="Scheduled" value={scheduledCount} iconName="calendar" color="#1D4ED8" bg="#DBEAFE" />
        <StatCard label="Checked In" value={checkedInCount} iconName="check" color="#065F46" bg="#D1FAE5" />
        <StatCard label="Completed" value={completedCount} iconName="shield" color="#475569" bg="#F1F5F9" />
        <StatCard label="Cancelled" value={cancelledCount} iconName="x" color="#991B1B" bg="#FEE2E2" />
      </div>

      {/* Tabs */}
      <div
        style={{
          display: 'inline-flex',
          background: '#F1F5F9',
          borderRadius: 12,
          padding: 4,
          marginBottom: 20,
        }}
      >
        {(['upcoming', 'past'] as const).map((tab) => {
          const isActive = activeTab === tab;
          const count = tab === 'upcoming' ? upcomingAppointments.length : pastAppointments.length;
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '8px 20px',
                borderRadius: 10,
                border: 'none',
                cursor: 'pointer',
                fontSize: 13,
                fontWeight: 700,
                fontFamily: 'inherit',
                background: isActive ? '#fff' : 'transparent',
                color: isActive ? C.primary : C.textMuted,
                boxShadow: isActive ? '0 2px 8px rgba(0,0,0,.08)' : 'none',
                transition: 'all .2s',
              }}
            >
              {tab === 'upcoming' ? 'Upcoming' : 'Past'} ({count})
            </button>
          );
        })}
      </div>

      {/* Appointment List */}
      {activeList.length === 0 ? (
        <RichCard style={{ padding: 24 }}>
          <EmptyState
            iconName="calendar"
            title={activeTab === 'upcoming' ? 'No upcoming appointments' : 'No past appointments'}
            subtitle={
              activeTab === 'upcoming'
                ? 'Book an appointment to get started'
                : 'Your completed appointments will appear here'
            }
          />
        </RichCard>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {activeList.map((appointment) => {
            const ss = getStatusStyle(appointment.status);
            const isPast = activeTab === 'past';

            return (
              <RichCard
                key={appointment.id}
                style={{
                  padding: 0,
                  overflow: 'hidden',
                  opacity: isPast ? 0.8 : 1,
                }}
              >
                <div style={{ display: 'flex' }}>
                  {/* Left Color Bar */}
                  <div style={{ width: 5, flexShrink: 0, background: ss.bar, borderRadius: '16px 0 0 16px' }} />

                  <div style={{ flex: 1, padding: '16px 20px' }}>
                    {/* Top row: doctor info + status badge */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        gap: 12,
                        marginBottom: 12,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        {/* Doctor avatar */}
                        <div
                          style={{
                            width: 44,
                            height: 44,
                            borderRadius: 12,
                            background: ss.bg,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <Icon name="user" size={22} color={ss.color} />
                        </div>
                        <div>
                          <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: C.text }}>
                            Dr. {appointment.doctorName}
                          </p>
                          <p style={{ margin: '2px 0 0', fontSize: 12, color: C.textMuted }}>
                            {appointment.doctorSpecialization}
                          </p>
                          <Badge bg={C.primaryLight} color={C.primary} style={{ marginTop: 4 }}>
                            {appointment.departmentName}
                          </Badge>
                        </div>
                      </div>
                      <Badge bg={ss.bg} color={ss.color}>
                        {ss.label}
                      </Badge>
                    </div>

                    {/* Meta info row */}
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 16,
                        padding: '10px 14px',
                        background: C.bg,
                        borderRadius: 10,
                        marginBottom: isPast ? 0 : 12,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Icon name="calendar" size={14} color={C.textMuted} />
                        <span style={{ fontSize: 12, fontWeight: 600, color: C.textMuted }}>
                          {appointment.appointmentDate}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Icon name="clock" size={14} color={C.textMuted} />
                        <span style={{ fontSize: 12, fontWeight: 600, color: C.textMuted }}>
                          {appointment.startTime} – {appointment.endTime}
                        </span>
                      </div>
                      {appointment.queueNumber && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <Icon name="queue" size={14} color={C.textMuted} />
                          <span style={{ fontSize: 12, fontWeight: 600, color: C.textMuted }}>
                            Queue #{appointment.queueNumber}
                          </span>
                        </div>
                      )}
                      {appointment.reasonForVisit && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <Icon name="fileText" size={14} color={C.textMuted} />
                          <span style={{ fontSize: 12, fontWeight: 600, color: C.textMuted }}>
                            {appointment.reasonForVisit}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Action buttons (upcoming only) */}
                    {!isPast && appointment.status === AppointmentStatus.SCHEDULED && (
                      <div style={{ display: 'flex', gap: 10 }}>
                        <RichButton
                          variant="success"
                          size="sm"
                          iconLeft="check"
                          loading={processingId === appointment.id}
                          onClick={() => handleCheckIn(appointment.id)}
                        >
                          Check In
                        </RichButton>
                        <RichButton
                          variant="danger"
                          size="sm"
                          iconLeft="x"
                          loading={processingId === appointment.id}
                          onClick={() => handleCancel(appointment.id)}
                        >
                          Cancel
                        </RichButton>
                      </div>
                    )}
                  </div>
                </div>
              </RichCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
