import React, { useState } from 'react';
import { C } from '../../utils/constants';
import { useResponsive } from '../../utils/responsive';
import { useToast } from '../../context/ToastContext';

const INITIAL_QUEUE = [
  { token:'T-001', name:'Arjun Sharma',  mrn:'MR2686286643', dept:'Cardiology',       doctor:'Dr. Venkat Reddy',  time:'09:00', checkedIn:'08:52', status:'in-consultation', type:'appointment', priority:'normal' },
  { token:'T-002', name:'Priya Patel',   mrn:'MR3891024517', dept:'General Medicine',  doctor:'Dr. Rajesh Sharma', time:'09:15', checkedIn:'09:08', status:'waiting',          type:'appointment', priority:'normal' },
  { token:'T-003', name:'Rohan Mehta',   mrn:'MR5012839274', dept:'Dental',            doctor:'Dr. Ramesh Iyer',   time:'09:30', checkedIn:'09:28', status:'waiting',          type:'walk-in',     priority:'urgent' },
  { token:'T-004', name:'Sunita Reddy',  mrn:'MR7823610059', dept:'Orthopedics',       doctor:'Dr. Harpreet Singh',time:'10:00', checkedIn:null,    status:'upcoming',         type:'appointment', priority:'normal' },
  { token:'T-005', name:'Vikram Singh',  mrn:'MR1029384756', dept:'ENT',               doctor:'Dr. Krishnan Nair', time:'10:15', checkedIn:null,    status:'upcoming',         type:'appointment', priority:'normal' },
  { token:'T-006', name:'Anita Nair',    mrn:'MR6574839201', dept:'General Medicine',  doctor:'Dr. Priya Patel',   time:'10:30', checkedIn:null,    status:'upcoming',         type:'walk-in',     priority:'normal' },
  { token:'T-007', name:'Kiran Bose',    mrn:'MR9087654321', dept:'Cardiology',        doctor:'Dr. Venkat Reddy',  time:'11:00', checkedIn:null,    status:'upcoming',         type:'appointment', priority:'normal' },
];

const STATUS_STYLE = {
  'in-consultation': { bg:'#CFFAFE', color:'#0891B2', label:'In Consultation', icon:'🩺' },
  'waiting':         { bg:'#FEF3C7', color:'#D97706', label:'Waiting',          icon:'⏳' },
  'upcoming':        { bg:'#EEF2FF', color:'#6366F1', label:'Upcoming',         icon:'📅' },
  'completed':       { bg:'#D1FAE5', color:'#059669', label:'Completed',        icon:'✅' },
  'no-show':         { bg:'#F3F4F6', color:'#6B7280', label:'No Show',          icon:'❌' },
};

const DEPT_COLORS = { Cardiology:'#E11D48', 'General Medicine':'#6366F1', Dental:'#D97706', Orthopedics:'#059669', ENT:'#7C3AED', Dermatology:'#06B6D4' };

