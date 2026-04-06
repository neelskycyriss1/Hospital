import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { admissionService } from '../../services/admissionService';
import { wardService } from '../../services/wardService';
import {
  Admission, AdmissionStatus, AdmissionCharge, SurgeryRecord, AdmissionVitals,
  AdmissionMedication, BedInfo, ChargeCategory, SurgeryStatus,
} from '../../types';
import { C } from '../../utils/uiConstants';
import Icon from '../../components/ui/Icon';
import RichButton from '../../components/ui/RichButton';
import RichCard from '../../components/ui/RichCard';
import { Badge, EmptyState, Modal } from '../../components/ui/SharedUI';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const STATUS_STYLES: Record<string, { bg: string; color: string }> = {
  ADMITTED: { bg: '#D1FAE5', color: '#065F46' },
  TRANSFERRED: { bg: '#DBEAFE', color: '#1D4ED8' },
  DISCHARGED: { bg: '#F1F5F9', color: '#475569' },
  DECEASED: { bg: '#FEE2E2', color: '#991B1B' },
};

const SURGERY_STATUS_STYLES: Record<string, { bg: string; color: string }> = {
  SCHEDULED: { bg: '#DBEAFE', color: '#1D4ED8' },
  IN_PROGRESS: { bg: '#FEF3C7', color: '#92400E' },
  COMPLETED: { bg: '#D1FAE5', color: '#065F46' },
  CANCELLED: { bg: '#FEE2E2', color: '#991B1B' },
  POSTPONED: { bg: '#F3E8FF', color: '#7C3AED' },
};

type Tab = 'overview' | 'charges' | 'surgeries' | 'vitals' | 'medications' | 'bed_history';

