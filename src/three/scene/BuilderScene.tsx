import type { Molecule, Vec3 } from '../../chemistry/core/molecule'
import type { BuilderMode } from '../../types/builder'
import type { RenderingMode } from '../../types/viewer'
import { SceneControls } from '../controls/SceneControls'
import { BuilderPlacementPlane } from './BuilderPlacementPlane'
import { LabEnvironment } from './LabEnvironment'
import { MoleculeRenderer } from './MoleculeRenderer'

interface BuilderSceneProps {
  molecule: Molecule
  mode: BuilderMode
  renderingMode: RenderingMode
  selectedAtomId: string | null
  selectedBondId: string | null
  pendingAtomId: string | null
  onAtomSelect: (atomId: string) => void
  onBondSelect: (bondId: string) => void
  onAtomMove: (atomId: string, position: Vec3) => void
  onAtomMoveStart: () => void
  onAtomMoveEnd: () => void
  onPlaceAtom: (position: Vec3) => void
  onClearSelection: () => void
}

export function BuilderScene({
  molecule,
  mode,
  renderingMode,
  selectedAtomId,
  selectedBondId,
  pendingAtomId,
  onAtomSelect,
  onBondSelect,
  onAtomMove,
  onAtomMoveStart,
  onAtomMoveEnd,
  onPlaceAtom,
  onClearSelection,
}: BuilderSceneProps) {
  return (
    <>
      <LabEnvironment groundY={-0.04} gridSize={30} gridDivisions={30} />
      <BuilderPlacementPlane
        mode={mode}
        onPlace={onPlaceAtom}
        onClear={onClearSelection}
      />
      <MoleculeRenderer
        molecule={molecule}
        renderingMode={renderingMode}
        selectedAtomId={selectedAtomId}
        pendingAtomId={pendingAtomId}
        selectedBondId={selectedBondId}
        onAtomSelect={onAtomSelect}
        onBondSelect={onBondSelect}
        movableAtomId={mode === 'select' ? selectedAtomId : null}
        onAtomMove={onAtomMove}
        onAtomMoveStart={onAtomMoveStart}
        onAtomMoveEnd={onAtomMoveEnd}
      />
      <SceneControls resetToken={0} />
    </>
  )
}
