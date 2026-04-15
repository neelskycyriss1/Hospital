import React, { useState, useEffect, useRef } from 'react';
import { C, DEMO_OTP } from '../../utils/constants';
import Icon   from '../../components/ui/Icon';
import Button from '../../components/ui/Button';

export default function OtpVerify({ phone, onVerified, onBack }) {
  const [otp,     setOtp]     = useState(['', '', '', '', '', '']);
  const [timer,   setTimer]   = useState(270);
  const [error,   setError]   = useState('');
  const [shaking, setShaking] = useState(false);
  const refs = useRef([]);

  // Auto-focus first box
  useEffect(() => { refs.current[0]?.focus(); }, []);

  // Countdown
  useEffect(() => {
    const t = setInterval(() => setTimer(p => (p > 0 ? p - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, []);

  const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  const handleChange = (i, val) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp];
    next[i] = val;
    setOtp(next);
    setError('');
    if (val && i < 5) refs.current[i + 1]?.focus();
  };

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) refs.current[i - 1]?.focus();
  };

  const handlePaste = e => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      setOtp(pasted.split(''));
      refs.current[5]?.focus();
    }
  };

  const triggerShake = () => {
    setShaking(true);
    setTimeout(() => setShaking(false), 600);
  };

  const handleVerify = () => {
    const entered = otp.join('');
    if (entered.length < 6) {
      setError('Please enter the complete 6-digit OTP.');
      triggerShake();
      return;
    }
    if (entered !== DEMO_OTP) {
      setError('Incorrect OTP. Please enter the correct OTP.');
      setOtp(['', '', '', '', '', '']);
      setTimeout(() => refs.current[0]?.focus(), 50);
      triggerShake();
      return;
    }
    onVerified();
  };

  const handleResend = () => {
    setTimer(270);
    setOtp(['', '', '', '', '', '']);
    setError('');
    setTimeout(() => refs.current[0]?.focus(), 50);
  };

  return (
    <div style={{ textAlign: 'center' }}>
      {/* Icon */}
      <div style={{
        width: 56, height: 56, borderRadius: '50%', background: C.primaryLight,
        display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 18px',
      }}>
        <Icon name="shield" color={C.primary} size={24} />
      </div>

      <h2 style={{ margin: '0 0 6px', fontSize: 'clamp(17px,3vw,22px)', fontWeight: 900, color: C.text }}>Enter OTP</h2>
      <p style={{ margin: '0 0 24px', fontSize: 13, color: C.textMuted }}>
        Enter the 6-digit code sent to <strong>+91 *****{phone.slice(-4)}</strong>
      </p>

      {/* OTP Boxes */}
      <div
        onPaste={handlePaste}
        style={{ display: 'flex', gap: 9, justifyContent: 'center', marginBottom: 14, animation: shaking ? 'shake .5s ease' : 'none' }}
      >
        {otp.map((v, i) => (
          <input
            key={i}
            ref={el => (refs.current[i] = el)}
            value={v}
            onChange={e => handleChange(i, e.target.value)}
            onKeyDown={e => handleKeyDown(i, e)}
            maxLength={1}
            style={{
              width: 50, height: 56, textAlign: 'center', fontSize: 'clamp(17px,3vw,22px)', fontWeight: 900,
              border: `2px solid ${error ? C.danger : v ? C.primary : C.border}`,
              borderRadius: 12,
              background: error ? '#FEF2F2' : v ? C.primaryLight : '#F8FBFE',
              color: error ? C.danger : C.text,
              fontFamily: 'inherit', transition: 'border-color .15s, background .15s',
            }}
          />
        ))}
      </div>

      {/* Error banner */}
      {error ? (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '12px 16px', background: '#FEF2F2',
          border: '1px solid #FCA5A5', borderRadius: 11,
          marginBottom: 16, textAlign: 'left',
        }}>
          <div style={{
            width: 30, height: 30, borderRadius: '50%', background: '#FEE2E2',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <Icon name="alertTriangle" size={14} color={C.danger} />
          </div>
          <p style={{ margin: 0, fontSize: 13, color: C.danger, fontWeight: 700 }}>{error}</p>
        </div>
      ) : (
        <p style={{ fontSize: 13, color: C.textMuted, marginBottom: 14 }}>
          OTP expires in{' '}
          <span style={{ color: timer < 60 ? C.danger : C.primary, fontWeight: 800 }}>{fmt(timer)}</span>
        </p>
      )}

      {/* Demo hint */}
      <div style={{
        background: '#FFFBEB', border: '1px solid #FCD34D', borderRadius: 10,
        padding: '10px 14px', marginBottom: 18, display: 'flex', alignItems: 'center', gap: 8,
      }}>
        <span style={{ fontSize: 16 }}>💡</span>
        <p style={{ margin: 0, fontSize: 12, color: '#92400E' }}>
          <strong>Demo Mode:</strong> Use OTP <strong style={{ color: C.primary }}>{DEMO_OTP}</strong>
        </p>
      </div>

      <Button onClick={handleVerify} fullWidth size="lg" iconLeft="check">Verify & Continue</Button>

      <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {timer === 0 ? (
          <p style={{ margin: 0, fontSize: 13 }}>
            <span onClick={handleResend} style={{ color: C.primary, fontWeight: 700, cursor: 'pointer' }}>Resend OTP</span>
          </p>
        ) : (
          <p style={{ margin: 0, fontSize: 13, color: C.textMuted }}>
            Didn't receive the code? <span style={{ fontWeight: 600 }}>Resend in {fmt(timer)}</span>
          </p>
        )}
        <p onClick={onBack} style={{ margin: 0, fontSize: 13, color: C.primary, fontWeight: 700, cursor: 'pointer' }}>
          ← Change phone number
        </p>
      </div>
    </div>
  );
}
