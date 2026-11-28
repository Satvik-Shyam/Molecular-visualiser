import type { LibraryMolecule } from '../../types/molecularLibrary'
import type {
  WhatIfConstraints,
  WhatIfMoleculeId,
  WhatIfParameters,
} from '../../types/whatIf'
import type { Vec3 } from '../core/molecule'
import { scaleToLength } from './vectors'

const RADIANS_PER_DEGREE = Math.PI / 180
const IDEAL_TETRAHEDRAL_ANGLE = 109.5
const IDEAL_TETRAHEDRAL_DIRECTIONS: readonly Vec3[] = [
  { x: 1, y: 1, z: 1 },
  { x: 1, y: -1, z: -1 },
  { x: -1, y: 1, z: -1 },
  { x: -1, y: -1, z: 1 },
].map((direction) => scaleToLength(direction, 1))

const EXPECTED_RADIAL_COUNT: Record<WhatIfMoleculeId, number> = {
  water: 2,
  'carbon-dioxide': 2,
  ammonia: 3,
  methane: 4,
}

export const WHAT_IF_CONSTRAINTS: Record<WhatIfMoleculeId, WhatIfConstraints> = {
  water: {
    angle: { min: 60, max: 180, step: 0.1 },
    bondLength: { min: 0.6, max: 1.6, step: 0.001 },
  },
  'carbon-dioxide': {
    angle: { min: 60, max: 180, step: 0.1 },
    bondLength: { min: 0.8, max: 1.6, step: 0.001 },
  },
  ammonia: {
    angle: { min: 90, max: 118, step: 0.1 },
    bondLength: { min: 0.7, max: 1.5, step: 0.001 },
  },
  methane: {
    angle: { min: 95, max: 125, step: 0.1 },
    bondLength: { min: 0.8, max: 1.5, step: 0.001 },
  },
}

