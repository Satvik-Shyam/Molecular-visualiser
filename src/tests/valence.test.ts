import { describe, expect, it } from 'vitest'
import { addAtom, addBond, createEmptyMolecule } from '../chemistry/core/moleculeGraph'
import type { BondOrder, ElementSymbol, Vec3 } from '../chemistry/core/molecule'
import {
  calculateBondOrderSum,
  validateValence,
} from '../chemistry/validation/valence'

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

function buildMolecule(atoms: AtomSpec[], bonds: BondSpec[]) {
  return bonds.reduce(
    (molecule, bond) => addBond(molecule, bond),
    atoms.reduce(
      (molecule, atom) => addAtom(molecule, atom),
      createEmptyMolecule(),
    ),
  )
}

describe('valence validation', () => {
  it('accepts a methane-like graph', () => {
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

    expect(calculateBondOrderSum(methane, 'c1')).toBe(4)
    expect(validateValence(methane)).toEqual([])
  })

  it('warns when an atom has the wrong bond-order sum', () => {
    const molecule = buildMolecule(
      [
        { id: 'c1', element: 'C', position: { x: 0, y: 0, z: 0 } },
        { id: 'o1', element: 'O', position: { x: 1, y: 0, z: 0 } },
        { id: 'h1', element: 'H', position: { x: 0, y: 1, z: 0 } },
      ],
      [
        { id: 'b1', sourceId: 'c1', targetId: 'o1', order: 'double' },
        { id: 'b2', sourceId: 'c1', targetId: 'h1', order: 'single' },
      ],
    )

    const warnings = validateValence(molecule)

    expect(warnings).toHaveLength(1)
    expect(warnings[0]).toMatchObject({
      atomId: 'c1',
      element: 'C',
      actual: 3,
      expectedLabel: '4',
    })
  })

  it('flags simplified phosphorus over its supported range', () => {
    const molecule = buildMolecule(
      [
        { id: 'p1', element: 'P', position: { x: 0, y: 0, z: 0 } },
        { id: 'o1', element: 'O', position: { x: 1, y: 0, z: 0 } },
        { id: 'o2', element: 'O', position: { x: -1, y: 0, z: 0 } },
        { id: 'o3', element: 'O', position: { x: 0, y: 1, z: 0 } },
      ],
      [
        { id: 'b1', sourceId: 'p1', targetId: 'o1', order: 'double' },
        { id: 'b2', sourceId: 'p1', targetId: 'o2', order: 'double' },
        { id: 'b3', sourceId: 'p1', targetId: 'o3', order: 'double' },
      ],
    )

    const warnings = validateValence(molecule)

    expect(warnings).toHaveLength(1)
    expect(warnings[0]).toMatchObject({
      atomId: 'p1',
      element: 'P',
      actual: 6,
      expectedLabel: '3–5',
      simplified: true,
    })
    expect(warnings[0]?.note).toContain('simplified')
  })

  it('does not warn about isolated atoms while building', () => {
    const molecule = addAtom(createEmptyMolecule(), {
      id: 'c1',
      element: 'C',
      position: { x: 0, y: 0, z: 0 },
    })

    expect(validateValence(molecule)).toEqual([])
  })
})
