import React, { useState } from 'react';
import { C } from '../../utils/constants';
import { useResponsive } from '../../utils/responsive';
import { useToast } from '../../context/ToastContext';

const APPOINTMENTS = [
  { id:'APT-001', patient:'Arjun Sharma',   mrn:'MR2686286643', phone:'9256256444', dept:'Cardiology',       doctor:'Dr. Venkat Reddy',   date:'2026-04-13', time:'09:00', reason:'Cardiac Follow-up',  status:'confirmed', type:'appointment' },
  { id:'APT-002', patient:'Priya Patel',    mrn:'MR3891024517', phone:'9876501234', dept:'General Medicine',  doctor:'Dr. Rajesh Sharma',  date:'2026-04-13', time:'09:15', reason:'Fever & Cough',      status:'checked-in', type:'appointment' },
  { id:'APT-003', patient:'Rohan Mehta',    mrn:'MR5012839274', phone:'8765432109', dept:'Dental',            doctor:'Dr. Ramesh Iyer',    date:'2026-04-13', time:'09:30', reason:'Root Canal',          status:'confirmed', type:'appointment' },
  { id:'APT-004', patient:'Sunita Reddy',   mrn:'MR7823610059', phone:'9988776655', dept:'Orthopedics',       doctor:'Dr. Harpreet Singh', date:'2026-04-13', time:'10:00', reason:'Knee Pain',           status:'confirmed', type:'appointment' },
  { id:'APT-005', patient:'Vikram Singh',   mrn:'MR1029384756', phone:'7766554433', dept:'ENT',               doctor:'Dr. Krishnan Nair',  date:'2026-04-13', time:'10:15', reason:'Hearing Loss',        status:'cancelled', type:'appointment' },
  { id:'APT-006', patient:'Anita Nair',     mrn:'MR6574839201', phone:'8899001122', dept:'General Medicine',  doctor:'Dr. Priya Patel',    date:'2026-04-14', time:'11:00', reason:'Diabetes Check',      status:'confirmed', type:'appointment' },
  { id:'APT-007', patient:'Kiran Bose',     mrn:'MR9087654321', phone:'9123456789', dept:'Cardiology',        doctor:'Dr. Venkat Reddy',   date:'2026-04-14', time:'11:30', reason:'BP Monitoring',       status:'confirmed', type:'appointment' },
  { id:'APT-008', patient:'Deepa Krishnan', mrn:'MR1234567890', phone:'9234567890', dept:'Dermatology',       doctor:'Dr. Ananya Singh',   date:'2026-04-15', time:'14:00', reason:'Skin Allergy',        status:'confirmed', type:'appointment' },
];

const STATUS_META = {
  confirmed:  { label:'Confirmed',  bg:'#EEF2FF', color:'#6366F1' },
  'checked-in':{ label:'Checked In', bg:'#D1FAE5', color:'#059669' },
  cancelled:  { label:'Cancelled',  bg:'#FEE2E2', color:'#DC2626' },
  completed:  { label:'Completed',  bg:'#D1FAE5', color:'#059669' },
  rescheduled:{ label:'Rescheduled',bg:'#FEF3C7', color:'#D97706' },
};

