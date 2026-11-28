import type { ElementSymbol } from '../chemistry/core/molecule'
import type { WhatIfMoleculeId } from './whatIf'

export const SUBSTITUTION_IDS = [
  'methane-to-chloromethane',
  'water-to-hydrogen-sulfide',
  'ammonia-to-phosphine',
] as const

export type SubstitutionId = (typeof SUBSTITUTION_IDS)[number]

export type SubstitutionTargetRole = 'central' | 'radial'

export interface SubstitutionDefinition {
  id: SubstitutionId
  label: string
  sourceMoleculeId: WhatIfMoleculeId
  targetRole: SubstitutionTargetRole
  targetIndex: number
  expectedOriginalElement: ElementSymbol
  replacementElement: ElementSymbol
  productName: string
  formulaOrder: readonly ElementSymbol[]
  bondAngleDegrees: number
  bondLength: number
  referenceNote: string
  description: string
}

export interface SubstitutionChange {
  atomId: string
  fromElement: ElementSymbol
  toElement: ElementSymbol
  bondIds: readonly string[]
}

export interface ActiveSubstitution {
  definitionId: SubstitutionId
  targetAtomId: string
  fromElement: ElementSymbol
  toElement: ElementSymbol
  productName: string
  productFormula: string
  changes: readonly SubstitutionChange[]
  warnings: readonly string[]
  explanation: string
}
