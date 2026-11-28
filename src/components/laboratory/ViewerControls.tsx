import { RotateCcw } from 'lucide-react'
import { useViewerStore } from '../../hooks/useAppStore'
import { IconButton } from '../ui/IconButton'
import { SegmentedControl } from '../ui/SegmentedControl'
import { RENDERING_MODES } from '../../types/viewer'

const MODE_LABELS: Record<string, string> = {
  'ball-and-stick': 'Ball & Stick',
  'space-filling': 'Space Fill',
  wireframe: 'Wireframe',
}

const MODE_SHORT_LABELS: Record<string, string> = {
  'ball-and-stick': 'Ball',
  'space-filling': 'Fill',
  wireframe: 'Wire',
}

export function ViewerControls() {
  const renderingMode = useViewerStore((state) => state.renderingMode)
  const setRenderingMode = useViewerStore((state) => state.setRenderingMode)
  const resetCamera = useViewerStore((state) => state.resetCamera)

  return (
    <div className="flex shrink-0 items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 p-1">
      <SegmentedControl
        label="Rendering mode"
        value={renderingMode}
        options={RENDERING_MODES.map((mode) => ({
          value: mode,
          label: (
            <>
              <span className="hidden sm:inline">{MODE_LABELS[mode]}</span>
              <span className="sm:hidden">{MODE_SHORT_LABELS[mode]}</span>
            </>
          ),
          title: `${MODE_LABELS[mode]} rendering mode`,
        }))}
        onChange={setRenderingMode}
      />
      <span className="mx-1 h-5 w-px bg-slate-800" />
      <IconButton
        onClick={resetCamera}
        title="Reset camera"
        label="Reset camera"
        className="h-7 w-7 rounded-md"
      >
        <RotateCcw className="h-3.5 w-3.5" />
      </IconButton>
    </div>
  )
}
