import { Badge } from '../../ui/Badge'
import { ElementSelector } from '../../builder/ElementSelector'
import { BuilderToolbar } from '../../builder/BuilderToolbar'
import { useBuilderStore } from '../../../hooks/useAppStore'
import type { BuilderMode } from '../../../types/builder'

const MODE_LABELS: Record<BuilderMode, string> = {
  select: 'Select / move',
  'add-atom': 'Add atom',
  bond: 'Add bond',
}

const MODE_HINTS: Record<BuilderMode, string> = {
  select:
    'Click an atom or bond to select it. Drag translation handles to move a selected atom.',
  'add-atom':
    'Choose an element, then click the placement plane. Existing atoms and bonds are not overwritten.',
  bond: 'Click a first atom, then a second atom. The selected bond order is applied.',
}

export function MoleculeBuilderModule() {
  const mode = useBuilderStore((state) => state.mode)
  const statusMessage = useBuilderStore((state) => state.statusMessage)

  return (
    <div className="pointer-events-none absolute inset-0 p-3 sm:p-4">
      <div className="pointer-events-auto absolute left-3 top-3 z-10 flex w-[min(20rem,calc(100%-1.5rem))] flex-col gap-2 sm:left-4 sm:top-4">
        <BuilderToolbar />
        <ElementSelector />
      </div>

      <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-10 sm:bottom-4 sm:left-4 sm:right-4">
        <div className="lab-floating-panel pointer-events-auto max-w-2xl p-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{MODE_LABELS[mode]}</Badge>
            <span className="text-sm text-slate-200">{statusMessage}</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
            {MODE_HINTS[mode]}
          </p>
        </div>
      </div>
    </div>
  )
}
