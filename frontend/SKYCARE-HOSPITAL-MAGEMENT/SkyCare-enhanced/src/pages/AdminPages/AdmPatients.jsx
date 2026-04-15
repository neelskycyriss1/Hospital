import React, { useState } from 'react';
import { C } from '../../utils/constants';
import { useResponsive } from '../../utils/responsive';

const PATIENTS = [
  { id:1, mrn:'MR2640813194', first:'Suma',     last:'Priyanka', email:'sumapriyanka57@gmail.com', phone:'8008143003', dob:'02/01/2001', gender:'MALE',   blood:'—',   city:'Hyderabad', status:'Active',   appointments:1 },
  { id:2, mrn:'MR3891024517', first:'Arjun',    last:'Sharma',   email:'arjun.s@gmail.com',        phone:'9256256444', dob:'15/03/1990', gender:'MALE',   blood:'B+',  city:'Hyderabad', status:'Active',   appointments:4 },
  { id:3, mrn:'MR5012839274', first:'Priya',    last:'Patel',    email:'priya.patel@gmail.com',    phone:'9876501234', dob:'22/07/1996', gender:'FEMALE', blood:'O+',  city:'Secunderabad', status:'Active', appointments:3 },
  { id:4, mrn:'MR7823610059', first:'Rohan',    last:'Mehta',    email:'rohan.mehta@gmail.com',    phone:'8765432109', dob:'10/09/1979', gender:'MALE',   blood:'A+',  city:'Hyderabad', status:'Active',   appointments:7 },
  { id:5, mrn:'MR1029384756', first:'Sunita',   last:'Reddy',    email:'sunita.r@gmail.com',       phone:'9988776655', dob:'05/12/1972', gender:'FEMALE', blood:'AB+', city:'Warangal',  status:'Inactive', appointments:2 },
  { id:6, mrn:'MR6574839201', first:'Vikram',   last:'Singh',    email:'vikram.s@gmail.com',       phone:'7766554433', dob:'28/02/1985', gender:'MALE',   blood:'O-',  city:'Hyderabad', status:'Active',   appointments:5 },
];

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position:'fixed',inset:0,background:'rgba(15,23,42,.55)',zIndex:999,display:'flex',alignItems:'center',justifyContent:'center',padding:16,backdropFilter:'blur(3px)' }}>
      <div style={{ background:'#fff',borderRadius:18,width:'100%',maxWidth:560,boxShadow:'0 24px 80px rgba(0,0,0,.18)',overflow:'hidden' }}>
        <div style={{ padding:'18px 20px',borderBottom:'1px solid '+C.border,display:'flex',alignItems:'center',justifyContent:'space-between' }}>
          <h3 style={{ margin:0,fontSize:16,fontWeight:800,color:C.text }}>{title}</h3>
          <button onClick={onClose} style={{ width:28,height:28,borderRadius:8,border:'none',background:C.borderLight,cursor:'pointer',fontSize:16 }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function PatientDetail({ patient, onClose }) {
  const fields = [
    ['MRN',           patient.mrn],
    ['Full Name',     patient.first+' '+patient.last],
    ['Email',         patient.email],
    ['Phone',         patient.phone],
    ['Date of Birth', patient.dob],
    ['Gender',        patient.gender],
    ['Blood Group',   patient.blood],
    ['City',          patient.city],
    ['Total Appts',   patient.appointments],
    ['Status',        patient.status],
  ];
  return (
    <div style={{ padding:'18px 20px' }}>
      <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:16 }}>
        {fields.map(([l,v])=>(
          <div key={l} style={{ padding:'10px 12px',background:'#F8FAFC',borderRadius:9 }}>
            <p style={{ margin:0,fontSize:10,fontWeight:700,color:C.textMuted,textTransform:'uppercase' }}>{l}</p>
            <p style={{ margin:'3px 0 0',fontSize:13,fontWeight:700,color:C.text }}>{v||'—'}</p>
          </div>
        ))}
      </div>
      <div style={{ display:'flex',gap:10,justifyContent:'flex-end' }}>
        <button onClick={onClose} style={{ padding:'9px 20px',borderRadius:9,border:'1.5px solid '+C.border,background:'#fff',fontFamily:'inherit',fontWeight:700,fontSize:13,cursor:'pointer' }}>Close</button>
        <button style={{ padding:'9px 20px',borderRadius:9,border:'none',background:'#0891B2',color:'#fff',fontFamily:'inherit',fontWeight:700,fontSize:13,cursor:'pointer' }}>🔒 Reset Password</button>
      </div>
    </div>
  );
}

