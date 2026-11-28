import type { Molecule, Vec3 } from '../../chemistry/core/molecule'
import type { DipoleVisualizationData } from '../scene/DipoleVisualization'

const MINIMUM_RADIUS = 1.8
const LABEL_OFFSET = 0.3

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value))
}

function add(first: Vec3, second: Vec3): Vec3 {
  return {
    x: first.x + second.x,
    y: first.y + second.y,
    z: first.z + second.z,
  }
}

function scale(vector: Vec3, factor: number): Vec3 {
  return {
    x: vector.x * factor,
    y: vector.y * factor,
    z: vector.z * factor,
  }
}

function distance(first: Vec3, second: Vec3): number {
  return Math.sqrt(
    (first.x - second.x) ** 2 +
      (first.y - second.y) ** 2 +
      (first.z - second.z) ** 2,
  )
}

function getDipolePoints(
  visualization: DipoleVisualizationData | undefined,
): readonly Vec3[] {
  if (!visualization) {
    return []
  }

  const points: Vec3[] = []

  if (visualization.showBondDipoles) {
    visualization.dipole.bondContributions.forEach((contribution) => {
      const measuredLength = distance(
        contribution.arrowEnd,
        contribution.arrowStart,
      )
      const arrowLength = clamp(
        measuredLength * 0.78 * visualization.vectorScale,
        0.28,
        1.5,
      )
      const head = add(
        contribution.arrowStart,
        scale(contribution.partialChargeDirection, arrowLength),
      )

      points.push(contribution.arrowStart, contribution.arrowEnd, head)
    })
  }

  if (visualization.showResultantDipole && visualization.dipole.direction) {
    const arrowLength = clamp(
      visualization.dipole.magnitude * 0.65 * visualization.vectorScale,
      0.55,
      2.2,
    )
    const head = add(
      visualization.dipole.origin,
      scale(visualization.dipole.direction, arrowLength),
    )

    points.push(visualization.dipole.origin, head)
  }

  if (visualization.showPartialChargeLabels) {
    const labelledIds = new Set(
      visualization.dipole.bondContributions.flatMap((contribution) => [
        contribution.lessElectronegativeAtomId,
        contribution.moreElectronegativeAtomId,
      ]),
    )

    visualization.molecule.atoms.forEach((atom) => {
      if (labelledIds.has(atom.id)) {
        points.push({
          x: atom.position.x,
          y: atom.position.y + LABEL_OFFSET,
          z: atom.position.z,
        })
      }
    })
  }

  return points
}

export interface CameraFitData {
  centre: Vec3
  radius: number
  points: readonly Vec3[]
}

export function getCameraFitData(
  molecule: Molecule,
  dipoleVisualization?: DipoleVisualizationData,
  sharedRadius?: number,
): CameraFitData {
  const points: readonly Vec3[] = [
    ...molecule.atoms.map((atom) => atom.position),
    ...getDipolePoints(dipoleVisualization),
  ]

  if (points.length === 0) {
    return {
      centre: { x: 0, y: 0, z: 0 },
      radius: Math.max(MINIMUM_RADIUS, sharedRadius ?? 0),
      points: [],
    }
  }

  const minimum = {
    x: Math.min(...points.map((point) => point.x)),
    y: Math.min(...points.map((point) => point.y)),
    z: Math.min(...points.map((point) => point.z)),
  }
  const maximum = {
    x: Math.max(...points.map((point) => point.x)),
    y: Math.max(...points.map((point) => point.y)),
    z: Math.max(...points.map((point) => point.z)),
  }
  const centre = {
    x: (minimum.x + maximum.x) / 2,
    y: (minimum.y + maximum.y) / 2,
    z: (minimum.z + maximum.z) / 2,
  }
  const radius = Math.max(
    MINIMUM_RADIUS,
    sharedRadius ?? 0,
    ...points.map((point) => distance(point, centre)),
  )

  return { centre, radius, points }
}
