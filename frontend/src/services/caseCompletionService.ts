import api from './api';
import { ApiResponse, CaseCompletionResponse, CompleteCaseRequest } from '../types';

export const caseCompletionService = {
  async completeCase(appointmentId: string, request: CompleteCaseRequest): Promise<CaseCompletionResponse> {
    const response = await api.post<ApiResponse<CaseCompletionResponse>>(
      `/appointments/${appointmentId}/complete-case`,
      request
    );
    return response.data.data;
  },
};
