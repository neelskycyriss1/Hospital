import api from './api';
import { ApiResponse, CaseReassignment } from '../types';

export interface ReassignCaseRequest {
  appointmentId: string;
  toDoctorId: string;
  reason: string;
}

export interface SendBackRequest {
  notes: string;
}

export const caseReassignmentService = {
  async reassignCase(request: ReassignCaseRequest): Promise<CaseReassignment> {
    const response = await api.post<ApiResponse<CaseReassignment>>('/doctor/case-reassignment', request);
    return response.data.data;
  },

  async getMyReferredOutCases(): Promise<CaseReassignment[]> {
    const response = await api.get<ApiResponse<CaseReassignment[]>>('/doctor/case-reassignment/my-referred-out');
    return response.data.data;
  },

  async getReferredToMe(): Promise<CaseReassignment[]> {
    const response = await api.get<ApiResponse<CaseReassignment[]>>('/doctor/case-reassignment/referred-to-me');
    return response.data.data;
  },

  async sendBackToFirstDoctor(referredAppointmentId: string, request: SendBackRequest): Promise<void> {
    await api.post<ApiResponse<void>>(
      `/doctor/case-reassignment/referred/${referredAppointmentId}/send-back`,
      request
    );
  },

  async getBySourceAppointmentId(sourceAppointmentId: string): Promise<CaseReassignment | null> {
    const response = await api.get<ApiResponse<CaseReassignment>>(
      `/doctor/case-reassignment/by-source-appointment/${sourceAppointmentId}`
    );
    return response.data.data ?? null;
  },

  async getByReferredAppointmentId(referredAppointmentId: string): Promise<CaseReassignment | null> {
    const response = await api.get<ApiResponse<CaseReassignment>>(
      `/doctor/case-reassignment/by-referred-appointment/${referredAppointmentId}`
    );
    return response.data.data ?? null;
  },
};
