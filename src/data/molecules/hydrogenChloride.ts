import type { Atom } from '../../chemistry/core/molecule'
import { calculateMolecularWeight } from '../../chemistry/core/moleculeProperties'
import type { LibraryMolecule } from '../../types/molecularLibrary'
import { createBondLengthReference } from './libraryMetadata'

export const HYDROGEN_CHLORIDE_HYDROGEN_ID = 'hydrogen-chloride-h-1'
export const HYDROGEN_CHLORIDE_CHLORINE_ID = 'hydrogen-chloride-cl-1'

const BOND_LENGTH = 1.275

const HYDROGEN_ATOM: Atom = {
  id: HYDROGEN_CHLORIDE_HYDROGEN_ID,
  element: 'H',
  position: { x: 0, y: 0, z: 0 },
}

const CHLORINE_ATOM: Atom = {
  id: HYDROGEN_CHLORIDE_CHLORINE_ID,
  element: 'Cl',
  position: { x: BOND_LENGTH, y: 0, z: 0 },
}

const ATOMS: readonly Atom[] = [HYDROGEN_ATOM, CHLORINE_ATOM]

export const hydrogenChloride: LibraryMolecule = {
  id: 'hydrogen-chloride',
  name: 'Hydrogen chloride',
  formula: 'HCl',
  molecularWeight: calculateMolecularWeight(ATOMS),
  atoms: ATOMS,
  bonds: [
    {
      id: 'hydrogen-chloride-bond-1',
      sourceId: HYDROGEN_CHLORIDE_HYDROGEN_ID,
      targetId: HYDROGEN_CHLORIDE_CHLORINE_ID,
      order: 'single',
    },
  ],
  geometry: {
    kind: 'linear',
    bondLengths: [
      createBondLengthReference(
        'hydrogen-chloride-length-1',
        'H–Cl',
        HYDROGEN_CHLORIDE_HYDROGEN_ID,
        HYDROGEN_CHLORIDE_CHLORINE_ID,
        BOND_LENGTH,
      ),
    ],
    bondAngles: [],
    referenceNote:
      'Diatomic molecule; no bond angle is defined. The H–Cl distance is an approximate teaching value.',
  },
  properties: {
    description:
      'Hydrogen chloride is a heteronuclear diatomic molecule. The unequal sharing of electrons makes HCl polar.',
    polarity: {
      classification: 'polar',
      basis: 'reference',
      note: 'Reference classification: heteronuclear diatomic molecules are polar.',
    },
  },
}
