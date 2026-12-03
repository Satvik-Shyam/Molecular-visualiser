import { motion } from 'framer-motion'
import { useMemo } from 'react'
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
import { SceneCanvas } from '../../three/scene/SceneCanvas'
import { WhatIfComparisonScene } from '../../three/scene/WhatIfComparisonScene'
import { getChemicalSpeciesById } from '../../data/chemicalSpecies/speciesRegistry'
import { useSpeciesExplorerStore } from '../../store/slices/speciesExplorerSlice'

export function AppShell() {
  const activeModuleId = useUiStore((state) => state.activeModule)
  const activeModule =
    labModules.find((module) => module.id === activeModuleId) ?? labModules[0]
  const ActiveModule = labModuleComponents[activeModule.id]
  const isBuilder = activeModule.id === 'molecule-builder'
  const isWhatIf = activeModule.id === 'what-if-lab'
  const isReactionLab = activeModule.id === 'reaction-lab'
  const isSpeciesExplorer = activeModule.id === 'species-explorer'

  const selectedSpeciesId = useSpeciesExplorerStore((s) => s.selectedSpeciesId)
  const structure = useSpeciesExplorerStore((s) => s.structure)
  const formationStepIndex = useSpeciesExplorerStore((s) => s.formationStepIndex)
  const showFormationInScene = useSpeciesExplorerStore((s) => s.showFormationInScene)
  const speciesRef = useMemo(
    () => (selectedSpeciesId ? getChemicalSpeciesById(selectedSpeciesId) : undefined),
    [selectedSpeciesId],
  )
  const formationMolecule = speciesRef?.formation.stages[formationStepIndex]?.molecule
  const speciesMolecule = showFormationInScene ? formationMolecule : (structure?.molecule ?? formationMolecule)

  const scene = isBuilder ? (
    <BuilderSceneCanvas />
  ) : isWhatIf ? (
    <WhatIfComparisonScene />
  ) : isReactionLab ? (
    <ReactionSceneCanvas />
  ) : isSpeciesExplorer && speciesMolecule ? (
    <SceneCanvas
      molecule={speciesMolecule}
      cameraFitKey={`species:${selectedSpeciesId}:${formationStepIndex}:${structure?.source ?? 'none'}`}
      cameraFitMolecule={speciesMolecule}
    />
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
