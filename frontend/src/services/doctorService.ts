import api from './api';
import { ApiResponse, DepartmentTreatmentTemplate, Doctor, PageResponse, TimeSlot } from '../types';

export const doctorService = {
  async getAllDoctors(page = 0, size = 20): Promise<PageResponse<Doctor>> {
    const response = await api.get<ApiResponse<PageResponse<Doctor>>>('/doctors', {
      params: { page, size },
    });
    return response.data.data;
  },

  async getDoctorById(id: string): Promise<Doctor> {
    const response = await api.get<ApiResponse<Doctor>>(`/doctors/${id}`);
    return response.data.data;
  },

  async getAvailableDoctors(): Promise<Doctor[]> {
    const response = await api.get<ApiResponse<Doctor[]>>('/doctors/available');
    return response.data.data;
  },

  async getDoctorsByDepartment(departmentId: string): Promise<Doctor[]> {
    const response = await api.get<ApiResponse<Doctor[]>>(`/doctors/department/${departmentId}`);
    return response.data.data;
  },

  async searchDoctors(query: string, page = 0, size = 20): Promise<PageResponse<Doctor>> {
    const response = await api.get<ApiResponse<PageResponse<Doctor>>>('/doctors/search', {
      params: { query, page, size },
    });
    return response.data.data;
  },

  async getAvailableSlots(doctorId: string, date: string): Promise<TimeSlot[]> {
    const response = await api.get<ApiResponse<TimeSlot[]>>(`/doctors/${doctorId}/slots`, {
      params: { date },
    });
    return response.data.data;
  },

  async getCurrentDoctor(): Promise<Doctor> {
    const response = await api.get<ApiResponse<Doctor>>('/doctors/me');
    return response.data.data;
  },

  async getDepartmentTreatmentTemplates(departmentId: string): Promise<DepartmentTreatmentTemplate[]> {
    const response = await api.get<ApiResponse<DepartmentTreatmentTemplate[]>>(
      `/doctors/departments/${departmentId}/treatment-templates`
    );
    return response.data.data;
  },
};
