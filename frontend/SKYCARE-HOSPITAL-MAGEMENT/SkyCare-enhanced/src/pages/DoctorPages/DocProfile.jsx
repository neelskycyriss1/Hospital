import React, { useState } from 'react';
import { C } from '../../utils/constants';
import { useResponsive } from '../../utils/responsive';
import { MOCK_DOCTOR } from '../../utils/doctorConstants';
import { useAuth } from '../../context/AuthContext';

export default function DocProfile() {
  const { isMobile, isTablet } = useResponsive();
  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);

  // Merge real user registration data with mock fallbacks
  const [doc, setDoc] = useState({
    name: user?.firstName
      ? `Dr. ${user.firstName} ${user.lastName || ''}`.trim()
      : MOCK_DOCTOR.name,
    specialization: user?.specialization || MOCK_DOCTOR.specialization,
    department:     user?.department     || MOCK_DOCTOR.department,
    email:          user?.email          || MOCK_DOCTOR.email,
    phone:          user?.phone          || MOCK_DOCTOR.phone,
    qualification:  MOCK_DOCTOR.qualification,
    experience:     MOCK_DOCTOR.experience,
    consultationFee:MOCK_DOCTOR.consultationFee,
    rating:         MOCK_DOCTOR.rating,
    totalPatients:  MOCK_DOCTOR.totalPatients,
    todayAppointments: MOCK_DOCTOR.todayAppointments,
  });

  const initials = doc.name.split(' ').filter(Boolean).map(w=>w[0]).join('').toUpperCase().slice(0,2);

  return (
    <div style={{ padding:pad, width:'100%', boxSizing:'border-box' }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:22 }}>
        <div>
          <h1 style={{ margin:'0 0 4px', fontSize:'clamp(18px,3vw,24px)', fontWeight:900, color:C.text }}>My Profile</h1>
          <p style={{ margin:0, fontSize:13, color:C.textMuted }}>Manage your professional profile and settings</p>
        </div>
        <button onClick={() => setEditing(e => !e)} style={{
          padding:'9px 18px',
          background: editing ? '#10B981' : '#6366F1',
          color:'#fff', border:'none', borderRadius:10,
          cursor:'pointer', fontFamily:'inherit', fontWeight:700, fontSize:13,
          boxShadow: editing ? '0 4px 14px rgba(16,185,129,.3)' : '0 4px 14px rgba(99,102,241,.3)',
          transition: 'all .2s',
        }}>
          {editing ? '✅ Save Changes' : '✏ Edit Profile'}
        </button>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(280px, 1fr))', gap:20, alignItems:'start' }}>
        {/* Left column */}
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          {/* Avatar card */}
          <div style={{
            background:'#fff', borderRadius:18, border:`1.5px solid ${C.border}`,
            boxShadow:'0 4px 20px rgba(99,102,241,.07)', padding:'28px 24px', textAlign:'center',
          }}>
            <div style={{
              width:80, height:80, borderRadius:22,
              background:'linear-gradient(135deg, #6366F1, #06B6D4)',
              display:'flex', alignItems:'center', justifyContent:'center',
              margin:'0 auto 14px', fontSize:'clamp(18px,3vw,26px)', fontWeight:900, color:'#fff',
              boxShadow:'0 8px 24px rgba(99,102,241,.35)',
            }}>{initials}</div>
            <h2 style={{ margin:'0 0 4px', fontSize:17, fontWeight:900, color:C.text }}>{doc.name}</h2>
            <p style={{ margin:'0 0 4px', fontSize:13, color:'#6366F1', fontWeight:600 }}>{doc.specialization}</p>
            <p style={{ margin:'0 0 12px', fontSize:12, color:C.textMuted }}>Dept: {doc.department}</p>
            <div style={{
              display:'inline-flex', alignItems:'center', gap:5,
              background:'#FFFBEB', color:'#D97706', padding:'5px 14px', borderRadius:20, fontSize:13, fontWeight:800,
            }}>
              ⭐ {doc.rating} Rating
            </div>
          </div>

          {/* Stats */}
          <div style={{
            background:'#fff', borderRadius:18, border:`1.5px solid ${C.border}`,
            boxShadow:'0 4px 20px rgba(99,102,241,.07)', padding:'20px',
          }}>
            <h3 style={{ margin:'0 0 14px', fontSize:14, fontWeight:800, color:C.text }}>Statistics</h3>
            {[
              { label:'Total Patients',       value: doc.totalPatients.toLocaleString(), color:'#6366F1' },
              { label:"Today's Appointments", value: doc.todayAppointments,              color:'#06B6D4' },
              { label:'Experience',           value: `${doc.experience} yrs`,            color:'#D97706' },
              { label:'Consultation Fee',     value: `₹${doc.consultationFee}`,          color:'#10B981' },
            ].map(s => (
              <div key={s.label} style={{
                display:'flex', justifyContent:'space-between', alignItems:'center',
                padding:'10px 0', borderBottom:`1px solid ${C.borderLight}`,
              }}>
                <span style={{ fontSize:13, color:C.textMuted }}>{s.label}</span>
                <span style={{ fontSize:16, fontWeight:900, color:s.color }}>{s.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right column */}
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          <InfoCard title="Personal Information">
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(180px, 1fr))', gap:14 }}>
              <EditField label="Full Name"           value={doc.name}           editing={editing} onChange={v => setDoc(d=>({...d,name:v}))} />
              <EditField label="Specialization"      value={doc.specialization} editing={editing} onChange={v => setDoc(d=>({...d,specialization:v}))} />
              <EditField label="Department"          value={doc.department}     editing={editing} onChange={v => setDoc(d=>({...d,department:v}))} />
              <EditField label="Qualification"       value={doc.qualification}  editing={editing} onChange={v => setDoc(d=>({...d,qualification:v}))} />
              <EditField label="Email Address"       value={doc.email}          editing={editing} onChange={v => setDoc(d=>({...d,email:v}))} />
              <EditField label="Phone Number"        value={doc.phone}          editing={editing} onChange={v => setDoc(d=>({...d,phone:v}))} />
              <EditField label="Experience (years)"  value={`${doc.experience}`} editing={editing} onChange={v => setDoc(d=>({...d,experience:v}))} />
              <EditField label="Consultation Fee (₹)" value={`${doc.consultationFee}`} editing={editing} onChange={v => setDoc(d=>({...d,consultationFee:v}))} />
            </div>
          </InfoCard>

          <InfoCard title="Availability Schedule">
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(50px, 1fr))', gap:6 }}>
              {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((d, i) => (
                <div key={d} style={{
                  textAlign:'center', padding:'10px 6px', borderRadius:10,
                  background: i < 5 ? '#EEF2FF' : '#F3F4F6',
                  border: `1.5px solid ${i < 5 ? '#6366F1' : C.border}`,
                }}>
                  <p style={{ margin:'0 0 4px', fontSize:11, fontWeight:800, color: i < 5 ? '#6366F1' : C.textMuted }}>{d}</p>
                  <p style={{ margin:0, fontSize:10, color: i < 5 ? '#6366F1' : C.textMuted }}>
                    {i < 5 ? '9AM–8PM' : 'Off'}
                  </p>
                </div>
              ))}
            </div>
          </InfoCard>

          <InfoCard title="Security & Access">
            <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
              {[
                { title:'Password', sub:'Last changed 30 days ago', btn:'Change Password' },
              ].map(item => (
                <div key={item.title} style={{
                  display:'flex', alignItems:'center', justifyContent:'space-between',
                  padding:'12px 16px', background:'#F8FAFC', borderRadius:10, border:`1.5px solid ${C.border}`,
                }}>
                  <div>
                    <p style={{ margin:0, fontSize:13, fontWeight:700, color:C.text }}>{item.title}</p>
                    <p style={{ margin:'2px 0 0', fontSize:11, color:C.textMuted }}>{item.sub}</p>
                  </div>
                  <button style={{
                    padding:'7px 14px', background:'#fff', color:'#6366F1',
                    border:'1.5px solid #6366F1', borderRadius:8, cursor:'pointer',
                    fontFamily:'inherit', fontWeight:700, fontSize:12,
                  }}>{item.btn}</button>
                </div>
              ))}
              <div style={{
                display:'flex', alignItems:'center', justifyContent:'space-between',
                padding:'12px 16px', background:'#F8FAFC', borderRadius:10, border:`1.5px solid ${C.border}`,
              }}>
                <div>
                  <p style={{ margin:0, fontSize:13, fontWeight:700, color:C.text }}>Two-Factor Authentication</p>
                  <p style={{ margin:'2px 0 0', fontSize:11, color:C.textMuted }}>Extra security for your account</p>
                </div>
                <div style={{ width:42, height:24, borderRadius:12, background:'#D1FAE5', position:'relative', cursor:'pointer' }}>
                  <div style={{ width:18, height:18, borderRadius:'50%', background:'#10B981', position:'absolute', right:3, top:3 }} />
                </div>
              </div>
            </div>
          </InfoCard>
        </div>
      </div>
    </div>
  );
}

