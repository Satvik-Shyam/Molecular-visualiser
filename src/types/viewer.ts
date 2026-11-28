export const RENDERING_MODES = ['ball-and-stick', 'space-filling', 'wireframe'] as const

export type RenderingMode = (typeof RENDERING_MODES)[number]

export interface CameraOrientation {
  direction: { x: number; y: number; z: number }
  targetOffset: { x: number; y: number; z: number }
}
