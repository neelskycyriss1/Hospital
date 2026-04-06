import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { admissionService } from '../../services/admissionService';
import { Admission, InpatientDashboard } from '../../types';
import { C } from '../../utils/uiConstants';
import Icon from '../../components/ui/Icon';
import RichButton from '../../components/ui/RichButton';
import RichCard from '../../components/ui/RichCard';
import { Badge, StatCard, EmptyState } from '../../components/ui/SharedUI';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Link } from 'react-router-dom';

const STATUS_STYLES: Record<string, { bg: string; color: string; label: string }> = {
  ADMITTED:     { bg: '#D1FAE5', color: '#065F46', label: 'Admitted' },
  TRANSFERRED:  { bg: '#DBEAFE', color: '#1D4ED8', label: 'Transferred' },
  DISCHARGED:   { bg: '#F1F5F9', color: '#475569', label: 'Discharged' },
  DECEASED:     { bg: '#FEE2E2', color: '#991B1B', label: 'Deceased' },
};

export default function AdmissionManagement() {
  const [dashboard, setDashboard] = useState<InpatientDashboard | null>(null);
  const [admissions, setAdmissions] = useState<Admission[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'active' | 'all'>('active');

  useEffect(() => {
    const load = async () => {
      try {
        const [dash, active] = await Promise.all([
          admissionService.getDashboard(),
          admissionService.getActiveAdmissions(),
        ]);
        setDashboard(dash);
        setAdmissions(active);
      } catch { toast.error('Failed to load in-patient data'); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const loadTab = async (tab: 'active' | 'all') => {
    setActiveTab(tab);
    try {
      if (tab === 'active') {
        setAdmissions(await admissionService.getActiveAdmissions());
      } else {
        const page = await admissionService.getAllAdmissions(0, 50);
        setAdmissions(page.content);
      }
    } catch { toast.error('Failed to load admissions'); }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 64 }}><LoadingSpinner size="lg" /></div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 1100, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: C.text }}>In-Patient Management</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: C.textMuted }}>Monitor admissions, bed occupancy, and patient care</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link to="/admin/wards" style={{ textDecoration: 'none' }}>
            <RichButton variant="secondary" size="sm" iconLeft="briefcase">Ward Management</RichButton>
          </Link>
        </div>
      </div>

      {/* Dashboard Stats */}
      {dashboard && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12 }}>
          <StatCard label="Active Admissions" value={dashboard.activeAdmissions} iconName="user" color="#1E40AF" bg="#EFF6FF" />
          <StatCard label="Available Beds" value={dashboard.availableBeds} iconName="check" color="#059669" bg="#ECFDF5" />
          <StatCard label="Occupied Beds" value={dashboard.occupiedBeds} iconName="clock" color="#DC2626" bg="#FEF2F2" />
          <StatCard label="Scheduled Surgeries" value={dashboard.scheduledSurgeries} iconName="briefcase" color="#7C3AED" bg="#F3E8FF" />
        </div>
      )}

      {/* Ward Occupancy */}
      {dashboard && dashboard.wardOccupancy.length > 0 && (
        <RichCard style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '14px 20px', borderBottom: `1px solid ${C.border}` }}>
            <h2 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: C.text }}>Ward Occupancy</h2>
          </div>
          <div style={{ padding: '16px 20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
            {dashboard.wardOccupancy.map(wo => (
              <div key={wo.wardName} style={{ padding: '12px 16px', borderRadius: 12, background: C.bg, border: `1px solid ${C.border}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: C.text }}>{wo.wardName}</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: wo.occupancyRate > 80 ? '#DC2626' : '#059669' }}>{wo.occupancyRate}%</span>
                </div>
                <div style={{ height: 5, borderRadius: 3, background: '#E2E8F0', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${wo.occupancyRate}%`, borderRadius: 3, background: wo.occupancyRate > 80 ? '#DC2626' : wo.occupancyRate > 50 ? '#D97706' : '#059669' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 10, color: C.textMuted, fontWeight: 600 }}>
                  <span>{wo.availableBeds} free</span>
                  <span>{wo.occupiedBeds}/{wo.totalBeds} beds</span>
                </div>
              </div>
            ))}
          </div>
        </RichCard>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, background: C.bg, borderRadius: 12, padding: 4, width: 'fit-content' }}>
        {(['active', 'all'] as const).map(tab => (
          <button key={tab} onClick={() => loadTab(tab)} style={{
            padding: '8px 20px', borderRadius: 10, border: 'none', cursor: 'pointer', fontWeight: 700,
            fontSize: 13, fontFamily: 'inherit', transition: 'all .18s',
            background: activeTab === tab ? '#fff' : 'transparent', color: activeTab === tab ? C.primary : C.textMuted,
            boxShadow: activeTab === tab ? '0 2px 8px rgba(0,0,0,.08)' : 'none',
          }}>
            {tab === 'active' ? 'Currently Admitted' : 'All Admissions'}
          </button>
        ))}
      </div>

      {/* Admissions List */}
      {admissions.length === 0 ? (
        <EmptyState iconName="user" title="No admissions found" subtitle={activeTab === 'active' ? 'No patients currently admitted' : 'No admission records yet'} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {admissions.map(adm => {
            const ss = STATUS_STYLES[adm.status] || STATUS_STYLES.ADMITTED;
            return (
              <Link key={adm.id} to={`/admin/admissions/${adm.id}`} style={{ textDecoration: 'none' }}>
                <RichCard style={{ padding: '16px 20px', cursor: 'pointer', transition: 'all .18s' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                    <div style={{ flex: 1, minWidth: 200 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                        <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: C.text }}>{adm.patientName}</h3>
                        <Badge bg={ss.bg} color={ss.color}>{ss.label}</Badge>
                        {adm.isEmergency && <Badge bg="#FEE2E2" color="#991B1B">EMERGENCY</Badge>}
                      </div>
                      <p style={{ margin: 0, fontSize: 12, color: C.textMuted }}>
                        {adm.admissionNumber} &bull; MRN: {adm.patientMrn}
                      </p>
                      <p style={{ margin: '4px 0 0', fontSize: 12, color: C.textMuted }}>
                        <strong>Doctor:</strong> Dr. {adm.admittingDoctorName}
                        {adm.departmentName && <> &bull; {adm.departmentName}</>}
                      </p>
                      <p style={{ margin: '2px 0 0', fontSize: 12, color: C.textMuted }}>
                        <strong>Reason:</strong> {adm.admissionReason}
                      </p>
                    </div>
                    <div style={{ textAlign: 'right', minWidth: 140 }}>
                      <p style={{ margin: 0, fontSize: 12, color: C.textMuted }}>
                        Admitted: {new Date(adm.admissionDate).toLocaleDateString()}
                      </p>
                      <p style={{ margin: '2px 0 0', fontSize: 12, fontWeight: 700, color: C.text }}>
                        Stay: {adm.stayDurationDays} day{adm.stayDurationDays !== 1 ? 's' : ''}
                      </p>
                      {adm.currentBed && (
                        <p style={{ margin: '4px 0 0', fontSize: 11, color: C.primary, fontWeight: 600 }}>
                          <Icon name="user" size={11} color={C.primary} /> {adm.currentBed.wardName} &gt; {adm.currentBed.roomNumber} &gt; {adm.currentBed.bedNumber}
                        </p>
                      )}
                      {adm.totalAmount > 0 && (
                        <p style={{ margin: '4px 0 0', fontSize: 14, fontWeight: 800, color: '#D97706' }}>
                          ₹{adm.totalAmount.toLocaleString()}
                        </p>
                      )}
                    </div>
                  </div>
                </RichCard>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
