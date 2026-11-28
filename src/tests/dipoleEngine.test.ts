import { describe, expect, it } from 'vitest'
import { calculateBondDipoles } from '../chemistry/dipole/bondDipole'
import { calculateMolecularDipole } from '../chemistry/dipole/molecularDipole'
import { applyWhatIfGeometry } from '../chemistry/geometry/whatIfGeometry'
import { add, dot, normalize, subtract } from '../chemistry/geometry/vectors'
import { ELECTRONEGATIVITY } from '../data/chemistry/electronegativity'
import { getLibraryMoleculeById } from '../data/molecules/molecularLibrary'
import type { Atom, Molecule } from '../chemistry/core/molecule'
import type { BondDipole } from '../types/dipole'
import { DIPOLE_ZERO_TOLERANCE } from '../types/dipole'
import type { WhatIfMoleculeId } from '../types/whatIf'

function getMolecule(id: string) {
  const molecule = getLibraryMoleculeById(id)

  if (!molecule) {
    throw new Error(`Missing test molecule: ${id}`)
  }

  return molecule
}

function getModifiedMolecule(
  id: WhatIfMoleculeId,
  angleDegrees: number,
  bondLength?: number,
) {
  const reference = getMolecule(id)
  const referenceLength =
    reference.geometry.bondLengths[0]?.length ?? 1

  return applyWhatIfGeometry(reference, id, {
    angleDegrees,
    bondLength: bondLength ?? referenceLength,
  })
}

function requireAtom(molecule: Molecule, atomId: string): Atom {
  const atom = molecule.atoms.find((candidate) => candidate.id === atomId)

  if (!atom) {
    throw new Error(`Missing test atom: ${atomId}`)
  }

  return atom
}

function expectArrowFromLessToMore(
  molecule: Molecule,
  dipole: BondDipole,
): void {
  const lessElectronegativeAtom = requireAtom(
    molecule,
    dipole.lessElectronegativeAtomId,
  )
  const moreElectronegativeAtom = requireAtom(
    molecule,
    dipole.moreElectronegativeAtomId,
  )
  const expectedDirection = normalize(
    subtract(
      moreElectronegativeAtom.position,
      lessElectronegativeAtom.position,
    ),
  )
  const renderedDirection = normalize(
    subtract(dipole.arrowEnd, dipole.arrowStart),
  )

  expect(dot(dipole.partialChargeDirection, expectedDirection)).toBeCloseTo(1, 9)
  expect(dot(dipole.dipoleVector, expectedDirection)).toBeGreaterThan(0)
  expect(dot(renderedDirection, expectedDirection)).toBeCloseTo(1, 9)
}

describe('bond dipole calculation', () => {
  it('uses Pauling ordering for supported elements', () => {
    expect(ELECTRONEGATIVITY.H).toBe(2.2)
    expect(ELECTRONEGATIVITY.C).toBe(2.55)
    expect(ELECTRONEGATIVITY.F).toBeGreaterThan(ELECTRONEGATIVITY.O)
    expect(ELECTRONEGATIVITY.O).toBeGreaterThan(ELECTRONEGATIVITY.N)
    expect(ELECTRONEGATIVITY.N).toBeGreaterThan(ELECTRONEGATIVITY.C)
    expect(ELECTRONEGATIVITY.C).toBeGreaterThan(ELECTRONEGATIVITY.H)
  })

  it('points O-H bond dipoles from H δ+ to O δ−', () => {
    const molecule = getMolecule('water')
    const dipoles = calculateBondDipoles(molecule)

    expect(dipoles).toHaveLength(2)
    dipoles.forEach((dipole) => {
      expect(dipole.lessElectronegativeElement).toBe('H')
      expect(dipole.moreElectronegativeElement).toBe('O')
      expectArrowFromLessToMore(molecule, dipole)
      expect(dipole.relativeStrength).toBeCloseTo(1, 6)
    })
  })

  it('points N-H bond dipoles from H δ+ to N δ−', () => {
    const molecule = getMolecule('ammonia')
    const dipoles = calculateBondDipoles(molecule)

    expect(dipoles).toHaveLength(3)
    dipoles.forEach((dipole) => {
      expect(dipole.lessElectronegativeElement).toBe('H')
      expect(dipole.moreElectronegativeElement).toBe('N')
      expectArrowFromLessToMore(molecule, dipole)
    })
  })

  it('points C=O bond dipoles from C δ+ to O δ−', () => {
    const molecule = getMolecule('carbon-dioxide')
    const dipoles = calculateBondDipoles(molecule)

    expect(dipoles).toHaveLength(2)
    dipoles.forEach((dipole) => {
      expect(dipole.lessElectronegativeElement).toBe('C')
      expect(dipole.moreElectronegativeElement).toBe('O')
      expectArrowFromLessToMore(molecule, dipole)
    })
  })

  it('points each methane C-H bond dipole from H δ+ to C δ−', () => {
    const molecule = getMolecule('methane')
    const dipoles = calculateBondDipoles(molecule)
    const carbonId = molecule.atoms.find((atom) => atom.element === 'C')?.id

    expect(dipoles).toHaveLength(4)
    expect(new Set(dipoles.map((dipole) => dipole.bondId)).size).toBe(4)
    dipoles.forEach((dipole) => {
      expect(dipole.lessElectronegativeElement).toBe('H')
      expect(dipole.moreElectronegativeElement).toBe('C')
      expect(dipole.moreElectronegativeAtomId).toBe(carbonId)
      expectArrowFromLessToMore(molecule, dipole)
    })
  })
})

