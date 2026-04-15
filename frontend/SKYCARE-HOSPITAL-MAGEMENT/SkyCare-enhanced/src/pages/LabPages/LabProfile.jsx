import React, { useState } from 'react';
import { C } from '../../utils/constants';
import { useAuth } from '../../context/AuthContext';
import { useResponsive } from '../../utils/responsive';
import { useToast } from '../../context/ToastContext';

export default function LabProfile() {
  const { user } = useAuth();
  const { isMobile, isTablet } = useResponsive();
  const { showToast } = useToast();
  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';

  const name = user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : 'Lab Technician';
  const email = user?.email || 'lab@hospital.com';
  const initials = name.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2);

  const [form, setForm] = useState({ name, email, phone: user?.phone || '9800011001', qual:'DMLT, B.Sc MLT', empId:'LAB-001', dept:'Laboratory', shift:'Morning (6 AM – 2 PM)', specialization:'Biochemistry, Haematology' });
  const [pwForm, setPwForm] = useState({ current:'',next:'',confirm:'' });
  const [editMode, setEditMode] = useState(false);
  const set = (k,v) => setForm(f=>({...f,[k]:v}));
  const setPw = (k,v) => setPwForm(f=>({...f,[k]:v}));

  const STATS = [
    { label:'Tests Today',     value:'34',  color:'#6366F1' },
    { label:'This Month',      value:'412', color:'#7C3AED' },
    { label:'Avg TAT (hrs)',   value:'3.2', color:'#059669' },
    { label:'Accuracy Rate',   value:'99.4%',color:'#06B6D4' },
  ];

  const Field = ({ label, k, disabled=!editMode }) => (
    <div>
      <label style={{ display:'block',fontSize:11,fontWeight:700,color:C.textMuted,marginBottom:4 }}>{label}</label>
      <input value={form[k]} onChange={e=>set(k,e.target.value)} disabled={disabled}
        style={{ width:'100%',padding:'9px 12px',borderRadius:9,border:'1.5px solid '+(disabled?C.borderLight:C.border),fontSize:13,fontFamily:'inherit',outline:'none',boxSizing:'border-box',background:disabled?'#F8FAFC':'#fff',color:C.text }} />
    </div>
  );

  return (
    <div style={{ padding:pad, width:'100%', boxSizing:'border-box' }}>
      <h1 style={{ margin:'0 0 20px',fontSize:isMobile?18:22,fontWeight:900,color:C.text }}>My Profile</h1>

      {/* Profile Card */}
      <div style={{ background:'#fff',borderRadius:14,border:'1.5px solid '+C.border,padding:isMobile?'16px':'20px',marginBottom:20,boxShadow:'0 2px 8px rgba(0,0,0,.04)' }}>
        <div style={{ display:'flex',alignItems:'center',gap:16,marginBottom:20,flexWrap:'wrap' }}>
          <div style={{ width:60,height:60,borderRadius:18,background:'linear-gradient(135deg,#7C3AED,#6366F1)',display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontWeight:900,fontSize:22,flexShrink:0,boxShadow:'0 4px 14px rgba(124,58,237,.35)' }}>{initials}</div>
          <div style={{ flex:1 }}>
            <h2 style={{ margin:0,fontSize:18,fontWeight:900,color:C.text }}>{form.name}</h2>
            <p style={{ margin:'2px 0 0',fontSize:12,color:C.textMuted }}>🔬 Lab Technician · {form.dept}</p>
            <p style={{ margin:'2px 0 0',fontSize:11,color:C.textMuted }}>{form.empId} · {form.shift}</p>
          </div>
          <button onClick={()=>setEditMode(!editMode)} style={{ padding:'8px 16px',borderRadius:9,border:'1.5px solid '+(editMode?'#059669':C.primary),background:editMode?'#ECFDF5':C.primaryLight,color:editMode?'#059669':C.primary,fontFamily:'inherit',fontWeight:700,fontSize:12,cursor:'pointer' }}>
            {editMode ? '✓ Editing' : '✏️ Edit Profile'}
          </button>
        </div>

        {/* Stats */}
        <div style={{ display:'grid',gridTemplateColumns:isMobile?'1fr 1fr':'repeat(4,1fr)',gap:10,marginBottom:20,padding:'14px',background:'#F8FAFC',borderRadius:11 }}>
          {STATS.map(s=>(
            <div key={s.label} style={{ textAlign:'center' }}>
              <p style={{ margin:0,fontSize:20,fontWeight:900,color:s.color }}>{s.value}</p>
              <p style={{ margin:'3px 0 0',fontSize:10,color:C.textMuted,fontWeight:600 }}>{s.label}</p>
            </div>
          ))}
        </div>

        {/* Form Fields */}
        <div style={{ display:'grid',gridTemplateColumns:isMobile?'1fr':'1fr 1fr',gap:14,marginBottom:editMode?16:0 }}>
          <Field label="Full Name" k="name" />
          <Field label="Email Address" k="email" />
          <Field label="Phone Number" k="phone" />
          <Field label="Employee ID" k="empId" disabled={true} />
          <Field label="Qualification" k="qual" />
          <Field label="Shift" k="shift" />
          <Field label="Department" k="dept" disabled={true} />
          <Field label="Specialization" k="specialization" />
        </div>

        {editMode && (
          <div style={{ display:'flex',gap:10,justifyContent:'flex-end' }}>
            <button onClick={()=>setEditMode(false)} style={{ padding:'9px 18px',borderRadius:9,border:'1.5px solid '+C.border,background:'#fff',fontFamily:'inherit',fontWeight:700,fontSize:13,cursor:'pointer' }}>Cancel</button>
            <button onClick={()=>{ setEditMode(false); showToast('Profile updated successfully','success'); }} style={{ padding:'9px 18px',borderRadius:9,border:'none',background:C.primary,color:'#fff',fontFamily:'inherit',fontWeight:700,fontSize:13,cursor:'pointer' }}>Save Changes</button>
          </div>
        )}
      </div>

      {/* Change Password */}
      <div style={{ background:'#fff',borderRadius:14,border:'1.5px solid '+C.border,padding:isMobile?'16px':'20px',boxShadow:'0 2px 8px rgba(0,0,0,.04)' }}>
        <h3 style={{ margin:'0 0 16px',fontSize:14,fontWeight:800,color:C.text }}>🔒 Change Password</h3>
        <div style={{ display:'grid',gridTemplateColumns:isMobile?'1fr':'1fr 1fr 1fr',gap:14,marginBottom:16 }}>
          {[['Current Password','current'],['New Password','next'],['Confirm New Password','confirm']].map(([l,k])=>(
            <div key={k}>
              <label style={{ display:'block',fontSize:11,fontWeight:700,color:C.textMuted,marginBottom:4 }}>{l}</label>
              <input type="password" value={pwForm[k]} onChange={e=>setPw(k,e.target.value)} placeholder="••••••••"
                style={{ width:'100%',padding:'9px 12px',borderRadius:9,border:'1.5px solid '+C.border,fontSize:13,fontFamily:'inherit',outline:'none',boxSizing:'border-box' }} />
            </div>
          ))}
        </div>
        <button onClick={()=>{ if(pwForm.next===pwForm.confirm&&pwForm.next.length>=6){ showToast('Password changed','success'); setPwForm({current:'',next:'',confirm:''}); } else { showToast('Passwords do not match or too short','error'); } }} style={{ padding:'9px 20px',borderRadius:9,border:'none',background:C.primary,color:'#fff',fontFamily:'inherit',fontWeight:700,fontSize:13,cursor:'pointer' }}>
          Update Password
        </button>
      </div>
    </div>
  );
}
