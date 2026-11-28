import { create } from 'zustand'
import { DEFAULT_ACTIVE_MODULE, type LabModuleId } from '../../types/app'

interface UiState {
  activeModule: LabModuleId
  areSidebarLabelsVisible: boolean
  setActiveModule: (activeModule: LabModuleId) => void
  toggleSidebarLabels: () => void
}

export const useUiStore = create<UiState>((set) => ({
  activeModule: DEFAULT_ACTIVE_MODULE,
  areSidebarLabelsVisible: true,
  setActiveModule: (activeModule) => set({ activeModule }),
  toggleSidebarLabels: () =>
    set((state) => ({ areSidebarLabelsVisible: !state.areSidebarLabelsVisible })),
}))
