import type { Atom } from '../../chemistry/core/molecule'
import { calculateMolecularWeight } from '../../chemistry/core/moleculeProperties'
import { scaleToLength } from '../../chemistry/geometry/vectors'
import type { LibraryMolecule } from '../../types/molecularLibrary'
import {
  createBondAngleReference,
  createBondLengthReference,
} from './libraryMetadata'

export const WATER_OXYGEN_ID = 'water-o-1'
export const WATER_HYDROGEN_IDS = ['water-h-1', 'water-h-2'] as const

const BOND_LENGTH = 0.958
const BOND_ANGLE = 104.5
const HALF_ANGLE_RADIANS = (BOND_ANGLE / 2) * (Math.PI / 180)

const HYDROGEN_DIRECTIONS = [
  {
    x: Math.sin(HALF_ANGLE_RADIANS),
    y: Math.cos(HALF_ANGLE_RADIANS),
    z: 0,
  },
  {
    x: -Math.sin(HALF_ANGLE_RADIANS),
    y: Math.cos(HALF_ANGLE_RADIANS),
    z: 0,
  },
]

const HYDROGEN_POSITIONS = HYDROGEN_DIRECTIONS.map((direction) =>
  scaleToLength(direction, BOND_LENGTH),
)

const OXYGEN_ATOM: Atom = {
  id: WATER_OXYGEN_ID,
  element: 'O',
  position: { x: 0, y: 0, z: 0 },
}

const HYDROGEN_ATOMS: Atom[] = WATER_HYDROGEN_IDS.map((id, index) => ({
  id,
  element: 'H',
  position: HYDROGEN_POSITIONS[index] ?? { x: 0, y: 0, z: 0 },
}))

const ATOMS: readonly Atom[] = [OXYGEN_ATOM, ...HYDROGEN_ATOMS]

export const water: LibraryMolecule = {
  id: 'water',
  name: 'Water',
  formula: 'H₂O',
  molecularWeight: calculateMolecularWeight(ATOMS),
  atoms: ATOMS,
  bonds: WATER_HYDROGEN_IDS.map((id, index) => ({
    id: `water-bond-${index + 1}`,
    sourceId: WATER_OXYGEN_ID,
    targetId: id,
    order: 'single',
  })),
  geometry: {
    kind: 'bent',
    bondLengths: WATER_HYDROGEN_IDS.map((id, index) =>
      createBondLengthReference(
        `water-length-${index + 1}`,
        'O–H',
        WATER_OXYGEN_ID,
        id,
        BOND_LENGTH,
      ),
    ),
    bondAngles: [
      createBondAngleReference(
        'water-angle-hoh',
        'H–O–H',
        WATER_OXYGEN_ID,
        WATER_HYDROGEN_IDS[0],
        WATER_HYDROGEN_IDS[1],
        BOND_ANGLE,
      ),
    ],
    referenceNote:
      'Idealized bent coordinates using an H–O–H angle of approximately 104.5°.',
  },
  properties: {
    description:
      'Water has a bent shape and two polar O–H bonds. Their dipoles do not cancel, so water is polar.',
    polarity: {
      classification: 'polar',
      basis: 'reference',
      note: 'Reference classification: bent geometry leaves a net dipole.',
    },
  },
}
