import type { ComponentType } from 'react'

export const LAB_MODULE_IDS = [
  'molecule-explorer',
  'molecular-library',
  'what-if-lab',
  'molecule-builder',
  'geometry-lab',
  'vibration-lab',
  'reaction-lab',
  'challenges',
] as const

export type LabModuleId = (typeof LAB_MODULE_IDS)[number]

export type LabModuleStatus = 'available' | 'coming-soon'

export const DEFAULT_ACTIVE_MODULE: LabModuleId = 'molecule-explorer'

export interface LabModuleDefinition {
  id: LabModuleId
  label: string
  description: string
  icon: ComponentType<{ className?: string }>
  status: LabModuleStatus
}
