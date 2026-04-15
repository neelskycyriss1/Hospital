import React, { useState } from 'react';
import { C } from '../../utils/constants';
import Icon from '../../components/ui/Icon';
import { EmptyState } from '../../components/ui/SharedUI';
import { useAuth } from '../../context/AuthContext';
import { useResponsive } from '../../utils/responsive';

const QUICK_ACTIONS = [
  { key: 'book',          label: 'Book Appointment', icon: 'calendar',    color: '#6366F1', bg: 'linear-gradient(135deg,#EEF2FF,#C7D2FE)' },
  { key: 'appointments',  label: 'My Appointments',  icon: 'appointments',color: '#059669', bg: 'linear-gradient(135deg,#ECFDF5,#D1FAE5)' },
  { key: 'lab',           label: 'Lab Reports',      icon: 'lab',         color: '#7C3AED', bg: 'linear-gradient(135deg,#F5F3FF,#EDE9FE)' },
  { key: 'prescriptions', label: 'Prescriptions',    icon: 'prescription',color: '#0891B2', bg: 'linear-gradient(135deg,#ECFEFF,#CFFAFE)' },
  { key: 'treatment',     label: 'Treatment Plans',  icon: 'treatment',   color: '#D97706', bg: 'linear-gradient(135deg,#FFFBEB,#FEF3C7)' },
  { key: 'payments',      label: 'Payments',         icon: 'payment',     color: '#DC2626', bg: 'linear-gradient(135deg,#FFF5F5,#FEE2E2)' },
  { key: 'queue',         label: 'Queue Status',     icon: 'queue',       color: '#65A30D', bg: 'linear-gradient(135deg,#F7FEE7,#ECFCCB)' },
];

const HEALTH_STATS = [
  { label: 'Appointments',  value: '3',     icon: 'calendar',    color: '#6366F1', bg: '#EEF2FF', trend: '+1 this month' },
  { label: 'Lab Reports',   value: '4',     icon: 'lab',         color: '#7C3AED', bg: '#F5F3FF', trend: '2 pending'     },
  { label: 'Prescriptions', value: '2',     icon: 'prescription',color: '#0891B2', bg: '#ECFEFF', trend: 'Active'        },
  { label: 'Pending Bills', value: '₹1.6k', icon: 'payment',     color: '#DC2626', bg: '#FFF5F5', trend: '2 invoices'   },
];

const SECTIONS = [
  { title: 'Waiting Appointments',  icon: 'clock',       sub: 'No waiting appointments for today', color: '#D97706', bg: '#FFFBEB' },
  { title: 'In-consultation',       icon: 'stethoscope', sub: 'No appointments in consultation',   color: '#059669', bg: '#ECFDF5' },
  { title: 'Upcoming Appointments', icon: 'calendar',    sub: 'No upcoming appointments',          color: '#6366F1', bg: '#EEF2FF' },
  { title: 'Recent Lab Reports',    icon: 'lab',         sub: 'No lab reports yet',                color: '#7C3AED', bg: '#F5F3FF' },
];

function StatCard({ label, value, icon, color, bg, trend }) {
  const [hov, setHov] = useState(false);
  return (
    <div onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)} style={{
      background: '#fff', borderRadius: 14,
      border: `1.5px solid ${hov ? color : C.border}`,
      boxShadow: hov ? `0 8px 20px ${color}22` : '0 2px 8px rgba(0,0,0,.04)',
      padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12,
      transition: 'all .2s', transform: hov ? 'translateY(-2px)' : 'none',
    }}>
      <div style={{ width: 44, height: 44, borderRadius: 12, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon name={icon} color={color} size={20} />
      </div>
      <div style={{ minWidth: 0 }}>
        <p style={{ margin: 0, fontSize: 'clamp(17px,2vw,22px)', fontWeight: 900, color: C.text, lineHeight: 1 }}>{value}</p>
        <p style={{ margin: '3px 0 0', fontSize: 11, fontWeight: 600, color: C.textMuted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{label}</p>
        <p style={{ margin: '1px 0 0', fontSize: 10, color, fontWeight: 600 }}>{trend}</p>
      </div>
    </div>
  );
}

function ActionCard({ item, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <div onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)} style={{
      background: '#fff', borderRadius: 14,
      border: `1.5px solid ${hov ? item.color : C.border}`,
      boxShadow: hov ? `0 8px 20px ${item.color}22` : '0 2px 8px rgba(0,0,0,.04)',
      padding: '14px 8px', textAlign: 'center', cursor: 'pointer',
      transition: 'all .18s', transform: hov ? 'translateY(-3px)' : 'none',
    }}>
      <div style={{ width: 44, height: 44, borderRadius: 12, background: item.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 8px' }}>
        <Icon name={item.icon} color={item.color} size={20} />
      </div>
      <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: C.text, lineHeight: 1.3 }}>{item.label}</p>
    </div>
  );
}

