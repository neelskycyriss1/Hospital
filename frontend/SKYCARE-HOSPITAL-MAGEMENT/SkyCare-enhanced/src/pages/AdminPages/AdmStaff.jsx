import React, { useState } from 'react';
import { C } from '../../utils/constants';
import { useResponsive } from '../../utils/responsive';
import { useToast } from '../../context/ToastContext';

const ADMIN_STAFF = [
  { id:1, first:'System', last:'Admin', email:'admin@hospital.com', phone:'9701939859', empId:'ADMIN-002', role:'admin', qual:'MBA Healthcare', dept:'Administration', status:'Active' },
  { id:2, first:'Rekha',  last:'Sharma', email:'rekha@hospital.com', phone:'9876500001', empId:'ADMIN-003', role:'admin', qual:'BHA', dept:'Administration', status:'Active' },
];

const LAB_STAFF = [
  { id:10, first:'Suresh', last:'Kumar',  email:'suresh.lab@hospital.com',  phone:'9800011001', empId:'LAB-001', role:'lab', qual:'DMLT, B.Sc MLT', dept:'Laboratory', status:'Active' },
  { id:11, first:'Divya',  last:'Pillai', email:'divya.lab@hospital.com',   phone:'9800011002', empId:'LAB-002', role:'lab', qual:'B.Sc MLT',       dept:'Laboratory', status:'Active' },
  { id:12, first:'Mohan',  last:'Das',    email:'mohan.lab@hospital.com',   phone:'9800011003', empId:'LAB-003', role:'lab', qual:'DMLT',           dept:'Laboratory', status:'On Leave' },
];

const PHARMACY_STAFF = [
  { id:20, first:'Pradeep', last:'Nair',    email:'pradeep.ph@hospital.com',  phone:'9800022001', empId:'PH-001', role:'pharmacy', qual:'B.Pharm',     dept:'Pharmacy', status:'Active' },
  { id:21, first:'Kavitha', last:'Rajan',   email:'kavitha.ph@hospital.com',  phone:'9800022002', empId:'PH-002', role:'pharmacy', qual:'D.Pharm',     dept:'Pharmacy', status:'Active' },
];

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position:'fixed',inset:0,background:'rgba(15,23,42,.55)',zIndex:999,display:'flex',alignItems:'center',justifyContent:'center',padding:16,backdropFilter:'blur(3px)' }}>
      <div style={{ background:'#fff',borderRadius:18,width:'100%',maxWidth:520,boxShadow:'0 24px 80px rgba(0,0,0,.18)',overflow:'hidden' }}>
        <div style={{ padding:'18px 20px',borderBottom:'1px solid '+C.border,display:'flex',alignItems:'center',justifyContent:'space-between' }}>
          <h3 style={{ margin:0,fontSize:16,fontWeight:800,color:C.text }}>{title}</h3>
          <button onClick={onClose} style={{ width:28,height:28,borderRadius:8,border:'none',background:C.borderLight,cursor:'pointer',fontSize:16 }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function StaffForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial || { first:'',last:'',email:'',phone:'',empId:'',role:'admin',qual:'',dept:'Administration',status:'Active' });
  const set = (k,v) => setForm(f=>({...f,[k]:v}));
  return (
    <div style={{ padding:'18px 20px' }}>
      <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:12 }}>
        {[['First Name *','first'],['Last Name *','last'],['Email *','email'],['Phone *','phone'],['Employee ID *','empId'],['Qualification','qual']].map(([l,k])=>(
          <div key={k}>
            <label style={{ display:'block',fontSize:11,fontWeight:700,color:C.textMuted,marginBottom:4 }}>{l}</label>
            <input value={form[k]} onChange={e=>set(k,e.target.value)} style={{ width:'100%',padding:'9px 12px',borderRadius:9,border:'1.5px solid '+C.border,fontSize:13,fontFamily:'inherit',outline:'none',boxSizing:'border-box' }} />
          </div>
        ))}
        <div>
          <label style={{ display:'block',fontSize:11,fontWeight:700,color:C.textMuted,marginBottom:4 }}>Role *</label>
          <select value={form.role} onChange={e=>set('role',e.target.value)} style={{ width:'100%',padding:'9px 12px',borderRadius:9,border:'1.5px solid '+C.border,fontSize:13,fontFamily:'inherit',outline:'none',background:'#fff',boxSizing:'border-box' }}>
            <option value="admin">Admin Staff</option>
            <option value="lab">Lab Technician</option>
            <option value="pharmacy">Pharmacy Staff</option>
          </select>
        </div>
        <div>
          <label style={{ display:'block',fontSize:11,fontWeight:700,color:C.textMuted,marginBottom:4 }}>Status</label>
          <select value={form.status} onChange={e=>set('status',e.target.value)} style={{ width:'100%',padding:'9px 12px',borderRadius:9,border:'1.5px solid '+C.border,fontSize:13,fontFamily:'inherit',outline:'none',background:'#fff',boxSizing:'border-box' }}>
            {['Active','On Leave','Inactive'].map(s=><option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>
      <div style={{ display:'flex',gap:10,justifyContent:'flex-end',marginTop:4 }}>
        <button onClick={onCancel} style={{ padding:'9px 20px',borderRadius:9,border:'1.5px solid '+C.border,background:'#fff',fontFamily:'inherit',fontWeight:700,fontSize:13,cursor:'pointer',color:C.text }}>Cancel</button>
        <button onClick={()=>form.first.trim()&&onSave(form)} style={{ padding:'9px 20px',borderRadius:9,border:'none',background:C.primary,color:'#fff',fontFamily:'inherit',fontWeight:700,fontSize:13,cursor:'pointer' }}>Save</button>
      </div>
    </div>
  );
}

