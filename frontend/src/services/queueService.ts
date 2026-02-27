import api from './api';
import { ApiResponse, QueueEntry } from '../types';

export const queueService = {
  async getMyQueueStatus(): Promise<QueueEntry> {
    const response = await api.get<ApiResponse<QueueEntry>>('/queue/my-status');
    return response.data.data;
  },

  async getDoctorQueue(doctorId: string): Promise<QueueEntry[]> {
    const response = await api.get<ApiResponse<QueueEntry[]>>(`/queue/doctor/${doctorId}`);
    return response.data.data;
  },

  async getDoctorWaitingQueue(doctorId: string): Promise<QueueEntry[]> {
    const response = await api.get<ApiResponse<QueueEntry[]>>(`/queue/doctor/${doctorId}/waiting`);
    return response.data.data;
  },

  async getDepartmentQueue(departmentId: string): Promise<QueueEntry[]> {
    const response = await api.get<ApiResponse<QueueEntry[]>>(`/queue/department/${departmentId}`);
    return response.data.data;
  },

  async callNextPatient(): Promise<QueueEntry> {
    const response = await api.post<ApiResponse<QueueEntry>>('/queue/doctor/call-next');
    return response.data.data;
  },

  async callPatient(queueId: string): Promise<QueueEntry> {
    const response = await api.post<ApiResponse<QueueEntry>>(`/queue/${queueId}/call`);
    return response.data.data;
  },

  async startConsultation(queueId: string): Promise<QueueEntry> {
    const response = await api.post<ApiResponse<QueueEntry>>(`/queue/${queueId}/start-consultation`);
    return response.data.data;
  },

  async completeConsultation(queueId: string, notes?: string): Promise<QueueEntry> {
    const response = await api.post<ApiResponse<QueueEntry>>(`/queue/${queueId}/complete`, null, {
      params: { notes },
    });
    return response.data.data;
  },

  async skipPatient(queueId: string, reason?: string): Promise<QueueEntry> {
    const response = await api.post<ApiResponse<QueueEntry>>(`/queue/${queueId}/skip`, null, {
      params: { reason },
    });
    return response.data.data;
  },
  async patientNotAvailable(queueId: string): Promise<QueueEntry> {
    const response = await api.post<ApiResponse<QueueEntry>>(`/queue/${queueId}/patient-not-available`);
    return response.data.data;
  },
  async getWaitingCount(doctorId: string): Promise<number> {
    const response = await api.get<ApiResponse<number>>(`/queue/doctor/${doctorId}/waiting-count`);
    return response.data.data;
  },

  async getAdminQueue(date?: string): Promise<QueueEntry[]> {
    const response = await api.get<ApiResponse<QueueEntry[]>>('/queue/admin', {
      params: date ? { date } : undefined,
    });
    return response.data.data;
  },
};
