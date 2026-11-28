import { describe, expect, it } from 'vitest'
import { applyAtomSubstitution } from '../chemistry/substitution/applyAtomSubstitution'
import { getLibraryMoleculeById } from '../data/molecules/molecularLibrary'
import type { LibraryMolecule } from '../types/molecularLibrary'

function getMolecule(id: string): LibraryMolecule {
  const molecule = getLibraryMoleculeById(id)

  if (!molecule) {
    throw new Error(`Missing test molecule: ${id}`)
  }

  return molecule
}

describe('atom substitution engine', () => {
  it('substitutes one methane hydrogen with chlorine', () => {
    const reference = getMolecule('methane')
    const originalPositions = reference.atoms.map((atom) => ({ ...atom.position }))
    const result = applyAtomSubstitution(
      reference,
      'methane-to-chloromethane',
    )

    expect(result.molecule.formula).toBe('CH₃Cl')
    expect(result.molecule.molecularWeight).toBeCloseTo(50.485, 3)
    expect(result.molecule.atoms.filter((atom) => atom.element === 'Cl')).toHaveLength(1)
    expect(result.molecule.atoms.filter((atom) => atom.element === 'H')).toHaveLength(3)
    expect(result.molecule.geometry.bondLengths.some((length) => length.length === 1.78)).toBe(true)
    expect(result.activeSubstitution.warnings).toEqual([])
    expect(result.dipole.polar).toBe(true)
    expect(reference.atoms.map((atom) => atom.position)).toEqual(originalPositions)
  })

  it('substitutes the water oxygen with sulfur', () => {
    const reference = getMolecule('water')
    const result = applyAtomSubstitution(
      reference,
      'water-to-hydrogen-sulfide',
    )

    expect(result.molecule.formula).toBe('H₂S')
    expect(result.molecule.molecularWeight).toBeCloseTo(34.076, 3)
    expect(result.molecule.atoms[0]?.element).toBe('S')
    expect(result.molecule.geometry.bondAngles[0]?.angleDegrees).toBe(92.1)
    expect(result.molecule.geometry.bondLengths[0]?.length).toBe(1.34)
    expect(result.molecule.geometry.bondLengths[0]?.label).toBe('S–H')
    expect(result.activeSubstitution.warnings).toEqual([])
    expect(result.dipole.polar).toBe(true)
    expect(reference.formula).toBe('H₂O')
  })

  it('substitutes the ammonia nitrogen with phosphorus', () => {
    const result = applyAtomSubstitution(getMolecule('ammonia'), 'ammonia-to-phosphine')

    expect(result.molecule.formula).toBe('PH₃')
    expect(result.molecule.molecularWeight).toBeCloseTo(33.998, 3)
    expect(result.molecule.atoms[0]?.element).toBe('P')
    expect(result.molecule.geometry.bondAngles[0]?.angleDegrees).toBe(93.5)
    expect(result.molecule.geometry.bondLengths[0]?.label).toBe('P–H')
    expect(result.activeSubstitution.warnings).toEqual([])
    expect(result.dipole.polar).toBe(true)
  })

  it('rejects a substitution against the wrong reference', () => {
    expect(() =>
      applyAtomSubstitution(getMolecule('water'), 'methane-to-chloromethane'),
    ).toThrow(/requires methane/)
  })
})
