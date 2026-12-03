import { describe, expect, it } from 'vitest'
import { labModules } from '../components/laboratory/labModules'
import { useUiStore } from '../hooks/useAppStore'
import { DEFAULT_ACTIVE_MODULE, LAB_MODULE_IDS } from '../types/app'

const expectedModuleIds = [
  'molecule-explorer',
  'molecular-library',
  'species-explorer',
  'what-if-lab',
  'molecule-builder',
  'reaction-lab',
] as const

describe('laboratory modules', () => {
  it('exposes every module in order', () => {
    expect(labModules.map((module) => module.id)).toEqual([...expectedModuleIds])
    expect([...LAB_MODULE_IDS]).toEqual([...expectedModuleIds])
  })

  it('uses unique module ids', () => {
    const ids = labModules.map((module) => module.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('starts with Molecule Explorer active', () => {
    expect(useUiStore.getState().activeModule).toBe(DEFAULT_ACTIVE_MODULE)
  })
})
