import React, { useState } from 'react';
import { C } from '../../utils/constants';
import { useResponsive } from '../../utils/responsive';
import { MOCK_PATIENTS } from '../../utils/doctorConstants';
import PatientCardBook from '../../components/ui/PatientCardBook';

export default function DocPatients({ setPage }) {
  const { isMobile, isTablet } = useResponsive();
  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';
  const [tab, setTab] = useState('my');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);

  const patients = MOCK_PATIENTS.filter(p =>
    !search ||
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.mrn.includes(search) ||
    p.phone.includes(search)
  );

  if (selected) {
    return (
      <PatientDetail
        patient={selected}
        onBack={() => setSelected(null)}
        setPage={setPage}
        isMobile={isMobile}
        isTablet={isTablet}
        pad={pad}
      />
    );
  }

  return (
    <div style={{ padding: pad, width: '100%', boxSizing: 'border-box' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ margin: '0 0 4px', fontSize: 'clamp(18px,3vw,24px)', fontWeight: 900, color: C.text }}>My Patients</h1>
          <p style={{ margin: 0, fontSize: 13, color: C.textMuted }}>View and manage your assigned patients</p>
        </div>
        <div style={{ padding: '6px 14px', background: C.primaryLight, borderRadius: 20, fontSize: 13, fontWeight: 700, color: C.primary }}>
          {patients.length} Patient{patients.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, marginBottom: 18, background: '#fff', border: `1px solid ${C.border}`, borderRadius: 10, width: 'fit-content', overflow: 'hidden' }}>
        {['my', 'all'].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding: '9px 22px',
            background: tab === t ? C.primary : 'transparent',
            color: tab === t ? '#fff' : C.textMuted,
            border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 700, fontSize: 13, transition: 'all .15s',
          }}>
            {t === 'my' ? 'My Patients' : 'All Patients'}
          </button>
        ))}
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: 18 }}>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by name, phone, place (city/address), or illness (allergies/conditions)..."
          style={{
            width: '100%', padding: '12px 14px 12px 40px',
            border: `1.5px solid ${C.border}`, borderRadius: 10,
            fontSize: 13, fontFamily: 'inherit', background: '#fff', boxSizing: 'border-box',
          }}
        />
        <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 16 }}>🔍</span>
      </div>

      {/* Patient Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : isTablet ? '1fr 1fr' : 'repeat(auto-fill, minmax(280px, 1fr))', gap: isMobile ? 10 : 14 }}>
        {patients.map(p => (
          <PatientListCard key={p.id} patient={p} onClick={() => setSelected(p)} />
        ))}
      </div>

      {patients.length === 0 && (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: C.textMuted }}>
          <p style={{ fontSize: 40 }}>👤</p>
          <p style={{ margin: 0, fontSize: 14 }}>No patients found</p>
        </div>
      )}
    </div>
  );
}

/* ─── Patient list card (grid item) ─────────────────────────────────────── */
function PatientListCard({ patient, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: '#fff', borderRadius: 14,
        border: `1px solid ${hov ? C.primary : C.border}`,
        padding: '16px', cursor: 'pointer', transition: 'all .2s',
        boxShadow: hov ? '0 8px 24px rgba(30,64,175,.12)' : '0 2px 8px rgba(0,0,0,.04)',
        transform: hov ? 'translateY(-2px)' : 'none',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: C.primaryLight, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
          {patient.gender === 'Male' ? '👨' : '👩'}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ margin: 0, fontSize: 14, fontWeight: 800, color: C.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {patient.name}
          </p>
          <p style={{ margin: '2px 0 0', fontSize: 11, color: C.primary, fontWeight: 600 }}>{patient.mrn}</p>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 6, marginBottom: 10, flexWrap: 'wrap' }}>
        <Tag icon="🗓" text={`${patient.age} yrs`} />
        <Tag icon="⚥" text={patient.gender} />
        <Tag icon="📱" text={patient.phone} />
      </div>
      <div style={{ borderTop: `1px solid ${C.borderLight}`, paddingTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <p style={{ margin: 0, fontSize: 10, color: C.textMuted, fontWeight: 600 }}>LAST VISIT</p>
          <p style={{ margin: '2px 0 0', fontSize: 12, fontWeight: 700, color: C.text }}>{patient.lastVisit}</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ margin: 0, fontSize: 10, color: C.textMuted, fontWeight: 600 }}>CONDITION</p>
          <p style={{ margin: '2px 0 0', fontSize: 12, fontWeight: 600, color: '#6366F1' }}>{patient.condition}</p>
        </div>
      </div>
    </div>
  );
}

