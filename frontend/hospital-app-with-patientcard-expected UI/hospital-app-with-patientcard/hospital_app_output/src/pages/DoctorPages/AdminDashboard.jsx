import React, { useState } from 'react';
import { C } from '../../utils/constants';
import { useAuth } from '../../context/AuthContext';
import { useResponsive } from '../../utils/responsive';

const SK = {
  indigo:'#6366F1', indigoLight:'#EEF2FF',
  cyan:'#06B6D4',   cyanLight:'#CFFAFE',
  emerald:'#059669',emeraldLight:'#ECFDF5',
  amber:'#D97706',  amberLight:'#FFFBEB',
};

const ADMIN_STATS = [
  { icon:'🩺', label:'Total Doctors',  value:'24',    trend:'+2 this month', color:SK.indigo,  bg:SK.indigoLight  },
  { icon:'👤', label:'Total Patients', value:'1,284', trend:'+48 this week', color:SK.cyan,    bg:SK.cyanLight    },
  { icon:'📅', label:"Today's Appts",  value:'87',    trend:'12 in progress',color:SK.emerald, bg:SK.emeraldLight },
  { icon:'🏥', label:'Departments',    value:'11',    trend:'All active',    color:SK.amber,   bg:SK.amberLight   },
];

const DEPT_STATS = [
  { name:'Cardiology',       doctors:2, patients:142, color:'#E11D48' },
  { name:'Dental',           doctors:2, patients:198, color:SK.indigo  },
  { name:'Dermatology',      doctors:1, patients:86,  color:SK.cyan    },
  { name:'ENT',              doctors:2, patients:103, color:SK.amber   },
  { name:'General Medicine', doctors:2, patients:301, color:SK.emerald },
  { name:'Neurology',        doctors:2, patients:91,  color:'#7C3AED'  },
];

