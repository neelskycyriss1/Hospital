import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { admissionService } from '../../services/admissionService';
import { Admission, AdmissionStatus } from '../../types';
import { C } from '../../utils/uiConstants';
import RichCard from '../../components/ui/RichCard';
import { Badge, StatCard, EmptyState } from '../../components/ui/SharedUI';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const STATUS_STYLES: Record<string, { bg: string; color: string; label: string }> = {
  ADMITTED:    { bg: '#D1FAE5', color: '#065F46', label: 'Currently Admitted' },
  TRANSFERRED: { bg: '#DBEAFE', color: '#1D4ED8', label: 'Transferred' },
  DISCHARGED:  { bg: '#F1F5F9', color: '#475569', label: 'Discharged' },
  DECEASED:    { bg: '#FEE2E2', color: '#991B1B', label: 'Deceased' },
};

export default function MyAdmissions() {
  const [admissions, setAdmissions] = useState<Admission[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const page = await admissionService.getMyAdmissions(0, 50);
        setAdmissions(page.content);
      } catch { toast.error('Failed to load admissions'); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const active = admissions.filter(a => a.status === AdmissionStatus.ADMITTED);
  const discharged = admissions.filter(a => a.status === AdmissionStatus.DISCHARGED);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 64 }}><LoadingSpinner size="lg" /></div>;

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(125deg, #4C1D95 0%, #6D28D9 40%, #7C3AED 70%, #A78BFA 100%)',
        borderRadius: 20, padding: 'clamp(24px, 4vw, 32px)', color: '#fff', position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: -30, right: -30, width: 140, height: 140, borderRadius: '50%', background: 'rgba(255,255,255,.08)' }} />
        <h1 style={{ margin: 0, fontSize: 'clamp(22px, 3vw, 28px)', fontWeight: 800 }}>My Hospital Stays</h1>
        <p style={{ margin: '6px 0 0', fontSize: 14, opacity: 0.8 }}>View your hospitalization history, treatments, and charges</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12 }}>
        <StatCard label="Total Stays" value={admissions.length} iconName="user" color="#7C3AED" bg="#F3E8FF" />
        <StatCard label="Currently Admitted" value={active.length} iconName="check" color="#059669" bg="#ECFDF5" trend={active.length > 0 ? 'active' : ''} />
        <StatCard label="Discharged" value={discharged.length} iconName="calendar" color="#1E40AF" bg="#EFF6FF" />
        <StatCard label="Total Charges" value={`₹${admissions.reduce((s, a) => s + a.totalAmount, 0).toLocaleString()}`} iconName="payment" color="#D97706" bg="#FFFBEB" />
      </div>

      {/* Active Admission */}
      {active.length > 0 && (
        <div>
          <h2 style={{ margin: '0 0 12px', fontSize: 18, fontWeight: 800, color: C.text }}>Current Admission</h2>
          {active.map(adm => (
            <AdmissionCard key={adm.id} adm={adm} expanded={expanded === adm.id} onToggle={() => setExpanded(expanded === adm.id ? null : adm.id)} />
          ))}
        </div>
      )}

      {/* Past Admissions */}
      <div>
        <h2 style={{ margin: '0 0 12px', fontSize: 18, fontWeight: 800, color: C.text }}>
          {active.length > 0 ? 'Past Admissions' : 'All Admissions'}
        </h2>
        {(active.length > 0 ? discharged : admissions).length === 0 ? (
          <EmptyState iconName="user" title="No hospitalizations" subtitle="Your hospital stay records will appear here" />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {(active.length > 0 ? discharged : admissions).map(adm => (
              <AdmissionCard key={adm.id} adm={adm} expanded={expanded === adm.id} onToggle={() => setExpanded(expanded === adm.id ? null : adm.id)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function AdmissionCard({ adm, expanded, onToggle }: { adm: Admission; expanded: boolean; onToggle: () => void }) {
  const ss = STATUS_STYLES[adm.status] || STATUS_STYLES.ADMITTED;
  const isActive = adm.status === AdmissionStatus.ADMITTED;

  return (
    <RichCard style={{ padding: 0, overflow: 'hidden', border: isActive ? '2px solid #10B981' : undefined }}>
      <div
        onClick={onToggle}
        style={{ padding: '16px 20px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}
      >
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span style={{ fontSize: 14, fontWeight: 800, color: C.text }}>{adm.admissionNumber}</span>
            <Badge bg={ss.bg} color={ss.color}>{ss.label}</Badge>
            {adm.isEmergency && <Badge bg="#FEE2E2" color="#991B1B">Emergency</Badge>}
          </div>
          <p style={{ margin: 0, fontSize: 13, color: C.textMuted }}>
            <strong>Reason:</strong> {adm.admissionReason}
          </p>
          <p style={{ margin: '2px 0 0', fontSize: 12, color: C.textMuted }}>
            Dr. {adm.admittingDoctorName}{adm.departmentName && ` • ${adm.departmentName}`}
          </p>
        </div>
        <div style={{ textAlign: 'right', minWidth: 130 }}>
          <p style={{ margin: 0, fontSize: 12, color: C.textMuted }}>
            {new Date(adm.admissionDate).toLocaleDateString()} — {adm.actualDischarge ? new Date(adm.actualDischarge).toLocaleDateString() : 'Present'}
          </p>
          <p style={{ margin: '4px 0 0', fontSize: 14, fontWeight: 800, color: '#D97706' }}>₹{adm.totalAmount.toLocaleString()}</p>
          <p style={{ margin: '2px 0 0', fontSize: 12, fontWeight: 600, color: C.textMuted }}>{adm.stayDurationDays} day{adm.stayDurationDays !== 1 ? 's' : ''}</p>
          {adm.currentBed && (
            <p style={{ margin: '4px 0 0', fontSize: 11, color: C.primary, fontWeight: 600 }}>
              {adm.currentBed.wardName} &gt; Room {adm.currentBed.roomNumber}
            </p>
          )}
        </div>
      </div>

      {expanded && (
        <div style={{ borderTop: `1px solid ${C.border}`, padding: '16px 20px', background: C.bg }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
            {adm.diagnosis && (
              <div><p style={labelStyle}>Diagnosis</p><p style={valStyle}>{adm.diagnosis}</p></div>
            )}
            {adm.conditionAtAdmission && (
              <div><p style={labelStyle}>Condition at Admission</p><p style={valStyle}>{adm.conditionAtAdmission}</p></div>
            )}
            {adm.conditionAtDischarge && (
              <div><p style={labelStyle}>Condition at Discharge</p><p style={valStyle}>{adm.conditionAtDischarge}</p></div>
            )}
            {adm.dischargeNotes && (
              <div><p style={labelStyle}>Discharge Notes</p><p style={valStyle}>{adm.dischargeNotes}</p></div>
            )}
            {adm.followUpInstructions && (
              <div><p style={labelStyle}>Follow-up Instructions</p><p style={valStyle}>{adm.followUpInstructions}</p></div>
            )}
            {adm.medicationsOnDischarge && (
              <div><p style={labelStyle}>Medications on Discharge</p><p style={valStyle}>{adm.medicationsOnDischarge}</p></div>
            )}
            {adm.dietaryInstructions && (
              <div><p style={labelStyle}>Dietary Instructions</p><p style={valStyle}>{adm.dietaryInstructions}</p></div>
            )}
            {adm.activityRestrictions && (
              <div><p style={labelStyle}>Activity Restrictions</p><p style={valStyle}>{adm.activityRestrictions}</p></div>
            )}
            {adm.insuranceProvider && (
              <div><p style={labelStyle}>Insurance</p><p style={valStyle}>{adm.insuranceProvider} ({adm.insurancePolicyNumber})</p></div>
            )}
          </div>
        </div>
      )}
    </RichCard>
  );
}

const labelStyle: React.CSSProperties = { margin: 0, fontSize: 11, fontWeight: 700, color: C.textMuted, textTransform: 'uppercase' };
const valStyle: React.CSSProperties = { margin: '4px 0 0', fontSize: 13, fontWeight: 600, color: C.text };
