import React, { useState } from 'react';
import { C } from '../../utils/constants';
import { useResponsive } from '../../utils/responsive';
import Card   from '../../components/ui/Card';
import Icon   from '../../components/ui/Icon';
import Button from '../../components/ui/Button';
import { Badge, EmptyState } from '../../components/ui/SharedUI';
import { useToast } from '../../context/ToastContext';

const STATUS_STYLE = {
  Scheduled:    { bg: '#C7D2FE', color: '#6366F1', bar: '#6366F1' },
  'Checked In': { bg: '#D1FAE5', color: '#065F46', bar: '#10B981' },
  Completed:    { bg: '#F1F5F9', color: '#475569', bar: '#94A3B8' },
  Cancelled:    { bg: '#FEE2E2', color: '#991B1B', bar: '#EF4444' },
};

const INITIAL_APPOINTMENTS = [
  { id: 1, doctor: 'Dr. Venkat Reddy', spec: 'Interventional Cardiology', dept: 'Cardiology', date: '2026-03-28', time: '09:00–09:15', status: 'Scheduled', fee: 1000 },
];

export default function MyAppointments() {
  const { isMobile, isTablet } = useResponsive();
  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';
  const { showToast } = useToast();
  const [appointments, setAppointments] = useState(INITIAL_APPOINTMENTS);
  const [activeTab, setActiveTab] = useState('upcoming');

  const updateStatus = (id, status) => setAppointments(prev => prev.map(a => a.id === id ? { ...a, status } : a));

  const upcoming = appointments.filter(a => !['Completed', 'Cancelled'].includes(a.status));
  const past     = appointments.filter(a =>  ['Completed', 'Cancelled'].includes(a.status));

  return (
    <div style={{ padding: pad, width: '100%', boxSizing: 'border-box' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 'clamp(17px,3vw,22px)', fontWeight: 900, color: C.text }}>My Appointments</h2>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: C.textMuted }}>View and manage your scheduled visits</p>
        </div>
      </div>

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(auto-fit, minmax(150px, 1fr))', gap: isMobile ? 10 : 14, marginBottom: isMobile ? 14 : 22 }}>
        {[
          { label: 'Scheduled',   value: appointments.filter(a => a.status === 'Scheduled').length,   color: '#6366F1', bg: '#C7D2FE', icon: 'calendar'    },
          { label: 'Checked In',  value: appointments.filter(a => a.status === 'Checked In').length,  color: '#065F46', bg: '#D1FAE5', icon: 'check'        },
          { label: 'Completed',   value: appointments.filter(a => a.status === 'Completed').length,   color: '#475569', bg: '#F1F5F9', icon: 'clock'        },
          { label: 'Cancelled',   value: appointments.filter(a => a.status === 'Cancelled').length,   color: '#991B1B', bg: '#FEE2E2', icon: 'x'            },
        ].map(s => (
          <div key={s.label} style={{
            background: '#fff', borderRadius: 14, padding: '14px 16px',
            border: `1px solid ${C.border}`, boxShadow: '0 2px 8px rgba(0,0,0,.04)',
            display: 'flex', alignItems: 'center', gap: 12,
          }}>
            <div style={{ width: 40, height: 40, borderRadius: 11, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Icon name={s.icon} color={s.color} size={18} />
            </div>
            <div>
              <p style={{ margin: 0, fontSize: 'clamp(17px,3vw,22px)', fontWeight: 900, color: C.text, lineHeight: 1 }}>{s.value}</p>
              <p style={{ margin: '3px 0 0', fontSize: 11, color: C.textMuted, fontWeight: 600 }}>{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, marginBottom: 20, background: C.bg, borderRadius: 12, padding: 4, width: 'fit-content' }}>
        {[['upcoming', `Upcoming (${upcoming.length})`], ['past', `Past (${past.length})`]].map(([key, label]) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            style={{
              padding: '8px 20px', borderRadius: 9, border: 'none',
              background: activeTab === key ? '#fff' : 'transparent',
              color: activeTab === key ? C.primary : C.textMuted,
              fontWeight: 700, fontSize: 13, cursor: 'pointer',
              fontFamily: 'inherit', transition: 'all .18s',
              boxShadow: activeTab === key ? '0 2px 8px rgba(0,0,0,.08)' : 'none',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Upcoming list */}
      {activeTab === 'upcoming' && (
        <div>
          {upcoming.length === 0
            ? (
              <Card style={{ padding: 'clamp(14px,2vw,24px)' }}>
                <EmptyState iconName="calendar" title="No upcoming appointments" subtitle="Book an appointment to get started" />
              </Card>
            )
            : upcoming.map(a => {
              const sc = STATUS_STYLE[a.status] || STATUS_STYLE.Scheduled;
              return (
                <div key={a.id} style={{
                  background: '#fff',
                  border: `1px solid ${C.border}`,
                  borderLeft: `4px solid ${sc.bar}`,
                  borderRadius: 16, padding: 'clamp(14px,2vw,20px)',
                  marginBottom: 14,
                  boxShadow: '0 2px 8px rgba(0,0,0,.04)',
                }}>
                  {/* Top row */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
                    <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                      <div style={{
                        width: 50, height: 50, borderRadius: 14,
                        background: C.primaryLight,
                        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                      }}>
                        <Icon name="stethoscope" color={C.primary} size={22} />
                      </div>
                      <div>
                        <p style={{ margin: 0, fontWeight: 800, fontSize: 15, color: C.text }}>{a.doctor}</p>
                        <p style={{ margin: '2px 0', fontSize: 12, color: C.textMuted }}>{a.spec}</p>
                        <span style={{
                          fontSize: 10, fontWeight: 700,
                          background: '#EEF2FF', color: C.primary,
                          padding: '2px 8px', borderRadius: 8,
                        }}>
                          {a.dept}
                        </span>
                      </div>
                    </div>
                    <Badge bg={sc.bg} color={sc.color}>{a.status}</Badge>
                  </div>

                  {/* Meta info */}
                  <div style={{
                    display: 'flex', gap: 16, fontSize: 13, color: C.textMuted,
                    marginBottom: 16, flexWrap: 'wrap',
                    padding: '10px 14px', background: C.bg, borderRadius: 10,
                  }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <Icon name="calendar" size={14} color={C.primary} /> {a.date}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <Icon name="clock" size={14} color={C.primary} /> {a.time}
                    </span>
                    <span style={{ fontWeight: 800, color: C.danger, display: 'flex', alignItems: 'center', gap: 4 }}>
                      ₹{a.fee}
                    </span>
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    {a.status === 'Scheduled' && (
                      <>
                        <Button variant="success" size="sm" iconLeft="check"
                          onClick={() => { updateStatus(a.id, 'Checked In'); showToast("Checked in! You're in the queue.", 'success'); }}>
                          Check In
                        </Button>
                        <Button variant="danger" size="sm"
                          onClick={() => { updateStatus(a.id, 'Cancelled'); showToast('Appointment cancelled.', 'info'); }}>
                          Cancel
                        </Button>
                      </>
                    )}
                    {a.status === 'Checked In' && (
                      <Button variant="secondary" size="sm"
                        onClick={() => { updateStatus(a.id, 'Completed'); showToast('Appointment completed.', 'success'); }}>
                        Mark Completed
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      )}

      {/* Past list */}
      {activeTab === 'past' && (
        <div>
          {past.length === 0
            ? (
              <Card style={{ padding: 'clamp(14px,2vw,24px)' }}>
                <EmptyState iconName="clock" title="No past appointments" />
              </Card>
            )
            : past.map(a => {
              const sc = STATUS_STYLE[a.status] || STATUS_STYLE.Completed;
              return (
                <div key={a.id} style={{
                  background: '#FAFAFA',
                  border: `1px solid ${C.border}`,
                  borderLeft: `4px solid ${sc.bar}`,
                  borderRadius: 14, padding: '14px 18px',
                  marginBottom: 10,
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  flexWrap: 'wrap', gap: 12,
                  opacity: 0.8,
                }}>
                  <div>
                    <p style={{ margin: 0, fontWeight: 700, fontSize: 14, color: C.text }}>{a.doctor}</p>
                    <p style={{ margin: '3px 0 0', fontSize: 12, color: C.textMuted }}>{a.date} · {a.time}</p>
                  </div>
                  <Badge bg={sc.bg} color={sc.color}>{a.status}</Badge>
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
}
