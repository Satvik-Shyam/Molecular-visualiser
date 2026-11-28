import type { ComponentType } from 'react'
import type { LabModuleId } from '../../types/app'
import { ChallengesModule } from './modules/ChallengesModule'
import { GeometryLabModule } from './modules/GeometryLabModule'
import { MoleculeBuilderModule } from './modules/MoleculeBuilderModule'
import { MolecularLibraryModule } from './modules/MolecularLibraryModule'
import { MoleculeExplorerModule } from './modules/MoleculeExplorerModule'
import { ReactionLabModule } from './modules/ReactionLabModule'
import { VibrationLabModule } from './modules/VibrationLabModule'
import { WhatIfLabModule } from './modules/WhatIfLabModule'

export const labModuleComponents: Record<LabModuleId, ComponentType> = {
  'molecule-explorer': MoleculeExplorerModule,
  'molecular-library': MolecularLibraryModule,
  'what-if-lab': WhatIfLabModule,
  'molecule-builder': MoleculeBuilderModule,
  'geometry-lab': GeometryLabModule,
  'vibration-lab': VibrationLabModule,
  'reaction-lab': ReactionLabModule,
  challenges: ChallengesModule,
}
