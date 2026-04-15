import React, { useState } from 'react';
import { C } from '../../utils/constants';
import { useResponsive } from '../../utils/responsive';
import Card   from '../../components/ui/Card';
import Icon   from '../../components/ui/Icon';
import Button from '../../components/ui/Button';
import { StatCard, EmptyState } from '../../components/ui/SharedUI';
import { useToast } from '../../context/ToastContext';

const PRESCRIPTIONS = [
  {
    id: 1, date: '2026-03-10', doctor: 'Dr. Venkat Reddy', dept: 'Cardiology',
    meds: [
      { name: 'Aspirin 75mg',      dosage: '1 tablet after food',  duration: '30 days' },
      { name: 'Atorvastatin 40mg', dosage: '1 tablet at night',    duration: '30 days' },
      { name: 'Metoprolol 50mg',   dosage: '½ tablet twice daily', duration: '30 days' },
    ],
    notes: 'Take with food. Avoid alcohol. Follow up in 1 month.',
  },
  {
    id: 2, date: '2026-03-18', doctor: 'Dr. Amit Kumar', dept: 'Cardiology',
    meds: [
      { name: 'Ramipril 5mg',    dosage: '1 tablet every morning', duration: '60 days' },
      { name: 'Furosemide 40mg', dosage: '1 tablet every morning', duration: '30 days' },
    ],
    notes: 'Monitor BP daily. Restrict salt intake.',
  },
];

