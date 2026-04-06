import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { patientService } from '../../services/patientService';
import { TreatmentPlan, TreatmentPlanMilestone } from '../../types';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { C } from '../../utils/uiConstants';
import Icon from '../../components/ui/Icon';
import RichButton from '../../components/ui/RichButton';
import RichCard from '../../components/ui/RichCard';
import { Badge, StatCard, EmptyState } from '../../components/ui/SharedUI';

const getPlanStatusBadge = (status: string) => {
  switch (status.toUpperCase()) {
    case 'ACTIVE': return { label: 'Active', bg: '#D1FAE5', color: '#065F46' };
    case 'COMPLETED': return { label: 'Completed', bg: '#DBEAFE', color: '#1D4ED8' };
    case 'ON_HOLD': return { label: 'On Hold', bg: '#FEF3C7', color: '#92400E' };
    case 'CANCELLED': return { label: 'Cancelled', bg: '#FEE2E2', color: '#991B1B' };
    default: return { label: status, bg: '#F1F5F9', color: '#475569' };
  }
};

const getMilestoneStyle = (status: string) => {
  switch (status.toUpperCase()) {
    case 'COMPLETED': return { bg: '#D1FAE5', color: '#065F46', icon: 'check' as const };
    case 'IN_PROGRESS': return { bg: '#DBEAFE', color: '#1D4ED8', icon: 'clock' as const };
    case 'SKIPPED': return { bg: '#F1F5F9', color: '#64748B', icon: 'x' as const };
    default: return { bg: '#FEF3C7', color: '#92400E', icon: 'clock' as const };
  }
};

