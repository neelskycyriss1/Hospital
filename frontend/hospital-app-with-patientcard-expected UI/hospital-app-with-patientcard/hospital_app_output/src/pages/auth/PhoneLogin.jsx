import React, { useState } from 'react';
import { C } from '../../utils/constants';
import Icon from '../../components/ui/Icon';
import Button from '../../components/ui/Button';
import { useResponsive } from '../../utils/responsive'; // ✅ ADDED

export default function PhoneLogin({ onContinue, onStaffLogin }) {
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  const { isMobile } = useResponsive(); // ✅ ADDED

  const handleContinue = () => {
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setError('');
    onContinue(digits);
  };

  return (
    <div style={{ textAlign: 'center' }}>
      {/* Icon */}
      <div style={{
        width: 56, height: 56, borderRadius: '50%', background: C.primaryLight,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        margin: '0 auto 18px', boxShadow: '0 4px 14px rgba(30,64,175,.15)',
      }}>
        <Icon name="phone" color={C.primary} size={24} />
      </div>

      <h2 style={{ margin: '0 0 6px', fontSize: 'clamp(17px,3vw,22px)', fontWeight: 900, color: C.text }}>
        Welcome to SKYCARE Hospital App
      </h2>

      <p style={{ margin: '0 0 26px', fontSize: 13, color: C.textMuted }}>
        Enter your mobile number to continue
      </p>

      {/* Phone input */}
      <label style={{
        display: 'block', textAlign: 'left', fontSize: 11, fontWeight: 700,
        color: C.textMuted, textTransform: 'uppercase', letterSpacing: .7, marginBottom: 6
      }}>
        Mobile Number
      </label>

      <div style={{ display: 'flex', gap: 10, marginBottom: 6 }}>
        <div style={{
          padding: '11px 14px',
          border: `1.5px solid ${C.border}`,
          borderRadius: 10,
          fontSize: 14,
          fontWeight: 700,
          color: C.text,
          background: '#F0F6FB',
          flexShrink: 0,
          userSelect: 'none'
        }}>
          +91
        </div>

        <input
          value={phone}
          onChange={e => {
            setPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
            setError('');
          }}
          placeholder="10-digit mobile number"
          maxLength={10}
          style={{
            flex: 1,
            padding: '11px 14px',
            border: `1.5px solid ${error ? C.danger : C.border}`,
            borderRadius: 10,
            fontSize: 15,
            fontFamily: 'inherit',
            fontWeight: 700,
            color: C.text,
            background: '#fff',
          }}
          onFocus={e => { if (!error) e.target.style.borderColor = C.primary; }}
          onBlur={e => { if (!error) e.target.style.borderColor = C.border; }}
          onKeyDown={e => e.key === 'Enter' && handleContinue()}
        />
      </div>

      {/* Error */}
      {error && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 7,
          padding: '9px 13px',
          background: '#FEF2F2',
          border: '1px solid #FCA5A5',
          borderRadius: 9,
          marginBottom: 10,
          textAlign: 'left'
        }}>
          <Icon name="alertTriangle" size={14} color={C.danger} />
          <p style={{ margin: 0, fontSize: 12, color: C.danger, fontWeight: 600 }}>
            {error}
          </p>
        </div>
      )}

      {/* Info text */}
      <p style={{
        fontSize: 11,
        color: C.textMuted,
        textAlign: 'left',
        marginBottom: isMobile ? 14 : 22 // ✅ NOW WORKS
      }}>
        We'll verify your phone and log you in if you're already registered.
      </p>

      {/* Continue Button */}
      <Button
        onClick={handleContinue}
        fullWidth
        size="lg"
        iconRight="chevronRight"
      >
        Continue
      </Button>

      {/* Divider */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '22px 0' }}>
        <div style={{ flex: 1, height: 1, background: C.border }} />
        <span style={{ fontSize: 12, color: C.textMuted, fontWeight: 600 }}>OR</span>
        <div style={{ flex: 1, height: 1, background: C.border }} />
      </div>

      {/* Staff Login */}
      <p style={{ margin: 0, fontSize: 13, color: C.textMuted }}>
        Doctor, Admin, or Lab Staff?{' '}
        <span
          onClick={onStaffLogin}
          style={{
            color: C.primary,
            fontWeight: 700,
            cursor: 'pointer',
            textDecoration: 'underline'
          }}
        >
          Login with Email
        </span>
      </p>
    </div>
  );
}