import { getLibraryMoleculeById } from './molecularLibrary'
import type { LibraryMolecule } from '../../types/molecularLibrary'
import { WHAT_IF_MOLECULE_IDS, type WhatIfMoleculeId } from '../../types/whatIf'

export interface WhatIfLibraryEntry {
  id: WhatIfMoleculeId
  molecule: LibraryMolecule
}

export const WHAT_IF_LIBRARY: readonly WhatIfLibraryEntry[] =
  WHAT_IF_MOLECULE_IDS.map((id) => {
    const molecule = getLibraryMoleculeById(id)

    if (!molecule) {
      throw new Error(`Missing library molecule for What-If Lab: ${id}`)
    }

    return { id, molecule }
  })

export function getWhatIfLibraryEntry(
  id: WhatIfMoleculeId,
): WhatIfLibraryEntry | undefined {
  return WHAT_IF_LIBRARY.find((entry) => entry.id === id)
}
