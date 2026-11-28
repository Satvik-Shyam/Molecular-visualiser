import type { Atom } from '../../chemistry/core/molecule'
import { calculateMolecularWeight } from '../../chemistry/core/moleculeProperties'
import { scaleToLength } from '../../chemistry/geometry/vectors'
import type { LibraryMolecule } from '../../types/molecularLibrary'
import {
  createBondAngleReference,
  createBondLengthReference,
} from './libraryMetadata'

export const FORMALDEHYDE_CARBON_ID = 'formaldehyde-c-1'
export const FORMALDEHYDE_OXYGEN_ID = 'formaldehyde-o-1'
export const FORMALDEHYDE_HYDROGEN_IDS = [
  'formaldehyde-h-1',
  'formaldehyde-h-2',
] as const

const CARBON_OXYGEN_BOND_LENGTH = 1.21
const CARBON_HYDROGEN_BOND_LENGTH = 1.09
const HYDROGEN_CARBON_HYDROGEN_ANGLE = 116.5
const HALF_HYDROGEN_ANGLE_RADIANS =
  (HYDROGEN_CARBON_HYDROGEN_ANGLE / 2) * (Math.PI / 180)

const HYDROGEN_DIRECTIONS = [
  {
    x: -Math.cos(HALF_HYDROGEN_ANGLE_RADIANS),
    y: Math.sin(HALF_HYDROGEN_ANGLE_RADIANS),
    z: 0,
  },
  {
    x: -Math.cos(HALF_HYDROGEN_ANGLE_RADIANS),
    y: -Math.sin(HALF_HYDROGEN_ANGLE_RADIANS),
    z: 0,
  },
]

const HYDROGEN_POSITIONS = HYDROGEN_DIRECTIONS.map((direction) =>
  scaleToLength(direction, CARBON_HYDROGEN_BOND_LENGTH),
)

const CARBON_ATOM: Atom = {
  id: FORMALDEHYDE_CARBON_ID,
  element: 'C',
  position: { x: 0, y: 0, z: 0 },
}

const OXYGEN_ATOM: Atom = {
  id: FORMALDEHYDE_OXYGEN_ID,
  element: 'O',
  position: { x: CARBON_OXYGEN_BOND_LENGTH, y: 0, z: 0 },
}

const HYDROGEN_ATOMS: Atom[] = FORMALDEHYDE_HYDROGEN_IDS.map((id, index) => ({
  id,
  element: 'H',
  position: HYDROGEN_POSITIONS[index] ?? { x: 0, y: 0, z: 0 },
}))

const ATOMS: readonly Atom[] = [
  CARBON_ATOM,
  OXYGEN_ATOM,
  ...HYDROGEN_ATOMS,
]

export const formaldehyde: LibraryMolecule = {
  id: 'formaldehyde',
  name: 'Formaldehyde',
  formula: 'CH₂O',
  molecularWeight: calculateMolecularWeight(ATOMS),
  atoms: ATOMS,
  bonds: [
    {
      id: 'formaldehyde-bond-co',
      sourceId: FORMALDEHYDE_CARBON_ID,
      targetId: FORMALDEHYDE_OXYGEN_ID,
      order: 'double',
    },
    ...FORMALDEHYDE_HYDROGEN_IDS.map((id, index) => ({
      id: `formaldehyde-bond-ch-${index + 1}`,
      sourceId: FORMALDEHYDE_CARBON_ID,
      targetId: id,
      order: 'single' as const,
    })),
  ],
  geometry: {
    kind: 'trigonal-planar',
    bondLengths: [
      createBondLengthReference(
        'formaldehyde-length-co',
        'C=O',
        FORMALDEHYDE_CARBON_ID,
        FORMALDEHYDE_OXYGEN_ID,
        CARBON_OXYGEN_BOND_LENGTH,
      ),
      ...FORMALDEHYDE_HYDROGEN_IDS.map((id, index) =>
        createBondLengthReference(
          `formaldehyde-length-ch-${index + 1}`,
          'C–H',
          FORMALDEHYDE_CARBON_ID,
          id,
          CARBON_HYDROGEN_BOND_LENGTH,
        ),
      ),
    ],
    bondAngles: [
      createBondAngleReference(
        'formaldehyde-angle-hch',
        'H–C–H',
        FORMALDEHYDE_CARBON_ID,
        FORMALDEHYDE_HYDROGEN_IDS[0],
        FORMALDEHYDE_HYDROGEN_IDS[1],
        HYDROGEN_CARBON_HYDROGEN_ANGLE,
      ),
      createBondAngleReference(
        'formaldehyde-angle-och',
        'O–C–H',
        FORMALDEHYDE_CARBON_ID,
        FORMALDEHYDE_OXYGEN_ID,
        FORMALDEHYDE_HYDROGEN_IDS[0],
        121.8,
      ),
    ],
    referenceNote:
      'Planar trigonal coordinates using approximate H–C–H and O–C–H reference angles.',
  },
  properties: {
    description:
      'Formaldehyde is planar around carbon and contains a C=O double bond. Its asymmetric charge distribution makes it polar.',
    polarity: {
      classification: 'polar',
      basis: 'reference',
      note: 'Reference classification: the C=O bond and asymmetric shape give a net dipole.',
    },
  },
}
