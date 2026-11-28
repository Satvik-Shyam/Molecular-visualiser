import { describe, expect, it } from 'vitest'
import { getLibraryMoleculeById } from '../data/molecules/molecularLibrary'
import type { Vec3 } from '../chemistry/core/molecule'
import {
  angleBetweenDegrees,
  length as vectorLength,
} from '../chemistry/geometry/vectors'
import {
  applyWhatIfGeometry,
  clampWhatIfParameters,
  cloneLibraryMolecule,
  getReferenceParameters,
  validateWhatIfParameters,
} from '../chemistry/geometry/whatIfGeometry'

function getMolecule(id: string) {
  const molecule = getLibraryMoleculeById(id)

  if (!molecule) {
    throw new Error(`Missing test molecule: ${id}`)
  }

  return molecule
}

function getPositionMap(
  atoms: readonly { id: string; position: Vec3 }[],
): Map<string, Vec3> {
  return new Map(atoms.map((atom) => [atom.id, atom.position]))
}

function requirePosition(positions: Map<string, Vec3>, id: string): Vec3 {
  const position = positions.get(id)

  if (!position) {
    throw new Error(`Missing test position: ${id}`)
  }

  return position
}

function isCloseTo(actual: number, expected: number, tolerance = 1e-5): boolean {
  return Math.abs(actual - expected) <= tolerance
}

describe('what-if geometry engine', () => {
  it('rebuilds water from reference geometry without mutating the original', () => {
    const reference = getMolecule('water')
    const originalPositions = getPositionMap(reference.atoms)
    const modified = applyWhatIfGeometry(reference, 'water', {
      angleDegrees: 120,
      bondLength: 1.1,
    })
    const modifiedPositions = getPositionMap(modified.atoms)
    const radialIds = reference.geometry.bondLengths.map(
      (bondLength) => bondLength.atomIds[1],
    )
    const first = requirePosition(modifiedPositions, radialIds[0] ?? '')
    const second = requirePosition(modifiedPositions, radialIds[1] ?? '')

    expect(angleBetweenDegrees(first, second)).toBeCloseTo(120, 5)
    expect(vectorLength(first)).toBeCloseTo(1.1, 5)
    expect(vectorLength(second)).toBeCloseTo(1.1, 5)
    expect(reference.atoms[0]?.position).toEqual(
      originalPositions.get(reference.atoms[0]?.id ?? ''),
    )
    expect(modified.atoms[0]?.position).not.toBe(
      reference.atoms[0]?.position,
    )
  })

  it('bends carbon dioxide symmetrically', () => {
    const reference = getMolecule('carbon-dioxide')
    const modified = applyWhatIfGeometry(reference, 'carbon-dioxide', {
      angleDegrees: 120,
      bondLength: 1.2,
    })
    const positions = getPositionMap(modified.atoms)
    const radialIds = reference.geometry.bondLengths.map(
      (bondLength) => bondLength.atomIds[1],
    )
    const first = requirePosition(positions, radialIds[0] ?? '')
    const second = requirePosition(positions, radialIds[1] ?? '')

    expect(angleBetweenDegrees(first, second)).toBeCloseTo(120, 5)
    expect(vectorLength(first)).toBeCloseTo(1.2, 5)
    expect(vectorLength(second)).toBeCloseTo(1.2, 5)
  })

  it('keeps ammonia pyramidal with equivalent bond angles', () => {
    const reference = getMolecule('ammonia')
    const modified = applyWhatIfGeometry(reference, 'ammonia', {
      angleDegrees: 102,
      bondLength: 1.05,
    })
    const positions = getPositionMap(modified.atoms)
    const hydrogenIds = reference.geometry.bondLengths.map(
      (bondLength) => bondLength.atomIds[1],
    )
    const hydrogens = hydrogenIds.map((id) => requirePosition(positions, id))

    for (let index = 0; index < hydrogens.length; index += 1) {
      for (let nextIndex = index + 1; nextIndex < hydrogens.length; nextIndex += 1) {
        const first = hydrogens[index]
        const second = hydrogens[nextIndex]

        if (!first || !second) {
          throw new Error('Missing ammonia hydrogen position.')
        }

        expect(angleBetweenDegrees(first, second)).toBeCloseTo(102, 5)
        expect(vectorLength(first)).toBeCloseTo(1.05, 5)
      }
    }

    expect(hydrogens.every((hydrogen) => hydrogen.z < 0)).toBe(true)
  })

  it('preserves four equivalent methane angles while distorting the opposite pair', () => {
    const reference = getMolecule('methane')
    const modified = applyWhatIfGeometry(reference, 'methane', {
      angleDegrees: 100,
      bondLength: 1.15,
    })
    const positions = getPositionMap(modified.atoms)
    const hydrogenIds = reference.geometry.bondLengths.map(
      (bondLength) => bondLength.atomIds[1],
    )
    const angles: number[] = []

    for (let index = 0; index < hydrogenIds.length; index += 1) {
      for (let nextIndex = index + 1; nextIndex < hydrogenIds.length; nextIndex += 1) {
        const firstId = hydrogenIds[index]
        const secondId = hydrogenIds[nextIndex]

        if (!firstId || !secondId) {
          throw new Error('Missing methane hydrogen id.')
        }

        angles.push(
          angleBetweenDegrees(
            requirePosition(positions, firstId),
            requirePosition(positions, secondId),
          ),
        )
      }
    }

    expect(angles.filter((angle) => isCloseTo(angle, 100, 1e-4))).toHaveLength(4)
    expect(angles.some((angle) => !isCloseTo(angle, 100, 1e-4))).toBe(true)
  })

  it('updates geometry metadata and stays deterministic', () => {
    const reference = getMolecule('water')
    const parameters = { angleDegrees: 115, bondLength: 1.2 }
    const first = applyWhatIfGeometry(reference, 'water', parameters)
    const second = applyWhatIfGeometry(reference, 'water', parameters)

    expect(first.atoms).toEqual(second.atoms)
    expect(first.geometry.bondAngles[0]?.angleDegrees).toBe(115)
    expect(first.geometry.bondLengths[0]?.length).toBe(1.2)
  })

  it('rejects invalid parameters and clamps out-of-range values', () => {
    const reference = getMolecule('water')

    expect(() =>
      validateWhatIfParameters('water', {
        angleDegrees: 200,
        bondLength: 0.958,
      }),
    ).toThrow('Bond angle')

    expect(() =>
      applyWhatIfGeometry(reference, 'water', {
        angleDegrees: 104.5,
        bondLength: Number.NaN,
      }),
    ).toThrow('Bond length')

    expect(
      clampWhatIfParameters('water', {
        angleDegrees: 240,
        bondLength: 0.1,
      }),
    ).toEqual({ angleDegrees: 180, bondLength: 0.6 })
  })

  it('clones reference molecules deeply', () => {
    const reference = getMolecule('methane')
    const clone = cloneLibraryMolecule(reference)

    expect(clone).toEqual(reference)
    expect(clone.atoms[0]?.position).not.toBe(reference.atoms[0]?.position)
    expect(clone.geometry.bondLengths[0]?.atomIds).not.toBe(
      reference.geometry.bondLengths[0]?.atomIds,
    )
    expect(getReferenceParameters(clone)).toEqual(getReferenceParameters(reference))
  })
})
