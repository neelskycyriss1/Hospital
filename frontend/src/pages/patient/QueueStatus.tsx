import { useEffect, useState } from 'react';
import { queueService } from '../../services/queueService';
import { QueueEntry, QueueStatus as QueueStatusEnum } from '../../types';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { C } from '../../utils/uiConstants';
import Icon from '../../components/ui/Icon';
import RichCard from '../../components/ui/RichCard';
import { Badge, EmptyState } from '../../components/ui/SharedUI';

const getStatusBadge = (status: QueueStatusEnum) => {
  switch (status) {
    case QueueStatusEnum.WAITING:
      return { label: 'Waiting', bg: '#FEF3C7', color: '#92400E' };
    case QueueStatusEnum.CALLED:
      return { label: 'Called - Please Proceed', bg: '#D1FAE5', color: '#065F46' };
    case QueueStatusEnum.IN_CONSULTATION:
      return { label: 'In Consultation', bg: '#DBEAFE', color: '#1D4ED8' };
    case QueueStatusEnum.SENT_TO_LAB:
    case QueueStatusEnum.LAB_SAMPLE_COLLECTED:
    case QueueStatusEnum.LAB_IN_PROGRESS:
      return { label: 'Waiting for lab reports', bg: '#EDE9FE', color: '#6D28D9' };
    case QueueStatusEnum.LAB_REPORTS_READY:
      return { label: 'Lab reports ready', bg: '#DBEAFE', color: '#1D4ED8' };
    case QueueStatusEnum.REFERRED_OUT:
      return { label: 'Referred to another doctor', bg: '#FEF3C7', color: '#92400E' };
    case QueueStatusEnum.COMPLETED:
      return { label: 'Completed', bg: '#D1FAE5', color: '#065F46' };
    case QueueStatusEnum.SKIPPED:
      return { label: 'Cancelled', bg: '#FEE2E2', color: '#991B1B' };
    default:
      return { label: status, bg: '#F1F5F9', color: '#475569' };
  }
};

function DetailChip({ icon, label }: { icon: string; label: string }) {
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        background: 'rgba(255,255,255,.15)',
        backdropFilter: 'blur(4px)',
        borderRadius: 20,
        padding: '6px 14px',
        fontSize: 12,
        fontWeight: 600,
        color: 'rgba(255,255,255,.92)',
      }}
    >
      <Icon name={icon} size={14} color="rgba(255,255,255,.8)" />
      {label}
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '12px 0',
        borderBottom: `1px solid ${C.border}`,
      }}
    >
      <span style={{ fontSize: 13, color: C.textMuted, fontWeight: 500 }}>{label}</span>
      <span style={{ fontSize: 13, color: C.text, fontWeight: 700 }}>{value}</span>
    </div>
  );
}

