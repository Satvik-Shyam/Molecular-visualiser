import { describe, expect, it } from 'vitest'
import type { BondOrder } from '../chemistry/core/molecule'
import { calculateMolecularWeight } from '../chemistry/core/moleculeProperties'
import { ELEMENTS } from '../chemistry/elements/elementData'
import { calculateBondAngle } from '../chemistry/geometry/moleculeGeometry'
import {
  getLibraryMoleculeById,
  LIBRARY_MOLECULE_IDS,
  MOLECULAR_LIBRARY,
  searchLibraryMolecules,
} from '../data/molecules/molecularLibrary'
import type { LibraryMolecule, PolarityClassification } from '../types/molecularLibrary'

const VALID_BOND_ORDERS = new Set<BondOrder>([
  'single',
  'double',
  'triple',
  'aromatic',
])

const SUBSCRIPT_DIGITS: Record<string, string> = {
  '₀': '0',
  '₁': '1',
  '₂': '2',
  '₃': '3',
  '₄': '4',
  '₅': '5',
  '₆': '6',
  '₇': '7',
  '₈': '8',
  '₉': '9',
}

function parseFormula(formula: string): Record<string, number> {
  const tokens = formula.match(/[A-Z][a-z]?[₀₁₂₃₄₅₆₇₈₉]*/g) ?? []

  return tokens.reduce<Record<string, number>>((counts, token) => {
    const elementMatch = token.match(/^[A-Z][a-z]?/)
    const element = elementMatch?.[0] ?? ''
    const subscript = token.slice(element.length)
    const digits = subscript
      .split('')
      .map((character) => SUBSCRIPT_DIGITS[character] ?? character)
      .join('')

    counts[element] = (counts[element] ?? 0) + (digits ? Number(digits) : 1)
    return counts
  }, {})
}

function getAtomCounts(molecule: LibraryMolecule): Record<string, number> {
  return molecule.atoms.reduce<Record<string, number>>((counts, atom) => {
    counts[atom.element] = (counts[atom.element] ?? 0) + 1
    return counts
  }, {})
}

function getDistance(
  molecule: LibraryMolecule,
  sourceId: string,
  targetId: string,
): number {
  const source = molecule.atoms.find((atom) => atom.id === sourceId)
  const target = molecule.atoms.find((atom) => atom.id === targetId)

  if (!source || !target) {
    throw new Error(`Missing atom for distance in ${molecule.id}.`)
  }

  return Math.sqrt(
    (target.position.x - source.position.x) ** 2 +
      (target.position.y - source.position.y) ** 2 +
      (target.position.z - source.position.z) ** 2,
  )
}

const EXPECTED_POLARITY: Record<string, PolarityClassification> = {
  water: 'polar',
  'carbon-dioxide': 'nonpolar',
  methane: 'nonpolar',
  ammonia: 'polar',
  'boron-trifluoride': 'nonpolar',
  'hydrogen-chloride': 'polar',
  'sulfur-dioxide': 'polar',
  formaldehyde: 'polar',
}

describe('molecular library data', () => {
  it('contains the eight expected molecules', () => {
    expect(LIBRARY_MOLECULE_IDS).toEqual([
      'water',
      'carbon-dioxide',
      'methane',
      'ammonia',
      'boron-trifluoride',
      'hydrogen-chloride',
      'sulfur-dioxide',
      'formaldehyde',
    ])
    expect(MOLECULAR_LIBRARY).toHaveLength(8)
    expect(
      MOLECULAR_LIBRARY.every(
        (molecule, index) => molecule.id === LIBRARY_MOLECULE_IDS[index],
      ),
    ).toBe(true)
  })

  it('uses unique atom and bond ids within every molecule', () => {
    for (const molecule of MOLECULAR_LIBRARY) {
      const atomIds = molecule.atoms.map((atom) => atom.id)
      const bondIds = molecule.bonds.map((bond) => bond.id)

      expect(new Set(atomIds).size).toBe(atomIds.length)
      expect(new Set(bondIds).size).toBe(bondIds.length)
    }
  })

  it('references existing atoms with valid bond orders', () => {
    for (const molecule of MOLECULAR_LIBRARY) {
      const atomIds = new Set(molecule.atoms.map((atom) => atom.id))

      expect(
        molecule.bonds.every(
          (bond) =>
            atomIds.has(bond.sourceId) &&
            atomIds.has(bond.targetId) &&
            bond.sourceId !== bond.targetId &&
            VALID_BOND_ORDERS.has(bond.order),
        ),
      ).toBe(true)
    }
  })

  it('derives formulas that match the atom counts', () => {
    for (const molecule of MOLECULAR_LIBRARY) {
      expect(parseFormula(molecule.formula)).toEqual(getAtomCounts(molecule))
    }
  })

  it('uses molecular weights consistent with the element registry', () => {
    for (const molecule of MOLECULAR_LIBRARY) {
      const expected = calculateMolecularWeight(molecule.atoms)
      const registryTotal = molecule.atoms.reduce(
        (total, atom) => total + ELEMENTS[atom.element].atomicMass,
        0,
      )

      expect(molecule.molecularWeight).toBeCloseTo(expected, 3)
      expect(molecule.molecularWeight).toBeCloseTo(registryTotal, 3)
    }
  })

  it('matches reference bond lengths and angles to the stored coordinates', () => {
    for (const molecule of MOLECULAR_LIBRARY) {
      for (const reference of molecule.geometry.bondLengths) {
        const [sourceId, targetId] = reference.atomIds
        expect(getDistance(molecule, sourceId, targetId)).toBeCloseTo(
          reference.length,
          2,
        )
      }

      for (const reference of molecule.geometry.bondAngles) {
        const [centerId, firstId, secondId] = reference.atomIds
        const angle = calculateBondAngle(molecule, centerId, firstId, secondId)

        expect(angle).toBeCloseTo(reference.angleDegrees, 0)
      }
    }
  })

  it('represents the expected double bonds', () => {
    const doubleBondCounts: Record<string, number> = {
      'carbon-dioxide': 2,
      'sulfur-dioxide': 2,
      formaldehyde: 1,
    }

    for (const molecule of MOLECULAR_LIBRARY) {
      const doubles = molecule.bonds.filter(
        (bond) => bond.order === 'double',
      ).length

      expect(doubles).toBe(doubleBondCounts[molecule.id] ?? 0)
    }
  })

  it('records documented reference polarity and descriptions', () => {
    for (const molecule of MOLECULAR_LIBRARY) {
      expect(molecule.properties.polarity.classification).toBe(
        EXPECTED_POLARITY[molecule.id],
      )
      expect(molecule.properties.polarity.basis).toBe('reference')
      expect(molecule.properties.description.length).toBeGreaterThan(20)
    }
  })

  it('looks up and searches molecules by name, formula, and id', () => {
    expect(getLibraryMoleculeById('ammonia')?.name).toBe('Ammonia')
    expect(getLibraryMoleculeById('unknown')).toBeUndefined()
    expect(
      searchLibraryMolecules('wat').map((molecule) => molecule.id),
    ).toEqual(['water'])
    expect(
      searchLibraryMolecules('CO₂').map((molecule) => molecule.id),
    ).toEqual(['carbon-dioxide'])
    expect(
      searchLibraryMolecules('formaldehyde').map((molecule) => molecule.id),
    ).toEqual(['formaldehyde'])
  })
})
