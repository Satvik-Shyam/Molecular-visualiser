import { motion } from 'framer-motion'
import { Header } from './Header'
import { InfoPanel } from './InfoPanel'
import { Sidebar } from './Sidebar'
import { StatusBar } from './StatusBar'
import { Workspace } from './Workspace'
import { labModules } from '../laboratory/labModules'
import { labModuleComponents } from '../laboratory/moduleRegistry'
import { useUiStore } from '../../hooks/useAppStore'
import { BuilderSceneCanvas } from '../../three/scene/BuilderSceneCanvas'
import { ReactionSceneCanvas } from '../../three/scene/ReactionSceneCanvas'
import { WhatIfComparisonScene } from '../../three/scene/WhatIfComparisonScene'

export function AppShell() {
  const activeModuleId = useUiStore((state) => state.activeModule)
  const activeModule =
    labModules.find((module) => module.id === activeModuleId) ?? labModules[0]
  const ActiveModule = labModuleComponents[activeModule.id]
  const isPlanned = activeModule.status === 'coming-soon'
  const isBuilder = activeModule.id === 'molecule-builder'
  const isWhatIf = activeModule.id === 'what-if-lab'
  const isReactionLab = activeModule.id === 'reaction-lab'

  const scene = isPlanned ? null : isBuilder ? (
    <BuilderSceneCanvas />
  ) : isWhatIf ? (
    <WhatIfComparisonScene />
  ) : isReactionLab ? (
    <ReactionSceneCanvas />
  ) : undefined

  return (
    <div className="flex min-h-dvh flex-col bg-slate-950 text-slate-100 xl:h-dvh xl:overflow-hidden">
      <Header />
      <div className="grid min-h-0 flex-1 grid-cols-1 xl:grid-cols-[15rem_minmax(0,1fr)_20rem]">
        <Sidebar />
        <Workspace scene={scene}>
          <motion.div
            key={activeModule.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            className="h-full w-full"
          >
            <ActiveModule />
          </motion.div>
        </Workspace>
        <InfoPanel module={activeModule} />
      </div>
      <StatusBar />
    </div>
  )
}
