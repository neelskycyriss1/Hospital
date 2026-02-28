import { useState, useEffect, useRef, useCallback } from 'react';
import { CheckCircleIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import { otpService } from '../../services/otpService';
import { authService } from '../../services/authService';
import { departmentService } from '../../services/departmentService';
import { chiefComplaintService, ChiefComplaint } from '../../services/chiefComplaintService';
import { useAuthStore } from '../../context/authStore';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { ApiResponse, Department, Gender, Doctor } from '../../types';

type KioskStep = 'phone' | 'otp' | 'success' | 'register' | 'walkin';

interface AutoCheckInResponse {
  hasScheduledAppointments: boolean;
  isExistingPatient: boolean;
  patientId?: string;
  appointmentCount?: number;
  queueNumbers?: number[];
  message?: string;
}

interface WalkInSuccessData {
  queueNumber?: number;
  departmentName?: string;
  doctorName?: string;
  message?: string;
}

const STEPS_ORDER: KioskStep[] = ['phone', 'otp', 'success'];
const STEP_LABELS: Record<KioskStep, string> = {
  phone: 'Phone',
  otp: 'Verify',
  success: 'Done',
  register: 'Register',
  walkin: 'Check In',
};

export default function KioskPage() {
  const { login } = useAuthStore();

  const [step, setStep] = useState<KioskStep>('phone');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [verificationToken, setVerificationToken] = useState('');

  // Auto-checkin result
  const [checkinData, setCheckinData] = useState<AutoCheckInResponse | null>(null);
  const [walkInSuccess, setWalkInSuccess] = useState<WalkInSuccessData | null>(null);

  // Registration form
  const [regForm, setRegForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    dateOfBirth: '',
    gender: '' as Gender | '',
    address: '',
  });

  // Walk-in form
  const [departments, setDepartments] = useState<Department[]>([]);
  const [complaints, setComplaints] = useState<ChiefComplaint[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [walkinForm, setWalkinForm] = useState({
    departmentId: '',
    chiefComplaintId: '',
    preferredDoctorId: '',
  });

  const [patientId, setPatientId] = useState('');
  const [justRegistered, setJustRegistered] = useState(false);

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Resend countdown
  useEffect(() => {
    if (resendTimer > 0) {
      const t = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [resendTimer]);

  // Load departments when entering walk-in step
  useEffect(() => {
    if (step === 'walkin') {
      departmentService.getAllDepartments().then(setDepartments).catch(() => {
        toast.error('Failed to load departments');
      });
    }
  }, [step]);

  // Load complaints when department changes
  const handleDepartmentChange = useCallback(async (deptId: string) => {
    setWalkinForm((prev) => ({ ...prev, departmentId: deptId, chiefComplaintId: '', preferredDoctorId: '' }));
    setComplaints([]);
    setDoctors([]);
    if (!deptId) return;
    try {
      const [c, d] = await Promise.all([
        chiefComplaintService.getByDepartment(deptId),
        api.get<ApiResponse<Doctor[]>>(`/walk-in/doctors/${deptId}`).then((r) => r.data.data),
      ]);
      setComplaints(c);
      setDoctors(d);
    } catch {
      toast.error('Failed to load department data');
    }
  }, []);

  // ── Step handlers ──

  const handleSendOtp = async () => {
    const clean = phoneNumber.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(clean)) {
      toast.error('Please enter a valid 10-digit mobile number');
      return;
    }
    setLoading(true);
    try {
      const res = await otpService.sendOtp({ phoneNumber: clean });
      toast.success(res.message);
      setStep('otp');
      setResendTimer(30);
      setTimeout(() => otpRefs.current[0]?.focus(), 100);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    const code = otp.join('');
    if (code.length !== 6) {
      toast.error('Please enter the complete 6-digit OTP');
      return;
    }
    const clean = phoneNumber.replace(/\D/g, '');
    setLoading(true);
    try {
      const otpRes = await otpService.verifyOtp({ phoneNumber: clean, otp: code });
      setVerificationToken(otpRes.verificationToken || '');

      // Auto check-in
      const checkinRes = await api.post<ApiResponse<AutoCheckInResponse>>('/kiosk/auto-checkin', {
        phoneNumber: clean,
        verificationToken: otpRes.verificationToken,
      });
      const data = checkinRes.data.data;
      setCheckinData(data);

      if (data.hasScheduledAppointments) {
        setStep('success');
      } else if (data.isExistingPatient) {
        setPatientId(data.patientId || '');
        setStep('walkin');
      } else {
        setStep('register');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Verification failed');
      setOtp(['', '', '', '', '', '']);
      otpRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendTimer > 0) return;
    const clean = phoneNumber.replace(/\D/g, '');
    setLoading(true);
    try {
      await otpService.sendOtp({ phoneNumber: clean });
      toast.success('OTP resent successfully');
      setOtp(['', '', '', '', '', '']);
      setResendTimer(30);
      otpRefs.current[0]?.focus();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to resend OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    const { firstName, lastName, email, dateOfBirth, gender } = regForm;
    if (!firstName || !lastName || !email || !dateOfBirth || !gender) {
      toast.error('Please fill all required fields');
      return;
    }
    const clean = phoneNumber.replace(/\D/g, '');
    setLoading(true);
    try {
      const res = await authService.register({
        firstName,
        lastName,
        email,
        phone: clean,
        dateOfBirth,
        gender: gender as Gender,
        address: regForm.address || undefined,
        verificationToken,
      });
      login(res.accessToken, res.refreshToken, {
        id: res.userId,
        email: res.email,
        role: res.role,
        firstName: res.firstName,
        lastName: res.lastName,
      });
      setPatientId(res.userId);
      setJustRegistered(true);
      toast.success('Registration successful!');
      setStep('walkin');
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Registration failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleWalkInCheckIn = async () => {
    if (!walkinForm.departmentId || !walkinForm.chiefComplaintId) {
      toast.error('Please select department and reason for visit');
      return;
    }
    setLoading(true);
    try {
      let res;
      if (justRegistered) {
        res = await api.post<ApiResponse<WalkInSuccessData>>('/walk-in/register', {
          patientId,
          departmentId: walkinForm.departmentId,
          chiefComplaintId: walkinForm.chiefComplaintId,
          preferredDoctorId: walkinForm.preferredDoctorId || undefined,
        });
      } else {
        res = await api.post<ApiResponse<WalkInSuccessData>>('/walk-in/check-in', {
          patientId,
          departmentId: walkinForm.departmentId,
          chiefComplaintId: walkinForm.chiefComplaintId,
          preferredDoctorId: walkinForm.preferredDoctorId || undefined,
        });
      }
      setWalkInSuccess(res.data.data);
      setCheckinData(null);
      setStep('success');
      toast.success('Checked in successfully!');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Check-in failed');
    } finally {
      setLoading(false);
    }
  };

  const resetKiosk = () => {
    setStep('phone');
    setPhoneNumber('');
    setOtp(['', '', '', '', '', '']);
    setVerificationToken('');
    setCheckinData(null);
    setWalkInSuccess(null);
    setRegForm({ firstName: '', lastName: '', email: '', dateOfBirth: '', gender: '', address: '' });
    setWalkinForm({ departmentId: '', chiefComplaintId: '', preferredDoctorId: '' });
    setPatientId('');
    setJustRegistered(false);
    setDepartments([]);
    setComplaints([]);
    setDoctors([]);
  };

  // ── OTP input handlers ──

  const handleOtpChange = (idx: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const next = [...otp];
    next[idx] = value.slice(-1);
    setOtp(next);
    if (value && idx < 5) otpRefs.current[idx + 1]?.focus();
  };

  const handleOtpKeyDown = (idx: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const next = [...otp];
    for (let i = 0; i < pasted.length; i++) next[i] = pasted[i];
    setOtp(next);
    if (pasted.length === 6) otpRefs.current[5]?.focus();
  };

  // ── Progress indicator ──

  const renderProgress = () => {
    const displaySteps: KioskStep[] =
      step === 'register' || step === 'walkin'
        ? ['phone', 'otp', step]
        : STEPS_ORDER;

    return (
      <div className="flex items-center justify-center mb-8 gap-2">
        {displaySteps.map((s, i) => {
          const isActive = s === step;
          const isPast = displaySteps.indexOf(step) > i;
          return (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                  isActive
                    ? 'bg-primary-600 text-white'
                    : isPast
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-200 text-gray-500'
                }`}
              >
                {isPast ? (
                  <CheckCircleIcon className="w-5 h-5" />
                ) : (
                  i + 1
                )}
              </div>
              <span
                className={`text-sm font-medium ${
                  isActive ? 'text-primary-700' : isPast ? 'text-green-600' : 'text-gray-400'
                }`}
              >
                {STEP_LABELS[s]}
              </span>
              {i < displaySteps.length - 1 && (
                <div className={`w-8 h-0.5 ${isPast ? 'bg-green-400' : 'bg-gray-200'}`} />
              )}
            </div>
          );
        })}
      </div>
    );
  };

  // ── Render steps ──

  const renderPhone = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900">Welcome!</h2>
        <p className="text-gray-500 mt-2">Scan complete. Please verify your phone to check in.</p>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Mobile Number</label>
        <div className="flex">
          <span className="inline-flex items-center px-4 border border-r-0 border-gray-300 bg-gray-50 text-gray-500 rounded-l-lg text-lg">
            +91
          </span>
          <input
            type="tel"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
            placeholder="Enter 10-digit mobile number"
            className="flex-1 px-4 py-3 border border-gray-300 rounded-r-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-lg"
            maxLength={10}
            autoFocus
          />
        </div>
      </div>
      <button
        onClick={handleSendOtp}
        disabled={loading || phoneNumber.replace(/\D/g, '').length !== 10}
        className="w-full py-3 text-lg font-medium rounded-lg bg-primary-600 text-white hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
      >
        {loading ? <ArrowPathIcon className="w-5 h-5 animate-spin" /> : 'Send OTP'}
      </button>
    </div>
  );

  const renderOtp = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900">Enter OTP</h2>
        <p className="text-gray-500 mt-2">
          Enter the 6-digit code sent to ******{phoneNumber.slice(-4)}
        </p>
      </div>
      <div className="flex justify-center gap-3" onPaste={handleOtpPaste}>
        {otp.map((digit, i) => (
          <input
            key={i}
            ref={(el) => { otpRefs.current[i] = el; }}
            type="text"
            inputMode="numeric"
            value={digit}
            onChange={(e) => handleOtpChange(i, e.target.value)}
            onKeyDown={(e) => handleOtpKeyDown(i, e)}
            className="w-12 h-14 text-center text-2xl font-bold border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            maxLength={1}
          />
        ))}
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
        <p className="text-sm text-blue-700">
          <strong>Demo Mode:</strong> Use OTP <span className="font-mono font-bold">123456</span>
        </p>
      </div>

      <button
        onClick={handleVerifyOtp}
        disabled={loading || otp.join('').length !== 6}
        className="w-full py-3 text-lg font-medium rounded-lg bg-primary-600 text-white hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
      >
        {loading ? <ArrowPathIcon className="w-5 h-5 animate-spin" /> : 'Verify OTP'}
      </button>

      <div className="text-center text-sm text-gray-500">
        Didn't receive the code?{' '}
        {resendTimer > 0 ? (
          <span className="text-gray-400">Resend in {resendTimer}s</span>
        ) : (
          <button onClick={handleResendOtp} disabled={loading} className="text-primary-600 hover:text-primary-700 font-medium">
            Resend OTP
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={() => { setStep('phone'); setOtp(['', '', '', '', '', '']); }}
        className="w-full text-gray-600 hover:text-gray-800 text-sm font-medium"
      >
        &larr; Change phone number
      </button>
    </div>
  );

  const renderSuccess = () => (
    <div className="space-y-6 text-center">
      <div className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
        <CheckCircleIcon className="w-12 h-12 text-green-600" />
      </div>
      <h2 className="text-2xl font-bold text-green-700">Checked in successfully!</h2>

      {checkinData && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-6 space-y-3">
          {checkinData.appointmentCount != null && (
            <p className="text-lg text-gray-700">
              <span className="font-semibold">{checkinData.appointmentCount}</span>{' '}
              appointment{checkinData.appointmentCount > 1 ? 's' : ''} checked in
            </p>
          )}
          {checkinData.queueNumbers && checkinData.queueNumbers.length > 0 && (
            <div>
              <p className="text-sm text-gray-500 mb-1">Your queue number{checkinData.queueNumbers.length > 1 ? 's' : ''}</p>
              <div className="flex justify-center gap-3">
                {checkinData.queueNumbers.map((q) => (
                  <span key={q} className="inline-block bg-white border-2 border-green-500 text-green-700 text-3xl font-bold rounded-lg px-6 py-3">
                    {q}
                  </span>
                ))}
              </div>
            </div>
          )}
          {checkinData.message && <p className="text-gray-600">{checkinData.message}</p>}
        </div>
      )}

      {walkInSuccess && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-6 space-y-3">
          {walkInSuccess.queueNumber != null && (
            <div>
              <p className="text-sm text-gray-500 mb-1">Your queue number</p>
              <span className="inline-block bg-white border-2 border-green-500 text-green-700 text-3xl font-bold rounded-lg px-6 py-3">
                {walkInSuccess.queueNumber}
              </span>
            </div>
          )}
          {walkInSuccess.departmentName && (
            <p className="text-gray-700">Department: <span className="font-semibold">{walkInSuccess.departmentName}</span></p>
          )}
          {walkInSuccess.doctorName && (
            <p className="text-gray-700">Doctor: <span className="font-semibold">{walkInSuccess.doctorName}</span></p>
          )}
          {walkInSuccess.message && <p className="text-gray-600">{walkInSuccess.message}</p>}
        </div>
      )}

      <button
        onClick={resetKiosk}
        className="w-full py-3 text-lg font-medium rounded-lg bg-primary-600 text-white hover:bg-primary-700 transition-colors"
      >
        Done
      </button>
    </div>
  );

  const renderRegister = () => (
    <div className="space-y-5">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900">New Patient Registration</h2>
        <p className="text-gray-500 mt-1">Please fill in your details to register</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
          <input
            type="text"
            value={regForm.firstName}
            onChange={(e) => setRegForm((p) => ({ ...p, firstName: e.target.value }))}
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
          <input
            type="text"
            value={regForm.lastName}
            onChange={(e) => setRegForm((p) => ({ ...p, lastName: e.target.value }))}
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
        <input
          type="email"
          value={regForm.email}
          onChange={(e) => setRegForm((p) => ({ ...p, email: e.target.value }))}
          className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
        <div className="flex">
          <span className="inline-flex items-center px-3 border border-r-0 border-gray-300 bg-gray-50 text-gray-500 rounded-l-lg">+91</span>
          <input
            type="tel"
            value={phoneNumber}
            readOnly
            className="flex-1 px-3 py-2.5 border border-gray-300 rounded-r-lg bg-gray-50 text-gray-600"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth *</label>
          <input
            type="date"
            value={regForm.dateOfBirth}
            onChange={(e) => setRegForm((p) => ({ ...p, dateOfBirth: e.target.value }))}
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Gender *</label>
          <select
            value={regForm.gender}
            onChange={(e) => setRegForm((p) => ({ ...p, gender: e.target.value as Gender }))}
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="">Select gender</option>
            <option value={Gender.MALE}>Male</option>
            <option value={Gender.FEMALE}>Female</option>
            <option value={Gender.OTHER}>Other</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Address (Optional)</label>
        <input
          type="text"
          value={regForm.address}
          onChange={(e) => setRegForm((p) => ({ ...p, address: e.target.value }))}
          className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
        />
      </div>

      <button
        onClick={handleRegister}
        disabled={loading}
        className="w-full py-3 text-lg font-medium rounded-lg bg-primary-600 text-white hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
      >
        {loading ? <ArrowPathIcon className="w-5 h-5 animate-spin" /> : 'Register'}
      </button>
    </div>
  );

  const renderWalkin = () => (
    <div className="space-y-5">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900">Walk-in Check In</h2>
        <p className="text-gray-500 mt-1">Select department and reason for visit</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Department *</label>
        <select
          value={walkinForm.departmentId}
          onChange={(e) => handleDepartmentChange(e.target.value)}
          className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-base"
        >
          <option value="">Select department</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Chief Complaint *</label>
        <select
          value={walkinForm.chiefComplaintId}
          onChange={(e) => setWalkinForm((p) => ({ ...p, chiefComplaintId: e.target.value }))}
          disabled={!walkinForm.departmentId}
          className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-base disabled:bg-gray-100"
        >
          <option value="">Select reason for visit</option>
          {complaints.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Doctor (Optional)</label>
        <select
          value={walkinForm.preferredDoctorId}
          onChange={(e) => setWalkinForm((p) => ({ ...p, preferredDoctorId: e.target.value }))}
          disabled={!walkinForm.departmentId}
          className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-base disabled:bg-gray-100"
        >
          <option value="">Any available doctor</option>
          {doctors.map((d) => (
            <option key={d.id} value={d.id}>Dr. {d.firstName} {d.lastName}</option>
          ))}
        </select>
      </div>

      <button
        onClick={handleWalkInCheckIn}
        disabled={loading || !walkinForm.departmentId || !walkinForm.chiefComplaintId}
        className="w-full py-3 text-lg font-medium rounded-lg bg-primary-600 text-white hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
      >
        {loading ? <ArrowPathIcon className="w-5 h-5 animate-spin" /> : 'Check In'}
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-lg w-full mx-4">
        {/* Hospital branding */}
        <div className="text-center mb-6">
          <div className="mx-auto w-14 h-14 bg-primary-600 rounded-xl flex items-center justify-center mb-3">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-primary-700">Hospital Self Check-In</h1>
        </div>

        {renderProgress()}

        {step === 'phone' && renderPhone()}
        {step === 'otp' && renderOtp()}
        {step === 'success' && renderSuccess()}
        {step === 'register' && renderRegister()}
        {step === 'walkin' && renderWalkin()}
      </div>
    </div>
  );
}
