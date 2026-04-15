import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { useUser } from '../../context/authStore';
import { patientService } from '../../services/patientService';
import { appointmentService } from '../../services/appointmentService';
import { labService } from '../../services/labService';
import { Patient, Appointment, AppointmentStatus, LabOrder, LabOrderStatus } from '../../types';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { C } from '../../utils/uiConstants';
import Icon from '../../components/ui/Icon';
import RichButton from '../../components/ui/RichButton';
import RichCard from '../../components/ui/RichCard';
import { Badge, StatCard, EmptyState } from '../../components/ui/SharedUI';

const quickActions = [
  { name: 'Book Appointment', href: '/patient/book-appointment', icon: 'calendar', color: '#6366F1', bg: 'linear-gradient(135deg,#EEF2FF,#C7D2FE)' },
  { name: 'My Appointments', href: '/patient/appointments', icon: 'appointments', color: '#059669', bg: 'linear-gradient(135deg,#ECFDF5,#D1FAE5)' },
  { name: 'Lab Reports', href: '/patient/lab-reports', icon: 'lab', color: '#7C3AED', bg: 'linear-gradient(135deg,#F5F3FF,#EDE9FE)' },
  { name: 'Prescriptions', href: '/patient/prescriptions', icon: 'prescription', color: '#0891B2', bg: 'linear-gradient(135deg,#ECFEFF,#CFFAFE)' },
  { name: 'Treatment Plans', href: '/patient/treatment-plans', icon: 'treatment', color: '#D97706', bg: 'linear-gradient(135deg,#FFFBEB,#FEF3C7)' },
  { name: 'Payments', href: '/patient/payments', icon: 'payment', color: '#DC2626', bg: 'linear-gradient(135deg,#FFF5F5,#FEE2E2)' },
  { name: 'Hospital Stays', href: '/patient/admissions', icon: 'hospital', color: '#6D28D9', bg: 'linear-gradient(135deg,#FAF5FF,#F3E8FF)' },
  { name: 'Queue Status', href: '/patient/queue', icon: 'queue', color: '#65A30D', bg: 'linear-gradient(135deg,#F7FEE7,#ECFCCB)' },
];

const getStatusStyle = (status: AppointmentStatus) => {
  switch (status) {
    case AppointmentStatus.SCHEDULED: return { bg: '#DBEAFE', color: '#1D4ED8' };
    case AppointmentStatus.CHECKED_IN: return { bg: '#D1FAE5', color: '#065F46' };
    case AppointmentStatus.IN_PROGRESS: return { bg: '#FEF3C7', color: '#92400E' };
    case AppointmentStatus.COMPLETED: return { bg: '#F1F5F9', color: '#475569' };
    case AppointmentStatus.CANCELLED: return { bg: '#FEE2E2', color: '#991B1B' };
    default: return { bg: '#F1F5F9', color: '#475569' };
  }
};

