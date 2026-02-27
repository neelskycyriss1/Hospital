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
};
