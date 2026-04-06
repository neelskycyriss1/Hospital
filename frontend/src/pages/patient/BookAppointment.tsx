import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { departmentService } from '../../services/departmentService';
import { doctorService } from '../../services/doctorService';
import { appointmentService } from '../../services/appointmentService';
import { Department, Doctor, TimeSlot } from '../../types';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { C } from '../../utils/uiConstants';
import Icon from '../../components/ui/Icon';
import RichButton from '../../components/ui/RichButton';
import RichCard from '../../components/ui/RichCard';
import { Badge, EmptyState } from '../../components/ui/SharedUI';

const DEPT_ICONS: Record<string, { icon: string; color: string; bg: string }> = {
  Cardiology:    { icon: 'activity',      color: '#DC2626', bg: '#FEE2E2' },
  Orthopedics:   { icon: 'briefcase',     color: '#2563EB', bg: '#DBEAFE' },
  Dermatology:   { icon: 'shield',        color: '#7C3AED', bg: '#EDE9FE' },
  Neurology:     { icon: 'stethoscope',   color: '#0891B2', bg: '#CFFAFE' },
  Pediatrics:    { icon: 'user',          color: '#059669', bg: '#D1FAE5' },
  ENT:           { icon: 'bell',          color: '#D97706', bg: '#FEF3C7' },
  Ophthalmology: { icon: 'eye',           color: '#4338CA', bg: '#E0E7FF' },
  Oncology:      { icon: 'alertTriangle', color: '#BE185D', bg: '#FCE7F3' },
};
const DEFAULT_DEPT_STYLE = { icon: 'stethoscope', color: '#475569', bg: '#F1F5F9' };

const STEP_LABELS = ['Department', 'Doctor & Time', 'Confirm'];

