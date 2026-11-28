import type { ElementSymbol, Vec3 } from '../chemistry/core/molecule'

export type DipoleModelUnit = 'relative-model-units'

export interface BondDipole {
  bondId: string
  sourceAtomId: string
  targetAtomId: string
  sourceElement: ElementSymbol
  targetElement: ElementSymbol
  electronegativityDifference: number
  bondDirection: Vec3
  lessElectronegativeAtomId: string
  lessElectronegativeElement: ElementSymbol
  moreElectronegativeAtomId: string
  moreElectronegativeElement: ElementSymbol
  partialChargeDirection: Vec3
  dipoleVector: Vec3
  relativeStrength: number
  modelId: string
  unit: DipoleModelUnit
  arrowStart: Vec3
  arrowEnd: Vec3
}

export interface MolecularDipole {
  origin: Vec3
  components: Vec3
  magnitude: number
  direction: Vec3 | null
  polar: boolean
  tolerance: number
  unit: DipoleModelUnit
  bondContributions: readonly BondDipole[]
}

export const DIPOLE_ZERO_TOLERANCE = 1e-4

export const VECTOR_SCALE_LIMITS = {
  min: 0.4,
  max: 2.2,
  step: 0.1,
}
