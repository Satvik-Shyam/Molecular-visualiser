import type { Atom } from '../../chemistry/core/molecule'
import { calculateMolecularWeight } from '../../chemistry/core/moleculeProperties'
import { scaleToLength } from '../../chemistry/geometry/vectors'
import type { LibraryMolecule } from '../../types/molecularLibrary'
import {
  createBondAngleReference,
  createBondLengthReference,
} from './libraryMetadata'

export const SULFUR_DIOXIDE_SULFUR_ID = 'sulfur-dioxide-s-1'
export const SULFUR_DIOXIDE_OXYGEN_IDS = [
  'sulfur-dioxide-o-1',
  'sulfur-dioxide-o-2',
] as const

const BOND_LENGTH = 1.432
const BOND_ANGLE = 119.5
const HALF_ANGLE_RADIANS = (BOND_ANGLE / 2) * (Math.PI / 180)

const OXYGEN_DIRECTIONS = [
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

const OXYGEN_POSITIONS = OXYGEN_DIRECTIONS.map((direction) =>
  scaleToLength(direction, BOND_LENGTH),
)

const SULFUR_ATOM: Atom = {
  id: SULFUR_DIOXIDE_SULFUR_ID,
  element: 'S',
  position: { x: 0, y: 0, z: 0 },
}

const OXYGEN_ATOMS: Atom[] = SULFUR_DIOXIDE_OXYGEN_IDS.map((id, index) => ({
  id,
  element: 'O',
  position: OXYGEN_POSITIONS[index] ?? { x: 0, y: 0, z: 0 },
}))

const ATOMS: readonly Atom[] = [SULFUR_ATOM, ...OXYGEN_ATOMS]

export const sulfurDioxide: LibraryMolecule = {
  id: 'sulfur-dioxide',
  name: 'Sulfur dioxide',
  formula: 'SO₂',
  molecularWeight: calculateMolecularWeight(ATOMS),
  atoms: ATOMS,
  bonds: SULFUR_DIOXIDE_OXYGEN_IDS.map((id, index) => ({
    id: `sulfur-dioxide-bond-${index + 1}`,
    sourceId: SULFUR_DIOXIDE_SULFUR_ID,
    targetId: id,
    order: 'double',
  })),
  geometry: {
    kind: 'bent',
    bondLengths: SULFUR_DIOXIDE_OXYGEN_IDS.map((id, index) =>
      createBondLengthReference(
        `sulfur-dioxide-length-${index + 1}`,
        'S–O',
        SULFUR_DIOXIDE_SULFUR_ID,
        id,
        BOND_LENGTH,
      ),
    ),
    bondAngles: [
      createBondAngleReference(
        'sulfur-dioxide-angle-oso',
        'O–S–O',
        SULFUR_DIOXIDE_SULFUR_ID,
        SULFUR_DIOXIDE_OXYGEN_IDS[0],
        SULFUR_DIOXIDE_OXYGEN_IDS[1],
        BOND_ANGLE,
      ),
    ],
    referenceNote:
      'Equalized S–O distances use a simplified double-bond Lewis depiction of the resonance structures.',
  },
  properties: {
    description:
      'Sulfur dioxide is bent. Its bond dipoles do not cancel, so SO₂ is polar.',
    polarity: {
      classification: 'polar',
      basis: 'reference',
      note: 'Reference classification: bent geometry leaves a net dipole.',
    },
  },
}