const getTopStripGradient = (status: string) => {
  switch (status.toUpperCase()) {
    case 'ACTIVE': return 'linear-gradient(135deg, #1E40AF, #3B82F6)';
    case 'COMPLETED': return 'linear-gradient(135deg, #059669, #10B981)';
    default: return 'linear-gradient(135deg, #D97706, #F59E0B)';
  }
};

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function MilestoneTimeline({ milestones }: { milestones: TreatmentPlanMilestone[] }) {
  const sorted = [...milestones].sort((a, b) => a.sequenceOrder - b.sequenceOrder);

  return (
    <div style={{ marginTop: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
        <Icon name="appointments" size={16} color={C.primary} />
        <h4 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: C.text }}>Milestones</h4>
      </div>
      <div style={{ position: 'relative', paddingLeft: 24 }}>
        {/* Vertical timeline line */}
        <div
          style={{
            position: 'absolute', left: 9, top: 6, bottom: 6,
            width: 2, background: C.border, borderRadius: 1,
          }}
        />
        {sorted.map((ms, idx) => {
          const msStyle = getMilestoneStyle(ms.status);
          return (
            <div key={ms.id} style={{ position: 'relative', paddingBottom: idx < sorted.length - 1 ? 20 : 0 }}>
              {/* Dot */}
              <div
                style={{
                  position: 'absolute', left: -18, top: 4,
                  width: 14, height: 14, borderRadius: '50%',
                  background: msStyle.bg,
                  border: `2px solid ${msStyle.color}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  zIndex: 1,
                }}
              >
                {ms.status === 'COMPLETED' && (
                  <Icon name="check" size={8} color={msStyle.color} />
                )}
                {ms.status === 'IN_PROGRESS' && (
                  <div style={{ width: 5, height: 5, borderRadius: '50%', background: msStyle.color }} />
                )}
              </div>

              <div
                style={{
                  background: '#fff',
                  border: `1px solid ${C.border}`,
                  borderRadius: 12,
                  padding: '12px 16px',
                  borderLeft: `3px solid ${msStyle.color}`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                  <p
                    style={{
                      margin: 0, fontSize: 13, fontWeight: 700,
                      color: ms.status === 'COMPLETED' ? C.textMuted : C.text,
                      textDecoration: ms.status === 'SKIPPED' ? 'line-through' : undefined,
                    }}
                  >
                    {ms.milestoneName}
                  </p>
                  <Badge bg={msStyle.bg} color={msStyle.color}>{ms.status.replace('_', ' ')}</Badge>
                </div>

                {ms.description && (
                  <p style={{ margin: '6px 0 0', fontSize: 12, color: C.textMuted, lineHeight: 1.5 }}>
                    {ms.description}
                  </p>
                )}

                <div style={{ display: 'flex', gap: 12, marginTop: 8, flexWrap: 'wrap' }}>
                  {ms.targetDate && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#94A3B8', fontWeight: 500 }}>
                      <Icon name="calendar" size={11} color="#94A3B8" />
                      Target: {formatDate(ms.targetDate)}
                    </span>
                  )}
                  {ms.completedDate && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: C.success, fontWeight: 500 }}>
                      <Icon name="check" size={11} color={C.success} />
                      Completed: {formatDate(ms.completedDate)}
                    </span>
                  )}
                </div>

                {ms.notes && (
                  <p
                    style={{
                      margin: '8px 0 0',
                      fontSize: 11,
                      color: C.textMuted,
                      background: C.bg,
                      padding: '8px 10px',
                      borderRadius: 8,
                      lineHeight: 1.5,
                    }}
                  >
                    {ms.notes}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function MyTreatmentPlans() {
  const [treatmentPlans, setTreatmentPlans] = useState<TreatmentPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [expandedPlan, setExpandedPlan] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');

  useEffect(() => {
    const fetchTreatmentPlans = async () => {
      setLoading(true);
      try {
        const data = await patientService.getMyTreatmentPlans(page, 20);
        if (filter === 'active') {
          setTreatmentPlans(data.content.filter(p => p.status.toUpperCase() === 'ACTIVE'));
        } else if (filter === 'completed') {
          setTreatmentPlans(data.content.filter(p => p.status.toUpperCase() === 'COMPLETED'));
        } else {
          setTreatmentPlans(data.content);
        }
        setTotalPages(data.totalPages);
      } catch (error) {
        toast.error('Failed to load treatment plans');
      } finally {
        setLoading(false);
      }
    };

    fetchTreatmentPlans();
  }, [page, filter]);

  const activePlans = treatmentPlans.filter(p => p.status.toUpperCase() === 'ACTIVE').length;
  const completedPlans = treatmentPlans.filter(p => p.status.toUpperCase() === 'COMPLETED').length;

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}>
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const filters: { key: typeof filter; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'active', label: 'Active' },
    { key: 'completed', label: 'Completed' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* ── Header ────────────────────────────────────────── */}
      <div>
        <h1 style={{ margin: 0, fontSize: 'clamp(20px, 3vw, 26px)', fontWeight: 800, color: C.text }}>
          Treatment Plans
        </h1>
        <p style={{ margin: '4px 0 0', fontSize: 13, color: C.textMuted, fontWeight: 500 }}>
          Track your treatment progress and milestones
        </p>
      </div>

      {/* ── Stats Row ─────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
        <StatCard label="Active Plans" value={activePlans} iconName="activity" color={C.success} bg="#D1FAE5" />
        <StatCard label="Completed" value={completedPlans} iconName="check" color={C.primary} bg="#DBEAFE" />
        <StatCard label="Total Plans" value={treatmentPlans.length} iconName="treatment" color={C.purple} bg="#EDE9FE" />
      </div>

      {/* ── Filter Tabs ───────────────────────────────────── */}
      <div style={{ display: 'flex', gap: 8 }}>
        {filters.map(f => {
          const isActive = filter === f.key;
          return (
            <button
              key={f.key}
              onClick={() => { setFilter(f.key); setPage(0); }}
              style={{
                padding: '8px 20px',
                borderRadius: 20,
                fontSize: 13,
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
                transition: 'all .18s',
                background: isActive
                  ? `linear-gradient(135deg, ${C.primary}, ${C.primaryMid})`
                  : '#fff',
                color: isActive ? '#fff' : C.textMuted,
                boxShadow: isActive
                  ? '0 4px 14px rgba(30,64,175,.25)'
                  : `0 1px 4px rgba(0,0,0,.06)`,
                fontFamily: 'inherit',
              }}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* ── Plan Cards ────────────────────────────────────── */}
      {treatmentPlans.length === 0 ? (
        <RichCard style={{ padding: 24 }}>
          <EmptyState
            iconName="treatment"
            title="No treatment plans found"
            subtitle="Treatment plans will appear here when your doctor creates them for you."
          />
        </RichCard>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {treatmentPlans.map(plan => {
            const isExpanded = expandedPlan === plan.id;
            const statusBadge = getPlanStatusBadge(plan.status);
            const completedMilestones = plan.milestones.filter(m => m.status === 'COMPLETED').length;
            const totalMilestones = plan.milestones.length;
            const progressPct = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;

            return (
              <RichCard key={plan.id} style={{ overflow: 'hidden' }}>
                {/* Color top strip */}
                <div style={{ height: 5, background: getTopStripGradient(plan.status) }} />

                <div style={{ padding: '20px 24px' }}>
                  {/* Plan Header */}
                  <div
                    style={{ cursor: 'pointer' }}
                    onClick={() => setExpandedPlan(isExpanded ? null : plan.id)}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                          <div
                            style={{
                              width: 36, height: 36, borderRadius: 10,
                              background: C.primaryLight,
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            <Icon name="treatment" size={18} color={C.primary} />
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: C.text }}>
                              {plan.planName}
                            </h3>
                            {plan.diagnosis && (
                              <p style={{ margin: '2px 0 0', fontSize: 12, color: C.textMuted, fontWeight: 500 }}>
                                {plan.diagnosis}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Meta row */}
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 10 }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: C.textMuted, fontWeight: 500 }}>
                            <Icon name="user" size={13} color={C.textMuted} />
                            Dr. {plan.doctorName}
                          </span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: C.textMuted, fontWeight: 500 }}>
                            <Icon name="calendar" size={13} color={C.textMuted} />
                            {formatDate(plan.startDate)}
                            {plan.expectedEndDate && ` – ${formatDate(plan.expectedEndDate)}`}
                          </span>
                          {plan.estimatedDuration && (
                            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: C.textMuted, fontWeight: 500 }}>
                              <Icon name="clock" size={13} color={C.textMuted} />
                              {plan.estimatedDuration}
                            </span>
                          )}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                        <Badge bg={statusBadge.bg} color={statusBadge.color}>{statusBadge.label}</Badge>
                        <div
                          style={{
                            width: 28, height: 28, borderRadius: 8,
                            background: C.bg,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            transition: 'transform .2s',
                            transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                          }}
                        >
                          <Icon name="chevronRight" size={14} color={C.textMuted} />
                        </div>
                      </div>
                    </div>

                    {/* Progress bar */}
                    {totalMilestones > 0 && (
                      <div style={{ marginTop: 14 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                          <span style={{ fontSize: 11, fontWeight: 600, color: C.textMuted }}>
                            Progress
                          </span>
                          <span style={{ fontSize: 11, fontWeight: 700, color: C.text }}>
                            {completedMilestones}/{totalMilestones} steps · {progressPct}%
                          </span>
                        </div>
                        <div
                          style={{
                            height: 6,
                            borderRadius: 3,
                            background: '#E2E8F0',
                            overflow: 'hidden',
                          }}
                        >
                          <div
                            style={{
                              height: '100%',
                              width: `${progressPct}%`,
                              borderRadius: 3,
                              background: progressPct === 100
                                ? 'linear-gradient(90deg, #059669, #10B981)'
                                : `linear-gradient(90deg, ${C.primary}, ${C.primaryMid})`,
                              transition: 'width .4s ease',
                            }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Step chips */}
                    {totalMilestones > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                        {[...plan.milestones]
                          .sort((a, b) => a.sequenceOrder - b.sequenceOrder)
                          .map(ms => {
                            const msStyle = getMilestoneStyle(ms.status);
                            return (
                              <span
                                key={ms.id}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                  padding: '3px 10px',
                                  borderRadius: 12,
                                  fontSize: 10,
                                  fontWeight: 600,
                                  background: msStyle.bg,
                                  color: msStyle.color,
                                }}
                              >
                                <Icon name={msStyle.icon} size={10} color={msStyle.color} />
                                {ms.milestoneName}
                              </span>
                            );
                          })}
                      </div>
                    )}
                  </div>

                  {/* ── Buttons Row ────────────────────────────── */}
                  <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                    <RichButton variant="secondary" size="sm" iconLeft="download">Download</RichButton>
                    <RichButton variant="whatsapp" size="sm" iconLeft="whatsapp">WhatsApp</RichButton>
                  </div>

                  {/* ── Expanded Details ───────────────────────── */}
                  {isExpanded && (
                    <div
                      style={{
                        marginTop: 20,
                        paddingTop: 20,
                        borderTop: `1px solid ${C.border}`,
                      }}
                    >
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
                        {plan.treatmentGoals && (
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                              <Icon name="star" size={14} color={C.warning} />
                              <h4 style={{ margin: 0, fontSize: 12, fontWeight: 700, color: C.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                Treatment Goals
                              </h4>
                            </div>
                            <p style={{ margin: 0, fontSize: 13, color: C.text, lineHeight: 1.6 }}>{plan.treatmentGoals}</p>
                          </div>
                        )}
                        {plan.treatmentApproach && (
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                              <Icon name="shield" size={14} color={C.accent} />
                              <h4 style={{ margin: 0, fontSize: 12, fontWeight: 700, color: C.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                Treatment Approach
                              </h4>
                            </div>
                            <p style={{ margin: 0, fontSize: 13, color: C.text, lineHeight: 1.6 }}>{plan.treatmentApproach}</p>
                          </div>
                        )}
                        {plan.proceduresPlanned && (
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                              <Icon name="appointments" size={14} color={C.purple} />
                              <h4 style={{ margin: 0, fontSize: 12, fontWeight: 700, color: C.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                Procedures Planned
                              </h4>
                            </div>
                            <p style={{ margin: 0, fontSize: 13, color: C.text, lineHeight: 1.6 }}>{plan.proceduresPlanned}</p>
                          </div>
                        )}
                        {plan.expectedEndDate && (
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                              <Icon name="calendar" size={14} color={C.danger} />
                              <h4 style={{ margin: 0, fontSize: 12, fontWeight: 700, color: C.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                Expected End Date
                              </h4>
                            </div>
                            <p style={{ margin: 0, fontSize: 13, color: C.text, lineHeight: 1.6 }}>
                              {new Date(plan.expectedEndDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                            </p>
                          </div>
                        )}
                      </div>

                      {plan.progressNotes && (
                        <div style={{ marginTop: 16 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                            <Icon name="fileText" size={14} color={C.primary} />
                            <h4 style={{ margin: 0, fontSize: 12, fontWeight: 700, color: C.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                              Progress Notes
                            </h4>
                          </div>
                          <p
                            style={{
                              margin: 0,
                              fontSize: 13,
                              color: C.text,
                              lineHeight: 1.6,
                              background: C.bg,
                              padding: '12px 14px',
                              borderRadius: 10,
                              border: `1px solid ${C.border}`,
                            }}
                          >
                            {plan.progressNotes}
                          </p>
                        </div>
                      )}

                      {plan.milestones.length > 0 && (
                        <MilestoneTimeline milestones={plan.milestones} />
                      )}
                    </div>
                  )}
                </div>
              </RichCard>
            );
          })}
        </div>
      )}

      {/* ── Pagination ────────────────────────────────────── */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, padding: '8px 0' }}>
          <RichButton
            variant="ghost"
            size="sm"
            iconLeft="chevronLeft"
            disabled={page === 0}
            onClick={() => setPage(Math.max(0, page - 1))}
          >
            Previous
          </RichButton>
          <span style={{ fontSize: 13, fontWeight: 600, color: C.textMuted }}>
            Page {page + 1} of {totalPages}
          </span>
          <RichButton
            variant="ghost"
            size="sm"
            iconRight="chevronRight"
            disabled={page >= totalPages - 1}
            onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
          >
            Next
          </RichButton>
        </div>
      )}
    </div>
  );
}
