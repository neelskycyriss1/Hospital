import React, { useState, useEffect } from 'react';
import { useResponsive } from '../../utils/responsive';

// LCD Analytics — live hospital-wide operational display for admin screens / lobby TVs

const DEPT_STATS = [
  { dept:'General Medicine', patients:22, waiting:4, done:14, doctors:2, load:78, color:'#6366F1' },
  { dept:'Cardiology',       patients:12, waiting:2, done:8,  doctors:2, load:65, color:'#E11D48' },
  { dept:'Dental',           patients:18, waiting:3, done:11, doctors:2, load:72, color:'#D97706' },
  { dept:'Orthopedics',      patients:14, waiting:2, done:9,  doctors:3, load:55, color:'#059669' },
  { dept:'ENT',              patients:10, waiting:1, done:7,  doctors:2, load:60, color:'#7C3AED' },
  { dept:'Dermatology',      patients:8,  waiting:1, done:5,  doctors:1, load:70, color:'#06B6D4' },
];

const MINI_TREND = [32,38,44,29,52,47,41];
const REVENUE_TREND = [6400,7600,8800,5800,10400,9400,8200];

function Clock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => { const id = setInterval(()=>setTime(new Date()),1000); return ()=>clearInterval(id); },[]);
  const h = String(time.getHours()).padStart(2,'0');
  const m = String(time.getMinutes()).padStart(2,'0');
  const s = String(time.getSeconds()).padStart(2,'0');
  return <span style={{ fontFamily:'monospace', letterSpacing:2 }}>{h}:{m}:{s}</span>;
}

function MiniBarChart({ data, color }) {
  const max = Math.max(...data);
  return (
    <div style={{ display:'flex', alignItems:'flex-end', gap:3, height:40 }}>
      {data.map((v,i) => (
        <div key={i} style={{ flex:1, height:((v/max)*100)+'%', borderRadius:'2px 2px 0 0', background:i===data.length-1?color:color+'66', transition:'height .4s' }} />
      ))}
    </div>
  );
}

function LoadBar({ pct, color }) {
  return (
    <div style={{ height:6, background:'rgba(255,255,255,.08)', borderRadius:3, overflow:'hidden', flex:1 }}>
      <div style={{ width:pct+'%', height:'100%', background:color, borderRadius:3, transition:'width .6s' }} />
    </div>
  );
}