const getLabStatusStyle = (status: LabOrderStatus) => {
  switch (status) {
    case LabOrderStatus.ORDERED: return { bg: '#DBEAFE', color: '#1D4ED8' };
    case LabOrderStatus.SAMPLE_COLLECTED: return { bg: '#FEF3C7', color: '#92400E' };
    case LabOrderStatus.PROCESSING: return { bg: '#FEF3C7', color: '#92400E' };
    case LabOrderStatus.COMPLETED: return { bg: '#D1FAE5', color: '#065F46' };
    case LabOrderStatus.CANCELLED: return { bg: '#FEE2E2', color: '#991B1B' };
    default: return { bg: '#F1F5F9', color: '#475569' };
  }
};

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export default function PatientDashboard() {
  const user = useUser();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [labOrders, setLabOrders] = useState<LabOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [patientData, appointmentData, labData] = await Promise.all([
          patientService.getCurrentPatient(),
          appointmentService.getMyAppointments(0, 10),
          labService.getMyLabOrders(0, 5),
        ]);
        setPatient(patientData);
        setAppointments(appointmentData.content);
        setLabOrders(labData.content);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const today = format(new Date(), 'yyyy-MM-dd');
  const waitingAppointments = appointments.filter(a =>
    a.appointmentDate === today &&
    (a.status === AppointmentStatus.SCHEDULED || a.status === AppointmentStatus.CHECKED_IN)
  );
  const upcomingAppointments = appointments.filter(a =>
    a.appointmentDate > today && a.status === AppointmentStatus.SCHEDULED
  );
  const inConsultationAppointments = appointments.filter(a =>
    a.status === AppointmentStatus.IN_PROGRESS
  );
  const completedAppointments = appointments.filter(a =>
    a.status === AppointmentStatus.COMPLETED
  );

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}>
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* ── Welcome Banner ────────────────────────────────── */}
      <div
        style={{
          background: 'linear-gradient(120deg, #4F46E5 0%, #6366F1 50%, #06B6D4 100%)',
          borderRadius: 20,
          padding: 'clamp(24px, 4vw, 32px)',
          color: '#fff',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute', top: -30, right: -30,
            width: 140, height: 140, borderRadius: '50%',
            background: 'rgba(255,255,255,.08)',
          }}
        />
        <div
          style={{
            position: 'absolute', bottom: -20, right: 80,
            width: 80, height: 80, borderRadius: '50%',
            background: 'rgba(255,255,255,.06)',
          }}
        />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <p style={{ margin: 0, fontSize: 14, opacity: 0.85, fontWeight: 500 }}>
            {getGreeting()}
          </p>
          <h1 style={{ margin: '4px 0 0', fontSize: 'clamp(22px, 3vw, 28px)', fontWeight: 800 }}>
            {user?.firstName || 'Patient'}
          </h1>
          {patient?.medicalRecordNumber && (
            <p style={{ margin: '6px 0 0', fontSize: 13, opacity: 0.75, fontWeight: 500 }}>
              MRN: {patient.medicalRecordNumber}
            </p>
          )}
          <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
            <Link to="/patient/book-appointment" style={{ textDecoration: 'none' }}>
              <RichButton variant="white" size="sm" iconLeft="calendar">
                Book Appointment
              </RichButton>
            </Link>
            <Link to="/patient/appointments" style={{ textDecoration: 'none' }}>
              <RichButton
                variant="ghost"
                size="sm"
                iconLeft="activity"
                style={{ background: 'rgba(255,255,255,.15)', color: '#fff', border: 'none' }}
              >
                Health Summary
              </RichButton>
            </Link>
          </div>
        </div>
      </div>

      {/* ── Health Stats Row ──────────────────────────────── */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: 12,
        }}
      >
        <StatCard label="Appointments" value={appointments.length} iconName="calendar" color="#6366F1" bg="#EEF2FF" trend="this month" />
        <StatCard label="Lab Reports" value={labOrders.length} iconName="lab" color="#7C3AED" bg="#F5F3FF" trend="this month" />
        <StatCard label="Completed" value={completedAppointments.length} iconName="check" color="#059669" bg="#ECFDF5" trend="consultations" />
        <StatCard label="Pending Bills" value={0} iconName="payment" color="#DC2626" bg="#FFF5F5" trend="" />
      </div>

      {/* ── Quick Actions ─────────────────────────────────── */}
      <RichCard style={{ padding: 'clamp(16px, 2.5vw, 24px)' }}>
        <h2 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 800, color: C.text }}>
          Quick Actions
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))',
            gap: 12,
          }}
        >
          {quickActions.map(a => (
            <Link key={a.name} to={a.href} style={{ textDecoration: 'none' }}>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 8,
                  padding: '16px 8px',
                  borderRadius: 14,
                  background: C.bg,
                  border: `1px solid ${C.border}`,
                  transition: 'all .18s',
                  cursor: 'pointer',
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLDivElement).style.boxShadow = '0 4px 16px rgba(0,0,0,.08)';
                  (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLDivElement).style.boxShadow = 'none';
                  (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)';
                }}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    background: a.bg.includes('gradient') ? a.bg : a.bg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon name={a.icon} size={22} color={a.color} />
                </div>
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: C.text,
                    textAlign: 'center',
                    lineHeight: 1.3,
                  }}
                >
                  {a.name}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </RichCard>

      {/* ── Today's Overview ──────────────────────────────── */}
      <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: C.text }}>
        Today's Overview
      </h2>

      {/* Waiting Appointments */}
      <SectionCard
        title="Waiting Appointments"
        iconName="clock"
        iconColor="#D97706"
        iconBg="#FEF3C7"
        viewAllTo="/patient/appointments"
      >
        {waitingAppointments.length === 0 ? (
          <EmptyState iconName="clock" title="No waiting appointments" subtitle="You have nothing in the queue today" />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {waitingAppointments.slice(0, 5).map(a => {
              const s = getStatusStyle(a.status);
              return (
                <div
                  key={a.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    borderRadius: 12,
                    background: '#FFFBEB',
                    border: '1px solid #FDE68A',
                  }}
                >
                  <div>
                    <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: C.text }}>
                      Dr. {a.doctorName}
                    </p>
                    <p style={{ margin: '2px 0 0', fontSize: 12, color: C.textMuted }}>
                      {a.doctorSpecialization}
                    </p>
                    <p style={{ margin: '2px 0 0', fontSize: 12, color: C.textMuted }}>
                      Today at {a.startTime}
                    </p>
                  </div>
                  <Badge bg={s.bg} color={s.color}>{a.status.replace('_', ' ')}</Badge>
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>

      {/* In-consultation */}
      <SectionCard
        title="In Consultation"
        iconName="stethoscope"
        iconColor="#059669"
        iconBg="#D1FAE5"
        viewAllTo="/patient/appointments"
      >
        {inConsultationAppointments.length === 0 ? (
          <EmptyState iconName="stethoscope" title="No active consultations" subtitle="Your consultations will appear here" />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {inConsultationAppointments.slice(0, 5).map(a => {
              const s = getStatusStyle(a.status);
              return (
                <div
                  key={a.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    borderRadius: 12,
                    background: '#ECFDF5',
                    border: '1px solid #A7F3D0',
                  }}
                >
                  <div>
                    <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: C.text }}>
                      Dr. {a.doctorName}
                    </p>
                    <p style={{ margin: '2px 0 0', fontSize: 12, color: C.textMuted }}>
                      {a.doctorSpecialization}
                    </p>
                    <p style={{ margin: '2px 0 0', fontSize: 12, color: '#059669', fontWeight: 600 }}>
                      In consultation now
                    </p>
                  </div>
                  <Badge bg={s.bg} color={s.color}>In Progress</Badge>
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>

      {/* Upcoming Appointments */}
      <SectionCard
        title="Upcoming Appointments"
        iconName="calendar"
        iconColor="#1E40AF"
        iconBg="#DBEAFE"
        viewAllTo="/patient/appointments"
      >
        {upcomingAppointments.length === 0 ? (
          <EmptyState iconName="calendar" title="No upcoming appointments" subtitle="Book an appointment to get started" />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {upcomingAppointments.slice(0, 3).map(a => {
              const s = getStatusStyle(a.status);
              return (
                <div
                  key={a.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    borderRadius: 12,
                    background: '#EFF6FF',
                    border: '1px solid #BFDBFE',
                  }}
                >
                  <div>
                    <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: C.text }}>
                      Dr. {a.doctorName}
                    </p>
                    <p style={{ margin: '2px 0 0', fontSize: 12, color: C.textMuted }}>
                      {a.doctorSpecialization}
                    </p>
                    <p style={{ margin: '2px 0 0', fontSize: 12, color: C.textMuted }}>
                      {a.appointmentDate} at {a.startTime}
                    </p>
                  </div>
                  <Badge bg={s.bg} color={s.color}>Scheduled</Badge>
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>

      {/* Recent Lab Reports */}
      <SectionCard
        title="Recent Lab Reports"
        iconName="lab"
        iconColor="#7C3AED"
        iconBg="#EDE9FE"
        viewAllTo="/patient/lab-reports"
      >
        {labOrders.length === 0 ? (
          <EmptyState iconName="lab" title="No lab reports" subtitle="Your lab reports will appear here" />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {labOrders.slice(0, 3).map(order => {
              const ls = getLabStatusStyle(order.status);
              return (
                <div
                  key={order.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    borderRadius: 12,
                    background: '#FAF5FF',
                    border: '1px solid #E9D5FF',
                  }}
                >
                  <div>
                    <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: C.text }}>
                      Order #{order.orderNumber}
                    </p>
                    <p style={{ margin: '2px 0 0', fontSize: 12, color: C.textMuted }}>
                      {order.items.length} test(s) &bull; Dr. {order.doctorName}
                    </p>
                    <p style={{ margin: '2px 0 0', fontSize: 11, color: '#94A3B8' }}>
                      {new Date(order.orderedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                    <Badge bg={ls.bg} color={ls.color}>{order.status.replace('_', ' ')}</Badge>
                    {order.status === LabOrderStatus.COMPLETED && order.items.some(i => i.result?.isAbnormal) && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 11, color: '#DC2626', fontWeight: 600 }}>
                        <Icon name="alertTriangle" size={12} color="#DC2626" />
                        Abnormal results
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>
    </div>
  );
}

/* ── Section Card helper ────────────────────────────────────── */
function SectionCard({
  title,
  iconName,
  iconColor,
  iconBg,
  viewAllTo,
  children,
}: {
  title: string;
  iconName: string;
  iconColor: string;
  iconBg: string;
  viewAllTo: string;
  children: React.ReactNode;
}) {
  return (
    <RichCard style={{ padding: 0, overflow: 'hidden' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 20px',
          borderBottom: `1px solid ${C.border}`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              background: iconBg,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name={iconName} size={18} color={iconColor} />
          </div>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: C.text }}>{title}</h3>
        </div>
        <Link
          to={viewAllTo}
          style={{
            fontSize: 12,
            fontWeight: 700,
            color: C.primaryMid,
            textDecoration: 'none',
          }}
        >
          View all
        </Link>
      </div>
      <div style={{ padding: '16px 20px' }}>{children}</div>
    </RichCard>
  );
}
