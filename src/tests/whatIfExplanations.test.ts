import { describe, expect, it } from 'vitest'
import {
  getCurrentGeometryKind,
  getCurrentGeometryLabel,
  getWhatIfExplanation,
  isWhatIfModified,
  type WhatIfExplanationInput,
} from '../chemistry/geometry/whatIfExplanations'

function createInput(
  overrides: Partial<WhatIfExplanationInput> = {},
): WhatIfExplanationInput {
  return {
    moleculeId: 'carbon-dioxide',
    angleDegrees: 180,
    referenceAngleDegrees: 180,
    bondLength: 1.16,
    referenceBondLength: 1.16,
    ...overrides,
  }
}

describe('what-if explanations', () => {
  it('identifies reference and modified geometry', () => {
    expect(isWhatIfModified(createInput())).toBe(false)
    expect(isWhatIfModified(createInput({ angleDegrees: 120 }))).toBe(true)
    expect(isWhatIfModified(createInput({ bondLength: 1.2 }))).toBe(true)
  })

  it('labels bent carbon dioxide as hypothetical', () => {
    const input = createInput({ angleDegrees: 120 })

    expect(getCurrentGeometryKind(input)).toBe('bent')
    expect(getCurrentGeometryLabel(input)).toBe('Bent (hypothetical)')
    expect(getWhatIfExplanation(input)).toContain('normally linear')
  })

  it('labels distorted methane without changing valence rules', () => {
    const input = createInput({
      moleculeId: 'methane',
      angleDegrees: 100,
      referenceAngleDegrees: 109.5,
      bondLength: 1.09,
      referenceBondLength: 1.09,
    })

    expect(getCurrentGeometryLabel(input)).toBe(
      'Distorted tetrahedral (hypothetical)',
    )
    expect(getWhatIfExplanation(input)).toContain('hypothetical structure')
  })

  it('describes water angle changes directionally', () => {
    const open = createInput({
      moleculeId: 'water',
      angleDegrees: 120,
      referenceAngleDegrees: 104.5,
      bondLength: 0.958,
      referenceBondLength: 0.958,
    })
    const compressed = createInput({
      moleculeId: 'water',
      angleDegrees: 90,
      referenceAngleDegrees: 104.5,
      bondLength: 0.958,
      referenceBondLength: 0.958,
    })

    expect(getWhatIfExplanation(open)).toContain('more open')
    expect(getWhatIfExplanation(compressed)).toContain('more compressed')
  })
})
