import type { ReactNode } from 'react'
import { SceneCanvas } from '../../three/scene/SceneCanvas'

interface WorkspaceProps {
  children: ReactNode
  scene?: ReactNode
}

export function Workspace({ children, scene }: WorkspaceProps) {
  return (
    <section
      aria-label="3D workspace"
      className="relative min-h-[32rem] min-w-0 bg-slate-950 xl:min-h-0"
    >
      {scene === undefined ? <SceneCanvas /> : scene}
      <div className="pointer-events-none absolute inset-0">{children}</div>
    </section>
  )
}
