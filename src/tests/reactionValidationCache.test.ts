import { describe, expect, it } from 'vitest'
import { validateReactionCached } from '../chemistry/reactions/reactionValidationCache'
import { REACTIONS } from '../data/reactions/reactions'

describe('reaction validation cache', () => {
  it('returns the same validation result for the same reaction object', () => {
    const reaction = REACTIONS[0]

    if (!reaction) {
      return
    }

    const first = validateReactionCached(reaction)
    const second = validateReactionCached(reaction)

    expect(first).toBe(second)
    expect(first.valid).toBe(true)
  })
})
