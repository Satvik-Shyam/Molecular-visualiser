import { beforeEach, describe, expect, it } from 'vitest'
import {
  REACTION_DURATION_SECONDS,
  useReactionStore,
} from '../store/slices/reactionSlice'

describe('reaction store', () => {
  beforeEach(() => {
    useReactionStore.getState().selectReaction('hydrogen-chlorine')
    useReactionStore.getState().reset()
  })

  it('advances playback deterministically from elapsed time and speed', () => {
    const store = useReactionStore.getState()
    store.play()
    store.advance(REACTION_DURATION_SECONDS / 2)

    expect(useReactionStore.getState().progress).toBeCloseTo(0.5, 6)
    expect(useReactionStore.getState().isPlaying).toBe(true)
  })

  it('pauses without restarting and resumes from the same progress', () => {
    const store = useReactionStore.getState()
    store.play()
    store.advance(3)
    store.pause()

    const pausedProgress = useReactionStore.getState().progress
    useReactionStore.getState().advance(3)
    expect(useReactionStore.getState().progress).toBe(pausedProgress)

    useReactionStore.getState().play()
    expect(useReactionStore.getState().progress).toBe(pausedProgress)
    useReactionStore.getState().advance(3)
    expect(useReactionStore.getState().progress).toBeGreaterThan(pausedProgress)
  })

  it('resets to the exact initial reaction state', () => {
    const store = useReactionStore.getState()
    store.setSpeed(2)
    store.seek(0.8)
    store.play()
    store.reset()

    const state = useReactionStore.getState()
    expect(state.progress).toBe(0)
    expect(state.isPlaying).toBe(false)
    expect(state.speed).toBe(1)
  })

  it('clears previous state when switching reactions', () => {
    useReactionStore.getState().setSpeed(1.5)
    useReactionStore.getState().seek(0.6)
    useReactionStore.getState().play()
    useReactionStore.getState().selectReaction('methane-oxygen')

    const state = useReactionStore.getState()
    expect(state.reactionId).toBe('methane-oxygen')
    expect(state.progress).toBe(0)
    expect(state.isPlaying).toBe(false)
    expect(state.speed).toBe(1)
  })

  it('clamps seeking and speed changes', () => {
    useReactionStore.getState().seek(4)
    expect(useReactionStore.getState().progress).toBe(1)

    useReactionStore.getState().seek(-4)
    expect(useReactionStore.getState().progress).toBe(0)

    useReactionStore.getState().setSpeed(99)
    expect(useReactionStore.getState().speed).toBe(2)

    useReactionStore.getState().setSpeed(-99)
    expect(useReactionStore.getState().speed).toBe(0.5)
  })

  it('jumps to stage starts and pauses playback', () => {
    useReactionStore.getState().play()
    useReactionStore.getState().goToStage('hcl-stage-forming')

    const state = useReactionStore.getState()
    expect(state.isPlaying).toBe(false)
    expect(state.progress).toBeCloseTo(0.481, 3)
  })

  it('stops at the end of the timeline', () => {
    useReactionStore.getState().play()
    useReactionStore.getState().advance(REACTION_DURATION_SECONDS * 2)

    const state = useReactionStore.getState()
    expect(state.progress).toBe(1)
    expect(state.isPlaying).toBe(false)
  })
})
