import api from './api';
import { ApiResponse } from '../types';

export interface CaseFileDTO {
  patientId: string;
  patientName: string;
  medicalRecordNumber: string;
  dateOfBirth: string;
  gender: string;
  bloodGroup?: string;
  phone: string;
  email: string;
  address?: string;
  allergies?: string;
  chronicConditions?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  generatedAt: string;
  validUntil: string;
  hospitalName: string;
  appointments: any[];
  exitSummaries: any[];
  prescriptions: any[];
  labOrders: any[];
  treatmentPlans: any[];
  dischargeSummaries: any[];
  payments: any[];
  totalAppointments: number;
  totalPrescriptions: number;
  totalLabOrders: number;
  totalTreatmentPlans: number;
}

export interface CaseFileLinkDTO {
  token: string;
  url: string;
  expiresAt: string;
  patientName: string;
  message: string;
}

// Create a separate axios instance for public endpoints (no auth required)
import axios from 'axios';

const publicApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const caseFileService = {
  // Authenticated endpoints
  async getMyCaseFile(): Promise<CaseFileDTO> {
    const response = await api.get<ApiResponse<CaseFileDTO>>('/case-file/my');
    return response.data.data;
  },

  async getPatientCaseFile(patientId: string): Promise<CaseFileDTO> {
    const response = await api.get<ApiResponse<CaseFileDTO>>(`/case-file/patient/${patientId}`);
    return response.data.data;
  },

  async generateMyShareableLink(): Promise<CaseFileLinkDTO> {
    const response = await api.post<ApiResponse<CaseFileLinkDTO>>('/case-file/my/share');
    return response.data.data;
  },

  async generatePatientShareableLink(patientId: string): Promise<CaseFileLinkDTO> {
    const response = await api.post<ApiResponse<CaseFileLinkDTO>>(`/case-file/patient/${patientId}/share`);
    return response.data.data;
  },

  async shareViaWhatsApp(patientId: string): Promise<CaseFileLinkDTO> {
    const response = await api.post<ApiResponse<CaseFileLinkDTO>>(`/case-file/patient/${patientId}/share-whatsapp`);
    return response.data.data;
  },

  async revokeMyTokens(): Promise<void> {
    await api.delete('/case-file/my/tokens');
  },

  // Public endpoint (no auth required)
  async getCaseFileByToken(token: string): Promise<CaseFileDTO> {
    const response = await publicApi.get<ApiResponse<CaseFileDTO>>(`/public/case-file/${token}`);
    return response.data.data;
  },
};
