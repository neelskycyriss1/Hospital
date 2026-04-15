import React, { useState } from 'react';
import { C } from '../../utils/constants';
import { useResponsive } from '../../utils/responsive';

const DEPT_REVENUE = [
  { dept:'General Medicine', appts:301, completed:286, revenue:143000 },
  { dept:'Cardiology',       appts:142, completed:138, revenue:138000 },
  { dept:'Orthopedics',      appts:124, completed:119, revenue:95200  },
  { dept:'Dental',           appts:198, completed:191, revenue:95500  },
  { dept:'ENT',              appts:103, completed:98,  revenue:68600  },
  { dept:'Dermatology',      appts:86,  completed:82,  revenue:57400  },
  { dept:'Pediatrics',       appts:78,  completed:75,  revenue:45000  },
  { dept:'Neurology',        appts:91,  completed:87,  revenue:87000  },
];

const TRENDS = [
  { date:'04/05', appts:12, rev:8400  },
  { date:'04/06', appts:18, rev:12600 },
  { date:'04/07', appts:22, rev:15400 },
  { date:'04/08', appts:15, rev:10500 },
  { date:'04/09', appts:9,  rev:6300  },
  { date:'04/10', appts:24, rev:16800 },
  { date:'04/11', appts:19, rev:13300 },
];

const PAYMENT_METHODS = [
  { method:'Cash',        amount:58000,  color:'#059669' },
  { method:'UPI',         amount:82000,  color:'#7C3AED' },
  { method:'Card',        amount:45000,  color:'#6366F1' },
  { method:'Net Banking', amount:24000,  color:'#06B6D4' },
  { method:'Wallet',      amount:12000,  color:'#F59E0B' },
];

const SUMMARY = [
  { label:'Total Revenue',           value:'₹2,21,000', color:'#059669', icon:'💰' },
  { label:'Consultation Revenue',    value:'₹1,81,000', color:'#6366F1', icon:'📋' },
  { label:'Lab Test Revenue',        value:'₹28,500',   color:'#06B6D4', icon:'🧪' },
  { label:'Total Transactions',      value:'1,123',     color:'#D97706', icon:'📊' },
];

const PAYMENT_STATUS = [
  { label:'Completed',  value:'₹2,08,500', sub:'(1,098 txns)', color:'#059669', bg:'#ECFDF5' },
  { label:'Pending',    value:'₹9,200',    sub:'(18 txns)',    color:'#D97706', bg:'#FFFBEB' },
  { label:'Refunded',   value:'₹3,300',    sub:'(7 txns)',     color:'#E11D48', bg:'#FFF1F2' },
];

const PERIOD_BUTTONS = ['Today','Last 7 Days','This Month','Last Month'];

