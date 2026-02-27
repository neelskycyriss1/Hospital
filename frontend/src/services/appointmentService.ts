import api from './api';
import { ApiResponse, Appointment, BookAppointmentRequest, PageResponse } from '../types';

export const appointmentService = {
  async bookAppointment(data: BookAppointmentRequest): Promise<Appointment> {
    const response = await api.post<ApiResponse<Appointment>>('/appointments', data);
    return response.data.data;
  },

  async getAppointmentById(id: string): Promise<Appointment> {
    const response = await api.get<ApiResponse<Appointment>>(`/appointments/${id}`);
    return response.data.data;
  },

  async getMyAppointments(page = 0, size = 20): Promise<PageResponse<Appointment>> {
    const response = await api.get<ApiResponse<PageResponse<Appointment>>>('/appointments/my', {
      params: { page, size },
    });
    return response.data.data;
  },

  async getDoctorAppointments(doctorId: string, page = 0, size = 20): Promise<PageResponse<Appointment>> {
    const response = await api.get<ApiResponse<PageResponse<Appointment>>>(`/appointments/doctor/${doctorId}`, {
      params: { page, size },
    });
    return response.data.data;
  },

  async getDoctorAppointmentsForDate(doctorId: string, date: string): Promise<Appointment[]> {
    const response = await api.get<ApiResponse<Appointment[]>>(`/appointments/doctor/${doctorId}/date/${date}`);
    return response.data.data;
  },

  async checkIn(appointmentId: string): Promise<Appointment> {
    const response = await api.post<ApiResponse<Appointment>>(`/appointments/${appointmentId}/check-in`);
    return response.data.data;
  },

  async cancelAppointment(appointmentId: string, reason?: string): Promise<Appointment> {
    const response = await api.post<ApiResponse<Appointment>>(`/appointments/${appointmentId}/cancel`, null, {
      params: { reason },
    });
    return response.data.data;
  },

  async startConsultation(appointmentId: string): Promise<Appointment> {
    const response = await api.post<ApiResponse<Appointment>>(`/appointments/${appointmentId}/start-consultation`);
    return response.data.data;
  },

  async completeConsultation(appointmentId: string, notes?: string): Promise<Appointment> {
    const response = await api.post<ApiResponse<Appointment>>(`/appointments/${appointmentId}/complete-consultation`, null, {
      params: { notes },
    });
    return response.data.data;
  },

  async markNoShow(appointmentId: string, reason?: string): Promise<Appointment> {
    const response = await api.post<ApiResponse<Appointment>>(`/appointments/${appointmentId}/no-show`, null, {
      params: { reason },
    });
    return response.data.data;
  },

  async getAdminUpcomingAppointments(): Promise<Appointment[]> {
    const response = await api.get<ApiResponse<Appointment[]>>('/appointments/admin/upcoming');
    return response.data.data;
  },

  async getAdminTodayScheduled(): Promise<Appointment[]> {
    const response = await api.get<ApiResponse<Appointment[]>>('/appointments/admin/today-scheduled');
    return response.data.data;
  },

  async scheduleFollowUp(
    patientId: string,
    followUpDate: string,
    startTime: string,
    currentAppointmentId?: string,
    reason?: string
  ): Promise<Appointment> {
    const params = new URLSearchParams({
      patientId,
      followUpDate,
      startTime,
    });
    if (currentAppointmentId) params.append('currentAppointmentId', currentAppointmentId);
    if (reason) params.append('reason', reason);
    const response = await api.post<ApiResponse<Appointment>>(`/appointments/follow-up?${params}`);
    return response.data.data;
  },
};
