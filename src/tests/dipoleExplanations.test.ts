import { describe, expect, it } from 'vitest'
import { getDipoleExplanation } from '../chemistry/dipole/dipoleExplanations'
import { calculateMolecularDipole } from '../chemistry/dipole/molecularDipole'
import { applyWhatIfGeometry } from '../chemistry/geometry/whatIfGeometry'
import { getLibraryMoleculeById } from '../data/molecules/molecularLibrary'
import type { MolecularDipole } from '../types/dipole'

function dipoleFor(id: string, angle: number): MolecularDipole {
  const molecule = getLibraryMoleculeById(id)

  if (!molecule) {
    throw new Error(`Missing test molecule: ${id}`)
  }

  const length = molecule.geometry.bondLengths[0]?.length ?? 1
  const whatIfId = id as 'water' | 'carbon-dioxide' | 'ammonia' | 'methane'

  return calculateMolecularDipole(
    applyWhatIfGeometry(molecule, whatIfId, {
      angleDegrees: angle,
      bondLength: length,
    }),
  )
}

describe('dipole explanations', () => {
  it('explains water using the calculated result', () => {
    const polar = dipoleFor('water', 104.5)
    const nonpolar = dipoleFor('water', 180)

    expect(
      getDipoleExplanation({
        moleculeId: 'water',
        angleDegrees: 104.5,
        dipole: polar,
      }),
    ).toContain('do not cancel')
    expect(
      getDipoleExplanation({
        moleculeId: 'water',
        angleDegrees: 180,
        dipole: nonpolar,
      }),
    ).toContain('approximately zero')
  })

  it('explains carbon dioxide using the calculated geometry result', () => {
    const nonpolar = dipoleFor('carbon-dioxide', 180)
    const polar = dipoleFor('carbon-dioxide', 120)

    expect(
      getDipoleExplanation({
        moleculeId: 'carbon-dioxide',
        angleDegrees: 180,
        dipole: nonpolar,
      }),
    ).toContain('cancel')
    expect(
      getDipoleExplanation({
        moleculeId: 'carbon-dioxide',
        angleDegrees: 120,
        dipole: polar,
      }),
    ).toContain('resultant molecular dipole appears')
  })

  it('explains ammonia and methane according to their calculated resultants', () => {
    expect(
      getDipoleExplanation({
        moleculeId: 'ammonia',
        angleDegrees: 106.7,
        dipole: dipoleFor('ammonia', 106.7),
      }),
    ).toContain('nonzero resultant')

    expect(
      getDipoleExplanation({
        moleculeId: 'methane',
        angleDegrees: 109.5,
        dipole: dipoleFor('methane', 109.5),
      }),
    ).toContain('cancel under ideal tetrahedral symmetry')
  })
})
