import { Menu, PanelLeft } from 'lucide-react'
import { Badge } from '../ui/Badge'
import { IconButton } from '../ui/IconButton'
import { ViewerControls } from '../laboratory/ViewerControls'
import { labModules } from '../laboratory/labModules'
import { useUiStore } from '../../hooks/useAppStore'

export function Header() {
  const activeModuleId = useUiStore((state) => state.activeModule)
  const areSidebarLabelsVisible = useUiStore(
    (state) => state.areSidebarLabelsVisible,
  )
  const toggleSidebarLabels = useUiStore((state) => state.toggleSidebarLabels)
  const activeModule =
    labModules.find((module) => module.id === activeModuleId) ?? labModules[0]
  const isViewerModule =
    activeModule.status === 'available' &&
    (activeModule.id === 'molecule-explorer' ||
      activeModule.id === 'molecular-library' ||
      activeModule.id === 'what-if-lab' ||
      activeModule.id === 'reaction-lab')

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-800 bg-slate-950/95 px-4 backdrop-blur">
      <div className="flex min-w-0 items-center gap-3">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-cyan-400/30 bg-cyan-400/10 text-sm font-bold text-cyan-300">
          ML
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold tracking-tight text-slate-100">
            MolecuLab
          </p>
          <p className="hidden truncate text-xs text-slate-500 sm:block">
            Interactive molecular workbench
          </p>
        </div>
      </div>

      <div className="flex min-w-0 items-center gap-2 overflow-x-auto">
        <div className="hidden shrink-0 lg:block">
          <Badge
            tone={activeModule.status === 'coming-soon' ? 'planned' : 'accent'}
          >
            {activeModule.label}
          </Badge>
        </div>
        {isViewerModule && <ViewerControls />}
        <IconButton
          type="button"
          onClick={toggleSidebarLabels}
          label={
            areSidebarLabelsVisible ? 'Hide sidebar labels' : 'Show sidebar labels'
          }
          className="hidden xl:grid"
        >
          {areSidebarLabelsVisible ? (
            <PanelLeft className="h-4 w-4" />
          ) : (
            <Menu className="h-4 w-4" />
          )}
        </IconButton>
      </div>
    </header>
  )
}
