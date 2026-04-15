import React, { useState } from 'react';
import { C, REGISTERED_PHONES } from '../../utils/constants';
import PhoneLogin  from './PhoneLogin';
import OtpVerify   from './OtpVerify';
import Register    from './Register';
import StaffLogin  from './StaffLogin';
import { useAuth } from '../../context/AuthContext';

export default function AuthPage() {
  const { login } = useAuth();
  const [step,  setStep]  = useState('phone');
  const [phone, setPhone] = useState('');

  const handlePhoneContinue = ph => { setPhone(ph); setStep('otp'); };

  const handleOtpVerified = () => {
    if (REGISTERED_PHONES.includes(phone)) {
      login({ firstName: '', lastName: '', phone, email: '', mrn: 'MRQ640313194', role: 'patient' });
    } else {
      setStep('register');
    }
  };

  const handleRegistered = formData => {
    login({ ...formData, mrn: `MRQ${Math.floor(Math.random() * 900_000_000 + 100_000_000)}`, role: 'patient' });
  };

  const handleStaffLogin = staffData => {
    login({ ...staffData, mrn: 'STAFF', role: staffData.role });
  };

  const STEPS = {
    phone:    <PhoneLogin onContinue={handlePhoneContinue} onStaffLogin={() => setStep('staff')} />,
    otp:      <OtpVerify  phone={phone} onVerified={handleOtpVerified} onBack={() => setStep('phone')} />,
    register: <Register   phone={phone} onRegistered={handleRegistered} onBackToLogin={() => setStep('phone')} />,
    staff:    <StaffLogin onBack={() => setStep('phone')} onStaffLogin={handleStaffLogin} />,
  };

  const DOT_STEPS = ['phone', 'otp', 'register'];
  const currentDotIdx = DOT_STEPS.indexOf(step);

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(145deg, #EEF2FF 0%, #CFFAFE 50%, #E0E7FF 100%)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      fontFamily: "'Plus Jakarta Sans', 'Nunito', sans-serif",
      padding: '20px 16px',
      position: 'relative', overflow: 'hidden',
    }}>
      {/* Background blobs */}
      <div style={{ position:'absolute',top:-100,left:-100,width:400,height:400,borderRadius:'50%',background:'rgba(99,102,241,.08)',pointerEvents:'none' }} />
      <div style={{ position:'absolute',bottom:-120,right:-120,width:480,height:480,borderRadius:'50%',background:'rgba(6,182,212,.07)',pointerEvents:'none' }} />
      <div style={{ position:'absolute',top:'40%',right:'10%',width:200,height:200,borderRadius:'50%',background:'rgba(99,102,241,.05)',pointerEvents:'none' }} />

     

      {/* Logo */}
      <div style={{ textAlign:'center', marginBottom:28, animation:'fadeUp .5s ease' }}>
        <div style={{
          width:68, height:68, borderRadius:22,
          background:'linear-gradient(135deg, #6366F1, #06B6D4)',
          display:'flex', alignItems:'center', justifyContent:'center',
          margin:'0 auto 18px',
          boxShadow:'0 12px 36px rgba(99,102,241,.38)',
        }}>
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4.8 2.3A.3.3 0 105 2H4a2 2 0 00-2 2v5a6 6 0 006 6v0a6 6 0 006-6V4a2 2 0 00-2-2h-1a.2.2 0 10.3.3"/>
            <path d="M8 15a6 6 0 006 6 6 6 0 006-6v-3"/>
            <circle cx="20" cy="10" r="2"/>
          </svg>
        </div>
        <h1 style={{ margin:0, fontSize:'clamp(18px,3vw,24px)', fontWeight:900, color:'#6366F1', letterSpacing:-.5, lineHeight:1.1 }}>
          SKY CARE
        </h1>
        <p style={{ margin:'4px 0 0', fontSize:11, color:C.textMuted, fontWeight:700, letterSpacing:2, textTransform:'uppercase' }}>
          Hospital Management System
        </p>
      </div>

      {/* Card */}
      <div style={{
        background:'#fff', borderRadius:24,
        border:'1px solid rgba(99,102,241,.12)',
        boxShadow:'0 20px 60px rgba(99,102,241,.12), 0 4px 16px rgba(0,0,0,.06)',
        padding: '24px 20px',
        width:'100%',
        maxWidth: step==='register' ? 520 : step==='staff' ? 500 : 440, width: '100%',
        animation:'fadeUp .4s ease',
      }}>
        {STEPS[step] || STEPS.phone}
      </div>

      {/* Step dots (patient flow only) */}
      {step !== 'staff' && (
        <div style={{ display:'flex', gap:8, marginTop:22 }}>
          {DOT_STEPS.map((s, i) => (
            <div key={s} style={{
              width:step===s?24:8, height:8, borderRadius:4,
              background:i<=currentDotIdx?'#6366F1':C.border,
              transition:'all .3s',
            }} />
          ))}
        </div>
      )}
    </div>
  );
}