function StaffGroup({ title, icon, staff, color, bgColor, onEdit, onDelete }) {
  const { isMobile } = useResponsive();
  return (
    <div style={{ background:'#fff',borderRadius:14,border:'1.5px solid '+C.border,overflow:'hidden',marginBottom:20,boxShadow:'0 2px 8px rgba(0,0,0,.04)' }}>
      <div style={{ padding:'12px 16px',borderBottom:'1px solid '+C.border,display:'flex',alignItems:'center',justifyContent:'space-between' }}>
        <div style={{ display:'flex',alignItems:'center',gap:10 }}>
          <span style={{ width:32,height:32,borderRadius:9,background:bgColor,display:'flex',alignItems:'center',justifyContent:'center',fontSize:16 }}>{icon}</span>
          <div>
            <h3 style={{ margin:0,fontSize:14,fontWeight:800,color:C.text }}>{title}</h3>
            <p style={{ margin:0,fontSize:10,color:C.textMuted }}>{staff.length} member{staff.length!==1?'s':''}</p>
          </div>
        </div>
      </div>
      {staff.length===0 ? (
        <div style={{ padding:'24px',textAlign:'center',color:C.textMuted,fontSize:13 }}>No {title.toLowerCase()} found</div>
      ) : (
        <div>
          <div style={{ display:'grid',gridTemplateColumns:isMobile?'1fr 80px':'2fr 1fr 1fr 80px 80px',gap:12,padding:'8px 16px',background:'#F8FAFC',borderBottom:'1px solid '+C.border }}>
            {(isMobile?['Name','Actions']:['Name','Contact','Employee ID','Status','Actions']).map(h=>(
              <p key={h} style={{ margin:0,fontSize:9,fontWeight:800,color:C.textMuted,textTransform:'uppercase',letterSpacing:.7 }}>{h}</p>
            ))}
          </div>
          {staff.map((s,i)=>(
            <div key={s.id} style={{ display:'grid',gridTemplateColumns:isMobile?'1fr 80px':'2fr 1fr 1fr 80px 80px',alignItems:'center',gap:12,padding:'11px 16px',borderBottom:i<staff.length-1?'1px solid '+C.borderLight:'none' }}>
              <div style={{ display:'flex',alignItems:'center',gap:10 }}>
                <div style={{ width:32,height:32,borderRadius:9,background:bgColor,display:'flex',alignItems:'center',justifyContent:'center',fontWeight:800,fontSize:12,color,flexShrink:0 }}>
                  {s.first[0]}{s.last[0]}
                </div>
                <div>
                  <p style={{ margin:0,fontSize:13,fontWeight:700,color:C.text }}>{s.first+' '+s.last}</p>
                  <p style={{ margin:'1px 0 0',fontSize:10,color:C.textMuted }}>{s.qual}</p>
                </div>
              </div>
              {!isMobile && (
                <div>
                  <p style={{ margin:0,fontSize:11,color:C.text }}>{s.email}</p>
                  <p style={{ margin:'1px 0 0',fontSize:11,color:C.textMuted }}>{s.phone}</p>
                </div>
              )}
              {!isMobile && <p style={{ margin:0,fontSize:12,fontWeight:700,color:C.text }}>{s.empId}</p>}
              <span style={{
                padding:'3px 10px',borderRadius:20,fontSize:10,fontWeight:700,display:'inline-block',
                background:s.status==='Active'?'#D1FAE5':s.status==='On Leave'?'#FEF3C7':'#FEE2E2',
                color:s.status==='Active'?'#059669':s.status==='On Leave'?'#D97706':'#DC2626',
              }}>{s.status}</span>
              <div style={{ display:'flex',gap:5 }}>
                <button onClick={()=>onEdit(s)} style={{ width:28,height:28,borderRadius:7,border:'1.5px solid '+C.border,background:'#fff',cursor:'pointer',fontSize:13 }}>✏️</button>
                <button onClick={()=>onDelete(s.id)} style={{ width:28,height:28,borderRadius:7,border:'1.5px solid #FEE2E2',background:'#FFF5F5',cursor:'pointer',fontSize:13 }}>🗑️</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdmStaff() {
  const { isMobile, isTablet } = useResponsive();
  const { showToast } = useToast();
  const [adminStaff, setAdminStaff] = useState(ADMIN_STAFF);
  const [labStaff, setLabStaff] = useState(LAB_STAFF);
  const [pharmacyStaff, setPharmacyStaff] = useState(PHARMACY_STAFF);
  const [modal, setModal] = useState(null);
  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';

  const getList = (role) => role==='admin'?adminStaff:role==='lab'?labStaff:pharmacyStaff;
  const setList = (role, fn) => role==='admin'?setAdminStaff(fn):role==='lab'?setLabStaff(fn):setPharmacyStaff(fn);

  const handleSave = (form) => {
    if (modal==='add') {
      setList(form.role, prev=>[...prev,{...form,id:Date.now()}]);
      showToast('Staff member added','success');
    } else {
      setList(modal.role, prev=>prev.map(s=>s.id===modal.id?{...s,...form}:s));
      showToast('Staff updated','success');
    }
    setModal(null);
  };

  const handleDelete = (id, role) => {
    setList(role, prev=>prev.filter(s=>s.id!==id));
    showToast('Staff member removed','success');
  };

  const total = adminStaff.length + labStaff.length + pharmacyStaff.length;

  return (
    <div style={{ padding:pad, width:'100%', boxSizing:'border-box' }}>
      <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:20,flexWrap:'wrap',gap:10 }}>
        <div>
          <h1 style={{ margin:0,fontSize:isMobile?18:22,fontWeight:900,color:C.text }}>Staff Management</h1>
          <p style={{ margin:'3px 0 0',fontSize:12,color:C.textMuted }}>{total} total staff members</p>
        </div>
        <button onClick={()=>setModal('add')} style={{ padding:'9px 18px',borderRadius:10,border:'none',background:C.primary,color:'#fff',fontFamily:'inherit',fontWeight:800,fontSize:13,cursor:'pointer',boxShadow:'0 4px 14px rgba(99,102,241,.35)' }}>+ Add Staff</button>
      </div>

      {/* Summary Cards */}
      <div style={{ display:'grid',gridTemplateColumns:isMobile?'1fr 1fr':'repeat(3,1fr)',gap:12,marginBottom:20 }}>
        {[
          { label:'Lab Technicians', value:labStaff.length,      icon:'🧪', color:'#7C3AED', bg:'#F5F3FF' },
          { label:'Admin Staff',     value:adminStaff.length,    icon:'🛡️', color:'#6366F1', bg:'#EEF2FF' },
          { label:'Pharmacy Staff',  value:pharmacyStaff.length, icon:'💊', color:'#059669', bg:'#ECFDF5' },
        ].map(s=>(
          <div key={s.label} style={{ background:'#fff',borderRadius:13,border:'1.5px solid '+C.border,padding:'14px 16px',display:'flex',alignItems:'center',gap:12,boxShadow:'0 2px 8px rgba(0,0,0,.04)' }}>
            <span style={{ width:40,height:40,borderRadius:11,background:s.bg,display:'flex',alignItems:'center',justifyContent:'center',fontSize:18,flexShrink:0 }}>{s.icon}</span>
            <div>
              <p style={{ margin:0,fontSize:10,fontWeight:700,color:C.textMuted,textTransform:'uppercase' }}>{s.label}</p>
              <p style={{ margin:'2px 0 0',fontSize:22,fontWeight:900,color:s.color }}>{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      <StaffGroup title="Lab Technicians" icon="🧪" color="#7C3AED" bgColor="#F5F3FF" staff={labStaff}
        onEdit={s=>setModal(s)} onDelete={id=>handleDelete(id,'lab')} />
      <StaffGroup title="Admin Staff" icon="🛡️" color="#6366F1" bgColor="#EEF2FF" staff={adminStaff}
        onEdit={s=>setModal(s)} onDelete={id=>handleDelete(id,'admin')} />
      <StaffGroup title="Pharmacy Staff" icon="💊" color="#059669" bgColor="#ECFDF5" staff={pharmacyStaff}
        onEdit={s=>setModal(s)} onDelete={id=>handleDelete(id,'pharmacy')} />

      {modal && (
        <Modal title={modal==='add'?'Add Staff Member':'Edit Staff Member'} onClose={()=>setModal(null)}>
          <StaffForm initial={modal==='add'?null:modal} onSave={handleSave} onCancel={()=>setModal(null)} />
        </Modal>
      )}
    </div>
  );
}