describe('molecular dipole calculation', () => {
  it('gives water a nonzero resultant at 104.5 degrees and zero at 180 degrees', () => {
    const bent = calculateMolecularDipole(getMolecule('water'))
    const linear = calculateMolecularDipole(
      getModifiedMolecule('water', 180),
    )

    expect(bent.polar).toBe(true)
    expect(bent.magnitude).toBeGreaterThan(DIPOLE_ZERO_TOLERANCE)
    expect(bent.direction).not.toBeNull()
    expect(linear.polar).toBe(false)
    expect(linear.magnitude).toBeLessThan(DIPOLE_ZERO_TOLERANCE)
    expect(linear.direction).toBeNull()
  })

  it('cancels linear carbon dioxide and produces a dipole when bent', () => {
    const linear = calculateMolecularDipole(getMolecule('carbon-dioxide'))
    const bent = calculateMolecularDipole(
      getModifiedMolecule('carbon-dioxide', 120),
    )

    expect(linear.polar).toBe(false)
    expect(linear.magnitude).toBeLessThan(DIPOLE_ZERO_TOLERANCE)
    expect(bent.polar).toBe(true)
    expect(bent.magnitude).toBeGreaterThan(DIPOLE_ZERO_TOLERANCE)
  })

  it('produces a nonzero resultant for trigonal pyramidal ammonia', () => {
    const ammonia = calculateMolecularDipole(getMolecule('ammonia'))

    expect(ammonia.polar).toBe(true)
    expect(ammonia.magnitude).toBeGreaterThan(DIPOLE_ZERO_TOLERANCE)
    expect(ammonia.direction?.z).toBeGreaterThan(0.8)
  })

  it('cancels ideal tetrahedral methane', () => {
    const methane = calculateMolecularDipole(getMolecule('methane'))
    const modifiedMethane = calculateMolecularDipole(
      getModifiedMolecule('methane', 109.5),
    )

    expect(methane.polar).toBe(false)
    expect(methane.magnitude).toBeLessThan(DIPOLE_ZERO_TOLERANCE)
    expect(Math.abs(methane.components.x)).toBeLessThan(DIPOLE_ZERO_TOLERANCE)
    expect(Math.abs(methane.components.y)).toBeLessThan(DIPOLE_ZERO_TOLERANCE)
    expect(Math.abs(methane.components.z)).toBeLessThan(DIPOLE_ZERO_TOLERANCE)
    expect(modifiedMethane.polar).toBe(false)
    expect(modifiedMethane.magnitude).toBeLessThan(DIPOLE_ZERO_TOLERANCE)
  })

  it('sums individual bond contributions into the resultant components', () => {
    const dipole = calculateMolecularDipole(
      getModifiedMolecule('ammonia', 110, 1.05),
    )
    const expected = dipole.bondContributions.reduce(
      (total, contribution) => add(total, contribution.dipoleVector),
      { x: 0, y: 0, z: 0 },
    )

    expect(dipole.components.x).toBeCloseTo(expected.x, 9)
    expect(dipole.components.y).toBeCloseTo(expected.y, 9)
    expect(dipole.components.z).toBeCloseTo(expected.z, 9)
  })

  it('uses the documented tolerance for zero resultants', () => {
    const dipole = calculateMolecularDipole(getMolecule('methane'))

    expect(dipole.tolerance).toBe(DIPOLE_ZERO_TOLERANCE)
    expect(dipole.polar).toBe(dipole.magnitude > dipole.tolerance)
  })
})
