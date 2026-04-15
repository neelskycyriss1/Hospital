import React, { useState } from 'react';
import { C } from '../../utils/constants';
import { useResponsive } from '../../utils/responsive';
import { useToast } from '../../context/ToastContext';

const INITIAL_DOCTORS = [
  { id:1,  first:'Rajesh',    last:'Sharma',   email:'dr.sharma@hospital.com',  phone:'9876543001', dept:'General Medicine', spec:'Internal Medicine',           lic:'MCI-2010-001', qual:'MBBS, MD',             exp:16, fee:600,  chief:false, status:'Available' },
  { id:2,  first:'Priya',     last:'Patel',    email:'dr.patel@hospital.com',   phone:'9876543002', dept:'General Medicine', spec:'Family Medicine',             lic:'MCI-2015-002', qual:'MBBS, MD',             exp:11, fee:500,  chief:false, status:'Available' },
  { id:3,  first:'Venkat',    last:'Reddy',    email:'dr.reddy@hospital.com',   phone:'9876543003', dept:'Cardiology',       spec:'Interventional Cardiology',   lic:'MCI-2005-003', qual:'MBBS, MD, DM',         exp:21, fee:1000, chief:true,  status:'Available' },
  { id:4,  first:'Amit',      last:'Kumar',    email:'dr.kumar@hospital.com',   phone:'9876543004', dept:'Cardiology',       spec:'Cardiac Electrophysiology',   lic:'MCI-2013-004', qual:'MBBS, MD, DM',         exp:13, fee:900,  chief:false, status:'Available' },
  { id:5,  first:'Harpreet',  last:'Singh',    email:'dr.singh@hospital.com',   phone:'9876543005', dept:'Orthopedics',      spec:'Joint Replacement',           lic:'MCI-2007-005', qual:'MBBS, MS Ortho',       exp:19, fee:800,  chief:true,  status:'On Leave'  },
  { id:6,  first:'Neha',      last:'Mehta',    email:'dr.mehta@hospital.com',   phone:'9876543006', dept:'Orthopedics',      spec:'Sports Medicine',             lic:'MCI-2017-006', qual:'MBBS, MS',             exp:9,  fee:700,  chief:false, status:'Available' },
  { id:7,  first:'Anita',     last:'Gupta',    email:'dr.gupta@hospital.com',   phone:'9876543007', dept:'Pediatrics',       spec:'Neonatology',                 lic:'MCI-2012-007', qual:'MBBS, MD Pediatrics',  exp:14, fee:600,  chief:true,  status:'Available' },
  { id:8,  first:'Ramesh',    last:'Iyer',     email:'dr.iyer@hospital.com',    phone:'9876543008', dept:'Dental',           spec:'Oral Surgery',                lic:'MCI-2014-008', qual:'BDS, MDS',             exp:12, fee:500,  chief:true,  status:'Available' },
  { id:9,  first:'Maya',      last:'Menon',    email:'dr.menon@hospital.com',   phone:'9876543009', dept:'Dental',           spec:'Orthodontics',                lic:'MCI-2016-009', qual:'BDS, MDS',             exp:10, fee:500,  chief:false, status:'Available' },
  { id:10, first:'Krishnan',  last:'Nair',     email:'dr.nair@hospital.com',    phone:'9876543010', dept:'ENT',              spec:'Otolaryngology',              lic:'MCI-2008-010', qual:'MBBS, MS ENT',         exp:18, fee:700,  chief:true,  status:'Available' },
];

