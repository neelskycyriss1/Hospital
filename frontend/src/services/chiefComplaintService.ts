import api from './api';

export interface ChiefComplaint {
  id: string;
  name: string;
  description?: string;
  category?: string;
  departmentId?: string;
  departmentName?: string;
  isActive: boolean;
  displayOrder: number;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const chiefComplaintService = {
  /**
   * Get all active chief complaints
   */
  async getAllChiefComplaints(): Promise<ChiefComplaint[]> {
    const response = await api.get<ApiResponse<ChiefComplaint[]>>('/chief-complaints');
    return response.data.data;
  },

  /**
   * Get chief complaints by category
   */
  async getByCategory(category: string): Promise<ChiefComplaint[]> {
    const response = await api.get<ApiResponse<ChiefComplaint[]>>(`/chief-complaints/by-category/${category}`);
    return response.data.data;
  },

  /**
   * Get chief complaints by department
   */
  async getByDepartment(departmentId: string): Promise<ChiefComplaint[]> {
    const response = await api.get<ApiResponse<ChiefComplaint[]>>(`/chief-complaints/by-department/${departmentId}`);
    return response.data.data;
  },

  /**
   * Get all categories
   */
  async getAllCategories(): Promise<string[]> {
    const response = await api.get<ApiResponse<string[]>>('/chief-complaints/categories');
    return response.data.data;
  }
};

export default chiefComplaintService;
