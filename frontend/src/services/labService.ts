import api from './api';
import { ApiResponse, CreateLabOrderRequest, LabOrder, LabResult, LabTestType, PageResponse, PatientAttachment } from '../types';

export interface LabStats {
  pendingCount: number;
  sampleCollectedCount: number;
  processingCount: number;
  completedTodayCount: number;
  totalPendingCount: number;
}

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

  async attachFiles(orderId: string, files: File[]): Promise<PatientAttachment[]> {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    const response = await api.post<ApiResponse<PatientAttachment[]>>(
      `/lab/orders/${orderId}/attach`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return response.data.data;
  },

  async getOrderAttachments(orderId: string): Promise<PatientAttachment[]> {
    const response = await api.get<ApiResponse<PatientAttachment[]>>(
      `/lab/orders/${orderId}/attachments`
    );
    return response.data.data;
  },

  async deleteOrderAttachment(attachmentId: string): Promise<void> {
    await api.delete(`/lab/orders/attachments/${attachmentId}`);
  },

  async getCompletedOrders(page = 0, size = 20): Promise<PageResponse<LabOrder>> {
    const response = await api.get<ApiResponse<PageResponse<LabOrder>>>('/lab/completed-orders', {
      params: { page, size },
    });
    return response.data.data;
  },

  async getAllOrders(page = 0, size = 50): Promise<PageResponse<LabOrder>> {
    const response = await api.get<ApiResponse<PageResponse<LabOrder>>>('/lab/all-orders', {
      params: { page, size },
    });
    return response.data.data;
  },

  async getLabStats(): Promise<LabStats> {
    const response = await api.get<ApiResponse<LabStats>>('/lab/stats');
    return response.data.data;
  },
};
