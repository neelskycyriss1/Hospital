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

const STATS = [
  { icon:'🧪', label:'Pending Tests',    value:'12', sub:'Awaiting sample',  color:SK.amber,   bg:SK.amberLight   },
  { icon:'⚗️', label:'In Progress',      value:'5',  sub:'Being processed',  color:SK.indigo,  bg:SK.indigoLight  },
  { icon:'✅', label:'Completed Today',  value:'34', sub:'Results uploaded',  color:SK.emerald, bg:SK.emeraldLight },
  { icon:'🚨', label:'Critical Results', value:'2',  sub:'Needs attention',  color:SK.rose,    bg:SK.roseLight    },
];

const PENDING_ORDERS = [
  { id:'LO-2041', patient:'Arjun Sharma',   mrn:'MR2686286643', test:'Blood Glucose Fasting', priority:'urgent',  ordered:'09:15', status:'sample-collected' },
  { id:'LO-2042', patient:'Priya Patel',    mrn:'MR3891024517', test:'Complete Blood Count',  priority:'normal',  ordered:'09:30', status:'pending'          },
  { id:'LO-2043', patient:'Rohan Mehta',    mrn:'MR5012839274', test:'Liver Function Test',   priority:'normal',  ordered:'09:45', status:'in-progress'      },
  { id:'LO-2044', patient:'Sunita Reddy',   mrn:'MR7823610059', test:'HbA1c',                 priority:'urgent',  ordered:'10:00', status:'pending'          },
  { id:'LO-2045', patient:'Vikram Singh',   mrn:'MR1029384756', test:'TSH',                   priority:'normal',  ordered:'10:20', status:'sample-collected' },
  { id:'LO-2046', patient:'Anita Nair',     mrn:'MR6574839201', test:'Kidney Function Test',  priority:'normal',  ordered:'10:35', status:'pending'          },
];

const RECENT_COMPLETED = [
  { id:'LO-2035', patient:'Kiran Bose',   test:'Urine Routine',       completedAt:'08:45', result:'Normal'   },
  { id:'LO-2036', patient:'Meena Rao',    test:'Blood Glucose Fasting',completedAt:'08:58', result:'High – 142 mg/dL' },
  { id:'LO-2037', patient:'Dev Patel',    test:'CBC',                 completedAt:'09:10', result:'Normal'   },
  { id:'LO-2038', patient:'Rama Iyengar', test:'TSH',                 completedAt:'09:22', result:'Normal'   },
];

const STATUS_META = {
  'pending':          { label:'Pending',          color:'#D97706', bg:'#FFFBEB' },
  'sample-collected': { label:'Sample Collected', color:'#6366F1', bg:'#EEF2FF' },
  'in-progress':      { label:'In Progress',      color:'#06B6D4', bg:'#CFFAFE' },
  'completed':        { label:'Completed',        color:'#059669', bg:'#ECFDF5' },
};

function StatCard({ icon, label, value, sub, color, bg }) {
  const [hov, setHov] = useState(false);
  return (
    <div onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{ background:'#fff',borderRadius:14,border:'1.5px solid '+(hov?color:C.border),
        padding:'14px 16px',display:'flex',alignItems:'center',gap:14,
        boxShadow:hov?'0 8px 24px rgba(0,0,0,.08)':'0 2px 8px rgba(0,0,0,.04)',
        transition:'all .2s',transform:hov?'translateY(-2px)':'none',cursor:'pointer' }}>
      <div style={{ width:46,height:46,borderRadius:13,background:bg,display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,flexShrink:0 }}>{icon}</div>
      <div>
        <p style={{ margin:0,fontSize:10,fontWeight:700,color:C.textMuted,textTransform:'uppercase',letterSpacing:.7 }}>{label}</p>
        <p style={{ margin:'3px 0 2px',fontSize:22,fontWeight:900,color:C.text,lineHeight:1 }}>{value}</p>
        <p style={{ margin:0,fontSize:10,fontWeight:600,color }}>{sub}</p>
      </div>
    </div>
  );
}

