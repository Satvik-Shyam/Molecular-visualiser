import { Canvas } from '@react-three/fiber'
import { useBuilderStore } from '../../hooks/useAppStore'
import { BuilderScene } from './BuilderScene'

export function BuilderSceneCanvas() {
  const molecule = useBuilderStore((state) => state.molecule)
  const mode = useBuilderStore((state) => state.mode)
  const selectedAtomId = useBuilderStore((state) => state.selectedAtomId)
  const selectedBondId = useBuilderStore((state) => state.selectedBondId)
  const firstBondAtomId = useBuilderStore((state) => state.firstBondAtomId)
  const selectAtom = useBuilderStore((state) => state.selectAtom)
  const selectBond = useBuilderStore((state) => state.selectBond)
  const clearSelection = useBuilderStore((state) => state.clearSelection)
  const addAtomAt = useBuilderStore((state) => state.addAtomAt)
  const moveAtomById = useBuilderStore((state) => state.moveAtomById)
  const beginAtomMove = useBuilderStore((state) => state.beginAtomMove)
  const endAtomMove = useBuilderStore((state) => state.endAtomMove)

  return (
    <Canvas
      className="h-full w-full"
      camera={{ position: [4.5, 3.6, 5.8], fov: 42, near: 0.1, far: 100 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      shadows
      onPointerMissed={clearSelection}
    >
      <BuilderScene
        molecule={molecule}
        mode={mode}
        renderingMode="ball-and-stick"
        selectedAtomId={selectedAtomId}
        selectedBondId={selectedBondId}
        pendingAtomId={firstBondAtomId}
        onAtomSelect={selectAtom}
        onBondSelect={selectBond}
        onAtomMove={moveAtomById}
        onAtomMoveStart={beginAtomMove}
        onAtomMoveEnd={endAtomMove}
        onPlaceAtom={addAtomAt}
        onClearSelection={clearSelection}
      />
    </Canvas>
  )
}
