import { beforeEach, describe, expect, it } from 'vitest'
import { useWhatIfStore } from '../store/slices/whatIfSlice'
import { DIPOLE_ZERO_TOLERANCE } from '../types/dipole'

describe('what-if dipole store', () => {
  beforeEach(() => {
    useWhatIfStore.getState().setMolecule('water')
  })

  it('calculates reference and modified dipoles on switch', () => {
    const state = useWhatIfStore.getState()

    expect(state.referenceDipole.polar).toBe(true)
    expect(state.modifiedDipole.polar).toBe(true)
    expect(state.modifiedDipole.magnitude).toBeCloseTo(
      state.referenceDipole.magnitude,
      9,
    )
  })

  it('recalculates the modified dipole when geometry changes', () => {
    const before = useWhatIfStore.getState().modifiedDipole.magnitude

    useWhatIfStore.getState().setAngleDegrees(180)

    const after = useWhatIfStore.getState()
    expect(after.modifiedDipole.polar).toBe(false)
    expect(after.modifiedDipole.magnitude).toBeLessThan(DIPOLE_ZERO_TOLERANCE)
    expect(after.modifiedDipole.magnitude).not.toBeCloseTo(before, 3)
  })

  it('recalculates when bond length changes', () => {
    const before = useWhatIfStore.getState().modifiedDipole.magnitude

    useWhatIfStore.getState().setBondLength(1.4)

    expect(useWhatIfStore.getState().modifiedDipole.magnitude).toBeGreaterThan(
      before,
    )
  })

  it('keeps original structure and dipole independent from modifications', () => {
    const initialReference = useWhatIfStore.getState().referenceMolecule
    const initialPositions = initialReference.atoms.map((atom) => ({
      ...atom.position,
    }))
    const initialReferenceDipole = useWhatIfStore.getState().referenceDipole

    useWhatIfStore.getState().setAngleDegrees(180)
    useWhatIfStore.getState().setBondLength(1.5)

    const state = useWhatIfStore.getState()
    expect(state.referenceMolecule.atoms.map((atom) => atom.position)).toEqual(
      initialPositions,
    )
    expect(state.referenceDipole).toBe(initialReferenceDipole)
    expect(state.modifiedDipole).not.toBe(initialReferenceDipole)
  })

  it('restores the calculated reference dipole on reset', () => {
    const referenceDipole = useWhatIfStore.getState().referenceDipole

    useWhatIfStore.getState().setAngleDegrees(180)
    useWhatIfStore.getState().resetExperiment()

    expect(useWhatIfStore.getState().modifiedDipole.magnitude).toBeCloseTo(
      referenceDipole.magnitude,
      9,
    )
    expect(useWhatIfStore.getState().modifiedDipole.polar).toBe(
      referenceDipole.polar,
    )
  })

  it('calculates carbon dioxide from cancellation to nonzero when bent', () => {
    useWhatIfStore.getState().setMolecule('carbon-dioxide')
    expect(useWhatIfStore.getState().referenceDipole.polar).toBe(false)

    useWhatIfStore.getState().setAngleDegrees(120)
    expect(useWhatIfStore.getState().modifiedDipole.polar).toBe(true)
  })

  it('preserves visualization toggles while geometry resets', () => {
    useWhatIfStore.getState().setShowPartialChargeLabels(true)
    useWhatIfStore.getState().setShowResultantDipole(false)
    useWhatIfStore.getState().resetExperiment()

    const state = useWhatIfStore.getState()
    expect(state.showPartialChargeLabels).toBe(true)
    expect(state.showResultantDipole).toBe(false)
  })
})
