import type { Molecule } from '../chemistry/core/molecule'

export type MolecularGeometryKind =
  | 'linear'
  | 'bent'
  | 'trigonal-planar'
  | 'trigonal-pyramidal'
  | 'tetrahedral'

export const MOLECULAR_GEOMETRY_LABELS: Record<MolecularGeometryKind, string> = {
  linear: 'Linear',
  bent: 'Bent',
  'trigonal-planar': 'Trigonal planar',
  'trigonal-pyramidal': 'Trigonal pyramidal',
  tetrahedral: 'Tetrahedral',
}

export type PolarityClassification = 'polar' | 'nonpolar'

export interface BondLengthReference {
  id: string
  label: string
  atomIds: readonly [string, string]
  length: number
}

export interface BondAngleReference {
  id: string
  label: string
  atomIds: readonly [string, string, string]
  angleDegrees: number
}

export interface MolecularGeometryMetadata {
  kind: MolecularGeometryKind
  bondLengths: readonly BondLengthReference[]
  bondAngles: readonly BondAngleReference[]
  referenceNote?: string
}

export interface PolarityMetadata {
  classification: PolarityClassification
  basis: 'reference'
  note?: string
}

export interface MolecularPropertyMetadata {
  description: string
  polarity: PolarityMetadata
}

export interface LibraryMolecule extends Molecule {
  geometry: MolecularGeometryMetadata
  properties: MolecularPropertyMetadata
}
