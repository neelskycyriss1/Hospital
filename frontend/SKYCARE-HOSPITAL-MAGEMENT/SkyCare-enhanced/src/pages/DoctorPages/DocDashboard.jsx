import React, { useState } from 'react';
import { C } from '../../utils/constants';
import { MOCK_DOCTOR, MOCK_APPOINTMENTS, MOCK_QUEUE } from '../../utils/doctorConstants';
import { useAuth } from '../../context/AuthContext';
import { useResponsive } from '../../utils/responsive';

const SK = {
  indigo:'#6366F1', indigoLight:'#EEF2FF',
  cyan:'#06B6D4',   cyanLight:'#CFFAFE',
  emerald:'#059669',emeraldLight:'#ECFDF5',
  amber:'#D97706',  amberLight:'#FFFBEB',
};

const STATUS_CFG = {
  completed:    { label:'Completed',   bg:'#D1FAE5', color:'#059669', dot:'#10B981' },
  'in-progress':{ label:'In Progress', bg:'#CFFAFE', color:'#0891B2', dot:'#06B6D4' },
  scheduled:    { label:'Scheduled',   bg:'#EEF2FF', color:'#6366F1', dot:'#818CF8' },
  cancelled:    { label:'Cancelled',   bg:'#FEE2E2', color:'#DC2626', dot:'#EF4444' },
};

function StatCard({ icon, label, value, trend, color, bg, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <div onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)} style={{
      background:'#fff', borderRadius:14, border:`1.5px solid ${hov ? color : C.border}`,
      padding:'14px 16px', display:'flex', alignItems:'center', gap:12,
      cursor:onClick?'pointer':'default', transition:'all .2s',
      boxShadow:hov?`0 8px 24px ${color}22`:'0 2px 8px rgba(0,0,0,.04)',
      transform:hov?'translateY(-2px)':'none',
    }}>
      <div style={{ width:46,height:46,borderRadius:13,background:bg,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,fontSize:20 }}>{icon}</div>
      <div style={{ flex:1, minWidth:0 }}>
        <p style={{ margin:0, fontSize:10, fontWeight:700, color:C.textMuted, textTransform:'uppercase', letterSpacing:.8 }}>{label}</p>
        <p style={{ margin:'3px 0 1px', fontSize:'clamp(20px,2.5vw,26px)', fontWeight:900, color:C.text, lineHeight:1 }}>{value}</p>
        {trend && <p style={{ margin:0, fontSize:10, color, fontWeight:600 }}>{trend}</p>}
      </div>
    </div>
  );
}

