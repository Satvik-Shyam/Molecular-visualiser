import type { Molecule } from '../chemistry/core/molecule'

export type SpeciesCategory = 'monatomic-ion' | 'polyatomic-ion' | 'diatomic-ion'

export interface ChemicalSpeciesReference {
  id: string
  name: string
  formula: string
  displayFormula: string
  charge: number
  category: SpeciesCategory
  aliases: readonly string[]
  pubchemCid: number
  description: string
  formation: SpeciesFormationDefinition
  educationalNotes: readonly string[]
}

export interface FormationStage {
  id: string
  label: string
  explanation: string
  molecule: Molecule
  highlightAtomIds?: readonly string[]
}

export interface SpeciesFormationDefinition {
  mode: 'curated' | 'conceptual'
  title: string
  summary: string
  disclaimer: string
  stages: readonly FormationStage[]
}

export interface PubChemSpeciesProperties {
  cid: number
  iupacName: string
  molecularFormula: string
  molecularWeight: number | null
  charge: number
  smiles: string
  synonyms: readonly string[]
}

export interface SpeciesStructureResult {
  molecule: Molecule | null
  source: 'pubchem-3d' | 'pubchem-2d-fallback' | 'unsupported'
  message: string
}

export interface SpeciesExplanation {
  whatItIs: string
  chargeExplanation: string
  bonding: string
  geometry: string
  resonanceOrDistribution: string
  formation: string
  educationalFacts: readonly string[]
  source: 'deepseek' | 'fallback'
  disclaimer: string
}
