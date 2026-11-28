import type { Atom } from '../../chemistry/core/molecule'
import { calculateMolecularWeight } from '../../chemistry/core/moleculeProperties'
import type { LibraryMolecule } from '../../types/molecularLibrary'
import {
  createBondAngleReference,
  createBondLengthReference,
} from './libraryMetadata'

export const CARBON_DIOXIDE_CARBON_ID = 'carbon-dioxide-c-1'
export const CARBON_DIOXIDE_OXYGEN_IDS = [
  'carbon-dioxide-o-1',
  'carbon-dioxide-o-2',
] as const

const BOND_LENGTH = 1.16

const OXYGEN_ATOMS: Atom[] = CARBON_DIOXIDE_OXYGEN_IDS.map((id, index) => ({
  id,
  element: 'O',
  position: { x: index === 0 ? BOND_LENGTH : -BOND_LENGTH, y: 0, z: 0 },
}))

const CARBON_ATOM: Atom = {
  id: CARBON_DIOXIDE_CARBON_ID,
  element: 'C',
  position: { x: 0, y: 0, z: 0 },
}

const ATOMS: readonly Atom[] = [CARBON_ATOM, ...OXYGEN_ATOMS]

export const carbonDioxide: LibraryMolecule = {
  id: 'carbon-dioxide',
  name: 'Carbon dioxide',
  formula: 'CO₂',
  molecularWeight: calculateMolecularWeight(ATOMS),
  atoms: ATOMS,
  bonds: CARBON_DIOXIDE_OXYGEN_IDS.map((id, index) => ({
    id: `carbon-dioxide-bond-${index + 1}`,
    sourceId: CARBON_DIOXIDE_CARBON_ID,
    targetId: id,
    order: 'double',
  })),
  geometry: {
    kind: 'linear',
    bondLengths: CARBON_DIOXIDE_OXYGEN_IDS.map((id, index) =>
      createBondLengthReference(
        `carbon-dioxide-length-${index + 1}`,
        'C=O',
        CARBON_DIOXIDE_CARBON_ID,
        id,
        BOND_LENGTH,
      ),
    ),
    bondAngles: [
      createBondAngleReference(
        'carbon-dioxide-angle-oco',
        'O–C–O',
        CARBON_DIOXIDE_CARBON_ID,
        CARBON_DIOXIDE_OXYGEN_IDS[0],
        CARBON_DIOXIDE_OXYGEN_IDS[1],
        180,
      ),
    ],
    referenceNote:
      'Idealized linear coordinates with two equal C=O double bonds near 1.16 Å.',
  },
  properties: {
    description:
      'Carbon dioxide is linear with two C=O double bonds. The equal bond dipoles oppose each other, so the molecule is nonpolar.',
    polarity: {
      classification: 'nonpolar',
      basis: 'reference',
      note: 'Reference classification: symmetric linear molecule cancels C=O bond dipoles.',
    },
  },
}
