import {
  Link2,
  MousePointer2,
  Plus,
  Redo2,
  Sparkles,
  Trash2,
  Undo2,
} from 'lucide-react'
import { useBuilderStore } from '../../hooks/useAppStore'
import { IconButton } from '../ui/IconButton'
import { cn } from '../../utils/cn'
import type { EditableBondOrder } from '../../types/builder'

const TOOL_ITEMS = [
  { mode: 'select', label: 'Select', icon: MousePointer2 },
  { mode: 'add-atom', label: 'Add atom', icon: Plus },
  { mode: 'bond', label: 'Bond', icon: Link2 },
] as const

const BOND_ORDER_LABELS: Record<EditableBondOrder, string> = {
  single: '1',
  double: '2',
  triple: '3',
}

export function BuilderToolbar() {
  const mode = useBuilderStore((state) => state.mode)
  const bondOrder = useBuilderStore((state) => state.bondOrder)
  const historyLength = useBuilderStore((state) => state.history.length)
  const futureLength = useBuilderStore((state) => state.future.length)
  const atomCount = useBuilderStore((state) => state.molecule.atoms.length)
  const setMode = useBuilderStore((state) => state.setMode)
  const setBondOrder = useBuilderStore((state) => state.setBondOrder)
  const undo = useBuilderStore((state) => state.undo)
  const redo = useBuilderStore((state) => state.redo)
  const arrange = useBuilderStore((state) => state.arrange)
  const clearMolecule = useBuilderStore((state) => state.clearMolecule)

  return (
    <section
      aria-label="Builder tools"
      className="lab-floating-panel p-2"
    >
      <div className="flex flex-wrap items-center gap-1">
        {TOOL_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = mode === item.mode

          return (
            <button
              key={item.mode}
              type="button"
              onClick={() => setMode(item.mode)}
              aria-pressed={isActive}
              title={item.label}
              className={cn('lab-chip', isActive && 'lab-chip-active')}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{item.label}</span>
            </button>
          )
        })}

        <span className="mx-1 h-6 w-px bg-slate-800" />

        <div className="flex items-center gap-1" aria-label="Bond order">
          <span className="px-1 text-[0.65rem] font-semibold uppercase tracking-wider text-slate-500">
            Bond
          </span>
          {(['single', 'double', 'triple'] as const).map((order) => (
            <button
              key={order}
              type="button"
              onClick={() => setBondOrder(order)}
              disabled={mode !== 'bond'}
              aria-pressed={bondOrder === order}
              title={`${order[0].toUpperCase()}${order.slice(1)} bond`}
              className={cn(
                'lab-chip inline-flex h-7 w-7 items-center justify-center px-0 py-0 font-semibold',
                bondOrder === order && 'lab-chip-active',
              )}
            >
              {BOND_ORDER_LABELS[order]}
            </button>
          ))}
        </div>

        <span className="mx-1 h-6 w-px bg-slate-800" />

        <IconButton
          onClick={undo}
          disabled={historyLength === 0}
          label="Undo"
          className="h-8 w-8 rounded-md"
        >
          <Undo2 className="h-3.5 w-3.5" />
        </IconButton>
        <IconButton
          onClick={redo}
          disabled={futureLength === 0}
          label="Redo"
          className="h-8 w-8 rounded-md"
        >
          <Redo2 className="h-3.5 w-3.5" />
        </IconButton>
        <IconButton
          onClick={arrange}
          label="Arrange molecule"
          className="h-8 w-8 rounded-md"
        >
          <Sparkles className="h-3.5 w-3.5" />
        </IconButton>
        <IconButton
          onClick={clearMolecule}
          disabled={atomCount === 0}
          label="Clear molecule"
          className="h-8 w-8 rounded-md"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </IconButton>
      </div>
    </section>
  )
}
