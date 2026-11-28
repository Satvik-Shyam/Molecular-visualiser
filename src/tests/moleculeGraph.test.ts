import { describe, expect, it } from 'vitest'
import {
  addAtom,
  addBond,
  canCreateBond,
  createEmptyMolecule,
  deleteAtom,
  deleteBond,
  findBondBetween,
  getConnectedBonds,
  getPlacementPosition,
  moveAtom,
  resetMolecule,
  updateBondOrder,
} from '../chemistry/core/moleculeGraph'

function createTwoAtomMolecule() {
  const empty = createEmptyMolecule()
  const withCarbon = addAtom(empty, {
    id: 'a1',
    element: 'C',
    position: { x: 0, y: 0, z: 0 },
  })

  return addAtom(withCarbon, {
    id: 'a2',
    element: 'H',
    position: { x: 1.2, y: 0, z: 0 },
  })
}

describe('molecule graph operations', () => {
  it('creates and resets empty molecules', () => {
    expect(createEmptyMolecule()).toMatchObject({
      atoms: [],
      bonds: [],
      name: 'Untitled molecule',
    })
    expect(resetMolecule()).toEqual(createEmptyMolecule())
  })

  it('adds atoms immutably and deletes their connected bonds', () => {
    const molecule = createTwoAtomMolecule()
    const bonded = addBond(molecule, {
      id: 'b1',
      sourceId: 'a1',
      targetId: 'a2',
      order: 'single',
    })
    const afterDelete = deleteAtom(bonded, 'a1')

    expect(molecule.atoms).toHaveLength(2)
    expect(bonded.bonds).toHaveLength(1)
    expect(afterDelete.atoms.map((atom) => atom.id)).toEqual(['a2'])
    expect(afterDelete.bonds).toHaveLength(0)
  })

  it('prevents self-bonds and duplicate bonds', () => {
    const molecule = createTwoAtomMolecule()
    const bonded = addBond(molecule, {
      id: 'b1',
      sourceId: 'a1',
      targetId: 'a2',
      order: 'single',
    })

    expect(canCreateBond(bonded, 'a1', 'a1')).toEqual({
      ok: false,
      reason: 'self',
    })
    expect(canCreateBond(bonded, 'a2', 'a1')).toEqual({
      ok: false,
      reason: 'duplicate',
    })
    expect(() =>
      addBond(bonded, {
        id: 'b2',
        sourceId: 'a2',
        targetId: 'a1',
        order: 'double',
      }),
    ).toThrow()
  })

  it('updates and deletes bonds by id', () => {
    const molecule = addBond(createTwoAtomMolecule(), {
      id: 'b1',
      sourceId: 'a1',
      targetId: 'a2',
      order: 'single',
    })

    const doubleBonded = updateBondOrder(molecule, 'b1', 'double')
    expect(doubleBonded.bonds[0]?.order).toBe('double')
    expect(molecule.bonds[0]?.order).toBe('single')

    const unbonded = deleteBond(doubleBonded, 'b1')
    expect(unbonded.bonds).toHaveLength(0)
    expect(findBondBetween(unbonded, 'a1', 'a2')).toBeUndefined()
  })

  it('moves atoms while keeping connected bond references intact', () => {
    const molecule = addBond(createTwoAtomMolecule(), {
      id: 'b1',
      sourceId: 'a1',
      targetId: 'a2',
      order: 'single',
    })

    const moved = moveAtom(molecule, 'a1', { x: 1, y: 2, z: 3 })

    expect(moved.atoms.find((atom) => atom.id === 'a1')?.position).toEqual({
      x: 1,
      y: 2,
      z: 3,
    })
    expect(molecule.atoms.find((atom) => atom.id === 'a1')?.position).toEqual({
      x: 0,
      y: 0,
      z: 0,
    })
    expect(getConnectedBonds(moved, 'a1').map((bond) => bond.id)).toEqual(['b1'])
  })

  it('offsets new atom placement away from existing atoms', () => {
    const molecule = createTwoAtomMolecule()
    const position = getPlacementPosition(molecule, { x: 0, y: 0, z: 0 })

    expect(position).not.toEqual({ x: 0, y: 0, z: 0 })
    expect(
      molecule.atoms.every((atom) => {
        const distance = Math.sqrt(
          (position.x - atom.position.x) ** 2 +
            (position.y - atom.position.y) ** 2 +
            (position.z - atom.position.z) ** 2,
        )

        return distance >= 1.1
      }),
    ).toBe(true)
  })
})
