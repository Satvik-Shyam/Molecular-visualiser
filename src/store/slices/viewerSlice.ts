import { create } from 'zustand'
import { methane } from '../../data/molecules/methane'
import type { LibraryMolecule } from '../../types/molecularLibrary'
import type { RenderingMode } from '../../types/viewer'

interface ViewerState {
  activeMolecule: LibraryMolecule
  renderingMode: RenderingMode
  selectedAtomId: string | null
  cameraResetToken: number
  setActiveMolecule: (molecule: LibraryMolecule) => void
  setRenderingMode: (renderingMode: RenderingMode) => void
  selectAtom: (atomId: string) => void
  clearSelection: () => void
  resetCamera: () => void
}

export const useViewerStore = create<ViewerState>((set) => ({
  activeMolecule: methane,
  renderingMode: 'ball-and-stick',
  selectedAtomId: null,
  cameraResetToken: 0,
  setActiveMolecule: (activeMolecule) =>
    set((state) => ({
      activeMolecule,
      selectedAtomId: null,
      cameraResetToken: state.cameraResetToken + 1,
    })),
  setRenderingMode: (renderingMode) => set({ renderingMode }),
  selectAtom: (selectedAtomId) => set({ selectedAtomId }),
  clearSelection: () => set({ selectedAtomId: null }),
  resetCamera: () =>
    set((state) => ({ cameraResetToken: state.cameraResetToken + 1 })),
}))
