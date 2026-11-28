import {
  MOLECULAR_GEOMETRY_LABELS,
  type MolecularGeometryKind,
} from '../../types/molecularLibrary'
import type { WhatIfMoleculeId } from '../../types/whatIf'

export interface WhatIfExplanationInput {
  moleculeId: WhatIfMoleculeId
  angleDegrees: number
  referenceAngleDegrees: number
  bondLength: number
  referenceBondLength: number
}

const TOLERANCE = 1e-6

export function isWhatIfModified(input: WhatIfExplanationInput): boolean {
  return (
    Math.abs(input.angleDegrees - input.referenceAngleDegrees) > TOLERANCE ||
    Math.abs(input.bondLength - input.referenceBondLength) > TOLERANCE
  )
}

export function getCurrentGeometryKind(
  input: WhatIfExplanationInput,
): MolecularGeometryKind {
  if (
    input.moleculeId === 'carbon-dioxide' &&
    Math.abs(input.angleDegrees - 180) > 0.5
  ) {
    return 'bent'
  }

  switch (input.moleculeId) {
    case 'water':
      return 'bent'
    case 'carbon-dioxide':
      return 'linear'
    case 'ammonia':
      return 'trigonal-pyramidal'
    case 'methane':
      return 'tetrahedral'
  }
}

export function getCurrentGeometryLabel(input: WhatIfExplanationInput): string {
  const baseLabel = MOLECULAR_GEOMETRY_LABELS[getCurrentGeometryKind(input)]

  if (!isWhatIfModified(input)) {
    return baseLabel
  }

  if (input.moleculeId === 'methane') {
    return `Distorted ${baseLabel.toLowerCase()} (hypothetical)`
  }

  return `${baseLabel} (hypothetical)`
}

export function getWhatIfExplanation(input: WhatIfExplanationInput): string {
  if (!isWhatIfModified(input)) {
    switch (input.moleculeId) {
      case 'water':
        return 'Water is normally bent with an H–O–H angle near 104.5°. Adjust the angle or bond length to explore a hypothetical geometry.'
      case 'carbon-dioxide':
        return 'Carbon dioxide is normally linear with equal C=O bonds. Adjust the angle or bond length to explore a hypothetical geometry.'
      case 'ammonia':
        return 'Ammonia has trigonal pyramidal geometry. The H–N–H bond angles describe the arrangement around nitrogen.'
      case 'methane':
        return 'The four C–H bonds are arranged tetrahedrally. The representative H–C–H angle is near 109.5°.'
    }
  }

  const angleDelta = input.angleDegrees - input.referenceAngleDegrees

  switch (input.moleculeId) {
    case 'water':
      return angleDelta > 0
        ? 'When the H–O–H bond angle increases, the molecular geometry becomes more open. This is a hypothetical geometry modification.'
        : 'When the H–O–H bond angle decreases, the molecular geometry becomes more compressed. This is a hypothetical geometry modification.'
    case 'carbon-dioxide':
      return 'Carbon dioxide is normally linear. Changing its bond angle produces a bent hypothetical structure.'
    case 'ammonia':
      return 'Ammonia has trigonal pyramidal geometry. The H–N–H bond angles describe the arrangement around nitrogen; this modified geometry is hypothetical.'
    case 'methane':
      return 'The four C–H bonds are arranged tetrahedrally. Changing the bond angles modifies the ideal tetrahedral arrangement; this is a hypothetical structure.'
  }
}
