import { AnimatePresence, motion } from 'framer-motion'
import { Pause, Play, RotateCcw } from 'lucide-react'
import {
  getActiveStage,
  getReactionFrame,
} from '../../../chemistry/reactions/reactionAnimation'
import { validateReactionCached } from '../../../chemistry/reactions/reactionValidationCache'
import { REACTIONS } from '../../../data/reactions/reactions'
import { useReactionStore } from '../../../hooks/useAppStore'
import type { ReactionId } from '../../../types/reaction'
import { cn } from '../../../utils/cn'
import { Badge } from '../../ui/Badge'

const SPEED_OPTIONS = [0.5, 1, 1.5, 2] as const

const LEGEND_ROWS = [
  { label: 'Existing bond', className: 'bg-slate-400' },
  { label: 'Breaking bond', className: 'bg-red-400' },
  { label: 'Forming bond', className: 'bg-emerald-400' },
  { label: 'Product bond', className: 'bg-cyan-300' },
] as const

export function ReactionLabModule() {
  const reactionId = useReactionStore((state) => state.reactionId)
  const progress = useReactionStore((state) => state.progress)
  const isPlaying = useReactionStore((state) => state.isPlaying)
  const speed = useReactionStore((state) => state.speed)
  const selectReaction = useReactionStore((state) => state.selectReaction)
  const togglePlay = useReactionStore((state) => state.togglePlay)
  const reset = useReactionStore((state) => state.reset)
  const seek = useReactionStore((state) => state.seek)
  const setSpeed = useReactionStore((state) => state.setSpeed)
  const goToStage = useReactionStore((state) => state.goToStage)

  const reaction = REACTIONS.find((candidate) => candidate.id === reactionId) ?? REACTIONS[0]
  const frame = getReactionFrame(reaction, progress)
  const stage = getActiveStage(reaction, progress)
  const validation = validateReactionCached(reaction)
  const percent = Math.round(progress * 100)

  function handleReactionSelect(id: ReactionId) {
    selectReaction(id)
  }

  return (
    <div className="pointer-events-none absolute inset-0">
      <section
        aria-label="Reaction Lab controls"
        className="lab-floating-panel pointer-events-auto absolute bottom-24 left-3 top-3 z-10 flex w-[min(21rem,calc(100%-1.5rem))] flex-col overflow-hidden sm:bottom-4 sm:left-4 sm:top-4"
      >
        <header className="border-b border-slate-800 p-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-100">Reaction Lab</h2>
            <Badge tone={validation.valid ? 'success' : 'danger'}>
              {validation.valid ? 'Balanced' : 'Invalid'}
            </Badge>
          </div>
          <p className="mt-2 text-[0.65rem] leading-relaxed text-slate-500">
            Watch predefined balanced reactions with atom identities preserved.
            Bond changes are illustrative stages, not kinetics or mechanism claims.
          </p>
        </header>

        <div className="lab-scroll-area flex-1 space-y-4 p-3">
          <div>
            <h3 className="mb-2 text-[0.65rem] font-semibold uppercase tracking-wider text-slate-500">
              Reaction
            </h3>
            <div className="space-y-2">
              {REACTIONS.map((candidate) => {
                const isSelected = candidate.id === reaction.id

                return (
                  <button
                    key={candidate.id}
                    type="button"
                    onClick={() => handleReactionSelect(candidate.id)}
                    aria-pressed={isSelected}
                    className={cn(
                      'relative w-full overflow-hidden rounded-lg border px-3 py-2.5 text-left transition-colors',
                      isSelected
                        ? 'border-cyan-400/50 bg-cyan-400/10'
                        : 'border-slate-800 bg-slate-950/60 hover:border-slate-700 hover:bg-slate-900',
                    )}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="reaction-selection"
                        className="absolute inset-0 rounded-lg border border-cyan-300/40"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      />
                    )}
                    <span className="relative block text-xs font-semibold text-slate-100">
                      {candidate.name}
                    </span>
                    <span className="relative mt-1 block font-mono text-xs text-cyan-200">
                      {candidate.equation}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
            <h3 className="text-[0.65rem] font-semibold uppercase tracking-wider text-slate-500">
              Selected reaction
            </h3>
            <p className="mt-2 text-sm font-medium text-slate-100">
              {reaction.equation}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              {reaction.description}
            </p>
            <p className="mt-2 text-[0.7rem] leading-relaxed text-slate-500">
              {reaction.summary}
            </p>
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
            <h3 className="mb-2 text-[0.65rem] font-semibold uppercase tracking-wider text-slate-500">
              Current stage
            </h3>
            <AnimatePresence mode="wait">
              <motion.div
                key={stage.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
              >
                <p className="text-xs font-semibold text-cyan-200">{stage.label}</p>
                <p className="mt-1 text-[0.7rem] leading-relaxed text-slate-400">
                  {stage.explanation}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
            <h3 className="mb-2 text-[0.65rem] font-semibold uppercase tracking-wider text-slate-500">
              Bond color key
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {LEGEND_ROWS.map((row) => (
                <div key={row.label} className="flex items-center gap-2">
                  <span className={cn('h-1.5 w-5 rounded-full', row.className)} />
                  <span className="text-[0.65rem] text-slate-400">{row.label}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-[0.65rem] leading-relaxed text-slate-600">
            {frame.molecule.atoms.length} tracked atoms ·{' '}
            {frame.molecule.bonds.length} visible bonds · {percent}% complete
          </p>
        </div>
      </section>

      <section
        aria-label="Reaction playback controls"
        className="lab-floating-panel pointer-events-auto absolute bottom-3 left-3 right-3 z-20 p-3 sm:left-4 sm:right-4"
      >
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause reaction' : 'Play reaction'}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-cyan-400/40 bg-cyan-400/15 text-cyan-200 transition-colors hover:bg-cyan-400/25"
          >
            {isPlaying ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={reset}
            aria-label="Reset reaction"
            title="Reset to initial state"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-slate-700 bg-slate-800/70 text-slate-300 transition-colors hover:border-slate-600 hover:text-slate-100"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <div className="min-w-[12rem] flex-1">
            <input
              type="range"
              min={0}
              max={1000}
              step={1}
              value={Math.round(progress * 1000)}
              onChange={(event) => seek(Number(event.target.value) / 1000)}
              aria-label="Reaction timeline"
              className="w-full accent-cyan-400"
            />
            <div className="mt-1 flex justify-between text-[0.6rem] uppercase tracking-wider text-slate-500">
              <span>Reactants</span>
              <span>{percent}%</span>
              <span>Products</span>
            </div>
          </div>

          <label className="flex items-center gap-2 text-[0.7rem] text-slate-400">
            Speed
            <select
              value={speed}
              onChange={(event) => setSpeed(Number(event.target.value))}
              aria-label="Playback speed"
              className="rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-200"
            >
              {SPEED_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}×
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {reaction.stages.map((candidate) => (
            <button
              key={candidate.id}
              type="button"
              onClick={() => goToStage(candidate.id)}
              className={cn(
                'rounded-md border px-2.5 py-1 text-[0.65rem] font-medium transition-colors',
                candidate.id === stage.id
                  ? 'border-cyan-400/50 bg-cyan-400/10 text-cyan-200'
                  : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200',
              )}
            >
              {candidate.label}
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}
