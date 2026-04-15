import React, { useState, useEffect } from 'react';
import { useResponsive } from '../../utils/responsive';

// LCD Queue Display — designed for large TV screens in waiting areas
// Also adapts cleanly to tablet/desktop views

const QUEUE_DATA = {
  'Counter 1': { current:'T-003', calling:'T-004', dept:'General Medicine', doctor:'Dr. Rajesh Sharma',  room:'Room 101' },
  'Counter 2': { current:'T-007', calling:'T-008', dept:'Cardiology',       doctor:'Dr. Venkat Reddy',   room:'Room 202' },
  'Counter 3': { current:'T-012', calling:'T-013', dept:'Dental',           doctor:'Dr. Ramesh Iyer',    room:'Room 105' },
  'Counter 4': { current:'T-019', calling:'T-020', dept:'Orthopedics',      doctor:'Dr. Harpreet Singh', room:'Room 301' },
};

const WAITING_LIST = [
  { token:'T-005', name:'Priya Patel',   dept:'General Medicine', wait:'~5 min'  },
  { token:'T-006', name:'Rohan Mehta',   dept:'General Medicine', wait:'~12 min' },
  { token:'T-008', name:'Anita Nair',    dept:'Cardiology',       wait:'~8 min'  },
  { token:'T-009', name:'Kiran Bose',    dept:'Cardiology',       wait:'~20 min' },
  { token:'T-014', name:'Sunita Reddy',  dept:'Dental',           wait:'~10 min' },
  { token:'T-015', name:'Vikram Singh',  dept:'Dental',           wait:'~22 min' },
  { token:'T-021', name:'Deepa Kumar',   dept:'Orthopedics',      wait:'~15 min' },
  { token:'T-022', name:'Ravi Shankar',  dept:'Orthopedics',      wait:'~25 min' },
];

const NOTICES = [
  '🏥 SkyCare Hospital Management System — Your health, our priority',
  '📢 Please maintain silence in the consultation areas',
  '📱 Patients are requested to keep their phones on silent mode',
  '💉 Vaccination drive every Saturday — 9 AM to 12 PM',
  '🧪 Lab results are now available on the patient portal',
];

const DEPT_COLORS = {
  'General Medicine':'#6366F1',
  'Cardiology':'#E11D48',
  'Dental':'#D97706',
  'Orthopedics':'#059669',
  'ENT':'#7C3AED',
};

function Clock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const hh = String(time.getHours()).padStart(2,'0');
  const mm = String(time.getMinutes()).padStart(2,'0');
  const ss = String(time.getSeconds()).padStart(2,'0');
  const dateStr = time.toLocaleDateString('en-IN',{weekday:'long',year:'numeric',month:'long',day:'numeric'});
  return (
    <div style={{ textAlign:'right' }}>
      <p style={{ margin:0, fontSize:'clamp(22px,3vw,40px)', fontWeight:900, color:'#fff', fontFamily:'monospace', letterSpacing:2 }}>{hh}:{mm}:{ss}</p>
      <p style={{ margin:'2px 0 0', fontSize:'clamp(9px,1vw,13px)', color:'rgba(255,255,255,.55)', fontWeight:500 }}>{dateStr}</p>
    </div>
  );
}

