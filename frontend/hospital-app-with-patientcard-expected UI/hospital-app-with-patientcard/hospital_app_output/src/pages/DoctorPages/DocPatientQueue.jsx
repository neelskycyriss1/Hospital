import React, { useState } from 'react';
import { C } from '../../utils/constants';
import { useResponsive } from '../../utils/responsive';
import { MOCK_QUEUE } from '../../utils/doctorConstants';

const STATUS_STYLE = {
  'in-consultation': { bg:'#C7D2FE', color:'#6366F1', label:'In Consultation' },
  'waiting':         { bg:'#FEF3C7', color:'#D97706', label:'Waiting'         },
  'upcoming':        { bg:'#F3F4F6', color:'#6B7280', label:'Upcoming'        },
  'called':          { bg:'#D1FAE5', color:'#059669', label:'Called'          },
};

export default function DocPatientQueue({ setPage }) {
  const { isMobile, isTablet } = useResponsive();
  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';
  const [queue, setQueue] = useState(MOCK_QUEUE);
  const [activePatient, setActivePatient] = useState(null);
  const [toast, setToast] = useState('');

  const showToast = msg => { setToast(msg); setTimeout(() => setToast(''), 2800); };
  const waiting  = queue.filter(q => q.status === 'waiting');
  const upcoming = queue.filter(q => q.status === 'upcoming');

  const callNext = () => {
    const next = waiting[0];
    if (next) {
      setQueue(q => q.map(p => p.id === next.id ? { ...p, status: 'called' } : p));
      setActivePatient({ ...next, status: 'called' });
      showToast('Patient called!');
    }
  };
  const startConsultation = () => {
    if (!activePatient) return;
    setQueue(q => q.map(p => p.id === activePatient.id ? { ...p, status: 'in-consultation' } : p));
    setActivePatient(p => ({ ...p, status: 'in-consultation' }));
  };
  const completeConsultation = () => {
    if (!activePatient) return;
    setQueue(q => q.filter(p => p.id !== activePatient.id));
    setActivePatient(null);
    showToast('Consultation completed!');
  };
  const cancelConsultation = () => {
    if (!activePatient) return;
    setQueue(q => q.map(p => p.id === activePatient.id ? { ...p, status: 'waiting' } : p));
    setActivePatient(null);
  };

  return (
    <div style={{ padding: pad, width:'100%', boxSizing:'border-box' }}>

      {toast && (
        <div style={{
          position:'fixed', top:20, right:20, zIndex:9999,
          background:'#10B981', color:'#fff', padding:'10px 18px', borderRadius:12,
          fontWeight:700, fontSize:13, boxShadow:'0 4px 16px rgba(16,185,129,.4)',
          animation:'fadeUp .3s ease',
        }}>✅ {toast}</div>
      )}

      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom: isMobile?14:20, flexWrap:'wrap', gap:10 }}>
        <div>
          <h1 style={{ margin:'0 0 3px', fontSize: isMobile?20:24, fontWeight:900, color:C.text }}>Patient Queue</h1>
          <p style={{ margin:0, fontSize:12, color:C.textMuted }}>Manage your patient flow for today</p>
        </div>
        <button onClick={callNext} disabled={!waiting.length} style={{
          padding: isMobile ? '8px 14px' : '10px 20px',
          background: waiting.length ? '#6366F1' : '#E5E7EB',
          color: waiting.length ? '#fff' : '#9CA3AF',
          border:'none', borderRadius:11, cursor: waiting.length ? 'pointer' : 'not-allowed',
          fontFamily:'inherit', fontWeight:800, fontSize: isMobile?12:13,
          boxShadow: waiting.length ? '0 4px 12px rgba(99,102,241,.3)' : 'none',
          transition:'all .2s',
        }}>
          📢 {isMobile ? 'Call Next' : 'Call Next Patient'}
        </button>
      </div>

      {/* Layout: side-by-side on tablet+, stacked on mobile */}
      <div style={{
        display:'grid',
        gridTemplateColumns: isMobile ? '1fr' : isTablet ? '1fr 280px' : '1fr 320px',
        gap: isMobile ? 14 : 18,
        alignItems:'start',
      }}>

        {/* Left column */}
        <div style={{ display:'flex', flexDirection:'column', gap: isMobile?12:16 }}>

          {/* Current Patient */}
          {activePatient && (
            <div style={{
              background:'#fff', borderRadius:16, border:`2px solid #6366F1`,
              boxShadow:'0 8px 28px rgba(99,102,241,.15)', overflow:'hidden',
            }}>
              <div style={{ padding:'12px 16px', background:'#EEF2FF', borderBottom:`1px solid ${C.border}` }}>
                <h2 style={{ margin:0, fontSize:14, fontWeight:800, color:'#6366F1' }}>🔵 Current Patient</h2>
              </div>
              <div style={{ padding:'16px' }}>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:10, marginBottom:12 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                    <div style={{
                      width:40, height:40, borderRadius:11, background:'#EEF2FF',
                      display:'flex', alignItems:'center', justifyContent:'center',
                      fontSize:12, fontWeight:900, color:'#6366F1',
                    }}>#{activePatient.num}</div>
                    <div>
                      <span style={{ padding:'2px 9px', borderRadius:20, fontSize:10, fontWeight:700, background:STATUS_STYLE[activePatient.status]?.bg, color:STATUS_STYLE[activePatient.status]?.color }}>
                        {STATUS_STYLE[activePatient.status]?.label}
                      </span>
                      <p style={{ margin:'3px 0 0', fontSize:14, fontWeight:800, color:C.text }}>{activePatient.name}</p>
                      <p style={{ margin:'1px 0 0', fontSize:11, color:C.textMuted }}>MRN: {activePatient.mrn}</p>
                    </div>
                  </div>
                </div>
                <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                  {activePatient.status === 'called' && (
                    <>
                      <button onClick={startConsultation} style={{ padding:'8px 14px', background:'#6366F1', color:'#fff', border:'none', borderRadius:9, cursor:'pointer', fontFamily:'inherit', fontWeight:700, fontSize:12, flex:1 }}>▶ Start Consultation</button>
                      <button style={{ padding:'8px 12px', background:'#F3F4F6', color:C.textMuted, border:'none', borderRadius:9, cursor:'pointer', fontFamily:'inherit', fontWeight:600, fontSize:12 }}>Not Available</button>
                    </>
                  )}
                  {activePatient.status === 'in-consultation' && (
                    <>
                      <button style={{ padding:'8px 12px', background:'#F3F4F6', color:C.text, border:'none', borderRadius:9, cursor:'pointer', fontFamily:'inherit', fontWeight:700, fontSize:12 }}>📅 Follow-up</button>
                      <button onClick={completeConsultation} style={{ padding:'8px 14px', background:'#10B981', color:'#fff', border:'none', borderRadius:9, cursor:'pointer', fontFamily:'inherit', fontWeight:700, fontSize:12, flex:1 }}>✅ Complete</button>
                      <button onClick={cancelConsultation} style={{ padding:'8px 12px', background:'#FEE2E2', color:'#DC2626', border:'none', borderRadius:9, cursor:'pointer', fontFamily:'inherit', fontWeight:700, fontSize:12 }}>✕</button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Waiting */}
          <QueueSection title={`Waiting (${waiting.length})`} empty="No patients waiting">
            {waiting.map(p => (
              <QueueRow key={p.id} patient={p} action={
                <button onClick={() => {
                  setQueue(q => q.map(x => x.id === p.id ? { ...x, status:'called' } : x));
                  setActivePatient({ ...p, status:'called' });
                  showToast('Patient called!');
                }} style={{ padding:'6px 13px', background:'#6366F1', color:'#fff', border:'none', borderRadius:8, cursor:'pointer', fontFamily:'inherit', fontWeight:700, fontSize:11 }}>
                  📞 Call
                </button>
              } />
            ))}
          </QueueSection>

          {/* Upcoming */}
          <QueueSection title={`Upcoming (${upcoming.length})`} empty="No upcoming appointments">
            {upcoming.map(p => <QueueRow key={p.id} patient={p} action={null} />)}
          </QueueSection>

          <QueueSection title="Completed Today (0)" empty="No completed consultations yet">{[]}</QueueSection>
        </div>

        {/* Right: Stats */}
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          <div style={{ background:'#fff', borderRadius:16, border:`1.5px solid ${C.border}`, boxShadow:'0 2px 10px rgba(0,0,0,.05)', overflow:'hidden' }}>
            <div style={{ padding:'12px 16px', borderBottom:`1px solid ${C.border}` }}>
              <h3 style={{ margin:0, fontSize:13, fontWeight:800, color:C.text }}>Today's Overview</h3>
            </div>
            <div style={{ padding:'4px 16px' }}>
              {[
                { label:'Total Scheduled', value:7,                      color:C.text    },
                { label:'Waiting',         value:waiting.length,         color:'#D97706' },
                { label:'In Consultation', value:activePatient ? 1 : 0,  color:'#6366F1' },
                { label:'Completed',       value:0,                      color:'#10B981' },
              ].map(s => (
                <div key={s.label} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px 0', borderBottom:`1px solid ${C.borderLight}` }}>
                  <span style={{ fontSize:12, color:C.textMuted }}>{s.label}</span>
                  <span style={{ fontSize:17, fontWeight:900, color:s.color }}>{s.value}</span>
                </div>
              ))}
            </div>
          </div>
          <button onClick={() => setPage('doc-appointments')} style={{
            padding:'11px', background:'#6366F1', color:'#fff', border:'none',
            borderRadius:12, cursor:'pointer', fontFamily:'inherit', fontWeight:700, fontSize:13,
            width:'100%', boxShadow:'0 4px 12px rgba(99,102,241,.3)',
          }}>📅 View All Appointments</button>
        </div>
      </div>
    </div>
  );
}

function QueueSection({ title, empty, children }) {
  const hasItems = React.Children.count(children) > 0;
  return (
    <div style={{ background:'#fff', borderRadius:16, border:`1.5px solid ${C.border}`, boxShadow:'0 2px 8px rgba(0,0,0,.04)', overflow:'hidden' }}>
      <div style={{ padding:'12px 16px', borderBottom:`1px solid ${C.border}` }}>
        <h3 style={{ margin:0, fontSize:13, fontWeight:800, color:C.text }}>{title}</h3>
      </div>
      <div style={{ padding:'10px 16px' }}>
        {!hasItems ? (
          <p style={{ margin:0, textAlign:'center', color:C.textMuted, fontSize:12, padding:'10px 0' }}>{empty}</p>
        ) : children}
      </div>
    </div>
  );
}

function QueueRow({ patient, action }) {
  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:10, padding:'9px 0', borderBottom:`1px solid ${C.borderLight}` }}>
      <div style={{ display:'flex', alignItems:'center', gap:9 }}>
        <span style={{ width:28, height:28, borderRadius:'50%', background:'#EEF2FF', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:900, color:'#6366F1', flexShrink:0 }}>#{patient.num}</span>
        <div>
          <p style={{ margin:0, fontSize:12, fontWeight:700, color:C.text }}>{patient.name}</p>
          {patient.checkedIn && <p style={{ margin:'1px 0 0', fontSize:10, color:C.textMuted }}>In: {patient.checkedIn}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}
