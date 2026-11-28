import { beforeEach, describe, expect, it } from 'vitest'
import { getLibraryMoleculeById } from '../data/molecules/molecularLibrary'
import { useWhatIfStore } from '../store/slices/whatIfSlice'
import type { Vec3 } from '../chemistry/core/molecule'

function getMolecule(id: string) {
  const molecule = getLibraryMoleculeById(id)

  if (!molecule) {
    throw new Error(`Missing test molecule: ${id}`)
  }

  return molecule
}

function positionsOf(atoms: readonly { position: Vec3 }[]): Vec3[] {
  return atoms.map((atom) => ({ ...atom.position }))
}

describe('what-if store', () => {
  beforeEach(() => {
    useWhatIfStore.getState().setMolecule('water')
  })

  it('starts with the water reference geometry', () => {
    const state = useWhatIfStore.getState()
    const reference = getMolecule('water')

    expect(state.selectedMoleculeId).toBe('water')
    expect(state.angleDegrees).toBe(104.5)
    expect(state.bondLength).toBe(0.958)
    expect(state.modifiedMolecule).toEqual(reference)
  })

  it('recomputes from the immutable reference when sliders change', () => {
    const originalReference = useWhatIfStore.getState().referenceMolecule
    const originalPositions = positionsOf(originalReference.atoms)

    useWhatIfStore.getState().setAngleDegrees(120)
    useWhatIfStore.getState().setBondLength(1.05)

    const state = useWhatIfStore.getState()
    expect(state.angleDegrees).toBe(120)
    expect(state.bondLength).toBe(1.05)
    expect(state.modifiedMolecule.geometry.bondAngles[0]?.angleDegrees).toBe(120)
    expect(state.modifiedMolecule.geometry.bondLengths[0]?.length).toBe(1.05)
    expect(state.referenceMolecule.atoms.map((atom) => atom.position)).toEqual(
      originalPositions,
    )
  })

  it('does not accumulate drift when returning to reference values', () => {
    const originalPositions = positionsOf(
      useWhatIfStore.getState().referenceMolecule.atoms,
    )

    useWhatIfStore.getState().setAngleDegrees(130)
    useWhatIfStore.getState().setBondLength(1.3)
    useWhatIfStore.getState().setAngleDegrees(104.5)
    useWhatIfStore.getState().setBondLength(0.958)

    expect(
      useWhatIfStore.getState().modifiedMolecule.atoms.map(
        (atom) => atom.position,
      ),
    ).toEqual(originalPositions)
  })

  it('restores exact reference geometry on reset', () => {
    const originalPositions = positionsOf(
      useWhatIfStore.getState().referenceMolecule.atoms,
    )

    useWhatIfStore.getState().setAngleDegrees(150)
    useWhatIfStore.getState().setBondLength(1.4)
    useWhatIfStore.getState().resetExperiment()

    const state = useWhatIfStore.getState()
    expect(state.angleDegrees).toBe(104.5)
    expect(state.bondLength).toBe(0.958)
    expect(state.modifiedMolecule.atoms.map((atom) => atom.position)).toEqual(
      originalPositions,
    )
  })

  it('resets geometry when switching molecules', () => {
    useWhatIfStore.getState().setAngleDegrees(150)
    useWhatIfStore.getState().setMolecule('carbon-dioxide')

    const state = useWhatIfStore.getState()
    expect(state.selectedMoleculeId).toBe('carbon-dioxide')
    expect(state.angleDegrees).toBe(180)
    expect(state.bondLength).toBe(1.16)
    expect(state.modifiedMolecule).toEqual(getMolecule('carbon-dioxide'))
  })
})
