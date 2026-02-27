import api from './api';
import { ApiResponse, CreatePaymentRequest, PageResponse, Payment } from '../types';

export const paymentService = {
  async createPayment(data: CreatePaymentRequest): Promise<Payment> {
    const response = await api.post<ApiResponse<Payment>>('/payments', data);
    return response.data.data;
  },

  async processPayment(paymentId: string, transactionId: string): Promise<Payment> {
    const response = await api.post<ApiResponse<Payment>>(`/payments/${paymentId}/process`, null, {
      params: { transactionId },
    });
    return response.data.data;
  },

  async getPaymentById(id: string): Promise<Payment> {
    const response = await api.get<ApiResponse<Payment>>(`/payments/${id}`);
    return response.data.data;
  },

  async getMyPayments(page = 0, size = 20): Promise<PageResponse<Payment>> {
    const response = await api.get<ApiResponse<PageResponse<Payment>>>('/payments/my', {
      params: { page, size },
    });
    return response.data.data;
  },

  async getMyPendingPayments(): Promise<Payment[]> {
    const response = await api.get<ApiResponse<Payment[]>>('/payments/my/pending');
    return response.data.data;
  },
};
