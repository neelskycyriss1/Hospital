import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UiState {
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  highContrast: boolean;
  toggleHighContrast: () => void;
  recentTabsByUser: Record<string, string[]>;
  getRecentTabs: (userId?: string) => string[];
  addRecentTab: (path: string, userId?: string) => void;
  removeRecentTab: (path: string, userId?: string) => void;
  clearRecentTabs: (userId?: string) => void;
}

export const useUiStore = create<UiState>()(
  persist(
    (set, get) => ({
      sidebarCollapsed: false,
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      highContrast: false,
      toggleHighContrast: () => set((s) => ({ highContrast: !s.highContrast })),
      recentTabsByUser: {},
      getRecentTabs: (userId?: string) => {
        if (!userId) return [];
        return get().recentTabsByUser[userId] ?? [];
      },
      addRecentTab: (path: string, userId?: string) => {
        if (!userId) return;
        const byUser = { ...get().recentTabsByUser };
        const tabs = (byUser[userId] ?? []).filter((t) => t !== path);
        tabs.unshift(path);
        byUser[userId] = tabs.slice(0, 15);
        set({ recentTabsByUser: byUser });
      },
      removeRecentTab: (path: string, userId?: string) => {
        if (!userId) return;
        const byUser = { ...get().recentTabsByUser };
        byUser[userId] = (byUser[userId] ?? []).filter((t) => t !== path);
        set({ recentTabsByUser: byUser });
      },
      clearRecentTabs: (userId?: string) => {
        if (!userId) return;
        const byUser = { ...get().recentTabsByUser };
        delete byUser[userId];
        set({ recentTabsByUser: byUser });
      },
    }),
    {
      name: 'hospital-ui',
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        highContrast: state.highContrast,
        recentTabsByUser: state.recentTabsByUser,
      }),
    }
  )
);
