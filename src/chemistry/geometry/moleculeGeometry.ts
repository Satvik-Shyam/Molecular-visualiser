import type { Molecule } from '../core/molecule'
import { angleBetweenDegrees, subtract } from './vectors'

export function calculateBondAngle(
  molecule: Molecule,
  centerAtomId: string,
  firstNeighborId: string,
  secondNeighborId: string,
): number {
  const center = molecule.atoms.find((atom) => atom.id === centerAtomId)
  const first = molecule.atoms.find((atom) => atom.id === firstNeighborId)
  const second = molecule.atoms.find((atom) => atom.id === secondNeighborId)

  if (!center || !first || !second) {
    throw new Error('Bond angle references an atom that is not in the molecule.')
  }

  return angleBetweenDegrees(
    subtract(first.position, center.position),
    subtract(second.position, center.position),
  )
}
