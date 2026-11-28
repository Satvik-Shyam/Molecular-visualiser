import type { Molecule, Vec3 } from '../core/molecule'
import { add, length, scale } from '../geometry/vectors'
import { calculateBondDipoles } from './bondDipole'
import {
  DIPOLE_ZERO_TOLERANCE,
  type MolecularDipole,
} from '../../types/dipole'

function calculateCentre(positions: readonly Vec3[]): Vec3 {
  if (positions.length === 0) {
    throw new Error('Cannot calculate a dipole for a molecule with no atoms.')
  }

  return positions.reduce(
    (total, position) => add(total, position),
    { x: 0, y: 0, z: 0 },
  )
}

export function calculateMolecularDipole(
  molecule: Molecule,
): MolecularDipole {
  const bondContributions = calculateBondDipoles(molecule)
  const components = bondContributions.reduce(
    (total, contribution) => add(total, contribution.dipoleVector),
    { x: 0, y: 0, z: 0 },
  )
  const magnitude = length(components)
  const polar = magnitude > DIPOLE_ZERO_TOLERANCE
  const origin = scale(
    calculateCentre(molecule.atoms.map((atom) => atom.position)),
    1 / molecule.atoms.length,
  )

  return {
    origin,
    components,
    magnitude,
    direction: polar ? scale(components, 1 / magnitude) : null,
    polar,
    tolerance: DIPOLE_ZERO_TOLERANCE,
    unit: 'relative-model-units',
    bondContributions,
  }
}
