import React, { useState } from 'react';
import { C, DEPARTMENTS, DOCTORS_BY_DEPT, TIME_SLOTS } from '../../utils/constants';
import Icon   from '../../components/ui/Icon';
import Button from '../../components/ui/Button';
import { useToast } from '../../context/ToastContext';
import useResponsive from '../../hooks/useResponsive';

// ── Dept icons mapping ────────────────────────────────────────────────────────
const DEPT_META = {
  Cardiology:       { icon: 'activity',     color: '#E11D48', bg: 'linear-gradient(135deg,#FFF1F2,#FFE4E6)' },
  Dental:           { icon: 'shield',       color: '#0891B2', bg: 'linear-gradient(135deg,#ECFEFF,#CFFAFE)' },
  Dermatology:      { icon: 'user',         color: '#D97706', bg: 'linear-gradient(135deg,#FFFBEB,#FEF3C7)' },
  ENT:              { icon: 'bell',         color: '#7C3AED', bg: 'linear-gradient(135deg,#F5F3FF,#EDE9FE)' },
  'General Medicine':{ icon: 'stethoscope', color: '#6366F1', bg: 'linear-gradient(135deg,#EEF2FF,#C7D2FE)' },
  Laboratory:       { icon: 'lab',          color: '#059669', bg: 'linear-gradient(135deg,#ECFDF5,#D1FAE5)' },
  Neurology:        { icon: 'activity',     color: '#6D28D9', bg: 'linear-gradient(135deg,#F5F3FF,#EDE9FE)' },
  Ophthalmology:    { icon: 'eye',          color: '#0D9488', bg: 'linear-gradient(135deg,#F0FDFA,#CCFBF1)' },
  Orthopedics:      { icon: 'briefcase',    color: '#B45309', bg: 'linear-gradient(135deg,#FFFBEB,#FEF3C7)' },
  Pediatrics:       { icon: 'shield',       color: '#EC4899', bg: 'linear-gradient(135deg,#FDF2F8,#FCE7F3)' },
  Radiology:        { icon: 'search',       color: '#64748B', bg: 'linear-gradient(135deg,#F8FAFC,#F1F5F9)' },
};

