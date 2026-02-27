import api from './api';
import { ApiResponse } from '../types';

export interface SendOtpRequest {
  phoneNumber: string;
}

export interface VerifyOtpRequest {
  phoneNumber: string;
  otp: string;
}

export interface OtpResponse {
  success: boolean;
  message: string;
  phoneNumber: string;
  expiresInSeconds?: number;
  verificationToken?: string;
  isExistingPatient?: boolean;
}

export const otpService = {
  async sendOtp(request: SendOtpRequest): Promise<OtpResponse> {
    const response = await api.post<ApiResponse<OtpResponse>>('/otp/send', request);
    return response.data.data;
  },

  async verifyOtp(request: VerifyOtpRequest): Promise<OtpResponse> {
    const response = await api.post<ApiResponse<OtpResponse>>('/otp/verify', request);
    return response.data.data;
  },

  async checkVerification(phoneNumber: string): Promise<boolean> {
    const response = await api.get<ApiResponse<boolean>>(`/otp/check/${phoneNumber}`);
    return response.data.data;
  },
};
