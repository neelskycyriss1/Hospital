import React, { useState } from 'react';
import { C } from '../../utils/constants';
import Button from '../../components/ui/Button';
import { TextInput, SelectInput } from '../../components/ui/FormField';

export default function Register({ phone, onRegistered, onBackToLogin }) {
  const [firstName, setFirstName] = useState('');
  const [lastName,  setLastName]  = useState('');
  const [email,     setEmail]     = useState('');
  const [dob,       setDob]       = useState('');
  const [gender,    setGender]    = useState('');
  const [address,   setAddress]   = useState('');
  const [errors,    setErrors]    = useState({});

  const validate = () => {
    const e = {};
    if (!firstName.trim()) e.firstName = 'First name is required';
    if (!lastName.trim())  e.lastName  = 'Last name is required';
    if (!email.includes('@')) e.email = 'Please enter a valid email';
    if (!dob)    e.dob    = 'Date of birth is required';
    if (!gender) e.gender = 'Please select your gender';
    return e;
  };

  const handleRegister = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    onRegistered({ firstName, lastName, email, dob, gender, address, phone });
  };

  return (
    <div>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <div style={{
          width: 48, height: 48, borderRadius: 14,
          background: C.primaryLight,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 14px',
        }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={C.primary} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
          </svg>
        </div>
        <h2 style={{ margin: '0 0 4px', fontSize: 20, fontWeight: 800, color: C.text }}>Create your account</h2>
        <p style={{ margin: 0, fontSize: 13, color: C.textMuted }}>Fill in your details to complete registration</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

        {/* First + Last name – responsive grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: 12,
        }}>
          <TextInput
            label="First Name"
            value={firstName}
            onChange={e => setFirstName(e.target.value)}
            placeholder="e.g. Suma"
            error={errors.firstName}
          />
          <TextInput
            label="Last Name"
            value={lastName}
            onChange={e => setLastName(e.target.value)}
            placeholder="e.g. Priyanka"
            error={errors.lastName}
          />
        </div>

        <TextInput
          label="Email"
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="you@example.com"
          error={errors.email}
        />

        <TextInput
          label="Phone Number"
          value={`+91 ${phone}`}
          readOnly
          hint="Phone number verified – You'll use OTP to login"
        />

        {/* Date of birth + Gender – responsive grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: 12,
        }}>
          <TextInput
            label="Date of Birth"
            type="date"
            value={dob}
            onChange={e => setDob(e.target.value)}
            error={errors.dob}
          />
          <SelectInput
            label="Gender"
            value={gender}
            onChange={e => setGender(e.target.value)}
            error={errors.gender}
            options={[
              { value: '',       label: 'Select gender' },
              { value: 'male',   label: 'Male' },
              { value: 'female', label: 'Female' },
              { value: 'other',  label: 'Other / Prefer not to say' },
            ]}
          />
        </div>

        <TextInput
          label="Address (Optional)"
          value={address}
          onChange={e => setAddress(e.target.value)}
          placeholder="Your home address"
        />
      </div>

      <Button onClick={handleRegister} fullWidth size="lg" style={{ marginTop: 22 }}>
        Create Account
      </Button>

      <p style={{ textAlign: 'center', marginTop: 14, fontSize: 13, color: C.textMuted }}>
        Already have an account?{' '}
        <span
          onClick={onBackToLogin}
          style={{ color: C.primary, fontWeight: 700, cursor: 'pointer' }}
        >
          Login with OTP
        </span>
      </p>
    </div>
  );
}