export default function LcdAnalytics() {
  const { isMobile, isTablet } = useResponsive();
  const [tick, setTick] = useState(0);
  useEffect(() => { const id = setInterval(()=>setTick(t=>t+1),5000); return ()=>clearInterval(id); },[]);

  const totalPatients = DEPT_STATS.reduce((s,d)=>s+d.patients,0);
  const totalWaiting  = DEPT_STATS.reduce((s,d)=>s+d.waiting,0);
  const totalDone     = DEPT_STATS.reduce((s,d)=>s+d.done,0);

  const GLOBAL_STATS = [
    { label:'Total Patients',   value:totalPatients, sub:'+6 vs yesterday', color:'#A5B4FC',  icon:'👥' },
    { label:'In Consultation',  value:8,             sub:'4 departments',   color:'#6EE7B7',  icon:'🩺' },
    { label:'Waiting',          value:totalWaiting,  sub:'Avg 14 min wait', color:'#FDE68A',  icon:'⏳' },
    { label:'Completed Today',  value:totalDone,     sub:'86% completion',  color:'#86EFAC',  icon:'✅' },
    { label:'Lab Tests',        value:34,            sub:'8 pending',       color:'#C4B5FD',  icon:'🧪' },
    { label:"Today's Revenue",  value:'₹2.1L',       sub:'↑12% vs target',  color:'#6EE7B7',  icon:'💰' },
  ];

  return (
    <div style={{
      minHeight:'100vh',
      background:'linear-gradient(135deg,#0F172A 0%,#0D1929 50%,#0F172A 100%)',
      fontFamily:"'Plus Jakarta Sans','Nunito',sans-serif",
      padding:isMobile?'12px':'clamp(14px,2vw,24px)',
      boxSizing:'border-box',
      color:'#fff',
    }}>

      {/* Header bar */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'clamp(12px,2vw,22px)', flexWrap:'wrap', gap:10 }}>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <div style={{ width:'clamp(36px,4vw,48px)', height:'clamp(36px,4vw,48px)', borderRadius:'clamp(10px,1.2vw,14px)', background:'linear-gradient(135deg,#6366F1,#06B6D4)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'clamp(16px,2vw,24px)' }}>🏥</div>
          <div>
            <p style={{ margin:0, fontSize:'clamp(14px,2vw,26px)', fontWeight:900, letterSpacing:-.5 }}>SkyCare Analytics</p>
            <p style={{ margin:0, fontSize:'clamp(8px,.9vw,11px)', color:'rgba(255,255,255,.35)', textTransform:'uppercase', letterSpacing:2, fontWeight:600 }}>Live Hospital Dashboard</p>
          </div>
        </div>
        <div style={{ textAlign:'right' }}>
          <p style={{ margin:0, fontSize:'clamp(18px,2.5vw,36px)', fontWeight:900, color:'#fff' }}><Clock /></p>
          <p style={{ margin:0, fontSize:'clamp(8px,.9vw,11px)', color:'rgba(255,255,255,.35)', fontWeight:500 }}>
            {new Date().toLocaleDateString('en-IN',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}
          </p>
        </div>
      </div>

      {/* Global Stats */}
      <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr 1fr':'repeat(6,1fr)', gap:'clamp(6px,1vw,12px)', marginBottom:'clamp(12px,1.5vw,20px)' }}>
        {GLOBAL_STATS.map(s => (
          <div key={s.label} style={{
            background:'rgba(255,255,255,.04)', borderRadius:'clamp(10px,1.2vw,16px)', border:'1px solid rgba(255,255,255,.07)',
            padding:'clamp(10px,1.2vw,18px)', display:'flex', flexDirection:'column', gap:4,
          }}>
            <p style={{ margin:0, fontSize:'clamp(14px,2vw,28px)' }}>{s.icon}</p>
            <p style={{ margin:0, fontSize:'clamp(18px,2.5vw,36px)', fontWeight:900, color:s.color, lineHeight:1 }}>{s.value}</p>
            <p style={{ margin:0, fontSize:'clamp(8px,.9vw,11px)', color:'rgba(255,255,255,.45)', fontWeight:500 }}>{s.label}</p>
            <p style={{ margin:0, fontSize:'clamp(7px,.8vw,10px)', color:s.color, fontWeight:600, opacity:.7 }}>{s.sub}</p>
          </div>
        ))}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':isTablet?'1fr':'2fr 1fr', gap:'clamp(10px,1.5vw,18px)', marginBottom:'clamp(12px,1.5vw,20px)' }}>

        {/* Department table */}
        <div style={{ background:'rgba(255,255,255,.03)', borderRadius:'clamp(12px,1.5vw,18px)', border:'1px solid rgba(255,255,255,.07)', overflow:'hidden' }}>
          <div style={{ padding:'clamp(10px,1.2vw,16px)', borderBottom:'1px solid rgba(255,255,255,.07)' }}>
            <p style={{ margin:0, fontSize:'clamp(11px,1.3vw,16px)', fontWeight:800 }}>Department Performance — Live</p>
          </div>
          <div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 60px 60px 60px 1fr', gap:'clamp(6px,1vw,14px)', padding:'clamp(6px,.8vw,10px) clamp(12px,1.5vw,20px)', background:'rgba(255,255,255,.03)', borderBottom:'1px solid rgba(255,255,255,.05)' }}>
              {['Department','Total','Wait','Done','Load %'].map(h=>(
                <p key={h} style={{ margin:0, fontSize:'clamp(7px,.8vw,10px)', fontWeight:700, color:'rgba(255,255,255,.25)', textTransform:'uppercase', letterSpacing:1 }}>{h}</p>
              ))}
            </div>
            {DEPT_STATS.map((d,i)=>(
              <div key={d.dept} style={{ display:'grid', gridTemplateColumns:'1fr 60px 60px 60px 1fr', gap:'clamp(6px,1vw,14px)', alignItems:'center', padding:'clamp(8px,1vw,14px) clamp(12px,1.5vw,20px)', borderBottom:i<DEPT_STATS.length-1?'1px solid rgba(255,255,255,.04)':'none' }}>
                <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                  <div style={{ width:8, height:8, borderRadius:'50%', background:d.color, flexShrink:0, boxShadow:`0 0 6px ${d.color}` }} />
                  <p style={{ margin:0, fontSize:'clamp(10px,1.2vw,14px)', fontWeight:700, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{d.dept}</p>
                </div>
                <p style={{ margin:0, fontSize:'clamp(12px,1.5vw,18px)', fontWeight:900, color:'#fff' }}>{d.patients}</p>
                <p style={{ margin:0, fontSize:'clamp(12px,1.5vw,18px)', fontWeight:900, color:'#FDE68A' }}>{d.waiting}</p>
                <p style={{ margin:0, fontSize:'clamp(12px,1.5vw,18px)', fontWeight:900, color:'#86EFAC' }}>{d.done}</p>
                <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                  <LoadBar pct={d.load} color={d.color} />
                  <p style={{ margin:0, fontSize:'clamp(9px,1vw,13px)', fontWeight:700, color:d.color, minWidth:30, textAlign:'right' }}>{d.load}%</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Charts column */}
        <div style={{ display:'flex', flexDirection:'column', gap:'clamp(10px,1.2vw,16px)' }}>
          {/* Appointment trend */}
          <div style={{ background:'rgba(255,255,255,.03)', borderRadius:'clamp(10px,1.2vw,16px)', border:'1px solid rgba(255,255,255,.07)', padding:'clamp(12px,1.5vw,20px)', flex:1 }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:14 }}>
              <div>
                <p style={{ margin:0, fontSize:'clamp(10px,1.2vw,14px)', fontWeight:800 }}>Appointment Trend</p>
                <p style={{ margin:'2px 0 0', fontSize:'clamp(7px,.8vw,10px)', color:'rgba(255,255,255,.3)', fontWeight:500 }}>Last 7 days</p>
              </div>
              <p style={{ margin:0, fontSize:'clamp(16px,2.5vw,28px)', fontWeight:900, color:'#A5B4FC' }}>{MINI_TREND[MINI_TREND.length-1]}</p>
            </div>
            <MiniBarChart data={MINI_TREND} color='#6366F1' />
            <div style={{ display:'flex', justifyContent:'space-between', marginTop:4 }}>
              {['M','T','W','T','F','S','S'].map((d,i)=>(
                <p key={i} style={{ margin:0, fontSize:'clamp(7px,.8vw,10px)', color:'rgba(255,255,255,.2)', flex:1, textAlign:'center', fontWeight:600 }}>{d}</p>
              ))}
            </div>
          </div>

          {/* Revenue trend */}
          <div style={{ background:'rgba(255,255,255,.03)', borderRadius:'clamp(10px,1.2vw,16px)', border:'1px solid rgba(255,255,255,.07)', padding:'clamp(12px,1.5vw,20px)', flex:1 }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:14 }}>
              <div>
                <p style={{ margin:0, fontSize:'clamp(10px,1.2vw,14px)', fontWeight:800 }}>Revenue Trend</p>
                <p style={{ margin:'2px 0 0', fontSize:'clamp(7px,.8vw,10px)', color:'rgba(255,255,255,.3)', fontWeight:500 }}>Last 7 days (₹)</p>
              </div>
              <p style={{ margin:0, fontSize:'clamp(14px,2vw,22px)', fontWeight:900, color:'#6EE7B7' }}>₹{(REVENUE_TREND[REVENUE_TREND.length-1]/1000).toFixed(1)}k</p>
            </div>
            <MiniBarChart data={REVENUE_TREND} color='#059669' />
            <div style={{ display:'flex', justifyContent:'space-between', marginTop:4 }}>
              {['M','T','W','T','F','S','S'].map((d,i)=>(
                <p key={i} style={{ margin:0, fontSize:'clamp(7px,.8vw,10px)', color:'rgba(255,255,255,.2)', flex:1, textAlign:'center', fontWeight:600 }}>{d}</p>
              ))}
            </div>
          </div>

          {/* Bed/room availability mini-grid */}
          <div style={{ background:'rgba(255,255,255,.03)', borderRadius:'clamp(10px,1.2vw,16px)', border:'1px solid rgba(255,255,255,.07)', padding:'clamp(12px,1.5vw,18px)' }}>
            <p style={{ margin:'0 0 12px', fontSize:'clamp(10px,1.2vw,14px)', fontWeight:800 }}>Staff On Duty</p>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
              {[{label:'Doctors',value:'16',color:'#A5B4FC'},{label:'Nurses',value:'24',color:'#6EE7B7'},{label:'Lab Staff',value:'4',color:'#C4B5FD'},{label:'Pharmacy',value:'3',color:'#86EFAC'}].map(s=>(
                <div key={s.label} style={{ padding:'8px 10px', background:'rgba(255,255,255,.04)', borderRadius:9, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <p style={{ margin:0, fontSize:'clamp(8px,.9vw,11px)', color:'rgba(255,255,255,.4)', fontWeight:600 }}>{s.label}</p>
                  <p style={{ margin:0, fontSize:'clamp(14px,1.8vw,20px)', fontWeight:900, color:s.color }}>{s.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom status bar */}
      <div style={{
        background:'rgba(255,255,255,.04)', borderRadius:'clamp(8px,1vw,14px)', border:'1px solid rgba(255,255,255,.07)',
        padding:'clamp(8px,1vw,14px) clamp(14px,2vw,24px)',
        display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:12,
      }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:8, height:8, borderRadius:'50%', background:'#10B981', boxShadow:'0 0 8px rgba(16,185,129,.7)' }} />
          <p style={{ margin:0, fontSize:'clamp(9px,1vw,13px)', color:'rgba(255,255,255,.5)', fontWeight:600 }}>All systems operational · Last updated: <Clock /></p>
        </div>
        <div style={{ display:'flex', gap:16 }}>
          {[{label:'EMR',ok:true},{label:'Lab',ok:true},{label:'Pharmacy',ok:true},{label:'Billing',ok:true}].map(s=>(
            <div key={s.label} style={{ display:'flex', alignItems:'center', gap:5 }}>
              <div style={{ width:6, height:6, borderRadius:'50%', background:s.ok?'#10B981':'#EF4444' }} />
              <p style={{ margin:0, fontSize:'clamp(8px,.9vw,11px)', color:'rgba(255,255,255,.35)', fontWeight:600 }}>{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
