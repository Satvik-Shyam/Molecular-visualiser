import type { LibraryMolecule } from '../../types/molecularLibrary'
import { ammonia } from './ammonia'
import { boronTrifluoride } from './boronTrifluoride'
import { carbonDioxide } from './carbonDioxide'
import { formaldehyde } from './formaldehyde'
import { hydrogenChloride } from './hydrogenChloride'
import { methane } from './methane'
import { sulfurDioxide } from './sulfurDioxide'
import { water } from './water'

export const MOLECULAR_LIBRARY: readonly LibraryMolecule[] = [
  water,
  carbonDioxide,
  methane,
  ammonia,
  boronTrifluoride,
  hydrogenChloride,
  sulfurDioxide,
  formaldehyde,
]

export const DEFAULT_LIBRARY_MOLECULE_ID = 'methane'

export const LIBRARY_MOLECULE_IDS = MOLECULAR_LIBRARY.map(
  (molecule) => molecule.id,
)

export function getLibraryMoleculeById(id: string): LibraryMolecule | undefined {
  return MOLECULAR_LIBRARY.find((molecule) => molecule.id === id)
}

export function searchLibraryMolecules(query: string): readonly LibraryMolecule[] {
  const normalized = query.trim().toLowerCase()

  if (!normalized) {
    return MOLECULAR_LIBRARY
  }

  return MOLECULAR_LIBRARY.filter(
    (molecule) =>
      molecule.name.toLowerCase().includes(normalized) ||
      molecule.formula.toLowerCase().includes(normalized) ||
      molecule.id.includes(normalized),
  )
}