function InfoCard({ title, children }) {
  return (
    <div style={{ background:'#fff', borderRadius:18, border:`1.5px solid ${C.border}`, boxShadow:'0 4px 20px rgba(99,102,241,.07)', overflow:'hidden' }}>
      <div style={{ padding:'14px 20px', borderBottom:`1px solid ${C.border}` }}>
        <h3 style={{ margin:0, fontSize:15, fontWeight:800, color:C.text }}>{title}</h3>
      </div>
      <div style={{ padding:'20px' }}>{children}</div>
    </div>
  );
}

function EditField({ label, value, editing, onChange }) {
  return (
    <div>
      <label style={{ display:'block', fontSize:11, fontWeight:700, color:'#64748B', textTransform:'uppercase', letterSpacing:.7, marginBottom:6 }}>
        {label}
      </label>
      {editing ? (
        <input value={value} onChange={e => onChange(e.target.value)} style={{
          width:'100%', padding:'10px 12px', border:'1.5px solid #A5B4FC', borderRadius:9,
          fontSize:13, fontFamily:'inherit', background:'#fff', boxSizing:'border-box',
          outline:'none', boxShadow:'0 0 0 3px rgba(99,102,241,.1)',
        }} />
      ) : (
        <p style={{ margin:0, fontSize:13, fontWeight:600, color:'#0F172A', padding:'10px 0' }}>{value}</p>
      )}
    </div>
  );
}
