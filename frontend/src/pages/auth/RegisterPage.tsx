import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { authService } from '../../services/authService';
import { useAuthStore } from '../../context/authStore';
import { RegisterRequest, Gender } from '../../types';
import Button from '../../components/common/Button';
import { CheckCircleIcon } from '@heroicons/react/24/solid';

interface LocationState {
  verifiedPhone?: string;
  verificationToken?: string;
}

export default function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuthStore();
  
  // Get verified phone and token from navigation state
  const locationState = location.state as LocationState;
  const verifiedPhone = locationState?.verifiedPhone;
  const verificationToken = locationState?.verificationToken;

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<RegisterRequest>();

  // Check if phone is verified
  useEffect(() => {
    if (!verifiedPhone || !verificationToken) {
      // Redirect to phone verification if not verified
      toast.error('Please verify your phone number first');
      navigate('/verify-phone');
      return;
    }
    // Pre-fill phone number
    setValue('phone', verifiedPhone);
  }, [verifiedPhone, verificationToken, navigate, setValue]);

  const onSubmit = async (data: RegisterRequest) => {
    // Include verification token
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
      
      // Handle validation errors (field-specific)
      if (errorData?.data && typeof errorData.data === 'object') {
        const fieldErrors = errorData.data as Record<string, string>;
        
        // Show first error in toast, or all if few
        const errorEntries = Object.entries(fieldErrors);
        if (errorEntries.length === 1) {
          toast.error(errorEntries[0][1]);
        } else if (errorEntries.length <= 3) {
          errorEntries.forEach(([, message]) => {
            toast.error(`${message}`);
          });
        } else {
          toast.error(`Please fix ${errorEntries.length} validation errors`);
        }
      } else {
        // Handle general error message
        toast.error(errorData?.message || 'Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card max-w-lg mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Create your account</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="firstName" className="label">First Name</label>
            <input
              type="text"
              id="firstName"
              {...register('firstName', { required: 'First name is required' })}
              className={`input ${errors.firstName ? 'input-error' : ''}`}
            />
            {errors.firstName && <p className="mt-1 text-sm text-red-600">{errors.firstName.message}</p>}
          </div>
          <div>
            <label htmlFor="lastName" className="label">Last Name</label>
            <input
              type="text"
              id="lastName"
              {...register('lastName', { required: 'Last name is required' })}
              className={`input ${errors.lastName ? 'input-error' : ''}`}
            />
            {errors.lastName && <p className="mt-1 text-sm text-red-600">{errors.lastName.message}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="email" className="label">Email</label>
          <input
            type="email"
            id="email"
            {...register('email', {
              required: 'Email is required',
              pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: 'Invalid email' },
            })}
            className={`input ${errors.email ? 'input-error' : ''}`}
          />
          {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
        </div>

        <div>
          <label htmlFor="phone" className="label">Phone Number</label>
          <div className="relative">
            <input
              type="tel"
              id="phone"
              {...register('phone', { required: 'Phone number is required' })}
              className={`input pr-10 bg-gray-50 ${errors.phone ? 'input-error' : ''}`}
              readOnly
            />
            <CheckCircleIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-green-500" />
          </div>
          <p className="mt-1 text-sm text-green-600 flex items-center gap-1">
            <CheckCircleIcon className="h-4 w-4" />
            Phone number verified - You'll use OTP to login
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="dateOfBirth" className="label">Date of Birth</label>
            <input
              type="date"
              id="dateOfBirth"
              {...register('dateOfBirth', { required: 'Date of birth is required' })}
              className={`input ${errors.dateOfBirth ? 'input-error' : ''}`}
            />
            {errors.dateOfBirth && <p className="mt-1 text-sm text-red-600">{errors.dateOfBirth.message}</p>}
          </div>
          <div>
            <label htmlFor="gender" className="label">Gender</label>
            <select
              id="gender"
              {...register('gender', { required: 'Gender is required' })}
              className={`input ${errors.gender ? 'input-error' : ''}`}
            >
              <option value="">Select gender</option>
              <option value={Gender.MALE}>Male</option>
              <option value={Gender.FEMALE}>Female</option>
              <option value={Gender.OTHER}>Other</option>
            </select>
            {errors.gender && <p className="mt-1 text-sm text-red-600">{errors.gender.message}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="address" className="label">Address (Optional)</label>
          <input
            type="text"
            id="address"
            {...register('address')}
            className="input"
          />
        </div>

        <Button type="submit" loading={loading} className="w-full">
          Register
        </Button>
      </form>

      <p className="mt-4 text-center text-sm text-gray-600">
        Already have an account?{' '}
        <Link to="/verify-phone" className="text-primary-600 hover:text-primary-700 font-medium">
          Login with OTP
        </Link>
      </p>
    </div>
  );
}