function QueueCard({ patient, onStatusChange }) {
  const st = STATUS_STYLE[patient.status];
  const { isMobile } = useResponsive();
  return (
    <div style={{
      background:'#fff', borderRadius:13, border:`1.5px solid ${patient.priority==='urgent'?'#FCA5A5':C.border}`,
      padding:'12px 14px', boxShadow:patient.priority==='urgent'?'0 4px 16px rgba(220,38,38,.1)':'0 2px 6px rgba(0,0,0,.04)',
      display:'flex', alignItems:'center', gap:12, flexWrap:'wrap',
    }}>
      {/* Token */}
      <div style={{ width:42, height:42, borderRadius:11, background:st.bg, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
        <p style={{ margin:0, fontSize:8, fontWeight:800, color:st.color, textTransform:'uppercase' }}>Token</p>
        <p style={{ margin:0, fontSize:12, fontWeight:900, color:st.color }}>{patient.token.split('-')[1]}</p>
      </div>
      {/* Info */}
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ display:'flex', alignItems:'center', gap:6, flexWrap:'wrap', marginBottom:2 }}>
          <p style={{ margin:0, fontSize:13, fontWeight:800, color:C.text }}>{patient.name}</p>
          {patient.priority==='urgent' && <span style={{ fontSize:9, padding:'1px 6px', borderRadius:20, background:'#FFF1F2', color:'#DC2626', fontWeight:700 }}>🚨 URGENT</span>}
          <span style={{ fontSize:9, padding:'1px 6px', borderRadius:20, background:patient.type==='walk-in'?'#F5F3FF':'#F1F5F9', color:patient.type==='walk-in'?'#7C3AED':'#6B7280', fontWeight:700 }}>{patient.type}</span>
        </div>
        <p style={{ margin:0, fontSize:11, color:C.textMuted }}>{patient.dept} · {patient.doctor}</p>
        <p style={{ margin:'1px 0 0', fontSize:10, color:C.textMuted }}>🕐 {patient.time}{patient.checkedIn?` · Checked in: ${patient.checkedIn}`:''}</p>
      </div>
      {/* Status & Actions */}
      <div style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:6, flexShrink:0 }}>
        <span style={{ padding:'3px 10px', borderRadius:20, fontSize:10, fontWeight:700, background:st.bg, color:st.color }}>{st.label}</span>
        {patient.status === 'upcoming' && (
          <button onClick={() => onStatusChange(patient.token,'waiting')} style={{ padding:'5px 11px', borderRadius:8, border:'none', background:'#6366F1', color:'#fff', fontFamily:'inherit', fontWeight:700, fontSize:11, cursor:'pointer' }}>
            Check In
          </button>
        )}
        {patient.status === 'waiting' && (
          <button onClick={() => onStatusChange(patient.token,'completed')} style={{ padding:'5px 11px', borderRadius:8, border:'none', background:'#ECFDF5', color:'#059669', fontFamily:'inherit', fontWeight:700, fontSize:11, cursor:'pointer' }}>
            Complete ✅
          </button>
        )}
        {patient.status !== 'completed' && patient.status !== 'no-show' && (
          <button onClick={() => onStatusChange(patient.token,'no-show')} style={{ padding:'4px 9px', borderRadius:7, border:`1px solid ${C.border}`, background:'#fff', color:C.textMuted, fontFamily:'inherit', fontWeight:600, fontSize:10, cursor:'pointer' }}>
            No Show
          </button>
        )}
      </div>
    </div>
  );
}

