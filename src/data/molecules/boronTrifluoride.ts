import type { Atom } from '../../chemistry/core/molecule'
import { calculateMolecularWeight } from '../../chemistry/core/moleculeProperties'
import { scaleToLength } from '../../chemistry/geometry/vectors'
import type { LibraryMolecule } from '../../types/molecularLibrary'
import {
  createBondAngleReference,
  createBondLengthReference,
} from './libraryMetadata'

export const BORON_TRIFLUORIDE_BORON_ID = 'boron-trifluoride-b-1'
export const BORON_TRIFLUORIDE_FLUORINE_IDS = [
  'boron-trifluoride-f-1',
  'boron-trifluoride-f-2',
  'boron-trifluoride-f-3',
] as const

const BOND_LENGTH = 1.31

const FLUORINE_DIRECTIONS = BORON_TRIFLUORIDE_FLUORINE_IDS.map((_, index) => {
  const angle = (index / 3) * Math.PI * 2

  return {
    x: Math.cos(angle),
    y: Math.sin(angle),
    z: 0,
  }
})

const FLUORINE_POSITIONS = FLUORINE_DIRECTIONS.map((direction) =>
  scaleToLength(direction, BOND_LENGTH),
)

const BORON_ATOM: Atom = {
  id: BORON_TRIFLUORIDE_BORON_ID,
  element: 'B',
  position: { x: 0, y: 0, z: 0 },
}

const FLUORINE_ATOMS: Atom[] = BORON_TRIFLUORIDE_FLUORINE_IDS.map(
  (id, index) => ({
    id,
    element: 'F',
    position: FLUORINE_POSITIONS[index] ?? { x: 0, y: 0, z: 0 },
  }),
)

const ATOMS: readonly Atom[] = [BORON_ATOM, ...FLUORINE_ATOMS]

export const boronTrifluoride: LibraryMolecule = {
  id: 'boron-trifluoride',
  name: 'Boron trifluoride',
  formula: 'BF₃',
  molecularWeight: calculateMolecularWeight(ATOMS),
  atoms: ATOMS,
  bonds: BORON_TRIFLUORIDE_FLUORINE_IDS.map((id, index) => ({
    id: `boron-trifluoride-bond-${index + 1}`,
    sourceId: BORON_TRIFLUORIDE_BORON_ID,
    targetId: id,
    order: 'single',
  })),
  geometry: {
    kind: 'trigonal-planar',
    bondLengths: BORON_TRIFLUORIDE_FLUORINE_IDS.map((id, index) =>
      createBondLengthReference(
        `boron-trifluoride-length-${index + 1}`,
        'B–F',
        BORON_TRIFLUORIDE_BORON_ID,
        id,
        BOND_LENGTH,
      ),
    ),
    bondAngles: [
      createBondAngleReference(
        'boron-trifluoride-angle-fbf',
        'F–B–F',
        BORON_TRIFLUORIDE_BORON_ID,
        BORON_TRIFLUORIDE_FLUORINE_IDS[0],
        BORON_TRIFLUORIDE_FLUORINE_IDS[1],
        120,
      ),
    ],
    referenceNote:
      'Idealized trigonal-planar coordinates with three equal B–F bonds near 120°.',
  },
  properties: {
    description:
      'Boron trifluoride is planar with three equal B–F bonds. Its symmetric shape makes it nonpolar even though each bond is polar.',
    polarity: {
      classification: 'nonpolar',
      basis: 'reference',
      note: 'Reference classification: symmetric trigonal-planar geometry cancels B–F bond dipoles.',
    },
  },
}