function assertFinite(value: number, label: string): void {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be a finite number.`)
  }
}

function assertWithinRange(
  value: number,
  range: { min: number; max: number },
  label: string,
): void {
  assertFinite(value, label)

  if (value < range.min || value > range.max) {
    throw new Error(`${label} must be between ${range.min} and ${range.max}.`)
  }
}

export function validateWhatIfParameters(
  moleculeId: WhatIfMoleculeId,
  parameters: WhatIfParameters,
): void {
  const constraints = WHAT_IF_CONSTRAINTS[moleculeId]
  assertWithinRange(parameters.angleDegrees, constraints.angle, 'Bond angle')
  assertWithinRange(parameters.bondLength, constraints.bondLength, 'Bond length')
}

export function clampWhatIfParameters(
  moleculeId: WhatIfMoleculeId,
  parameters: WhatIfParameters,
): WhatIfParameters {
  const constraints = WHAT_IF_CONSTRAINTS[moleculeId]

  return {
    angleDegrees: Math.min(
      constraints.angle.max,
      Math.max(constraints.angle.min, parameters.angleDegrees),
    ),
    bondLength: Math.min(
      constraints.bondLength.max,
      Math.max(constraints.bondLength.min, parameters.bondLength),
    ),
  }
}

export function getReferenceParameters(
  molecule: LibraryMolecule,
): WhatIfParameters {
  const angleReference = molecule.geometry.bondAngles[0]
  const lengthReference = molecule.geometry.bondLengths[0]

  if (!angleReference || !lengthReference) {
    throw new Error(`${molecule.id} does not have reference geometry values.`)
  }

  return {
    angleDegrees: angleReference.angleDegrees,
    bondLength: lengthReference.length,
  }
}

interface ReferenceGeometry {
  centralId: string
  radialIds: readonly string[]
}

function getReferenceGeometry(molecule: LibraryMolecule): ReferenceGeometry {
  const lengthReferences = molecule.geometry.bondLengths
  const centralId = lengthReferences[0]?.atomIds[0]
  const centerIds = new Set(lengthReferences.map((reference) => reference.atomIds[0]))

  if (!centralId || centerIds.size !== 1) {
    throw new Error(`${molecule.id} does not have one shared central atom.`)
  }

  const radialIds = lengthReferences.map((reference) => reference.atomIds[1])
  const atomIds = new Set(molecule.atoms.map((atom) => atom.id))

  if (radialIds.some((id) => !atomIds.has(id)) || new Set(radialIds).size !== radialIds.length) {
    throw new Error(`${molecule.id} has invalid radial atom references.`)
  }

  if (
    molecule.geometry.bondAngles.some(
      (reference) => reference.atomIds[0] !== centralId,
    )
  ) {
    throw new Error(`${molecule.id} has inconsistent bond angle references.`)
  }

  return { centralId, radialIds }
}

function getDirections(
  moleculeId: WhatIfMoleculeId,
  radialCount: number,
  angleDegrees: number,
): readonly Vec3[] {
  const angleRadians = angleDegrees * RADIANS_PER_DEGREE
  const halfAngleRadians = angleRadians / 2

  switch (moleculeId) {
    case 'water':
    case 'carbon-dioxide':
      return [
        {
          x: Math.sin(halfAngleRadians),
          y: Math.cos(halfAngleRadians),
          z: 0,
        },
        {
          x: -Math.sin(halfAngleRadians),
          y: Math.cos(halfAngleRadians),
          z: 0,
        },
      ]

    case 'ammonia': {
      const polarCosineSquared = (Math.cos(angleRadians) + 0.5) / 1.5

      if (polarCosineSquared < 0 || polarCosineSquared > 1) {
        throw new Error('This ammonia bond angle cannot be represented.')
      }

      const polarCosine = Math.sqrt(polarCosineSquared)
      const planarRadius = Math.sqrt(1 - polarCosineSquared)

      return Array.from({ length: radialCount }, (_, index) => {
        const azimuth = (index / radialCount) * Math.PI * 2

        return {
          x: planarRadius * Math.cos(azimuth),
          y: planarRadius * Math.sin(azimuth),
          z: -polarCosine,
        }
      })
    }

    case 'methane': {
      if (Math.abs(angleDegrees - IDEAL_TETRAHEDRAL_ANGLE) < 1e-6) {
        return IDEAL_TETRAHEDRAL_DIRECTIONS
      }

      const coordinate = (Math.cos(angleRadians) + 1) / 2
      const x = Math.sqrt(coordinate)
      const z = Math.sqrt(Math.max(0, 1 - 2 * coordinate))

      return [
        { x, y: x, z },
        { x, y: -x, z: -z },
        { x: -x, y: x, z: -z },
        { x: -x, y: -x, z },
      ]
    }
  }
}

function buildPositions(
  molecule: LibraryMolecule,
  moleculeId: WhatIfMoleculeId,
  parameters: WhatIfParameters,
): Map<string, Vec3> {
  const { centralId, radialIds } = getReferenceGeometry(molecule)

  if (radialIds.length !== EXPECTED_RADIAL_COUNT[moleculeId]) {
    throw new Error(`${molecule.id} has an unsupported atom count.`)
  }

  const directions = getDirections(moleculeId, radialIds.length, parameters.angleDegrees)
  const positions = new Map<string, Vec3>([[centralId, { x: 0, y: 0, z: 0 }]])

  radialIds.forEach((id, index) => {
    const direction = directions[index]

    if (!direction) {
      throw new Error(`${molecule.id} is missing a geometry direction.`)
    }

    positions.set(id, scaleToLength(direction, parameters.bondLength))
  })

  return positions
}

export function cloneLibraryMolecule(
  molecule: LibraryMolecule,
): LibraryMolecule {
  return {
    ...molecule,
    atoms: molecule.atoms.map((atom) => ({
      ...atom,
      position: { ...atom.position },
    })),
    bonds: molecule.bonds.map((bond) => ({ ...bond })),
    geometry: {
      ...molecule.geometry,
      bondLengths: molecule.geometry.bondLengths.map((reference) => ({
        ...reference,
        atomIds: [...reference.atomIds] as [string, string],
      })),
      bondAngles: molecule.geometry.bondAngles.map((reference) => ({
        ...reference,
        atomIds: [...reference.atomIds] as [string, string, string],
      })),
    },
    properties: {
      ...molecule.properties,
      polarity: { ...molecule.properties.polarity },
    },
  }
}

export function applyWhatIfGeometry(
  reference: LibraryMolecule,
  moleculeId: WhatIfMoleculeId,
  parameters: WhatIfParameters,
): LibraryMolecule {
  validateWhatIfParameters(moleculeId, parameters)

  const positions = buildPositions(reference, moleculeId, parameters)

  return {
    ...reference,
    atoms: reference.atoms.map((atom) => {
      const position = positions.get(atom.id)

      if (!position) {
        throw new Error(`${reference.id} has an atom without a calculated position.`)
      }

      return { ...atom, position: { ...position } }
    }),
    bonds: reference.bonds.map((bond) => ({ ...bond })),
    geometry: {
      ...reference.geometry,
      bondLengths: reference.geometry.bondLengths.map((referenceLength) => ({
        ...referenceLength,
        length: parameters.bondLength,
      })),
      bondAngles: reference.geometry.bondAngles.map((referenceAngle) => ({
        ...referenceAngle,
        angleDegrees: parameters.angleDegrees,
      })),
    },
    properties: {
      ...reference.properties,
      polarity: { ...reference.properties.polarity },
    },
  }
}
