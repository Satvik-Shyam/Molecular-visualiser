import type { MolecularDipole } from '../../types/dipole'
import type { WhatIfMoleculeId } from '../../types/whatIf'

export interface DipoleExplanationInput {
  moleculeId: WhatIfMoleculeId
  angleDegrees: number
  dipole: MolecularDipole
}

function isNear(value: number, target: number, tolerance: number): boolean {
  return Math.abs(value - target) <= tolerance
}

export function getDipoleExplanation(input: DipoleExplanationInput): string {
  const { dipole, moleculeId } = input

  if (!dipole.polar) {
    switch (moleculeId) {
      case 'water':
        if (isNear(input.angleDegrees, 180, 0.25)) {
          return 'The two equal O-H bond dipoles point in opposite directions. Their vector sum is approximately zero in this idealized geometry.'
        }
        return 'The calculated O-H bond dipole contributions cancel in this idealized geometry, so there is no net molecular dipole.'
      case 'carbon-dioxide':
        return 'Although each C=O bond is polar, the linear molecular geometry causes the two equal bond dipoles to cancel.'
      case 'ammonia':
        return 'The calculated N-H bond dipole contributions cancel in this modified geometry, so there is no net molecular dipole.'
      case 'methane':
        return 'The four equivalent C-H bond contributions cancel under ideal tetrahedral symmetry.'
    }
  }

  switch (moleculeId) {
    case 'water':
      return 'Each O-H bond is polar. Because the molecule is bent, the two bond dipoles do not cancel, producing a net molecular dipole.'
    case 'carbon-dioxide':
      return 'When the O-C-O angle changes, the bond dipoles no longer point in exactly opposite directions. A resultant molecular dipole appears.'
    case 'ammonia':
      return 'The trigonal pyramidal arrangement of N-H bonds produces a nonzero resultant molecular dipole.'
    case 'methane':
      return 'The modified geometry no longer cancels all four C-H bond contributions, producing a nonzero resultant molecular dipole.'
  }
}
