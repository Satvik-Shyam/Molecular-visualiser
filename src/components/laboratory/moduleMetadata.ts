import {
  Activity,
  Atom,
  Boxes,
  FlaskConical,
  Library,
  SlidersHorizontal,
  Trophy,
  Triangle,
} from 'lucide-react'
import type { LabModuleDefinition } from '../../types/app'

export const moleculeExplorerModule: LabModuleDefinition = {
  id: 'molecule-explorer',
  label: 'Molecule Explorer',
  description: 'Browse molecular structures and inspect their computed properties.',
  icon: Atom,
  status: 'available',
}

export const molecularLibraryModule: LabModuleDefinition = {
  id: 'molecular-library',
  label: 'Molecular Library',
  description: 'Search reference molecules and load them into the 3D viewer.',
  icon: Library,
  status: 'available',
}

export const whatIfLabModule: LabModuleDefinition = {
  id: 'what-if-lab',
  label: 'What-If Lab',
  description: 'Compare original and experimental structures with geometry controls and atom substitutions.',
  icon: SlidersHorizontal,
  status: 'available',
}

export const moleculeBuilderModule: LabModuleDefinition = {
  id: 'molecule-builder',
  label: 'Molecule Builder',
  description: 'Assemble atoms and bonds into editable molecular graphs.',
  icon: Boxes,
  status: 'available',
}

export const geometryLabModule: LabModuleDefinition = {
  id: 'geometry-lab',
  label: 'Geometry Lab',
  description: 'Study molecular geometry, bond angles, and spatial arrangement.',
  icon: Triangle,
  status: 'coming-soon',
}

export const vibrationLabModule: LabModuleDefinition = {
  id: 'vibration-lab',
  label: 'Vibration Lab',
  description: 'Visualize molecular motion and compare vibrational modes.',
  icon: Activity,
  status: 'coming-soon',
}

export const reactionLabModule: LabModuleDefinition = {
  id: 'reaction-lab',
  label: 'Reaction Lab',
  description: 'Observe balanced reactions with animated bond rearrangements.',
  icon: FlaskConical,
  status: 'available',
}

export const challengesModule: LabModuleDefinition = {
  id: 'challenges',
  label: 'Challenges',
  description: 'Practice molecular reasoning with guided activities and goals.',
  icon: Trophy,
  status: 'coming-soon',
}