export default function DocDashboard({ setPage }) {
  const { user } = useAuth();
  const { isMobile, isTablet } = useResponsive();
  const today = new Date();
  const dateStr = today.toLocaleDateString('en-IN', { weekday: isMobile ? 'short' : 'long', year: 'numeric', month: isMobile ? 'short' : 'long', day: 'numeric' });
  const hour = today.getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  const doctorFirst = user?.firstName || '';
  const doctorLast  = user?.lastName  || '';
  const doctorFullName = user?.firstName ? `Dr. ${doctorFirst} ${doctorLast}`.trim() : MOCK_DOCTOR.name;
  const doctorSpec  = user?.specialization || MOCK_DOCTOR.specialization;
  const doctorDept  = user?.department     || MOCK_DOCTOR.department;
  const doctorEmail = user?.email          || MOCK_DOCTOR.email;
  const doctorPhone = user?.phone          || MOCK_DOCTOR.phone;

  const waiting   = MOCK_QUEUE.filter(q => q.status === 'waiting').length;
  const inConsult = MOCK_QUEUE.filter(q => q.status === 'in-consultation').length;
  const upcoming7 = MOCK_APPOINTMENTS.filter(a => a.status === 'scheduled').length;
  const completed = MOCK_APPOINTMENTS.filter(a => a.status === 'completed').length;
  const initials  = doctorFullName.split(' ').filter(Boolean).map(w=>w[0]).join('').toUpperCase().slice(0,2);

  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';

  return (
    <div style={{ padding: pad, width:'100%', boxSizing:'border-box' }}>

      {/* Welcome Banner */}
      <div style={{
        background:'linear-gradient(120deg, #4F46E5 0%, #6366F1 50%, #06B6D4 100%)',
        borderRadius: isMobile ? 14 : 18,
        padding: isMobile ? '14px 16px' : '18px 22px',
        marginBottom: isMobile ? 14 : 18,
        position:'relative', overflow:'hidden',
        boxShadow:'0 8px 28px rgba(99,102,241,.25)',
        display:'flex', alignItems:'center', justifyContent:'space-between',
        flexWrap:'wrap', gap:10,
      }}>
        <div style={{ position:'absolute',right:-30,top:-30,width:160,height:160,borderRadius:'50%',background:'rgba(255,255,255,.06)',pointerEvents:'none' }} />
        <div style={{ position:'relative', zIndex:1 }}>
          <p style={{ margin:'0 0 2px', color:'rgba(255,255,255,.6)', fontSize:10, fontWeight:600, textTransform:'uppercase', letterSpacing:1 }}>{greeting}</p>
          <h2 style={{ margin:'0 0 3px', color:'#fff', fontSize:isMobile?17:'clamp(17px,2.5vw,23px)', fontWeight:900, letterSpacing:-.3 }}>
            {isMobile ? doctorFirst || doctorFullName : doctorFullName} 👋
          </h2>
          <p style={{ margin:0, color:'rgba(255,255,255,.55)', fontSize:11 }}>
            {doctorSpec}{!isMobile && doctorDept ? ` · ${doctorDept}` : ''}{!isMobile && ` · ${dateStr}`}
          </p>
        </div>
        <div style={{ display:'flex', gap:8, position:'relative', zIndex:1, flexWrap:'wrap' }}>
          <button onClick={() => setPage('doc-queue')} style={{
            padding: isMobile ? '7px 12px' : '8px 14px',
            background:'rgba(255,255,255,.15)', color:'#fff',
            border:'1px solid rgba(255,255,255,.25)', borderRadius:10,
            cursor:'pointer', fontFamily:'inherit', fontWeight:700,
            fontSize: isMobile ? 11 : 12, backdropFilter:'blur(4px)',
          }}>📋 {isMobile ? 'Queue' : 'Patient Queue'}</button>
          {!isMobile && (
            <button onClick={() => setPage('doc-appointments')} style={{
              padding:'8px 14px', background:'rgba(255,255,255,.9)', color:'#6366F1',
              border:'none', borderRadius:10, cursor:'pointer',
              fontFamily:'inherit', fontWeight:800, fontSize:12,
            }}>📅 Appointments</button>
          )}
        </div>
      </div>

      {/* Doctor Identity Card */}
      <div style={{
        background:'#fff', borderRadius:14, border:`1.5px solid ${C.border}`,
        boxShadow:'0 2px 10px rgba(99,102,241,.07)',
        padding: isMobile ? '12px 14px' : '14px 18px',
        marginBottom: isMobile ? 14 : 18,
        display:'flex', alignItems:'center', gap:14, flexWrap:'wrap',
      }}>
        <div style={{
          width:isMobile?44:52, height:isMobile?44:52, borderRadius:isMobile?13:16,
          flexShrink:0, background:'linear-gradient(135deg, #6366F1, #06B6D4)',
          display:'flex', alignItems:'center', justifyContent:'center',
          color:'#fff', fontWeight:900, fontSize:isMobile?16:20,
          boxShadow:'0 4px 14px rgba(99,102,241,.35)',
        }}>{initials}</div>
        <div style={{ flex:1, minWidth:120 }}>
          <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
            <h3 style={{ margin:0, fontSize:isMobile?15:17, fontWeight:900, color:C.text }}>{doctorFullName}</h3>
            <span style={{ padding:'2px 9px', borderRadius:20, fontSize:10, fontWeight:700, background:'#EEF2FF', color:'#6366F1', border:'1px solid #6366F133' }}>🩺 Doctor</span>
          </div>
          <p style={{ margin:'2px 0 0', fontSize:11, color:C.textMuted }}>
            {doctorSpec}{doctorDept ? ` · ${doctorDept}` : ''}
          </p>
          {!isMobile && (doctorEmail || doctorPhone) && (
            <p style={{ margin:'1px 0 0', fontSize:11, color:C.textMuted }}>
              {doctorEmail && `📧 ${doctorEmail}`}{doctorPhone ? ` · 📞 ${doctorPhone}` : ''}
            </p>
          )}
        </div>
        {!isMobile && (
          <div style={{ display:'flex', gap:16 }}>
            {[{label:'Today',value:MOCK_DOCTOR.todayAppointments,color:SK.indigo},{label:'Patients',value:MOCK_DOCTOR.totalPatients.toLocaleString(),color:SK.cyan}].map(s=>(
              <div key={s.label} style={{ textAlign:'center' }}>
                <p style={{ margin:0, fontSize:20, fontWeight:900, color:s.color }}>{s.value}</p>
                <p style={{ margin:'2px 0 0', fontSize:10, color:C.textMuted, fontWeight:600 }}>{s.label}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div style={{
        display:'grid',
        gridTemplateColumns: isMobile ? '1fr 1fr' : isTablet ? 'repeat(2,1fr)' : 'repeat(4,1fr)',
        gap: isMobile ? 10 : 12,
        marginBottom: isMobile ? 14 : 18,
      }}>
        <StatCard icon="🕐" label="Waiting"       value={waiting}                   trend="View Queue →"     color={SK.amber}   bg={SK.amberLight}   onClick={() => setPage('doc-queue')} />
        <StatCard icon="👤" label="Today"          value={MOCK_APPOINTMENTS.length}  trend="View Patients →"  color={SK.indigo}  bg={SK.indigoLight}  onClick={() => setPage('doc-patients')} />
        <StatCard icon="📅" label="Upcoming"       value={upcoming7}                 trend="Scheduled"        color={SK.cyan}    bg={SK.cyanLight}    onClick={() => setPage('doc-queue')} />
        <StatCard icon="✅" label="Completed"      value={completed}                 trend="Today"            color={SK.emerald} bg={SK.emeraldLight} onClick={() => setPage('doc-appointments')} />
      </div>

      {/* Appointments Table — scrollable on mobile */}
      <div style={{
        background:'#fff', borderRadius:14, border:`1.5px solid ${C.border}`,
        boxShadow:'0 2px 10px rgba(99,102,241,.06)', overflow:'hidden', marginBottom:isMobile?14:18,
      }}>
        <div style={{ padding:'12px 16px', borderBottom:`1px solid ${C.border}`, display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:8 }}>
          <h3 style={{ margin:0, fontSize:14, fontWeight:800, color:C.text }}>Today's Appointments</h3>
          <button onClick={() => setPage('doc-appointments')} style={{
            padding:'5px 12px', background:SK.indigo, color:'#fff',
            border:'none', borderRadius:8, cursor:'pointer', fontFamily:'inherit', fontWeight:700, fontSize:12,
          }}>View All</button>
        </div>
        {/* Scrollable table wrapper */}
        <div style={{ overflowX: 'auto' }}>
          {!isMobile && (
            <div style={{ display:'grid', gridTemplateColumns:'70px 1fr 100px 90px 60px', gap:10, padding:'8px 16px', background:'#F8FAFC', borderBottom:`1px solid ${C.border}`, minWidth:480 }}>
              {['Time','Patient','Reason','Status','Q#'].map(h => (
                <p key={h} style={{ margin:0, fontSize:10, fontWeight:800, color:C.textMuted, textTransform:'uppercase', letterSpacing:.8 }}>{h}</p>
              ))}
            </div>
          )}
          <div style={{ padding:'0 16px', minWidth: isMobile ? 0 : 480 }}>
            {MOCK_APPOINTMENTS.slice(0,isMobile?3:5).map((a, i, arr) => {
              const st = STATUS_CFG[a.status] || STATUS_CFG.scheduled;
              return isMobile ? (
                <div key={a.id} style={{ padding:'10px 0', borderBottom:i===arr.length-1?'none':`1px solid ${C.borderLight}` }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                    <div>
                      <p style={{ margin:0, fontSize:13, fontWeight:700, color:C.text }}>{a.patient}</p>
                      <p style={{ margin:'2px 0 0', fontSize:11, color:C.textMuted }}>{a.time} · {a.reason}</p>
                    </div>
                    <span style={{ background:st.bg, color:st.color, padding:'3px 9px', borderRadius:20, fontSize:10, fontWeight:700 }}>{st.label}</span>
                  </div>
                </div>
              ) : (
                <div key={a.id} style={{ display:'grid', gridTemplateColumns:'70px 1fr 100px 90px 60px', alignItems:'center', gap:10, padding:'11px 0', borderBottom:i===arr.length-1?'none':`1px solid ${C.borderLight}` }}>
                  <span style={{ fontSize:12, fontWeight:700, color:SK.indigo }}>{a.time}</span>
                  <div>
                    <p style={{ margin:0, fontSize:12, fontWeight:700, color:C.text }}>{a.patient}</p>
                    <p style={{ margin:'1px 0 0', fontSize:10, color:C.textMuted }}>{a.mrn}</p>
                  </div>
                  <p style={{ margin:0, fontSize:11, color:C.textMuted }}>{a.reason}</p>
                  <span style={{ background:st.bg, color:st.color, padding:'3px 9px', borderRadius:20, fontSize:10, fontWeight:700 }}>{st.label}</span>
                  <span style={{ fontSize:11, color:C.textMuted, textAlign:'center' }}>#{a.queueNum}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom 2-col → 1-col on mobile */}
      <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':'1fr 1fr', gap:isMobile?12:16 }}>
        {/* Queue */}
        <div style={{ background:'#fff', borderRadius:14, border:`1.5px solid ${C.border}`, boxShadow:'0 2px 10px rgba(99,102,241,.06)', overflow:'hidden' }}>
          <div style={{ padding:'12px 16px', borderBottom:`1px solid ${C.border}`, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <h3 style={{ margin:0, fontSize:13, fontWeight:800, color:C.text }}>Current Queue</h3>
            <button onClick={() => setPage('doc-queue')} style={{ background:'none', border:'none', cursor:'pointer', color:SK.indigo, fontSize:12, fontWeight:700, fontFamily:'inherit' }}>Manage →</button>
          </div>
          <div style={{ padding:'10px 16px' }}>
            {MOCK_QUEUE.filter(q => q.status !== 'upcoming').map(q => (
              <div key={q.id} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'8px 0', borderBottom:`1px solid ${C.borderLight}` }}>
                <div style={{ display:'flex', alignItems:'center', gap:9 }}>
                  <span style={{ width:26,height:26,borderRadius:'50%',background:q.status==='in-consultation'?'#EEF2FF':'#F1F5F9',display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:900,color:q.status==='in-consultation'?SK.indigo:C.textMuted }}>#{q.num}</span>
                  <div>
                    <p style={{ margin:0, fontSize:12, fontWeight:700, color:C.text }}>{q.name}</p>
                    <p style={{ margin:'1px 0 0', fontSize:10, color:C.textMuted }}>In: {q.checkedIn}</p>
                  </div>
                </div>
                <button style={{ padding:'4px 11px', background:SK.indigo, color:'#fff', border:'none', borderRadius:8, cursor:'pointer', fontSize:11, fontWeight:700, fontFamily:'inherit' }}>Call</button>
              </div>
            ))}
          </div>
        </div>

        {/* Summary */}
        <div style={{ background:'#fff', borderRadius:14, border:`1.5px solid ${C.border}`, boxShadow:'0 2px 10px rgba(99,102,241,.06)', overflow:'hidden' }}>
          <div style={{ padding:'12px 16px', borderBottom:`1px solid ${C.border}` }}>
            <h3 style={{ margin:0, fontSize:13, fontWeight:800, color:C.text }}>Daily Summary</h3>
          </div>
          <div style={{ padding:'4px 16px' }}>
            {[
              { label:'Total Scheduled', value:MOCK_APPOINTMENTS.length, color:C.text     },
              { label:'Checked In',      value:2,                        color:SK.amber   },
              { label:'In Consultation', value:inConsult,                color:SK.indigo  },
              { label:'Completed',       value:completed,                color:SK.emerald },
            ].map(s => (
              <div key={s.label} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px 0', borderBottom:`1px solid ${C.borderLight}` }}>
                <span style={{ fontSize:12, color:C.textMuted, fontWeight:500 }}>{s.label}</span>
                <span style={{ fontSize:17, fontWeight:900, color:s.color }}>{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
