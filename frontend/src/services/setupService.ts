import api from './api';
import { ApiResponse } from '../types';

export interface SetupStatusDTO {
  setupCompleted: boolean;
  currentStep?: number;
}

export interface BranchInfoDTO {
  name: string;
  address?: string;
  contact?: string;
}

export interface SetupStep1Request {
  hospitalType: string;
  hospitalName: string;
  totalBranches: number;
}

export interface SetupStep2Request {
  branches: BranchInfoDTO[];
}

export interface SetupStep3Request {
  revisitWaiverDays: number;
  registrationFields?: string[];
}

export interface SetupStep4Request {
  newRegistrationFee: number;
  revisitFee: number;
  emergencyFee: number;
  priorityFee: number;
}

export interface DepartmentInputDTO {
  name: string;
  description?: string;
  floorNumber?: number;
}

export interface ChiefComplaintInputDTO {
  name: string;
  description?: string;
  category?: string;
  departmentIndex?: number;
  displayOrder?: number;
}

export interface SetupStep5Request {
  departments: DepartmentInputDTO[];
  chiefComplaints: ChiefComplaintInputDTO[];
}

const BASE = '/admin/setup';

export const setupService = {
  async getStatus(): Promise<SetupStatusDTO> {
    const { data } = await api.get<ApiResponse<SetupStatusDTO>>(`${BASE}/status`);
    return data.data;
  },

  async submitStep1(payload: SetupStep1Request): Promise<void> {
    await api.post<ApiResponse<null>>(`${BASE}/step/1`, payload);
  },

  async submitStep2(payload: SetupStep2Request): Promise<void> {
    await api.post<ApiResponse<null>>(`${BASE}/step/2`, payload);
  },

  async submitStep3(payload: SetupStep3Request): Promise<void> {
    await api.post<ApiResponse<null>>(`${BASE}/step/3`, payload);
  },

  async submitStep4(payload: SetupStep4Request): Promise<void> {
    await api.post<ApiResponse<null>>(`${BASE}/step/4`, payload);
  },

  async submitStep5(payload: SetupStep5Request): Promise<void> {
    await api.post<ApiResponse<null>>(`${BASE}/step/5`, payload);
  },

  async complete(): Promise<void> {
    await api.post<ApiResponse<null>>(`${BASE}/complete`);
  },

  async getBranches(): Promise<BranchInfoDTO[]> {
    const { data } = await api.get<ApiResponse<BranchInfoDTO[]>>(`${BASE}/branches`);
    return data.data;
  },
};
