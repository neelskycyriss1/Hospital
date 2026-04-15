import React, { useState } from 'react';
import { C, DEPARTMENTS } from '../../utils/constants';
import { useResponsive } from '../../utils/responsive';
import { useToast } from '../../context/ToastContext';

const DOCTORS_BY_DEPT = {
  'Cardiology':       ['Dr. Venkat Reddy','Dr. Amit Kumar'],
  'General Medicine': ['Dr. Rajesh Sharma','Dr. Priya Patel'],
  'Dental':           ['Dr. Ramesh Iyer','Dr. Maya Menon'],
  'Orthopedics':      ['Dr. Harpreet Singh','Dr. Neha Mehta'],
  'ENT':              ['Dr. Krishnan Nair','Dr. Lakshmi Pillai'],
  'Dermatology':      ['Dr. Ananya Singh'],
  'Pediatrics':       ['Dr. Anita Gupta','Dr. Sanjay Verma'],
  'Neurology':        ['Dr. Rajan Pillai','Dr. Sunita Rao'],
};

const CHIEF_COMPLAINTS = {
  'Cardiology':       ['Chest Pain','Shortness of Breath','Palpitations','High BP'],
  'General Medicine': ['Fever','Cough','Cold','Body Ache','Headache'],
  'Dental':           ['Tooth Pain','Bleeding Gums','Tooth Sensitivity','Swollen Jaw'],
  'Orthopedics':      ['Joint Pain','Back Pain','Knee Pain','Fracture'],
  'ENT':              ['Ear Pain','Sore Throat','Nasal Blockage','Hearing Loss'],
  'Dermatology':      ['Skin Rash','Itching','Acne','Hair Loss'],
  'Pediatrics':       ['Fever','Cough','Diarrhea','Vomiting'],
};

const STEPS = ['Patient Info','Department & Complaint','Vitals','Confirm'];

