import api from './api';
import { ApiResponse, Patient, PageResponse, TreatmentPlan, Prescription, ExitSummary } from '../types';

export const patientService = {
  async getCurrentPatient(): Promise<Patient> {
    const response = await api.get<ApiResponse<Patient>>('/patients/me');
    return response.data.data;
  },

  async updateProfile(data: Partial<Patient>): Promise<Patient> {
    const response = await api.put<ApiResponse<Patient>>('/patients/me', data);
    return response.data.data;
  },

  async getPatientById(id: string): Promise<Patient> {
    const response = await api.get<ApiResponse<Patient>>(`/patients/${id}`);
    return response.data.data;
  },

  async getPatientByMrn(mrn: string): Promise<Patient> {
    const response = await api.get<ApiResponse<Patient>>(`/patients/mrn/${mrn}`);
    return response.data.data;
  },

  async searchPatients(query: string, page = 0, size = 20): Promise<PageResponse<Patient>> {
    const response = await api.get<ApiResponse<PageResponse<Patient>>>('/patients/search', {
      params: { query, page, size },
    });
    return response.data.data;
  },

  // Patient self-access endpoints
  async getMyTreatmentPlans(page = 0, size = 20): Promise<PageResponse<TreatmentPlan>> {
    const response = await api.get<ApiResponse<PageResponse<TreatmentPlan>>>('/patients/me/treatment-plans', {
      params: { page, size },
    });
    return response.data.data;
  },

  async getMyPrescriptions(page = 0, size = 20): Promise<PageResponse<Prescription>> {
    const response = await api.get<ApiResponse<PageResponse<Prescription>>>('/patients/me/prescriptions', {
      params: { page, size },
    });
    return response.data.data;
  },

  async getMyExitSummaries(): Promise<ExitSummary[]> {
    const response = await api.get<ApiResponse<ExitSummary[]>>('/patients/me/exit-summaries');
    return response.data.data;
  },
};