export default function AdmPatients() {
  const { isMobile, isTablet } = useResponsive();
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';

  const filtered = PATIENTS.filter(p => {
    const q = search.toLowerCase();
    return !q || (p.first+' '+p.last).toLowerCase().includes(q) || p.mrn.toLowerCase().includes(q) || p.phone.includes(q) || p.email.toLowerCase().includes(q);
  });

  return (
    <div style={{ padding:pad, width:'100%', boxSizing:'border-box' }}>
      <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:20,flexWrap:'wrap',gap:10 }}>
        <div>
          <h1 style={{ margin:0,fontSize:isMobile?18:22,fontWeight:900,color:C.text }}>Patient Management</h1>
          <p style={{ margin:'3px 0 0',fontSize:12,color:C.textMuted }}>Total: {PATIENTS.length} patients</p>
        </div>
        <div style={{ display:'flex',gap:8 }}>
          <button style={{ padding:'9px 14px',borderRadius:9,border:'1.5px solid '+C.border,background:'#fff',fontFamily:'inherit',fontWeight:700,fontSize:12,cursor:'pointer',color:C.text }}>⬇️ Export CSV</button>
        </div>
      </div>

      <div style={{ background:'#fff',borderRadius:11,border:'1.5px solid '+C.border,padding:'10px 14px',display:'flex',alignItems:'center',gap:10,marginBottom:16 }}>
        <span>🔍</span>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by name, email, phone, or MRN..." style={{ flex:1,border:'none',outline:'none',fontSize:13,fontFamily:'inherit',background:'transparent' }} />
      </div>

      <div style={{ background:'#fff',borderRadius:14,border:'1.5px solid '+C.border,overflow:'hidden',boxShadow:'0 2px 8px rgba(0,0,0,.04)' }}>
        <div style={{ display:'grid',gridTemplateColumns:isMobile?'1fr 80px':'120px 1fr 1fr 80px 70px 90px',gap:12,padding:'10px 16px',background:'#F8FAFC',borderBottom:'1px solid '+C.border }}>
          {(isMobile?['Name','Status']:['MRN','Name','Contact','Gender','Blood','Actions']).map(h=>(
            <p key={h} style={{ margin:0,fontSize:9,fontWeight:800,color:C.textMuted,textTransform:'uppercase',letterSpacing:.7 }}>{h}</p>
          ))}
        </div>

        {filtered.length===0 && <div style={{ padding:'40px',textAlign:'center',color:C.textMuted }}>No patients found</div>}

        {filtered.map((p, i) => (
          <div key={p.id} style={{
            display:'grid',gridTemplateColumns:isMobile?'1fr 80px':'120px 1fr 1fr 80px 70px 90px',
            alignItems:'center',gap:12,padding:'12px 16px',cursor:'pointer',transition:'background .15s',
            borderBottom:i<filtered.length-1?'1px solid '+C.borderLight:'none',
          }}
          onMouseEnter={e=>e.currentTarget.style.background='#F8FAFC'}
          onMouseLeave={e=>e.currentTarget.style.background='transparent'}
          >
            {!isMobile && <p style={{ margin:0,fontSize:11,fontWeight:700,color:C.textMuted,fontFamily:'monospace' }}>{p.mrn}</p>}
            <div style={{ display:'flex',alignItems:'center',gap:9 }}>
              <div style={{ width:32,height:32,borderRadius:9,background:'linear-gradient(135deg,#6366F1,#06B6D4)',display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontWeight:800,fontSize:12,flexShrink:0 }}>
                {p.first[0]}{p.last[0]}
              </div>
              <div>
                <p style={{ margin:0,fontSize:13,fontWeight:800,color:C.primary }}>{p.first+' '+p.last}</p>
                <p style={{ margin:'1px 0 0',fontSize:10,color:C.textMuted }}>{p.dob}</p>
              </div>
            </div>
            {!isMobile && (
              <div>
                <p style={{ margin:0,fontSize:11,color:C.text }}>{p.email}</p>
                <p style={{ margin:'1px 0 0',fontSize:11,color:C.textMuted }}>{p.phone}</p>
              </div>
            )}
            {!isMobile && <p style={{ margin:0,fontSize:12,color:C.text,fontWeight:600 }}>{p.gender}</p>}
            {!isMobile && <p style={{ margin:0,fontSize:12,color:C.text,fontWeight:600 }}>{p.blood}</p>}
            <div style={{ display:'flex',gap:5 }}>
              <button onClick={()=>setModal(p)} style={{ width:28,height:28,borderRadius:7,border:'1.5px solid '+C.border,background:'#fff',cursor:'pointer',fontSize:13,display:'flex',alignItems:'center',justifyContent:'center' }} title="View">👁️</button>
              <button style={{ width:28,height:28,borderRadius:7,border:'1.5px solid '+C.border,background:'#fff',cursor:'pointer',fontSize:13,display:'flex',alignItems:'center',justifyContent:'center' }} title="Edit">✏️</button>
              {!isMobile && <button style={{ width:28,height:28,borderRadius:7,border:'1.5px solid #CFFAFE',background:'#F0FDFF',cursor:'pointer',fontSize:13,display:'flex',alignItems:'center',justifyContent:'center' }} title="Reset Password">🔒</button>}
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <Modal title="Patient Details" onClose={()=>setModal(null)}>
          <PatientDetail patient={modal} onClose={()=>setModal(null)} />
        </Modal>
      )}
    </div>
  );
}
