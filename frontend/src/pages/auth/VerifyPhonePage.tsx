import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { otpService } from '../../services/otpService';
import { authService } from '../../services/authService';
import { useAuthStore } from '../../context/authStore';
import { C } from '../../utils/uiConstants';
import Icon from '../../components/ui/Icon';
import toast from 'react-hot-toast';

export default function VerifyPhonePage() {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [expiresIn, setExpiresIn] = useState(0);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  useEffect(() => {
    if (expiresIn > 0) {
      const timer = setTimeout(() => setExpiresIn(expiresIn - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [expiresIn]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = phoneNumber.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      toast.error('Please enter a valid 10-digit mobile number');
      return;
    }

    setLoading(true);
    try {
      const response = await otpService.sendOtp({ phoneNumber: cleanPhone });
      toast.success(response.message);
      setStep('otp');
      setResendTimer(30);
      if (response.expiresInSeconds) setExpiresIn(response.expiresInSeconds);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const newOtp = [...otp];
    for (let i = 0; i < pastedData.length; i++) newOtp[i] = pastedData[i];
    setOtp(newOtp);
    if (pastedData.length === 6) inputRefs.current[5]?.focus();
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const otpCode = otp.join('');
    if (otpCode.length !== 6) {
      toast.error('Please enter the complete 6-digit OTP');
      return;
    }

    const cleanPhone = phoneNumber.replace(/\D/g, '');
    setLoading(true);
    try {
      const response = await otpService.verifyOtp({ phoneNumber: cleanPhone, otp: otpCode });
      toast.success(response.message);

      if (response.isExistingPatient) {
        try {
          const authResponse = await authService.patientOtpLogin({
            phoneNumber: cleanPhone,
            verificationToken: response.verificationToken || '',
          });
          login(authResponse.accessToken, authResponse.refreshToken, {
            id: authResponse.userId,
            email: authResponse.email,
            role: authResponse.role,
            firstName: authResponse.firstName,
            lastName: authResponse.lastName,
          });
          toast.success('Welcome back!');
          navigate('/patient');
        } catch (loginErr: any) {
          toast.error(loginErr.response?.data?.message || 'Login failed');
        }
      } else {
        navigate('/register', {
          state: { verifiedPhone: cleanPhone, verificationToken: response.verificationToken },
        });
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendTimer > 0) return;
    const cleanPhone = phoneNumber.replace(/\D/g, '');
    setLoading(true);
    try {
      const response = await otpService.sendOtp({ phoneNumber: cleanPhone });
      toast.success('OTP resent successfully');
      setOtp(['', '', '', '', '', '']);
      setResendTimer(30);
      if (response.expiresInSeconds) setExpiresIn(response.expiresInSeconds);
      inputRefs.current[0]?.focus();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to resend OTP');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '12px 16px',
    border: `1.5px solid ${C.border}`, borderRadius: 12,
    fontSize: 14, fontFamily: 'inherit', color: C.text,
    background: '#F8FAFC', boxSizing: 'border-box',
    outline: 'none', transition: 'border-color .2s',
  };

  const btnStyle: React.CSSProperties = {
    width: '100%', padding: '13px 20px',
    background: `linear-gradient(135deg, ${C.primary}, ${C.primaryMid})`,
    color: '#fff', border: 'none', borderRadius: 12,
    fontSize: 14, fontWeight: 700, fontFamily: 'inherit',
    cursor: loading ? 'not-allowed' : 'pointer',
    opacity: loading ? 0.6 : 1,
    boxShadow: '0 4px 14px rgba(99,102,241,.3)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    transition: 'all .18s',
  };

  return (
    <div style={{
      background: '#fff', borderRadius: 20,
      padding: 'clamp(24px, 4vw, 32px)',
      boxShadow: '0 24px 60px rgba(0,0,0,.25)',
      animation: 'fadeUp .3s ease',
    }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <div style={{
          width: 52, height: 52, borderRadius: '50%',
          background: C.primaryLight, margin: '0 auto 12px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon name="phone" size={24} color={C.primary} />
        </div>
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: C.text }}>
          {step === 'phone' ? 'Welcome to Hospital App' : 'Enter OTP'}
        </h1>
        <p style={{ margin: '6px 0 0', fontSize: 13, color: C.textMuted }}>
          {step === 'phone'
            ? 'Enter your mobile number to continue'
            : `Enter the 6-digit code sent to ******${phoneNumber.slice(-4)}`}
        </p>
      </div>

      {step === 'phone' ? (
        <form onSubmit={handleSendOtp} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: C.textMuted, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 6 }}>
              Mobile Number
            </label>
            <div style={{ display: 'flex' }}>
              <span style={{
                display: 'inline-flex', alignItems: 'center',
                padding: '0 14px', border: `1.5px solid ${C.border}`,
                borderRight: 'none', background: '#F1F5F9',
                borderRadius: '12px 0 0 12px', fontSize: 14, color: C.textMuted,
              }}>+91</span>
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="Enter 10-digit mobile number"
                maxLength={10}
                required
                style={{ ...inputStyle, borderRadius: '0 12px 12px 0', flex: 1 }}
              />
            </div>
            <p style={{ margin: '6px 0 0', fontSize: 11, color: C.textMuted }}>
              We'll verify your phone and log you in if you're already registered
            </p>
          </div>

          <button type="submit" disabled={loading || phoneNumber.length !== 10} style={{ ...btnStyle, opacity: loading || phoneNumber.length !== 10 ? 0.5 : 1 }}>
            {loading ? 'Sending...' : 'Continue'}
            {!loading && <Icon name="chevronRight" size={16} color="#fff" />}
          </button>

          <div style={{ position: 'relative', textAlign: 'center', margin: '4px 0' }}>
            <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: 1, background: C.border }} />
            <span style={{ position: 'relative', padding: '0 12px', background: '#fff', fontSize: 12, color: C.textMuted }}>Staff Login</span>
          </div>

          <p style={{ textAlign: 'center', fontSize: 13, color: C.textMuted, margin: 0 }}>
            Doctor, Admin, or Lab Staff?{' '}
            <Link to="/login" style={{ color: C.primary, fontWeight: 700, textDecoration: 'none' }}>
              Login with Email
            </Link>
          </p>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: C.textMuted, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 12, textAlign: 'center' }}>
              Enter OTP
            </label>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }} onPaste={handleOtpPaste}>
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => { inputRefs.current[index] = el; }}
                  type="text"
                  inputMode="numeric"
                  value={digit}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(index, e)}
                  maxLength={1}
                  style={{
                    width: 46, height: 54, textAlign: 'center',
                    fontSize: 22, fontWeight: 800,
                    border: `2px solid ${digit ? C.primary : C.border}`,
                    borderRadius: 12, outline: 'none',
                    fontFamily: 'inherit', color: C.text,
                    transition: 'border-color .2s',
                  }}
                />
              ))}
            </div>
          </div>

          {expiresIn > 0 && (
            <p style={{ textAlign: 'center', fontSize: 12, color: C.textMuted, margin: 0 }}>
              OTP expires in <span style={{ fontWeight: 700, color: C.warning }}>{formatTime(expiresIn)}</span>
            </p>
          )}

          <div style={{
            background: C.primaryLight, border: `1px solid rgba(99,102,241,.2)`,
            borderRadius: 12, padding: '10px 14px', textAlign: 'center',
          }}>
            <p style={{ margin: 0, fontSize: 12, color: C.primary }}>
              <strong>Demo Mode:</strong> Use OTP <span style={{ fontFamily: 'monospace', fontWeight: 800 }}>123456</span>
            </p>
          </div>

          <button type="submit" disabled={loading || otp.join('').length !== 6} style={{ ...btnStyle, opacity: loading || otp.join('').length !== 6 ? 0.5 : 1 }}>
            {loading ? 'Verifying...' : 'Verify & Continue'}
            {!loading && <Icon name="check" size={16} color="#fff" />}
          </button>

          <div style={{ textAlign: 'center' }}>
            <p style={{ fontSize: 12, color: C.textMuted, margin: 0 }}>
              Didn't receive the code?{' '}
              {resendTimer > 0 ? (
                <span style={{ color: '#94A3B8' }}>Resend in {resendTimer}s</span>
              ) : (
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={loading}
                  style={{ all: 'unset', cursor: 'pointer', color: C.primary, fontWeight: 700 }}
                >
                  Resend OTP
                </button>
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={() => { setStep('phone'); setOtp(['', '', '', '', '', '']); }}
            style={{ all: 'unset', cursor: 'pointer', textAlign: 'center', fontSize: 13, color: C.textMuted, fontWeight: 600, width: '100%' }}
          >
            &larr; Change phone number
          </button>
        </form>
      )}
    </div>
  );
}
