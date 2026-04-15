import React, { useState } from 'react';
import { C } from '../../utils/constants';
import { TextInput, PasswordInput, SelectInput } from '../../components/ui/FormField';
import Button from '../../components/ui/Button';

export default function StaffLogin({ onBack, onStaffLogin }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'success'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('doctor');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Register fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [department, setDepartment] = useState('Dental');
  const [specialization, setSpecialization] = useState('');
  const [phone, setPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [regRole, setRegRole] = useState('doctor');
  const [registeredName, setRegisteredName] = useState('');

  const ROLE_META = {
    doctor:   { icon: '🩺', color: '#6366F1', bg: '#EEF2FF', label: 'Doctor Portal'     },
    admin:    { icon: '🛡',  color: '#7C3AED', bg: '#F5F3FF', label: 'Admin Portal'      },
    lab:      { icon: '🔬', color: '#D97706', bg: '#FFFBEB', label: 'Lab Staff Portal'   },
    pharmacy: { icon: '💊', color: '#059669', bg: '#ECFDF5', label: 'Pharmacy Portal'    },
    staff:    { icon: '🏥', color: '#0891B2', bg: '#CFFAFE', label: 'Reception Portal'   },
    lcd:      { icon: '📺', color: '#6B7280', bg: '#F3F4F6', label: 'LCD Display'        },
  };
  const meta = ROLE_META[role];

  const handleLogin = () => {
    if (!email.includes('@'))  { setError('Please enter a valid email address.'); return; }
    if (password.length < 4)   { setError('Password must be at least 4 characters.'); return; }
    setError(''); setLoading(true);
    setTimeout(() => {
      setLoading(false);
      const nm={doctor:'Dr. Ramesh',admin:'Admin',lab:'Lab Tech',pharmacy:'Pradeep',staff:'Reception',lcd:'Display'};const lm={doctor:'Iyer',admin:'User',lab:'Suresh',pharmacy:'Nair',staff:'Staff',lcd:'Screen'}; onStaffLogin({ firstName:nm[role]||'Staff', lastName:lm[role]||'User', email, role, isStaff:true });
    }, 1000);
  };

  // Store registration data to pass on success login
  const [regData, setRegData] = useState(null);

  const handleRegister = () => {
    if (!firstName || !email.includes('@') || !regPassword) { setError('Please fill all required fields.'); return; }
    if (regPassword !== confirmPassword) { setError('Passwords do not match.'); return; }
    setError(''); setLoading(true);
    const displayName = regRole === 'doctor' ? `Dr. ${firstName} ${lastName}`.trim() : `${firstName} ${lastName}`.trim();
    const data = {
      firstName, lastName, email, phone,
      department: regRole === 'doctor' ? department : '',
      specialization: regRole === 'doctor' ? specialization : '',
      role: regRole,
    };
    setTimeout(() => {
      setLoading(false);
      setRegData(data);
      setRegisteredName(displayName);
      setMode('success');
    }, 1200);
  };

  if (mode === 'success') {
    return (
      <div style={{ textAlign: 'center', padding: '16px 0' }}>
        <div style={{
          width: 72, height: 72, borderRadius: '50%',
          background: 'linear-gradient(135deg, #10B981, #059669)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 20px',
          boxShadow: '0 12px 32px rgba(16,185,129,.35)',
        }}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
        <h2 style={{ margin: '0 0 8px', fontSize: 'clamp(17px,3vw,22px)', fontWeight: 900, color: C.text }}>Registration Successful!</h2>
        <p style={{ margin: '0 0 6px', fontSize: 14, color: C.textMuted, lineHeight: 1.6 }}>
          Welcome, <strong style={{ color: C.text }}>{registeredName}</strong>
        </p>
        <p style={{ margin: '0 0 28px', fontSize: 13, color: C.textMuted, lineHeight: 1.6 }}>
          Your account has been created successfully. Please sign in with your registered credentials to access the{' '}
          <strong>{regRole === 'doctor' ? 'Doctor' : 'Admin'} Portal</strong>.
        </p>
        <div style={{
          padding: '12px 16px', background: '#EEF2FF',
          borderRadius: 12, border: '1px solid #BFDBFE',
          marginBottom: 24, textAlign: 'left',
          display: 'flex', gap: 10, alignItems: 'flex-start',
        }}>
          <span style={{ fontSize: 16 }}>ℹ️</span>
          <p style={{ margin: 0, fontSize: 12, color: C.primary, lineHeight: 1.5 }}>
            Your account is pending admin approval. You'll receive a confirmation email once your account is activated.
          </p>
        </div>
        <Button onClick={() => {
          if (regData) {
            onStaffLogin({ ...regData, isStaff: true });
          } else {
            setMode('login'); setError('');
          }
        }} fullWidth size="lg">
          Go to My Dashboard
        </Button>
        <p style={{ marginTop: 12, fontSize: 12, color: C.textMuted }}>
          Back to{' '}
          <span onClick={onBack} style={{ color: C.primary, fontWeight: 700, cursor: 'pointer' }}>
            Patient Login
          </span>
        </p>
      </div>
    );
  }

  return (
    <div>
      <button onClick={onBack} style={{
        display: 'flex', alignItems: 'center', gap: 6,
        background: 'none', border: 'none', cursor: 'pointer',
        color: C.primary, fontWeight: 700, fontSize: 13,
        fontFamily: 'inherit', padding: '0 0 18px', marginLeft: -4,
      }}>
        ← Back to Patient Login
      </button>

      <div style={{
        display: 'flex', background: '#F1F5F9', borderRadius: 10, padding: 4, marginBottom: 20, gap: 4,
      }}>
        {[{k:'login',label:'Sign In'},{k:'register',label:'Register'}].map(m => (
          <button key={m.k} onClick={() => { setMode(m.k); setError(''); }} style={{
            flex: 1, padding: '9px', borderRadius: 8, border: 'none', cursor: 'pointer',
            fontFamily: 'inherit', fontWeight: 700, fontSize: 13, transition: 'all .2s',
            background: mode === m.k ? '#fff' : 'transparent',
            color: mode === m.k ? C.primary : C.textMuted,
            boxShadow: mode === m.k ? '0 2px 8px rgba(0,0,0,.08)' : 'none',
          }}>{m.label}</button>
        ))}
      </div>

      {mode === 'login' ? (
        <>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 13,
            padding: '12px 16px', background: meta.bg, borderRadius: 12,
            marginBottom: 20, border: `1px solid ${meta.color}22`,
          }}>
            <div style={{
              width: 44, height: 44, borderRadius: 12, background: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 22, boxShadow: `0 2px 8px ${meta.color}25`,
            }}>{meta.icon}</div>
            <div>
              <p style={{ margin: 0, fontWeight: 800, color: meta.color, fontSize: 15 }}>{meta.label}</p>
              <p style={{ margin: '2px 0 0', fontSize: 12, color: C.textMuted }}>Authorized personnel only</p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <SelectInput label="Login As" value={role} onChange={e => setRole(e.target.value)}
              options={[
                { value: 'doctor',   label: '🩺 Doctor'          },
                { value: 'admin',    label: '🛡 Administrator'   },
                { value: 'lab',      label: '🔬 Lab Staff'       },
                { value: 'pharmacy', label: '💊 Pharmacy Staff'  },
                { value: 'staff',    label: '🏥 Reception Staff' },
                { value: 'lcd',      label: '📺 LCD Display'     },
              ]}
            />
            <TextInput label="Email Address" type="email" value={email}
              onChange={e => setEmail(e.target.value)} placeholder="your@hospital.com" />
            <PasswordInput label="Password" value={password}
              onChange={e => setPassword(e.target.value)} placeholder="Enter your password" />
          </div>

          {error && <ErrorBox msg={error} />}

          <div style={{ display: 'flex', justifyContent: 'flex-end', margin: '12px 0 18px' }}>
            <span style={{ fontSize: 12, color: C.primary, fontWeight: 600, cursor: 'pointer' }}>Forgot password?</span>
          </div>

          <Button onClick={handleLogin} fullWidth size="lg" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In to Staff Portal'}
          </Button>

          <div style={{
            marginTop: 16, padding: '10px 14px', background: C.primaryLight,
            borderRadius: 10, display: 'flex', gap: 8, alignItems: 'flex-start',
          }}>
            <span>ℹ️</span>
            <p style={{ margin: 0, fontSize: 11, color: C.primary, lineHeight: 1.5 }}>
              If you don't have credentials, contact your hospital system administrator or register below.
            </p>
          </div>
        </>
      ) : (
        <>
          <h3 style={{ margin: '0 0 18px', fontSize: 15, fontWeight: 800, color: C.text }}>
            {regRole === 'doctor' ? '🩺 Doctor Registration' : '🛡 Admin Registration'}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
            <SelectInput label="Register As" value={regRole} onChange={e => setRegRole(e.target.value)}
              options={[
                { value: 'doctor', label: '🩺 Doctor'        },
                { value: 'admin',  label: '🛡 Administrator' },
              ]}
            />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
              <TextInput label="First Name *" value={firstName} onChange={e => setFirstName(e.target.value)} placeholder="Ramesh" />
              <TextInput label="Last Name" value={lastName} onChange={e => setLastName(e.target.value)} placeholder="Iyer" />
            </div>
            <TextInput label="Email Address *" type="email" value={email}
              onChange={e => setEmail(e.target.value)} placeholder="doctor@hospital.com" />
            <TextInput label="Phone Number" value={phone}
              onChange={e => setPhone(e.target.value)} placeholder="10-digit phone number" />
            {regRole === 'doctor' && (
              <>
                <SelectInput label="Department *" value={department} onChange={e => setDepartment(e.target.value)}
                  options={['Cardiology','Dental','Dermatology','ENT','General Medicine','Neurology','Orthopedics','Pediatrics']
                    .map(d => ({ value: d, label: d }))} />
                <TextInput label="Specialization *" value={specialization}
                  onChange={e => setSpecialization(e.target.value)} placeholder="e.g. Oral Surgery" />
              </>
            )}
            <PasswordInput label="Password *" value={regPassword}
              onChange={e => setRegPassword(e.target.value)} placeholder="Create a password" />
            <PasswordInput label="Confirm Password *" value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)} placeholder="Repeat your password" />
          </div>

          {error && <ErrorBox msg={error} />}
          <div style={{ marginTop: 18 }}>
            <Button onClick={handleRegister} fullWidth size="lg" disabled={loading}>
              {loading ? 'Creating account…' : `Register as ${regRole === 'doctor' ? 'Doctor' : 'Admin'}`}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

function ErrorBox({ msg }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 8,
      marginTop: 12, padding: '10px 14px',
      background: '#FEF2F2', border: '1px solid #FCA5A5', borderRadius: 10,
    }}>
      <span>⚠️</span>
      <p style={{ margin: 0, fontSize: 12, color: '#DC2626', fontWeight: 600 }}>{msg}</p>
    </div>
  );
}
