import { Atom, Boxes, FlaskConical, FlaskRound, Library, SlidersHorizontal } from 'lucide-react'
import type { LabModuleDefinition } from '../../types/app'

export const moleculeExplorerModule: LabModuleDefinition = {
  id: 'molecule-explorer',
  label: 'Molecule Explorer',
  description: 'Browse molecular structures and inspect their computed properties.',
  icon: Atom,
}

export const molecularLibraryModule: LabModuleDefinition = {
  id: 'molecular-library',
  label: 'Molecular Library',
  description: 'Search reference molecules and load them into the 3D viewer.',
  icon: Library,
}

export const speciesExplorerModule: LabModuleDefinition = {
  id: 'species-explorer',
  label: 'Chemical Species Explorer',
  description: 'Search chemical species, inspect PubChem data, and explore 3D structures and formation.',
  icon: FlaskRound,
}

export const whatIfLabModule: LabModuleDefinition = {
  id: 'what-if-lab',
  label: 'What-If Lab',
  description: 'Compare original and experimental structures with geometry controls and atom substitutions.',
  icon: SlidersHorizontal,
}

export const moleculeBuilderModule: LabModuleDefinition = {
  id: 'molecule-builder',
  label: 'Molecule Builder',
  description: 'Assemble atoms and bonds into editable molecular graphs.',
  icon: Boxes,
}

export const reactionLabModule: LabModuleDefinition = {
  id: 'reaction-lab',
  label: 'Reaction Lab',
  description: 'Observe balanced reactions with animated bond rearrangements.',
  icon: FlaskConical,
}
