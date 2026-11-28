import type { Molecule } from '../../chemistry/core/molecule'
import type {
  CameraOrientation,
  RenderingMode,
} from '../../types/viewer'
import type {
  ReactionAtomVisualState,
  ReactionBondVisualState,
} from '../../types/reaction'
import { SceneControls } from '../controls/SceneControls'
import {
  DipoleVisualization,
  type DipoleVisualizationData,
} from './DipoleVisualization'
import { LabEnvironment } from './LabEnvironment'
import { MoleculeRenderer } from './MoleculeRenderer'

interface MoleculeSceneProps {
  molecule: Molecule
  renderingMode: RenderingMode
  selectedAtomId: string | null
  cameraResetToken: number
  onAtomSelect: (atomId: string) => void
  dipoleVisualization?: DipoleVisualizationData
  cameraFitKey?: string
  cameraFitMolecule?: Molecule
  cameraFitRadius?: number
  cameraSyncEnabled?: boolean
  cameraSyncPose?: CameraOrientation | null
  onCameraSyncPoseChange?: (pose: CameraOrientation) => void
  atomHighlights?: Readonly<Record<string, ReactionAtomVisualState>>
  bondHighlights?: Readonly<Record<string, ReactionBondVisualState>>
  bondOpacity?: Readonly<Record<string, number>>
}

export function MoleculeScene({
  molecule,
  renderingMode,
  selectedAtomId,
  cameraResetToken,
  onAtomSelect,
  dipoleVisualization,
  cameraFitKey,
  cameraFitMolecule,
  cameraFitRadius,
  cameraSyncEnabled,
  cameraSyncPose,
  onCameraSyncPoseChange,
  atomHighlights,
  bondHighlights,
  bondOpacity,
}: MoleculeSceneProps) {
  return (
    <>
      <LabEnvironment />
      <MoleculeRenderer
        molecule={molecule}
        renderingMode={renderingMode}
        selectedAtomId={selectedAtomId}
        onAtomSelect={onAtomSelect}
        atomHighlights={atomHighlights}
        bondHighlights={bondHighlights}
        bondOpacity={bondOpacity}
      />
      {dipoleVisualization && <DipoleVisualization {...dipoleVisualization} />}
      <SceneControls
        resetToken={cameraResetToken}
        fitKey={cameraFitKey}
        fitMolecule={cameraFitKey ? cameraFitMolecule ?? molecule : undefined}
        fitRadius={cameraFitRadius}
        dipoleVisualization={dipoleVisualization}
        syncEnabled={cameraSyncEnabled}
        syncPose={cameraSyncPose}
        onSyncPoseChange={onCameraSyncPoseChange}
      />
    </>
  )
}
