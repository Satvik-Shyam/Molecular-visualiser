import { createElement } from 'react'
import { describe, expect, it } from 'vitest'
import { MOLECULAR_LIBRARY } from '../data/molecules/molecularLibrary'
import { useViewerStore } from '../hooks/useAppStore'
import { MoleculeScene } from '../three/scene/MoleculeScene'

describe('molecular library viewer integration', () => {
  it('loads every library molecule into the existing scene data path', () => {
    for (const molecule of MOLECULAR_LIBRARY) {
      const previousToken = useViewerStore.getState().cameraResetToken

      useViewerStore.getState().setActiveMolecule(molecule)

      const state = useViewerStore.getState()
      const sceneElement = createElement(MoleculeScene, {
        molecule: state.activeMolecule,
        renderingMode: state.renderingMode,
        selectedAtomId: state.selectedAtomId,
        cameraResetToken: state.cameraResetToken,
        onAtomSelect: state.selectAtom,
      })

      expect(state.activeMolecule).toBe(molecule)
      expect(state.selectedAtomId).toBeNull()
      expect(state.cameraResetToken).toBe(previousToken + 1)
      expect(sceneElement.type).toBe(MoleculeScene)
      expect(sceneElement.props.molecule).toBe(molecule)
    }
  })
})
