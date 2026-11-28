import { motion } from 'framer-motion'
import { cn } from '../../utils/cn'
import { labModules } from '../laboratory/labModules'
import { useUiStore } from '../../hooks/useAppStore'

export function Sidebar() {
  const activeModuleId = useUiStore((state) => state.activeModule)
  const setActiveModule = useUiStore((state) => state.setActiveModule)
  const areSidebarLabelsVisible = useUiStore(
    (state) => state.areSidebarLabelsVisible,
  )

  return (
    <aside className="lab-scroll-area border-b border-slate-800 bg-slate-950 p-3 xl:border-b-0 xl:border-r">
      <nav
        aria-label="Laboratory modules"
        className="flex gap-2 overflow-x-auto xl:flex-col xl:overflow-visible"
      >
        {labModules.map((module) => {
          const Icon = module.icon
          const isPlanned = module.status === 'coming-soon'
          const isActive = module.id === activeModuleId

          return (
            <button
              key={module.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              aria-label={isPlanned ? `${module.label} (coming soon)` : module.label}
              title={isPlanned ? `${module.label} — coming soon` : undefined}
              onClick={() => setActiveModule(module.id)}
              className={cn(
                'relative flex shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                areSidebarLabelsVisible
                  ? 'xl:justify-start'
                  : 'xl:justify-center xl:px-2',
                isPlanned ? 'text-slate-500' : 'text-slate-400',
                isActive
                  ? isPlanned
                    ? 'text-violet-200'
                    : 'text-cyan-200'
                  : 'hover:bg-slate-900 hover:text-slate-100',
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="active-module"
                  className={cn(
                    'absolute inset-0 rounded-lg border',
                    isPlanned
                      ? 'border-violet-400/20 bg-violet-400/10'
                      : 'border-cyan-400/20 bg-cyan-400/10',
                  )}
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                />
              )}
              <Icon className="relative z-10 h-4 w-4 shrink-0" />
              <span
                className={cn(
                  'relative z-10 whitespace-nowrap',
                  !areSidebarLabelsVisible && 'xl:hidden',
                )}
              >
                {module.label}
              </span>
              {isPlanned && (
                <span
                  className={cn(
                    'relative z-10 ml-auto rounded border border-violet-400/20 bg-violet-400/10 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-violet-300',
                    !areSidebarLabelsVisible && 'xl:hidden',
                  )}
                >
                  Soon
                </span>
              )}
            </button>
          )
        })}
      </nav>
    </aside>
  )
}