export default function LabDashboard({ setPage }) {
  const { user } = useAuth();
  const { isMobile, isTablet } = useResponsive();
  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';
  const isSmall = isMobile || isTablet;

  const name = user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : 'Lab Technician';
  const today = new Date();
  const hour = today.getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
  const dateStr = today.toLocaleDateString('en-IN', { weekday: isSmall?'short':'long', year:'numeric', month:isSmall?'short':'long', day:'numeric' });

  return (
    <div style={{ padding:pad, width:'100%', boxSizing:'border-box' }}>

      {/* Welcome Banner */}
      <div style={{
        background:'linear-gradient(120deg, #7C3AED 0%, #6366F1 50%, #06B6D4 100%)',
        borderRadius:isMobile?14:18, padding:isMobile?'14px 16px':'20px 24px', marginBottom:isMobile?14:20,
        position:'relative', overflow:'hidden', boxShadow:'0 8px 28px rgba(124,58,237,.25)',
        display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:10,
      }}>
        <div style={{ position:'absolute',right:-30,top:-30,width:160,height:160,borderRadius:'50%',background:'rgba(255,255,255,.07)',pointerEvents:'none' }} />
        <div style={{ position:'relative', zIndex:1 }}>
          <p style={{ margin:'0 0 2px',color:'rgba(255,255,255,.6)',fontSize:10,fontWeight:600,textTransform:'uppercase',letterSpacing:1 }}>{greeting}</p>
          <h2 style={{ margin:'0 0 3px',color:'#fff',fontSize:isMobile?17:24,fontWeight:900,letterSpacing:-.3 }}>{name} 🔬</h2>
          {!isMobile && <p style={{ margin:0,color:'rgba(255,255,255,.55)',fontSize:11 }}>{'Lab Technician · ' + dateStr}</p>}
        </div>
        <div style={{ display:'flex',gap:7,position:'relative',zIndex:1,flexWrap:'wrap' }}>
          <button onClick={()=>setPage('lab-queue')} style={{ padding:isMobile?'6px 11px':'8px 15px',background:'rgba(255,255,255,.15)',color:'#fff',border:'1px solid rgba(255,255,255,.25)',borderRadius:9,cursor:'pointer',fontFamily:'inherit',fontWeight:700,fontSize:11 }}>
            📋 View Queue
          </button>
          <button onClick={()=>setPage('lab-results')} style={{ padding:isMobile?'6px 11px':'8px 15px',background:'rgba(255,255,255,.9)',color:'#7C3AED',border:'none',borderRadius:9,cursor:'pointer',fontFamily:'inherit',fontWeight:800,fontSize:11 }}>
            📤 Upload Results
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display:'grid',gridTemplateColumns:isMobile?'1fr 1fr':isTablet?'1fr 1fr':'repeat(4,1fr)',gap:isMobile?10:12,marginBottom:isMobile?14:20 }}>
        {STATS.map(s=><StatCard key={s.label} {...s} />)}
      </div>

      <div style={{ display:'grid',gridTemplateColumns:isMobile?'1fr':'1fr 360px',gap:20 }}>

        {/* Pending Orders */}
        <div style={{ background:'#fff',borderRadius:14,border:'1.5px solid '+C.border,overflow:'hidden',boxShadow:'0 2px 8px rgba(0,0,0,.04)' }}>
          <div style={{ padding:'12px 16px',borderBottom:'1px solid '+C.border,display:'flex',alignItems:'center',justifyContent:'space-between' }}>
            <h3 style={{ margin:0,fontSize:14,fontWeight:800,color:C.text }}>Pending Lab Orders</h3>
            <button onClick={()=>setPage('lab-queue')} style={{ fontSize:11,fontWeight:700,color:C.primary,background:'none',border:'none',cursor:'pointer',padding:0 }}>View All →</button>
          </div>
          <div>
            {PENDING_ORDERS.map((o, i) => {
              const sm = STATUS_META[o.status];
              return (
                <div key={o.id} style={{ display:'flex',alignItems:'center',gap:12,padding:'11px 16px',borderBottom:i<PENDING_ORDERS.length-1?'1px solid '+C.borderLight:'none',cursor:'pointer',transition:'background .15s' }}
                  onMouseEnter={e=>e.currentTarget.style.background='#F8FAFC'}
                  onMouseLeave={e=>e.currentTarget.style.background='transparent'}
                >
                  <div style={{ flex:1,minWidth:0 }}>
                    <div style={{ display:'flex',alignItems:'center',gap:8,flexWrap:'wrap' }}>
                      <p style={{ margin:0,fontSize:12,fontWeight:800,color:C.text }}>{o.patient}</p>
                      {o.priority==='urgent' && <span style={{ fontSize:9,fontWeight:700,padding:'1px 7px',borderRadius:20,background:'#FFF1F2',color:SK.rose }}>🚨 URGENT</span>}
                    </div>
                    <p style={{ margin:'2px 0 0',fontSize:11,color:C.textMuted }}>{o.test} · {o.id}</p>
                  </div>
                  <div style={{ textAlign:'right',flexShrink:0 }}>
                    <span style={{ display:'block',padding:'2px 9px',borderRadius:20,fontSize:10,fontWeight:700,background:sm.bg,color:sm.color,marginBottom:3 }}>{sm.label}</span>
                    <p style={{ margin:0,fontSize:10,color:C.textMuted }}>{o.ordered}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recently Completed */}
        <div style={{ background:'#fff',borderRadius:14,border:'1.5px solid '+C.border,overflow:'hidden',boxShadow:'0 2px 8px rgba(0,0,0,.04)' }}>
          <div style={{ padding:'12px 16px',borderBottom:'1px solid '+C.border,display:'flex',alignItems:'center',justifyContent:'space-between' }}>
            <h3 style={{ margin:0,fontSize:14,fontWeight:800,color:C.text }}>Recently Completed</h3>
            <button onClick={()=>setPage('lab-results')} style={{ fontSize:11,fontWeight:700,color:C.primary,background:'none',border:'none',cursor:'pointer',padding:0 }}>View All →</button>
          </div>
          <div>
            {RECENT_COMPLETED.map((r, i) => (
              <div key={r.id} style={{ padding:'11px 16px',borderBottom:i<RECENT_COMPLETED.length-1?'1px solid '+C.borderLight:'none' }}>
                <div style={{ display:'flex',justifyContent:'space-between',alignItems:'flex-start',gap:8 }}>
                  <div>
                    <p style={{ margin:0,fontSize:12,fontWeight:700,color:C.text }}>{r.patient}</p>
                    <p style={{ margin:'2px 0 0',fontSize:11,color:C.textMuted }}>{r.test}</p>
                  </div>
                  <p style={{ margin:0,fontSize:10,color:C.textMuted,flexShrink:0 }}>{r.completedAt}</p>
                </div>
                <p style={{ margin:'5px 0 0',fontSize:11,fontWeight:600,color:r.result.startsWith('High')||r.result.startsWith('Low')?SK.rose:SK.emerald }}>
                  {r.result.startsWith('High')||r.result.startsWith('Low') ? '⚠️ ' : '✓ '}{r.result}
                </p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