const DEPTS = ['All','General Medicine','Cardiology','Orthopedics','Pediatrics','Dental','ENT','Dermatology','Neurology'];

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position:'fixed',inset:0,background:'rgba(15,23,42,.55)',zIndex:999,display:'flex',alignItems:'center',justifyContent:'center',padding:16,backdropFilter:'blur(3px)',overflowY:'auto' }}>
      <div style={{ background:'#fff',borderRadius:18,width:'100%',maxWidth:600,boxShadow:'0 24px 80px rgba(0,0,0,.18)',overflow:'hidden',margin:'auto' }}>
        <div style={{ padding:'18px 20px',borderBottom:'1px solid '+C.border,display:'flex',alignItems:'center',justifyContent:'space-between' }}>
          <h3 style={{ margin:0,fontSize:16,fontWeight:800,color:C.text }}>{title}</h3>
          <button onClick={onClose} style={{ width:28,height:28,borderRadius:8,border:'none',background:C.borderLight,cursor:'pointer',fontSize:16 }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function DoctorForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial || { first:'',last:'',email:'',phone:'',dept:'',spec:'',lic:'',qual:'',exp:'',fee:'',chief:false,status:'Available' });
  const set = (k,v) => setForm(f=>({...f,[k]:v}));
  const Field = ({ label, k, type='text', placeholder='' }) => (
    <div>
      <label style={{ display:'block',fontSize:11,fontWeight:700,color:C.textMuted,marginBottom:4 }}>{label}</label>
      <input type={type} value={form[k]} onChange={e=>set(k,e.target.value)} placeholder={placeholder}
        style={{ width:'100%',padding:'9px 12px',borderRadius:9,border:'1.5px solid '+C.border,fontSize:13,fontFamily:'inherit',outline:'none',boxSizing:'border-box' }} />
    </div>
  );
  return (
    <div style={{ padding:'18px 20px',maxHeight:'70vh',overflowY:'auto' }}>
      <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:12 }}>
        <Field label="First Name *" k="first" />
        <Field label="Last Name *"  k="last"  />
        <Field label="Email *"      k="email" type="email" />
        <Field label="Phone *"      k="phone" />
        <div>
          <label style={{ display:'block',fontSize:11,fontWeight:700,color:C.textMuted,marginBottom:4 }}>Department *</label>
          <select value={form.dept} onChange={e=>set('dept',e.target.value)} style={{ width:'100%',padding:'9px 12px',borderRadius:9,border:'1.5px solid '+C.border,fontSize:13,fontFamily:'inherit',outline:'none',background:'#fff',boxSizing:'border-box' }}>
            <option value="">Select department</option>
            {DEPTS.slice(1).map(d=><option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <Field label="Specialization *" k="spec" />
        <Field label="License Number *"  k="lic"  />
        <Field label="Qualification"     k="qual" />
        <Field label="Years Experience"  k="exp"  type="number" />
        <Field label="Consultation Fee (₹)" k="fee" type="number" />
      </div>
      <div style={{ marginBottom:12 }}>
        <label style={{ display:'flex',alignItems:'center',gap:8,cursor:'pointer' }}>
          <input type="checkbox" checked={form.chief} onChange={e=>set('chief',e.target.checked)} />
          <span style={{ fontSize:13,fontWeight:600,color:C.text }}>Chief Doctor (Head of Department)</span>
        </label>
      </div>
      <div style={{ display:'flex',gap:10,justifyContent:'flex-end',marginTop:12 }}>
        <button onClick={onCancel} style={{ padding:'9px 20px',borderRadius:9,border:'1.5px solid '+C.border,background:'#fff',fontFamily:'inherit',fontWeight:700,fontSize:13,cursor:'pointer',color:C.text }}>Cancel</button>
        <button onClick={()=>form.first.trim()&&form.last.trim()&&onSave(form)} style={{ padding:'9px 20px',borderRadius:9,border:'none',background:C.primary,color:'#fff',fontFamily:'inherit',fontWeight:700,fontSize:13,cursor:'pointer' }}>Save</button>
      </div>
    </div>
  );
}