export default function StaffAppointments({ setPage }) {
  const { isMobile, isTablet } = useResponsive();
  const { showToast } = useToast();
  const [appts, setAppts] = useState(APPOINTMENTS);
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('today');
  const [deptFilter, setDeptFilter] = useState('All');
  const [showBook, setShowBook] = useState(false);
  const [bookForm, setBookForm] = useState({ patient:'', phone:'', dept:'', doctor:'', date:'', time:'', reason:'' });
  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';

  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now()+86400000).toISOString().split('T')[0];

  const filtered = appts.filter(a => {
    const q = search.toLowerCase();
    const ms = !q || a.patient.toLowerCase().includes(q) || a.mrn.includes(q) || a.phone.includes(q) || a.id.toLowerCase().includes(q);
    const md = deptFilter==='All' || a.dept===deptFilter;
    const mdate = dateFilter==='all' || (dateFilter==='today'&&a.date===today) || (dateFilter==='tomorrow'&&a.date===tomorrow) || (dateFilter==='upcoming'&&a.date>=today);
    return ms && md && mdate;
  });

  const handleCheckIn = (id) => {
    setAppts(prev=>prev.map(a=>a.id===id?{...a,status:'checked-in'}:a));
    showToast('Patient checked in successfully ✅','success');
  };
  const handleCancel = (id) => {
    setAppts(prev=>prev.map(a=>a.id===id?{...a,status:'cancelled'}:a));
    showToast('Appointment cancelled','success');
  };
  const handleBook = () => {
    if (!bookForm.patient||!bookForm.dept||!bookForm.date||!bookForm.time) { showToast('Fill all required fields','error'); return; }
    const newAppt = { id:'APT-'+String(appts.length+1).padStart(3,'0'), patient:bookForm.patient, mrn:'MR'+Math.floor(Math.random()*9000000000+1000000000), phone:bookForm.phone, dept:bookForm.dept, doctor:bookForm.doctor||'Auto-assigned', date:bookForm.date, time:bookForm.time, reason:bookForm.reason||'Consultation', status:'confirmed', type:'appointment' };
    setAppts(prev=>[...prev,newAppt]);
    showToast('Appointment booked successfully','success');
    setShowBook(false);
    setBookForm({ patient:'', phone:'', dept:'', doctor:'', date:'', time:'', reason:'' });
  };

  const depts = ['All',...new Set(appts.map(a=>a.dept))];

  return (
    <div style={{ padding:pad, width:'100%', boxSizing:'border-box' }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20, flexWrap:'wrap', gap:12 }}>
        <div>
          <h1 style={{ margin:'0 0 4px', fontSize:'clamp(18px,3vw,24px)', fontWeight:900, color:C.text }}>Appointments</h1>
          <p style={{ margin:0, fontSize:13, color:C.textMuted }}>{appts.filter(a=>a.date===today).length} appointments today</p>
        </div>
        <button onClick={()=>setShowBook(true)} style={{ padding:'9px 18px', borderRadius:10, border:'none', background:'#6366F1', color:'#fff', fontFamily:'inherit', fontWeight:700, fontSize:13, cursor:'pointer', boxShadow:'0 4px 12px rgba(99,102,241,.3)' }}>
          + Book Appointment
        </button>
      </div>

      {/* Date filter tabs */}
      <div style={{ display:'flex', gap:0, marginBottom:14, background:'#fff', border:`1px solid ${C.border}`, borderRadius:10, width:'fit-content', overflow:'hidden' }}>
        {[{key:'today',label:'Today'},{key:'tomorrow',label:'Tomorrow'},{key:'upcoming',label:'Upcoming'},{key:'all',label:'All'}].map(t=>(
          <button key={t.key} onClick={()=>setDateFilter(t.key)} style={{
            padding:isMobile?'8px 12px':'9px 18px', background:dateFilter===t.key?'#6366F1':'transparent',
            color:dateFilter===t.key?'#fff':C.textMuted, border:'none', cursor:'pointer',
            fontFamily:'inherit', fontWeight:700, fontSize:isMobile?11:13, transition:'all .15s',
          }}>{t.label}</button>
        ))}
      </div>

      {/* Search + dept filter */}
      <div style={{ display:'flex', gap:10, marginBottom:14, flexWrap:'wrap' }}>
        <div style={{ flex:1, minWidth:200, position:'relative' }}>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search patient, MRN, phone..."
            style={{ width:'100%', padding:'11px 14px 11px 40px', border:`1.5px solid ${C.border}`, borderRadius:10, fontSize:13, fontFamily:'inherit', background:'#fff', boxSizing:'border-box', outline:'none' }} />
          <span style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', fontSize:15 }}>🔍</span>
        </div>
        <select value={deptFilter} onChange={e=>setDeptFilter(e.target.value)} style={{ padding:'11px 14px', borderRadius:10, border:`1.5px solid ${C.border}`, fontSize:13, fontFamily:'inherit', background:'#fff', outline:'none', cursor:'pointer' }}>
          {depts.map(d=><option key={d} value={d}>{d}</option>)}
        </select>
      </div>

      {/* Appointments list */}
      <div style={{ background:'#fff', borderRadius:14, border:`1.5px solid ${C.border}`, overflow:'hidden', boxShadow:'0 2px 8px rgba(0,0,0,.04)' }}>
        {!isMobile && (
          <div style={{ display:'grid', gridTemplateColumns:'80px 1fr 1fr 80px 100px 120px', gap:12, padding:'10px 16px', background:'#F8FAFC', borderBottom:`1px solid ${C.border}` }}>
            {['ID / Time','Patient','Dept / Doctor','Date','Status','Actions'].map(h=>(
              <p key={h} style={{ margin:0, fontSize:9, fontWeight:800, color:C.textMuted, textTransform:'uppercase', letterSpacing:.8 }}>{h}</p>
            ))}
          </div>
        )}
        {filtered.length === 0 && (
          <div style={{ padding:'40px', textAlign:'center', color:C.textMuted }}>
            <p style={{ margin:'0 0 4px', fontSize:22 }}>📅</p>
            <p style={{ margin:0, fontSize:13, fontWeight:600 }}>No appointments found</p>
          </div>
        )}
        {filtered.map((a, i) => {
          const sm = STATUS_META[a.status] || STATUS_META.confirmed;
          return isMobile ? (
            <div key={a.id} style={{ padding:'12px 16px', borderBottom:i<filtered.length-1?`1px solid ${C.borderLight}`:'none' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:8, marginBottom:8 }}>
                <div style={{ flex:1, minWidth:0 }}>
                  <p style={{ margin:0, fontSize:13, fontWeight:800, color:C.text }}>{a.patient}</p>
                  <p style={{ margin:'2px 0 0', fontSize:11, color:C.textMuted }}>{a.dept} · {a.doctor}</p>
                  <p style={{ margin:'1px 0 0', fontSize:11, color:C.textMuted }}>{a.date} · {a.time} · {a.reason}</p>
                </div>
                <span style={{ padding:'3px 9px', borderRadius:20, fontSize:10, fontWeight:700, background:sm.bg, color:sm.color, flexShrink:0 }}>{sm.label}</span>
              </div>
              {a.status==='confirmed' && (
                <div style={{ display:'flex', gap:8 }}>
                  <button onClick={()=>handleCheckIn(a.id)} style={{ padding:'6px 12px', borderRadius:8, border:'none', background:'#059669', color:'#fff', fontFamily:'inherit', fontWeight:700, fontSize:11, cursor:'pointer' }}>Check In</button>
                  <button onClick={()=>handleCancel(a.id)} style={{ padding:'6px 12px', borderRadius:8, border:`1px solid ${C.border}`, background:'#fff', color:C.textMuted, fontFamily:'inherit', fontWeight:700, fontSize:11, cursor:'pointer' }}>Cancel</button>
                </div>
              )}
            </div>
          ) : (
            <div key={a.id} style={{ display:'grid', gridTemplateColumns:'80px 1fr 1fr 80px 100px 120px', alignItems:'center', gap:12, padding:'11px 16px', borderBottom:i<filtered.length-1?`1px solid ${C.borderLight}`:'none', transition:'background .15s' }}
              onMouseEnter={e=>e.currentTarget.style.background='#F8FAFC'}
              onMouseLeave={e=>e.currentTarget.style.background='transparent'}
            >
              <div>
                <p style={{ margin:0, fontSize:11, fontWeight:700, color:'#6366F1', fontFamily:'monospace' }}>{a.id}</p>
                <p style={{ margin:'1px 0 0', fontSize:12, fontWeight:800, color:C.text }}>{a.time}</p>
              </div>
              <div>
                <p style={{ margin:0, fontSize:12, fontWeight:700, color:C.text }}>{a.patient}</p>
                <p style={{ margin:'1px 0 0', fontSize:10, color:C.textMuted }}>{a.mrn} · {a.reason}</p>
              </div>
              <div>
                <p style={{ margin:0, fontSize:12, fontWeight:600, color:C.text }}>{a.dept}</p>
                <p style={{ margin:'1px 0 0', fontSize:10, color:C.textMuted }}>{a.doctor}</p>
              </div>
              <p style={{ margin:0, fontSize:11, color:C.textMuted }}>{a.date}</p>
              <span style={{ padding:'3px 9px', borderRadius:20, fontSize:10, fontWeight:700, background:sm.bg, color:sm.color, display:'inline-block' }}>{sm.label}</span>
              <div style={{ display:'flex', gap:5 }}>
                {a.status==='confirmed' && <>
                  <button onClick={()=>handleCheckIn(a.id)} style={{ padding:'5px 10px', borderRadius:7, border:'none', background:'#059669', color:'#fff', fontFamily:'inherit', fontWeight:700, fontSize:10, cursor:'pointer' }}>Check In</button>
                  <button onClick={()=>handleCancel(a.id)} style={{ padding:'5px 8px', borderRadius:7, border:`1px solid ${C.border}`, background:'#fff', color:C.textMuted, fontFamily:'inherit', fontWeight:700, fontSize:10, cursor:'pointer' }}>✕</button>
                </>}
              </div>
            </div>
          );
        })}
      </div>

      {/* Book Modal */}
      {showBook && (
        <div style={{ position:'fixed', inset:0, background:'rgba(15,23,42,.55)', zIndex:999, display:'flex', alignItems:'center', justifyContent:'center', padding:16, backdropFilter:'blur(4px)' }}>
          <div style={{ background:'#fff', borderRadius:20, width:'100%', maxWidth:520, maxHeight:'calc(100vh - 32px)', overflowY:'auto', boxShadow:'0 24px 60px rgba(0,0,0,.2)' }}>
            <div style={{ padding:'18px 20px', borderBottom:`1px solid ${C.border}`, display:'flex', alignItems:'center', justifyContent:'space-between', position:'sticky', top:0, background:'#fff', borderRadius:'20px 20px 0 0' }}>
              <h3 style={{ margin:0, fontSize:16, fontWeight:800, color:C.text }}>Book New Appointment</h3>
              <button onClick={()=>setShowBook(false)} style={{ width:30, height:30, borderRadius:8, border:'none', background:'#F1F5F9', cursor:'pointer', fontSize:16 }}>×</button>
            </div>
            <div style={{ padding:20 }}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:14 }}>
                {[['Patient Name *','patient','text'],['Phone *','phone','text'],['Date *','date','date'],['Time *','time','time']].map(([l,k,t])=>(
                  <div key={k}>
                    <label style={{ display:'block', fontSize:11, fontWeight:700, color:C.textMuted, marginBottom:4 }}>{l}</label>
                    <input type={t} value={bookForm[k]} onChange={e=>setBookForm(f=>({...f,[k]:e.target.value}))}
                      style={{ width:'100%', padding:'9px 12px', borderRadius:9, border:`1.5px solid ${C.border}`, fontSize:13, fontFamily:'inherit', outline:'none', boxSizing:'border-box' }} />
                  </div>
                ))}
                {[['Department *','dept',['Cardiology','General Medicine','Dental','Orthopedics','ENT','Dermatology','Pediatrics']],['Doctor','doctor',['Dr. Venkat Reddy','Dr. Rajesh Sharma','Dr. Ramesh Iyer','Dr. Harpreet Singh']]].map(([l,k,opts])=>(
                  <div key={k}>
                    <label style={{ display:'block', fontSize:11, fontWeight:700, color:C.textMuted, marginBottom:4 }}>{l}</label>
                    <select value={bookForm[k]} onChange={e=>setBookForm(f=>({...f,[k]:e.target.value}))} style={{ width:'100%', padding:'9px 12px', borderRadius:9, border:`1.5px solid ${C.border}`, fontSize:13, fontFamily:'inherit', outline:'none', background:'#fff', boxSizing:'border-box' }}>
                      <option value="">Select...</option>
                      {opts.map(o=><option key={o} value={o}>{o}</option>)}
                    </select>
                  </div>
                ))}
              </div>
              <div style={{ marginBottom:16 }}>
                <label style={{ display:'block', fontSize:11, fontWeight:700, color:C.textMuted, marginBottom:4 }}>Reason / Chief Complaint</label>
                <input value={bookForm.reason} onChange={e=>setBookForm(f=>({...f,reason:e.target.value}))} placeholder="e.g. Fever, Follow-up, Chest Pain"
                  style={{ width:'100%', padding:'9px 12px', borderRadius:9, border:`1.5px solid ${C.border}`, fontSize:13, fontFamily:'inherit', outline:'none', boxSizing:'border-box' }} />
              </div>
              <div style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
                <button onClick={()=>setShowBook(false)} style={{ padding:'9px 18px', borderRadius:9, border:`1.5px solid ${C.border}`, background:'#fff', fontFamily:'inherit', fontWeight:700, fontSize:13, cursor:'pointer' }}>Cancel</button>
                <button onClick={handleBook} style={{ padding:'9px 18px', borderRadius:9, border:'none', background:'#6366F1', color:'#fff', fontFamily:'inherit', fontWeight:700, fontSize:13, cursor:'pointer' }}>Book Appointment</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