// ── Step progress bar ─────────────────────────────────────────────────────────
function StepBar({ step }) {
  const { isMobile } = useResponsive();
  const steps = [
    { label: isMobile ? 'Dept' : 'Department', icon: 'calendar' },
    { label: isMobile ? 'Doctor' : 'Doctor & Time', icon: 'stethoscope' },
    { label: 'Confirm', icon: 'check' },
  ];
  return (
    <div style={{ display: 'flex', alignItems: 'center', marginBottom: 28 }}>
      {steps.map((s, i) => {
        const done   = step > i;
        const active = step === i;
        return (
          <React.Fragment key={s.label}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <div style={{
                width: isMobile ? 34 : 40, height: isMobile ? 34 : 40, borderRadius: isMobile ? 10 : 12,
                background: done
                  ? 'linear-gradient(135deg,#10B981,#059669)'
                  : active
                    ? 'linear-gradient(135deg, #6366F1, #06B6D4)'
                    : '#F1F5F9',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: active ? '0 4px 14px rgba(30,64,175,.35)' : done ? '0 4px 14px rgba(16,185,129,.3)' : 'none',
                transition: 'all .3s',
                border: active ? 'none' : done ? 'none' : `1.5px solid #E2E8F0`,
              }}>
                {done
                  ? <Icon name="check" size={16} color="#fff" />
                  : <Icon name={s.icon} size={16} color={active ? '#fff' : '#94A3B8'} />
                }
              </div>
              <span style={{
                fontSize: 10, fontWeight: 700,
                color: active ? C.primary : done ? C.success : C.textMuted,
                whiteSpace: 'nowrap', letterSpacing: .3,
              }}>
                {s.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div style={{
                flex: 1, height: 2, margin: '0 8px 20px',
                background: step > i
                  ? 'linear-gradient(90deg,#10B981,#059669)'
                  : '#E2E8F0',
                borderRadius: 2, transition: 'background .3s',
              }} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

// ── Section header ────────────────────────────────────────────────────────────
function SectionHeader({ title, subtitle }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: C.text }}>{title}</h3>
      {subtitle && <p style={{ margin: '4px 0 0', fontSize: 13, color: C.textMuted }}>{subtitle}</p>}
    </div>
  );
}

export default function BookAppointment() {
  const { isMobile, isTablet } = useResponsive();
  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(16px,3vw,28px)';
  const { showToast } = useToast();
  const [step,      setStep]      = useState(0);
  const [dept,      setDept]      = useState(null);
  const [doctor,    setDoctor]    = useState(null);
  const [date,      setDate]      = useState('');
  const [slot,      setSlot]      = useState(null);
  const [confirmed, setConfirmed] = useState(false);

  const deptDoctors = DOCTORS_BY_DEPT[dept?.name] || [
    { id: 99, name: `Dr. ${dept?.name || ''} Specialist`, spec: dept?.name || '', qual: 'MBBS, MD', fee: 600, rating: 4.5 },
  ];

  const handleConfirm = () => {
    setConfirmed(true);
    showToast('Appointment booked successfully! 🎉', 'success');
  };

  const reset = () => { setStep(0); setDept(null); setDoctor(null); setDate(''); setSlot(null); setConfirmed(false); };

  // ── Confirmed screen ──────────────────────────────────────────────────────
  if (confirmed) return (
    <div style={{ padding: pad, width: '100%', boxSizing: 'border-box' }}>
      <div style={{
        maxWidth: isMobile ? '100%' : 560, margin: '0 auto',
        background: '#fff', borderRadius: 24,
        boxShadow: '0 8px 40px rgba(30,64,175,.1)',
        overflow: 'hidden',
        border: `1px solid ${C.border}`,
      }}>
        {/* Green success banner */}
        <div style={{
          background: 'linear-gradient(135deg,#059669,#10B981)',
          padding: isMobile ? '24px 20px' : '36px 28px',
          textAlign: 'center',
          position: 'relative', overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', top: -30, right: -30, width: 140, height: 140, borderRadius: '50%', background: 'rgba(255,255,255,.07)' }} />
          <div style={{ position: 'absolute', bottom: -40, left: -20, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,.05)' }} />
          <div style={{
            width: 72, height: 72, borderRadius: '50%',
            background: 'rgba(255,255,255,.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 14px',
            boxShadow: '0 0 0 12px rgba(255,255,255,.1)',
          }}>
            <Icon name="check" color="#fff" size={32} />
          </div>
          <h2 style={{ margin: '0 0 6px', color: '#fff', fontWeight: 900, fontSize: 'clamp(16px,3vw,22px)' }}>Appointment Confirmed!</h2>
          <p style={{ margin: 0, color: 'rgba(255,255,255,.8)', fontSize: 13 }}>You'll receive a reminder before your visit</p>
        </div>

        {/* Details */}
        <div style={{ padding: 'clamp(16px,3vw,24px) clamp(16px,3vw,28px)' }}>
          {[
            ['👨‍⚕️  Doctor',          doctor?.name,          false],
            ['🏥  Department',       dept?.name,             false],
            ['📅  Date',             date,                   false],
            ['⏰  Time',             `${slot}`,              false],
            ['💳  Consultation Fee', `₹${doctor?.fee}`,      true ],
          ].map(([k, v, highlight]) => (
            <div key={k} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '11px 0', borderBottom: `1px solid ${C.border}`,
            }}>
              <span style={{ color: C.textMuted, fontSize: 13 }}>{k}</span>
              <span style={{
                fontWeight: 800, fontSize: 13,
                color: highlight ? C.danger : C.text,
                background: highlight ? '#FEF2F2' : 'transparent',
                padding: highlight ? '3px 10px' : '0',
                borderRadius: highlight ? 8 : 0,
              }}>{v}</span>
            </div>
          ))}

          <div style={{ display: 'flex', gap: 12, marginTop: 22 }}>
            <Button variant="secondary" fullWidth onClick={reset}>
              Book Another
            </Button>
            <Button variant="ghost" fullWidth iconLeft="download">
              Download Slip
            </Button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ padding: pad, width: '100%', boxSizing: 'border-box' }}>

      {/* Page header */}
      <div style={{ marginBottom: isMobile ? 14 : 22 }}>
        <h2 style={{ margin: 0, fontSize: 'clamp(17px,3vw,22px)', fontWeight: 900, color: C.text }}>Book an Appointment</h2>
        <p style={{ margin: '4px 0 0', fontSize: 13, color: C.textMuted }}>Choose your department, doctor, and a convenient time</p>
      </div>

      <StepBar step={step} />

      {/* ══════════════════════════════════════════════
          STEP 0 — Department Selection
      ══════════════════════════════════════════════ */}
      {step === 0 && (
        <div style={{
          background: '#fff', borderRadius: 20,
          border: `1px solid ${C.border}`,
          boxShadow: '0 4px 20px rgba(0,0,0,.05)',
          padding: 'clamp(18px,3vw,28px)',
        }}>
          <SectionHeader title="Choose a Department" subtitle="Select the specialty that matches your medical needs" />
          <div style={{
            display: 'grid',
            gridTemplateColumns: isMobile ? 'repeat(3, 1fr)' : isTablet ? 'repeat(4, 1fr)' : 'repeat(auto-fill, minmax(145px, 1fr))',
            gap: 12,
          }}>
            {DEPARTMENTS.map(d => {
              const meta    = DEPT_META[d.name] || DEPT_META['General Medicine'];
              const active  = dept?.name === d.name;
              const disabled = d.count === 0;
              return (
                <div
                  key={d.name}
                  onClick={() => { if (!disabled) { setDept(d); setStep(1); } }}
                  style={{
                    padding: '18px 14px',
                    borderRadius: 16,
                    border: `2px solid ${active ? meta.color : disabled ? '#F1F5F9' : C.border}`,
                    background: active ? meta.bg : disabled ? '#FAFAFA' : '#fff',
                    cursor: disabled ? 'not-allowed' : 'pointer',
                    opacity: disabled ? 0.45 : 1,
                    transition: 'all .18s',
                    position: 'relative',
                    overflow: 'hidden',
                    textAlign: 'center',
                  }}
                  onMouseEnter={e => { if (!disabled && !active) { e.currentTarget.style.borderColor = meta.color; e.currentTarget.style.background = meta.bg; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 18px rgba(0,0,0,.08)'; } }}
                  onMouseLeave={e => { if (!disabled && !active) { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.background = '#fff'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; } }}
                >
                  {active && (
                    <div style={{ position: 'absolute', top: 8, right: 8, width: 18, height: 18, borderRadius: '50%', background: meta.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Icon name="check" size={10} color="#fff" />
                    </div>
                  )}
                  <div style={{
                    width: 44, height: 44, borderRadius: 13,
                    background: active ? 'rgba(255,255,255,.7)' : meta.bg,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto 10px',
                  }}>
                    <Icon name={meta.icon} color={meta.color} size={21} />
                  </div>
                  <p style={{ margin: 0, fontWeight: 700, fontSize: 13, color: disabled ? '#94A3B8' : C.text, lineHeight: 1.3 }}>{d.name}</p>
                  <p style={{ margin: '4px 0 0', fontSize: 11, color: disabled ? '#CBD5E1' : meta.color, fontWeight: 600 }}>
                    {disabled ? 'Unavailable' : `${d.count} doctor${d.count !== 1 ? 's' : ''}`}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════
          STEP 1 — Doctor + Date + Time Slot
      ══════════════════════════════════════════════ */}
      {step === 1 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Back link */}
          <button
            onClick={() => setStep(0)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              background: C.primaryLight, border: 'none', cursor: 'pointer',
              color: C.primary, fontWeight: 700, fontSize: 13,
              fontFamily: 'inherit', padding: '8px 14px', borderRadius: 10,
              width: 'fit-content',
            }}
          >
            <Icon name="chevronLeft" size={14} color={C.primary} />
            Back to Departments
          </button>

          {/* Dept badge */}
          {dept && (() => {
            const meta = DEPT_META[dept.name] || DEPT_META['General Medicine'];
            return (
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 10,
                padding: '10px 16px', borderRadius: 12,
                background: meta.bg, border: `1.5px solid ${meta.color}33`,
                width: 'fit-content',
              }}>
                <Icon name={meta.icon} color={meta.color} size={18} />
                <span style={{ fontWeight: 800, color: meta.color, fontSize: 14 }}>{dept.name}</span>
                <span style={{ fontSize: 11, color: meta.color, opacity: .7 }}>· {dept.count} doctor{dept.count !== 1 ? 's' : ''}</span>
              </div>
            );
          })()}

          {/* Doctor cards */}
          <div style={{
            background: '#fff', borderRadius: 20,
            border: `1px solid ${C.border}`,
            boxShadow: '0 4px 20px rgba(0,0,0,.05)',
            padding: 'clamp(18px,3vw,26px)',
          }}>
            <SectionHeader title="Choose Your Doctor" subtitle="Select a specialist for your consultation" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {deptDoctors.map(d => {
                const selected = doctor?.id === d.id;
                return (
                  <div
                    key={d.id}
                    onClick={() => setDoctor(d)}
                    style={{
                      padding: '18px 20px',
                      border: `2px solid ${selected ? C.primary : C.border}`,
                      borderRadius: 16, cursor: 'pointer',
                      background: selected ? 'linear-gradient(135deg,#EEF2FF,#C7D2FE)' : '#FAFAFA',
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      gap: 14, transition: 'all .18s',
                      boxShadow: selected ? '0 4px 16px rgba(30,64,175,.15)' : 'none',
                    }}
                    onMouseEnter={e => { if (!selected) { e.currentTarget.style.borderColor = C.primary; e.currentTarget.style.background = '#F8FAFF'; } }}
                    onMouseLeave={e => { if (!selected) { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.background = '#FAFAFA'; } }}
                  >
                    {/* Avatar */}
                    <div style={{
                      width: 52, height: 52, borderRadius: 14, flexShrink: 0,
                      background: selected ? 'linear-gradient(135deg, #6366F1, #06B6D4)' : '#EEF2FF',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      boxShadow: selected ? '0 4px 12px rgba(30,64,175,.3)' : 'none',
                    }}>
                      <Icon name="stethoscope" color={selected ? '#fff' : C.primary} size={23} />
                    </div>

                    {/* Info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3, flexWrap: 'wrap' }}>
                        <p style={{ margin: 0, fontWeight: 800, fontSize: 15, color: C.text }}>{d.name}</p>
                        <span style={{
                          fontSize: 11, fontWeight: 800,
                          background: '#FFFBEB', color: '#D97706',
                          padding: '2px 7px', borderRadius: 6, border: '1px solid #FDE68A',
                        }}>
                          ★ {d.rating}
                        </span>
                      </div>
                      <p style={{ margin: 0, fontSize: 12, color: C.textMuted }}>{d.spec}</p>
                      <p style={{ margin: '2px 0 0', fontSize: 11, color: C.textMuted, opacity: .8 }}>{d.qual}</p>
                    </div>

                    {/* Fee */}
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <p style={{
                        margin: 0, fontWeight: 900, fontSize: 18,
                        color: selected ? C.primary : C.danger,
                      }}>
                        ₹{d.fee}
                      </p>
                      <p style={{ margin: '3px 0 0', fontSize: 11, color: C.textMuted }}>15 min slot</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Date picker */}
          <div style={{
            background: '#fff', borderRadius: 20,
            border: `1px solid ${C.border}`,
            boxShadow: '0 4px 20px rgba(0,0,0,.05)',
            padding: 'clamp(18px,3vw,26px)',
          }}>
            <SectionHeader title="Pick a Date" subtitle="Select a convenient date for your visit" />
            <input
              type="date"
              value={date}
              onChange={e => { setDate(e.target.value); setSlot(null); }}
              min={new Date().toISOString().split('T')[0]}
              style={{
                width: '100%', padding: '12px 16px',
                border: `1.5px solid ${date ? C.primary : C.border}`,
                borderRadius: 12, fontSize: 15,
                fontFamily: "'Plus Jakarta Sans','Nunito',sans-serif",
                fontWeight: 600, color: C.text,
                background: date ? '#F8FAFF' : '#FAFAFA',
                boxSizing: 'border-box',
                boxShadow: date ? '0 0 0 3px rgba(30,64,175,.1)' : 'none',
                transition: 'all .2s', outline: 'none',
              }}
            />
          </div>

          {/* Time slots */}
          {date && (
            <div style={{
              background: '#fff', borderRadius: 20,
              border: `1px solid ${C.border}`,
              boxShadow: '0 4px 20px rgba(0,0,0,.05)',
              padding: 'clamp(18px,3vw,26px)',
            }}>
              <SectionHeader
                title="Select a Time Slot"
                subtitle={`Available slots for ${date}`}
              />
              <div style={{
                display: 'grid',
                gridTemplateColumns: isMobile ? 'repeat(4, 1fr)' : 'repeat(auto-fill, minmax(86px, 1fr))',
                gap: 8,
              }}>
                {TIME_SLOTS.map((s, idx) => {
                  const selected  = slot === s;
                  // Simulate some slots as taken
                  const isTaken = [2, 5, 9, 13, 17].includes(idx);
                  return (
                    <button
                      key={s}
                      onClick={() => !isTaken && setSlot(s)}
                      disabled={isTaken}
                      style={{
                        padding: '10px 6px',
                        border: `1.5px solid ${selected ? C.primary : isTaken ? '#F1F5F9' : C.border}`,
                        borderRadius: 10, fontSize: 12, fontWeight: 700,
                        cursor: isTaken ? 'not-allowed' : 'pointer',
                        background: selected
                          ? 'linear-gradient(135deg, #6366F1, #06B6D4)'
                          : isTaken ? '#F8FAFC' : '#fff',
                        color: selected ? '#fff' : isTaken ? '#CBD5E1' : C.text,
                        fontFamily: 'inherit', transition: 'all .12s',
                        boxShadow: selected ? '0 4px 12px rgba(30,64,175,.3)' : 'none',
                        textDecoration: isTaken ? 'line-through' : 'none',
                      }}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
              {/* Legend */}
              <div style={{ display: 'flex', gap: 16, marginTop: 14, flexWrap: 'wrap' }}>
                {[
                  { color: 'linear-gradient(135deg, #6366F1, #06B6D4)', label: 'Selected', textColor: '#fff' },
                  { color: '#fff',   label: 'Available', border: C.border,  textColor: C.text    },
                  { color: '#F8FAFC', label: 'Taken',   border: '#F1F5F9', textColor: '#CBD5E1' },
                ].map(l => (
                  <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <div style={{
                      width: 28, height: 22, borderRadius: 6,
                      background: l.color, border: `1.5px solid ${l.border || 'transparent'}`,
                    }} />
                    <span style={{ fontSize: 11, color: C.textMuted, fontWeight: 600 }}>{l.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CTA */}
          {doctor && date && slot && (
            <div style={{
              background: 'linear-gradient(135deg,#EEF2FF,#C7D2FE)',
              borderRadius: 16, padding: '16px 20px',
              border: `1px solid rgba(30,64,175,.15)`,
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              flexWrap: 'wrap', gap: 12,
            }}>
              <div>
                <p style={{ margin: 0, fontSize: 13, color: C.textMuted }}>Ready to book with</p>
                <p style={{ margin: '2px 0 0', fontWeight: 800, color: C.text }}>
                  {doctor.name} · {slot} · ₹{doctor.fee}
                </p>
              </div>
              <Button size="lg" onClick={() => setStep(2)} iconRight="chevronRight">
                Review Booking
              </Button>
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════
          STEP 2 — Summary & Confirm
      ══════════════════════════════════════════════ */}
      {step === 2 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          <button
            onClick={() => setStep(1)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              background: C.primaryLight, border: 'none', cursor: 'pointer',
              color: C.primary, fontWeight: 700, fontSize: 13,
              fontFamily: 'inherit', padding: '8px 14px', borderRadius: 10,
              width: 'fit-content',
            }}
          >
            <Icon name="chevronLeft" size={14} color={C.primary} />
            Back
          </button>

          <div style={{
            background: '#fff', borderRadius: 20,
            border: `1px solid ${C.border}`,
            boxShadow: '0 4px 20px rgba(0,0,0,.05)',
            overflow: 'hidden',
          }}>
            {/* Summary header */}
            <div style={{
              background: 'linear-gradient(125deg, #4F46E5, #6366F1, #06B6D4)',
              padding: 'clamp(16px,3vw,24px) clamp(16px,3vw,28px)',
              position: 'relative', overflow: 'hidden',
            }}>
              <div style={{ position: 'absolute', right: -30, top: -30, width: 160, height: 160, borderRadius: '50%', background: 'rgba(255,255,255,.05)' }} />
              <div style={{ position: 'relative', zIndex: 1 }}>
                <p style={{ margin: '0 0 4px', color: 'rgba(255,255,255,.6)', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>
                  Review Your Booking
                </p>
                <p style={{ margin: 0, color: '#fff', fontSize: 20, fontWeight: 900 }}>
                  {doctor.name}
                </p>
                <p style={{ margin: '4px 0 0', color: 'rgba(255,255,255,.65)', fontSize: 13 }}>
                  {dept.name} · {date} · {slot}
                </p>
              </div>
            </div>

            {/* Rows */}
            <div style={{ padding: isMobile ? '0 16px' : '0 28px' }}>
              {[
                { icon: 'stethoscope', label: 'Doctor',          value: doctor.name,        accent: false },
                { icon: 'calendar',   label: 'Department',       value: dept.name,           accent: false },
                { icon: 'calendar',   label: 'Appointment Date', value: date,                accent: false },
                { icon: 'clock',      label: 'Time Slot',        value: `${slot} – ${slot.split(':')[0]}:${String(parseInt(slot.split(':')[1])+15).padStart(2,'0')}`, accent: false },
                { icon: 'creditCard', label: 'Consultation Fee', value: `₹${doctor.fee}`,   accent: true  },
              ].map(row => (
                <div key={row.label} style={{
                  display: 'flex', alignItems: 'center', gap: 14,
                  padding: '14px 0', borderBottom: `1px solid ${C.border}`,
                }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                    background: row.accent ? '#FEF2F2' : C.primaryLight,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Icon name={row.icon} color={row.accent ? C.danger : C.primary} size={16} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: 0, fontSize: 11, color: C.textMuted, fontWeight: 600, textTransform: 'uppercase', letterSpacing: .5 }}>{row.label}</p>
                    <p style={{ margin: '3px 0 0', fontWeight: 800, fontSize: 14, color: row.accent ? C.danger : C.text }}>{row.value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer note + confirm button */}
            <div style={{ padding: isMobile ? '16px' : '20px 28px 28px' }}>
              <div style={{
                display: 'flex', gap: 10, padding: '12px 14px',
                background: '#FFFBEB', borderRadius: 12, border: '1px solid #FDE68A',
                marginBottom: 20,
              }}>
                <Icon name="alertTriangle" size={16} color="#D97706" />
                <p style={{ margin: 0, fontSize: 12, color: '#92400E', lineHeight: 1.6 }}>
                  Please arrive 10 minutes early. Bring any previous reports or prescriptions.
                  Cancellations must be made at least 2 hours before the appointment.
                </p>
              </div>
              <Button fullWidth size="lg" onClick={handleConfirm} iconRight="check">
                Confirm & Book Appointment
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}