export default function AdmDoctors() {
  const { isMobile, isTablet } = useResponsive();
  const { showToast } = useToast();
  const [doctors, setDoctors] = useState(INITIAL_DOCTORS);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [modal, setModal] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';

  const filtered = doctors.filter(d => {
    const name = (d.first+' '+d.last).toLowerCase();
    const q = search.toLowerCase();
    const matchSearch = !q || name.includes(q) || d.email.includes(q) || d.phone.includes(q) || d.spec.toLowerCase().includes(q) || d.dept.toLowerCase().includes(q);
    const matchDept = deptFilter==='All' || d.dept===deptFilter;
    return matchSearch && matchDept;
  });

  const handleSave = (form) => {
    if (modal==='add') {
      setDoctors(prev=>[...prev,{...form,id:Date.now()}]);
      showToast('Doctor added successfully','success');
    } else {
      setDoctors(prev=>prev.map(d=>d.id===modal.id?{...d,...form}:d));
      showToast('Doctor updated','success');
    }
    setModal(null);
  };

  const handleDelete = (id) => {
    setDoctors(prev=>prev.filter(d=>d.id!==id));
    showToast('Doctor removed','success');
  };

  return (
    <div style={{ padding:pad, width:'100%', boxSizing:'border-box' }}>
      <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:20,flexWrap:'wrap',gap:10 }}>
        <div>
          <h1 style={{ margin:0,fontSize:isMobile?18:22,fontWeight:900,color:C.text }}>Doctor Management</h1>
          <p style={{ margin:'3px 0 0',fontSize:12,color:C.textMuted }}>{doctors.length} doctors registered</p>
        </div>
        <button onClick={()=>setModal('add')} style={{
          padding:'9px 18px',borderRadius:10,border:'none',background:C.primary,color:'#fff',
          fontFamily:'inherit',fontWeight:800,fontSize:13,cursor:'pointer',
          boxShadow:'0 4px 14px rgba(99,102,241,.35)',
        }}>+ Add Doctor</button>
      </div>

      {/* Search + Filter */}
      <div style={{ display:'flex',gap:10,marginBottom:14,flexWrap:'wrap' }}>
        <div style={{ flex:1,minWidth:200,background:'#fff',borderRadius:11,border:'1.5px solid '+C.border,padding:'10px 14px',display:'flex',alignItems:'center',gap:10 }}>
          <span>🔍</span>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by name, specialization, email..." style={{ flex:1,border:'none',outline:'none',fontSize:13,fontFamily:'inherit',background:'transparent' }} />
        </div>
        <div style={{ display:'flex',gap:6,flexWrap:'wrap' }}>
          {DEPTS.slice(0,isMobile?3:DEPTS.length).map(d=>(
            <button key={d} onClick={()=>setDeptFilter(d)} style={{
              padding:'8px 12px',borderRadius:9,border:'1.5px solid '+(deptFilter===d?C.primary:C.border),
              background:deptFilter===d?C.primaryLight:'#fff',color:deptFilter===d?C.primary:C.text,
              fontFamily:'inherit',fontWeight:700,fontSize:11,cursor:'pointer',whiteSpace:'nowrap',
            }}>{d}</button>
          ))}
        </div>
      </div>

      {/* Doctors Table */}
      <div style={{ background:'#fff',borderRadius:14,border:'1.5px solid '+C.border,overflow:'hidden',boxShadow:'0 2px 8px rgba(0,0,0,.04)' }}>
        <div style={{ display:'grid',gridTemplateColumns:isMobile?'1fr 90px':'2fr 1fr 1fr 80px 80px 90px',gap:12,padding:'10px 16px',background:'#F8FAFC',borderBottom:'1px solid '+C.border }}>
          {(isMobile?['Name','Status']:['Name','Contact','Department','Spec','Status','Actions']).map(h=>(
            <p key={h} style={{ margin:0,fontSize:9,fontWeight:800,color:C.textMuted,textTransform:'uppercase',letterSpacing:.7 }}>{h}</p>
          ))}
        </div>

        {filtered.length===0 && <div style={{ padding:'40px',textAlign:'center',color:C.textMuted }}>No doctors found</div>}

        {filtered.map((d, i) => (
          <div key={d.id}>
            <div
              onClick={()=>setExpanded(expanded===d.id?null:d.id)}
              style={{
                display:'grid',gridTemplateColumns:isMobile?'1fr 90px':'2fr 1fr 1fr 80px 80px 90px',
                alignItems:'center',gap:12,padding:'12px 16px',cursor:'pointer',transition:'background .15s',
                borderBottom:(expanded===d.id||i<filtered.length-1)?'1px solid '+C.borderLight:'none',
              }}
              onMouseEnter={e=>e.currentTarget.style.background='#F8FAFC'}
              onMouseLeave={e=>e.currentTarget.style.background='transparent'}
            >
              <div style={{ display:'flex',alignItems:'center',gap:10 }}>
                <div style={{ width:34,height:34,borderRadius:10,background:'linear-gradient(135deg,#6366F1,#06B6D4)',display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontWeight:800,fontSize:13,flexShrink:0 }}>
                  {d.first[0]}{d.last[0]}
                </div>
                <div>
                  <p style={{ margin:0,fontSize:13,fontWeight:800,color:C.primary }}>{'Dr. '+d.first+' '+d.last}</p>
                  <p style={{ margin:'1px 0 0',fontSize:10,color:C.textMuted }}>{d.lic}</p>
                </div>
                {d.chief && <span style={{ fontSize:10,padding:'2px 7px',borderRadius:20,background:'#FFFBEB',color:'#D97706',fontWeight:700,border:'1px solid #FDE68A' }}>⭐ Chief</span>}
              </div>
              {!isMobile && (
                <div>
                  <p style={{ margin:0,fontSize:11,color:C.text }}>{d.email}</p>
                  <p style={{ margin:'1px 0 0',fontSize:11,color:C.textMuted }}>{d.phone}</p>
                </div>
              )}
              {!isMobile && <p style={{ margin:0,fontSize:12,color:C.textMuted,fontWeight:600 }}>{d.dept}</p>}
              {!isMobile && <p style={{ margin:0,fontSize:11,color:C.textMuted }}>{d.spec}</p>}
              <span style={{
                padding:'3px 10px',borderRadius:20,fontSize:10,fontWeight:700,display:'inline-block',whiteSpace:'nowrap',
                background:d.status==='Available'?'#D1FAE5':d.status==='On Leave'?'#FEF3C7':'#FEE2E2',
                color:d.status==='Available'?'#059669':d.status==='On Leave'?'#D97706':'#DC2626',
              }}>{d.status}</span>
              {!isMobile && (
                <div style={{ display:'flex',gap:5 }} onClick={e=>e.stopPropagation()}>
                  <button onClick={()=>setModal(d)} style={{ width:28,height:28,borderRadius:7,border:'1.5px solid '+C.border,background:'#fff',cursor:'pointer',fontSize:13,display:'flex',alignItems:'center',justifyContent:'center' }}>✏️</button>
                  <button onClick={()=>handleDelete(d.id)} style={{ width:28,height:28,borderRadius:7,border:'1.5px solid #FEE2E2',background:'#FFF5F5',cursor:'pointer',fontSize:13,display:'flex',alignItems:'center',justifyContent:'center' }}>🗑️</button>
                </div>
              )}
            </div>
            {expanded===d.id && (
              <div style={{ padding:'12px 16px 14px',background:'#F8FAFC',borderBottom:'1px solid '+C.borderLight }}>
                <div style={{ display:'grid',gridTemplateColumns:isMobile?'1fr 1fr':'repeat(4,1fr)',gap:12 }}>
                  {[['Department',d.dept],['Specialization',d.spec],['Experience',d.exp+' years'],['Fee','₹'+d.fee]].map(([l,v])=>(
                    <div key={l}><p style={{ margin:0,fontSize:10,fontWeight:700,color:C.textMuted,textTransform:'uppercase' }}>{l}</p><p style={{ margin:'3px 0 0',fontSize:12,fontWeight:700,color:C.text }}>{v}</p></div>
                  ))}
                </div>
                {isMobile && (
                  <div style={{ display:'flex',gap:8,marginTop:10 }}>
                    <button onClick={()=>setModal(d)} style={{ padding:'7px 14px',borderRadius:8,border:'1.5px solid '+C.primary,background:C.primaryLight,color:C.primary,fontFamily:'inherit',fontWeight:700,fontSize:12,cursor:'pointer' }}>Edit</button>
                    <button onClick={()=>handleDelete(d.id)} style={{ padding:'7px 14px',borderRadius:8,border:'1.5px solid #FEE2E2',background:'#FFF5F5',color:'#DC2626',fontFamily:'inherit',fontWeight:700,fontSize:12,cursor:'pointer' }}>Remove</button>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {modal && (
        <Modal title={modal==='add'?'Add Doctor':'Edit Doctor'} onClose={()=>setModal(null)}>
          <DoctorForm initial={modal==='add'?null:modal} onSave={handleSave} onCancel={()=>setModal(null)} />
        </Modal>
      )}
    </div>
  );
}
