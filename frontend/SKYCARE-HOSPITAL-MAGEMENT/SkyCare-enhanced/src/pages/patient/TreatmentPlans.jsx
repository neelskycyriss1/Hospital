import React, { useState } from 'react';
import { C } from '../../utils/constants';
import { useResponsive } from '../../utils/responsive';
import Card   from '../../components/ui/Card';
import Icon   from '../../components/ui/Icon';
import Button from '../../components/ui/Button';
import { Badge, StatCard, EmptyState } from '../../components/ui/SharedUI';
import { useToast } from '../../context/ToastContext';

const STATUS_STYLE = {
  Active:    { bg: '#D1FAE5', color: '#065F46' },
  Completed: { bg: '#C7D2FE', color: '#6366F1' },
  Paused:    { bg: '#FEF3C7', color: '#92400E' },
};
const STATUS_BAR_COLOR = {
  Active:    'linear-gradient(90deg, #6366F1, #06B6D4)',
  Completed: 'linear-gradient(90deg, #10B981, #06B6D4)',
  Paused:    'linear-gradient(90deg, #F59E0B, #FCD34D)',
};

const PLANS = [
  {
    id: 1, name: 'Cardiac Rehabilitation Plan',
    doctor: 'Dr. Venkat Reddy', dept: 'Cardiology',
    start: '2026-02-15', end: '2026-05-15',
    status: 'Active', progress: 40,
    steps: ['Initial Assessment', 'Medication Management', 'Exercise Therapy', 'Dietary Counseling', 'Follow-up Review'],
    description: 'A structured 3-month cardiac rehab program to improve cardiovascular health post-diagnosis.',
  },
  {
    id: 2, name: 'Hypertension Management',
    doctor: 'Dr. Amit Kumar', dept: 'Cardiology',
    start: '2026-01-01', end: '2026-01-31',
    status: 'Completed', progress: 100,
    steps: ['BP Monitoring', 'Medication Adjustment', 'Lifestyle Modification'],
    description: '30-day intensive blood pressure management protocol with lifestyle coaching.',
  },
];

