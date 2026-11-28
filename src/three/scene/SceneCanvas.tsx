import { Canvas } from '@react-three/fiber'
import type { ReactNode } from 'react'
import type { Molecule } from '../../chemistry/core/molecule'
import { useViewerStore } from '../../hooks/useAppStore'
import type { DipoleVisualizationData } from './DipoleVisualization'
import type { CameraOrientation } from '../../types/viewer'
import type {
  ReactionAtomVisualState,
  ReactionBondVisualState,
} from '../../types/reaction'
import { MoleculeScene } from './MoleculeScene'

interface SceneCanvasProps {
  molecule?: Molecule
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
  sceneChildren?: ReactNode
}

export function SceneCanvas({
  molecule,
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
  sceneChildren,
}: SceneCanvasProps) {
  const activeMolecule = useViewerStore((state) => state.activeMolecule)
  const renderingMode = useViewerStore((state) => state.renderingMode)
  const viewerSelectedAtomId = useViewerStore((state) => state.selectedAtomId)
  const cameraResetToken = useViewerStore((state) => state.cameraResetToken)
  const selectAtom = useViewerStore((state) => state.selectAtom)
  const clearSelection = useViewerStore((state) => state.clearSelection)
  const selectedAtomId = molecule ? null : viewerSelectedAtomId

  return (
    <Canvas
      className="h-full w-full"
      camera={{ position: [4.2, 3.2, 5.4], fov: 42, near: 0.1, far: 100 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      shadows
      onPointerMissed={clearSelection}
    >
      <MoleculeScene
        molecule={molecule ?? activeMolecule}
        renderingMode={renderingMode}
        selectedAtomId={selectedAtomId}
        cameraResetToken={cameraResetToken}
        onAtomSelect={selectAtom}
        dipoleVisualization={dipoleVisualization}
        cameraFitKey={cameraFitKey}
        cameraFitMolecule={cameraFitMolecule}
        cameraFitRadius={cameraFitRadius}
        cameraSyncEnabled={cameraSyncEnabled}
        cameraSyncPose={cameraSyncPose}
        onCameraSyncPoseChange={onCameraSyncPoseChange}
        atomHighlights={atomHighlights}
        bondHighlights={bondHighlights}
        bondOpacity={bondOpacity}
      />
      {sceneChildren}
    </Canvas>
  )
}
