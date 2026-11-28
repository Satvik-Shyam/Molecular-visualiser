import type {
  BondOrder,
  ElementSymbol,
  Molecule,
  Vec3,
} from '../chemistry/core/molecule'

export type ReactionId =
  | 'hydrogen-chlorine'
  | 'hydrogen-oxygen'
  | 'methane-oxygen'

export type ReactionSide = 'reactant' | 'product'

export type ReactionVisualPhase =
  | 'reactants'
  | 'breaking'
  | 'forming'
  | 'products'

export type ReactionAtomVisualState = 'reactant' | 'changing' | 'product'

export type ReactionBondVisualState =
  | 'existing'
  | 'breaking'
  | 'forming'
  | 'product'

export interface ReactionKeyframe {
  time: number
  position: Vec3
}

export interface ReactionAtomDefinition {
  id: string
  element: ElementSymbol
  label: string
  reactantMoleculeId: string
  productMoleculeId: string
  keyframes: readonly ReactionKeyframe[]
}

export interface ReactionBondDefinition {
  id: string
  sourceId: string
  targetId: string
  order: BondOrder
  side: ReactionSide
  label: string
}

export interface ReactionMoleculeDefinition {
  id: string
  name: string
  formula: string
  side: ReactionSide
  coefficient: number
  atomIds: readonly string[]
  bondIds: readonly string[]
}

export interface ReactionBondEvent {
  id: string
  label: string
  type: 'break' | 'form'
  bondId: string
  startTime: number
  endTime: number
}

export interface ReactionStage {
  id: string
  label: string
  startTime: number
  endTime: number
  phase: ReactionVisualPhase
  explanation: string
  eventIds: readonly string[]
}

export interface ReactionDefinition {
  id: ReactionId
  name: string
  description: string
  equation: string
  summary: string
  reactants: readonly ReactionMoleculeDefinition[]
  products: readonly ReactionMoleculeDefinition[]
  atoms: readonly ReactionAtomDefinition[]
  bonds: readonly ReactionBondDefinition[]
  bondEvents: readonly ReactionBondEvent[]
  stages: readonly ReactionStage[]
  conservationNote: string
}

export interface ReactionFrame {
  reactionId: ReactionId
  progress: number
  stage: ReactionStage
  molecule: Molecule
  atomStates: Readonly<Record<string, ReactionAtomVisualState>>
  bondStates: Readonly<Record<string, ReactionBondVisualState>>
  bondOpacity: Readonly<Record<string, number>>
}
