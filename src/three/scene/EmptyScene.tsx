export function EmptyScene() {
  return (
    <>
      <color attach="background" args={['#020617']} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 5, 5]} intensity={1.2} />
      <gridHelper args={[20, 20, '#1e293b', '#0f172a']} position={[0, -1, 0]} />
    </>
  )
}
