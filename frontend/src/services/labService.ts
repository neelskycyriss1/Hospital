import api from './api';
import { ApiResponse, CreateLabOrderRequest, LabOrder, LabResult, LabTestType, PageResponse } from '../types';

export const labService = {
  async createLabOrder(data: CreateLabOrderRequest): Promise<LabOrder> {
    const response = await api.post<ApiResponse<LabOrder>>('/lab-orders', data);
    return response.data.data;
  },

  async getTestTypes(): Promise<LabTestType[]> {
    const response = await api.get<ApiResponse<LabTestType[]>>('/lab-orders/test-types');
    return response.data.data;
  },

  async getLabOrderById(id: string): Promise<LabOrder> {
    const response = await api.get<ApiResponse<LabOrder>>(`/lab-orders/${id}`);
    return response.data.data;
  },

  async getLabOrderByNumber(orderNumber: string): Promise<LabOrder> {
    const response = await api.get<ApiResponse<LabOrder>>(`/lab-orders/number/${orderNumber}`);
    return response.data.data;
  },

  async getMyLabOrders(page = 0, size = 20): Promise<PageResponse<LabOrder>> {
    const response = await api.get<ApiResponse<PageResponse<LabOrder>>>('/lab-orders/my', {
      params: { page, size },
    });
    return response.data.data;
  },

  async getPatientLabOrders(patientId: string, page = 0, size = 20): Promise<PageResponse<LabOrder>> {
    const response = await api.get<ApiResponse<PageResponse<LabOrder>>>(`/lab-orders/patient/${patientId}`, {
      params: { page, size },
    });
    return response.data.data;
  },

  async getPendingOrders(page = 0, size = 20): Promise<PageResponse<LabOrder>> {
    const response = await api.get<ApiResponse<PageResponse<LabOrder>>>('/lab-orders/pending', {
      params: { page, size },
    });
    return response.data.data;
  },

  async getMyLabResults(): Promise<LabResult[]> {
    const response = await api.get<ApiResponse<LabResult[]>>('/lab-orders/my/results');
    return response.data.data;
  },

  async getPatientLabResults(patientId: string): Promise<LabResult[]> {
    const response = await api.get<ApiResponse<LabResult[]>>(`/lab-orders/patient/${patientId}/results`);
    return response.data.data;
  },

  async collectSample(orderId: string): Promise<LabOrder> {
    const response = await api.post<ApiResponse<LabOrder>>(`/lab/orders/${orderId}/collect-sample`);
    return response.data.data;
  },

  async submitResult(data: {
    labOrderItemId: string;
    resultValue?: string;
    resultUnit?: string;
    referenceRange?: string;
    isAbnormal?: boolean;
    interpretation?: string;
    fileUrl?: string;
    fileType?: string;
  }): Promise<LabResult> {
    const response = await api.post<ApiResponse<LabResult>>('/lab/results', data);
    return response.data.data;
  },
};
