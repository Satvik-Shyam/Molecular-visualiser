import { AnimatePresence, motion } from 'framer-motion'
import { getActiveStage } from '../../chemistry/reactions/reactionAnimation'
import { validateReactionCached } from '../../chemistry/reactions/reactionValidationCache'
import {
  formatInventory,
  getReactionSideInventory,
} from '../../chemistry/reactions/reactionValidation'
import { REACTIONS } from '../../data/reactions/reactions'
import { useReactionStore } from '../../hooks/useAppStore'
import type { LabModuleDefinition } from '../../types/app'
import { Badge } from '../ui/Badge'
import { InfoPanelShell } from '../ui/InfoPanelShell'
import { Panel } from '../ui/Panel'

interface ReactionInfoPanelProps {
  module: LabModuleDefinition
}

function eventStatus(
  progress: number,
  startTime: number,
  endTime: number,
): string {
  if (progress < startTime) {
    return 'Upcoming'
  }

  if (progress < endTime) {
    return 'Active'
  }

  return 'Complete'
}

export function ReactionInfoPanel({ module }: ReactionInfoPanelProps) {
  const reactionId = useReactionStore((state) => state.reactionId)
  const progress = useReactionStore((state) => state.progress)
  const reaction = REACTIONS.find((candidate) => candidate.id === reactionId) ?? REACTIONS[0]
  const stage = getActiveStage(reaction, progress)
  const validation = validateReactionCached(reaction)
  const reactantInventory = getReactionSideInventory(reaction, 'reactant')
  const productInventory = getReactionSideInventory(reaction, 'product')

  return (
    <InfoPanelShell module={module}>
      <Panel title="Balanced reaction">
        <p className="text-sm font-medium text-cyan-200">{reaction.equation}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Badge tone={validation.valid ? 'success' : 'danger'}>
            {validation.valid ? 'Atom and element conserved' : 'Validation failed'}
          </Badge>
          <span className="text-[0.65rem] text-slate-500">
            {Math.round(progress * 100)}% elapsed
          </span>
        </div>
        <p className="mt-2 text-[0.7rem] leading-relaxed text-slate-400">
          {reaction.summary}
        </p>
      </Panel>

      <Panel title="Current stage">
        <AnimatePresence mode="wait">
          <motion.div
            key={stage.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-slate-100">{stage.label}</p>
              <span className="font-mono text-[0.65rem] text-slate-500">
                {Math.round(stage.startTime * 100)}–{Math.round(stage.endTime * 100)}%
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              {stage.explanation}
            </p>
          </motion.div>
        </AnimatePresence>
      </Panel>

      <Panel title="Bond changes">
        <div className="space-y-2">
          {reaction.bondEvents.map((event) => {
            const status = eventStatus(progress, event.startTime, event.endTime)

            return (
              <div
                key={event.id}
                className="flex items-start justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/50 px-2.5 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs text-slate-200">{event.label}</p>
                  <p className="mt-0.5 text-[0.6rem] text-slate-500">
                    {event.type === 'break' ? 'Breaking' : 'Forming'} ·{' '}
                    {Math.round(event.startTime * 100)}–
                    {Math.round(event.endTime * 100)}%
                  </p>
                </div>
                <span
                  className={
                    status === 'Active'
                      ? 'shrink-0 text-[0.6rem] font-semibold text-amber-300'
                      : status === 'Complete'
                        ? 'shrink-0 text-[0.6rem] font-semibold text-emerald-300'
                        : 'shrink-0 text-[0.6rem] font-semibold text-slate-500'
                  }
                >
                  {status}
                </span>
              </div>
            )
          })}
        </div>
      </Panel>

      <Panel title="Atom conservation">
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-lg border border-slate-800 bg-slate-950/50 p-2">
            <p className="text-[0.6rem] uppercase tracking-wider text-slate-500">
              Reactants
            </p>
            <p className="mt-1 font-mono text-cyan-200">
              {formatInventory(reactantInventory)}
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/50 p-2">
            <p className="text-[0.6rem] uppercase tracking-wider text-slate-500">
              Products
            </p>
            <p className="mt-1 font-mono text-emerald-200">
              {formatInventory(productInventory)}
            </p>
          </div>
        </div>
        <p className="mt-2 text-[0.7rem] leading-relaxed text-slate-400">
          {reaction.conservationNote}
        </p>
        <div className="mt-3 space-y-1">
          {reaction.atoms.map((atom) => (
            <div
              key={atom.id}
              className="flex items-center justify-between gap-2 border-b border-slate-800/70 pb-1 text-[0.65rem] text-slate-400"
            >
              <span className="truncate">{atom.label}</span>
              <Badge className="shrink-0 px-2 py-0.5 text-[0.6rem]">
                {atom.element}
              </Badge>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Interpretation limits">
        <p className="text-[0.7rem] leading-relaxed text-slate-400">
          This visualizer shows balanced stoichiometry and illustrative bond
          rearrangement only. It does not model reaction mechanisms, kinetics,
          activation energy, quantum states, or experimentally measured pathways.
        </p>
      </Panel>
    </InfoPanelShell>
  )
}