export default function StaffWalkIn({ setPage }) {
  const { isMobile, isTablet } = useResponsive();
  const { showToast } = useToast();
  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';
  const [step, setStep] = useState(0);
  const [lookupPhone, setLookupPhone] = useState('');
  const [found, setFound] = useState(null);
  const [isNew, setIsNew] = useState(null);

  const [form, setForm] = useState({ firstName:'', lastName:'', email:'', phone:'', dob:'', gender:'', blood:'', address:'', emergencyName:'', emergencyPhone:'' });
  const [dept, setDept] = useState('');
  const [doctor, setDoctor] = useState('');
  const [complaint, setComplaint] = useState('');
  const [vitals, setVitals] = useState({ weight:'', height:'', sbp:'', dbp:'', pulse:'', temp:'', spo2:'' });
  const [registered, setRegistered] = useState(null);

  const setF  = (k,v) => setForm(f=>({...f,[k]:v}));
  const setV  = (k,v) => setVitals(v2=>({...v2,[k]:v}));

  const handleLookup = () => {
    if (lookupPhone === '8008143003' || lookupPhone === '9876543210') {
      setFound({ firstName:'Arjun', lastName:'Sharma', mrn:'MR2686286643', phone:lookupPhone, email:'arjun@email.com', gender:'Male', dob:'15/03/1990' });
      setIsNew(false);
    } else if (lookupPhone.length === 10) {
      setIsNew(true);
      setForm(f=>({...f, phone:lookupPhone}));
    } else {
      showToast('Enter a valid 10-digit phone number','error');
    }
  };

  const handleRegister = () => {
    const mrn = 'MR' + Math.floor(Math.random()*9000000000+1000000000);
    const token = 'T-' + String(Math.floor(Math.random()*900+100));
    setRegistered({ mrn, token, name:(found?found.firstName:form.firstName)+' '+(found?found.lastName:form.lastName), dept, doctor, complaint });
  };

  if (registered) {
    return (
      <div style={{ padding:pad, width:'100%', boxSizing:'border-box', maxWidth:560, margin:'0 auto' }}>
        <div style={{ background:'#fff', borderRadius:20, border:`1.5px solid ${C.border}`, padding:'40px 32px', textAlign:'center', boxShadow:'0 8px 32px rgba(5,150,105,.12)' }}>
          <div style={{ width:72, height:72, borderRadius:'50%', background:'linear-gradient(135deg,#10B981,#059669)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 20px', boxShadow:'0 8px 24px rgba(16,185,129,.35)', fontSize:32 }}>✅</div>
          <h2 style={{ margin:'0 0 6px', fontSize:22, fontWeight:900, color:C.text }}>Registration Successful!</h2>
          <p style={{ margin:'0 0 24px', fontSize:14, color:C.textMuted }}>Patient has been registered and added to the queue</p>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:24 }}>
            {[['Patient Name',registered.name],['MRN',registered.mrn],['Queue Token',registered.token],['Department',registered.dept],['Doctor',registered.doctor],['Chief Complaint',registered.complaint]].map(([l,v]) => (
              <div key={l} style={{ padding:'12px', background:'#F8FAFC', borderRadius:11 }}>
                <p style={{ margin:0, fontSize:10, fontWeight:700, color:C.textMuted, textTransform:'uppercase' }}>{l}</p>
                <p style={{ margin:'3px 0 0', fontSize:13, fontWeight:800, color:C.text }}>{v}</p>
              </div>
            ))}
          </div>
          <div style={{ display:'flex', gap:10, justifyContent:'center', flexWrap:'wrap' }}>
            <button onClick={() => { setRegistered(null); setStep(0); setLookupPhone(''); setFound(null); setIsNew(null); setForm({firstName:'',lastName:'',email:'',phone:'',dob:'',gender:'',blood:'',address:'',emergencyName:'',emergencyPhone:''}); setDept(''); setDoctor(''); setComplaint(''); }} style={{ padding:'10px 20px', borderRadius:10, border:`1.5px solid ${C.border}`, background:'#fff', fontFamily:'inherit', fontWeight:700, fontSize:13, cursor:'pointer' }}>
              Register Another
            </button>
            <button onClick={() => setPage('st-queue')} style={{ padding:'10px 20px', borderRadius:10, border:'none', background:'#6366F1', color:'#fff', fontFamily:'inherit', fontWeight:700, fontSize:13, cursor:'pointer', boxShadow:'0 4px 12px rgba(99,102,241,.3)' }}>
              View Queue →
            </button>
          </div>
        </div>
      </div>
    );
  }

  const SectionCard = ({ children }) => (
    <div style={{ background:'#fff', borderRadius:14, border:`1.5px solid ${C.border}`, padding:'20px', boxShadow:'0 2px 8px rgba(0,0,0,.04)', marginBottom:16 }}>{children}</div>
  );

  const Input = ({ label, val, onChange, type='text', placeholder='', required }) => (
    <div>
      <label style={{ display:'block', fontSize:11, fontWeight:700, color:C.textMuted, marginBottom:4 }}>{label}{required&&<span style={{color:'#EF4444'}}> *</span>}</label>
      <input type={type} value={val} onChange={e=>onChange(e.target.value)} placeholder={placeholder}
        style={{ width:'100%', padding:'10px 12px', borderRadius:9, border:`1.5px solid ${C.border}`, fontSize:13, fontFamily:'inherit', outline:'none', boxSizing:'border-box' }} />
    </div>
  );

  const Select = ({ label, val, onChange, options, required }) => (
    <div>
      <label style={{ display:'block', fontSize:11, fontWeight:700, color:C.textMuted, marginBottom:4 }}>{label}{required&&<span style={{color:'#EF4444'}}> *</span>}</label>
      <select value={val} onChange={e=>onChange(e.target.value)} style={{ width:'100%', padding:'10px 12px', borderRadius:9, border:`1.5px solid ${C.border}`, fontSize:13, fontFamily:'inherit', outline:'none', background:'#fff', boxSizing:'border-box' }}>
        <option value="">Select...</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );

  return (
    <div style={{ padding:pad, width:'100%', boxSizing:'border-box' }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:22, flexWrap:'wrap', gap:10 }}>
        <div>
          <h1 style={{ margin:'0 0 4px', fontSize:'clamp(18px,3vw,24px)', fontWeight:900, color:C.text }}>Walk-In Registration</h1>
          <p style={{ margin:0, fontSize:13, color:C.textMuted }}>Quick check-in for walk-in patients</p>
        </div>
      </div>

      {/* Stepper */}
      <div style={{ display:'flex', alignItems:'center', marginBottom:24, overflowX:'auto', paddingBottom:4 }}>
        {STEPS.map((s, i) => (
          <React.Fragment key={s}>
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:4, flexShrink:0 }}>
              <div style={{ width:32, height:32, borderRadius:'50%', background:i<=step?'#6366F1':'#F1F5F9', display:'flex', alignItems:'center', justifyContent:'center', color:i<=step?'#fff':C.textMuted, fontWeight:800, fontSize:13, border:i===step?'2px solid #4F46E5':'none', transition:'all .2s' }}>
                {i < step ? '✓' : i+1}
              </div>
              <p style={{ margin:0, fontSize:9, fontWeight:700, color:i<=step?'#6366F1':C.textMuted, whiteSpace:'nowrap', textTransform:'uppercase' }}>{s}</p>
            </div>
            {i < STEPS.length-1 && <div style={{ flex:1, height:2, background:i<step?'#6366F1':C.borderLight, margin:'0 8px 20px', minWidth:20, transition:'background .2s' }} />}
          </React.Fragment>
        ))}
      </div>

      {/* Step 0: Phone Lookup */}
      {step === 0 && (
        <>
          {!isNew && !found && (
            <SectionCard>
              <h3 style={{ margin:'0 0 14px', fontSize:15, fontWeight:800, color:C.text }}>📱 Check Existing Patient</h3>
              <p style={{ margin:'0 0 14px', fontSize:12, color:C.textMuted }}>Enter phone number to check if patient is already registered.</p>
              <div style={{ display:'flex', gap:10 }}>
                <input value={lookupPhone} onChange={e=>setLookupPhone(e.target.value)} placeholder="Enter 10-digit phone number" maxLength={10}
                  style={{ flex:1, padding:'12px 14px', borderRadius:10, border:`1.5px solid ${C.border}`, fontSize:14, fontFamily:'inherit', outline:'none' }} />
                <button onClick={handleLookup} style={{ padding:'12px 20px', borderRadius:10, border:'none', background:'#6366F1', color:'#fff', fontFamily:'inherit', fontWeight:700, fontSize:13, cursor:'pointer', whiteSpace:'nowrap' }}>Lookup 🔍</button>
              </div>
              <button onClick={() => { setIsNew(true); }} style={{ marginTop:12, fontSize:12, fontWeight:600, color:'#6366F1', background:'none', border:'none', cursor:'pointer', padding:0 }}>
                → Skip lookup and register as new patient
              </button>
            </SectionCard>
          )}
          {found && (
            <SectionCard>
              <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:16 }}>
                <div style={{ width:48, height:48, borderRadius:13, background:'#EEF2FF', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:900, fontSize:18, color:'#6366F1' }}>{found.firstName[0]}{found.lastName[0]}</div>
                <div>
                  <h3 style={{ margin:0, fontSize:16, fontWeight:900, color:C.text }}>Patient Found ✅</h3>
                  <p style={{ margin:'2px 0 0', fontSize:12, color:C.textMuted }}>{found.firstName} {found.lastName} · {found.mrn}</p>
                </div>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:16 }}>
                {[['Phone',found.phone],['Email',found.email],['Gender',found.gender],['DOB',found.dob]].map(([l,v])=>(
                  <div key={l} style={{ padding:'9px 12px', background:'#F8FAFC', borderRadius:9 }}>
                    <p style={{ margin:0, fontSize:10, fontWeight:700, color:C.textMuted, textTransform:'uppercase' }}>{l}</p>
                    <p style={{ margin:'3px 0 0', fontSize:13, fontWeight:700, color:C.text }}>{v}</p>
                  </div>
                ))}
              </div>
              <div style={{ display:'flex', gap:10 }}>
                <button onClick={() => { setFound(null); setLookupPhone(''); }} style={{ padding:'9px 18px', borderRadius:9, border:`1.5px solid ${C.border}`, background:'#fff', fontFamily:'inherit', fontWeight:700, fontSize:13, cursor:'pointer' }}>Different Patient</button>
                <button onClick={() => setStep(1)} style={{ padding:'9px 18px', borderRadius:9, border:'none', background:'#6366F1', color:'#fff', fontFamily:'inherit', fontWeight:700, fontSize:13, cursor:'pointer', flex:1 }}>Continue with this Patient →</button>
              </div>
            </SectionCard>
          )}
          {isNew && !found && (
            <>
              <SectionCard>
                <h3 style={{ margin:'0 0 14px', fontSize:15, fontWeight:800, color:C.text }}>New Patient Registration</h3>
                <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':'1fr 1fr', gap:12 }}>
                  <Input label="First Name" val={form.firstName} onChange={v=>setF('firstName',v)} required />
                  <Input label="Last Name"  val={form.lastName}  onChange={v=>setF('lastName',v)}  required />
                  <Input label="Email"      val={form.email}     onChange={v=>setF('email',v)}     type="email" />
                  <Input label="Phone"      val={form.phone}     onChange={v=>setF('phone',v)}     required />
                  <Input label="Date of Birth" val={form.dob}   onChange={v=>setF('dob',v)}       type="date" required />
                  <Select label="Gender" val={form.gender} onChange={v=>setF('gender',v)} options={['Male','Female','Other']} required />
                  <Select label="Blood Group" val={form.blood} onChange={v=>setF('blood',v)} options={['A+','A-','B+','B-','AB+','AB-','O+','O-']} />
                  <Input label="Address" val={form.address} onChange={v=>setF('address',v)} />
                </div>
              </SectionCard>
              <SectionCard>
                <h3 style={{ margin:'0 0 14px', fontSize:14, fontWeight:800, color:C.text }}>Emergency Contact</h3>
                <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':'1fr 1fr', gap:12 }}>
                  <Input label="Contact Name"  val={form.emergencyName}  onChange={v=>setF('emergencyName',v)}  />
                  <Input label="Contact Phone" val={form.emergencyPhone} onChange={v=>setF('emergencyPhone',v)} />
                </div>
              </SectionCard>
              <div style={{ display:'flex', justifyContent:'flex-end' }}>
                <button onClick={() => { if(form.firstName&&form.lastName&&form.phone&&form.gender&&form.dob) setStep(1); else showToast('Fill all required fields','error'); }}
                  style={{ padding:'10px 24px', borderRadius:10, border:'none', background:'#6366F1', color:'#fff', fontFamily:'inherit', fontWeight:700, fontSize:13, cursor:'pointer', boxShadow:'0 4px 12px rgba(99,102,241,.3)' }}>
                  Next: Department →
                </button>
              </div>
            </>
          )}
        </>
      )}

      {/* Step 1: Department */}
      {step === 1 && (
        <SectionCard>
          <h3 style={{ margin:'0 0 16px', fontSize:15, fontWeight:800, color:C.text }}>Select Department & Complaint</h3>
          <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':'1fr 1fr', gap:14, marginBottom:16 }}>
            <Select label="Department" val={dept} onChange={v=>{setDept(v);setDoctor('');setComplaint('');}} options={DEPARTMENTS.map(d=>d.name)} required />
            <Select label="Preferred Doctor" val={doctor} onChange={setDoctor} options={DOCTORS_BY_DEPT[dept]||[]} />
            <Select label="Chief Complaint" val={complaint} onChange={setComplaint} options={(CHIEF_COMPLAINTS[dept]||[])} required />
          </div>
          {dept && complaint && (
            <div style={{ padding:'12px 14px', background:'#EEF2FF', borderRadius:10, marginBottom:16 }}>
              <p style={{ margin:0, fontSize:12, fontWeight:700, color:'#6366F1' }}>📋 {dept} · {complaint}{doctor?` · ${doctor}`:''}</p>
            </div>
          )}
          <div style={{ display:'flex', gap:10, justifyContent:'space-between' }}>
            <button onClick={() => setStep(0)} style={{ padding:'9px 18px', borderRadius:9, border:`1.5px solid ${C.border}`, background:'#fff', fontFamily:'inherit', fontWeight:700, fontSize:13, cursor:'pointer' }}>← Back</button>
            <button onClick={() => { if(dept&&complaint) setStep(2); else showToast('Select department and complaint','error'); }}
              style={{ padding:'9px 24px', borderRadius:9, border:'none', background:'#6366F1', color:'#fff', fontFamily:'inherit', fontWeight:700, fontSize:13, cursor:'pointer' }}>
              Next: Vitals →
            </button>
          </div>
        </SectionCard>
      )}

      {/* Step 2: Vitals */}
      {step === 2 && (
        <SectionCard>
          <h3 style={{ margin:'0 0 4px', fontSize:15, fontWeight:800, color:C.text }}>Record Vitals</h3>
          <p style={{ margin:'0 0 16px', fontSize:12, color:C.textMuted }}>Optional — record basic vitals for the doctor</p>
          <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr 1fr':'repeat(4,1fr)', gap:12, marginBottom:16 }}>
            {[['Weight (kg)','weight'],['Height (cm)','height'],['BP Systolic','sbp'],['BP Diastolic','dbp'],['Pulse (bpm)','pulse'],['Temperature (°F)','temp'],['SpO2 (%)','spo2']].map(([l,k]) => (
              <Input key={k} label={l} val={vitals[k]} onChange={v=>setV(k,v)} type="number" />
            ))}
          </div>
          <div style={{ display:'flex', gap:10, justifyContent:'space-between' }}>
            <button onClick={() => setStep(1)} style={{ padding:'9px 18px', borderRadius:9, border:`1.5px solid ${C.border}`, background:'#fff', fontFamily:'inherit', fontWeight:700, fontSize:13, cursor:'pointer' }}>← Back</button>
            <button onClick={() => setStep(3)} style={{ padding:'9px 24px', borderRadius:9, border:'none', background:'#6366F1', color:'#fff', fontFamily:'inherit', fontWeight:700, fontSize:13, cursor:'pointer' }}>
              Next: Confirm →
            </button>
          </div>
        </SectionCard>
      )}

      {/* Step 3: Confirm */}
      {step === 3 && (
        <SectionCard>
          <h3 style={{ margin:'0 0 16px', fontSize:15, fontWeight:800, color:C.text }}>Confirm Registration</h3>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:16 }}>
            {[
              ['Patient', found ? `${found.firstName} ${found.lastName}` : `${form.firstName} ${form.lastName}`],
              ['Phone',   found ? found.phone : form.phone],
              ['Department',     dept],
              ['Chief Complaint',complaint],
              ['Doctor',  doctor || 'Auto-assigned'],
              ['Type',    found ? 'Returning Patient' : 'New Patient'],
            ].map(([l,v]) => (
              <div key={l} style={{ padding:'10px 12px', background:'#F8FAFC', borderRadius:10 }}>
                <p style={{ margin:0, fontSize:10, fontWeight:700, color:C.textMuted, textTransform:'uppercase' }}>{l}</p>
                <p style={{ margin:'3px 0 0', fontSize:13, fontWeight:700, color:C.text }}>{v}</p>
              </div>
            ))}
          </div>
          <div style={{ padding:'12px 14px', background:'#ECFDF5', borderRadius:10, border:'1px solid #A7F3D0', marginBottom:16 }}>
            <p style={{ margin:0, fontSize:12, fontWeight:700, color:'#059669' }}>✅ Patient will be added to {dept} queue and assigned a token number</p>
          </div>
          <div style={{ display:'flex', gap:10, justifyContent:'space-between' }}>
            <button onClick={() => setStep(2)} style={{ padding:'9px 18px', borderRadius:9, border:`1.5px solid ${C.border}`, background:'#fff', fontFamily:'inherit', fontWeight:700, fontSize:13, cursor:'pointer' }}>← Back</button>
            <button onClick={handleRegister} style={{ padding:'9px 24px', borderRadius:9, border:'none', background:'#059669', color:'#fff', fontFamily:'inherit', fontWeight:700, fontSize:13, cursor:'pointer', boxShadow:'0 4px 12px rgba(5,150,105,.3)' }}>
              ✅ Complete Registration
            </button>
          </div>
        </SectionCard>
      )}
    </div>
  );
}
