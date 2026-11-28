import { useRef } from 'react'
import type { Group } from 'three'
import { TransformControls } from '@react-three/drei'
import type { Atom as AtomData, Vec3 } from '../../chemistry/core/molecule'
import type { AtomHighlight } from './Atom'
import { Atom } from './Atom'

interface MovableAtomProps {
  atom: AtomData
  radius: number
  highlight: AtomHighlight | null
  wireframe: boolean
  onSelect: (atomId: string) => void
  onMove: (atomId: string, position: Vec3) => void
  onMoveStart: () => void
  onMoveEnd: () => void
}

export function MovableAtom({
  atom,
  radius,
  highlight,
  wireframe,
  onSelect,
  onMove,
  onMoveStart,
  onMoveEnd,
}: MovableAtomProps) {
  const groupRef = useRef<Group>(null!)
  const centeredAtom = { ...atom, position: { x: 0, y: 0, z: 0 } }

  const readPosition = () => {
    const group = groupRef.current

    if (!group) {
      return
    }

    onMove(atom.id, {
      x: group.position.x,
      y: group.position.y,
      z: group.position.z,
    })
  }

  return (
    <>
      <group
        ref={groupRef}
        position={[atom.position.x, atom.position.y, atom.position.z]}
      >
        <Atom
          atom={centeredAtom}
          radius={radius}
          highlight={highlight}
          wireframe={wireframe}
          onSelect={onSelect}
        />
      </group>
      <TransformControls
        object={groupRef}
        mode="translate"
        size={0.75}
        onMouseDown={onMoveStart}
        onMouseUp={onMoveEnd}
        onObjectChange={readPosition}
      />
    </>
  )
}
