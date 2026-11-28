import { ELEMENTS } from '../elements/elementData'
import type { Atom } from './molecule'

export function calculateMolecularWeight(atoms: readonly Atom[]): number {
  const total = atoms.reduce(
    (sum, atom) => sum + ELEMENTS[atom.element].atomicMass,
    0,
  )

  return Number(total.toFixed(3))
}
