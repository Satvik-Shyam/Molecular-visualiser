import { useMemo } from 'react'
import { LAB_3D_COLORS } from '../theme'

interface LabEnvironmentProps {
  groundY?: number
  gridSize?: number
  gridDivisions?: number
}

export function LabEnvironment({
  groundY = -1.8,
  gridSize = 24,
  gridDivisions = 24,
}: LabEnvironmentProps) {
  const gridArgs = useMemo(
    () =>
      [
        gridSize,
        gridDivisions,
        LAB_3D_COLORS.gridPrimary,
        LAB_3D_COLORS.gridSecondary,
      ] as const,
    [gridDivisions, gridSize],
  )

  return (
    <>
      <color attach="background" args={[LAB_3D_COLORS.background]} />
      <fog attach="fog" args={[LAB_3D_COLORS.background, 22, 60]} />
      <ambientLight intensity={0.35} />
      <hemisphereLight
        args={[LAB_3D_COLORS.keyLight, LAB_3D_COLORS.background, 0.45]}
      />
      <directionalLight
        position={[5, 7, 5]}
        intensity={1.45}
        color={LAB_3D_COLORS.keyLight}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0002}
      />
      <directionalLight
        position={[-5, 3, -4]}
        intensity={0.55}
        color={LAB_3D_COLORS.fillLight}
      />
      <directionalLight
        position={[0, -3, -6]}
        intensity={0.35}
        color={LAB_3D_COLORS.rimLight}
      />
      <mesh
        position={[0, groundY, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[gridSize, gridSize]} />
        <shadowMaterial transparent opacity={0.22} />
      </mesh>
      <gridHelper args={gridArgs} position={[0, groundY - 0.01, 0]} />
    </>
  )
}