export default function StaffQueue({ setPage }) {
  const { isMobile, isTablet } = useResponsive();
  const { showToast } = useToast();
  const [queue, setQueue] = useState(INITIAL_QUEUE);
  const [deptFilter, setDeptFilter] = useState('All');
  const [search, setSearch] = useState('');
  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';

  const depts = ['All',...new Set(queue.map(q=>q.dept))];
  const filtered = queue.filter(q => {
    const ms = !search || q.name.toLowerCase().includes(search.toLowerCase()) || q.token.toLowerCase().includes(search.toLowerCase()) || q.mrn.includes(search);
    const md = deptFilter==='All' || q.dept===deptFilter;
    return ms && md;
  });

  const handleStatusChange = (token, newStatus) => {
    setQueue(prev => prev.map(p => p.token===token ? {...p, status:newStatus, checkedIn:newStatus==='waiting'?new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}):p.checkedIn} : p));
    const msgs = { waiting:'Patient checked in ✅', completed:'Consultation completed ✅', 'no-show':'Marked as no show' };
    showToast(msgs[newStatus] || 'Status updated', 'success');
  };

  const waiting        = queue.filter(q=>q.status==='waiting').length;
  const inConsultation = queue.filter(q=>q.status==='in-consultation').length;
  const upcoming       = queue.filter(q=>q.status==='upcoming').length;
  const completed      = queue.filter(q=>q.status==='completed').length;

  const sections = [
    { key:'in-consultation', title:`In Consultation (${inConsultation})`, color:'#0891B2', items: filtered.filter(q=>q.status==='in-consultation') },
    { key:'waiting',         title:`Waiting (${waiting})`,                color:'#D97706', items: filtered.filter(q=>q.status==='waiting')         },
    { key:'upcoming',        title:`Upcoming (${upcoming})`,              color:'#6366F1', items: filtered.filter(q=>q.status==='upcoming')         },
    { key:'completed',       title:`Completed (${completed})`,            color:'#059669', items: filtered.filter(q=>q.status==='completed')        },
  ].filter(s => s.items.length > 0);

  return (
    <div style={{ padding:pad, width:'100%', boxSizing:'border-box' }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20, flexWrap:'wrap', gap:12 }}>
        <div>
          <h1 style={{ margin:'0 0 4px', fontSize:'clamp(18px,3vw,24px)', fontWeight:900, color:C.text }}>Queue Management</h1>
          <p style={{ margin:0, fontSize:13, color:C.textMuted }}>Manage patient flow across all departments</p>
        </div>
        <button onClick={() => setPage('st-walkin')} style={{ padding:'9px 18px', borderRadius:10, border:'none', background:'#6366F1', color:'#fff', fontFamily:'inherit', fontWeight:700, fontSize:13, cursor:'pointer', boxShadow:'0 4px 12px rgba(99,102,241,.3)' }}>
          + Walk-In
        </button>
      </div>

      {/* Stats bar */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10, marginBottom:18 }}>
        {[{label:'Waiting',color:'#D97706',bg:'#FFFBEB',v:waiting},{label:'Consulting',color:'#0891B2',bg:'#CFFAFE',v:inConsultation},{label:'Upcoming',color:'#6366F1',bg:'#EEF2FF',v:upcoming},{label:'Completed',color:'#059669',bg:'#ECFDF5',v:completed}].map(s=>(
          <div key={s.label} style={{ background:'#fff', borderRadius:12, border:`1.5px solid ${C.border}`, padding:'10px 12px', textAlign:'center', boxShadow:'0 2px 6px rgba(0,0,0,.04)' }}>
            <p style={{ margin:0, fontSize:'clamp(18px,2.5vw,24px)', fontWeight:900, color:s.color }}>{s.v}</p>
            <p style={{ margin:'2px 0 0', fontSize:10, color:C.textMuted, fontWeight:700 }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Search + dept filter */}
      <div style={{ display:'flex', gap:10, marginBottom:14, flexWrap:'wrap' }}>
        <div style={{ flex:1, minWidth:200, position:'relative' }}>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by name, token, or MRN..."
            style={{ width:'100%', padding:'11px 14px 11px 40px', border:`1.5px solid ${C.border}`, borderRadius:10, fontSize:13, fontFamily:'inherit', background:'#fff', boxSizing:'border-box', outline:'none' }} />
          <span style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', fontSize:15 }}>🔍</span>
        </div>
        <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
          {depts.slice(0, isMobile?3:depts.length).map(d => (
            <button key={d} onClick={()=>setDeptFilter(d)} style={{
              padding:'9px 13px', borderRadius:9, border:`1.5px solid ${deptFilter===d?(DEPT_COLORS[d]||'#6366F1'):C.border}`,
              background:deptFilter===d?((DEPT_COLORS[d]||'#6366F1')+'15'):'#fff', color:deptFilter===d?(DEPT_COLORS[d]||'#6366F1'):C.textMuted,
              fontFamily:'inherit', fontWeight:700, fontSize:11, cursor:'pointer', whiteSpace:'nowrap',
            }}>{d}</button>
          ))}
        </div>
      </div>

      {/* Queue sections */}
      {sections.length === 0 ? (
        <div style={{ background:'#fff', borderRadius:14, border:`1.5px solid ${C.border}`, padding:'60px', textAlign:'center', color:C.textMuted }}>
          <p style={{ margin:'0 0 6px', fontSize:24 }}>🏥</p>
          <p style={{ margin:0, fontSize:14, fontWeight:600 }}>No patients in queue</p>
        </div>
      ) : sections.map(section => (
        <div key={section.key} style={{ marginBottom:20 }}>
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:10 }}>
            <div style={{ width:10, height:10, borderRadius:'50%', background:section.color }} />
            <h3 style={{ margin:0, fontSize:14, fontWeight:800, color:C.text }}>{section.title}</h3>
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {section.items.map(p => <QueueCard key={p.token} patient={p} onStatusChange={handleStatusChange} />)}
          </div>
        </div>
      ))}
    </div>
  );
}