export default function BookAppointment() {
  const navigate = useNavigate();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);

  const [selectedDepartment, setSelectedDepartment] = useState<string>('');
  const [selectedDoctor, setSelectedDoctor] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);

  const [step, setStep] = useState(0);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    departmentService
      .getAllDepartments()
      .then(d => setDepartments(d))
      .catch(() => toast.error('Failed to load departments'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (selectedDepartment) {
      doctorService
        .getDoctorsByDepartment(selectedDepartment)
        .then(d => {
          setDoctors(d);
          setSelectedDoctor('');
          setTimeSlots([]);
          setSelectedSlot(null);
        })
        .catch(() => toast.error('Failed to load doctors'));
    }
  }, [selectedDepartment]);

  useEffect(() => {
    if (selectedDoctor && selectedDate) {
      doctorService
        .getAvailableSlots(selectedDoctor, selectedDate)
        .then(d => {
          setTimeSlots(d);
          setSelectedSlot(null);
        })
        .catch(() => toast.error('Failed to load time slots'));
    }
  }, [selectedDoctor, selectedDate]);

  const handleBooking = async () => {
    if (!selectedDoctor || !selectedDate || !selectedSlot) {
      toast.error('Please select all required fields');
      return;
    }
    setBooking(true);
    try {
      await appointmentService.bookAppointment({
        doctorId: selectedDoctor,
        appointmentDate: selectedDate,
        startTime: selectedSlot.startTime,
        timeSlotId: selectedSlot.id,
      });
      toast.success('Appointment booked successfully!');
      setConfirmed(true);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to book appointment');
    } finally {
      setBooking(false);
    }
  };

  const now = new Date();
  const isLateEvening = now.getHours() > 21 || (now.getHours() === 21 && now.getMinutes() >= 30);
  const minBookingDate = isLateEvening
    ? (() => { const t = new Date(now); t.setDate(t.getDate() + 1); return t.toISOString().split('T')[0]; })()
    : new Date().toISOString().split('T')[0];

  const selectedDoctorDetails = doctors.find(d => d.id === selectedDoctor);
  const selectedDeptDetails = departments.find(d => d.id === selectedDepartment);

  const resetAll = () => {
    setStep(0);
    setSelectedDepartment('');
    setSelectedDoctor('');
    setSelectedDate('');
    setSelectedSlot(null);
    setConfirmed(false);
    setDoctors([]);
    setTimeSlots([]);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}>
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  /* ── Success Screen ─────────────────────────────────── */
  if (confirmed && selectedDoctorDetails && selectedSlot) {
    return (
      <div style={{ maxWidth: 520, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
        <RichCard style={{ overflow: 'hidden' }}>
          <div
            style={{
              background: 'linear-gradient(135deg, #059669, #10B981)',
              padding: 'clamp(28px, 4vw, 40px) 24px',
              textAlign: 'center',
              color: '#fff',
            }}
          >
            <div
              style={{
                width: 64, height: 64, borderRadius: '50%',
                background: 'rgba(255,255,255,.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 16px',
              }}
            >
              <Icon name="check" size={32} color="#fff" />
            </div>
            <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>Booking Confirmed!</h2>
            <p style={{ margin: '6px 0 0', fontSize: 14, opacity: 0.85 }}>Your appointment has been scheduled</p>
          </div>

          <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <DetailRow label="Doctor" value={`Dr. ${selectedDoctorDetails.firstName} ${selectedDoctorDetails.lastName}`} />
            <DetailRow label="Department" value={selectedDoctorDetails.departmentName} />
            <DetailRow label="Date" value={selectedDate} />
            <DetailRow label="Time" value={`${selectedSlot.startTime} - ${selectedSlot.endTime}`} />
            <DetailRow label="Fee" value={`Rs. ${selectedDoctorDetails.consultationFee}`} bold />
          </div>

          <div style={{ padding: '0 24px 24px', display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <RichButton variant="primary" size="md" iconLeft="calendar" onClick={resetAll} style={{ flex: 1 }}>
              Book Another
            </RichButton>
            <RichButton variant="secondary" size="md" iconLeft="appointments" onClick={() => navigate('/patient/appointments')} style={{ flex: 1 }}>
              My Appointments
            </RichButton>
          </div>
        </RichCard>
      </div>
    );
  }

  /* ── Main Booking Flow ──────────────────────────────── */
  return (
    <div style={{ maxWidth: 700, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div>
        <h1 style={{ margin: 0, fontSize: 'clamp(20px, 3vw, 26px)', fontWeight: 800, color: C.text }}>
          Book an Appointment
        </h1>
        <p style={{ margin: '4px 0 0', fontSize: 13, color: C.textMuted }}>
          Follow the steps below to schedule your visit
        </p>
      </div>

      {/* Progress Bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
        {STEP_LABELS.map((label, i) => {
          const isActive = i === step;
          const isDone = i < step;
          return (
            <div key={label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
              {i > 0 && (
                <div
                  style={{
                    position: 'absolute', top: 15, right: '50%', width: '100%', height: 3,
                    background: isDone || isActive ? C.primaryMid : C.border,
                    zIndex: 0,
                    transform: 'translateX(-50%)',
                    left: '-50%',
                  }}
                />
              )}
              <div
                style={{
                  width: 32, height: 32, borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 13, fontWeight: 800,
                  zIndex: 1,
                  background: isDone ? C.primaryMid : isActive ? C.primary : '#fff',
                  color: isDone || isActive ? '#fff' : C.textMuted,
                  border: isDone || isActive ? 'none' : `2px solid ${C.border}`,
                  boxShadow: isActive ? '0 4px 12px rgba(30,64,175,.3)' : 'none',
                }}
              >
                {isDone ? <Icon name="check" size={16} color="#fff" /> : i + 1}
              </div>
              <span
                style={{
                  marginTop: 6, fontSize: 11, fontWeight: 700,
                  color: isActive ? C.primary : isDone ? C.primaryMid : C.textMuted,
                }}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>

      {/* ── Step 0: Department Selection ───────────────── */}
      {step === 0 && (
        <RichCard style={{ padding: 'clamp(16px, 2.5vw, 24px)' }}>
          <h2 style={{ margin: '0 0 4px', fontSize: 17, fontWeight: 800, color: C.text }}>
            Choose a Department
          </h2>
          <p style={{ margin: '0 0 16px', fontSize: 13, color: C.textMuted }}>
            Select the department for your consultation
          </p>

          {departments.length === 0 ? (
            <EmptyState iconName="briefcase" title="No departments available" />
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
                gap: 12,
              }}
            >
              {departments.map(dept => {
                const dstyle = DEPT_ICONS[dept.name] || DEFAULT_DEPT_STYLE;
                return (
                  <div
                    key={dept.id}
                    onClick={() => { setSelectedDepartment(dept.id); setStep(1); }}
                    style={{
                      padding: 16,
                      borderRadius: 14,
                      border: `2px solid ${selectedDepartment === dept.id ? C.primaryMid : C.border}`,
                      background: selectedDepartment === dept.id ? C.primaryLight : '#fff',
                      cursor: 'pointer',
                      transition: 'all .18s',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 10,
                      textAlign: 'center',
                    }}
                    onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)'; (e.currentTarget as HTMLDivElement).style.boxShadow = '0 6px 20px rgba(0,0,0,.08)'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)'; (e.currentTarget as HTMLDivElement).style.boxShadow = 'none'; }}
                  >
                    <div
                      style={{
                        width: 48, height: 48, borderRadius: 14,
                        background: dstyle.bg,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}
                    >
                      <Icon name={dstyle.icon} size={24} color={dstyle.color} />
                    </div>
                    <div>
                      <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: C.text }}>{dept.name}</p>
                      <p style={{ margin: '2px 0 0', fontSize: 11, color: C.textMuted }}>
                        {dept.doctorCount} doctor{dept.doctorCount !== 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </RichCard>
      )}

      {/* ── Step 1: Doctor + Date + Time ───────────────── */}
      {step === 1 && (
        <>
          {/* Back + dept badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <RichButton variant="ghost" size="sm" iconLeft="chevronLeft" onClick={() => { setStep(0); setSelectedDepartment(''); setDoctors([]); setTimeSlots([]); setSelectedSlot(null); setSelectedDoctor(''); setSelectedDate(''); }}>
              Back
            </RichButton>
            {selectedDeptDetails && (
              <Badge bg={C.primaryLight} color={C.primary}>{selectedDeptDetails.name}</Badge>
            )}
          </div>

          {/* Doctor Selection */}
          <RichCard style={{ padding: 'clamp(16px, 2.5vw, 24px)' }}>
            <h2 style={{ margin: '0 0 4px', fontSize: 17, fontWeight: 800, color: C.text }}>
              Select a Doctor
            </h2>
            <p style={{ margin: '0 0 16px', fontSize: 13, color: C.textMuted }}>
              Choose your preferred doctor
            </p>

            {doctors.length === 0 ? (
              <EmptyState iconName="user" title="No doctors available" subtitle="Try selecting a different department" />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {doctors.map(doctor => {
                  const isSelected = selectedDoctor === doctor.id;
                  return (
                    <div
                      key={doctor.id}
                      onClick={() => setSelectedDoctor(doctor.id)}
                      style={{
                        padding: 16,
                        borderRadius: 14,
                        border: `2px solid ${isSelected ? C.primaryMid : C.border}`,
                        background: isSelected ? C.primaryLight : '#fff',
                        cursor: 'pointer',
                        transition: 'all .18s',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 12,
                      }}
                      onMouseEnter={e => { if (!isSelected) (e.currentTarget as HTMLDivElement).style.borderColor = '#93C5FD'; }}
                      onMouseLeave={e => { if (!isSelected) (e.currentTarget as HTMLDivElement).style.borderColor = C.border; }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                        <div
                          style={{
                            width: 48, height: 48, borderRadius: 14,
                            background: isSelected ? 'linear-gradient(135deg, #1E40AF, #3B82F6)' : C.bg,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <Icon name="user" size={22} color={isSelected ? '#fff' : C.textMuted} />
                        </div>
                        <div>
                          <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: C.text }}>
                            Dr. {doctor.firstName} {doctor.lastName}
                          </p>
                          <p style={{ margin: '2px 0 0', fontSize: 12, color: C.textMuted }}>
                            {doctor.specialization}
                          </p>
                          {doctor.qualification && (
                            <p style={{ margin: '1px 0 0', fontSize: 11, color: '#94A3B8' }}>
                              {doctor.qualification}
                            </p>
                          )}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <p style={{ margin: 0, fontSize: 15, fontWeight: 800, color: C.primary }}>
                          Rs. {doctor.consultationFee}
                        </p>
                        <p style={{ margin: '2px 0 0', fontSize: 11, color: C.textMuted }}>
                          {doctor.avgConsultationTimeMinutes} min
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </RichCard>

          {/* Date Picker */}
          {selectedDoctor && (
            <RichCard style={{ padding: 'clamp(16px, 2.5vw, 24px)' }}>
              <h2 style={{ margin: '0 0 4px', fontSize: 17, fontWeight: 800, color: C.text }}>
                Select Date
              </h2>
              <p style={{ margin: '0 0 12px', fontSize: 13, color: C.textMuted }}>
                Pick a date for your appointment
              </p>
              <input
                type="date"
                value={selectedDate}
                onChange={e => setSelectedDate(e.target.value)}
                min={minBookingDate}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: 12,
                  border: `1.5px solid ${C.border}`,
                  fontSize: 14,
                  fontFamily: 'inherit',
                  color: C.text,
                  background: '#fff',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
                onFocus={e => { e.currentTarget.style.borderColor = C.primaryMid; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(59,130,246,.12)'; }}
                onBlur={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.boxShadow = 'none'; }}
              />
            </RichCard>
          )}

          {/* Time Slots */}
          {selectedDate && (
            <RichCard style={{ padding: 'clamp(16px, 2.5vw, 24px)' }}>
              <h2 style={{ margin: '0 0 4px', fontSize: 17, fontWeight: 800, color: C.text }}>
                Available Time Slots
              </h2>
              <p style={{ margin: '0 0 12px', fontSize: 13, color: C.textMuted }}>
                Choose a convenient time
              </p>

              {timeSlots.length === 0 ? (
                <EmptyState iconName="clock" title="No slots available" subtitle="Try selecting a different date" />
              ) : (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))',
                    gap: 8,
                  }}
                >
                  {timeSlots.map(slot => {
                    const isChosen = selectedSlot?.id === slot.id;
                    const disabled = !slot.isAvailable;
                    return (
                      <button
                        key={slot.id}
                        onClick={() => !disabled && setSelectedSlot(slot)}
                        disabled={disabled}
                        style={{
                          padding: '10px 6px',
                          borderRadius: 10,
                          border: isChosen ? `2px solid ${C.primaryMid}` : `1.5px solid ${disabled ? '#E2E8F0' : C.border}`,
                          background: isChosen
                            ? 'linear-gradient(135deg, #1E40AF, #3B82F6)'
                            : disabled ? '#F8FAFC' : '#fff',
                          color: isChosen ? '#fff' : disabled ? '#CBD5E1' : C.text,
                          fontSize: 13,
                          fontWeight: 700,
                          cursor: disabled ? 'not-allowed' : 'pointer',
                          fontFamily: 'inherit',
                          transition: 'all .15s',
                          opacity: disabled ? 0.5 : 1,
                        }}
                      >
                        {slot.startTime}
                      </button>
                    );
                  })}
                </div>
              )}
            </RichCard>
          )}

          {/* CTA bar */}
          {selectedSlot && selectedDoctorDetails && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: 16,
                borderRadius: 14,
                background: C.primaryLight,
                border: `1.5px solid #93C5FD`,
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              <div>
                <p style={{ margin: 0, fontSize: 13, color: C.textMuted }}>
                  Dr. {selectedDoctorDetails.firstName} {selectedDoctorDetails.lastName}
                </p>
                <p style={{ margin: '2px 0 0', fontSize: 12, color: C.textMuted }}>
                  {selectedDate} at {selectedSlot.startTime}
                </p>
              </div>
              <RichButton variant="primary" size="md" iconRight="chevronRight" onClick={() => setStep(2)}>
                Continue
              </RichButton>
            </div>
          )}
        </>
      )}

      {/* ── Step 2: Confirmation ───────────────────────── */}
      {step === 2 && selectedDoctorDetails && selectedSlot && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <RichButton variant="ghost" size="sm" iconLeft="chevronLeft" onClick={() => setStep(1)}>
              Back
            </RichButton>
          </div>

          <RichCard style={{ overflow: 'hidden' }}>
            {/* Gradient Header */}
            <div
              style={{
                background: 'linear-gradient(125deg, #1E3A8A 0%, #1E40AF 40%, #2563EB 70%, #06B6D4 100%)',
                padding: 'clamp(20px, 3vw, 28px) 24px',
                color: '#fff',
                textAlign: 'center',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  position: 'absolute', top: -20, right: -20,
                  width: 80, height: 80, borderRadius: '50%',
                  background: 'rgba(255,255,255,.08)',
                }}
              />
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Appointment Summary</h2>
              <p style={{ margin: '4px 0 0', fontSize: 13, opacity: 0.8 }}>Please review your details</p>
            </div>

            {/* Details */}
            <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <DetailRow label="Doctor" value={`Dr. ${selectedDoctorDetails.firstName} ${selectedDoctorDetails.lastName}`} />
              <DetailRow label="Specialization" value={selectedDoctorDetails.specialization} />
              <DetailRow label="Department" value={selectedDoctorDetails.departmentName} />
              <DetailRow label="Date" value={selectedDate} />
              <DetailRow label="Time" value={`${selectedSlot.startTime} - ${selectedSlot.endTime}`} />
              <div style={{ height: 1, background: C.border }} />
              <DetailRow label="Consultation Fee" value={`Rs. ${selectedDoctorDetails.consultationFee}`} bold />
            </div>

            {/* Warning */}
            <div
              style={{
                margin: '0 24px 20px',
                padding: '12px 14px',
                borderRadius: 12,
                background: '#FFFBEB',
                border: '1px solid #FDE68A',
                display: 'flex',
                alignItems: 'flex-start',
                gap: 10,
              }}
            >
              <Icon name="alertTriangle" size={18} color="#D97706" />
              <p style={{ margin: 0, fontSize: 12, color: '#92400E', lineHeight: 1.5 }}>
                Please arrive 15 minutes before your appointment. Cancellation is allowed up to 2 hours before the scheduled time.
              </p>
            </div>

            {/* Confirm Button */}
            <div style={{ padding: '0 24px 24px' }}>
              <RichButton
                variant="primary"
                size="lg"
                fullWidth
                iconLeft="check"
                loading={booking}
                onClick={handleBooking}
              >
                Confirm Booking
              </RichButton>
            </div>
          </RichCard>
        </>
      )}
    </div>
  );
}

/* ── Detail Row helper ────────────────────────────────────────── */
function DetailRow({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontSize: 13, color: C.textMuted }}>{label}</span>
      <span style={{ fontSize: 13, fontWeight: bold ? 800 : 600, color: bold ? C.primary : C.text }}>
        {value}
      </span>
    </div>
  );
}
