import { create } from 'zustand';
import api from '../services/api';
import { configService, FeatureConfigDTO } from '../services/configService';

interface FeatureConfigState {
  features: FeatureConfigDTO | null;
  loaded: boolean;
  /** Hospital name from settings, used in sidebar */
  hospitalName: string;
  loadFeatures: () => Promise<void>;
  /** Active modules for conditional UI (lab, pharmacy, lcd, scratchpad) */
  activeModules: {
    lab: boolean;
    pharmacy: boolean;
    lcd: boolean;
    scratchpad: boolean;
  };
}

export const useFeatureConfigStore = create<FeatureConfigState>((set) => ({
  features: null,
  loaded: false,
  hospitalName: 'Hospital Management',
  activeModules: {
    lab: true,
    pharmacy: true,
    lcd: true,
    scratchpad: true,
  },
  loadFeatures: async () => {
    try {
      const dto = await configService.getFeatures();
      set({
        features: dto,
        loaded: true,
        activeModules: {
          lab: dto.labEnabled,
          pharmacy: dto.pharmacyEnabled,
          lcd: dto.lcdDisplayEnabled,
          scratchpad: dto.scratchpadEnabled,
        },
      });
      try {
        const settingsResp = await api.get<{ data?: { settingKey: string; settingValue: string }[] }>('/admin/settings');
        const settings = settingsResp.data?.data ?? [];
        const nameSetting = settings.find((s: { settingKey: string }) => s.settingKey === 'hospital_name');
        if (nameSetting && nameSetting.settingValue) {
          set({ hospitalName: nameSetting.settingValue });
        }
      } catch {
        // Non-admin users: keep default; admin fetch failed: keep default
      }
    } catch {
      set({ loaded: true, activeModules: { lab: true, pharmacy: true, lcd: true, scratchpad: true } });
    }
  },
}));