export default function Dashboard({ setPage }) {
  const { user } = useAuth();
  const { isMobile, isTablet, bp } = useResponsive();
  const firstName = user?.firstName || user?.phone || 'Patient';
  const mrn = user?.mrn || 'MRQ640313194';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';

  return (
    <div style={{ padding: pad, width: '100%', boxSizing: 'border-box' }}>

      {/* Welcome Banner */}
      <div style={{
        background: 'linear-gradient(120deg, #4F46E5 0%, #6366F1 50%, #06B6D4 100%)',
        borderRadius: isMobile ? 14 : 18, padding: isMobile ? '14px 16px' : '18px 24px',
        marginBottom: isMobile ? 14 : 18,
        position: 'relative', overflow: 'hidden',
        boxShadow: '0 8px 28px rgba(99,102,241,.25)',
        display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', flexWrap: 'wrap', gap: 10,
      }}>
        <div style={{ position:'absolute',right:-30,top:-30,width:160,height:160,borderRadius:'50%',background:'rgba(255,255,255,.06)',pointerEvents:'none' }} />
        <div style={{ position:'absolute',left:-20,bottom:-30,width:130,height:130,borderRadius:'50%',background:'rgba(6,182,212,.1)',pointerEvents:'none' }} />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <p style={{ margin: '0 0 2px', color: 'rgba(255,255,255,.65)', fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>{greeting},</p>
          <h2 style={{ margin: '0 0 3px', color: '#fff', fontSize: isMobile ? 18 : 'clamp(18px,2.5vw,24px)', fontWeight: 900, letterSpacing: -.3 }}>
            Welcome back, {firstName}! 👋
          </h2>
          <p style={{ margin: 0, color: 'rgba(255,255,255,.55)', fontSize: 11 }}>
            MRN: <span style={{ fontWeight: 700, color: 'rgba(255,255,255,.8)' }}>{mrn}</span>
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, position: 'relative', zIndex: 1, flexWrap: 'wrap' }}>
          <button onClick={() => setPage('book')} style={{
            padding: isMobile ? '7px 13px' : '8px 16px',
            background:'rgba(255,255,255,.9)', color:'#6366F1', border:'none',
            borderRadius:10, cursor:'pointer', fontFamily:'inherit', fontWeight:800,
            fontSize: isMobile ? 11 : 12, transition:'all .2s', whiteSpace: 'nowrap',
          }}>+ Book</button>
          {!isMobile && (
            <button style={{
              padding:'8px 14px', background:'rgba(255,255,255,.15)', color:'#fff',
              border:'1px solid rgba(255,255,255,.25)', borderRadius:10, cursor:'pointer',
              fontFamily:'inherit', fontWeight:700, fontSize:12, backdropFilter:'blur(4px)',
            }}>Health Summary</button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: isMobile ? 10 : 12,
        marginBottom: isMobile ? 14 : 18,
      }}>
        {HEALTH_STATS.map(s => <StatCard key={s.label} {...s} />)}
      </div>

      {/* Quick Actions */}
      <div style={{ marginBottom: isMobile ? 14 : 18 }}>
        <h3 style={{ margin: '0 0 10px', fontSize: isMobile ? 14 : 15, fontWeight: 800, color: C.text }}>Quick Actions</h3>
        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? 'repeat(4, 1fr)' : isTablet ? 'repeat(5, 1fr)' : 'repeat(auto-fill, minmax(110px, 1fr))',
          gap: isMobile ? 8 : 10,
        }}>
          {(isMobile ? QUICK_ACTIONS.slice(0,4) : QUICK_ACTIONS).map(a => (
            <ActionCard key={a.key} item={a} onClick={() => setPage(a.key)} />
          ))}
        </div>
        {isMobile && (
          <button onClick={() => {}} style={{
            width:'100%', marginTop:8, padding:'10px', background:'#fff',
            border:`1.5px solid ${C.border}`, borderRadius:12,
            fontSize:12, fontWeight:700, color:'#6366F1', cursor:'pointer',
            fontFamily:'inherit',
          }}>View All Actions</button>
        )}
      </div>

      {/* Overview sections */}
      <div>
        <h3 style={{ margin: '0 0 10px', fontSize: isMobile ? 14 : 15, fontWeight: 800, color: C.text }}>Today's Overview</h3>
        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : isTablet ? '1fr 1fr' : 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: isMobile ? 10 : 14,
        }}>
          {SECTIONS.map(s => (
            <div key={s.title} style={{
              background:'#fff', borderRadius:14, border:`1.5px solid ${C.border}`,
              boxShadow:'0 2px 8px rgba(0,0,0,.04)', overflow:'hidden',
            }}>
              <div style={{
                padding:'11px 14px', borderBottom:`1px solid ${C.border}`,
                display:'flex', justifyContent:'space-between', alignItems:'center',
                background: s.bg,
              }}>
                <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                  <div style={{ width:28, height:28, borderRadius:8, background:'#fff', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 2px 5px rgba(0,0,0,.06)' }}>
                    <Icon name={s.icon} color={s.color} size={14} />
                  </div>
                  <h4 style={{ margin:0, fontSize:12, fontWeight:800, color:C.text }}>{s.title}</h4>
                </div>
                <span style={{ fontSize:11, color:s.color, fontWeight:700, cursor:'pointer' }}>View all</span>
              </div>
              <EmptyState iconName={s.icon} title={s.sub} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