function Ticker({ notices }) {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setIdx(i => (i+1)%notices.length), 5000);
    return () => clearInterval(id);
  }, [notices.length]);
  return (
    <div style={{ background:'rgba(255,255,255,.07)', borderRadius:10, padding:'10px 20px', overflow:'hidden' }}>
      <p style={{ margin:0, fontSize:'clamp(11px,1.5vw,16px)', color:'rgba(255,255,255,.8)', fontWeight:500, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
        {notices[idx]}
      </p>
    </div>
  );
}

export default function LcdQueueDisplay() {
  const { isMobile, isTablet } = useResponsive();
  const [pulse, setPulse] = useState(true);
  useEffect(() => {
    const id = setInterval(() => setPulse(p=>!p), 800);
    return () => clearInterval(id);
  }, []);

  const counters = Object.entries(QUEUE_DATA);

  return (
    <div style={{
      minHeight:'100vh', background:'linear-gradient(135deg,#0F172A 0%,#1E293B 60%,#0F172A 100%)',
      fontFamily:"'Plus Jakarta Sans','Nunito',sans-serif", padding:isMobile?'12px':'clamp(16px,2vw,28px)',
      boxSizing:'border-box',
    }}>

      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'clamp(14px,2vw,24px)', flexWrap:'wrap', gap:12 }}>
        <div style={{ display:'flex', alignItems:'center', gap:14 }}>
          <div style={{ width:'clamp(40px,5vw,56px)', height:'clamp(40px,5vw,56px)', borderRadius:'clamp(12px,1.5vw,16px)', background:'linear-gradient(135deg,#6366F1,#06B6D4)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'clamp(18px,2.5vw,28px)', boxShadow:'0 4px 20px rgba(99,102,241,.4)' }}>🏥</div>
          <div>
            <p style={{ margin:0, fontSize:'clamp(18px,2.5vw,32px)', fontWeight:900, color:'#fff', letterSpacing:-.5 }}>SkyCare Hospital</p>
            <p style={{ margin:0, fontSize:'clamp(9px,1vw,14px)', color:'rgba(255,255,255,.4)', textTransform:'uppercase', letterSpacing:2, fontWeight:600 }}>Patient Queue Display</p>
          </div>
        </div>
        <Clock />
      </div>

      {/* Now Serving — Counter Cards */}
      <p style={{ margin:'0 0 clamp(8px,1vw,14px)', fontSize:'clamp(10px,1.2vw,14px)', fontWeight:700, color:'rgba(255,255,255,.4)', textTransform:'uppercase', letterSpacing:2 }}>Now Serving</p>
      <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr 1fr':isTablet?'1fr 1fr':'repeat(4,1fr)', gap:'clamp(8px,1.5vw,16px)', marginBottom:'clamp(16px,2vw,28px)' }}>
        {counters.map(([counter, data]) => (
          <div key={counter} style={{
            background:'linear-gradient(135deg,rgba(255,255,255,.06),rgba(255,255,255,.02))',
            borderRadius:'clamp(12px,1.5vw,20px)', border:'1px solid rgba(255,255,255,.1)',
            padding:'clamp(12px,1.5vw,24px)', position:'relative', overflow:'hidden',
            boxShadow:'0 8px 32px rgba(0,0,0,.3)',
          }}>
            <div style={{ position:'absolute', top:-20, right:-20, width:80, height:80, borderRadius:'50%', background:'rgba(99,102,241,.08)', pointerEvents:'none' }} />
            <p style={{ margin:'0 0 4px', fontSize:'clamp(8px,.9vw,11px)', fontWeight:700, color:'rgba(255,255,255,.35)', textTransform:'uppercase', letterSpacing:1.5 }}>{counter}</p>
            <p style={{ margin:'0 0 2px', fontSize:'clamp(9px,1vw,12px)', fontWeight:600, color:DEPT_COLORS[data.dept]||'#818CF8' }}>{data.dept}</p>
            <p style={{ margin:'0 0 8px', fontSize:'clamp(32px,4vw,56px)', fontWeight:900, color:'#fff', letterSpacing:-1, lineHeight:1 }}>{data.current}</p>
            <div style={{ height:2, background:'rgba(255,255,255,.07)', borderRadius:1, marginBottom:8 }} />
            <p style={{ margin:'0 0 1px', fontSize:'clamp(8px,.9vw,11px)', color:'rgba(255,255,255,.35)', fontWeight:600 }}>{data.doctor} · {data.room}</p>
            <div style={{ display:'flex', alignItems:'center', gap:6, marginTop:8 }}>
              <span style={{ fontSize:'clamp(8px,.9vw,11px)', color:'rgba(255,255,255,.4)', fontWeight:600 }}>Next:</span>
              <span style={{ fontSize:'clamp(11px,1.4vw,16px)', fontWeight:800, color:pulse?'#A5B4FC':'rgba(165,180,252,.5)', transition:'color .3s' }}>{data.calling}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Waiting List */}
      <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':'1fr 280px', gap:'clamp(10px,1.5vw,20px)', marginBottom:'clamp(12px,1.5vw,20px)' }}>
        <div>
          <p style={{ margin:'0 0 clamp(8px,1vw,12px)', fontSize:'clamp(10px,1.2vw,14px)', fontWeight:700, color:'rgba(255,255,255,.4)', textTransform:'uppercase', letterSpacing:2 }}>Waiting Queue</p>
          <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':'1fr 1fr', gap:'clamp(6px,1vw,10px)' }}>
            {WAITING_LIST.map(w => (
              <div key={w.token} style={{ background:'rgba(255,255,255,.04)', borderRadius:'clamp(8px,1vw,12px)', border:'1px solid rgba(255,255,255,.07)', padding:'clamp(8px,1vw,14px)', display:'flex', alignItems:'center', gap:'clamp(8px,1vw,14px)' }}>
                <div style={{ width:'clamp(32px,4vw,48px)', height:'clamp(32px,4vw,48px)', borderRadius:'clamp(8px,1vw,12px)', background:'rgba(99,102,241,.15)', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                  <p style={{ margin:0, fontSize:'clamp(7px,.8vw,9px)', fontWeight:700, color:'#818CF8', textTransform:'uppercase' }}>No.</p>
                  <p style={{ margin:0, fontSize:'clamp(11px,1.5vw,18px)', fontWeight:900, color:'#A5B4FC' }}>{w.token.split('-')[1]}</p>
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <p style={{ margin:0, fontSize:'clamp(10px,1.2vw,14px)', fontWeight:700, color:'#fff', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{w.name}</p>
                  <p style={{ margin:'2px 0 0', fontSize:'clamp(8px,.9vw,11px)', color:DEPT_COLORS[w.dept]||'rgba(255,255,255,.35)', fontWeight:600 }}>{w.dept}</p>
                </div>
                <p style={{ margin:0, fontSize:'clamp(8px,.9vw,11px)', color:'rgba(255,255,255,.35)', fontWeight:600, flexShrink:0 }}>{w.wait}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Stats panel */}
        {!isMobile && (
          <div>
            <p style={{ margin:'0 0 12px', fontSize:'clamp(10px,1.2vw,14px)', fontWeight:700, color:'rgba(255,255,255,.4)', textTransform:'uppercase', letterSpacing:2 }}>Today's Stats</p>
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {[
                { label:'Total Patients Today', value:'87',  color:'#A5B4FC' },
                { label:'Currently Waiting',    value:'8',   color:'#FDE68A' },
                { label:'In Consultation',      value:'4',   color:'#6EE7B7' },
                { label:'Completed',            value:'75',  color:'#86EFAC' },
                { label:'Avg Wait Time',        value:'14m', color:'#93C5FD' },
              ].map(s => (
                <div key={s.label} style={{ background:'rgba(255,255,255,.04)', borderRadius:12, border:'1px solid rgba(255,255,255,.07)', padding:'12px 16px', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <p style={{ margin:0, fontSize:'clamp(9px,1vw,13px)', color:'rgba(255,255,255,.45)', fontWeight:500 }}>{s.label}</p>
                  <p style={{ margin:0, fontSize:'clamp(14px,2vw,22px)', fontWeight:900, color:s.color }}>{s.value}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Ticker */}
      <Ticker notices={NOTICES} />
    </div>
  );
}
