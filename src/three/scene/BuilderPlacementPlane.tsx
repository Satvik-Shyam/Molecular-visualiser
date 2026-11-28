import type { ThreeEvent } from '@react-three/fiber'
import type { Vec3 } from '../../chemistry/core/molecule'
import type { BuilderMode } from '../../types/builder'

interface BuilderPlacementPlaneProps {
  mode: BuilderMode
  onPlace: (position: Vec3) => void
  onClear: () => void
}

export function BuilderPlacementPlane({
  mode,
  onPlace,
  onClear,
}: BuilderPlacementPlaneProps) {
  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation()

    if (mode === 'add-atom') {
      onPlace({ x: event.point.x, y: 0, z: event.point.z })
      return
    }

    onClear()
  }

  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, -0.02, 0]}
      onClick={handleClick}
    >
      <planeGeometry args={[100, 100]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  )
}
