export const WHAT_IF_MOLECULE_IDS = [
  'water',
  'carbon-dioxide',
  'ammonia',
  'methane',
] as const

export type WhatIfMoleculeId = (typeof WHAT_IF_MOLECULE_IDS)[number]

export const DEFAULT_WHAT_IF_MOLECULE_ID: WhatIfMoleculeId = 'water'

export interface WhatIfParameters {
  angleDegrees: number
  bondLength: number
}

export interface WhatIfRange {
  min: number
  max: number
  step: number
}

export interface WhatIfConstraints {
  angle: WhatIfRange
  bondLength: WhatIfRange
}

export function isWhatIfMoleculeId(id: string): id is WhatIfMoleculeId {
  return (WHAT_IF_MOLECULE_IDS as readonly string[]).includes(id)
}