function Tag({ icon, text }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '3px 8px', background: '#F8FAFC', border: `1px solid ${C.border}`,
      borderRadius: 6, fontSize: 11, color: C.textMuted, fontWeight: 600,
    }}>
      {icon} {text}
    </span>
  );
}

/* ─── Patient Detail view ────────────────────────────────────────────────── */
function PatientDetail({ patient, onBack, setPage, isMobile, isTablet, pad }) {
  const [activeTab, setActiveTab] = useState('overview');

  const tabs = [
    { key: 'overview',      label: 'Overview',             icon: '👤' },
    { key: 'patientcard',   label: 'Patient Card',         icon: '📒' },
    { key: 'history',       label: 'Consultation History', icon: '📋' },
    { key: 'notes',         label: 'Clinical Notes',       icon: '📄' },
    { key: 'attachments',   label: 'Attachments',          icon: '📎' },
    { key: 'prescriptions', label: 'Prescriptions',        icon: '💊' },
    { key: 'lab',           label: 'Lab Results',          icon: '🔬' },
    { key: 'plans',         label: 'Treatment Plans',      icon: '🛡' },
    { key: 'discharge',     label: 'Discharge',            icon: '📅' },
  ];

  return (
    <div style={{ padding: pad, width: '100%', boxSizing: 'border-box' }}>

      {/* Action bar */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 18, flexWrap: 'wrap', alignItems: 'center' }}>
        <button onClick={onBack} style={{
          padding: '8px 14px', background: '#F1F5F9', color: C.text,
          border: 'none', borderRadius: 9, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 700, fontSize: 13,
        }}>← Back</button>
        {[
          { icon: '📋', label: 'Add consultation history', bg: C.primary, color: '#fff'  },
          { icon: '🔬', label: 'Send to Lab',              bg: C.primary, color: '#fff'  },
          { icon: '🛡', label: 'Add Treatment Plan',       bg: C.primary, color: '#fff'  },
          { icon: '📄', label: 'Add Clinical Note',        bg: '#6366F1', color: '#fff'  },
          { icon: '📎', label: 'Upload Attachment',        bg: '#6B7280', color: '#fff'  },
          { icon: '🏥', label: 'New Discharge Summary',    bg: '#F1F5F9', color: C.text  },
          { icon: '🔄', label: 'Reassign to another doctor', bg: '#F1F5F9', color: C.text },
        ].map(a => (
          <button key={a.label} style={{
            padding: '8px 14px', background: a.bg, color: a.color,
            border: 'none', borderRadius: 9, cursor: 'pointer',
            fontFamily: 'inherit', fontWeight: 700, fontSize: 12,
            display: 'flex', alignItems: 'center', gap: 5,
          }}>{a.icon} {a.label}</button>
        ))}
      </div>

      {/* Patient info banner */}
      <div style={{
        background: '#fff', borderRadius: 18, border: `1px solid ${C.border}`,
        boxShadow: '0 4px 20px rgba(0,0,0,.06)', padding: '20px', marginBottom: 18,
      }}>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : isTablet ? '1fr 1fr 1fr' : 'auto 1fr 1fr 1fr', gap: isMobile ? 14 : 20, alignItems: 'center' }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, background: C.primaryLight, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>
            {patient.gender === 'Male' ? '👨' : '👩'}
          </div>
          <div>
            <p style={{ margin: 0, fontSize: 17, fontWeight: 900, color: C.text }}>{patient.name}</p>
            <p style={{ margin: '3px 0 0', fontSize: 12, color: C.textMuted }}>{patient.age} years old, {patient.gender.toUpperCase()}</p>
          </div>
          <div>
            <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: C.textMuted, textTransform: 'uppercase', letterSpacing: .8 }}>Contact</p>
            <p style={{ margin: '4px 0 0', fontSize: 12, color: C.text }}>✉ {patient.mrn}@test.com</p>
            <p style={{ margin: '2px 0 0', fontSize: 12, color: C.text }}>📱 {patient.phone}</p>
          </div>
          <div>
            <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: C.textMuted, textTransform: 'uppercase', letterSpacing: .8 }}>Medical History</p>
            <p style={{ margin: '4px 0 0', fontSize: 12, color: C.text }}>Allergies: {patient.allergies}</p>
            <p style={{ margin: '2px 0 0', fontSize: 12, color: '#6366F1', fontWeight: 600 }}>{patient.condition}</p>
          </div>
        </div>

        {/* Stats row */}
        <div style={{ display: 'flex', gap: 16, marginTop: 16, paddingTop: 16, borderTop: `1px solid ${C.borderLight}` }}>
          {[
            { label: 'Appointments', value: 1 },
            { label: 'Prescriptions', value: 0 },
            { label: 'Lab Orders', value: 0 },
            { label: 'Notes', value: 0 },
            { label: 'Attachments', value: 0 },
            { label: 'Treatment Plans', value: 0 },
          ].map(s => (
            <div key={s.label} style={{ textAlign: 'center' }}>
              <p style={{ margin: 0, fontSize: 18, fontWeight: 900, color: C.primary }}>{s.value}</p>
              <p style={{ margin: '2px 0 0', fontSize: 10, color: C.textMuted, fontWeight: 600 }}>{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tab navigation */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 18, flexWrap: 'wrap' }}>
        {tabs.map(t => {
          const isActive = activeTab === t.key;
          const isCard   = t.key === 'patientcard';
          return (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              style={{
                padding: '8px 14px', borderRadius: 9, border: 'none', cursor: 'pointer',
                fontFamily: 'inherit', fontWeight: 700, fontSize: 12,
                background: isActive ? (isCard ? '#8b6914' : C.primary) : (isCard ? '#fef9ee' : '#fff'),
                color: isActive ? '#fff' : (isCard ? '#8b6914' : C.textMuted),
                border: `1.5px solid ${isActive ? (isCard ? '#8b6914' : C.primary) : (isCard ? '#d4a853' : C.border)}`,
                display: 'flex', alignItems: 'center', gap: 5, transition: 'all .15s',
                boxShadow: isCard && !isActive ? '0 2px 8px rgba(139,105,20,0.12)' : undefined,
              }}
            >
              {t.icon} {t.label}
            </button>
          );
        })}
      </div>

      {/* ── Patient Card Tab ─────────────────────────────────────────── */}
      {activeTab === 'patientcard' && (
        <div style={{
          borderRadius: 18,
          overflow: 'hidden',
          border: '2px solid #d4a853',
          boxShadow: '0 8px 32px rgba(139,105,20,0.18)',
        }}>
          {/* Header strip */}
          <div style={{
            background: 'linear-gradient(135deg,#1a1a2e,#16213e)',
            padding: '12px 20px',
            display: 'flex', alignItems: 'center', gap: 12,
            borderBottom: '2px solid #b8860b',
          }}>
            <span style={{ fontSize: 22 }}>📒</span>
            <div>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 800, color: '#f3d78b', letterSpacing: '0.06em' }}>
                PATIENT CARD BOOK
              </p>
              <p style={{ margin: 0, fontSize: 11, color: 'rgba(255,255,255,0.5)' }}>
                {patient.name} · {patient.mrn} · Patient Info, Prescription &amp; Invoice
              </p>
            </div>
            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{
                background: 'rgba(184,134,11,0.25)', border: '1px solid rgba(184,134,11,0.4)',
                color: '#f3d78b', fontSize: 10, fontWeight: 700, padding: '3px 10px',
                borderRadius: 20, letterSpacing: '0.06em',
              }}>
                INTERACTIVE
              </span>
            </div>
          </div>

          {/* PatientCardBook embedded */}
          <PatientCardBook />
        </div>
      )}

      {/* ── All other tabs ───────────────────────────────────────────── */}
      {activeTab !== 'patientcard' && (
        <div style={{ background: '#fff', borderRadius: 18, border: `1px solid ${C.border}`, padding: '24px', boxShadow: '0 4px 20px rgba(0,0,0,.06)' }}>
          {activeTab === 'overview' && (
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: isMobile ? 16 : 24 }}>
              <div>
                <h3 style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 800, color: C.text }}>Recent Appointments</h3>
                <div style={{ background: C.primaryLight, borderRadius: 10, padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: C.text }}>Apr 07, 2026</p>
                    <p style={{ margin: '2px 0 0', fontSize: 12, color: C.textMuted }}>19:45:00 – General checkup</p>
                  </div>
                  <span style={{ padding: '4px 10px', background: '#C7D2FE', color: C.primary, borderRadius: 20, fontSize: 11, fontWeight: 700 }}>IN PROGRESS</span>
                </div>
              </div>
              <div>
                <h3 style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 800, color: C.text }}>Recent Clinical Notes</h3>
                <div style={{ textAlign: 'center', padding: '20px 0', color: C.textMuted }}>
                  <p style={{ margin: 0, fontSize: 13 }}>No notes yet</p>
                </div>
              </div>
            </div>
          )}
          {activeTab !== 'overview' && (
            <div style={{ textAlign: 'center', padding: '40px 0', color: C.textMuted }}>
              <p style={{ fontSize: 32 }}>📋</p>
              <p style={{ margin: 0, fontSize: 14 }}>No {activeTab} records found</p>
              <p style={{ margin: '6px 0 0', fontSize: 12 }}>Use the action buttons above to add records</p>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