export default function QueueStatus() {
  const [queueEntry, setQueueEntry] = useState<QueueEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchQueueStatus = async () => {
      try {
        const data = await queueService.getMyQueueStatus();
        setQueueEntry(data);
        setError(null);
      } catch (err: any) {
        if (err.response?.status === 404) {
          setError('You are not in any queue today');
        } else {
          setError('Failed to load queue status');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchQueueStatus();
    const interval = setInterval(fetchQueueStatus, 10000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}>
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <h1 style={{ margin: 0, fontSize: 'clamp(20px, 3vw, 26px)', fontWeight: 800, color: C.text }}>
          Queue Status
        </h1>
        <RichCard style={{ padding: 24 }}>
          <EmptyState
            iconName="queue"
            title="You are not in any queue today"
            subtitle="Check in for your appointment to join the queue and track your real-time waiting position."
          />
          <p
            style={{
              textAlign: 'center',
              fontSize: 11,
              color: '#94A3B8',
              fontWeight: 500,
              margin: '8px 0 0',
            }}
          >
            <Icon name="clock" size={12} color="#94A3B8" /> This page auto-refreshes every 10 seconds
          </p>
        </RichCard>
      </div>
    );
  }

  if (!queueEntry) return null;

  const statusInfo = getStatusBadge(queueEntry.status);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* ── Gradient Banner ───────────────────────────────── */}
      <div
        style={{
          background: 'linear-gradient(125deg, #1E3A8A 0%, #1E40AF 40%, #2563EB 70%, #06B6D4 100%)',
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
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <Icon name="queue" size={22} color="rgba(255,255,255,.8)" />
            <p style={{ margin: 0, fontSize: 14, fontWeight: 600, opacity: 0.85 }}>Your Queue Number</p>
          </div>

          <h1
            style={{
              margin: '8px 0 16px',
              fontSize: 'clamp(56px, 8vw, 80px)',
              fontWeight: 900,
              lineHeight: 1,
              letterSpacing: -2,
            }}
          >
            #{queueEntry.queueNumber}
          </h1>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {queueEntry.estimatedWaitMinutes != null && (
              <DetailChip icon="clock" label={`Est. Wait: ~${queueEntry.estimatedWaitMinutes} mins`} />
            )}
            <DetailChip icon="user" label={`Doctor: Dr. ${queueEntry.doctorName}`} />
            <DetailChip icon="briefcase" label={`Department: ${queueEntry.departmentName}`} />
            <DetailChip icon="calendar" label={`Date: ${queueEntry.queueDate}`} />
          </div>
        </div>
      </div>

      {/* ── Called Alert ───────────────────────────────────── */}
      {queueEntry.status === QueueStatusEnum.CALLED && (
        <div
          style={{
            background: 'linear-gradient(135deg, #059669, #10B981)',
            borderRadius: 14,
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            boxShadow: '0 4px 14px rgba(16,185,129,.25)',
          }}
        >
          <div
            style={{
              width: 40, height: 40, borderRadius: 12,
              background: 'rgba(255,255,255,.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Icon name="bell" size={20} color="#fff" />
          </div>
          <div>
            <p style={{ margin: 0, fontSize: 15, fontWeight: 800, color: '#fff' }}>
              It's your turn!
            </p>
            <p style={{ margin: '2px 0 0', fontSize: 13, color: 'rgba(255,255,255,.85)', fontWeight: 500 }}>
              Please proceed to Dr. {queueEntry.doctorName}'s consultation room.
            </p>
          </div>
        </div>
      )}

      {/* ── Referred Out Alert ────────────────────────────── */}
      {queueEntry.status === QueueStatusEnum.REFERRED_OUT && (
        <div
          style={{
            background: '#FFFBEB',
            border: '1.5px solid #FCD34D',
            borderRadius: 14,
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <div
            style={{
              width: 40, height: 40, borderRadius: 12,
              background: '#FEF3C7',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Icon name="alertTriangle" size={20} color="#D97706" />
          </div>
          <div>
            <p style={{ margin: 0, fontSize: 15, fontWeight: 800, color: '#92400E' }}>
              You have been referred to another doctor.
            </p>
            <p style={{ margin: '2px 0 0', fontSize: 13, color: '#A16207', fontWeight: 500 }}>
              Please check with the front desk or follow the instructions from your current doctor.
            </p>
          </div>
        </div>
      )}

      {/* ── Queue Details Card ────────────────────────────── */}
      <RichCard style={{ padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <div
            style={{
              width: 36, height: 36, borderRadius: 10,
              background: C.primaryLight,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <Icon name="fileText" size={18} color={C.primary} />
          </div>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: C.text }}>Queue Details</h2>
        </div>

        <DetailRow label="Doctor" value={`Dr. ${queueEntry.doctorName}`} />
        <DetailRow label="Department" value={queueEntry.departmentName} />
        <DetailRow label="Date" value={queueEntry.queueDate} />
        <DetailRow
          label="Check-in Time"
          value={new Date(queueEntry.checkInTime).toLocaleTimeString()}
        />
        {queueEntry.reasonForVisit && (
          <DetailRow label="Reason" value={queueEntry.reasonForVisit} />
        )}

        {/* Status Badge */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: 14,
          }}
        >
          <span style={{ fontSize: 13, color: C.textMuted, fontWeight: 500 }}>Status</span>
          <Badge bg={statusInfo.bg} color={statusInfo.color}>{statusInfo.label}</Badge>
        </div>
      </RichCard>

      {/* ── Auto-refresh Notice ───────────────────────────── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          padding: '8px 0',
        }}
      >
        <Icon name="clock" size={13} color="#94A3B8" />
        <p style={{ margin: 0, fontSize: 12, color: '#94A3B8', fontWeight: 500 }}>
          This page auto-refreshes every 10 seconds
        </p>
      </div>
    </div>
  );
}
