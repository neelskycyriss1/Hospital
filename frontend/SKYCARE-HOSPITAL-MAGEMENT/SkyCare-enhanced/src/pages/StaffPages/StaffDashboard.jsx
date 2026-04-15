import React, { useState } from 'react';
import { C } from '../../utils/constants';
import { useAuth } from '../../context/AuthContext';
import { useResponsive } from '../../utils/responsive';

const SK = {
  indigo:'#6366F1', indigoLight:'#EEF2FF',
  cyan:'#06B6D4',   cyanLight:'#CFFAFE',
  emerald:'#059669',emeraldLight:'#ECFDF5',
  amber:'#D97706',  amberLight:'#FFFBEB',
  rose:'#E11D48',   roseLight:'#FFF1F2',
  purple:'#7C3AED', purpleLight:'#F5F3FF',
};

const TODAYS_QUEUE = [
  { token:'T-001', name:'Arjun Sharma',  mrn:'MR2686286643', dept:'Cardiology',       doctor:'Dr. Venkat Reddy',  time:'09:00', checkedIn:'08:52', status:'in-consultation', type:'appointment' },
  { token:'T-002', name:'Priya Patel',   mrn:'MR3891024517', dept:'General Medicine',  doctor:'Dr. Rajesh Sharma', time:'09:15', checkedIn:'09:08', status:'waiting',          type:'appointment' },
  { token:'T-003', name:'Rohan Mehta',   mrn:'MR5012839274', dept:'Dental',            doctor:'Dr. Ramesh Iyer',   time:'09:30', checkedIn:'09:28', status:'waiting',          type:'walk-in'     },
  { token:'T-004', name:'Sunita Reddy',  mrn:'MR7823610059', dept:'Orthopedics',       doctor:'Dr. Harpreet Singh',time:'10:00', checkedIn:null,    status:'upcoming',         type:'appointment' },
  { token:'T-005', name:'Vikram Singh',  mrn:'MR1029384756', dept:'ENT',               doctor:'Dr. Krishnan Nair', time:'10:15', checkedIn:null,    status:'upcoming',         type:'appointment' },
  { token:'T-006', name:'Anita Nair',    mrn:'MR6574839201', dept:'General Medicine',  doctor:'Dr. Priya Patel',   time:'10:30', checkedIn:null,    status:'upcoming',         type:'walk-in'     },
];

const RECENT_REGISTRATIONS = [
  { name:'Deepa Krishnan', mrn:'MR9988776655', time:'08:45', type:'New Patient',   dept:'Dermatology' },
  { name:'Suresh Pillai',  mrn:'MR8877665544', time:'09:05', type:'Walk-In',       dept:'General Medicine' },
  { name:'Ananya Rao',     mrn:'MR7766554433', time:'09:22', type:'Appointment',   dept:'Pediatrics' },
  { name:'Ravi Kumar',     mrn:'MR6655443322', time:'09:40', type:'New Patient',   dept:'Cardiology' },
];

const STATUS_STYLE = {
  'in-consultation': { bg:'#CFFAFE', color:'#0891B2', label:'In Consultation' },
  'waiting':         { bg:'#FEF3C7', color:'#D97706', label:'Waiting'         },
  'upcoming':        { bg:'#EEF2FF', color:'#6366F1', label:'Upcoming'        },
  'completed':       { bg:'#D1FAE5', color:'#059669', label:'Completed'       },
};

function StatCard({ icon, label, value, trend, color, bg, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <div onClick={onClick} onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)} style={{
      background:'#fff', borderRadius:14, border:`1.5px solid ${hov?color:C.border}`,
      padding:'14px 16px', display:'flex', alignItems:'center', gap:12,
      cursor:onClick?'pointer':'default', transition:'all .2s',
      boxShadow:hov?`0 8px 24px ${color}22`:'0 2px 8px rgba(0,0,0,.04)',
      transform:hov?'translateY(-2px)':'none',
    }}>
      <div style={{ width:46,height:46,borderRadius:13,background:bg,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,fontSize:22 }}>{icon}</div>
      <div style={{ flex:1, minWidth:0 }}>
        <p style={{ margin:0, fontSize:10, fontWeight:700, color:C.textMuted, textTransform:'uppercase', letterSpacing:.8 }}>{label}</p>
        <p style={{ margin:'3px 0 1px', fontSize:'clamp(20px,2.5vw,26px)', fontWeight:900, color:C.text, lineHeight:1 }}>{value}</p>
        {trend && <p style={{ margin:0, fontSize:10, color, fontWeight:600 }}>{trend}</p>}
      </div>
    </div>
  );
}

