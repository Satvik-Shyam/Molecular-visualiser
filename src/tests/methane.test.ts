import { describe, expect, it } from 'vitest'
import { calculateBondAngle } from '../chemistry/geometry/moleculeGeometry'
import { METHANE_CARBON_ID, methane } from '../data/molecules/methane'

const carbons = methane.atoms.filter((atom) => atom.element === 'C')
const hydrogens = methane.atoms.filter((atom) => atom.element === 'H')

describe('methane molecule data', () => {
  it('contains one carbon at the origin and four hydrogen atoms', () => {
    expect(carbons).toHaveLength(1)
    expect(carbons[0]?.id).toBe(METHANE_CARBON_ID)
    expect(carbons[0]?.position).toEqual({ x: 0, y: 0, z: 0 })
    expect(hydrogens).toHaveLength(4)
  })

  it('contains four single bonds', () => {
    expect(methane.bonds).toHaveLength(4)
    expect(methane.bonds.every((bond) => bond.order === 'single')).toBe(true)
  })

  it('connects the carbon atom to every hydrogen atom', () => {
    const hydrogenIds = new Set(hydrogens.map((atom) => atom.id))

    expect(
      methane.bonds.every(
        (bond) =>
          bond.sourceId === METHANE_CARBON_ID && hydrogenIds.has(bond.targetId),
      ),
    ).toBe(true)
    expect(new Set(methane.bonds.map((bond) => bond.targetId)).size).toBe(4)
  })

  it('uses tetrahedral H-C-H bond angles', () => {
    for (let first = 0; first < hydrogens.length; first += 1) {
      for (let second = first + 1; second < hydrogens.length; second += 1) {
        const angle = calculateBondAngle(
          methane,
          METHANE_CARBON_ID,
          hydrogens[first]?.id ?? '',
          hydrogens[second]?.id ?? '',
        )
        expect(angle).toBeCloseTo(109.47, 1)
      }
    }
  })
})
