import type { ComponentType } from 'react'
import type { LabModuleId } from '../../types/app'
import { MoleculeBuilderModule } from './modules/MoleculeBuilderModule'
import { MolecularLibraryModule } from './modules/MolecularLibraryModule'
import { MoleculeExplorerModule } from './modules/MoleculeExplorerModule'
import { ReactionLabModule } from './modules/ReactionLabModule'
import { WhatIfLabModule } from './modules/WhatIfLabModule'
import { ChemicalSpeciesExplorerModule } from '../species/ChemicalSpeciesExplorerModule'

export const labModuleComponents: Record<LabModuleId, ComponentType> = {
  'molecule-explorer': MoleculeExplorerModule,
  'molecular-library': MolecularLibraryModule,
  'species-explorer': ChemicalSpeciesExplorerModule,
  'what-if-lab': WhatIfLabModule,
  'molecule-builder': MoleculeBuilderModule,
  'reaction-lab': ReactionLabModule,
}
