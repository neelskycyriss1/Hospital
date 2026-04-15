import React, { useState } from 'react';
import { C } from '../../utils/constants';
import { useResponsive } from '../../utils/responsive';
import { MOCK_APPOINTMENTS } from '../../utils/doctorConstants';

const STATUS_OPTS = ['all','scheduled','in-progress','completed','cancelled'];
const STATUS_STYLE = {
  completed:    { bg:'#D1FAE5', color:'#059669', label:'Completed'   },
  'in-progress':{ bg:'#C7D2FE', color:'#6366F1', label:'In Progress' },
  scheduled:    { bg:'#F3F4F6', color:'#6B7280', label:'Scheduled'   },
  cancelled:    { bg:'#FEE2E2', color:'#DC2626', label:'Cancelled'   },
};

export default function DocAppointments({ setPage }) {
  const { isMobile, isTablet } = useResponsive();
  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const list = MOCK_APPOINTMENTS.filter(a => {
    if (filter !== 'all' && a.status !== filter) return false;
    if (search && !a.patient.toLowerCase().includes(search.toLowerCase()) && !a.mrn.includes(search)) return false;
    return true;
  });

  const counts = STATUS_OPTS.reduce((acc, s) => ({
    ...acc,
    [s]: s === 'all' ? MOCK_APPOINTMENTS.length : MOCK_APPOINTMENTS.filter(a => a.status === s).length,
  }), {});

  return (
    <div style={{ padding: pad, width: '100%', boxSizing: 'border-box' }}>

      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom: isMobile?14:20, flexWrap:'wrap', gap:10 }}>
        <div>
          <h1 style={{ margin:'0 0 3px', fontSize: isMobile?20:24, fontWeight:900, color:C.text }}>Appointments</h1>
          <p style={{ margin:0, fontSize:12, color:C.textMuted }}>Today · {MOCK_APPOINTMENTS.length} total</p>
        </div>
        <button onClick={() => setPage('doc-queue')} style={{
          padding: isMobile ? '8px 14px' : '10px 18px',
          background: C.primary, color:'#fff', border:'none', borderRadius:10,
          cursor:'pointer', fontFamily:'inherit', fontWeight:700, fontSize: isMobile?12:13,
          boxShadow:'0 4px 12px rgba(99,102,241,.3)',
        }}>📋 {isMobile ? 'Queue' : 'Manage Queue'}</button>
      </div>

      {/* Date nav */}
      <div style={{
        display:'flex', alignItems:'center', gap:8, marginBottom: isMobile?12:16,
        background:'#fff', padding:'8px 14px', borderRadius:12,
        border:`1.5px solid ${C.border}`, width:'fit-content',
      }}>
        <button style={{ background:'none', border:'none', cursor:'pointer', fontSize:16, color:C.textMuted, padding:'0 4px' }}>‹</button>
        <span style={{ padding:'4px 12px', background:C.primary, color:'#fff', borderRadius:8, fontSize:12, fontWeight:700 }}>Today</span>
        {!isMobile && <span style={{ fontSize:13, color:C.text, fontWeight:600 }}>Tue, Apr 7, 2026</span>}
        <button style={{ background:'none', border:'none', cursor:'pointer', fontSize:16, color:C.textMuted, padding:'0 4px' }}>›</button>
      </div>

      {/* Filter tabs — horizontal scroll on mobile */}
      <div style={{ display:'flex', gap:6, marginBottom:12, overflowX:'auto', paddingBottom:4, WebkitOverflowScrolling:'touch' }}>
        {STATUS_OPTS.map(s => (
          <button key={s} onClick={() => setFilter(s)} style={{
            padding:'6px 13px', borderRadius:20, border:'none', cursor:'pointer',
            fontFamily:'inherit', fontWeight:700, fontSize:11, textTransform:'capitalize',
            background: filter===s ? C.primary : '#fff', color: filter===s ? '#fff' : C.textMuted,
            border: `1.5px solid ${filter===s ? C.primary : C.border}`,
            transition:'all .15s', whiteSpace:'nowrap', flexShrink:0,
          }}>
            {s === 'all' ? 'All' : s.replace('-',' ')} ({counts[s]||0})
          </button>
        ))}
      </div>

      {/* Search */}
      <div style={{ position:'relative', marginBottom:14 }}>
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search by patient name or MRN..."
          style={{
            width:'100%', padding:'10px 12px 10px 38px', border:`1.5px solid ${C.border}`,
            borderRadius:10, fontSize:13, fontFamily:'inherit', background:'#fff',
            boxSizing:'border-box', outline:'none',
          }}
        />
        <span style={{ position:'absolute', left:11, top:'50%', transform:'translateY(-50%)', fontSize:15 }}>🔍</span>
      </div>

      {/* Table — card view on mobile, table on tablet+ */}
      <div style={{ background:'#fff', borderRadius:16, border:`1.5px solid ${C.border}`, boxShadow:'0 4px 16px rgba(0,0,0,.05)', overflow:'hidden' }}>

        {isMobile ? (
          /* Mobile: Card list */
          <div>
            {list.length === 0 && (
              <div style={{ textAlign:'center', padding:'40px 20px', color:C.textMuted }}>
                <p style={{ fontSize:28 }}>📅</p>
                <p style={{ margin:0, fontSize:14 }}>No appointments found</p>
              </div>
            )}
            {list.map((a, i) => {
              const st = STATUS_STYLE[a.status] || STATUS_STYLE.scheduled;
              return (
                <div key={a.id} style={{
                  padding:'14px 16px',
                  borderBottom: i === list.length-1 ? 'none' : `1px solid ${C.borderLight}`,
                }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:6 }}>
                    <div>
                      <p style={{ margin:0, fontSize:13, fontWeight:800, color:C.text }}>{a.patient}</p>
                      <p style={{ margin:'2px 0 0', fontSize:11, color:C.textMuted }}>{a.mrn}</p>
                    </div>
                    <span style={{ background:st.bg, color:st.color, padding:'3px 9px', borderRadius:20, fontSize:10, fontWeight:700, flexShrink:0 }}>{st.label}</span>
                  </div>
                  <div style={{ display:'flex', gap:12, alignItems:'center' }}>
                    <span style={{ fontSize:12, fontWeight:700, color:'#6366F1' }}>⏰ {a.time}</span>
                    <span style={{ fontSize:12, color:C.textMuted }}>{a.reason}</span>
                    {a.queueNum && <span style={{ fontSize:11, color:C.textMuted }}>#{a.queueNum}</span>}
                  </div>
                  {a.status === 'scheduled' && (
                    <div style={{ marginTop:10, display:'flex', gap:8 }}>
                      <button onClick={() => setPage('doc-queue')} style={{
                        padding:'6px 14px', background:C.primary, color:'#fff',
                        border:'none', borderRadius:8, cursor:'pointer', fontFamily:'inherit', fontWeight:700, fontSize:11, flex:1,
                      }}>▶ Start</button>
                      <button style={{
                        padding:'6px 14px', background:'#FEE2E2', color:'#DC2626',
                        border:'none', borderRadius:8, cursor:'pointer', fontFamily:'inherit', fontWeight:700, fontSize:11,
                      }}>✕</button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          /* Tablet/Desktop: Scrollable table */
          <div style={{ overflowX:'auto' }}>
            <div style={{ minWidth: 640 }}>
              <div style={{
                display:'grid', gridTemplateColumns:'80px 1fr 100px 130px 110px 70px 130px',
                gap:8, padding:'10px 18px', background:'#F8FAFC', borderBottom:`1px solid ${C.border}`,
              }}>
                {['Time','Patient','MRN','Reason','Status','Q#','Action'].map(h => (
                  <p key={h} style={{ margin:0, fontSize:10, fontWeight:800, color:C.textMuted, textTransform:'uppercase', letterSpacing:.6 }}>{h}</p>
                ))}
              </div>

              {list.length === 0 && (
                <div style={{ textAlign:'center', padding:'40px 20px', color:C.textMuted }}>
                  <p style={{ fontSize:32 }}>📅</p>
                  <p style={{ margin:0, fontSize:14 }}>No appointments found</p>
                </div>
              )}

              {list.map((a, i) => {
                const st = STATUS_STYLE[a.status] || STATUS_STYLE.scheduled;
                return (
                  <div key={a.id} style={{
                    display:'grid', gridTemplateColumns:'80px 1fr 100px 130px 110px 70px 130px',
                    gap:8, alignItems:'center', padding:'13px 18px',
                    borderBottom: i === list.length-1 ? 'none' : `1px solid ${C.borderLight}`,
                    transition:'background .15s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = '#F8FAFC'}
                  onMouseLeave={e => e.currentTarget.style.background = '#fff'}
                  >
                    <span style={{ fontSize:12, fontWeight:700, color:'#6366F1' }}>{a.time}</span>
                    <div>
                      <p style={{ margin:0, fontSize:12, fontWeight:700, color:C.text }}>{a.patient}</p>
                    </div>
                    <p style={{ margin:0, fontSize:11, color:C.primary, fontWeight:600 }}>{a.mrn}</p>
                    <p style={{ margin:0, fontSize:11, color:C.textMuted }}>{a.reason || '—'}</p>
                    <span style={{ background:st.bg, color:st.color, padding:'3px 9px', borderRadius:20, fontSize:10, fontWeight:700 }}>{st.label}</span>
                    <span style={{ fontSize:11, color:C.textMuted }}>{a.queueNum ? `#${a.queueNum}` : '—'}</span>
                    <div style={{ display:'flex', gap:5 }}>
                      {a.status === 'scheduled' && (
                        <button onClick={() => setPage('doc-queue')} style={{
                          padding:'5px 10px', background:C.primary, color:'#fff',
                          border:'none', borderRadius:7, cursor:'pointer', fontFamily:'inherit', fontWeight:700, fontSize:11,
                        }}>▶ Start</button>
                      )}
                      {a.status === 'completed' && (
                        <button style={{
                          padding:'5px 10px', background:'#D1FAE5', color:'#059669',
                          border:'none', borderRadius:7, cursor:'pointer', fontFamily:'inherit', fontWeight:700, fontSize:11,
                        }}>📋 View</button>
                      )}
                      {a.status !== 'completed' && (
                        <button style={{
                          padding:'5px 9px', background:'#FEE2E2', color:'#DC2626',
                          border:'none', borderRadius:7, cursor:'pointer', fontFamily:'inherit', fontWeight:700, fontSize:11,
                        }}>✕</button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
