import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { PhoneIcon, ArrowRightIcon, ArrowPathIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import { otpService } from '../../services/otpService';
import { authService } from '../../services/authService';
import { useAuthStore } from '../../context/authStore';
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

  // Countdown timer for resend
  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  // Countdown timer for OTP expiry
  useEffect(() => {
    if (expiresIn > 0) {
      const timer = setTimeout(() => setExpiresIn(expiresIn - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [expiresIn]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate phone number (10 digits, starting with 6-9 for India)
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
      setResendTimer(30); // 30 seconds before resend is allowed
      if (response.expiresInSeconds) {
        setExpiresIn(response.expiresInSeconds);
      }
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to send OTP';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return; // Only allow digits

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1); // Take only last digit
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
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
    for (let i = 0; i < pastedData.length; i++) {
      newOtp[i] = pastedData[i];
    }
    setOtp(newOtp);
    if (pastedData.length === 6) {
      inputRefs.current[5]?.focus();
    }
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
        // Existing patient - login using OTP
        try {
          const authResponse = await authService.patientOtpLogin({
            phoneNumber: cleanPhone,
            verificationToken: response.verificationToken || '',
          });
          
          // Store auth data and navigate to patient dashboard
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
          const message = loginErr.response?.data?.message || 'Login failed';
          toast.error(message);
        }
      } else {
        // New patient - navigate to registration with verified phone and token
        navigate('/register', { 
          state: { 
            verifiedPhone: cleanPhone,
            verificationToken: response.verificationToken 
          } 
        });
      }
    } catch (err: any) {
      const message = err.response?.data?.message || 'Invalid OTP';
      toast.error(message);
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
      if (response.expiresInSeconds) {
        setExpiresIn(response.expiresInSeconds);
      }
      inputRefs.current[0]?.focus();
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to resend OTP';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="mx-auto w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mb-4">
              <PhoneIcon className="w-8 h-8 text-primary-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">
              {step === 'phone' ? 'Welcome to Hospital App' : 'Enter OTP'}
            </h1>
            <p className="text-gray-500 mt-2">
              {step === 'phone' 
                ? 'Enter your mobile number to continue' 
                : `Enter the 6-digit code sent to ******${phoneNumber.slice(-4)}`
              }
            </p>
          </div>

          {step === 'phone' ? (
            /* Phone Number Form */
            <form onSubmit={handleSendOtp} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mobile Number
                </label>
                <div className="flex">
                  <span className="inline-flex items-center px-4 border border-r-0 border-gray-300 bg-gray-50 text-gray-500 rounded-l-lg">
                    +91
                  </span>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="Enter 10-digit mobile number"
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-r-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    maxLength={10}
                    required
                  />
                </div>
                <p className="mt-2 text-xs text-gray-500">
                  We'll verify your phone and log you in if you're already registered
                </p>
              </div>

              <button
                type="submit"
                disabled={loading || phoneNumber.length !== 10}
                className="w-full flex items-center justify-center gap-2 bg-primary-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? (
                  <ArrowPathIcon className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    Continue
                    <ArrowRightIcon className="w-5 h-5" />
                  </>
                )}
              </button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">Staff Login</span>
                </div>
              </div>

              <p className="text-center text-sm text-gray-500">
                Doctor, Admin, or Lab Staff?{' '}
                <a href="/login" className="text-primary-600 hover:text-primary-700 font-medium">
                  Login with Email
                </a>
              </p>
            </form>
          ) : (
            /* OTP Verification Form */
            <form onSubmit={handleVerifyOtp} className="space-y-6">
              {/* OTP Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-4 text-center">
                  Enter OTP
                </label>
                <div className="flex justify-center gap-3" onPaste={handleOtpPaste}>
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => (inputRefs.current[index] = el)}
                      type="text"
                      inputMode="numeric"
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      className="w-12 h-14 text-center text-2xl font-bold border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      maxLength={1}
                    />
                  ))}
                </div>
              </div>

              {/* Timer */}
              {expiresIn > 0 && (
                <p className="text-center text-sm text-gray-500">
                  OTP expires in <span className="font-medium text-orange-600">{formatTime(expiresIn)}</span>
                </p>
              )}

              {/* Demo mode hint */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
                <p className="text-sm text-blue-700">
                  <strong>Demo Mode:</strong> Use OTP <span className="font-mono font-bold">123456</span>
                </p>
              </div>

              <button
                type="submit"
                disabled={loading || otp.join('').length !== 6}
                className="w-full flex items-center justify-center gap-2 bg-primary-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? (
                  <ArrowPathIcon className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <CheckCircleIcon className="w-5 h-5" />
                    Verify & Continue
                  </>
                )}
              </button>

              {/* Resend OTP */}
              <div className="text-center">
                <p className="text-sm text-gray-500">
                  Didn't receive the code?{' '}
                  {resendTimer > 0 ? (
                    <span className="text-gray-400">Resend in {resendTimer}s</span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={loading}
                      className="text-primary-600 hover:text-primary-700 font-medium disabled:opacity-50"
                    >
                      Resend OTP
                    </button>
                  )}
                </p>
              </div>

              {/* Change number */}
              <button
                type="button"
                onClick={() => {
                  setStep('phone');
                  setOtp(['', '', '', '', '', '']);
                }}
                className="w-full text-gray-600 hover:text-gray-800 text-sm font-medium"
              >
                ← Change phone number
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
