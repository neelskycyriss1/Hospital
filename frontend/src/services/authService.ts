import api from './api';
import { ApiResponse, AuthResponse, LoginRequest, RegisterRequest } from '../types';

export interface PatientOtpLoginRequest {
  phoneNumber: string;
  verificationToken: string;
}

export const authService = {
  async login(data: LoginRequest): Promise<AuthResponse> {
    const response = await api.post<ApiResponse<AuthResponse>>('/auth/login', data);
    return response.data.data;
  },

  async register(data: RegisterRequest): Promise<AuthResponse> {
    const response = await api.post<ApiResponse<AuthResponse>>('/auth/register', data);
    return response.data.data;
  },

  async patientOtpLogin(data: PatientOtpLoginRequest): Promise<AuthResponse> {
    const response = await api.post<ApiResponse<AuthResponse>>('/auth/patient-otp-login', data);
    return response.data.data;
  },

  async logout(): Promise<void> {
    await api.post('/auth/logout');
  },

  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    const response = await api.post<ApiResponse<AuthResponse>>('/auth/refresh', null, {
      headers: { 'Refresh-Token': refreshToken },
    });
    return response.data.data;
  },

  async forgotPassword(email: string): Promise<{ message: string; maskedPhone?: string }> {
    const response = await api.post<ApiResponse<Record<string, unknown>>>('/auth/forgot-password', { email });
    const data = response.data.data as { message?: string; maskedPhone?: string };
    return { message: data?.message ?? 'If this email is registered, an OTP has been sent.', maskedPhone: data?.maskedPhone };
  },

  async verifyResetOtp(email: string, otp: string): Promise<{ verificationToken: string }> {
    const response = await api.post<ApiResponse<Record<string, unknown>>>('/auth/verify-reset-otp', { email, otp });
    const data = response.data.data as { verificationToken?: string };
    if (!data?.verificationToken) throw new Error('Invalid response');
    return { verificationToken: data.verificationToken };
  },

  async resetPassword(email: string, verificationToken: string, newPassword: string): Promise<void> {
    await api.post<ApiResponse<Record<string, unknown>>>('/auth/reset-password', {
      email,
      verificationToken,
      newPassword,
    });
  },
};
