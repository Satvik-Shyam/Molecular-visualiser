import type { Atom } from '../../chemistry/core/molecule'
import { calculateMolecularWeight } from '../../chemistry/core/moleculeProperties'
import { scaleToLength } from '../../chemistry/geometry/vectors'
import type { LibraryMolecule } from '../../types/molecularLibrary'
import {
  createBondAngleReference,
  createBondLengthReference,
} from './libraryMetadata'

export const METHANE_CARBON_ID = 'methane-c-1'
export const METHANE_HYDROGEN_IDS = [
  'methane-h-1',
  'methane-h-2',
  'methane-h-3',
  'methane-h-4',
] as const

const BOND_LENGTH = 1.09

const TETRAHEDRAL_DIRECTIONS = [
  { x: 1, y: 1, z: 1 },
  { x: 1, y: -1, z: -1 },
  { x: -1, y: 1, z: -1 },
  { x: -1, y: -1, z: 1 },
]

const HYDROGEN_POSITIONS = TETRAHEDRAL_DIRECTIONS.map((direction) =>
  scaleToLength(direction, BOND_LENGTH),
)

const HYDROGEN_ATOMS: Atom[] = METHANE_HYDROGEN_IDS.map((id, index) => ({
  id,
  element: 'H',
  position: HYDROGEN_POSITIONS[index] ?? { x: 0, y: 0, z: 0 },
}))

const CARBON_ATOM: Atom = {
  id: METHANE_CARBON_ID,
  element: 'C',
  position: { x: 0, y: 0, z: 0 },
}

const ATOMS: readonly Atom[] = [CARBON_ATOM, ...HYDROGEN_ATOMS]

export const methane: LibraryMolecule = {
  id: 'methane',
  name: 'Methane',
  formula: 'CH₄',
  molecularWeight: calculateMolecularWeight(ATOMS),
  atoms: ATOMS,
  bonds: METHANE_HYDROGEN_IDS.map((id, index) => ({
    id: `methane-bond-${index + 1}`,
    sourceId: METHANE_CARBON_ID,
    targetId: id,
    order: 'single',
  })),
  geometry: {
    kind: 'tetrahedral',
    bondLengths: METHANE_HYDROGEN_IDS.map((id, index) =>
      createBondLengthReference(
        `methane-length-${index + 1}`,
        'C–H',
        METHANE_CARBON_ID,
        id,
        BOND_LENGTH,
      ),
    ),
    bondAngles: [
      createBondAngleReference(
        'methane-angle-hch',
        'H–C–H',
        METHANE_CARBON_ID,
        METHANE_HYDROGEN_IDS[0],
        METHANE_HYDROGEN_IDS[1],
        109.5,
      ),
    ],
    referenceNote:
      'Idealized tetrahedral coordinates with a representative H–C–H angle near 109.5°.',
  },
  properties: {
    description:
      'Methane is the simplest hydrocarbon. Its symmetric tetrahedral shape makes the molecule nonpolar.',
    polarity: {
      classification: 'nonpolar',
      basis: 'reference',
      note: 'Reference classification: symmetric C–H bond dipoles cancel.',
    },
  },
}
