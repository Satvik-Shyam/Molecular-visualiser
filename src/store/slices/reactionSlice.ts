import { create } from 'zustand'
import { getReactionById, REACTIONS } from '../../data/reactions/reactions'
import { validateReaction } from '../../chemistry/reactions/reactionValidation'
import { clampProgress } from '../../chemistry/reactions/reactionAnimation'
import type { ReactionId } from '../../types/reaction'

export const REACTION_DURATION_SECONDS = 9
export const REACTION_SPEED_MIN = 0.5
export const REACTION_SPEED_MAX = 2

const DEFAULT_REACTION_ID: ReactionId = 'hydrogen-chlorine'

function clampSpeed(value: number): number {
  if (!Number.isFinite(value)) {
    return 1
  }

  return Math.min(
    REACTION_SPEED_MAX,
    Math.max(REACTION_SPEED_MIN, Math.round(value * 10) / 10),
  )
}

function reactionStatus(reactionId: ReactionId, progress: number): string {
  const reaction = getReactionById(reactionId) ?? REACTIONS[0]
  const validation = validateReaction(reaction)
  const percent = Math.round(clampProgress(progress) * 100)

  return validation.valid
    ? `${reaction.name} · ${percent}% · balanced`
    : `${reaction.name} · validation issue`
}

interface ReactionState {
  reactionId: ReactionId
  progress: number
  isPlaying: boolean
  speed: number
  statusMessage: string
  selectReaction: (reactionId: ReactionId) => void
  play: () => void
  pause: () => void
  togglePlay: () => void
  reset: () => void
  seek: (progress: number) => void
  setSpeed: (speed: number) => void
  goToStage: (stageId: string) => void
  advance: (deltaSeconds: number) => void
}

export const useReactionStore = create<ReactionState>((set, get) => ({
  reactionId: DEFAULT_REACTION_ID,
  progress: 0,
  isPlaying: false,
  speed: 1,
  statusMessage: reactionStatus(DEFAULT_REACTION_ID, 0),
  selectReaction: (reactionId) => {
    if (!getReactionById(reactionId)) {
      return
    }

    set({
      reactionId,
      progress: 0,
      isPlaying: false,
      speed: 1,
      statusMessage: reactionStatus(reactionId, 0),
    })
  },
  play: () => {
    const { progress, reactionId } = get()
    const nextProgress = progress >= 1 ? 0 : progress

    set({
      progress: nextProgress,
      isPlaying: true,
      statusMessage: reactionStatus(reactionId, nextProgress),
    })
  },
  pause: () => {
    const { progress, reactionId } = get()

    set({
      isPlaying: false,
      statusMessage: reactionStatus(reactionId, progress),
    })
  },
  togglePlay: () => {
    if (get().isPlaying) {
      get().pause()
      return
    }

    get().play()
  },
  reset: () => {
    const { reactionId } = get()

    set({
      progress: 0,
      isPlaying: false,
      speed: 1,
      statusMessage: reactionStatus(reactionId, 0),
    })
  },
  seek: (progress) => {
    const { reactionId } = get()
    const nextProgress = clampProgress(progress)

    set({
      progress: nextProgress,
      isPlaying: false,
      statusMessage: reactionStatus(reactionId, nextProgress),
    })
  },
  setSpeed: (speed) =>
    set({
      speed: clampSpeed(speed),
    }),
  goToStage: (stageId) => {
    const { reactionId } = get()
    const reaction = getReactionById(reactionId) ?? REACTIONS[0]
    const stage = reaction.stages.find((candidate) => candidate.id === stageId)

    if (!stage) {
      return
    }

    const nextProgress = Math.min(
      1,
      stage.startTime + (stage.startTime === 0 ? 0 : 0.001),
    )

    set({
      progress: nextProgress,
      isPlaying: false,
      statusMessage: reactionStatus(reactionId, nextProgress),
    })
  },
  advance: (deltaSeconds) => {
    const { isPlaying, progress, speed, reactionId } = get()

    if (!isPlaying || !Number.isFinite(deltaSeconds) || deltaSeconds <= 0) {
      return
    }

    const nextProgress = clampProgress(
      progress + (deltaSeconds * speed) / REACTION_DURATION_SECONDS,
    )

    if (nextProgress === progress) {
      return
    }

    set({
      progress: nextProgress,
      isPlaying: nextProgress < 1,
      statusMessage: reactionStatus(reactionId, nextProgress),
    })
  },
}))
