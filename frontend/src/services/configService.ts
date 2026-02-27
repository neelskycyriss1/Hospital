import api from './api';
import { ApiResponse } from '../types';

export interface FeatureConfigDTO {
  labEnabled: boolean;
  pharmacyEnabled: boolean;
  scratchpadEnabled: boolean;
  lcdDisplayEnabled: boolean;
  infrastructureAutomationEnabled: boolean;
  profileSectionDentalCharting: boolean;
  profileSectionVitalSigns: boolean;
  profileSectionGynicHistory: boolean;
  extra?: Record<string, boolean>;
}

export const configService = {
  async getFeatures(): Promise<FeatureConfigDTO> {
    const { data } = await api.get<ApiResponse<FeatureConfigDTO>>('/config/features');
    return data.data;
  },
};
