import type { ThreeEvent } from '@react-three/fiber'
import { useState } from 'react'
import { getElementInfo } from '../../chemistry/elements/elementData'
import type { Atom as AtomData } from '../../chemistry/core/molecule'
import { LAB_3D_COLORS } from '../theme'

const DISABLE_RAYCAST = () => null

export type AtomHighlight =
  | 'selected'
  | 'pending'
  | 'reactant'
  | 'changing'
  | 'product'

type ReactionHighlight = Exclude<AtomHighlight, 'selected' | 'pending'>

const HIGHLIGHT_COLORS: Record<
  ReactionHighlight,
  { color: string; emissive: string; shell: string }
> = {
  reactant: {
    color: LAB_3D_COLORS.reactant,
    emissive: '#0891b2',
    shell: '#a5f3fc',
  },
  changing: {
    color: LAB_3D_COLORS.changing,
    emissive: '#f59e0b',
    shell: '#fde68a',
  },
  product: {
    color: LAB_3D_COLORS.product,
    emissive: '#059669',
    shell: '#a7f3d0',
  },
}

interface AtomProps {
  atom: AtomData
  radius: number
  selected?: boolean
  highlight?: AtomHighlight | null
  wireframe?: boolean
  onSelect?: (atomId: string) => void
}

export function Atom({
  atom,
  radius,
  selected = false,
  highlight = null,
  wireframe = false,
  onSelect,
}: AtomProps) {
  const [hovered, setHovered] = useState(false)
  const element = getElementInfo(atom.element)
  const isSelected = selected || highlight === 'selected'
  const isPending = highlight === 'pending'
  const isHighlighted = isSelected || isPending
  const reactionColors =
    highlight && highlight in HIGHLIGHT_COLORS
      ? HIGHLIGHT_COLORS[highlight as ReactionHighlight]
      : null
  const highlightColor = isPending
    ? LAB_3D_COLORS.pending
    : reactionColors?.color ?? LAB_3D_COLORS.selection
  const emissiveColor = isPending
    ? '#f59e0b'
    : reactionColors?.emissive ?? '#22d3ee'
  const shellColor = isPending
    ? '#fde68a'
    : reactionColors?.shell ?? '#a5f3fc'
  const isEmphasized = isHighlighted || hovered
  const materialColor = isHighlighted
    ? highlightColor
    : hovered
      ? LAB_3D_COLORS.selection
      : element.color
  const emissive = isHighlighted ? emissiveColor : hovered ? '#22d3ee' : element.color
  const emissiveIntensity = isHighlighted ? 0.55 : hovered ? 0.22 : 0.04

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation()
    onSelect?.(atom.id)
  }

  return (
    <group position={[atom.position.x, atom.position.y, atom.position.z]}>
      <mesh
        castShadow
        receiveShadow
        onClick={handleClick}
        onPointerOver={(event) => {
          event.stopPropagation()
          setHovered(true)
        }}
        onPointerOut={() => setHovered(false)}
      >
        <sphereGeometry args={[radius, 24, 16]} />
        <meshStandardMaterial
          color={materialColor}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
          metalness={0.12}
          roughness={0.28}
          wireframe={wireframe}
        />
      </mesh>
      {isEmphasized && !wireframe && (
        <mesh raycast={DISABLE_RAYCAST} scale={isHighlighted ? 1.18 : 1.12}>
          <sphereGeometry args={[radius, 16, 12]} />
          <meshBasicMaterial
            color={isHighlighted ? shellColor : LAB_3D_COLORS.selection}
            wireframe
            transparent
            opacity={isHighlighted ? 0.7 : 0.35}
          />
        </mesh>
      )}
    </group>
  )
}
