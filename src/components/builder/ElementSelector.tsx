import { ELEMENT_LIST } from '../../chemistry/elements/elementData'
import { useBuilderStore } from '../../hooks/useAppStore'
import { cn } from '../../utils/cn'

export function ElementSelector() {
  const selectedElement = useBuilderStore((state) => state.selectedElement)
  const setSelectedElement = useBuilderStore((state) => state.setSelectedElement)

  return (
    <section
      aria-label="Element selector"
      className="lab-floating-panel pointer-events-auto w-full p-3"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Elements
        </h2>
        <span className="text-[0.65rem] text-slate-500">
          {ELEMENT_LIST.length} available
        </span>
      </div>

      <div className="lab-scroll-area grid max-h-[42vh] grid-cols-2 gap-1.5 pr-1">
        {ELEMENT_LIST.map((element) => {
          const isActive = element.symbol === selectedElement

          return (
            <button
              key={element.symbol}
              type="button"
              onClick={() => setSelectedElement(element.symbol)}
              aria-pressed={isActive}
              title={element.description}
              className={cn(
                'flex items-center gap-2 rounded-lg border px-2 py-1.5 text-left transition-colors',
                isActive
                  ? 'border-cyan-400/50 bg-cyan-400/10'
                  : 'border-slate-800 bg-slate-950/60 hover:border-slate-700',
              )}
            >
              <span
                className="h-4 w-4 shrink-0 rounded-full border border-white/20"
                style={{ backgroundColor: element.color }}
              />
              <span className="min-w-0">
                <span className="block text-xs font-semibold text-slate-100">
                  {element.symbol}
                </span>
                <span className="block truncate text-[0.65rem] text-slate-500">
                  {element.atomicNumber} · {element.name}
                </span>
              </span>
            </button>
          )
        })}
      </div>

      <p className="mt-2 text-[0.65rem] leading-relaxed text-slate-500">
        B, P, and S use simplified valence checks.
      </p>
    </section>
  )
}