export default function TreatmentPlans() {
  const { isMobile, isTablet } = useResponsive();
  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';
  const { showToast } = useToast();
  const [tab, setTab] = useState('All');

  const filtered = tab === 'All' ? PLANS : PLANS.filter(p => p.status === tab);

  const TAB_COLORS = { All: C.primary, Active: C.success, Completed: C.primaryMid };

  return (
    <div style={{ padding: pad, width: '100%', boxSizing: 'border-box' }}>
      {/* Header */}
      <div style={{ marginBottom: isMobile ? 14 : 22 }}>
        <h2 style={{ margin: 0, fontSize: 'clamp(17px,3vw,22px)', fontWeight: 900, color: C.text }}>Treatment Plans</h2>
        <p style={{ margin: '4px 0 0', fontSize: 13, color: C.textMuted }}>Your personalised care programs from your care team</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(auto-fit, minmax(160px, 1fr))', gap: isMobile ? 10 : 14, marginBottom: isMobile ? 14 : 20 }}>
        <StatCard label="Active Plans" value={PLANS.filter(p => p.status === 'Active').length}    iconName="activity"  color={C.success}   bg="#D1FAE5" trend="In progress" />
        <StatCard label="Completed"   value={PLANS.filter(p => p.status === 'Completed').length}  iconName="check"     color={C.primaryMid} bg="#C7D2FE" trend="Finished" />
        <StatCard label="Total Plans" value={PLANS.length}                                          iconName="treatment" color={C.warning}   bg="#FFFBEB" trend="All time" />
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {['All', 'Active', 'Completed'].map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              padding: '8px 20px', borderRadius: 20,
              border: `1.5px solid ${tab === t ? (TAB_COLORS[t] || C.primary) : C.border}`,
              background: tab === t ? (TAB_COLORS[t] || C.primary) : '#fff',
              color: tab === t ? '#fff' : C.textMuted,
              fontWeight: 700, fontSize: 12, cursor: 'pointer',
              fontFamily: 'inherit', transition: 'all .15s',
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Plan cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {filtered.length === 0
          ? (
            <Card style={{ padding: 'clamp(14px,2vw,24px)' }}>
              <EmptyState iconName="treatment" title="No treatment plans found" subtitle="Plans will appear here when your doctor creates them." />
            </Card>
          )
          : filtered.map(plan => {
            const sc = STATUS_STYLE[plan.status] || {};
            const completedSteps = Math.round((plan.progress / 100) * plan.steps.length);
            const barColor = STATUS_BAR_COLOR[plan.status] || STATUS_BAR_COLOR.Active;

            return (
              <div key={plan.id} style={{
                background: '#fff',
                borderRadius: 18,
                border: `1px solid ${C.border}`,
                boxShadow: '0 4px 16px rgba(0,0,0,.05)',
                overflow: 'hidden',
              }}>
                {/* Coloured top strip */}
                <div style={{ height: 5, background: barColor }} />

                <div style={{ padding: 'clamp(18px, 2vw, 26px)' }}>
                  {/* Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14, flexWrap: 'wrap', gap: 12 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                        <div style={{
                          width: 38, height: 38, borderRadius: 11,
                          background: C.primaryLight,
                          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                        }}>
                          <Icon name="treatment" color={C.primary} size={18} />
                        </div>
                        <p style={{ margin: 0, fontWeight: 900, fontSize: 16, color: C.text, lineHeight: 1.2 }}>{plan.name}</p>
                      </div>
                      <p style={{ margin: '0 0 3px', fontSize: 13, color: C.textMuted, paddingLeft: isMobile ? 0 : 48 }}>{plan.doctor} · {plan.dept}</p>
                      <p style={{ margin: 0, fontSize: 12, color: C.textMuted, paddingLeft: 48 }}>
                        📅 {plan.start} → {plan.end}
                      </p>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                      <Badge bg={sc.bg} color={sc.color}>{plan.status}</Badge>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <Button size="sm" variant="secondary" iconLeft="download"
                          onClick={() => showToast('Plan downloaded!', 'success')}>Download</Button>
                        <Button size="sm" variant="whatsapp"  iconLeft="whatsapp"
                          onClick={() => showToast('Sent to WhatsApp!', 'success')}>Share</Button>
                      </div>
                    </div>
                  </div>

                  <p style={{ margin: '0 0 18px', fontSize: 13, color: C.textMuted, lineHeight: 1.65 }}>{plan.description}</p>

                  {/* Progress bar */}
                  <div style={{ marginBottom: 18, background: C.bg, borderRadius: 12, padding: '14px 18px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: C.textMuted }}>Overall Progress</span>
                      <span style={{ fontSize: 14, fontWeight: 900, color: C.primary }}>{plan.progress}%</span>
                    </div>
                    <div style={{ height: 10, background: C.border, borderRadius: 6, overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', width: `${plan.progress}%`,
                        background: barColor,
                        borderRadius: 6, transition: 'width .8s ease',
                        boxShadow: plan.progress > 0 ? '0 0 8px rgba(30,64,175,.3)' : 'none',
                      }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
                      <span style={{ fontSize: 11, color: C.textMuted }}>{completedSteps} of {plan.steps.length} steps done</span>
                      <span style={{ fontSize: 11, color: C.textMuted }}>
                        {plan.status === 'Completed' ? '✅ Complete' : `${plan.steps.length - completedSteps} remaining`}
                      </span>
                    </div>
                  </div>

                  {/* Steps */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {plan.steps.map((s, i) => {
                      const done   = i < completedSteps;
                      const active = i === completedSteps;
                      return (
                        <span
                          key={s}
                          style={{
                            display: 'flex', alignItems: 'center', gap: 5,
                            padding: '5px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700,
                            background: done ? '#D1FAE5' : active ? C.primaryLight : C.bg,
                            color:      done ? '#065F46' : active ? C.primary : C.textMuted,
                            border: `1px solid ${done ? '#6EE7B7' : active ? '#93C5FD' : C.border}`,
                            boxShadow: active ? '0 0 0 2px rgba(30,64,175,.15)' : 'none',
                          }}
                        >
                          {done && <Icon name="check" size={10} color="#065F46" />}
                          {active && <span style={{ width: 6, height: 6, borderRadius: '50%', background: C.primary, animation: 'pulse 1.5s infinite' }} />}
                          {s}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
}
