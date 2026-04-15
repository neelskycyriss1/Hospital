import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { authService } from '../../services/authService';
import { useAuthStore } from '../../context/authStore';
import { RegisterRequest, Gender } from '../../types';
import { C } from '../../utils/uiConstants';
import Icon from '../../components/ui/Icon';

interface LocationState {
  verifiedPhone?: string;
  verificationToken?: string;
}

export default function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuthStore();

  const locationState = location.state as LocationState;
  const verifiedPhone = locationState?.verifiedPhone;
  const verificationToken = locationState?.verificationToken;

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<RegisterRequest>();

  useEffect(() => {
    if (!verifiedPhone || !verificationToken) {
      toast.error('Please verify your phone number first');
      navigate('/verify-phone');
      return;
    }
    setValue('phone', verifiedPhone);
  }, [verifiedPhone, verificationToken, navigate, setValue]);

  const onSubmit = async (data: RegisterRequest) => {
    data.verificationToken = verificationToken;
    setLoading(true);
    try {
      const response = await authService.register(data);
      login(response.accessToken, response.refreshToken, {
        id: response.userId,
        email: response.email,
        role: response.role,
        firstName: response.firstName,
        lastName: response.lastName,
      });
      toast.success('Registration successful!');
      navigate('/');
    } catch (error: any) {
      const errorData = error.response?.data;
      if (errorData?.data && typeof errorData.data === 'object') {
        const fieldErrors = errorData.data as Record<string, string>;
        const entries = Object.entries(fieldErrors);
        if (entries.length <= 3) {
          entries.forEach(([, message]) => toast.error(message));
        } else {
          toast.error(`Please fix ${entries.length} validation errors`);
        }
      } else {
        toast.error(errorData?.message || 'Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = (hasError: boolean): React.CSSProperties => ({
    width: '100%', padding: '11px 14px',
    border: `1.5px solid ${hasError ? C.danger : C.border}`,
    borderRadius: 10, fontSize: 14, fontFamily: 'inherit',
    color: C.text, background: '#F8FAFC', boxSizing: 'border-box',
    outline: 'none', transition: 'border-color .2s',
  });

  const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: 11, fontWeight: 700,
    color: C.textMuted, textTransform: 'uppercase',
    letterSpacing: 0.7, marginBottom: 6,
  };

  return (
    <div style={{
      background: '#fff', borderRadius: 20,
      padding: 'clamp(24px, 4vw, 32px)',
      boxShadow: '0 24px 60px rgba(0,0,0,.25)',
      animation: 'fadeUp .3s ease',
      maxWidth: 480, width: '100%',
    }}>
      <h2 style={{ margin: '0 0 24px', fontSize: 22, fontWeight: 800, color: C.text, textAlign: 'center' }}>
        Create your account
      </h2>

      <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <label style={labelStyle}>First Name</label>
            <input
              type="text"
              {...register('firstName', { required: 'First name is required' })}
              style={inputStyle(!!errors.firstName)}
            />
            {errors.firstName && <p style={{ margin: '4px 0 0', fontSize: 11, color: C.danger, fontWeight: 600 }}>{errors.firstName.message}</p>}
          </div>
          <div>
            <label style={labelStyle}>Last Name</label>
            <input
              type="text"
              {...register('lastName', { required: 'Last name is required' })}
              style={inputStyle(!!errors.lastName)}
            />
            {errors.lastName && <p style={{ margin: '4px 0 0', fontSize: 11, color: C.danger, fontWeight: 600 }}>{errors.lastName.message}</p>}
          </div>
        </div>

        <div>
          <label style={labelStyle}>Email</label>
          <input
            type="email"
            {...register('email', {
              required: 'Email is required',
              pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: 'Invalid email' },
            })}
            style={inputStyle(!!errors.email)}
          />
          {errors.email && <p style={{ margin: '4px 0 0', fontSize: 11, color: C.danger, fontWeight: 600 }}>{errors.email.message}</p>}
        </div>

        <div>
          <label style={labelStyle}>Phone Number</label>
          <div style={{ position: 'relative' }}>
            <input
              type="tel"
              {...register('phone', { required: 'Phone number is required' })}
              style={{ ...inputStyle(!!errors.phone), background: '#F1F5F9', paddingRight: 36 }}
              readOnly
            />
            <Icon name="check" size={18} color={C.success} className="absolute right-3 top-1/2 transform -translate-y-1/2" />
          </div>
          <p style={{ margin: '4px 0 0', fontSize: 11, color: C.success, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
            <Icon name="check" size={12} color={C.success} /> Phone number verified
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <label style={labelStyle}>Date of Birth</label>
            <input
              type="date"
              {...register('dateOfBirth', { required: 'Date of birth is required' })}
              style={inputStyle(!!errors.dateOfBirth)}
            />
            {errors.dateOfBirth && <p style={{ margin: '4px 0 0', fontSize: 11, color: C.danger, fontWeight: 600 }}>{errors.dateOfBirth.message}</p>}
          </div>
          <div>
            <label style={labelStyle}>Gender</label>
            <select
              {...register('gender', { required: 'Gender is required' })}
              style={{ ...inputStyle(!!errors.gender), cursor: 'pointer' }}
            >
              <option value="">Select</option>
              <option value={Gender.MALE}>Male</option>
              <option value={Gender.FEMALE}>Female</option>
              <option value={Gender.OTHER}>Other</option>
            </select>
            {errors.gender && <p style={{ margin: '4px 0 0', fontSize: 11, color: C.danger, fontWeight: 600 }}>{errors.gender.message}</p>}
          </div>
        </div>

        <div>
          <label style={labelStyle}>Address (Optional)</label>
          <input type="text" {...register('address')} style={inputStyle(false)} />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%', padding: '13px 20px',
            background: `linear-gradient(135deg, ${C.primary}, ${C.primaryMid})`,
            color: '#fff', border: 'none', borderRadius: 12,
            fontSize: 14, fontWeight: 700, fontFamily: 'inherit',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.6 : 1,
            boxShadow: '0 4px 14px rgba(99,102,241,.3)',
            transition: 'all .18s', marginTop: 4,
          }}
        >
          {loading ? 'Registering...' : 'Register'}
        </button>
      </form>

      <p style={{ margin: '16px 0 0', textAlign: 'center', fontSize: 13, color: C.textMuted }}>
        Already have an account?{' '}
        <Link to="/verify-phone" style={{ color: C.primary, fontWeight: 700, textDecoration: 'none' }}>
          Login with OTP
        </Link>
      </p>
    </div>
  );
}
