import { describe, expect, it } from 'vitest'
import { labModules } from '../components/laboratory/labModules'
import { useUiStore } from '../hooks/useAppStore'
import { DEFAULT_ACTIVE_MODULE, LAB_MODULE_IDS } from '../types/app'

describe('laboratory modules', () => {
  it('exposes every planned module in order', () => {
    expect(labModules.map((module) => module.id)).toEqual([...LAB_MODULE_IDS])
  })

  it('uses unique module ids', () => {
    const ids = labModules.map((module) => module.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('starts with Molecule Explorer active', () => {
    expect(useUiStore.getState().activeModule).toBe(DEFAULT_ACTIVE_MODULE)
  })

  it('marks Explorer, Library, What-If Lab, Builder, and Reaction Lab as available', () => {
    const availableIds = labModules
      .filter((module) => module.status === 'available')
      .map((module) => module.id)

    expect(availableIds).toEqual([
      'molecule-explorer',
      'molecular-library',
      'what-if-lab',
      'molecule-builder',
      'reaction-lab',
    ])
  })
})
