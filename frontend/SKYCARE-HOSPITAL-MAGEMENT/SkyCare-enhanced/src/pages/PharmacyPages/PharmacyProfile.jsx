import React, { useState } from 'react';
import { C } from '../../utils/constants';
import { useAuth } from '../../context/AuthContext';
import { useResponsive } from '../../utils/responsive';
import { useToast } from '../../context/ToastContext';
import { MOCK_PHARMACY_STAFF } from '../../utils/pharmacyConstants';

export default function PharmacyProfile() {
  const { user } = useAuth();
  const { isMobile, isTablet } = useResponsive();
  const { showToast } = useToast();
  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';
  const [editing, setEditing] = useState(false);
  const [pw, setPw] = useState({ old:'', next:'', confirm:'' });

  const staffName = user?.firstName ? `${user.firstName} ${user.lastName||''}`.trim() : MOCK_PHARMACY_STAFF.name;
  const initials = staffName.split(' ').filter(Boolean).map(w=>w[0]).join('').toUpperCase().slice(0,2);

  const [info, setInfo] = useState({
    name: staffName,
    role: MOCK_PHARMACY_STAFF.role,
    empId: MOCK_PHARMACY_STAFF.empId,
    email: user?.email || MOCK_PHARMACY_STAFF.email,
    phone: user?.phone || MOCK_PHARMACY_STAFF.phone,
    shift: 'Morning (8 AM – 4 PM)',
    qual: 'B.Pharm',
    exp: '5 years',
  });
  const set = (k,v) => setInfo(f=>({...f,[k]:v}));

  const STATS = [
    { label:'Orders Today',   value:'34', color:'#059669' },
    { label:'This Month',     value:'712', color:'#6366F1' },
    { label:'Items Dispensed',value:'1.2k', color:'#06B6D4' },
    { label:'Accuracy Rate',  value:'99.8%', color:'#7C3AED' },
  ];

  const Field = ({ label, k, disabled }) => (
    <div>
      <label style={{ display:'block', fontSize:11, fontWeight:700, color:C.textMuted, marginBottom:4 }}>{label}</label>
      <input value={info[k]} onChange={e=>set(k,e.target.value)} disabled={disabled||!editing}
        style={{ width:'100%', padding:'9px 12px', borderRadius:9, border:`1.5px solid ${(!disabled&&editing)?C.primary:C.border}`, fontSize:13, fontFamily:'inherit', outline:'none', boxSizing:'border-box', background:(!disabled&&editing)?'#fff':'#F8FAFC', color:C.text, transition:'all .15s' }} />
    </div>
  );

  return (
    <div style={{ padding:pad, width:'100%', boxSizing:'border-box' }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:22, flexWrap:'wrap', gap:10 }}>
        <div>
          <h1 style={{ margin:'0 0 4px', fontSize:'clamp(18px,3vw,24px)', fontWeight:900, color:C.text }}>My Profile</h1>
          <p style={{ margin:0, fontSize:13, color:C.textMuted }}>Manage your profile and preferences</p>
        </div>
        <button onClick={() => { if (editing) showToast('Profile saved successfully','success'); setEditing(e=>!e); }} style={{
          padding:'9px 18px', background:editing?'#059669':'#6366F1', color:'#fff', border:'none', borderRadius:10,
          cursor:'pointer', fontFamily:'inherit', fontWeight:700, fontSize:13,
          boxShadow:editing?'0 4px 14px rgba(5,150,105,.3)':'0 4px 14px rgba(99,102,241,.3)', transition:'all .2s',
        }}>{editing ? '✅ Save Changes' : '✏️ Edit Profile'}</button>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))', gap:20, alignItems:'start' }}>
        {/* Left */}
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          {/* Avatar card */}
          <div style={{ background:'#fff', borderRadius:18, border:`1.5px solid ${C.border}`, boxShadow:'0 4px 20px rgba(5,150,105,.07)', padding:'28px 24px', textAlign:'center' }}>
            <div style={{ width:80, height:80, borderRadius:22, background:'linear-gradient(135deg,#059669,#06B6D4)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 14px', color:'#fff', fontWeight:900, fontSize:28, boxShadow:'0 8px 24px rgba(5,150,105,.3)' }}>{initials}</div>
            <h2 style={{ margin:'0 0 4px', fontSize:18, fontWeight:900, color:C.text }}>{info.name}</h2>
            <p style={{ margin:'0 0 2px', fontSize:12, color:C.textMuted }}>💊 {info.role}</p>
            <p style={{ margin:'0 0 16px', fontSize:11, color:C.textMuted }}>{info.empId} · {info.shift}</p>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
              {STATS.map(s => (
                <div key={s.label} style={{ padding:'10px', background:'#F8FAFC', borderRadius:10 }}>
                  <p style={{ margin:0, fontSize:18, fontWeight:900, color:s.color }}>{s.value}</p>
                  <p style={{ margin:'2px 0 0', fontSize:10, color:C.textMuted, fontWeight:600 }}>{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Change Password */}
          <div style={{ background:'#fff', borderRadius:14, border:`1.5px solid ${C.border}`, boxShadow:'0 2px 8px rgba(0,0,0,.04)', overflow:'hidden' }}>
            <div style={{ padding:'12px 16px', borderBottom:`1px solid ${C.border}` }}>
              <h3 style={{ margin:0, fontSize:13, fontWeight:800, color:C.text }}>🔒 Change Password</h3>
            </div>
            <div style={{ padding:'16px', display:'flex', flexDirection:'column', gap:10 }}>
              {[['Current Password','old'],['New Password','next'],['Confirm Password','confirm']].map(([label,key]) => (
                <div key={key}>
                  <label style={{ display:'block', fontSize:11, fontWeight:700, color:C.textMuted, marginBottom:4 }}>{label}</label>
                  <input type="password" value={pw[key]} onChange={e=>setPw(p=>({...p,[key]:e.target.value}))} placeholder="••••••••"
                    style={{ width:'100%', padding:'9px 12px', borderRadius:9, border:`1.5px solid ${C.border}`, fontSize:13, fontFamily:'inherit', outline:'none', boxSizing:'border-box' }} />
                </div>
              ))}
              <button onClick={() => {
                if (pw.next===pw.confirm && pw.next.length>=6) { showToast('Password updated','success'); setPw({old:'',next:'',confirm:''}); }
                else showToast('Check password fields','error');
              }} style={{ padding:'9px', borderRadius:9, border:'none', background:'#6366F1', color:'#fff', fontFamily:'inherit', fontWeight:700, fontSize:13, cursor:'pointer', marginTop:4 }}>
                Update Password
              </button>
            </div>
          </div>
        </div>

        {/* Right - Profile details */}
        <div style={{ background:'#fff', borderRadius:14, border:`1.5px solid ${C.border}`, boxShadow:'0 2px 8px rgba(0,0,0,.04)', overflow:'hidden' }}>
          <div style={{ padding:'14px 16px', borderBottom:`1px solid ${C.border}` }}>
            <h3 style={{ margin:0, fontSize:14, fontWeight:800, color:C.text }}>Personal Information</h3>
            <p style={{ margin:'3px 0 0', fontSize:11, color:C.textMuted }}>{editing ? 'Fields are now editable' : 'Click Edit Profile to make changes'}</p>
          </div>
          <div style={{ padding:16, display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
            <Field label="Full Name"        k="name"  />
            <Field label="Role"             k="role"  disabled />
            <Field label="Email Address"    k="email" />
            <Field label="Phone Number"     k="phone" />
            <Field label="Employee ID"      k="empId" disabled />
            <Field label="Shift"            k="shift" />
            <Field label="Qualification"    k="qual"  />
            <Field label="Experience"       k="exp"   />
          </div>
          {editing && (
            <div style={{ padding:'0 16px 16px', display:'flex', gap:10, justifyContent:'flex-end' }}>
              <button onClick={() => setEditing(false)} style={{ padding:'9px 18px', borderRadius:9, border:`1.5px solid ${C.border}`, background:'#fff', fontFamily:'inherit', fontWeight:700, fontSize:13, cursor:'pointer' }}>Cancel</button>
              <button onClick={() => { showToast('Profile saved','success'); setEditing(false); }} style={{ padding:'9px 18px', borderRadius:9, border:'none', background:'#059669', color:'#fff', fontFamily:'inherit', fontWeight:700, fontSize:13, cursor:'pointer' }}>Save Changes</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
