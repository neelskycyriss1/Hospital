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

const ADMIN_STATS = [
  { icon:'🩺', label:'Total Doctors',    value:'24',    trend:'+2 this month',  color:SK.indigo,   bg:SK.indigoLight   },
  { icon:'👥', label:'Total Patients',   value:'1,284', trend:'+48 this week',  color:SK.cyan,     bg:SK.cyanLight     },
  { icon:'📅', label:"Today's Appts",    value:'87',    trend:'12 in progress', color:SK.emerald,  bg:SK.emeraldLight  },
  { icon:'🏥', label:'Departments',      value:'11',    trend:'All active',     color:SK.amber,    bg:SK.amberLight    },
  { icon:'🧪', label:'Lab Tests Today',  value:'34',    trend:'8 pending',      color:SK.purple,   bg:SK.purpleLight   },
  { icon:'💊', label:'Pharmacy Orders',  value:'19',    trend:'5 processing',   color:SK.rose,     bg:SK.roseLight     },
];

const DEPT_STATS = [
  { name:'Cardiology',       doctors:2, patients:142, today:12, color:'#E11D48' },
  { name:'Dental',           doctors:2, patients:198, today:18, color:SK.indigo  },
  { name:'Dermatology',      doctors:1, patients:86,  today:8,  color:SK.cyan    },
  { name:'ENT',              doctors:2, patients:103, today:10, color:SK.amber   },
  { name:'General Medicine', doctors:2, patients:301, today:22, color:SK.emerald },
  { name:'Neurology',        doctors:2, patients:91,  today:9,  color:SK.purple  },
  { name:'Orthopedics',      doctors:3, patients:124, today:14, color:'#0891B2'  },
  { name:'Pediatrics',       doctors:2, patients:78,  today:7,  color:'#DB2777'  },
];