export default function AdmissionDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [admission, setAdmission] = useState<Admission | null>(null);
  const [charges, setCharges] = useState<AdmissionCharge[]>([]);
  const [surgeries, setSurgeries] = useState<SurgeryRecord[]>([]);
  const [vitals, setVitals] = useState<AdmissionVitals[]>([]);
  const [medications, setMedications] = useState<AdmissionMedication[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [showChargeModal, setShowChargeModal] = useState(false);
  const [showDischargeModal, setShowDischargeModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [showVitalsModal, setShowVitalsModal] = useState(false);
  const [showMedModal, setShowMedModal] = useState(false);
  const [showSurgeryModal, setShowSurgeryModal] = useState(false);
  const [availableBeds, setAvailableBeds] = useState<BedInfo[]>([]);

  const [chargeForm, setChargeForm] = useState({ category: 'ROOM' as string, description: '', quantity: 1, unitPrice: 0, notes: '' });
  const [dischargeForm, setDischargeForm] = useState({ dischargeType: 'NORMAL', conditionAtDischarge: '', dischargeNotes: '', followUpInstructions: '' });
  const [transferForm, setTransferForm] = useState({ newBedId: '', transferReason: '' });
  const [vitalsForm, setVitalsForm] = useState({ temperature: '', bloodPressureSystolic: '', bloodPressureDiastolic: '', pulseRate: '', spo2: '', notes: '' });
  const [medForm, setMedForm] = useState({ medicineName: '', dosage: '', frequency: '', route: 'ORAL', instructions: '' });
  const [surgeryForm, setSurgeryForm] = useState({ surgeryName: '', surgeryType: '', scheduledDate: '', operatingRoom: '', anesthesiaType: '', estimatedCost: '' });

  const loadAdmission = async () => {
    if (!id) return;
    try {
      const [adm, ch, sg, vt, md] = await Promise.all([
        admissionService.getAdmission(id),
        admissionService.getCharges(id),
        admissionService.getSurgeries(id),
        admissionService.getVitals(id),
        admissionService.getMedications(id),
      ]);
      setAdmission(adm);
      setCharges(ch);
      setSurgeries(sg);
      setVitals(vt);
      setMedications(md);
    } catch { toast.error('Failed to load admission'); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadAdmission(); }, [id]);

  const handleAddCharge = async () => {
    if (!id) return;
    try {
      await admissionService.addCharge(id, {
        category: chargeForm.category as ChargeCategory,
        description: chargeForm.description,
        quantity: chargeForm.quantity,
        unitPrice: chargeForm.unitPrice,
        notes: chargeForm.notes || undefined,
      });
      toast.success('Charge added');
      setShowChargeModal(false);
      setChargeForm({ category: 'ROOM', description: '', quantity: 1, unitPrice: 0, notes: '' });
      loadAdmission();
    } catch (e: any) { toast.error(e.response?.data?.message || 'Failed'); }
  };

  const handleDischarge = async () => {
    if (!id) return;
    try {
      await admissionService.dischargePatient(id, dischargeForm);
      toast.success('Patient discharged');
      setShowDischargeModal(false);
      loadAdmission();
    } catch (e: any) { toast.error(e.response?.data?.message || 'Failed'); }
  };

  const handleTransfer = async () => {
    if (!id || !transferForm.newBedId) return;
    try {
      await admissionService.transferBed(id, transferForm.newBedId, transferForm.transferReason);
      toast.success('Patient transferred');
      setShowTransferModal(false);
      setTransferForm({ newBedId: '', transferReason: '' });
      loadAdmission();
    } catch (e: any) { toast.error(e.response?.data?.message || 'Failed'); }
  };

  const handleRecordVitals = async () => {
    if (!id) return;
    try {
      await admissionService.recordVitals(id, {
        temperature: vitalsForm.temperature ? +vitalsForm.temperature : undefined,
        bloodPressureSystolic: vitalsForm.bloodPressureSystolic ? +vitalsForm.bloodPressureSystolic : undefined,
        bloodPressureDiastolic: vitalsForm.bloodPressureDiastolic ? +vitalsForm.bloodPressureDiastolic : undefined,
        pulseRate: vitalsForm.pulseRate ? +vitalsForm.pulseRate : undefined,
        spo2: vitalsForm.spo2 ? +vitalsForm.spo2 : undefined,
        notes: vitalsForm.notes || undefined,
      });
      toast.success('Vitals recorded');
      setShowVitalsModal(false);
      setVitalsForm({ temperature: '', bloodPressureSystolic: '', bloodPressureDiastolic: '', pulseRate: '', spo2: '', notes: '' });
      loadAdmission();
    } catch (e: any) { toast.error(e.response?.data?.message || 'Failed'); }
  };

  const handlePrescribeMed = async () => {
    if (!id) return;
    try {
      await admissionService.prescribeMedication(id, medForm);
      toast.success('Medication prescribed');
      setShowMedModal(false);
      setMedForm({ medicineName: '', dosage: '', frequency: '', route: 'ORAL', instructions: '' });
      loadAdmission();
    } catch (e: any) { toast.error(e.response?.data?.message || 'Failed'); }
  };

  const handleScheduleSurgery = async () => {
    if (!id || !admission) return;
    try {
      await admissionService.scheduleSurgery(id, {
        surgeryName: surgeryForm.surgeryName,
        surgeryType: surgeryForm.surgeryType || undefined,
        leadSurgeonId: admission.admittingDoctorId,
        scheduledDate: new Date(surgeryForm.scheduledDate).toISOString(),
        operatingRoom: surgeryForm.operatingRoom || undefined,
        anesthesiaType: surgeryForm.anesthesiaType || undefined,
        estimatedCost: surgeryForm.estimatedCost ? +surgeryForm.estimatedCost : undefined,
      });
      toast.success('Surgery scheduled');
      setShowSurgeryModal(false);
      setSurgeryForm({ surgeryName: '', surgeryType: '', scheduledDate: '', operatingRoom: '', anesthesiaType: '', estimatedCost: '' });
      loadAdmission();
    } catch (e: any) { toast.error(e.response?.data?.message || 'Failed'); }
  };

  const openTransferModal = async () => {
    try {
      const beds = await wardService.getAvailableBeds();
      setAvailableBeds(beds);
      setShowTransferModal(true);
    } catch { toast.error('Failed to load available beds'); }
  };

  if (loading || !admission) return <div style={{ display: 'flex', justifyContent: 'center', padding: 64 }}><LoadingSpinner size="lg" /></div>;

  const ss = STATUS_STYLES[admission.status] || STATUS_STYLES.ADMITTED;
  const isAdmitted = admission.status === AdmissionStatus.ADMITTED;
  const totalCharges = charges.reduce((s, c) => s + c.totalPrice, 0);

  const tabs: { key: Tab; label: string; count?: number }[] = [
    { key: 'overview', label: 'Overview' },
    { key: 'charges', label: 'Charges', count: charges.length },
    { key: 'surgeries', label: 'Surgeries', count: surgeries.length },
    { key: 'vitals', label: 'Vitals', count: vitals.length },
    { key: 'medications', label: 'Medications', count: medications.length },
    { key: 'bed_history', label: 'Bed History', count: admission.bedHistory?.length },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 1000, margin: '0 auto' }}>
      {/* Header Banner */}
      <div style={{
        background: 'linear-gradient(125deg, #0F172A 0%, #1E293B 50%, #334155 100%)',
        borderRadius: 20, padding: 'clamp(20px, 3vw, 28px)', color: '#fff', position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: -20, right: -20, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,.06)' }} />
        <RichButton variant="ghost" size="sm" iconLeft="chevronLeft" onClick={() => navigate(-1)}
          style={{ background: 'rgba(255,255,255,.1)', color: '#fff', border: 'none', marginBottom: 12 }}>
          Back
        </RichButton>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>{admission.patientName}</h1>
              <Badge bg={ss.bg} color={ss.color}>{admission.status}</Badge>
              {admission.isEmergency && <Badge bg="#FEE2E2" color="#991B1B">EMERGENCY</Badge>}
            </div>
            <p style={{ margin: '4px 0 0', fontSize: 13, opacity: 0.7 }}>
              {admission.admissionNumber} &bull; MRN: {admission.patientMrn}
            </p>
            <p style={{ margin: '2px 0 0', fontSize: 12, opacity: 0.6 }}>
              Dr. {admission.admittingDoctorName}{admission.departmentName && ` • ${admission.departmentName}`}
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ margin: 0, fontSize: 24, fontWeight: 900 }}>₹{totalCharges.toLocaleString()}</p>
            <p style={{ margin: '2px 0 0', fontSize: 11, opacity: 0.6 }}>Total Charges</p>
            <p style={{ margin: '4px 0 0', fontSize: 13, opacity: 0.8 }}>Stay: {admission.stayDurationDays} day{admission.stayDurationDays !== 1 ? 's' : ''}</p>
          </div>
        </div>
        {isAdmitted && admission.currentBed && (
          <div style={{ marginTop: 12, padding: '8px 14px', background: 'rgba(255,255,255,.1)', borderRadius: 10, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Icon name="user" size={14} color="#93C5FD" />
            <span style={{ fontSize: 12, fontWeight: 600 }}>
              {admission.currentBed.wardName} &gt; Room {admission.currentBed.roomNumber} &gt; Bed {admission.currentBed.bedNumber}
            </span>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      {isAdmitted && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <RichButton size="sm" iconLeft="plus" onClick={() => setShowChargeModal(true)}>Add Charge</RichButton>
          <RichButton size="sm" variant="secondary" iconLeft="plus" onClick={() => setShowVitalsModal(true)}>Record Vitals</RichButton>
          <RichButton size="sm" variant="secondary" iconLeft="plus" onClick={() => setShowMedModal(true)}>Prescribe Med</RichButton>
          <RichButton size="sm" variant="secondary" iconLeft="plus" onClick={() => setShowSurgeryModal(true)}>Schedule Surgery</RichButton>
          <RichButton size="sm" variant="ghost" iconLeft="chevronRight" onClick={openTransferModal}>Transfer Bed</RichButton>
          <RichButton size="sm" variant="danger" iconLeft="x" onClick={() => setShowDischargeModal(true)}>Discharge</RichButton>
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 2, background: C.bg, borderRadius: 12, padding: 3, overflowX: 'auto' }}>
        {tabs.map(t => (
          <button key={t.key} onClick={() => setActiveTab(t.key)} style={{
            padding: '8px 16px', borderRadius: 10, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: 12, fontFamily: 'inherit',
            background: activeTab === t.key ? '#fff' : 'transparent', color: activeTab === t.key ? C.primary : C.textMuted,
            boxShadow: activeTab === t.key ? '0 2px 8px rgba(0,0,0,.06)' : 'none', whiteSpace: 'nowrap', transition: 'all .18s',
          }}>
            {t.label}{t.count !== undefined && t.count > 0 ? ` (${t.count})` : ''}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && <OverviewTab admission={admission} />}
      {activeTab === 'charges' && <ChargesTab charges={charges} />}
      {activeTab === 'surgeries' && <SurgeriesTab surgeries={surgeries} onUpdateStatus={async (sId, status) => { await admissionService.updateSurgeryStatus(sId, status); loadAdmission(); }} />}
      {activeTab === 'vitals' && <VitalsTab vitals={vitals} />}
      {activeTab === 'medications' && <MedicationsTab medications={medications} onStop={async (mId) => { await admissionService.stopMedication(mId); toast.success('Medication stopped'); loadAdmission(); }} />}
      {activeTab === 'bed_history' && <BedHistoryTab bedHistory={admission.bedHistory || []} />}

      {/* Modals */}
      {showChargeModal && (
        <Modal title="Add Charge" onClose={() => setShowChargeModal(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <select value={chargeForm.category} onChange={e => setChargeForm({ ...chargeForm, category: e.target.value })} style={inputStyle}>
              {Object.values(ChargeCategory).map(c => <option key={c} value={c}>{c.replace('_', ' ')}</option>)}
            </select>
            <input placeholder="Description" value={chargeForm.description} onChange={e => setChargeForm({ ...chargeForm, description: e.target.value })} style={inputStyle} />
            <div style={{ display: 'flex', gap: 8 }}>
              <input type="number" placeholder="Qty" value={chargeForm.quantity} onChange={e => setChargeForm({ ...chargeForm, quantity: +e.target.value })} style={{ ...inputStyle, width: 80 }} />
              <input type="number" placeholder="Unit Price (₹)" value={chargeForm.unitPrice || ''} onChange={e => setChargeForm({ ...chargeForm, unitPrice: +e.target.value })} style={inputStyle} />
            </div>
            <p style={{ margin: 0, fontSize: 14, fontWeight: 800, color: C.text }}>Total: ₹{(chargeForm.quantity * chargeForm.unitPrice).toLocaleString()}</p>
            <textarea placeholder="Notes" value={chargeForm.notes} onChange={e => setChargeForm({ ...chargeForm, notes: e.target.value })} style={{ ...inputStyle, minHeight: 50 }} />
            <RichButton fullWidth onClick={handleAddCharge}>Add Charge</RichButton>
          </div>
        </Modal>
      )}

      {showDischargeModal && (
        <Modal title="Discharge Patient" onClose={() => setShowDischargeModal(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <select value={dischargeForm.dischargeType} onChange={e => setDischargeForm({ ...dischargeForm, dischargeType: e.target.value })} style={inputStyle}>
              <option value="NORMAL">Normal Discharge</option>
              <option value="AGAINST_ADVICE">Against Medical Advice</option>
              <option value="TRANSFER">Transfer to Another Hospital</option>
              <option value="ABSCONDED">Absconded</option>
            </select>
            <textarea placeholder="Condition at discharge *" value={dischargeForm.conditionAtDischarge} onChange={e => setDischargeForm({ ...dischargeForm, conditionAtDischarge: e.target.value })} style={{ ...inputStyle, minHeight: 60 }} />
            <textarea placeholder="Discharge notes" value={dischargeForm.dischargeNotes} onChange={e => setDischargeForm({ ...dischargeForm, dischargeNotes: e.target.value })} style={{ ...inputStyle, minHeight: 50 }} />
            <textarea placeholder="Follow-up instructions" value={dischargeForm.followUpInstructions} onChange={e => setDischargeForm({ ...dischargeForm, followUpInstructions: e.target.value })} style={{ ...inputStyle, minHeight: 50 }} />
            <RichButton fullWidth variant="danger" onClick={handleDischarge}>Confirm Discharge</RichButton>
          </div>
        </Modal>
      )}

      {showTransferModal && (
        <Modal title="Transfer to New Bed" onClose={() => setShowTransferModal(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <select value={transferForm.newBedId} onChange={e => setTransferForm({ ...transferForm, newBedId: e.target.value })} style={inputStyle}>
              <option value="">Select a bed</option>
              {availableBeds.map(b => <option key={b.id} value={b.id}>{b.wardName} &gt; {b.roomNumber} &gt; {b.bedNumber}</option>)}
            </select>
            <textarea placeholder="Transfer reason" value={transferForm.transferReason} onChange={e => setTransferForm({ ...transferForm, transferReason: e.target.value })} style={{ ...inputStyle, minHeight: 50 }} />
            <RichButton fullWidth onClick={handleTransfer}>Transfer Patient</RichButton>
          </div>
        </Modal>
      )}

      {showVitalsModal && (
        <Modal title="Record Vitals" onClose={() => setShowVitalsModal(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <input placeholder="Temp (°F)" value={vitalsForm.temperature} onChange={e => setVitalsForm({ ...vitalsForm, temperature: e.target.value })} style={inputStyle} />
              <input placeholder="SpO₂ (%)" value={vitalsForm.spo2} onChange={e => setVitalsForm({ ...vitalsForm, spo2: e.target.value })} style={inputStyle} />
              <input placeholder="Systolic (mmHg)" value={vitalsForm.bloodPressureSystolic} onChange={e => setVitalsForm({ ...vitalsForm, bloodPressureSystolic: e.target.value })} style={inputStyle} />
              <input placeholder="Diastolic (mmHg)" value={vitalsForm.bloodPressureDiastolic} onChange={e => setVitalsForm({ ...vitalsForm, bloodPressureDiastolic: e.target.value })} style={inputStyle} />
              <input placeholder="Pulse Rate" value={vitalsForm.pulseRate} onChange={e => setVitalsForm({ ...vitalsForm, pulseRate: e.target.value })} style={inputStyle} />
            </div>
            <textarea placeholder="Notes" value={vitalsForm.notes} onChange={e => setVitalsForm({ ...vitalsForm, notes: e.target.value })} style={{ ...inputStyle, minHeight: 50 }} />
            <RichButton fullWidth onClick={handleRecordVitals}>Save Vitals</RichButton>
          </div>
        </Modal>
      )}

      {showMedModal && (
        <Modal title="Prescribe Medication" onClose={() => setShowMedModal(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input placeholder="Medicine Name *" value={medForm.medicineName} onChange={e => setMedForm({ ...medForm, medicineName: e.target.value })} style={inputStyle} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <input placeholder="Dosage *" value={medForm.dosage} onChange={e => setMedForm({ ...medForm, dosage: e.target.value })} style={inputStyle} />
              <input placeholder="Frequency *" value={medForm.frequency} onChange={e => setMedForm({ ...medForm, frequency: e.target.value })} style={inputStyle} />
            </div>
            <select value={medForm.route} onChange={e => setMedForm({ ...medForm, route: e.target.value })} style={inputStyle}>
              <option value="ORAL">Oral</option><option value="IV">IV</option><option value="IM">IM</option><option value="SC">Subcutaneous</option><option value="TOPICAL">Topical</option><option value="INHALATION">Inhalation</option>
            </select>
            <textarea placeholder="Instructions" value={medForm.instructions} onChange={e => setMedForm({ ...medForm, instructions: e.target.value })} style={{ ...inputStyle, minHeight: 40 }} />
            <RichButton fullWidth onClick={handlePrescribeMed}>Prescribe</RichButton>
          </div>
        </Modal>
      )}

      {showSurgeryModal && (
        <Modal title="Schedule Surgery" onClose={() => setShowSurgeryModal(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input placeholder="Surgery Name *" value={surgeryForm.surgeryName} onChange={e => setSurgeryForm({ ...surgeryForm, surgeryName: e.target.value })} style={inputStyle} />
            <input placeholder="Surgery Type" value={surgeryForm.surgeryType} onChange={e => setSurgeryForm({ ...surgeryForm, surgeryType: e.target.value })} style={inputStyle} />
            <input type="datetime-local" value={surgeryForm.scheduledDate} onChange={e => setSurgeryForm({ ...surgeryForm, scheduledDate: e.target.value })} style={inputStyle} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <input placeholder="Operating Room" value={surgeryForm.operatingRoom} onChange={e => setSurgeryForm({ ...surgeryForm, operatingRoom: e.target.value })} style={inputStyle} />
              <input placeholder="Anesthesia Type" value={surgeryForm.anesthesiaType} onChange={e => setSurgeryForm({ ...surgeryForm, anesthesiaType: e.target.value })} style={inputStyle} />
            </div>
            <input type="number" placeholder="Estimated Cost (₹)" value={surgeryForm.estimatedCost} onChange={e => setSurgeryForm({ ...surgeryForm, estimatedCost: e.target.value })} style={inputStyle} />
            <RichButton fullWidth onClick={handleScheduleSurgery}>Schedule Surgery</RichButton>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ── Sub-components for tabs ─────────────────────── */

function OverviewTab({ admission }: { admission: Admission }) {
  const fields = [
    { label: 'Admission Type', value: admission.admissionType },
    { label: 'Reason', value: admission.admissionReason },
    { label: 'Diagnosis', value: admission.diagnosis },
    { label: 'Secondary Diagnosis', value: admission.secondaryDiagnosis },
    { label: 'Condition at Admission', value: admission.conditionAtAdmission },
    { label: 'Insurance', value: admission.insuranceProvider ? `${admission.insuranceProvider} (${admission.insurancePolicyNumber || 'N/A'})` : undefined },
    { label: 'Expected Discharge', value: admission.expectedDischarge ? new Date(admission.expectedDischarge).toLocaleDateString() : undefined },
  ];
  if (admission.status === AdmissionStatus.DISCHARGED) {
    fields.push(
      { label: 'Discharge Date', value: admission.actualDischarge ? new Date(admission.actualDischarge).toLocaleString() : undefined },
      { label: 'Discharge Type', value: admission.dischargeType },
      { label: 'Condition at Discharge', value: admission.conditionAtDischarge },
      { label: 'Follow-up Instructions', value: admission.followUpInstructions },
      { label: 'Medications on Discharge', value: admission.medicationsOnDischarge },
    );
  }
  return (
    <RichCard style={{ padding: '20px 24px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
        {fields.filter(f => f.value).map(f => (
          <div key={f.label}>
            <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: C.textMuted, textTransform: 'uppercase' }}>{f.label}</p>
            <p style={{ margin: '4px 0 0', fontSize: 14, fontWeight: 600, color: C.text }}>{f.value}</p>
          </div>
        ))}
      </div>
    </RichCard>
  );
}

function ChargesTab({ charges }: { charges: AdmissionCharge[] }) {
  if (charges.length === 0) return <EmptyState iconName="payment" title="No charges" subtitle="Add charges for this admission" />;
  const grouped = charges.reduce<Record<string, number>>((g, c) => { g[c.category] = (g[c.category] || 0) + c.totalPrice; return g; }, {});
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {Object.entries(grouped).map(([cat, total]) => (
          <Badge key={cat} bg="#EFF6FF" color="#1D4ED8" style={{ padding: '6px 14px', fontSize: 12 }}>{cat}: ₹{total.toLocaleString()}</Badge>
        ))}
      </div>
      {charges.map(c => (
        <RichCard key={c.id} style={{ padding: '12px 18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Badge bg="#F1F5F9" color="#475569">{c.category}</Badge>
                <span style={{ fontSize: 14, fontWeight: 700, color: C.text }}>{c.description}</span>
              </div>
              {c.notes && <p style={{ margin: '4px 0 0', fontSize: 12, color: C.textMuted }}>{c.notes}</p>}
              <p style={{ margin: '2px 0 0', fontSize: 11, color: C.textMuted }}>{new Date(c.chargeDate).toLocaleString()}</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ margin: 0, fontSize: 15, fontWeight: 800, color: C.text }}>₹{c.totalPrice.toLocaleString()}</p>
              {c.quantity > 1 && <p style={{ margin: 0, fontSize: 11, color: C.textMuted }}>{c.quantity} × ₹{c.unitPrice}</p>}
            </div>
          </div>
        </RichCard>
      ))}
      <div style={{ textAlign: 'right', padding: '8px 0' }}>
        <span style={{ fontSize: 18, fontWeight: 900, color: C.text }}>Total: ₹{charges.reduce((s, c) => s + c.totalPrice, 0).toLocaleString()}</span>
      </div>
    </div>
  );
}

function SurgeriesTab({ surgeries, onUpdateStatus }: { surgeries: SurgeryRecord[]; onUpdateStatus: (id: string, status: SurgeryStatus) => void }) {
  if (surgeries.length === 0) return <EmptyState iconName="briefcase" title="No surgeries" subtitle="Schedule a surgery for this patient" />;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {surgeries.map(s => {
        const ss = SURGERY_STATUS_STYLES[s.status] || SURGERY_STATUS_STYLES.SCHEDULED;
        return (
          <RichCard key={s.id} style={{ padding: '14px 18px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: C.text }}>{s.surgeryName}</h3>
                  <Badge bg={ss.bg} color={ss.color}>{s.status}</Badge>
                </div>
                <p style={{ margin: '4px 0 0', fontSize: 12, color: C.textMuted }}>Surgeon: Dr. {s.leadSurgeonName}{s.operatingRoom && ` • OT: ${s.operatingRoom}`}</p>
                <p style={{ margin: '2px 0 0', fontSize: 12, color: C.textMuted }}>Scheduled: {new Date(s.scheduledDate).toLocaleString()}</p>
                {s.durationMinutes && <p style={{ margin: '2px 0 0', fontSize: 12, color: C.textMuted }}>Duration: {s.durationMinutes} min</p>}
              </div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'flex-start' }}>
                {s.status === SurgeryStatus.SCHEDULED && (
                  <RichButton size="sm" variant="success" onClick={() => onUpdateStatus(s.id, SurgeryStatus.IN_PROGRESS)}>Start</RichButton>
                )}
                {s.status === SurgeryStatus.IN_PROGRESS && (
                  <RichButton size="sm" variant="success" onClick={() => onUpdateStatus(s.id, SurgeryStatus.COMPLETED)}>Complete</RichButton>
                )}
              </div>
            </div>
          </RichCard>
        );
      })}
    </div>
  );
}

function VitalsTab({ vitals }: { vitals: AdmissionVitals[] }) {
  if (vitals.length === 0) return <EmptyState iconName="activity" title="No vitals recorded" subtitle="Record patient vitals" />;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {vitals.map(v => (
        <RichCard key={v.id} style={{ padding: '12px 18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
              {v.temperature && <VitalBadge label="Temp" value={`${v.temperature}°F`} />}
              {v.bloodPressureSystolic && <VitalBadge label="BP" value={`${v.bloodPressureSystolic}/${v.bloodPressureDiastolic}`} />}
              {v.pulseRate && <VitalBadge label="Pulse" value={`${v.pulseRate}`} />}
              {v.spo2 && <VitalBadge label="SpO₂" value={`${v.spo2}%`} />}
              {v.respiratoryRate && <VitalBadge label="RR" value={`${v.respiratoryRate}`} />}
            </div>
            <span style={{ fontSize: 11, color: C.textMuted, whiteSpace: 'nowrap' }}>{new Date(v.recordedAt).toLocaleString()}</span>
          </div>
          {v.notes && <p style={{ margin: '8px 0 0', fontSize: 12, color: C.textMuted }}>{v.notes}</p>}
        </RichCard>
      ))}
    </div>
  );
}

function VitalBadge({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: C.textMuted, textTransform: 'uppercase' }}>{label}</p>
      <p style={{ margin: '2px 0 0', fontSize: 16, fontWeight: 800, color: C.text }}>{value}</p>
    </div>
  );
}

function MedicationsTab({ medications, onStop }: { medications: AdmissionMedication[]; onStop: (id: string) => void }) {
  if (medications.length === 0) return <EmptyState iconName="prescription" title="No medications" subtitle="Prescribe in-patient medications" />;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {medications.map(m => (
        <RichCard key={m.id} style={{ padding: '12px 18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 14, fontWeight: 800, color: C.text }}>{m.medicineName}</span>
                <Badge bg={m.isActive ? '#D1FAE5' : '#F1F5F9'} color={m.isActive ? '#065F46' : '#475569'}>{m.isActive ? 'Active' : 'Stopped'}</Badge>
              </div>
              <p style={{ margin: '4px 0 0', fontSize: 12, color: C.textMuted }}>
                {m.dosage} &bull; {m.frequency} &bull; {m.route}
              </p>
              {m.instructions && <p style={{ margin: '2px 0 0', fontSize: 12, color: C.textMuted }}>{m.instructions}</p>}
              {m.prescribedByName && <p style={{ margin: '2px 0 0', fontSize: 11, color: C.textMuted }}>By: Dr. {m.prescribedByName}</p>}
            </div>
            {m.isActive && <RichButton size="sm" variant="danger" onClick={() => onStop(m.id)}>Stop</RichButton>}
          </div>
        </RichCard>
      ))}
    </div>
  );
}

function BedHistoryTab({ bedHistory }: { bedHistory: { bedNumber: string; roomNumber: string; wardName: string; assignedAt: string; releasedAt?: string; transferReason?: string; isCurrent: boolean }[] }) {
  if (bedHistory.length === 0) return <EmptyState iconName="user" title="No bed history" subtitle="Bed assignments will appear here" />;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {bedHistory.map((b, i) => (
        <RichCard key={i} style={{ padding: '12px 18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: C.text }}>{b.wardName} &gt; Room {b.roomNumber} &gt; Bed {b.bedNumber}</span>
                {b.isCurrent && <Badge bg="#D1FAE5" color="#065F46">Current</Badge>}
              </div>
              <p style={{ margin: '4px 0 0', fontSize: 12, color: C.textMuted }}>
                From: {new Date(b.assignedAt).toLocaleString()}
                {b.releasedAt && ` • To: ${new Date(b.releasedAt).toLocaleString()}`}
              </p>
              {b.transferReason && <p style={{ margin: '2px 0 0', fontSize: 12, color: C.textMuted }}>Reason: {b.transferReason}</p>}
            </div>
          </div>
        </RichCard>
      ))}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  padding: '10px 14px', borderRadius: 10, border: `1.5px solid ${C.border}`,
  fontSize: 13, fontWeight: 500, fontFamily: 'inherit', outline: 'none', width: '100%', boxSizing: 'border-box',
};