export default function StaffDashboard({ setPage }) {
  const { user } = useAuth();
  const { isMobile, isTablet } = useResponsive();
  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';
  const today = new Date();
  const hour = today.getHours();
  const greeting = hour<12?'Good Morning':hour<17?'Good Afternoon':'Good Evening';
  const dateStr = today.toLocaleDateString('en-IN',{weekday:isMobile?'short':'long',year:'numeric',month:isMobile?'short':'long',day:'numeric'});
  const staffName = user?.firstName ? `${user.firstName} ${user.lastName||''}`.trim() : 'Reception Staff';
  const initials = staffName.split(' ').filter(Boolean).map(w=>w[0]).join('').toUpperCase().slice(0,2);

  const waiting        = TODAYS_QUEUE.filter(q=>q.status==='waiting').length;
  const inConsultation = TODAYS_QUEUE.filter(q=>q.status==='in-consultation').length;
  const upcoming       = TODAYS_QUEUE.filter(q=>q.status==='upcoming').length;

  return (
    <div style={{ padding:pad, width:'100%', boxSizing:'border-box' }}>

      {/* Welcome Banner */}
      <div style={{
        background:'linear-gradient(120deg,#4F46E5 0%,#6366F1 50%,#06B6D4 100%)',
        borderRadius:isMobile?14:18, padding:isMobile?'14px 16px':'18px 22px', marginBottom:isMobile?14:18,
        position:'relative', overflow:'hidden', boxShadow:'0 8px 28px rgba(99,102,241,.25)',
        display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:10,
      }}>
        <div style={{ position:'absolute',right:-30,top:-30,width:160,height:160,borderRadius:'50%',background:'rgba(255,255,255,.06)',pointerEvents:'none' }} />
        <div style={{ position:'relative', zIndex:1 }}>
          <p style={{ margin:'0 0 2px', color:'rgba(255,255,255,.65)', fontSize:10, fontWeight:600, textTransform:'uppercase', letterSpacing:1 }}>{greeting}</p>
          <h2 style={{ margin:'0 0 3px', color:'#fff', fontSize:isMobile?17:'clamp(17px,2.5vw,23px)', fontWeight:900, letterSpacing:-.3 }}>{staffName} 🏥</h2>
          <p style={{ margin:0, color:'rgba(255,255,255,.55)', fontSize:11 }}>Reception Staff{!isMobile?` · ${dateStr}`:''}</p>
        </div>
        <div style={{ display:'flex', gap:8, position:'relative', zIndex:1, flexWrap:'wrap' }}>
          <button onClick={() => setPage('st-walkin')} style={{ padding:isMobile?'7px 12px':'8px 14px', background:'rgba(255,255,255,.15)', color:'#fff', border:'1px solid rgba(255,255,255,.25)', borderRadius:10, cursor:'pointer', fontFamily:'inherit', fontWeight:700, fontSize:isMobile?11:12 }}>
            👤 {isMobile ? 'Walk-In' : 'Register Walk-In'}
          </button>
          {!isMobile && (
            <button onClick={() => setPage('st-appointments')} style={{ padding:'8px 14px', background:'rgba(255,255,255,.9)', color:'#6366F1', border:'none', borderRadius:10, cursor:'pointer', fontFamily:'inherit', fontWeight:800, fontSize:12 }}>
              📅 Appointments
            </button>
          )}
        </div>
      </div>

      {/* Staff Identity Card */}
      <div style={{ background:'#fff', borderRadius:14, border:`1.5px solid ${C.border}`, boxShadow:'0 2px 10px rgba(99,102,241,.07)', padding:isMobile?'12px 14px':'14px 18px', marginBottom:isMobile?14:18, display:'flex', alignItems:'center', gap:14, flexWrap:'wrap' }}>
        <div style={{ width:isMobile?44:52, height:isMobile?44:52, borderRadius:isMobile?13:16, flexShrink:0, background:'linear-gradient(135deg,#6366F1,#06B6D4)', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontWeight:900, fontSize:isMobile?16:20, boxShadow:'0 4px 14px rgba(99,102,241,.35)' }}>{initials}</div>
        <div style={{ flex:1, minWidth:120 }}>
          <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
            <h3 style={{ margin:0, fontSize:isMobile?15:17, fontWeight:900, color:C.text }}>{staffName}</h3>
            <span style={{ padding:'2px 9px', borderRadius:20, fontSize:10, fontWeight:700, background:'#EEF2FF', color:'#6366F1', border:'1px solid #6366F133' }}>🏥 Reception</span>
          </div>
          <p style={{ margin:'2px 0 0', fontSize:11, color:C.textMuted }}>Front Desk · Patient Services</p>
        </div>
        {!isMobile && (
          <div style={{ display:'flex', gap:18 }}>
            {[{label:'Total Today', value:TODAYS_QUEUE.length, color:SK.indigo},{label:'Registered', value:RECENT_REGISTRATIONS.length, color:SK.cyan}].map(s => (
              <div key={s.label} style={{ textAlign:'center' }}>
                <p style={{ margin:0, fontSize:20, fontWeight:900, color:s.color }}>{s.value}</p>
                <p style={{ margin:'2px 0 0', fontSize:10, color:C.textMuted, fontWeight:600 }}>{s.label}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr 1fr':isTablet?'repeat(2,1fr)':'repeat(4,1fr)', gap:isMobile?10:12, marginBottom:isMobile?14:18 }}>
        <StatCard icon="⏳" label="Waiting"        value={waiting}        trend="In waiting area"     color={SK.amber}   bg={SK.amberLight}   onClick={() => setPage('st-queue')}   />
        <StatCard icon="🩺" label="In Consultation" value={inConsultation} trend="With doctor now"     color={SK.cyan}    bg={SK.cyanLight}    onClick={() => setPage('st-queue')}   />
        <StatCard icon="📅" label="Upcoming"        value={upcoming}       trend="Scheduled today"     color={SK.indigo}  bg={SK.indigoLight}  onClick={() => setPage('st-appointments')} />
        <StatCard icon="✅" label="Completed"        value={2}              trend="Consultations done"  color={SK.emerald} bg={SK.emeraldLight} />
      </div>

      <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':'1fr 320px', gap:isMobile?14:18, alignItems:'start' }}>

        {/* Today's Queue */}
        <div style={{ background:'#fff', borderRadius:14, border:`1.5px solid ${C.border}`, boxShadow:'0 2px 10px rgba(0,0,0,.05)', overflow:'hidden' }}>
          <div style={{ padding:'12px 16px', borderBottom:`1px solid ${C.border}`, display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:8 }}>
            <h3 style={{ margin:0, fontSize:14, fontWeight:800, color:C.text }}>Today's Patient Queue</h3>
            <button onClick={() => setPage('st-queue')} style={{ padding:'5px 12px', background:'#6366F1', color:'#fff', border:'none', borderRadius:8, cursor:'pointer', fontFamily:'inherit', fontWeight:700, fontSize:12 }}>Manage</button>
          </div>
          <div style={{ overflowX:'auto' }}>
            {!isMobile && (
              <div style={{ display:'grid', gridTemplateColumns:'70px 1fr 100px 100px 100px', gap:10, padding:'8px 16px', background:'#F8FAFC', borderBottom:`1px solid ${C.border}`, minWidth:480 }}>
                {['Token','Patient','Department','Time','Status'].map(h=>(
                  <p key={h} style={{ margin:0, fontSize:10, fontWeight:800, color:C.textMuted, textTransform:'uppercase', letterSpacing:.8 }}>{h}</p>
                ))}
              </div>
            )}
            <div style={{ padding:'0 16px', minWidth:isMobile?0:480 }}>
              {TODAYS_QUEUE.slice(0,isMobile?4:6).map((q,i,arr) => {
                const st = STATUS_STYLE[q.status];
                return isMobile ? (
                  <div key={q.token} style={{ padding:'10px 0', borderBottom:i===arr.length-1?'none':`1px solid ${C.borderLight}` }}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:8 }}>
                      <div>
                        <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                          <span style={{ fontSize:11, fontWeight:800, color:SK.indigo }}>{q.token}</span>
                          <span style={{ fontSize:9, padding:'1px 6px', borderRadius:20, background:q.type==='walk-in'?'#F5F3FF':'#EEF2FF', color:q.type==='walk-in'?'#7C3AED':'#6366F1', fontWeight:700 }}>{q.type}</span>
                        </div>
                        <p style={{ margin:'2px 0 0', fontSize:13, fontWeight:700, color:C.text }}>{q.name}</p>
                        <p style={{ margin:'1px 0 0', fontSize:11, color:C.textMuted }}>{q.dept} · {q.time}</p>
                      </div>
                      <span style={{ padding:'3px 8px', borderRadius:20, fontSize:10, fontWeight:700, background:st.bg, color:st.color, flexShrink:0 }}>{st.label}</span>
                    </div>
                  </div>
                ) : (
                  <div key={q.token} style={{ display:'grid', gridTemplateColumns:'70px 1fr 100px 100px 100px', alignItems:'center', gap:10, padding:'11px 0', borderBottom:i===arr.length-1?'none':`1px solid ${C.borderLight}` }}>
                    <div>
                      <p style={{ margin:0, fontSize:12, fontWeight:800, color:SK.indigo }}>{q.token}</p>
                      <p style={{ margin:'1px 0 0', fontSize:9, color:C.textMuted, textTransform:'uppercase' }}>{q.type}</p>
                    </div>
                    <div>
                      <p style={{ margin:0, fontSize:12, fontWeight:700, color:C.text }}>{q.name}</p>
                      <p style={{ margin:'1px 0 0', fontSize:10, color:C.textMuted }}>{q.mrn}</p>
                    </div>
                    <p style={{ margin:0, fontSize:11, color:C.textMuted }}>{q.dept}</p>
                    <p style={{ margin:0, fontSize:12, fontWeight:700, color:SK.indigo }}>{q.time}</p>
                    <span style={{ padding:'3px 9px', borderRadius:20, fontSize:10, fontWeight:700, background:st.bg, color:st.color, display:'inline-block' }}>{st.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          {/* Quick Actions */}
          <div style={{ background:'#fff', borderRadius:14, border:`1.5px solid ${C.border}`, boxShadow:'0 2px 10px rgba(0,0,0,.05)', overflow:'hidden' }}>
            <div style={{ padding:'12px 16px', borderBottom:`1px solid ${C.border}` }}>
              <h3 style={{ margin:0, fontSize:13, fontWeight:800, color:C.text }}>Quick Actions</h3>
            </div>
            <div style={{ padding:'12px 16px', display:'flex', flexDirection:'column', gap:8 }}>
              {[
                { label:'Register Walk-In Patient', icon:'👤', page:'st-walkin',       color:'#6366F1', bg:'#EEF2FF' },
                { label:'Book Appointment',         icon:'📅', page:'st-appointments', color:'#06B6D4', bg:'#CFFAFE' },
                { label:'Manage Queue',             icon:'📋', page:'st-queue',        color:'#059669', bg:'#ECFDF5' },
                { label:'Patient Search',           icon:'🔍', page:'st-patients',     color:'#7C3AED', bg:'#F5F3FF' },
              ].map(a => (
                <button key={a.label} onClick={() => setPage(a.page)} style={{
                  padding:'10px 14px', borderRadius:10, border:`1.5px solid ${C.border}`, background:'#FAFBFF',
                  cursor:'pointer', fontFamily:'inherit', display:'flex', alignItems:'center', gap:10, transition:'all .15s',
                }}
                onMouseEnter={e=>{e.currentTarget.style.borderColor=a.color;e.currentTarget.style.background=a.bg;}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor=C.border;e.currentTarget.style.background='#FAFBFF';}}
                >
                  <span style={{ width:32,height:32,borderRadius:9,background:a.bg,display:'flex',alignItems:'center',justifyContent:'center',fontSize:16,flexShrink:0 }}>{a.icon}</span>
                  <span style={{ fontSize:12, fontWeight:700, color:C.text }}>{a.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Recent Registrations */}
          <div style={{ background:'#fff', borderRadius:14, border:`1.5px solid ${C.border}`, boxShadow:'0 2px 10px rgba(0,0,0,.05)', overflow:'hidden' }}>
            <div style={{ padding:'12px 16px', borderBottom:`1px solid ${C.border}` }}>
              <h3 style={{ margin:0, fontSize:13, fontWeight:800, color:C.text }}>Recent Registrations</h3>
            </div>
            <div style={{ padding:'4px 16px' }}>
              {RECENT_REGISTRATIONS.map((r,i) => (
                <div key={r.mrn} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'9px 0', borderBottom:i<RECENT_REGISTRATIONS.length-1?`1px solid ${C.borderLight}`:'none' }}>
                  <div>
                    <p style={{ margin:0, fontSize:12, fontWeight:700, color:C.text }}>{r.name}</p>
                    <p style={{ margin:'1px 0 0', fontSize:10, color:C.textMuted }}>{r.dept} · {r.time}</p>
                  </div>
                  <span style={{ fontSize:10, fontWeight:700, padding:'2px 8px', borderRadius:20, background:r.type==='New Patient'?'#F5F3FF':'#EEF2FF', color:r.type==='New Patient'?'#7C3AED':'#6366F1', flexShrink:0 }}>{r.type}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