export default function Prescriptions() {
  const { isMobile, isTablet } = useResponsive();
  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';
  const { showToast } = useToast();
  const [expanded, setExpanded] = useState(1);
  const totalMeds = PRESCRIPTIONS.reduce((s, p) => s + p.meds.length, 0);

  return (
    <div style={{ padding: pad, width: '100%', boxSizing: 'border-box' }}>
      {/* Header */}
      <div style={{ marginBottom: isMobile ? 14 : 22 }}>
        <h2 style={{ margin: 0, fontSize: 'clamp(17px,3vw,22px)', fontWeight: 900, color: C.text }}>My Prescriptions</h2>
        <p style={{ margin: '4px 0 0', fontSize: 13, color: C.textMuted }}>Your medication history from all consultations</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(auto-fit, minmax(160px, 1fr))', gap: isMobile ? 10 : 14, marginBottom: isMobile ? 14 : 20 }}>
        <StatCard label="Total Prescriptions" value={PRESCRIPTIONS.length} iconName="prescription" color={C.accent}  bg="#ECFEFF" trend="All time" />
        <StatCard label="Active Medications"   value={totalMeds}            iconName="activity"     color={C.purple} bg="#F5F3FF" trend="Currently taking" />
      </div>

      {/* Prescription cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {PRESCRIPTIONS.length === 0
          ? (
            <Card style={{ padding: 'clamp(14px,2vw,24px)' }}>
              <EmptyState iconName="prescription" title="No prescriptions yet" subtitle="Prescriptions from your doctor visits will appear here." />
            </Card>
          )
          : PRESCRIPTIONS.map(p => {
            const isOpen = expanded === p.id;
            return (
              <div key={p.id} style={{
                background: '#fff',
                borderRadius: 18,
                border: `1px solid ${isOpen ? 'rgba(30,64,175,.2)' : C.border}`,
                boxShadow: isOpen ? '0 8px 24px rgba(30,64,175,.08)' : '0 2px 8px rgba(0,0,0,.04)',
                overflow: 'hidden',
                transition: 'box-shadow .2s, border-color .2s',
              }}>
                {/* Coloured top strip */}
                <div style={{
                  height: 4,
                  background: isOpen
                    ? 'linear-gradient(90deg, #6366F1, #06B6D4)'
                    : C.border,
                  transition: 'background .3s',
                }} />

                {/* Header */}
                <div
                  onClick={() => setExpanded(isOpen ? null : p.id)}
                  style={{
                    padding: 'clamp(14px, 2vw, 20px) clamp(16px, 2vw, 22px)',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    cursor: 'pointer', userSelect: 'none',
                    background: isOpen ? '#F8FAFF' : '#fff',
                    transition: 'background .2s',
                    flexWrap: 'wrap', gap: 12,
                  }}
                >
                  <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                    <div style={{
                      width: 46, height: 46, borderRadius: 13,
                      background: isOpen ? C.primaryLight : C.bg,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0, transition: 'background .2s',
                    }}>
                      <Icon name="prescription" color={isOpen ? C.primary : C.textMuted} size={20} />
                    </div>
                    <div>
                      <p style={{ margin: 0, fontWeight: 800, fontSize: 15, color: C.text }}>{p.doctor}</p>
                      <p style={{ margin: '3px 0 0', fontSize: 12, color: C.textMuted }}>{p.dept} · {p.date}</p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{
                      fontSize: 11, fontWeight: 700,
                      background: isOpen ? C.primaryLight : C.bg,
                      border: `1px solid ${isOpen ? '#93C5FD' : C.border}`,
                      color: isOpen ? C.primary : C.textMuted,
                      padding: '3px 10px', borderRadius: 20,
                    }}>
                      {p.meds.length} medication{p.meds.length !== 1 ? 's' : ''}
                    </span>
                    <div style={{
                      width: 28, height: 28, borderRadius: 8,
                      background: isOpen ? C.primaryLight : C.bg,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      transform: isOpen ? 'rotate(90deg)' : 'rotate(0deg)',
                      transition: 'transform .25s, background .2s',
                    }}>
                      <Icon name="chevronRight" size={14} color={isOpen ? C.primary : C.textMuted} />
                    </div>
                  </div>
                </div>

                {/* Body */}
                {isOpen && (
                  <div style={{ padding: '0 clamp(16px, 2vw, 22px) clamp(16px, 2vw, 22px)' }}>
                    {/* Medication table */}
                    <div style={{
                      background: C.bg, borderRadius: 12,
                      overflow: 'hidden', marginBottom: 14,
                      border: `1px solid ${C.border}`,
                    }}>
                      {/* Table header */}
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: isMobile ? '1fr' : '2fr 2fr 1fr',
                        padding: '10px 16px',
                        background: C.primaryLight,
                        fontSize: 10, fontWeight: 800, color: C.primary,
                        textTransform: 'uppercase', letterSpacing: .8,
                      }}>
                        <span>Medication</span><span>Dosage</span><span>Duration</span>
                      </div>
                      {p.meds.map((m, i) => (
                        <div
                          key={m.name}
                          style={{
                            display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '2fr 2fr 1fr',
                            padding: '12px 16px',
                            background: i % 2 === 0 ? '#fff' : '#F8FAFC',
                            borderTop: `1px solid ${C.border}`,
                          }}
                        >
                          <span style={{ fontWeight: 700, fontSize: 13, color: C.text }}>{m.name}</span>
                          <span style={{ fontSize: 12, color: C.textMuted }}>{m.dosage}</span>
                          <span style={{
                            fontSize: 12, color: C.primary, fontWeight: 700,
                            background: C.primaryLight, padding: '2px 8px', borderRadius: 8,
                            display: 'inline-block', textAlign: 'center',
                          }}>
                            {m.duration}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Notes */}
                    {p.notes && (
                      <div style={{
                        display: 'flex', gap: 10, padding: '12px 14px',
                        background: '#FFFBEB', borderRadius: 12,
                        border: '1px solid #FDE68A', marginBottom: 16,
                      }}>
                        <Icon name="alertTriangle" size={16} color="#D97706" />
                        <p style={{ margin: 0, fontSize: 12, color: '#92400E', lineHeight: 1.6 }}>{p.notes}</p>
                      </div>
                    )}

                    {/* Actions */}
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                      <Button size="sm" variant="secondary" iconLeft="download"
                        onClick={() => showToast('Prescription downloaded!', 'success')}>
                        Download PDF
                      </Button>
                      <Button size="sm" variant="whatsapp" iconLeft="whatsapp"
                        onClick={() => showToast('Sent to WhatsApp!', 'success')}>
                        Send via WhatsApp
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
      </div>
    </div>
  );
}
