import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { authService } from '../../services/authService';
import { useAuthStore } from '../../context/authStore';
import { LoginRequest } from '../../types';
import { C } from '../../utils/uiConstants';

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginRequest>();

  const onSubmit = async (data: LoginRequest) => {
    setLoading(true);
    try {
      const response = await authService.login(data);
      login(response.accessToken, response.refreshToken, {
        id: response.userId,
        email: response.email,
        role: response.role,
        firstName: response.firstName,
        lastName: response.lastName,
      });
      toast.success('Login successful!');
      navigate('/');
    } catch (error: any) {
      const errorData = error.response?.data;
      if (errorData?.data && typeof errorData.data === 'object') {
        const fieldErrors = errorData.data as Record<string, string>;
        Object.values(fieldErrors).forEach((message) => {
          toast.error(message);
        });
      } else {
        toast.error(errorData?.message || 'Invalid email or password');
      }
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = (hasError: boolean): React.CSSProperties => ({
    width: '100%',
    padding: '12px 16px',
    border: `1.5px solid ${hasError ? C.danger : C.border}`,
    borderRadius: 12,
    fontSize: 14,
    fontFamily: 'inherit',
    color: C.text,
    background: '#F8FAFC',
    boxSizing: 'border-box',
    transition: 'border-color .2s, box-shadow .2s',
    outline: 'none',
  });

  return (
    <div style={{
      background: '#fff',
      borderRadius: 20,
      padding: 'clamp(24px, 4vw, 32px)',
      boxShadow: '0 24px 60px rgba(0,0,0,.25)',
      animation: 'fadeUp .3s ease',
    }}>
      <div style={{ marginBottom: 24, textAlign: 'center' }}>
        <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: C.text }}>Staff Login</h2>
        <p style={{ margin: '6px 0 0', fontSize: 13, color: C.textMuted }}>
          For Doctors, Admins, and Lab Technicians
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div>
          <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: C.textMuted, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 6 }}>
            Email
          </label>
          <input
            id="email"
            type="email"
            {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: 'Invalid email address',
              },
            })}
            style={inputStyle(!!errors.email)}
            placeholder="Enter your email"
          />
          {errors.email && (
            <p style={{ margin: '4px 0 0', fontSize: 11, color: C.danger, fontWeight: 600 }}>{errors.email.message}</p>
          )}
        </div>

        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <label style={{ fontSize: 11, fontWeight: 700, color: C.textMuted, textTransform: 'uppercase', letterSpacing: 0.7 }}>
              Password
            </label>
            <Link
              to="/forgot-password"
              style={{ fontSize: 11, color: C.primary, fontWeight: 600, textDecoration: 'none' }}
            >
              Forgot password?
            </Link>
          </div>
          <input
            id="password"
            type="password"
            {...register('password', { required: 'Password is required' })}
            style={inputStyle(!!errors.password)}
            placeholder="Enter your password"
          />
          {errors.password && (
            <p style={{ margin: '4px 0 0', fontSize: 11, color: C.danger, fontWeight: 600 }}>{errors.password.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            padding: '13px 20px',
            background: `linear-gradient(135deg, ${C.primary}, ${C.primaryMid})`,
            color: '#fff',
            border: 'none',
            borderRadius: 12,
            fontSize: 14,
            fontWeight: 700,
            fontFamily: 'inherit',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.6 : 1,
            boxShadow: '0 4px 14px rgba(99,102,241,.3)',
            transition: 'all .18s',
          }}
        >
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      <div style={{ marginTop: 24, paddingTop: 20, borderTop: `1px solid ${C.border}`, textAlign: 'center' }}>
        <p style={{ margin: 0, fontSize: 13, color: C.textMuted }}>
          Are you a patient?{' '}
          <Link to="/verify-phone" style={{ color: C.primary, fontWeight: 700, textDecoration: 'none' }}>
            Click here to continue
          </Link>
        </p>
      </div>
    </div>
  );
}