export default function AdmReports() {
  const { isMobile, isTablet } = useResponsive();
  const [period, setPeriod] = useState('Last 7 Days');
  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';
  const maxRev = Math.max(...DEPT_REVENUE.map(d=>d.revenue));
  const maxTrend = Math.max(...TRENDS.map(d=>d.appts));

  return (
    <div style={{ padding:pad, width:'100%', boxSizing:'border-box' }}>
      <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:20,flexWrap:'wrap',gap:10 }}>
        <div>
          <h1 style={{ margin:0,fontSize:isMobile?18:22,fontWeight:900,color:C.text }}>Financial Reports</h1>
          <p style={{ margin:'3px 0 0',fontSize:12,color:C.textMuted }}>Revenue and payment analytics</p>
        </div>
        <button style={{ padding:'9px 14px',borderRadius:9,border:'1.5px solid '+C.border,background:'#fff',fontFamily:'inherit',fontWeight:700,fontSize:12,cursor:'pointer',color:C.text }}>⬇️ Export PDF</button>
      </div>

      {/* Period Selector */}
      <div style={{ background:'#fff',borderRadius:12,border:'1.5px solid '+C.border,padding:'12px 16px',marginBottom:20,display:'flex',alignItems:'center',gap:12,flexWrap:'wrap' }}>
        <p style={{ margin:0,fontSize:12,fontWeight:700,color:C.textMuted,whiteSpace:'nowrap' }}>Report Period:</p>
        <div style={{ display:'flex',gap:8,flexWrap:'wrap' }}>
          {PERIOD_BUTTONS.map(p=>(
            <button key={p} onClick={()=>setPeriod(p)} style={{
              padding:'7px 14px',borderRadius:8,border:'1.5px solid '+(period===p?C.primary:C.border),
              background:period===p?C.primaryLight:'#fff',color:period===p?C.primary:C.text,
              fontFamily:'inherit',fontWeight:700,fontSize:12,cursor:'pointer',
            }}>{p}</button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div style={{ display:'grid',gridTemplateColumns:isMobile?'1fr 1fr':'repeat(4,1fr)',gap:12,marginBottom:20 }}>
        {SUMMARY.map(s=>(
          <div key={s.label} style={{ background:'#fff',borderRadius:13,border:'1.5px solid '+C.border,padding:'14px 16px',boxShadow:'0 2px 8px rgba(0,0,0,.04)' }}>
            <div style={{ display:'flex',alignItems:'center',gap:10,marginBottom:8 }}>
              <span style={{ fontSize:20 }}>{s.icon}</span>
              <p style={{ margin:0,fontSize:10,fontWeight:700,color:C.textMuted,textTransform:'uppercase' }}>{s.label}</p>
            </div>
            <p style={{ margin:0,fontSize:isMobile?18:22,fontWeight:900,color:s.color }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Appointment Trend + Revenue Trend */}
      <div style={{ display:'grid',gridTemplateColumns:isMobile?'1fr':'1fr 1fr',gap:20,marginBottom:20 }}>
        {[
          { title:'Appointment Trend (Last 7 Days)', key:'appts', max:maxTrend, color:C.primary, label:'appts' },
          { title:'Revenue Trend (Last 7 Days)',      key:'rev',   max:Math.max(...TRENDS.map(d=>d.rev)), color:'#059669', label:'₹' },
        ].map(chart=>(
          <div key={chart.title} style={{ background:'#fff',borderRadius:14,border:'1.5px solid '+C.border,padding:'16px',boxShadow:'0 2px 8px rgba(0,0,0,.04)' }}>
            <h3 style={{ margin:'0 0 14px',fontSize:13,fontWeight:800,color:C.text }}>{chart.title}</h3>
            {TRENDS.map(t=>(
              <div key={t.date} style={{ display:'flex',alignItems:'center',gap:10,marginBottom:6 }}>
                <p style={{ margin:0,fontSize:11,color:C.textMuted,width:34,flexShrink:0,fontWeight:600 }}>{t.date}</p>
                <div style={{ flex:1,height:18,background:C.borderLight,borderRadius:5,overflow:'hidden' }}>
                  <div style={{ width:((t[chart.key]/chart.max)*100)+'%',height:'100%',background:'linear-gradient(90deg,'+chart.color+','+chart.color+'cc)',borderRadius:5,transition:'width .4s' }} />
                </div>
                <p style={{ margin:0,fontSize:11,color:chart.color,fontWeight:700,minWidth:chart.key==='rev'?46:22,textAlign:'right' }}>
                  {chart.key==='rev'?'₹'+(t[chart.key]/1000).toFixed(1)+'k':t[chart.key]}
                </p>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Payment Method + Status */}
      <div style={{ display:'grid',gridTemplateColumns:isMobile?'1fr':'1fr 1fr',gap:20,marginBottom:20 }}>
        <div style={{ background:'#fff',borderRadius:14,border:'1.5px solid '+C.border,padding:'16px',boxShadow:'0 2px 8px rgba(0,0,0,.04)' }}>
          <h3 style={{ margin:'0 0 14px',fontSize:13,fontWeight:800,color:C.text }}>Payment Method Breakdown</h3>
          {PAYMENT_METHODS.map(m=>{
            const total = PAYMENT_METHODS.reduce((s,x)=>s+x.amount,0);
            return (
              <div key={m.method} style={{ display:'flex',alignItems:'center',gap:10,marginBottom:10 }}>
                <div style={{ width:10,height:10,borderRadius:'50%',background:m.color,flexShrink:0 }} />
                <p style={{ margin:0,fontSize:12,fontWeight:700,color:C.text,width:90,flexShrink:0 }}>{m.method}</p>
                <div style={{ flex:1,height:8,background:C.borderLight,borderRadius:4,overflow:'hidden' }}>
                  <div style={{ width:((m.amount/total)*100)+'%',height:'100%',background:m.color,borderRadius:4 }} />
                </div>
                <p style={{ margin:0,fontSize:11,fontWeight:700,color:m.color,minWidth:56,textAlign:'right' }}>{'₹'+(m.amount/1000).toFixed(0)+'k'}</p>
              </div>
            );
          })}
        </div>

        <div style={{ background:'#fff',borderRadius:14,border:'1.5px solid '+C.border,padding:'16px',boxShadow:'0 2px 8px rgba(0,0,0,.04)' }}>
          <h3 style={{ margin:'0 0 14px',fontSize:13,fontWeight:800,color:C.text }}>Payment Status</h3>
          <div style={{ display:'flex',flexDirection:'column',gap:12 }}>
            {PAYMENT_STATUS.map(s=>(
              <div key={s.label} style={{ padding:'12px 14px',borderRadius:11,background:s.bg,display:'flex',alignItems:'center',justifyContent:'space-between' }}>
                <p style={{ margin:0,fontSize:12,fontWeight:700,color:s.color }}>{s.label}</p>
                <div style={{ textAlign:'right' }}>
                  <p style={{ margin:0,fontSize:16,fontWeight:900,color:s.color }}>{s.value}</p>
                  <p style={{ margin:0,fontSize:10,color:s.color,opacity:.7 }}>{s.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Department Revenue */}
      <div style={{ background:'#fff',borderRadius:14,border:'1.5px solid '+C.border,overflow:'hidden',boxShadow:'0 2px 8px rgba(0,0,0,.04)' }}>
        <div style={{ padding:'12px 16px',borderBottom:'1px solid '+C.border }}>
          <h3 style={{ margin:0,fontSize:14,fontWeight:800,color:C.text }}>Department Revenue</h3>
        </div>
        <div style={{ display:'grid',gridTemplateColumns:isMobile?'1fr 70px 70px':'2fr 80px 80px 80px 1fr',gap:12,padding:'8px 16px',background:'#F8FAFC',borderBottom:'1px solid '+C.border }}>
          {(isMobile?['Department','Appts','Revenue']:['Department','Appointments','Completed','Revenue','Trend']).map(h=>(
            <p key={h} style={{ margin:0,fontSize:9,fontWeight:800,color:C.textMuted,textTransform:'uppercase',letterSpacing:.6 }}>{h}</p>
          ))}
        </div>
        {DEPT_REVENUE.map((d,i)=>(
          <div key={d.dept} style={{ display:'grid',gridTemplateColumns:isMobile?'1fr 70px 70px':'2fr 80px 80px 80px 1fr',alignItems:'center',gap:12,padding:'11px 16px',borderBottom:i<DEPT_REVENUE.length-1?'1px solid '+C.borderLight:'none' }}>
            <p style={{ margin:0,fontSize:13,fontWeight:700,color:C.text }}>{d.dept}</p>
            <p style={{ margin:0,fontSize:12,color:C.textMuted,fontWeight:600 }}>{d.appts}</p>
            {!isMobile && <p style={{ margin:0,fontSize:12,color:C.textMuted,fontWeight:600 }}>{d.completed}</p>}
            <p style={{ margin:0,fontSize:13,fontWeight:800,color:'#059669' }}>{'₹'+(d.revenue/1000).toFixed(0)+'k'}</p>
            {!isMobile && (
              <div style={{ height:6,background:C.borderLight,borderRadius:3,overflow:'hidden' }}>
                <div style={{ width:((d.revenue/maxRev)*100)+'%',height:'100%',background:'linear-gradient(90deg,#059669,#34D399)',borderRadius:3 }} />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
