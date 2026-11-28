import type { ThreeEvent } from '@react-three/fiber'
import { useMemo } from 'react'
import * as THREE from 'three'
import type { Atom as AtomData, BondOrder } from '../../chemistry/core/molecule'
import { LAB_3D_COLORS } from '../theme'

const DISABLE_RAYCAST = () => null
const CYLINDER_AXIS = new THREE.Vector3(0, 1, 0)

const BOND_OFFSETS: Record<BondOrder, readonly number[]> = {
  single: [0],
  double: [-1, 1],
  triple: [-1, 0, 1],
  aromatic: [0],
}

const HIGHLIGHT_COLORS: Record<
  Exclude<BondHighlight, never>,
  { color: string; emissive: string }
> = {
  breaking: { color: LAB_3D_COLORS.bondBreaking, emissive: '#b91c1c' },
  forming: { color: LAB_3D_COLORS.bondForming, emissive: '#047857' },
  product: { color: LAB_3D_COLORS.selection, emissive: '#0e7490' },
}

export type BondHighlight = 'breaking' | 'forming' | 'product'

interface BondProps {
  source: AtomData
  target: AtomData
  radius: number
  order?: BondOrder
  bondId?: string
  selected?: boolean
  highlight?: BondHighlight | null
  opacity?: number
  wireframe?: boolean
  onSelect?: (bondId: string) => void
}

interface BondTransform {
  offset: number
  position: THREE.Vector3
  quaternion: THREE.Quaternion
  length: number
}

export function Bond({
  source,
  target,
  radius,
  order = 'single',
  bondId,
  selected = false,
  highlight = null,
  opacity = 1,
  wireframe = false,
  onSelect,
}: BondProps) {
  const transforms = useMemo<BondTransform[]>(() => {
    const start = new THREE.Vector3(
      source.position.x,
      source.position.y,
      source.position.z,
    )
    const end = new THREE.Vector3(
      target.position.x,
      target.position.y,
      target.position.z,
    )
    const direction = end.clone().sub(start)
    const bondLength = direction.length()

    if (bondLength === 0) {
      return []
    }

    const axis = direction.clone().normalize()
    const reference =
      Math.abs(axis.y) > 0.9
        ? new THREE.Vector3(1, 0, 0)
        : new THREE.Vector3(0, 1, 0)
    const side = new THREE.Vector3().crossVectors(axis, reference).normalize()
    const midpoint = start.clone().add(end).multiplyScalar(0.5)
    const quaternion = new THREE.Quaternion().setFromUnitVectors(CYLINDER_AXIS, axis)
    const gap = radius * 1.8

    return BOND_OFFSETS[order].map((offset) => ({
      offset,
      position: midpoint.clone().addScaledVector(side, offset * gap),
      quaternion: quaternion.clone(),
      length: bondLength,
    }))
  }, [
    order,
    radius,
    source.position.x,
    source.position.y,
    source.position.z,
    target.position.x,
    target.position.y,
    target.position.z,
  ])

  const canSelect = Boolean(bondId && onSelect)
  const bondRadius = transforms.length > 1 ? radius * 0.72 : radius
  const activeHighlight = highlight ? HIGHLIGHT_COLORS[highlight] : null
  const color = selected
    ? LAB_3D_COLORS.pending
    : activeHighlight?.color ??
      (wireframe ? LAB_3D_COLORS.bondWireframe : LAB_3D_COLORS.bondDefault)
  const emissive = selected
    ? '#f59e0b'
    : activeHighlight?.emissive ?? (wireframe ? '#0e7490' : '#000000')
  const emissiveIntensity = selected || activeHighlight ? 0.6 : wireframe ? 0.25 : 0
  const isTransparent = opacity < 1

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation()

    if (bondId) {
      onSelect?.(bondId)
    }
  }

  return (
    <group>
      {transforms.map((transform) => (
        <mesh
          key={transform.offset}
          raycast={canSelect ? undefined : DISABLE_RAYCAST}
          position={transform.position}
          quaternion={transform.quaternion}
          onClick={canSelect ? handleClick : undefined}
          castShadow
          receiveShadow
        >
          <cylinderGeometry
            args={[bondRadius, bondRadius, transform.length, 12, 1]}
          />
          <meshStandardMaterial
            color={color}
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
            metalness={0.16}
            roughness={0.34}
            wireframe={wireframe}
            transparent={isTransparent}
            opacity={opacity}
          />
        </mesh>
      ))}
    </group>
  )
}
