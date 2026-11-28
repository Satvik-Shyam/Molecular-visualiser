import { describe, expect, it } from 'vitest'
import { cn } from '../utils/cn'

describe('cn', () => {
  it('joins truthy class names', () => {
    expect(cn('alpha', false, null, undefined, 'beta')).toBe('alpha beta')
  })
})
