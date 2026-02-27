import api from './api';
import { ApiResponse, Department } from '../types';

export const departmentService = {
  async getAllDepartments(): Promise<Department[]> {
    const response = await api.get<ApiResponse<Department[]>>('/departments');
    return response.data.data;
  },

  async getDepartmentById(id: string): Promise<Department> {
    const response = await api.get<ApiResponse<Department>>(`/departments/${id}`);
    return response.data.data;
  },

  async getDepartmentsByFloor(floor: number): Promise<Department[]> {
    const response = await api.get<ApiResponse<Department[]>>(`/departments/floor/${floor}`);
    return response.data.data;
  },
};
