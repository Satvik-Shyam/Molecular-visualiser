import type { Atom } from '../../chemistry/core/molecule'
import { calculateMolecularWeight } from '../../chemistry/core/moleculeProperties'
import { scaleToLength } from '../../chemistry/geometry/vectors'
import type { LibraryMolecule } from '../../types/molecularLibrary'
import {
  createBondAngleReference,
  createBondLengthReference,
} from './libraryMetadata'

export const AMMONIA_NITROGEN_ID = 'ammonia-n-1'
export const AMMONIA_HYDROGEN_IDS = [
  'ammonia-h-1',
  'ammonia-h-2',
  'ammonia-h-3',
] as const

const BOND_LENGTH = 1.012
const BOND_ANGLE = 106.7
const COSINE_POLAR =
  Math.sqrt(
    (Math.cos((BOND_ANGLE * Math.PI) / 180) + 0.5) / 1.5,
  )
const SINE_POLAR = Math.sqrt(1 - COSINE_POLAR ** 2)

const HYDROGEN_DIRECTIONS = AMMONIA_HYDROGEN_IDS.map((_, index) => {
  const azimuth = (index / 3) * Math.PI * 2

  return {
    x: SINE_POLAR * Math.cos(azimuth),
    y: SINE_POLAR * Math.sin(azimuth),
    z: -COSINE_POLAR,
  }
})

const HYDROGEN_POSITIONS = HYDROGEN_DIRECTIONS.map((direction) =>
  scaleToLength(direction, BOND_LENGTH),
)

const NITROGEN_ATOM: Atom = {
  id: AMMONIA_NITROGEN_ID,
  element: 'N',
  position: { x: 0, y: 0, z: 0 },
}

const HYDROGEN_ATOMS: Atom[] = AMMONIA_HYDROGEN_IDS.map((id, index) => ({
  id,
  element: 'H',
  position: HYDROGEN_POSITIONS[index] ?? { x: 0, y: 0, z: 0 },
}))

const ATOMS: readonly Atom[] = [NITROGEN_ATOM, ...HYDROGEN_ATOMS]

export const ammonia: LibraryMolecule = {
  id: 'ammonia',
  name: 'Ammonia',
  formula: 'NH₃',
  molecularWeight: calculateMolecularWeight(ATOMS),
  atoms: ATOMS,
  bonds: AMMONIA_HYDROGEN_IDS.map((id, index) => ({
    id: `ammonia-bond-${index + 1}`,
    sourceId: AMMONIA_NITROGEN_ID,
    targetId: id,
    order: 'single',
  })),
  geometry: {
    kind: 'trigonal-pyramidal',
    bondLengths: AMMONIA_HYDROGEN_IDS.map((id, index) =>
      createBondLengthReference(
        `ammonia-length-${index + 1}`,
        'N–H',
        AMMONIA_NITROGEN_ID,
        id,
        BOND_LENGTH,
      ),
    ),
    bondAngles: [
      createBondAngleReference(
        'ammonia-angle-hnh',
        'H–N–H',
        AMMONIA_NITROGEN_ID,
        AMMONIA_HYDROGEN_IDS[0],
        AMMONIA_HYDROGEN_IDS[1],
        BOND_ANGLE,
      ),
    ],
    referenceNote:
      'Idealized trigonal-pyramidal coordinates with H–N–H angles near 107°.',
  },
  properties: {
    description:
      'Ammonia has a trigonal pyramidal shape caused by a lone pair on nitrogen. The asymmetric shape makes ammonia polar.',
    polarity: {
      classification: 'polar',
      basis: 'reference',
      note: 'Reference classification: trigonal pyramidal shape leaves a net dipole.',
    },
  },
}
