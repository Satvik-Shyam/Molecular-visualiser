import { describe, expect, it } from 'vitest'
import { addAtom, addBond, createEmptyMolecule } from '../chemistry/core/moleculeGraph'
import { arrangeMolecule } from '../chemistry/geometry/arrange'
import type { BondOrder, ElementSymbol, Molecule, Vec3 } from '../chemistry/core/molecule'

interface AtomSpec {
  id: string
  element: ElementSymbol
  position: Vec3
}

interface BondSpec {
  id: string
  sourceId: string
  targetId: string
  order: BondOrder
}

function buildMolecule(atoms: AtomSpec[], bonds: BondSpec[]): Molecule {
  return bonds.reduce(
    (molecule, bond) => addBond(molecule, bond),
    atoms.reduce(
      (molecule, atom) => addAtom(molecule, atom),
      createEmptyMolecule(),
    ),
  )
}

function angleAt(molecule: Molecule, centerId: string, firstId: string, secondId: string) {
  const center = molecule.atoms.find((atom) => atom.id === centerId)?.position
  const first = molecule.atoms.find((atom) => atom.id === firstId)?.position
  const second = molecule.atoms.find((atom) => atom.id === secondId)?.position

  if (!center || !first || !second) {
    throw new Error('Missing atom for angle calculation.')
  }

  const firstVector = {
    x: first.x - center.x,
    y: first.y - center.y,
    z: first.z - center.z,
  }
  const secondVector = {
    x: second.x - center.x,
    y: second.y - center.y,
    z: second.z - center.z,
  }
  const dot =
    firstVector.x * secondVector.x +
    firstVector.y * secondVector.y +
    firstVector.z * secondVector.z
  const firstLength = Math.sqrt(
    firstVector.x ** 2 + firstVector.y ** 2 + firstVector.z ** 2,
  )
  const secondLength = Math.sqrt(
    secondVector.x ** 2 + secondVector.y ** 2 + secondVector.z ** 2,
  )

  return (Math.acos(dot / (firstLength * secondLength)) * 180) / Math.PI
}

function expectCloseTo(actual: number, expected: number, tolerance = 0.5) {
  expect(Math.abs(actual - expected)).toBeLessThan(tolerance)
}

describe('molecule arrangement', () => {
  it('arranges methane tetrahedrally around carbon', () => {
    const methane = buildMolecule(
      [
        { id: 'c1', element: 'C', position: { x: 0, y: 0, z: 0 } },
        { id: 'h1', element: 'H', position: { x: 1, y: 1, z: 1 } },
        { id: 'h2', element: 'H', position: { x: -1, y: -1, z: 1 } },
        { id: 'h3', element: 'H', position: { x: -1, y: 1, z: -1 } },
        { id: 'h4', element: 'H', position: { x: 1, y: -1, z: -1 } },
      ],
      [
        { id: 'b1', sourceId: 'c1', targetId: 'h1', order: 'single' },
        { id: 'b2', sourceId: 'c1', targetId: 'h2', order: 'single' },
        { id: 'b3', sourceId: 'c1', targetId: 'h3', order: 'single' },
        { id: 'b4', sourceId: 'c1', targetId: 'h4', order: 'single' },
      ],
    )

    const arranged = arrangeMolecule(methane)

    expect(arranged.atoms.find((atom) => atom.id === 'c1')?.position).toEqual({
      x: 0,
      y: 0,
      z: 0,
    })
    expectCloseTo(angleAt(arranged, 'c1', 'h1', 'h2'), 109.47)
    expectCloseTo(angleAt(arranged, 'c1', 'h3', 'h4'), 109.47)
  })

  it('arranges water with a bent shape', () => {
    const water = buildMolecule(
      [
        { id: 'o1', element: 'O', position: { x: 0, y: 0, z: 0 } },
        { id: 'h1', element: 'H', position: { x: 1, y: 0, z: 0 } },
        { id: 'h2', element: 'H', position: { x: -1, y: 0, z: 0 } },
      ],
      [
        { id: 'b1', sourceId: 'o1', targetId: 'h1', order: 'single' },
        { id: 'b2', sourceId: 'o1', targetId: 'h2', order: 'single' },
      ],
    )

    const arranged = arrangeMolecule(water)

    expectCloseTo(angleAt(arranged, 'o1', 'h1', 'h2'), 104.5)
  })

  it('arranges carbon dioxide linearly', () => {
    const carbonDioxide = buildMolecule(
      [
        { id: 'c1', element: 'C', position: { x: 0, y: 0, z: 0 } },
        { id: 'o1', element: 'O', position: { x: 1, y: 0, z: 0 } },
        { id: 'o2', element: 'O', position: { x: -1, y: 0, z: 0 } },
      ],
      [
        { id: 'b1', sourceId: 'c1', targetId: 'o1', order: 'double' },
        { id: 'b2', sourceId: 'c1', targetId: 'o2', order: 'double' },
      ],
    )

    const arranged = arrangeMolecule(carbonDioxide)

    expectCloseTo(angleAt(arranged, 'c1', 'o1', 'o2'), 180)
  })

  it('arranges ammonia roughly tetrahedrally around nitrogen', () => {
    const ammonia = buildMolecule(
      [
        { id: 'n1', element: 'N', position: { x: 0, y: 0, z: 0 } },
        { id: 'h1', element: 'H', position: { x: 1, y: 1, z: 1 } },
        { id: 'h2', element: 'H', position: { x: -1, y: -1, z: 1 } },
        { id: 'h3', element: 'H', position: { x: -1, y: 1, z: -1 } },
      ],
      [
        { id: 'b1', sourceId: 'n1', targetId: 'h1', order: 'single' },
        { id: 'b2', sourceId: 'n1', targetId: 'h2', order: 'single' },
        { id: 'b3', sourceId: 'n1', targetId: 'h3', order: 'single' },
      ],
    )

    const arranged = arrangeMolecule(ammonia)

    expectCloseTo(angleAt(arranged, 'n1', 'h1', 'h2'), 109.47)
    expectCloseTo(angleAt(arranged, 'n1', 'h2', 'h3'), 109.47)
  })

  it('places unbonded atoms away from the arranged center', () => {
    const molecule = buildMolecule(
      [
        { id: 'c1', element: 'C', position: { x: 0, y: 0, z: 0 } },
        { id: 'h1', element: 'H', position: { x: 1, y: 0, z: 0 } },
        { id: 'o1', element: 'O', position: { x: 0, y: 0, z: 0 } },
      ],
      [{ id: 'b1', sourceId: 'c1', targetId: 'h1', order: 'single' }],
    )

    const arranged = arrangeMolecule(molecule)
    const unbondedOxygen = arranged.atoms.find((atom) => atom.id === 'o1')

    expect(unbondedOxygen?.position.x).toBe(2.5)
    expect(unbondedOxygen?.position.y).toBe(0)
    expect(unbondedOxygen?.position.z).toBe(0)
  })
})
