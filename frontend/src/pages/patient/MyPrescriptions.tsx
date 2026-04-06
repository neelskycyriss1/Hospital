import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { patientService } from '../../services/patientService';
import { Prescription, PrescriptionItem } from '../../types';
import { C } from '../../utils/uiConstants';
import Icon from '../../components/ui/Icon';
import RichButton from '../../components/ui/RichButton';
import RichCard from '../../components/ui/RichCard';
import { Badge, StatCard, EmptyState } from '../../components/ui/SharedUI';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function MyPrescriptions() {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [expandedPrescription, setExpandedPrescription] = useState<string | null>(null);

  useEffect(() => {
    const fetchPrescriptions = async () => {
      setLoading(true);
      try {
        const data = await patientService.getMyPrescriptions(page, 20);
        setPrescriptions(data.content);
        setTotalPages(data.totalPages);
      } catch (error) {
        toast.error('Failed to load prescriptions');
      } finally {
        setLoading(false);
      }
    };
    fetchPrescriptions();
  }, [page]);

  const handlePrint = (prescription: Prescription) => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`<html><head><title>Prescription - ${prescription.prescriptionNumber}</title>
        <style>body{font-family:Arial,sans-serif;padding:20px;max-width:800px;margin:0 auto}.header{text-align:center;margin-bottom:20px;border-bottom:2px solid #000;padding-bottom:10px}.vitals{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:20px 0;padding:10px;background:#f5f5f5}.diagnosis{margin:20px 0;padding:10px;border-left:4px solid #3B82F6;background:#EFF6FF}.medications{margin:20px 0}.medication{margin:10px 0;padding:10px;border:1px solid #ddd}.advice{margin:20px 0;padding:10px;background:#FEF3C7;border-left:4px solid #F59E0B}.follow-up{margin:20px 0;padding:10px;background:#D1FAE5;border-left:4px solid #10B981}.footer{margin-top:40px;text-align:center;font-size:12px;color:#666;border-top:1px solid #ddd;padding-top:20px}.rx-symbol{font-size:24px;font-weight:bold}</style></head>
        <body><div class="header"><h1>Hospital Prescription</h1><p>Prescription #: ${prescription.prescriptionNumber}</p><p>Date: ${new Date(prescription.prescriptionDate).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})}</p></div>
        <p><strong>Patient:</strong> ${prescription.patientName}</p><p><strong>MRN:</strong> ${prescription.patientMrn}</p><p><strong>Doctor:</strong> Dr. ${prescription.doctorName} (${prescription.doctorSpecialization})</p>
        ${prescription.bloodPressure||prescription.pulseRate||prescription.temperature||prescription.weight?`<div class="vitals">${prescription.bloodPressure?`<div><strong>BP:</strong> ${prescription.bloodPressure}</div>`:''}${prescription.pulseRate?`<div><strong>Pulse:</strong> ${prescription.pulseRate} bpm</div>`:''}${prescription.temperature?`<div><strong>Temp:</strong> ${prescription.temperature}°F</div>`:''}${prescription.weight?`<div><strong>Weight:</strong> ${prescription.weight} kg</div>`:''}${prescription.height?`<div><strong>Height:</strong> ${prescription.height} cm</div>`:''}${prescription.spo2?`<div><strong>SpO2:</strong> ${prescription.spo2}%</div>`:''}</div>`:''}
        ${prescription.chiefComplaint?`<p><strong>Chief Complaint:</strong> ${prescription.chiefComplaint}</p>`:''}
        ${prescription.diagnosis?`<div class="diagnosis"><strong>Diagnosis:</strong> ${prescription.diagnosis}</div>`:''}
        <div class="medications"><p class="rx-symbol">℞</p>${prescription.items.map((item,i)=>`<div class="medication"><p><strong>${i+1}. ${item.medicineName}</strong> ${item.genericName?`(${item.genericName})`:''}</p><p>Dosage: ${item.dosage} | Frequency: ${item.frequency} | Duration: ${item.duration}</p>${item.route?`<p>Route: ${item.route}</p>`:''}${item.instructions?`<p><em>Instructions: ${item.instructions}</em></p>`:''}${item.quantity?`<p>Quantity: ${item.quantity}</p>`:''}</div>`).join('')}</div>
        ${prescription.advice?`<div class="advice"><strong>Advice:</strong> ${prescription.advice}</div>`:''}
        ${prescription.followUpDate?`<div class="follow-up"><strong>Follow-up:</strong> ${new Date(prescription.followUpDate).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})}${prescription.followUpInstructions?`<br/><em>${prescription.followUpInstructions}</em>`:''}</div>`:''}
        <div class="footer"><p>This is a computer-generated prescription.</p><p>For emergency, contact hospital helpline.</p></div></body></html>`);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const totalMedications = prescriptions.reduce((sum, p) => sum + p.items.length, 0);

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  const formatLongDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300 }}>
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 900, color: C.text }}>My Prescriptions</h1>
        <p style={{ margin: '4px 0 0', fontSize: 13, color: C.textMuted }}>
          View prescriptions, medications, and follow-up details from your visits
        </p>
      </div>

      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14, marginBottom: 24 }}>
        <StatCard
          label="Total Prescriptions"
          value={prescriptions.length}
          iconName="prescription"
          color={C.primary}
          bg={C.primaryLight}
        />
        <StatCard
          label="Active Medications"
          value={totalMedications}
          iconName="lab"
          color={C.purple}
          bg="#F3E8FF"
        />
      </div>

      {/* Prescriptions List */}
      {prescriptions.length === 0 ? (
        <RichCard style={{ padding: 24 }}>
          <EmptyState
            iconName="prescription"
            title="No prescriptions yet"
            subtitle="Prescriptions from your doctor visits will appear here"
          />
        </RichCard>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {prescriptions.map(prescription => {
            const isExpanded = expandedPrescription === prescription.id;
            const hasVitals = prescription.bloodPressure || prescription.pulseRate || prescription.temperature || prescription.weight || prescription.spo2;

            return (
              <RichCard
                key={prescription.id}
                style={{
                  overflow: 'hidden',
                  transition: 'box-shadow .2s',
                }}
              >
                {/* Colored Top Strip */}
                <div
                  style={{
                    height: 4,
                    background: isExpanded
                      ? `linear-gradient(90deg, ${C.primary}, ${C.primaryMid})`
                      : C.border,
                    transition: 'background .3s',
                  }}
                />

                {/* Card Header */}
                <div
                  onClick={() => setExpandedPrescription(isExpanded ? null : prescription.id)}
                  style={{
                    padding: '16px 20px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                  }}
                >
                  {/* Prescription Icon */}
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 12,
                      background: isExpanded ? C.primaryLight : C.bg,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      transition: 'background .2s',
                    }}
                  >
                    <Icon name="prescription" size={20} color={isExpanded ? C.primary : C.textMuted} />
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                      <p style={{ margin: 0, fontSize: 15, fontWeight: 800, color: C.text }}>
                        Dr. {prescription.doctorName}
                      </p>
                      <Badge bg="#E0E7FF" color={C.primary}>
                        {prescription.items.length} medication{prescription.items.length !== 1 ? 's' : ''}
                      </Badge>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 4, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 12, color: C.textMuted, fontWeight: 600 }}>
                        {prescription.doctorSpecialization}
                      </span>
                      <span style={{ fontSize: 11, color: '#94A3B8' }}>•</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Icon name="calendar" size={12} color={C.textMuted} />
                        <span style={{ fontSize: 12, color: C.textMuted }}>
                          {formatDate(prescription.prescriptionDate)}
                        </span>
                      </div>
                    </div>
                    {prescription.diagnosis && (
                      <p style={{
                        margin: '6px 0 0',
                        fontSize: 12,
                        color: C.textMuted,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}>
                        Dx: {prescription.diagnosis}
                      </p>
                    )}
                  </div>

                  {/* Chevron Toggle */}
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 8,
                      background: isExpanded ? C.primaryLight : C.bg,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      transition: 'transform .25s, background .2s',
                      transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                    }}
                  >
                    <Icon name="chevronRight" size={16} color={isExpanded ? C.primary : C.textMuted} />
                  </div>
                </div>

                {/* Expanded Body */}
                {isExpanded && (
                  <div style={{ padding: '0 20px 20px', borderTop: `1px solid ${C.border}` }}>
                    {/* Vitals */}
                    {hasVitals && (
                      <div style={{ marginTop: 16 }}>
                        <p style={{ margin: '0 0 10px', fontSize: 12, fontWeight: 700, color: C.textMuted, textTransform: 'uppercase', letterSpacing: '.5px' }}>
                          Vitals
                        </p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                          {prescription.bloodPressure && (
                            <VitalBox label="Blood Pressure" value={prescription.bloodPressure} bg="#FEE2E2" color="#991B1B" />
                          )}
                          {prescription.pulseRate && (
                            <VitalBox label="Pulse Rate" value={`${prescription.pulseRate} bpm`} bg="#FCE7F3" color="#9D174D" />
                          )}
                          {prescription.temperature && (
                            <VitalBox label="Temperature" value={`${prescription.temperature}°F`} bg="#FEF3C7" color="#92400E" />
                          )}
                          {prescription.weight && (
                            <VitalBox label="Weight" value={`${prescription.weight} kg`} bg="#DBEAFE" color="#1E40AF" />
                          )}
                          {prescription.spo2 && (
                            <VitalBox label="SpO2" value={`${prescription.spo2}%`} bg="#CFFAFE" color="#155E75" />
                          )}
                        </div>
                      </div>
                    )}

                    {/* Chief Complaint */}
                    {prescription.chiefComplaint && (
                      <div style={{ marginTop: 16 }}>
                        <p style={{ margin: '0 0 6px', fontSize: 12, fontWeight: 700, color: C.textMuted, textTransform: 'uppercase', letterSpacing: '.5px' }}>
                          Chief Complaint
                        </p>
                        <p style={{ margin: 0, fontSize: 13, color: C.text, lineHeight: 1.5 }}>
                          {prescription.chiefComplaint}
                        </p>
                      </div>
                    )}

                    {/* Medication Table */}
                    <div style={{ marginTop: 18 }}>
                      <p style={{ margin: '0 0 10px', fontSize: 12, fontWeight: 700, color: C.textMuted, textTransform: 'uppercase', letterSpacing: '.5px' }}>
                        ℞ Medications
                      </p>
                      <div style={{ borderRadius: 10, border: `1px solid ${C.border}`, overflow: 'hidden' }}>
                        {/* Table Header */}
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: '2fr 1fr 1fr',
                            gap: 8,
                            padding: '10px 14px',
                            background: C.bg,
                            borderBottom: `1px solid ${C.border}`,
                          }}
                        >
                          <span style={{ fontSize: 11, fontWeight: 700, color: C.textMuted, textTransform: 'uppercase' }}>Medication</span>
                          <span style={{ fontSize: 11, fontWeight: 700, color: C.textMuted, textTransform: 'uppercase' }}>Dosage</span>
                          <span style={{ fontSize: 11, fontWeight: 700, color: C.textMuted, textTransform: 'uppercase' }}>Duration</span>
                        </div>
                        {/* Table Rows */}
                        {prescription.items.map((item, idx) => (
                          <div
                            key={item.id}
                            style={{
                              display: 'grid',
                              gridTemplateColumns: '2fr 1fr 1fr',
                              gap: 8,
                              padding: '12px 14px',
                              borderBottom: idx < prescription.items.length - 1 ? `1px solid ${C.border}` : 'none',
                              background: idx % 2 === 0 ? '#fff' : '#FAFBFD',
                            }}
                          >
                            <div>
                              <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: C.text }}>
                                {item.medicineName}
                              </p>
                              {item.genericName && (
                                <p style={{ margin: '2px 0 0', fontSize: 11, color: '#94A3B8' }}>{item.genericName}</p>
                              )}
                              {item.frequency && (
                                <p style={{ margin: '2px 0 0', fontSize: 11, color: C.textMuted }}>{item.frequency}</p>
                              )}
                              {item.instructions && (
                                <p style={{ margin: '4px 0 0', fontSize: 11, color: C.primaryMid, fontStyle: 'italic' }}>
                                  {item.instructions}
                                </p>
                              )}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                              <span style={{ fontSize: 13, fontWeight: 600, color: C.text }}>{item.dosage}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                              <span style={{ fontSize: 13, fontWeight: 600, color: C.text }}>{item.duration}</span>
                              {item.quantity && (
                                <Badge bg={C.bg} color={C.textMuted} style={{ fontSize: 10 }}>
                                  Qty: {item.quantity}
                                </Badge>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Advice */}
                    {prescription.advice && (
                      <div
                        style={{
                          marginTop: 16,
                          padding: '12px 16px',
                          background: '#FEF3C7',
                          borderLeft: `4px solid ${C.warning}`,
                          borderRadius: '0 10px 10px 0',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                          <Icon name="alertTriangle" size={15} color="#92400E" />
                          <span style={{ fontSize: 12, fontWeight: 800, color: '#92400E', textTransform: 'uppercase' }}>
                            Advice
                          </span>
                        </div>
                        <p style={{ margin: 0, fontSize: 13, color: '#78350F', lineHeight: 1.5 }}>
                          {prescription.advice}
                        </p>
                      </div>
                    )}

                    {/* Follow-up */}
                    {prescription.followUpDate && (
                      <div
                        style={{
                          marginTop: 14,
                          padding: '12px 16px',
                          background: '#D1FAE5',
                          borderLeft: `4px solid ${C.success}`,
                          borderRadius: '0 10px 10px 0',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                          <Icon name="calendar" size={15} color="#065F46" />
                          <span style={{ fontSize: 12, fontWeight: 800, color: '#065F46', textTransform: 'uppercase' }}>
                            Follow-up
                          </span>
                        </div>
                        <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: '#065F46' }}>
                          {formatLongDate(prescription.followUpDate)}
                        </p>
                        {prescription.followUpInstructions && (
                          <p style={{ margin: '4px 0 0', fontSize: 12, color: '#047857', fontStyle: 'italic' }}>
                            {prescription.followUpInstructions}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
                      <RichButton
                        variant="secondary"
                        size="sm"
                        iconLeft="download"
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePrint(prescription);
                        }}
                      >
                        Download PDF
                      </RichButton>
                      <RichButton
                        variant="whatsapp"
                        size="sm"
                        iconLeft="whatsapp"
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePrint(prescription);
                        }}
                      >
                        Send via WhatsApp
                      </RichButton>
                    </div>
                  </div>
                )}
              </RichCard>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            marginTop: 28,
          }}
        >
          <RichButton
            variant="ghost"
            size="sm"
            iconLeft="chevronLeft"
            onClick={() => setPage(Math.max(0, page - 1))}
            disabled={page === 0}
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
            onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
            disabled={page >= totalPages - 1}
          >
            Next
          </RichButton>
        </div>
      )}
    </div>
  );
}

function VitalBox({ label, value, bg, color }: { label: string; value: string; bg: string; color: string }) {
  return (
    <div
      style={{
        padding: '8px 14px',
        borderRadius: 10,
        background: bg,
        minWidth: 100,
      }}
    >
      <p style={{ margin: 0, fontSize: 10, fontWeight: 600, color, textTransform: 'uppercase', letterSpacing: '.3px' }}>
        {label}
      </p>
      <p style={{ margin: '3px 0 0', fontSize: 14, fontWeight: 800, color }}>
        {value}
      </p>
    </div>
  );
}
