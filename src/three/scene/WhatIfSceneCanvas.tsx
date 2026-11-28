import { useWhatIfStore } from '../../hooks/useAppStore'
import { SceneCanvas } from './SceneCanvas'

export function WhatIfSceneCanvas() {
  const selectedMoleculeId = useWhatIfStore((state) => state.selectedMoleculeId)
  const molecule = useWhatIfStore((state) => state.modifiedMolecule)
  const dipole = useWhatIfStore((state) => state.modifiedDipole)
  const showBondDipoles = useWhatIfStore((state) => state.showBondDipoles)
  const showPartialChargeLabels = useWhatIfStore(
    (state) => state.showPartialChargeLabels,
  )
  const showResultantDipole = useWhatIfStore(
    (state) => state.showResultantDipole,
  )
  const vectorScale = useWhatIfStore((state) => state.vectorScale)

  return (
    <SceneCanvas
      molecule={molecule}
      cameraFitKey={selectedMoleculeId}
      cameraFitMolecule={molecule}
      dipoleVisualization={{
        molecule,
        dipole,
        showBondDipoles,
        showPartialChargeLabels,
        showResultantDipole,
        vectorScale,
      }}
    />
  )
}
