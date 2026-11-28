import { beforeEach, describe, expect, it } from 'vitest'
import { useWhatIfStore } from '../store/slices/whatIfSlice'

describe('what-if substitution store', () => {
  beforeEach(() => {
    useWhatIfStore.getState().setMolecule('water')
  })

  it('applies a structural substitution and recalculates dependencies', () => {
    const referenceDipole = useWhatIfStore.getState().referenceDipole

    useWhatIfStore.getState().applySubstitution('water-to-hydrogen-sulfide')

    const state = useWhatIfStore.getState()
    expect(state.experimentMode).toBe('substitution')
    expect(state.activeSubstitution?.definitionId).toBe('water-to-hydrogen-sulfide')
    expect(state.modifiedMolecule.formula).toBe('H₂S')
    expect(state.modifiedMolecule.molecularWeight).toBeCloseTo(34.076, 3)
    expect(state.modifiedDipole).not.toBe(referenceDipole)
    expect(state.referenceMolecule.formula).toBe('H₂O')
  })

  it('undoes the last substitution', () => {
    useWhatIfStore.getState().applySubstitution('water-to-hydrogen-sulfide')
    useWhatIfStore.getState().undoSubstitution()

    const state = useWhatIfStore.getState()
    expect(state.modifiedMolecule.formula).toBe('H₂O')
    expect(state.activeSubstitution).toBeNull()
  })

  it('restores the original molecule and clears substitution state', () => {
    useWhatIfStore.getState().applySubstitution('water-to-hydrogen-sulfide')
    useWhatIfStore.getState().restoreOriginal()

    const state = useWhatIfStore.getState()
    expect(state.modifiedMolecule.formula).toBe('H₂O')
    expect(state.modifiedMolecule).toEqual(state.referenceMolecule)
    expect(state.activeSubstitution).toBeNull()
    expect(state.experimentMode).toBe('geometry')
  })

  it('clears substitution state when switching reference molecules', () => {
    useWhatIfStore.getState().applySubstitution('water-to-hydrogen-sulfide')
    useWhatIfStore.getState().setMolecule('methane')

    const state = useWhatIfStore.getState()
    expect(state.modifiedMolecule.formula).toBe('CH₄')
    expect(state.activeSubstitution).toBeNull()
  })

  it('clears substitution state when switching to geometry mode', () => {
    useWhatIfStore.getState().applySubstitution('water-to-hydrogen-sulfide')
    useWhatIfStore.getState().setExperimentMode('geometry')

    const state = useWhatIfStore.getState()
    expect(state.modifiedMolecule.formula).toBe('H₂O')
    expect(state.activeSubstitution).toBeNull()
  })
})
