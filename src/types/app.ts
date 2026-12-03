import type { ComponentType } from 'react'

export const LAB_MODULE_IDS = [
  'molecule-explorer',
  'molecular-library',
  'species-explorer',
  'what-if-lab',
  'molecule-builder',
  'reaction-lab',
] as const

export type LabModuleId = (typeof LAB_MODULE_IDS)[number]

export const DEFAULT_ACTIVE_MODULE: LabModuleId = 'molecule-explorer'

export interface LabModuleDefinition {
  id: LabModuleId
  label: string
  description: string
  icon: ComponentType<{ className?: string }>
}
