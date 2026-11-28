import { Html } from '@react-three/drei'
import { useMemo } from 'react'
import { Vector3 } from 'three'
import type { Molecule, Vec3 } from '../../chemistry/core/molecule'
import { length, subtract } from '../../chemistry/geometry/vectors'
import type { MolecularDipole } from '../../types/dipole'

export interface DipoleVisualizationData {
  molecule: Molecule
  dipole: MolecularDipole
  showBondDipoles: boolean
  showPartialChargeLabels: boolean
  showResultantDipole: boolean
  vectorScale: number
}

type ArrowArgs = [Vector3, Vector3, number, string, number, number]

const BOND_ARROW_COLOR = '#fbbf24'
const RESULTANT_ARROW_COLOR = '#f472b6'

function toVector3(vector: Vec3): Vector3 {
  return new Vector3(vector.x, vector.y, vector.z)
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value))
}

export function DipoleVisualization({
  molecule,
  dipole,
  showBondDipoles,
  showPartialChargeLabels,
  showResultantDipole,
  vectorScale,
}: DipoleVisualizationData) {
  const chargeLabels = useMemo(() => {
    const labels = new Map<string, string>()

    dipole.bondContributions.forEach((contribution) => {
      labels.set(contribution.lessElectronegativeAtomId, 'δ+')
      labels.set(contribution.moreElectronegativeAtomId, 'δ−')
    })

    return molecule.atoms
      .filter((atom) => labels.has(atom.id))
      .map((atom) => ({
        id: atom.id,
        label: labels.get(atom.id) ?? '',
        position: {
          x: atom.position.x,
          y: atom.position.y + 0.3,
          z: atom.position.z,
        },
      }))
  }, [dipole.bondContributions, molecule.atoms])

  const bondArrows = useMemo<
    ReadonlyArray<{ id: string; args: ArrowArgs }>
  >(() => {
    return dipole.bondContributions.map((contribution) => {
      const measuredLength = length(
        subtract(contribution.arrowEnd, contribution.arrowStart),
      )
      const arrowLength = clamp(measuredLength * 0.78 * vectorScale, 0.28, 1.5)
      const headLength = Math.min(0.2, arrowLength * 0.35)

      return {
        id: contribution.bondId,
        args: [
          toVector3(contribution.partialChargeDirection),
          toVector3(contribution.arrowStart),
          arrowLength,
          BOND_ARROW_COLOR,
          headLength,
          headLength * 0.55,
        ] satisfies ArrowArgs,
      }
    })
  }, [dipole.bondContributions, vectorScale])

  const resultantArrow = useMemo<ArrowArgs | null>(() => {
    if (!dipole.direction) {
      return null
    }

    return [
      toVector3(dipole.direction),
      toVector3(dipole.origin),
      clamp(dipole.magnitude * 0.65 * vectorScale, 0.55, 2.2),
      RESULTANT_ARROW_COLOR,
      0.28,
      0.16,
    ] satisfies ArrowArgs
  }, [dipole.direction, dipole.magnitude, dipole.origin, vectorScale])

  return (
    <group>
      {showBondDipoles &&
        bondArrows.map((arrow) => (
          <arrowHelper key={arrow.id} args={arrow.args} />
        ))}
      {showResultantDipole && resultantArrow && (
        <arrowHelper args={resultantArrow} />
      )}
      {showPartialChargeLabels &&
        chargeLabels.map((label) => (
          <Html
            key={label.id}
            center
            distanceFactor={8}
            position={[
              label.position.x,
              label.position.y,
              label.position.z,
            ]}
            style={{ pointerEvents: 'none' }}
          >
            <span className="select-none rounded bg-slate-950/80 px-1 text-[11px] font-semibold text-amber-200">
              {label.label}
            </span>
          </Html>
        ))}
    </group>
  )
}