const RECENT_ACTIVITY = [
  { type:'patient',  msg:'New patient Rajesh Kumar registered',       time:'2m ago',  color:SK.emerald },
  { type:'appt',     msg:'Dr. Priya Patel completed consultation',    time:'8m ago',  color:SK.indigo  },
  { type:'lab',      msg:'Lab results ready for Sunita Reddy',        time:'15m ago', color:SK.cyan    },
  { type:'pharmacy', msg:'Prescription dispensed - Arjun Sharma',    time:'22m ago', color:SK.amber   },
  { type:'doctor',   msg:'Dr. Mehta marked available for duty',      time:'1h ago',  color:SK.purple  },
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

export default function AdmDashboard({ setPage }) {
  const { user } = useAuth();
  const { isMobile, isTablet } = useResponsive();
  const isSmall = isMobile || isTablet;
  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';

  const firstName = user?.firstName || '';
  const lastName  = user?.lastName  || '';
  const adminName = firstName ? (firstName + ' ' + lastName).trim() : 'Administrator';
  const today = new Date();
  const dateStr = today.toLocaleDateString('en-IN', { weekday: isSmall ? 'short' : 'long', year:'numeric', month: isSmall ? 'short' : 'long', day:'numeric' });
  const hour = today.getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  const QUICK_ACTIONS = [
    { label:'Manage Departments', icon:'🏥', page:'adm-departments', color:SK.indigo },
    { label:'Manage Doctors',     icon:'🩺', page:'adm-doctors',     color:SK.cyan   },
    { label:'Manage Staff',       icon:'👥', page:'adm-staff',       color:SK.purple },
    { label:'Patient Reports',    icon:'📊', page:'adm-reports',     color:SK.emerald},
    { label:'Lab Tests',          icon:'🧪', page:'adm-labtests',    color:SK.amber  },
    { label:'Hospital Settings',  icon:'⚙️', page:'adm-settings',    color:SK.rose   },
  ];

  return (
    <div style={{ padding:pad, width:'100%', boxSizing:'border-box' }}>
      {/* Welcome Banner */}
      <div style={{
        background:'linear-gradient(120deg, #4F46E5 0%, #6366F1 50%, #06B6D4 100%)',
        borderRadius:isMobile?14:18, padding:isMobile?'14px 16px':'20px 24px', marginBottom:isMobile?14:20,
        position:'relative', overflow:'hidden',
        boxShadow:'0 8px 28px rgba(99,102,241,.25)',
        display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:10,
      }}>
        <div style={{ position:'absolute',right:-30,top:-30,width:160,height:160,borderRadius:'50%',background:'rgba(255,255,255,.07)',pointerEvents:'none' }} />
        <div style={{ position:'absolute',right:80,bottom:-40,width:120,height:120,borderRadius:'50%',background:'rgba(6,182,212,.12)',pointerEvents:'none' }} />
        <div style={{ position:'relative', zIndex:1 }}>
          <p style={{ margin:'0 0 2px',color:'rgba(255,255,255,.6)',fontSize:10,fontWeight:600,textTransform:'uppercase',letterSpacing:1 }}>{greeting}</p>
          <h2 style={{ margin:'0 0 3px',color:'#fff',fontSize:isMobile?17:isTablet?19:24,fontWeight:900,letterSpacing:-.3 }}>{adminName} 🛡</h2>
          {!isMobile && <p style={{ margin:0,color:'rgba(255,255,255,.55)',fontSize:11 }}>{'System Administrator · Full Access · ' + dateStr}</p>}
        </div>
        <div style={{ display:'flex',gap:7,position:'relative',zIndex:1,flexWrap:'wrap' }}>
          <button onClick={() => setPage('adm-doctors')} style={{ padding:isMobile?'6px 11px':'8px 15px',background:'rgba(255,255,255,.15)',color:'#fff',border:'1px solid rgba(255,255,255,.25)',borderRadius:9,cursor:'pointer',fontFamily:'inherit',fontWeight:700,fontSize:11 }}>
            + Add Doctor
          </button>
          <button onClick={() => setPage('adm-reports')} style={{ padding:isMobile?'6px 11px':'8px 15px',background:'rgba(255,255,255,.9)',color:'#6366F1',border:'none',borderRadius:9,cursor:'pointer',fontFamily:'inherit',fontWeight:800,fontSize:11 }}>
            📊 Reports
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div style={{
        display:'grid',
        gridTemplateColumns: isMobile ? '1fr 1fr' : isTablet ? '1fr 1fr 1fr' : 'repeat(6,1fr)',
        gap: isMobile ? 10 : 12, marginBottom: isMobile ? 14 : 20,
      }}>
        {ADMIN_STATS.map(s => <StatCard key={s.label} {...s} />)}
      </div>

      {/* Quick Actions */}
      <div style={{ background:'#fff',borderRadius:14,border:'1.5px solid '+C.border,padding:isMobile?'12px 14px':'16px 20px',marginBottom:isMobile?14:20,boxShadow:'0 2px 8px rgba(0,0,0,.04)' }}>
        <h3 style={{ margin:'0 0 12px',fontSize:14,fontWeight:800,color:C.text }}>⚡ Quick Actions</h3>
        <div style={{ display:'grid',gridTemplateColumns:isMobile?'1fr 1fr':isTablet?'1fr 1fr 1fr':'repeat(6,1fr)',gap:10 }}>
          {QUICK_ACTIONS.map(a => (
            <button key={a.label} onClick={() => setPage(a.page)} style={{
              padding:'10px 8px',borderRadius:11,border:'1.5px solid '+C.border,background:'#FAFBFF',
              cursor:'pointer',fontFamily:'inherit',textAlign:'center',transition:'all .18s',
              display:'flex',flexDirection:'column',alignItems:'center',gap:5,
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor=a.color; e.currentTarget.style.background=a.color+'10'; e.currentTarget.style.transform='translateY(-2px)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor=C.border; e.currentTarget.style.background='#FAFBFF'; e.currentTarget.style.transform='none'; }}
            >
              <span style={{ fontSize:20 }}>{a.icon}</span>
              <span style={{ fontSize:10,fontWeight:700,color:C.text,textAlign:'center',lineHeight:1.2 }}>{a.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div style={{ display:'grid',gridTemplateColumns:isMobile?'1fr':isTablet?'1fr':'1fr 360px',gap:isMobile?14:20 }}>
        {/* Dept Overview */}
        <div style={{ background:'#fff',borderRadius:14,border:'1.5px solid '+C.border,overflow:'hidden',boxShadow:'0 2px 8px rgba(0,0,0,.04)' }}>
          <div style={{ padding:'12px 16px',borderBottom:'1px solid '+C.border,display:'flex',alignItems:'center',justifyContent:'space-between' }}>
            <h3 style={{ margin:0,fontSize:14,fontWeight:800,color:C.text }}>Department Overview</h3>
            <span style={{ padding:'2px 10px',borderRadius:20,fontSize:10,fontWeight:700,background:SK.indigoLight,color:SK.indigo }}>{DEPT_STATS.length} Active</span>
          </div>
          <div style={{ padding:'0 0 4px' }}>
            <div style={{ display:'grid',gridTemplateColumns:'1fr 70px 70px 80px',gap:10,padding:'7px 16px',background:'#F8FAFC',borderBottom:'1px solid '+C.border }}>
              {['Department','Doctors','Patients','Today'].map(h => (
                <p key={h} style={{ margin:0,fontSize:9,fontWeight:800,color:C.textMuted,textTransform:'uppercase',letterSpacing:.6 }}>{h}</p>
              ))}
            </div>
            {DEPT_STATS.map((d, i) => (
              <div key={d.name} style={{
                display:'grid',gridTemplateColumns:'1fr 70px 70px 80px',alignItems:'center',
                gap:10,padding:'10px 16px',
                borderBottom: i < DEPT_STATS.length-1 ? '1px solid '+C.borderLight : 'none',
                cursor:'pointer',transition:'background .15s',
              }}
              onMouseEnter={e => e.currentTarget.style.background='#F8FAFC'}
              onMouseLeave={e => e.currentTarget.style.background='transparent'}
              >
                <div style={{ display:'flex',alignItems:'center',gap:8 }}>
                  <div style={{ width:8,height:8,borderRadius:'50%',background:d.color,flexShrink:0 }} />
                  <span style={{ fontSize:12,fontWeight:700,color:C.text }}>{d.name}</span>
                </div>
                <span style={{ fontSize:11,color:C.textMuted,fontWeight:600 }}>{'👨‍⚕️ '+d.doctors}</span>
                <span style={{ fontSize:11,color:C.textMuted,fontWeight:600 }}>{'👤 '+d.patients}</span>
                <span style={{ fontSize:11,fontWeight:700,color:SK.emerald }}>{'📅 '+d.today}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div style={{ background:'#fff',borderRadius:14,border:'1.5px solid '+C.border,overflow:'hidden',boxShadow:'0 2px 8px rgba(0,0,0,.04)' }}>
          <div style={{ padding:'12px 16px',borderBottom:'1px solid '+C.border }}>
            <h3 style={{ margin:0,fontSize:14,fontWeight:800,color:C.text }}>Recent Activity</h3>
          </div>
          <div style={{ padding:'8px 0' }}>
            {RECENT_ACTIVITY.map((a, i) => (
              <div key={i} style={{ display:'flex',alignItems:'flex-start',gap:10,padding:'10px 16px',borderBottom:i<RECENT_ACTIVITY.length-1?'1px solid '+C.borderLight:'none' }}>
                <div style={{ width:8,height:8,borderRadius:'50%',background:a.color,flexShrink:0,marginTop:4 }} />
                <div style={{ flex:1,minWidth:0 }}>
                  <p style={{ margin:0,fontSize:11,fontWeight:600,color:C.text,lineHeight:1.4 }}>{a.msg}</p>
                  <p style={{ margin:'2px 0 0',fontSize:10,color:C.textMuted }}>{a.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
