import type { ReactionDefinition } from '../../types/reaction'
import { validateReaction } from './reactionValidation'

type ReactionValidation = ReturnType<typeof validateReaction>

const validationCache = new WeakMap<ReactionDefinition, ReactionValidation>()

export function validateReactionCached(
  reaction: ReactionDefinition,
): ReactionValidation {
  const cached = validationCache.get(reaction)

  if (cached) {
    return cached
  }

  const result = validateReaction(reaction)
  validationCache.set(reaction, result)
  return result
}
