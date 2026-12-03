import { getChemicalSpeciesById, searchChemicalSpecies } from '../data/chemicalSpecies/speciesRegistry'
import { fetchPubChemProperties, fetchPubChemStructure } from './pubchemService'
import type {
  ChemicalSpeciesReference,
  PubChemSpeciesProperties,
  SpeciesStructureResult,
} from '../types/chemicalSpecies'

export interface SpeciesLoadResult {
  reference: ChemicalSpeciesReference
  properties: PubChemSpeciesProperties | null
  structure: SpeciesStructureResult
  warnings: string[]
}

export function searchSpecies(query: string): readonly ChemicalSpeciesReference[] {
  return searchChemicalSpecies(query)
}

export async function loadSpecies(
  id: string,
  signal?: AbortSignal,
): Promise<SpeciesLoadResult> {
  const reference = getChemicalSpeciesById(id)
  if (!reference) {
    throw new Error(`Unknown species: ${id}`)
  }

  const warnings: string[] = []
  let properties: PubChemSpeciesProperties | null = null
  try {
    properties = await fetchPubChemProperties(reference.pubchemCid, signal)
  } catch (err) {
    warnings.push(err instanceof Error ? err.message : 'Failed to load PubChem properties.')
  }

  let structure: SpeciesStructureResult
  try {
    structure = await fetchPubChemStructure(
      reference.pubchemCid,
      reference.id,
      reference.name,
      properties?.molecularFormula ?? reference.displayFormula,
      signal,
    )
  } catch (err) {
    warnings.push(err instanceof Error ? err.message : 'Failed to load PubChem structure.')
    structure = { molecule: null, source: 'unsupported', message: 'Structure unavailable.' }
  }

  // For monatomic ions, PubChem often has no 3D conformer; provide a simple single-atom structure.
  if (!structure.molecule && reference.category === 'monatomic-ion') {
    const element = reference.formula.replace(/[-+0-9]/g, '') as 'F' | 'Cl'
    structure = {
      molecule: {
        id: reference.id,
        name: reference.name,
        formula: reference.displayFormula,
        molecularWeight: properties?.molecularWeight ?? 0,
        atoms: [{ id: `${reference.id}-atom-1`, element, position: { x: 0, y: 0, z: 0 } }],
        bonds: [],
      },
      source: 'unsupported',
      message: 'Monatomic ion: no molecular bonds. Displaying a single atom representation.',
    }
  }

  return { reference, properties, structure, warnings }
}