function StatCard({ icon, label, value, trend, color, bg }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background:'#fff', borderRadius:14,
        border:'1.5px solid ' + (hov ? color : C.border),
        padding:'14px 16px', display:'flex', alignItems:'center', gap:14,
        boxShadow: hov ? '0 8px 24px rgba(0,0,0,.08)' : '0 2px 8px rgba(0,0,0,.04)',
        transition:'all .2s', cursor:'pointer',
        transform: hov ? 'translateY(-2px)' : 'none',
      }}
    >
      <div style={{ width:46,height:46,borderRadius:13,background:bg,display:'flex',alignItems:'center',justifyContent:'center',fontSize:20,flexShrink:0 }}>{icon}</div>
      <div>
        <p style={{ margin:0,fontSize:10,fontWeight:700,color:C.textMuted,textTransform:'uppercase',letterSpacing:.7 }}>{label}</p>
        <p style={{ margin:'3px 0 2px',fontSize:22,fontWeight:900,color:C.text,lineHeight:1 }}>{value}</p>
        <p style={{ margin:0,fontSize:10,fontWeight:600,color }}>{trend}</p>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const { isMobile, isTablet } = useResponsive();
  const isSmall = isMobile || isTablet;

  const firstName  = user?.firstName || '';
  const lastName   = user?.lastName  || '';
  const adminName  = firstName ? (firstName + ' ' + lastName).trim() : 'Administrator';
  const adminEmail = user?.email || '';
  const adminPhone = user?.phone || '';
  const today      = new Date();
  const dateStr    = today.toLocaleDateString('en-IN', { weekday: isSmall ? 'short' : 'long', year:'numeric', month: isSmall ? 'short' : 'long', day:'numeric' });
  const hour       = today.getHours();
  const greeting   = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
  const initials   = adminName.split(' ').filter(Boolean).map(function(w){ return w[0]; }).join('').toUpperCase().slice(0,2) || 'AD';
  const pad        = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';

  return (
    <div style={{ padding:pad, width:'100%', boxSizing:'border-box' }}>

      {/* Welcome Banner */}
      <div style={{
        background:'linear-gradient(120deg, #4F46E5 0%, #6366F1 50%, #06B6D4 100%)',
        borderRadius:isMobile?14:18, padding:isMobile?'14px 16px':'18px 22px', marginBottom:isMobile?14:18,
        position:'relative', overflow:'hidden',
        boxShadow:'0 8px 28px rgba(99,102,241,.25)',
        display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:10,
      }}>
        <div style={{ position:'absolute',right:-30,top:-30,width:160,height:160,borderRadius:'50%',background:'rgba(255,255,255,.07)',pointerEvents:'none' }} />
        <div style={{ position:'relative', zIndex:1 }}>
          <p style={{ margin:'0 0 2px',color:'rgba(255,255,255,.6)',fontSize:10,fontWeight:600,textTransform:'uppercase',letterSpacing:1 }}>{greeting}</p>
          <h2 style={{ margin:'0 0 3px',color:'#fff',fontSize:isMobile?17:isTablet?19:23,fontWeight:900,letterSpacing:-.3 }}>{adminName} 🛡</h2>
          {!isMobile && <p style={{ margin:0,color:'rgba(255,255,255,.55)',fontSize:11 }}>{'System Administrator · Full Access · ' + dateStr}</p>}
        </div>
        <div style={{ display:'flex',gap:7,position:'relative',zIndex:1,flexWrap:'wrap' }}>
          <button style={{ padding:isMobile?'6px 11px':'7px 14px',background:'rgba(255,255,255,.15)',color:'#fff',border:'1px solid rgba(255,255,255,.25)',borderRadius:9,cursor:'pointer',fontFamily:'inherit',fontWeight:700,fontSize:11 }}>
            + Add Doctor
          </button>
          <button style={{ padding:isMobile?'6px 11px':'7px 14px',background:'rgba(255,255,255,.9)',color:'#6366F1',border:'none',borderRadius:9,cursor:'pointer',fontFamily:'inherit',fontWeight:800,fontSize:11 }}>
            Reports
          </button>
        </div>
      </div>

      {/* Admin profile card */}
      <div style={{
        background:'#fff', borderRadius:14, border:'1.5px solid ' + C.border,
        boxShadow:'0 2px 10px rgba(99,102,241,.07)',
        padding:isMobile?'12px 14px':'14px 18px', marginBottom:isMobile?14:18,
        display:'flex', alignItems:'center', gap:14, flexWrap:'wrap',
      }}>
        <div style={{
          width:isMobile?44:52, height:isMobile?44:52, borderRadius:isMobile?13:16, flexShrink:0,
          background:'linear-gradient(135deg, #6366F1, #06B6D4)',
          display:'flex', alignItems:'center', justifyContent:'center',
          color:'#fff', fontWeight:900, fontSize:isMobile?16:20,
          boxShadow:'0 4px 14px rgba(99,102,241,.35)',
        }}>{initials}</div>
        <div style={{ flex:1, minWidth:140 }}>
          <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
            <h3 style={{ margin:0, fontSize:isMobile?15:17, fontWeight:900, color:C.text }}>{adminName}</h3>
            <span style={{ padding:'2px 9px', borderRadius:20, fontSize:10, fontWeight:700, background:'#F5F3FF', color:'#7C3AED', border:'1px solid #7C3AED33' }}>🛡 Administrator</span>
          </div>
          <p style={{ margin:'2px 0 0', fontSize:11, color:C.textMuted }}>Full System Access · All Departments</p>
          {(adminEmail || adminPhone) && !isMobile && (
            <p style={{ margin:'1px 0 0', fontSize:11, color:C.textMuted }}>
              {adminEmail ? '📧 ' + adminEmail : ''}{adminPhone ? ' · 📞 ' + adminPhone : ''}
            </p>
          )}
        </div>
        {!isMobile && (
          <div style={{ display:'flex', gap:18 }}>
            {[{label:'Doctors',value:'24',color:SK.indigo},{label:'Patients',value:'1,284',color:SK.cyan}].map(function(s){
              return (
                <div key={s.label} style={{ textAlign:'center' }}>
                  <p style={{ margin:0, fontSize:20, fontWeight:900, color:s.color }}>{s.value}</p>
                  <p style={{ margin:'2px 0 0', fontSize:10, color:C.textMuted, fontWeight:600 }}>{s.label}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Stats grid */}
      <div style={{
        display:'grid',
        gridTemplateColumns: isMobile ? '1fr 1fr' : isTablet ? '1fr 1fr' : 'repeat(4,1fr)',
        gap: isMobile ? 10 : 12,
        marginBottom: isMobile ? 14 : 18,
      }}>
        {ADMIN_STATS.map(function(s){ return <StatCard key={s.label} {...s} />; })}
      </div>

      {/* Dept overview */}
      <div style={{ background:'#fff', borderRadius:14, border:'1.5px solid ' + C.border, boxShadow:'0 2px 10px rgba(99,102,241,.05)', overflow:'hidden' }}>
        <div style={{ padding:'12px 16px', borderBottom:'1px solid ' + C.border, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <h3 style={{ margin:0, fontSize:14, fontWeight:800, color:C.text }}>Department Overview</h3>
          <span style={{ padding:'2px 10px', borderRadius:20, fontSize:10, fontWeight:700, background:'#EEF2FF', color:SK.indigo }}>{DEPT_STATS.length} Active</span>
        </div>

        {/* Table header */}
        <div style={{
          display:'grid',
          gridTemplateColumns: isMobile ? '1fr 52px 52px' : '1fr 80px 90px 1fr',
          gap: isMobile ? 6 : 12,
          padding:'7px 16px', background:'#F8FAFC',
          borderBottom:'1px solid ' + C.border,
        }}>
          {(isMobile ? ['Department','Docs','Pts'] : ['Department','Doctors','Patients','Load']).map(function(h){
            return <p key={h} style={{ margin:0, fontSize:9, fontWeight:800, color:C.textMuted, textTransform:'uppercase', letterSpacing:.6 }}>{h}</p>;
          })}
        </div>

        {/* Table rows */}
        <div style={{ padding:'0 16px' }}>
          {DEPT_STATS.map(function(d, i){
            const pct = Math.round((d.patients / 301) * 100);
            const isLast = (i === DEPT_STATS.length - 1);
            return (
              <div
                key={d.name}
                style={{
                  display:'grid',
                  gridTemplateColumns: isMobile ? '1fr 52px 52px' : '1fr 80px 90px 1fr',
                  alignItems:'center',
                  gap: isMobile ? 6 : 12,
                  padding:'11px 0',
                  borderBottom: isLast ? 'none' : '1px solid ' + C.borderLight,
                  transition:'background .15s',
                  cursor:'pointer',
                }}
                onMouseEnter={function(e){ e.currentTarget.style.background='#F8FAFC'; }}
                onMouseLeave={function(e){ e.currentTarget.style.background='transparent'; }}
              >
                <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                  <div style={{ width:8, height:8, borderRadius:'50%', background:d.color, flexShrink:0 }} />
                  <span style={{ fontSize:isMobile?11:12, fontWeight:700, color:C.text, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{d.name}</span>
                </div>
                <span style={{ fontSize:11, color:C.textMuted, fontWeight:600 }}>{'👨‍⚕️ ' + d.doctors}</span>
                <span style={{ fontSize:11, color:C.textMuted, fontWeight:600 }}>{'👤 ' + d.patients}</span>
                {!isMobile && (
                  <div style={{ display:'flex', alignItems:'center', gap:7 }}>
                    <div style={{ flex:1, height:5, background:C.borderLight, borderRadius:3, overflow:'hidden' }}>
                      <div style={{ width:pct + '%', height:'100%', background:'linear-gradient(90deg,' + d.color + ',' + d.color + 'cc)', borderRadius:3 }} />
                    </div>
                    <span style={{ fontSize:10, fontWeight:700, color:d.color, minWidth:24 }}>{pct + '%'}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
